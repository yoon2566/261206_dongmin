// 2S1: seven road wheels, rear turret, bore evacuator and double-baffle brake.
// Reference: U.S. Army FM 100-2-3, 2S1 self-propelled howitzer.
unitModelRegistry.register('gvozdika-topdown', 805, (ctx, x, y, size, unit) => {
    if (!['gvozdika', 'aux_pl_2s1'].includes(unit.type)) return false;

    const polish = unit.type === 'aux_pl_2s1';
    const {r, l, e, p, g} = skirmishModelTools(ctx);
    const ink = '#29362b', shade = '#485640', paint = polish ? '#788263' : '#77835c', light = '#adb891';
    const facing = unit.id === -999 ? 'up' : unit.facing;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 25, size / 25);
    ctx.rotate(({up:0, right:Math.PI/2, down:Math.PI, left:-Math.PI/2})[facing] || 0);

    e(2, 4, 21, 32, '#10251c66');
    for (const track of [-20, 13]) {
        p([[track+1,-29],[track+6,-29],[track+7,-24],[track+7,25],[track+5,30],[track+1,30],[track,25],[track,-24]], ink);
        for (let y=-27; y<29; y+=2.6) l(track+.5,y,track+6.5,y,'#7f8872',.6);
        for (let i=0; i<7; i++) {
            const y = -23 + i * 7.7;
            e(track+3.5,y,2.7,3.4,shade);
            e(track+3.5,y,1.7,2.25,'#8d9875');
            e(track+3.5,y,.65,1,ink);
        }
    }

    p([[-12,-31],[12,-31],[16,-24],[16,26],[12,31],[-12,31],[-16,26],[-16,-24]],
        g(-16,0,16,0,[shade,paint,light,paint,shade]));
    p([[-11,-30],[11,-30],[15,-24],[13,-18],[-13,-18],[-15,-24]],paint);
    l(-11,-29,11,-29,light,.7);
    for (const side of [-1,1]) {
        l(side*14,-23,side*14,26,light,.65);
        e(side*11,-25,1.4,1.4,'#cbc9a1');
        r(side*11-1,27,2,2,'#a06450');
    }
    // Front-left driver hatch and front-right engine grille.
    e(-8,-17,4.1,4.6,ink);e(-8,-17,3.4,3.8,paint);
    r(-10,-21,4,1.8,'#607e70');l(-10,-17,-6,-17,light,.6);
    r(3,-22,9,12,shade);
    for (let y=-21; y<-10; y+=1.4) l(4,y,11,y,light,.5);
    r(-2,-25,4,2,shade);
    p([[-11,25],[11,25],[11,29],[-11,29]],shade);l(0,25,0,29,light,.65);

    // Low turret set behind the midpoint, with round hatches in the angular roof.
    e(0,9,13,14,ink);
    p([[-8,-5],[8,-5],[12,1],[12,16],[8,22],[-8,22],[-12,16],[-12,1]],
        g(-12,0,12,0,[shade,paint,light,paint,shade]));
    p([[-7,-3],[7,-3],[9,3],[8,16],[4,19],[-7,18],[-9,13],[-9,3]],paint);
    l(-7,-2,7,-2,light,.75);
    e(-5,9,3.7,4.2,ink);e(-5,9,3,3.4,shade);l(-7,8,-3,8,light,.5);
    e(5,13,3.1,3.6,ink);e(5,13,2.5,2.9,paint);l(4,12,7,12,light,.5);
    r(4,1,3,2,'#647f72');l(9,17,13,34,ink,.65);

    // Maintain a readable contrast between the tube, evacuator and slotted brake.
    p([[-4,1],[-3,-7],[3,-7],[4,1]],shade);
    r(-1.55,-33,3.1,28,ink);r(-.9,-31,1.4,24,paint);
    r(-2.5,-21,5,9,shade);l(-1.5,-20,-1.5,-13,light,.6);
    p([[-2.8,-37],[2.8,-37],[3,-34],[2.4,-30],[-2.4,-30],[-3,-34]],shade);
    r(-2,-36,4,1.5,ink);r(-2,-33,4,1.4,ink);l(-2,-37,2,-37,light,.6);
    if (polish) {r(-12,18,4,1.3,'#d2d4b4');r(-12,19.3,4,1.3,'#a46854');}
    ctx.restore();
    return true;
});
