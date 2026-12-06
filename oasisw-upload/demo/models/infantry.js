/**
 * models/infantry.js — 냉전 보병 유닛 3D 모델 (three.js r160, 기본 도형만)
 *  export const MODELS = { [id]: (factionName:'nato'|'warsaw') => THREE.Object3D }
 *  분대(2~5명) + 소품을 한 칸(발자국 ≤0.9, 지면 y=0, 앞 −Z)에 배치.
 *  병사 빌더/Batch/텍스처는 battlefield3d.html·kit.js 의 것을 복사해 확장했다(자체 완결).
 */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// ═════════ 기본 유틸 ═════════
const Z90 = Math.PI / 2, PI = Math.PI, INF = .15;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _e = new THREE.Euler(), _q = new THREE.Quaternion();
function mat4(p = [0, 0, 0], r = [0, 0, 0], s = 1) {
  if (typeof s === 'number') s = [s, s, s];
  if (typeof r === 'number' || !r) r = [0, 0, 0];
  _e.set(r[0] || 0, r[1] || 0, r[2] || 0, r[3] || 'XYZ'); _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(V(p[0], p[1], p[2]), _q, V(s[0], s[1], s[2]));
}
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function strHash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function std(color, rough = .8, metal = 0, extra = {}) { const m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}); m.envMapIntensity = .5; return m; }
const MC = new Map();
/** 캐시 단색 머티리얼 */
function M(col, r = .8, m = 0, extra) {
  const k = `${col}|${r}|${m}|${extra ? Object.entries(extra).map(([a, v]) => a + ':' + (v && v.uuid ? v.uuid : v)).join(',') : ''}`;
  if (!MC.has(k)) MC.set(k, std(col, r, m, extra)); return MC.get(k);
}
const DBL = new WeakMap();
function dbl(m) { if (m.side === THREE.DoubleSide) return m; if (!DBL.has(m)) { const c = m.clone(); c.side = THREE.DoubleSide; DBL.set(m, c); } return DBL.get(m); }

const GC = new Map();
const gc = (k, f) => { if (!GC.has(k)) GC.set(k, f()); return GC.get(k); };
const boxG = () => gc('box', () => new THREE.BoxGeometry(1, 1, 1));
const cylG = (s = 16) => gc('cyl' + s, () => new THREE.CylinderGeometry(1, 1, 1, s));
const frustG = (t = .6, s = 16) => gc(`fr${t},${s}`, () => new THREE.CylinderGeometry(t, 1, 1, s));
const coneG = (s = 12) => gc('cone' + s, () => new THREE.ConeGeometry(1, 1, s));
const sphG = () => gc('sph', () => new THREE.SphereGeometry(1, 14, 10));
const planeG = () => gc('plane', () => new THREE.PlaneGeometry(1, 1));
const discG = () => gc('disc', () => new THREE.CircleGeometry(1, 24));
const rbox = (w, h, d, r) => gc(`rb${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 1, r ?? Math.min(w, h, d) * .18));
const torusG = (r, t, arc = PI * 2) => gc(`to${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, 8, 24, arc));
const latheG = (pts, seg = 24) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

// ═════════ Batch (머티리얼별 병합) ═════════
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
  build() {
    const grp = new THREE.Group();
    for (const [mat, gs] of this.m) { const mesh = new THREE.Mesh(mergeGeometries(gs), mat); mesh.castShadow = !mat.transparent; mesh.receiveShadow = true; grp.add(mesh); }
    return grp;
  }
}
const bx = (b, m, w, h, d, p, r, round = true) => round ? b.add(rbox(w, h, d), m, p, r) : b.add(boxG(), m, p, r, [w, h, d]);
const cyl = (b, m, r, h, p, rot, seg = 16) => b.add(cylG(seg), m, p, rot, [r, h, r]);
const sph = (b, m, r, p, s = [1, 1, 1]) => b.add(sphG(), m, p, [0, 0, 0], [r * s[0], r * s[1], r * s[2]]);
function seg(b, m, a, c, r) {
  const d = c.clone().sub(a), len = d.length(); if (len < 1e-5) return;
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
  b.addM(gc(`cap${r},${len.toFixed(3)}`, () => new THREE.CapsuleGeometry(r, len, 3, 8)), m, new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(.5), q, V(1, 1, 1)));
}
/** 두 점 사이 원기둥(끝 평평) */
function rod(b, m, a, c, r, s = 8) {
  const d = c.clone().sub(a), len = d.length(); if (len < 1e-5) return;
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
  b.addM(cylG(s), m, new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(.5), q, V(r, len, r)));
}
function topExtrude(pts, h, bev = .04) { const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); const d = Math.max(.001, h - 2 * bev); const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 6}); g.rotateX(-Math.PI / 2); g.translate(0, bev, 0); return g; }
function pivotRx(p, rx) { return new THREE.Matrix4().makeTranslation(p.x, p.y, p.z).multiply(new THREE.Matrix4().makeRotationX(rx)).multiply(new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z)); }

// ═════════ 캔버스 텍스처 ═════════
function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, srgb = true, rep = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
function starPath(g, cx, cy, ro, ri, rot = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? ri : ro, a = rot + i * Math.PI / 5; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); }
/** 군복 무늬 텍스처: kind = blob|tiger|rain|lizard|splinter|quilt */
function patTex(kind, base, cols, seed, blob = 1) {
  const S = 256, [c, g] = canvas(S), R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, S, S);
  const W = fn => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) fn(ox, oy); };
  for (const col of cols) {
    g.fillStyle = col; g.strokeStyle = col;
    if (kind === 'blob') for (let i = 0; i < 13; i++) { const cx = R() * S, cy = R() * S, n = 4 + (R() * 5 | 0); for (let j = 0; j < n; j++) { const x = cx + (R() - .5) * 55 * blob, y = cy + (R() - .5) * 34 * blob, rx = (9 + R() * 20) * blob, ry = (6 + R() * 12) * blob, a = R() * PI; W((ox, oy) => { g.beginPath(); g.ellipse(x + ox, y + oy, rx, ry, a, 0, 7); g.fill(); }); } }
    else if (kind === 'tiger') for (let i = 0; i < 26; i++) { const x = R() * S, y = R() * S, w = 50 + R() * 90, h = 4 + R() * 9, k = R() * 6; W((ox, oy) => { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + w * .5, y + oy - h * 1.4, x + ox + w, y + oy + k); g.quadraticCurveTo(x + ox + w * .5, y + oy + h, x + ox, y + oy); g.fill(); }); }
    else if (kind === 'rain') for (let i = 0; i < 330; i++) { const x = R() * S, y = R() * S, h = 6 + R() * 14; W((ox, oy) => g.fillRect(x + ox, y + oy, 2, h)); }
    else if (kind === 'lizard') for (let i = 0; i < 46; i++) { const x = R() * S, y = R() * S, w = 30 + R() * 60, h = 3 + R() * 5, a = (R() - .5) * .2; W((ox, oy) => { g.beginPath(); g.ellipse(x + ox, y + oy, w / 2, h / 2, a, 0, 7); g.fill(); }); }
    else if (kind === 'splinter') for (let i = 0; i < 16; i++) { const x = R() * S, y = R() * S, pts = []; for (let k = 0; k < 4; k++) pts.push([x + (R() - .5) * 80, y + (R() - .5) * 50]); W((ox, oy) => { g.beginPath(); pts.forEach(([px, py], k) => g[k ? 'lineTo' : 'moveTo'](px + ox, py + oy)); g.closePath(); g.fill(); }); }
    else if (kind === 'quilt') { g.lineWidth = 3; for (let y = 0; y < S; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); } }
  }
  const id = g.getImageData(0, 0, S, S), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (R() - .5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0);
  return tex(c);
}
/** 깃발 텍스처 128×80 */
function flagTex(kind) {
  const [c, g] = canvas(128, 80), W = 128, H = 80, fill = (col, x = 0, y = 0, w = W, h = H) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const v3 = (a, b2, c2) => { fill(a, 0, 0, 43); fill(b2, 43, 0, 42); fill(c2, 85, 0, 43); };
  const h3 = (a, b2, c2) => { fill(a, 0, 0, W, 27); fill(b2, 0, 27, W, 26); fill(c2, 0, 53, W, 27); };
  const nordic = (bg, cr, inner) => { fill(bg); fill(cr, 36, 0, 20, H); fill(cr, 0, 30, W, 20); if (inner) { fill(inner, 41, 0, 10, H); fill(inner, 0, 35, W, 10); } };
  switch (kind) {
    case 'us': for (let i = 0; i < 13; i++) fill(i % 2 ? '#fff' : '#b22234', 0, i * H / 13, W, H / 13 + 1); fill('#3c3b6e', 0, 0, 56, 43); g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { starPath(g, 7 + i * 10.5, 7 + j * 10, 3.2, 1.3); g.fill(); } break;
    case 'su': case 'warsaw': fill('#cc0000'); g.fillStyle = '#ffd700'; starPath(g, 20, 14, 7, 3); g.fill(); g.lineWidth = 4; g.strokeStyle = '#ffd700'; g.beginPath(); g.arc(22, 30, 9, Math.PI * .1, Math.PI * .95); g.stroke(); break;
    case 'red': fill('#c8322a'); break;
    case 'un': fill('#4b92db'); g.strokeStyle = '#fff'; g.lineWidth = 3; for (const r of [10, 18, 26]) { g.beginPath(); g.arc(64, 40, r, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(64, 12); g.lineTo(64, 68); g.moveTo(36, 40); g.lineTo(92, 40); g.stroke(); break;
    case 'kr': { fill('#fff'); g.save(); g.translate(64, 40); g.rotate(.588); g.fillStyle = '#c8202f'; g.beginPath(); g.arc(0, 0, 20, Math.PI, 0); g.arc(10, 0, 10, 0, Math.PI, true); g.arc(-10, 0, 10, 0, Math.PI); g.fill(); g.fillStyle = '#1d3f8f'; g.beginPath(); g.arc(0, 0, 20, 0, Math.PI); g.arc(-10, 0, 10, Math.PI, 0, true); g.arc(10, 0, 10, Math.PI, 0); g.fill(); g.restore(); g.fillStyle = '#111'; for (const [x, y, a] of [[24, 14, .98], [104, 66, .98], [104, 14, -.98], [24, 66, -.98]]) { g.save(); g.translate(x, y); g.rotate(a); for (let k = -1; k <= 1; k++) g.fillRect(-9, k * 5 - 1.5, 18, 3); g.restore(); } break; }
    case 'kp': fill('#024fa2'); fill('#fff', 0, 14, W, 4); fill('#fff', 0, 62, W, 4); fill('#ed1c27', 0, 18, W, 44); g.fillStyle = '#fff'; g.beginPath(); g.arc(44, 40, 16, 0, 7); g.fill(); g.fillStyle = '#ed1c27'; starPath(g, 44, 41, 15, 6); g.fill(); break;
    case 'cn': fill('#de2910'); g.fillStyle = '#ffde00'; starPath(g, 22, 22, 12, 5); g.fill(); for (const [x, y] of [[42, 9], [50, 18], [50, 30], [42, 38]]) { starPath(g, x, y, 4, 1.6); g.fill(); } break;
    case 'vn': fill('#da251d'); g.fillStyle = '#ffcd00'; starPath(g, 64, 42, 26, 10); g.fill(); break;
    case 'vc': fill('#da251d', 0, 0, W, 40); fill('#0f6fc6', 0, 40, W, 40); g.fillStyle = '#ffcd00'; starPath(g, 64, 42, 24, 9); g.fill(); break;
    case 'uk': fill('#012169'); g.strokeStyle = '#fff'; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke(); g.strokeStyle = '#c8102e'; g.lineWidth = 5; g.stroke(); fill('#fff', 52, 0, 24, H); fill('#fff', 0, 28, W, 24); fill('#c8102e', 57, 0, 14, H); fill('#c8102e', 0, 33, W, 14); break;
    case 'dd': h3('#000', '#dd0000', '#ffce00'); g.fillStyle = '#ffce00'; g.beginPath(); g.arc(64, 40, 13, 0, 7); g.fill(); g.strokeStyle = '#2a6b2a'; g.lineWidth = 3; g.beginPath(); g.arc(64, 40, 13, 0, 7); g.stroke(); break;
    case 'de': h3('#000', '#dd0000', '#ffce00'); break;
    case 'pl': fill('#fff'); fill('#dc143c', 0, 40, W, 40); break;
    case 'cs': fill('#fff'); fill('#d7141a', 0, 40, W, 40); g.fillStyle = '#11457e'; g.beginPath(); g.moveTo(0, 0); g.lineTo(60, 40); g.lineTo(0, 80); g.fill(); break;
    case 'fr': v3('#0055a4', '#fff', '#ef4135'); break;
    case 'it': v3('#009246', '#fff', '#ce2b37'); break;
    case 'be': v3('#111', '#fdda24', '#ef3340'); break;
    case 'ro': v3('#002b7f', '#fcd116', '#ce1126'); break;
    case 'hu': h3('#ce2939', '#fff', '#477050'); break;
    case 'bg': h3('#fff', '#00966e', '#d62612'); break;
    case 'il': fill('#fff'); fill('#0038b8', 0, 8, W, 10); fill('#0038b8', 0, 62, W, 10); g.strokeStyle = '#0038b8'; g.lineWidth = 3; for (const r of [0, PI]) { g.beginPath(); for (let k = 0; k < 3; k++) { const a = r - PI / 2 + k * PI * 2 / 3; g[k ? 'lineTo' : 'moveTo'](64 + Math.cos(a) * 15, 40 + Math.sin(a) * 15); } g.closePath(); g.stroke(); } break;
    case 'se': nordic('#006aa7', '#fecc00'); break;
    case 'no': nordic('#ba0c2f', '#fff', '#00205b'); break;
    case 'fi': nordic('#fff', '#003580'); break;
    case 'nato': fill('#004990'); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(64, 40, 15, 0, 7); g.stroke(); g.beginPath(); g.moveTo(64, 8); g.lineTo(64, 72); g.moveTo(32, 40); g.lineTo(96, 40); g.stroke(); break;
    case 'mj': fill('#2f7d32'); g.fillStyle = '#fff'; g.beginPath(); g.arc(60, 40, 16, 0, 7); g.fill(); g.fillStyle = '#2f7d32'; g.beginPath(); g.arc(66, 37, 14, 0, 7); g.fill(); g.fillStyle = '#fff'; starPath(g, 80, 40, 7, 3); g.fill(); break;
    case 'usmc': fill('#a0141e'); g.fillStyle = '#ffc72c'; g.beginPath(); g.arc(64, 38, 18, 0, 7); g.fill(); g.fillStyle = '#a0141e'; g.beginPath(); g.arc(64, 38, 12, 0, 7); g.fill(); g.fillStyle = '#ffc72c'; g.fillRect(40, 60, 48, 6); break;
    case 'cav': fill('#c8102e', 0, 0, W, 40); fill('#fff', 0, 40, W, 40); g.fillStyle = '#111'; g.beginPath(); g.moveTo(W, 0); g.lineTo(96, 40); g.lineTo(W, H); g.fill(); break;
    case 'aa': fill('#c8102e'); g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 40, 28, 0, 7); g.fill(); g.fillStyle = '#1d3f8f'; g.beginPath(); g.arc(64, 40, 25, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.fillText('AA', 64, 50); break;
    case 'eng': fill('#c8102e'); g.fillStyle = '#fff'; g.fillRect(40, 30, 48, 30); for (let i = 0; i < 3; i++) g.fillRect(38 + i * 20, 18, 12, 14); g.fillStyle = '#c8102e'; g.fillRect(58, 44, 12, 16); break;
    case 'rc': fill('#fff'); fill('#d21f26', 54, 16, 20, 48); fill('#d21f26', 40, 30, 48, 20); break;
    case 'cd': fill('#ef7d00'); g.fillStyle = '#1d4f9f'; g.beginPath(); g.moveTo(64, 14); g.lineTo(90, 64); g.lineTo(38, 64); g.closePath(); g.fill(); break;
    case 'dux': fill('#151515'); g.strokeStyle = '#c9a043'; g.lineWidth = 6; g.strokeRect(6, 6, W - 12, H - 12); g.fillStyle = '#c9a043'; g.beginPath(); g.arc(64, 40, 12, 0, 7); g.fill(); break;
    case 'white': fill('#f2f2ee'); break;
    default: fill('#c8322a');
  }
  return tex(c, true, false);
}
function crossTex() { const [c, g] = canvas(64); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#d21f26'; g.fillRect(24, 8, 16, 48); g.fillRect(8, 24, 48, 16); return tex(c, true, false); }
function starTex(col = '#c4271f') { const [c, g] = canvas(64); g.fillStyle = col; starPath(g, 32, 34, 30, 12); g.fill(); return tex(c, true, false); }
function roundelTex(col = '#1f4fa8') { const [c, g] = canvas(64); g.fillStyle = col; g.beginPath(); g.arc(32, 32, 29, 0, 7); g.fill(); g.fillStyle = '#fff'; starPath(g, 32, 34, 21, 8); g.fill(); return tex(c, true, false); }
function signTex(text, bg = '#f4f1e6', fg = '#b31b1b') { const [c, g] = canvas(128, 96); g.fillStyle = bg; g.fillRect(0, 0, 128, 96); g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(4, 4, 120, 88); g.fillStyle = fg; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 64, 50); return tex(c, true, false); }
function bandTex(cols) { const [c, g] = canvas(32, 64); cols.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, i * 64 / cols.length, 32, 64 / cols.length + 1); }); const t = tex(c, true, true); return t; }

const TC = new Map();
const tcache = (k, f) => { if (!TC.has(k)) TC.set(k, f()); return TC.get(k); };
const flagMat = kind => tcache('F' + kind, () => std(0xffffff, .85, 0, {map: flagTex(kind), side: THREE.DoubleSide}));
const decalM = (k, f) => tcache('D' + k, () => new THREE.MeshStandardMaterial({map: f(), transparent: true, alphaTest: .4, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide}));
const crossM = () => tcache('cross', () => std(0xffffff, .8, 0, {map: crossTex(), side: THREE.DoubleSide}));
const signM = (t, bg, fg) => tcache('S' + t + bg + fg, () => std(0xffffff, .85, 0, {map: signTex(t, bg, fg), side: THREE.DoubleSide}));

// ═════════ 머티리얼 ═════════
const T = {
  gun: M(0x1e1e1e, .5, .5), wood: M(0x6d4a2c, .8), metal: M(0x45453f, .45, .65), dark: M(0x2b2d27, .75, .15), od: M(0x4b5232, .7, .2),
  boot: M(0x1f1a15, .6), rubber: M(0x1b1b1b, .9), brass: M(0xc9a043, .3, .85), silver: M(0xc8c8c8, .25, .9), white: M(0xeeeeea, .7), red: M(0xb3261e, .6),
  black: M(0x151515, .6), glass: M(0x1a2a34, .12, .5), sand: M(0xa3916a, .97), straw: M(0xc9b27a, .9), leather: M(0x5a3a22, .7), orange: M(0xd8641e, .7),
  steel: M(0x7a7f80, .4, .7), concrete: M(0xa2a399, .92), green: M(0x3f5a2a, .9), green2: M(0x55703a, .9), grey: M(0x6f787c, .6, .3), hair: M(0x2a2018, .9),
  khakiBag: M(0x857552, .95), canvasUS: M(0x6b6a4a, .95), webUS: M(0x4b4c32, .9), webSU: M(0x6e6040, .9), webBlk: M(0x222222, .9), webTan: M(0x9a8a62, .9),
  rock: M(0x8a8272, .95), rock2: M(0x6f685c, .95), dirt: M(0x6b5a40, .98), snow: M(0xf1f3f2, .9), sandG: M(0xc9b48a, .98), paddy: M(0x5d6a4a, .3, 0),
  water: M(0x3d6e86, .15, .1, {transparent: true, opacity: .82}), smoke: M(0xd9d9d0, 1, 0, {transparent: true, opacity: .5, depthWrite: false}),
  ysmoke: M(0xe8d24a, 1, 0, {transparent: true, opacity: .55, depthWrite: false}), flame: M(0xff8a1e, .6, 0, {emissive: 0xff5a00, emissiveIntensity: 1.2}),
  flame2: M(0xffd04a, .6, 0, {emissive: 0xffb000, emissiveIntensity: 1.2}), navyGrey: M(0x7d868a, .55, .35), lifering: M(0xe8641e, .7),
};
const SKIN = [0xc89a78, 0xb98a68, 0xd8ae8a, 0xa87656, 0x8a5c3e, 0xc2946e];
const WEB = {us: T.webUS, su: T.webSU, black: T.webBlk, tan: T.webTan};
const PACK = {us: T.canvasUS, su: T.khakiBag, black: T.webBlk, tan: T.webTan};

/** 군복 프리셋 [kind, base, spots, blob] */
const U = {
  olive: ['solid', '#55593c'], og107: ['solid', '#575d3a'], hbt: ['solid', '#5f6446'], parka: ['solid', '#626446'],
  woodland: ['blob', '#6b6a4a', ['#3f4a2b', '#5b4632', '#1f1f1a'], .9], erdl: ['blob', '#76804e', ['#3d4d2b', '#6b5536', '#22251b'], .7],
  tiger: ['tiger', '#6a7346', ['#25291b', '#3e4527']], khaki: ['solid', '#8d8257'], m69: ['solid', '#7a7350'], afghanka: ['solid', '#a8996f'],
  klmk: ['blob', '#8d9868', ['#566536', '#6f7c48'], .35], strich: ['rain', '#a09f84', ['#4f5a3b']], czrain: ['rain', '#a59d77', ['#5f5c3a', '#4b5233']],
  plrain: ['rain', '#8f8d6b', ['#4b5033']], hu: ['blob', '#8a7d58', ['#4d4f31', '#6b5636'], .8], ro: ['solid', '#6c6a47'], bg: ['solid', '#5d5e3e'],
  bgcamo: ['splinter', '#6d6c4a', ['#4a4b30', '#7f6e4a']], moleskin: ['solid', '#5c5d45'], lizard: ['lizard', '#8c8b60', ['#4e5a34', '#6b5a3c']],
  dpm: ['blob', '#7d7852', ['#4a5530', '#5a4229', '#1e1c18'], .65], jigsaw: ['blob', '#7b7350', ['#4a5732', '#6d4e30', '#2b2a20'], 1.1],
  splinter: ['splinter', '#6f7a4b', ['#3c4a2f', '#2c2f22', '#8b8a5e']], snow: ['solid', '#e6e9e4'], israeli: ['solid', '#6b6a4c'],
  it: ['blob', '#6e6b47', ['#4b4a31', '#7b5f3c'], 1.3], blackpj: ['solid', '#1f2023'], black: ['solid', '#232427'], nk: ['solid', '#7d7350'],
  nva: ['solid', '#58603f'], pla: ['quilt', '#8b8259', ['#6f6846']], plaG: ['quilt', '#6f7a80', ['#58636a']], dungaree: ['solid', '#7d98be'], navy: ['solid', '#232c40'], navySU: ['solid', '#1c2029'],
  policeKR: ['solid', '#262c38'], vopo: ['solid', '#5d6a57'], depol: ['solid', '#53664c'], blackU: ['solid', '#1d1d20'],
  usband: ['solid', '#1b2240'], ukband: ['solid', '#b0161d'], suband: ['solid', '#4a5540'], ddband: ['solid', '#6b6f68'],
  civ1: ['solid', '#7a4a3a'], civ2: ['solid', '#3f5a7a'], civ3: ['solid', '#c9c2b0'], civ4: ['solid', '#5a6b4a'], civ5: ['solid', '#8a7a5a'], civ6: ['solid', '#a33a32'], civ7: ['solid', '#d8d4c8'], civ8: ['solid', '#e0c060'],
  jeans: ['solid', '#3a4660'], grayp: ['solid', '#4a4a4e'], brownp: ['solid', '#5b4a3a'], beige: ['solid', '#c2b48a'],
  af1: ['solid', '#9a8c74'], af2: ['solid', '#6f6a5c'], af3: ['solid', '#b3a88e'], af4: ['solid', '#5a5446'], af5: ['solid', '#8a7a62'],
  wetsuit: ['solid', '#1b1d20'], usbandP: ['solid', '#5577aa'], ukbandP: ['solid', '#161b2e'], coatG: ['solid', '#5b5a52'], coatB: ['solid', '#5a4636'], white: ['solid', '#e9e9e4'],
};
const UC = new Map();
function uniM(key) {
  if (key && key.isMaterial) return key;
  const p = U[key] || U.olive; if (UC.has(key)) return UC.get(key);
  let m; if (p[0] === 'solid') m = std(new THREE.Color(p[1]).getHex(), .92);
  else { m = std(0xffffff, .92, 0, {map: patTex(p[0], p[1], p[2], strHash(key) % 9973 + 1, p[3] ?? 1)}); m.userData.uvBox = [1.3, 1.3]; }
  UC.set(key, m); return m;
}

// ═════════ 병사: 자세 ═════════
const LEG = {
  port: [[-.1, .92, 0], [-.11, .5, -.07], [-.11, .1, -.05], [.1, .92, 0], [.11, .5, .05], [.11, .1, .09]],
  aim: [[-.1, .92, 0], [-.13, .5, -.1], [-.15, .1, -.18], [.1, .92, 0], [.13, .5, .08], [.16, .1, .15]],
  kneel: [[-.1, .52, .04], [-.12, .52, -.38], [-.12, .1, -.38], [.1, .52, .04], [.12, .08, .1], [.12, .1, .5]],
  prone: [[-.1, .92, 0], [-.14, .5, .03], [-.18, .1, .07], [.1, .92, 0], [.13, .5, .03], [.16, .1, .07]],
  run: [[-.1, .88, 0], [-.12, .55, -.28], [-.12, .12, -.32], [.1, .88, 0], [.12, .52, .16], [.12, .3, .45]],
  march: [[-.1, .92, 0], [-.11, .52, -.14], [-.11, .1, -.22], [.1, .92, 0], [.11, .5, .04], [.11, .1, .06]],
  att: [[-.08, .92, 0], [-.08, .5, 0], [-.08, .1, 0], [.08, .92, 0], [.08, .5, 0], [.08, .1, 0]],
  sit: [[-.1, .52, 0], [-.12, .5, -.45], [-.12, .1, -.45], [.1, .52, 0], [.12, .5, -.45], [.12, .1, -.45]],
  ride: [[-.12, .92, 0], [-.26, .66, -.26], [-.26, .3, -.18], [.12, .92, 0], [.26, .66, -.26], [.26, .3, -.18]],
  wide: [[-.1, .92, 0], [-.2, .5, -.02], [-.26, .1, -.02], [.1, .92, 0], [.2, .5, .02], [.26, .1, .02]],
};
const ARM = {
  port: [[-.26, 1.17, -.14], [-.12, 1.3, -.3], [.27, 1.16, -.02], [.14, 1.06, -.2]],
  aim: [[-.17, 1.2, -.32], [.03, 1.36, -.5], [.33, 1.25, -.1], [.12, 1.34, -.22]],
  shoulder: [[-.2, 1.25, -.3], [-.02, 1.42, -.42], [.3, 1.3, -.12], [.13, 1.42, -.2]],
  hip: [[-.24, 1.12, -.14], [-.06, 1.06, -.44], [.27, 1.1, -.04], [.12, 1.0, -.2]],
  bino: [[-.24, 1.38, -.2], [-.06, 1.6, -.2], [.24, 1.38, -.2], [.06, 1.6, -.2]],
  pistol: [[-.25, 1.15, .02], [-.26, .9, -.02], [.17, 1.38, -.3], [.08, 1.4, -.56]],
  prone: [[-.24, 1.55, -.12], [-.06, 1.92, -.1], [.24, 1.55, -.12], [.1, 1.66, -.05]],
  pbino: [[-.24, 1.55, -.1], [-.06, 1.8, -.06], [.24, 1.55, -.1], [.06, 1.8, -.06]],
  carry: [[-.26, 1.12, -.08], [-.12, 1.0, -.32], [.26, 1.12, -.08], [.12, 1.0, -.32]],
  crouch: [[-.25, 1.2, -.12], [-.1, 1.25, -.36], [.27, 1.2, -.12], [.13, 1.25, -.36]],
  point: [[-.25, 1.15, .02], [-.26, .9, -.02], [.26, 1.42, -.27], [.25, 1.45, -.56]],
  sky: [[-.25, 1.15, .02], [-.26, .9, -.02], [.27, 1.55, -.15], [.3, 1.85, -.35]],
  side: [[-.25, 1.15, 0], [-.26, .9, -.03], [.25, 1.15, 0], [.26, .9, -.03]],
  lift: [[-.25, 1.12, 0], [-.27, .86, -.04], [.25, 1.12, 0], [.27, .86, -.04]],
  sweep: [[-.22, 1.15, -.15], [-.06, 1.05, -.4], [.24, 1.15, -.12], [.1, 1.1, -.3]],
  pole: [[-.2, 1.42, -.18], [-.03, 1.62, -.22], [.22, 1.28, -.15], [.03, 1.36, -.22]],
  wave: [[-.25, 1.15, 0], [-.26, .9, -.05], [.24, 1.6, -.08], [.22, 1.92, -.12]],
  fist: [[-.25, 1.15, 0], [-.26, .9, -.05], [.24, 1.62, -.04], [.23, 1.98, -.06]],
  mouth: [[-.18, 1.38, -.24], [-.04, 1.56, -.33], [.18, 1.38, -.24], [.04, 1.58, -.31]],
  slide: [[-.18, 1.38, -.24], [-.04, 1.56, -.3], [.2, 1.42, -.34], [.1, 1.5, -.62]],
  hug: [[-.25, 1.2, -.15], [-.12, 1.34, -.3], [.25, 1.2, -.15], [.12, 1.24, -.32]],
  drum: [[-.25, 1.12, -.15], [-.1, 1.06, -.36], [.25, 1.12, -.15], [.1, 1.08, -.36]],
  mace: [[-.25, 1.15, 0], [-.26, .9, -.05], [.27, 1.38, -.12], [.24, 1.62, -.24]],
  conduct: [[-.24, 1.32, -.2], [-.2, 1.5, -.36], [.26, 1.38, -.2], [.2, 1.66, -.42]],
  reins: [[-.24, 1.12, -.2], [-.12, 1.02, -.42], [.24, 1.12, -.2], [.12, 1.02, -.42]],
  sabre: [[-.24, 1.12, -.2], [-.12, 1.02, -.42], [.28, 1.55, -.1], [.3, 1.9, -.2]],
  throw: [[-.22, 1.35, -.25], [-.15, 1.45, -.47], [.27, 1.55, .12], [.22, 1.85, .22]],
  paddle: [[-.25, 1.2, -.15], [.05, 1.38, -.25], [.27, 1.1, -.1], [.3, .95, -.28]],
  upaim: [[-.2, 1.3, -.28], [-.02, 1.6, -.38], [.3, 1.32, -.08], [.13, 1.47, -.14]],
  meg: [[-.25, 1.15, 0], [-.26, .9, -.05], [.22, 1.36, -.22], [.07, 1.56, -.25]],
  wheel: [[-.22, 1.15, -.2], [-.15, 1.15, -.42], [.22, 1.15, -.2], [.15, 1.15, -.42]],
  dig: [[-.22, 1.15, -.18], [-.05, 1.2, -.35], [.25, 1.05, -.1], [.1, .85, -.3]],
  tend: [[-.22, 1.1, -.25], [-.1, .85, -.45], [.22, 1.1, -.25], [.1, .85, -.45]],
  shield: [[-.26, 1.15, -.18], [-.14, 1.2, -.38], [.25, 1.15, 0], [.26, .92, -.06]],
  swing: [[-.25, 1.15, .1], [-.2, 1.0, .25], [.25, 1.15, -.12], [.18, 1.2, -.3]],
  shoulderUp: [[-.25, 1.15, 0], [-.26, .9, -.05], [.27, 1.3, .03], [.2, 1.55, -.02]],
};
/** 자세: low(내림), legs, arms, head 오프셋, kneelR(오른무릎 꿇음), prone/lie(눕힘), lean(앞 기울임) */
const POSE = {
  stand: {legs: 'port', arms: 'port'}, aim: {legs: 'aim', arms: 'aim', head: [.03, -.02, -.04]},
  kneel: {low: .4, legs: 'kneel', arms: 'aim', kneelR: 1, head: [.03, -.02, -.04]}, crouch: {low: .4, legs: 'kneel', arms: 'crouch', kneelR: 1, head: [0, -.03, -.05]},
  prone: {legs: 'prone', arms: 'prone', prone: 1, head: [0, -.03, .07]}, lie: {legs: 'prone', arms: 'side', lie: 1},
  run: {low: .04, legs: 'run', arms: 'port', lean: .2}, march: {legs: 'march', arms: 'side'}, att: {legs: 'att', arms: 'side'},
  sit: {low: .42, legs: 'sit', arms: 'carry'}, ride: {legs: 'ride', arms: 'reins'}, wide: {legs: 'wide', arms: 'side'},
};
const ARM_BY_W = new Set(['stand', 'aim', 'kneel', 'crouch', 'run', 'march', 'wide', 'att']);
/** 무기 종류 → 팔 프리셋 */
const WCAT = {
  binoculars: 'bino', pistol: 'pistol', rpg: 'shoulder', bazooka: 'shoulder', carlg: 'shoulder', law: 'shoulder', pzf: 'shoulder', rr57: 'shoulder',
  stinger: 'upaim', flamethrower: 'hip', detector: 'sweep', sign: 'pole', schellenbaum: 'pole', flagwave: 'wave', bugle: 'mouth', trumpet: 'mouth',
  trombone: 'slide', tuba: 'hug', snare: 'drum', bass: 'drum', mace: 'mace', baton: 'conduct', megaphone: 'meg', paddle: 'paddle', grenade: 'throw',
  sabre: 'sabre', shield: 'shield', hook: 'shoulderUp',
};
const TWO_HAND_CATS = new Set(['shoulder', 'upaim', 'hip', 'paddle']);
const GUN = {
  rifle: {st: 'blk', rec: .32, fore: 'blk', foreL: .28, bar: .22, mag: 'str', handle: 1},
  ak: {st: 'wood', rec: .32, fore: 'wood', foreL: .25, bar: .22, mag: 'cur'},
  aks: {st: 'skel', rec: .3, fore: 'wood', foreL: .2, bar: .18, mag: 'cur'},
  g3: {st: 'blk', rec: .36, fore: 'blk', foreL: .3, bar: .25, mag: 'str'},
  fal: {st: 'blk', rec: .36, fore: 'blk', foreL: .28, bar: .27, mag: 'str', handle: 1},
  galil: {st: 'skel', rec: .32, fore: 'blk', foreL: .24, bar: .22, mag: 'cur'},
  garand: {st: 'wood', rec: .3, fore: 'wood', foreL: .45, bar: .22},
  carbine: {st: 'wood', rec: .22, fore: 'wood', foreL: .3, bar: .12, mag: 'sm'},
  mosin: {st: 'wood', rec: .3, fore: 'wood', foreL: .55, bar: .22, bayo: 1},
  enfield: {st: 'wood', rec: .3, fore: 'wood', foreL: .55, bar: .08, mag: 'sm'},
  enfieldS: {st: 'wood', rec: .3, fore: 'wood', foreL: .55, bar: .08, mag: 'sm', scope: 1},
  svd: {st: 'skel', rec: .36, fore: 'wood', foreL: .3, bar: .42, mag: 'sm', scope: 1},
  sks: {st: 'wood', rec: .28, fore: 'wood', foreL: .4, bar: .15, bayo: 1},
  thompson: {st: 'wood', rec: .3, fore: 'wood', foreL: .12, bar: .18, mag: 'drum', vgrip: 1},
  ppsh: {st: 'wood', rec: .3, bar: .2, mag: 'drum', jacket: 1},
  mp5: {st: 'blk', rec: .28, fore: 'blk', foreL: .14, bar: .06, mag: 'cur'},
  uzi: {rec: .3, bar: .06, mag: 'grip'},
  bar: {st: 'wood', rec: .42, fore: 'wood', foreL: .25, bar: .35, mag: 'box', bipod: 1},
  m60: {st: 'blk', rec: .45, fore: 'blk', foreL: .2, bar: .4, mag: 'belt', bipod: 1, heavy: 1},
  pk: {st: 'skel', rec: .42, bar: .42, mag: 'box', bipod: 1, heavy: 1},
  mg3: {st: 'blk', rec: .45, bar: .4, mag: 'belt', bipod: 1, heavy: 1, jacket: 1},
  mag: {st: 'wood', rec: .45, bar: .42, mag: 'belt', bipod: 1, heavy: 1},
  rpk: {st: 'wood', rec: .32, fore: 'wood', foreL: .25, bar: .36, mag: 'cur', bipod: 1},
  dp: {st: 'wood', rec: .35, bar: .4, mag: 'pan', bipod: 1, jacket: 1},
  m79: {st: 'wood', rec: .2, fore: 'wood', foreL: .1, bar: .3, br: .022},
  ptrd: {st: 'wood', rec: .4, bar: 1.1, br: .014, bipod: 1, brake: 1},
};

// ═════════ 손에 드는 무기 (손잡이=원점, 앞=−z) ═════════
function longGun(b, g) {
  const st = g.st === 'wood' ? T.wood : T.gun, fr = g.fore === 'wood' ? T.wood : T.gun, rec = g.rec, rf = .12 - rec;
  if (g.st === 'skel') { seg(b, st, V(0, .04, .1), V(0, .0, .42), .012); seg(b, st, V(0, -.04, .12), V(0, -.07, .42), .012); bx(b, st, .04, .12, .03, [0, -.02, .43], 0, false); }
  else if (g.st) bx(b, st, .045, .1, .28, [0, -.01, .25], [.08, 0, 0]);
  bx(b, T.gun, .03, .09, .04, [0, -.05, .04], [-.3, 0, 0], false);
  bx(b, T.gun, g.heavy ? .07 : .05, g.heavy ? .11 : .085, rec, [0, .03, .12 - rec / 2]);
  let z = rf;
  if (g.fore) { bx(b, fr, .055, .07, g.foreL, [0, .025, z - g.foreL / 2]); z -= g.foreL; }
  if (g.jacket) cyl(b, T.gun, .024, .22, [0, .03, z - .11], [Z90, 0, 0], 8);
  const br = g.br || (g.heavy ? .014 : .01); cyl(b, T.gun, br, g.bar, [0, .03, z - g.bar / 2], [Z90, 0, 0], 6); const mz = z - g.bar;
  if (g.brake) cyl(b, T.gun, br * 2.4, .07, [0, .03, mz], [Z90, 0, 0], 8);
  if (g.bayo) bx(b, T.metal, .008, .02, .22, [0, .0, mz - .08], 0, false);
  bx(b, T.gun, .012, .04, .015, [0, .075, mz + .04], 0, false);
  const mp = rf + .08;
  switch (g.mag) {
    case 'str': bx(b, T.gun, .03, .15, .055, [0, -.07, mp], [.15, 0, 0], false); break;
    case 'cur': bx(b, T.gun, .03, .09, .06, [0, -.05, mp], [.25, 0, 0], false); bx(b, T.gun, .03, .08, .06, [0, -.12, mp - .04], [.6, 0, 0], false); break;
    case 'sm': bx(b, T.gun, .03, .06, .05, [0, -.03, mp], 0, false); break;
    case 'drum': cyl(b, T.gun, .07, .05, [0, -.06, mp], [0, 0, Z90], 16); break;
    case 'box': bx(b, T.od, .08, .1, .11, [.05, -.05, mp + .04]); break;
    case 'belt': bx(b, T.od, .08, .11, .13, [.07, -.05, mp + .05]); seg(b, T.brass, V(.03, 0, mp + .02), V(-.06, -.08, mp + .03), .012); break;
    case 'pan': cyl(b, T.gun, .12, .025, [0, .1, rf + .1], 0, 18); break;
    case 'grip': bx(b, T.gun, .028, .16, .04, [0, -.1, .04], [-.1, 0, 0], false); break;
  }
  if (g.handle) bx(b, T.gun, .02, .035, .14, [0, .1, .02], 0, false);
  if (g.scope) cyl(b, T.gun, .02, .2, [0, .1, rf + .12], [Z90, 0, 0], 10);
  if (g.vgrip) bx(b, T.wood, .03, .08, .03, [0, -.04, rf - .05], [.2, 0, 0], false);
  if (g.bipod) { const bz = mz + g.bar * .25; seg(b, T.gun, V(0, .02, bz), V(.07, -.18, bz - .04), .007); seg(b, T.gun, V(0, .02, bz), V(-.07, -.18, bz - .04), .007); }
}
function weapon(b, wt) {
  if (GUN[wt]) return longGun(b, GUN[wt]);
  const Zx = [Z90, 0, 0];
  switch (wt) {
    case 'famas': bx(b, T.gun, .055, .12, .62, [0, 0, .02]); bx(b, T.gun, .02, .04, .46, [0, .1, -.04], 0, false); bx(b, T.gun, .02, .06, .02, [0, .07, -.26], 0, false); cyl(b, T.gun, .01, .14, [0, .01, -.35], Zx, 6); bx(b, T.gun, .03, .12, .05, [0, -.08, .16], [.15, 0, 0], false); bx(b, T.gun, .03, .09, .04, [0, -.05, .0], [-.3, 0, 0], false); return;
    case 'rpg': cyl(b, T.dark, .04, 1.0, [0, .07, -.1], Zx, 10); cyl(b, T.wood, .045, .22, [0, .07, -.15], Zx, 10); b.add(latheG([[0, 0], [.06, 0], [.06, .12], [.04, .25], [0, .3]], 10), T.od, [0, .07, -.62], [-Z90, 0, 0]); bx(b, T.gun, .03, .09, .04, [0, 0, 0]); return;
    case 'bazooka': cyl(b, T.od, .045, 1.5, [0, .09, -.25], Zx, 12); b.add(frustG(.6, 12), T.od, [0, .09, .55], Zx, [.07, .12, .07]); bx(b, T.wood, .04, .1, .16, [0, .03, .25], 0, false); bx(b, T.gun, .03, .09, .04, [0, 0, 0]); bx(b, T.gun, .03, .09, .04, [0, 0, -.25]); return;
    case 'carlg': cyl(b, T.od, .055, 1.05, [0, .1, -.12], Zx, 12); b.add(frustG(.6, 12), T.dark, [0, .1, .45], Zx, [.085, .12, .085]); bx(b, T.dark, .04, .07, .08, [-.07, .17, -.2], 0, false); bx(b, T.gun, .03, .09, .04, [0, 0, 0]); bx(b, T.gun, .03, .09, .04, [0, 0, -.3]); return;
    case 'law': cyl(b, T.od, .035, .7, [0, .08, -.15], Zx, 10); bx(b, T.dark, .02, .05, .03, [0, .13, -.3], 0, false); bx(b, T.gun, .03, .06, .04, [0, .02, 0]); return;
    case 'pzf': cyl(b, T.od, .022, .8, [0, .06, -.1], Zx, 8); b.add(latheG([[0, 0], [.07, .04], [.075, .12], [.04, .22], [0, .25]], 10), T.od, [0, .06, -.5], [-Z90, 0, 0]); bx(b, T.dark, .02, .06, .01, [0, .11, -.35], 0, false); return;
    case 'rr57': cyl(b, T.od, .042, 1.55, [0, .1, -.3], Zx, 12); b.add(frustG(.6, 12), T.dark, [0, .1, .5], Zx, [.075, .12, .075]); seg(b, T.gun, V(0, .07, -.7), V(.06, -.12, -.72), .008); seg(b, T.gun, V(0, .07, -.7), V(-.06, -.12, -.72), .008); bx(b, T.gun, .03, .09, .04, [0, 0, 0]); return;
    case 'stinger': cyl(b, T.od, .04, 1.5, [0, .09, -.35], Zx, 12); bx(b, T.dark, .06, .14, .25, [0, -.01, -.05]); bx(b, T.dark, .14, .1, .02, [-.12, .14, -.3], 0, false); bx(b, T.dark, .03, .1, .1, [.07, .16, -.2], 0, false); return;
    case 'pistol': bx(b, T.gun, .03, .1, .045, [0, -.03, .01], [-.25, 0, 0], false); bx(b, T.gun, .032, .045, .19, [0, .035, -.05], 0, false); return;
    case 'shovel': cyl(b, T.wood, .016, .8, [0, 0, -.25], Zx, 6); bx(b, T.metal, .15, .015, .2, [0, 0, -.74], [.1, 0, 0], false); bx(b, T.wood, .1, .02, .02, [0, 0, .15], 0, false); return;
    case 'flamethrower': cyl(b, T.gun, .025, .85, [0, .02, -.3], Zx, 8); cyl(b, T.dark, .04, .12, [0, .02, -.75], Zx, 8); bx(b, T.gun, .03, .1, .04, [0, -.04, 0], 0, false); bx(b, T.gun, .03, .1, .04, [0, -.04, -.32], 0, false); return;
    case 'paddle': cyl(b, T.wood, .016, 1.3, [0, 0, .05], Zx, 6); bx(b, T.wood, .12, .02, .32, [0, 0, .82], 0, false); return;
  }
}

// ═════════ 머리 장비 ═════════
const HELM = {
  m1: [[0, -.02], [.13, -.02], [.15, -.04], [.158, -.035], [.15, -.025], [.142, .01], [.135, .065], [.11, .115], [.07, .145], [0, .155]],
  pasgt: [[0, -.03], [.14, -.03], [.162, -.06], [.17, -.055], [.162, -.01], [.155, .04], [.14, .09], [.11, .13], [.06, .155], [0, .162]],
  ssh68: [[0, -.02], [.13, -.02], [.15, -.06], [.165, -.06], [.16, -.04], [.145, .02], [.14, .08], [.12, .13], [.08, .16], [0, .17]],
  ssh40: [[0, -.02], [.13, -.02], [.15, -.045], [.16, -.045], [.152, -.02], [.145, .04], [.13, .1], [.1, .14], [.06, .16], [0, .165]],
  m56: [[0, 0], [.125, 0], [.15, -.07], [.185, -.1], [.19, -.09], [.16, -.04], [.145, .03], [.13, .09], [.1, .135], [.055, .158], [0, .163]],
  m37: [[0, -.02], [.13, -.02], [.16, -.03], [.168, -.025], [.155, .0], [.145, .05], [.125, .1], [.09, .135], [0, .148]],
  pith: [[0, -.04], [.19, -.045], [.2, -.035], [.16, -.01], [.135, .04], [.115, .1], [.075, .14], [.03, .155], [0, .157]],
  riot: [[0, -.06], [.14, -.07], [.158, -.03], [.155, .05], [.13, .11], [.08, .15], [0, .165]],
};
function headgear(b, type, h, o) {
  const hc = o.hatCol, hatM = o.hatM || M(hc ?? 0x55593c, .95, 0, {side: THREE.DoubleSide});
  const helmM = o.helmM ? dbl(o.helmM) : M(o.helmCol ?? 0x4d5636, .7, 0, {side: THREE.DoubleSide});
  const at = (dx, dy, dz) => [h.x + dx, h.y + dy, h.z + dz];
  const hair = () => sph(b, T.hair, .1, at(0, .02, .015), [.98, .9, 1]);
  const frontDecal = (mat, y = .07, s = .07) => b.add(planeG(), mat, at(0, y, -.158), [0, PI, 0], [s, s, 1]);
  switch (type) {
    case 'm1': case 'pasgt': case 'ssh68': case 'ssh40': case 'm56': case 'm37': case 'pith': case 'riot': case 'whitehelm': {
      const prof = type === 'whitehelm' ? 'm1' : type; const mat = type === 'whitehelm' ? M(0xf0efe8, .5, 0, {side: THREE.DoubleSide}) : type === 'riot' ? M(o.helmCol ?? 0xf2f2ee, .4, 0, {side: THREE.DoubleSide}) : type === 'pith' ? M(o.helmCol ?? 0x6f7148, .75, 0, {side: THREE.DoubleSide}) : helmM;
      b.add(gc('helm' + prof, () => latheG(HELM[prof], 18)), mat, at(0, .005, 0));
      if (o.net) sph(b, T.webUS, .152, at(0, .03, 0), [1, .78, 1]);
      if (type === 'riot') b.add(gc('visor', () => new THREE.CylinderGeometry(.165, .165, .17, 16, 1, true, PI * .7, PI * .6)), M(0x9ab0bd, .1, .3, {transparent: true, opacity: .45, side: THREE.DoubleSide}), at(0, -.06, 0));
      if (o.rc) { frontDecal(crossM(), .07, .075); for (const s of [-1, 1]) b.add(planeG(), crossM(), at(s * .152, .06, 0), [0, s * Z90, 0], [.07, .07, 1]); }
      else if (o.mark === 'warsaw' && type !== 'whitehelm') frontDecal(decalM('star', () => starTex()), .08, .07);
      else if (o.mark === 'nato') for (const s of [-1, 1]) b.add(planeG(), decalM('roundel', () => roundelTex()), at(s * .155, .06, 0), [0, s * Z90, 0], [.065, .065, 1]);
      if (o.foliage) for (let i = 0; i < 4; i++) { const a = i * 1.7; b.add(coneG(5), T.green2, at(Math.cos(a) * .1, .14, Math.sin(a) * .1), [Math.sin(a) * .4, 0, -Math.cos(a) * .4], [.03, .12, .03]); }
      if (type === 'm56' && o.band) b.add(cylG(18), o.band, at(0, -.03, 0), 0, [.168, .025, .168]);
      break; }
    case 'boonie': case 'panama':
      b.add(gc('boonC', () => latheG([[0, .03], [.118, .03], [.112, .1], [.09, .135], [0, .14]], 14)), hatM, at(0, .005, 0));
      b.add(gc('boonB' + type, () => latheG(type === 'panama' ? [[.1, 0], [.17, -.015], [.17, -.008], [.1, .012]] : [[.1, 0], [.2, -.03], [.2, -.022], [.1, .012]], 18)), hatM, at(0, .04, 0)); break;
    case 'beret': case 'bigberet': { const big = type === 'bigberet'; hair(); b.add(sphG(), o.hatM || M(hc ?? 0x5a1e22, .9), at(.025, .085, 0), [.1, 0, -.28], big ? [.16, .05, .15] : [.125, .045, .12]); sph(b, T.brass, .014, at(-.07, .07, -.07)); break; }
    case 'cap': case 'feldmutze': cyl(b, hatM, .108, .1, at(0, .07, 0), 0, 14); cyl(b, hatM, .112, .02, at(0, .125, -.005), 0, 14); bx(b, hatM, .15, .012, type === 'feldmutze' ? .05 : .08, at(0, .035, -.12), [-.2, 0, 0], false);
      if (o.star) sph(b, T.red, .016, at(0, .07, -.108)); break;
    case 'flatcap': b.add(sphG(), hatM, at(0, .07, -.01), 0, [.12, .06, .13]); bx(b, hatM, .14, .012, .07, at(0, .05, -.12), [-.15, 0, 0], false); break;
    case 'pilotka': hair(); b.add(sphG(), hatM, at(0, .085, 0), 0, [.085, .06, .13]); if (o.star !== false) sph(b, T.red, .014, at(0, .09, -.12)); break;
    case 'pile': sph(b, hatM, .118, at(0, .05, 0), [1, .95, 1]); for (const s of [-1, 1]) bx(b, hatM, .03, .11, .1, at(s * .11, -.03, .0), [0, 0, s * .1]); bx(b, hatM, .17, .05, .03, at(0, .1, -.11), [-.3, 0, 0]); if (o.star !== false) sph(b, T.red, .016, at(0, .1, -.13)); break;
    case 'ushanka': sph(b, hatM, .12, at(0, .06, 0), [1, .85, 1]); for (const s of [-1, 1]) bx(b, hatM, .03, .1, .1, at(s * .11, .0, 0)); if (o.star !== false) sph(b, T.red, .016, at(0, .08, -.12)); break;
    case 'kubanka': cyl(b, M(0x2a2420, .98), .112, .12, at(0, .08, 0), 0, 14); cyl(b, T.red, .105, .01, at(0, .145, 0), 0, 14); if (o.star !== false) sph(b, T.red, .016, at(0, .09, -.113)); break;
    case 'peaked': { const crown = o.hatM || M(hc ?? 0x3e4a38, .85), band = o.band || T.red;
      cyl(b, band, .107, .055, at(0, .06, 0), 0, 16); b.add(frustG(1.3, 18), crown, at(0, .11, 0), 0, [.105, .05, .105]); cyl(b, crown, .14, .02, at(0, .14, -.01), 0, 18);
      bx(b, T.black, .17, .012, .08, at(0, .035, -.12), [-.25, 0, 0], false); sph(b, o.badge || T.brass, .018, at(0, .07, -.11)); break; }
    case 'sailorUS': cyl(b, T.white, .1, .07, at(0, .07, 0), 0, 14); b.add(torusG(.11, .02), T.white, at(0, .1, 0), [Z90, 0, 0]); break;
    case 'sailorSU': cyl(b, T.black, .105, .05, at(0, .065, 0), 0, 16); cyl(b, M(o.hatCol ?? 0xf2f2ee, .7), .135, .03, at(0, .105, 0), 0, 18); for (const s of [-1, 1]) bx(b, T.black, .02, .14, .008, at(s * .025, -.0, .12), [-.2, 0, s * .1], false); break;
    case 'conical': b.add(coneG(16), T.straw, at(0, .12, 0), 0, [.27, .13, .27]); break;
    case 'turban': sph(b, o.hatM || M(hc ?? 0xd8d0bc, .95), .122, at(0, .075, 0), [1.05, .62, 1.05]); break;
    case 'pakol': b.add(torusG(.095, .035), hatM, at(0, .075, 0), [Z90, 0, 0]); cyl(b, hatM, .115, .04, at(0, .1, 0), 0, 14); break;
    case 'bearskin': sph(b, M(0x111111, 1), .15, at(0, .2, .0), [1, 1.85, 1.05]); bx(b, T.brass, .01, .01, .01, at(0, 0, 0)); break;
    case 'alpino': b.add(frustG(.75, 14), hatM, at(0, .1, 0), 0, [.115, .1, .115]); b.add(gc('alpB', () => latheG([[.1, .0], [.18, -.02], [.18, -.01], [.1, .015]], 18)), hatM, at(0, .05, 0), [-.12, 0, 0]);
      b.add(boxG(), T.black, at(-.12, .16, .03), [0, 0, .5], [.012, .22, .03]); break;
    case 'balaclava': sph(b, M(0x151515, .95), .106, at(0, .0, .0)); bx(b, M(o.skinHex ?? SKIN[0], .7), .1, .03, .02, at(0, .02, -.1), 0, false); break;
    case 'gasmask': sph(b, M(0x151515, .95), .106, at(0, .01, 0)); sph(b, M(0x2a2a2a, .7), .07, at(0, -.03, -.07), [1, .9, .8]); cyl(b, T.dark, .035, .05, at(.03, -.06, -.13), [Z90, 0, -.4], 10);
      for (const s of [-1, 1]) cyl(b, T.glass, .025, .02, at(s * .04, .02, -.098), [Z90, 0, 0], 10); break;
    case 'headband': hair(); b.add(torusG(.1, .014), o.hatM || M(hc ?? 0xeeeeee, .8), at(0, .05, 0), [Z90, 0, 0]); break;
    case 'hood': sph(b, o.hatM || uniM(o.uni), .12, at(0, .01, .03), [1, 1.05, 1]); break;
    case 'beanie': sph(b, hatM, .107, at(0, .04, .0), [1, .9, 1]); break;
    default: hair();
  }
}

// ═════════ 병사 1명 ═════════
/**
 * addSoldier(b, o) — 미터 단위, 키 ≈1.75, 앞 −z.
 *  o: pose, weapon, arms, at[x,y,z], yaw, uni, pants, helm, helmCol, helmM, hatCol, hatM, skin, gear('us'|'su'|'black'|'tan'), web(bool),
 *     pack('nato'|'su'|'ruck'|'radio'|'medic'|'rope'|'skis'|'tubes'|'bedroll'|'none'), bag('medic'|'satchel'), vest('flak'|'armor'|'bomb'|'chest'|'life'),
 *     coat(아래끝 y), beard, paint, rc, mark('nato'|'warsaw'), arm(완장 Material), epaulet(Material), item('box'|'shell'|'mine'|'charge'|'can'|'rocket'|'plank'|'drum'),
 *     sling(무기 종류: 등에 멤), skis, text(sign 글자), flagKind, carryUp(총 세워 듦), scale
 */
function addSoldier(b, o) {
  const P = {...(POSE[o.pose] || POSE.stand)};
  const wt = o.weapon || null, cat = WCAT[wt] || (wt ? 'gun' : null);
  let armsK = o.arms || P.arms;
  if (!o.arms && ARM_BY_W.has(o.pose || 'stand')) {
    if (cat && cat !== 'gun') armsK = cat === 'pole' && wt === 'schellenbaum' ? 'pole' : cat;
    else if (cat === 'gun' && GUN[wt]?.heavy && (o.pose === 'stand' || o.pose === 'run' || !o.pose)) armsK = 'hip';
    if (o.carryUp) armsK = 'shoulderUp';
  }
  if (o.pose === 'prone' && (cat === 'shoulder' || cat === 'gun')) armsK = 'prone';
  if (o.pose === 'prone' && cat === 'bino') armsK = 'pbino';
  const gear = o.gear || 'us', web = WEB[gear] || T.webUS, packM = PACK[gear] || T.canvasUS;
  const top = uniM(o.uni), pants = o.pants ? uniM(o.pants) : top;
  const skinHex = o.skin ?? SKIN[0], skin = o.paint ? M(0x4a5a34, .8) : M(skinHex, .7);
  const Mtx = mat4(o.at || [0, 0, 0], [0, o.yaw || 0, 0], o.scale || 1);
  const body = () => {
    const dy = -(P.low || 0), up = a => V(a[0], a[1] + dy, a[2]);
    const lg = LEG[P.legs].map(a => V(...a));
    for (let s = 0; s < 2; s++) {
      const hp = lg[s * 3], kn = lg[s * 3 + 1], an = lg[s * 3 + 2]; seg(b, pants, hp, kn, .078); seg(b, pants, kn, an, .064);
      const kf = P.kneelR && s === 1; bx(b, o.bootM || T.boot, .11, .09, .27, [an.x, an.y - (kf ? .02 : .045), an.z + (kf ? -.02 : -.06)], [kf ? -.9 : 0, 0, 0]);
      if (o.skis && !P.prone && !P.low) { bx(b, M(0x7a5a3a, .7), .08, .02, 1.7, [an.x, an.y - .1, an.z - .1], 0, false); bx(b, M(0x7a5a3a, .7), .08, .02, .15, [an.x, an.y - .07, an.z - .98], [.5, 0, 0], false); }
    }
    const pel = V(0, .95 + dy, P.low ? .04 : 0); bx(b, pants, .32, .2, .22, [pel.x, pel.y, pel.z]);
    if (o.coat && !P.low && !P.prone && !P.lie && o.pose !== 'ride') { const h = pel.y + .1 - o.coat; b.add(frustG(.72, 14), top, [0, pel.y + .1 - h / 2, pel.z + .01], 0, [.25, h, .19]); }
    const upper = () => {
      const ch = V(0, 1.24 + dy, 0); b.add(gc('torso', () => new THREE.CapsuleGeometry(.15, .26, 4, 12)), top, [ch.x, ch.y, ch.z], 0, [1.25, 1, .78]);
      // 조끼
      if (o.vest === 'flak' || o.vest === 'armor') { const vm = o.vest === 'armor' ? M(0x5a6040, .9) : M(0x4f5535, .9); b.add(gc('torso', () => null), vm, [0, 1.22 + dy, 0], 0, [1.36, .82, .9]); bx(b, vm, .26, .05, .05, [0, 1.47 + dy, .02], 0); if (o.vest === 'armor') bx(b, vm, .28, .3, .03, [0, 1.25 + dy, -.15]); }
      else if (o.vest === 'chest') { bx(b, M(0x7a7048, .9), .3, .14, .06, [0, 1.13 + dy, -.13]); for (const s of [-1, 0, 1]) bx(b, M(0x6e653f, .9), .08, .1, .03, [s * .09, 1.13 + dy, -.17]); seg(b, M(0x7a7048, .9), V(-.12, 1.2 + dy, -.13), V(.12, 1.45 + dy, .0), .015); }
      else if (o.vest === 'bomb') { const vm = M(0x6b5a3e, .9); b.add(gc('torso', () => null), vm, [0, 1.2 + dy, 0], 0, [1.33, .7, .86]); for (let i = 0; i < 6; i++) { const a = -1.2 + i * .48; cyl(b, M(0x8a7a52, .8), .025, .16, [Math.sin(a) * .2, 1.18 + dy, -Math.cos(a) * .135], 0, 8); } seg(b, T.red, V(-.15, 1.28 + dy, -.13), V(.15, 1.28 + dy, -.13), .006); }
      else if (o.vest === 'life') { b.add(gc('torso', () => null), T.lifering, [0, 1.26 + dy, 0], 0, [1.35, .75, .88]); }
      // 머리
      const hd = P.head || [0, 0, 0], head = V(hd[0], 1.63 + dy + hd[1], hd[2]);
      cyl(b, skin, .05, .12, [head.x * .5, 1.51 + dy, head.z * .5], 0, 8); sph(b, skin, .1, [head.x, head.y, head.z], [.92, 1.05, 1]);
      if (o.beard) sph(b, M(o.beardCol ?? 0x2a2018, .95), .075, [head.x, head.y - .06, head.z - .045], [1, .9, .8]);
      if (o.scarf) b.add(torusG(.07, .03), M(o.scarf, .9), [head.x * .5, 1.48 + dy, head.z * .5], [Z90, 0, 0]);
      headgear(b, o.helm || 'none', head, {...o, skinHex});
      // 장구
      const by = pel.y + .07;
      if (o.web !== false) { b.add(cylG(16), web, [0, by, pel.z], 0, [.2, .07, .15]); for (const s of [-1, 1]) { bx(b, web, .08, .09, .05, [s * .1, by, pel.z - .15]); seg(b, web, V(s * .1, by + .03, -.12), V(s * .12, 1.43 + dy, -.05), .018); seg(b, web, V(s * .1, by + .03, .12), V(s * .12, 1.43 + dy, .05), .018); } cyl(b, T.od, .045, .14, [.21, by - .05, pel.z + .06], 0, 10); }
      const pk = o.pack ?? (o.web === false ? 'none' : gear === 'su' ? 'su' : 'nato');
      if (wt === 'flamethrower') { for (const s of [-1, 1]) cyl(b, T.od, .075, .5, [s * .085, 1.22 + dy, .22], 0, 12); sph(b, T.metal, .06, [0, 1.25 + dy, .3]); seg(b, T.dark, V(.08, .98 + dy, .2), V(.16, 1.0 + dy, -.15), .02); }
      else if (pk === 'nato') { bx(b, packM, .3, .3, .14, [0, 1.27 + dy, .19]); cyl(b, packM, .055, .34, [0, 1.46 + dy, .2], [0, 0, Z90], 10); }
      else if (pk === 'su') { bx(b, packM, .26, .26, .1, [0, 1.25 + dy, .17]); }
      else if (pk === 'ruck' || pk === 'rope' || pk === 'skis' || pk === 'tubes') { bx(b, packM, .34, .46, .2, [0, 1.25 + dy, .23]); cyl(b, packM, .06, .36, [0, 1.52 + dy, .22], [0, 0, Z90], 10);
        if (pk === 'rope') b.add(torusG(.12, .025), M(0xb59a5a, .9), [0, 1.25 + dy, .35], [0, 0, 0]);
        if (pk === 'skis') for (const s of [-1, 1]) bx(b, M(0x7a5a3a, .7), .06, 1.7, .02, [s * .12, 1.35 + dy, .35], [0, 0, s * .05], false);
        if (pk === 'tubes') for (const s of [-1, 1]) cyl(b, T.od, .07, .8, [s * .1, 1.3 + dy, .38], 0, 10); }
      else if (pk === 'radio') { bx(b, M(0x434a30, .7, .2), .3, .36, .16, [0, 1.25 + dy, .2]); cyl(b, T.black, .006, 1.3, [.12, 1.95 + dy, .23], [.12, 0, 0], 5); cyl(b, T.black, .02, .06, [.12, 1.45 + dy, .2], 0, 6); }
      else if (pk === 'medic') { bx(b, packM, .3, .3, .15, [0, 1.27 + dy, .19]); b.add(planeG(), crossM(), [0, 1.3 + dy, .267], 0, [.12, .12, 1]); }
      else if (pk === 'bedroll') { seg(b, M(o.rollCol ?? 0x8a7a62, .95), V(-.18, 1.0 + dy, -.1), V(.18, 1.45 + dy, .02), .06); seg(b, M(o.rollCol ?? 0x8a7a62, .95), V(-.18, 1.0 + dy, .1), V(.18, 1.45 + dy, -.0), .06); }
      if (o.bag === 'medic') { bx(b, M(0x6b6a4a, .9), .1, .18, .22, [-.2, pel.y - .02, pel.z]); b.add(planeG(), crossM(), [-.252, pel.y, pel.z], [0, -Z90, 0], [.1, .1, 1]); seg(b, web, V(-.2, pel.y + .08, 0), V(.14, 1.45 + dy, 0), .012); }
      else if (o.bag === 'satchel') { bx(b, M(0x6e6040, .9), .1, .16, .24, [.2, pel.y - .02, pel.z], 0); seg(b, M(0x6e6040, .9), V(.2, pel.y + .08, 0), V(-.14, 1.45 + dy, 0), .012); }
      // 팔
      const sh = [V(-.2, 1.42 + dy, 0), V(.2, 1.42 + dy, 0)], A = ARM[armsK].map(up);
      if (!o.noArms) for (let s = 0; s < 2; s++) { seg(b, top, sh[s], A[s * 2], .056); seg(b, top, A[s * 2], A[s * 2 + 1], .047); sph(b, skin, .045, [A[s * 2 + 1].x, A[s * 2 + 1].y, A[s * 2 + 1].z]);
        if (o.epaulet) bx(b, o.epaulet, .1, .04, .12, [sh[s].x * 1.05, sh[s].y + .04, 0]); }
      if (o.arm && !o.noArms) { const a0 = sh[0].clone().lerp(A[0], .35), a1 = sh[0].clone().lerp(A[0], .6); seg(b, o.arm, a0, a1, .062); }
      const hR = A[3], hL = A[1];
      hold(b, wt, cat, armsK, hR, hL, head, o);
      if (o.sling && !(cat === 'gun' || TWO_HAND_CATS.has(cat))) b.tf(new THREE.Matrix4().compose(V(0, 1.2 + dy, .2), new THREE.Quaternion().setFromUnitVectors(V(0, 0, -1), V(-.5, .85, 0).normalize()), V(1, 1, 1)), () => weapon(b, o.sling));
      const item = o.item;
      if (item) { const m = hR.clone().add(hL).multiplyScalar(.5);
        if (item === 'shell') b.add(gc('shell', () => latheG([[0, 0], [.075, 0], [.075, .42], [.065, .5], [.035, .64], [0, .68]], 14)), T.brass, [m.x - .34, m.y, m.z], [0, 0, -Z90]);
        else if (item === 'box') bx(b, T.wood, .5, .22, .3, [m.x, m.y, m.z - .04]);
        else if (item === 'can') bx(b, T.od, .3, .18, .12, [m.x, m.y - .02, m.z - .02]);
        else if (item === 'mine') cyl(b, T.od, .15, .08, [m.x, m.y, m.z - .06], 0, 16);
        else if (item === 'charge') { bx(b, M(0x6b5a3e, .9), .32, .16, .18, [m.x, m.y, m.z - .06]); bx(b, T.black, .33, .03, .19, [m.x, m.y, m.z - .06], 0, false); }
        else if (item === 'rocket') { cyl(b, T.od, .05, .7, [m.x, m.y, m.z - .04], [0, 0, Z90], 10); b.add(coneG(10), T.od, [m.x - .45, m.y, m.z - .04], [0, 0, Z90], [.05, .2, .05]); }
        else if (item === 'drum') cyl(b, M(0x4b5a32, .6, .3), .2, .55, [m.x, m.y, m.z - .1], 0, 14);
        else if (item === 'plank') bx(b, M(0x8a6a44, .85), .2, .05, 2.2, [.22, 1.5 + dy, .0], 0, false);
        else if (item === 'wire') cyl(b, T.metal, .14, .2, [m.x, m.y, m.z - .05], [0, 0, Z90], 12);
        else if (item === 'clip') bx(b, M(0x7a5a3a, .8), .18, .02, .25, [m.x, m.y, m.z - .03], [-.8, 0, 0], false); }
    };
    if (P.lean) b.tf(pivotRx(pel, -P.lean), upper); else upper();
  };
  b.tf(Mtx, () => { if (P.prone) b.tf(mat4([0, .13, .85], [-Z90, 0, 0]), body); else if (P.lie) b.tf(mat4([0, .14, -.85], [Z90, 0, 0]), body); else body(); });
  return b;
}
/** 손에 든 것 그리기 */
function hold(b, wt, cat, armsK, hR, hL, head, o) {
  if (!wt) return;
  const orient = (from, to, fn) => { const d = to.clone().sub(from).normalize(); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, -1), d); b.tf(new THREE.Matrix4().compose(from, q, V(1, 1, 1)), fn); };
  if (o.carryUp && (cat === 'gun')) { b.tf(new THREE.Matrix4().compose(hR, new THREE.Quaternion().setFromUnitVectors(V(0, 0, -1), V(0, 1, .08).normalize()), V(1, 1, 1)), () => weapon(b, wt)); return; }
  if (cat === 'gun' || TWO_HAND_CATS.has(cat)) {
    if (wt === 'shovel' && armsK === 'dig') { orient(hL, hR, () => weapon(b, wt)); return; }
    if (armsK === 'side' || armsK === 'lift' || armsK === 'tend' || armsK === 'wheel' || armsK === 'reins' || armsK === 'carry') { b.tf(new THREE.Matrix4().compose(V(0, 1.2 + (hR.y - 1.06), .2), new THREE.Quaternion().setFromUnitVectors(V(0, 0, -1), V(-.5, .85, 0).normalize()), V(1, 1, 1)), () => weapon(b, GUN[wt] ? wt : 'rifle')); return; }
    orient(hR, hL, () => weapon(b, wt)); return;
  }
  switch (cat) {
    case 'pistol': b.tf(mat4([hR.x, hR.y, hR.z], [0, .1, 0]), () => weapon(b, 'pistol')); return;
    case 'bino': { const m = hR.clone().add(hL).multiplyScalar(.5); const pr = armsK === 'pbino'; for (const s of [-1, 1]) cyl(b, T.gun, .028, .13, [m.x + s * .04, m.y + (pr ? .05 : .01), m.z - .02], pr ? [0, 0, 0] : [Z90, 0, 0], 10); return; }
    case 'sweep': { const tip = V(hR.x * .3, hR.y - 1.0, hR.z - .75); rod(b, T.metal, hR, tip, .012, 6); cyl(b, T.dark, .14, .03, [tip.x, tip.y + .02, tip.z - .05], 0, 16); bx(b, T.od, .06, .08, .12, [hR.x, hR.y - .05, hR.z + .1]); return; }
    case 'pole': { const d = hL.clone().sub(hR).normalize(), a = hR.clone().addScaledVector(d, -.35), c = hR.clone().addScaledVector(d, 1.3); rod(b, T.wood, a, c, .018, 6);
      if (wt === 'sign') b.add(planeG(), signM(o.text || '평화', o.signBg || '#f4f1e6', o.signFg || '#b31b1b'), [c.x, c.y - .1, c.z - .02], [0, PI, 0], [.62, .46, 1]);
      else { b.add(torusG(.2, .015, PI), T.brass, [c.x, c.y - .2, c.z], [0, 0, PI]); for (let i = 0; i < 5; i++) { const a2 = PI + i * PI / 4; sph(b, T.brass, .035, [c.x + Math.cos(a2) * .2, c.y - .2 + Math.sin(a2) * .2 - .05, c.z]); } b.add(coneG(10), T.brass, [c.x, c.y + .08, c.z], 0, [.05, .16, .05]); for (const s of [-1, 1]) seg(b, T.red, V(c.x + s * .2, c.y - .25, c.z), V(c.x + s * .22, c.y - .6, c.z), .025); }
      return; }
    case 'wave': { const a = hR.clone().add(V(0, -.35, .04)), c = hR.clone().add(V(-.15, 1.15, -.05)); rod(b, T.wood, a, c, .016, 6); b.add(planeG(), flagMat(o.flagKind || 'red'), [c.x + .36, c.y - .2, c.z], 0, [.7, .44, 1]); return; }
    case 'mouth': { const s0 = V(head.x, head.y - .06, head.z - .1); rod(b, T.brass, s0, s0.clone().add(V(0, -.04, -.32)), .012); b.add(coneG(12), T.brass, [s0.x, s0.y - .045, s0.z - .38], [-Z90, 0, 0], [.05, .1, .05]); bx(b, T.brass, .03, .05, .07, [s0.x, s0.y - .06, s0.z - .18], 0, false); return; }
    case 'slide': { const s0 = V(head.x, head.y - .06, head.z - .1); rod(b, T.brass, s0, s0.clone().add(V(0, 0, -.62)), .011); rod(b, T.brass, s0.clone().add(V(0, -.08, -.2)), s0.clone().add(V(0, -.08, -.75)), .011); b.add(coneG(14), T.brass, [s0.x - .04, s0.y + .02, s0.z - .5], [-Z90, 0, 0], [.08, .16, .08]); return; }
    case 'hug': { b.add(torusG(.3, .035), T.brass, [0, 1.25 + (hR.y - 1.24), -.02], [Z90 * .7, 0, .3]); b.add(gc('tubaBell', () => latheG([[.06, 0], [.08, .15], [.14, .3], [.28, .38], [.29, .4]], 18)), T.brass, [-.18, 1.75 + (hR.y - 1.24), -.05], [-1.2, 0, 0]); return; }
    case 'drum': { const yy = hR.y - .05; if (wt === 'bass') { cyl(b, T.white, .32, .26, [0, yy + .08, -.38], [0, 0, Z90], 20); for (const s of [-1, 1]) cyl(b, T.red, .33, .03, [s * .13, yy + .08, -.38], [0, 0, Z90], 20); }
      else { cyl(b, T.white, .18, .14, [-.05, yy - .1, -.36], 0, 18); cyl(b, T.red, .185, .03, [-.05, yy - .03, -.36], 0, 18); }
      for (const h of [hR, hL]) rod(b, T.wood, h, h.clone().add(V(0, -.04, -.3)), .008, 5); return; }
    case 'mace': { const d = V(.05, 1, -.35).normalize(); rod(b, M(0x3a2a1a, .6), hR.clone().addScaledVector(d, -.6), hR.clone().addScaledVector(d, .7), .015, 6); sph(b, T.brass, .06, hR.clone().addScaledVector(d, .74).toArray()); return; }
    case 'conduct': rod(b, T.white, hR, hR.clone().add(V(-.05, .15, -.28)), .006, 5); return;
    case 'meg': { b.add(coneG(12), T.white, [hR.x - .05, hR.y + .02, hR.z - .22], [Z90, 0, 0], [.09, .3, .09]); return; }
    case 'throw': cyl(b, T.wood, .015, .25, hR.toArray(), [.4, 0, 0], 6); cyl(b, T.od, .035, .1, [hR.x, hR.y + .14, hR.z + .05], [.4, 0, 0], 10); return;
    case 'sabre': rod(b, T.silver, hR, hR.clone().add(V(.02, .8, -.25)), .01, 4); bx(b, T.brass, .1, .015, .02, hR.toArray(), 0, false); return;
    case 'shield': { bx(b, M(0xbfd0d8, .2, .1, {transparent: true, opacity: .6}), .55, .9, .03, [hL.x - .02, hL.y - .2, hL.z - .06], 0, false); rod(b, T.black, hR, hR.clone().add(V(0, -.05, -.45)), .015, 6); return; }
    case 'shoulderUp': { rod(b, T.wood, hR.clone().add(V(0, -.2, 0)), hR.clone().add(V(0, 1.6, .05)), .014, 6); b.add(torusG(.12, .012, PI * 1.4), T.metal, [hR.x, hR.y + 1.6, hR.z], [0, Z90, 0]); return; }
  }
}

// ═════════ 소품 ═════════
function jitterGeo(g, amt, seed) { g = g.index ? g.toNonIndexed() : g.clone(); const p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const h = Math.sin(Math.round(v.x * 1e3) * 12.9898 + Math.round(v.y * 1e3) * 78.233 + Math.round(v.z * 1e3) * 37.719 + seed) * 43758.5453; v.multiplyScalar(1 + ((h - Math.floor(h)) - .5) * amt); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
const rockG = seed => gc('rock' + seed, () => jitterGeo(new THREE.IcosahedronGeometry(1, 1), .45, seed));
function rock(b, p, s, seed = 1, mat = T.rock) { b.add(rockG(seed % 4), mat, p, [0, seed, 0], s); }
function groundPatch(b, mat, rx, rz, y = .006) { b.add(discG(), mat, [0, y, 0], [-Z90, 0, 0], [rx, rz, 1]); }
function flagOn(b, base, h, kind, w = .62) { cyl(b, T.wood, .025, h, [base.x, base.y + h / 2, base.z], 0, 6); sph(b, T.brass, .04, [base.x, base.y + h + .02, base.z]); b.add(planeG(), flagMat(kind), [base.x + w / 2 + .02, base.y + h - w * .33, base.z], 0, [w, w * .62, 1]); }
function sandbagsArc(b, r, a0, a1, layers = 2, seed = 3) { const R = rng(seed); const bag = M(0xa3916a, .97); for (let l = 0; l < layers; l++) { const n = Math.max(2, Math.round((a1 - a0) * r / .5)); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * (i + (l % 2) * .5) / n; if (a > a1) continue; bx(b, bag, .5, .2, .3, [Math.sin(a) * r, .1 + l * .19, -Math.cos(a) * r], [0, -a + (R() - .5) * .15, 0]); } } }
function sandbagsLine(b, len, layers = 2, seed = 4) { const R = rng(seed); const bag = M(0xa3916a, .97); for (let l = 0; l < layers; l++) for (let x = -len / 2 + (l % 2) * .25; x <= len / 2; x += .5) bx(b, bag, .5, .2, .3, [x, .1 + l * .19, (R() - .5) * .05], [0, (R() - .5) * .2, 0]); }
function crate(b, p, s = [.62, .4, .42], yaw = 0, mat = T.wood) { bx(b, mat, s[0], s[1], s[2], p, [0, yaw, 0]); bx(b, T.dark, s[0] * 1.01, s[1] * .15, s[2] * 1.01, p, [0, yaw, 0], false); }
function bush(b, p, s = 1, seed = 1) { const R = rng(seed); for (let i = 0; i < 6; i++) sph(b, i % 2 ? T.green : T.green2, (.25 + R() * .2) * s, [p[0] + (R() - .5) * .6 * s, (.25 + R() * .3) * s, p[2] + (R() - .5) * .6 * s], [1, .8, 1]); }
function grass(b, p, n = 8, seed = 2, h = .4) { const R = rng(seed); for (let i = 0; i < n; i++) b.add(coneG(4), i % 2 ? T.green2 : M(0x7a8a4a, .9), [p[0] + (R() - .5) * .8, h / 2, p[2] + (R() - .5) * .8], [(R() - .5) * .4, 0, (R() - .5) * .4], [.04, h * (.6 + R() * .6), .04]); }
function wireCoil(b, len) { const m = T.metal; for (let x = -len / 2; x <= len / 2; x += .14) b.add(torusG(.32, .008), m, [x, .32, 0], [0, Z90 + .25, 0]); for (let x = -len / 2; x <= len / 2 + .01; x += len / 3) cyl(b, T.dark, .02, .75, [x, .37, 0], 0, 5); }
function wheelAt(b, p, r, w = .18, axis = 'x', hub = T.dark) { const rot = axis === 'x' ? [0, Z90, 0] : [0, 0, 0]; b.add(torusG(r * .8, r * .22), T.rubber, p, rot); cyl(b, hub, r * .62, w * .7, p, axis === 'x' ? [0, 0, Z90] : [Z90, 0, 0], 14); }
function stretcher(b, y = .15, legs = true, len = 2.1) {
  for (const s of [-1, 1]) cyl(b, T.wood, .02, len, [s * .27, y, 0], [Z90, 0, 0], 6);
  bx(b, M(0x6b6a4a, .95), .52, .02, 1.75, [0, y, 0], 0, false);
  if (legs) for (const s of [-1, 1]) for (const z of [-.75, .75]) cyl(b, T.metal, .012, y, [s * .27, y / 2, z], 0, 4);
}
const PROP = {
  sandbags: (b, p) => p.r ? sandbagsArc(b, p.r, p.a0 ?? -.8, p.a1 ?? .8, p.layers ?? 2) : sandbagsLine(b, p.len ?? 2, p.layers ?? 2),
  crates: (b, p) => { const L = p.list || [[0, 0, 0], [.66, 0, .05], [.3, .42, .02]]; for (const [x, y, z, yaw] of L) crate(b, [x, y + .2, z], undefined, yaw || 0, p.mat); if (p.star) b.add(planeG(), decalM('roundel', () => roundelTex()), [0, .22, -.215], [0, PI, 0], [.22, .22, 1]); },
  cans: (b, p) => { for (let i = 0; i < (p.n || 3); i++) bx(b, T.od, .3, .2, .12, [i * .16 - .16, .1, (i % 2) * .15], [0, i * .3, 0]); },
  drums: (b, p) => { const cols = [0x4b5a32, 0x5a4a32, 0x3e4a2b]; for (let i = 0; i < (p.n || 3); i++) cyl(b, M(cols[i % 3], .6, .3), .29, .88, [(i % 2) * .6, .44, (i >> 1) * .6], 0, 14); },
  cart: (b) => { bx(b, T.wood, .9, .3, 1.3, [0, .55, 0]); for (const s of [-1, 1]) wheelAt(b, [s * .52, .35, .1], .35, .12); for (const s of [-1, 1]) cyl(b, T.wood, .02, 1.0, [s * .3, .55, -1.1], [Z90, 0, 0], 6); crate(b, [0, .9, .2], [.6, .4, .5]); crate(b, [.05, 1.3, .25], [.5, .35, .45]); },
  wire: (b, p) => wireCoil(b, p.len ?? 2.4),
  planks: (b, p) => { for (let i = 0; i < (p.n || 5); i++) bx(b, M(0x8a6a44, .85), .25, .05, 2.2, [(i % 3) * .27, .03 + Math.floor(i / 3) * .055, 0], 0, false); },
  mines: (b, p) => { for (let i = 0; i < (p.n || 4); i++) cyl(b, T.od, .15, .08, [i * .55 - .8, .04, (i % 2) * .2], 0, 16); crate(b, [1.4, .2, -.1], [.6, .35, .4], .3, M(0x4b5a32, .8)); },
  tape: (b, p) => { const n = p.n || 4, len = p.len || 3; for (let i = 0; i < n; i++) { const x = -len / 2 + i * len / (n - 1); cyl(b, T.wood, .02, .6, [x, .3, 0], 0, 5); if (i) bx(b, i % 2 ? T.white : T.red, len / (n - 1), .03, .005, [x - len / (n - 1) / 2, .52, 0], 0, false); b.add(coneG(3), T.red, [x, .66, 0], [0, 0, PI], [.08, .12, .02]); } },
  punji: (b) => { groundPatch(b, M(0x2c241a, .98), .7, .55, .008); const R = rng(5); for (let i = 0; i < 14; i++) b.add(coneG(4), M(0x9c8a5a, .9), [(R() - .5) * 1.0, .1, (R() - .5) * .8], [(R() - .5) * .3, 0, (R() - .5) * .3], [.02, .22, .02]); grass(b, [.7, 0, .3], 5, 7, .3); },
  bush: (b, p) => bush(b, [0, 0, 0], p.size || 1, p.seed || 1),
  grass: (b, p) => grass(b, [0, 0, 0], p.n || 10, p.seed || 3, p.h || .45),
  rock: (b, p) => { const s = p.size || 1; rock(b, [0, .3 * s, 0], [.7 * s, .5 * s, .6 * s], p.seed || 1, p.mat === 2 ? T.rock2 : T.rock); if (p.n !== 1) rock(b, [.6 * s, .15 * s, .3 * s], [.35 * s, .3 * s, .3 * s], (p.seed || 1) + 1, T.rock2); },
  bigrock: (b, p) => { const s = p.size || 1; rock(b, [0, .45 * s, 0], [1.1 * s, .75 * s, .8 * s], 2); rock(b, [.9 * s, .25 * s, .4 * s], [.5 * s, .4 * s, .5 * s], 3, T.rock2); rock(b, [-.8 * s, .2 * s, .3 * s], [.45 * s, .35 * s, .4 * s], 1, T.rock2); },
  smoke: (b, p) => { const m = p.color === 'y' ? T.ysmoke : T.smoke; cyl(b, T.od, .04, .14, [0, .07, 0], 0, 8); for (let i = 0; i < 4; i++) sph(b, m, .18 + i * .07, [i * .1, .25 + i * .26, i * .06]); },
  flame: (b, p) => { const L = p.len || 1.6; b.add(coneG(12), T.flame, [0, 0, -L / 2], [-Z90, 0, 0], [.18, L, .18]); b.add(coneG(10), T.flame2, [0, 0, -L * .35], [-Z90, 0, 0], [.09, L * .7, .09]); for (let i = 0; i < 3; i++) sph(b, T.smoke, .25 + i * .12, [0, .25 + i * .2, -L - i * .2]); },
  water: (b, p) => groundPatch(b, T.water, p.rx || 2, p.rz || 1.4, .01),
  sand: (b, p) => groundPatch(b, T.sandG, p.rx || 2.2, p.rz || 1.8),
  snow: (b, p) => { groundPatch(b, T.snow, p.rx || 2.3, p.rz || 2.1); const R = rng(9); for (let i = 0; i < 6; i++) sph(b, T.snow, .3 + R() * .2, [(R() - .5) * 3.4, 0, (R() - .5) * 3], [1.4, .35, 1]); },
  paddy: (b, p) => { groundPatch(b, M(0x5d6f6a, .2, .1), p.rx || 2.3, p.rz || 2.1); const R = rng(4); for (let i = 0; i < 46; i++) b.add(coneG(3), T.green2, [(R() - .5) * 3.8, .14, (R() - .5) * 3.4], 0, [.025, .28, .025]); },
  dirt: (b, p) => groundPatch(b, T.dirt, p.rx || 1, p.rz || .8),
  deck: (b) => { bx(b, T.navyGrey, 4.6, .12, 3.8, [0, .06, 0], 0, false); for (let x = -2.2; x <= 2.21; x += .55) cyl(b, T.steel, .02, .9, [x, .55, -1.85], 0, 6); for (const y of [.55, .95]) cyl(b, T.steel, .015, 4.4, [0, y, -1.85], [0, 0, Z90], 6);
    b.add(torusG(.24, .06), T.lifering, [1.6, .55, -1.8], [0, 0, 0]); for (const s of [-1, 1]) cyl(b, T.dark, .1, .3, [s * .2 - 1.8, .27, 1.4], 0, 12); bx(b, M(0x5a6468, .5, .3), .9, .6, .7, [1.7, .42, 1.3]); },
  boat: (b, p) => { const L = p.len || 3.4, W = p.w || 1.1, H = p.h || .45, mat = p.mat || M(0x6a4e32, .85), pts = [[0, -L / 2], [W * .45, -L / 2 + L * .28], [W / 2, L * .1], [W * .42, L / 2], [-W * .42, L / 2], [-W / 2, L * .1], [-W * .45, -L / 2 + L * .28]];
    b.add(gc('hull' + L + W + H, () => topExtrude(pts, H)), mat, [0, .02, 0]); b.add(gc('hullIn' + L + W, () => topExtrude(pts, .02, 0)), M(0x2e2418, .9), [0, H - .02, 0], 0, [.86, 1, .9]);
    for (const z of [-.4, .5]) bx(b, mat, W * .8, .04, .2, [0, H - .06, z * L * .5], 0, false);
    if (p.canopy) { const g = gc('canopy', () => { const c = new THREE.CylinderGeometry(.5, .5, 1.1, 12, 1, true, -Z90, PI); c.rotateX(Z90); return c; }); b.add(g, dbl(T.straw), [0, H + .02, L * .22], 0, [1, .9, 1]); } },
  zodiac: (b, p) => { const L = p.len || 3.2, m = M(0x2a2c2e, .6); for (const s of [-1, 1]) seg(b, m, V(s * .55, .22, L / 2 - .2), V(s * .45, .24, -L / 2 + .7), .2); seg(b, m, V(-.45, .24, -L / 2 + .7), V(0, .28, -L / 2 + .2), .2); seg(b, m, V(.45, .24, -L / 2 + .7), V(0, .28, -L / 2 + .2), .2);
    bx(b, M(0x3a3c3e, .8), 1.0, .05, L - .6, [0, .06, .15], 0, false); bx(b, m, 1.1, .4, .06, [0, .2, L / 2 - .1], 0, false); bx(b, T.black, .25, .5, .3, [0, .35, L / 2 + .1]); cyl(b, T.black, .03, .5, [0, .05, L / 2 + .18], 0, 6); },
  jeep: (b, p) => { const P = p.mat || M(0x4f5534, .75, .15); bx(b, P, 1.5, .55, 2.2, [0, .75, .3]); bx(b, P, 1.25, .42, 1.05, [0, .85, -1.25]); bx(b, T.dark, 1.1, .45, .05, [0, .85, -1.79], 0, false); for (let k = 0; k < 7; k++) bx(b, T.black, .05, .36, .055, [-.42 + k * .14, .86, -1.8], 0, false);
    for (const s of [-1, 1]) { bx(b, P, .3, .06, .9, [s * .75, .78, -1.2], 0, false); cyl(b, M(0xfff3c0, .3, 0, {emissive: 0x332a10}), .07, .04, [s * .38, .93, -1.81], [Z90, 0, 0], 10); }
    for (const z of [-1.15, 1.0]) for (const s of [-1, 1]) wheelAt(b, [s * .75, .38, z], .4, .22);
    bx(b, M(0x3a3e2a, .7), 1.35, .06, .5, [0, 1.07, -.7], [-1.2, 0, 0], false); bx(b, T.glass, 1.2, .04, .38, [0, 1.09, -.69], [-1.2, 0, 0], false);
    for (const s of [-1, 1]) bx(b, M(0x3a3a30, .9), .55, .12, .5, [s * .36, 1.05, -.1]); bx(b, M(0x3a3a30, .9), 1.3, .12, .55, [0, 1.05, .95]);
    wheelAt(b, [0, .95, 1.47], .36, .2, 'z'); b.add(planeG(), decalM('wstar', () => starTex('#f0f0f0')), [0, 1.07, -1.25], [-Z90, 0, 0], [.6, .6, 1]);
    for (const s of [-1, 1]) b.add(planeG(), decalM('wstar', () => starTex('#f0f0f0')), [s * .755, .78, .55], [0, s * Z90, 0], [.4, .4, 1]);
    cyl(b, T.metal, .04, .95, [0, 1.3, .45], 0, 8); b.at([0, 1.82, .45], 0, 1, () => weapon(b, 'm60'));
    cyl(b, T.black, .008, 2.2, [-.65, 1.9, 1.2], 0, 5); b.add(planeG(), flagMat(p.flag || 'un'), [-.65 + .2, 2.85, 1.2], 0, [.36, .22, 1]); },
  moto: (b, p) => { const P = p.mat || M(0x4f5534, .7, .2); for (const z of [-.72, .68]) wheelAt(b, [0, .32, z], .34, .12);
    seg(b, P, V(0, .45, .55), V(0, .5, -.5), .05); bx(b, P, .22, .2, .4, [0, .78, -.2]); bx(b, M(0x2a2420, .8), .24, .08, .45, [0, .82, .25]); bx(b, P, .3, .25, .3, [0, .45, .05]);
    seg(b, T.metal, V(0, .32, -.72), V(0, .95, -.55), .02); bx(b, T.metal, .62, .03, .03, [0, 1.0, -.55], 0, false); bx(b, P, .14, .04, .5, [0, .7, .7], [.2, 0, 0], false);
    bx(b, P, .55, .4, 1.35, [.68, .55, .05]); bx(b, M(0x2a2420, .8), .4, .05, .7, [.68, .76, .25], 0, false); wheelAt(b, [.98, .3, .15], .3, .12); for (const z of [-.3, .5]) seg(b, T.metal, V(.1, .4, z), V(.45, .45, z), .02);
    cyl(b, T.metal, .02, .25, [.68, .85, -.45], 0, 6); },
  horse: (b, p) => { const c = M(p.col ?? 0x6b4428, .8), d = M(p.mane ?? 0x2a1c12, .9), s = p.s || 1;
    b.at([0, 0, 0], 0, s, () => { sph(b, c, 1, [0, 1.15, 0], [.27, .32, .72]); sph(b, c, .3, [0, 1.2, -.5], [.95, 1, 1]); seg(b, c, V(0, 1.3, -.55), V(0, 1.72, -.85), .14); seg(b, c, V(0, 1.78, -.88), V(0, 1.58, -1.18), .09);
      for (const sx of [-1, 1]) b.add(coneG(5), c, [sx * .05, 1.9, -.86], [-.2, 0, sx * .15], [.025, .1 * (p.ears || 1), .025]);
      bx(b, d, .05, .12, .5, [0, 1.62, -.7], [-.95, 0, 0], false);
      for (const sx of [-1, 1]) for (const z of [-.5, .48]) { seg(b, c, V(sx * .14, 1.0, z), V(sx * .14, .5, z + .04), .075); seg(b, c, V(sx * .14, .5, z + .04), V(sx * .14, .08, z), .045); cyl(b, T.black, .05, .07, [sx * .14, .035, z - .01], 0, 8); }
      seg(b, d, V(0, 1.25, .7), V(0, .72, .9), .05);
      if (p.saddle !== false) { bx(b, T.leather, .5, .08, .5, [0, 1.46, .02], [.02, 0, 0]); bx(b, M(p.blanket ?? 0x2a3a6a, .9), .6, .03, .62, [0, 1.42, .04], 0, false); } }); },
  dog: (b) => { const c = M(0x5a4228, .85), d = M(0x2a2018, .9); sph(b, c, 1, [0, .45, 0], [.13, .15, .36]); seg(b, c, V(0, .5, -.3), V(0, .65, -.42), .07); sph(b, d, .085, [0, .68, -.47], [1, .9, 1.2]); b.add(coneG(8), d, [0, .66, -.58], [-Z90, 0, 0], [.04, .1, .04]);
    for (const s of [-1, 1]) b.add(coneG(4), d, [s * .045, .78, -.45], 0, [.025, .07, .02]); for (const s of [-1, 1]) for (const z of [-.25, .25]) seg(b, c, V(s * .07, .4, z), V(s * .07, .03, z), .03); seg(b, d, V(0, .5, .33), V(0, .55, .55), .025); },
  parachute: (b, p) => { const m = M(p.col ?? 0x6a6c4c, .95, 0, {side: THREE.DoubleSide}); const g = gc('chute', () => jitterGeo(latheG([[0, .25], [.4, .23], [.8, .15], [1.0, .05], [1.05, 0]], 14), .12, 3)); b.add(g, m, [0, 0, 0], 0, [1.1, 1, 1.5]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; rod(b, T.white, V(Math.cos(a) * 1.1, .02, Math.sin(a) * 1.5), V(p.tx ?? 1.6, .05, p.tz ?? .3), .004, 3); } },
  tent: (b, p) => { const m = M(0x5a5e3c, .95, 0, {side: THREE.DoubleSide}); for (const s of [-1, 1]) bx(b, m, 1.3, .03, 2.0, [s * .45, .62, 0], [0, 0, s * -.8], false); bx(b, M(0x3a3a2a, .9), .03, 1.1, .03, [0, .55, -1.0], 0, false);
    for (const s of [-1, 1]) b.add(planeG(), crossM(), [s * .5, .67, 0], [0, s * Z90, s * -.8, 'YXZ'], [.4, .4, 1]); b.add(gc('tentEnd', () => { const sh = new THREE.Shape([new THREE.Vector2(-.95, 0), new THREE.Vector2(.95, 0), new THREE.Vector2(0, 1.2)]); return new THREE.ShapeGeometry(sh); }), m, [0, 0, .99]); },
  stretcher: (b, p) => stretcher(b, p.h ?? .15, p.legs !== false, p.len || 2.1),
  girder: (b, p) => { const L = p.len || 2.6; for (const s of [-1, 1]) cyl(b, T.wood, .025, L, [0, .86, s * .27], [0, 0, Z90], 6); for (let i = 0; i < 4; i++) bx(b, M(0x8a6a44, .85), .3, .05, .7, [-L * .35 + i * L * .233, .9, 0], 0, false); },
  mortar: (b, p) => { cyl(b, T.dark, .28, .05, [0, .03, 0], 0, 16); rod(b, T.od, V(0, .06, 0), V(0, 1.0, -.8), .045, 12); seg(b, T.metal, V(0, .75, -.6), V(.25, .02, -.75), .015); seg(b, T.metal, V(0, .75, -.6), V(-.25, .02, -.75), .015); bx(b, T.dark, .1, .08, .08, [.06, .78, -.62]);
    for (let i = 0; i < 3; i++) b.add(gc('mbomb', () => latheG([[0, 0], [.04, .02], [.045, .14], [.03, .25], [0, .28]], 10)), T.od, [-.5 - i * .1, .05, .4], [0, 0, Z90]); crate(b, [-.7, .15, .7], [.55, .3, .35], .2, M(0x4b5a32, .8)); },
  tripodmg: (b, p) => { for (const a of [PI, PI / 3, -PI / 3]) seg(b, T.gun, V(0, .35, 0), V(Math.sin(a) * .5, .02, -Math.cos(a) * .5 * (a === PI ? 1.4 : 1)), .015); b.at([0, .42, 0], 0, 1, () => weapon(b, p.w || 'm60')); },
  milan: (b) => { for (const a of [PI * .8, -PI * .8, 0]) seg(b, T.gun, V(0, .3, 0), V(Math.sin(a) * .35, .02, -Math.cos(a) * .35), .012); bx(b, T.od, .2, .22, .25, [0, .38, .05]); cyl(b, T.od, .065, 1.2, [0, .55, -.2], [Z90, 0, 0], 12); cyl(b, T.dark, .075, .08, [0, .55, -.8], [Z90, 0, 0], 12); bx(b, T.dark, .08, .1, .2, [-.14, .5, .1]); },
  tow: (b) => { for (const a of [PI * .75, -PI * .75, 0]) seg(b, T.gun, V(0, .7, 0), V(Math.sin(a) * .6, .02, -Math.cos(a) * .6), .02); bx(b, T.od, .3, .25, .3, [0, .78, 0]); cyl(b, T.od, .11, 1.5, [0, 1.0, -.2], [Z90, 0, 0], 14); bx(b, T.od, .2, .22, .35, [-.24, .95, .15]); cyl(b, T.glass, .05, .02, [-.24, .97, -.04], [Z90, 0, 0], 10);
    for (let i = 0; i < 2; i++) cyl(b, T.od, .1, 1.2, [.9 + i * .22, .1, .5], [Z90, 0, 0], 12); },
  sagger: (b) => { bx(b, M(0x4b5a32, .8), .5, .08, .4, [0, .04, 0]); bx(b, M(0x4b5a32, .8), .5, .4, .04, [0, .22, .2], [-.3, 0, 0], false); rod(b, T.metal, V(0, .12, .1), V(0, .3, -.4), .015); b.at([0, .25, -.15], [-.35, 0, 0], 1, () => { cyl(b, T.od, .06, .7, [0, 0, 0], [Z90, 0, 0], 12); b.add(coneG(10), T.od, [0, 0, -.45], [-Z90, 0, 0], [.06, .2, .06]); for (let i = 0; i < 4; i++) bx(b, T.od, .3, .005, .1, [0, 0, .25], [0, 0, i * PI / 4], false); });
    bx(b, T.dark, .25, .12, .18, [-.9, .06, .5]); rod(b, T.black, V(-.8, .02, .45), V(-.1, .02, .1), .005, 3); },
  m40: (b) => { for (const a of [PI * .7, -PI * .7, 0]) seg(b, T.gun, V(0, .6, 0), V(Math.sin(a) * .7, .02, -Math.cos(a) * .7), .03); bx(b, T.od, .3, .25, .4, [0, .68, 0]); cyl(b, T.od, .085, 3.3, [0, .85, -.6], [Z90, 0, 0], 14); b.add(frustG(.55, 14), T.dark, [0, .85, 1.25], [Z90, 0, 0], [.17, .4, .17]); cyl(b, T.od, .025, 1.6, [0, 1.0, -.1], [Z90, 0, 0], 8); },
  b10: (b) => { for (const s of [-1, 1]) wheelAt(b, [s * .45, .25, .1], .26, .12); cyl(b, T.dark, .04, .9, [0, .25, .1], [0, 0, Z90], 8); bx(b, T.od, .25, .2, .35, [0, .55, .05]); cyl(b, T.od, .07, 1.9, [0, .72, -.3], [Z90, 0, 0], 14); b.add(frustG(.55, 12), T.dark, [0, .72, .75], [Z90, 0, 0], [.13, .3, .13]); seg(b, T.gun, V(0, .5, 0), V(0, .02, .9), .025); },
  spg9: (b) => { for (const a of [PI * .75, -PI * .75, 0]) seg(b, T.gun, V(0, .45, 0), V(Math.sin(a) * .55, .02, -Math.cos(a) * .55), .022); bx(b, T.od, .22, .18, .3, [0, .5, 0]); cyl(b, T.od, .06, 2.1, [0, .65, -.35], [Z90, 0, 0], 14); b.add(frustG(.5, 12), T.dark, [0, .65, .8], [Z90, 0, 0], [.11, .25, .11]); bx(b, T.dark, .08, .14, .12, [-.13, .72, -.05]); },
  vz59: (b) => { for (const s of [-1, 1]) wheelAt(b, [s * .5, .3, .2], .3, .14); bx(b, M(0x4a5534, .7, .2), 1.0, .5, .04, [0, .55, -.1], [-.1, 0, 0], false); cyl(b, M(0x4a5534, .7, .2), .065, 2.6, [0, .75, -.5], [Z90, 0, 0], 14); b.add(frustG(.55, 12), T.dark, [0, .75, .9], [Z90, 0, 0], [.12, .3, .12]); for (const s of [-1, 1]) seg(b, M(0x4a5534, .7, .2), V(s * .1, .4, .2), V(s * .25, .03, 1.3), .03); cyl(b, T.od, .02, 1.0, [.1, .88, -.3], [Z90, 0, 0], 8); },
  ags17: (b) => { for (const a of [PI * .75, -PI * .75, 0]) seg(b, T.gun, V(0, .3, 0), V(Math.sin(a) * .45, .02, -Math.cos(a) * .45), .015); bx(b, T.od, .2, .16, .55, [0, .38, -.05]); cyl(b, T.gun, .03, .35, [0, .4, -.45], [Z90, 0, 0], 8); cyl(b, T.od, .14, .1, [.17, .36, -.02], [0, 0, Z90], 16); bx(b, T.gun, .05, .1, .1, [-.05, .5, .18], 0, false); for (let i = 0; i < 2; i++) cyl(b, M(0x4b5a32, .7, .2), .14, .1, [-.6 - i * .3, .14, .4], [0, 0, Z90], 14); },
  podium: (b) => { bx(b, M(0x8a8478, .9), 1.6, .3, 1.2, [0, .15, 0], 0, false); bx(b, M(0x8a8478, .9), 1.2, .3, .9, [0, .45, .05], 0, false); bx(b, M(0x5a1515, .9), 1.0, .6, .05, [0, .65, -.4], 0, false); cyl(b, T.metal, .01, .5, [0, .85, -.32], 0, 5); sph(b, T.black, .03, [0, 1.12, -.32]); },
  borderpost: (b) => { const m = tcache('bpost', () => std(0xffffff, .7, 0, {map: bandTex(['#111', '#d01', '#fc0', '#d01'])})); m.userData.uvBox = [3, 3]; b.add(gc('bpostG', () => new THREE.CylinderGeometry(.09, .1, 1.8, 10)), m, [0, .9, 0]); cyl(b, T.white, .12, .05, [0, 1.82, 0], 0, 10); b.add(planeG(), flagMat('dd'), [0, 1.5, -.105], [0, PI, 0], [.18, .12, 1]); },
  barrier: (b, p) => { const m = tcache('barr' + (p.cols || []).join(), () => std(0xffffff, .7, 0, {map: bandTex(p.cols || ['#d22', '#eee'])})); m.userData.uvBox = [3, 3]; for (const s of [-1, 1]) { cyl(b, T.dark, .03, .9, [s * .9, .45, 0], 0, 6); bx(b, T.dark, .05, .05, .5, [s * .9, .03, 0], 0, false); } b.add(boxG(), m, [0, .8, 0], [0, 0, 0], [2.0, .12, .05]); },
  hedgehog: (b) => { for (const r of [[0, 0, .6], [0, Z90, .6], [Z90, 0, 0]]) bx(b, T.steel, .08, 1.3, .08, [0, .5, 0], [r[0] + .3, r[1], r[2]], false); },
  wall: (b, p) => { bx(b, T.concrete, p.len || 1.8, p.h || 1.4, .25, [0, (p.h || 1.4) / 2, 0], 0, false); bx(b, M(0x8c8a80, .9), .25, (p.h || 1.4), p.len2 || 1.2, [(p.len || 1.8) / 2 - .12, (p.h || 1.4) / 2, (p.len2 || 1.2) / 2], 0, false); },
  blocks: (b) => { for (let i = 0; i < 3; i++) bx(b, T.concrete, .8, .6, .6, [i * .85 - .85, .3, (i % 2) * .15], [0, (i - 1) * .1, 0]); },
  detonator: (b, p) => { bx(b, M(0x5a4a32, .8), .22, .2, .18, [0, .1, 0]); cyl(b, T.metal, .012, .25, [0, .3, 0], 0, 5); bx(b, T.black, .16, .025, .025, [0, .42, 0], 0, false); const to = p.to || [1.2, .6]; rod(b, T.red, V(0, .02, 0), V(to[0], .02, to[1]), .006, 3); crate(b, [to[0], .12, to[1]], [.35, .22, .25], 0, M(0x6b5a3e, .9)); },
  banner: (b, p) => { const w = p.w || 2.0; b.add(planeG(), tcache('ban' + p.text, () => std(0xffffff, .85, 0, {map: (() => { const [c, g] = canvas(256, 64); g.fillStyle = p.bg || '#f1ece0'; g.fillRect(0, 0, 256, 64); g.fillStyle = p.fg || '#b31b1b'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.text || '', 128, 34); return tex(c, true, false); })(), side: THREE.DoubleSide})), [0, p.y || 2.05, 0], [0, PI, 0], [w, .5, 1]); },
  medbox: (b) => { bx(b, T.white, .4, .25, .3, [0, .13, 0]); b.add(planeG(), crossM(), [0, .14, -.152], [0, PI, 0], [.16, .16, 1]); },
  radio: (b) => { bx(b, M(0x434a30, .7, .2), .35, .28, .2, [0, .14, 0]); cyl(b, T.black, .006, 1.4, [.12, .98, 0], 0, 4); },
  sled: (b) => { bx(b, M(0x6b6a4a, .9), .55, .25, 1.4, [0, .2, 0]); for (const s of [-1, 1]) bx(b, M(0x7a5a3a, .7), .05, .04, 1.6, [s * .25, .04, -.05], 0, false); b.add(boxG(), M(0x7a5a3a, .7), [0, .1, -.85], [.6, 0, 0], [.5, .04, .25]); rod(b, T.wood, V(-.2, .25, -.7), V(-.25, .9, -1.6), .015); rod(b, T.wood, V(.2, .25, -.7), V(.25, .9, -1.6), .015); },
  rope: (b, p) => { const a = p.a || [0, 1.6, 0], c = p.c || [1, 0, .6]; rod(b, M(0xb59a5a, .9), V(...a), V(...c), .012, 4); },
  ladder: (b) => { for (const s of [-1, 1]) rod(b, T.wood, V(s * .2, 0, 0), V(s * .2, 1.6, .5), .025); for (let i = 1; i < 6; i++) { const t = i / 6; bx(b, T.wood, .4, .03, .03, [0, 1.6 * t, .5 * t], 0, false); } },
};

// ═════════ 분대 조립 ═════════
function fitFootprint(obj, max = .9) {
  obj.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(obj); if (box.isEmpty()) return obj;
  const w = Math.max(box.max.x - box.min.x, box.max.z - box.min.z); if (w > max) obj.scale.multiplyScalar(max / w);
  obj.updateMatrixWorld(true); const b2 = new THREE.Box3().setFromObject(obj); if (b2.min.y < -.02) obj.position.y -= b2.min.y;
  return obj;
}
const SPEC_KEYS = ['uni', 'pants', 'helm', 'helmCol', 'helmM', 'hatCol', 'hatM', 'gear', 'pack', 'web', 'coat', 'mark', 'net', 'rc', 'beard', 'vest', 'epaulet', 'paint', 'star', 'arm', 'band', 'foliage', 'bootM', 'scarf'];
/**
 * squad(spec, factionName) → Object3D
 *  spec: {members:[{pose, weapon, at:[x,z], y, yaw, ...addSoldier 옵션}], props:[{t, at:[x,z], y, yaw, s, ...}], flag, flagAt:[x,z], flagH,
 *         skins:[hex...], + 공통 기본값(uni, helm, gear, pack, ...)}
 */
function squad(spec, fname = 'nato') {
  const nato = fname !== 'warsaw', s = typeof spec === 'function' ? spec(nato) : spec, b = new Batch();
  const def = {}; for (const k of SPEC_KEYS) if (s[k] !== undefined) def[k] = s[k];
  s.members.forEach((m, i) => {
    const o = {...def, skin: (s.skins || SKIN)[i % (s.skins || SKIN).length], ...m};
    if (o.weapon === 'mg') o.weapon = nato ? 'm60' : 'pk'; if (o.sling === 'mg') o.sling = nato ? 'rifle' : 'ak';
    o.at = [m.at[0], m.y || 0, m.at[1]]; addSoldier(b, o);
  });
  for (const p of s.props || []) { const fn = PROP[p.t]; if (!fn) { console.warn('[infantry] unknown prop', p.t); continue; } b.at([p.at?.[0] || 0, p.y || 0, p.at?.[1] || 0], [0, p.yaw || 0, 0], p.s || 1, () => fn(b, p, nato)); }
  if (s.flag) flagOn(b, V(s.flagAt?.[0] ?? -1.9, 0, s.flagAt?.[1] ?? 1.8), s.flagH || 2.4, s.flag);
  const g = b.build(); g.scale.setScalar(INF); const root = new THREE.Group(); root.add(g); fitFootprint(root, .9);
  root.userData.kind = 'infantry'; return root;
}
/** 멤버 줄임: m(pose, weapon, x, z, yaw, extra) */
const m = (pose, weapon, x, z, yaw = 0, extra = {}) => ({pose, weapon, at: [x, z], yaw, ...extra});
// 진영 기본값 (일반 유닛)
const gen = (n, o = {}) => ({uni: n ? 'olive' : 'm69', helm: n ? 'm1' : 'ssh68', helmCol: n ? 0x4d5636 : 0x5b6440, gear: n ? 'us' : 'su', mark: n ? 'nato' : 'warsaw', ...o});
const R = n => n ? 'rifle' : 'ak';
const ARMB = n => M(n ? 0x2f6fd0 : 0xc8322a, .8);
const AF_SKIN = [0xb98a68, 0xa87656, 0xc2946e, 0x9a6a4a, 0xb08060];
const ASIA_SKIN = [0xd2a77c, 0xc89a70, 0xd8ae84, 0xbf9068];
const afgh = (i, o = {}) => ({uni: ['af1', 'af2', 'af3', 'af4', 'af5'][i % 5], pants: ['af3', 'af4', 'af1', 'af2', 'af3'][i % 5], coat: .55, beard: true, helm: i % 2 ? 'pakol' : 'turban', hatCol: [0xd8d0bc, 0x8a7a62, 0x5a5446, 0xc9bfa8, 0x6f6a5c][i % 5], ...o});
const SU_AF = {uni: 'afghanka', gear: 'su', helm: 'panama', hatCol: 0xa8996f, pack: 'su', skins: [0xd8ae8a, 0xc89a78, 0xe0b898]};
const civ = i => ['civ1', 'civ2', 'civ3', 'civ4', 'civ5', 'civ6', 'civ7', 'civ8'][i % 8];
const civP = i => ['jeans', 'grayp', 'brownp', 'jeans', 'beige'][i % 5];

// ═════════ 유닛 정의 ═════════
const S = {
  // ── 베트남전 ──
  us_aircav: {uni: 'og107', helm: 'm1', net: true, skins: [0xd8ae8a, 0x8a5c3e, 0xc89a78, 0xb98a68], flag: 'cav', flagAt: [-1.8, 1.6],
    members: [m('kneel', 'rifle', -1.2, -.8, .2), m('run', 'rifle', .2, -.2, -.1), m('prone', 'm60', 1.2, -1.6, -.2), m('stand', null, -.3, 1.0, .3, {arms: 'point', pack: 'radio', sling: 'rifle'})],
    props: [{t: 'smoke', color: 'y', at: [1.5, 1.2]}, {t: 'grass', at: [.6, .9], n: 8}]},
  rok_tiger: {uni: 'og107', helm: 'm1', net: true, foliage: true, skins: ASIA_SKIN, flag: 'kr', flagAt: [1.9, 1.6],
    members: [m('aim', 'rifle', -1.1, -.7, .15), m('kneel', 'm60', .2, -.85), m('stand', 'binoculars', 1.2, .5, -.2), m('crouch', 'm79', -.5, .9, .2)],
    props: [{t: 'sandbags', r: 1.9, a0: -.75, a1: .75, layers: 2, at: [0, .6]}]},
  rok_whitehorse: {uni: 'og107', helm: 'boonie', hatCol: 0x575d3a, skins: ASIA_SKIN, flag: 'kr', flagAt: [1.9, 1.8], flagH: 2.0,
    members: [m('aim', 'rifle', -1.4, -1.4, .5), m('stand', 'rifle', -.5, -.4, .4), m('stand', 'm79', .4, .5, .4), m('stand', 'rifle', 1.3, 1.4, .4, {pack: 'radio'})],
    props: [{t: 'paddy'}]},
  rok_bluedragon: {uni: 'tiger', helm: 'm1', helmM: uniM('tiger'), skins: ASIA_SKIN, flag: 'kr', flagAt: [-1.9, 1.7],
    members: [m('kneel', 'rifle', -1.2, -.6, .2), m('prone', 'm60', .4, -1.5, 0), m('aim', 'rifle', 1.3, -.2, -.2), m('stand', null, .2, 1.1, 0, {arms: 'point', pack: 'radio', sling: 'rifle'})],
    props: [{t: 'crates', at: [-1.1, 1.0], list: [[0, 0, 0], [.66, 0, .05]]}, {t: 'sand', rx: 2.3, rz: 2}]},
  vc_guerrilla: {uni: 'blackpj', helm: 'conical', web: false, pack: 'none', vest: 'chest', skins: ASIA_SKIN, bootM: M(0x3a3226, .8),
    members: [m('crouch', 'ak', -1.0, -.4, .2), m('prone', 'ak', .6, -1.4, -.1, {helm: 'none'}), m('kneel', 'rpg', 1.1, .2, -.25, {helm: 'boonie', hatCol: 0x2a2c26}), m('stand', 'sks', -.3, 1.0, .1)],
    props: [{t: 'bush', at: [-1.6, -1.3], size: 1.1}, {t: 'bush', at: [1.6, -.9], seed: 4}, {t: 'grass', at: [0, -.4], n: 12}, {t: 'grass', at: [-1.2, 1.3], n: 8, seed: 6}]},
  vc_sapper: {uni: 'blackpj', helm: 'headband', hatCol: 0x5a6b3a, web: false, pack: 'none', skins: ASIA_SKIN, paint: true, bootM: M(0x3a3226, .8),
    members: [m('prone', 'ak', -.9, -.3, .1, {bag: 'satchel'}), m('crouch', null, .8, .1, -.2, {arms: 'carry', item: 'charge'}), m('crouch', 'shovel', -.2, 1.2, .3, {arms: 'dig'})],
    props: [{t: 'wire', at: [0, -1.7], len: 3.4}, {t: 'punji', at: [1.0, 1.3]}, {t: 'bush', at: [-1.7, 1.2], seed: 3}]},
  vietnam_medic: n => n ? {uni: 'og107', helm: 'm1', rc: true, skins: [0xd8ae8a, 0xc89a78, 0x8a5c3e, 0xb98a68],
    members: [m('lie', null, -.2, -.1, 0, {y: .15, rc: false, net: true, pack: 'none'}), m('kneel', null, .55, -.3, -1.3, {arms: 'tend', bag: 'medic', pack: 'medic'}), m('stand', null, -1.3, 1.1, .4, {pack: 'radio', arms: 'point', rc: false}), m('kneel', 'rifle', 1.4, -1.5, -.2, {rc: false})],
    props: [{t: 'stretcher', at: [-.2, -.1]}, {t: 'smoke', at: [1.6, 1.4]}]}
    : {uni: 'nva', helm: 'pith', rc: true, gear: 'su', skins: ASIA_SKIN,
    members: [m('lie', null, -.2, -.1, 0, {y: .15, rc: false, pack: 'none'}), m('kneel', null, .55, -.3, -1.3, {arms: 'tend', bag: 'medic'}), m('stand', 'ak', -1.3, 1.1, .4, {rc: false})],
    props: [{t: 'stretcher', at: [-.2, -.1]}, {t: 'bush', at: [1.5, 1.3]}]},
  vn_boarding_raider: {uni: 'nva', helm: 'pith', gear: 'su', pack: 'none', skins: ASIA_SKIN, flag: 'vn', flagAt: [.0, 1.6], flagH: 1.6,
    members: [m('kneel', 'ak', -.25, -.9, 0, {y: .1}), m('kneel', 'ak', .25, .1, .2, {y: .1}), m('stand', 'hook', 0, .9, 0, {y: .1}), m('crouch', 'paddle', -.2, 1.5, 0, {y: .1, arms: 'paddle'})],
    props: [{t: 'water', rx: 2.2, rz: 2.2}, {t: 'boat', len: 3.8, w: 1.15, h: .4, mat: M(0x4a3a28, .85), canopy: true}]},
  // ── 한국전/국군 ──
  kr_rifle: {uni: 'hbt', helm: 'm1', net: true, skins: ASIA_SKIN, flag: 'kr', flagAt: [-1.9, 1.8],
    members: [m('aim', 'garand', -1.5, -1.0, .2), m('kneel', 'garand', -.4, -.5, .1), m('prone', 'bar', .8, -1.6, -.1), m('kneel', 'carbine', 1.5, .2, -.2), m('stand', 'garand', .1, 1.0, 0, {arms: 'point'})]},
  kr_at: {uni: 'hbt', helm: 'm1', skins: ASIA_SKIN, flag: 'kr', flagAt: [1.9, 1.8],
    members: [m('kneel', 'bazooka', -.5, -.6, .1), m('crouch', null, .25, -.1, -.4, {arms: 'carry', item: 'rocket'}), m('prone', 'rr57', 1.3, -1.3, -.15), m('kneel', 'carbine', -1.5, .9, .3)],
    props: [{t: 'crates', at: [.5, 1.2], list: [[0, 0, 0]]}]},
  kr_legacy_special: {uni: 'hbt', helm: 'm1', skins: ASIA_SKIN, flag: 'kr', flagAt: [-1.9, 1.8],
    members: [m('aim', 'thompson', -1.2, -.7, .2), m('kneel', 'carbine', .1, -1.0), m('stand', 'bar', 1.3, -.2, -.2), m('stand', 'pistol', -.2, .9, 0, {helm: 'peaked', hatM: M(0x5a5e40, .85), band: M(0x3a2a1a, .8), arm: M(0xc8322a, .8)})],
    props: [{t: 'crates', at: [.9, 1.1]}]},
  kr_recon: {uni: 'hbt', helm: 'cap', hatCol: 0x5f6446, foliage: true, skins: ASIA_SKIN, pack: 'none',
    members: [m('prone', 'binoculars', -.6, -1.2, .1, {arms: 'bino'}), m('prone', 'carbine', .7, -1.1, -.1), m('crouch', null, .1, .5, 0, {pack: 'radio', arms: 'crouch', sling: 'carbine'})],
    props: [{t: 'bush', at: [-1.3, -1.9], size: 1.1}, {t: 'bush', at: [1.4, -1.9], seed: 5}, {t: 'rock', at: [-1.2, 1.0], size: .9}, {t: 'grass', at: [0, -1.9], n: 12}]},
  kr_medic: {uni: 'hbt', helm: 'm1', rc: true, skins: ASIA_SKIN, flag: 'rc', flagAt: [1.9, -1.4], flagH: 2.0,
    members: [m('lie', null, .9, .3, 0, {y: .15, rc: false, pack: 'none'}), m('kneel', null, 1.6, .2, -1.6, {arms: 'tend', bag: 'medic'}), m('stand', null, -.2, -1.4, .3, {arms: 'carry', item: 'box'})],
    props: [{t: 'tent', at: [-1.0, .6], yaw: 0, s: .95}, {t: 'stretcher', at: [.9, .3]}, {t: 'medbox', at: [1.5, -.9]}]},
  kr_un_jeep: {uni: 'hbt', helm: 'm1', skins: [0xd8ae8a, 0xc89a78],
    members: [m('sit', null, -.36, -.2, 0, {y: .6, arms: 'wheel', pack: 'none'}), m('stand', null, 0, .9, 0, {y: .6, arms: 'aim', pack: 'none', web: false}), m('sit', 'carbine', .36, -.2, 0, {y: .6, pack: 'none', arms: 'carry'})],
    props: [{t: 'jeep', flag: 'un'}]},
  kr_un_rifle: {uni: 'parka', pants: 'hbt', coat: .6, helm: 'm1', skins: [0xd8ae8a, 0xc89a78, 0x8a5c3e, 0xe0b898, 0xb98a68], flag: 'un', flagAt: [-1.9, 1.8],
    members: [m('aim', 'garand', -1.5, -.9, .2), m('kneel', 'garand', -.3, -.6), m('prone', 'bar', .9, -1.6, -.1), m('stand', 'carbine', 1.4, .3, -.2), m('stand', 'garand', -.2, 1.1, 0, {arms: 'point'})],
    props: [{t: 'snow', rx: 2.4, rz: 2.3}]},
  kr_un_bazooka: {uni: 'hbt', helm: 'm1', skins: [0xd8ae8a, 0x8a5c3e, 0xc89a78], flag: 'un', flagAt: [1.9, 1.8],
    members: [m('kneel', 'bazooka', -.4, -.5, .15), m('kneel', null, .4, .1, -.3, {arms: 'carry', item: 'rocket', pose: 'crouch'}), m('stand', 'binoculars', -1.4, .9, .3)],
    props: [{t: 'crates', at: [1.1, 1.1], list: [[0, 0, 0]], mat: M(0x4b5a32, .8)}, {t: 'sandbags', len: 2.0, layers: 2, at: [-.3, -1.6]}]},
  cp_rifle: {uni: 'pla', helm: 'pile', hatCol: 0x8b8259, gear: 'su', pack: 'bedroll', rollCol: 0x9c9275, web: false, skins: ASIA_SKIN, flag: 'cn', flagAt: [-1.9, 1.8],
    members: [m('aim', 'mosin', -1.3, -.9, .2), m('kneel', 'ppsh', -.1, -.6), m('prone', 'dp', 1.1, -1.5, -.1), m('stand', 'bugle', .6, .9, -.2), m('stand', 'ppsh', -.9, 1.0, .2)],
    props: [{t: 'snow', rx: 2.4, rz: 2.3}]},
  cp_assault: {uni: 'pla', helm: 'pile', hatCol: 0x8b8259, gear: 'su', pack: 'none', web: false, vest: 'chest', skins: ASIA_SKIN,
    members: [m('run', 'ppsh', -1.4, -1.2, .1), m('run', 'mosin', .1, -1.5, -.05), m('stand', 'grenade', 1.4, -.5, -.2), m('run', 'ppsh', -.6, .4, .05), m('run', 'flagwave', .8, .9, 0, {flagKind: 'cn', arms: 'wave'})]},
  cp_captured_at: {uni: 'nk', helm: 'pilotka', hatCol: 0x7d7350, gear: 'su', pack: 'none', skins: ASIA_SKIN,
    members: [m('prone', 'ptrd', -.8, -1.0, .1), m('kneel', 'bazooka', .9, -.5, -.15), m('crouch', null, .4, .7, -.3, {arms: 'carry', item: 'rocket'})],
    props: [{t: 'crates', at: [-1.1, 1.1], list: [[0, 0, 0]], mat: M(0x4b5a32, .8), star: true}, {t: 'grass', at: [0, -1.8], n: 10}]},
  kp_engineer: {uni: 'nk', helm: 'pilotka', hatCol: 0x7d7350, gear: 'su', pack: 'none', skins: ASIA_SKIN, flag: 'kp', flagAt: [1.9, 1.9], flagH: 2.0,
    members: [m('kneel', 'paddle', -.25, -1.2, 0, {y: .1, arms: 'paddle', pose: 'crouch'}), m('crouch', 'paddle', .2, -.2, 0, {y: .1, arms: 'paddle', yaw: PI}), m('stand', null, -1.3, 1.3, .3, {item: 'plank', arms: 'shoulderUp'})],
    props: [{t: 'water', rx: 1.6, rz: 2.0, at: [0, -.8]}, {t: 'boat', at: [0, -.8], len: 2.8, w: 1.1, h: .4}, {t: 'planks', at: [.6, 1.4], n: 5}]},
  kp_rifle: {uni: 'nk', helm: 'ssh40', helmCol: 0x5b6440, gear: 'su', pack: 'su', skins: ASIA_SKIN, flag: 'kp', flagAt: [-1.9, 1.8], mark: 'warsaw',
    members: [m('aim', 'mosin', -1.4, -.9, .2), m('kneel', 'ppsh', -.2, -.7, 0, {helm: 'pilotka', hatCol: 0x7d7350}), m('prone', 'dp', 1.0, -1.6, -.1), m('stand', 'mosin', 1.4, .4, -.2), m('stand', 'pistol', -.2, 1.0, 0, {helm: 'peaked', hatM: M(0x7d7350, .85)})]},
  kp_motorcycle: {uni: 'nk', helm: 'ssh40', helmCol: 0x5b6440, gear: 'su', pack: 'none', web: false, skins: ASIA_SKIN, mark: 'warsaw',
    members: [m('ride', null, 0, .2, 0, {y: -.04, arms: 'reins'}), m('ride', 'ppsh', 0, .75, 0, {y: .02, arms: 'carry'}), m('sit', 'dp', .68, .1, 0, {y: .2, arms: 'aim'})],
    props: [{t: 'moto', mat: M(0x5d5838, .7, .2)}]},
  rok_sf: {uni: 'tiger', helm: 'beret', hatCol: 0x141414, paint: true, pack: 'ruck', skins: ASIA_SKIN, flag: 'kr', flagAt: [1.9, 1.8],
    members: [m('crouch', 'mp5', -1.1, -.8, .2), m('prone', 'rifle', .4, -1.5), m('kneel', 'rifle', 1.3, -.2, -.3), m('stand', 'pistol', -.2, .8, 0, {pack: 'radio'})],
    props: [{t: 'bush', at: [-1.7, -1.6]}, {t: 'rock', at: [1.5, 1.2], size: .8}]},
  // ── 일반(진영 따라) ──
  police: n => n ? {uni: 'policeKR', helm: 'peaked', hatM: M(0x262c38, .85), band: M(0x1c2230, .8), badge: T.brass, gear: 'black', pack: 'none', skins: ASIA_SKIN,
    members: [m('aim', 'carbine', -1.0, -.8, .1), m('aim', 'carbine', .3, -.9, -.05), m('kneel', 'carbine', 1.4, -.5, -.2), m('stand', 'pistol', -.3, .7, 0, {arm: M(0xd8b030, .7)})],
    props: [{t: 'sandbags', len: 3.4, layers: 2, at: [0, -1.6]}, {t: 'barrier', at: [1.0, 1.4], yaw: .3}]}
    : {uni: 'vopo', helm: 'peaked', hatM: M(0x5d6a57, .85), band: M(0x2d3a2a, .8), gear: 'black', pack: 'none',
    members: [m('aim', 'ak', -1.0, -.8, .1), m('aim', 'aks', .3, -.9, -.05), m('kneel', 'ak', 1.4, -.5, -.2), m('stand', 'pistol', -.3, .7, 0, {arm: M(0xc8322a, .8)})],
    props: [{t: 'sandbags', len: 3.4, layers: 2, at: [0, -1.6]}, {t: 'barrier', at: [1.0, 1.4], yaw: .3, cols: ['#d22', '#eee']}]},
  militia: n => ({gear: 'black', pack: 'none', web: false, arm: ARMB(n),
    members: [m('aim', n ? 'carbine' : 'mosin', -1.3, -.8, .2, {uni: civ(0), pants: civP(0), helm: 'flatcap', hatCol: 0x4a4038}), m('kneel', n ? 'garand' : 'ak', -.1, -1.0, 0, {uni: civ(3), pants: civP(1), helm: n ? 'm1' : 'ssh40', helmCol: 0x4d5636}),
      m('stand', n ? 'rifle' : 'ppsh', 1.2, -.2, -.2, {uni: civ(4), pants: civP(2), helm: 'cap', hatCol: 0x3a3a34}), m('stand', null, .1, 1.0, 0, {uni: civ(1), pants: civP(3), helm: 'none', arms: 'point', sling: n ? 'carbine' : 'mosin'})],
    props: [{t: 'crates', at: [-1.2, 1.1], list: [[0, 0, 0], [.1, .42, 0, .3]]}, {t: 'drums', at: [1.2, 1.1], n: 2}]}),
  protester: n => ({gear: 'black', pack: 'none', web: false, skins: n ? ASIA_SKIN : [0xd8ae8a, 0xc89a78, 0xe0b898],
    members: [m('stand', 'sign', -1.4, -.6, .15, {uni: civ(6), pants: civP(0), text: '자유'}), m('stand', 'sign', 1.4, -.6, -.15, {uni: civ(1), pants: civP(1), text: '민주', helm: 'headband'}),
      m('stand', 'flagwave', -.2, .2, 0, {uni: civ(3), pants: civP(2), flagKind: n ? 'white' : 'red'}), m('stand', 'megaphone', .9, .9, -.3, {uni: civ(4), pants: civP(3), helm: 'headband', hatCol: 0xd22a2a}),
      m('stand', null, -1.0, 1.1, .2, {uni: civ(7), pants: civP(4), arms: 'fist'})],
    props: [{t: 'banner', text: '평화', at: [0, -1.1], w: 2.4, y: 1.6}]}),
  people_saboteur: n => ({uni: 'black', pants: 'grayp', gear: 'black', pack: 'none', web: false, helm: 'flatcap', hatCol: 0x1e1e20, arm: ARMB(n),
    members: [m('crouch', null, -.9, -.8, .3, {arms: 'carry', item: 'charge'}), m('kneel', null, .9, .6, -.6, {arms: 'tend'}), m('prone', n ? 'thompson' : 'ppsh', .6, -1.4, -.1, {helm: 'cap', hatCol: 0x2a2a2a}), m('stand', 'pistol', -1.2, 1.1, .4)],
    props: [{t: 'detonator', at: [.9, .1], to: [-.4, -1.4]}, {t: 'crates', at: [-1.6, -1.4], list: [[0, 0, 0]], mat: M(0x6b5a3e, .9)}]}),
  national_assault: n => ({gear: 'black', pack: 'none', web: false, coat: .5, arm: ARMB(n),
    members: [m('run', n ? 'law' : 'pzf', -1.3, -1.0, .1, {uni: 'coatG', pants: 'grayp', helm: n ? 'm1' : 'ssh40', helmCol: 0x5a5e55}), m('run', n ? 'garand' : 'mosin', 0, -1.3, 0, {uni: 'coatB', pants: 'brownp', helm: 'flatcap', hatCol: 0x3a3028}),
      m('run', n ? 'carbine' : 'ppsh', 1.3, -.8, -.1, {uni: 'civ5', pants: 'grayp', helm: 'cap', hatCol: 0x444038}), m('stand', n ? 'law' : 'pzf', -.4, .8, .1, {uni: 'coatG', pants: 'jeans', helm: 'none', pose: 'kneel'}), m('stand', null, .9, .9, -.1, {uni: 'coatB', pants: 'brownp', helm: n ? 'm1' : 'ssh40', helmCol: 0x5a5e55, arms: 'point', sling: n ? 'garand' : 'mosin'})]}),
  campaign_engineer: n => gen(n, {pack: n ? 'nato' : 'su',
    members: [m('crouch', 'shovel', -1.2, -.4, .3, {arms: 'dig'}), m('stand', 'detector', .3, -1.1, -.1, {sling: R(n)}), m('stand', null, 1.3, .7, -.3, {item: 'plank', arms: 'shoulderUp'}), m('kneel', null, -.2, .8, 0, {arms: 'tend', sling: R(n)})],
    props: [{t: 'wire', at: [0, -1.9], len: 2.6}, {t: 'sandbags', len: 1.5, layers: 3, at: [-1.4, 1.5], yaw: .3}, {t: 'tape', at: [1.6, -.5], yaw: Z90, len: 1.8, n: 3}, {t: 'dirt', at: [-1.2, -.9], rx: .5, rz: .4}]}),
  deck_sailors: n => n ? {uni: 'dungaree', pants: 'navy', helm: 'm1', helmCol: 0x6f7880, gear: 'tan', pack: 'none', vest: 'life',
    members: [m('aim', 'fal', -1.2, -.7, .1, {y: .12}), m('kneel', 'm60', .3, -1.0, 0, {y: .12}), m('stand', 'pistol', 1.2, .3, -.2, {y: .12, helm: 'sailorUS', vest: undefined}), m('stand', null, -.5, .7, 0, {y: .12, arms: 'carry', item: 'can'})],
    props: [{t: 'deck'}], flag: 'us', flagAt: [-2.1, 1.6], flagH: 1.8}
    : {uni: 'navySU', helm: 'sailorSU', gear: 'black', pack: 'none',
    members: [m('aim', 'ak', -1.2, -.7, .1, {y: .12}), m('kneel', 'pk', .3, -1.0, 0, {y: .12, helm: 'ssh68', helmCol: 0x3a4048}), m('stand', 'pistol', 1.2, .3, -.2, {y: .12, helm: 'peaked', hatM: M(0x111111, .8), band: T.black}), m('stand', null, -.5, .7, 0, {y: .12, arms: 'carry', item: 'can'})],
    props: [{t: 'deck'}], flag: 'su', flagAt: [-2.1, 1.6], flagH: 1.8},
  people_elite: n => gen(n, {vest: 'chest', pack: 'none', ...(n ? {} : {uni: 'm69'}),
    members: [m('run', R(n), -1.4, -1.0, .1), m('run', R(n), .0, -1.4, 0), m('aim', 'mg', 1.4, -.6, -.15), m('kneel', n ? 'law' : 'rpg', -.6, .5, .1), m('stand', null, .7, 1.0, 0, {arms: 'point', helm: n ? 'beret' : 'beret', hatCol: n ? 0x2a4a2a : 0x7a1a1a, sling: R(n)})], flag: n ? 'nato' : 'red', flagAt: [-1.9, 1.8]}),
  people_engineer: n => gen(n, {helm: n ? 'cap' : 'pilotka', hatCol: n ? 0x55593c : 0x7a7350, pack: 'none',
    members: [m('kneel', null, -1.0, -.5, .2, {arms: 'tend', item: 'mine'}), m('crouch', 'shovel', .2, -.8, 0, {arms: 'dig'}), m('stand', null, 1.2, .6, -.3, {arms: 'carry', item: 'box'}), m('stand', 'detector', -.6, 1.0, .2)],
    props: [{t: 'mines', at: [0, -1.6]}, {t: 'tape', at: [0, 1.9], len: 3.4}]}),
  people_at: n => ({gear: 'black', pack: 'none', web: false, arm: ARMB(n), helm: 'cap', hatCol: 0x4a4436,
    members: [m('kneel', 'rpg', -.9, -.6, .2, {uni: n ? 'olive' : 'm69', pants: 'grayp'}), m('prone', 'rpg', .8, -1.3, -.1, {uni: civ(4), pants: civP(1), helm: 'headband', hatCol: 0xc8322a}), m('crouch', null, .3, .6, 0, {uni: civ(0), pants: civP(2), pack: 'tubes', arms: 'crouch', item: 'rocket'}), m('stand', R(n), -1.2, 1.1, .3, {uni: civ(1), pants: civP(0), helm: 'none'})],
    props: [{t: 'bush', at: [-1.7, -1.5]}, {t: 'bush', at: [1.7, -.6], seed: 4}, {t: 'grass', at: [0, -1.9], n: 10}]}),
  suicide_militia: n => ({gear: 'black', pack: 'none', web: false, vest: 'bomb', helm: 'headband', hatCol: n ? 0xeeeeee : 0xc8322a,
    members: [m('run', null, -1.0, -.9, .15, {uni: civ(4), pants: civP(1), arms: 'swing'}), m('run', null, .4, -1.2, -.05, {uni: civ(0), pants: civP(0), arms: 'swing'}), m('run', R(n), 1.1, .4, -.15, {uni: civ(5), pants: civP(2), vest: 'chest'}), m('stand', null, -.6, .9, .1, {uni: civ(1), pants: civP(3), arms: 'carry', item: 'charge', helm: 'none'})]}),
  mountain: n => gen(n, {helm: 'cap', hatCol: n ? 0x55593c : 0x7a7350, star: !n, pack: 'rope',
    members: [m('aim', R(n), 0, -.3, 0, {y: .85}), m('stand', null, -1.4, .9, .5, {arms: 'sky', sling: R(n)}), m('prone', 'mg', 1.2, -1.2, -.2, {y: .1}), m('kneel', R(n), -1.2, -1.2, .3, {pack: 'skis'})],
    props: [{t: 'bigrock', at: [0, .1], s: .9}, {t: 'rope', a: [.25, 1.55, .0], c: [-1.3, 0, .9]}, {t: 'snow', rx: 2.2, rz: 2.0}]}),
  flamethrower: n => gen(n, {
    members: [m('stand', 'flamethrower', -.6, -.6, .1), m('kneel', 'flamethrower', .9, -.2, -.1), m('kneel', R(n), -1.5, .8, .2), m('stand', R(n), .6, 1.1, -.1, {arms: 'point'})],
    props: [{t: 'flame', at: [-.62, -1.35], y: 1.0, len: 1.4}, {t: 'drums', at: [1.4, 1.2], n: 1}]}),
  logistics: n => gen(n, {helm: n ? 'cap' : 'pilotka', hatCol: n ? 0x55593c : 0x7a7350, pack: 'none',
    members: [m('stand', null, -1.0, -.8, .2, {arms: 'carry', item: 'box'}), m('stand', null, .2, -1.2, 0, {arms: 'carry', item: 'drum'}), m('stand', null, 1.4, .4, -.4, {arms: 'carry', item: 'clip', helm: n ? 'm1' : 'ssh68'})],
    props: [{t: 'cart', at: [-.9, .9], yaw: .3}, {t: 'crates', at: [.6, 1.3], list: [[0, 0, 0], [.66, 0, 0], [.3, .42, 0], [0, 0, .5]]}, {t: 'drums', at: [1.4, -1.4], n: 2}]}),
  dux: n => ({uni: 'blackU', helm: 'peaked', hatM: M(0x1d1d20, .85), band: M(0x111111, .8), gear: 'black', pack: 'none', web: false,
    members: [m('stand', null, 0, .2, 0, {y: .6, arms: 'point', epaulet: T.brass, scarf: 0x1a1a1a}), m('att', 'rifle', -1.4, -.4, 0, {carryUp: true, helm: 'ssh40', helmCol: 0x1d1d20}), m('att', 'rifle', 1.4, -.4, 0, {carryUp: true, helm: 'ssh40', helmCol: 0x1d1d20})],
    props: [{t: 'podium', at: [0, .2]}], flag: 'dux', flagAt: [-1.8, 1.3], flagH: 2.8}),
  // ── 미군/서방 ──
  airborne: {uni: 'woodland', helm: 'pasgt', helmM: uniM('woodland'), skins: [0xd8ae8a, 0x8a5c3e, 0xc89a78, 0xb98a68], flag: 'aa', flagAt: [-1.9, 1.8],
    members: [m('crouch', null, 1.5, .6, -.8, {arms: 'carry'}), m('aim', 'rifle', -1.2, -.8, .2), m('kneel', 'm60', .3, -1.3), m('stand', null, -.5, .8, 0, {helm: 'beret', hatCol: 0x6b1a24, arms: 'point', sling: 'rifle'})],
    props: [{t: 'parachute', at: [.4, 1.2], tx: 1.0, tz: -.6, col: 0x5d6044}]},
  marine: {uni: 'erdl', helm: 'm1', helmM: uniM('erdl'), skins: [0xd8ae8a, 0x8a5c3e, 0xc89a78, 0xb98a68, 0xe0b898], flag: 'usmc', flagAt: [1.9, 1.8],
    members: [m('run', 'rifle', -1.4, -1.0, .1), m('aim', 'rifle', .0, -1.3), m('prone', 'm60', 1.3, -1.6, -.1), m('kneel', 'law', -.6, .4, .1), m('stand', null, .8, .8, -.1, {arms: 'point', sling: 'rifle', pack: 'radio'})],
    props: [{t: 'sand', rx: 2.4, rz: 2.2}]},
  inf_us_m60_team: {uni: 'woodland', helm: 'pasgt', helmM: uniM('woodland'), skins: [0xd8ae8a, 0x8a5c3e, 0xc89a78, 0xb98a68],
    members: [m('prone', 'm60', -.3, -.7, 0), m('prone', null, .45, -.6, -.3, {arms: 'prone'}), m('kneel', null, 1.3, .7, -.3, {arms: 'carry', item: 'can', pose: 'crouch'}), m('kneel', 'rifle', -1.4, .6, .3)],
    props: [{t: 'sandbags', r: 1.8, a0: -.6, a1: .6, layers: 1, at: [0, .3]}, {t: 'cans', at: [.6, .4]}]},
  inf_us_combat_medic: {uni: 'woodland', helm: 'pasgt', helmM: uniM('woodland'), skins: [0x8a5c3e, 0xd8ae8a, 0xc89a78],
    members: [m('lie', null, 0, -.2, Z90, {pack: 'none'}), m('kneel', null, .2, .55, PI, {arms: 'tend', bag: 'medic', rc: true, arm: M(0xffffff, .8), pack: 'medic'}), m('kneel', 'rifle', -1.4, -1.2, .3)],
    props: [{t: 'medbox', at: [1.0, -.1]}, {t: 'smoke', at: [1.6, 1.4]}]},
  eu_nato_recoilless: {uni: 'woodland', helm: 'pasgt', helmM: uniM('woodland'), skins: [0xd8ae8a, 0x8a5c3e, 0xc89a78],
    members: [m('crouch', null, .45, .7, 0, {arms: 'crouch'}), m('stand', null, -1.0, 1.3, .3, {arms: 'carry', item: 'shell'}), m('stand', 'binoculars', 1.5, .2, -.3)],
    props: [{t: 'm40', at: [0, -.2]}, {t: 'crates', at: [-1.4, .2], list: [[0, 0, 0]], mat: M(0x4b5a32, .8)}]},
  formation_us_engineer: {uni: 'woodland', helm: 'pasgt', helmM: uniM('woodland'), skins: [0xd8ae8a, 0x8a5c3e, 0xc89a78, 0xb98a68], flag: 'eng', flagAt: [-1.9, 1.8],
    members: [m('kneel', null, -.9, -.9, .2, {arms: 'tend', item: 'charge'}), m('stand', 'detector', .6, -1.0, -.1, {sling: 'rifle'}), m('crouch', 'shovel', 1.3, .7, -.3, {arms: 'dig'}), m('stand', null, -.4, .7, 0, {arms: 'carry', item: 'wire'})],
    props: [{t: 'wire', at: [0, -1.9], len: 3.2}, {t: 'sandbags', len: 1.6, layers: 3, at: [.4, 1.6]}, {t: 'tape', at: [1.8, -.2], yaw: Z90, len: 1.6, n: 3}]},
  nato_de_rifle: {uni: 'moleskin', helm: 'm1', helmCol: 0x4b4f3a, net: true, gear: 'us', pack: 'nato', flag: 'de', flagAt: [-1.9, 1.8], skins: [0xe0b898, 0xd8ae8a, 0xc89a78],
    members: [m('aim', 'g3', -1.4, -.9, .2), m('kneel', 'g3', -.2, -.6), m('prone', 'mg3', 1.0, -1.6, -.1), m('kneel', 'carlg', 1.4, .3, -.2), m('stand', 'g3', -.3, 1.0, 0, {arms: 'point'})]},
  nato_de_paratroopers: {uni: 'moleskin', helm: 'beret', hatCol: 0x6b1a24, gear: 'us', pack: 'ruck', flag: 'de', flagAt: [1.9, 1.8], skins: [0xe0b898, 0xd8ae8a, 0xc89a78],
    members: [m('run', 'g3', -1.3, -1.1, .1), m('run', 'mg3', .2, -1.3, -.05, {helm: 'm1', helmCol: 0x4b4f3a, net: true}), m('kneel', 'pzf', 1.3, -.2, -.2, {helm: 'm1', helmCol: 0x4b4f3a}), m('stand', 'g3', -.5, .8, .1, {arms: 'point', pack: 'radio'})]},
  nato_fr_special: {uni: 'lizard', helm: 'beret', hatCol: 0x8b1a30, gear: 'tan', pack: 'ruck', flag: 'fr', flagAt: [-1.9, 1.8], skins: [0xe0b898, 0xc89a78, 0x8a5c3e],
    members: [m('crouch', 'famas', -1.1, -.8, .2), m('kneel', 'famas', .5, -1.0, -.1, {helm: 'boonie', hatCol: 0x8c8b60}), m('prone', 'fal', 1.4, -.1, -.2), m('stand', 'pistol', -.3, .9, 0, {pack: 'radio'})],
    props: [{t: 'zodiac', at: [.7, 1.5], yaw: Z90 + .2, s: .7}, {t: 'water', at: [.7, 1.5], rx: 1.4, rz: 1.0}]},
  nato_uk_sas: {uni: 'black', helm: 'gasmask', gear: 'black', pack: 'none', vest: 'armor', flag: 'uk', flagAt: [1.9, 1.8], skins: [0xe0b898, 0xd8ae8a],
    members: [m('aim', 'mp5', -.9, -.8, .3), m('crouch', 'mp5', -.2, -.3, .2), m('kneel', 'rifle', 1.2, .6, -.3, {uni: 'dpm', helm: 'beret', hatCol: 0xc2b48a, vest: undefined, gear: 'us', pack: 'ruck'}), m('stand', 'pistol', -1.3, .8, .4)],
    props: [{t: 'wall', at: [-.2, -1.6], len: 2.0, h: 1.5, len2: 1.0}, {t: 'rope', a: [-1.15, 1.5, -1.55], c: [-1.1, 0, -.9]}]},
  nato_uk_milan: {uni: 'dpm', helm: 'pasgt', helmM: uniM('dpm'), gear: 'us', pack: 'nato', flag: 'uk', flagAt: [-1.9, 1.8], skins: [0xe0b898, 0xd8ae8a, 0xc89a78],
    members: [m('prone', null, 0, .55, 0, {arms: 'prone'}), m('kneel', null, 1.1, .4, -.3, {arms: 'carry', pack: 'tubes', pose: 'crouch'}), m('kneel', 'fal', -1.3, .2, .3)],
    props: [{t: 'milan', at: [0, -.5]}, {t: 'sandbags', r: 1.6, a0: -.5, a1: .5, layers: 1, at: [0, .4]}]},
  inf_it_alpini: {uni: 'it', helm: 'alpino', hatCol: 0x5a5e40, gear: 'us', pack: 'ruck', flag: 'it', flagAt: [1.9, 1.8], skins: [0xe0b898, 0xd8ae8a, 0xc89a78, 0xc2946e],
    members: [m('aim', 'garand', -.3, -.2, 0, {y: .8}), m('stand', 'garand', -1.4, 1.0, .4, {pack: 'skis'}), m('prone', 'mg3', 1.3, -1.3, -.15), m('kneel', null, 1.1, 1.0, -.3, {arms: 'bino', weapon: 'binoculars'})],
    props: [{t: 'bigrock', at: [-.3, .1], s: .85}, {t: 'snow', rx: 2.3, rz: 2.1}]},
  inf_be_mag_team: {uni: 'jigsaw', helm: 'm1', helmCol: 0x4d5636, net: true, gear: 'us', flag: 'be', flagAt: [-1.9, 1.8], skins: [0xe0b898, 0xd8ae8a, 0xc89a78],
    members: [m('crouch', null, 0, .45, 0, {arms: 'aim', pack: 'none'}), m('kneel', null, .9, .6, -.4, {arms: 'carry', item: 'can', pose: 'crouch'}), m('aim', 'fal', -1.3, .0, .2), m('kneel', 'fal', 1.4, -.9, -.2)],
    props: [{t: 'tripodmg', at: [0, -.15], w: 'mag'}, {t: 'cans', at: [.4, 1.3]}]},
  me_il_reserve_rifle: {uni: 'israeli', helm: 'm1', helmCol: 0x5e5f42, net: true, gear: 'us', flag: 'il', flagAt: [-1.9, 1.8], skins: [0xd8ae8a, 0xc89a78, 0xb98a68, 0xe0b898, 0xc2946e],
    members: [m('aim', 'fal', -1.4, -.9, .2), m('kneel', 'galil', -.2, -.7), m('prone', 'mag', 1.0, -1.6, -.1), m('stand', 'uzi', 1.4, .3, -.2, {helm: 'cap', hatCol: 0x6b6a4c}), m('stand', 'fal', -.3, 1.0, 0, {pack: 'radio'})]},
  me_il_paratrooper: {uni: 'israeli', helm: 'm1', helmCol: 0x5e5f42, net: true, gear: 'us', bootM: M(0x7a3a22, .6), flag: 'il', flagAt: [1.9, 1.8], skins: [0xd8ae8a, 0xc89a78, 0xb98a68, 0xe0b898],
    members: [m('run', 'galil', -1.4, -1.1, .1), m('run', 'uzi', .1, -1.4), m('run', 'galil', 1.3, -.4, -.1), m('stand', 'galil', -.4, .9, 0, {helm: 'beret', hatCol: 0x7a1a28, arms: 'point'})]},
  me_il_at_team: {uni: 'israeli', helm: 'm1', helmCol: 0x5e5f42, gear: 'us', flag: 'il', flagAt: [-1.9, 1.8], skins: [0xd8ae8a, 0xc89a78, 0xb98a68],
    members: [m('crouch', null, .1, .8, 0, {arms: 'bino'}), m('kneel', 'law', 1.5, -.6, -.2), m('stand', null, -1.0, 1.2, .3, {arms: 'carry', item: 'rocket'})],
    props: [{t: 'tow', at: [0, -.1]}]},
  eu_nato_police: {uni: 'depol', pants: 'beige', gear: 'black', pack: 'none', web: false, skins: [0xe0b898, 0xd8ae8a, 0xc89a78, 0xe0b898],
    members: [m('stand', 'shield', -1.0, -.9, .1, {helm: 'riot'}), m('stand', 'shield', .2, -1.1, 0, {helm: 'riot'}), m('aim', 'mp5', 1.3, -.3, -.2, {helm: 'peaked', hatM: M(0xf0f0ea, .7), band: M(0x2a3a2a, .8)}), m('stand', 'megaphone', -.4, .8, .1, {helm: 'peaked', hatM: M(0xf0f0ea, .7), band: M(0x2a3a2a, .8)})],
    props: [{t: 'barrier', at: [0, -1.8], cols: ['#e8e8e8', '#d22']}]},
  eu_nato_citizen: {gear: 'black', pack: 'none', web: false, arm: M(0xef7d00, .8), helm: 'whitehelm', flag: 'cd', flagAt: [1.9, 1.8], skins: [0xe0b898, 0xd8ae8a, 0xc89a78, 0xe0b898],
    members: [m('aim', 'garand', -1.3, -.8, .2, {uni: civ(1), pants: civP(0)}), m('kneel', 'enfield', 0, -1.0, 0, {uni: civ(4), pants: civP(1), helm: 'flatcap', hatCol: 0x4a4038}), m('stand', null, 1.3, .2, -.3, {uni: civ(6), pants: civP(2), arms: 'carry', item: 'box'}), m('stand', null, -.4, .9, 0, {uni: civ(2), pants: civP(3), arms: 'point', bag: 'medic'})],
    props: [{t: 'sandbags', len: 2.4, layers: 2, at: [-.5, -1.7]}, {t: 'medbox', at: [1.0, 1.2]}]},
  nordic_se_mech_infantry: {uni: 'splinter', helm: 'm37', helmM: uniM('splinter'), gear: 'us', flag: 'se', flagAt: [-1.9, 1.8], skins: [0xe8c4a0, 0xe0b898, 0xd8ae8a, 0xe8c4a0],
    members: [m('aim', 'g3', -1.3, -.9, .2), m('kneel', 'carlg', .0, -.7), m('prone', 'mag', 1.2, -1.5, -.1), m('stand', 'g3', .2, 1.0, 0, {arms: 'point'})]},
  nordic_no_infantry: {uni: 'wetsuit', helm: 'beanie', hatCol: 0x1a1c20, gear: 'black', pack: 'none', paint: true, flag: 'no', flagAt: [1.9, 1.9], flagH: 2.0, skins: [0xe8c4a0],
    members: [m('kneel', 'g3', -.25, -.6, 0, {y: .08}), m('crouch', 'paddle', .2, .3, 0, {y: .08, arms: 'paddle'}), m('aim', 'mp5', -1.5, 1.2, .4, {pack: 'ruck', gear: 'black'})],
    props: [{t: 'water', rx: 1.4, rz: 2.2, at: [0, 0]}, {t: 'zodiac', at: [0, 0], len: 3.0}]},
  nordic_fi_infantry: {uni: 'snow', helm: 'hood', gear: 'tan', pack: 'ruck', web: false, skis: true, flag: 'fi', flagAt: [-1.9, 1.8], skins: [0xe8c4a0, 0xe0b898, 0xe8c4a0],
    members: [m('stand', 'ak', -1.0, -.6, .2), m('stand', 'ak', .4, -1.1, .05, {pack: 'radio'}), m('kneel', 'binoculars', 1.3, .4, -.2, {skis: false})],
    props: [{t: 'snow', rx: 2.4, rz: 2.3}, {t: 'sled', at: [-.4, 1.2], yaw: .2}]},
  // ── 바르샤바 조약 ──
  spetsnaz: {uni: 'klmk', helm: 'balaclava', gear: 'su', pack: 'ruck', paint: false, skins: [0xd8ae8a],
    members: [m('crouch', 'aks', -1.0, -.6, .2), m('prone', 'svd', .5, -1.4, -.1, {helm: 'hood'}), m('kneel', 'pistol', 1.2, .2, -.3, {helm: 'beret', hatCol: 0x2a5aa8}), m('stand', 'aks', -.4, .9, .1, {helm: 'hood', pack: 'radio'})],
    props: [{t: 'bush', at: [-1.6, -1.5]}, {t: 'bush', at: [1.7, -1.4], seed: 5}, {t: 'grass', at: [0, -.6], n: 10}]},
  czech_at_infantry: {uni: 'czrain', helm: 'ssh40', helmCol: 0x4a5534, gear: 'su', pack: 'su', flag: 'cs', flagAt: [1.9, 1.9], flagH: 2.0, skins: [0xe0b898, 0xd8ae8a, 0xc89a78],
    members: [m('crouch', null, .45, .95, 0, {arms: 'crouch'}), m('kneel', null, -.9, 1.2, .4, {arms: 'carry', item: 'shell', pose: 'crouch'}), m('stand', 'binoculars', 1.4, .2, -.3)],
    props: [{t: 'vz59', at: [0, -.4]}]},
  wp_ro_guard: {uni: 'ro', helm: 'peaked', hatM: M(0x6c6a47, .85), band: M(0xb3261e, .7), gear: 'su', pack: 'none', flag: 'ro', flagAt: [0, 1.6], flagH: 2.8, skins: [0xd8ae8a, 0xc89a78, 0xe0b898, 0xc2946e],
    members: [m('att', 'ak', -1.5, -.6, 0, {carryUp: true}), m('att', 'ak', -.5, -.6, 0, {carryUp: true}), m('att', 'ak', .5, -.6, 0, {carryUp: true}), m('att', 'ak', 1.5, -.6, 0, {carryUp: true}), m('stand', 'sabre', -1.2, .8, 0, {arms: 'sabre', epaulet: T.brass})]},
  wp_hu_capital: {uni: 'hu', helm: 'ssh68', helmCol: 0x5b6440, gear: 'su', pack: 'su', mark: 'warsaw', flag: 'hu', flagAt: [1.9, 1.8], skins: [0xe0b898, 0xd8ae8a, 0xc89a78],
    members: [m('aim', 'aks', -1.2, -.5, .2), m('kneel', 'pk', .3, -.6, 0), m('kneel', 'rpg', 1.4, .5, -.2), m('stand', 'aks', -.6, 1.0, .1, {arms: 'point'})],
    props: [{t: 'blocks', at: [0, -1.4]}, {t: 'hedgehog', at: [-1.6, -1.6]}]},
  aux_ddr_rifle: {uni: 'strich', helm: 'm56', helmCol: 0x4f5440, gear: 'su', pack: 'su', flag: 'dd', flagAt: [-1.9, 1.8], skins: [0xe0b898, 0xd8ae8a, 0xc89a78],
    members: [m('prone', 'pk', .3, -1.2, 0), m('kneel', 'ak', -1.1, -.3, .2), m('stand', null, 1.0, .6, -.3, {arms: 'carry', item: 'can'})],
    props: [{t: 'crates', at: [-.6, 1.2], list: [[0, 0, 0], [.66, 0, 0]], mat: M(0x4b5a32, .8)}]},
  eu_ddr_rifle: {uni: 'strich', helm: 'm56', helmCol: 0x4f5440, gear: 'su', pack: 'su', flag: 'dd', flagAt: [1.9, 1.8], skins: [0xe0b898, 0xd8ae8a, 0xc89a78, 0xe8c4a0, 0xd8ae8a],
    members: [m('aim', 'ak', -1.5, -1.0, .2), m('aim', 'ak', -.3, -1.3), m('prone', 'rpk', 1.1, -1.6, -.1), m('kneel', 'rpg', 1.4, .2, -.2), m('stand', 'pistol', -.6, .9, .1, {helm: 'peaked', hatM: M(0x6d7069, .85), band: M(0x2d3a2a, .8)})]},
  inf_ddr_border_recon: {uni: 'strich', helm: 'feldmutze', hatM: uniM('strich'), gear: 'su', pack: 'none', skins: [0xe0b898, 0xd8ae8a],
    members: [m('stand', 'binoculars', -.8, -.5, .2), m('stand', 'ak', .9, .3, -.2, {arms: 'side', sling: 'ak'})],
    props: [{t: 'dog', at: [.9, -.6], yaw: -.2}, {t: 'borderpost', at: [-1.6, -1.6]}, {t: 'rope', a: [.7, .9, .2], c: [.9, .5, -.35]}, {t: 'grass', at: [1.2, 1.3], n: 8}]},
  aux_pl_at: {uni: 'plrain', helm: 'ssh68', helmCol: 0x4e5a36, gear: 'su', pack: 'su', flag: 'pl', flagAt: [-1.9, 1.8], skins: [0xe0b898, 0xd8ae8a, 0xc89a78],
    members: [m('kneel', 'rpg', -1.1, -.6, .2), m('kneel', null, 1.0, .8, -.3, {arms: 'tend'}), m('stand', 'ak', -.2, 1.0, .1, {arms: 'side', sling: 'ak', pack: 'tubes'})],
    props: [{t: 'sagger', at: [.9, -.6], yaw: 0}]},
  wp_pl_rifle: {uni: 'plrain', helm: 'ssh68', helmCol: 0x4e5a36, gear: 'su', pack: 'su', flag: 'pl', flagAt: [1.9, 1.8], skins: [0xe0b898, 0xd8ae8a, 0xc89a78, 0xe8c4a0, 0xd8ae8a],
    members: [m('aim', 'ak', -1.4, -.9, .2), m('kneel', 'ak', -.2, -.7, 0, {helm: 'cap', hatM: uniM('plrain')}), m('prone', 'pk', 1.0, -1.6, -.1), m('kneel', 'rpg', 1.4, .3, -.2), m('stand', 'ak', -.4, 1.0, 0, {arms: 'point'})]},
  aux_hu_light: {uni: 'hu', helm: 'cap', hatM: uniM('hu'), star: true, gear: 'su', pack: 'su', skins: [0xe0b898, 0xd8ae8a, 0xc89a78],
    members: [m('run', 'aks', -1.1, -.9, .15), m('run', 'aks', .3, -1.1, -.05), m('run', 'rpk', 1.2, .3, -.15)],
    props: [{t: 'grass', at: [-1, 1], n: 10}, {t: 'grass', at: [1, 1.2], n: 8, seed: 9}]},
  aux_ro_mountain: {uni: 'ro', helm: 'bigberet', hatCol: 0x1a1a1a, gear: 'su', pack: 'skis', flag: 'ro', flagAt: [1.9, 1.8], skins: [0xd8ae8a, 0xc89a78, 0xe0b898],
    members: [m('aim', 'ak', -.2, -.4, 0, {y: .7}), m('stand', 'ak', -1.4, 1.0, .4, {pack: 'rope'}), m('kneel', 'binoculars', 1.2, .7, -.3)],
    props: [{t: 'bigrock', at: [-.2, -.1], s: .75}, {t: 'snow', rx: 2.2, rz: 2.0}]},
  af_su_grenadiers: {...SU_AF, members: [m('crouch', null, .1, .6, 0, {arms: 'aim'}), m('stand', null, -1.2, .9, .4, {arms: 'carry', item: 'drum'}), m('stand', 'binoculars', 1.3, .4, -.3, {helm: 'ssh68', helmCol: 0x5b6440})],
    props: [{t: 'ags17', at: [0, -.15]}, {t: 'rock', at: [-1.5, -1.3], size: .9}, {t: 'sand', rx: 2.3, rz: 2.1}]},
  af_su_at_team: {...SU_AF, helm: 'ssh68', helmCol: 0x5b6440, members: [m('crouch', null, .4, .7, 0, {arms: 'crouch'}), m('stand', null, -1.1, 1.0, .3, {arms: 'carry', item: 'shell'}), m('kneel', 'ak', 1.5, -.5, -.2, {helm: 'panama'})],
    props: [{t: 'spg9', at: [0, -.3]}, {t: 'sandbags', r: 1.9, a0: -.7, a1: .7, layers: 2, at: [0, .4]}, {t: 'sand', rx: 2.3, rz: 2.1}]},
  af_su_heavy: {...SU_AF, helm: 'ssh68', helmCol: 0x5b6440, vest: 'armor', pack: 'none', mark: 'warsaw',
    members: [m('stand', 'pk', -1.3, -.9, .15), m('aim', 'ak', .0, -1.2), m('kneel', 'rpg', 1.3, -.4, -.2), m('run', 'ak', -.6, .7, .1), m('stand', 'rpk', .9, 1.0, -.1)], props: [{t: 'sand', rx: 2.3, rz: 2.1}]},
  af_su_mountain: {...SU_AF, pack: 'ruck', members: [m('prone', 'pk', -.2, -.5, 0, {y: .82}), m('aim', 'svd', 1.3, .6, -.3), m('stand', 'ak', -1.4, 1.0, .4, {pack: 'rope'})],
    props: [{t: 'bigrock', at: [-.2, .2], s: .9}, {t: 'rock', at: [1.5, -1.2], size: .8, seed: 3}]},
  af_su_conscript: {uni: 'm69', helm: 'pilotka', hatCol: 0x7a7350, gear: 'su', pack: 'su', skins: [0xd8ae8a, 0xc89a78, 0xe0b898, 0xc2946e],
    members: [m('stand', 'ak', -1.0, -.8, .1), m('stand', 'ak', .9, -.7, -.2, {arms: 'side', sling: 'ak'}), m('kneel', 'ak', -.1, -1.3), m('stand', 'binoculars', .3, 1.0, 0, {helm: 'ssh68', helmCol: 0x5b6440})],
    props: [{t: 'barrier', at: [0, -1.9], cols: ['#d22', '#eee']}, {t: 'sandbags', r: 1.3, a0: 1.6, a1: 3.0, layers: 3, at: [0, .2]}]},
  inf_su_ags17: {uni: 'm69', helm: 'ssh68', helmCol: 0x5b6440, mark: 'warsaw', gear: 'su', pack: 'su', skins: [0xd8ae8a, 0xc89a78, 0xe0b898],
    members: [m('crouch', null, .1, .6, 0, {arms: 'aim'}), m('kneel', null, -1.1, .9, .4, {arms: 'carry', item: 'drum', pose: 'crouch'}), m('stand', 'ak', 1.4, .6, -.3, {arms: 'point'})],
    props: [{t: 'ags17', at: [0, -.15]}, {t: 'sandbags', r: 1.5, a0: -.7, a1: .7, layers: 2, at: [0, .4]}, {t: 'crates', at: [1.4, -1.0], list: [[0, 0, 0]], mat: M(0x4b5a32, .8)}]},
  inf_su_svd: {uni: 'klmk', helm: 'hood', gear: 'su', pack: 'none', skins: [0xd8ae8a, 0xc89a78, 0xe0b898],
    members: [m('prone', 'svd', -.7, -.9, .1), m('kneel', 'svd', 1.0, -.3, -.2), m('prone', 'binoculars', .1, -.5, 0, {arms: 'bino'})],
    props: [{t: 'bush', at: [-1.4, -1.8]}, {t: 'bush', at: [1.5, -1.5], seed: 7}, {t: 'grass', at: [0, -1.6], n: 12}]},
  inf_ro_field_medic: {uni: 'ro', helm: 'ssh68', helmCol: 0x5b6440, rc: true, gear: 'su', pack: 'none', flag: 'ro', flagAt: [1.9, 1.8], skins: [0xd8ae8a, 0xc89a78, 0xe0b898, 0xc2946e],
    members: [m('march', null, 0, -1.2, 0, {arms: 'lift'}), m('march', null, 0, 1.2, 0, {arms: 'lift'}), m('lie', null, 0, 0, PI, {y: .85, rc: false, helm: 'none', pack: 'none'}), m('stand', null, -1.3, 0, .2, {bag: 'medic', arms: 'point', pack: 'medic'})],
    props: [{t: 'stretcher', h: .86, legs: false, len: 2.6}]},
  eu_wp_recoilless: {uni: 'm69', helm: 'ssh68', helmCol: 0x5b6440, mark: 'warsaw', gear: 'su', pack: 'su', skins: [0xd8ae8a, 0xc89a78, 0xe0b898],
    members: [m('crouch', null, .35, .75, 0, {arms: 'crouch'}), m('stand', null, -1.1, 1.1, .3, {arms: 'carry', item: 'shell'}), m('stand', 'binoculars', 1.4, .1, -.3)],
    props: [{t: 'b10', at: [0, -.3]}]},
  eu_wp_cavalry: {uni: 'khaki', helm: 'kubanka', gear: 'su', pack: 'none', web: true, skins: [0xd8ae8a, 0xc89a78, 0xe0b898],
    members: [m('ride', null, -1.25, -.2, 0, {y: .62, arms: 'sabre', weapon: 'sabre'}), m('ride', null, 0, .5, 0, {y: .62, arms: 'wave', weapon: 'flagwave', flagKind: 'su'}), m('ride', null, 1.25, -.1, 0, {y: .62, sling: 'ak'})],
    props: [{t: 'horse', at: [-1.25, -.2], col: 0x6b4428}, {t: 'horse', at: [0, .5], col: 0x2a1e16, mane: 0x111111, blanket: 0x6a1a1a}, {t: 'horse', at: [1.25, -.1], col: 0x8a5a32}]},
  bg_mountain: {uni: 'bg', helm: 'cap', hatCol: 0x5d5e3e, star: true, gear: 'su', pack: 'ruck', flag: 'bg', flagAt: [1.9, 1.8], skins: [0xd8ae8a, 0xc89a78, 0xc2946e],
    members: [m('crouch', null, .55, .2, 0, {arms: 'carry', item: 'shell', y: .25}), m('kneel', null, -.5, .3, .3, {arms: 'tend', y: .25}), m('stand', 'binoculars', 1.4, -1.2, -.2, {helm: 'ssh68', helmCol: 0x5b6440})],
    props: [{t: 'rock', at: [0, .3], size: 1.0, n: 1, seed: 2}, {t: 'mortar', at: [0, -.4], y: .25}, {t: 'rock', at: [-1.5, -1.3], size: .9, seed: 3}, {t: 'rock', at: [1.5, 1.4], size: .7, seed: 1}]},
  bg_68_recon: {uni: 'bgcamo', helm: 'beret', hatCol: 0x9a1a24, gear: 'su', pack: 'ruck', flag: 'bg', flagAt: [-1.9, 1.8], skins: [0xd8ae8a, 0xc89a78, 0xc2946e],
    members: [m('prone', 'binoculars', -.5, -1.2, .1, {arms: 'bino'}), m('kneel', 'aks', .9, -.6, -.2), m('crouch', 'aks', -.2, .7, .1, {pack: 'radio'})],
    props: [{t: 'grass', at: [-.4, -1.9], n: 12}, {t: 'bush', at: [1.6, 1.0]}]},
  formation_nato_engineer: {gear: 'us', flag: 'nato', flagAt: [-1.9, 1.8],
    members: [m('stand', null, -1.1, -.5, Z90, {arms: 'lift', uni: 'moleskin', helm: 'm1', helmCol: 0x4b4f3a, skin: 0xe0b898}), m('stand', null, 1.1, -.5, Z90, {arms: 'lift', uni: 'dpm', helm: 'pasgt', helmM: uniM('dpm'), skin: 0xd8ae8a}),
      m('crouch', 'shovel', 1.1, 1.0, -.3, {arms: 'dig', uni: 'woodland', helm: 'pasgt', helmM: uniM('woodland'), skin: 0x8a5c3e}), m('stand', 'detector', -.6, 1.2, .2, {uni: 'jigsaw', helm: 'm1', net: true, skin: 0xe0b898})],
    props: [{t: 'water', at: [0, -1.4], rx: 2.0, rz: .5}, {t: 'planks', at: [-.3, -1.4], yaw: Z90, n: 3}, {t: 'girder', at: [0, -.5], len: 2.8}]},
  formation_warsaw_engineer: {gear: 'su', flag: 'warsaw', flagAt: [1.9, 1.8],
    members: [m('kneel', null, -1.1, -.5, .2, {arms: 'tend', item: 'mine', uni: 'm69', helm: 'ssh68', helmCol: 0x5b6440, mark: 'warsaw'}), m('stand', 'detector', .3, -1.0, -.1, {uni: 'strich', helm: 'm56', helmCol: 0x4f5440}),
      m('stand', null, 1.3, .6, -.3, {arms: 'carry', item: 'box', uni: 'plrain', helm: 'ssh68', helmCol: 0x4e5a36}), m('crouch', 'shovel', -.5, .9, .2, {arms: 'dig', uni: 'czrain', helm: 'ssh40', helmCol: 0x4a5534})],
    props: [{t: 'mines', at: [-.2, -1.9]}, {t: 'tape', at: [0, 1.9], len: 3.4}, {t: 'crates', at: [-1.5, 1.4], list: [[0, 0, 0]], mat: M(0x4b5a32, .8)}]},
  // ── 아프간 ──
  af_mj_at_rifle: {skins: AF_SKIN, gear: 'tan', pack: 'none', web: false,
    members: [m('prone', 'ptrd', -.4, -.6, .1, {...afgh(0), y: .55}), m('kneel', 'enfield', 1.2, .2, -.2, afgh(1)), m('stand', 'binoculars', -1.3, 1.0, .3, {...afgh(2), pack: 'bedroll'})],
    props: [{t: 'bigrock', at: [-.4, .3], s: .7}, {t: 'rock', at: [1.6, -1.2], size: .7, seed: 3}]},
  af_mj_engineer: {skins: AF_SKIN, gear: 'tan', pack: 'none', web: false,
    members: [m('crouch', 'shovel', -1.2, -.6, .3, {...afgh(3), arms: 'dig'}), m('kneel', null, .2, -1.2, 0, {...afgh(1), arms: 'tend', item: 'mine'}), m('stand', null, -.9, .9, Z90 * .3, {...afgh(4), arms: 'reins', sling: 'enfield'})],
    props: [{t: 'horse', at: [.7, .9], s: .8, col: 0x7a7068, mane: 0x3a3430, ears: 2.2, saddle: false, yaw: .3}, {t: 'crates', at: [.7, .9], y: .62, yaw: .3, list: [[-.33, 0, 0], [.33, 0, 0]]}, {t: 'rock', at: [1.6, -1.4], size: .8}]},
  af_mj_light: {skins: AF_SKIN, gear: 'tan', pack: 'none', web: false,
    members: [m('run', 'ak', -1.3, -1.0, .1, afgh(0)), m('run', 'enfield', .1, -1.3, -.05, afgh(1)), m('run', 'ak', 1.3, -.5, -.1, {...afgh(2), pack: 'bedroll'}), m('run', 'flagwave', -.3, .7, 0, {...afgh(3), flagKind: 'mj'})]},
  af_mj_rpg: {skins: AF_SKIN, gear: 'tan', pack: 'none', web: false,
    members: [m('kneel', 'rpg', -.9, -.3, .2, afgh(1)), m('kneel', 'rpg', .9, -.1, -.2, afgh(2)), m('crouch', null, .1, .9, 0, {...afgh(4), pack: 'tubes', arms: 'crouch', item: 'rocket'})],
    props: [{t: 'rock', at: [-.9, -1.3], size: 1.0, seed: 2}, {t: 'rock', at: [1.0, -1.2], size: .9, seed: 4}]},
  af_mj_sniper: {skins: AF_SKIN, gear: 'tan', pack: 'none', web: false,
    members: [m('prone', 'svd', -.4, -.5, .1, {...afgh(2), y: .55, pack: 'bedroll'}), m('kneel', 'enfieldS', 1.3, .3, -.2, afgh(0)), m('prone', 'binoculars', 1.1, -1.2, -.1, {...afgh(3), arms: 'bino'})],
    props: [{t: 'bigrock', at: [-.4, .4], s: .7}]},
  af_mj_stinger: {skins: AF_SKIN, gear: 'tan', pack: 'none', web: false,
    members: [m('stand', 'stinger', -.3, -.3, 0, afgh(1)), m('stand', null, 1.1, .4, -.3, {...afgh(0), arms: 'sky', sling: 'ak'}), m('kneel', null, -1.3, .9, .4, {...afgh(4), arms: 'crouch', pose: 'crouch'})],
    props: [{t: 'crates', at: [-1.2, .2], list: [[0, 0, 0]], mat: M(0x4b5a32, .8)}, {t: 'rock', at: [1.4, -1.3], size: .8}, {t: 'rock', at: [-1.5, -1.5], size: .7, seed: 3}]},
  // ── 군악대 ──
  band_us_pershing: {uni: 'usband', pants: 'usbandP', helm: 'peaked', hatM: M(0x1b2240, .7), band: M(0xc9a043, .4, .6), gear: 'black', web: false, pack: 'none', epaulet: T.brass, flag: 'us', flagAt: [1.9, 1.7], skins: [0xd8ae8a, 0x8a5c3e, 0xc89a78, 0xe0b898],
    members: [m('march', 'mace', 0, -1.4, 0, {hatM: M(0xf0f0ea, .7)}), m('march', 'trumpet', -.9, -.2), m('march', 'tuba', .9, -.2), m('march', 'snare', -.9, 1.1), m('march', 'trumpet', .9, 1.1)]},
  band_uk_coldstream: {uni: 'ukband', pants: 'ukbandP', helm: 'bearskin', gear: 'black', web: true, pack: 'none', epaulet: T.brass, flag: 'uk', flagAt: [1.9, 1.7], skins: [0xe0b898, 0xd8ae8a, 0xe8c4a0, 0xd8ae8a],
    members: [m('march', 'mace', 0, -1.4, 0), m('march', 'trombone', -.9, -.2), m('march', 'bass', .9, -.2), m('march', 'trumpet', -.9, 1.1), m('march', 'trumpet', .9, 1.1)]},
  band_su_central: {uni: 'suband', helm: 'peaked', hatM: M(0x4a5540, .8), band: T.red, gear: 'black', web: false, pack: 'none', epaulet: T.brass, flag: 'su', flagAt: [1.9, 1.7], skins: [0xe0b898, 0xd8ae8a, 0xe8c4a0, 0xd8ae8a],
    members: [m('stand', 'baton', 0, -1.5, PI, {arms: 'conduct'}), m('att', 'tuba', -.9, -.1), m('att', 'trumpet', .9, -.1), m('att', 'snare', -.9, 1.1), m('att', 'trombone', .9, 1.1)]},
  band_ddr_central: {uni: 'ddband', helm: 'm56', helmCol: 0x3a3e3a, band: T.white, gear: 'black', web: false, pack: 'none', epaulet: M(0xd8d8d0, .6), flag: 'dd', flagAt: [1.9, 1.7], skins: [0xe0b898, 0xd8ae8a, 0xe8c4a0, 0xd8ae8a],
    members: [m('march', 'schellenbaum', 0, -1.4, 0, {arms: 'pole'}), m('march', 'trumpet', -.9, -.2), m('march', 'tuba', .9, -.2), m('march', 'bass', 0, 1.1)]},
};

// ═════════ cp_captured_at — 인민군 대전차 화기반 (국공내전기, 노획 M9 바주카 + 대전차총) · 공격 동작 ═════════
// 누비 솜옷(카키·회청) + 붉은 별 군모 4명: 바주카 사수(무릎쏴) / 장전수(로켓 들고 대기) / 대전차총 사수(엎드려쏴, 양각대) / 관측수(쌍안경), 노획 로켓 상자.
// root.userData.playAttack(targetWorldVec3?) · root.userData.update(t, dt)
const fxPuffTex = () => tcache('fxPuff', () => { const [c, g] = canvas(64); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return tex(c, true, false); });
const fxFlashTex = () => tcache('fxFlash', () => { const [c, g] = canvas(64); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 31);
  gr.addColorStop(0, 'rgba(255,255,235,1)'); gr.addColorStop(.25, 'rgba(255,214,100,.95)'); gr.addColorStop(.6, 'rgba(255,120,30,.45)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(255,235,160,.55)'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .2, r = i % 2 ? 20 : 30; g.beginPath(); g.moveTo(32, 32); g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); g.stroke(); }
  return tex(c, true, false); });
/** M6 로켓탄 (원점=탄 중심, 탄두 −z, 길이 ≈0.62) */
function rocketM6(b) {
  const od = M(0x5b6238, .6, .2);
  cyl(b, od, .03, .34, [0, 0, .02], [Z90, 0, 0], 10);
  b.add(gc('m6nose', () => latheG([[0, 0], [.042, 0], [.045, .06], [.032, .15], [0, .2]], 12)), od, [0, 0, -.15], [-Z90, 0, 0]);
  cyl(b, M(0xd8b23a, .6), .043, .02, [0, 0, -.13], [Z90, 0, 0], 12);
  cyl(b, T.gun, .016, .14, [0, 0, .25], [Z90, 0, 0], 8); for (let i = 0; i < 2; i++) bx(b, T.gun, .006, .1, .1, [0, 0, .27], [0, 0, i * Z90], false);
}
/** 노획 M9 바주카 (원점=뒤 손잡이, 앞 −z). 포구 (0,.09,-1.0) · 후미 (0,.09,.72) */
function bazookaM9(b) {
  const Zx = [Z90, 0, 0], y = .09, od = M(0x55603a, .65, .25);
  cyl(b, od, .045, 1.55, [0, y, -.2], Zx, 14);
  b.add(frustG(.62, 14), od, [0, y, .64], [-Z90, 0, 0], [.078, .16, .078]);
  cyl(b, od, .056, .07, [0, y, -.2], Zx, 14); cyl(b, od, .052, .04, [0, y, -.97], Zx, 14);
  bx(b, T.wood, .05, .11, .3, [0, y - .07, .3]);
  bx(b, T.gun, .03, .1, .04, [0, .0, 0], [-.25, 0, 0], false); bx(b, T.gun, .006, .04, .06, [0, .02, .04], 0, false);
  bx(b, T.wood, .03, .1, .04, [0, .0, -.27], [-.15, 0, 0], false);
  bx(b, T.gun, .04, .06, .1, [-.06, y + .04, -.12]); bx(b, T.gun, .01, .06, .01, [-.05, y + .06, -.85], 0, false);
  bx(b, T.gun, .04, .05, .08, [0, y - .06, .5]); rod(b, T.black, V(0, y - .05, .5), V(0, y - .04, .66), .004, 3);
}
function capturedATTeam() {
  const root = new THREE.Group(), team = new THREE.Group(); team.scale.setScalar(INF); root.add(team);
  const b = new Batch(), sk = ASIA_SKIN;
  const base = {uni: 'pla', helm: 'cap', hatCol: 0x857c55, star: true, gear: 'su', web: false, pack: 'none'};
  const grey = {uni: 'plaG', hatCol: 0x67727a};
  const one = V(1, 1, 1);
  // 1) 바주카 사수 — 무릎쏴. 어깨 견착 방향(왼쪽 앞)이 정면(−Z)이 되도록 몸을 오른쪽으로 돌림
  const gHR = V(.13, 1.02, -.2), gd = V(-.15, 0, -.22), gYaw = -Math.atan2(-gd.x, -gd.z), gx = -.42, gz = -.15;
  addSoldier(b, {...base, pose: 'kneel', arms: 'shoulder', skin: sk[0], at: [gx, 0, gz], yaw: gYaw});
  const bzG = new THREE.Group();
  mat4([gx, 0, gz], [0, gYaw, 0]).multiply(new THREE.Matrix4().compose(gHR, new THREE.Quaternion().setFromUnitVectors(V(0, 0, -1), gd.clone().normalize()), one)).decompose(bzG.position, bzG.quaternion, bzG.scale);
  { const bb = new Batch(); bazookaM9(bb); bzG.add(bb.build()); } team.add(bzG);
  // 2) 대전차총 사수 — 엎드려쏴, 긴 대전차총(양각대) 정면
  const rx = .72, rz = .2;
  addSoldier(b, {...base, ...grey, pose: 'prone', skin: sk[1], at: [rx, 0, rz]});
  const rfG = new THREE.Group(); rfG.position.set(rx + .03, .19, rz - .76); rfG.rotation.x = .02;
  { const rb = new Batch(); weapon(rb, 'ptrd'); rfG.add(rb.build()); } team.add(rfG);
  // 3) 장전수 — 바주카 뒤 오른쪽에 쪼그려 앉아 로켓을 들고 대기 (팔+로켓은 따로 움직임)
  const lx = .2, lz = .62, lYaw = .55;
  addSoldier(b, {...base, pose: 'crouch', noArms: true, skin: sk[2], at: [lx, 0, lz], yaw: lYaw});
  const ldG = new THREE.Group(); ldG.position.set(lx, 0, lz); ldG.rotation.y = lYaw; team.add(ldG);
  const armsG = new THREE.Group(); armsG.rotation.order = 'YXZ'; armsG.position.set(0, 1.02, 0); ldG.add(armsG);
  { const ab = new Batch(), top = uniM('pla'), skn = M(sk[2], .7);
    for (const s of [-1, 1]) { const sh = V(s * .2, 0, 0), el = V(s * .25, -.2, -.14), hd = V(s * .12, -.2, -.36); seg(ab, top, sh, el, .056); seg(ab, top, el, hd, .047); sph(ab, skn, .045, hd.toArray()); }
    armsG.add(ab.build()); }
  const rocket = new THREE.Group(); { const rb = new Batch(); rocketM6(rb); rocket.add(rb.build()); } armsG.add(rocket);
  const ROCK0 = V(0, -.17, -.38); rocket.position.copy(ROCK0); rocket.rotation.y = Z90;
  // 장전 자세: 팔을 바주카 후미 쪽으로 돌려 뻗음
  bzG.updateMatrix(); ldG.updateMatrix();
  const breechT = V(0, .09, .72).applyMatrix4(bzG.matrix), bl = breechT.clone().applyMatrix4(ldG.matrix.clone().invert()).sub(armsG.position);
  const reachYaw = Math.atan2(-bl.x, -bl.z), hz = Math.hypot(bl.x, bl.z), reachPitch = Math.min(.6, Math.max(-.3, Math.atan2(bl.y + .17, hz)));
  const ARM0 = armsG.position.clone(), reachExt = V(-Math.sin(reachYaw), 0, -Math.cos(reachYaw)).multiplyScalar(Math.min(.3, Math.max(0, hz - .45)));
  // 4) 관측수 — 쌍안경
  addSoldier(b, {...base, ...grey, pose: 'kneel', weapon: 'binoculars', skin: sk[3], at: [-1.2, 0, .5], yaw: .15, pack: 'bedroll', rollCol: 0x9c9275});
  // 노획 로켓 상자(뚜껑 열림, 'U.S.' 스텐실)
  b.at([.85, 0, 1.12], [0, -.3, 0], 1, () => { const cm = M(0x4b5a32, .8); crate(b, [0, .16, 0], [.7, .3, .46], 0, cm);
    bx(b, cm, .7, .44, .03, [0, .44, .27], [-.35, 0, 0], false); for (const z of [-.12, .01, .14]) b.at([0, .35, z], [0, Z90, 0], 1, () => rocketM6(b));
    b.add(planeG(), signM('U.S.', '#4b5a32', '#e8e4d0'), [0, .16, -.236], [0, PI, 0], [.3, .2, 1]); });
  grass(b, [1.5, 0, -1.0], 6, 3, .35); grass(b, [-1.4, 0, -.9], 6, 5, .35); grass(b, [-1.5, 0, 1.3], 5, 8, .3);
  team.add(b.build());

  // ── 효과 (미리 만든 풀, 모두 모델의 자식) ──
  const puffT = fxPuffTex(), flashT = fxFlashTex();
  const mkSprite = (map, additive) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map, transparent: true, depthWrite: false, opacity: 0, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending})); s.visible = false; s.scale.setScalar(.001); return s; };
  const bzFlash = mkSprite(flashT, true); bzFlash.position.set(0, .09, -1.12); bzG.add(bzFlash);
  const bbMat = new THREE.MeshBasicMaterial({color: 0xff8a30, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide});
  const bbCone = new THREE.Mesh(gc('fxBackblast', () => { const g = new THREE.ConeGeometry(.3, 1.2, 14, 1, true); g.rotateX(-Z90); g.translate(0, 0, .6); return g; }), bbMat);
  bbCone.position.set(0, .09, .74); bbCone.scale.setScalar(.001); bbCone.visible = false; bzG.add(bbCone);
  const rfFlash = mkSprite(flashT, true); rfFlash.position.set(0, .03, -1.48); rfG.add(rfFlash);
  const boom = mkSprite(flashT, true); team.add(boom);
  const proj = new THREE.Group(); { const pb = new Batch(); rocketM6(pb); proj.add(pb.build()); } proj.visible = false; proj.scale.setScalar(.001); team.add(proj);
  const POOL = []; for (let i = 0; i < 56; i++) { const s = mkSprite(puffT, false); team.add(s); POOL.push({s, age: 0, life: 0, v: V(), g: 0, s0: 0, a0: 0}); }
  const rnd = a => (Math.random() - .5) * 2 * a, smooth = k => k * k * (3 - 2 * k), cl01 = k => Math.min(1, Math.max(0, k));
  const puff = (p, v, size, grow, life, col, a0 = .7) => {
    let P = POOL.find(q => !q.life); if (!P) P = POOL.reduce((a, q) => (q.age / q.life > a.age / a.life ? q : a));
    P.s.position.copy(p); P.v.copy(v); P.s0 = size; P.g = grow; P.life = life; P.age = 0; P.a0 = a0;
    P.s.material.color.setHex(col); P.s.material.rotation = Math.random() * PI * 2; P.s.material.opacity = 0; P.s.scale.setScalar(size); P.s.visible = true;
  };
  const flash = (s, ft, life, size) => { if (ft >= 0 && ft < life) { const k = ft / life; s.visible = true; s.scale.setScalar(size * (.55 + .7 * Math.sin(Math.min(1, k * 2) * PI / 2))); s.material.opacity = 1 - k * k; s.material.rotation = ft * 9; } else if (s.visible) { s.visible = false; s.scale.setScalar(.001); } };
  const BZ0 = bzG.position.clone(), BZBACK = V(0, 0, 1).applyQuaternion(bzG.quaternion), RF0 = rfG.position.clone(), RFRX = rfG.rotation.x;
  const MZ = V(0, .09, -1.0), BR = V(0, .09, .72), RMZ = V(0, .03, -1.45);
  const T_FIRE = .45, T_RIFLE = 1.3, DUR = 2.6;
  const st = {t: -1, yaw0: 0, yaw1: 0, tgt: null, from: V(), to: V(), flight: .5, fired: false, hit: false, hitT: 0, rf: false, trail: 0};
  let lastT = null;
  const resetPose = () => {
    bzG.position.copy(BZ0); rfG.position.copy(RF0); rfG.rotation.x = RFRX;
    armsG.position.copy(ARM0); armsG.rotation.set(0, 0, 0); rocket.position.copy(ROCK0); rocket.rotation.set(0, Z90, 0); rocket.visible = true;
    for (const s of [bzFlash, rfFlash, boom]) { s.visible = false; s.scale.setScalar(.001); }
    bbCone.visible = false; bbCone.scale.setScalar(.001); proj.visible = false; proj.scale.setScalar(.001);
  };
  root.userData.playAttack = (target) => {
    resetPose(); st.t = 0; st.fired = st.hit = st.rf = false; st.trail = 0; st.tgt = target && target.isVector3 ? target.clone() : null;
    st.yaw0 = team.rotation.y; let y1 = 0;
    if (st.tgt) { root.updateWorldMatrix(true, false); const l = root.worldToLocal(st.tgt.clone()); if (Math.hypot(l.x, l.z) > 1e-4) y1 = Math.atan2(-l.x, -l.z); }
    const d = Math.atan2(Math.sin(y1 - st.yaw0), Math.cos(y1 - st.yaw0)); st.yaw1 = st.yaw0 + d;
  };
  root.userData.update = (t, dt) => {
    if (dt === undefined || dt === null) dt = lastT === null ? 0 : t - lastT; lastT = t; dt = Math.min(Math.max(dt || 0, 0), .05);
    // 연기·먼지 파티클
    for (const P of POOL) if (P.life) {
      P.age += dt; const k = P.age / P.life;
      if (k >= 1) { P.life = 0; P.s.visible = false; P.s.scale.setScalar(.001); continue; }
      P.s.position.addScaledVector(P.v, dt); P.v.multiplyScalar(Math.max(0, 1 - 2.2 * dt)); P.v.y += .25 * dt;
      P.s.scale.setScalar(P.s0 + P.g * Math.sqrt(k)); P.s.material.opacity = P.a0 * (1 - k) * Math.min(1, k * 10 + .25);
    }
    if (st.t < 0) return;
    st.t += dt; const T = st.t;
    // 표적 방향으로 선회
    team.rotation.y = st.yaw0 + (st.yaw1 - st.yaw0) * smooth(cl01(T / .35));
    // ① 바주카 발사
    const ft = T - T_FIRE;
    if (!st.fired && ft >= 0) {
      st.fired = true; bzG.position.copy(BZ0); bzG.updateMatrix();
      const mz = MZ.clone().applyMatrix4(bzG.matrix), br = BR.clone().applyMatrix4(bzG.matrix);
      st.from.copy(mz);
      if (st.tgt) { team.updateWorldMatrix(true, false); st.to.copy(team.worldToLocal(st.tgt.clone())); st.to.y = Math.max(st.to.y, .3); }
      else { const ws = Math.abs(team.getWorldScale(V()).x) || INF; st.to.copy(mz).add(V(0, 0, -3 / ws)); st.to.y = .3; }
      const dist = st.from.distanceTo(st.to); st.flight = Math.min(.9, Math.max(.22, dist / 30));
      proj.visible = true; proj.scale.setScalar(1); proj.position.copy(mz); proj.quaternion.setFromUnitVectors(V(0, 0, -1), st.to.clone().sub(mz).normalize());
      for (let i = 0; i < 8; i++) puff(br.clone().add(V(rnd(.08), rnd(.06), .08 + i * .11)), V(rnd(.7), .3 + Math.random() * .5, 1.6 + Math.random() * 2.6), .3, 1.0 + Math.random() * .7, 1.1 + Math.random() * .7, i % 3 ? 0xd2cdc2 : 0xb8b2a6, .8);
      for (let i = 0; i < 3; i++) puff(mz.clone(), V(rnd(.4), .25, -.8 - Math.random()), .2, .5, .6, 0xdedad2, .6);
    }
    flash(bzFlash, ft, .12, .85);
    if (ft >= 0 && ft < .3) { const k = ft / .3; bbCone.visible = true; bbCone.scale.set(.5 + k * 1.4, .5 + k * 1.4, .5 + k * 1.8); bbMat.opacity = .7 * (1 - k); }
    else if (bbCone.visible) { bbCone.visible = false; bbCone.scale.setScalar(.001); }
    const rk = ft >= 0 && ft < .3 ? Math.sin(cl01(ft / .3) * PI) * (1 - ft / .3) : 0; bzG.position.copy(BZ0).addScaledVector(BZBACK, .06 * rk);
    // 로켓 비행 + 연기 꼬리 → 착탄
    if (st.fired && !st.hit) {
      const k = ft / st.flight;
      if (k >= 1) {
        st.hit = true; st.hitT = T; proj.visible = false; proj.scale.setScalar(.001); boom.position.copy(st.to);
        for (let i = 0; i < 8; i++) puff(st.to.clone().add(V(rnd(.3), 0, rnd(.3))), V(rnd(2.4), 1 + Math.random() * 1.8, rnd(2.4)), .5, 1.7 + Math.random(), 1.0 + Math.random() * .5, i % 2 ? 0x8a7656 : 0x6f6048, .85);
        for (let i = 0; i < 3; i++) puff(st.to.clone().add(V(0, .3, 0)), V(rnd(.5), 1.3, rnd(.5)), .6, 1.4, 1.2, 0x4a4540, .7);
      } else {
        const dist = st.from.distanceTo(st.to); proj.position.lerpVectors(st.from, st.to, k); proj.position.y += Math.sin(k * PI) * dist * .03;
        st.trail -= dt; if (st.trail <= 0) { st.trail = .022; puff(proj.position.clone(), V(rnd(.15), .2, rnd(.15)), .18, .6, .9, 0xc9c5bc, .7); }
      }
    }
    if (st.hit) flash(boom, T - st.hitT, .3, 2.2);
    // ② 대전차총 사격 — 총구 화염·반동·총구 앞 흙먼지
    const rt = T - T_RIFLE;
    if (!st.rf && rt >= 0) {
      st.rf = true; rfG.position.copy(RF0); rfG.rotation.x = RFRX; rfG.updateMatrix(); const m = RMZ.clone().applyMatrix4(rfG.matrix);
      for (let i = 0; i < 3; i++) puff(m.clone().add(V(rnd(.1), -.12, rnd(.1))), V(rnd(.9), .35, rnd(.5)), .2, .7, .8, 0x9a8a66, .6);
      puff(m, V(0, .2, -1.2), .15, .45, .45, 0xdddad2, .5);
    }
    flash(rfFlash, rt, .1, .55);
    const rr = rt >= 0 && rt < .4 ? Math.exp(-rt * 12) * (1 - rt / .4) : 0;
    rfG.position.set(RF0.x, RF0.y, RF0.z + .09 * rr); rfG.rotation.x = RFRX + .08 * rr;
    // ③ 장전수: 로켓을 후미로 옮겨 장전하는 동작
    const la = T < 1.0 ? 0 : T < 1.45 ? smooth((T - 1.0) / .45) : T < 1.75 ? 1 : T < 2.25 ? 1 - smooth((T - 1.75) / .5) : 0;
    armsG.rotation.y = reachYaw * la; armsG.rotation.x = reachPitch * la; armsG.position.copy(ARM0).addScaledVector(reachExt, la);
    rocket.rotation.y = Z90 * (1 - Math.min(1, la * 1.4));
    rocket.position.set(ROCK0.x, ROCK0.y, ROCK0.z - (T >= 1.45 && T < 1.75 ? .3 * cl01((T - 1.45) / .25) : 0));
    rocket.visible = !(T >= 1.7 && T < 2.35);
    if (T >= DUR) { st.t = -1; resetPose(); }
  };
  fitFootprint(root, .9); root.userData.kind = 'infantry';
  return root;
}

// ═════════ 내보내기 ═════════
export const IDS = Object.keys(S);
export const MODELS = {};
for (const id of IDS) MODELS[id] = (fname = 'nato') => { const o = squad(S[id], fname); o.userData.id = id; return o; };
// 전용 빌더(공격 동작 포함)로 덮어씀 — S.cp_captured_at 은 목록 순서용으로만 남김
MODELS.cp_captured_at = () => { const o = capturedATTeam(); o.userData.id = 'cp_captured_at'; return o; };
export {squad, addSoldier};

import('./registry.js').then(r => { for (const [id, fn] of Object.entries(MODELS)) r.register?.(id, fn, {cat: 'infantry'}); }).catch(() => {});
