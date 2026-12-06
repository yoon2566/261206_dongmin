unitModelRegistry.register('sas-navy-respirator', 810, (ctx, x, y, size, unit) => {
    if (unit.type !== 'nato_uk_sas') return false;
    const {r, l, e, p, g} = skirmishModelTools(ctx);
    const uniform = {...skirmishPersonnelProfile(unit.type, 'nato'), base: '#343d51', hi: '#677487', shade: '#202839', web: '#63705a', ink: '#18222b'};
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 25, size / 25);
    if (unit.facing === 'left' && unit.id !== -999) ctx.scale(-1, 1);
    function drawOperator(x, y, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.save();
        ctx.beginPath();
        ctx.rect(-18, -13, 36, 44);
        ctx.clip();
        drawSkirmishDetailedSoldier(ctx, 0, 0, 1, uniform, 'unarmed');
        ctx.restore();
        p([[-6,-21],[-6,-27],[-3,-31],[3,-30],[6,-26],[6,-19],[4,-14],[0,-12],[-5,-14]],
            g(-6,0,6,0,['#1e2738','#4b566e','#273145']));
        p([[-5,-26],[4,-26],[5,-19],[3,-15],[-3,-15],[-5,-20]],'#293340');
        for (const lens of [-2.7,2.7]) {
            e(lens,-23,2.6,3.3,'#697788');
            e(lens,-23,2.1,2.8,'#121c27');
            l(lens-.8,-24.7,lens+.2,-25.1,'#8b9ba8',.5);
        }
        e(0,-17.6,1.7,1.7,'#111b23');
        e(5.4,-17.4,2.7,2.3,'#606e78');e(6.1,-17.2,1.6,1.7,'#313d49');
        p([[-5,-10],[5,-10],[7,4],[-7,4]],'#242c32');
        for(const bx of [-5,-1.5,2]) {r(bx,-4,3,6,'#3d464b');l(bx,-3,bx+3,-3,'#899094',.55);}
        l(5,-12,-4,8,uniform.web,1.3);
        ctx.save();
        ctx.translate(0,3);
        ctx.rotate(.38);
        r(-12,-1.4,22,3,'#212b34');r(-10,-1.5,9,1.2,'#67757e');r(9,-1.2,8,2.5,'#303b45');
        p([[-3,1],[0,1],[.5,5],[-2,5]],'#1a242c');
        e(-4,1,1.7,1.5,'#262e38');e(4,1,1.8,1.5,'#262e38');
        ctx.restore();
        ctx.restore();
    }
    drawOperator(10,3,.82);
    drawOperator(-8,2,1);
    ctx.restore();
    return true;
});
