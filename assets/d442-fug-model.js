// Basic D-442.00 FUG, based on the Hungarian defence ministry's archival photos.
unitModelRegistry.register('d442-fug', 795, function (ctx, x, y, size, unit) {
    if (unit.type !== 'aux_hu_fug') return false;
    const {r, l, e, p, g} = skirmishModelTools(ctx);
    const dark = '#2c3a2c', armor = '#76815f', edge = '#a5af89';
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 24, size / 24);
    ctx.rotate(({up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2})[unit.id === -999 ? 'up' : unit.facing] || 0);
    e(1, 3, 22, 27, '#19281f55');
    for (const x of [-21, 15]) {
        for (const y of [-16, 11]) {
            e(x + 3, y, 3.5, 7.3, '#26322b');
            for (let row = y - 5; row < y + 6; row += 2.2) l(x + .5, row, x + 5.7, row + .5, '#626d59', .7);
        }
        for (const y of [-3, 3]) e(x + 3, y, 1.5, 2.1, '#475340');
    }
    // Boat-shaped bow, sloped shoulders, and a straight rear engine deck.
    p([[-8,-26],[8,-26],[13,-20],[17,-10],[17,21],[13,25],[-13,25],[-17,21],[-17,-10],[-13,-20]],
        g(-17,0,17,0,[dark,armor,edge,armor,dark]));
    p([[-8,-25],[8,-25],[13,-19],[15,-12],[-15,-12],[-13,-19]], armor);
    l(-9,-23,9,-23,edge,.9);
    l(-12,-17,12,-17,dark,1.1);
    for (const x of [-10, 8]) e(x, -20, 1.15, 1.3, '#d7d4a6');
    p([[-12,-12],[-8,-16],[8,-16],[12,-12],[12,12],[-12,12]], '#818b6a');
    for (const x of [-9, 2]) {
        r(x,-13,7,3,dark);r(x+.6,-12.5,5.8,1,'#72948a');
        e(x+3.5,-6,3.5,4,dark);e(x+3.5,-6,2.9,3.4,armor);l(x+1.5,-7,x+5.5,-7,edge,.6);
        r(x,1,7,8,dark);r(x+.5,1.5,6,7,armor);l(x+1,2,x+6,2,edge,.55);
    }
    r(-10,13,20,8,dark);
    for (let y=14;y<=20;y++) l(-9,y,9,y,'#8c9977',.4);
    l(0,13,0,21,dark,1.1);
    for (const x of [-9,9]) {e(x,23,2.5,1.5,dark);l(x-1.3,23,x+1.3,23,edge,.5);}
    r(-15,7,5,3,'#a45e50');r(-15,8,5,1,'#d3d0b2');r(-15,9,5,1,'#57794d');
    l(12,5,17,27,dark,.65);e(12,5,1,1,dark);
    // Exposed pintle mount and a short machine gun above the forward hatch.
    e(1,-3,2,1.8,dark);
    r(-.4,-9,2.8,6.5,'#3a453c');
    l(1,-9,1,-16,'#202c25',1.9);
    l(.65,-15,.65,-7,'#b0b7a3',.7);
    ctx.restore();
    return true;
});
