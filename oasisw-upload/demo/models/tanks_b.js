/**
 * tanks_b.js — 냉전 전차/차량 모델 (remaining-units.json, cat==='tank' 의 42번~끝).
 * three.js r160, 프리미티브만 사용. battlefield3d.html 의 도우미를 복사·일반화(자체 완결).
 * 규약: 1칸=1, 발자국 ≤0.9, 지면 y=0, 앞 −Z. 내부는 미터로 그리고 S=0.118 로 축소.
 */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {buildM551, trackBelt, roadWheel, sprocketWheel} from './m551.js';

const PI = Math.PI, Z = PI / 2, S = .118;

// ═════════ 공통 유틸 (battlefield3d.html 에서 복사) ═════════
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _e = new THREE.Euler(), _q = new THREE.Quaternion();
function mat4(p = [0, 0, 0], r = [0, 0, 0], s = 1) { if (typeof s === 'number') s = [s, s, s]; _e.set(r[0] || 0, r[1] || 0, r[2] || 0, r[3] || 'XYZ'); _q.setFromEuler(_e); return new THREE.Matrix4().compose(V(p[0], p[1], p[2]), _q, V(s[0], s[1], s[2])); }
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function std(color, rough = .8, metal = 0, extra = {}) { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.envMapIntensity = .5; return m; }
const GC = new Map(); const gc = (k, f) => { if (!GC.has(k)) GC.set(k, f()); return GC.get(k); };
const boxG = () => gc('box', () => new THREE.BoxGeometry(1, 1, 1));
const cylG = (s = 16) => gc('cyl' + s, () => new THREE.CylinderGeometry(1, 1, 1, s));
const sphG = () => gc('sph', () => new THREE.SphereGeometry(1, 14, 10));
const planeG = () => gc('plane', () => new THREE.PlaneGeometry(1, 1));
const rbox = (w, h, d, r) => gc(`rb${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 1, r ?? Math.min(w, h, d) * .18));
const torusG = (r, t) => gc(`to${r},${t}`, () => new THREE.TorusGeometry(r, t, 8, 24));
const latheG = (pts, seg = 24) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

const KEEP = ['position', 'normal', 'uv'];
function boxUV(g, su, sv) {
  const p = g.attributes.position, uv = g.attributes.uv, a = V(), b = V(), c = V(), n = V();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); n.subVectors(c, b).cross(a.clone().sub(b));
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    for (let k = 0; k < 3; k++) { const x = p.getX(i + k), y = p.getY(i + k), z = p.getZ(i + k); let u, v; if (ay >= ax && ay >= az) { u = x; v = z; } else if (ax >= az) { u = z; v = y; } else { u = x; v = y; } uv.setXY(i + k, u * su, v * sv); }
  }
}
class Batch {
  constructor() { this.m = new Map(); this.st = [new THREE.Matrix4()]; }
  get cur() { return this.st[this.st.length - 1]; }
  tf(m, fn) { this.st.push(this.cur.clone().multiply(m)); fn(); this.st.pop(); }
  add(geo, mat, p, r, s) { this.addM(geo, mat, mat4(p, r, s)); }
  addM(geo, mat, m) {
    if (!mat) return;
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(this.cur.clone().multiply(m));
    for (const k of Object.keys(g.attributes)) if (!KEEP.includes(k)) g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.clearGroups();
    const ub = mat.userData.uvBox; if (ub) boxUV(g, ub[0], ub[1]);
    if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g);
  }
  build(cast = true, recv = true) { const grp = new THREE.Group(); for (const [mat, gs] of this.m) { const mesh = new THREE.Mesh(mergeGeometries(gs), mat); mesh.castShadow = cast && !mat.transparent; mesh.receiveShadow = recv; grp.add(mesh); } return grp; }
}
const bx = (b, m, w, h, d, p, r, round = true) => round ? b.add(rbox(w, h, d), m, p, r) : b.add(boxG(), m, p, r, [w, h, d]);
const cyl = (b, m, r, h, p, rot, seg = 16) => b.add(cylG(seg), m, p, rot, [r, h, r]);
const sph = (b, m, r, p, s = [1, 1, 1]) => b.add(sphG(), m, p, [0, 0, 0], [r * s[0], r * s[1], r * s[2]]);
function sideExtrude(pts, width, bev = .06) { const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))); const d = width - 2 * bev; const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 6}); g.rotateY(-PI / 2); g.translate(d / 2, 0, 0); return g; }
function topExtrude(pts, h, bev = .06) { const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); const d = Math.max(.001, h - 2 * bev); const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 6}); g.rotateX(-PI / 2); g.translate(0, bev, 0); return g; }
function barrelG(prof) { const g = latheG(prof, 18); g.rotateX(-PI / 2); return g; } // +y → -z
/** 정점 변형(경사·테이퍼) */
function warp(g, fn) { const p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
const taper = (g, y0, k) => warp(g, v => { if (v.y > y0) v.x *= 1 - (v.y - y0) * k; });

// ═════════ 캔버스 텍스처 ═════════
function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, srgb = true, rep = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
function camoTex(base, cols, seed, blob = 1) {
  const [c, g] = canvas(256); const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (const col of cols) { g.fillStyle = col; for (let i = 0; i < 13; i++) { const cx = R() * 256, cy = R() * 256, n = 4 + (R() * 5 | 0); for (let j = 0; j < n; j++) { const x = cx + (R() - .5) * 55 * blob, y = cy + (R() - .5) * 34 * blob, rx = (9 + R() * 20) * blob, ry = (6 + R() * 12) * blob, a = R() * PI; for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { g.beginPath(); g.ellipse(x + ox, y + oy, rx, ry, a, 0, PI * 2); g.fill(); } } } }
  const id = g.getImageData(0, 0, 256, 256), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (R() - .5) * 16; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0); return tex(c);
}
/** 스웨덴식 각진 조각 위장 */
function splinterTex(base, cols, seed) {
  const [c, g] = canvas(256); const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (const col of cols) { g.fillStyle = col; for (let i = 0; i < 12; i++) { const cx = R() * 256, cy = R() * 256, n = 4 + (R() * 3 | 0), pts = []; for (let j = 0; j < n; j++) { const a = j / n * PI * 2 + R() * .6, r = 14 + R() * 32; pts.push([cx + Math.cos(a) * r * 1.5, cy + Math.sin(a) * r * .8]); }
    for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { g.beginPath(); pts.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](x + ox, y + oy)); g.closePath(); g.fill(); } } }
  const id = g.getImageData(0, 0, 256, 256), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (R() - .5) * 12; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0); return tex(c);
}
function starPath(g, cx, cy, ro, ri, rot = -PI / 2) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? ri : ro, a = rot + i * PI / 5; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); }
/** 국가 표식 텍스처 */
function decalTex(type) {
  const [c, g] = canvas(128);
  const disc = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(64, 64, r, 0, 7); g.fill(); };
  const sector = (a0, a1, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 58, a0, a1); g.closePath(); g.fill(); };
  switch (type) {
    case 'nato': disc(58, '#1f4fa8'); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#fff'; starPath(g, 64, 67, 44, 17); g.fill(); break;
    case 'redstar': g.fillStyle = '#fff'; starPath(g, 64, 68, 62, 25); g.fill(); g.fillStyle = '#c4271f'; starPath(g, 64, 68, 50, 20); g.fill(); break;
    case 'us': g.strokeStyle = '#eee'; g.lineWidth = 7; g.beginPath(); g.arc(64, 66, 54, 0, 7); g.stroke(); g.fillStyle = '#eee'; starPath(g, 64, 68, 50, 19); g.fill(); break;
    case 'iron': g.fillStyle = '#fff'; g.fillRect(42, 10, 44, 108); g.fillRect(10, 42, 108, 44); g.fillStyle = '#111'; g.fillRect(50, 18, 28, 92); g.fillRect(18, 50, 92, 28); break;
    case 'pl': g.fillStyle = '#fff'; g.fillRect(14, 14, 100, 100); g.fillStyle = '#d0202a'; g.fillRect(64, 14, 50, 50); g.fillRect(14, 64, 50, 50); g.strokeStyle = '#d0202a'; g.lineWidth = 4; g.strokeRect(14, 14, 100, 100); break;
    case 'cs': sector(-PI / 2, PI / 6, '#ffffff'); sector(PI / 6, PI * 5 / 6, '#d7141a'); sector(PI * 5 / 6, PI * 1.5, '#11457e'); break;
    case 'ddr': g.save(); g.beginPath(); g.arc(64, 64, 58, 0, 7); g.clip(); g.fillStyle = '#111'; g.fillRect(0, 0, 128, 45); g.fillStyle = '#dd0000'; g.fillRect(0, 45, 128, 39); g.fillStyle = '#ffce00'; g.fillRect(0, 84, 128, 44); g.restore(); g.strokeStyle = '#ddd'; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 57, 0, 7); g.stroke(); break;
    case 'ro': disc(58, '#0b2f8a'); disc(40, '#f7d117'); disc(21, '#c8102e'); break;
    case 'bg': disc(58, '#ffffff'); disc(40, '#00966e'); disc(21, '#d62612'); break;
    case 'hu': g.fillStyle = '#477050'; starPath(g, 64, 68, 62, 25); g.fill(); g.fillStyle = '#fff'; starPath(g, 64, 68, 54, 21); g.fill(); g.fillStyle = '#cd2a3e'; starPath(g, 64, 68, 44, 17); g.fill(); break;
    case 'vn': disc(58, '#da251d'); g.fillStyle = '#ffde00'; starPath(g, 64, 68, 44, 17); g.fill(); break;
    case 'se': disc(58, '#005293'); g.fillStyle = '#fecb00'; for (const [x, y] of [[44, 40], [84, 40], [64, 78]]) { g.fillRect(x - 13, y + 4, 26, 8); g.beginPath(); g.moveTo(x - 13, y + 4); g.lineTo(x - 13, y - 10); g.lineTo(x - 6, y - 2); g.lineTo(x, y - 13); g.lineTo(x + 6, y - 2); g.lineTo(x + 13, y - 10); g.lineTo(x + 13, y + 4); g.closePath(); g.fill(); } break;
    case 'ca': { g.fillStyle = '#fff'; g.fillRect(16, 16, 96, 96); g.fillStyle = '#d52b1e'; const L = [[64, 18], [72, 36], [84, 30], [80, 54], [100, 42], [96, 56], [110, 58], [98, 72], [104, 78], [78, 80], [68, 84], [67, 108], [61, 108], [60, 84], [50, 80], [24, 78], [30, 72], [18, 58], [32, 56], [28, 42], [48, 54], [44, 30], [56, 36]]; g.beginPath(); L.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); break; }
    case 'uk': { g.fillStyle = '#012169'; g.fillRect(4, 34, 120, 60); g.save(); g.beginPath(); g.rect(4, 34, 120, 60); g.clip(); g.strokeStyle = '#fff'; g.lineWidth = 14; g.beginPath(); g.moveTo(4, 34); g.lineTo(124, 94); g.moveTo(124, 34); g.lineTo(4, 94); g.stroke(); g.strokeStyle = '#c8102e'; g.lineWidth = 5; g.stroke(); g.restore(); g.fillStyle = '#fff'; g.fillRect(52, 34, 24, 60); g.fillRect(4, 52, 120, 24); g.fillStyle = '#c8102e'; g.fillRect(57, 34, 14, 60); g.fillRect(4, 57, 120, 14); break; }
  }
  return tex(c, true, false);
}

// ═════════ 도색 체계 (진영/국가) ═════════
const SCHEMES = {
  nato: {base: '#56613a', cols: ['#3d4829', '#66553a', '#23261c'], decal: 'nato', dark: 0x2f3527, canvas: 0x6b6a4a, flag: 0x2f6fd0},
  warsaw: {base: '#a08d5f', cols: ['#7d6b45', '#5f5b39', '#3b3427'], decal: 'redstar', dark: 0x3b3427, canvas: 0x857552, flag: 0xc8322a},
  su: {base: '#4f5b34', cols: ['#46512e', '#57623b'], blob: 1.3, decal: 'redstar', dark: 0x2e3421, canvas: 0x6d6b48, flag: 0xc8322a},
  afg: {base: '#9c9168', cols: ['#857b56', '#b0a47c', '#6e6a49'], decal: 'redstar', dark: 0x4c4632, canvas: 0x9a8a62, flag: 0xc8322a, dust: true},
  ddr: {base: '#5a613e', cols: ['#4c5334', '#646a4a'], decal: 'ddr', dark: 0x30352a, canvas: 0x6b6a4a, flag: 0xdd0000},
  pl: {base: '#4d5a37', cols: ['#3f4a2d', '#5a6440'], decal: 'pl', dark: 0x2f3625, canvas: 0x6b6a4a, flag: 0xd0202a},
  cs: {base: '#56613b', cols: ['#4d4230', '#3f4a2d'], decal: 'cs', dark: 0x30362a, canvas: 0x6b6a4a, flag: 0xd7141a},
  ro: {base: '#5b6339', cols: ['#706640', '#454c2c'], decal: 'ro', dark: 0x33382a, canvas: 0x6b6a4a, flag: 0xf7d117},
  hu: {base: '#56613c', cols: ['#4a5434', '#6c6b46'], decal: 'hu', dark: 0x30362a, canvas: 0x6b6a4a, flag: 0xcd2a3e},
  bg: {base: '#535d37', cols: ['#857650', '#3c4429'], decal: 'bg', dark: 0x30362a, canvas: 0x6b6a4a, flag: 0x00966e},
  uk: {base: '#4b5334', cols: ['#1d1f19', '#1d1f19'], decal: 'uk', dark: 0x262a1f, canvas: 0x6b6a4a, flag: 0xc8102e},
  de: {base: '#4b5a37', cols: ['#5c4a33', '#1f211b'], decal: 'iron', dark: 0x2b3124, canvas: 0x6b6a4a, flag: 0x222222},
  ca: {base: '#4d5635', cols: ['#24271e', '#3c432b'], decal: 'ca', dark: 0x2b3124, canvas: 0x6b6a4a, flag: 0xd52b1e},
  us: {base: '#565c35', cols: ['#4b5130', '#5f653a'], blob: 1.2, decal: 'us', dark: 0x30351f, canvas: 0x6b6a4a, flag: 0xeeeeee},
  vn: {base: '#53603a', cols: ['#495533', '#5d6842'], decal: 'vn', dark: 0x2e3522, canvas: 0x6b6a4a, flag: 0xda251d},
  se: {splinter: true, base: '#606e47', cols: ['#3a4a2c', '#6c5638', '#1f231b'], decal: 'se', dark: 0x2b3124, canvas: 0x6b6a4a, flag: 0x005293},
  mj: {base: '#b09f74', cols: ['#9a8a62', '#c2b38a', '#7f7556'], decal: null, dark: 0x5a5038, canvas: 0x9b8b66, flag: 0x2f7a35},
};
const FC = new Map();
/** 진영 머티리얼 묶음 (키별 캐시) */
function faction(key) {
  if (FC.has(key)) return FC.get(key);
  const sc = SCHEMES[key] || SCHEMES.nato, seed = Object.keys(SCHEMES).indexOf(key) + 11;
  const camo = std(0xffffff, sc.dust ? .9 : .78, .08, {map: sc.splinter ? splinterTex(sc.base, sc.cols, seed) : camoTex(sc.base, sc.cols, seed, sc.blob || 1)}); camo.userData.uvBox = [.3, .3];
  const decal = sc.decal ? new THREE.MeshStandardMaterial({map: decalTex(sc.decal), transparent: true, alphaTest: .4, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide}) : null;
  const f = {key, nato: ['nato', 'uk', 'de', 'ca', 'us', 'se'].includes(key), camo, decal,
    dark: std(sc.dark, .75, .15), metal: std(0x45453f, .45, .65), track: std(sc.dust ? 0x4a4236 : 0x2c2a26, .6, .7), rubber: std(0x1b1b1b, .9),
    glass: std(0x1a2a34, .12, .5), gun: std(0x1e1e1e, .5, .5), wood: std(0x6d4a2c, .8), canvas: std(sc.canvas, .95), flag: std(sc.flag, .8),
    dish: std(0x5a5e55, .5, .5, {side: THREE.DoubleSide}), drum: std(key === 'nato' ? 0x3e472b : 0x4d5032, .7, .2), light: std(0xfff3c0, .3, 0, {emissive: 0x332a10}),
    skin: std(0xb48662, .7), cloth: std(key === 'mj' ? 0x8a7a5c : 0x4a5235, .92), cloth2: std(0x5b5040, .92), cap: std(key === 'mj' ? 0xcbbd9a : 0x3c4430, .9),
    wood2: std(0x7a5a38, .85), crate: std(0x5d6440, .85), white: std(0xe8e6dc, .7)};
  FC.set(key, f); return f;
}

// ═════════ 차량 부품 ═════════
/** 궤도 장치: 도로바퀴(zs 로 간격 지정 가능)·구동륜·유동륜·상부롤러·궤도판 */
function track(b, f, {x, front, rear, sprY, wr, wheels, linkW, rollers = 0, zs = null, wheelW = .38, rubberRim = false}) {
  const R = sprY - .06, L = rear - front, per = 2 * L + 2 * PI * R, n = Math.round(per / .19), st = per / n;
  for (let i = 0; i < n; i++) {
    let s = i * st, z, y, tz, ty;
    if (s < L) { z = front + s; y = sprY - R; tz = 1; ty = 0; } else if ((s -= L) < PI * R) { const a = -PI / 2 + s / R; z = rear + R * Math.cos(a); y = sprY + R * Math.sin(a); tz = -Math.sin(a); ty = Math.cos(a); }
    else if ((s -= PI * R) < L) { z = rear - s; y = sprY + R; tz = -1; ty = 0; } else { s -= L; const a = PI / 2 + s / R; z = front + R * Math.cos(a); y = sprY + R * Math.sin(a); tz = -Math.sin(a); ty = Math.cos(a); }
    const a = Math.atan2(-ty, tz); b.add(boxG(), f.track, [x, y, z], [a, 0, 0], [linkW, .07, st * .8]); b.add(boxG(), f.track, [x, y, z], [a, 0, 0], [.1, .15, st * .45]);
  }
  const wy = sprY - R + .05 + wr, z0 = front + .5 + wr * .4, z1 = rear - .5 - wr * .4;
  const list = zs || Array.from({length: wheels}, (_, i) => z0 + i * (z1 - z0) / (wheels - 1));
  for (const z of list) { cyl(b, f.rubber, wr, wheelW, [x, wy, z], [0, 0, Z], 20); cyl(b, rubberRim ? f.metal : f.camo, wr * .8, wheelW + .04, [x, wy, z], [0, 0, Z], 20); cyl(b, f.metal, wr * .28, wheelW + .1, [x, wy, z], [0, 0, Z], 10); b.add(torusG(+(wr * .55).toFixed(3), .025), f.dark, [x + Math.sign(x) * (wheelW / 2 + .02), wy, z], [0, Z, 0]); }
  cyl(b, f.metal, R * .82, .34, [x, sprY, rear], [0, 0, Z], 20); cyl(b, f.dark, R * .35, .46, [x, sprY, rear], [0, 0, Z], 10);
  for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; b.add(boxG(), f.metal, [x, sprY + Math.sin(a) * R * .86, rear + Math.cos(a) * R * .86], [a, 0, 0], [.3, .09, .09]); }
  cyl(b, f.metal, R * .78, .32, [x, sprY, front], [0, 0, Z], 20); cyl(b, f.dark, R * .3, .42, [x, sprY, front], [0, 0, Z], 10);
  for (let i = 0; i < rollers; i++) { const z = front + L * (i + 1) / (rollers + 1); cyl(b, f.metal, .1, .24, [x, sprY + R - .12, z], [0, 0, Z], 10); }
}
const tracks = (b, f, o) => { for (const s of [-1, 1]) track(b, f, {...o, x: s * o.x}); };
/** 경사판 위의 위치·회전 */
function onSlope(z0, y0, z1, y1, t, off) { const a = Math.atan2(y1 - y0, z1 - z0); const z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t; return {p: [0, y + Math.cos(a) * off, z - Math.sin(a) * off], rx: -a}; }
function antenna(b, f, p, h = 2.1, flag = true) { cyl(b, f.dark, .05, .12, p, 0, 8); cyl(b, f.dark, .012, h, [p[0], p[1] + h / 2, p[2]], 0, 5); if (flag) bx(b, f.flag, .015, .2, .34, [p[0], p[1] + h - .12, p[2] + .17], 0, false); }
function periscopes(b, f, c, r, n, y, a0 = 0, a1 = PI * 2) { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + .5) / n; bx(b, f.glass, .1, .08, .06, [c[0] + Math.sin(a) * r, y, c[2] - Math.cos(a) * r], [0, -a, 0]); } }
function smokeLaunchers(b, f, p, side, n = 4) { for (let k = 0; k < n; k++) { const q = [p[0] + side * (k >> 1) * .02, p[1] + (k % 2) * .13, p[2] - (k >> 1) * .15]; cyl(b, f.dark, .065, .3, q, [-.95, 0, side * .35], 10); } bx(b, f.dark, .12, .3, .14 + .12 * (n >> 1), [p[0] + side * .05, p[1] - .05, p[2] - .06]); }
/** 국가 표식: side=±1 (옆면), side=0 이면 뒤/앞(+z 방향) */
function decal(b, f, p, side, size = .55, tilt = 0) { if (!f.decal) return; if (side) b.add(planeG(), f.decal, p, [0, side * PI / 2, side * tilt, 'ZYX'], [size, size, 1]); else b.add(planeG(), f.decal, p, [tilt, 0, 0], [size, size, 1]); }
function hatch(b, f, x, y, z, r = .3) { cyl(b, f.camo, r, .06, [x, y, z], 0, 18); bx(b, f.metal, .06, .05, r * 1.2, [x + r * .7, y + .04, z], 0, false); }
/** 중기관총 (거치대 + 총열) */
function hmg(b, f, p, len = 1.1, yaw = 0) { b.tf(mat4(p, [0, yaw, 0]), () => { bx(b, f.gun, .12, .15, .5, [0, 0, 0]); cyl(b, f.gun, .032, len, [0, .02, -.25 - len / 2], [Z, 0, 0], 8); cyl(b, f.gun, .05, .14, [0, .02, -.22 - len], [Z, 0, 0], 8); bx(b, f.dark, .16, .16, .2, [.15, -.02, .05]); cyl(b, f.metal, .035, .32, [0, -.22, .05], 0, 6); }); }
function cupola(b, f, x, y, z, {r = .36, n = 5, mg = 0, yaw = 0} = {}) { cyl(b, f.camo, r, .26, [x, y + .1, z], 0, 18); cyl(b, f.camo, r * .9, .06, [x, y + .25, z], 0, 18); periscopes(b, f, [x, 0, z], r, n, y + .16); if (mg) hmg(b, f, [x, y + .45, z + .05], mg, yaw); }
/** 해치 밖으로 상체를 내민 승무원 */
function crew(b, f, p, hat = 'tanker') { const [x, y, z] = p; b.add(gc('torso', () => new THREE.CapsuleGeometry(.17, .3, 3, 8)), f.cloth, [x, y + .2, z], 0, [1.2, 1, .85]); sph(b, f.skin, .11, [x, y + .6, z]); if (hat === 'pakol') { cyl(b, f.cap, .125, .1, [x, y + .69, z], 0, 12); } else if (hat === 'turban') { sph(b, f.cap, .13, [x, y + .67, z], [1, .7, 1]); } else if (hat === 'helmet') { sph(b, f.dark, .135, [x, y + .64, z], [1, .75, 1]); } else { sph(b, f.rubber, .128, [x, y + .64, z], [1, .82, 1.05]); } }
function wheel(b, f, x, y, z, r, w = .36) { cyl(b, f.rubber, r, w, [x, y, z], [0, 0, Z], 22); b.add(torusG(+(r * .82).toFixed(3), +(r * .14).toFixed(3)), f.rubber, [x + Math.sign(x) * w * .42, y, z], [0, Z, 0]); cyl(b, f.camo, r * .55, w + .04, [x, y, z], [0, 0, Z], 14); cyl(b, f.dark, r * .2, w + .1, [x, y, z], [0, 0, Z], 8); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; cyl(b, f.metal, .025, w + .08, [x, y + Math.sin(a) * r * .38, z + Math.cos(a) * r * .38], [0, 0, Z], 6); } }
/** 2단 차체: 하부(궤도 사이) + 상부(펜더 포함) */
function hull2(b, f, {zf, zr, yb = .34, gy = 1.15, yt = 1.7, glz = 1.3, lw = 2.1, uw = 3.3, nose = .6, rearDrop = .3}) {
  b.add(sideExtrude([[zf + nose, yb], [zf, gy], [zr, gy], [zr, yb + .18], [zr - .37, yb]], lw, .05), f.camo);
  b.add(sideExtrude([[zf, gy - .02], [zf + glz, yt], [zr - .4, yt], [zr, yt - rearDrop], [zr, gy - .02]], uw, .07), f.camo);
}
function skirts(b, f, {x, z0, z1, y, h, type = 'rubber', n}) {
  const L = z1 - z0;
  for (const s of [-1, 1]) {
    if (type === 'plate') { bx(b, f.camo, .06, h, L, [s * x, y, (z0 + z1) / 2]); const k = n || 3; for (let i = 1; i < k; i++) bx(b, f.dark, .02, h * .9, .03, [s * (x + .035), y, z0 + i * L / k], 0, false); }
    else if (type === 'rubber') { const k = n || Math.round(L / .9); for (let i = 0; i < k; i++) bx(b, f.rubber, .04, h, L / k - .05, [s * x, y, z0 + (i + .5) * L / k], [0, 0, s * .05]); }
    else if (type === 'gill') { const k = n || 4; for (let i = 0; i < k; i++) bx(b, f.camo, .04, h, L / k * .92, [s * (x + .2), y - .05, z0 + (i + .5) * L / k], [0, 0, s * .6]); }
  }
}
function drums(b, f, z, y, sep = .75) { for (const s of [-1, 1]) { cyl(b, f.drum, .3, .95, [s * sep, y, z], [0, 0, Z], 16); for (const d of [-.3, .3]) cyl(b, f.metal, .31, .04, [s * sep + d, y, z], [0, 0, Z], 16); } }
function grille(b, f, x, y, z, w, d, n) { for (let k = 0; k < n; k++) bx(b, f.dark, w, .025, d / n * .55, [x, y, z - d / 2 + (k + .5) * d / n], 0, false); }
/** 포신 윤곽: 포미(y=0) → 포구(y=L) */
function gunP({L, r = .1, m = .2, ml = .5, evac = null, brake = null, sleeve = false}) {
  const p = [[0, 0], [m, 0], [m, ml * .8], [r * 1.3, ml], [r * 1.12, ml + .3]];
  if (sleeve) { for (const t of [.25, .5, .72]) { const y = L * t; if (evac && Math.abs(y - evac * L) < .6) continue; p.push([r * 1.12, y - .03], [r * 1.25, y], [r * 1.12, y + .03]); } p.sort((a, b) => a[1] - b[1]); }
  if (evac) { const a = evac * L, h = .62, er = r * 1.65; const q = [[r * 1.05, a - h / 2 - .08], [er, a - h / 2], [er, a + h / 2], [r * 1.02, a + h / 2 + .08]]; for (const e of q) p.push(e); p.sort((a, b) => a[1] - b[1]); }
  if (brake === 'double') p.push([r * .95, L - .78], [r * 1.9, L - .74], [r * 1.9, L - .44], [r * 1.25, L - .4], [r * 1.25, L - .34], [r * 1.9, L - .3], [r * 1.9, L], [0, L]);
  else if (brake === 'single') p.push([r * .95, L - .5], [r * 1.75, L - .47], [r * 1.75, L], [0, L]);
  else if (brake === 'counter') p.push([r * .95, L - .36], [r * 1.3, L - .32], [r * 1.3, L], [0, L]);
  else if (brake === 'flash') p.push([r * .95, L - .3], [r * 1.5, L - .28], [r * 1.5, L], [0, L]);
  else p.push([r * .95, L - .05], [r * 1.18, L - .04], [r * 1.18, L], [0, L]);
  return p;
}
function gun(b, f, p, o) { b.add(barrelG(gunP(o)), o.mat || f.camo, p); if (o.tblast) bx(b, f.dark, o.r * 5.5, o.r * 1.9, .34, [p[0], p[1], p[2] - o.L + .17]); }
/** 소련식 반구형 포탑 */
function domeT(b, f, {r = 1.5, h = .85, zs = 1.12, z0 = 0, flat = false}) {
  const k = h / .88;
  const prof = flat ? [[0, 0], [r, 0], [r * 1.04, .12 * k], [r * .97, .38 * k], [r * .78, .64 * k], [r * .45, .84 * k], [0, .88 * k]] : [[0, 0], [r, 0], [r * 1.07, .1 * k], [r * 1.03, .35 * k], [r * .87, .62 * k], [r * .55, .82 * k], [0, .88 * k]];
  b.add(latheG(prof, 32), f.camo, [0, .08, z0], [0, 0, 0], [1, 1, zs]);
}
function eraGrid(b, f, p, r, nx, ny, sx = .27, sy = .21) { b.tf(mat4(p, r), () => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) bx(b, f.camo, sx * .9, .08, sy * .88, [(i - (nx - 1) / 2) * sx, .04, (j - (ny - 1) / 2) * sy], 0, false); }); }

/** 그룹 조립 + 발자국 0.9 보정 */
function fit(g, max = .9) { g.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(g); const w = Math.max(box.max.x - box.min.x, box.max.z - box.min.z); if (w > max) g.scale.multiplyScalar(max / w); return g; }
function fin(b, tb, tp, {rb, rp, spin = 1.6, extra} = {}) {
  const g = new THREE.Group(); g.add(b.build());
  if (tb) { const t = tb.build(); t.position.set(...tp); g.add(t); g.userData.turret = t; if (rb) { const r = rb.build(); r.position.set(...rp); t.add(r); g.userData.radar = r; g.userData.update = tt => { r.rotation.y = tt * spin; }; } }
  if (extra) for (const e of extra) g.add(e);
  g.scale.setScalar(S); return fit(g);
}

// ═════════ 소련 1세대: T-54 / T-55 / T-62 / TR-85 ═════════
function t55F(f, o = {}) {
  const b = new Batch(), tb = new Batch(), hz = o.hz || 3.0, yt = 1.6, wr = o.wr || .41;
  tracks(b, f, {x: 1.38, front: -hz + .2, rear: hz - .1, sprY: .6, wr, wheels: o.wheels || 5, zs: o.zs, linkW: .58, rollers: o.rollers || 0});
  hull2(b, f, {zf: -hz - .1, zr: hz + .05, gy: 1.1, yt, glz: 1.15, lw: 2.0, uw: 3.25, rearDrop: .25});
  if (o.deck) bx(b, f.camo, 2.6, .25, 1.8, [0, yt + .1, hz - 1.1]);
  for (const s of [-1, 1]) { bx(b, f.camo, .62, .05, .8, [s * 1.32, 1.18, -hz - .35], [-.3, 0, 0]); b.add(cylG(14), f.light, [s * 1.05, 1.32, -hz - .05], [PI / 2, 0, 0], [.1, .08, .1]); decal(b, f, [s * 1.66, 1.38, 1.2], s, .45); }
  for (let i = 0; i < 3; i++) bx(b, f.dark, .5, .34, .7, [1.38, 1.3, -1.7 + i * .78]);
  for (let i = 0; i < 2; i++) cyl(b, f.camo, .24, .9, [1.38, 1.36, .7 + i * 1.0], [PI / 2, 0, 0], 14);
  bx(b, f.dark, .5, .3, 1.2, [-1.38, 1.28, 1.6]); bx(b, f.dark, .5, .26, .8, [-1.38, 1.26, -1.2]);
  if (o.drums !== false) drums(b, f, hz + .28, 1.45);
  grille(b, f, 0, yt + .02, hz - 1.0, 2.2, 1.7, 6);
  hatch(b, f, -.55, yt + .03, -hz + 1.0, .27); periscopes(b, f, [-.55, 0, -hz + 1.0], .3, 2, yt + .08, -.6, .6);
  { const q = onSlope(-hz - .1, 1.08, -hz + 1.05, yt, .45, .05); bx(b, f.camo, 1.8, .12, .05, q.p, [q.rx, 0, 0]); if (o.bow) cyl(b, f.gun, .05, .3, [.65, q.p[1] + .1, q.p[2] - .1], [Z + .5, 0, 0], 8); }
  if (o.bddHull) { const q = onSlope(-hz - .1, 1.08, -hz + 1.05, yt, .5, .14); bx(b, f.camo, 2.3, .22, 1.0, q.p, [q.rx, 0, 0]); }
  if (o.skirt) skirts(b, f, {x: 1.68, z0: -hz + .1, z1: hz - .3, y: 1.0, h: .4, type: o.skirt});
  // 포탑
  const tr = o.tr || 1.5, tzs = o.tzs || 1.12, front = -tr * tzs;
  domeT(tb, f, {r: tr, h: o.th || .85, zs: tzs});
  bx(tb, f.camo, .82, .5, .45, [0, .42, front + .1]);
  gun(tb, f, [0, .42, front - .05], {L: o.gunL || 5.6, r: o.gunR || .1, evac: o.evac === undefined ? .75 : o.evac, brake: o.brake, sleeve: o.sleeve});
  cyl(tb, f.dark, .17, .3, [.62, .72, front + .4], [PI / 2, 0, 0], 14); cyl(tb, f.glass, .15, .02, [.62, .72, front + .24], [PI / 2, 0, 0], 14);
  cupola(tb, f, -.55, .72, .15, {r: .34, n: 4}); hatch(tb, f, .55, .78, .25, .3);
  if (o.dshk) hmg(tb, f, [.55, 1.22, .25], 1.2);
  if (o.crew) crew(tb, f, [-.55, .82, .15], o.crew);
  cyl(tb, f.camo, .1, 1.9, [0, .45, tr * tzs - .1], [0, 0, Z], 10);
  if (o.bdd) for (const s of [-1, 1]) bx(tb, f.camo, .9, .55, .75, [s * .78, .42, front + .55], [0, -s * .55, 0]);
  if (o.lrf) { bx(tb, f.dark, .42, .3, .42, [0, .86, front + .25]); cyl(tb, f.glass, .07, .03, [0, .88, front + .03], [PI / 2, 0, 0], 10); }
  if (o.smoke) for (const s of [-1, 1]) smokeLaunchers(tb, f, [s * 1.2, .55, front + .7], s);
  if (o.kladivo) { cyl(tb, f.dark, .03, 1.1, [.9, 1.05, tr * tzs - .5], 0, 6); bx(tb, f.dark, .14, .14, .14, [.9, 1.62, tr * tzs - .5]); }
  if (o.bustle) bx(tb, f.camo, 2.1, .6, .9, [0, .42, tr * tzs - .05]);
  for (const s of [-1, 1]) decal(tb, f, [s * (tr * 1.05 + .01), .38, -.1], s, .5, .1);
  antenna(tb, f, [-.8, .6, .9], 2.1);
  if (o.extra) o.extra(b, tb);
  return fin(b, tb, [0, yt, o.tz ?? -.6]);
}
const ZS55 = [-2.15, -.9, .05, 1.0, 1.95], ZS62 = [-2.45, -1.45, -.45, .65, 1.85];

// ═════════ 소련 2세대: T-64 / T-72 / T-80 ═════════
function t72F(f, o = {}) {
  const b = new Batch(), tb = new Batch(), hz = 3.3, yt = 1.6;
  tracks(b, f, {x: 1.45, front: -hz + .3, rear: hz - .15, sprY: .62, wr: o.wr || .4, wheels: 6, linkW: .58, rollers: o.rollers ?? 3, rubberRim: o.rubberRim});
  hull2(b, f, {zf: -hz - .15, zr: hz + .05, gy: 1.05, yt, glz: 1.55, lw: 2.1, uw: 3.4, rearDrop: .22});
  for (const s of [-1, 1]) { bx(b, f.camo, .66, .05, .7, [s * 1.38, 1.15, -hz - .35], [-.3, 0, 0]); b.add(cylG(14), f.light, [s * 1.2, 1.3, -hz - .1], [PI / 2, 0, 0], [.09, .07, .09]); }
  // 앞 경사판 V형 물막이판 + 주행등
  { const q = onSlope(-hz - .15, 1.03, -hz + 1.4, yt, .4, .05); for (const s of [-1, 1]) bx(b, f.camo, .95, .1, .06, [s * .45, q.p[1], q.p[2]], [q.rx, 0, s * .3]); }
  if (o.era) { const q = onSlope(-hz - .15, 1.03, -hz + 1.4, yt, .55, .1); eraGrid(b, f, q.p, [q.rx, 0, 0], 9, 3); }
  hatch(b, f, 0, yt + .03, -hz + 1.25, .27); periscopes(b, f, [0, 0, -hz + 1.25], .3, 1, yt + .08, -.2, .2);
  if (o.drums !== false) drums(b, f, hz + .28, 1.42);
  if (o.log) cyl(b, f.wood, .13, 2.9, [0, 1.85, hz - .15], [0, 0, Z], 10);
  if (o.turbine) { bx(b, f.dark, 1.6, .5, .06, [0, 1.3, hz + .08], 0, false); grille(b, f, 0, yt + .02, hz - 1.0, 2.4, 1.8, 9); bx(b, f.camo, 2.6, .12, 2.0, [0, yt + .04, hz - 1.0]); }
  else grille(b, f, 0, yt + .02, hz - .9, 2.2, 1.5, 6);
  for (let i = 0; i < 3; i++) bx(b, f.dark, .5, .3, .7, [1.5, 1.27, -1.4 + i * .8]); bx(b, f.dark, .5, .3, 1.6, [-1.5, 1.27, .3]);
  if (o.skirt) skirts(b, f, o.skirt === 'gill' ? {x: 1.6, z0: -hz + .1, z1: .4, y: 1.05, h: .55, type: 'gill', n: 4} : {x: 1.74, z0: -hz + .1, z1: hz - .2, y: .9, h: .5, type: o.skirt});
  if (o.plow) { for (const s of [-1, 1]) { bx(b, f.dark, .12, .12, 1.3, [s * 1.0, .75, -hz - .7], [-.3, 0, 0]); bx(b, f.camo, .9, .45, .12, [s * 1.45, .32, -hz - 1.35], [-.25, s * .15, 0]); for (let k = 0; k < 4; k++) cyl(b, f.metal, .04, .4, [s * (1.1 + k * .23), .15, -hz - 1.45], [.6, 0, 0], 6); } }
  decal(b, f, [1.73, 1.0, .9], 1, .45); decal(b, f, [-1.73, 1.0, .9], -1, .45);
  // 포탑
  domeT(tb, f, {r: 1.62, h: .76, zs: 1.04, flat: true});
  for (const s of [-1, 1]) bx(tb, f.camo, o.bigCheek ? 1.15 : .95, .55, .85, [s * .88, .38, -1.25], [0, -s * .42, 0]);
  if (o.era) { for (const s of [-1, 1]) eraGrid(tb, f, [s * .95, .72, -1.15], [0, -s * .5, 0], 3, 4, .25, .22); eraGrid(tb, f, [0, .82, .1], [0, 0, 0], 4, 2, .3, .24); }
  bx(tb, f.camo, .7, .42, .38, [0, .4, -1.62]);
  gun(tb, f, [0, .4, -1.72], {L: 6.2, r: .095, evac: o.evac ?? .44, sleeve: o.sleeve});
  const lx = o.irLeft ? -.62 : .62; cyl(tb, f.dark, .17, .3, [lx, .74, -1.2], [PI / 2, 0, 0], 14); cyl(tb, f.glass, .15, .02, [lx, .74, -1.36], [PI / 2, 0, 0], 14);
  bx(tb, f.dark, .3, .22, .3, [-.55, .78, -.75]);
  cupola(tb, f, .5, .62, .1, {r: .36, n: 4, mg: 1.25}); hatch(tb, f, -.55, .7, .25, .3);
  if (o.crew) crew(tb, f, [.5, .74, .1], o.crew);
  if (o.smoke === 'arc') for (const s of [-1, 1]) for (let k = 0; k < 4; k++) cyl(tb, f.dark, .065, .32, [s * (.95 + k * .15), .6, -1.1 + k * .2], [-.9, 0, s * .3], 10);
  else for (const s of [-1, 1]) smokeLaunchers(tb, f, [s * 1.4, .45, -.6], s);
  cyl(tb, f.camo, .1, 1.9, [-.2, .42, 1.6], [0, 0, Z], 10); bx(tb, f.dark, .8, .35, .45, [.95, .4, 1.3], [0, -.4, 0]);
  if (o.snorkel !== false) cyl(tb, f.camo, .13, 1.4, [-1.0, .5, 1.25], [0, .3, Z], 12);
  for (const s of [-1, 1]) decal(tb, f, [s * 1.69, .3, .15], s, .5, .1);
  antenna(tb, f, [-.85, .58, 1.0], 2.2);
  return fin(b, tb, [0, yt, -.2]);
}

// ═════════ 서방 1세대: M47 / M48 / 센추리온 / Strv 104 ═════════
function m47(f) {
  const b = new Batch(), tb = new Batch(), yt = 1.5;
  tracks(b, f, {x: 1.48, front: -3.0, rear: 3.05, sprY: .62, wr: .34, wheels: 6, linkW: .6, rollers: 3});
  b.add(taper(sideExtrude([[-3.35, .8], [-3.05, .38], [3.05, .38], [3.25, .65], [3.25, 1.45], [-2.3, yt], [-3.35, 1.15]], 2.6, .1), 1.2, .25), f.camo);
  for (const s of [-1, 1]) { bx(b, f.camo, .8, .05, 6.3, [s * 1.48, 1.18, -.05]); for (let i = 0; i < 3; i++) bx(b, f.dark, .55, .3, .9, [s * 1.48, 1.36, -1.6 + i * 1.3]); b.add(cylG(14), f.light, [s * 1.1, 1.3, -3.35], [PI / 2, 0, 0], [.1, .08, .1]); bx(b, f.dark, .3, .3, .05, [s * 1.1, 1.35, -3.42], 0, false); decal(b, f, [s * 1.3, 1.0, -1.3], s, .5, .25); }
  cyl(b, f.camo, .16, .14, [.6, 1.2, -2.85], [PI / 2 + .9, 0, 0], 14); cyl(b, f.gun, .035, .5, [.6, 1.3, -3.05], [PI / 2 + .3, 0, 0], 8);
  hatch(b, f, -.6, yt + .02, -2.0, .28); hatch(b, f, .6, yt + .02, -2.0, .28); grille(b, f, 0, yt + .02, 1.9, 2.0, 2.0, 7);
  tb.add(taper(topExtrude([[0, -1.95], [.75, -1.65], [1.28, -.8], [1.38, .4], [1.15, 1.4], [-1.15, 1.4], [-1.38, .4], [-1.28, -.8], [-.75, -1.65]], .82, .12), .4, .22), f.camo);
  for (const s of [-1, 1]) { cyl(tb, f.camo, .15, .35, [s * 1.32, .58, -.75], [0, 0, Z], 12); decal(tb, f, [s * 1.36, .4, .4], s, .45, .2); }
  bx(tb, f.camo, .75, .5, .4, [0, .42, -1.8]);
  gun(tb, f, [0, .42, -1.95], {L: 4.9, r: .085, evac: .66, tblast: true});
  cupola(tb, f, .55, .72, .5, {r: .38, n: 5, mg: 1.2}); hatch(tb, f, -.55, .78, .5, .3);
  bx(tb, f.dark, .04, .04, 2.4, [0, .7, 1.75], 0, false); for (const s of [-1, 1]) bx(tb, f.dark, .04, .4, .04, [s * 1.1, .6, 1.75], 0, false); bx(tb, f.canvas, 1.6, .35, .55, [0, .5, 1.62]);
  antenna(tb, f, [-.9, .7, 1.0], 2.0);
  return fin(b, tb, [0, yt, -.35]);
}
function m48(f, o = {}) {
  const b = new Batch(), tb = new Batch(), yt = 1.48;
  tracks(b, f, {x: 1.52, front: -3.05, rear: 3.1, sprY: .64, wr: .34, wheels: 6, linkW: .62, rollers: 5});
  const h = sideExtrude([[-3.3, .78], [-3.0, .4], [3.0, .4], [3.25, .7], [3.2, 1.42], [-2.4, yt], [-3.3, 1.05]], 2.7, .12);
  warp(h, v => { if (v.z < -2.2) v.x *= 1 - (-2.2 - v.z) * .28; }); b.add(h, f.camo);
  for (const s of [-1, 1]) { bx(b, f.camo, .82, .05, 6.4, [s * 1.52, 1.2, -.05]); b.add(cylG(14), f.light, [s * 1.2, 1.32, -3.35], [PI / 2, 0, 0], [.1, .08, .1]); bx(b, f.dark, .04, .3, .3, [s * 1.38, 1.38, -3.35], 0, false); bx(b, f.dark, .55, .3, 1.1, [s * 1.55, 1.38, .9]); decal(b, f, [s * 1.35, .95, -1.6], s, .48, .2); }
  hatch(b, f, 0, yt + .02, -2.15, .3); grille(b, f, 0, yt + .02, 1.9, 2.2, 2.1, 8);
  tb.add(latheG([[0, 0], [1.4, 0], [1.46, .15], [1.36, .45], [1.0, .72], [.5, .82], [0, .85]], 32), f.camo, [0, .05, 0], 0, [1, 1, 1.45]);
  bx(tb, f.camo, .8, .5, .4, [0, .42, -2.0]);
  gun(tb, f, [0, .42, -2.1], {L: o.gunL || 4.9, r: o.gunR || .085, evac: .62, tblast: !o.noBlast});
  bx(tb, f.dark, .6, .5, .32, [0, .98, -1.75]); cyl(tb, f.glass, .2, .03, [0, .98, -1.92], [PI / 2, 0, 0], 16);
  cyl(tb, f.camo, .47, .4, [.55, .95, .35], 0, 18); periscopes(tb, f, [.55, 0, .35], .47, 6, 1.0); cyl(tb, f.gun, .035, .9, [.55, 1.02, -.4], [PI / 2, 0, 0], 8);
  hatch(tb, f, -.55, .82, .35, .3); for (const s of [-1, 1]) { cyl(tb, f.camo, .12, .3, [s * 1.38, .55, -.55], [0, 0, Z], 12); decal(tb, f, [s * 1.42, .38, .45], s, .45, .15); }
  bx(tb, f.dark, 2.4, .04, .04, [0, .72, 2.35], 0, false); for (const s of [-1, 1]) bx(tb, f.dark, .04, .4, .7, [s * 1.2, .55, 2.05], 0, false); bx(tb, f.canvas, 1.8, .3, .55, [0, .45, 2.05]);
  antenna(tb, f, [-.95, .6, 1.2], 2.0); antenna(tb, f, [.95, .6, 1.3], 1.6, false);
  return fin(b, tb, [0, yt, -.3]);
}
function cent(f, o = {}) {
  const b = new Batch(), tb = new Batch(), yt = 1.5;
  tracks(b, f, {x: 1.42, front: -3.2, rear: 3.1, sprY: .62, wr: .38, wheels: 6, zs: [-2.45, -1.75, -.45, .25, 1.55, 2.25], linkW: .58, rollers: 3});
  b.add(taper(sideExtrude([[-3.55, .75], [-3.2, .36], [3.1, .36], [3.35, .65], [3.35, 1.42], [-2.55, yt], [-3.55, 1.1]], 2.3, .08), 1.2, .1), f.camo);
  for (const s of [-1, 1]) { bx(b, f.camo, .82, .05, 7.0, [s * 1.48, 1.12, -.15]); for (let i = 0; i < 4; i++) bx(b, f.dark, .6, .38, 1.0, [s * 1.5, 1.33, -2.6 + i * 1.3]); b.add(cylG(14), f.light, [s * 1.0, 1.25, -3.5], [PI / 2, 0, 0], [.1, .08, .1]); }
  skirts(b, f, {x: 1.9, z0: -3.1, z1: 3.0, y: .78, h: .62, type: 'plate', n: 3});
  for (const s of [-1, 1]) decal(b, f, [s * 1.94, .8, -1.0], s, .5);
  if (o.glacisArmor) { const q = onSlope(-3.55, 1.1, -2.55, yt, .5, .12); bx(b, f.camo, 2.1, .18, .95, q.p, [q.rx, 0, 0]); }
  hatch(b, f, .6, yt + .02, -2.4, .28); grille(b, f, 0, yt + .02, 1.8, 2.0, 2.4, 8);
  tb.add(taper(topExtrude([[-.78, -1.5], [.78, -1.5], [1.25, -1.0], [1.35, .4], [1.25, 1.3], [-1.25, 1.3], [-1.35, .4], [-1.25, -1.0]], .8, .12), .45, .2), f.camo);
  bx(tb, f.dark, 2.5, .5, .55, [0, .4, 1.55]);
  for (const s of [-1, 1]) { bx(tb, f.dark, .35, .45, 1.4, [s * 1.45, .4, .2]); decal(tb, f, [s * 1.63, .42, .2], s, .38); }
  bx(tb, f.camo, .9, .55, .35, [0, .42, -1.6]);
  gun(tb, f, [0, .42, -1.7], o.l7 ? {L: 5.5, r: .092, evac: .42, sleeve: true} : {L: 5.0, r: .085, evac: .5});
  cupola(tb, f, .55, .72, .25, {r: .38, n: 6, mg: .9}); hatch(tb, f, -.55, .78, .3, .3);
  if (o.crew) crew(tb, f, [.55, .86, .25], o.crew);
  for (const s of [-1, 1]) smokeLaunchers(tb, f, [s * 1.05, .55, -1.15], s, o.l7 ? 6 : 6);
  if (o.lyran) { bx(tb, f.dark, .3, .3, .3, [-.9, .85, -.6]); for (let k = 0; k < 2; k++) cyl(tb, f.dark, .06, .35, [-.9 + k * .14, 1.05, -.6], [-.5, 0, 0], 8); }
  antenna(tb, f, [-.95, .78, .9], 2.1); antenna(tb, f, [.95, .78, 1.0], 1.6, false);
  return fin(b, tb, [0, yt, -.6]);
}

// ═════════ 개별 모델 ═════════
function t34(f, o = {}) {
  const b = new Batch(), tb = new Batch(), yt = 1.55;
  tracks(b, f, {x: 1.28, front: -2.75, rear: 2.75, sprY: .62, wr: .42, wheels: 5, linkW: .5, wheelW: .32});
  b.add(sideExtrude([[-3.05, .62], [-2.85, .34], [2.85, .34], [3.0, .7], [3.0, .95], [-3.05, .95]], 2.3, .05), f.camo);
  b.add(taper(sideExtrude([[-3.05, .9], [-1.75, yt], [2.55, yt], [3.0, 1.0], [3.0, .9]], 3.05, .06), .95, .42), f.camo);
  { const q = onSlope(-3.05, .9, -1.75, yt, .55, .04); cyl(b, f.camo, .14, .14, [.55, q.p[1], q.p[2]], [Z + .95, 0, 0], 12); cyl(b, f.gun, .03, .35, [.55, q.p[1] + .06, q.p[2] - .12], [Z + .2, 0, 0], 8); const q2 = onSlope(-3.05, .9, -1.75, yt, .62, .05); bx(b, f.camo, .5, .1, .55, [-.55, q2.p[1], q2.p[2]], [q2.rx, 0, 0]); }
  for (const s of [-1, 1]) { cyl(b, f.camo, .2, 1.0, [s * 1.38, 1.25, 1.55], [PI / 2, 0, 0], 14); b.add(cylG(14), f.light, [s * .9, 1.15, -2.95], [PI / 2, 0, 0], [.09, .07, .09]); cyl(b, f.dark, .1, .3, [s * .6, 1.0, 3.05], [PI / 2 - .5, 0, 0], 10); bx(b, f.dark, .6, .25, .35, [s * 1.4, 1.1, -1.0]); }
  if (o.drums) drums(b, f, 3.25, 1.05, .6);
  grille(b, f, 0, yt + .02, 1.6, 1.4, 1.5, 5);
  for (const s of [-1, 1]) decal(b, f, [s * 1.36, 1.25, .1], s, .45, .42);
  tb.add(taper(topExtrude([[-.85, -1.1], [.85, -1.1], [1.2, -.6], [1.27, .6], [1.0, 1.25], [-1.0, 1.25], [-1.27, .6], [-1.2, -.6]], .78, .1), .3, .2), f.camo);
  bx(tb, f.camo, .95, .55, .42, [0, .4, -1.18]);
  gun(tb, f, [0, .42, -1.3], {L: 4.7, r: .085, m: .18});
  cupola(tb, f, -.45, .72, .55, {r: .33, n: 5}); hatch(tb, f, .45, .76, .45, .28); cyl(tb, f.camo, .09, .2, [.1, .82, .9], 0, 8);
  if (o.crew) crew(tb, f, [-.45, .82, .55], o.crew);
  for (const s of [-1, 1]) { decal(tb, f, [s * 1.18, .4, .1], s, .5, .2); bx(tb, f.metal, .04, .04, .5, [s * 1.2, .55, .9], 0, false); }
  if (o.slogan) for (const s of [-1, 1]) bx(tb, f.white, .02, .1, .9, [s * 1.2, .2, -.1], [0, 0, s * .2], false);
  antenna(tb, f, [.85, .7, .6], 1.8, false);
  return fin(b, tb, [0, yt, -.7]);
}
function is3(f) {
  const b = new Batch(), tb = new Batch(), yt = 1.45;
  tracks(b, f, {x: 1.45, front: -3.0, rear: 2.95, sprY: .62, wr: .38, wheels: 6, linkW: .62, rollers: 3});
  b.add(sideExtrude([[-3.3, .6], [-3.05, .35], [2.9, .35], [3.1, .7], [3.1, 1.05], [-3.3, 1.05]], 2.4, .05), f.camo);
  const pike = topExtrude([[0, -3.55], [1.1, -2.6], [1.6, -2.3], [1.6, 3.0], [-1.6, 3.0], [-1.6, -2.3], [-1.1, -2.6]], .45, .05);
  warp(pike, v => { v.y += 1.0; if (v.z < -1.9 && v.y > 1.2) v.y -= (-1.9 - v.z) * .28; }); b.add(pike, f.camo);
  for (const s of [-1, 1]) { b.add(taper(sideExtrude([[-2.3, 1.0], [3.0, 1.0], [3.0, 1.38], [-1.9, 1.38]], .5, .03), 2, 0), f.camo, [s * 1.7, 0, 0], [0, 0, s * .45]); bx(b, f.dark, .4, .28, .9, [s * 1.6, 1.62, -.2]); decal(b, f, [s * 1.97, 1.2, 1.2], s, .42, .45); }
  cyl(b, f.camo, .55, .18, [0, yt + .02, -1.6], 0, 18); grille(b, f, 0, yt + .03, 1.7, 2.0, 2.0, 6);
  cyl(b, f.camo, .2, 1.0, [1.25, 1.65, 2.0], [PI / 2, 0, 0], 14); cyl(b, f.camo, .2, 1.0, [-1.25, 1.65, 2.0], [PI / 2, 0, 0], 14);
  tb.add(latheG([[0, 0], [1.55, 0], [1.62, .08], [1.5, .3], [1.12, .56], [.55, .7], [0, .72]], 32), f.camo, [0, .05, 0], 0, [1, 1, 1.25]);
  bx(tb, f.camo, .9, .5, .5, [0, .38, -1.85]);
  gun(tb, f, [0, .4, -2.0], {L: 5.9, r: .1, brake: 'double'});
  cupola(tb, f, -.55, .62, .35, {r: .32, n: 5}); hatch(tb, f, .55, .66, .4, .28); hmg(tb, f, [.55, 1.05, .4], 1.3);
  for (const s of [-1, 1]) decal(tb, f, [s * 1.6, .3, .1], s, .45, .2);
  return fin(b, tb, [0, yt, -.55]);
}
function t57(f) {
  const b = new Batch(), tb = new Batch(), yt = 1.6;
  tracks(b, f, {x: 1.58, front: -3.4, rear: 3.45, sprY: .64, wr: .34, wheels: 7, linkW: .66, rollers: 6});
  const h = sideExtrude([[-3.75, .8], [-3.5, .4], [3.5, .4], [3.72, .75], [3.72, 1.5], [-2.6, yt], [-3.75, 1.1]], 2.8, .14);
  warp(h, v => { if (v.z < -2.6) v.x *= 1 - (-2.6 - v.z) * .25; }); b.add(h, f.camo);
  for (const s of [-1, 1]) { bx(b, f.camo, .82, .05, 7.2, [s * 1.6, 1.22, 0]); for (let i = 0; i < 3; i++) bx(b, f.dark, .55, .3, 1.0, [s * 1.6, 1.4, -1.8 + i * 1.6]); b.add(cylG(14), f.light, [s * 1.25, 1.35, -3.65], [PI / 2, 0, 0], [.1, .08, .1]); decal(b, f, [s * 1.43, 1.0, -1.9], s, .5, .25); }
  hatch(b, f, 0, yt + .02, -2.4, .3); grille(b, f, 0, yt + .02, 2.2, 2.4, 2.2, 8);
  cyl(tb, f.camo, 1.55, .35, [0, .17, 0], 0, 28);
  tb.add(latheG([[0, 0], [1.15, 0], [1.22, .22], [1.05, .58], [.55, .78], [0, .8]], 28), f.camo, [0, .35, -.6], 0, [1, 1, 1.75]);
  bx(tb, f.camo, 2.0, .7, 1.5, [0, .7, 1.75]); bx(tb, f.dark, 1.6, .1, 1.0, [0, 1.07, 1.8]);
  for (const s of [-1, 1]) cyl(tb, f.camo, .3, .4, [s * 1.15, .65, -.9], [0, 0, Z], 16);
  bx(tb, f.camo, .9, .55, .45, [0, .65, -2.45]);
  gun(tb, f, [0, .65, -2.6], {L: 5.9, r: .11, evac: .58, m: .25});
  cyl(tb, f.camo, .42, .35, [.6, 1.15, .4], 0, 18); periscopes(tb, f, [.6, 0, .4], .42, 6, 1.2); hmg(tb, f, [.6, 1.5, .4], 1.1);
  for (const s of [-1, 1]) decal(tb, f, [s * 1.01, .82, 1.6], s, .45);
  antenna(tb, f, [-.8, 1.05, 2.3], 2.0);
  return fin(b, tb, [0, yt, -.2]);
}
function obj279(f) {
  const b = new Batch(), tb = new Batch();
  for (const x of [.72, 1.48]) tracks(b, f, {x, front: -2.5, rear: 2.5, sprY: .5, wr: .25, wheels: 6, linkW: .46, wheelW: .3});
  const prof = []; for (let i = 0; i <= 12; i++) { const t = -PI / 2 + i / 12 * PI; prof.push([Math.max(.001, Math.cos(t)), Math.sin(t)]); }
  b.add(latheG(prof, 40), f.camo, [0, 1.0, 0], 0, [2.15, .72, 3.45]);
  b.add(latheG([[0, 0], [1.6, 0], [1.6, .4], [0, .4]], 24), f.dark, [0, .4, 0], 0, [1, 1, 1.9]);
  for (const s of [-1, 1]) { decal(b, f, [s * 2.0, 1.05, .8], s, .5, -.25); b.add(cylG(14), f.light, [s * .9, 1.35, -3.15], [PI / 2 - .5, 0, 0], [.1, .07, .1]); }
  grille(b, f, 0, 1.69, 2.0, 1.4, 1.2, 5);
  domeT(tb, f, {r: 1.3, h: .82, zs: 1.15});
  bx(tb, f.camo, .8, .5, .45, [0, .42, -1.45]);
  gun(tb, f, [0, .44, -1.6], {L: 5.4, r: .12, evac: .55, m: .22});
  cupola(tb, f, -.5, .7, .2, {r: .34, n: 6}); hatch(tb, f, .5, .72, .3, .28);
  for (const s of [-1, 1]) cyl(tb, f.dark, .1, .3, [s * 1.2, .62, -.5], [0, 0, Z], 10);
  for (const s of [-1, 1]) decal(tb, f, [s * 1.38, .35, .2], s, .42, .1);
  return fin(b, tb, [0, 1.68, .15]);
}
function pt76(f, o = {}) {
  const b = new Batch(), tb = new Batch(), yt = 1.5;
  tracks(b, f, {x: 1.38, front: -2.85, rear: 2.95, sprY: .55, wr: .33, wheels: 6, linkW: .36, wheelW: .3});
  b.add(sideExtrude([[-3.2, .82], [-2.9, .38], [3.1, .38], [3.35, .7], [3.35, 1.0], [-3.2, 1.0]], 2.4, .05), f.camo);
  b.add(taper(sideExtrude([[-3.8, 1.02], [-2.3, yt], [3.1, yt], [3.4, 1.2], [3.4, .95], [-3.25, .95]], 3.15, .06), 1.0, .12), f.camo);
  { const q = onSlope(-3.8, 1.02, -2.3, yt, .4, .04); bx(b, f.camo, 2.5, .05, .6, q.p, [q.rx, 0, 0]); }
  for (const s of [-1, 1]) { cyl(b, f.dark, .17, .05, [s * .7, .78, 3.38], [PI / 2, 0, 0], 14); decal(b, f, [s * 1.5, 1.22, .8], s, .45, .12); b.add(cylG(14), f.light, [s * .9, 1.3, -3.25], [PI / 2 - .5, 0, 0], [.09, .07, .09]); }
  grille(b, f, 0, yt + .02, 1.8, 2.0, 1.8, 6); hatch(b, f, 0, yt + .02, -2.0, .3);
  bx(b, f.dark, .5, .3, 1.0, [1.25, yt + .15, .8]);
  tb.add(latheG([[0, 0], [1.1, 0], [1.08, .1], [.82, .56], [0, .6]], 28), f.camo, [0, .05, 0], 0, [1, 1, 1.1]);
  bx(tb, f.camo, .5, .35, .3, [0, .32, -1.15]);
  gun(tb, f, [0, .34, -1.2], {L: 4.2, r: .065, m: .14, ml: .4, evac: .62, brake: 'double'});
  hatch(tb, f, 0, .67, .1, .5); cyl(tb, f.camo, .2, .1, [.4, .67, -.4], 0, 10);
  if (o.crew) crew(tb, f, [0, .7, .15], o.crew);
  for (const s of [-1, 1]) decal(tb, f, [s * .98, .3, 0], s, .4, .3);
  antenna(tb, f, [-.6, .55, .5], 1.8);
  return fin(b, tb, [0, yt, -1.15]);
}
function ot62(f) {
  const b = new Batch(), tb = new Batch(), yt = 1.95;
  tracks(b, f, {x: 1.38, front: -2.85, rear: 2.95, sprY: .55, wr: .33, wheels: 6, linkW: .36, wheelW: .3});
  b.add(sideExtrude([[-3.2, .82], [-2.9, .38], [3.1, .38], [3.35, .7], [3.35, 1.0], [-3.2, 1.0]], 2.4, .05), f.camo);
  b.add(taper(sideExtrude([[-3.8, 1.02], [-2.75, 1.45], [-1.75, yt], [3.1, yt], [3.4, 1.65], [3.4, .95], [-3.25, .95]], 3.15, .06), 1.0, .14), f.camo);
  { const q = onSlope(-3.8, 1.02, -2.75, 1.45, .45, .04); bx(b, f.camo, 2.4, .05, .5, q.p, [q.rx, 0, 0]); }
  for (const s of [-1, 1]) { decal(b, f, [s * 1.53, 1.45, .5], s, .5, .14); b.add(cylG(14), f.light, [s * .9, 1.32, -3.3], [PI / 2 - .4, 0, 0], [.09, .07, .09]); cyl(b, f.dark, .17, .05, [s * .7, .78, 3.38], [PI / 2, 0, 0], 14); }
  for (let i = 0; i < 4; i++) hatch(b, f, (i % 2 ? .55 : -.55), yt + .02, .6 + (i >> 1) * 1.1, .32);
  for (const s of [-1, 1]) bx(b, f.camo, .9, .9, .05, [s * .5, 1.35, 3.42], 0, false);
  cupola(b, f, -.65, yt, -1.3, {r: .34, n: 5});
  { const q = onSlope(-2.75, 1.45, -1.75, yt, .5, .03); bx(b, f.glass, 1.8, .08, .06, [0, q.p[1], q.p[2]], [q.rx, 0, 0], false); }
  cyl(tb, f.camo, .55, .45, [0, .22, 0], 0, 18); cyl(tb, f.camo, .5, .08, [0, .48, 0], 0, 18); periscopes(tb, f, [0, 0, 0], .55, 5, .4, -1.4, 1.4);
  cyl(tb, f.gun, .03, 1.1, [-.15, .3, -.95], [Z, 0, 0], 8);
  cyl(tb, f.dark, .1, 1.6, [.7, .35, -.25], [Z, 0, 0], 12); cyl(tb, f.dark, .14, .35, [.7, .35, .6], [Z, 0, 0], 12); bx(tb, f.metal, .3, .1, .1, [.55, .35, -.1], 0, false);
  antenna(b, f, [1.1, yt, 2.4], 2.0);
  return fin(b, tb, [.65, yt, -1.2]);
}
function m551(f) {
  // 공용 빌더(m551.js) — tanks_a 공수전차 NATO 와 같은 설계
  const b = new Batch(), tb = new Batch(), tp = buildM551(b, tb, f);
  return fin(b, tb, tp);
}
function ikv91(f) {
  const b = new Batch(), tb = new Batch(), yt = 1.58;
  tracks(b, f, {x: 1.32, front: -2.9, rear: 2.85, sprY: .52, wr: .32, wheels: 6, linkW: .5, wheelW: .3});
  b.add(sideExtrude([[-3.15, .8], [-2.95, .42], [2.95, .42], [3.15, .65], [3.15, 1.05], [-3.15, 1.05]], 2.3, .05), f.camo);
  b.add(taper(sideExtrude([[-3.5, 1.05], [-3.25, 1.3], [-2.1, yt], [2.85, yt], [3.15, 1.35], [3.15, .98], [-3.3, .98]], 3.0, .06), 1.0, .08), f.camo);
  for (const s of [-1, 1]) { b.add(cylG(14), f.light, [s * 1.0, 1.35, -3.3], [PI / 2 - .4, 0, 0], [.09, .07, .09]); decal(b, f, [s * 1.47, 1.25, 1.0], s, .45, .08); }
  hatch(b, f, -.55, yt + .02, -1.9, .28); grille(b, f, 0, yt + .02, 1.8, 2.2, 1.6, 6);
  tb.add(taper(topExtrude([[-.55, -1.3], [.55, -1.3], [1.35, -.45], [1.35, 1.1], [1.1, 1.3], [-1.1, 1.3], [-1.35, 1.1], [-1.35, -.45]], .62, .07), .3, .25), f.camo);
  bx(tb, f.camo, .65, .42, .35, [0, .34, -1.35]);
  gun(tb, f, [0, .36, -1.45], {L: 4.4, r: .075, m: .16, evac: .52, brake: 'single'});
  cupola(tb, f, .55, .55, .3, {r: .34, n: 6}); hatch(tb, f, -.55, .62, .35, .28);
  for (const s of [-1, 1]) smokeLaunchers(tb, f, [s * 1.3, .4, .4], s, 6);
  bx(tb, f.dark, 2.2, .3, .35, [0, .38, 1.45]);
  antenna(tb, f, [-.9, .6, .9], 2.2);
  return fin(b, tb, [0, yt, -.45]);
}
function leoHull(b, f, yt = 1.6) {
  tracks(b, f, {x: 1.42, front: -3.2, rear: 3.25, sprY: .62, wr: .35, wheels: 7, linkW: .55, rollers: 4});
  hull2(b, f, {zf: -3.55, zr: 3.4, gy: 1.08, yt, glz: 1.0, lw: 2.2, uw: 3.25, nose: .45, rearDrop: .4});
  skirts(b, f, {x: 1.7, z0: -3.1, z1: 3.1, y: .95, h: .5, type: 'plate', n: 5});
  for (const s of [-1, 1]) { b.add(cylG(14), f.light, [s * 1.3, 1.25, -3.6], [PI / 2, 0, 0], [.09, .07, .09]); bx(b, f.dark, .25, .2, .1, [s * 1.3, 1.4, -3.55]); decal(b, f, [s * 1.74, 1.0, -1.3], s, .4); }
  hatch(b, f, -.6, yt + .03, -2.5, .28); grille(b, f, 0, yt + .02, 2.0, 2.4, 2.2, 8);
  bx(b, f.dark, 2.2, .3, .05, [0, 1.3, 3.43]);
}
function leopard1(f) {
  const b = new Batch(), tb = new Batch(), yt = 1.6; leoHull(b, f, yt);
  tb.add(taper(topExtrude([[-.7, -2.0], [.7, -2.0], [1.55, -1.15], [1.6, 1.2], [1.3, 1.9], [-1.3, 1.9], [-1.6, 1.2], [-1.55, -1.15]], .72, .1), .4, .18), f.camo);
  bx(tb, f.camo, 1.0, .5, .4, [0, .38, -2.1]);
  gun(tb, f, [0, .4, -2.2], {L: 5.5, r: .085, evac: .5, sleeve: true});
  for (const s of [-1, 1]) { cyl(tb, f.dark, .1, .1, [s * 1.4, .55, -1.1], [0, 0, Z], 10); smokeLaunchers(tb, f, [s * 1.55, .45, .6], s, 8); decal(tb, f, [s * 1.6, .4, .2], s, .42, .2); }
  cupola(tb, f, .6, .68, .3, {r: .36, n: 6}); cyl(tb, f.dark, .14, .5, [-.5, .9, -.3], 0, 10); bx(tb, f.dark, .25, .2, .3, [-.5, 1.2, -.35]); hatch(tb, f, -.6, .74, .55, .3); hmg(tb, f, [-.6, 1.05, .6], .9);
  bx(tb, f.dark, 2.6, .04, .04, [0, .72, 2.45], 0, false); bx(tb, f.canvas, 1.8, .3, .45, [0, .45, 2.2]);
  antenna(tb, f, [-1.0, .72, 1.3], 2.1); antenna(tb, f, [1.0, .72, 1.3], 1.6, false);
  return fin(b, tb, [0, yt, -.3]);
}
function gepard(f) {
  const b = new Batch(), tb = new Batch(), rb = new Batch(), yt = 1.6; leoHull(b, f, yt);
  tb.add(topExtrude([[-1.25, -1.45], [1.25, -1.45], [1.4, -1.0], [1.4, 1.65], [-1.4, 1.65], [-1.4, -1.0]], 1.05, .08), f.camo);
  { const q = onSlope(-1.75, .1, -1.35, 1.05, .5, 0); bx(tb, f.camo, 2.4, .1, 1.0, q.p, [q.rx, 0, 0]); }
  for (const s of [-1, 1]) {
    bx(tb, f.camo, .5, .75, 1.9, [s * 1.68, .65, -.2]); cyl(tb, f.camo, .14, .6, [s * 1.68, .65, -1.4], [Z, 0, 0], 10);
    cyl(tb, f.gun, .05, 3.0, [s * 1.68, .65, -3.0], [Z, 0, 0], 10); cyl(tb, f.gun, .085, .35, [s * 1.68, .65, -4.4], [Z, 0, 0], 10); cyl(tb, f.dark, .08, .4, [s * 1.68, .65, -1.9], [Z, 0, 0], 10);
    decal(tb, f, [s * 1.94, .7, .2], s, .38); smokeLaunchers(tb, f, [s * 1.45, .95, 1.2], s, 4);
  }
  const dg = latheG([[0, 0], [.15, .01], [.3, .05], [.42, .12]], 20); dg.rotateX(-PI / 2); tb.add(dg, f.dish, [0, .82, -1.55]); cyl(tb, f.dark, .05, .3, [0, .82, -1.45], [Z, 0, 0], 8);
  cupola(tb, f, -.5, 1.0, .2, {r: .32, n: 5}); hatch(tb, f, .5, 1.08, .3, .3);
  cyl(tb, f.dark, .14, .5, [0, 1.3, 1.1], 0, 10);
  const sd = latheG([[0, 0], [.25, .02], [.5, .07], [.7, .15]], 24); sd.rotateX(PI / 2); rb.add(sd, f.dish, [0, .3, .06], 0, [1.5, .55, 1]); bx(rb, f.dark, .25, .25, .25, [0, .1, 0]);
  antenna(tb, f, [1.05, 1.05, 1.35], 1.6, false);
  return fin(b, tb, [0, yt, -.2], {rb, rp: [0, 1.5, 1.1], spin: 2.2});
}
function m1plow(f) {
  const b = new Batch(), tb = new Batch(), yt = 1.55;
  tracks(b, f, {x: 1.45, front: -3.3, rear: 3.35, sprY: .62, wr: .33, wheels: 7, linkW: .62, rollers: 2});
  b.add(sideExtrude([[-3.85, 1.0], [-3.5, .42], [3.6, .42], [3.85, .8], [3.85, yt - .05], [-2.2, yt], [-3.85, 1.12]], 3.6, .06), f.camo);
  skirts(b, f, {x: 1.82, z0: -3.4, z1: 3.3, y: .92, h: .66, type: 'plate', n: 6});
  for (const s of [-1, 1]) { bx(b, f.camo, .1, .7, 1.1, [s * 1.87, .92, -2.9]); b.add(cylG(14), f.light, [s * 1.4, 1.22, -3.88], [PI / 2, 0, 0], [.08, .06, .08]); decal(b, f, [s * 1.93, 1.0, .9], s, .5); }
  hatch(b, f, 0, yt + .02, -2.0, .3); grille(b, f, 0, yt + .02, 2.4, 2.6, 2.0, 9); bx(b, f.dark, 2.4, .5, .06, [0, 1.15, 3.88], 0, false);
  // 지뢰 쟁기
  for (const s of [-1, 1]) { bx(b, f.dark, .14, .14, 1.4, [s * 1.1, .85, -4.25], [-.35, 0, 0]); b.add(taper(sideExtrude([[0, 0], [.6, 0], [.6, .55], [.2, .6]], 1.1, .03), 1, 0), f.camo, [s * 1.35, .08, -5.25], [0, s * .25, 0]); for (let k = 0; k < 5; k++) cyl(b, f.metal, .035, .5, [s * (.95 + k * .2), .16, -5.35], [.8, 0, 0], 6); }
  bx(b, f.dark, 2.0, .1, .1, [0, .8, -4.65]);
  tb.add(taper(topExtrude([[-.55, -2.25], [.55, -2.25], [1.75, -1.6], [1.9, -.3], [1.9, 1.4], [1.55, 1.7], [-1.55, 1.7], [-1.9, 1.4], [-1.9, -.3], [-1.75, -1.6]], .74, .06), .3, .06), f.camo);
  bx(tb, f.camo, .8, .45, .3, [0, .38, -2.3]);
  gun(tb, f, [0, .4, -2.4], {L: 5.4, r: .085, evac: .45, sleeve: true});
  bx(tb, f.dark, 3.0, .45, .8, [0, .45, 2.1], 0, false);
  cupola(tb, f, .7, .7, .4, {r: .4, n: 6, mg: 1.1}); hatch(tb, f, -.7, .76, .45, .32); hmg(tb, f, [-.7, 1.05, .5], .8);
  bx(tb, f.dark, .45, .35, .4, [-.85, .9, -.75]); bx(tb, f.glass, .3, .2, .04, [-.85, .9, -.96], 0, false);
  for (const s of [-1, 1]) { smokeLaunchers(tb, f, [s * 1.8, .5, -.8], s, 6); decal(tb, f, [s * 1.92, .38, .4], s, .45, .05); }
  antenna(tb, f, [-1.3, .74, 1.4], 2.2); antenna(tb, f, [1.3, .74, 1.4], 1.6, false);
  return fin(b, tb, [0, yt, -.3]);
}
function bmpF(f, o = {}) {
  const b = new Batch(), tb = new Batch();
  tracks(b, f, {x: 1.22, front: -2.75, rear: 2.65, sprY: .56, wr: .36, wheels: 6, linkW: .5, rollers: 3, wheelW: .3});
  const h = sideExtrude([[-3.45, .95], [-3.05, .38], [2.8, .38], [3.05, .62], [3.05, 1.75], [2.6, 1.85], [-.5, 1.85], [-3.45, 1.05]], 2.95, .05);
  b.add(taper(h, 1.2, .2), f.camo);
  for (let k = 0; k < 5; k++) { const q = onSlope(-3.45, 1.05, -.5, 1.85, .1 + k * .07, .02); bx(b, f.dark, 2.2, .025, .06, q.p, [q.rx, 0, 0], false); }
  hatch(b, f, -.65, 1.62, -1.6, .26); bx(b, f.dark, .7, .03, .9, [.6, 1.62, -1.7], [-.27, 0, 0], false);
  for (const s of [-1, 1]) { for (let k = 0; k < 2; k++) bx(b, f.camo, .55, .06, .8, [s * .45, 1.88, .6 + k * .95]); bx(b, f.camo, .55, 1.0, .06, [s * .55, 1.2, 3.08]); cyl(b, f.dark, .06, .05, [s * 1.33, 1.4, .3], [0, 0, Z], 8); cyl(b, f.dark, .06, .05, [s * 1.33, 1.4, 1.3], [0, 0, Z], 8); decal(b, f, [s * 1.4, 1.05, 1.9], s, .45, .05); b.add(cylG(14), f.light, [s * .8, 1.35, -3.1], [PI / 2 - .7, 0, 0], [.08, .06, .08]); }
  if (o.stow) { bx(b, f.canvas, 1.6, .3, .6, [0, 2.0, 2.2]); bx(b, f.dark, .4, .3, .7, [-1.1, 1.95, .5]); cyl(b, f.drum, .22, .8, [1.0, 2.0, 2.3], [0, 0, Z], 12); }
  if (o.type === 2) {
    tb.add(taper(topExtrude([[-.65, -.85], [.65, -.85], [1.05, -.25], [1.05, .75], [-1.05, .75], [-1.05, -.25]], .6, .07), .25, .25), f.camo);
    bx(tb, f.camo, .4, .4, .3, [0, .32, -.95]); gun(tb, f, [0, .34, -1.0], {L: 3.0, r: .042, m: .1, ml: .4, brake: 'flash'});
    cyl(tb, f.dark, .1, 1.3, [.35, .85, -.1], [Z - .1, 0, 0], 12); bx(tb, f.dark, .12, .2, .2, [.35, .7, .2]);
    cupola(tb, f, .45, .55, .3, {r: .3, n: 4}); hatch(tb, f, -.45, .6, .3, .28);
    for (const s of [-1, 1]) { smokeLaunchers(tb, f, [s * 1.0, .35, .5], s, 2); decal(tb, f, [s * 1.06, .3, .2], s, .35, .2); }
  } else {
    tb.add(latheG([[0, 0], [.95, 0], [.92, .15], [.58, .55], [0, .6]], 24), f.camo);
    bx(tb, f.camo, .4, .35, .3, [0, .3, -.82]); tb.add(barrelG([[0, 0], [.14, 0], [.14, .3], [.075, .4], [.07, 1.9], [.08, 2.0], [0, 2.0]]), f.camo, [0, .3, -.9]);
    cyl(tb, f.dark, .05, .4, [0, .62, -1.0], [Z, 0, 0], 8); tb.add(latheG([[0, 0], [.08, 0], [.08, .55], [.05, .75], [0, .82]], 10), f.camo, [0, .66, -.8], [-Z, 0, 0]);
    for (const s of [-1, 1]) bx(tb, f.wood2, .25, .35, .03, [s * .28, .7, -.82], 0, false);
    hatch(tb, f, -.15, .58, .2, .26);
    if (o.crew) crew(tb, f, [-.15, .62, .2], o.crew);
  }
  antenna(b, f, [-1.0, 1.85, -.6], 2.0);
  return fin(b, tb, [0, 1.85, -.2]);
}
function bmp23(f) {
  // 2S1 그보즈디카/MT-LB 계열 차체: 길고 낮은 상자형, 보트형 급경사 하부 앞판, 7 도로바퀴, 앞 기동륜·뒤 유동륜, 상부롤러 없음
  const b = new Batch(), tb = new Batch(), L = 7.0, zF = -L / 2, zR = L / 2, W = 2.85, tw = .4, xT = W / 2 - tw / 2 - .02, DK = 1.72, th = .05, wr = .3, FY = .9;
  const wz = Array.from({length: 7}, (_, i) => -2.45 + i * .825), wy = th + wr + .04;
  for (const s of [-1, 1]) {
    const x = s * xT, spr = [zF + .4, .56, .29], idl = [zR - .38, .5, .28];
    const C = [[spr[0], spr[1], spr[2] + th / 2], ...wz.map(z => [z, wy, wr + th / 2]), [idl[0], idl[1], idl[2] + th / 2], ...wz.slice(1, 6).reverse().map(z => [z, wy, wr + th / 2])];
    trackBelt(b, f, {x, circles: C, linkW: tw, pitch: .14, th, guide: 'double'});
    for (const z of wz) { roadWheel(b, f, {x, y: wy, z, r: wr, w: .3, dual: true, bolts: 6}); b.add(boxG(), f.dark, [s * (xT - .24), wy + .08, z + .16], [.5, 0, 0], [.07, .08, .36]); }
    sprocketWheel(b, f, {x, y: spr[1], z: spr[0], r: spr[2], w: .28, teeth: 12}); cyl(b, f.dark, .19, .18, [s * (xT - .24), spr[1], spr[0]], [0, 0, Z], 14);
    roadWheel(b, f, {x, y: idl[1], z: idl[0], r: idl[2], w: .26, bolts: 5}); b.add(boxG(), f.dark, [s * (xT - .24), idl[1] + .05, idl[0] - .2], [-.4, 0, 0], [.08, .1, .4]);
  }
  // 아래 차체(궤도 사이) — 앞쪽은 보트처럼 좁아짐
  { const g = sideExtrude([[zF + .7, .36], [zF + .04, 1.06], [zR - .02, 1.06], [zR - .02, .55], [zR - .28, .36]], 2 * (xT - tw / 2) - .05, .04);
    b.add(warp(g, v => { const k = Math.max(0, Math.min(1, (zF + 1.0 - v.z) / 1.0)); v.x *= 1 - .14 * k * (1 - Math.max(0, v.y - .36) / .7); }), f.camo); }
  // 위 차체(펜더 폭) — 급경사 하부판 → 평평한 상부 경사판 → 평평한 지붕 → 수직 뒤판
  const gl = [[zF, 1.13], [zF + 1.3, DK]];
  { const g = sideExtrude([[zF + .2, FY], gl[0], gl[1], [zR - .04, DK], [zR + .04, DK - .08], [zR + .04, FY]], W, .05);
    b.add(warp(g, v => { const k = Math.max(0, Math.min(1, (zF + .9 - v.z) / .9)); v.x *= 1 - .1 * k * (1 - (v.y - FY) / (DK - FY)); }), f.camo); }
  // 하부 앞판 용접선·견인 고리·흘수선 띠
  bx(b, f.dark, 1.9, .03, .03, [0, 1.07, zF + .04], 0, false);
  for (const s of [-1, 1]) { bx(b, f.dark, .14, .16, .14, [s * .62, .72, zF + .38]); b.add(torusG(.07, .02), f.metal, [s * .62, .62, zF + .3], [0, Z, 0]); bx(b, f.dark, .14, .16, .14, [s * .7, .66, zR + .02]); b.add(torusG(.07, .02), f.metal, [s * .7, .58, zR + .1], [0, Z, 0]); }
  for (const s of [-1, 1]) { bx(b, f.dark, .03, .04, L - .2, [s * (W / 2 + .005), FY + .02, 0], 0, false); bx(b, f.rubber, tw + .04, .24, .02, [s * xT, .78, zF + .12], [.25, 0, 0], false); }
  // 접힌 트림 베인(상부 경사판 위) + 보강 리브·힌지
  { const q = onSlope(gl[0][0], gl[0][1], gl[1][0], gl[1][1], .45, .045);
    b.tf(mat4(q.p, [q.rx, 0, 0]), () => { bx(b, f.camo, 2.3, .05, .9, [0, 0, 0]); for (const xx of [-.8, 0, .8]) bx(b, f.dark, .05, .05, .86, [xx, .045, 0], 0, false); bx(b, f.dark, 2.2, .04, .05, [0, .04, .38], 0, false); });
    for (const s of [-1, 1]) cyl(b, f.metal, .04, .3, [s * .8, gl[0][1] + .02, zF + .05], [0, 0, Z], 8); }
  // 조종수(앞 왼쪽): 관측창 3·해치·잠망경
  { const q = onSlope(gl[0][0], gl[0][1], gl[1][0], gl[1][1], .86, .05);
    b.tf(mat4([-.72, q.p[1], q.p[2]], [q.rx, 0, 0]), () => { bx(b, f.camo, .72, .1, .3, [0, 0, 0]); for (const e of [-1, 0, 1]) bx(b, f.glass, .16, .06, .03, [e * .22, .04, -.16], [0, 0, 0], false); });
    hatch(b, f, -.72, DK + .03, zF + 1.62, .3); periscopes(b, f, [-.72, 0, zF + 1.62], .32, 2, DK + .07, 1.0, 2.2); }
  // 엔진실(앞 오른쪽): 흡기 루버·점검 해치·배기구(우측면)
  grille(b, f, .55, DK + .02, zF + 2.1, 1.15, 1.2, 7); bx(b, f.dark, 1.2, .02, 1.25, [.55, DK + .005, zF + 2.1], 0, false);
  { const q = onSlope(gl[0][0], gl[0][1], gl[1][0], gl[1][1], .82, .03); b.tf(mat4([.62, q.p[1], q.p[2]], [q.rx, 0, 0]), () => { for (let k = 0; k < 5; k++) bx(b, f.dark, .85, .025, .05, [0, 0, -.18 + k * .09], 0, false); }); }
  bx(b, f.dark, .04, .32, .7, [W / 2 + .02, 1.35, zF + 1.7], 0, false); for (let k = 0; k < 5; k++) bx(b, f.metal, .05, .03, .64, [W / 2 + .04, 1.22 + k * .065, zF + 1.7], 0, false);
  // 전조등(보호 틀)·IR 등(좌)
  for (const s of [-1, 1]) { const q = onSlope(gl[0][0], gl[0][1], gl[1][0], gl[1][1], .12, .1); b.add(cylG(14), f.light, [s * 1.05, q.p[1], q.p[2] - .02], [PI / 2 - .2, 0, 0], [.085, .07, .085]); bx(b, f.dark, .26, .025, .025, [s * 1.05, q.p[1] + .12, q.p[2] - .1], 0, false); for (const e of [-1, 1]) bx(b, f.dark, .025, .2, .025, [s * 1.05 + e * .12, q.p[1] + .03, q.p[2] - .1], 0, false); }
  { const q = onSlope(gl[0][0], gl[0][1], gl[1][0], gl[1][1], .2, .12); cyl(b, f.dark, .1, .16, [-.72, q.p[1], q.p[2]], [Z, 0, 0], 12); cyl(b, f.glass, .08, .02, [-.72, q.p[1], q.p[2] - .09], [Z, 0, 0], 12); }
  // 지붕: 손잡이 레일·잠망경, 뒤 병력실 지붕 해치 2(사각)
  for (const s of [-1, 1]) {
    for (const z of [-.9, .1, 1.1, 2.1]) bx(b, f.metal, .03, .05, .03, [s * 1.33, DK + .03, z], 0, false); bx(b, f.metal, .03, .03, 3.0, [s * 1.33, DK + .06, .6], 0, false);
    const x = s * .55, z = 2.35; bx(b, f.camo, .78, .07, .92, [x, DK + .035, z]); bx(b, f.dark, .7, .02, .84, [x, DK + .075, z], 0, false);
    for (const e of [-1, 1]) cyl(b, f.metal, .03, .16, [s * .12, DK + .06, z + e * .3], [Z, 0, 0], 8); bx(b, f.metal, .2, .03, .05, [x + s * .15, DK + .09, z + .3], 0, false);
    for (const z2 of [1.3, 3.0]) bx(b, f.glass, .06, .07, .14, [s * 1.18, DK + .04, z2], 0, false);
  }
  // 뒤판: 쌍여닫이 문(경첩·손잡이·사격구), 미등, 예비 궤도판
  for (const s of [-1, 1]) {
    const x = s * .45; bx(b, f.camo, .8, 1.02, .07, [x, 1.25, zR + .07]);
    for (const y of [.88, 1.62]) cyl(b, f.metal, .035, .14, [s * .86, y, zR + .1], 0, 8);
    bx(b, f.metal, .14, .04, .05, [s * .12, 1.25, zR + .12], 0, false); cyl(b, f.dark, .06, .04, [x, 1.42, zR + .12], [Z, 0, 0], 10); bx(b, f.glass, .14, .06, .03, [x, 1.62, zR + .12], 0, false);
    bx(b, f.dark, .14, .12, .05, [s * 1.2, 1.55, zR + .06]); bx(b, f.light, .06, .05, .02, [s * 1.2, 1.56, zR + .09], 0, false);
    for (let k = 0; k < 2; k++) bx(b, f.track, .38, .05, .14, [s * 1.12, 1.15 - k * .17, zR + .07], 0, false);
  }
  // 옆면: 적재함 2·사격구 2·공구·표식
  for (const s of [-1, 1]) {
    const x = s * (W / 2 + .1);
    for (const [z, d] of [[-.55, .9], [.65, 1.1]]) { bx(b, f.camo, .2, .34, d, [x, 1.3, z]); bx(b, f.dark, .21, .03, d + .01, [x, 1.43, z], 0, false); bx(b, f.metal, .03, .06, .06, [x + s * .1, 1.3, z], 0, false); }
    for (const z of [1.75, 2.75]) { cyl(b, f.camo, .1, .06, [s * (W / 2 + .02), 1.38, z], [0, 0, Z], 12); cyl(b, f.dark, .04, .07, [s * (W / 2 + .03), 1.38, z], [0, 0, Z], 8); }
    bx(b, f.wood, .05, .05, 1.2, [s * (W / 2 + .03), 1.05, 1.55], 0, false); bx(b, f.metal, .03, .18, .14, [s * (W / 2 + .03), 1.05, .88], 0, false);
    decal(b, f, [s * (W / 2 + .006), 1.3, 2.25], s, .48);
  }
  // ═════ 포탑(2인, 중앙·약간 뒤): 낮은 다면체, 앞이 기울어짐. 원점=포탑링 중심
  cyl(tb, f.dark, .9, .07, [0, .035, 0], 0, 24);
  { const h = .62, g = topExtrude([[-.5, -1.02], [.5, -1.02], [1.0, -.48], [1.08, .58], [.82, .95], [-.82, .95], [-1.08, .58], [-1.0, -.48]], h, .06);
    warp(g, v => { const t = Math.max(0, v.y) / h; v.x *= 1 - .24 * t; v.z *= v.z < 0 ? 1 - .34 * t : 1 - .1 * t; });
    tb.add(g, f.camo, [0, .05, 0]); }
  const TT = .67;
  // 23mm 2A14 기관포(가운데, 길고 가는 포신 + 소염기), 동축 PKT
  bx(tb, f.camo, .46, .36, .36, [0, .33, -1.0]); cyl(tb, f.dark, .1, .26, [0, .33, -1.28], [Z, 0, 0], 12);
  tb.add(barrelG([[0, 0], [.08, 0], [.08, .42], [.056, .48], [.036, .62], [.036, 2.25], [0, 2.25]]), f.gun, [0, .33, -1.2]);
  tb.add(barrelG([[0, 0], [.042, 0], [.06, .2], [.07, .32], [.07, .38], [.05, .38], [.05, .12], [0, .12]]), f.gun, [0, .33, -3.42]);
  for (let k = 0; k < 3; k++) cyl(tb, f.gun, .045, .04, [0, .33, -1.95 - k * .35], [Z, 0, 0], 10);
  cyl(tb, f.gun, .017, .5, [.2, .3, -1.38], [Z, 0, 0], 8); cyl(tb, f.gun, .026, .08, [.2, .3, -1.66], [Z, 0, 0], 8);
  // 포수 조준경(좌)·전차장 조준경+IR 등(우)·해치 2·잠망경
  bx(tb, f.camo, .24, .2, .3, [-.42, TT + .08, -.48]); bx(tb, f.glass, .17, .1, .02, [-.42, TT + .1, -.64], 0, false);
  bx(tb, f.camo, .22, .2, .26, [.42, TT + .08, -.38]); bx(tb, f.glass, .15, .1, .02, [.42, TT + .1, -.52], 0, false);
  cyl(tb, f.dark, .1, .22, [.68, TT + .14, -.35], [Z, 0, 0], 12); cyl(tb, f.glass, .085, .02, [.68, TT + .14, -.47], [Z, 0, 0], 12); bx(tb, f.metal, .05, .1, .05, [.68, TT + .04, -.35], 0, false);
  for (const s of [-1, 1]) { hatch(tb, f, s * .42, TT + .03, .12, .27); periscopes(tb, f, [s * .42, 0, .12], .3, 3, TT + .07, -1.0, 1.0); }
  // 9K11 말륫카 발사 레일(포탑 지붕 뒤) + 탑재 미사일
  bx(tb, f.dark, .14, .2, .14, [0, TT + .1, .62]);
  tb.tf(mat4([0, TT + .23, .45], [.06, 0, 0]), () => {
    bx(tb, f.metal, .07, .05, 1.0, [0, 0, 0], 0, false); bx(tb, f.metal, .12, .03, .1, [0, .0, .42], 0, false);
    const my = .1; cyl(tb, f.drum, .062, .55, [0, my, .05], [Z, 0, 0], 12);
    tb.add(latheG([[0, 0], [.07, 0], [.07, .12], [.045, .26], [0, .32]], 12), f.drum, [0, my, -.22], [-Z, 0, 0]);
    for (let k = 0; k < 4; k++) { const a = k * Z + PI / 4; tb.add(boxG(), f.drum, [Math.cos(a) * .12, my + Math.sin(a) * .12, .26], [0, 0, a], [.18, .01, .14]); }
    cyl(tb, f.dark, .05, .04, [0, my, .34], [Z, 0, 0], 10);
  });
  // 연막탄 발사기 3연장 × 양쪽(포탑 뒤 옆면)
  for (const s of [-1, 1]) {
    bx(tb, f.dark, .1, .1, .5, [s * .97, .4, .4], [0, -s * .1, 0], false);
    for (let k = 0; k < 3; k++) { const ax = -.8, az = -s * .45, d = [-Math.sin(az), Math.cos(az) * Math.cos(ax), Math.cos(az) * Math.sin(ax)], hl = .26, p = [s * 1.0, .44, .22 + k * .17];
      cyl(tb, f.dark, .048, hl, [p[0] + d[0] * hl / 2, p[1] + d[1] * hl / 2, p[2] + d[2] * hl / 2], [ax, 0, az], 10); }
  }
  // 포탑 뒤 적재함·손잡이·안테나
  bx(tb, f.camo, 1.1, .28, .3, [0, .3, 1.0]); for (const s of [-1, 1]) bx(tb, f.metal, .03, .03, .7, [s * 1.0, .45, -.1], 0, false);
  antenna(tb, f, [-.7, TT - .02, .62], 2.1); antenna(tb, f, [.72, TT - .04, .6], 1.5, false);
  return fin(b, tb, [0, DK, .15]);
}
function m113(f, o = {}) {
  const b = new Batch();
  tracks(b, f, {x: 1.05, front: -2.2, rear: 2.05, sprY: .5, wr: .32, wheels: 5, linkW: .48});
  b.add(sideExtrude([[-2.15, .62], [-2.75, 1.25], [-2.0, 2.05], [2.42, 2.05], [2.46, .62]], 2.72, .06), f.camo); bx(b, f.camo, 1.5, .3, 4.3, [0, .55, 0]);
  const q = onSlope(-2.75, 1.25, -2.0, 2.05, .5, .06); bx(b, f.camo, 2.4, .06, .62, q.p, [q.rx, 0, 0]);
  for (const s of [-1, 1]) { b.add(cylG(14), f.light, [s * 1.05, 1.2, -2.6], [PI / 2, 0, 0], [.08, .06, .08]); bx(b, f.dark, .22, .03, .2, [s * 1.05, 1.32, -2.6], 0, false); decal(b, f, [s * 1.425, 1.45, .7], s, .62); }
  cyl(b, f.camo, .4, .3, [.45, 2.2, -.25], 0, 20); cyl(b, f.camo, .36, .06, [.45, 2.38, -.25], 0, 20); periscopes(b, f, [.45, 0, -.25], .4, 5, 2.2);
  if (o.shield) { for (const s of [-1, 1]) bx(b, f.camo, .04, .45, .5, [.45 + s * .38, 2.75, -.5], [0, s * .35, 0]); bx(b, f.camo, .65, .5, .04, [.45, 2.78, -.75]); }
  bx(b, f.metal, .16, .18, .55, [.45, 2.58, -.5]); cyl(b, f.gun, .055, .35, [.45, 2.6, -.95], [Z, 0, 0], 10); cyl(b, f.gun, .03, 1.3, [.45, 2.6, -1.5], [Z, 0, 0], 8); bx(b, f.dark, .16, .16, .28, [.7, 2.52, -.45]);
  cyl(b, f.camo, .3, .06, [-.72, 2.08, -1.55]); periscopes(b, f, [-.72, 0, -1.55], .32, 4, 2.12, -1.2, 1.2); bx(b, f.dark, .5, .04, .4, [.75, 2.08, -1.55], 0, false);
  bx(b, f.camo, 1.5, .06, 1.3, [0, 2.09, 1.3]); bx(b, f.camo, 2.2, 1.3, .06, [0, 1.32, 2.54]); bx(b, f.camo, .72, 1.0, .05, [.45, 1.38, 2.59]);
  bx(b, f.canvas, .9, .25, .4, [-.6, 2.2, .3]); sph(b, f.canvas, .18, [-.5, 2.16, .75], [2.2, 1, 1]);
  if (o.crew) crew(b, f, [.45, 2.3, -.2], o.crew);
  decal(b, f, [0, 1.6, 2.62], 0, .5);
  antenna(b, f, [1.1, 2.1, 1.9]); antenna(b, f, [-1.1, 2.1, 1.9], 1.6, false);
  return fin(b, null);
}
/** 바퀴형 보트 차체 (FUG / PSZH / SKOT / 폭스) */
function boatHull(b, f, pts, w, y0, k) { b.add(taper(sideExtrude(pts, w, .06), y0, k), f.camo); }
function fug(f, o = {}) {
  const b = new Batch(), tb = new Batch(), yt = o.psz ? 2.0 : 1.82;
  boatHull(b, f, [[-2.9, .95], [-2.5, .5], [2.45, .5], [2.8, .85], [2.8, yt - .08], [-1.3, yt], [-2.9, 1.3]], 2.45, 1.2, .2);
  for (const s of [-1, 1]) { for (const z of [-1.45, 1.5]) wheel(b, f, s * 1.1, .52, z, .52, .36); for (const z of [-.45, .45]) wheel(b, f, s * .82, .36, z, .28, .2); decal(b, f, [s * 1.18, 1.25, .5], s, .48, .14); b.add(cylG(14), f.light, [s * .8, 1.3, -2.75], [PI / 2 - .6, 0, 0], [.08, .06, .08]); }
  { const q = onSlope(-2.9, 1.3, -1.3, yt, .55, .03); for (const s of [-1, 1]) bx(b, f.glass, .5, .1, .05, [s * .35, q.p[1], q.p[2]], [q.rx, 0, 0], false); bx(b, f.camo, 1.6, .05, .35, [0, q.p[1] - .25, q.p[2] - .45], [q.rx, 0, 0]); }
  if (o.psz) {
    for (const s of [-1, 1]) bx(b, f.camo, .04, .8, .7, [s * 1.12, 1.3, 0], [0, 0, s * .2]);
    tb.add(latheG([[0, 0], [.62, 0], [.6, .2], [.45, .45], [0, .5]], 20), f.camo); bx(tb, f.camo, .3, .26, .25, [0, .25, -.55]);
    cyl(tb, f.gun, .045, 1.6, [0, .26, -1.4], [Z, 0, 0], 10); cyl(tb, f.gun, .07, .3, [0, .26, -.75], [Z, 0, 0], 10); cyl(tb, f.gun, .018, .55, [.13, .28, -.85], [Z, 0, 0], 6);
    hatch(b, f, -.55, yt + .02, 1.0, .28); hatch(b, f, .55, yt + .02, 1.0, .28);
  } else {
    hatch(b, f, -.5, yt + .02, -.6, .3); hatch(b, f, .5, yt + .02, -.6, .3); hmg(b, f, [.5, yt + .45, -.7], .9); bx(b, f.camo, .55, .4, .04, [.5, yt + .45, -1.05]);
    bx(b, f.dark, .7, .3, .5, [0, yt + .15, 1.4]); crew(b, f, [-.5, yt - .1, -.6], 'tanker');
  }
  antenna(b, f, [-1.0, yt - .1, 1.6], 2.2);
  return fin(b, o.psz ? tb : null, [0, yt, -.6]);
}
function skot(f) {
  const b = new Batch(), tb = new Batch(), yt = 2.05;
  boatHull(b, f, [[-3.6, 1.15], [-3.15, .55], [3.15, .55], [3.6, 1.0], [3.6, yt - .05], [-1.8, yt], [-3.6, 1.4]], 2.6, 1.3, .2);
  for (const s of [-1, 1]) { for (const z of [-2.5, -1.2, .75, 2.05]) wheel(b, f, s * 1.22, .55, z, .55, .38); decal(b, f, [s * 1.2, 1.5, .1], s, .5, .2); bx(b, f.camo, .04, .7, .7, [s * 1.18, 1.35, -.25], [0, 0, s * .2]); b.add(cylG(14), f.light, [s * .9, 1.45, -3.45], [PI / 2 - .6, 0, 0], [.08, .06, .08]); }
  { const q = onSlope(-3.6, 1.4, -1.8, yt, .65, .03); for (const s of [-1, 1]) bx(b, f.glass, .5, .1, .05, [s * .4, q.p[1], q.p[2]], [q.rx, 0, 0], false); const t = onSlope(-3.6, 1.4, -1.8, yt, .25, .05); bx(b, f.camo, 1.8, .05, .4, t.p, [t.rx, 0, 0]); }
  for (let i = 0; i < 4; i++) hatch(b, f, (i % 2 ? .5 : -.5), yt + .02, .6 + (i >> 1) * 1.2, .3);
  grille(b, f, 0, yt + .02, -1.2, 1.6, .7, 4);
  tb.add(latheG([[0, 0], [.66, 0], [.62, .28], [.46, .5], [0, .55]], 20), f.camo); bx(tb, f.camo, .32, .3, .28, [0, .28, -.6]);
  cyl(tb, f.gun, .045, 1.7, [0, .3, -1.5], [Z, 0, 0], 10); cyl(tb, f.gun, .07, .3, [0, .3, -.82], [Z, 0, 0], 10); cyl(tb, f.gun, .018, .6, [.15, .32, -.92], [Z, 0, 0], 6);
  antenna(b, f, [1.0, yt - .05, 2.6], 2.2); antenna(b, f, [-1.0, yt - .05, 2.6], 1.6, false);
  return fin(b, tb, [0, yt, -.9]);
}
function fox(f) {
  const b = new Batch(), tb = new Batch(), yt = 1.55;
  boatHull(b, f, [[-2.2, .9], [-2.05, .5], [1.9, .5], [2.1, .8], [2.1, yt], [-1.2, yt], [-2.2, 1.12]], 1.95, 1.2, .1);
  for (const s of [-1, 1]) { for (const z of [-1.2, 1.1]) wheel(b, f, s * 1.0, .5, z, .5, .3); bx(b, f.camo, .4, .06, .9, [s * 1.0, 1.05, -1.2]); bx(b, f.camo, .4, .06, .9, [s * 1.0, 1.05, 1.1]); bx(b, f.dark, .25, .5, .9, [s * 1.0, 1.25, 0]); b.add(cylG(14), f.light, [s * .65, 1.15, -2.2], [PI / 2, 0, 0], [.08, .06, .08]); }
  { const q = onSlope(-2.2, 1.12, -1.2, yt, .6, .03); bx(b, f.glass, .7, .1, .05, [0, q.p[1], q.p[2]], [q.rx, 0, 0], false); }
  decal(b, f, [0, 1.25, 2.12], 0, .45);
  tb.add(taper(topExtrude([[-.5, -.95], [.5, -.95], [.85, -.5], [.85, .8], [-.85, .8], [-.85, -.5]], .55, .05), .25, .35), f.camo);
  bx(tb, f.camo, .3, .3, .3, [0, .28, -1.0]); gun(tb, f, [0, .3, -1.1], {L: 2.9, r: .04, m: .1, ml: .3, brake: 'flash'});
  cyl(tb, f.gun, .025, .6, [.22, .3, -1.25], [Z, 0, 0], 6);
  for (const s of [-1, 1]) smokeLaunchers(tb, f, [s * .85, .3, -.2], s, 4);
  hatch(tb, f, -.35, .57, .2, .25); crew(tb, f, [.35, .55, .25], 'beret');
  antenna(tb, f, [-.6, .5, .6], 2.0); bx(tb, f.canvas, 1.2, .25, .4, [0, .25, .95]);
  return fin(b, tb, [0, yt, -.2]);
}
function praga(f) {
  const b = new Batch(), tb = new Batch();
  boatHull(b, f, [[-3.45, 1.05], [-3.3, .7], [3.25, .7], [3.3, 1.35], [-.4, 1.35], [-1.3, 2.0], [-2.65, 2.0], [-3.45, 1.45]], 2.4, 1.4, .15);
  for (const s of [-1, 1]) { for (const z of [-2.35, 1.0, 2.25]) wheel(b, f, s * 1.08, .55, z, .55, .36); bx(b, f.camo, .5, .06, 1.0, [s * 1.08, 1.15, -2.35], [-.15, 0, 0]); decal(b, f, [s * 1.18, 1.2, .2], s, .48, .05); b.add(cylG(14), f.light, [s * .9, 1.15, -3.5], [PI / 2, 0, 0], [.08, .06, .08]); }
  { const q = onSlope(-3.45, 1.45, -2.65, 2.0, .55, .03); bx(b, f.glass, 1.7, .1, .05, [0, q.p[1], q.p[2]], [q.rx, 0, 0], false); }
  for (const s of [-1, 1]) bx(b, f.glass, .04, .1, .6, [s * 1.12, 1.75, -2.0], 0, false);
  bx(b, f.dark, 2.3, .05, 3.0, [0, 1.37, 1.6], 0, false);
  cyl(tb, f.dark, .75, .3, [0, .15, 0], 0, 20); bx(tb, f.camo, 1.2, .55, 1.1, [0, .55, .1]);
  for (const s of [-1, 1]) { cyl(tb, f.gun, .045, 3.0, [s * .22, .85, -1.9], [Z, 0, 0], 10); cyl(tb, f.gun, .07, .3, [s * .22, .85, -3.35], [Z, 0, 0], 10); cyl(tb, f.dark, .08, .5, [s * .22, .85, -.6], [Z, 0, 0], 10); bx(tb, f.camo, .34, .8, .55, [s * .22, 1.35, -.05]); }
  bx(tb, f.camo, .1, .7, .9, [-.7, .65, .1]); bx(tb, f.glass, .25, .2, .2, [-.75, 1.05, -.25]);
  return fin(b, tb, [0, 1.38, 1.3]);
}
/** 트럭: cab 'hood' | 'cabover' */
function truck(f, o) {
  const b = new Batch(), {axles, wr = .5, cab = 'hood', len = 7, w = 2.4} = o, zf = -len / 2, zr = len / 2;
  const fh = wr + .35;
  for (const s of [-1, 1]) { bx(b, f.dark, .15, .25, len - .4, [s * .5, fh, 0], 0, false); for (const z of axles) wheel(b, f, s * (w / 2 - .25), wr, z, wr, .36); }
  let bedZ0;
  if (cab === 'hood') {
    bx(b, f.camo, 1.5, .8, 1.5, [0, fh + .55, zf + .85]); bx(b, f.dark, 1.3, .55, .06, [0, fh + .5, zf + .1], 0, false);
    for (const s of [-1, 1]) { bx(b, f.camo, .55, .06, 1.2, [s * .95, fh + .45, zf + .75], [0, 0, -s * .25]); b.add(cylG(14), f.light, [s * .6, fh + .65, zf + .05], [PI / 2, 0, 0], [.09, .06, .09]); }
    bx(b, f.camo, w - .1, 1.2, 1.3, [0, fh + .75, zf + 2.25]); bx(b, f.glass, w - .3, .5, .06, [0, fh + 1.05, zf + 1.6], [-.1, 0, 0], false); for (const s of [-1, 1]) bx(b, f.glass, .05, .45, .7, [s * (w / 2 - .02), fh + 1.05, zf + 2.15], 0, false);
    if (o.armor) for (const s of [-1, 1]) bx(b, f.dark, .06, .8, 1.2, [s * (w / 2 + .03), fh + .6, zf + 2.25]);
    bedZ0 = zf + 3.0;
  } else {
    bx(b, f.camo, w - .1, 1.45, 1.7, [0, fh + .85, zf + .9]); bx(b, f.glass, w - .35, .55, .06, [0, fh + 1.2, zf + .04], [-.08, 0, 0], false); bx(b, f.dark, 1.2, .3, .06, [0, fh + .3, zf + .04], 0, false);
    for (const s of [-1, 1]) { bx(b, f.glass, .05, .45, .7, [s * (w / 2 - .02), fh + 1.2, zf + .9], 0, false); b.add(cylG(14), f.light, [s * .8, fh + .5, zf + .02], [PI / 2, 0, 0], [.09, .06, .09]); }
    bedZ0 = zf + 1.9;
  }
  const bl = zr - bedZ0 - .05, bz = bedZ0 + bl / 2;
  bx(b, f.camo, w, .12, bl, [0, fh + .25, bz]); for (const s of [-1, 1]) bx(b, f.camo, .06, .55, bl, [s * w / 2, fh + .55, bz], 0, false); bx(b, f.camo, w, .55, .06, [0, fh + .55, zr - .05], 0, false);
  if (o.spare) cyl(b, f.rubber, wr, .3, [0, fh + .9, bedZ0 - .1], [Z, 0, 0], 18);
  if (o.bed === 'canvas') { const ar = gc("arc", () => new THREE.CylinderGeometry(1, 1, 1, 16, 1, false, PI / 2, PI)); b.add(ar, f.canvas, [0, fh + 1.25, bz], [Z, 0, 0], [w / 2, bl - .1, .55]); bx(b, f.canvas, w, .5, bl - .1, [0, fh + 1.0, bz], 0, false); }
  else { const R = rng(o.seed || 3); for (let i = 0; i < 7; i++) { const x = (R() - .5) * (w - .7), z = bedZ0 + .4 + R() * (bl - .8); bx(b, R() < .5 ? f.crate : f.wood2, .55, .4, .7, [x, fh + .52, z]); } for (let i = 0; i < 4; i++) bx(b, f.drum, .18, .45, .35, [-w / 2 + .3 + i * .22, fh + .55, zr - .4]); bx(b, f.canvas, 1.2, .2, 1.0, [.3, fh + .85, bz]); }
  for (const s of [-1, 1]) bx(b, f.flag, .06, .1, .04, [s * (w / 2 - .1), fh + .3, zr + .02], 0, false);
  decal(b, f, [w / 2 + .01, fh + .7, zf + (cab === 'hood' ? 2.25 : .9)], 1, .45); decal(b, f, [-w / 2 - .01, fh + .7, zf + (cab === 'hood' ? 2.25 : .9)], -1, .45);
  antenna(b, f, [-w / 2 + .15, fh + 1.35, zf + (cab === 'hood' ? 2.6 : 1.5)], 1.6, false);
  return fin(b, null);
}
function m548(f) {
  const b = new Batch();
  tracks(b, f, {x: 1.05, front: -2.2, rear: 2.1, sprY: .5, wr: .32, wheels: 5, linkW: .48});
  b.add(sideExtrude([[-2.2, .55], [-2.7, 1.1], [-2.7, 1.35], [2.5, 1.35], [2.5, .55]], 2.72, .05), f.camo);
  bx(b, f.camo, 2.6, .9, .06, [0, 1.75, -2.65], 0, false); bx(b, f.glass, 2.3, .55, .04, [0, 1.85, -2.62], 0, false);
  bx(b, f.canvas, 2.7, .1, 1.3, [0, 2.4, -2.0]); for (const s of [-1, 1]) bx(b, f.canvas, .05, 1.0, 1.3, [s * 1.33, 1.9, -2.0], 0, false);
  cyl(b, f.camo, .5, .1, [.6, 2.48, -2.0], 0, 18); hmg(b, f, [.6, 2.75, -2.1], 1.1);
  for (const s of [-1, 1]) { bx(b, f.camo, .05, .5, 3.6, [s * 1.33, 1.6, .55], 0, false); b.add(cylG(14), f.light, [s * 1.05, 1.15, -2.72], [PI / 2, 0, 0], [.08, .06, .08]); decal(b, f, [s * 1.37, 1.6, .5], s, .5); }
  const R = rng(9); for (let i = 0; i < 6; i++) bx(b, R() < .5 ? f.crate : f.wood2, .6, .45, .75, [(i % 2 ? .55 : -.55), 1.6, -.8 + (i >> 1) * .95]);
  bx(b, f.canvas, 2.2, .3, 2.0, [0, 1.95, .4]); for (let i = 0; i < 3; i++) bx(b, f.drum, .2, .5, .4, [-.9 + i * .25, 1.65, 2.2]);
  antenna(b, f, [-1.1, 2.4, -1.5], 1.8);
  return fin(b, null);
}
function mtlb(f) {
  const b = new Batch(), tb = new Batch(), yt = 1.65;
  tracks(b, f, {x: 1.25, front: -2.95, rear: 2.95, sprY: .52, wr: .3, wheels: 6, linkW: .5, wheelW: .28});
  b.add(taper(sideExtrude([[-3.3, .85], [-3.0, .42], [3.1, .42], [3.25, .78], [3.25, yt], [-2.55, yt], [-3.3, 1.2]], 2.85, .05), 1.2, .08), f.camo);
  { const q = onSlope(-3.3, 1.2, -2.55, yt, .5, .03); for (const s of [-1, 1]) bx(b, f.glass, .5, .1, .05, [s * .5, q.p[1], q.p[2]], [q.rx, 0, 0], false); }
  for (const s of [-1, 1]) { b.add(cylG(14), f.light, [s * 1.0, 1.25, -3.3], [PI / 2 - .4, 0, 0], [.08, .06, .08]); decal(b, f, [s * 1.37, 1.15, .9], s, .5, .08); }
  hatch(b, f, .55, yt + .02, -2.0, .28);
  const R = rng(13); for (let i = 0; i < 6; i++) bx(b, R() < .5 ? f.crate : f.wood2, .6, .4, .7, [(i % 2 ? .5 : -.5), yt + .2, .2 + (i >> 1) * .85]); bx(b, f.canvas, 1.9, .35, 2.4, [0, yt + .5, 1.0]);
  for (let i = 0; i < 3; i++) cyl(b, f.drum, .22, .8, [0, yt + .25, -1.3 + i * .0], [0, 0, Z], 12);
  cyl(tb, f.camo, .4, .35, [0, .17, 0], 0, 16); sph(tb, f.camo, .38, [0, .35, 0], [1, .55, 1]); cyl(tb, f.gun, .03, 1.0, [0, .32, -.85], [Z, 0, 0], 8);
  antenna(b, f, [1.1, yt, 2.6], 2.0);
  return fin(b, tb, [-.65, yt, -2.0]);
}
function jeepTow(f) {
  const b = new Batch();
  for (const s of [-1, 1]) for (const z of [-1.2, 1.1]) wheel(b, f, s * .78, .4, z, .4, .26);
  bx(b, f.camo, 1.55, .6, 1.2, [0, .95, -1.35]); bx(b, f.dark, 1.2, .4, .05, [0, .9, -1.97], 0, false);
  for (const s of [-1, 1]) { b.add(cylG(14), f.light, [s * .55, 1.05, -1.98], [PI / 2, 0, 0], [.08, .05, .08]); bx(b, f.camo, .3, .05, .9, [s * .82, .78, -1.3], [0, 0, -s * .2]); }
  bx(b, f.camo, 1.7, .7, 2.4, [0, .95, .55]); bx(b, f.dark, 1.5, .1, 2.2, [0, 1.28, .55], 0, false);
  bx(b, f.dark, 1.5, .05, .55, [0, 1.55, -.7], [-.25, 0, 0], false); bx(b, f.glass, 1.35, .42, .02, [0, 1.55, -.72], [-.25, 0, 0], false);
  for (const s of [-1, 1]) { cyl(b, f.dark, .03, .9, [s * .78, 1.75, .9], 0, 6); } cyl(b, f.dark, .03, 1.56, [0, 2.2, .9], [0, 0, Z], 6);
  cyl(b, f.dark, .05, .9, [0, 1.75, .9], 0, 8); hmg(b, f, [0, 2.25, .85], 1.4);
  bx(b, f.canvas, .5, .3, .6, [.5, 1.45, 1.4]); cyl(b, f.rubber, .38, .24, [0, .95, 1.85], [Z, 0, 0], 16);
  crew(b, f, [-.4, 1.15, -.15], 'pakol'); crew(b, f, [.4, 1.15, .3], 'turban'); crew(b, f, [0, 1.35, 1.2], 'pakol');
  // 견인 ZPU-1 (14.5mm 단열 대공기관총)
  bx(b, f.dark, .08, .08, 1.0, [0, .45, 2.3], 0, false);
  for (const s of [-1, 1]) wheel(b, f, s * .62, .32, 3.05, .32, .2);
  bx(b, f.metal, 1.1, .15, .5, [0, .55, 3.05]); cyl(b, f.metal, .25, .2, [0, .75, 3.05], 0, 10); bx(b, f.metal, .35, .45, .45, [0, 1.0, 3.05]);
  cyl(b, f.gun, .04, 2.0, [0, 1.55, 2.55], [Z + .55, 0, 0], 8); cyl(b, f.gun, .06, .25, [0, 2.06, 1.72], [Z + .55, 0, 0], 8); bx(b, f.metal, .3, .3, .2, [0, 1.25, 3.0]);
  return fin(b, null);
}

// ═════════ 유닛별 등록 ═════════

export const MODELS = {
  wp_su_t62: () => t55F(faction('su'), {hz: 3.2, zs: ZS62, gunL: 5.8, gunR: .105, evac: .62, tr: 1.62, tzs: 1.22, th: .82, tz: -.3, crew: 'tanker'}),
  wp_su_t64: () => t72F(faction('su'), {wr: .28, rollers: 4, skirt: 'rubber', irLeft: true, sleeve: true, drums: false, log: false, snorkel: false}),
  wp_su_t72: () => t72F(faction('su'), {skirt: 'rubber', smoke: 'arc', log: true, crew: 'tanker'}),
  wp_su_t80: () => t72F(faction('su'), {wr: .36, rollers: 5, rubberRim: true, skirt: 'rubber', irLeft: true, turbine: true, sleeve: true, drums: false}),
  wp_ddr_t55: () => t55F(faction('ddr'), {zs: ZS55, bdd: true, bddHull: true, lrf: true, skirt: 'rubber', dshk: true}),
  wp_pl_t72: () => t72F(faction('pl'), {skirt: 'gill', smoke: 'arc', log: true, bigCheek: true}),
  wp_cs_t55: () => t55F(faction('cs'), {zs: ZS55, bdd: true, bddHull: true, lrf: true, skirt: 'rubber', smoke: true, kladivo: true, dshk: true}),
  wp_ro_tr85: () => t55F(faction('ro'), {hz: 3.35, wheels: 6, wr: .33, bustle: true, lrf: true, skirt: 'plate', sleeve: true, evac: .7, deck: true, tz: -.8}),
  aux_uk_ferret: () => fox(faction('uk')),
  aux_pl_skot: () => skot(faction('pl')),
  aux_cs_ot62: () => ot62(faction('cs')),
  aux_hu_fug: () => fug(faction('hu')),
  coalition_gepard: () => gepard(faction('de')),
  coalition_praga: () => praga(faction('cs')),
  nato_ca_mechanized: () => m113(faction('ca'), {shield: true, crew: 'helmet'}),
  ccw_soviet_t34: () => t34(faction('su'), {slogan: true, crew: 'tanker'}),
  formation_us_armor: () => m1plow(faction('us')),
  formation_nato_mobile: () => leopard1(faction('nato')),
  formation_su_guard: () => t72F(faction('su'), {era: true, bigCheek: true, skirt: 'rubber', smoke: 'arc', log: true}),
  formation_warsaw_support: () => bmpF(faction('warsaw'), {type: 2}),
  af_mj_tow_jeep: () => jeepTow(faction('mj')),
  af_su_t62: () => t55F(faction('afg'), {hz: 3.2, zs: ZS62, gunL: 5.8, gunR: .105, evac: .62, tr: 1.62, tzs: 1.22, th: .82, tz: -.3, bdd: true, bddHull: true, lrf: true, skirt: 'rubber', dshk: true, crew: 'tanker'}),
  af_su_bmp1: () => bmpF(faction('afg'), {type: 1, stow: true, crew: 'tanker'}),
  af_su_convoy: () => truck(faction('afg'), {cab: 'hood', axles: [-2.55, 1.15, 2.45], wr: .55, len: 7.4, w: 2.5, bed: 'canvas', armor: true, spare: true}),
  supply_light: n => n === 'warsaw' ? truck(faction('warsaw'), {cab: 'cabover', axles: [-1.55, 1.75], wr: .52, len: 5.8, w: 2.3, bed: 'canvas', spare: true}) : truck(faction('nato'), {cab: 'hood', axles: [-1.45, 1.5], wr: .45, len: 5.0, w: 2.0, bed: 'crates', seed: 5}),
  supply_armored: n => n === 'warsaw' ? mtlb(faction('warsaw')) : m548(faction('nato')),
  eu_nato_m47: () => m47(faction('nato')),
  eu_nato_m48: () => m48(faction('nato')),
  eu_nato_centurion: () => cent(faction('nato')),
  eu_wp_t34: () => t34(faction('warsaw'), {drums: true}),
  eu_wp_t54: () => t55F(faction('warsaw'), {zs: ZS55, evac: null, brake: 'counter', dshk: true, bow: true}),
  eu_wp_is3: () => is3(faction('warsaw')),
  eu_nato_t57: () => t57(faction('us')),
  eu_wp_object279: () => obj279(faction('warsaw')),
  eu_hu_mechanized: () => fug(faction('hu'), {psz: true}),
  river_m551: () => m551(faction('us')),
  river_pt76: () => pt76(faction('vn'), {crew: 'helmet'}),
  nordic_se_strv104: () => cent(faction('se'), {l7: true, glacisArmor: true, lyran: true, crew: 'tanker'}),
  nordic_se_ikv91: () => ikv91(faction('se')),
  bg_bmp23: () => bmp23(faction('bg')),
  bg_t72: () => t72F(faction('bg'), {skirt: 'gill', plow: true, log: true}),
};


import('./registry.js').then(r => { for (const [id, fn] of Object.entries(MODELS)) r.register?.(id, fn, {cat: 'tank'}); }).catch(() => {});
