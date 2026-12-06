// M2 and M3 share the Bradley hull, 25 mm cannon and side-mounted TOW launcher.
(function () {
    function drawBradley(ctx, x, y, size, facing, cavalry) {
        const {r, l, e, p, g} = skirmishModelTools(ctx);
        const ink = '#26352c', shadow = '#4a5844', paint = cavalry ? '#727e60' : '#858c6d', edge = '#adb697';
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(size / 25, size / 25);
        ctx.rotate(({up:0, right:Math.PI/2, down:Math.PI, left:-Math.PI/2})[facing] || 0);
        e(2, 5, 24, 30, '#10221b55');
        for (const track of [-22, 15]) {
            r(track,-26,7,54,ink);
            for (let y=-25; y<28; y+=2.5) l(track+.4,y,track+6.6,y,'#757d6b',.7);
            for (let y=-21; y<=24; y+=8.5) e(track+3.5,y,2.1,3.3,shadow);
        }
        p([[-14,-29],[14,-29],[18,-20],[18,26],[13,30],[-13,30],[-18,26],[-18,-20]],g(-18,0,18,0,[shadow,paint,edge,paint,shadow]));
        p([[-13,-28],[13,-28],[17,-21],[15,-14],[-15,-14],[-17,-21]],paint);
        l(-12,-27,12,-27,edge,.8);
        for (const side of [-1,1]) {
            const panel = side < 0 ? -19 : 15;
            for (const y of [-19,-8,3,14]) {r(panel,y,4,10,shadow);l(panel,y,panel+4,y,edge,.55);}
            e(side*13,-24,1.25,1.25,'#d2d0aa');
            r(side*12-1,26,2,2,'#a56251');
        }
        e(-9,-18,4,4,ink);e(-9,-18,3.2,3.2,paint);r(-11,-21,4,1.5,'#698b80');
        r(1,-24,12,10,shadow);
        for(let y=-23;y<-14;y+=1.3)l(2,y,12,y,edge,.45);

        // Roof ramp and compartment are distinct from the turret and engine grilles.
        r(-11,9,22,16,shadow);r(-10,10,20,14,paint);l(-9,10,9,10,edge,.65);
        if (cavalry) {
            for (const x of [-9,4]) {r(x,13,5,8,ink);r(x+.5,13.5,4,7,shadow);l(x+1,15,x+4,15,edge,.55);}
            l(9,15,14,32,ink,.7);l(-9,15,-14,32,ink,.7);
        } else {
            l(0,11,0,23,shadow,.7);r(-4,16,8,1.4,shadow);l(-6,21,6,21,edge,.5);
        }
        p([[-10,25],[10,25],[13,29],[-13,29]],shadow);l(-8,26,8,26,edge,.6);

        p([[-6,-9],[6,-10],[12,-4],[11,6],[6,10],[-7,9],[-10,3],[-10,-4]],g(-10,0,12,0,[shadow,paint,edge,shadow]));
        e(6,-1,3.3,3.3,ink);e(6,-1,2.7,2.7,paint);
        r(-2,-12,5,6,shadow);l(.5,-11,.5,-34,ink,2.7);l(-.1,-33,-.1,-14,'#c3c9b0',.85);r(-1,-35,3,2,ink);
        r(-14,-9,6,12,ink);r(-13.3,-8.4,4.6,10.6,paint);
        for (const x of [-12.7,-10.4]) {r(x,-10.2,1.9,3.1,ink);l(x,-7.4,x,1,'#c3c9b0',.65);}
        r(5,-8,3,2,'#6e9182');
        ctx.restore();
    }

    const carrier = drawArmoredPersonnelCarrier;
    drawArmoredPersonnelCarrier = function (ctx, x, y, size, palette, faction, facing, cargoCount) {
        if (faction !== 'nato') return carrier(...arguments);
        drawBradley(ctx, x, y, size, facing, false);
        ctx.save();
        ctx.fillStyle = cargoCount > 0 ? '#39d98a' : '#4a5568';
        ctx.beginPath();ctx.arc(x + 14, y - 14, 7, 0, Math.PI * 2);ctx.fill();
        ctx.fillStyle = '#fff';ctx.font = 'bold 8px Consolas, monospace';
        ctx.textAlign = 'center';ctx.textBaseline = 'middle';
        ctx.fillText(String(cargoCount ?? 0), x + 14, y - 14);
        ctx.restore();
    };
    drawM3BradleyCavalry = function (ctx, x, y, size, palette, facing) {
        drawBradley(ctx, x, y, size, facing, true);
    };
})();
