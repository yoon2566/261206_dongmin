// Share the OT-64 hull across the troop carrier and closed support variants.
unitModelRegistry.register('skot-formation-models', 796, function (ctx, x, y, size, unit) {
    const mounted = ['wp_pl_mech', 'ks_pl_skot'].includes(unit.type);
    if (!mounted && unit.type !== 'aux_pl_skot') return false;

    const {r, l, e, p, g} = skirmishModelTools(ctx);
    const dark = '#334332', paint = mounted ? '#7d8765' : '#687859', edge = '#b0b794';
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 30, size / 30);
    ctx.rotate(({up:0, right:Math.PI/2, down:Math.PI, left:-Math.PI/2})[unit.id === -999 ? 'up' : unit.facing] || 0);
    e(2, 6, 26, 34, '#15241c55');
    for (const side of [-1, 1]) for (const axle of [-24, -11, 11, 24]) {
        const wheel = side * 20;
        e(wheel, axle, 4.4, 6.5, '#26302a');
        for (const offset of [-4, -2, 0, 2, 4]) l(wheel-3.2, axle+offset, wheel+3.2, axle+offset+.4, '#566355', .7);
        e(wheel, axle, 2.2, 3.5, dark);
        e(wheel, axle, 1.3, 2.6, '#8f987c');
    }
    const hull = [[-10,-34],[10,-34],[18,-25],[19,27],[15,34],[-15,34],[-19,27],[-18,-25]];
    p(hull, g(-19,0,19,0,[dark,paint,edge,paint,dark]));
    p([[-10,-32],[10,-32],[16,-24],[13,-17],[-13,-17],[-16,-24]], paint);
    l(-10,-31,10,-31,edge,.7);
    for (const shutter of [-9,2]) {
        r(shutter,-24,7,5,dark);
        r(shutter+.8,-23.4,5.4,2,'#748d7d');
    }
    for (const side of [-1,1]) {
        l(side*15,-20,side*16,29,edge,.65);
        e(side*13,-27,1.5,1.5,'#d1c89b');
        r(side*12-1,30,2,2,'#9d6755');
    }
    r(-10,-15,20,6,dark);
    for(let bar=-14;bar<-9;bar+=1.1) l(-9,bar,9,bar,'#889579',.5);
    p([[-6,-5],[-5,-9],[5,-9],[8,-4],[7,3],[-7,3]], dark);
    p([[-5,-7],[5,-7],[6,-4],[5,1],[-5,1]], paint);
    r(-2,-10,4,5,dark);
    l(0,-8,0,-24,'#233029',2.6);
    l(-.5,-23,-.5,-10,'#c3c8ae',.85);
    r(-1.5,-25,3,2,'#26372c');

    for (const hatch of [-12,2]) {
        r(hatch,7,10,18,dark);
        if (mounted) {
            const hinge = hatch < 0 ? hatch - 3 : hatch + 10;
            r(hinge,7,3,18,edge);
            p([[hatch+2,16],[hatch+8,16],[hatch+9,22],[hatch+1,22]],'#738363');
            e(hatch+5,15,2.3,2.2,'#b29c74');
            e(hatch+5,13.5,2.8,1.9,'#57684d');
            l(hatch+2,19,hatch+8,19,'#a7ad88',.65);
        } else {
            r(hatch+.6,7.7,8.8,16.6,paint);
            l(hatch+1.5,9,hatch+8.5,9,edge,.6);
            l(hatch+3,15,hatch+7,15,dark,.8);
        }
    }
    r(-10,28,20,4,dark);
    l(0,28,0,32,edge,.65);
    r(-14,1,5,2,'#d4d0b5');r(-14,3,5,2,'#aa6155');
    l(13,8,16,33,dark,.7);
    ctx.restore();
    return true;
});
