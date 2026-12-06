/**
 * m551.js — M551 셰리던 공용 빌더 + 궤도 부품(벨트형 궤도·도로바퀴·기동륜).
 * tanks_a.js(공수전차 NATO)와 tanks_b.js(river_m551·bg_bmp23)가 함께 쓴다. 순환 import 를 피하려고 따로 뗀 모듈.
 * three.js r160, 프리미티브만. 내부는 미터, 앞 −Z, 지면 y=0. 부르는 쪽의 Batch(b·tb)와 진영 머티리얼 f 를 그대로 받는다.
 */
import {THREE, mat4, bx, cyl, sph, boxG, planeG, latheG, sideExtrude, topExtrude, barrelG, torusG} from './kit.js';

const PI = Math.PI, Z = PI / 2;

/** 정점 변형 후 법선 재계산 */
function warp(g, fn) { const p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
/** 국가 표식(옆면): side=±1 */
function decal(b, f, p, side, size = .55) { if (!f.decal) return; b.add(planeG(), f.decal, p, [0, side * Z, 0], [size, size, 1]); }
function antenna(b, f, p, h = 2.1, flag = true) { cyl(b, f.dark, .05, .12, p, 0, 8); cyl(b, f.dark, .012, h, [p[0], p[1] + h / 2, p[2]], 0, 5); if (flag) bx(b, f.flag, .015, .2, .34, [p[0], p[1] + h - .12, p[2] + .17], 0, false); }
/** 두 점 (z0,y0)→(z1,y1) 을 잇는 원기둥 (x 고정) */
function rod(b, m, x, z0, y0, z1, y1, r, seg = 10) { const dz = z1 - z0, dy = y1 - y0, len = Math.hypot(dz, dy); cyl(b, m, r, len, [x, (y0 + y1) / 2, (z0 + z1) / 2], [Math.atan2(dz, dy), 0, 0], seg); }
/** 경사판 위 위치·각도 */
function onSlope(z0, y0, z1, y1, t, off) { const a = Math.atan2(y1 - y0, z1 - z0); const z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t; return {y: y + Math.cos(a) * off, z: z - Math.sin(a) * off, rx: -a}; }

// ═════════ 궤도 부품 ═════════
/**
 * 벨트형 궤도: circles=[[z,y,r],...] 를 반시계(아래 줄은 앞→뒤) 순서로 감는다. r 은 궤도판 중심선 반지름(바퀴 반지름+두께/2).
 * 위 줄을 바퀴 위에 얹으려면 circles 끝에 도로바퀴를 뒤→앞 순서로 다시 넣는다.
 * guide: 'center'(가운데 유도돌기 1줄) | 'double'(2줄)
 */
export function trackBelt(b, f, {x, circles, linkW = .44, pitch = .16, th = .055, guide = 'center'}) {
  const N = circles.length, T = [];
  for (let i = 0; i < N; i++) { const a = circles[i], c = circles[(i + 1) % N], du = c[0] - a[0], dv = c[1] - a[1], D = Math.hypot(du, dv), hu = du / D, hv = dv / D, k = (a[2] - c[2]) / D, s = Math.sqrt(Math.max(0, 1 - k * k)); T.push([k * hu + s * hv, k * hv - s * hu]); }
  const P = []; // 조각: 호 → 직선 순서
  for (let i = 0; i < N; i++) {
    const [cz, cy, r] = circles[i], nIn = T[(i - 1 + N) % N], nOut = T[i], a0 = Math.atan2(nIn[1], nIn[0]);
    let d = Math.atan2(nOut[1], nOut[0]) - a0; while (d <= -Z) d += 2 * PI; while (d > 3 * Z) d -= 2 * PI; if (d < 0) d = 0;
    P.push({arc: true, cz, cy, r, a0, d, len: r * d});
    const c2 = circles[(i + 1) % N], p0 = [cz + r * nOut[0], cy + r * nOut[1]], p1 = [c2[0] + c2[2] * nOut[0], c2[1] + c2[2] * nOut[1]];
    P.push({arc: false, p0, p1, len: Math.hypot(p1[0] - p0[0], p1[1] - p0[1])});
  }
  const tot = P.reduce((s, q) => s + q.len, 0), n = Math.max(12, Math.round(tot / pitch)), st = tot / n;
  for (let i = 0; i < n; i++) {
    let s = (i + .5) * st, q = P[0], j = 0; while (j < P.length - 1 && s > P[j].len) { s -= P[j].len; j++; } q = P[j];
    let z, y, tz, ty;
    if (q.arc) { const a = q.a0 + (q.r > 0 ? s / q.r : 0); z = q.cz + q.r * Math.cos(a); y = q.cy + q.r * Math.sin(a); tz = -Math.sin(a); ty = Math.cos(a); }
    else { const t = q.len > 0 ? s / q.len : 0, dz = q.p1[0] - q.p0[0], dy = q.p1[1] - q.p0[1], L = q.len || 1; z = q.p0[0] + dz * t; y = q.p0[1] + dy * t; tz = dz / L; ty = dy / L; }
    // 국소 좌표: +z=진행방향, +y=안쪽(바퀴 쪽), −y=바깥(접지면)
    b.tf(mat4([x, y, z], [Math.atan2(-ty, tz), 0, 0]), () => {
      b.add(boxG(), f.track, [0, 0, 0], 0, [linkW, th, st * .8]);
      b.add(boxG(), f.track, [0, -th * .62, 0], 0, [linkW * .94, th * .45, st * .22]); // 접지 돌기(그라우저)
      for (const e of [-1, 1]) b.add(boxG(), f.metal, [e * (linkW / 2 + .012), 0, 0], 0, [.03, th * 1.15, st * .34]); // 끝 연결구
      if (guide === 'double') for (const e of [-1, 1]) b.add(boxG(), f.track, [e * linkW * .2, th / 2 + .04, 0], 0, [.045, .08, st * .38]);
      else b.add(boxG(), f.track, [0, th / 2 + .045, 0], 0, [.055, .09, st * .38]);
    });
  }
}
/** 도로바퀴: 고무 타이어 + 접시형 휠(투톤) + 허브·볼트 */
export function roadWheel(b, f, {x, y, z, r, w = .3, rim, bolts = 6, dual = false}) {
  const s = Math.sign(x) || 1, R = rim || f.camo;
  const one = (xx, ww) => {
    cyl(b, f.rubber, r, ww, [xx, y, z], [0, 0, Z], 20);
    cyl(b, R, r * .78, ww + .02, [xx, y, z], [0, 0, Z], 20);
    b.add(latheG([[r * .78, 0], [r * .62, .035], [r * .36, .05], [0, .055]], 18), R, [xx + s * (ww / 2 + .01), y, z], [0, 0, -s * Z]);
  };
  if (dual) { one(x - s * w * .27, w * .42); one(x + s * w * .27, w * .42); } else one(x, w);
  cyl(b, f.dark, r * .22, w + .12, [x, y, z], [0, 0, Z], 10);
  for (let k = 0; k < bolts; k++) { const a = k / bolts * PI * 2; cyl(b, f.metal, .018, w + .1, [x, y + Math.sin(a) * r * .32, z + Math.cos(a) * r * .32], [0, 0, Z], 6); }
}
/** 기동륜(톱니 2겹) */
export function sprocketWheel(b, f, {x, y, z, r, w = .3, teeth = 11}) {
  const s = Math.sign(x) || 1;
  for (const e of [-1, 1]) {
    const xx = x + e * w * .28; cyl(b, f.metal, r * .8, .05, [xx, y, z], [0, 0, Z], 22);
    for (let k = 0; k < teeth; k++) { const a = (k + (e > 0 ? .5 : 0)) / teeth * PI * 2; b.add(boxG(), f.metal, [xx, y + Math.sin(a) * r * .86, z + Math.cos(a) * r * .86], [a, 0, 0], [.05, .09, .1]); }
  }
  cyl(b, f.dark, r * .62, w * .7, [x, y, z], [0, 0, Z], 18);
  b.add(latheG([[r * .4, 0], [r * .3, .06], [r * .12, .09], [0, .09]], 14), f.dark, [x + s * w * .36, y, z], [0, 0, -s * Z]);
  for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; cyl(b, f.metal, .02, w * .8, [x, y + Math.sin(a) * r * .45, z + Math.cos(a) * r * .45], [0, 0, Z], 6); }
}

// ═════════ M551 셰리던 ═════════
/** 차체는 b, 포탑은 tb(포탑링 중심 원점)에 그리고 포탑 위치 [x,y,z] 를 돌려준다. */
export function buildM551(b, tb, f) {
  const L = 6.3, zF = -L / 2, zR = L / 2, W = 2.82, tw = .44, xT = W / 2 - tw / 2 - .02, DK = 1.5, th = .055, wr = .38;
  const wz = [-1.9, -.95, 0, .95, 1.9], wy = th + wr + .04;
  // ── 주행장치: 5 대형 도로바퀴, 앞 유동륜, 뒤 기동륜, 상부롤러 없음(궤도 위 줄이 바퀴에 얹힘)
  for (const s of [-1, 1]) {
    const x = s * xT, idl = [zF + .42, .5, .34], spr = [zR - .37, .52, .36];
    const C = [[idl[0], idl[1], idl[2] + th / 2], ...wz.map(z => [z, wy, wr + th / 2]), [spr[0], spr[1], spr[2] + th / 2], ...wz.slice(1, 4).reverse().map(z => [z, wy, wr + th / 2])];
    trackBelt(b, f, {x, circles: C, linkW: tw, pitch: .15, th});
    for (const z of wz) {
      roadWheel(b, f, {x, y: wy, z, r: wr, w: .3});
      // 토션바 암(뒤로 끌리는 형)
      b.add(boxG(), f.dark, [s * (xT - .25), wy + .1, z - .2], [-.45, 0, 0], [.08, .09, .46]);
      cyl(b, f.dark, .07, .1, [s * (xT - .27), wy + .2, z - .38], [0, 0, Z], 10);
    }
    roadWheel(b, f, {x, y: idl[1], z: idl[0], r: idl[2], w: .28, bolts: 5});
    b.add(boxG(), f.dark, [s * (xT - .25), idl[1] + .1, idl[0] + .2], [.5, 0, 0], [.08, .1, .4]);
    sprocketWheel(b, f, {x, y: spr[1], z: spr[0], r: spr[2], w: .3, teeth: 11});
    cyl(b, f.dark, .2, .18, [s * (xT - .25), spr[1], spr[0]], [0, 0, Z], 14); // 종감속기 하우징
  }
  // ── 차체: 낮은 알루미늄 상자형. 아래(궤도 사이) + 위(펜더까지, 길고 완만한 상면 경사판)
  b.add(sideExtrude([[zF + .5, .36], [zF + .02, .98], [zR - .02, .98], [zR - .02, .5], [zR - .3, .36]], 2 * (xT - tw / 2) - .05, .04), f.camo);
  const gl = [[zF, .98], [zF + .14, 1.13], [zF + 1.85, DK - .03]]; // 앞끝은 살짝 들린 짧은 판 → 긴 상면 경사판
  b.add(sideExtrude([...gl, [zR - .14, DK], [zR, DK - .1], [zR, .98]], W, .05), f.camo);
  const glY = z => { const [z1, y1] = gl[1], [z2, y2] = gl[2]; return y1 + (y2 - y1) * (z - z1) / (z2 - z1); };
  // 펜더 밑 테두리·측면 용접선
  for (const s of [-1, 1]) {
    bx(b, f.dark, .035, .04, L - .1, [s * (W / 2 + .005), 1.0, 0], 0, false);
    bx(b, f.dark, .012, .025, L - 2.2, [s * (W / 2 + .004), 1.27, .9], 0, false);
    // 앞 흙받이
    bx(b, f.rubber, tw + .04, .26, .02, [s * xT, .86, zF + .02], [-.2, 0, 0], false);
  }
  // ── 측면 상단 둥근 부양막/적재 튜브(캔버스) — 경사판 구간 + 갑판 구간 + 앞 가로 튜브, 묶음 띠
  const tr = .12, tx = W / 2 - .11;
  for (const s of [-1, 1]) {
    const x = s * tx, z0 = zF + .32, y0 = glY(z0) + tr * .85, z1 = zF + 1.85, y1 = DK + tr * .85;
    rod(b, f.canvas, x, z0, y0, z1, y1, tr, 10);
    cyl(b, f.canvas, tr, zR - .2 - z1, [x, y1, (z1 + zR - .2) / 2], [Z, 0, 0], 10);
    sph(b, f.canvas, tr, [x, y1, zR - .2], [1, 1, .7]);
    for (let k = 0; k < 7; k++) { const z = z1 + .25 + k * .66; if (z > zR - .3) break; cyl(b, f.dark, tr + .008, .045, [x, y1, z], [Z, 0, 0], 10); }
    for (let k = 1; k < 3; k++) { const t = k / 3, z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t; cyl(b, f.dark, tr + .008, .045, [x, y, z], [Math.atan2(z1 - z0, y1 - y0), 0, 0], 10); }
  }
  { const z = zF + .32, y = glY(z) + tr * .85; cyl(b, f.canvas, tr, 2 * tx, [0, y, z], [0, 0, Z], 10); for (const s of [-1, 1]) sph(b, f.canvas, tr, [s * tx, y, z]); for (const xx of [-.7, 0, .7]) cyl(b, f.dark, tr + .008, .045, [xx, y, z], [0, 0, Z], 10); }
  // ── 앞모서리 사각 전조등 상자(보호 틀), 견인 고리
  for (const s of [-1, 1]) {
    const x = s * 1.08, z = zF + .66, y = glY(z) + .13;
    bx(b, f.camo, .26, .22, .22, [x, y, z]);
    bx(b, f.light, .17, .12, .02, [x, y + .01, z - .115], 0, false); bx(b, f.dark, .07, .05, .02, [x + s * .06, y - .07, z - .115], 0, false);
    for (const e of [-1, 1]) bx(b, f.dark, .025, .26, .025, [x + e * .15, y + .02, z - .16], 0, false); bx(b, f.dark, .32, .025, .025, [x, y + .15, z - .16], 0, false);
    // 견인 고리(앞·뒤)
    bx(b, f.dark, .14, .16, .14, [s * .72, .72, zF + .2]); b.add(torusG(.075, .022), f.metal, [s * .72, .64, zF + .1], [0, Z, 0]);
    bx(b, f.dark, .14, .16, .14, [s * .72, .62, zR + .02]); b.add(torusG(.075, .022), f.metal, [s * .72, .55, zR + .1], [0, Z, 0]);
  }
  // ── 조종수 해치(중앙 앞) + 잠망경 3, 손잡이
  { const q = onSlope(gl[1][0], gl[1][1], gl[2][0], gl[2][1], .78, .03);
    b.tf(mat4([0, q.y, q.z], [q.rx, 0, 0]), () => { cyl(b, f.camo, .3, .06, [0, 0, .05], 0, 18); bx(b, f.metal, .14, .05, .08, [0, .04, .32], 0, false); for (const e of [-1, 0, 1]) bx(b, f.glass, .14, .07, .05, [e * .2, .04, -.3], [0, -e * .35, 0]); });
    for (const e of [-1, 1]) { const q2 = onSlope(gl[1][0], gl[1][1], gl[2][0], gl[2][1], .45, .03); b.add(torusG(.08, .015, PI), f.metal, [e * .55, q2.y, q2.z], [q2.rx, 0, 0]); } }
  // ── 뒤 갑판: 기관실 루버 2판, 배기 그릴(우측), 뒤판 미등·견인 고리·연료통
  for (const [x0, w] of [[-.42, .9], [.55, .75]]) { bx(b, f.dark, w + .06, .02, 1.45, [x0, DK + .01, 2.05], 0, false); for (let k = 0; k < 9; k++) bx(b, f.camo, w, .03, .07, [x0, DK + .035, 1.42 + k * .155], [.35, 0, 0], false); }
  bx(b, f.dark, .7, .03, .35, [.85, DK + .015, 1.0], 0, false); for (let k = 0; k < 4; k++) bx(b, f.metal, .62, .02, .03, [.85, DK + .04, .87 + k * .085], 0, false);
  for (const s of [-1, 1]) { bx(b, f.dark, .2, .14, .06, [s * 1.12, 1.33, zR + .02]); bx(b, f.light, .07, .05, .02, [s * 1.08, 1.34, zR + .055], 0, false); bx(b, f.metal, .07, .05, .02, [s * 1.16, 1.34, zR + .055], 0, false); }
  for (const s of [-1, 1]) { bx(b, f.drum, .16, .45, .32, [s * .45, 1.12, zR + .1]); bx(b, f.dark, .17, .03, .33, [s * .45, 1.3, zR + .1], 0, false); }
  bx(b, f.dark, .16, .14, .18, [0, .62, zR + .06]);
  // 뒷면 장비 걸이·삽
  bx(b, f.wood, .05, .05, 1.1, [-(W / 2 + .03), 1.17, .6], 0, false); bx(b, f.metal, .03, .2, .16, [-(W / 2 + .03), 1.17, -.02], 0, false);
  for (const s of [-1, 1]) decal(b, f, [s * (W / 2 + .006), 1.2, .45], s, .5);

  // ═════ 포탑 (원점=포탑링 중심, 바닥 y=0) — 낮고 넓은 둥근 용접 포탑, 중앙보다 앞쪽
  cyl(tb, f.dark, .98, .08, [0, .04, 0], 0, 24);
  { const n = 28, pts = [];
    for (let i = 0; i < n; i++) { const t = (i + .5) / n * PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / 2.7;
      pts.push([Math.sign(c) * Math.abs(c) ** e * 1.08, Math.sign(s) * Math.abs(s) ** e * (s < 0 ? 1.18 : 1.02)]); }
    const h = .68, g = topExtrude(pts, h, .08);
    warp(g, v => { const t = Math.max(0, v.y) / h; v.x *= 1 - .17 * t * t; v.z *= v.z < 0 ? 1 - .24 * t : 1 - .1 * t * t; });
    tb.add(g, f.camo, [0, .06, 0]); }
  const TT = .74; // 포탑 지붕 높이
  // 포방패 + 152mm M81 건/런처 — 짧고 굵은 포신, 두꺼운 슬리브, 배연기 모양 칼라
  bx(tb, f.camo, .84, .56, .5, [0, .38, -1.1]);
  cyl(tb, f.camo, .3, .26, [0, .38, -1.42], [Z, 0, 0], 18);
  tb.add(barrelG([[0, 0], [.25, 0], [.25, .18], [.22, .24], [.22, 1.12], [.235, 1.16], [.258, 1.22], [.258, 1.62], [.235, 1.68], [.2, 1.74], [.19, 2.7], [.205, 2.72], [.205, 2.86], [.15, 2.86], [.15, 2.76], [0, 2.76]]), f.camo, [0, .38, -1.5]);
  cyl(tb, f.dark, .14, .01, [0, .38, -4.265], [Z, 0, 0], 14);
  for (const z of [-1.95, -2.3]) cyl(tb, f.dark, .228, .03, [0, .38, z], [Z, 0, 0], 18);
  // 동축 대형 탐조등/적외선 투광기(포방패 우측) + 받침
  { const x = .78, y = .44, z = -1.18;
    bx(tb, f.dark, .14, .12, .34, [.47, y - .05, z + .05], 0, false);
    bx(tb, f.camo, .54, .5, .46, [x, y, z]);
    bx(tb, f.dark, .48, .44, .02, [x, y, z - .235], 0, false); bx(tb, f.glass, .42, .38, .02, [x, y, z - .245], 0, false);
    cyl(tb, f.light, .14, .015, [x, y, z - .255], [Z, 0, 0], 16);
    for (const e of [-1, 1]) { bx(tb, f.dark, .02, .4, .015, [x + e * .1, y, z - .258], 0, false); bx(tb, f.dark, .4, .02, .015, [x, y + e * .1, z - .258], 0, false); }
    for (let k = 0; k < 4; k++) bx(tb, f.dark, .46, .02, .03, [x, y + .26, z - .12 + k * .09], 0, false);
    bx(tb, f.metal, .12, .06, .1, [x, y + .28, z + .18], 0, false); }
  // 포 위 레이저 거리측정기 상자
  bx(tb, f.camo, .42, .24, .42, [0, .74, -1.05]); bx(tb, f.dark, .3, .14, .02, [0, .75, -1.27], 0, false);
  for (const e of [-1, 1]) cyl(tb, f.glass, .045, .02, [e * .08, .75, -1.28], [Z, 0, 0], 12);
  // 포수 조준경 머리(좌전방)
  bx(tb, f.camo, .26, .2, .3, [-.5, TT + .08, -.55]); bx(tb, f.glass, .18, .1, .02, [-.5, TT + .1, -.71], 0, false);
  // 앞 볼 양쪽 연막탄 발사기 4연장(위·바깥으로 기울어짐)
  for (const s of [-1, 1]) {
    const bx0 = s * 1.02; bx(tb, f.dark, .14, .1, .66, [bx0, .44, -.62], [0, s * .35, 0]);
    for (let k = 0; k < 4; k++) {
      const yaw = s * .35, t = -.26 + k * .17, xx = bx0 + Math.sin(yaw) * t, zz = -.62 + Math.cos(yaw) * t;
      const ax = -.75, az = -s * (.35 + k * .08), d = [-Math.sin(az), Math.cos(az) * Math.cos(ax), Math.cos(az) * Math.sin(ax)], hl = .3;
      const base = [xx, .5, zz]; cyl(tb, f.dark, .055, hl, [base[0] + d[0] * hl / 2, base[1] + d[1] * hl / 2, base[2] + d[2] * hl / 2], [ax, 0, az], 10);
      cyl(tb, f.rubber, .042, .012, [base[0] + d[0] * hl, base[1] + d[1] * hl, base[2] + d[2] * hl], [ax, 0, az], 10);
    }
  }
  // 우후방 전차장 큐폴라 + ACAV 형 상자 방패 + M2 .50구경
  { const cx = .55, cz = .3, y0 = TT - .02;
    cyl(tb, f.camo, .4, .2, [cx, y0 + .1, cz], 0, 20); cyl(tb, f.dark, .36, .05, [cx, y0 + .22, cz], 0, 20);
    for (let i = 0; i < 6; i++) { const a = -1.6 + i * .64; bx(tb, f.glass, .12, .08, .05, [cx + Math.sin(a) * .4, y0 + .12, cz - Math.cos(a) * .4], [0, -a, 0], false); }
    cyl(tb, f.camo, .3, .05, [cx + .05, y0 + .52, cz + .38], [-1.25, 0, 0], 18); // 열린 해치 뚜껑
    // 방패: 앞판(약간 뒤로 누움, 총구 홈·관측창) + 바깥으로 벌어진 옆판 + 앞쪽 지붕 턱
    const sh = .64, sy = y0 + .22 + sh / 2;
    bx(tb, f.camo, 1.02, sh, .05, [cx, sy, cz - .55], [-.12, 0, 0], false);
    bx(tb, f.dark, .16, .12, .07, [cx, sy - .04, cz - .555], [-.12, 0, 0], false);
    for (const e of [-1, 1]) {
      bx(tb, f.glass, .16, .05, .02, [cx + e * .3, sy + .14, cz - .59], [-.12, 0, 0], false);
      bx(tb, f.camo, .05, sh, .8, [cx + e * .52, sy, cz - .16], [0, -e * .2, 0], false);
      bx(tb, f.camo, .05, sh * .55, .35, [cx + e * .6, sy - sh * .22, cz + .38], [0, e * .1, 0], false);
    }
    bx(tb, f.camo, 1.02, .05, .32, [cx, sy + sh / 2 - .02, cz - .42], 0, false);
    for (const e of [-1, 1]) bx(tb, f.metal, .03, .1, .03, [cx + e * .35, sy + sh / 2 + .05, cz - .42], 0, false); // 고리
    // M2 중기관총: 기관부·방열통·총열·소염기·손잡이·탄약통·거치대
    const my = y0 + .5, mz = cz - .12;
    cyl(tb, f.metal, .035, .3, [cx, y0 + .35, mz + .05], 0, 8);
    bx(tb, f.gun, .14, .17, .6, [cx, my, mz]);
    cyl(tb, f.gun, .046, .42, [cx, my + .01, mz - .5], [Z, 0, 0], 10);
    cyl(tb, f.gun, .026, 1.1, [cx, my + .01, mz - 1.05], [Z, 0, 0], 8);
    cyl(tb, f.gun, .036, .1, [cx, my + .01, mz - 1.6], [Z, 0, 0], 8);
    for (const e of [-1, 1]) bx(tb, f.gun, .025, .1, .025, [cx + e * .05, my - .02, mz + .33], 0, false);
    bx(tb, f.drum, .12, .18, .3, [cx - .15, my - .05, mz - .02], 0, false);
  }
  // 좌측 장전수 해치 + 잠망경
  cyl(tb, f.camo, .32, .06, [-.5, TT + .02, .3], 0, 18); bx(tb, f.metal, .3, .05, .07, [-.5, TT + .06, .58], 0, false);
  bx(tb, f.glass, .14, .07, .05, [-.5, TT + .05, -.06], 0, false);
  // 포탑 측면 손잡이 레일·인양 고리·표식
  for (const s of [-1, 1]) {
    bx(tb, f.metal, .03, .03, .9, [s * 1.13, .55, .1], 0, false); for (const z of [-.3, .5]) bx(tb, f.metal, .06, .03, .03, [s * 1.11, .55, z], 0, false);
    bx(tb, f.dark, .08, .08, .08, [s * .85, TT, -.3], 0, false);
    decal(tb, f, [s * 1.12, .32, .35], s, .38);
  }
  // 포탑 뒤 철망 적재 바구니(틀·세로 철선·가로 레일) + 짐
  { const z0 = 1.0, z1 = 1.55, xw = .98, y0 = .12, y1 = .58;
    bx(tb, f.dark, 2 * xw, .03, z1 - z0, [0, y0, (z0 + z1) / 2], 0, false);
    for (const e of [-1, 1]) bx(tb, f.dark, .08, .06, .22, [e * .6, .3, z0 - .05], 0, false);
    for (let k = 0; k <= 12; k++) { const x = -xw + k * 2 * xw / 12; bx(tb, f.dark, .018, y1 - y0, .018, [x, (y0 + y1) / 2, z1], 0, false); }
    for (const e of [-1, 1]) for (let k = 0; k <= 3; k++) { const z = z0 + k * (z1 - z0) / 3; bx(tb, f.dark, .018, y1 - y0, .018, [e * xw, (y0 + y1) / 2, z], 0, false); }
    for (let k = 1; k <= 4; k++) { const y = y0 + k * (y1 - y0) / 4, t = k === 4 ? .03 : .014;
      bx(tb, f.dark, 2 * xw, t, t, [0, y, z1], 0, false); for (const e of [-1, 1]) bx(tb, f.dark, t, t, z1 - z0, [e * xw, y, (z0 + z1) / 2], 0, false); }
    // 짐: 배낭·천막 두루마리·탄약 상자·물통
    sph(tb, f.canvas, .22, [-.55, .3, 1.27], [1.3, .8, 1]); sph(tb, f.canvas, .2, [.1, .28, 1.3], [1.1, .75, 1]);
    cyl(tb, f.canvas, .13, .8, [-.1, .5, 1.2], [0, 0, Z], 10); bx(tb, f.wood, .45, .26, .32, [.6, .26, 1.25]); bx(tb, f.drum, .15, .32, .3, [.32, .3, 1.38]);
  }
  // 안테나 2(포탑 뒤 양쪽)
  antenna(tb, f, [-.8, TT - .04, .6], 2.3); antenna(tb, f, [.15, TT - .02, .82], 1.7, false);
  return [0, DK, -.35];
}
