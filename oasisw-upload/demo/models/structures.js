/**
 * structures.js — 구조물(cat:'structure') 프리미티브 3D 모델: 무기고·지주 저택·비행장·전방 본부·임시 기지·도로 초소
 * kit.js 의 Batch/압출/모래주머니/위장망/트럭/병사 도우미만 쓴다. 외부 모델·이미지 없음. 미터 단위로 그리고 STRUCT 스케일로 줄인다.
 * 규약: 지면 y=0, 앞 −Z, 발자국 ≤0.9 (마지막에 fitFootprint 로 한 번 더 보정).
 */
import * as K from './kit.js';
import {register} from './registry.js';
const {THREE} = K;
const {bx, cyl, sph, beam, V} = K;
const PI = Math.PI, Z90 = K.Z90;

// ═════════ 텍스처 (document 필요 → 지연 생성) ═════════
function brickTex(base, mortar) {
  const [c, g] = K.canvas(64); g.fillStyle = mortar; g.fillRect(0, 0, 64, 64); const R = K.rng(4), col = new THREE.Color();
  for (let r = 0; r < 8; r++) for (let i = -1; i < 4; i++) { col.set(base).offsetHSL(0, 0, (R() - .5) * .09); g.fillStyle = '#' + col.getHexString(); g.fillRect(i * 16 + (r % 2 ? 8 : 0) + 1, r * 8 + 1, 14, 6); }
  return K.tex(c);
}
function tileTex(base) {
  const [c, g] = K.canvas(64); g.fillStyle = base; g.fillRect(0, 0, 64, 64); const R = K.rng(8);
  for (let x = 0; x < 64; x += 8) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, 0, 2, 64); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + 3, 0, 2, 64); }
  for (let y = 0; y < 64; y += 10) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y, 64, 1); }
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${R() < .5 ? '20,20,20' : '120,130,100'},${R() * .12})`; g.fillRect(R() * 64, R() * 64, 2 + R() * 5, 2 + R() * 4); }
  return K.tex(c);
}
function latticeTex() {
  const [c, g] = K.canvas(64); g.fillStyle = '#e6dcc2'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#6b4a2b'; g.lineWidth = 2;
  for (let i = 0; i <= 64; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(64, i); g.stroke(); }
  g.lineWidth = 5; g.strokeRect(0, 0, 64, 64); return K.tex(c);
}
const SC = new Map();
/** 캔버스 표지판 머티리얼 (key 로 캐시). draw(g,w,h) */
function signMat(key, draw, w = 256, h = 96, extra = {}) {
  if (!SC.has(key)) { const [c, g] = K.canvas(w, h); draw(g, w, h); SC.set(key, K.std(0xffffff, .7, 0, {map: K.tex(c, true, false), ...extra})); }
  return SC.get(key);
}
const textSign = (text, bg = '#d8d2bc', fg = '#222', w = 256, h = 96, clear = false) => signMat(`T${text}${bg}${fg}${clear}`, (g, W, H) => {
  if (!clear) { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(5, 5, W - 10, H - 10); }
  g.fillStyle = fg; g.font = `bold ${Math.min(H * .5, W / Math.max(1, text.length * .72))}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 3);
}, w, h, clear ? {transparent: true, alphaTest: .4} : {});

let _M = null;
function M() {
  if (_M) return _M;
  const t = (map, rough = .9, metal = 0, uv, extra) => { const m = K.std(0xffffff, rough, metal, {map, ...(extra || {})}); if (uv) m.userData.uvBox = uv; return m; };
  _M = {
    brick: t(brickTex('#9a6a52', '#b9b0a0'), .95, 0, [.8, .8]),
    plaster: t(K.noiseTex('#e0d8c2', 18, 3), .9, 0, [.5, .5]),
    concrete: t(K.noiseTex('#a2a399', 30, 9), .92, 0, [.5, .5]),
    concreteDk: K.solid(0x6f7169, .9),
    tin: t(K.corrugatedTex('#8c9188'), .55, .4, null, {side: THREE.DoubleSide}),   // 아치 지붕 전용(자체 UV)
    tinW: t(K.corrugatedTex('#8c9188'), .55, .4, [.45, .45]),
    tile: t(tileTex('#4a4846'), .8, 0, [.9, .9]),
    thatch: t(K.noiseTex('#b39a58', 40, 6, 128, true), 1, 0, [.8, .8]),
    stone: t(K.noiseTex('#8e8a7e', 36, 12), .95, 0, [.6, .6]),
    lattice: t(latticeTex(), .9, 0, [.9, .9]),
    asphalt: t(K.noiseTex('#4b4d4e', 26, 8), .9, 0, [.5, .5]),
    gravel: t(K.noiseTex('#8d8878', 34, 4), 1, 0, [.5, .5]),
    earth: t(K.noiseTex('#7d6a4c', 34, 5), 1, 0, [.5, .5]),
    grass: t(K.noiseTex('#6a8446', 34, 7, 128, true), 1, 0, [.5, .5]),
    win: t(K.windowTex('#d8d4c8'), .8, 0, [.5, .5]),
    wood: K.solid(0x6e5034, .85), woodDk: K.solid(0x4a3524, .9), woodLt: K.solid(0x9a7a50, .85),
    white: K.solid(0xe8e6de, .7), red: K.solid(0xb33a2a, .6), black: K.solid(0x1c1c1c, .8), yellow: K.solid(0xd9b73a, .6), orange: K.solid(0xd9772a, .6),
    metalDk: K.solid(0x3c3f3e, .5, .6), steel: K.solid(0x8a9094, .4, .7), wire: K.solid(0x777b7d, .5, .6),
    glass: K.solid(0x22303a, .15, .4), glassLt: K.solid(0x7fa6b8, .12, .3, {transparent: true, opacity: .5}),
    jar: K.solid(0x5a3a22, .5, .1), leaf: K.solid(0x4f7a3a, .9), kaki: K.solid(0xd9772a, .7), lamp: K.solid(0xfff3c0, .3, 0, {emissive: new THREE.Color(0x4a3c10)}),
  };
  return _M;
}

// ═════════ 공통 도우미 ═════════
/** 바닥 패드 (두께 .08, 윗면 y=.08) */
const ground = (b, mat, w, d, cx = 0, cz = 0) => bx(b, mat, w, .08, d, [cx, .04, cz], 0, false);
/** 수평 얇은 판(도로 표시 등): 윗면이 y 에서 h 만큼 */
const flat = (b, mat, w, d, x, y, z, yaw = 0, h = .02) => bx(b, mat, w, h, d, [x, y + h / 2, z], [0, yaw, 0], false);
/** 세로 판(−Z 를 보려면 yaw=π) */
const plane = (b, mat, w, h, x, y, z, yaw = 0) => b.add(K.planeG(), mat, [x, y, z], [0, yaw, 0], [w, h, 1]);
/** 지면에 누운 판(캔버스 글자 위쪽 = −Z) */
const flatPlane = (b, mat, w, d, x, y, z, yaw = 0) => b.add(K.planeG(), mat, [x, y, z], [-Z90, yaw, 0, 'YXZ'], [w, d, 1]);
/** 삼각 지붕(박공): 능선이 z 방향, 밑변 y=base */
function gableRoof(b, mat, {w, len, h, x = 0, base = 0, z = 0, yaw = 0}) { b.add(K.prismG(), mat, [x, base + h / 3, z], [-PI / 2, yaw, 0, 'YXZ'], [w / 2 / .866, len, h / 1.5]); }
/** 난간/철조망: a,c=[x,z] 두 점, y0 바닥, h 높이, diag=true 면 X자 철망 */
function railing(b, mat, a, c, {y0 = 0, h = 1, step = 1.2, diag = false, post = .035, wire = mat} = {}) {
  const L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(L / step)), P = i => [a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n];
  for (let i = 0; i <= n; i++) { const [x, z] = P(i); cyl(b, mat, post, h, [x, y0 + h / 2, z], 0, 6); }
  for (let i = 0; i < n; i++) { const [x0, z0] = P(i), [x1, z1] = P(i + 1);
    beam(b, mat, V(x0, y0 + h, z0), V(x1, y0 + h, z1), post * .9); beam(b, mat, V(x0, y0 + h * (diag ? .08 : .5), z0), V(x1, y0 + h * (diag ? .08 : .5), z1), post * .7);
    if (diag) { beam(b, wire, V(x0, y0 + h * .1, z0), V(x1, y0 + h * .95, z1), .012); beam(b, wire, V(x0, y0 + h * .95, z0), V(x1, y0 + h * .1, z1), .012); } }
}
/** 드럼통: drum(b, color, p) */
const drum = (b, col, p) => { cyl(b, K.solid(col, .55, .4), .28, .85, [p[0], p[1] + .43, p[2]], 0, 14); for (const y of [.18, .43, .68]) cyl(b, K.solid(col, .5, .5), .295, .035, [p[0], p[1] + y, p[2]], 0, 14); cyl(b, M().metalDk, .12, .03, [p[0], p[1] + .86, p[2]], 0, 8); };

// ── 아치(퀀셋) 지붕 ──
function archG(R, len, rep = 2.4) {
  return K.gc(`arch${R},${len}`, () => {
    const n = 18, pos = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) { const a = PI * i / n, x = Math.cos(a) * R, y = Math.sin(a) * R; for (const z of [0, len]) { pos.push(x, y, z); uv.push(z / rep, i / n * PI * R / rep); } }
    for (let i = 0; i < n; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  });
}
const ribG = R => K.gc('rib' + R, () => new THREE.TorusGeometry(R, .05, 5, 18, PI));
const archArc = (R, wallH, a0, a1, n = 14) => Array.from({length: n + 1}, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [R * Math.cos(a), wallH + R * Math.sin(a)]; });
const archFull = (R, wallH) => [[-R, 0], [R, 0], ...archArc(R, wallH, 0, PI)];
function archPier(R, wallH, x0, y0) { const a0 = Math.asin((y0 - wallH) / R), p = [[x0, 0], [R, 0], ...archArc(R, wallH, 0, a0, 6)], l = p[p.length - 1]; if (Math.abs(l[0] - x0) > 1e-3) p.push([x0, y0]); return p; }
const archHeader = (R, wallH, y0) => { const a0 = Math.asin((y0 - wallH) / R); return archArc(R, wallH, a0, PI - a0, 14); };
/** 아치형 창고 외피: 옆벽·뒷벽·정면(문 개구부 x0,y0)·함석 지붕·보강 아치. 정면은 z0, 뒷벽은 z0+len */
function archShell(b, {R, wallH, z0, len, sideMat, endMat, wallT = .3, door}) {
  const m = M();
  b.add(archG(R + .05, len + .2), m.tin, [0, wallH, z0 - .1]);
  const nr = Math.max(2, Math.round(len / 1.3)); for (let i = 0; i <= nr; i++) b.add(ribG(R + .05), m.concreteDk, [0, wallH, z0 + len * i / nr]);
  for (const s of [-1, 1]) bx(b, sideMat, wallT, wallH, len, [s * (R - wallT / 2), wallH / 2, z0 + len / 2], 0, false);
  b.add(K.frontExtrude(archFull(R, wallH), wallT, .02), endMat, [0, 0, z0 + len - wallT / 2]);
  const zf = z0 + wallT / 2;
  if (door) {
    for (const s of [-1, 1]) b.add(K.frontExtrude(archPier(R, wallH, door.x0, door.y0).map(([x, y]) => [x * s, y]), wallT, .02), endMat, [0, 0, zf]);
    b.add(K.frontExtrude(archHeader(R, wallH, door.y0), wallT, .02), endMat, [0, 0, zf]);
  } else b.add(K.frontExtrude(archFull(R, wallH), wallT, .02), endMat, [0, 0, zf]);
}

// ── 휘어진 기와지붕(한옥) ──
function curvedRoof(b, mat, {w, d, H, th = .3, lift = .2, x = 0, y = 0, z = 0}) {
  const hd = d / 2, n = 10, top = [];
  for (let i = 0; i <= n; i++) { const t = i / n; top.push([hd * (1 - t), H * Math.pow(t, 1.5) + lift * Math.pow(Math.max(0, 1 - t / .22), 2)]); }
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([-top[i][0], top[i][1]]);
  for (let i = n - 1; i >= 0; i--) pts.push([top[i][0], top[i][1]]);
  pts.push([hd, -th], [-hd, -th]);
  b.add(K.sideExtrude(pts, w, .02), mat, [x, y, z]);
  return pts;
}

// ═════════ armory 무기고 ═════════
/** 무기고 — 미군 퀀셋 헛(Quonset hut)식 아치 함석 지붕 무기 창고 (벽돌 벽, 미닫이 문, 총기 거치대) */
register('armory', fname => {
  const f = K.faction(fname), m = M(), b = new K.Batch();
  const R = 2.5, wallH = 1.6, z0 = -1.2, len = 5.2;
  ground(b, m.gravel, 8.4, 8.4);
  bx(b, m.concrete, 5.4, .2, len + .4, [0, .1, z0 + len / 2], 0, false);
  bx(b, m.concrete, 3.2, .14, 1.6, [0, .07, z0 - .8], 0, false);
  archShell(b, {R, wallH, z0, len, sideMat: m.brick, endMat: m.brick, door: {x0: 1.5, y0: 2.3}});
  // 정면 장식: 보, 간판, 표식, 미닫이 문(열림), 레일
  bx(b, m.steel, 3.2, .12, .14, [0, 2.36, z0 - .02], 0, false);
  plane(b, textSign(f.nato ? 'ARMORY' : 'ARSENAL', f.nato ? '#d8d2bc' : '#b33a2a', f.nato ? '#222' : '#f0e8c8'), 2.0, .5, 0, 2.95, z0 - .02, PI);
  for (const s of [-1, 1]) { K.decal(b, f, [s * 2.0, 1.55, z0 - .02], 'front', .65);
    bx(b, m.tinW, 1.45, 2.2, .08, [s * 1.95, 1.3, z0 - .14], 0, false); bx(b, m.metalDk, 1.5, .08, .1, [s * 1.95, 2.42, z0 - .14], 0, false); bx(b, m.metalDk, 1.5, .08, .1, [s * 1.95, .22, z0 - .14], 0, false); bx(b, m.metalDk, .06, .3, .1, [s * 1.4, 1.2, z0 - .2], 0, false); }
  bx(b, m.metalDk, 5.2, .1, .1, [0, 2.5, z0 - .22], 0, false);
  for (const x of [-2.4, -1.2, 1.2, 2.4]) bx(b, m.metalDk, .08, .22, .08, [x, 2.42, z0 - .2], 0, false);
  // 옆 창문
  for (const s of [-1, 1]) for (const z of [.3, 1.6, 2.9]) { bx(b, m.woodDk, .1, .64, .86, [s * (R - .06), 1.0, z], 0, false); bx(b, f.glass, .06, .5, .72, [s * (R + .0), 1.0, z], 0, false); bx(b, m.white, .08, .04, .86, [s * (R + .02), .66, z], 0, false); }
  // 지붕 환기구·연통
  bx(b, m.tinW, .6, .22, .55, [0, wallH + R + .1, z0 + 1.5]); bx(b, m.concreteDk, .7, .06, .65, [0, wallH + R + .22, z0 + 1.5]); cyl(b, m.metalDk, .09, .6, [1.0, wallH + R - .1, z0 + 4.2], 0, 10); cyl(b, m.metalDk, .13, .05, [1.0, wallH + R + .22, z0 + 4.2], 0, 10);
  // 실내: 총기 거치대·탄약 상자·포탄 팔레트·전등
  for (const s of [-1, 1]) { const x = s * 1.95, za = .25, zb = 3.5, zc = (za + zb) / 2, L = zb - za;
    bx(b, m.wood, .16, .1, L, [x, .35, zc], 0, false); bx(b, m.wood, .1, .07, L, [x, 1.0, zc], 0, false); bx(b, m.wood, .12, .07, L, [x, 1.6, zc], 0, false);
    for (const z of [za, zc, zb]) bx(b, m.wood, .1, 1.45, .1, [x, .92, z], 0, false);
    for (let z = za + .2; z < zb; z += .24) { cyl(b, f.gun, .017, 1.15, [x - s * .02, .98, z], [0, 0, s * .05], 5); bx(b, f.wood, .05, .36, .06, [x - s * .0, .58, z], 0, false); } }
  for (let k = 0; k < 3; k++) K.crate(b, f, [-.5, .2 + .125 + k * .25, 1.2], [.7, .25, .45], .15 * k, k === 1 ? f.steel : f.wood);
  for (let k = 0; k < 2; k++) K.crate(b, f, [.7, .2 + .125 + k * .25, 2.3], [.7, .25, .45], -.2 + k * .3, f.steel);
  K.crate(b, f, [-.2, .2 + .125, 2.6], [.62, .25, .4], .5); K.crate(b, f, [.0, .2 + .125, .1], [.62, .25, .4], -.2, f.steel);
  bx(b, m.wood, 1.0, .1, 1.0, [0, .25, 3.15], 0, false); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) b.add(K.shellG(), f.brass, [-.3 + i * .3, .3, 2.85 + j * .3]);
  for (const z of [.4, 2.4]) { cyl(b, m.metalDk, .008, .5, [0, wallH + R - .3, z], 0, 4); sph(b, m.lamp, .08, [0, wallH + R - .6, z]); }
  // 마당: 울타리·문·모래주머니·드럼통·보초·깃발
  railing(b, m.metalDk, [-3.9, -4.0], [-1.3, -4.0], {h: 1.5, diag: true, wire: m.wire}); railing(b, m.metalDk, [1.3, -4.0], [3.9, -4.0], {h: 1.5, diag: true, wire: m.wire});
  railing(b, m.metalDk, [-3.9, -4.0], [-3.9, 3.4], {h: 1.5, diag: true, step: 1.4, wire: m.wire}); railing(b, m.metalDk, [3.9, -4.0], [3.9, 3.4], {h: 1.5, diag: true, step: 1.4, wire: m.wire});
  for (const s of [-1, 1]) { bx(b, m.metalDk, .06, 1.4, 1.2, [s * 1.3, .75, -3.4], [0, s * .1, 0], false); beam(b, m.wire, V(s * 1.3, .2, -4.0), V(s * 1.28, 1.35, -2.8), .02); }
  K.sandbagWall(b, f, {a: [-1.7, -1.9], c: [-3.5, -1.9], layers: 3}); K.sandbagWall(b, f, {a: [1.7, -1.9], c: [3.5, -1.9], layers: 3, seed: 5});
  K.sandbagRing(b, f, {c: [3.0, 0, -2.9], r: .8, from: -2.2, to: 2.2, layers: 3, seed: 3});
  [[3.2, -.6], [3.2, .2], [3.0, 1.0]].forEach(([x, z], i) => drum(b, [0x56603f, 0x8a3b2a, 0x3d5a73][i], [x, 0, z]));
  plane(b, textSign('KEEP OUT', '#b33a2a', '#f0e8c8', 192, 72), .9, .34, 1.9, 1.15, -4.0, PI); cyl(b, m.metalDk, .03, .6, [1.9, .3, -4.02], 0, 6);
  K.flag(b, f, [-3.5, 0, -3.5], {h: 3.6, w: .9});
  K.addSoldier(b, f, {pose: 'stand', at: [-.9, 0, -3.3], yaw: .2});
  K.addSoldier(b, f, {pose: 'aim', at: [2.4, 0, -2.5], yaw: -.15});
  return K.fitFootprint(K.assemble([b], K.STRUCT));
}, {cat: 'structure', note: 'Quonset 식 아치 함석 무기고'});

// ═════════ landlord 지주 ═════════
/** 지주 — 한국 전통 지주 저택(ㄱ자 아닌 일자 한옥): 기와지붕 안채·솟을대문·담장·곳간·장독대·감나무 */
register('landlord', fname => {
  const f = K.faction(fname), m = M(), b = new K.Batch();
  ground(b, m.grass, 8.4, 8.4);
  bx(b, m.earth, 7.5, .1, 7.5, [0, .05, 0], 0, false);
  bx(b, m.stone, 1.0, .04, 4.1, [0, .12, -1.75], 0, false);
  // 담장: 석축 + 회벽 + 기와 담머리
  const wallX = (x0, x1, z) => { const L = x1 - x0, cx = (x0 + x1) / 2; bx(b, m.stone, L, .5, .42, [cx, .25, z], 0, false); bx(b, m.plaster, L, .9, .34, [cx, .95, z], 0, false); bx(b, m.tile, L + .08, .16, .6, [cx, 1.48, z], 0, false); bx(b, m.woodDk, L, .08, .5, [cx, 1.38, z], 0, false); };
  const wallZ = (x, z0, z1) => { const L = z1 - z0, cz = (z0 + z1) / 2; bx(b, m.stone, .42, .5, L, [x, .25, cz], 0, false); bx(b, m.plaster, .34, .9, L, [x, .95, cz], 0, false); bx(b, m.tile, .6, .16, L + .08, [x, 1.48, cz], 0, false); bx(b, m.woodDk, .5, .08, L, [x, 1.38, cz], 0, false); };
  wallX(-3.85, -1.05, -3.85); wallX(1.05, 3.85, -3.85); wallX(-3.85, 3.85, 3.85); wallZ(-3.85, -3.85, 3.85); wallZ(3.85, -3.85, 3.85);
  // 솟을대문
  for (const s of [-1, 1]) { cyl(b, m.woodDk, .11, 2.3, [s * 1.0, 1.15, -3.85], 0, 10); bx(b, m.stone, .4, .25, .4, [s * 1.0, .12, -3.85]); bx(b, m.plaster, .3, 1.0, .3, [s * 1.2, .9, -3.85], 0, false); }
  bx(b, m.woodDk, 2.4, .2, .3, [0, 2.2, -3.85], 0, false); bx(b, m.woodDk, 2.4, .12, .3, [0, 1.9, -3.85], 0, false);
  curvedRoof(b, m.tile, {w: 3.6, d: 1.7, H: .75, th: .22, lift: .14, y: 2.52, z: -3.65}); bx(b, m.tile, 3.8, .14, .3, [0, 2.52 + .8, -3.65], 0, false);
  for (let i = -7; i <= 7; i++) for (const s of [-1, 1]) bx(b, m.woodDk, .1, .1, .4, [i * .23, 2.32, -3.65 + s * .55], 0, false);
  for (const s of [-1, 1]) { bx(b, m.wood, .08, 1.9, .95, [s * .9, 1.05, -3.4], [0, 0, 0], false); for (const z of [-3.05, -3.4, -3.75]) bx(b, m.woodDk, .1, 1.9, .05, [s * .9, 1.05, z], 0, false); bx(b, m.metalDk, .07, .07, .07, [s * .9, 1.0, -2.93], 0, false); }
  plane(b, textSign('', '#3b2a1a', '#d8c08a', 128, 48), 1.0, .32, 0, 2.05, -3.99, PI);
  // 안채: 기단·마루·기둥·살문·회벽·기와
  const hz = 1.75;
  bx(b, m.stone, 6.4, .5, 3.0, [0, .25, hz], 0, false); bx(b, m.stone, 1.4, .25, .4, [0, .12, .1]); bx(b, m.stone, 1.2, .38, .3, [0, .19, .3]);
  bx(b, m.woodLt, 5.8, .08, .65, [0, .54, .55], 0, false);
  for (const x of [-2.7, -1.35, 0, 1.35, 2.7]) { cyl(b, m.woodDk, .11, 2.1, [x, 1.55, .78], 0, 10); bx(b, m.stone, .3, .1, .3, [x, .55, .78], 0, false); }
  for (let i = 0; i < 4; i++) { const x = -2.0 + i * 1.35; bx(b, m.plaster, 1.2, .55, .06, [x, .78, .78], 0, false); bx(b, m.lattice, 1.2, 1.45, .06, [x, 1.78, .78], 0, false); bx(b, m.woodDk, 1.22, .05, .09, [x, 1.05, .78], 0, false); }
  bx(b, m.woodDk, 5.9, .2, .24, [0, 2.4, .78], 0, false);
  bx(b, m.plaster, 5.4, 2.0, .15, [0, 1.5, 2.7], 0, false); for (const s of [-1, 1]) bx(b, m.plaster, .15, 2.0, 1.95, [s * 2.7, 1.5, 1.75], 0, false);
  bx(b, m.woodLt, 5.4, .06, 1.9, [0, .53, 1.75], 0, false);
  const y0 = 2.8; curvedRoof(b, m.tile, {w: 7.0, d: 3.1, H: 1.4, th: .3, lift: .22, y: y0, z: hz});
  bx(b, m.tile, 7.2, .2, .3, [0, y0 + 1.46, hz], 0, false); for (const s of [-1, 1]) bx(b, m.tile, .3, .34, .34, [s * 3.5, y0 + 1.6, hz], 0, false);
  for (let i = -14; i <= 14; i++) for (const s of [-1, 1]) bx(b, m.woodDk, .12, .12, .5, [i * .23, 2.42, hz + s * 1.3], 0, false);
  // 박공 회벽
  for (const s of [-1, 1]) b.add(K.sideExtrude([[-1.0, 2.5], [1.0, 2.5], [0.0, 3.9]].map(([z, y]) => [z, y]), .1, .01), m.plaster, [s * 3.3, 0, hz]);
  bx(b, m.stone, .5, 1.5, .5, [-2.0, .75 + .1, 3.5], 0, false); bx(b, m.tile, .66, .1, .66, [-2.0, 1.9, 3.5], 0, false);
  // 곳간 (고상식)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(b, m.woodDk, .09, .8, [2.5 + sx * .8, .4, -1.4 + sz * .7], 0, 8);
  bx(b, m.wood, 2.0, .12, 1.8, [2.5, .86, -1.4], 0, false); bx(b, m.woodLt, 1.8, 1.3, 1.6, [2.5, 1.57, -1.4], 0, false);
  for (let i = 0; i < 9; i++) bx(b, m.woodDk, .03, 1.3, .03, [1.66 + i * .21, 1.57, -2.215], 0, false);
  bx(b, m.woodDk, .62, 1.0, .06, [2.5, 1.35, -2.22], 0, false); bx(b, m.metalDk, .08, .08, .08, [2.7, 1.35, -2.27], 0, false);
  gableRoof(b, m.thatch, {w: 2.6, len: 2.4, h: 1.0, x: 2.5, base: 2.22, z: -1.4, yaw: 0});
  for (let i = 0; i < 3; i++) K.crate(b, f, [3.4 - i * .0, .15 + i * .3, -2.6 + (i % 2) * .1], [.55, .3, .3], .2 * i, K.solid(0xcbb88a, .95));
  // 장독대·감나무
  bx(b, m.stone, 1.0, .12, 2.2, [-3.3, .14, -.2], 0, false);
  const jar = K.gc('jar', () => K.latheG([[0, 0], [.18, 0], [.28, .2], [.32, .45], [.24, .7], [.2, .76], [.26, .82], [.0, .82]], 14));
  [[-3.3, -.9, .9], [-3.4, -.4, 1.0], [-3.2, .1, .8], [-3.4, .55, 1.05], [-3.2, .95, .75]].forEach(([x, z, s]) => { b.add(jar, m.jar, [x, .2, z], 0, [s * .8, s, s * .8]); b.add(K.cylG(12), m.woodLt, [x, .2 + .86 * s, z], 0, [.2 * s, .04, .2 * s]); });
  cyl(b, m.woodDk, .14, 1.9, [-2.6, .95, -2.2], 0, 8); K.seg(b, m.woodDk, V(-2.6, 1.6, -2.2), V(-3.1, 2.4, -2.0), .06); K.seg(b, m.woodDk, V(-2.6, 1.6, -2.2), V(-2.1, 2.5, -2.4), .06);
  for (const [x, y, z, r] of [[-2.6, 2.8, -2.2, .9], [-3.1, 2.6, -2.0, .65], [-2.1, 2.7, -2.4, .7], [-2.7, 3.3, -2.3, .6]]) sph(b, m.leaf, r, [x, y, z], [1, .75, 1]);
  for (const [x, y, z] of [[-2.2, 2.2, -1.5], [-3.0, 2.15, -1.6], [-2.5, 2.3, -2.9], [-1.9, 2.45, -2.0], [-3.2, 2.35, -2.6]]) sph(b, m.kaki, .09, [x, y, z]);
  // 인물·깃발
  K.addSoldier(b, f, {pose: 'stand', weapon: null, helmet: 'none', uniform: 'civil', webbing: false, pack: false, sling: false, at: [-.9, 0, -1.3], yaw: .5});
  K.addSoldier(b, f, {pose: 'carry', weapon: null, helmet: 'none', uniform: 'white', webbing: false, pack: false, sling: false, item: 'box', at: [1.0, 0, -2.6], yaw: .3});
  K.flag(b, f, [3.35, 0, -3.3], {h: 3.4, w: .8});
  return K.fitFootprint(K.assemble([b], K.STRUCT));
}, {cat: 'structure', note: '한옥식 지주 저택(안채·솟을대문·곳간)'});

// ═════════ airfield 비행장 ═════════
function lightPlane(b, f, p, yaw) {
  const body = K.gc('planeBody', () => K.barrelG([[0, 0], [.05, .05], [.14, .5], [.24, 1.0], [.27, 1.5], [.25, 1.9], [.17, 2.15], [0, 2.3]]));
  b.at(p, [0, yaw, 0], 1, () => {
    b.add(body, f.camo, [0, .72, 1.15]);
    bx(b, f.camo, 2.7, .05, .5, [0, 1.12, -.35], 0, false); bx(b, f.glass, .42, .2, .45, [0, .95, -.5]);
    for (const s of [-1, 1]) { beam(b, f.dark, V(s * .18, .6, -.35), V(s * 1.0, 1.1, -.35), .025); bx(b, f.dark, .06, .04, .5, [s * 1.3, 1.1, -.35], 0, false); }
    bx(b, f.camo, .05, .55, .45, [0, 1.05, 1.2], 0, false); bx(b, f.camo, 1.0, .04, .3, [0, .78, 1.2], 0, false);
    cyl(b, f.dark, .09, .18, [0, .72, -1.18], [Z90, 0, 0], 10); bx(b, f.dark, .06, .85, .04, [0, .72, -1.3], 0, false); bx(b, f.dark, .85, .06, .04, [0, .72, -1.3], 0, false);
    for (const s of [-1, 1]) { beam(b, f.dark, V(s * .1, .55, -.3), V(s * .55, .18, -.4), .03); cyl(b, f.rubber, .15, .1, [s * .55, .15, -.4], [0, 0, Z90], 12); } cyl(b, f.rubber, .1, .07, [0, .1, 1.05], [0, 0, Z90], 10);
    K.decal(b, f, [.285, .72, .5], 1, .4); K.decal(b, f, [-.285, .72, .5], -1, .4);
  });
}
/** 비행장 — 소형 군 비행장 베네트: 활주로·관제탑·아치 격납고·바람자루·연료 드럼 (Cessna 풍 연락기 1기) */
register('airfield', fname => {
  const f = K.faction(fname), m = M(), b = new K.Batch();
  ground(b, m.grass, 8.4, 8.4);
  // 활주로(z 방향), 주기장, 유도로
  const rx = 1.2; flat(b, m.asphalt, 2.3, 8.4, rx, .08, 0, 0, .04);
  flat(b, m.concrete, 1.6, 3.4, -.5, .08, -.7, 0, .05);
  for (const s of [-1, 1]) flat(b, m.white, .06, 8.2, rx + s * 1.05, .12, 0);
  for (let z = -3.6; z < 3.7; z += .85) flat(b, m.white, .1, .5, rx, .12, z);
  for (const z of [-3.85, 3.85]) for (let i = -3; i <= 3; i++) if (i) flat(b, m.white, .1, .5, rx + i * .27, .12, z);
  flatPlane(b, signMat('RW18', (g, W, H) => { g.fillStyle = '#e8e6de'; g.font = 'bold 150px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('18', W / 2, H / 2); }, 128, 128, {transparent: true, alphaTest: .4}), .7, .8, rx, .13, 2.55);
  flat(b, m.yellow, .05, 3.0, -.6, .14, -.6); flat(b, m.yellow, 1.2, .05, -.6, .14, 0.9);
  for (let z = -3.9; z <= 3.9; z += 1.3) for (const s of [-1, 1]) { sph(b, m.lamp, .045, [rx + s * 1.25, .1, z]); }
  // 격납고 (문이 +x 를 향함)
  b.at([-2.35, 0, -.7], [0, -PI / 2, 0], 1, () => {
    bx(b, m.concrete, 3.3, .14, 3.9, [0, .07, 0], 0, false);
    archShell(b, {R: 1.5, wallH: .8, z0: -1.8, len: 3.6, sideMat: m.tinW, endMat: m.tinW, wallT: .2, door: {x0: 1.2, y0: 1.7}});
    bx(b, m.metalDk, 2.5, .1, .1, [0, 1.72, -1.84], 0, false);
    for (const s of [-1, 1]) bx(b, m.concreteDk, .12, 1.75, .26, [s * 1.2, .9, -1.8]);
    lightPlane(b, f, [0, .14, .3], 0);
    plane(b, textSign('HANGAR 1', '#d8d2bc', '#222', 192, 64), 1.2, .25, 0, 1.85, -1.82, PI);
  });
  // 관제탑
  const tx = 3.45, tz = -1.6;
  bx(b, m.win, 1.4, 1.5, 1.4, [tx, .78, tz], 0, false); bx(b, m.concreteDk, 1.5, .12, 1.5, [tx, 1.56, tz], 0, false);
  for (let k = 0; k < 4; k++) bx(b, k % 2 ? m.white : m.red, .75, .5, .75, [tx, 1.75 + k * .5, tz], 0, false);
  bx(b, m.concreteDk, 1.6, .1, 1.6, [tx, 3.82, tz], 0, false);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(b, m.white, .07, .95, .07, [tx + sx * .72, 4.32, tz + sz * .72], 0, false);
  bx(b, m.glassLt, 1.44, .85, 1.44, [tx, 4.32, tz], 0, false); bx(b, m.white, 1.7, .1, 1.7, [tx, 4.82, tz], 0, false); gableRoof(b, m.concreteDk, {w: 1.5, len: 1.5, h: .3, x: tx, base: 4.87, z: tz});
  railing(b, m.white, [tx - .8, tz - .8], [tx + .8, tz - .8], {y0: 3.87, h: .45, step: .4}); railing(b, m.white, [tx - .8, tz + .8], [tx + .8, tz + .8], {y0: 3.87, h: .45, step: .4});
  railing(b, m.white, [tx - .8, tz - .8], [tx - .8, tz + .8], {y0: 3.87, h: .45, step: .4}); railing(b, m.white, [tx + .8, tz - .8], [tx + .8, tz + .8], {y0: 3.87, h: .45, step: .4});
  cyl(b, m.metalDk, .025, 1.3, [tx + .3, 5.5, tz + .3], 0, 6); bx(b, m.metalDk, .6, .04, .04, [tx + .3, 5.9, tz + .3], 0, false); bx(b, m.metalDk, .5, .22, .04, [tx - .3, 5.15, tz - .3], 0, false);
  bx(b, m.woodDk, .5, 1.05, .06, [tx - .25, .65, tz - .72], 0, false);
  K.flag(b, f, [tx + .7, 4.9, tz + .7], {h: 1.3, w: .5});
  bx(b, m.concrete, 1.0, .1, .6, [tx - .0, .1, tz - 1.0], 0, false);
  // 바람자루
  const wx = 2.55, wz = 3.2; cyl(b, m.white, .035, 2.4, [wx, 1.2, wz], 0, 8); b.add(K.torusG(.28, .015), m.metalDk, [wx + .02, 2.4, wz], [0, Z90, 0]);
  for (let i = 0; i < 4; i++) { const r0 = .28 - i * .045, r1 = .28 - (i + 1) * .045; b.add(K.frustG(+(r1 / r0).toFixed(3), 12), i % 2 ? m.white : m.orange, [wx + .02 + .17 + i * .34, 2.4 - i * .01, wz], [0, 0, -Z90], [r0, .34, r0]); }
  // 연료 드럼·급유 카트
  [[-3.5, 2.4], [-3.0, 2.5], [-3.3, 3.0], [-2.7, 3.1], [-3.8, 3.4]].forEach(([x, z], i) => drum(b, [0x8a3b2a, 0x56603f, 0x3d5a73][i % 3], [x, 0, z]));
  bx(b, m.red, .5, .45, .9, [-1.9, .35, 3.1]); cyl(b, m.red, .24, .9, [-1.9, .65, 3.1], [Z90 * 2 * 0 + Z90, 0, 0], 12); for (const s of [-1, 1]) cyl(b, f.rubber, .17, .1, [-1.9 + s * .3, .17, 3.4], [0, 0, Z90], 10);
  K.addSoldier(b, f, {pose: 'stand', weapon: null, at: [-.1, 0, 1.6], yaw: .3, helmet: 'cap'});
  K.addSoldier(b, f, {pose: 'stand', at: [2.6, 0, -.1], yaw: -.6});
  return K.fitFootprint(K.assemble([b], K.STRUCT));
}, {cat: 'structure', note: '소형 군 비행장(활주로·관제탑·격납고)'});

// ═════════ eu_objective_hq 전방 본부 ═════════
/** 전방 본부 — 야전 지휘소(콘크리트 벙커 + 무전 트럭 + 위장망·안테나 마스트) */
register('eu_objective_hq', fname => {
  const f = K.faction(fname), m = M(), b = new K.Batch();
  ground(b, m.earth, 8.4, 8.4);
  const cx = -2.1, cz = .6;
  // 벙커 본체
  bx(b, f.camo, 4.0, 2.1, 3.4, [cx, 1.05, cz], 0, false); bx(b, m.concreteDk, 4.3, .18, 3.7, [cx, 2.19, cz], 0, false);
  bx(b, m.concrete, 4.2, .12, 3.6, [cx, .06, cz], 0, false);
  for (const x of [-3.0, -1.5]) { bx(b, m.concreteDk, 1.0, .3, .16, [x, 1.4, -1.12], 0, false); bx(b, f.slit, .8, .16, .1, [x, 1.4, -1.14], 0, false); }
  for (const z of [0, 1.2]) { bx(b, m.concreteDk, .16, .3, 1.0, [-4.12, 1.4, z + .3], 0, false); bx(b, f.slit, .1, .16, .8, [-4.14, 1.4, z + .3], 0, false); }
  bx(b, m.concreteDk, 1.1, 1.8, .14, [-.7, .9, -1.14], 0, false); bx(b, m.metalDk, .86, 1.62, .08, [-.7, .84, -1.2], 0, false); bx(b, m.steel, .08, .08, .1, [-.45, .9, -1.26], 0, false);
  K.decal(b, f, [-2.6, 1.0, -1.15], 'front', .6);
  // 지붕 모래주머니 흉벽·교란 지붕 물건
  const y = 2.28, x0 = cx - 2.1, x1 = cx + 2.1, z0 = cz - 1.8, z1 = cz + 1.8;
  K.sandbagWall(b, f, {a: [x0, z0], c: [x1, z0], y, layers: 2, seed: 1}); K.sandbagWall(b, f, {a: [x0, z1], c: [x1, z1], y, layers: 2, seed: 2}); K.sandbagWall(b, f, {a: [x0, z0], c: [x0, z1], y, layers: 2, seed: 3}); K.sandbagWall(b, f, {a: [x1, z0], c: [x1, z1], y, layers: 2, seed: 4});
  K.sandbagWall(b, f, {a: [cx - 2.3, -1.95], c: [cx + 1.5, -1.95], layers: 3, seed: 6}); K.sandbagWall(b, f, {a: [cx + 1.5, -1.95], c: [cx + 1.5, -1.25], layers: 3, seed: 7});
  K.sandbagWall(b, f, {a: [cx - 2.3, -1.95], c: [cx - 2.3, -1.25], layers: 3, seed: 8});
  // 마스트·안테나·접시
  cyl(b, m.steel, .05, 5.0, [-3.3, 2.28 + 2.5, 1.6], 0, 8);
  for (const [gx, gz] of [[-4.0, 2.3], [-2.6, 2.3], [-3.3, .8]]) beam(b, m.wire, V(-3.3, 2.28 + 4.6, 1.6), V(gx, 2.28, gz), .012);
  bx(b, m.steel, 1.0, .04, .04, [-3.3, 2.28 + 3.6, 1.6], 0, false); bx(b, m.steel, .6, .04, .04, [-3.3, 2.28 + 4.2, 1.6], 0, false);
  K.antenna(b, f, [-1.2, 2.28, 1.5], 3.4, false); K.antenna(b, f, [-.5, 2.28, .5], 2.4, true);
  b.add(K.gc('hqdish', () => K.latheG([[0, 0], [.2, .02], [.4, .1], [.55, .22], [.55, .24], [.0, .02]], 18)), f.dish, [-2.6, 2.7, .9], [-1.15, .4, 0], 1); cyl(b, m.steel, .04, .5, [-2.6, 2.52, .9], 0, 6);
  // 무전 트럭 + 위장망
  const tr = K.truck(f, {len: 5.2, width: 2.3, wheelR: .5, axles: 2, cab: 'flat', cabLen: 1.7, bed: 'none', scale: 1, top: (tb, ff, d) => {
    const bl = d.z1 - d.z0, bz = (d.z0 + d.z1) / 2, W = d.W, by = d.bedY;
    bx(tb, ff.camo, W, .12, bl, [0, by, bz]); bx(tb, ff.camo, W * .97, 1.75, bl - .1, [0, by + .06 + .875, bz], 0, false); bx(tb, ff.dark, W * .99, .08, bl, [0, by + 1.9, bz], 0, false);
    bx(tb, ff.dark, .04, 1.35, .7, [W / 2 * .98 + .0, by + .8, bz - bl * .25], 0, false); bx(tb, ff.glass, .04, .3, .4, [W / 2 * .98 + .02, by + 1.15, bz - bl * .25], 0, false);
    for (let k = 0; k < 3; k++) bx(tb, ff.dark, .04, .22, .06, [-W / 2 * .98 - .02, by + .5 + k * .22, bz + bl * .2], 0, false);
    bx(tb, ff.dark, .8, .22, .6, [-.4, by + 2.05, bz + .5]); K.antenna(tb, ff, [.7, by + 1.95, bz - .5], 2.8, false); K.antenna(tb, ff, [-.7, by + 1.95, bz - 1.0], 2.0, true);
    tb.add(K.gc('truckdish', () => K.latheG([[0, 0], [.15, .02], [.3, .08], [.4, .18], [.0, .02]], 16)), ff.dish, [.4, by + 2.3, bz + .9], [-1.1, 0, 0]);
  }});
  tr.position.set(2.3, 0, 0);
  K.camoNet(b, f, {c: [2.3, 0, 1.2], w: 3.6, d: 3.6, h: 3.3});
  // 발전기·보급품
  bx(b, f.drum, 1.1, .7, .65, [-2.4, .45, 3.3]); bx(b, f.dark, 1.2, .1, .75, [-2.4, .08, 3.3], 0, false); cyl(b, m.metalDk, .07, .55, [-2.0, .95, 3.3], 0, 8); bx(b, f.metal, .35, .3, .02, [-2.4, .5, 2.97], 0, false);
  for (let k = 0; k < 3; k++) cyl(b, f.drum, .13, .35, [-3.4 + k * .3, .18, 3.5], 0, 8);
  beam(b, m.black, V(-2.9, .4, 3.1), V(-3.3, .5, 2.4), .03); beam(b, m.black, V(-3.3, .5, 2.4), V(-3.0, .1, 1.5 + .2), .03);
  K.crate(b, f, [-.9, .125, 2.8], [.7, .25, .45], .2); K.crate(b, f, [-.9, .375, 2.8], [.7, .25, .45], -.1, f.steel); K.crate(b, f, [-.1, .125, 3.0], [.62, .25, .4], .5);
  bx(b, f.wood, 1.0, .06, .55, [-3.4, .75, -2.7], 0, false); for (const s of [-1, 1]) for (const t of [-1, 1]) bx(b, f.wood, .05, .72, .05, [-3.4 + s * .45, .36, -2.7 + t * .22], 0, false);
  bx(b, f.dark, .3, .16, .24, [-3.5, .87, -2.7]); bx(b, f.canvas, .5, .02, .35, [-3.2, .8, -2.7], [0, .3, 0], false);
  K.flag(b, f, [-3.95, 0, -3.3], {h: 3.8, w: .95});
  K.addSoldier(b, f, {pose: 'aim', at: [-.4, 0, -2.7], yaw: .1});
  K.addSoldier(b, f, {pose: 'stand', weapon: 'binoculars', at: [-3.0, 0, -3.5], yaw: .3});
  return K.fitFootprint(K.assemble([b, tr], K.STRUCT));
}, {cat: 'structure', note: '야전 지휘 벙커 + 무전 트럭(전방 본부)'});

// ═════════ eu_objective_camp 임시 군사기지 ═════════
function tent(b, f, {x, z, yaw = 0, w = 2.3, len = 2.9, wh = .9, rh = 1.9, mat}) {
  const pts = [[-w / 2, 0], [-w / 2, wh], [0, rh], [w / 2, wh], [w / 2, 0]];
  b.at([x, 0, z], [0, yaw, 0], 1, () => {
    b.add(K.frontExtrude(pts, len, .02), mat || f.canvas, [0, 0, 0]);
    b.add(K.frontExtrude([[-w * .22, 0], [-w * .22, wh * .7], [0, rh * .78], [w * .22, wh * .7], [w * .22, 0]], .04, .01), f.slit, [0, 0, -len / 2 - .005]);
    bx(b, f.wood, .06, .06, len + .2, [0, rh + .02, 0], 0, false);
    for (const s of [-1, 1]) { cyl(b, f.wood, .035, rh + .2, [0, (rh + .2) / 2, s * (len / 2 + .12)], 0, 6); for (const t of [-1, 1]) { beam(b, f.web, V(0, rh, s * (len / 2 + .12)), V(t * (w / 2 + .7), .03, s * (len / 2 + .9)), .012); cyl(b, f.wood, .02, .15, [t * (w / 2 + .7), .07, s * (len / 2 + .9)], 0, 5); } }
    for (const s of [-1, 1]) bx(b, f.web, .03, .12, len, [s * (w / 2 + .005), .08, 0], 0, false);
    bx(b, f.web, w * .5, .05, .05, [0, .4, -len / 2 - .02], 0, false);
  });
}
/** 임시 군사기지 — 야전 천막 야영지(능선형 텐트·모래주머니 외곽·감시탑·깃대·보급 트럭) */
register('eu_objective_camp', fname => {
  const f = K.faction(fname), m = M(), b = new K.Batch();
  ground(b, m.earth, 8.4, 8.4);
  tent(b, f, {x: -1.7, z: 1.7, yaw: .08, w: 2.2, len: 2.6}); tent(b, f, {x: 1.1, z: 1.9, yaw: -.08, w: 2.2, len: 2.4, mat: K.solid(f.nato ? 0x7a7a54 : 0x8e7f58, .95)});
  tent(b, f, {x: -2.0, z: -1.9, yaw: -.3, w: 2.0, len: 2.2, rh: 1.7});
  K.sandbagRing(b, f, {c: [0, 0, 0], r: 3.75, from: .42, to: PI * 2 - .42, layers: 2, seed: 4});
  // 감시탑
  const tx = 2.95, tz = 2.95;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { K.seg(b, f.wood, V(tx + sx * .75, 0, tz + sz * .75), V(tx + sx * .55, 3.0, tz + sz * .55), .06); }
  for (const y of [.8, 1.8]) for (const [a, c] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) { const k = .75 - y * .065; beam(b, f.wood, V(tx + a[0] * k, y, tz + a[1] * k), V(tx + c[0] * k, y, tz + c[1] * k), .05); }
  for (const [a, c] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]]]) { const k0 = .75, k1 = .55; beam(b, f.wood, V(tx + a[0] * k0, 0, tz + a[1] * k0), V(tx + c[0] * k1, 1.8, tz + c[1] * k1), .035); }
  bx(b, f.wood, 1.5, .1, 1.5, [tx, 3.05, tz], 0, false);
  for (const [dx, dz, w2, d2] of [[0, -.7, 1.4, .06], [0, .7, 1.4, .06], [-.7, 0, .06, 1.4], [.7, 0, .06, 1.4]]) { bx(b, f.web, w2, .5, d2, [tx + dx, 3.35, tz + dz], 0, false); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(b, f.wood, .04, 1.2, [tx + sx * .7, 3.65, tz + sz * .7], 0, 6);
  bx(b, f.dark, 1.7, .06, 1.7, [tx, 4.27, tz], 0, false); gableRoof(b, f.canvas, {w: 1.9, len: 1.9, h: .6, x: tx, base: 4.3, z: tz});
  beam(b, f.wood, V(tx - .9, .1, tz - .9), V(tx - .9, 2.9, tz - .9), .06); for (let i = 0; i < 8; i++) bx(b, f.wood, .5, .04, .04, [tx - 1.05, .3 + i * .36, tz - .95], [0, .0, 0], false);
  K.mountedMG(b, f, {p: [tx - .1, 3.9 - .1, tz - .55], len: .9, yaw: .6, heavy: true}); K.sandbagWall(b, f, {a: [tx - 1.1, tz - 1.2], c: [tx + .5, tz - 1.4], layers: 2, seed: 9});
  K.addSoldier(b, f, {pose: 'stand', weapon: 'binoculars', at: [tx + .15, 3.1, tz + .15], yaw: PI + .6});
  // 깃대·보급·차량
  K.flag(b, f, [.3, 0, -.9], {h: 3.6, w: .9}); bx(b, f.sandbag, .9, .1, .9, [.3, .05, -.9], 0, false);
  const tr = K.truck(f, {len: 3.7, width: 1.9, wheelR: .38, axles: 2, cab: 'flat', cabLen: 1.5, bed: 'canvas', scale: 1});
  tr.position.set(2.4, 0, -1.5); tr.rotation.y = -.12;
  for (let k = 0; k < 2; k++) K.crate(b, f, [-.2 + k * .0, .125, .8 + k * 0], [.7, .25, .45], .3); K.crate(b, f, [-.1, .375, .85], [.62, .25, .4], -.2, f.steel); K.crate(b, f, [.65, .125, .6], [.62, .25, .4], .6, f.steel);
  for (let i = 0; i < 3; i++) cyl(b, f.drum, .26, .8, [-1.0 + i * .5, .4, -.2 + (i % 2) * .1], 0, 12);
  cyl(b, K.solid(0x3b3b3b), .5, .08, [-.5, .04, -.8 + 0.0], 0, 12); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; bx(b, K.solid(0x55524b, .95), .12, .1, .22, [-.5 + Math.cos(a) * .48, .1, -.8 + Math.sin(a) * .48], [0, -a, 0]); }
  K.addSoldier(b, f, {pose: 'aim', at: [-1.7, 0, -3.35], yaw: .1}); K.addSoldier(b, f, {pose: 'stand', weapon: 'smg', at: [1.1, 0, -.5], yaw: .6});
  return K.fitFootprint(K.assemble([b, tr], K.STRUCT));
}, {cat: 'structure', note: '야전 천막 야영지(임시 군사기지)'});

// ═════════ eu_weser_post 도로 경계 초소 ═════════
/** 도로 경계 초소 — 서독-동독 국경 도로 검문소풍(차단기·초소·모래주머니 기관총좌) */
register('eu_weser_post', fname => {
  const f = K.faction(fname), m = M(), b = new K.Batch();
  ground(b, m.grass, 8.4, 8.4);
  flat(b, m.gravel, 1.4, 8.4, 2.1 + .9, .08, 0, 0, .03); flat(b, m.gravel, 1.2, 8.4, -2.4 - .2, .08, 0, 0, .03);
  flat(b, m.asphalt, 3.2, 8.4, 0, .08, 0, 0, .05);
  for (const s of [-1, 1]) flat(b, m.white, .08, 8.4, s * 1.45, .13, 0, 0, .01);
  for (let z = -3.9; z < 4.1; z += .8) flat(b, m.yellow, .1, .4, 0, .13, z, 0, .01);
  flat(b, m.white, 3.0, .35, 0, .13, -.9 - .0, 0, .01); flatPlane(b, textSign('HALT', '', '#e8e6de', 192, 64, true), 1.5, .5, 0, .14, -2.0);
  // 차단기 (붉은-흰 줄무늬 바)
  const by = 1.05, bz = 0;
  bx(b, m.red, .42, 1.1, .42, [2.0, .65, bz]); bx(b, m.white, .44, .12, .44, [2.0, .5, bz], 0, false); bx(b, m.metalDk, .5, .08, .5, [2.0, 1.22, bz], 0, false); bx(b, m.black, .3, .12, .02, [2.0, .85, bz - .22], 0, false);
  for (let i = 0; i < 8; i++) bx(b, i % 2 ? m.white : m.red, .46, .12, .09, [1.75 - i * .46, by, bz], 0, false);
  bx(b, m.metalDk, .36, .2, .2, [2.3, by, bz]); bx(b, m.red, .06, .1, .06, [-1.9, by + .11, bz], 0, false);
  cyl(b, m.metalDk, .04, .95, [-1.95, .48, bz], 0, 6); bx(b, m.metalDk, .24, .06, .2, [-1.95, .96, bz], 0, false);
  sph(b, m.red, .06, [2.0, 1.34, bz]);
  // 도로 장애물: 콘크리트 장벽·콘
  const jersey = K.gc('jersey', () => K.sideExtrude([[-.3, 0], [.3, 0], [.22, .35], [.1, .8], [-.1, .8], [-.22, .35]], 1.4, .02));
  b.add(jersey, m.concrete, [-.85, .0, -2.5]); b.add(jersey, m.concrete, [.85, .0, -3.6]);
  for (const [x, z] of [[-1.5, -3.4], [.1, -2.9], [1.4, -2.1], [-1.4, -1.9]]) { b.add(K.frustG(.18, 10), m.orange, [x, .22, z], 0, [.17, .44, .17]); bx(b, m.white, .26, .03, .26, [x, .015, z], 0, false); bx(b, m.white, .17, .07, .17, [x, .26, z], 0, false); }
  // 초소
  const hx = 3.1, hz = -.1, hw = f.nato ? K.solid(0x56603f, .85) : K.solid(0x7b8570, .85);
  bx(b, m.concrete, 2.0, .16, 2.4, [hx, .08, hz], 0, false); bx(b, hw, 1.8, 2.15, 2.2, [hx, 1.2, hz], 0, false); bx(b, m.white, 1.82, .12, 2.22, [hx, .3, hz], 0, false);
  if (!f.nato) bx(b, m.red, 1.82, .14, 2.22, [hx, 1.0, hz], 0, false);
  bx(b, m.woodDk, 2.1, .12, 2.5, [hx, 2.34, hz], 0, false); gableRoof(b, m.tinW, {w: 2.4, len: 2.5, h: .55, x: hx, base: 2.4, z: hz, yaw: 0});
  for (const z of [-.55, .6]) { bx(b, m.white, .1, .7, .92, [hx - .91, 1.45, hz + z], 0, false); bx(b, f.glass, .06, .55, .78, [hx - .94, 1.45, hz + z], 0, false); bx(b, m.woodDk, .08, .04, .95, [hx - .94, 1.1, hz + z], 0, false); }
  bx(b, m.white, .92, .7, .1, [hx - .0, 1.5, hz - 1.12], 0, false); bx(b, f.glass, .78, .55, .06, [hx, 1.5, hz - 1.14], 0, false);
  bx(b, m.woodDk, .08, 1.7, .62, [hx - .93, .95, hz - .0], 0, false);
  bx(b, m.woodDk, .5, .06, .3, [hx - 1.3, .12, hz - .0], 0, false); bx(b, m.stone, .6, .14, .5, [hx - 1.1, .07, hz], 0, false);
  bx(b, m.metalDk, .1, .12, .3, [hx - 1.0, 2.1, hz - .0], 0, false); sph(b, m.lamp, .08, [hx - 1.02, 2.0, hz]);
  cyl(b, m.metalDk, .07, .8, [hx + .5, 2.9, hz + .6], 0, 8); cyl(b, m.metalDk, .1, .06, [hx + .5, 3.32, hz + .6], 0, 8);
  K.decal(b, f, [hx, 1.0, hz - 1.11], 'front', .0 + .5);
  K.flag(b, f, [hx + .85, 0, hz - 1.4], {h: 3.4, w: .8});
  // 표지판·국경 말뚝
  cyl(b, m.metalDk, .04, 2.0, [-2.4, 1.0, -3.0], 0, 6); plane(b, textSign('GRENZE', '#e8e6de', '#b33a2a', 192, 72), 1.1, .42, -2.4, 1.9, -3.04, PI);
  plane(b, signMat('STOP8', (g, W, H) => { g.fillStyle = '#b3201a'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = PI / 8 + i * PI / 4; g[i ? 'lineTo' : 'moveTo'](W / 2 + Math.cos(a) * 60, H / 2 + Math.sin(a) * 60); } g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#fff'; g.font = 'bold 36px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP', W / 2, H / 2 + 2); }, 128, 128, {transparent: true, alphaTest: .3}), .7, .7, 1.7, 1.55, -1.5, PI);
  cyl(b, m.metalDk, .03, 1.6, [1.7, .8, -1.48], 0, 6);
  for (let k = 0; k < 4; k++) cyl(b, k % 2 ? m.white : m.red, .06, .3, [-2.0, .15 + k * .3, .9], 0, 8);
  // 모래주머니 기관총좌
  K.sandbagRing(b, f, {c: [-2.9, 0, .5], r: 1.0, from: 2.3, to: 7.0, layers: 3, seed: 5});
  K.mountedMG(b, f, {p: [-2.9, .78, .5], len: 1.0, yaw: -PI / 2, heavy: f.nato}); bx(b, f.dark, .4, .5, .4, [-3.0, .45, .5], 0, false);
  K.crate(b, f, [-3.7, .125, 1.4], [.62, .25, .4], .3, f.steel);
  K.addSoldier(b, f, {pose: 'aim', at: [-3.4, 0, .55], yaw: -PI / 2});
  K.addSoldier(b, f, {pose: 'stand', at: [1.55, 0, -.8], yaw: .5});
  K.addSoldier(b, f, {pose: 'stand', weapon: 'binoculars', at: [2.0, 0, .5], yaw: -PI / 2 - .5});
  return K.fitFootprint(K.assemble([b], K.STRUCT));
}, {cat: 'structure', note: '도로 차단기식 국경 초소'});
