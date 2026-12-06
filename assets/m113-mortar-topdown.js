function usesMortarBatteryModel(unit) {
    if (unit.type !== 'mortargun') return false;
    const name = getUnitDisplayName(unit.type, unit.owner);
    return name === UNITS.mortargun.name || /박격포|mortar/i.test(name);
}

unitModelRegistry.register('mortar-battery-topdown', 816, (ctx, x, y, size, unit) => {
    if (!usesMortarBatteryModel(unit)) return false;
    const {r, l, e, p, g} = skirmishModelTools(ctx);
    const base = '#71815d', light = '#bec49c', dark = '#304234';
    const forward = getFacingVector(unit);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(unit.id === -999 ? 0 : Math.atan2(forward.x,-forward.y));
    ctx.scale(size / 18,size / 18);

    e(0,7,27,20,'#13271d66');
    p([[-8,10],[8,10],[10,17],[6,21],[-6,21],[-10,17]],g(-8,0,8,0,[dark,base,light,dark]));
    l(-7,17,7,17,light,.8);
    for (const bolt of [-6,6]) e(bolt,15,.8,.8,dark);
    // Bipod feet sit ahead of the baseplate, with the traversing screw between them.
    for (const side of [-1,1]) {
        l(side*1.4,-5,side*10,5,dark,3);
        l(side*1.4,-5,side*10,5,light,.9);
        p([[side*8.2,4.3],[side*11.4,3.4],[side*12.2,6.5],[side*9.8,7.1]],base);
    }
    l(-6,-3,6,-3,dark,1.6);
    r(-8,-6,3.5,3.6,'#849475');
    r(-7.5,-5.5,2.1,1,'#48665c');
    p([[-3.3,-21],[3.3,-21],[2.55,13],[-2.55,13]],
        g(-3.3,0,3.3,0,[dark,light,base,dark]));
    r(-3.8,-9,7.6,2.6,base);
    l(-3.4,-8.5,3.4,-8.5,light,.65);
    e(0,-21,3.85,2.35,dark);
    e(0,-21.1,3.1,1.65,'#a0ac89');
    e(0,-21.3,2.3,1.02,'#17291f');
    e(0,13,2.1,1.4,dark);

    drawArtilleryCrewman(ctx,-17,9,.64,'loader','mortar',1);
    drawArtilleryCrewman(ctx,17,10,.58,'assistant','mortar',-1);
    r(9,20,10,4.2,dark);
    r(9.5,20.5,9,3.2,'#81744e');
    for(const shell of [11,14,17]) {
        l(shell,18,shell,22,'#b1a97a',1.15);
        e(shell,18,.85,1.4,base);
    }
    ctx.restore();
    return true;
});

function usesM113BlueprintModel(unit) {
    return unit.type === 'm113' || (unit.type === 'apc' && gameMode === 'campaign' &&
        campaignId === 'vietnam_war' && getFactionKeyForOwner(unit.owner) === 'nato');
}

unitModelRegistry.register('m113-blueprint-topdown', 816, (ctx, x, y, size, unit) => {
    if (!usesM113BlueprintModel(unit)) return false;
    const {r, l, e, p, g} = skirmishModelTools(ctx);
    const desert = gameMode === 'campaign' && campaignId === 'middle_east_1973';
    const paint = desert ? '#8a8460' : '#727b56';
    const light = desert ? '#bbb18a' : '#a7af81';
    const ink = '#26352b', dark = '#4b5540';
    const forward = getFacingVector(unit);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(unit.id === -999 ? 0 : Math.atan2(forward.x,-forward.y));
    ctx.scale(size / 23,size / 23);

    e(1,4,23,31,'#10271e66');
    for(const side of [-1,1]) {
        const track = side*17;
        p([[track-3,-27],[track+3,-27],[track+4,-23],[track+4,24],
            [track+2.6,28],[track-2.6,28],[track-4,24],[track-4,-23]],ink);
        for(let tread=-25;tread<28;tread+=2.25) l(track-3,tread,track+3,tread,'#727664',.7);
        for(let wheel=0;wheel<5;wheel++) {
            const y = -18 + wheel*9.35;
            e(track,y,2.65,3.75,'#565e49');
            e(track,y,1.85,2.7,'#85876b');
            e(track,y,.7,1,ink);
        }
        for (const y of [-24,25]) {
            e(track,y,2.7,2.9,'#777c61');
            e(track,y,1.85,2.06,dark);
            e(track,y,.75,.85,ink);
        }
    }
    p([[-14,-29],[14,-29],[17,-24],[17,27],[14,30],[-14,30],[-17,27],[-17,-24]],
        g(-17,0,17,0,[dark,paint,light,paint,dark]));
    p([[-13,-28],[13,-28],[16,-24],[15,-18],[-15,-18],[-16,-24]],
        g(0,-28,0,-18,[dark,paint,light]));
    l(-12.6,-27.3,12.6,-27.3,light,.8);
    r(-10.8,-26,21.6,5.8,dark);
    r(-10.2,-25.4,20.4,4.6,paint);
    l(-9.9,-24.7,9.9,-24.7,light,.65);
    for(const lamp of [-13,13]) {
        e(lamp,-24,1.8,1.65,ink);
        e(lamp,-24,1.15,1,'#d7c89b');
    }
    for (const side of [-1,1]) {
        l(side*15.7,-17,side*15.7,24,light,.59);
        for (let y=-14;y<=23;y+=6) r(side*14.6-.55,y,1.1,.65,dark);
        p([[side*10,25],[side*15,24],[side*15,30],[side*11,30]],dark);
        l(side*11,26,side*14,25.6,light,.55);
    }

    // Right-hand engine grilles and left-hand driver, as seen facing the nose.
    for(const [gx,gy,gw,gh] of [[3.6,-17.5,10.6,7.4],[3.6,-8.7,10.6,5.7]]) {
        r(gx-.5,gy-.5,gw+1,gh+1,dark);
        r(gx,gy,gw,gh,'#202b24');
        for(let y=gy+1;y<gy+gh;y+=1.05) l(gx+.7,y,gx+gw-.65,y,light,.45);
    }
    e(-9,-11.8,5.05,5.2,ink);
    e(-9,-11.8,4.35,4.45,paint);
    l(-11.8,-11.8,-6.2,-11.8,light,.6);
    r(-11.3,-17.2,4.2,1.15,'#59746a');
    r(-6.1,-9.9,1.8,1.15,dark);

    // M2HB on the forward edge of the commander's cupola.
    e(0,-3,6.35,6.35,ink);
    e(0,-3,5.75,5.75,light);
    e(0,-3,4.85,4.85,dark);
    e(0,-3,4.05,4.05,paint);
    for(const angle of [-.6,.65,2.45,3.75]) {
        e(Math.cos(angle)*5.05,-3+Math.sin(angle)*5.05,.52,.52,'#d0cda7');
    }
    p([[-2.7,-7],[2.7,-7],[2,-3.3],[-2,-3.3]],'#485342');
    e(0,-6.9,1.75,1.45,ink);
    p([[-1.7,-11.8],[1.7,-11.8],[2,-4.6],[1.45,-2.8],[-1.45,-2.8],[-2,-4.6]],'#222e29');
    r(-1.07,-10.7,2.14,5.95,g(-1.1,0,1.1,0,['#424e42','#767f69','#3d493e']));
    l(-.9,-10.35,-.9,-5.35,'#a1ab94',.48);
    r(-1.32,-15.5,2.64,4.1,'#465346');
    for(const vent of [-14.7,-13.6,-12.5]) {
        e(-.65,vent,.32,.33,ink);
        e(.65,vent,.32,.33,ink);
    }
    r(-.91,-24.2,1.82,8.9,ink);
    l(-.43,-24,-.43,-16,'#b0b5a0',.48);
    r(-1.02,-24.7,2.04,1.25,'#26352d');
    l(-1.15,-3.1,-1.55,-.9,ink,.86);
    l(1.15,-3.1,1.55,-.9,ink,.86);
    p([[-6.3,-11.3],[-2.7,-11.3],[-2.7,-7],[-6.3,-7]],'#4d5843');
    l(-5.9,-10.7,-3.15,-10.7,light,.58);
    l(-2.65,-9.65,-1.8,-9.65,'#aa9764',.85);

    r(-8.6,5.4,17.2,14.1,ink);
    r(-7.9,6.1,15.8,12.6,paint);
    l(-7.4,6.8,7.4,6.8,light,.7);
    for(const hinge of [8.1,15.7]) r(6.9,hinge,2.4,1.45,dark);
    l(8.8,8.3,8.8,17.6,light,.65);
    e(8.7,23,2.7,2.7,dark);
    e(8.7,23,2.15,2.15,paint);
    r(-12.2,25.5,24.4,3,ink);
    l(-10.7,26.1,10.7,26.1,light,.85);
    r(-13.3,26,2.1,1.6,'#a76852');
    r(11.1,26,2.1,1.6,'#a76852');
    l(13,11,18,30,ink,.62);
    ctx.restore();
    return true;
});
