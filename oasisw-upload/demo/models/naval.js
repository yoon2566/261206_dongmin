/**
 * naval.js — 해군(cat:'naval') 프리미티브 3D 모델: 연안 전투정(PT/P-6 급)·함상 수병대 탑승 연안전함(모니터급)
 * 미터 단위로 그리고 NAV 스케일로 줄인다. 선체는 y=0 에서 시작하고, 그 아래로 반투명 수면과 포말 후류판을 깐다.
 * 규약: 앞 −Z, 발자국 ≤0.9 (마지막에 fitFootprint 로 한 번 더 보정).
 */
import * as K from './kit.js';
import {register} from './registry.js';
const {THREE} = K;
const {bx, cyl, sph, beam, V} = K;
const PI = Math.PI, Z90 = K.Z90;

let _N = null;
function N() {
  if (_N) return _N;
  _N = {
    deck: K.std(0xffffff, .6, .5, {map: K.plateTex()}), red: K.solid(0x7a3328, .6, .2), white: K.solid(0xe8e6de, .7), black: K.solid(0x1c1c1c, .8),
    glass: K.solid(0x22303a, .15, .4), wire: K.solid(0x777b7d, .5, .6), rail: K.solid(0xb7bcbd, .5, .4), dark: K.solid(0x3c3f3e, .5, .6), wood: K.solid(0x9a7a50, .85),
    stripe: K.solid(0xb33a2a, .6), funnelCap: K.solid(0x1d1f20, .8, .3), orange: K.solid(0xd9772a, .6),
    water: K.std(0x2e6f86, .25, .1, {transparent: true, opacity: .5, depthWrite: false}),
  };
  _N.deck.userData.uvBox = [.6, .6];
  return _N;
}
/** 진영별 선체 도장 (haze grey / 청록 회색) — 같은 진영 인자면 캐시 */
const hullMats = f => ({hull: K.solid(f.nato ? 0x6b767c : 0x5b6c64, .55, .45), hullDk: K.solid(f.nato ? 0x4f5a60 : 0x47564f, .55, .45), sup: K.solid(f.nato ? 0x8e999e : 0x7f8d86, .5, .4)});

// ── 후류(포말) 텍스처: 캔버스 위쪽=뱃머리. bow/stern 은 세로 비율, half 는 선체 반폭의 가로 비율 ──
const WC = new Map();
function wakeMat(key, {bow, stern, half}) {
  if (!WC.has(key)) {
    const [c, g] = K.canvas(128, 256), cx = 64, hw = half * 128, by = bow * 256, sy = stern * 256;
    g.lineCap = 'round'; g.lineJoin = 'round';
    const line = (a, w, pts) => { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); };
    for (const s of [-1, 1]) {
      const side = [[cx + s * hw * .15, by + 4], [cx + s * hw * .7, by + (sy - by) * .12], [cx + s * hw * 1.1, by + (sy - by) * .4], [cx + s * hw * 1.12, sy]];
      line(.18, 16, side); line(.5, 6, side);
      const v = [[cx + s * hw * 1.1, sy], [cx + s * (hw * 1.1 + (256 - sy) * .32), 250]]; line(.22, 12, v); line(.45, 4, v);
    }
    let gr = g.createRadialGradient(cx, by + 6, 2, cx, by + 6, hw * 1.2); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
    const R = K.rng(11); for (let i = 0; i < 70; i++) { const y = sy - 10 + R() * (256 - sy + 6), sp = hw * 1.1 + (y - sy) * .3, x = cx + (R() - .5) * 2 * sp * .85; g.fillStyle = `rgba(255,255,255,${.12 + R() * .3 * (1 - (y - sy) / (256 - sy + 1))})`; g.beginPath(); g.arc(x, y, 1.5 + R() * 4, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'destination-in'; gr = g.createRadialGradient(cx, 128, 20, cx, 128, 135); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.75, 'rgba(0,0,0,.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
    WC.set(key, K.std(0xffffff, .9, 0, {map: K.tex(c, true, false), transparent: true, depthWrite: false}));
  }
  return WC.get(key);
}
/** 수면 원판 + 포말 후류판: seaPatch(b, {rx, rz, cz, pw, pd, wake}) */
function seaPatch(b, {rx, rz, cz = 0, pw, pd, wake}) {
  b.add(K.cylG(36), N().water, [0, .03, cz], 0, [rx, .06, rz]);
  b.add(K.planeG(), wakeMat(wake.key, wake), [0, .075, cz], [-Z90, 0, 0], [pw, pd, 1]);
}
/** 난간: a,c=[x,z], y0=바닥 높이 */
function railing(b, mat, a, c, {y0 = 0, h = .45, step = .7} = {}) {
  const L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(L / step)), P = i => [a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n];
  for (let i = 0; i <= n; i++) { const [x, z] = P(i); cyl(b, mat, .018, h, [x, y0 + h / 2, z], 0, 5); }
  for (let i = 0; i < n; i++) { const [x0, z0] = P(i), [x1, z1] = P(i + 1); beam(b, mat, V(x0, y0 + h, z0), V(x1, y0 + h, z1), .02); beam(b, mat, V(x0, y0 + h * .5, z0), V(x1, y0 + h * .5, z1), .014); }
}
/** 윤곽 [[x,z]...] 을 k 배 줄이기(가로 kx, 세로 kz) */
const shrink = (O, kx, kz = kx) => O.map(([x, z]) => [x * kx, z * kz]);

// ═════════ coastal_boat 연안 전투정 ═════════
/** 연안 전투정 — PT-boat(Elco 80ft) / 소련 P-6 어뢰정 풍 고속 경비정 */
register('coastal_boat', fname => {
  const f = K.faction(fname), n = N(), hm = hullMats(f), b = new K.Batch();
  seaPatch(b, {rx: 2.0, rz: 5.2, cz: .6, pw: 4.2, pd: 9.6, wake: {key: 'boat', bow: .07, stern: .84, half: .27}});
  // 선체: V 형 뱃머리 + 아래로 좁아지는 하부 선체 + 상부 선체 + 갑판
  const O = [[0, -4.3], [.35, -3.7], [.8, -2.6], [1.1, -1.2], [1.2, .5], [1.2, 3.4], [1.05, 3.95], [-1.05, 3.95], [-1.2, 3.4], [-1.2, .5], [-1.1, -1.2], [-.8, -2.6], [-.35, -3.7]];
  b.add(K.topExtrude(shrink(O, .68, .97), .5, .04), n.red, [0, 0, 0]);
  b.add(K.topExtrude(O, .75, .04), hm.hull, [0, .45, 0]);
  b.add(K.topExtrude(shrink(O, .94, .985), .07, .015), n.deck, [0, 1.17, 0]);
  for (const s of [-1, 1]) { beam(b, n.wire, V(s * .3, 1.24, -3.45), V(s * 1.05, 1.24, -1.4), .04); bx(b, n.white, .04, .05, 4.0, [s * 1.19, 1.0, .9], 0, false); K.decal(b, f, [s * 1.225, .85, -.5], s, .5); cyl(b, n.black, .07, .04, [s * .85, .9, -2.6], [0, 0, Z90], 10); }
  // 선교(갑판실 + 조타실), 창문
  b.add(K.sideExtrude([[-1.5, 0], [-1.15, .75], [.45, .75], [.7, 0]], 1.5, .03), hm.sup, [0, 1.23, 0]);
  b.add(K.sideExtrude([[-1.15, 0], [-.95, .55], [-.05, .55], [.1, 0]], 1.2, .03), hm.sup, [0, 1.98, 0]);
  bx(b, hm.sup, 1.4, .06, 1.2, [0, 2.57, -.45], 0, false); bx(b, f.glass, 1.0, .25, .05, [0, 2.3, -1.05], [.35, 0, 0], false);
  for (const s of [-1, 1]) { bx(b, f.glass, .05, .25, .7, [s * .61, 2.3, -.5], 0, false); for (const z of [-.95, -.3, .3]) cyl(b, n.black, .09, .04, [s * .77, 1.6, z], [0, 0, Z90], 10); bx(b, hm.sup, .3, .04, .5, [s * .85, 1.98, -.3], 0, false); }
  bx(b, hm.hullDk, .6, .5, .04, [0, 1.55, -1.4], [.5, 0, 0], false); bx(b, n.white, .02, .04, .5, [0, 1.52, -1.52], 0, false);
  // 마스트·레이더·연통
  cyl(b, hm.sup, .04, 1.8, [0, 3.5, .3], 0, 6); bx(b, hm.sup, 1.2, .03, .03, [0, 3.8, .3], 0, false); bx(b, f.dark, 1.1, .07, .14, [0, 4.4, .3]); cyl(b, f.dark, .08, .1, [0, 4.3, .3], 0, 8); sph(b, f.light, .05, [0, 4.43, .3]);
  beam(b, n.wire, V(0, 4.2, .3), V(0, 1.3, -1.3), .012); beam(b, n.wire, V(0, 4.2, .3), V(0, 1.3, 2.4), .012);
  for (const s of [-1, 1]) { cyl(b, hm.hullDk, .13, .65, [s * .35, 2.0 + .3, .62], 0, 10); cyl(b, n.funnelCap, .14, .06, [s * .35, 2.63, .62], 0, 10); }
  // 어뢰 발사관(양현), 기관총 쌍열, 함수포
  for (const s of [-1, 1]) { cyl(b, hm.hullDk, .2, 2.5, [s * .78, 1.52, 1.75], [Z90, 0, 0], 12); cyl(b, n.dark, .21, .06, [s * .78, 1.52, .5], [Z90, 0, 0], 12); cyl(b, n.dark, .2, .1, [s * .78, 1.52, 3.0], [Z90, 0, 0], 12); for (const z of [1.1, 2.4]) bx(b, n.dark, .3, .25, .1, [s * .78, 1.35, z]); }
  cyl(b, f.dark, .28, .3, [0, 1.38, -2.5], 0, 14); bx(b, hm.hullDk, .8, .55, .08, [0, 1.85, -2.72], [-.15, 0, 0]); K.gunBarrel(b, f, {p: [0, 1.75, -2.55], len: 1.5, r: .045, sleeve: false, mat: f.gun}); bx(b, f.dark, .28, .3, .4, [0, 1.65, -2.45]);
  cyl(b, f.dark, .09, .6, [0, 1.55, 3.25], 0, 8); bx(b, hm.hullDk, .7, .42, .05, [0, 2.0, 3.05], [-.1, 0, 0]);
  K.mountedMG(b, f, {p: [-.17, 1.95, 3.25], len: 1.0, heavy: true}); K.mountedMG(b, f, {p: [.17, 1.95, 3.25], len: 1.0, heavy: true});
  for (const s of [-1, 1]) cyl(b, f.drum, .14, .36, [s * .62, 1.41, 3.0], 0, 8);
  K.flag(b, f, [0, 1.23, 3.85], {h: 1.7, w: .55});
  // 승조원
  K.addSoldier(b, f, {pose: 'stand', weapon: 'binoculars', helmet: 'sailor', uniform: 'navy', webbing: false, pack: false, sling: false, at: [0, 1.23, -2.15], yaw: 0});
  K.addSoldier(b, f, {pose: 'stand', weapon: null, helmet: 'sailor', uniform: 'navy', webbing: false, pack: false, sling: false, at: [0, 1.23, 3.65], yaw: PI});
  K.addSoldier(b, f, {pose: 'aim', weapon: f.rifle, helmet: 'sailor', uniform: 'navy', webbing: false, pack: false, at: [.9, 1.23, -.55], yaw: -PI / 2 + .3});
  return K.fitFootprint(K.assemble([b], .082));
}, {cat: 'naval', note: 'PT-boat / P-6 급 연안 전투정'});

// ═════════ river_battleship 함상 수병대 탑승 연안전함 ═════════
function turret(b, f, hm, n, z) {
  b.add(K.cylG(24), hm.hullDk, [0, 1.7, z], 0, [1.25, .3, 1.25]); b.add(K.torusG(1.25, .035), n.dark, [0, 1.85, z], [Z90, 0, 0]);
  b.add(K.topExtrude([[-.8, -1.1], [.8, -1.1], [1.1, -.35], [1.1, .7], [.8, 1.1], [-.8, 1.1], [-1.1, .7], [-1.1, -.35]].map(([x, zz]) => [x, zz + z]), .85, .08), hm.hull, [0, 1.85, 0]);
  bx(b, hm.hullDk, 1.2, .5, .3, [0, 2.3, z - 1.2]);
  for (const s of [-1, 1]) { bx(b, hm.hullDk, .42, .42, .35, [s * .35, 2.3, z - 1.25]); K.gunBarrel(b, f, {p: [s * .35, 2.3, z - 1.35], len: 1.7, r: .12, brake: false, mat: n.dark}); }
  bx(b, hm.sup, .6, .22, .5, [-.55, 2.8, z - .3]); bx(b, f.glass, .5, .1, .04, [-.55, 2.82, z - .56]); cyl(b, hm.hull, .3, .08, [.5, 2.74, z + .4], 0, 14); bx(b, n.dark, 2.0, .1, .12, [0, 2.74, z + 1.12]);
  for (let k = 0; k < 2; k++) cyl(b, n.black, .05, .02, [-.85 + k * .5, 2.5, z - 1.12], [Z90, 0, 0], 8);
  for (const s of [-1, 1]) bx(b, n.dark, .03, .5, .9, [s * 1.11, 2.25, z + .1], 0, false);
}
/** 함상 수병대 탑승 연안전함 — 소형 해안방어함(모니터급): 쌍열 주포탑 2기, 함교·연돌·마스트, 갑판 위 수병·해병 분대 */
register('river_battleship', fname => {
  const f = K.faction(fname), n = N(), hm = hullMats(f), b = new K.Batch();
  seaPatch(b, {rx: 2.35, rz: 5.9, cz: .4, pw: 4.9, pd: 11.4, wake: {key: 'bb', bow: .04, stern: .83, half: .31}});
  const O = [[0, -5.2], [.5, -4.9], [1.1, -4.0], [1.5, -2.8], [1.65, -1.2], [1.65, 3.6], [1.45, 4.6], [1.0, 5.05], [-1.0, 5.05], [-1.45, 4.6], [-1.65, 3.6], [-1.65, -1.2], [-1.5, -2.8], [-1.1, -4.0], [-.5, -4.9]];
  b.add(K.topExtrude(shrink(O, .86, .985), .5, .04), n.red, [0, 0, 0]);
  b.add(K.topExtrude(O, 1.05, .04), hm.hull, [0, .45, 0]);
  b.add(K.topExtrude(shrink(O, 1.008, 1.003), .08, .02), hm.hullDk, [0, 1.38, 0]);
  b.add(K.topExtrude(shrink(O, .96, .99), .08, .015), n.deck, [0, 1.5, 0]);
  for (let i = 0; i < O.length; i++) { const a = shrink([O[i]], .93, .985)[0], c = shrink([O[(i + 1) % O.length]], .93, .985)[0]; railing(b, n.rail, a, c, {y0: 1.58, h: .45, step: .75}); }
  for (const s of [-1, 1]) { K.decal(b, f, [s * 1.715, 1.0, .3], s, .62); cyl(b, n.black, .12, .05, [s * 1.54, 1.0, -2.8], [0, 0, Z90], 10); for (const z of [-4.1, 4.1]) cyl(b, n.dark, .1, .22, [s * .6, 1.68, z], 0, 8); }
  // 주포탑 2기
  turret(b, f, hm, n, -2.6); turret(b, f, hm, n, 3.15);
  // 상부구조: 하층·함교·창문·해도실 지붕
  bx(b, hm.sup, 1.9, 1.0, 2.4, [0, 2.06, -.2]); bx(b, hm.sup, 2.0, .06, 2.5, [0, 2.59, -.2], 0, false);
  for (const s of [-1, 1]) for (const z of [-1.2, -.6, 0, .6]) { cyl(b, n.black, .09, .04, [s * .96, 2.0, z], [0, 0, Z90], 10); bx(b, n.white, .03, .22, .02, [s * .97, 2.0, z + .0], 0, false); }
  for (const z of [-1.3]) bx(b, n.dark, .6, .8, .05, [0, 2.0, z - .0], 0, false);
  bx(b, hm.sup, 1.5, .8, 1.3, [0, 3.02, -.65]); bx(b, f.glass, 1.32, .3, .04, [0, 3.1, -1.32]); for (const s of [-1, 1]) bx(b, f.glass, .04, .3, 1.0, [s * .77, 3.1, -.65], 0, false);
  bx(b, hm.sup, 1.7, .08, 1.5, [0, 3.46, -.65], 0, false); for (const s of [-1, 1]) { bx(b, hm.sup, .5, .05, .9, [s * 1.0, 3.0, -.65], 0, false); cyl(b, n.dark, .14, .22, [s * .6, 3.62, -1.0], 0, 10); sph(b, f.light, .08, [s * .6, 3.74, -1.0]); }
  railing(b, n.rail, [-.78, -1.35], [.78, -1.35], {y0: 3.5, h: .4, step: .5});
  for (const s of [-1, 1]) { railing(b, n.rail, [s * 1.25, -1.1], [s * 1.25, -.2], {y0: 3.02, h: .4, step: .45});}
  // 연돌(줄무늬), 마스트·레이더
  b.add(K.cylG(22), hm.sup, [0, 2.59 + .85, .6], 0, [.55, 1.7, .4]); b.add(K.cylG(22), n.stripe, [0, 3.65, .6], 0, [.57, .22, .42]); b.add(K.cylG(22), n.funnelCap, [0, 4.35, .6], 0, [.58, .2, .43]);
  cyl(b, n.dark, .06, .5, [-.25, 4.3, .5], 0, 6); cyl(b, n.dark, .07, .5, [.25, 3.2, .95], 0, 6);
  cyl(b, hm.sup, .055, 2.7, [0, 3.5 + 1.35, -.45], 0, 8); bx(b, hm.sup, 1.5, .04, .04, [0, 5.5, -.45], 0, false); bx(b, hm.sup, .9, .04, .04, [0, 5.0, -.45], 0, false);
  bx(b, n.dark, 1.5, .08, .2, [0, 6.35, -.45]); cyl(b, n.dark, .1, .12, [0, 6.25, -.45], 0, 8); sph(b, f.light, .06, [0, 6.45, -.45]);
  for (const [gx, gz] of [[-1.4, -2.0], [1.4, -2.0], [-1.4, 1.5], [1.4, 1.5]]) beam(b, n.wire, V(0, 5.3, -.45), V(gx, 1.58, gz), .012);
  // 보트·통풍통·닻
  b.add(K.sphG(), n.wood, [0, 1.76, 1.45], 0, [.36, .2, .62]); bx(b, n.white, .5, .04, 1.0, [0, 1.92, 1.45], 0, false);
  for (const s of [-1, 1]) { cyl(b, hm.sup, .1, .55, [s * .75, 1.8, -1.9], 0, 8); b.add(K.sphG(), hm.sup, [s * .75 - .0, 2.08, -1.9], 0, [.14, .12, .14]); }
  K.flag(b, f, [0, 1.58, 4.9], {h: 2.3, w: .75}); cyl(b, n.wire, .02, .9, [0, 1.58 + .45, -4.95], 0, 5);
  // 승선 병력: 수병(흰 모자·남색복)과 해병(소총)
  const sailor = (x, z, yaw, w = null, pose = 'stand', y = 1.58) => K.addSoldier(b, f, {pose, weapon: w, helmet: 'sailor', uniform: 'navy', webbing: false, pack: false, sling: false, at: [x, y, z], yaw});
  sailor(-.55, 4.7, PI + .2); sailor(.5, 4.65, PI - .3, 'binoculars');   sailor(.3, -.9, .0, 'binoculars', 'stand', 3.5);
  const mar = o => K.addSoldier(b, f, {helmet: f.helmetType, ...o});
  mar({pose: 'aim', at: [1.3, 1.58, -1.0], yaw: -PI / 2 + .15}); mar({pose: 'kneel', at: [1.3, 1.58, -.1], yaw: -PI / 2 - .1}); mar({pose: 'aim', at: [-1.3, 1.58, -.8], yaw: PI / 2 - .2});
  mar({pose: 'stand', at: [-1.3, 1.58, .3], yaw: PI / 2 + .3}); mar({pose: 'stand', weapon: 'mg', at: [1.3, 1.58, 1.0], yaw: -PI / 2 + .6}); mar({pose: 'kneel', at: [-1.25, 1.58, 1.2], yaw: PI / 2 - .1, weapon: f.nato ? 'launcher' : 'rpg'});
  return K.fitFootprint(K.assemble([b], .075));
}, {cat: 'naval', note: '모니터급 연안 전함 + 승선 수병·해병'});
