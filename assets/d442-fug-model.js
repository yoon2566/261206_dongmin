// D-442.00 FUG amphibious scout car, seen from directly above (nose toward -y when facing 'up').
// Boat hull about 5.8 m x 2.35 m: trim vane and sloped glacis forward, crew compartment with
// two roof hatches and a pintle SGMB, Csepel diesel under the louvred rear deck, twin water jets.
// The four road wheels sit inside the hull sides; the retractable belly wheels hide between them.
unitModelRegistry.register('d442-fug', 795, function (ctx, x, y, size, unit) {
    if (unit.type !== 'aux_hu_fug') return false;
    const {r, l, e, p, g} = skirmishModelTools(ctx);
    const ink = '#26322a', shade = '#4b5841', paint = '#727e58', light = '#a8b287', pale = '#cfd2ad';
    const tyre = '#1e2520', glass = '#4f6f72', steel = '#2a332d';
    const rr = (x0, y0, w, h, rad, c) => {ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, rad); ctx.fill();};
    const facing = unit.id === -999 ? 'up' : unit.facing;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 25.5, size / 25.5); // ~5.8 m hull fits the former 24-unit footprint
    ctx.rotate(({up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2})[facing] || 0);

    // Soft ground shadow, offset like the other top-down vehicles.
    e(1.5, 2.8, 14.2, 30.5, '#10251c55');
    e(1, 2, 13, 29.5, '#10251c33');

    // Road wheels: only the outer shoulder of each tyre shows past the hull chine.
    for (const side of [-1, 1]) {
        for (const wy of [-13, 15]) {
            e(side * 11.4, wy, 2.25, 5.5, tyre);
            for (let t = -4.4; t <= 4.5; t += 1.25) l(side * 12.3, wy + t, side * 13.5, wy + t * 1.02, '#4d5648', .5);
            l(side * 13.4, wy - 3.6, side * 13.4, wy + 3.6, '#59624f', .35);
        }
        // Retractable belly wheels, lowered between the axles and mostly under the hull.
        for (const by of [-1.6, 3.4]) e(side * 11, by, 1.05, 2.1, '#151c17');
    }

    // Stern water-jet housings protrude past the rear plate.
    for (const side of [-1, 1]) {
        rr(side * 5.6 - 2.5, 24.2, 5, 4.3, 1.4, shade);
        e(side * 5.6, 28, 2.1, 1.05, ink);
        e(side * 5.6, 28, 1.35, .6, '#0d1510');
        l(side * 5.6 - 2, 25, side * 5.6 + 2, 25, light, .4);
    }

    // Lower hull chine: pointed boat bow, straight sides, square stern.
    p([[-3.2,-29],[3.2,-29],[8.4,-24.8],[11.6,-17],[11.6,21.8],[10.2,26.2],[-10.2,26.2],[-11.6,21.8],[-11.6,-17],[-8.4,-24.8]],
        g(-11.6, 0, 11.6, 0, [shade, '#5e6a4b', paint, '#5e6a4b', shade]));

    // Folded trim vane across the nose, with hinge knuckles.
    p([[-4.6,-28.5],[4.6,-28.5],[7.6,-25.8],[-7.6,-25.8]], g(0, -28.5, 0, -25.8, ['#5c6849', light]));
    for (let vx = -4; vx <= 4; vx += 2) l(vx, -28.1, vx * 1.5, -26, shade, .35);
    l(-4.4, -28.3, 4.4, -28.3, pale, .4);
    for (const hx of [-5.5, 0, 5.5]) r(hx - .7, -26.1, 1.4, .7, ink);
    // Front tow hooks.
    for (const side of [-1, 1]) {
        r(side * 3.1 - .7, -29.6, 1.4, 1.5, ink);
        e(side * 3.1, -29.1, .35, .35, light);
    }

    // Sloped glacis with the two windscreen vision hatches.
    p([[-7.8,-25.8],[7.8,-25.8],[10.4,-19.4],[10.4,-14.2],[-10.4,-14.2],[-10.4,-19.4]],
        g(0, -25.8, 0, -14.2, [shade, paint, light]));
    l(-7.6, -25.5, 7.6, -25.5, light, .45);
    for (const side of [-1, 1]) {
        e(side * 8.2, -22.4, 1.4, 1.1, ink);
        e(side * 8.2, -22.6, 1, .75, pale);
        l(side * 7, -21.1, side * 9.5, -21.1, ink, .4);
    }
    for (const vx of [-8.4, 1.1]) {
        // Armoured flap propped open forward of the glass.
        p([[vx + .4,-17.7],[vx + 6.9,-17.7],[vx + 6.4,-21.1],[vx + .9,-21.1]], g(0, -21, 0, -17.7, [light, paint]));
        l(vx + .9, -20.9, vx + 6.4, -20.9, pale, .4);
        l(vx + .4, -17.7, vx + 6.9, -17.7, ink, .5);
        r(vx, -17.4, 7.3, 2.9, ink);
        r(vx + .45, -17, 6.4, 2.05, glass);
        l(vx + 1, -16.6, vx + 3.2, -16.6, '#9fbcb8', .45);
    }
    r(-.45, -21, .9, 6.6, shade);

    // Crew compartment roof inset from the sloped upper sides.
    p([[-9.8,-14.2],[9.8,-14.2],[9.8,5],[-9.8,5]], g(-9.8, 0, 9.8, 0, ['#626e4d', paint, '#87916a', paint, '#626e4d']));
    for (const side of [-1, 1]) {
        l(side * 10.9, -19, side * 10.9, 21.5, light, .5);
        l(side * 9.8, -14.2, side * 9.8, 21.8, ink, .45);
        // Side vision ports on the sloped hull sides.
        for (const vy of [-10.5, -3]) r(side * 10.65 - .35, vy, .7, 2.2, '#1b241f');
    }
    l(-9.6, -13.9, 9.6, -13.9, pale, .45);

    // Driver (left) and commander (right) roof hatches with periscopes.
    for (const hx of [-5.1, 5.1]) {
        rr(hx - 4, -11.2, 8, 8.2, 2, ink);
        rr(hx - 3.4, -10.6, 6.8, 7, 1.6, g(hx - 3.4, 0, hx + 3.4, 0, [shade, paint, light]));
        r(hx - 2.6, -3.9, 5.2, .9, steel);
        l(hx - 2.3, -9.8, hx + 2.3, -9.8, pale, .4);
        l(hx - 1.6, -6.2, hx + 1.6, -6.2, ink, .55);
        r(hx - 1.5, -12.9, 3, 1.4, steel);
        r(hx - 1.1, -12.7, 2.2, .7, glass);
    }

    // Rear bulkhead seam with subtle rivets.
    l(-9.8, 5, 9.8, 5, ink, .75);
    l(-9.6, 5.6, 9.6, 5.6, light, .4);
    for (let rx = -8.5; rx <= 8.6; rx += 2.4) e(rx, 6.6, .28, .28, '#3a4636');

    // Louvred engine deck over the rear-mounted diesel.
    p([[-9.8,7.4],[9.8,7.4],[9.8,21.8],[8.6,24.8],[-8.6,24.8],[-9.8,21.8]], g(-9.8, 0, 9.8, 0, ['#5c6849', '#6d7955', '#7c875f', '#6d7955', '#5c6849']));
    for (const gx of [-8.6, 1]) {
        r(gx - .4, 8.4, 8.4, 9, ink);
        r(gx, 8.8, 7.6, 8.2, '#1a221c');
        for (let ly = 9.4; ly < 16.8; ly += 1.05) {
            l(gx + .4, ly, gx + 7.2, ly, '#7d8763', .55);
            l(gx + .4, ly + .35, gx + 7.2, ly + .35, '#11180f', .25);
        }
    }
    r(-.4, 8.4, .8, 9, shade);
    rr(-6.3, 18.6, 12.6, 4.8, 1, ink);
    rr(-5.8, 19.1, 11.6, 3.8, .8, paint);
    l(-5.4, 19.5, 5.4, 19.5, light, .45);
    for (const bx of [-5, 5]) for (const by of [19.8, 22.3]) e(bx, by, .3, .3, ink);
    r(-1.4, 20.6, 2.8, .7, steel);

    // Exhaust muffler along the left rear side, heat-stained at the outlet.
    rr(-12.8, 8.8, 2.4, 10.4, 1.1, g(-12.8, 0, -10.4, 0, ['#3a3f35', '#6d6c58', '#3e4238']));
    e(-11.6, 19.4, 1, .7, '#1a1a16');
    l(-12.4, 10, -12.4, 18, '#8a8466', .35);

    // Rear tow hooks and tail lights.
    for (const side of [-1, 1]) {
        r(side * 9.3 - .7, 25.6, 1.4, 1.5, ink);
        r(side * 9.3 - .55, 24.5, 1.1, .8, '#9f5a47');
    }

    // Small Hungarian red-white-green marking on the right roof edge.
    r(6.6, 0, 2.8, .9, '#b2453a');
    r(6.6, .9, 2.8, .9, '#ecebdc');
    r(6.6, 1.8, 2.8, .9, '#3f7a4a');
    l(6.6, 2.7, 9.4, 2.7, ink, .25);

    // Whip antenna: base at the rear-left roof corner, whip trailing aft.
    e(-8.4, 3.4, 1, 1, ink);
    e(-8.4, 3.4, .45, .45, light);
    l(-8.4, 3.4, -14.5, 26, ink, .55);
    l(-8.2, 3.6, -14.2, 25.6, '#8d977a', .22);

    // Pintle-mounted 7.62 mm SGMB ahead of the commander's hatch.
    e(5.1, -9.8, 1.6, 1.6, ink);
    e(5.1, -9.8, 1, 1, '#56604a');
    l(4.2, -6.6, 3.5, -5.3, ink, .6);
    l(6, -6.6, 6.7, -5.3, ink, .6);
    r(4.15, -13.9, 1.9, 7.2, steel);
    l(4.5, -13.6, 4.5, -7.1, '#77806b', .35);
    r(6.05, -12.6, 2.2, 3.3, '#5a6345');
    l(6.2, -12.3, 8.1, -12.3, light, .35);
    r(4.55, -26.4, 1.1, 12.6, '#1f2722');
    for (let fy = -22.5; fy < -14.5; fy += 1.6) l(4.6, fy, 5.6, fy, '#55604f', .35);
    r(4.35, -27.2, 1.5, 1, ink);
    l(4.95, -26, 4.95, -14.5, '#a3ab96', .25);
    ctx.restore();
    return true;
});
