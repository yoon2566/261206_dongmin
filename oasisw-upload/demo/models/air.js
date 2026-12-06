/**
 * air.js — 냉전 항공 유닛 3D 모델 (three.js r160, 프리미티브만).
 *  규약: 1칸=1, 앞=−Z. 반환 Group 의 원점 = 기체 중심. userData.hover = 비행 고도(칸),
 *        userData.shadow = 지면 그림자(자식, y=−hover), userData.update(t) = 로터 회전.
 *  내부는 미터로 그리고 기체마다 S 로 줄인다.
 */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// ═════════ 공통 유틸 (battlefield3d.html 에서 복사) ═════════
const PI = Math.PI, Z90 = PI / 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _e = new THREE.Euler(), _q = new THREE.Quaternion();
function mat4(p = [0, 0, 0], r = [0, 0, 0], s = 1) { if (typeof s === 'number') s = [s, s, s]; _e.set(r[0] || 0, r[1] || 0, r[2] || 0, r[3] || 'XYZ'); _q.setFromEuler(_e); return new THREE.Matrix4().compose(V(p[0], p[1], p[2]), _q, V(s[0], s[1], s[2])); }
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const ENV_I = .5;
function std(color, rough = .8, metal = 0, extra = {}) { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.envMapIntensity = ENV_I; return m; }
const GC = new Map(); const gc = (k, f) => { if (!GC.has(k)) GC.set(k, f()); return GC.get(k); };
const boxG = () => gc('box', () => new THREE.BoxGeometry(1, 1, 1));
const cylG = (s = 16) => gc('cyl' + s, () => new THREE.CylinderGeometry(1, 1, 1, s));
const sphG = () => gc('sph', () => new THREE.SphereGeometry(1, 18, 12));
const planeG = () => gc('plane', () => new THREE.PlaneGeometry(1, 1));
const rbox = (w, h, d, r) => gc(`rb${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 2, r ?? Math.min(w, h, d) * .18));
const torusG = (r, t) => gc(`to${r},${t}`, () => new THREE.TorusGeometry(r, t, 8, 24));

const KEEP = ['position', 'normal', 'uv'];
function boxUV(g, su, sv) { const p = g.attributes.position, uv = g.attributes.uv, a = V(), b = V(), c = V(), n = V();
  for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); n.subVectors(c, b).cross(a.clone().sub(b));
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    for (let k = 0; k < 3; k++) { const x = p.getX(i + k), y = p.getY(i + k), z = p.getZ(i + k); let u, v; if (ay >= ax && ay >= az) { u = x; v = z; } else if (ax >= az) { u = z; v = y; } else { u = x; v = y; } uv.setXY(i + k, u * su, v * sv); } } }
class Batch {
  constructor() { this.m = new Map(); this.st = [new THREE.Matrix4()]; }
  get cur() { return this.st[this.st.length - 1]; }
  tf(m, fn) { this.st.push(this.cur.clone().multiply(m)); fn(); this.st.pop(); }
  add(geo, mat, p, r, s) { this.addM(geo, mat, mat4(p, r, s)); }
  addM(geo, mat, m) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(this.cur.clone().multiply(m));
    for (const k of Object.keys(g.attributes)) if (!KEEP.includes(k)) g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const ub = mat.userData.uvBox; if (ub) boxUV(g, ub[0], ub[1]);
    if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g); }
  build(cast = true, recv = true) { const grp = new THREE.Group(); for (const [mat, gs] of this.m) { const mesh = new THREE.Mesh(mergeGeometries(gs), mat); mesh.castShadow = cast && !mat.transparent; mesh.receiveShadow = recv; grp.add(mesh); } return grp; }
}
const bx = (b, m, w, h, d, p, r, round = true) => round ? b.add(rbox(w, h, d), m, p, r) : b.add(boxG(), m, p, r, [w, h, d]);
const cyl = (b, m, r, h, p, rot, seg = 16) => b.add(cylG(seg), m, p, rot, [r, h, r]);
const cylZ = (b, m, r, h, p, seg = 16) => cyl(b, m, r, h, p, [Z90, 0, 0], seg);   // 축이 z 방향
const cylX = (b, m, r, h, p, seg = 16) => cyl(b, m, r, h, p, [0, 0, Z90], seg);   // 축이 x 방향
const sph = (b, m, r, p, s = [1, 1, 1]) => b.add(sphG(), m, p, [0, 0, 0], [r * s[0], r * s[1], r * s[2]]);
function seg(b, m, a, c, r) { const d = c.clone().sub(a), len = d.length(); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()); b.addM(gc(`cap${r},${len.toFixed(3)}`, () => new THREE.CapsuleGeometry(r, len, 3, 10)), m, new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(.5), q, V(1, 1, 1))); }
function sideExtrude(pts, width, bev = .06) { const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))); const d = Math.max(.001, width - 2 * bev); const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 6}); g.rotateY(-Math.PI / 2); g.translate(d / 2, 0, 0); return g; }
function topExtrude(pts, h, bev = .06) { const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); const d = Math.max(.001, h - 2 * bev); const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 6}); g.rotateX(-Math.PI / 2); g.translate(0, bev, 0); return g; }

// ═════════ 캔버스 텍스처 ═════════
function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, srgb = true, rep = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
function camoTex(base, cols, seed, blob = 1) { const [c, g] = canvas(256); const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (const col of cols) { g.fillStyle = col; for (let i = 0; i < 9; i++) { const cx = R() * 256, cy = R() * 256, n = 4 + (R() * 5 | 0); for (let j = 0; j < n; j++) { const x = cx + (R() - .5) * 55 * blob, y = cy + (R() - .5) * 34 * blob, rx = (12 + R() * 22) * blob, ry = (8 + R() * 14) * blob, a = R() * Math.PI;
    for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { g.beginPath(); g.ellipse(x + ox, y + oy, rx, ry, a, 0, Math.PI * 2); g.fill(); } } } }
  const id = g.getImageData(0, 0, 256, 256), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (R() - .5) * 10; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0); return tex(c); }
function starPath(g, cx, cy, ro, ri, rot = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? ri : ro, a = rot + i * Math.PI / 5; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); }
function blobTex() { const [c, g] = canvas(128); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.55, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c, true, false); }

/** 국적 표식 텍스처 → {tex, aspect(가로/세로)} */
function insigniaTex(kind) {
  const wide = ['usaf', 'cn'].includes(kind) || kind.startsWith('txt:');
  const W = kind.startsWith('txt:') ? 512 : wide ? 256 : 128, H = kind.startsWith('txt:') ? 96 : 128;
  const [c, g] = canvas(W, H); const cx = W / 2, cy = H / 2;
  const circ = (r, col, x = cx, y = cy) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const bands = (cols) => { const w = W / cols.length; cols.forEach((col, i) => { g.fillStyle = col; g.fillRect(i * w, 0, w + 1, H); }); };
  switch (kind) {
    case 'usaf': // 별-막대 (미 공군·육군)
      g.fillStyle = '#1b3a8c'; g.fillRect(10, 36, 236, 56); g.fillStyle = '#fff'; g.fillRect(18, 44, 220, 40); g.fillStyle = '#b22234'; g.fillRect(18, 57, 220, 14);
      circ(56, '#1b3a8c'); g.fillStyle = '#fff'; starPath(g, cx, cy + 3, 50, 19); g.fill(); break;
    case 'nato': circ(58, '#1f4fa8'); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.stroke(); g.fillStyle = '#fff'; starPath(g, 64, 67, 44, 17); g.fill(); break;
    case 'su': case 'warsaw': // 흰 테 두른 붉은 별
      g.fillStyle = '#b3261e'; starPath(g, 64, 68, 63, 26); g.fill(); g.fillStyle = '#fff'; starPath(g, 64, 68, 56, 23); g.fill(); g.fillStyle = '#c8261c'; starPath(g, 64, 68, 47, 19); g.fill(); break;
    case 'cn': // 중국 인민해방군 공군: 붉은 별+八一, 양옆 붉은 막대
      g.fillStyle = '#d42a1f'; g.fillRect(8, 48, 240, 32); g.fillStyle = '#f2c41c'; g.fillRect(8, 56, 240, 4); g.fillRect(8, 68, 240, 4);
      g.fillStyle = '#f2c41c'; starPath(g, cx, cy + 4, 62, 25); g.fill(); g.fillStyle = '#d42a1f'; starPath(g, cx, cy + 4, 54, 21); g.fill();
      g.fillStyle = '#f2c41c'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('八一', cx, cy + 6); break;
    case 'pl': { // 폴란드 체크무늬
      const q = [['#fff', 0, 0], ['#dc143c', 1, 0], ['#dc143c', 0, 1], ['#fff', 1, 1]];
      for (const [col, i, j] of q) { g.fillStyle = col === '#fff' ? '#dc143c' : '#fff'; g.fillRect(8 + i * 56, 8 + j * 56, 56, 56); g.fillStyle = col; g.fillRect(16 + i * 48, 16 + j * 48, 48, 48); } break; }
    case 'ro': circ(60, '#002b7f'); circ(41, '#fcd116'); circ(21, '#ce1126'); break;
    case 'cs': { // 체코슬로바키아: 청·백·적 3분할 원
      const sec = (a0, a1, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 60, a0, a1); g.closePath(); g.fill(); };
      sec(-5 * PI / 6, -PI / 6, '#fff'); sec(-PI / 6, PI / 2, '#d7141a'); sec(PI / 2, 7 * PI / 6, '#11457e'); break; }
    case 'fr': circ(60, '#ce1126'); circ(41, '#fff'); circ(21, '#002395'); break;
    case 'uk': circ(60, '#1d3f8f'); circ(41, '#fff'); circ(21, '#c8202f'); break;       // RAF type D
    case 'ukb': circ(60, '#2a3f78'); circ(30, '#b3262e'); break;                         // RAF type B (저시인)
    case 'de': g.fillStyle = '#fff'; g.fillRect(44, 6, 40, 116); g.fillRect(6, 44, 116, 40); g.fillStyle = '#111'; g.fillRect(52, 12, 24, 104); g.fillRect(12, 52, 104, 24); break;
    case 'il': { circ(60, '#fff'); g.strokeStyle = '#1340a8'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 57, 0, 7); g.stroke(); g.lineWidth = 8;
      const tri = (rot) => { g.beginPath(); for (let i = 0; i < 3; i++) { const a = rot + i * 2 * PI / 3; g[i ? 'lineTo' : 'moveTo'](64 + Math.cos(a) * 40, 64 + Math.sin(a) * 40); } g.closePath(); g.stroke(); };
      tri(-PI / 2); tri(PI / 2); break; }
    case 'sy': circ(60, '#ce1126'); circ(44, '#fff'); circ(22, '#111'); g.fillStyle = '#007a3d'; starPath(g, 31, 66, 10, 4); g.fill(); starPath(g, 97, 66, 10, 4); g.fill(); break;
    case 'flash_fr': bands(['#002395', '#fff', '#ce1126']); break;
    case 'flash_uk': bands(['#c8202f', '#fff', '#1d3f8f']); break;
    case 'flash_ukb': bands(['#b3262e', '#2a3f78']); break;
    case 'flash_ro': bands(['#002b7f', '#fcd116', '#ce1126']); break;
    default:
      if (kind.startsWith('txt:')) { const [, col, s] = kind.split(':'); g.fillStyle = col; g.font = 'bold 64px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, cx, cy + 4); }
  }
  return {t: tex(c, true, false), aspect: W / H};
}
const DMC = new Map();
function dmat(kind) { if (!DMC.has(kind)) { const {t, aspect} = insigniaTex(kind); const m = new THREE.MeshStandardMaterial({map: t, transparent: true, alphaTest: .35, roughness: .6, metalness: .1, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: true}); m.userData.aspect = aspect; DMC.set(kind, m); } return DMC.get(kind); }

// ═════════ 도장 (리버리) ═════════
const MC = new Map();
function paint(spec) { const k = JSON.stringify(spec); if (MC.has(k)) return MC.get(k); let m;
  if (typeof spec === 'number') m = std(spec, .62, .12);
  else if (spec.camo) { const [base, cols, seed, rep] = spec.camo; m = std(0xffffff, .66, .08, {map: camoTex(base, cols, seed, 1.4)}); m.userData.uvBox = [1 / rep, 1 / rep]; }
  else m = std(spec.c, spec.r ?? .5, spec.m ?? .2);
  MC.set(k, m); return m; }
const SILVER = {c: 0xbfc4c8, r: .42, m: .5};
const LIV = {
  silver: {body: SILVER},
  usaf_sea: {body: {camo: ['#6d6a47', ['#3c4a2e', '#8b7a52'], 3, 14]}, under: 0xc8cbc2},
  b52: {body: {camo: ['#6d6a47', ['#3c4a2e', '#8b7a52'], 5, 34]}, under: 0x1b1c1d},
  olive: {body: 0x474b30},
  hind: {body: {camo: ['#a28c5d', ['#5d6b3a', '#6e5a3c'], 7, 12]}, under: 0x8fa9bd},
  syria: {body: {camo: ['#bca270', ['#8c6f45', '#6f6c4a'], 9, 12]}, under: 0xa8b6ba},
  il_heli: {body: 0x55574a},
  su_heli: {body: 0x5d6b45, under: 0x90a7b6},
  czech: {body: {camo: ['#8a7d55', ['#4e5833', '#7b5235'], 11, 15]}, under: 0x9db3c0},
  pl21: {body: {c: 0xa8adab, r: .38, m: .5}},
  fr: {body: {camo: ['#7e898d', ['#55604a'], 15, 15]}, under: {c: 0xb8bdc0, r: .35, m: .6}},
  harrier: {body: {camo: ['#596369', ['#3d4d36'], 17, 12]}, under: 0xa9afb0},
  de72: {body: {camo: ['#7a7f74', ['#4d5540', '#5f6662'], 19, 16]}},
  a10: {body: {camo: ['#55594f', ['#343f2f', '#4a5340'], 21, 14]}},
  mig25: {body: {c: 0xb5babb, r: .38, m: .5}},
  nato: {body: 0x88939a, under: 0xb9c0c4},
};
function pal(key) { const d = LIV[key] || LIV.nato;
  return {body: paint(d.body), under: d.under != null ? paint(d.under) : null,
    dark: paint({c: 0x2b2e30, r: .6, m: .3}), black: paint({c: 0x0c0d0e, r: .9, m: 0}), glass: paint({c: 0x22323d, r: .06, m: .85}),
    metal: paint({c: 0x9a9ea2, r: .35, m: .8}), nozzle: paint({c: 0x4c4744, r: .45, m: .75}), rotor: paint({c: 0x1d1e1e, r: .7, m: .1}),
    tire: paint({c: 0x151515, r: .9, m: 0}), white: paint(0xe6e6df), red: paint(0xb3261e), yellow: paint(0xe0b52a),
    weapon: paint({c: 0x3c4136, r: .6, m: .3}), store: paint({c: 0xb9bcb8, r: .45, m: .4}), wood: paint(0x7a5a37)};
}

// ═════════ 항공기 부품 ═════════
/** 회전체 동체. prof=[[t(0=기수..1=꼬리), r], ...]. 기수 −Z. o:{x,y,z,sx,sy,under,wrap} */
function fuse(b, mat, L, prof, o = {}) {
  const {x = 0, y = 0, z = 0, sx = 1, sy = 1, seg = 22, under = null, wrap = .6} = o;
  const pts = [...prof].sort((a, c) => c[0] - a[0]).map(([t, r]) => new THREE.Vector2(r, (1 - t) * L));
  const mk = (ps, pl) => { const g = new THREE.LatheGeometry(pts, seg, ps, pl); g.rotateX(-Z90); g.translate(0, 0, L / 2); g.scale(sx, sy, 1); return g; };
  if (under) { const a = PI * wrap; b.add(mk(-a, 2 * a), mat, [x, y, z]); b.add(mk(a, 2 * PI - 2 * a), under, [x, y, z]); }
  else b.add(mk(0, 2 * PI), mat, [x, y, z]);
}
const TANK = [[0, 0], [.08, .55], [.25, .95], [.5, 1], [.8, .85], [.97, .35], [1, 0]];
function pod(b, mat, p, r, len, prof = TANK) { fuse(b, mat, len, prof.map(([t, k]) => [t, k * r]), {x: p[0], y: p[1], z: p[2], seg: 14}); }
/** 원통형 로켓 포드(앞면 검은 원판) */
function rocketPod(b, P, p, r, len) { pod(b, P.weapon, p, r, len, [[0, .82], [.04, 1], [.9, 1], [1, .6]]); cylZ(b, P.black, r * .8, .04, [p[0], p[1], p[2] - len / 2 - .01], 12); }
/** 날개판 (좌우 대칭). 좌표: x0,x1 날개 뿌리/끝(피벗 기준), le/te 앞전/뒷전 z. dih 상반각, yaw 후퇴(가변익), px/pz 피벗 */
function wing(b, mat, o) {
  const {x0, x1, le0, te0, le1, te1, y = 0, t = .2, dih = 0, yaw = 0, px = 0, pz = 0, decal, only} = o;
  const bev = Math.min(.05, t * .3);
  for (const s of only ? [only] : [1, -1]) {
    const pts = [[s * x0, le0], [s * x1, le1], [s * x1, te1], [s * x0, te0]];
    b.tf(mat4([s * px, y, pz], [0, -s * yaw, s * dih]), () => {
      b.add(topExtrude(pts, t, bev), mat, [0, -t / 2, 0]);
      if (decal) { const u = decal.u ?? .7, xx = x0 + (x1 - x0) * u, le = le0 + (le1 - le0) * u, te = te0 + (te1 - te0) * u, ch = te - le; const m = dmat(decal.kind); const h = decal.h ?? ch * .62;
        b.add(planeG(), m, [s * xx, t / 2 + .03, (le + te) / 2], [-Z90, 0, 0], [h * m.userData.aspect, h, 1]); }
    });
  }
}
/** 수직 꼬리날개. pts=[[z,y],...] o:{x, cant, decal:{kind,z,y,h}} */
function fin(b, mat, pts, t = .2, o = {}) {
  const {x = 0, cant = 0, decal} = o;
  b.tf(mat4([x, 0, 0], [0, 0, cant]), () => { b.add(sideExtrude(pts, t, Math.min(.05, t * .3)), mat); if (decal) sideDecal(b, decal.kind, {z: decal.z, y: decal.y, h: decal.h, x: t / 2 + .03}); });
}
/** 동체 옆 표식 (양쪽) */
function sideDecal(b, kind, {z, y = 0, x, h = .8, only}) { const m = dmat(kind); for (const s of only ? [only] : [1, -1]) b.add(planeG(), m, [s * x, y, z], [0, s * Z90, 0], [h * m.userData.aspect, h, 1]); }
/** 사각 공기흡입구(측면): 몸통 상자 + 검은 앞면 */
function boxIntake(b, P, {x, y = 0, z, w, h, len, mat}) { for (const s of [1, -1]) { bx(b, mat || P.body, w, h, len, [s * x, y, z], 0); bx(b, P.black, w * .78, h * .78, .06, [s * x, y, z - len / 2 - .01], 0, false); } }
/** 노즐 */
function nozzle(b, P, p, r, len = .8) { fuse(b, P.nozzle, len, [[0, r], [1, r * .85]], {x: p[0], y: p[1], z: p[2], seg: 16}); cylZ(b, P.black, r * .8, .04, [p[0], p[1], p[2] + len / 2 - .05], 14); }

// ═════════ 로터 ═════════
const BLUR = new THREE.MeshBasicMaterial({color: 0x161616, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide});
/** 로터 → {root(위치), g(회전체), axis, speed}. axis 'y'(메인) | 'x'(테일) */
function rotor(P, {n = 2, R, chord = .5, pos, axis = 'y', speed = 13, bar = false, hub = .28}) {
  const rb = new Batch();
  for (let i = 0; i < n; i++) { const a = i * 2 * PI / n;
    if (axis === 'y') bx(rb, P.rotor, chord, .09, R - hub, [Math.sin(a) * (R + hub) / 2, 0, Math.cos(a) * (R + hub) / 2], [0, a, 0], false);
    else bx(rb, P.rotor, .07, R - hub * .5, chord, [0, Math.cos(a) * (R + hub * .5) / 2, Math.sin(a) * (R + hub * .5) / 2], [a, 0, 0], false); }
  if (axis === 'y') { cyl(rb, P.dark, hub, .3, [0, 0, 0], 0, 12); cyl(rb, P.dark, hub * .45, .35, [0, .25, 0], 0, 8);
    if (bar) { const a = PI / n + Z90; bx(rb, P.dark, .06, .06, 2.6, [0, .3, 0], [0, a, 0], false); for (const s of [1, -1]) sph(rb, P.dark, .13, [Math.sin(a) * 1.3 * s, .3, Math.cos(a) * 1.3 * s], [1, .7, 1.6]); } }
  else cylX(rb, P.dark, hub * .5, .25, [0, 0, 0], 10);
  const g = rb.build(); const disc = new THREE.Mesh(gc('disc', () => new THREE.CircleGeometry(1, 40)), BLUR);
  disc.scale.setScalar(R); if (axis === 'y') disc.rotation.x = -Z90; else disc.rotation.y = Z90; disc.renderOrder = 2; g.add(disc);
  const root = new THREE.Group(); root.position.set(...pos); root.add(g);
  return {root, g, axis, speed};
}

// ═════════ 마무리 ═════════
const BLOB = {g: null, m: null};
/** 정적 Batch + 로터 → 최종 Group. S: 미터→칸, hover: 고도, blob:[가로,세로](미터) */
function finish(b, {S, hover, rotors = [], blob, kind = 'jet', note}) {
  const root = new THREE.Group(), model = new THREE.Group();
  const body = b.build(); model.add(body);
  const box = new THREE.Box3().setFromObject(body), c = box.getCenter(V());
  model.scale.setScalar(S); model.position.set(-c.x * S, 0, -c.z * S);
  for (const r of rotors) model.add(r.root);
  root.add(model);
  if (!BLOB.g) { BLOB.g = new THREE.PlaneGeometry(1, 1).rotateX(-Z90); BLOB.m = new THREE.MeshBasicMaterial({map: blobTex(), transparent: true, depthWrite: false}); }
  const sh = new THREE.Mesh(BLOB.g, BLOB.m); sh.scale.set(blob[0] * S, 1, blob[1] * S); sh.position.y = -hover; sh.renderOrder = 1; root.add(sh);
  root.userData = {hover, kind, note, model, shadow: sh, rotors,
    update(t) { for (const r of rotors) r.g.rotation[r.axis] = t * r.speed; }};
  return root;
}

// ═════════════════════ 고정익 ═════════════════════
function f86(f) { // F-86F 세이버 (미 공군, 은색, 노즈 인테이크, 35° 후퇴익)
  const P = pal('silver'), b = new Batch(), L = 11.4;
  fuse(b, P.body, L, [[0, .52], [.04, .6], [.15, .72], [.32, .78], [.55, .74], [.8, .6], [1, .47]], {sy: 1.06});
  cylZ(b, P.black, .5, .08, [0, 0, -L / 2 + .3]); b.add(torusG(.53, .05), P.metal, [0, 0, -L / 2 + .02]);
  nozzle(b, P, [0, 0, L / 2 - .2], .42, .5);
  sph(b, P.glass, .46, [0, .64, -2.5], [.85, .95, 2.0]);
  wing(b, P.body, {x0: .5, x1: 5.65, le0: -1.9, te0: 1.3, le1: 1.7, te1: 2.85, y: -.35, t: .22, dih: .05, decal: {kind: 'usaf', u: .62}});
  fin(b, P.body, [[3.3, .35], [4.95, 2.4], [5.55, 2.4], [5.75, .35]], .18);
  bx(b, P.yellow, .2, .35, 1.1, [0, 1.25, 4.95], [-.45, 0, 0], false);
  wing(b, P.body, {x0: .2, x1: 2.3, le0: 4.3, te0: 5.6, le1: 5.3, te1: 5.95, y: .45, t: .14, dih: .12});
  sideDecal(b, 'usaf', {z: 1.9, y: .05, x: .76, h: .7});
  for (const s of [1, -1]) pod(b, P.store, [s * 2.4, -.8, -.4], .3, 3.0);
  return finish(b, {S: .82 / 11.4, hover: 1.0, blob: [10, 9], note: 'F-86F Sabre (USAF)'});
}
function j5(f) { // J-5 (중국 MiG-17F): 45° 후퇴익+경계판, 높은 꼬리
  const P = pal('silver'), b = new Batch(), L = 11.3;
  fuse(b, P.body, L, [[0, .5], [.05, .6], [.2, .7], [.4, .72], [.6, .66], [.85, .52], [1, .45]], {sy: 1.04});
  cylZ(b, P.black, .48, .08, [0, 0, -L / 2 + .3]); bx(b, P.body, .06, .9, .5, [0, 0, -L / 2 + .3], 0, false);
  nozzle(b, P, [0, 0, L / 2 - .2], .4, .5);
  sph(b, P.glass, .42, [0, .6, -2.9], [.85, .95, 1.8]);
  wing(b, P.body, {x0: .55, x1: 4.8, le0: -1.4, te0: 1.9, le1: 2.8, te1: 4.1, y: -.05, t: .2, dih: -.05, decal: {kind: 'cn', u: .62, h: .7}});
  for (const s of [1, -1]) for (const u of [.3, .55, .8]) { const xx = .55 + 4.25 * u; bx(b, P.body, .05, .25, 2.6, [s * xx, .15 - .05 * xx * .05, -1.4 + 4.2 * u + 1.4], 0, false); }
  fin(b, P.body, [[2.6, .35], [5.1, 3.0], [5.7, 3.0], [5.9, .35]], .18, {decal: {kind: 'cn', z: 4.7, y: 1.5, h: .5}});
  wing(b, P.body, {x0: .1, x1: 1.8, le0: 4.4, te0: 5.6, le1: 5.4, te1: 5.95, y: 1.15, t: .12});
  sideDecal(b, 'cn', {z: 2.4, y: 0, x: .7, h: .5});
  sideDecal(b, 'txt:#d42a1f:1043', {z: -3.9, y: .05, x: .66, h: .35});
  return finish(b, {S: .8 / 11.3, hover: 1.0, blob: [8.5, 9], note: 'J-5 (PLAAF)'});
}
/** MiG-21 계열 (델타익+노즈콘) */
function mig21(f, o = {}) {
  const {liv = 'silver', ins = 'su', flash, sideIns, bort = '#c8261c'} = o;
  const P = pal(liv), b = new Batch(), L = 13.2;
  fuse(b, P.body, L, [[0, .46], [.05, .54], [.2, .62], [.38, .66], [.6, .66], [.82, .6], [1, .54]], {under: P.under});
  fuse(b, P.metal, 1.4, [[0, 0], [.6, .3], [1, .38]], {z: -L / 2 - .1}); cylZ(b, P.black, .45, .06, [0, 0, -L / 2 + .45]);
  b.add(torusG(.47, .04), P.body, [0, 0, -L / 2 + .02]);
  cylZ(b, P.metal, .03, 1.5, [0, .42, -L / 2 - .5], 6);
  sph(b, P.glass, .4, [0, .5, -3.7], [.85, .95, 2.2]);
  sph(b, P.body, 1, [0, .42, .2], [.42, .42, 4.2]);
  nozzle(b, P, [0, 0, L / 2 - .1], .5, .7);
  wing(b, P.body, {x0: .55, x1: 3.6, le0: -1.6, te0: 3.3, le1: 3.1, te1: 3.7, y: -.12, t: .18, decal: {kind: ins, u: .5, h: 1.0}});
  fin(b, P.body, [[2.4, .4], [5.0, 3.1], [5.9, 3.1], [6.6, .4]], .16, flash ? {decal: {kind: flash, z: 5.4, y: 1.9, h: .9}} : {decal: {kind: ins, z: 5.0, y: 1.6, h: 1.1}});
  fin(b, P.body, [[4.6, -.4], [5.9, -.4], [5.7, -1.1], [5.2, -1.1]], .12);
  wing(b, P.body, {x0: .4, x1: 2.1, le0: 4.9, te0: 6.4, le1: 6.0, te1: 6.6, y: -.05, t: .12});
  if (sideIns) sideDecal(b, sideIns, {z: 3.6, y: 0, x: .66, h: .7});
  sideDecal(b, `txt:${bort}:${o.num || '27'}`, {z: -4.8, y: .1, x: .6, h: .4});
  pod(b, P.store, [0, -.85, .6], .4, 4.2);
  for (const s of [1, -1]) { bx(b, P.dark, .08, .25, 1.5, [s * 2.1, -.3, 1.4], 0, false); cylZ(b, P.store, .07, 2.6, [s * 2.1, -.48, 1.1], 8); }
  return finish(b, {S: .84 / 14, hover: 1.0, blob: [6.5, 10], note: o.note});
}
/** F-4 팬텀 II (꺾인 외익 상반각, 수평미익 하반각) */
function f4(f, o = {}) {
  const {liv = 'usaf_sea', ins = 'usaf', tank = true, note} = o;
  const P = pal(liv), b = new Batch(), L = 18.4;
  fuse(b, P.body, L, [[0, 0], [.03, .38], [.1, .68], [.2, .85], [.3, .95], [.45, 1.08], [.6, 1.08], [.78, .9], [.9, .72], [1, .55]], {sy: .92, under: P.under});
  b.add(gc('noseTip', () => new THREE.SphereGeometry(.12, 8, 6)), P.dark, [0, 0, -L / 2]);
  boxIntake(b, P, {x: 1.15, y: -.05, z: -.9, w: .8, h: 1.45, len: 5.6});
  for (const s of [1, -1]) bx(b, P.under || P.body, .06, 1.3, 1.2, [s * .78, -.05, -3.85], 0, false);
  sph(b, P.glass, .55, [0, .72, -4.4], [.95, .88, 4.0]);
  wing(b, P.body, {x0: 1.0, x1: 4.2, le0: -2.6, te0: 2.6, le1: .6, te1: 3.0, y: -.42, t: .26, decal: {kind: ins, u: .6, h: 1.25}});
  wing(b, P.body, {x0: 0, x1: 1.75, le0: .6, te0: 3.0, le1: 2.35, te1: 3.05, px: 4.2, y: -.42, t: .2, dih: .21});
  wing(b, P.body, {x0: .45, x1: 2.9, le0: 6.6, te0: 8.9, le1: 8.5, te1: 9.3, y: .55, t: .16, dih: -.4});
  fin(b, P.body, [[5.1, .55], [7.8, 3.6], [8.9, 3.6], [9.2, .55]], .2);
  for (const s of [1, -1]) nozzle(b, P, [s * .5, -.32, 6.2], .45, 1.0);
  sideDecal(b, ins, {z: .9, y: .05, x: 1.58, h: ins === 'usaf' ? .75 : 1.0});
  if (tank) pod(b, P.store, [0, -1.25, .2], .42, 5.0);
  for (const s of [1, -1]) { pod(b, P.store, [s * 3.6, -1.15, .4], .38, 4.6); bx(b, P.dark, .1, .45, 1.6, [s * 3.6, -.72, .4], 0, false);
    for (const z of [-1.6, 2.2]) cylZ(b, P.white, .1, 3.4, [s * .75, -1.05, z], 8); }
  return finish(b, {S: .86 / 19.2, hover: 1.0, blob: [9, 12], note});
}
function mig23(f) { // MiG-23ML 체코슬로바키아 (가변익 45°)
  const P = pal('czech'), b = new Batch(), L = 16.0;
  fuse(b, P.body, L, [[0, 0], [.05, .35], [.14, .58], [.24, .74], [.4, .9], [.6, .95], [.85, .85], [1, .7]], {under: P.under});
  sph(b, P.glass, .45, [0, .7, -3.9], [.85, .9, 2.1]);
  for (const s of [1, -1]) { bx(b, P.body, .85, 1.35, 5.0, [s * .95, -.05, -1.2], 0); bx(b, P.black, .7, 1.2, .06, [s * 1.0, -.05, -3.72], 0, false); bx(b, P.body, .06, 1.3, 1.0, [s * .58, -.05, -3.4], 0, false); }
  bx(b, P.body, 2.6, .5, 5.5, [0, .55, .8], 0);
  wing(b, P.body, {x0: .8, x1: 2.8, le0: -2.8, te0: 1.6, le1: .4, te1: 1.6, y: .55, t: .3});
  wing(b, P.body, {x0: 0, x1: 5.2, le0: -1.4, te0: 1.4, le1: -.9, te1: .3, px: 2.5, pz: .4, yaw: .72, y: .58, t: .2, dih: -.04, decal: {kind: 'cs', u: .62, h: .95}});
  fin(b, P.body, [[.6, .8], [3.4, 1.6], [5.4, 4.0], [6.9, 4.0], [7.6, .8]], .2, {decal: {kind: 'txt:#e8e8e2:3646', z: 5.6, y: 1.4, h: .5}});
  fin(b, P.body, [[5.3, -.6], [7.4, -.6], [7.1, -1.5], [6.4, -1.6]], .14);
  wing(b, P.body, {x0: .6, x1: 3.2, le0: 5.4, te0: 7.8, le1: 7.3, te1: 8.2, y: .1, t: .16, dih: -.06});
  nozzle(b, P, [0, 0, L / 2 - .05], .62, .8);
  sideDecal(b, 'cs', {z: 4.6, y: .45, x: .96, h: .9});
  pod(b, P.store, [0, -1.1, .5], .42, 4.4);
  for (const s of [1, -1]) cylZ(b, P.white, .09, 2.8, [s * 1.5, -.85, -.6], 8);
  return finish(b, {S: .86 / 16.7, hover: 1.0, blob: [9, 11], note: 'MiG-23ML (Czechoslovak AF)'});
}
function mirage3(f) { // 미라주 IIIE 프랑스 (무미익 델타)
  const P = pal('fr'), b = new Batch(), L = 14.6;
  fuse(b, P.body, L, [[0, 0], [.05, .25], [.15, .5], [.3, .7], [.5, .74], [.7, .7], [.9, .64], [1, .6]], {under: P.under});
  sph(b, P.glass, .42, [0, .62, -3.7], [.85, .95, 2.1]);
  for (const s of [1, -1]) { bx(b, P.body, .6, 1.0, 4.2, [s * .82, -.05, -1.2], 0); cylZ(b, P.black, .42, .05, [s * .86, -.05, -3.33], 12);
    fuse(b, P.metal, 1.0, [[0, 0], [1, .32]], {x: s * .9, y: -.05, z: -3.7, seg: 12}); }
  wing(b, P.body, {x0: .6, x1: 4.1, le0: -2.4, te0: 4.6, le1: 3.6, te1: 4.6, y: -.3, t: .2, decal: {kind: 'fr', u: .55, h: 1.1}});
  fin(b, P.body, [[2.2, .55], [5.4, 3.5], [6.2, 3.5], [6.9, .55]], .18, {decal: {kind: 'flash_fr', z: 5.6, y: 2.3, h: .9}});
  nozzle(b, P, [0, 0, L / 2 - .1], .52, .9);
  sideDecal(b, 'fr', {z: 2.0, y: .05, x: .75, h: .8});
  pod(b, P.store, [0, -.9, .4], .32, 3.4); for (const s of [1, -1]) pod(b, P.store, [s * 2.6, -.75, 1.2], .36, 4.6);
  return finish(b, {S: .82 / 15, hover: 1.0, blob: [7, 11], note: 'Mirage IIIE (Armée de l\'air)'});
}
function lightning(f) { // 라이트닝 F.6 영국 (상하 2단 엔진, 60° 후퇴익, 배면 탱크)
  const P = pal('silver'), b = new Batch(), L = 16.4;
  fuse(b, P.body, L, [[0, .55], [.05, .62], [.2, .74], [.4, .82], [.6, .8], [.85, .7], [1, .64]], {sx: .78, sy: 1.25});
  fuse(b, P.metal, 1.2, [[0, 0], [.7, .3], [1, .34]], {z: -L / 2 - .1}); cylZ(b, P.black, .5, .06, [0, 0, -L / 2 + .4]);
  sph(b, P.glass, .4, [0, .95, -4.6], [.8, .85, 2.0]);
  sph(b, P.body, 1, [0, -1.05, .4], [.58, .5, 4.4]);
  for (const s of [1, -1]) nozzle(b, P, [0, s * .42, L / 2 - .1], .4, .7);
  wing(b, P.body, {x0: .5, x1: 5.3, le0: -2.5, te0: 3.6, le1: 5.7, te1: 7.2, y: .05, t: .2, decal: {kind: 'uk', u: .5, h: 1.2}});
  wing(b, P.body, {x0: .4, x1: 2.6, le0: 6.4, te0: 8.2, le1: 8.4, te1: 9.0, y: -.75, t: .14});
  fin(b, P.body, [[3.9, .9], [6.7, 3.5], [7.9, 3.5], [8.5, .9]], .18, {decal: {kind: 'flash_uk', z: 6.9, y: 2.6, h: .8}});
  sideDecal(b, 'uk', {z: 1.9, y: .35, x: .66, h: .9});
  for (const s of [1, -1]) { cylZ(b, P.white, .12, 3.0, [s * .7, .25, -2.2], 8); fuse(b, P.dark, .4, [[0, 0], [1, .12]], {x: s * .7, y: .25, z: -3.9, seg: 8}); }
  return finish(b, {S: .85 / 16.8, hover: 1.0, blob: [8, 12], note: 'Lightning F.6 (RAF)'});
}
function harrier(f) { // 해리어 GR.3 영국 (어깨날개 하반각, 측면 대형 흡입구, 노즐 4개)
  const P = pal('harrier'), b = new Batch(), L = 13.6;
  fuse(b, P.body, L, [[0, .14], [.05, .3], [.15, .55], [.3, .85], [.5, 1.0], [.65, .9], [.85, .55], [1, .3]], {under: P.under});
  sph(b, P.glass, .45, [0, .78, -3.6], [.85, .95, 2.0]);
  for (const s of [1, -1]) { bx(b, P.body, .75, 1.55, 3.3, [s * 1.0, .05, -1.2], 0); bx(b, P.black, .6, 1.3, .06, [s * 1.02, .05, -2.86], 0, false);
    for (const z of [-.6, 1.4]) { cylZ(b, P.nozzle, .3, .9, [s * 1.35, -.35, z + .2], 12); } }
  wing(b, P.body, {x0: 0, x1: 3.85, le0: -1.3, te0: 2.4, le1: 1.9, te1: 3.2, y: 1.0, t: .2, dih: -.21, decal: {kind: 'ukb', u: .62, h: 1.0}});
  for (const s of [1, -1]) { const tipY = 1.0 - 3.6 * Math.sin(.21); cyl(b, P.dark, .06, .9, [s * 3.6, tipY - .5, 2.4], 0, 6); cylX(b, P.tire, .22, .14, [s * 3.6, tipY - 1.0, 2.4], 10);
    pod(b, P.store, [s * 2.2, .2, .6], .3, 3.2); }
  fin(b, P.body, [[3.6, .6], [5.6, 2.7], [6.3, 2.7], [6.6, .6]], .18, {decal: {kind: 'flash_ukb', z: 5.7, y: 1.9, h: .7}});
  wing(b, P.body, {x0: .2, x1: 2.1, le0: 5.0, te0: 6.6, le1: 6.0, te1: 6.9, y: .7, t: .14, dih: -.26});
  sideDecal(b, 'ukb', {z: .3, y: .7, x: .96, h: .7});
  return finish(b, {S: .82 / 14.3, hover: 1.0, blob: [7, 10], note: 'Harrier GR.3 (RAF)'});
}
function a10(f) { // A-10A 미국 (직선익, 후방 쌍발 포드, 쌍수직미익)
  const P = pal('a10'), b = new Batch(), L = 16.0;
  fuse(b, P.body, L, [[0, .3], [.05, .62], [.15, .9], [.3, 1.0], [.5, .95], [.7, .72], [.9, .45], [1, .32]], {sy: 1.1});
  cylZ(b, P.dark, .14, 1.2, [0, -.35, -L / 2 - .3], 8);
  sph(b, P.glass, .5, [0, .82, -5.0], [.9, .85, 1.7]);
  wing(b, P.body, {x0: .8, x1: 3.5, le0: -1.6, te0: 1.6, le1: -1.6, te1: 1.6, y: -.55, t: .32, decal: {kind: 'usaf', u: .5, h: 1.3}});
  wing(b, P.body, {x0: 0, x1: 5.25, le0: -1.6, te0: 1.6, le1: -.75, te1: .85, px: 3.5, y: -.55, t: .26, dih: .12});
  for (const s of [1, -1]) { pod(b, P.body, [s * 2.4, -.95, -1.0], .45, 2.6);
    fuse(b, P.body, 3.4, [[0, .62], [.15, .7], [.8, .66], [1, .5]], {x: s * 1.35, y: 1.05, z: 2.8, seg: 18}); cylZ(b, P.black, .58, .05, [s * 1.35, 1.05, 1.12], 14);
    nozzle(b, P, [s * 1.35, 1.05, 4.6], .45, .5); bx(b, P.body, .3, .9, 1.6, [s * .85, .7, 2.9], [0, 0, s * .5]); }
  wing(b, P.body, {x0: 0, x1: 2.9, le0: 5.8, te0: 7.4, le1: 6.3, te1: 7.4, y: .45, t: .18});
  for (const s of [1, -1]) fin(b, P.body, [[6.0, -.6], [6.3, 2.2], [7.5, 2.2], [7.6, -.6]], .18, {x: s * 2.9});
  sideDecal(b, 'usaf', {z: -1.0, y: .3, x: .97, h: .55}); sideDecal(b, 'txt:#111:AF', {z: 7.1, y: 1.6, x: 3.03, h: .4});
  for (const s of [1, -1]) for (const xx of [4.6, 6.2]) { pod(b, P.store, [s * xx, -1.05, -.4], .2, 2.4); bx(b, P.dark, .08, .3, 1.0, [s * xx, -.75, -.3], 0, false); }
  return finish(b, {S: .9 / 17.5, hover: 1.0, blob: [12, 10], note: 'A-10A Thunderbolt II (USAF)'});
}
function mig25r(f) { // 소련 전술 정찰항공대 → MiG-25RB (대형 사각 흡입구, 바깥으로 기운 쌍수직미익)
  const P = pal('mig25'), b = new Batch(), L = 21.0;
  fuse(b, P.body, 9, [[0, 0], [.08, .38], [.25, .62], [.5, .78], [.8, .85], [1, .85]], {z: -6.0});
  sph(b, P.glass, .45, [0, .72, -5.6], [.85, .9, 2.0]);
  for (const z of [-8.4, -7.6]) cylX(b, P.black, .1, 1.4, [0, -.55, z], 8);
  for (const s of [1, -1]) { bx(b, P.body, 1.35, 1.7, 11.5, [s * 1.45, 0, 1.6], 0); bx(b, P.black, 1.1, 1.45, .06, [s * 1.5, 0, -4.17], 0, false);
    bx(b, P.body, .3, 1.2, 3.2, [s * 1.4, -1.2, 6.4], 0, false); nozzle(b, P, [s * .78, 0, 9.6], .72, 1.4); }
  bx(b, P.body, 3.4, .9, 13, [0, .35, 2.3], 0); fuse(b, P.body, 4, [[0, .9], [1, .6]], {z: 8.0, sx: 1.6, sy: .9});
  wing(b, P.body, {x0: 1.6, x1: 7.0, le0: -1.4, te0: 3.6, le1: 3.2, te1: 5.0, y: .75, t: .22, dih: -.07, decal: {kind: 'su', u: .55, h: 1.4}});
  for (const s of [1, -1]) { const tx = 7.0, ty = .75 - 5.4 * Math.sin(.07); fuse(b, P.body, 2.4, [[0, 0], [.3, .14], [1, .1]], {x: s * tx, y: ty, z: 3.6, seg: 8});
    fin(b, P.body, [[4.0, .7], [7.3, 4.5], [8.7, 4.5], [9.5, .7]], .2, {x: s * 1.55, cant: -s * .14, decal: {kind: 'su', z: 7.6, y: 2.3, h: 1.4}}); }
  wing(b, P.body, {x0: 1.6, x1: 4.6, le0: 7.6, te0: 9.9, le1: 9.3, te1: 10.4, y: 0, t: .16});
  sideDecal(b, 'txt:#2850b0:45', {z: -7.0, y: .1, x: .75, h: .6});
  return finish(b, {S: .9 / 21.5, hover: 1.0, blob: [10, 14], note: 'MiG-25RB recon (Soviet VVS) — 기종 추정'});
}
function b52(f) { // B-52D (SEA 위장 + 검은 배면, 4개 포드에 8발)
  const P = pal('b52'), b = new Batch(), L = 48;
  fuse(b, P.body, L, [[0, .5], [.015, 1.2], [.05, 1.7], [.1, 1.95], [.5, 1.95], [.8, 1.6], [.95, 1.0], [1, .55]], {sx: .95, sy: 1.25, under: P.under, wrap: .55});
  bx(b, P.glass, 1.9, .7, 1.6, [0, 1.75, -20.6], [-.3, 0, 0]);
  sph(b, P.dark, .8, [0, 0, 24.2]); for (const s of [1, -1]) for (const t of [1, -1]) cylZ(b, P.dark, .06, 1.6, [s * .25, t * .2, 25.0], 6);
  const wy = 1.9, dih = -.035;
  wing(b, P.body, {x0: 1.5, x1: 28.2, le0: -6.5, te0: 4.8, le1: 12.9, te1: 16.6, y: wy, t: .7, dih, decal: {kind: 'usaf', u: .78, h: 3.4}});
  for (const s of [1, -1]) {
    for (const xx of [8.5, 16.5]) { const le = -6.5 + (xx - 1.5) * (19.4 / 26.7), y = wy + xx * Math.sin(dih);
      bx(b, P.body, .5, 1.2, 4.0, [s * xx, y - .7, le + 1.0], 0, false); bx(b, P.body, 2.2, .5, 3.0, [s * xx, y - 1.1, le - 1.2], 0);
      for (const d of [-1.05, 1.05]) { fuse(b, P.body, 5.6, [[0, .8], [.08, .95], [.7, .95], [1, .62]], {x: s * xx + d, y: y - 1.8, z: le - 1.6, seg: 16});
        cylZ(b, P.black, .78, .05, [s * xx + d, y - 1.8, le - 4.38], 12); cylZ(b, P.nozzle, .55, .3, [s * xx + d, y - 1.8, le + 1.25], 12); } }
    const tx = 22.5, ty = wy + tx * Math.sin(dih) - .9; pod(b, P.body, [s * tx, ty, 9.0], .85, 9);
    seg(b, P.dark, V(s * 25.4, wy + 25.4 * Math.sin(dih), 12.2), V(s * 25.4, wy - 1.7, 12.2), .12); cylX(b, P.tire, .35, .3, [s * 25.4, wy - 1.9, 12.2], 10); }
  fin(b, P.body, [[13.8, 1.8], [20.2, 12.0], [23.2, 12.0], [24.2, 1.8]], .6, {decal: {kind: 'txt:#e8e8e2:55-071', z: 21.0, y: 7.0, h: 1.5}});
  wing(b, P.body, {x0: 1.0, x1: 7.8, le0: 18.6, te0: 23.6, le1: 22.0, te1: 24.4, y: 1.4, t: .4});
  sideDecal(b, 'usaf', {z: -12.0, y: .4, x: 1.9, h: 1.7}); sideDecal(b, 'txt:#e8e8e2:U.S. AIR FORCE', {z: -2, y: 1.1, x: 1.88, h: 1.0});
  return finish(b, {S: 1.1 / 56.4, hover: 1.3, blob: [40, 34], kind: 'bomber', note: 'B-52D Stratofortress (USAF)'});
}
function il28(f) { // Il-28 (직선익, 날개 아래 쌍발, 유리 기수, 후방 총좌)
  const P = pal('silver'), b = new Batch(), L = 17.0;
  fuse(b, P.body, L, [[0, .4], [.03, .75], [.08, .98], [.16, 1.12], [.5, 1.12], [.8, .82], [.95, .55], [1, .45]]);
  sph(b, P.glass, .85, [0, -.05, -L / 2 + .55], [1, 1, 1.25]);
  sph(b, P.glass, .55, [0, .95, -4.9], [.85, .85, 1.6]);
  sph(b, P.dark, .55, [0, -.05, L / 2 + .1], [1, 1, 1.2]); for (const s of [1, -1]) cylZ(b, P.dark, .06, 1.4, [s * .2, .1, L / 2 + .9], 6);
  wing(b, P.body, {x0: 1.0, x1: 10.7, le0: -1.8, te0: 2.3, le1: -.6, te1: 1.3, y: .25, t: .4, decal: {kind: 'su', u: .78, h: 1.6}});
  for (const s of [1, -1]) { fuse(b, P.body, 6.6, [[0, .62], [.06, .78], [.35, .9], [.75, .82], [1, .5]], {x: s * 3.3, y: -.45, z: -.4, seg: 18});
    cylZ(b, P.black, .58, .05, [s * 3.3, -.45, -3.66], 14); nozzle(b, P, [s * 3.3, -.45, 3.0], .45, .5); }
  fin(b, P.body, [[4.2, .8], [7.2, 4.4], [8.3, 4.4], [8.8, .8]], .22, {decal: {kind: 'su', z: 7.0, y: 2.4, h: 1.5}});
  wing(b, P.body, {x0: .4, x1: 3.7, le0: 5.6, te0: 8.2, le1: 7.6, te1: 8.7, y: .7, t: .2, dih: .12});
  sideDecal(b, 'txt:#c8261c:12', {z: -3.2, y: .2, x: 1.12, h: .7});
  return finish(b, {S: 1.0 / 21.45, hover: 1.3, blob: [15, 13], kind: 'bomber', note: 'Il-28 Beagle (Soviet VVS)'});
}

// ═════════════════════ 회전익 ═════════════════════
function skids(b, P, {x, y, z0, z1, top = -.9}) { for (const s of [1, -1]) { seg(b, P.metal, V(s * x, y, z0), V(s * x, y, z1), .07); seg(b, P.metal, V(s * x, y, z0), V(s * x, y + .3, z0 - .55), .07);
  for (const z of [z0 + 1.0, z1 - 1.2]) seg(b, P.metal, V(s * x, y, z), V(s * x * .7, top, z), .06); } }
function uh1c(f) { // UH-1C 무장 휴이 (미 육군)
  const P = pal('olive'), b = new Batch();
  bx(b, P.body, 2.5, 2.1, 4.6, [0, 0, -.6], 0);
  sph(b, P.body, 1.2, [0, -.05, -2.75], [1.04, .87, 1.05]);
  sph(b, P.glass, 1.12, [0, .28, -2.9], [1.0, .7, .95]);
  bx(b, P.body, 1.5, .9, 3.6, [0, 1.3, .1], 0); cylZ(b, P.dark, .3, .6, [0, 1.35, 2.1], 12);
  fuse(b, P.body, 2.4, [[0, 1.0], [1, .6]], {z: 2.7, y: .25, sx: 1.2});
  fuse(b, P.body, 6.4, [[0, .58], [1, .25]], {z: 7.0, y: .45});
  fin(b, P.body, [[9.4, .5], [10.4, 2.3], [10.85, 2.3], [10.5, .5]], .2);
  wing(b, P.body, {x0: .1, x1: 1.5, le0: 6.6, te0: 7.3, le1: 6.8, te1: 7.3, y: .45, t: .12});
  cyl(b, P.dark, .16, .6, [0, 1.95, 0], 0, 10);
  skids(b, P, {x: 1.25, y: -1.7, z0: -2.4, z1: 2.2});
  for (const s of [1, -1]) { bx(b, P.dark, .6, .12, .4, [s * 1.4, -.25, -.6], 0, false); rocketPod(b, P, [s * 1.75, -.45, -.5], .3, 1.5);
    for (const d of [-.1, .1]) cylZ(b, P.dark, .04, 1.3, [s * 1.75 + d, -.05, -1.0], 6); }
  sideDecal(b, 'usaf', {z: 4.6, y: .5, x: .5, h: .5}); sideDecal(b, 'txt:#111:U.S. ARMY', {z: 7.6, y: .45, x: .45, h: .32});
  const rotors = [rotor(P, {n: 2, R: 6.7, chord: .53, pos: [0, 2.3, 0], bar: true, speed: 12}), rotor(P, {n: 2, R: 1.3, chord: .25, pos: [-.25, 1.9, 10.4], axis: 'x', speed: 40})];
  return finish(b, {S: .85 / 14.7, hover: .7, rotors, blob: [4, 11], kind: 'heli', note: 'UH-1C Huey gunship (US Army)'});
}
function ah1g(f) { // AH-1G 코브라 (좁은 동체, 탠덤 조종석, 스텁윙)
  const P = pal('olive'), b = new Batch();
  fuse(b, P.body, 8.6, [[0, .15], [.06, .55], [.18, .9], [.35, 1.1], [.6, 1.15], [.85, .95], [1, .65]], {z: -.6, sx: .48});
  sph(b, P.glass, .62, [0, .58, -3.0], [.66, .85, 1.4]); sph(b, P.glass, .62, [0, .92, -1.6], [.68, .9, 1.4]);
  bx(b, P.body, .95, .9, 3.6, [0, 1.25, .6], 0); cylZ(b, P.dark, .25, .6, [0, 1.3, 2.6], 10);
  fuse(b, P.body, 6.0, [[0, .6], [1, .3]], {z: 6.7, y: .25, sx: .7});
  fin(b, P.body, [[8.4, .3], [9.6, 2.3], [10.1, 2.3], [9.8, .3]], .22);
  wing(b, P.body, {x0: .2, x1: 1.3, le0: 6.8, te0: 7.4, le1: 7.0, te1: 7.4, y: .3, t: .12});
  wing(b, P.body, {x0: .3, x1: 1.6, le0: -1.0, te0: .2, le1: -.9, te1: .1, y: -.25, t: .25, dih: -.05});
  for (const s of [1, -1]) { rocketPod(b, P, [s * 1.5, -.75, -.5], .33, 1.6); pod(b, P.weapon, [s * .85, -.7, -.5], .2, 1.8); cylZ(b, P.dark, .05, .6, [s * .85, -.7, -1.6], 6); }
  sph(b, P.dark, .32, [0, -.75, -4.2]); for (const d of [-.08, .08]) cylZ(b, P.dark, .04, 1.1, [d, -.8, -4.8], 6);
  cyl(b, P.dark, .15, .6, [0, 1.9, .1], 0, 10);
  skids(b, P, {x: 1.05, y: -1.55, z0: -2.8, z1: 1.8});
  sideDecal(b, 'txt:#111:U.S. ARMY', {z: 5.4, y: .3, x: .4, h: .3});
  const rotors = [rotor(P, {n: 2, R: 6.7, chord: .75, pos: [0, 2.2, .1], speed: 12}), rotor(P, {n: 2, R: 1.3, chord: .28, pos: [.3, 1.9, 9.6], axis: 'x', speed: 40})];
  return finish(b, {S: .85 / 15, hover: .7, rotors, blob: [3, 11], kind: 'heli', note: 'AH-1G HueyCobra (US Army)'});
}
function hind(f) { // Mi-24 하인드 (탠덤 버블, 하반각 스텁윙, 5엽)
  const P = pal('hind'), b = new Batch();
  fuse(b, P.body, 11, [[0, .2], [.05, .6], [.14, .95], [.28, 1.15], [.55, 1.2], [.8, 1.05], [1, .7]], {z: -1.0, sx: .82, under: P.under});
  bx(b, P.body, 2.0, 1.8, 4.0, [0, -.15, -.3], 0);
  sph(b, P.glass, .7, [0, -.05, -5.2], [.8, .8, 1.1]); sph(b, P.glass, .75, [0, .6, -3.8], [.85, .85, 1.15]);
  sph(b, P.dark, .3, [0, -.75, -5.9]); cylZ(b, P.dark, .06, 1.0, [0, -.8, -6.4], 6);
  bx(b, P.body, 1.2, .7, 3.5, [0, 1.25, -.6], 0);
  for (const s of [1, -1]) { fuse(b, P.body, 4.2, [[0, .42], [.2, .5], [.8, .5], [1, .38]], {x: s * .62, y: 1.25, z: -.8, seg: 14}); cylZ(b, P.black, .36, .05, [s * .62, 1.25, -2.92], 12);
    cyl(b, P.dark, .25, .9, [s * .9, 1.2, 1.6], [Z90, 0, -s * .5], 10); }
  cyl(b, P.dark, .18, .7, [0, 1.95, -.6], 0, 10);
  wing(b, P.body, {x0: .8, x1: 3.4, le0: -.8, te0: .9, le1: -.6, te1: .6, y: -.05, t: .22, dih: -.21});
  for (const s of [1, -1]) { for (const xx of [1.7, 2.7]) rocketPod(b, P, [s * xx, -.05 - xx * Math.sin(.21) - .45, -.1], .3, 1.7);
    bx(b, P.dark, .14, .55, 1.3, [s * 3.45, -.05 - 3.4 * Math.sin(.21) - .2, 0], 0, false); for (const t of [-.12, -.42]) cylZ(b, P.weapon, .08, 1.2, [s * 3.55, -.05 - 3.4 * Math.sin(.21) + t, -.1], 6); }
  fuse(b, P.body, 7.2, [[0, .65], [1, .3]], {z: 8.1, y: .35});
  fin(b, P.body, [[10.6, .4], [11.9, 2.7], [12.4, 2.7], [12.1, .4]], .22);
  wing(b, P.body, {x0: .2, x1: 1.7, le0: 10.0, te0: 10.8, le1: 10.3, te1: 10.8, y: .35, t: .12});
  for (const d of [-.25, .25]) cylX(b, P.tire, .3, .2, [d, -1.3, -4.8], 10); cyl(b, P.metal, .05, .7, [0, -.95, -4.8], 0, 6);
  for (const s of [1, -1]) { cylX(b, P.tire, .45, .3, [s * 1.45, -1.25, .6], 12); seg(b, P.metal, V(s * .8, -.6, .6), V(s * 1.45, -1.25, .6), .07); }
  sideDecal(b, 'su', {z: 7.3, y: .35, x: .55, h: .9}); sideDecal(b, 'txt:#e8e0b0:24', {z: -2.8, y: -.3, x: .99, h: .6});
  const rotors = [rotor(P, {n: 5, R: 8.6, chord: .58, pos: [0, 2.3, -.6], speed: 11}), rotor(P, {n: 3, R: 1.95, chord: .3, pos: [-.32, 2.2, 12.0], axis: 'x', speed: 36})];
  return finish(b, {S: .88 / 18.9, hover: .7, rotors, blob: [4.5, 13], kind: 'heli', note: 'Mi-24 Hind (Soviet)'});
}
function apache(f) { // 이스라엘 신형 공격헬기 → AH-64A 페텐 (기종 추정)
  const P = pal('il_heli'), b = new Batch();
  bx(b, P.body, 1.05, 1.7, 5.6, [0, -.05, -1.3], 0, true);
  fuse(b, P.body, 1.6, [[0, .35], [.6, .65], [1, .78]], {z: -4.85, y: -.1, sx: .7});
  bx(b, P.dark, .75, .8, .7, [0, -.3, -5.85], 0); cylZ(b, P.glass, .2, .1, [0, -.3, -6.22], 10); sph(b, P.dark, .26, [0, .32, -5.6]);
  b.add(rbox(.95, .8, 1.7, .12), P.glass, [0, .62, -3.4]); b.add(rbox(.95, .85, 1.5, .12), P.glass, [0, 1.0, -2.0]);
  for (const s of [1, -1]) { bx(b, P.body, .55, 1.1, 4.0, [s * .72, -.25, -1.3], 0);
    fuse(b, P.body, 3.4, [[0, .38], [.2, .46], [.8, .46], [1, .35]], {x: s * .98, y: .85, z: .0, sx: .9, sy: 1.1, seg: 14}); cylZ(b, P.black, .3, .05, [s * .98, .85, -1.72], 12);
    bx(b, P.dark, .5, .5, .5, [s * 1.05, .85, 1.85], 0); }
  bx(b, P.body, 1.0, .7, 3.2, [0, 1.0, -.6], 0); cyl(b, P.dark, .18, .9, [0, 1.75, -.6], 0, 10);
  wing(b, P.body, {x0: .5, x1: 2.45, le0: -.4, te0: .7, le1: -.3, te1: .6, y: .15, t: .2});
  for (const s of [1, -1]) { rocketPod(b, P, [s * 1.2, -.35, .1], .3, 1.5); bx(b, P.dark, .5, .12, 1.4, [s * 2.1, -.05, .1], 0, false);
    for (const dx of [-.12, .12]) for (const dy of [-.28, -.55]) { cylZ(b, P.weapon, .09, 1.6, [s * 2.1 + dx, dy, .1], 8); } }
  bx(b, P.dark, .32, .32, .5, [0, -1.0, -2.6], 0); cylZ(b, P.dark, .05, 1.4, [0, -1.05, -3.4], 6);
  fuse(b, P.body, 7.0, [[0, .6], [1, .35]], {z: 5.0, y: .25, sx: .9});
  fin(b, P.body, [[7.9, .3], [8.6, 2.6], [9.1, 2.6], [9.0, .3]], .25);
  wing(b, P.body, {x0: .15, x1: 1.7, le0: 8.2, te0: 9.0, le1: 8.4, te1: 9.0, y: .35, t: .12});
  for (const s of [1, -1]) { seg(b, P.metal, V(s * .7, -.7, -2.4), V(s * 1.15, -1.5, -2.9), .07); cylX(b, P.tire, .4, .25, [s * 1.2, -1.55, -2.9], 12); }
  seg(b, P.metal, V(0, -.1, 8.1), V(0, -.75, 8.35), .05); cylX(b, P.tire, .2, .12, [0, -.8, 8.35], 10);
  sideDecal(b, 'il', {z: 4.0, y: .3, x: .55, h: .8});
  const rotors = [rotor(P, {n: 4, R: 7.3, chord: .53, pos: [0, 2.2, -.6], speed: 12}), rotor(P, {n: 4, R: 1.4, chord: .25, pos: [-.35, 2.3, 8.85], axis: 'x', speed: 38})];
  return finish(b, {S: .85 / 15, hover: .7, rotors, blob: [4, 11], kind: 'heli', note: 'AH-64A Peten (IAF) — 기종 추정'});
}
/** Mi-8 힙 (o.armed: 아웃리거+로켓포드, o.cargo: 슬링 화물) */
function mi8(f, o = {}) {
  const {liv = 'su_heli', ins = 'su', armed = false, cargo = false, note} = o;
  const P = pal(liv), b = new Batch();
  bx(b, P.body, 2.35, 2.1, 7.2, [0, 0, 0], 0);
  fuse(b, P.body, 2.6, [[0, .3], [.25, .8], [.6, 1.05], [1, 1.1]], {z: -4.6, y: -.05, sx: 1.05, sy: .95});
  sph(b, P.glass, 1.0, [0, .36, -4.9], [1.05, .6, .95]);
  bx(b, P.body, 1.9, .95, 5.2, [0, 1.4, -1.2], 0); for (const s of [1, -1]) { cylZ(b, P.black, .32, .06, [s * .45, 1.4, -3.82], 12); cyl(b, P.dark, .28, .9, [s * 1.0, 1.35, 1.5], [Z90, 0, -s * .5], 10); }
  bx(b, P.body, 1.4, .7, 2.4, [0, 1.55, 1.4], 0); cyl(b, P.dark, .18, .7, [0, 2.05, -.6], 0, 10);
  fuse(b, P.body, 2.2, [[0, 1.0], [1, .6]], {z: 4.7, y: .2, sx: 1.15});
  fuse(b, P.body, 7.0, [[0, .6], [1, .32]], {z: 9.3, y: .45});
  fin(b, P.body, [[11.9, .5], [13.0, 2.6], [13.5, 2.6], [13.0, .5]], .22);
  wing(b, P.body, {x0: .2, x1: 1.4, le0: 10.6, te0: 11.3, le1: 10.8, te1: 11.3, y: .45, t: .12});
  for (const s of [1, -1]) { bx(b, P.body, .55, .85, 3.2, [s * 1.4, -.55, -.6], 0); for (let i = 0; i < 5; i++) cylX(b, P.black, .17, .05, [s * 1.18, .35, -2.6 + i * .95], 10);
    cylX(b, P.tire, .45, .3, [s * 1.8, -1.45, 1.2], 12); seg(b, P.metal, V(s * 1.1, -.7, 1.2), V(s * 1.8, -1.45, 1.2), .07); }
  for (const d of [-.25, .25]) cylX(b, P.tire, .3, .2, [d, -1.55, -4.2], 10);
  if (armed) { wing(b, P.weapon, {x0: 1.1, x1: 2.8, le0: -.9, te0: -.1, le1: -.8, te1: -.2, y: -.15, t: .16, dih: -.1}); for (const s of [1, -1]) for (const xx of [2.0, 2.65]) rocketPod(b, P, [s * xx, -.5 - xx * .1, -.4], .3, 1.6); }
  if (cargo) { bx(b, P.wood, 1.7, 1.1, 1.7, [0, -3.7, 0], 0); bx(b, P.dark, 1.75, .1, 1.75, [0, -3.6, 0], 0, false); for (const sx of [1, -1]) for (const sz of [1, -1]) seg(b, P.dark, V(sx * .8, -3.15, sz * .8), V(0, -1.15, 0), .025); }
  sideDecal(b, ins, {z: 8.6, y: .45, x: .5, h: .75}); sideDecal(b, ins, {z: 2.6, y: .1, x: 1.2, h: .9});
  const rotors = [rotor(P, {n: 5, R: 10.6, chord: .52, pos: [0, 2.4, -.6], speed: 10}), rotor(P, {n: 3, R: 1.95, chord: .3, pos: [.32, 2.3, 13.0], axis: 'x', speed: 34})];
  return finish(b, {S: .88 / 21.2, hover: .7, rotors, blob: [5, 16], kind: 'heli', note});
}
function chinook(f) { // CH-47 치누크 (NATO 보급 헬기, 탠덤 로터)
  const P = pal('olive'), b = new Batch();
  bx(b, P.body, 3.6, 3.5, 12.5, [0, 0, .3], 0);
  fuse(b, P.body, 2.6, [[0, .6], [.4, 1.5], [1, 1.78]], {z: -7.2, y: -.2});
  sph(b, P.glass, 1.3, [0, .55, -7.5], [1.25, .6, .9]);
  bx(b, P.body, 1.5, 1.4, 2.5, [0, 2.1, -6.2], 0);
  fin(b, P.body, [[2.5, 1.6], [4.2, 3.5], [7.0, 3.8], [7.3, 1.6]], 1.5);
  for (const s of [1, -1]) { fuse(b, P.body, 3.6, [[0, .5], [.2, .58], [.8, .58], [1, .45]], {x: s * 1.65, y: 2.4, z: 5.6, seg: 14}); cylZ(b, P.black, .42, .05, [s * 1.65, 2.4, 3.78], 12);
    bx(b, P.body, .8, 1.2, 7.0, [s * 2.05, -1.1, 0], 0); for (const z of [-3.5, 4.6]) cylX(b, P.tire, .5, .35, [s * 1.7, -2.15, z], 12);
    for (let i = 0; i < 5; i++) cylX(b, P.black, .2, .05, [s * 1.81, .6, -4 + i * 1.6], 10); }
  sideDecal(b, 'txt:#111:U.S. ARMY', {z: 1.0, y: .9, x: 1.82, h: .5}); sideDecal(b, 'usaf', {z: -3.2, y: -.5, x: 1.82, h: .7});
  const rotors = [rotor(P, {n: 3, R: 9.15, chord: .64, pos: [0, 3.1, -6.3], speed: 10}), rotor(P, {n: 3, R: 9.15, chord: .64, pos: [0, 4.2, 6.2], speed: -10})];
  return finish(b, {S: 1.02 / 30.8, hover: .7, rotors, blob: [4, 14], kind: 'heli', note: 'CH-47 Chinook (US Army)'});
}

// ═════════ 등록표 ═════════
export const MODELS = {
  uh1c: f => uh1c(f),
  ah1g: f => ah1g(f),
  f86f: f => f86(f),
  j5: f => j5(f),
  f4_phantom: f => f4(f, {note: 'F-4D Phantom II (USAF)'}),
  mig21: f => mig21(f, {note: 'MiG-21PFM (Soviet VVS)', num: '27'}),
  b52: f => b52(f),
  il28: f => il28(f),
  air_pl_mig21bis: f => mig21(f, {liv: 'pl21', ins: 'pl', bort: '#d8d8d0', num: '9101', note: 'MiG-21bis (Polish AF)'}),
  air_ro_mig21mf: f => mig21(f, {ins: 'ro', flash: 'flash_ro', sideIns: 'ro', bort: '#c8261c', num: '9611', note: 'MiG-21MF (Romanian AF)'}),
  air_cs_mig23ml: f => mig23(f),
  air_fr_mirage3: f => mirage3(f),
  air_uk_lightning: f => lightning(f),
  air_de_f4f: f => f4(f, {liv: 'de72', ins: 'de', tank: false, note: 'F-4F Phantom II (Luftwaffe)'}),
  af_su_recon_air: f => mig25r(f),
  af_su_hind: f => hind(f),
  me_israel_attack_heli: f => apache(f),
  me_syria_gunship: f => mi8(f, {liv: 'syria', ins: 'sy', armed: true, note: 'Mi-8 armed Hip (Syrian AF) — 기종 추정'}),
  supply_helicopter: f => f === 'warsaw' ? mi8(f, {cargo: true, note: 'Mi-8T supply (Warsaw Pact)'}) : chinook(f),
  air_us_a10a: f => a10(f),
  air_uk_harrier_gr3: f => harrier(f),
};

import('./registry.js').then(r => { for (const [id, fn] of Object.entries(MODELS)) r.register?.(id, fn, {cat: 'air'}); }).catch(() => {});
