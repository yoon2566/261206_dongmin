/**
 * artillery.js — 포병 20종 (remaining-units.json cat 'artillery').
 *  모든 빌더: (factionName) → Object3D, 칸 단위, 지면 y=0, 앞 −Z, 발자국 ≤0.9.
 *  국적이 정해진 유닛(국군·UN·중공군·폴란드·체코·아프간 등)은 진영 토글과 무관하게 그 나라 도색/군복을 유지한다.
 */
import * as K from './kit.js';
import {register} from './registry.js';
const {THREE, Batch, bx, cyl, sph, V, Z90} = K;

const reg = (id, fn, note) => register(id, fname => K.fitFootprint(fn(fname)), {cat: 'artillery', note});
const _up = V(0, 1, 0);
/** 두 점을 잇는 원기둥 막대 */
function rod(b, m, a, c, r, sg = 12) { const d = c.clone().sub(a), len = d.length(); const q = new THREE.Quaternion().setFromUnitVectors(_up, d.normalize()); b.addM(K.cylG(sg), m, new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(.5), q, V(r, len, r))); }
/** 바위 무더기 */
function rocks(b, seed, pts) { const R = K.rng(seed), g = K.gc('rockG', () => new THREE.DodecahedronGeometry(1, 0)), m = K.solid(0x8b8573, .92, 0, {flatShading: true});
  for (const [x, z, s] of pts) b.add(g, m, [x, s * .35, z], [R() * 3, R() * 3, R()], [s * (1 + R() * .4), s * (.6 + R() * .3), s]); }
const sovietIfWarsaw = (fname, extra = {}) => K.faction(fname, fname === 'warsaw' ? {camo: 'soviet', ...extra} : {});
// 국적 프리셋
const ROK = {camo: 'olive', uniform: 'olive', helmet: 'm1', decal: 'kr', flag: 'kr'};
const AFG_SU = {camo: 'desert', uniform: 'afghanka', helmet: 'boonie', hatColor: '#a39572'};
const MUJ = {camo: 'afghan', uniform: 'civil', helmet: 'pakol', hatColor: '#9a8a6a', rifle: 'ak', decal: 'none', flag: 'mj'};

// ═════════ 궤도 자주포 ═════════
/** M109A2 155mm 자주곡사포: 큰 상자형 포탑, 긴 포신(제퇴기+배연기), 7륜, 후방 스페이드 */
function m109(fname) {
  const f = K.faction(fname);
  return K.trackedVehicle(f, {len: 6.1, width: 3.15, height: 1.45, wheels: 7, wheelR: .33, sprY: .55, glacis: .22, driver: [-.75, -1.95],
    turret: 'box', turretZ: .7, turretOpts: {w: 3.05, l: 3.7, h: 1.3, gunY: .6, elev: .12, slope: .4}, gun: {len: 6.0, r: .1, brake: true, evac: true},
    crew: [{pose: 'hatch', weapon: null, at: [.79, .65, .18]}],
    top: (b, f, d) => {
      for (const s of [-1, 1]) { bx(b, f.dark, .55, .85, .08, [s * .85, .6, d.L / 2 + .2], [.55, 0, 0]); bx(b, f.metal, .1, .1, .5, [s * .85, .95, d.L / 2 - .05]); }
      for (let k = 0; k < 6; k++) bx(b, f.dark, 1.0, .02, .08, [.75, d.H + .01, -2.1 + k * .17], 0, false);
      bx(b, f.dark, .18, .6, .18, [1.1, d.H + .2, -1.2]); // 배기
      cyl(b, f.camo, .3, .07, [-.75, d.H + .02, 1.6]); bx(b, f.canvas, .9, .3, .5, [-.6, d.H + .15, 2.65]);
    }});
}
/** 2S1 그보즈디카 122mm (소련/폴란드): 낮은 수륙양용 차체, 후방 포탑, 큰 다중 제퇴기, 7륜·상부롤러 없음, 앞 파랑막이판 */
function gvozdika(fname, pl) {
  const f = K.faction(fname, pl ? {camo: 'polish', decal: 'pl', flag: 'pl'} : (fname === 'warsaw' ? {camo: 'soviet'} : {}));
  return K.trackedVehicle(f, {len: 7.3, width: 2.85, height: 1.25, wheels: 7, wheelR: .31, sprY: .48, glacis: .3, driver: [-.75, -2.0],
    turret: 'box', turretZ: 1.35, turretOpts: {w: 2.35, l: 2.7, h: 1.0, gunY: .45, elev: .1, slope: .35, mg: false}, gun: {len: 4.4, r: .08, brake: 'big', evac: true},
    crew: [{pose: 'hatch', weapon: pl ? 'binoculars' : null, helmet: 'cap', at: [.61, .38, .14]}],
    top: (b, f, d) => {
      const o = K.onSlope(-d.L / 2, d.hb - .02, -d.L / 2 + d.L * .3, d.H, .3, .06); bx(b, f.camo, d.W * .82, .05, .6, o.p, [o.rx - .55, 0, 0]);
      for (let k = 0; k < 7; k++) bx(b, f.dark, .9, .02, .08, [.6, d.H + .01, -1.8 + k * .16], 0, false);
      for (const s of [-1, 1]) bx(b, f.camo, .25, .3, 2.2, [s * (d.W / 2 - .2), d.H + .1, -.6]);
      cyl(b, f.drum, .28, 1.4, [0, d.H + .3, d.L / 2 - .1], [0, 0, Z90], 14);
      if (pl) K.flag(b, f, [-.9, d.H + 1.2, 2.5], {h: 1.0, w: .5});
    }});
}
/** M270 MLRS: 브래들리 계열 차대, 앞 장갑 운전실, 뒤쪽 12연장 로켓 발사기 상자(2포드×6관) */
function m270(fname) {
  const f = K.faction(fname);
  return K.trackedVehicle(f, {len: 6.9, width: 2.97, height: 1.45, wheels: 6, wheelR: .33, sprY: .55, rollers: 3, glacis: .08, driver: null, turret: 'none', antenna: false,
    top: (b, f, d) => {
      const z0 = -d.L / 2 + .1, cl = 1.9, cy = d.H;
      b.add(K.sideExtrude([[z0, cy - .05], [z0 + .38, cy + 1.05], [z0 + cl, cy + 1.08], [z0 + cl, cy - .05]], d.W - .2, .05), f.camo);
      const o = K.onSlope(z0, cy - .05, z0 + .38, cy + 1.05, .6, .04);
      for (const s of [-1, 0, 1]) { bx(b, f.glass, .7, .34, .04, [s * .88, o.p[1], o.p[2]], [o.rx, 0, 0], false); for (let k = 0; k < 4; k++) bx(b, f.dark, .74, .03, .05, [s * .88, o.p[1] - .14 + k * .095, o.p[2] - .03], [o.rx, 0, 0], false); }
      for (const s of [-1, 1]) { bx(b, f.glass, .04, .3, .6, [s * (d.W / 2 - .09), cy + .65, z0 + 1.0], 0, false); K.decal(b, f, [s * (d.W / 2 - .085), cy + .3, z0 + 1.0], s, .42); }
      K.hatch(b, f, [.6, cy + 1.1, z0 + 1.2], .28); K.antenna(b, f, [-1.1, cy + 1.08, z0 + 1.6], 2.0);
      cyl(b, f.dark, 1.0, .25, [0, cy + .12, d.L / 2 - 1.6], 0, 24); bx(b, f.camo, 2.2, .3, 1.2, [0, cy + .2, d.L / 2 - .6]);
      for (let k = 0; k < 6; k++) bx(b, f.dark, 1.1, .02, .08, [0, cy + .01, z0 + cl + .2 + k * .14], 0, false);
      // 발사기 상자 (뒤쪽 축으로 살짝 들림)
      const lb = new Batch(), LL = 4.2;
      for (const s of [-1, 1]) { const x = s * .64; bx(lb, f.camo, 1.22, 1.0, LL, [x, .55, -LL / 2]);
        for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const px = x + (c - 1) * .36, py = .33 + r * .45; cyl(lb, f.metal, .17, .03, [px, py, -LL - .01], [Z90, 0, 0], 16); cyl(lb, f.dark, .14, .04, [px, py, -LL - .02], [Z90, 0, 0], 16); }
        for (let k = 0; k < 6; k++) bx(lb, f.dark, .03, 1.04, .06, [s * 1.255, .55, -.3 - k * .7], 0, false);
        bx(lb, f.metal, .08, .08, LL - .4, [s * .45, 1.1, -LL / 2]); K.decal(lb, f, [s * 1.26, .65, -LL * .6], s, .5); }
      bx(lb, f.dark, 2.6, .15, .5, [0, .02, -.3]); bx(lb, f.dark, .1, .3, LL, [0, .55, -LL / 2], 0, false);
      const pv = new THREE.Group(); pv.position.set(0, cy + .3, d.L / 2 - .25); pv.rotation.x = .12; pv.add(lb.build()); return pv;
    }});
}
/** SU-76M 76mm 자주포: 경전차 차체, 뒤쪽 개방형 전투실, ZiS-3 포, 6륜 */
function su76(fname) {
  const f = sovietIfWarsaw(fname);
  return K.trackedVehicle(f, {len: 5.0, width: 2.7, height: 1.2, wheels: 6, wheelR: .3, sprY: .46, glacis: .3, driver: [-.45, -1.15], turret: 'none', antenna: false, rearSlope: false,
    top: (b, f, d) => {
      const z0 = -.35, z1 = d.L / 2, y = d.H, h = 1.0, w = d.W - .25;
      b.add(K.sideExtrude([[z0, y], [z0 + .5, y + h], [z0 + .62, y + h], [z0 + .12, y]], w, .03), f.camo);
      for (const s of [-1, 1]) { b.add(K.sideExtrude([[z0 + .3, y], [z0 + .55, y + h], [z1 - .05, y + h * .92], [z1, y]], .07, .02), f.camo, [s * (w / 2 - .03), 0, 0]); K.decal(b, f, [s * (w / 2 + .01), y + .5, 1.0], s, .45); }
      bx(b, f.camo, w, h * .5, .06, [0, y + h * .25, z1 - .03]);
      bx(b, f.camo, .6, .5, .3, [-.12, y + .55, z0 + .22]); cyl(b, f.camo, .1, 1.1, [-.12, y + .82, z0 - .2], [Z90, 0, 0], 10);
      K.gunBarrel(b, f, {p: [-.12, y + .58, z0 + .15], len: 3.6, r: .055, brake: true, sleeve: false});
      for (let k = 0; k < 5; k++) b.add(K.shellG(), f.brass, [w / 2 - .25, y + .1, .4 + k * .17], [Z90 * 0, 0, 0], [.9, .9, .9]);
      bx(b, f.canvas, w * .8, .25, .35, [0, y + h * .5 + .12, z1 - .2]);
      for (let k = 0; k < 6; k++) bx(b, f.dark, .9, .02, .08, [.5, y + .01, -1.9 + k * .17], 0, false);
      cyl(b, f.drum, .22, .8, [-.9, y + .2, -1.3], [Z90, 0, 0], 12);
      K.crew(b, f, [{pose: 'hatch', weapon: null, helmet: 'cap', at: [.45, .9, .85]}, {pose: 'hatch', weapon: 'binoculars', at: [-.5, .95, 1.5]}]);
      K.antenna(b, f, [w / 2 - .1, y + h, z1 - .3], 1.8);
    }});
}

// ═════════ 차륜 자주포·로켓 ═════════
/** BM-27 우라간 220mm 다연장: ZIL-135 8×8 트럭, 16연장(6·6·4) 발사관, 엔진실·안정 잭 */
function bm27(fname) {
  const f = sovietIfWarsaw(fname);
  return K.truck(f, {len: 9.6, width: 2.8, axles: [-3.3, -1.75, 1.75, 3.3], wheelR: .62, cab: 'flat', cabLen: 2.0, bed: 'none',
    top: (b, f, d) => {
      const y = d.frameY + .12;
      bx(b, f.camo, d.W * .95, 1.25, 1.7, [0, y + .62, d.cabEnd + .9]); for (let k = 0; k < 5; k++) for (const s of [-1, 1]) bx(b, f.dark, .03, .9, .08, [s * d.W * .476, y + .65, d.cabEnd + .4 + k * .25], 0, false);
      bx(b, f.camo, 2.3, .35, 4.6, [0, y + .18, 1.2]); cyl(b, f.dark, .85, .3, [0, y + .5, 2.6], 0, 20); bx(b, f.camo, 1.8, .5, 1.2, [0, y + .85, 3.2]);
      for (const s of [-1, 1]) { bx(b, f.dark, .14, 1.1, .14, [s * 1.2, .6, d.L / 2 - .35]); cyl(b, f.dark, .2, .06, [s * 1.2, .05, d.L / 2 - .35], 0, 12); bx(b, f.dark, .14, .8, .14, [s * 1.3, .5, -.2]); }
      const lb = new Batch(), TL = 5.2, rows = [[6, 0], [6, 1], [4, 2]];
      for (const [n, r] of rows) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .31, yy = .18 + r * .29; cyl(lb, f.camo, .13, TL, [x, yy, -TL / 2 + .25], [Z90, 0, 0], 12); cyl(lb, f.slit, .1, .02, [x, yy, -TL + .24], [Z90, 0, 0], 12); }
      for (const zz of [-.35, -2.2, -4.2]) { bx(lb, f.dark, 1.98, .34, .12, [0, .2, zz], 0, false); bx(lb, f.dark, 1.98, .3, .12, [0, .48, zz], 0, false); bx(lb, f.dark, 1.36, .3, .12, [0, .76, zz], 0, false); }
      for (const s of [-1, 1]) bx(lb, f.camo, .1, .7, 1.6, [s * 1.05, .3, -.6]);
      const pv = new THREE.Group(); pv.position.set(0, y + .75, d.L / 2 - .45); pv.rotation.x = .09; pv.add(lb.build()); return pv;
    }});
}
/** vz.77 DANA 152mm 차륜 자주포 (체코슬로바키아): 타트라 8×8, 장갑 차체, 중앙 포탑, 후방 스페이드 */
function dana(fname) {
  const f = K.faction(fname, {camo: 'czech', decal: 'cs', flag: 'cs'});
  return K.truck(f, {len: 10.4, width: 2.85, axles: [-3.6, -2.15, 1.75, 3.2], wheelR: .62, cab: 'armored', cabLen: 2.5, bed: 'none',
    top: (b, f, d) => {
      const y0 = .62 * 2 + .2, top = 2.5;
      bx(b, f.camo, d.W - 1.05, y0 - d.frameY + .1, d.L / 2 - d.cabEnd, [0, (y0 + d.frameY - .1) / 2, (d.cabEnd + d.L / 2) / 2], 0, false);
      b.add(K.sideExtrude([[d.cabEnd, y0], [d.cabEnd, top], [d.L / 2 - .5, top], [d.L / 2, y0 + .45], [d.L / 2, y0]], d.W, .05), f.camo);
      for (const s of [-1, 1]) { bx(b, f.dark, .04, .5, 1.6, [s * (d.W / 2 + .01), y0 + .5, d.L / 2 - 1.5], 0, false); bx(b, f.camo, .25, .35, 2.4, [s * (d.W / 2 - .15), top + .15, -1.2]); }
      bx(b, f.dark, 2.0, .9, .1, [0, .7, d.L / 2 + .2], [.5, 0, 0]); for (const s of [-1, 1]) K.beam(b, f.metal, V(s * .7, 1.3, d.L / 2 - .1), V(s * .7, .9, d.L / 2 + .25), .08);
      const tb = new Batch(); K.turretBox(tb, f, {w: 2.5, l: 3.4, h: 1.15, gunY: .55, elev: .08, mg: false, gun: {len: 5.8, r: .09, brake: true}});
      K.crew(tb, f, [{pose: 'hatch', weapon: null, helmet: 'cap', at: [.65, .5, .17]}]);
      const tg = tb.build(); tg.position.set(0, top, .9); return tg;
    }});
}

// ═════════ 견인포 ═════════
/** M101 105mm 견인곡사포 (국군 / UN 포대) */
function m101(fname, un) {
  const f = K.faction(fname, {...ROK, decal: un ? 'un' : 'kr', flag: un ? 'un' : 'kr'});
  return K.towedGun(f, {trail: 'split', barrel: {len: 2.7, r: .075, brake: false}, shieldW: 2.3, wheelR: .42, elev: .28, crew: un ? 5 : 3, sandbags: !!un,
    extra: un ? (b, f) => { for (let i = 0; i < 4; i++) b.add(K.shellG(), f.brass, [1.6 + i * .17, .08, -.4], [0, 0, Z90]); K.crate(b, f, [2.0, .13, .3], [.62, .25, .4], .3); } : null});
}
/** D-30 122mm 곡사포 (소련 / 아프간 주둔 소련군): 3각 포다리, 높은 포가, 큰 제퇴기 */
function d30(fname, afg) {
  const f = K.faction(fname, afg ? AFG_SU : (fname === 'warsaw' ? {camo: 'soviet', uniform: 'khaki'} : {}));
  return K.towedGun(f, {trail: 'tri', barrel: {len: 4.6, r: .075, brake: 'big'}, shieldW: 2.0, wheelR: .45, elev: .2, crew: 4, sandbags: afg,
    extra: afg ? (b) => rocks(b, 11, [[2.6, -1.5, .35], [3.0, -.8, .25], [-2.8, -1.2, .4], [-2.4, 2.8, .3]]) : null});
}
/** L118 105mm 경량포 (영국): 굽은 단일 상자형 포다리, 방패 없음, 가늘고 긴 포신 */
function l118(fname) {
  const f = K.faction(fname, {decal: 'uk', flag: 'uk'});
  return K.towedGun(f, {trail: 'box', shield: false, barrel: {len: 3.6, r: .06, brake: true}, wheelR: .45, track: .85, elev: .25, crew: 3, crewOpts: {helmet: 'beret', hatColor: 0x1c2440}});
}

// ═════════ 박격포 ═════════
/** 박격포 공용: cal 60 | 81 | 120. 미터 단위, 포구는 −z 쪽으로 기울어짐 */
function mortar(f, {cal = 81, crew: cr, sandbags = false, cart = false, extra} = {}) {
  const b = new Batch(), P = {60: [.75, .033, .2], 81: [1.3, .046, .3], 120: [1.86, .066, .52]}[cal], [len, r, br] = P;
  cyl(b, f.dark, br, .06, [0, .04, 0], 0, 20); for (let k = 0; k < 4; k++) bx(b, f.dark, br * 1.8, .05, .04, [0, .08, 0], [0, k * Math.PI / 4, 0], false); sph(b, f.metal, r * 1.6, [0, .12, 0]);
  const ang = 1.1, d = V(0, Math.sin(ang), -Math.cos(ang)), base = V(0, .12, 0), muz = base.clone().addScaledVector(d, len), col = base.clone().addScaledVector(d, len * .62);
  rod(b, f.camo, base, muz, r, 14); cyl(b, f.dark, r * 1.25, .05, [muz.x, muz.y, muz.z], [-(Z90 - ang), 0, 0], 14);
  cyl(b, f.metal, r * 1.6, len * .08, [col.x, col.y, col.z], [-(Z90 - ang), 0, 0], 12);
  const footZ = -len * .6, footX = len * .3;
  for (const s of [-1, 1]) { rod(b, f.camo, col, V(s * footX, .02, footZ), r * .45, 8); bx(b, f.dark, .1, .03, .1, [s * footX, .015, footZ], 0, false); }
  rod(b, f.metal, col, V(0, .25, footZ * .85), r * .4, 8); rod(b, f.metal, V(-footX * .7, .2, footZ * .9), V(footX * .7, .2, footZ * .9), r * .3, 6);
  bx(b, f.dark, .06, .1, .12, [col.x - r * 2.5, col.y + .05, col.z + .02]); cyl(b, f.glass, .02, .05, [col.x - r * 2.5, col.y + .12, col.z], [Z90, 0, 0], 8);
  for (let i = 0; i < 4; i++) b.add(K.shellG(), f.brass, [.9 + i * .12 * (cal / 81), .06, .6], [0, 0, Z90], cal / 120 + .2);
  K.crate(b, f, [1.1, .13, 1.0], [.62, .25, .4], .2); K.crate(b, f, [1.15, .38, 1.0], [.62, .25, .4], -.1);
  if (cart) { K.wheelSet(b, f, {x: .75, zs: [2.4], r: .45, w: .22}); K.beam(b, f.camo, V(-.6, .45, 2.4), V(0, .4, 3.6), .08); K.beam(b, f.camo, V(.6, .45, 2.4), V(0, .4, 3.6), .08); bx(b, f.camo, 1.2, .12, .6, [0, .6, 2.4]); }
  if (sandbags) K.sandbagRing(b, f, {c: [0, 0, .3], r: 2.0, from: -1.9, to: 1.9, layers: 2, seed: cal});
  K.crew(b, f, cr || [
    {pose: 'crouch', weapon: null, at: [-.65, 0, .35], yaw: -.5},
    {pose: 'crouch', weapon: null, item: 'shell', at: [.55, 0, -.15], yaw: .9},
    {pose: 'carry', item: 'box', at: [1.3, 0, 1.7], yaw: .4}]);
  if (extra) extra(b, f);
  return b;
}
/** 국군 81mm 박격포 (M29): 모래주머니 진지, 3인 */
function krMortar(fname) { const f = K.faction(fname, ROK); const b = mortar(f, {cal: 81, sandbags: true}); K.flag(b, f, [-1.6, 0, 1.6], {h: 1.9, w: .55}); return K.assemble([b], .15); }
/** 중공군 60mm 박격포반: 작은 박격포, 누빔 카키복·전투모, 기관단총 */
function cpMortar(fname) {
  const f = K.faction(fname, {camo: 'olive', uniform: 'khaki', helmet: 'cap', rifle: 'smg', decal: 'cn', flag: 'cn', hatColor: '#8d8257'});
  const b = mortar(f, {cal: 60, crew: [{pose: 'crouch', weapon: null, at: [-.5, 0, .3], yaw: -.5}, {pose: 'crouch', weapon: null, item: 'shell', at: [.45, 0, -.05], yaw: .9},
    {pose: 'kneel', weapon: 'smg', at: [1.4, 0, 1.4], yaw: -.3}, {pose: 'stand', weapon: 'binoculars', at: [-1.4, 0, 1.6], yaw: .4}]});
  K.flag(b, f, [-1.9, 0, 2.2], {h: 1.9, w: .6}); return K.assemble([b], .15);
}
/** 소련 120mm 박격포반 (아프간): 큰 원형 받침판, 2륜 운반차, 파나마 모자·아프간카 */
function suMortar(fname) {
  const f = K.faction(fname, AFG_SU);
  const b = mortar(f, {cal: 120, cart: true, sandbags: true, crew: [{pose: 'crouch', weapon: null, at: [-.8, 0, .45], yaw: -.5}, {pose: 'crouch', weapon: null, item: 'shell', at: [.7, 0, -.35], yaw: .9},
    {pose: 'carry', at: [1.5, 0, 1.4], yaw: .5}, {pose: 'stand', weapon: 'binoculars', at: [-1.6, 0, 2.0], yaw: .3}],
  extra: (b) => rocks(b, 5, [[2.3, -.9, .3], [-2.3, -.6, .35], [2.6, 2.4, .25]])});
  return K.assemble([b], .14);
}

// ═════════ 대공포 ═════════
/** 보포스 40mm L/60 견인 대공포 (북베트남군 / 미군): 4륜 포가, 아웃리거, 4발 클립, 좌우 사수석 */
function bofors(fname) {
  const nva = fname === 'warsaw';
  const f = K.faction(fname, nva ? {camo: 'vietnam', uniform: 'khaki', helmet: 'pith', decal: 'vn', flag: 'vn'} : {camo: 'olive', uniform: 'olive'});
  const b = new Batch(), gb = new Batch();
  K.wheelSet(b, f, {x: .85, zs: [-1.45, 1.45], r: .45, w: .28});
  bx(b, f.camo, 1.4, .3, 3.6, [0, .75, 0]); bx(b, f.camo, 1.9, .06, 2.0, [0, .93, 0]);
  for (const s of [-1, 1]) { K.beam(b, f.camo, V(s * .7, .8, .3), V(s * 2.0, .12, .3), .12); cyl(b, f.dark, .22, .06, [s * 2.0, .03, .3]); K.beam(b, f.camo, V(s * .5, .8, -.3), V(s * .2 + s * .3, .12, -2.0), .1); }
  K.beam(b, f.dark, V(0, .75, -1.8), V(0, .5, -2.6), .08); b.add(K.torusG(.12, .03), f.metal, [0, .5, -2.68], [Z90, 0, 0]);
  cyl(b, f.dark, .75, .2, [0, 1.05, 0], 0, 24);
  bx(gb, f.camo, 1.3, .25, 1.5, [0, .12, .1]);
  for (const s of [-1, 1]) { gb.add(K.frontExtrude([[-.5, 0], [.5, 0], [.15, 1.0], [-.25, 1.0]], .08), f.camo, [s * .42, .2, 0], [0, Z90, 0]);
    bx(gb, f.dark, .42, .08, .38, [s * .95, .55, .55]); K.beam(gb, f.dark, V(s * .95, .5, .55), V(s * .6, .2, .4), .06); bx(gb, f.dark, .38, .4, .06, [s * .95, .78, .74]);
    gb.add(K.torusG(.16, .025), f.metal, [s * .62, .95, .15], [0, Z90, 0]); gb.add(K.torusG(.13, .012), f.metal, [s * .95, 1.35, -.1]); K.beam(gb, f.metal, V(s * .95, 1.2, -.1), V(s * .6, .9, -.1), .03); }
  gb.at([0, 1.0, 0], [.55, 0, 0], 1, () => {
    bx(gb, f.camo, .38, .45, 1.4, [0, 0, .25]); cyl(gb, f.camo, .09, .75, [0, .05, -.75], [Z90, 0, 0], 12); cyl(gb, f.gun, .045, 2.45, [0, .05, -1.7], [Z90, 0, 0], 12);
    gb.add(K.barrelG([[.04, 0], [.1, .32], [.105, .36], [0, .36]]), f.gun, [0, .05, -2.9]); cyl(gb, f.dark, .05, .9, [0, -.15, -.6], [Z90, 0, 0], 10);
    bx(gb, f.dark, .32, .62, .26, [0, .5, .18]); for (let i = 0; i < 4; i++) gb.add(K.shellG(), f.brass, [0, .3 + i * .14, .45], [-Z90, 0, 0], .95);
  });
  K.crew(gb, f, [{pose: 'sit', weapon: null, at: [-.95, .06, .62]}, {pose: 'sit', weapon: null, at: [.95, .06, .62]}]);
  K.crew(b, f, [{pose: 'carry', at: [-.3, .96, 1.5], yaw: .2}, {pose: 'point', weapon: null, at: [1.9, 0, 1.7], yaw: -.4}]);
  K.flag(b, f, [-1.8, 0, 2.0], {h: 2.0, w: .6});
  const g = gb.build(); g.position.set(0, 1.15, 0); g.rotation.y = -.25;
  return K.assemble([b, g], K.VEH);
}
/** 견인 대공포: 바르샤바 = ZU-23-2 쌍열 23mm / NATO = M167 VADS 견인 발칸 6연장(포신 회전 애니메이션) */
function aaGun(fname) {
  const f = K.faction(fname), b = new Batch(), ub = new Batch(), root = new THREE.Group();
  if (fname === 'warsaw') {
    for (const s of [-1, 1]) K.wheel(b, f, {p: [s * .95, .5, .3], r: .4, w: .22, side: s});
    bx(b, f.camo, 1.2, .25, 1.7, [0, .45, .1]); cyl(b, f.dark, .07, 1.9, [0, .5, .3], [0, 0, Z90], 8);
    for (const [x, z] of [[0, -1.3], [-1.1, .9], [1.1, .9]]) { K.beam(b, f.camo, V(0, .45, .1), V(x, .2, z), .12); cyl(b, f.dark, .18, .05, [x, .03, z], 0, 12); cyl(b, f.metal, .04, .25, [x, .15, z], 0, 8); }
    cyl(b, f.dark, .7, .12, [0, .65, 0], 0, 24);
    bx(ub, f.camo, 1.3, .18, 1.1, [0, .1, 0]); bx(ub, f.camo, .9, .7, .6, [0, .5, .1]);
    ub.at([0, .85, 0], [.3, 0, 0], 1, () => { for (const s of [-1, 1]) { const x = s * .2; bx(ub, f.camo, .16, .28, 1.1, [x, 0, .1]); cyl(ub, f.gun, .03, 2.0, [x, .02, -1.4], [Z90, 0, 0], 10); cyl(ub, f.gun, .055, .26, [x, .02, -2.45], [Z90, 0, 0], 10);
      bx(ub, f.drum, .24, .44, .62, [s * .52, -.05, .1]); bx(ub, f.dark, .26, .05, .64, [s * .52, .19, .1], 0, false); } });
    bx(ub, f.dark, .4, .08, .35, [0, .45, .75]); K.beam(ub, f.dark, V(0, .4, .75), V(0, .15, .5), .06); bx(ub, f.dark, .1, .2, .14, [0, 1.25, .25]); cyl(ub, f.glass, .04, .04, [0, 1.3, .17], [Z90, 0, 0], 8);
    K.crew(ub, f, [{pose: 'sit', weapon: null, at: [0, -.03, .82]}]);
    K.crew(b, f, [{pose: 'carry', item: 'box', at: [-1.4, 0, 1.6], yaw: .5}, {pose: 'stand', weapon: 'binoculars', at: [1.5, 0, 1.8], yaw: -.4}]);
    for (let i = 0; i < 3; i++) K.crate(b, f, [-1.5 + i * .1, .13 + i * .25, -.6], [.6, .25, .45], i * .2, f.drum);
    const u = ub.build(); u.position.set(0, .7, 0); u.rotation.y = .3; root.add(u);
  } else {
    for (const s of [-1, 1]) K.wheel(b, f, {p: [s * .95, .45, .4], r: .4, w: .25, side: s});
    bx(b, f.camo, 1.3, .3, 2.6, [0, .55, .2]); K.beam(b, f.camo, V(0, .55, -1.0), V(0, .35, -2.0), .1);
    for (const [x, z] of [[0, -2.0], [-1.2, 1.2], [1.2, 1.2]]) { K.beam(b, f.camo, V(0, .5, .2), V(x, .15, z), .1); cyl(b, f.dark, .17, .05, [x, .03, z], 0, 12); }
    cyl(b, f.dark, .7, .14, [0, .78, .1], 0, 24);
    bx(ub, f.camo, 1.4, .2, 1.2, [0, .1, 0]);
    bx(ub, f.dark, .45, .08, .42, [-.55, .55, .5]); bx(ub, f.dark, .42, .4, .06, [-.55, .78, .72]); K.beam(ub, f.dark, V(-.55, .5, .5), V(-.4, .2, .3), .06);
    bx(ub, f.dark, .25, .25, .25, [-.4, 1.1, .05]); cyl(ub, f.glass, .06, .04, [-.4, 1.12, -.08], [Z90, 0, 0], 10);
    cyl(ub, f.drum, .36, .8, [.6, .65, .3], [0, 0, Z90], 18); bx(ub, f.camo, .3, .5, .3, [.6, .25, .3]);
    cyl(ub, f.dark, .04, .5, [.6, 1.2, -.1], 0, 8); const dg = K.latheG([[0, 0], [.12, .01], [.25, .05], [.32, .1]], 18); dg.rotateX(-Z90); ub.add(dg, f.dish, [.6, 1.48, -.15]);
    K.crew(ub, f, [{pose: 'sit', weapon: null, at: [-.55, -.02, .7]}]);
    K.crew(b, f, [{pose: 'carry', item: 'box', at: [1.5, 0, 1.6], yaw: -.5}]);
    const u = ub.build(); const eg = new THREE.Group(); eg.position.set(0, .75, -.1); eg.rotation.x = .3; const hb = new Batch();
    bx(hb, f.camo, .32, .32, .9, [0, 0, .35]); cyl(hb, f.camo, .1, .1, [0, 0, -.12], [Z90, 0, 0], 12); eg.add(hb.build());
    const bar = new Batch(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; cyl(bar, f.gun, .022, 1.55, [Math.cos(a) * .07, Math.sin(a) * .07, -.9], [Z90, 0, 0], 8); }
    for (const z of [-.5, -1.1, -1.6]) cyl(bar, f.gun, .1, .04, [0, 0, z], [Z90, 0, 0], 12); cyl(bar, f.gun, .03, 1.6, [0, 0, -.9], [Z90, 0, 0], 8);
    const bg = bar.build(); eg.add(bg); const ug = new THREE.Group(); ug.add(u); ug.add(eg); ug.position.set(0, .85, .1); ug.rotation.y = -.25; root.add(ug);
    root.userData.update = t => { bg.rotation.z = t * 5; };
  }
  root.add(b.build()); root.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });
  root.scale.setScalar(K.VEH); return root;
}
/** 88mm Flak 36 대공포 진지: 십자형 포상, 긴 포신, 방패, 모래주머니 원형 진지, 포병 5인 */
function flak88(fname) {
  const f = K.faction(fname), b = new Batch(), gb = new Batch();
  bx(b, f.camo, .38, .3, 5.6, [0, .3, 0]); bx(b, f.camo, 4.8, .26, .32, [0, .28, 0]);
  for (const [x, z] of [[0, -2.8], [0, 2.8], [-2.4, 0], [2.4, 0]]) { cyl(b, f.dark, .26, .07, [x, .04, z], 0, 14); cyl(b, f.metal, .05, .35, [x, .25, z], 0, 8); }
  cyl(b, f.camo, .45, .7, [0, .75, 0], 0, 18);
  cyl(gb, f.dark, .7, .12, [0, .06, 0], 0, 24); bx(gb, f.camo, 1.3, .35, 1.6, [0, .3, .2]);
  for (const s of [-1, 1]) { gb.add(K.frontExtrude([[-.7, 0], [.8, 0], [.25, 1.0], [-.3, 1.0]], .1), f.camo, [s * .42, .45, .1], [0, Z90, 0]);
    cyl(gb, f.camo, .12, 1.1, [s * .58, .9, -.45], [.35, 0, 0], 12); bx(gb, f.dark, .4, .08, .35, [s * 1.0, .75, .7]); gb.add(K.torusG(.17, .025), f.metal, [s * .7, 1.05, .25], [0, Z90, 0]); }
  gb.add(K.frontExtrude([[-1.3, 0], [1.3, 0], [1.3, 1.25], [.35, 1.45], [.2, 1.0], [-.2, 1.0], [-.35, 1.45], [-1.3, 1.25]], .05, .015), f.camo, [0, .55, -.95], [-.1, 0, 0]);
  gb.at([0, 1.5, .2], [.55, 0, 0], 1, () => {
    bx(gb, f.camo, .48, .44, 2.2, [0, 0, -.2]); bx(gb, f.dark, .55, .55, .8, [0, -.02, 1.2]); cyl(gb, f.camo, .09, 2.4, [0, .3, -.5], [Z90, 0, 0], 12);
    K.gunBarrel(gb, f, {p: [0, 0, -1.2], len: 5.0, r: .065, brake: false});
  });
  K.crew(gb, f, [{pose: 'sit', weapon: null, at: [-1.0, .3, .72]}, {pose: 'sit', weapon: null, at: [1.0, .3, .72]}]);
  K.sandbagRing(b, f, {c: [0, 0, 0], r: 4.0, from: -2.6, to: 2.6, layers: 4, seed: 88});
  K.crew(b, f, [{pose: 'carry', at: [-1.2, 0, 2.3], yaw: .5}, {pose: 'carry', at: [-1.9, 0, 3.0], yaw: .3}, {pose: 'stand', weapon: 'binoculars', at: [2.0, 0, 2.6], yaw: -.6}]);
  for (let i = 0; i < 4; i++) K.crate(b, f, [-3.0 + (i % 2) * .7, .13 + (i >> 1) * .25, 1.6], [.62, .25, .4], .5);
  const g = gb.build(); g.position.set(0, 1.1, 0); g.rotation.y = .35;
  return K.assemble([b, g], K.CREW);
}
/** DShK 12.7mm 방공반 (무자헤딘): 대공 삼각대, 원형 대공 조준기, 파콜 모자, 바위·모래주머니 */
function dshk(fname) {
  const f = K.faction(fname, MUJ), b = new Batch();
  const head = V(0, 1.42, 0); for (const [x, z] of [[0, -.95], [-.85, .55], [.85, .55]]) rod(b, f.dark, head, V(x, 0, z), .025, 8);
  cyl(b, f.dark, .05, .3, [0, 1.45, 0], 0, 10);
  b.at([0, 1.55, 0], [.6, 0, 0], 1, () => { bx(b, f.gun, .15, .18, .7, [0, 0, .15]); cyl(b, f.gun, .028, 1.1, [0, .02, -.75], [Z90, 0, 0], 10); for (let k = 0; k < 8; k++) cyl(b, f.gun, .045, .025, [0, .02, -.3 - k * .06], [Z90, 0, 0], 10);
    cyl(b, f.gun, .05, .14, [0, .02, -1.3], [Z90, 0, 0], 10); for (const s of [-1, 1]) K.seg(b, f.gun, V(s * .06, -.02, .5), V(s * .12, -.08, .62), .018); bx(b, f.drum, .14, .22, .32, [-.16, -.02, .1]);
    b.add(K.torusG(.13, .01), f.gun, [0, .2, -.55]); K.beam(b, f.gun, V(0, .2, -.42), V(0, .09, -.42), .015); K.beam(b, f.gun, V(0, .07, .35), V(0, .14, .35), .015); });
  K.crew(b, f, [{pose: 'aim', weapon: null, at: [0, 0, .75]}, {pose: 'kneel', weapon: 'ak', at: [-1.2, 0, .2], yaw: .6, webbing: false}, {pose: 'stand', weapon: 'rpg', at: [1.25, 0, .6], yaw: -.4, webbing: false}, {pose: 'carry', item: 'box', at: [.4, 0, 1.7], yaw: .2, webbing: false}]);
  rocks(b, 3, [[-1.7, -.9, .4], [-1.3, -1.4, .3], [1.7, -1.0, .45], [1.0, -1.5, .3], [-2.0, .6, .35], [2.0, .4, .3], [-.5, -1.7, .25]]);
  K.sandbagWall(b, f, {a: [-.9, -1.55], c: [.9, -1.55], layers: 2});
  K.flag(b, f, [-1.6, 0, 1.5], {h: 2.0, w: .6});
  return K.assemble([b], .14);
}
/** B-10 82mm 무반동포 (무자헤딘): 긴 포관과 뒤쪽 벤추리, 소형 2륜·삼각 지지대 */
function b10(fname) {
  const f = K.faction(fname, MUJ), b = new Batch();
  b.at([0, .78, 0], [.07, 0, 0], 1, () => { cyl(b, f.camo, .058, 1.9, [0, 0, -.2], [Z90, 0, 0], 14); b.add(K.barrelG([[.06, 0], [.11, .32], [.12, .4], [.0, .4]]), f.camo, [0, 0, .75 + .4], [0, Math.PI, 0]);
    cyl(b, f.dark, .075, .1, [0, 0, -1.12], [Z90, 0, 0], 14); cyl(b, f.dark, .07, .3, [0, 0, .1], [Z90, 0, 0], 12); bx(b, f.dark, .08, .14, .2, [-.13, .1, -.1]); cyl(b, f.glass, .025, .06, [-.13, .14, -.22], [Z90, 0, 0], 8);
    bx(b, f.camo, .08, .2, .1, [.08, -.12, .3]); });
  for (const s of [-1, 1]) { K.wheel(b, f, {p: [s * .42, .26, .15], r: .26, w: .12, side: s, tread: false}); rod(b, f.camo, V(0, .74, .1), V(s * .5, .02, .55), .025, 8); }
  rod(b, f.camo, V(0, .74, -.1), V(0, .02, -.8), .025, 8); cyl(b, f.dark, .03, .9, [0, .26, .15], [0, 0, Z90], 8);
  K.crew(b, f, [{pose: 'crouch', weapon: null, at: [-.45, 0, .55], yaw: -.2, webbing: false}, {pose: 'kneel', weapon: null, item: 'shell', at: [.6, 0, 1.25], yaw: .5, webbing: false}, {pose: 'stand', weapon: 'ak', at: [-1.3, 0, 1.5], yaw: .3, webbing: false}]);
  for (let i = 0; i < 3; i++) b.add(K.shellG(), f.brass, [1.1 + i * .13, .07, .2], [0, 0, Z90], .9);
  rocks(b, 7, [[-1.3, -.8, .4], [1.2, -.9, .35], [1.6, -.2, .3], [-1.7, .3, .3], [.2, -1.5, .3]]);
  K.flag(b, f, [1.6, 0, 1.6], {h: 1.9, w: .55});
  return K.assemble([b], .15);
}

// ═════════ 등록 ═════════
reg('m109', m109, 'M109A2 155mm 자주곡사포');
reg('gvozdika', f => gvozdika(f, false), '2S1 그보즈디카 122mm 자주곡사포');
reg('aux_pl_2s1', f => gvozdika(f, true), '2S1 (폴란드군 도색)');
reg('m270', m270, 'M270 MLRS 12연장 다연장로켓');
reg('kp_su76', su76, 'SU-76M 76mm 자주포');
reg('bm27', bm27, 'BM-27 우라간 220mm 16연장 (ZIL-135 8×8)');
reg('aux_cs_dana', dana, 'vz.77 DANA 152mm 차륜형 자주곡사포');
reg('kr_howitzer', f => m101(f, false), 'M101 105mm 견인곡사포 (국군)');
reg('kr_un_howitzer', f => m101(f, true), 'M101 105mm 견인곡사포 포대 (UN군)');
reg('wp_su_d30', f => d30(f, false), 'D-30 122mm 견인곡사포 (소련군)');
reg('af_su_d30', f => d30(f, true), 'D-30 122mm (아프간 주둔 소련군)');
reg('aux_uk_l118', l118, 'L118 105mm 경량포 (영국)');
reg('kr_mortar', krMortar, 'M29 81mm 박격포 (국군)');
reg('cp_mortar', cpMortar, '60mm 박격포반 (중공군)');
reg('af_su_mortar', suMortar, 'M120/PM-38 120mm 박격포반 (소련군)');
reg('nva_bofors', bofors, '보포스 40mm L/60 견인 대공포');
reg('aa_gun', aaGun, '견인 대공포: ZU-23-2(바르샤바) / M167 발칸(NATO)');
reg('eu_nato_flak88', flak88, '88mm Flak 36 대공포 진지');
reg('af_mj_dshk', dshk, 'DShK 12.7mm 중기관총 방공반 (무자헤딘)');
reg('af_mj_b10', b10, 'B-10 82mm 무반동포 (무자헤딘)');
