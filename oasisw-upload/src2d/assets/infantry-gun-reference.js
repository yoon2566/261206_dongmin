// Infantry gun viewed from directly above. The muzzle is at local -Y.
function drawReferenceInfantryGun(ctx, cx, cy, size, unit) {
    const {r, l, e, p, g} = skirmishModelTools(ctx);
    const east = getFactionKeyForOwner(unit.owner) === 'soviet';
    const base = east ? '#7b8157' : '#687b59';
    const light = east ? '#bdc098' : '#b6c2a0';
    const ink = '#293a2f', dark = '#455440';
    const facing = unit.id === -999 ? 'up' : unit.facing || (unit.owner === 'player' ? 'down' : 'up');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing] || 0);
    ctx.scale(size / 19, size / 19);

    e(0, 10, 31, 20, '#10231b55');
    // The two trails spread outward from the breech and end in broad spades.
    for (const side of [-1,1]) {
        p([[side*4,4],[side*8,4],[side*20,24],[side*15,26]],dark);
        p([[side*6,7],[side*8,7],[side*17.6,23],[side*15.2,24]],base);
        l(side*6.4,8,side*16.2,24,light,.78);
        for (const rung of [0,1,2]) {
            const y = 12 + rung*4;
            const x = 8.7 + rung*2.2;
            l(side*x,y,side*(x+3.2),y-.6,'#314334',1.6);
        }
        p([[side*14,23],[side*20,22],[side*22,27],[side*15,29]],base);
        l(side*15.6,27.2,side*20.6,25.8,light,.8);
        e(side*17.7,24.7,1,.8,ink);
    }
    r(-1.75,8,3.5,7,base);
    l(-1.1,9,-1.1,14,light,.7);
    l(-21,2,21,2,ink,3.5);
    l(-21,1.6,21,1.6,base,1.5);

    // Vertical wheels show their narrow tread and rims from above.
    for (const wheel of [-18.8,18.8]) {
        e(wheel,2,4.1,11.5,ink);
        e(wheel,2,3,10.1,base);
        e(wheel,2,2.2,8.8,'#263a2d');
        for (const rimY of [-5,-2,6,9]) l(wheel,2,wheel + (rimY < 2 ? -1.75 : 1.75),rimY,light,.6);
        l(wheel,-6,wheel,10,light,.55);
        e(wheel,2,1.6,2.1,base);
        e(wheel,1.7,.7,.8,light);
        for (const y of [-6,-2,3,7]) l(wheel-3.4,y,wheel-2.6,y+.5,dark,.6);
    }

    for (const side of [-1,1]) {
        p([[side*4,-16],[side*12.3,-14],[side*16,-6],[side*15,3],
            [side*6,4],[side*4,-1]],g(side*4,0,side*16,0,[light,base,dark]));
        l(side*4.7,-15.2,side*11.9,-13.5,light,.75);
        l(side*6,-4,side*14.6,-2.2,dark,.82);
        for (const [x,y] of [[8,-12],[12,-8],[12,.1]]) e(side*x,y,.53,.55,light);
    }
    r(-12,-17.8,4.4,1.5,dark);
    r(-11.2,-17.4,2.6,.65,'#8ca89b');
    l(-9.2,-16.7,-8.1,-8.4,ink,1);
    p([[-2.9,-31],[2.9,-31],[3.1,-19],[3.8,-15],[4.4,-2],[-4.4,-2],[-3.8,-15],[-3.1,-19]],
        g(-4,0,4,0,[dark,light,base,ink]));
    e(0,-31.3,4.1,1.8,ink);
    e(0,-31.1,3.3,1.35,'#899777');
    e(0,-31.4,2.55,.86,'#314336');
    r(-4.25,-20,8.5,2.2,'#718467');
    l(-3.7,-19.5,3.7,-19.5,light,.7);
    l(-1.9,-29.1,-1.9,-21.3,light,.75);
    l(-2.4,-17.2,-2.1,-3,light,.85);
    p([[-4.7,-.5],[4.7,-.5],[5.3,7.8],[3.5,11],[-3.5,11],[-5.3,7.8]],
        g(-5,0,5,0,[dark,light,base,dark]));
    r(-2.6,2.1,5.2,5.9,ink);
    r(-1.9,3.1,3.8,3.6,base);
    l(-2,2.6,2,2.6,light,.7);
    for (const handwheel of [-8.3,8.3]) {
        e(handwheel,5.5,3.3,3.2,dark);
        e(handwheel,5.5,2.85,2.75,light);
        e(handwheel,5.5,2.2,2.1,ink);
        l(handwheel-2.3,5.5,handwheel+2.3,5.5,base,.7);
        l(handwheel,3.2,handwheel,7.8,base,.7);
        e(handwheel,5.5,.7,.7,light);
    }

    function crew(x, y, side, loader) {
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(side,1);
        const skin = '#c2a884';
        p([[-2,7],[2,6],[5,11],[4,14],[0,13],[-.5,10]],base);
        p([[-3,7],[.5,9],[-2,13],[-7,13],[-7,11],[-4,10]],dark);
        l(-6,12.3,-3,12.3,light,.58);
        p([[-4,-2],[2,-3],[5,0],[4,7],[-1,9],[-5,6]],g(-5,0,5,0,[dark,base,light,base]));
        l(-3,-1,1,5,light,.75);
        l(3,-1,0,5,dark,.7);
        r(-4,6.1,8,1.15,'#6c6647');
        e(0,-3.2,2.8,2.9,skin);
        l(-.8,-2.8,1.5,-2.8,'#66543e',.45);
        p([[-3.5,-3.3],[-3.4,-5.4],[-1.8,-7],[1.8,-7],[3.6,-5],[3.5,-3.4]],base);
        l(-3,-3.9,3.1,-4,light,.7);
        l(-3.8,0,-2,3.8,base,2.25);
        l(4,.15,6,loader?2.2:-2.4,base,2.25);
        if (loader) l(-.8,4.4,7.1,1.2,'#c2a36b',1.6);
        e(5.7,loader?2.2:-2.3,.9,.82,skin);
        e(-1.6,3.9,.9,.82,skin);
        ctx.restore();
    }
    crew(-22,12.6,1,true);
    crew(22,10,-1,false);

    r(-12,21,8,5,ink);
    r(-11.4,21.5,6.8,4,base);
    l(-11,22,-5,22,light,.65);
    for (const shell of [-11,-7.8]) {
        r(shell,11.5,2,10.6,'#b89457');
        r(shell,12,.48,9.4,'#d6b575');
        p([[shell,11.5],[shell+1,9.3],[shell+2,11.5]],'#d2bc83');
    }
    for (const shell of [-2.1,1.1]) {
        r(shell,22,1.05,4.7,'#bda677');
        p([[shell,22],[shell+.53,20],[shell+1.05,22]],dark);
    }
    ctx.restore();
    return true;
}

function usesReferenceInfantryGun(unit) {
    return unit.type === 'mortargun' && !/박격포|mortar|houfnice/i.test(getUnitDisplayName(unit.type, unit.owner));
}

unitModelRegistry.register('infantry-gun-reference', 450, (ctx, x, y, size, unit) => {
    if (!usesReferenceInfantryGun(unit)) return false;
    return drawReferenceInfantryGun(ctx, x, y, size, unit);
});
