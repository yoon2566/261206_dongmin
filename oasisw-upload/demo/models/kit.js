/**
 * kit.js — 냉전 유닛 프리미티브 3D 모델 키트 (three.js r160, ES module)
 * battlefield3d.html 의 도우미·빌더를 뽑아 일반화한 것. 외부 모델/이미지 없이 상자·원기둥·회전체·압출만 쓴다.
 *
 * ── 규약 ──────────────────────────────────────────────────────────────
 *  · 보드 1칸 = 1 단위. 모델 발자국(가로·세로 최대) ≤ 0.9. 지면 y=0. 앞쪽 = −Z.
 *  · 빌더 내부는 "미터"로 그리고 마지막에 그룹 scale 로 칸 단위로 줄인다 (차량 VEH=0.118, 병사 분대 INF=0.15, 포+포병 CREW=0.12, 건물 STRUCT=0.105).
 *  · 헬기/비행기: 그룹 원점 = 기체 중심, userData.hover = 비행 고도(칸). 배치하는 쪽이 position.y = hover 로 띄운다(지면 그림자는 자식 y=−hover 가능).
 *    선택적으로 userData.update(t) 로 로터/프로펠러 회전.
 *  · 포탑 등 움직일 부품은 userData.turret / userData.radar 등에 담는다. 애니메이션은 userData.update(t) (t=초).
 *  · Batch: 같은 머티리얼끼리 지오메트리를 합쳐 그리기 호출을 줄인다. b.tf(matrix, fn) 로 변환 스택.
 *
 * ── 사용 예 ───────────────────────────────────────────────────────────
 *  import * as K from './kit.js';
 *  import {register} from './registry.js';
 *  register('t55', fname => {
 *    const f = K.faction(fname);                       // 'nato' | 'warsaw' (+ {camo:'desert'} 등)
 *    return K.trackedVehicle(f, {len:6.2, width:3.3, height:1.6, wheels:5, turret:'dome',
 *      gun:{len:4.2, r:.11, evac:true}, crew:[{pose:'hatch', at:[.55,0,.3]}]});
 *  }, {note:'T-55'});
 *
 *  // 직접 조립하기
 *  const f = K.faction('warsaw', {camo:'vietnam', uniform:'khaki', helmet:'pith'});
 *  const b = new K.Batch();
 *  K.bx(b, f.camo, 2, .5, 4, [0,.6,0]);                // 둥근 상자
 *  K.wheelSet(b, f, {x:1.1, zs:[-1.2,1.2], r:.45});
 *  K.addSoldier(b, f, {pose:'aim', weapon:'ak', at:[0,0,3]});
 *  const g = K.assemble([b], K.VEH);                  // Group, 그림자 켜짐, 스케일 적용
 */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export {THREE};

// ═════════ 상수 ═════════
/** 차량 스케일: 미터 → 칸 (7m 전차 ≈ 0.83칸) */
export const VEH = .118;
/** 보병 분대 스케일 (병사 1.75m → 0.26칸) */
export const INF = .15;
/** 견인포+포병 스케일 */
export const CREW = .12;
/** 건물/구조물 스케일 */
export const STRUCT = .105;
/** 90도 (라디안) */
export const Z90 = Math.PI / 2;

// ═════════ 수학/유틸 ═════════
/** Vector3 줄임: V(x,y,z) */
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _e = new THREE.Euler(), _q = new THREE.Quaternion();
/** 위치 p, 오일러 r=[x,y,z,(order)], 스케일 s(수 또는 [x,y,z]) → Matrix4 */
export function mat4(p = [0, 0, 0], r = [0, 0, 0], s = 1) {
  if (typeof s === 'number') s = [s, s, s];
  if (typeof r === 'number' || !r) r = [0, 0, 0];
  _e.set(r[0] || 0, r[1] || 0, r[2] || 0, r[3] || 'XYZ'); _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(V(p[0], p[1], p[2]), _q, V(s[0], s[1], s[2]));
}
/** 시드 고정 난수 생성기: const R=rng(7); R() → [0,1) */
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/** 문자열 → 32비트 해시 (시드용) */
export function strHash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// ═════════ 머티리얼 ═════════
const ENV_I = .5;
/** MeshStandardMaterial 줄임: std(color, roughness, metalness, extra) */
export function std(color, rough = .8, metal = 0, extra = {}) { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.envMapIntensity = ENV_I; return m; }

// ═════════ 지오메트리 캐시 ═════════
const GC = new Map();
/** 키로 지오메트리 캐시: gc('key', ()=>new Geometry()) */
export const gc = (k, f) => { if (!GC.has(k)) GC.set(k, f()); return GC.get(k); };
/** 1×1×1 상자 */
export const boxG = () => gc('box', () => new THREE.BoxGeometry(1, 1, 1));
/** 반지름1·높이1 원기둥 (s=분할 수) */
export const cylG = (s = 16) => gc('cyl' + s, () => new THREE.CylinderGeometry(1, 1, 1, s));
/** 위/아래 반지름 비율이 다른 원뿔대 (top 반지름 비율 t, 아래=1) */
export const frustG = (t = .6, s = 16) => gc(`fr${t},${s}`, () => new THREE.CylinderGeometry(t, 1, 1, s));
/** 반지름1 구 */
export const sphG = () => gc('sph', () => new THREE.SphereGeometry(1, 14, 10));
/** 1×1 평면(XY) */
export const planeG = () => gc('plane', () => new THREE.PlaneGeometry(1, 1));
/** 모서리 둥근 상자 (치수 그대로, 캐시) */
export const rbox = (w, h, d, r) => gc(`rb${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 1, r ?? Math.min(w, h, d) * .18));
/** 도넛 (YZ… 기본 XY 평면, 축=Z) */
export const torusG = (r, t) => gc(`to${r},${t}`, () => new THREE.TorusGeometry(r, t, 8, 24));
/** 삼각기둥(지붕용) */
export const prismG = () => gc('prism', () => { const g = new THREE.CylinderGeometry(1, 1, 1, 3).toNonIndexed(); g.computeVertexNormals(); return g; });
/** 회전체: pts=[[반지름,높이],...] (y축 회전) */
export const latheG = (pts, seg = 24) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

// ═════════ Batch: 머티리얼별 병합 ═════════
const KEEP = ['position', 'normal', 'uv'];
function boxUV(g, su, sv) {
  const p = g.attributes.position, uv = g.attributes.uv, a = V(), b = V(), c = V(), n = V();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); n.subVectors(c, b).cross(a.clone().sub(b));
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    for (let k = 0; k < 3; k++) { const x = p.getX(i + k), y = p.getY(i + k), z = p.getZ(i + k); let u, v; if (ay >= ax && ay >= az) { u = x; v = z; } else if (ax >= az) { u = z; v = y; } else { u = x; v = y; } uv.setXY(i + k, u * su, v * sv); }
  }
}
/**
 * 같은 머티리얼끼리 하나의 메시로 합치는 배처.
 *  b.add(geo, mat, p, r, s) · b.addM(geo, mat, matrix) · b.tf(matrix, fn) 변환 스택 · b.at(p,r,s,fn) · b.build() → Group
 *  머티리얼에 userData.uvBox=[su,sv] 가 있으면 월드좌표 기반 박스 UV 를 다시 계산(위장 무늬가 부품 크기에 맞게 늘어지지 않음).
 */
export class Batch {
  constructor() { this.m = new Map(); this.st = [new THREE.Matrix4()]; }
  get cur() { return this.st[this.st.length - 1]; }
  tf(m, fn) { this.st.push(this.cur.clone().multiply(m)); try { fn(); } finally { this.st.pop(); } }
  at(p, r, s, fn) { this.tf(mat4(p, r, s), fn); }
  add(geo, mat, p, r, s) { this.addM(geo, mat, mat4(p, r, s)); }
  addM(geo, mat, m) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(this.cur.clone().multiply(m));
    for (const k of Object.keys(g.attributes)) if (!KEEP.includes(k)) g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const ub = mat.userData.uvBox; if (ub) boxUV(g, ub[0], ub[1]);
    if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g);
  }
  get empty() { return this.m.size === 0; }
  build(cast = true, recv = true) {
    const grp = new THREE.Group();
    for (const [mat, gs] of this.m) { const mesh = new THREE.Mesh(mergeGeometries(gs), mat); mesh.castShadow = cast && !mat.transparent; mesh.receiveShadow = recv; grp.add(mesh); }
    return grp;
  }
}

// ═════════ 도형 추가 단축 함수 ═════════
/** 상자: bx(b, mat, w,h,d, p, r, round=true) — round=false 면 각진 상자 */
export const bx = (b, m, w, h, d, p, r, round = true) => round ? b.add(rbox(w, h, d), m, p, r) : b.add(boxG(), m, p, r, [w, h, d]);
/** 원기둥: cyl(b, mat, 반지름, 높이, p, rot, seg) — 기본 y축. 옆으로 눕히려면 rot=[0,0,Z90](x축) 또는 [Z90,0,0](z축) */
export const cyl = (b, m, r, h, p, rot, seg = 16) => b.add(cylG(seg), m, p, rot, [r, h, r]);
/** 구: sph(b, mat, r, p, [sx,sy,sz]) */
export const sph = (b, m, r, p, s = [1, 1, 1]) => b.add(sphG(), m, p, [0, 0, 0], [r * s[0], r * s[1], r * s[2]]);
/** 두 점 a→c 를 잇는 캡슐(팔다리·파이프·막대): seg(b, mat, V(..), V(..), r) */
export function seg(b, m, a, c, r) {
  const d = c.clone().sub(a), len = d.length(); if (len < 1e-5) return;
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
  b.addM(gc(`cap${r},${len.toFixed(3)}`, () => new THREE.CapsuleGeometry(r, len, 3, 10)), m, new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(.5), q, V(1, 1, 1)));
}
/** 막대(각진): 두 점 사이 사각 단면 빔 */
export function beam(b, m, a, c, t = .05) {
  const d = c.clone().sub(a), len = d.length(); if (len < 1e-5) return;
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
  b.addM(boxG(), m, new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(.5), q, V(t, len, t)));
}
/** 옆면 윤곽 [[z,y],...] 을 x방향 width 로 압출 (가운데 정렬) → 경사 장갑 차체 */
export function sideExtrude(pts, width, bev = .06) { const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))); const d = Math.max(.001, width - 2 * bev); const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 6}); g.rotateY(-Math.PI / 2); g.translate(d / 2, 0, 0); return g; }
/** 윗면 윤곽 [[x,z],...] 을 위로 h 만큼 압출 → 포탑·선체·건물 바닥 */
export function topExtrude(pts, h, bev = .06) { const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); const d = Math.max(.001, h - 2 * bev); const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 6}); g.rotateX(-Math.PI / 2); g.translate(0, bev, 0); return g; }
/** 앞면 윤곽 [[x,y],...] 을 z방향 depth 로 압출 (가운데 정렬) → 방패·문·박공벽 */
export function frontExtrude(pts, depth, bev = .02) { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); const d = Math.max(.001, depth - 2 * bev); const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 1, curveSegments: 6}); g.translate(0, 0, -d / 2); return g; }
/** 포신 회전체: prof=[[반지름,길이],...] 의 +y 를 −z(앞)로 돌린 지오메트리 */
export function barrelG(prof) { const g = latheG(prof, 18); g.rotateX(-Math.PI / 2); return g; }

// ═════════ 캔버스 텍스처 ═════════
/** 캔버스와 2D 컨텍스트: const [c,g]=canvas(256) */
export function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
/** 캔버스 → CanvasTexture (srgb, repeat) */
export function tex(c, srgb = true, rep = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
/** 위장 무늬 텍스처: 바탕색 + 얼룩색들, seed, 얼룩 크기 배율 */
export function camoTex(base, cols, seed, blob = 1) {
  const [c, g] = canvas(256); const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (const col of cols) { g.fillStyle = col; for (let i = 0; i < 13; i++) { const cx = R() * 256, cy = R() * 256, n = 4 + (R() * 5 | 0); for (let j = 0; j < n; j++) { const x = cx + (R() - .5) * 55 * blob, y = cy + (R() - .5) * 34 * blob, rx = (9 + R() * 20) * blob, ry = (6 + R() * 12) * blob, a = R() * Math.PI;
    for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { g.beginPath(); g.ellipse(x + ox, y + oy, rx, ry, a, 0, Math.PI * 2); g.fill(); } } } }
  const id = g.getImageData(0, 0, 256, 256), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (R() - .5) * 16; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0); return tex(c);
}
/** 잡음 텍스처 (콘크리트·아스팔트·흙). streak=true 면 풀잎 줄무늬 */
export function noiseTex(base, amp, seed, size = 128, streak = false) {
  const [c, g] = canvas(size); const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, size, size); const id = g.getImageData(0, 0, size, size), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (R() - .5) * amp; d[i] += n; d[i + 1] += n * (streak ? 1.1 : 1); d[i + 2] += n * .9; } g.putImageData(id, 0, 0);
  if (streak) { for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(${R() < .5 ? '40,60,20' : '150,160,90'},${.25 + R() * .3})`; const x = R() * size, y = R() * size; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 3, y - 2 - R() * 4); g.stroke(); } }
  return tex(c);
}
/** 별 경로 (캔버스) */
export function starPath(g, cx, cy, ro, ri, rot = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? ri : ro, a = rot + i * Math.PI / 5; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); }
/**
 * 국적 표식 텍스처. kind: true/'nato'(청색 원+흰 별) | false/'warsaw'·'su'(적색 별) | 'un' | 'kr' | 'pl' | 'cs' | 'cn' | 'vn' | 'uk' | 'dd'(동독) | 'none'
 */
export function decalTex(kind) {
  if (kind === true) kind = 'nato'; if (kind === false) kind = 'warsaw';
  const [c, g] = canvas(128); const circ = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(64, 64, r, 0, 7); g.fill(); };
  switch (kind) {
    case 'nato': case 'us': circ(58, '#1f4fa8'); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.stroke(); g.fillStyle = '#fff'; starPath(g, 64, 67, 44, 17); g.fill(); break;
    case 'un': circ(58, '#4b92db'); g.strokeStyle = '#fff'; g.lineWidth = 5; for (const r of [20, 34, 48]) { g.beginPath(); g.arc(64, 64, r, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(64, 10); g.lineTo(64, 118); g.moveTo(10, 64); g.lineTo(118, 64); g.stroke(); break;
    case 'kr': circ(58, '#fff'); g.fillStyle = '#c8202f'; g.beginPath(); g.arc(64, 64, 40, Math.PI, 0); g.arc(84, 64, 20, 0, Math.PI, true); g.arc(44, 64, 20, 0, Math.PI); g.fill(); g.fillStyle = '#1d3f8f'; g.beginPath(); g.arc(64, 64, 40, 0, Math.PI); g.arc(44, 64, 20, Math.PI, 0, true); g.arc(84, 64, 20, Math.PI, 0); g.fill(); break;
    case 'pl': g.fillStyle = '#fff'; g.fillRect(14, 14, 100, 100); g.fillStyle = '#d4213d'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(14 + i * 25, 14 + j * 25, 25, 25); g.strokeStyle = '#d4213d'; g.lineWidth = 4; g.strokeRect(14, 14, 100, 100); break;
    case 'cs': circ(58, '#d7141a'); circ(40, '#fff'); circ(22, '#11457e'); break;
    case 'cn': g.fillStyle = '#ffde00'; starPath(g, 64, 68, 62, 25); g.fill(); g.fillStyle = '#de2910'; starPath(g, 64, 68, 50, 20); g.fill(); break;
    case 'vn': circ(58, '#da251d'); g.fillStyle = '#ffcd00'; starPath(g, 64, 68, 44, 17); g.fill(); break;
    case 'uk': circ(58, '#1d3f8f'); circ(40, '#fff'); circ(22, '#c8202f'); break;
    case 'dd': circ(58, '#000'); circ(42, '#dd0000'); circ(26, '#ffce00'); break;
    case 'none': break;
    default: g.fillStyle = '#fff'; starPath(g, 64, 68, 62, 25); g.fill(); g.fillStyle = '#c4271f'; starPath(g, 64, 68, 50, 20); g.fill();
  }
  return tex(c, true, false);
}
/** 깃발 텍스처 (128×80). kind: 'us'|'su'|'un'|'kr'|'pl'|'cs'|'cn'|'vn'|'uk'|'dd'|'nato'|'red'|'white'|'mj'(무자헤딘 녹색) */
export function flagTex(kind) {
  const [c, g] = canvas(128, 80); const W = 128, H = 80; const fill = (col, x = 0, y = 0, w = W, h = H) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  switch (kind) {
    case 'us': for (let i = 0; i < 13; i++) fill(i % 2 ? '#fff' : '#b22234', 0, i * H / 13, W, H / 13 + 1); fill('#3c3b6e', 0, 0, 56, 43); g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { starPath(g, 7 + i * 10.5, 7 + j * 10, 3.2, 1.3); g.fill(); } break;
    case 'su': case 'warsaw': fill('#cc0000'); g.fillStyle = '#ffd700'; starPath(g, 20, 14, 7, 3); g.fill(); g.lineWidth = 4; g.strokeStyle = '#ffd700'; g.beginPath(); g.arc(22, 30, 9, Math.PI * .1, Math.PI * .95); g.stroke(); break;
    case 'un': fill('#4b92db'); g.strokeStyle = '#fff'; g.lineWidth = 3; for (const r of [10, 18, 26]) { g.beginPath(); g.arc(64, 40, r, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(64, 12); g.lineTo(64, 68); g.moveTo(36, 40); g.lineTo(92, 40); g.stroke(); break;
    case 'kr': { fill('#fff'); g.save(); g.translate(64, 40); g.rotate(.588); g.fillStyle = '#c8202f'; g.beginPath(); g.arc(0, 0, 20, Math.PI, 0); g.arc(10, 0, 10, 0, Math.PI, true); g.arc(-10, 0, 10, 0, Math.PI); g.fill(); g.fillStyle = '#1d3f8f'; g.beginPath(); g.arc(0, 0, 20, 0, Math.PI); g.arc(-10, 0, 10, Math.PI, 0, true); g.arc(10, 0, 10, Math.PI, 0); g.fill(); g.restore(); g.fillStyle = '#111'; for (const [x, y, a] of [[24, 14, .98], [104, 66, .98], [104, 14, -.98], [24, 66, -.98]]) { g.save(); g.translate(x, y); g.rotate(a); for (let k = -1; k <= 1; k++) g.fillRect(-9, k * 5 - 1.5, 18, 3); g.restore(); } break; }
    case 'pl': fill('#fff'); fill('#dc143c', 0, 40, W, 40); break;
    case 'cs': fill('#fff'); fill('#d7141a', 0, 40, W, 40); g.fillStyle = '#11457e'; g.beginPath(); g.moveTo(0, 0); g.lineTo(60, 40); g.lineTo(0, 80); g.fill(); break;
    case 'cn': fill('#de2910'); g.fillStyle = '#ffde00'; starPath(g, 22, 22, 12, 5); g.fill(); for (const [x, y] of [[42, 9], [50, 18], [50, 30], [42, 38]]) { starPath(g, x, y, 4, 1.6); g.fill(); } break;
    case 'vn': fill('#da251d'); g.fillStyle = '#ffcd00'; starPath(g, 64, 42, 26, 10); g.fill(); break;
    case 'uk': fill('#012169'); g.strokeStyle = '#fff'; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke(); g.strokeStyle = '#c8102e'; g.lineWidth = 5; g.stroke(); fill('#fff', 52, 0, 24, H); fill('#fff', 0, 28, W, 24); fill('#c8102e', 57, 0, 14, H); fill('#c8102e', 0, 33, W, 14); break;
    case 'dd': fill('#000', 0, 0, W, 27); fill('#dd0000', 0, 27, W, 27); fill('#ffce00', 0, 54, W, 26); break;
    case 'nato': fill('#004990'); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(64, 40, 15, 0, 7); g.stroke(); g.beginPath(); g.moveTo(64, 8); g.lineTo(64, 72); g.moveTo(32, 40); g.lineTo(96, 40); g.stroke(); break;
    case 'mj': fill('#2f7d32'); g.fillStyle = '#fff'; g.font = 'bold 30px serif'; g.textAlign = 'center'; g.fillText('☪', 64, 52); break;
    case 'white': fill('#f2f2ee'); break;
    default: fill('#c8322a');
  }
  return tex(c, true, false);
}
/** 철판 갑판 텍스처 (배·플랫폼) */
export function plateTex() {
  const [c, g] = canvas(128); g.fillStyle = '#7a858b'; g.fillRect(0, 0, 128, 128); const R = rng(5); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${R() * .06})`; g.fillRect(R() * 128, R() * 128, 4 + R() * 12, 2 + R() * 6); }
  g.strokeStyle = '#4b5559'; g.lineWidth = 2; for (let i = 0; i <= 128; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); }
  g.fillStyle = '#545e63'; for (let x = 8; x < 128; x += 16) for (const y of [3, 61, 67, 125]) { g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); } return tex(c);
}
/** 창문 벽 텍스처 (건물 외벽: uvBox 로 창 간격 조절) */
export function windowTex(wall = '#eeeae2') {
  const [c, g] = canvas(64); g.fillStyle = wall; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(0, 58, 64, 6);
  g.fillStyle = '#8e8a80'; g.fillRect(14, 14, 36, 36); const gr = g.createLinearGradient(0, 16, 0, 48); gr.addColorStop(0, '#5d7684'); gr.addColorStop(1, '#26343c'); g.fillStyle = gr; g.fillRect(17, 17, 30, 30);
  g.fillStyle = '#8e8a80'; g.fillRect(31, 17, 2, 30); g.fillRect(17, 30, 30, 2); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(12, 50, 40, 4); return tex(c);
}
/** 골함석(물결 지붕) 텍스처 */
export function corrugatedTex(base = '#7d8079') {
  const [c, g] = canvas(64); g.fillStyle = base; g.fillRect(0, 0, 64, 64); for (let x = 0; x < 64; x += 8) { const gr = g.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(.5, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fillRect(x, 0, 8, 64); }
  const R = rng(3); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(110,60,30,${R() * .25})`; g.fillRect(R() * 64, R() * 64, 2 + R() * 6, 2 + R() * 10); } return tex(c);
}
/** 바닥 그림자 원판 텍스처 */
export function blobTex() { const [c, g] = canvas(128); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(.55, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c, true, false); }

// ═════════ 진영 팔레트 ═════════
/** 차량 위장 프리셋: {base, spots:[...], blob, dark} — faction(..,{camo:'desert'}) 또는 {camo:{base,spots}} */
export const CAMO = {
  nato: {base: '#56613a', spots: ['#3d4829', '#66553a', '#23261c']},          // MERDEC 계열 3색
  warsaw: {base: '#a08d5f', spots: ['#7d6b45', '#5f5b39', '#3b3427']},        // battlefield3d 의 바르샤바 황갈색
  soviet: {base: '#4c5a33', spots: ['#45532e', '#55633a'], blob: .8},          // 소련 4BO 녹색(단색에 가까움)
  olive: {base: '#545a37', spots: ['#4b5131', '#5d633e'], blob: .8},           // 미군/국군 올리브 드랩 (한국전·베트남)
  desert: {base: '#b39a68', spots: ['#9c8253', '#c4ad7c', '#7d6a45']},
  winter: {base: '#d9dcd6', spots: ['#b9bdb5', '#5d6352', '#eceee9'], dark: '#6b7064'},
  vietnam: {base: '#3f4f2c', spots: ['#2c3a1f', '#566238', '#1e2416']},
  afghan: {base: '#9a8460', spots: ['#7f6b4a', '#b09a72', '#5e5038']},
  polish: {base: '#4e5a36', spots: ['#3f4a2b', '#5c5236'], blob: .9},
  czech: {base: '#4a5534', spots: ['#5a4a33', '#2f3523'], blob: .9},
  grey: {base: '#6f787c', spots: ['#646d71', '#7a8387'], blob: .8, dark: '#3e4447'},  // 함정·대공포 진지용 회색
};
/** 군복 프리셋 (병사 uniform) */
export const UNIFORM = {
  nato: {base: '#5b6141', spots: ['#4b5134', '#6a6748']},
  warsaw: {base: '#8f8358', spots: ['#6b6a45', '#5b4f35']},
  olive: {base: '#55593c', spots: ['#4d5135', '#5d6142']},
  khaki: {base: '#8d8257', spots: ['#7e744c', '#998e62']},                     // 중공군·소련 구형 카키
  afghanka: {base: '#a39572', spots: ['#958866', '#ad9f7c']},                  // 소련 아프간 전쟁 사막복
  desert: {base: '#b8a275', spots: ['#9e8659', '#c9b68a']},
  winter: {base: '#e6e8e4', spots: ['#cfd3cc', '#f2f3f0']},
  tiger: {base: '#56603a', spots: ['#22261a', '#3b3a26'], blob: .5},           // 베트남 타이거 스트라이프 느낌
  black: {base: '#25272a', spots: ['#1d1f22', '#2d2f33']},                     // 베트콩 검은 옷
  civil: {base: '#8f8070', spots: ['#7a6c5e', '#a39282']},                     // 민간복/무자헤딘
  navy: {base: '#26324a', spots: ['#202a40', '#2c3a55']},
  white: {base: '#e9e9e4', spots: ['#dcdcd6', '#f3f3ef']},
};
const resolvePal = (v, table, def) => typeof v === 'string' ? (table[v] || table[def]) : (v && v.base ? v : table[def]);
const MCACHE = new Map();
/** 군복 머티리얼 (프리셋 이름 또는 {base,spots}) — 캐시. addSoldier 의 uniform 옵션에도 쓸 수 있다 */
export function uniformMat(preset = 'nato') {
  const p = resolvePal(preset, UNIFORM, 'nato'); const k = 'U' + JSON.stringify(p);
  if (!MCACHE.has(k)) { const m = std(0xffffff, .92, 0, {map: camoTex(p.base, p.spots, strHash(k) % 9973, p.blob ?? .6)}); m.userData.uvBox = [1.3, 1.3]; MCACHE.set(k, m); }
  return MCACHE.get(k);
}
/** 단색 머티리얼 캐시: solid(0x334455, rough, metal) */
export function solid(color, rough = .8, metal = 0, extra) { const k = `S${color},${rough},${metal},${extra ? JSON.stringify(Object.keys(extra)) + JSON.stringify(Object.values(extra).map(v => typeof v === 'object' ? v?.uuid ?? 0 : v)) : ''}`; if (!MCACHE.has(k)) MCACHE.set(k, std(color, rough, metal, extra)); return MCACHE.get(k); }
/** 국적 표식 머티리얼 (decalTex kind) — 캐시 */
export function decalMat(kind) { const k = 'D' + kind; if (!MCACHE.has(k)) MCACHE.set(k, new THREE.MeshStandardMaterial({map: decalTex(kind), transparent: true, alphaTest: .4, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2})); return MCACHE.get(k); }
/** 깃발 머티리얼 (flagTex kind, 양면) — 캐시 */
export function flagMat(kind) { const k = 'F' + kind; if (!MCACHE.has(k)) { const m = std(0xffffff, .85, 0, {map: flagTex(kind), side: THREE.DoubleSide}); MCACHE.set(k, m); } return MCACHE.get(k); }
const darken = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
const FCACHE = new Map();
/**
 * 진영 머티리얼 묶음. faction('nato') · faction('warsaw') · faction('nato', {camo:'desert', uniform:'desert', helmet:'boonie', decal:'kr', flag:'kr'})
 *  옵션: camo(CAMO 키 또는 {base,spots}), uniform(UNIFORM 키 또는 {base,spots}), helmet(기본 머리장비), rifle(기본 소총 'rifle'|'ak'|'smg'),
 *        decal(표식 kind), flag(깃발 kind), helmetColor, hatColor.
 *  반환: {name, nato, camo, uniform, decal, flagMat, dark, metal, track, rubber, glass, gun, wood, canvas, web, skin, boot, helmet, hat, flag,
 *        dish, drum, light, brass, slit, steel, sandbag, concrete, white, red, helmetType, rifle, flagKind, decalKind}
 *  같은 인자는 캐시되어 같은 객체를 돌려준다.
 */
export function faction(side = 'nato', o = {}) {
  if (side && typeof side === 'object') { o = side; side = o.side || 'nato'; }
  if (side === true) side = 'nato'; if (side === false) side = 'warsaw';
  const nato = side !== 'warsaw'; const key = side + JSON.stringify(o);
  if (FCACHE.has(key)) return FCACHE.get(key);
  const cp = resolvePal(o.camo ?? (nato ? 'nato' : 'warsaw'), CAMO, nato ? 'nato' : 'warsaw');
  const seed = strHash(key) % 9973 + 1;
  const camo = std(0xffffff, .78, .08, {map: camoTex(cp.base, cp.spots, seed, cp.blob ?? 1)}); camo.userData.uvBox = [.3, .3];
  const defCamo = !o.camo;
  const darkCol = cp.dark ?? (defCamo ? (nato ? '#2f3527' : '#3b3427') : darken(cp.spots[cp.spots.length - 1] || cp.base, .8));
  const decalKind = o.decal ?? (nato ? 'nato' : 'warsaw');
  const f = {
    name: side, nato, camoName: typeof o.camo === 'string' ? o.camo : (nato ? 'nato' : 'warsaw'),
    camo, uniform: uniformMat(o.uniform ?? (nato ? 'nato' : 'warsaw')), decal: decalMat(decalKind), decalKind,
    flagKind: o.flag ?? (nato ? 'us' : 'su'), flagMat: null,
    dark: std(darkCol, .75, .15), metal: std(0x45453f, .45, .65), track: std(0x2c2a26, .6, .7), rubber: std(0x1b1b1b, .9),
    glass: std(0x1a2a34, .12, .5), gun: std(0x1e1e1e, .5, .5), wood: std(0x6d4a2c, .8), canvas: std(nato ? 0x6b6a4a : 0x857552, .95), web: std(nato ? 0x4b4c32 : 0x6e6040, .9),
    skin: std(o.skin ?? 0xc89a78, .7), boot: std(0x1f1a15, .6), helmet: std(o.helmetColor ?? (nato ? 0x4d5636 : 0x5b6440), .7, 0, {side: THREE.DoubleSide}),
    hat: std(o.hatColor ?? resolvePal(o.uniform ?? (nato ? 'nato' : 'warsaw'), UNIFORM, 'nato').base, .95, 0, {side: THREE.DoubleSide}),
    flag: std(nato ? 0x2f6fd0 : 0xc8322a, .8), dish: std(0x5a5e55, .5, .5, {side: THREE.DoubleSide}), drum: std(nato ? 0x3e472b : 0x4d5032, .7, .2),
    light: std(0xfff3c0, .3, 0, {emissive: 0x332a10}), brass: std(0x9c7a3c, .4, .7), slit: std(0x111312, .9), steel: std(0x56603f, .55, .5),
    sandbag: std(0xa3916a, .97), concrete: std(0xffffff, .92, 0, {map: noiseTex('#a2a399', 30, 9)}), white: std(0xe8e6de, .7), red: std(0xb33a2a, .6),
    helmetType: o.helmet ?? (nato ? 'm1' : 'ssh68'), rifle: o.rifle ?? (nato ? 'rifle' : 'ak'),
  };
  f.concrete.userData.uvBox = [2, 2];
  f.flagMat = flagMat(f.flagKind);
  FCACHE.set(key, f); return f;
}

// ═════════ 차량 부품 ═════════
/**
 * 궤도 장치 한쪽: 궤도판·도로바퀴·구동륜(뒤)·유동륜(앞)·상부롤러.
 *  trackAssembly(b, f, {x, front, rear, sprY, wr, wheels, linkW, rollers=0}) — x=중심 x, front/rear=유동륜·구동륜 z, sprY=구동륜 높이, wr=도로바퀴 반지름
 */
export function trackAssembly(b, f, {x, front, rear, sprY, wr, wheels, linkW, rollers = 0, linkLen = .19}) {
  const R = sprY - .06, L = rear - front, per = 2 * L + 2 * Math.PI * R, n = Math.round(per / linkLen), st = per / n;
  for (let i = 0; i < n; i++) { let s = i * st, z, y, tz, ty;
    if (s < L) { z = front + s; y = sprY - R; tz = 1; ty = 0; } else if ((s -= L) < Math.PI * R) { const a = -Math.PI / 2 + s / R; z = rear + R * Math.cos(a); y = sprY + R * Math.sin(a); tz = -Math.sin(a); ty = Math.cos(a); }
    else if ((s -= Math.PI * R) < L) { z = rear - s; y = sprY + R; tz = -1; ty = 0; } else { s -= L; const a = Math.PI / 2 + s / R; z = front + R * Math.cos(a); y = sprY + R * Math.sin(a); tz = -Math.sin(a); ty = Math.cos(a); }
    const a = Math.atan2(-ty, tz); b.add(boxG(), f.track, [x, y, z], [a, 0, 0], [linkW, .07, st * .8]); b.add(boxG(), f.track, [x, y, z], [a, 0, 0], [.1, .15, st * .45]); }
  const wy = sprY - R + .05 + wr, z0 = front + .5 + wr * .4, z1 = rear - .5 - wr * .4, sx = Math.sign(x) || 1;
  for (let i = 0; i < wheels; i++) { const z = wheels > 1 ? z0 + i * (z1 - z0) / (wheels - 1) : (z0 + z1) / 2; cyl(b, f.rubber, wr, .38, [x, wy, z], [0, 0, Z90], 20); cyl(b, f.camo, wr * .8, .42, [x, wy, z], [0, 0, Z90], 20); cyl(b, f.metal, wr * .28, .48, [x, wy, z], [0, 0, Z90], 10); b.add(torusG(+(wr * .55).toFixed(3), .025), f.dark, [x + sx * .21, wy, z], [0, Z90, 0]); }
  cyl(b, f.metal, R * .82, .34, [x, sprY, rear], [0, 0, Z90], 20); cyl(b, f.dark, R * .35, .46, [x, sprY, rear], [0, 0, Z90], 10);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; b.add(boxG(), f.metal, [x, sprY + Math.sin(a) * R * .86, rear + Math.cos(a) * R * .86], [a, 0, 0], [.3, .09, .09]); }
  cyl(b, f.metal, R * .78, .32, [x, sprY, front], [0, 0, Z90], 20); cyl(b, f.dark, R * .3, .42, [x, sprY, front], [0, 0, Z90], 10);
  for (let i = 0; i < rollers; i++) { const z = front + L * (i + 1) / (rollers + 1); cyl(b, f.metal, .1, .24, [x, sprY + R - .12, z], [0, 0, Z90], 10); }
}
/**
 * 바퀴 하나 (타이어+림+허브+볼트). wheel(b, f, {p:[x,y,z], r=.5, w=.38, side=±1, rim=f.camo, bolts=6})
 *  side 는 바깥쪽 방향(±1, x축). 바퀴 축은 x축.
 */
export function wheel(b, f, {p, r = .5, w = .38, side = 1, rim = f.camo, bolts = 6, tread = true}) {
  const [x, y, z] = p; cyl(b, f.rubber, r, w, p, [0, 0, Z90], 24);
  b.add(torusG(+(r * .8).toFixed(3), +(r * .2).toFixed(3)), f.rubber, [x + side * w * .5, y, z], [0, Z90, 0]);
  if (tread) for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; b.add(boxG(), f.rubber, [x, y + Math.sin(a) * r, z + Math.cos(a) * r], [a, 0, 0], [w * .9, .05, .07]); }
  cyl(b, rim, r * .6, w + .04, p, [0, 0, Z90], 16); cyl(b, f.dark, r * .24, w + .1, p, [0, 0, Z90], 10);
  for (let k = 0; k < bolts; k++) { const a = k / bolts * Math.PI * 2; cyl(b, f.metal, .025, w + .08, [x, y + Math.sin(a) * r * .4, z + Math.cos(a) * r * .4], [0, 0, Z90], 6); }
}
/** 양쪽 바퀴 세트 + 차축. wheelSet(b, f, {x, zs:[...], y=r, r=.5, w=.38, dual=false, axle=true}) — dual=true 면 복륜 */
export function wheelSet(b, f, {x, zs, y, r = .5, w = .38, dual = false, axle = true, rim}) {
  const yy = y ?? r;
  for (const z of zs) { for (const s of [-1, 1]) { wheel(b, f, {p: [s * x, yy, z], r, w, side: s, rim}); if (dual) wheel(b, f, {p: [s * (x - w - .04), yy, z], r, w, side: s, rim, tread: false}); }
    if (axle) cyl(b, f.dark, .08, 2 * x - w, [0, yy, z], [0, 0, Z90], 8); }
}
/** 경사판 위 위치·회전: onSlope(z0,y0,z1,y1,t,off) → {p:[0,y,z], rx} (glacis 위에 부품 붙이기) */
export function onSlope(z0, y0, z1, y1, t, off) { const a = Math.atan2(y1 - y0, z1 - z0); const z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t; return {p: [0, y + Math.cos(a) * off, z - Math.sin(a) * off], rx: -a}; }
/** 무전 안테나 (+깃발): antenna(b, f, p, h=2.1, flag=true) */
export function antenna(b, f, p, h = 2.1, flag = true) { cyl(b, f.dark, .05, .12, p, 0, 8); cyl(b, f.dark, .012, h, [p[0], p[1] + h / 2, p[2]], 0, 5); if (flag) bx(b, f.flag, .015, .2, .34, [p[0], p[1] + h - .12, p[2] + .17], 0, false); }
/** 잠망경 n개를 원 둘레에: periscopes(b, f, center, r, n, y, a0, a1) */
export function periscopes(b, f, c, r, n, y, a0 = 0, a1 = Math.PI * 2) { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + .5) / n; bx(b, f.glass, .1, .08, .06, [c[0] + Math.sin(a) * r, y, c[2] - Math.cos(a) * r], [0, -a, 0]); } }
/** 연막탄 발사기 4연장: smokeLaunchers(b, f, p, side) */
export function smokeLaunchers(b, f, p, side) { for (let k = 0; k < 4; k++) { const q = [p[0] + side * (k >> 1) * .02, p[1] + (k % 2) * .13, p[2] - (k >> 1) * .15]; cyl(b, f.dark, .065, .3, q, [-.95, 0, side * .35], 10); } bx(b, f.dark, .12, .3, .38, [p[0] + side * .05, p[1] - .05, p[2] - .06]); }
/** 국적 표식 판 (차체 옆면 side=±1 이면 x 방향을 향함): decal(b, f, p, side, size=.55, tilt=0, mat=f.decal). side=0 → +z(뒤) 방향, 'top' → 위 */
export function decal(b, f, p, side, size = .55, tilt = 0, mat) {
  const m = mat || f.decal;
  if (side === 'top') b.add(planeG(), m, p, [-Z90, 0, 0], [size, size, 1]);
  else if (side === 0) b.add(planeG(), m, p, [0, 0, 0], [size, size, 1]);
  else if (side === 'front') b.add(planeG(), m, p, [0, Math.PI, 0], [size, size, 1]);
  else b.add(planeG(), m, p, [0, side * Math.PI / 2, side * tilt, 'ZYX'], [size, size, 1]);
}
/** 원형 해치(+선택 잠망경): hatch(b, f, p, r=.3, scopes=0) */
export function hatch(b, f, p, r = .3, scopes = 0) { cyl(b, f.camo, r, .07, p); cyl(b, f.dark, r * .25, .05, [p[0] + r * .4, p[1] + .05, p[2]], [0, 0, Z90], 8); if (scopes) periscopes(b, f, p, r, scopes, p[1] + .05, -.9, .9); }
/** 전조등: headlight(b, f, p) — 앞(−z)을 향함 */
export function headlight(b, f, p, r = .09) { b.add(cylG(14), f.light, p, [Z90, 0, 0], [r, .06, r]); bx(b, f.dark, r * 2.4, .03, r * 2.2, [p[0], p[1] + r * 1.3, p[2]], 0, false); }
/**
 * 포신(파라메트릭): gunBarrel(b, f, {p, len, r, brake=false|true|'big', evac=false, mat=f.camo, sleeve=true})
 *  p 는 포신 뿌리(포탑 안쪽) 위치, −z 방향으로 len 만큼 뻗는다. brake='big' 은 D-30/2S1 같은 큰 다중 제퇴기.
 */
export function gunBarrel(b, f, {p = [0, 0, 0], len = 4, r = .12, brake = false, evac = false, mat, sleeve = true}) {
  const m = mat || f.camo, pr = sleeve ? [[0, 0], [r * 1.6, 0], [r * 1.6, len * .1], [r * 1.2, len * .13], [r, len * .17]] : [[0, 0], [r, 0]];
  if (evac) { const e0 = len * .45, e1 = len * .6; pr.push([r, e0], [r * 1.5, e0 + len * .02], [r * 1.5, e1], [r, e1 + len * .02]); }
  const big = brake === 'big', bl = brake ? len * (big ? .11 : .08) : 0, e = len - (brake ? bl : .05);
  pr.push([r * .92, e]);
  if (brake) pr.push([r * (big ? 2.1 : 1.7), e], [r * (big ? 2.1 : 1.7), len], [r * .6, len], [0, len]); else pr.push([r * 1.1, e], [r * 1.1, len], [0, len]);
  b.add(barrelG(pr), m, p);
  if (brake) { const bw = r * (big ? 4.4 : 3.6); for (let k = 0; k < (big ? 3 : 2); k++) bx(b, f.slit, bw, r * 1.1, bl * .14, [p[0], p[1], p[2] - e - bl * (k + .7) / (big ? 3.4 : 2.6)], 0, false); }
}
/** 거치 기관총 (손잡이 −z): mountedMG(b, f, {p, len=1.1, yaw=0, pitch=0, heavy=false}) */
export function mountedMG(b, f, {p, len = 1.1, yaw = 0, pitch = 0, heavy = false}) {
  b.at(p, [pitch, yaw, 0], 1, () => { const r = heavy ? .035 : .024; bx(b, f.gun, heavy ? .16 : .12, heavy ? .16 : .12, heavy ? .55 : .42, [0, 0, 0]); cyl(b, f.gun, r, len, [0, .01, -len / 2 - .2], [Z90, 0, 0], 8);
    if (heavy) { cyl(b, f.gun, .05, .12, [0, .01, -len - .2], [Z90, 0, 0], 10); for (let k = 0; k < 6; k++) cyl(b, f.gun, .045, .03, [0, .01, -.35 - k * .07], [Z90, 0, 0], 10); }
    bx(b, f.drum, .1, .12, .14, [.11, -.03, 0]); bx(b, f.gun, .05, .14, .05, [0, -.12, .18]); });
}
/**
 * 모래주머니 원호: sandbagRing(b, f, {c:[x,y,z], r=2, from=0, to=2π, layers=3, bag=[.55,.22,.32], mat=f.sandbag, seed=1})
 *  각도 0 = −z(앞). 인스턴싱 대신 Batch 로 합친다.
 */
export function sandbagRing(b, f, {c = [0, 0, 0], r = 2, from = 0, to = Math.PI * 2, layers = 3, bag = [.55, .22, .32], mat, seed = 1}) {
  const R = rng(seed), m = mat || f.sandbag, n = Math.max(2, Math.round((to - from) * r / (bag[0] * .92))), g = rbox(bag[0], bag[1], bag[2], bag[1] * .45);
  for (let L = 0; L < layers; L++) for (let i = 0; i < n; i++) { const a = from + (to - from) * (i + (L % 2 ? .5 : 0)) / n; if (a > to + 1e-3) continue; const rr = r - L * bag[2] * .12;
    b.add(g, m, [c[0] + Math.sin(a) * rr, c[1] + bag[1] * (.5 + L * .92), c[2] - Math.cos(a) * rr], [0, -a + (R() - .5) * .2, (R() - .5) * .08]); }
}
/** 모래주머니 일자 벽: sandbagWall(b, f, {a:[x,z], c:[x,z], y=0, layers=3, bag}) */
export function sandbagWall(b, f, {a, c, y = 0, layers = 3, bag = [.55, .22, .32], mat, seed = 2}) {
  const R = rng(seed), m = mat || f.sandbag, dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / (bag[0] * .95))), yaw = Math.atan2(-dz, dx), g = rbox(bag[0], bag[1], bag[2], bag[1] * .45);
  for (let l = 0; l < layers; l++) for (let i = 0; i < n; i++) { const t = (i + .5 + (l % 2 ? .25 : 0)) / n; if (t > 1) continue; b.add(g, m, [a[0] + dx * t, y + bag[1] * (.5 + l * .92), a[1] + dz * t], [0, yaw + (R() - .5) * .15, 0]); }
}
/** 탄약/보급 상자: crate(b, f, p, [w,h,d]=[.62,.25,.4], yaw=0, mat=f.wood) */
export function crate(b, f, p, s = [.62, .25, .4], yaw = 0, mat) { bx(b, mat || f.wood, s[0], s[1], s[2], p, [0, yaw, 0]); bx(b, f.dark, s[0] * 1.01, s[1] * .2, s[2] * 1.01, [p[0], p[1], p[2]], [0, yaw, 0], false); }
/** 포탄(회전체, 높이 .68) 지오메트리 */
export function shellG() { return gc('shell', () => latheG([[0, 0], [.075, 0], [.075, .42], [.065, .5], [.035, .64], [0, .68]], 14)); }
/** 깃대+깃발: flag(b, f, p, {h=2.3, w=.62, kind=f.flagKind}) — 깃발은 +z 쪽으로 펄럭 */
export function flag(b, f, p, {h = 2.3, w = .62, kind} = {}) { cyl(b, f.wood, .025, h, [p[0], p[1] + h / 2, p[2]], 0, 6); b.add(planeG(), kind ? flagMat(kind) : f.flagMat, [p[0], p[1] + h - w * .36, p[2] + w / 2], [0, -Z90, 0], [w, w * .62, 1]); }
/** 위장망 (나무 기둥 + 처진 천): camoNet(b, f, {c:[x,y,z], w, d, h, mat}) */
export function camoNet(b, f, {c = [0, 0, 0], w = 4, d = 4, h = 2.2, mat}) {
  const m = mat || f.camo; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(b, f.wood, .04, h, [c[0] + sx * w * .45, c[1] + h / 2, c[2] + sz * d * .45], 0, 6);
  const g = new THREE.PlaneGeometry(w, d, 8, 8); g.rotateX(-Z90); const p = g.attributes.position; const R = rng(9);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w * 2, z = p.getZ(i) / d * 2; const edge = Math.max(Math.abs(x), Math.abs(z)); p.setY(i, (R() - .5) * .08 - Math.max(0, edge - .8) * 1.2 - (1 - Math.cos(x * Math.PI * .45) * Math.cos(z * Math.PI * .45)) * .08); }
  g.computeVertexNormals(); const mm = m.side === THREE.DoubleSide ? m : solidDouble(m); b.add(g, mm, [c[0], c[1] + h, c[2]]);
}
const DS = new WeakMap(); function solidDouble(m) { if (!DS.has(m)) { const c = m.clone(); c.side = THREE.DoubleSide; DS.set(m, c); } return DS.get(m); }

// ═════════ 포탑 ═════════
/** NATO 쐐기형 전차 포탑 (원점=포탑 링 위, 미터, 포탑 폭 ≈3.2). gun 은 gunBarrel 옵션 */
export function turretWedge(tb, f, {gun = {len: 4.15, r: .13, evac: true}} = {}) {
  cyl(tb, f.dark, 1.3, .14, [0, .05, 0], 0, 28);
  tb.add(topExtrude([[-1.0, -2.0], [1.0, -2.0], [1.55, -1.0], [1.6, 1.1], [1.3, 2.05], [-1.3, 2.05], [-1.6, 1.1], [-1.55, -1.0]], .68, .1), f.camo, [0, .1, 0]);
  bx(tb, f.camo, 1.1, .56, .48, [0, .42, -2.12]); gunBarrel(tb, f, {p: [0, .42, -2.3], ...gun});
  bx(tb, f.dark, .62, .48, .36, [0, .95, -2.0]); cyl(tb, f.glass, .18, .04, [0, .95, -2.19], [Z90, 0, 0], 16);
  cyl(tb, f.camo, .36, .28, [.62, .92, .45], 0, 20); cyl(tb, f.camo, .33, .06, [.62, 1.09, .45], 0, 20); periscopes(tb, f, [.62, 0, .45], .36, 6, .98);
  bx(tb, f.metal, .12, .14, .42, [.62, 1.2, .05]); cyl(tb, f.gun, .024, .85, [.62, 1.22, -.55], [Z90, 0, 0], 8); bx(tb, f.dark, .14, .14, .2, [.8, 1.16, .15]);
  cyl(tb, f.camo, .3, .05, [-.6, .82, .5], 0, 18); bx(tb, f.camo, .26, .22, .3, [.7, .86, -1.15]); bx(tb, f.glass, .2, .12, .02, [.7, .88, -1.31], 0, false);
  for (const s of [-1, 1]) smokeLaunchers(tb, f, [s * 1.42, .5, -1.0], s);
  for (const s of [-1, 1]) { bx(tb, f.dark, .04, .04, 1.1, [s * 1.28, .95, 2.0], 0, false); for (const z of [1.5, 2.5]) bx(tb, f.dark, .04, .2, .04, [s * 1.28, .85, z], 0, false); }
  bx(tb, f.dark, 2.6, .04, .04, [0, .95, 2.55], 0, false); bx(tb, f.canvas, .7, .28, .45, [-.6, .92, 2.3]); sph(tb, f.canvas, .22, [.3, .92, 2.35], [1.8, 1, 1]); bx(tb, f.dark, .4, .25, .35, [.85, .9, 2.25]);
  antenna(tb, f, [.95, .8, 1.3]); antenna(tb, f, [-.95, .8, 1.3], 1.6, false);
  for (const s of [-1, 1]) decal(tb, f, [s * 1.715, .42, .25], s, .5);
}
/** 소련식 반구형 전차 포탑 (원점=포탑 링 위, 미터, 지름 ≈3.3) */
export function turretDome(tb, f, {gun = {len: 4.6, r: .12, evac: true}, ir = true} = {}) {
  cyl(tb, f.dark, 1.3, .14, [0, .05, 0], 0, 28);
  tb.add(latheG([[0, 0], [1.55, 0], [1.66, .1], [1.6, .35], [1.35, .62], [.85, .82], [0, .88]], 32), f.camo, [0, .1, -.1], [0, 0, 0], [1, 1, 1.15]);
  bx(tb, f.camo, .9, .5, .5, [0, .4, -1.82]); gunBarrel(tb, f, {p: [0, .4, -1.95], ...gun});
  if (ir) { cyl(tb, f.dark, .17, .32, [-.62, .78, -1.5], [Z90, 0, 0], 16); cyl(tb, f.glass, .15, .02, [-.62, .78, -1.67], [Z90, 0, 0], 16); }
  cyl(tb, f.camo, .36, .2, [.55, .95, .3], 0, 20); cyl(tb, f.camo, .33, .06, [.55, 1.07, .3], 0, 20); periscopes(tb, f, [.55, 0, .3], .36, 4, 1.0, -1.2, 1.2);
  bx(tb, f.metal, .14, .16, .5, [.55, 1.22, -.05]); cyl(tb, f.gun, .03, 1.05, [.55, 1.24, -.8], [Z90, 0, 0], 8); bx(tb, f.dark, .16, .16, .22, [.75, 1.18, .05]);
  cyl(tb, f.camo, .3, .05, [-.6, .92, .35], 0, 18); cyl(tb, f.camo, .1, 2.2, [0, .45, 2.0], [0, 0, Z90], 12); bx(tb, f.dark, .7, .34, .42, [.95, .42, 1.6], [0, -.5, 0]);
  for (const s of [-1, 1]) smokeLaunchers(tb, f, [s * 1.35, .45, -.9], s);
  antenna(tb, f, [-.85, .7, 1.15]); for (const s of [-1, 1]) decal(tb, f, [s * 1.67, .3, .0], s, .5);
}
/**
 * 상자형 자주포 포탑 (M109·2S1·2S3 류). 원점=포탑 링 위. turretBox(tb, f, {w=2.8, l=3.2, h=1.2, z=0, gun, mantletW, cupola=true, mg=true, bins=true, slope=.35, elev=0(포신 올림, 라디안)})
 *  포탑 앞면은 z−l/2. gun.p 를 주지 않으면 포방패 앞에서 시작.
 */
export function turretBox(tb, f, {w = 2.8, l = 3.2, h = 1.2, z = 0, gun = {len: 5, r: .11, brake: true}, mantletW, cupola = true, mg = true, bins = true, slope = .35, gunY, elev = 0} = {}) {
  const fz = z - l / 2, rz = z + l / 2, ch = slope;
  cyl(tb, f.dark, Math.min(w, l) * .42, .12, [0, .05, z], 0, 24);
  tb.add(topExtrude([[-w / 2 + ch * .5, fz], [w / 2 - ch * .5, fz], [w / 2, fz + ch * 1.6], [w / 2, rz], [-w / 2, rz], [-w / 2, fz + ch * 1.6]], h, .07), f.camo, [0, .08, 0]);
  const gy = gunY ?? h * .45, mw = mantletW ?? Math.min(1.1, w * .38);
  bx(tb, f.camo, mw, h * .55, .4, [0, gy, fz - .12]);
  tb.at([0, gy, fz - .12], [elev, 0, 0], 1, () => { cyl(tb, f.camo, mw * .32, .5, [0, 0, -.13], [Z90, 0, 0], 16); gunBarrel(tb, f, {p: [0, 0, -.26], ...gun}); });
  if (cupola) { const cx = w * .26, cz = z + l * .05; cyl(tb, f.camo, .38, .22, [cx, h + .16, cz], 0, 18); cyl(tb, f.camo, .34, .06, [cx, h + .3, cz], 0, 18); periscopes(tb, f, [cx, 0, cz], .38, 5, h + .2);
    if (mg) mountedMG(tb, f, {p: [cx, h + .5, cz - .3], len: .9, heavy: f.nato}); }
  hatch(tb, f, [-w * .25, h + .1, z + l * .1], .3, 2);
  if (bins) for (const s of [-1, 1]) { bx(tb, f.camo, .3, h * .55, l * .45, [s * (w / 2 + .14), h * .5, z + l * .12]); decal(tb, f, [s * (w / 2 + .295), h * .5, z + l * .12], s, .45); }
  bx(tb, f.dark, w * .4, h * .7, .05, [0, h * .48, rz + .02]); bx(tb, f.metal, .05, .1, .05, [w * .1, h * .5, rz + .06], 0, false);
  antenna(tb, f, [-w * .38, h + .05, rz - .3], 1.9);
}

// ═════════ 병사 ═════════
const LEG_PORT = [[-.1, .92, 0], [-.11, .5, -.07], [-.11, .1, -.05], [.1, .92, 0], [.11, .5, .05], [.11, .1, .09]];
const LEG_KNEEL = [[-.1, .52, .04], [-.12, .52, -.38], [-.12, .1, -.38], [.1, .52, .04], [.12, .08, .1], [.12, .1, .5]];
const LEG_PRONE = [[-.1, .92, 0], [-.14, .5, .03], [-.18, .1, .07], [.1, .92, 0], [.13, .5, .03], [.16, .1, .07]];
const ARM_AIM = [[-.17, 1.2, -.32], [.03, 1.36, -.5], [.33, 1.25, -.1], [.12, 1.34, -.22]];
const ARM_SHOULDER = [[-.2, 1.25, -.3], [-.02, 1.42, -.42], [.3, 1.3, -.12], [.13, 1.42, -.2]];
const ARM_HIP = [[-.24, 1.12, -.14], [-.06, 1.06, -.44], [.27, 1.1, -.04], [.12, 1.0, -.2]];
const ARM_BINO = [[-.24, 1.38, -.2], [-.06, 1.6, -.2], [.24, 1.38, -.2], [.06, 1.6, -.2]];
const ARM_PISTOL = [[-.25, 1.15, .02], [-.26, .9, -.02], [.17, 1.38, -.3], [.08, 1.4, -.56]];
const ARM_PRONE = [[-.24, 1.55, -.12], [-.06, 1.92, -.1], [.24, 1.55, -.12], [.1, 1.66, -.05]];
const ARM_HATCH = [[-.32, 1.15, -.15], [-.22, 1.0, -.38], [.32, 1.15, -.15], [.22, 1.0, -.38]];
/** 자세 표. 팔=[왼팔꿈치, 왼손, 오른팔꿈치, 오른손] (서 있는 좌표, 미터) */
export const POSE = {
  stand: {low: 0, legs: LEG_PORT, arms: [[-.26, 1.17, -.14], [-.12, 1.3, -.3], [.27, 1.16, -.02], [.14, 1.06, -.2]], hold: true},
  aim: {low: 0, legs: [[-.1, .92, 0], [-.13, .5, -.1], [-.15, .1, -.18], [.1, .92, 0], [.13, .5, .08], [.16, .1, .15]], arms: ARM_AIM, hold: true, head: [.03, -.02, -.04]},
  kneel: {low: .4, legs: LEG_KNEEL, arms: ARM_AIM, hold: true, head: [.03, -.02, -.04], kneelR: true},
  prone: {low: 0, legs: LEG_PRONE, arms: ARM_PRONE, hold: true, head: [0, -.03, .07], prone: true},
  carry: {low: 0, legs: LEG_PORT, arms: [[-.26, 1.12, -.08], [-.12, 1.0, -.32], [.26, 1.12, -.08], [.12, 1.0, -.32]], item: 'shell'},
  crouch: {low: .4, legs: LEG_KNEEL, arms: [[-.25, 1.2, -.12], [-.1, 1.25, -.36], [.27, 1.2, -.12], [.13, 1.25, -.36]], kneelR: true, head: [0, -.03, -.05]},
  point: {low: 0, legs: LEG_PORT, arms: [[-.25, 1.15, .02], [-.26, .9, -.02], [.26, 1.42, -.27], [.25, 1.45, -.56]]},
  hatch: {low: 0, legs: null, arms: ARM_HATCH, hold: false, noLegs: true},
  sit: {low: .42, legs: [[-.1, .52, 0], [-.12, .5, -.45], [-.12, .1, -.45], [.1, .52, 0], [.12, .5, -.45], [.12, .1, -.45]], arms: [[-.24, 1.15, -.15], [-.15, 1.05, -.42], [.24, 1.15, -.15], [.15, 1.05, -.42]], hold: false},
};
POSE.port = POSE.stand;
const HELM = {
  m1: [[0, -.02], [.13, -.02], [.15, -.04], [.158, -.035], [.15, -.025], [.142, .01], [.135, .065], [.11, .115], [.07, .145], [0, .155]],
  ssh68: [[0, -.02], [.13, -.02], [.15, -.06], [.165, -.06], [.16, -.04], [.145, .02], [.14, .08], [.12, .13], [.08, .16], [0, .17]],
  pith: [[0, -.04], [.19, -.045], [.2, -.035], [.16, -.01], [.135, .04], [.115, .1], [.075, .14], [.03, .155], [0, .157]],
};
/**
 * 손에 드는 무기 (손잡이=원점, 총구=−z). weapon(b, f, type)
 *  type: 'rifle'(M16/FAL 계열) | 'ak' | 'smg'(PPSh) | 'mg'(진영별 M60/PK) | 'rpg' | 'launcher'(M72/칼구스타프) | 'pistol' | 'shovel' | 'flamethrower' | 'binoculars'
 */
export function weapon(b, f, type) {
  if (type === 'rpg') { cyl(b, f.dark, .04, 1.0, [0, .07, -.1], [Z90, 0, 0], 10); cyl(b, f.wood, .045, .22, [0, .07, -.15], [Z90, 0, 0], 10); b.add(latheG([[0, 0], [.06, 0], [.06, .12], [.04, .25], [0, .3]], 10), f.dark, [0, .07, -.62], [-Z90, 0, 0]); bx(b, f.gun, .03, .09, .04, [0, 0, 0]); return; }
  if (type === 'launcher') { cyl(b, f.drum, .05, 1.05, [0, .1, -.12], [Z90, 0, 0], 12); cyl(b, f.dark, .058, .1, [0, .1, -.62], [Z90, 0, 0], 12); cyl(b, f.dark, .058, .1, [0, .1, .38], [Z90, 0, 0], 12); bx(b, f.dark, .04, .07, .06, [-.06, .17, -.25], 0, false); bx(b, f.gun, .03, .09, .04, [0, 0, 0]); return; }
  if (type === 'pistol') { bx(b, f.gun, .03, .1, .045, [0, -.03, .01], [-.25, 0, 0], false); bx(b, f.gun, .032, .045, .19, [0, .035, -.05], 0, false); return; }
  if (type === 'shovel') { cyl(b, f.wood, .016, .8, [0, 0, -.25], [Z90, 0, 0], 6); bx(b, f.metal, .15, .015, .2, [0, 0, -.74], [.1, 0, 0], false); bx(b, f.wood, .1, .02, .02, [0, 0, .15], 0, false); return; }
  if (type === 'flamethrower') { cyl(b, f.gun, .025, .85, [0, .02, -.3], [Z90, 0, 0], 8); cyl(b, f.dark, .04, .12, [0, .02, -.75], [Z90, 0, 0], 8); bx(b, f.gun, .03, .1, .04, [0, -.04, 0], 0, false); bx(b, f.gun, .03, .1, .04, [0, -.04, -.32], 0, false); return; }
  if (type === 'binoculars') return;
  if (type === 'smg') { bx(b, f.wood, .045, .1, .3, [0, -.01, .2], [.12, 0, 0]); bx(b, f.gun, .05, .07, .25, [0, .03, -.08]); cyl(b, f.gun, .025, .3, [0, .035, -.35], [Z90, 0, 0], 10); cyl(b, f.gun, .065, .05, [0, -.05, -.08], 0, 14); return; }
  const mg = type === 'mg', west = mg ? f.nato : type !== 'ak';
  bx(b, west ? f.gun : f.wood, .045, .09, .26, [0, -.01, .24], [.08, 0, 0]); bx(b, f.gun, mg ? .07 : .05, mg ? .12 : .09, mg ? .4 : .32, [0, .03, -.02]); bx(b, f.gun, .03, .09, .04, [0, -.05, .04], [-.3, 0, 0]);
  if (west) { bx(b, f.gun, .02, .03, .14, [0, .1, 0]); cyl(b, f.gun, .028, .28, [0, .03, -.32], [Z90, 0, 0], 10); } else { cyl(b, f.wood, .03, .25, [0, .02, -.3], [Z90, 0, 0], 10); cyl(b, f.gun, .012, .3, [0, .065, -.3], [Z90, 0, 0], 6); }
  cyl(b, f.gun, mg ? .016 : .009, mg ? .5 : .22, [0, .03, mg ? -.66 : -.55], [Z90, 0, 0], 6); bx(b, f.gun, .012, .05, .015, [0, .07, -.46], 0, false);
  if (mg) { seg(b, f.gun, V(0, .02, -.6), V(.08, -.2, -.62), .008); seg(b, f.gun, V(0, .02, -.6), V(-.08, -.2, -.62), .008); bx(b, f.drum, .08, .1, .12, [.07, -.04, -.05]); }
  else if (west) bx(b, f.gun, .03, .14, .06, [0, -.08, -.1], [.2, 0, 0]); else { bx(b, f.gun, .03, .09, .06, [0, -.06, -.1], [.3, 0, 0]); bx(b, f.gun, .03, .08, .06, [0, -.13, -.13], [.65, 0, 0]); }
}
/** 머리 장비. type: 'm1'|'ssh68'|'pith'|'boonie'|'beret'|'cap'|'pakol'|'sailor'|'none' */
function headgear(b, f, type, h, o) {
  const hat = o.hatMat || f.hat, hair = solid(0x2a2018, .9);
  switch (type) {
    case 'm1': case 'ssh68': case 'pith': b.add(gc('helm' + type, () => latheG(HELM[type], 18)), type === 'pith' ? solid(o.hatColor ?? 0x6f7148, .75, 0, {side: THREE.DoubleSide}) : (o.hatMat || f.helmet), [h.x, h.y + .005, h.z]);
      if (type === 'm1' && o.net) sph(b, f.canvas, .152, [h.x, h.y + .03, h.z], [1, .78, 1]); break;
    case 'boonie': b.add(gc('boonC', () => latheG([[0, .03], [.118, .03], [.112, .1], [.09, .135], [0, .14]], 14)), hat, [h.x, h.y + .005, h.z]);
      b.add(gc('boonB', () => latheG([[.1, 0], [.2, -.03], [.2, -.022], [.1, .012]], 18)), hat, [h.x, h.y + .04, h.z]); break;
    case 'beret': sph(b, hair, .1, [h.x, h.y + .01, h.z + .01], [1, 1, 1]); b.add(sphG(), o.hatMat || solid(o.hatColor ?? 0x5a1e22, .9), [h.x + .025, h.y + .085, h.z], [.1, 0, -.28], [.125, .045, .12]); break;
    case 'cap': cyl(b, hat, .108, .1, [h.x, h.y + .07, h.z], 0, 14); cyl(b, hat, .112, .02, [h.x, h.y + .125, h.z - .005], 0, 14); bx(b, hat, .15, .012, .08, [h.x, h.y + .035, h.z - .12], [-.2, 0, 0], false);
      if (o.star ?? !f.nato) sph(b, f.red, .016, [h.x, h.y + .07, h.z - .108]); break;
    case 'pakol': b.add(torusG(.095, .035), hat, [h.x, h.y + .075, h.z], [Z90, 0, 0]); cyl(b, hat, .115, .04, [h.x, h.y + .1, h.z], 0, 14); break;
    case 'sailor': cyl(b, solid(0xf2f2ee, .7), .1, .07, [h.x, h.y + .07, h.z], 0, 14); cyl(b, solid(0xf2f2ee, .7), .135, .015, [h.x, h.y + .11, h.z], 0, 16); cyl(b, solid(0x1d2330, .8), .102, .02, [h.x, h.y + .045, h.z], 0, 14); break;
    case 'turban': sph(b, o.hatMat || solid(o.hatColor ?? 0xd8d0bc, .95), .12, [h.x, h.y + .075, h.z], [1.05, .62, 1.05]); break;
    default: sph(b, hair, .1, [h.x, h.y + .02, h.z + .015], [.98, .9, 1]);
  }
}
/**
 * 병사 한 명을 Batch 에 추가 (미터, 키 ≈1.75, 앞 −z).
 *  addSoldier(b, f, {pose='stand', weapon=f.rifle, helmet=f.helmetType, at=[0,0,0], yaw=0, scale=1, M, uniform, hatColor, hatMat,
 *                    pack=true, webbing=true, item, sling, net})
 *  pose: 'stand'|'aim'|'kneel'|'prone'|'carry'|'crouch'|'point'|'hatch'(허리 위만, 해치용)|'sit'
 *  weapon: 'rifle'|'ak'|'smg'|'mg'|'rpg'|'launcher'|'pistol'|'shovel'|'flamethrower'|'binoculars'|null
 *  helmet: 'm1'|'ssh68'|'pith'|'boonie'|'beret'|'cap'|'pakol'|'sailor'|'turban'|'none'
 *  uniform: UNIFORM 프리셋 이름 또는 Material. item: 'shell'|'box'|null. sling=true 면 들지 않은 소총을 등에 멘다.
 */
export function addSoldier(b, f, o = {}) {
  const pose = o.pose || 'stand', base = POSE[pose] || POSE.stand, wt = o.weapon === undefined ? f.rifle : o.weapon;
  const P = {...base};
  const twoHand = !['binoculars', 'pistol', null, 'none', undefined].includes(wt);
  if (pose !== 'prone' && pose !== 'hatch' && pose !== 'carry' && pose !== 'point' && pose !== 'sit') {
    if (wt === 'binoculars') { P.arms = ARM_BINO; P.hold = false; P.bino = true; }
    else if (wt === 'pistol') { P.arms = ARM_PISTOL; P.hold = false; P.pistol = true; }
    else if (wt === 'launcher' || wt === 'rpg') { P.arms = ARM_SHOULDER; P.hold = true; P.head = [.04, -.02, -.03]; }
    else if (wt === 'flamethrower') { P.arms = ARM_HIP; P.hold = true; }
  }
  if (pose === 'hatch' && wt === 'binoculars') { P.arms = ARM_BINO; P.bino = true; }
  const M = o.M || mat4(o.at || [0, 0, 0], [0, o.yaw || 0, 0], o.scale || 1);
  const u = o.uniform ? (typeof o.uniform === 'string' ? uniformMat(o.uniform) : o.uniform) : f.uniform;
  const body = () => {
    const dy = -P.low, up = a => V(a[0], a[1] + dy, a[2]);
    if (!P.noLegs) { const lg = P.legs.map(a => V(...a));
      for (let s = 0; s < 2; s++) { const hp = lg[s * 3], kn = lg[s * 3 + 1], an = lg[s * 3 + 2]; seg(b, u, hp, kn, .078); seg(b, u, kn, an, .064);
        const kf = P.kneelR && s === 1; bx(b, f.boot, .11, .09, .27, [an.x, an.y - (kf ? .02 : .045), an.z + (kf ? -.02 : -.06)], [kf ? -.9 : 0, 0, 0]); } }
    const pel = V(0, .95 + dy, P.low ? .04 : 0); bx(b, u, .32, .2, .22, [pel.x, pel.y, pel.z]);
    const ch = V(0, 1.24 + dy, 0); b.add(gc('torso', () => new THREE.CapsuleGeometry(.15, .26, 4, 12)), u, [ch.x, ch.y, ch.z], 0, [1.25, 1, .78]);
    const hd = P.head || [0, 0, 0]; const head = V(hd[0], 1.63 + dy + hd[1], hd[2]); cyl(b, f.skin, .05, .12, [head.x * .5, 1.51 + dy, head.z * .5], 0, 8); sph(b, f.skin, .1, [head.x, head.y, head.z], [.92, 1.05, 1]);
    headgear(b, f, o.helmet || f.helmetType, head, o);
    if (o.webbing !== false) { const by = pel.y + .07; b.add(cylG(16), f.web, [0, by, pel.z], 0, [.2, .07, .15]); for (const s of [-1, 1]) { bx(b, f.web, .08, .09, .05, [s * .1, by, pel.z - .15]); seg(b, f.web, V(s * .1, by + .03, -.12), V(s * .12, 1.43 + dy, -.05), .018); seg(b, f.web, V(s * .1, by + .03, .12), V(s * .12, 1.43 + dy, .05), .018); }
      cyl(b, f.drum, .045, .14, [.21, by - .05, pel.z + .06], 0, 10); }
    if (wt === 'flamethrower') { for (const s of [-1, 1]) cyl(b, f.drum, .075, .5, [s * .085, 1.22 + dy, .22], 0, 12); sph(b, f.metal, .06, [0, 1.25 + dy, .3]); seg(b, f.dark, V(.08, .98 + dy, .2), V(.16, 1.0 + dy, -.15), .02); }
    else if (o.pack !== false) { if (f.nato) { bx(b, f.canvas, .3, .3, .14, [0, 1.27 + dy, .19]); cyl(b, f.canvas, .055, .34, [0, 1.46 + dy, .2], [0, 0, Z90], 10); } else { bx(b, f.web, .3, .15, .06, [0, 1.18 + dy, -.135]); bx(b, f.canvas, .16, .18, .08, [-.2, pel.y - .02, pel.z + .05]); } }
    const sh = [V(-.2, 1.42 + dy, 0), V(.2, 1.42 + dy, 0)], A = P.arms.map(up);
    for (let s = 0; s < 2; s++) { seg(b, u, sh[s], A[s * 2], .056); seg(b, u, A[s * 2], A[s * 2 + 1], .047); sph(b, f.skin, .045, [A[s * 2 + 1].x, A[s * 2 + 1].y, A[s * 2 + 1].z]); }
    const hR = A[3], hL = A[1];
    if (P.hold && twoHand) { const d = hL.clone().sub(hR).normalize(); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, -1), d); b.tf(new THREE.Matrix4().compose(hR, q, V(1, 1, 1)), () => weapon(b, f, wt)); }
    else if (P.pistol) b.tf(mat4([hR.x, hR.y, hR.z], [0, .1, 0]), () => weapon(b, f, 'pistol'));
    else if (P.bino) { const m = hR.clone().add(hL).multiplyScalar(.5); for (const s of [-1, 1]) cyl(b, f.gun, .028, .13, [m.x + s * .04, m.y + .01, m.z - .02], [Z90, 0, 0], 10); }
    else if (o.sling !== false && pose !== 'hatch') { b.tf(new THREE.Matrix4().compose(V(0, 1.2 + dy, .2), new THREE.Quaternion().setFromUnitVectors(V(0, 0, -1), V(-.5, .85, 0).normalize()), V(1, 1, 1)), () => weapon(b, f, ['ak', 'rifle', 'smg'].includes(wt) ? wt : f.rifle)); }
    const item = o.item ?? P.item;
    if (item === 'shell') b.add(shellG(), f.brass, [-.34, 1.0 + dy, -.33], [0, 0, -Z90]);
    else if (item === 'box') bx(b, f.wood, .5, .22, .3, [0, 1.0 + dy, -.36]);
  };
  b.tf(M, () => { if (P.prone) b.tf(mat4([0, .13, .85], [-Z90, 0, 0]), body); else body(); });
  return b;
}
/** 병사 한 명을 독립 Group 으로 (미터 단위, 스케일 미적용): soldier(f, opts) — opts 는 addSoldier 와 같음 */
export function soldier(f, o = {}) { const b = new Batch(); addSoldier(b, f, o); const g = b.build(); g.userData.kind = 'soldier'; return g; }
/** 여러 병사(승무원·포병)를 Batch 에: crew(b, f, [opts,...], M?) — 각 opts 는 addSoldier 옵션. M 을 주면 전체에 변환 적용 */
export function crew(b, f, members, M) { const run = () => { for (const m of members) addSoldier(b, f, m); }; if (M) b.tf(M, run); else run(); return b; }
/**
 * 포병 배치 프리셋 (포는 원점, 앞 −z, 포미는 +z 쪽): gunCrew(n=3, {back=1.0, spread=1.0, helmet, uniform, hatColor, weapon}) → addSoldier 옵션 배열
 *  역할 순서: 장전수(포탄 운반) · 사수(웅크림) · 지휘자(가리킴/쌍안경) · 탄약수(상자) · 경계(소총)
 */
export function gunCrew(n = 3, o = {}) {
  const k = o.spread ?? 1, bk = o.back ?? 1.0, base = {helmet: o.helmet, uniform: o.uniform, hatColor: o.hatColor};
  const L = [{pose: 'carry', at: [-.95 * k, 0, bk + .8], yaw: .7}, {pose: 'crouch', weapon: null, at: [.9 * k, 0, bk + .05], yaw: -.3}, {pose: 'point', weapon: null, at: [2.0 * k, 0, bk + 1.3], yaw: -.4},
    {pose: 'stand', weapon: 'binoculars', at: [-2.0 * k, 0, bk + 1.6], yaw: .5}, {pose: 'kneel', weapon: o.weapon, at: [1.6 * k, 0, bk + 2.4], yaw: -.2}, {pose: 'carry', item: 'box', at: [-.3 * k, 0, bk + 2.2], yaw: .1}];
  return L.slice(0, n).map(m => ({...base, ...m}));
}

// ═════════ 조립 도우미 ═════════
/** Batch/Object3D 목록을 Group 으로: assemble(parts, scale=1, userData={}) — Batch 는 build(), 그림자 켬 */
export function assemble(parts, scale = 1, ud = {}) {
  const g = new THREE.Group(); for (const p of parts) { if (!p) continue; if (p instanceof Batch) { if (!p.empty) g.add(p.build()); } else g.add(p); }
  g.scale.setScalar(scale); Object.assign(g.userData, ud);
  g.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; if (o.isMesh) o.receiveShadow = true; });
  return g;
}
/** 발자국(가로·세로 최대)이 max 를 넘으면 균일 축소. 지면(min y)이 0 아래면 올림. userData.hover 가 있는 항공기는 아무것도 하지 않음. fitFootprint(obj, max=.9) → obj */
export function fitFootprint(obj, max = .9) {
  if (obj.userData.hover != null || obj.userData.cat === 'air') return obj; // 항공기: 그림자 자식이 y=−hover 에 있으므로 올림·축소 모두 생략
  obj.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(obj); if (box.isEmpty()) return obj;
  const w = Math.max(box.max.x - box.min.x, box.max.z - box.min.z); if (w > max) obj.scale.multiplyScalar(max / w);
  obj.updateMatrixWorld(true); const b2 = new THREE.Box3().setFromObject(obj); if (b2.min.y < -.02 && obj.userData.hover == null) obj.position.y -= b2.min.y;
  return obj;
}
/** 물체를 감싼 그룹으로 감싸 회전/위치를 쉽게: wrap(obj) → Group */
export function wrap(obj) { const g = new THREE.Group(); g.add(obj); return g; }

// ═════════ 파라메트릭 빌더 ═════════
/**
 * 궤도 차량 (전차·자주포·장갑차). 미터 단위로 그리고 scale(기본 VEH)로 줄인 Group 반환. userData.turret = 포탑 Group(있으면).
 *  trackedVehicle(f, {len=6.6, width=3.3, height=1.8, wheels=6, wheelR=.36, sprY=.6, rollers=0, trackW,
 *     glacis=.2, rearSlope=true, skirts=false, turret='wedge'|'dome'|'box'|'none'|fn(tb,f,d), turretZ=-.25, turretScale,
 *     turretOpts:{...turretBox 옵션}, gun:{len,r,brake,evac}, driver:[x,z]|null, top:fn(b,f,d)→Object3D?, crew:[addSoldier opts (포탑 좌표)],
 *     hullCrew:[opts (차체 좌표)], decals=true, antenna=true, scale=VEH})
 *  d = {L, W, H, hb(펜더 높이), tx(궤도 중심 x), iw(차체 내폭)}
 */
export function trackedVehicle(f, s = {}) {
  const L = s.len ?? 6.6, W = s.width ?? 3.3, H = s.height ?? 1.8, wr = s.wheelR ?? .36, sprY = s.sprY ?? .6, linkW = s.trackW ?? W * .18;
  const b = new Batch(), tb = new Batch(), tx = W / 2 - linkW / 2 - .02, hb = s.fender ?? Math.max(sprY * 2 - .04, H * .64), iw = W - 2 * linkW + .1;
  const d = {L, W, H, hb, tx, iw};
  for (const sd of [-1, 1]) trackAssembly(b, f, {x: sd * tx, front: -L / 2 + .55, rear: L / 2 - .5, sprY, wr, wheels: s.wheels ?? 6, linkW, rollers: s.rollers ?? 0});
  b.add(sideExtrude([[-L / 2 + .65, .3], [-L / 2, hb], [L / 2 - .06, hb], [L / 2 - .06, .48], [L / 2 - .4, .3]], iw, .05), f.camo);
  const gl = s.glacis ?? .2, rs = s.rearSlope === false ? 0 : Math.min(.4, L * .06);
  b.add(sideExtrude([[-L / 2, hb - .02], [-L / 2 + L * gl, H], [L / 2 - rs, H], [L / 2, H - rs * .8], [L / 2, hb - .02]], W - .08, .07), f.camo);
  for (const sd of [-1, 1]) { headlight(b, f, [sd * (W / 2 - .3), hb + .12, -L / 2 - .05]); bx(b, f.metal, .14, .12, .2, [sd * .7, .55, -L / 2 + .15]);
    if (s.skirts) for (let i = 0; i < 4; i++) bx(b, f.camo, .06, (hb - .4), L * .22, [sd * (W / 2 - .02), hb - (hb - .4) / 2, -L * .33 + i * L * .23]);
    if (s.decals !== false) decal(b, f, [sd * (W / 2 + (s.skirts ? .035 : -.03)), s.skirts ? hb * .7 : (hb + H) / 2 + .02, L * .17], sd, .45); }
  const dv = s.driver === undefined ? [f.nato ? 0 : -W * .15, -L / 2 + L * gl + .3] : s.driver;
  if (dv) hatch(b, f, [dv[0], H + .02, dv[1]], .3, 3);
  const o = onSlope(-L / 2, hb - .02, -L / 2 + L * gl, H, .4, .05); for (let i = 0; i < 4; i++) bx(b, f.track, .5, .06, .2, [-.9 + i * .6, o.p[1], o.p[2]], [o.rx, 0, 0], false);
  for (let k = 0; k < 6; k++) bx(b, f.dark, W * .6, .025, .09, [0, H + .01, L / 2 - rs - .3 - k * .25], 0, false);
  if (s.antenna !== false && s.turret === 'none') antenna(b, f, [W * .35, H, L * .3]);
  const extra = s.top ? s.top(b, f, d) : null;
  if (s.hullCrew) crew(b, f, s.hullCrew);
  let tur = null; const tt = s.turret ?? 'wedge';
  if (tt !== 'none') {
    const ts = s.turretScale ?? (tt === 'box' ? 1 : W / 3.4);
    tb.at([0, 0, 0], 0, ts, () => {
      if (typeof tt === 'function') tt(tb, f, d);
      else if (tt === 'wedge') turretWedge(tb, f, {gun: s.gun});
      else if (tt === 'dome') turretDome(tb, f, {gun: s.gun});
      else if (tt === 'box') turretBox(tb, f, {...(s.turretOpts || {}), ...(s.gun ? {gun: s.gun} : {})});
    });
    if (s.crew) crew(tb, f, s.crew);
    tur = tb.build(); tur.position.set(0, H, s.turretZ ?? -.25);
  }
  const g = assemble([b, tur, extra], s.scale ?? VEH, {turret: tur, dims: d});
  return g;
}
/**
 * 바퀴형 장갑차 (BTR/BRDM/장륜 자주포 차체). wheeledVehicle(f, {len=7, width=2.9, height=2.0, axles:[z...]|n=4, wheelR=.55, clearance=.5,
 *    nose=1.0(앞 경사 길이), turret='btr'|'none'|fn(tb,f,d), turretZ=-1.0, gun, top:fn(b,f,d)→Object3D?, crew, hullCrew, scale=VEH})
 *  d = {L, W, H, base(차체 바닥 y)}
 */
export function wheeledVehicle(f, s = {}) {
  const L = s.len ?? 7, W = s.width ?? 2.9, H = s.height ?? 2.0, wr = s.wheelR ?? .55, base = s.clearance ?? .5, nose = s.nose ?? 1.0;
  const n = Array.isArray(s.axles) ? s.axles.length : (s.axles ?? 4);
  const zs = Array.isArray(s.axles) ? s.axles : Array.from({length: n}, (_, i) => -L / 2 + 1.1 + i * (L - 2.2) / Math.max(1, n - 1));
  const b = new Batch(), tb = new Batch(), mid = base + (H - base) * .5, d = {L, W, H, base};
  const hull = sideExtrude([[-L / 2 + nose * .85, base], [-L / 2, mid], [-L / 2 + nose, H], [L / 2 - nose * .5, H], [L / 2, mid + .1], [L / 2 - nose * .4, base]], W * .9, .06);
  { const p = hull.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > mid) p.setX(i, p.getX(i) * (1 - (y - mid) / (H - mid) * .2)); } hull.computeVertexNormals(); }
  b.add(hull, f.camo); bx(b, f.camo, W * .7, .3, L * .82, [0, base + .1, 0]);
  wheelSet(b, f, {x: W / 2 - .2, zs, r: wr, w: .38, axle: false});
  for (const sd of [-1, 1]) { headlight(b, f, [sd * W * .3, mid + .2, -L / 2 + nose * .1]); decal(b, f, [sd * (W * .45 + .01), mid + .25, L * .18], sd, .5, .2);
    bx(b, f.camo, .05, .5, .7, [sd * W * .455, mid + .05, -.1], [0, 0, sd * .05]); }
  for (const sd of [-1, 1]) { bx(b, f.camo, W * .3, .05, .5, [sd * W * .17, H, -L / 2 + nose + .3]); bx(b, f.glass, W * .25, .1, .04, [sd * W * .17, H - .08, -L / 2 + nose - .02], [-.6, 0, 0], false); }
  for (let k = 0; k < 6; k++) bx(b, f.dark, W * .55, .025, .09, [0, H + .01, L / 2 - nose * .5 - .3 - k * .2], 0, false);
  if (s.antenna !== false) antenna(b, f, [W * .35, H, L * .25]);
  const extra = s.top ? s.top(b, f, d) : null; if (s.hullCrew) crew(b, f, s.hullCrew);
  let tur = null; const tt = s.turret ?? 'btr';
  if (tt !== 'none') {
    if (typeof tt === 'function') tt(tb, f, d);
    else { tb.add(latheG([[0, 0], [.62, 0], [.6, .25], [.45, .5], [0, .56]], 24), f.camo); bx(tb, f.camo, .36, .3, .3, [0, .3, -.55]); gunBarrel(tb, f, {p: [0, .3, -.65], len: 1.7, r: .045, sleeve: false, mat: f.gun, ...(s.gun || {})}); cyl(tb, f.gun, .018, .6, [.15, .32, -.9], [Z90, 0, 0], 6); bx(tb, f.glass, .12, .06, .04, [-.2, .42, -.48]); }
    if (s.crew) crew(tb, f, s.crew); tur = tb.build(); tur.position.set(0, H, s.turretZ ?? -1.0);
  }
  return assemble([b, tur, extra], s.scale ?? VEH, {turret: tur, dims: d});
}
/**
 * 트럭 (보급·견인·로켓 발사 차대). truck(f, {len=7, width=2.5, axles:[z...]|n, wheelR=.55, dual=false, cab='nose'|'flat'|'armored',
 *    cabLen, bed='canvas'|'open'|'flat'|'none', paint=f.camo, top:fn(b,f,d)→Object3D?, crew, scale=VEH})
 *  d = {L, W, frameY, bedY, z0(적재함 앞), z1(뒤), cabEnd}
 */
export function truck(f, s = {}) {
  const L = s.len ?? 7, W = s.width ?? 2.5, wr = s.wheelR ?? .55, P = s.paint || f.camo, cab = s.cab ?? 'nose';
  const cabLen = s.cabLen ?? (cab === 'nose' ? 2.9 : cab === 'armored' ? 2.4 : 1.9), z0c = -L / 2, cabEnd = z0c + cabLen;
  const n = Array.isArray(s.axles) ? s.axles.length : (s.axles ?? 3);
  const zs = Array.isArray(s.axles) ? s.axles : (n === 2 ? [z0c + 1.1, L / 2 - 1.4] : Array.from({length: n}, (_, i) => i === 0 ? z0c + 1.1 : L / 2 - 1.0 - (n - 1 - i) * 1.35));
  const b = new Batch(), frameY = wr + .2, bedY = frameY + .35, d = {L, W, frameY, bedY, z0: cabEnd + .15, z1: L / 2, cabEnd};
  for (const sd of [-1, 1]) bx(b, f.dark, .14, .22, L - .3, [sd * .45, frameY, .1], 0, false);
  wheelSet(b, f, {x: W / 2 - .22, zs, r: wr, w: .34, dual: s.dual ?? false});
  for (const z of zs) for (const sd of [-1, 1]) bx(b, P, .45, .05, wr * 2.3, [sd * (W / 2 - .2), wr * 2 + .1, z], 0, false);
  bx(b, f.dark, W * .9, .18, .16, [0, frameY + .05, z0c - .05]);
  if (cab === 'nose') {
    bx(b, P, W * .55, .85, 1.35, [0, frameY + .55, z0c + .7]); bx(b, f.dark, W * .5, .6, .05, [0, frameY + .55, z0c + .01], 0, false);
    for (let k = 0; k < 6; k++) bx(b, f.metal, W * .46, .03, .02, [0, frameY + .32 + k * .09, z0c - .02], 0, false);
    for (const sd of [-1, 1]) { bx(b, P, .4, .12, 1.3, [sd * W * .36, wr * 2 + .1, z0c + .75], [sd * .15, 0, 0]); headlight(b, f, [sd * W * .34, frameY + .45, z0c + .2]); }
    const cz = z0c + 1.4, cl = cabLen - 1.4; bx(b, P, W * .95, 1.25, cl, [0, frameY + .8, cz + cl / 2]); bx(b, P, W * .97, .06, cl + .05, [0, frameY + 1.45, cz + cl / 2]);
    bx(b, f.glass, W * .85, .5, .04, [0, frameY + 1.12, cz - .01], [-.12, 0, 0], false); for (const sd of [-1, 1]) bx(b, f.glass, .04, .42, cl * .55, [sd * W * .48, frameY + 1.1, cz + cl * .4], 0, false);
    for (const sd of [-1, 1]) { cyl(b, f.dark, .015, .45, [sd * W * .52, frameY + 1.1, cz + .05], 0, 6); bx(b, f.dark, .04, .18, .12, [sd * W * .55, frameY + 1.25, cz + .05], 0, false); }
  } else if (cab === 'flat') {
    bx(b, P, W * .98, 1.7, cabLen, [0, frameY + .95, z0c + cabLen / 2]); bx(b, f.glass, W * .86, .65, .04, [0, frameY + 1.35, z0c - .01], [-.08, 0, 0], false);
    bx(b, f.dark, W * .7, .35, .04, [0, frameY + .45, z0c - .01], 0, false); for (const sd of [-1, 1]) { headlight(b, f, [sd * W * .38, frameY + .42, z0c - .02]); bx(b, f.glass, .04, .5, cabLen * .5, [sd * W * .495, frameY + 1.35, z0c + cabLen * .35], 0, false); bx(b, f.dark, .04, .2, .14, [sd * W * .56, frameY + 1.5, z0c + .1], 0, false); }
    bx(b, P, W * .98, .1, cabLen + .04, [0, frameY + 1.82, z0c + cabLen / 2]);
  } else {
    b.add(sideExtrude([[z0c + .5, frameY - .1], [z0c, frameY + .6], [z0c + .7, frameY + 1.75], [cabEnd, frameY + 1.75], [cabEnd, frameY - .1]], W, .05), P);
    { const o2 = onSlope(z0c, frameY + .6, z0c + .7, frameY + 1.75, .55, .04); for (const sd of [-1, 0, 1]) bx(b, f.glass, W * .25, .22, .04, [sd * W * .3, o2.p[1], o2.p[2]], [o2.rx, 0, 0], false); }
    for (const sd of [-1, 1]) { headlight(b, f, [sd * W * .38, frameY + .45, z0c + .2]); bx(b, f.glass, .04, .2, .4, [sd * W * .5, frameY + 1.35, z0c + 1.3], 0, false); }
  }
  for (const sd of [-1, 1]) { cyl(b, f.drum, .28, .9, [sd * (W / 2 - .3), frameY - .15, cabEnd + .6], [Z90, 0, 0], 14); decal(b, f, [sd * (W * .49 + .02), frameY + .9, z0c + cabLen * .7], sd, .42); }
  const bed = s.bed ?? 'canvas', bl = L / 2 - d.z0, bz = d.z0 + bl / 2;
  if (bed !== 'none') { bx(b, P, W, .12, bl, [0, bedY, bz]);
    if (bed !== 'flat') { for (const sd of [-1, 1]) bx(b, P, .06, .55, bl, [sd * (W / 2 - .03), bedY + .32, bz]); bx(b, P, W, .55, .06, [0, bedY + .32, d.z0 + .03]); bx(b, P, W, .55, .06, [0, bedY + .32, L / 2 - .03]);
      for (let k = 0; k < 5; k++) for (const sd of [-1, 1]) bx(b, f.dark, .07, .55, .05, [sd * (W / 2 - .02), bedY + .32, d.z0 + .3 + k * (bl - .6) / 4], 0, false); }
    if (bed === 'canvas') { const cg = gc(`cv${W},${bl}`, () => { const g = new THREE.CylinderGeometry(W / 2, W / 2, bl, 16, 1, false, -Z90, Math.PI); g.rotateX(Z90); return g; });
      bx(b, f.canvas, W * 1.0, .9, bl, [0, bedY + 1.05, bz], 0, true); b.add(cg, f.canvas, [0, bedY + 1.5, bz], [0, 0, 0], [1, .45, 1]); for (let k = 0; k < 4; k++) bx(b, f.dark, W * 1.01, .04, .05, [0, bedY + 1.2, d.z0 + .2 + k * (bl - .4) / 3], 0, false); } }
  if (s.dual === undefined || s.dual === false) for (const z of zs) for (const sd of [-1, 1]) bx(b, f.dark, .12, .14, .4, [sd * .45, frameY - .15, z]);
  const extra = s.top ? s.top(b, f, d) : null; if (s.crew) crew(b, f, s.crew);
  return assemble([b, extra], s.scale ?? VEH, {dims: d});
}
/**
 * 견인포 + 포병 (M101·D-30·L118·박격포가 아닌 바퀴 달린 포). 미터 단위, scale 기본 CREW.
 *  towedGun(f, {trail='split'|'tri'|'box'|'none', barrel:{len=3.4, r=.085, brake=true|'big', evac}, shield=true, shieldW=2.5,
 *     wheelR=.4, track=1.0(바퀴 x), elev=.32, pivotY=1.02, crew=3|[opts]|0, crewOpts:{helmet,uniform,...}, ammo=true, flag=kind|false,
 *     sandbags=false, extra:fn(b,f), scale=CREW})
 */
export function towedGun(f, s = {}) {
  const b = new Batch(), Z = Z90, trail = s.trail ?? 'split', wr = s.wheelR ?? .4, tr = s.track ?? 1.0, br = {len: 3.4, r: .085, brake: true, ...(s.barrel || {})};
  const py = s.pivotY ?? (trail === 'tri' ? 1.15 : 1.02), lift = trail === 'tri' ? .12 : 0, elev = s.elev ?? .32;
  for (const sd of [-1, 1]) { const wy = wr + .14 + lift; b.add(torusG(wr, .14), f.rubber, [sd * tr, wy, .2], [0, Z, 0]); cyl(b, f.camo, wr * .82, .22, [sd * tr, wy, .2], [0, 0, Z], 18); cyl(b, f.metal, wr * .3, .3, [sd * tr, wy, .2], [0, 0, Z], 10);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; cyl(b, f.metal, .025, .26, [sd * tr, wy + Math.sin(a) * wr * .55, .2 + Math.cos(a) * wr * .55], [0, 0, Z], 6); } }
  cyl(b, f.dark, .07, tr * 2, [0, wr + .14 + lift, .2], [0, 0, Z], 10);
  if (trail === 'tri') { cyl(b, f.camo, .35, .5, [0, .25, .1], 0, 16); cyl(b, f.dark, .55, .06, [0, .03, .1], 0, 16); bx(b, f.camo, .9, .4, 1.0, [0, py - .35, .1]);
    for (const a of [Math.PI, Math.PI / 3, -Math.PI / 3]) b.at([0, .15, .1], [0, a, 0], 1, () => { bx(b, f.camo, .2, .22, 2.6, [0, 0, -1.35], [-.04, 0, 0]); bx(b, f.dark, .5, .1, .4, [0, -.1, -2.6]); }); }
  else { bx(b, f.camo, .9, .36, 1.3, [0, .78, .15]); }
  if (s.shield !== false) { const sw = (s.shieldW ?? 2.5) / 2; const sh = new THREE.Shape([[-sw + .1, 0], [sw - .1, 0], [sw, .85], [.3, 1.0], [.3, .72], [-.3, .72], [-.3, 1.0], [-sw, .85]].map(([x, y]) => new THREE.Vector2(x, y)));
    const g = gc(`shield${sw}`, () => new THREE.ExtrudeGeometry(sh, {depth: .03, bevelEnabled: true, bevelThickness: .015, bevelSize: .015, bevelSegments: 1}));
    b.add(g, f.camo, [0, py - .52 + lift * .5, -.4], [-.12, 0, 0]); if (trail !== 'tri') bx(b, f.camo, sw * 1.75, .32, .04, [0, .33, -.4]); }
  b.tf(mat4([0, py, .1], [elev, 0, 0]), () => {
    gunBarrel(b, f, {p: [0, 0, -.2], len: br.len, r: br.r, brake: br.brake, evac: br.evac, sleeve: false});
    cyl(b, f.camo, br.r * 2.2, Math.min(1.5, br.len * .44), [0, 0, -.35], [Z, 0, 0], 16); for (const sd of [-1, 1]) cyl(b, f.camo, br.r * .9, Math.min(1.7, br.len * .5), [sd * br.r * 1.3, br.r * 2.3, -.55], [Z, 0, 0], 10);
    bx(b, f.metal, br.r * 5, br.r * 5, .5, [0, 0, .75]); cyl(b, f.metal, .025, .3, [.25, 0, .85], [0, 0, Z], 6);
  });
  if (trail === 'split') for (const sd of [-1, 1]) b.tf(mat4([sd * .18, .62, .6], [.16, sd * .32, 0]), () => { bx(b, f.camo, .22, .26, 3.1, [0, 0, 1.55]); bx(b, f.dark, .55, .32, .06, [0, -.15, 3.08]); cyl(b, f.metal, .025, .5, [0, .18, 2.6], [0, 0, Z], 6); });
  else if (trail === 'box') b.tf(mat4([0, .6, .5], [.2, 0, 0]), () => { bx(b, f.camo, .5, .3, 3.0, [0, 0, 1.5]); bx(b, f.dark, .7, .3, .08, [0, -.15, 3.0]); b.add(torusG(.16, .025), f.metal, [0, .12, 2.6], [Z, 0, 0]); for (const sd of [-1, 1]) bx(b, f.camo, .08, .2, 1.4, [sd * .35, -.05, .9], [0, sd * .18, 0]); });
  bx(b, f.dark, .18, .2, .25, [.42, py + .28, -.1]); cyl(b, f.glass, .04, .05, [.42, py + .31, -.24], [Z, 0, 0], 10);
  if (s.ammo !== false) { for (const [p, r] of [[[-1.45, .13, .95], 0], [[-1.45, .38, .95], .1], [[-1.9, .13, 1.2], .4]]) crate(b, f, p, [.62, .25, .4], r); for (let i = 0; i < 3; i++) b.add(shellG(), f.brass, [-.9 + i * .17, .08, 1.55], [0, 0, Z]); }
  if (s.sandbags) sandbagRing(b, f, {c: [0, 0, .6], r: 3.1, from: -1.6, to: 1.6, layers: 3});
  const cr = s.crew ?? 3; if (cr) crew(b, f, Array.isArray(cr) ? cr : gunCrew(cr, s.crewOpts || {}));
  if (s.flag !== false) flag(b, f, [-1.3, 0, 2.1], {kind: s.flag || undefined});
  if (s.extra) s.extra(b, f);
  return assemble([b], s.scale ?? CREW);
}
/**
 * 보병 분대 Group. infantrySquad(f, {members:[addSoldier opts...], weapon, heavy, helmet, uniform, flag=true|kind, scale=INF, extra:fn(b,f)})
 *  members 를 주지 않으면 5인 기본 대형(사격·무릎쏴·경계)을 만든다. heavy = 분대 지원화기 ('mg'|'rpg'|'launcher' 등).
 */
export function infantrySquad(f, s = {}) {
  const b = new Batch(), w = s.weapon ?? f.rifle, heavy = s.heavy ?? (f.nato ? 'mg' : 'rpg'), base = {helmet: s.helmet, uniform: s.uniform, hatColor: s.hatColor};
  const mem = s.members || [{pose: 'aim', weapon: w, at: [-1.5, 0, -1.0], yaw: .15}, {pose: 'kneel', weapon: heavy, at: [1.3, 0, -1.2], yaw: -.1}, {pose: 'stand', weapon: w, at: [.1, 0, .7]},
    {pose: 'kneel', weapon: w, at: [-1.9, 0, 1.4], yaw: .3}, {pose: 'aim', weapon: w, at: [1.8, 0, 1.3], yaw: -.2}];
  for (const m of mem) addSoldier(b, f, {...base, ...m});
  if (s.flag !== false) flag(b, f, [-.4, 0, 2.3], {kind: typeof s.flag === 'string' ? s.flag : undefined});
  if (s.extra) s.extra(b, f);
  return assemble([b], s.scale ?? INF);
}
