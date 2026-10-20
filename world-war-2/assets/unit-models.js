// Shared Canvas models: game and local modeling workbench use this same source.
function drawWorkbenchSpecialSquad(ctx, cx, cy, s, facing, role, factionKey = 'soviet') {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s / 15, s / 15);
    if (facing === 'down') ctx.rotate(Math.PI);
    const missile = role === 'konkurs', soviet = factionKey === 'soviet';
    ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(0, 10, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
    function soldier(x, y, scout) {
        ctx.save(); ctx.translate(x, y);
        ctx.strokeStyle = '#253428'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-1, 4); ctx.lineTo(-4, 9); ctx.moveTo(1, 4); ctx.lineTo(6, 6); ctx.stroke();
        const cloth = ctx.createLinearGradient(-4, 0, 4, 0); cloth.addColorStop(0, '#2e4030'); cloth.addColorStop(.4, soviet ? '#7b8558' : '#637950'); cloth.addColorStop(1, '#364b35');
        ctx.fillStyle = cloth; ctx.beginPath(); ctx.roundRect(-4, -3, 8, 9, 2); ctx.fill();
        ctx.fillStyle = '#b3a37a'; ctx.fillRect(-3, -1, 2, 1); ctx.fillRect(1, 2, 2, 1);
        ctx.fillStyle = '#3f543b'; ctx.fillRect(-3, 3, 2, 2); ctx.fillRect(1, 3, 2, 2);
        ctx.fillStyle = '#bd9570'; ctx.beginPath(); ctx.arc(0, -5, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#475c3d'; ctx.beginPath(); ctx.ellipse(0, -6, 3.1, scout ? 2 : 2.8, 0, Math.PI, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#b0b58c'; ctx.lineWidth = .65; ctx.beginPath(); ctx.moveTo(-2, -6.5); ctx.lineTo(1, -7.4); ctx.stroke();
        if (scout) {
            ctx.fillStyle = '#39482f'; ctx.beginPath(); ctx.roundRect(-6, 0, 3, 7, 1); ctx.fill();
            ctx.strokeStyle = '#151e1a'; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.moveTo(4, 3); ctx.lineTo(5, -10); ctx.stroke();
            ctx.fillStyle = '#1a241e'; ctx.fillRect(4, -14, 2, 4);
            ctx.fillStyle = '#875e3b'; ctx.fillRect(3.5, -5, 2, 3);
            ctx.strokeStyle = '#1d2920'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(4, -1); ctx.quadraticCurveTo(1, 1, 2, 4); ctx.stroke();
        } else {
            ctx.strokeStyle = '#6f825d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(6, -3); ctx.stroke();
        }
        ctx.restore();
    }
    if (missile) {
        soldier(-11, 5, false); soldier(11, 7, false);
        // Ground-mounted launcher: tripod, elevating cradle and long sealed missile tube.
        ctx.strokeStyle = '#303d2c'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-7, 11); ctx.moveTo(0, 0); ctx.lineTo(7, 11); ctx.moveTo(0, 0); ctx.lineTo(0, -7); ctx.stroke();
        ctx.strokeStyle = '#b5b990'; ctx.lineWidth = .65; ctx.stroke();
        ctx.fillStyle = '#4c603c'; ctx.fillRect(-4, -3, 8, 5);
        const tube = ctx.createLinearGradient(-3, 0, 3, 0); tube.addColorStop(0, '#35492e'); tube.addColorStop(.45, '#9ba87a'); tube.addColorStop(1, '#4c633c');
        ctx.fillStyle = tube; ctx.beginPath(); ctx.roundRect(-3, -19, 6, 24, 1); ctx.fill();
        for (const y of [-17, -8, 2]) { ctx.fillStyle = '#35452b'; ctx.fillRect(-3.5, y, 7, 1.5); }
        ctx.fillStyle = '#b6bd91'; ctx.beginPath(); ctx.ellipse(0, -19, 3.3, 1.3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#263623'; ctx.beginPath(); ctx.ellipse(0, -19, 2.1, .7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3b4c31'; ctx.fillRect(-8, -8, 4, 6); ctx.fillStyle = '#9ec6bd'; ctx.fillRect(-7.5, -8, 3, 1.5);
        ctx.strokeStyle = '#252f22'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(-12, 1, -8, 6); ctx.stroke();
        ctx.fillStyle = '#667b46'; ctx.beginPath(); ctx.roundRect(15, -11, 4.5, 17, 1); ctx.fill();
        ctx.fillStyle = '#b4bc8a'; ctx.fillRect(15, -9, 4.5, 1); ctx.fillRect(15, 3, 4.5, 1);
    } else {
        soldier(-11, 4, true); soldier(1, -4, true); soldier(11, 6, true);
        // Forward scout binoculars and radio whip distinguish the infiltration squad.
        ctx.fillStyle = '#18241e'; ctx.fillRect(-3, -8, 2.5, 3); ctx.fillRect(1, -8, 2.5, 3);
        ctx.fillStyle = '#92b8ac'; ctx.fillRect(-2.5, -8, 1.5, .7); ctx.fillRect(1.5, -8, 1.5, .7);
        ctx.strokeStyle = '#1e2d23'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(7, 6); ctx.lineTo(7, -8); ctx.stroke();
    }
    ctx.restore();
}

function drawWorkbenchInfantry(ctx, cx, cy, s, facing, role, palette = {}, factionKey = 'nato') {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s / 15, s / 15);
    const trench = role === 'trench', flame = role === 'flamethrower';
    const soviet = factionKey === 'soviet';
    const cloth = soviet ? '#8b9060' : '#526c4b', dark = soviet ? '#4c5637' : '#2c4034';
    ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(0, 12, 19, 5, 0, 0, Math.PI * 2); ctx.fill();
    if (facing === 'down') ctx.rotate(Math.PI);
    if (trench) {
        ctx.fillStyle = '#302b22'; ctx.beginPath(); ctx.ellipse(0, 5, 19, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#726448'; ctx.lineWidth = 1;
        for (let x = -15; x <= 15; x += 5) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 13); ctx.stroke(); }
    }
    const positions = trench ? [[-10, 3], [0, -1], [10, 3]] : flame ? [[-7, 1], [10, 4]] : [[-11, 6], [0, -7], [11, 4]];
    for (const [x, y] of positions) {
        ctx.save(); ctx.translate(x, y);
        if (!trench && !flame) ctx.rotate(x < 0 ? -.22 : .22);
        if (!trench) {
            ctx.strokeStyle = '#242e24'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(-1.6, 4); ctx.lineTo(flame ? -3 : -5, 11); ctx.moveTo(1.6, 4); ctx.lineTo(flame ? 4 : 6, flame ? 9 : 7); ctx.stroke();
            ctx.fillStyle = '#171e1b'; ctx.fillRect(-4, 10, 3, 2); ctx.fillRect(3, 8, 3, 2);
        }
        const uniform = ctx.createLinearGradient(-4, 0, 4, 0); uniform.addColorStop(0, dark); uniform.addColorStop(.45, cloth); uniform.addColorStop(1, dark);
        ctx.fillStyle = uniform; ctx.beginPath(); ctx.roundRect(-3.5, -2, 7, trench ? 6 : 9, 1.8); ctx.fill();
        if (!soviet) {
            ctx.fillStyle = '#927f54'; ctx.fillRect(-2.5, -1, 2, 1.5); ctx.fillRect(1, 2, 2, 1.5);
            ctx.fillStyle = '#24372c'; ctx.fillRect(0, 0, 2, 2);
        }
        ctx.strokeStyle = '#a9ad81'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-2, -1); ctx.lineTo(1, 5); ctx.moveTo(2, -1); ctx.lineTo(-1, 5); ctx.stroke();
        ctx.fillStyle = '#4d5637'; ctx.fillRect(-3, 3, 2, 2.5); ctx.fillRect(1, 3, 2, 2.5);
        ctx.fillStyle = '#bd956f'; ctx.beginPath(); ctx.arc(0, -4, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(0, -5, soviet ? 2.8 : 3.5, soviet ? 3.1 : 2.4, 0, Math.PI, Math.PI * 2); ctx.fill();
        if (!soviet) { ctx.strokeStyle = '#a3ad7b'; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(-2.5, -5); ctx.lineTo(1, -7); ctx.moveTo(-1, -7); ctx.lineTo(2.5, -5); ctx.stroke(); }
        ctx.strokeStyle = '#a2b08b'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-2.2, -5.8); ctx.quadraticCurveTo(0, -7, 2, -5.8); ctx.stroke();
        ctx.strokeStyle = cloth; ctx.lineWidth = 2.3; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-4, -3); ctx.moveTo(3, 0); ctx.lineTo(5, -4); ctx.stroke();
        if (flame && x < 0) {
            // Twin backpack cylinders, pressure regulator and visible hose loop.
            for (const ox of [-8, -3.5]) { ctx.fillStyle = soviet ? '#677542' : '#a29155'; ctx.beginPath(); ctx.roundRect(ox, -1, 4, 12, soviet ? 2 : 1.6); ctx.fill(); ctx.strokeStyle = '#d5ca99'; ctx.lineWidth = .8; ctx.stroke(); ctx.fillStyle = '#39402e'; ctx.fillRect(ox, 2, 4, 1.5); ctx.fillRect(ox, 7, 4, 1.5); }
            ctx.fillStyle = '#b29a60'; ctx.fillRect(-6, -3, 5, 2);
            ctx.strokeStyle = '#181f1b'; ctx.lineWidth = 2.3; ctx.beginPath(); ctx.moveTo(-5, 10); ctx.bezierCurveTo(-11, 16, 12, 16, 6, 0); ctx.stroke();
            ctx.strokeStyle = '#252c27'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(5, 3); ctx.lineTo(6, -13); ctx.stroke();
            ctx.strokeStyle = '#a6aa91'; ctx.lineWidth = .65; ctx.beginPath(); ctx.moveTo(5.4, 1); ctx.lineTo(6.3, -9); ctx.stroke();
            ctx.fillStyle = '#bb8750'; ctx.fillRect(4, -15, 4, 3);
            ctx.fillStyle = '#e7bd69'; ctx.fillRect(4.8, -15, 2.4, 1);
        } else {
            // Long support gun for trench troops; compact assault weapons for shock troops.
            ctx.strokeStyle = '#1d2420'; ctx.lineWidth = trench ? 1.8 : 2; ctx.beginPath(); ctx.moveTo(4, 4); ctx.lineTo(5, trench ? -13 : -9); ctx.stroke();
            ctx.fillStyle = soviet ? '#9a6239' : '#303a32'; ctx.fillRect(3.5, 2, 2, 3); ctx.fillRect(4, -6, 2, 3);
            ctx.fillStyle = '#364333'; ctx.fillRect(3, -2, 3, 2); ctx.fillStyle = '#161e1a'; ctx.fillRect(3, 0, 1.5, 3);
            if (trench) { ctx.strokeStyle = '#91977b'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(5, -9); ctx.lineTo(2, -6); ctx.moveTo(5, -9); ctx.lineTo(8, -6); ctx.stroke(); }
            if (!trench && !flame) {
                // Broad vest, curved magazine and side grenades distinguish assault troops.
                ctx.fillStyle = '#303d30'; ctx.fillRect(-2.8, -1, 5.6, 5);
                ctx.fillStyle = '#a4ab79'; for (const px of [-2, 0, 2]) ctx.fillRect(px - .6, 0, 1.2, 2.5);
                ctx.strokeStyle = '#151e18'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, -1); if (soviet) ctx.quadraticCurveTo(1, 1, 2, 4); else ctx.lineTo(3.5, 3); ctx.stroke();
                ctx.fillStyle = '#949c59'; ctx.beginPath(); ctx.ellipse(-4, 3, 1.3, 2, -.3, 0, Math.PI * 2); ctx.fill();
            }
        }
        ctx.restore();
    }
    if (trench) {
        // Central belt-fed emplacement gives trench troops a wide, stationary silhouette.
        ctx.strokeStyle = '#1b241e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, -17); ctx.stroke();
        ctx.fillStyle = '#526149'; ctx.fillRect(-3, -6, 6, 8);
        ctx.fillStyle = '#343d2b'; ctx.fillRect(4, 0, 5, 4);
        ctx.strokeStyle = '#d1b16a'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(2, -2); ctx.quadraticCurveTo(7, -4, 7, 1); ctx.stroke();
        ctx.strokeStyle = '#8c9977'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(-5, -5); ctx.moveTo(0, -10); ctx.lineTo(5, -5); ctx.stroke();
        // Foreground cover hides the lower body and makes the entrenched pose readable.
        for (let row = 0; row < 2; row++) for (let i = 0; i < 5; i++) {
            const x = -19 + i * 8 + (row ? 3 : 0), y = 5 + row * 4;
            const bag = ctx.createLinearGradient(0, y, 0, y + 5); bag.addColorStop(0, '#b8a57a'); bag.addColorStop(1, '#756443');
            ctx.fillStyle = bag; ctx.beginPath(); ctx.roundRect(x, y, 8, 5, 1.6); ctx.fill(); ctx.strokeStyle = '#5d5139'; ctx.lineWidth = .55; ctx.stroke();
            ctx.strokeStyle = '#d1bd91'; ctx.beginPath(); ctx.moveTo(x + 2, y + 1); ctx.lineTo(x + 6, y + 1); ctx.stroke();
        }
    }
    ctx.restore();
}

function drawWorkbenchHeadquarters(ctx, cx, cy, s, factionKey = 'nato') {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s / 22, s / 22);
    const soviet = factionKey === 'soviet';
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(1, 12, 23, 10, 0, 0, Math.PI * 2); ctx.fill();
    // Canvas command shelter with raised ridge and sloped fabric panels.
    ctx.fillStyle = soviet ? '#5b6644' : '#697055'; ctx.fillRect(-16, -5, 32, 20);
    ctx.strokeStyle = '#283729'; ctx.lineWidth = .8; ctx.strokeRect(-16, -5, 32, 20);
    ctx.fillStyle = soviet ? '#859063' : '#9a9c75'; ctx.beginPath(); ctx.moveTo(-19, -5); ctx.lineTo(0, -16); ctx.lineTo(19, -5); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4b593e'; ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(19, -5); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c4c4a2'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 0); ctx.moveTo(-10, -10); ctx.lineTo(-9, -3); ctx.moveTo(10, -10); ctx.lineTo(9, -3); ctx.stroke();
    ctx.fillStyle = '#1c2921'; ctx.fillRect(-4, 4, 8, 11); ctx.fillStyle = '#879370'; ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(0, 6); ctx.lineTo(-4, 15); ctx.closePath(); ctx.fill();
    for (const x of [-12, 8]) { ctx.fillStyle = '#283e37'; ctx.fillRect(x, 3, 5, 4); ctx.strokeStyle = '#b5ba91'; ctx.strokeRect(x, 3, 5, 4); }
    // Field radio mast with guy wires, separate power unit and cable.
    ctx.strokeStyle = '#b3b8a0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-20, 7); ctx.lineTo(-20, -21); ctx.moveTo(-25, -16); ctx.lineTo(-15, -16); ctx.moveTo(-24, -12); ctx.lineTo(-16, -12); ctx.stroke();
    ctx.strokeStyle = '#798475'; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(-20, -17); ctx.lineTo(-25, 12); ctx.moveTo(-20, -17); ctx.lineTo(-11, 12); ctx.stroke();
    ctx.fillStyle = '#374434'; ctx.fillRect(17, 5, 7, 8); ctx.strokeStyle = '#94a080'; ctx.strokeRect(17, 5, 7, 8);
    ctx.fillStyle = '#161f1a'; for(let y=7;y<12;y+=2)ctx.fillRect(18,y,5,.7);
    ctx.strokeStyle = '#17251c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(17, 12); ctx.quadraticCurveTo(13, 18, 7, 13); ctx.stroke();
    for(let i=0;i<6;i++){const x=-23+i*8;ctx.fillStyle='#aa9c73';ctx.beginPath();ctx.roundRect(x,17,8,4,1.5);ctx.fill();ctx.strokeStyle='#6b6147';ctx.lineWidth=.6;ctx.stroke();}
    ctx.fillStyle='#685f42';ctx.fillRect(-23,11,7,5);ctx.strokeStyle='#c1ae7f';ctx.strokeRect(-23,11,7,5);
    ctx.fillStyle=soviet?'#963f35':'#42638c';ctx.fillRect(7,-2,7,3);
    ctx.fillStyle='#ddd5b2';ctx.font='bold 3px sans-serif';ctx.textAlign='center';ctx.fillText('HQ',10.5,.4);
    ctx.restore();
}

function drawWorkbenchTank(ctx, cx, cy, s, facing, model, turretAngle = 0) {
    const light = model === 'T92', abrams = model === 'M1';
    const nominal = light ? 20 : abrams ? 24 : 21;
    const width = light ? 12 : 14, length = light ? 15 : 19;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s / nominal, s / nominal);
    if (facing === 'down') ctx.rotate(Math.PI);
    const base = abrams ? '#938464' : light ? '#7b8054' : '#63734f';
    const pale = abrams ? '#c8b68d' : '#a8b28b';
    function plate(points, color) { ctx.fillStyle = color; ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.closePath(); ctx.fill(); ctx.strokeStyle='#30372c'; ctx.lineWidth=.65; ctx.stroke(); }
    function hatch(x,y,r) { ctx.fillStyle=base; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); ctx.strokeStyle=pale; ctx.lineWidth=.6; ctx.stroke(); ctx.fillStyle='#29352b'; ctx.fillRect(x-r*.5,y-1,r,1.5); }
    ctx.fillStyle='rgba(0,0,0,.38)'; ctx.beginPath(); ctx.ellipse(2,3,width+6,length+2,0,0,Math.PI*2); ctx.fill();
    for(const side of [-1,1]) {
        const x=side*(width+2);
        ctx.fillStyle='#171e1b'; ctx.beginPath(); ctx.roundRect(x-3,-length,6,length*2,2); ctx.fill();
        for(let y=-length+1;y<length;y+=2.5) {ctx.fillStyle='#606459';ctx.fillRect(x-2.7,y,5.4,.7);}
        const wheels=light?4:abrams?7:6;
        for(let i=0;i<wheels;i++){const y=-length+4+i*(length*2-8)/(wheels-1);ctx.fillStyle='#404b37';ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();ctx.fillStyle=pale;ctx.beginPath();ctx.arc(x,y,.65,0,Math.PI*2);ctx.fill();}
    }
    const hull=ctx.createLinearGradient(-width,0,width,0);hull.addColorStop(0,'#35422f');hull.addColorStop(.35,base);hull.addColorStop(.55,pale);hull.addColorStop(1,base);
    plate([[-width,-length+4],[-width+4,-length],[width-4,-length],[width,-length+4],[width,length],[-width,length]],hull);
    plate([[-width+1,-length+4],[width-1,-length+4],[width-2,-length+10],[-width+2,-length+10]],base);
    ctx.strokeStyle=pale;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(-width+2,-length+4);ctx.lineTo(width-2,-length+4);ctx.stroke();
    for(const x of [-width+3,width-3]){ctx.fillStyle='#c7d1b9';ctx.fillRect(x-1,-length+3,2,1.5);ctx.fillStyle='#303c2b';ctx.fillRect(x-2,-length+5,4,2);}
    ctx.fillStyle='#253329';ctx.fillRect(-width+3,length-8,(width-3)*2,6);
    for(let x=-width+4;x<width-3;x+=2){ctx.fillStyle='#879274';ctx.fillRect(x,length-7,.7,4);}
    if(abrams)for(const sign of [-1,1])for(let y=-length+3;y<length;y+=6){ctx.fillStyle='#8b8063';ctx.fillRect(sign*width-2,y,4,5);ctx.strokeStyle='#c6b18a';ctx.strokeRect(sign*width-2,y,4,5);}
    ctx.save();ctx.rotate(turretAngle);
    ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(1,3,11,12,0,0,Math.PI*2);ctx.fill();
    if(abrams){
        plate([[-11,-7],[-6,-12],[6,-12],[11,-7],[12,8],[7,12],[-7,12],[-12,8]],base);
        plate([[-11,-7],[-6,-12],[-2,-8],[-7,-2]],pale);
        plate([[11,-7],[6,-12],[2,-8],[7,-2]],'#6d684f');
        ctx.fillStyle='#6d674e';ctx.fillRect(-8,8,16,5);ctx.strokeStyle=pale;ctx.strokeRect(-8,8,16,5);
        for(let x=-7;x<=7;x+=3){ctx.beginPath();ctx.moveTo(x,9);ctx.lineTo(x,12);ctx.stroke();}
    }else if(light){
        plate([[-8,-5],[-5,-9],[5,-9],[8,-5],[7,7],[-7,7]],base);
        // T92's low turret and two distinct auxiliary cupolas.
        hatch(-7,1,3.2);hatch(7,1,3.2);
        for(const x of [-7,7]){ctx.fillStyle='#202a24';ctx.fillRect(x-.6,-5,1.2,7);}
    }else{
        const cast=ctx.createRadialGradient(-4,-6,1,0,1,12);cast.addColorStop(0,pale);cast.addColorStop(.5,base);cast.addColorStop(1,'#35432d');
        ctx.fillStyle=cast;ctx.beginPath();ctx.ellipse(0,1,10,12,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#34432f';ctx.lineWidth=.8;ctx.stroke();
        hatch(5,4,3.3);ctx.fillStyle='#1c2921';ctx.fillRect(4.4,-3,1.2,8);
        for(const x of [-10,10]){ctx.fillStyle='#45533b';ctx.fillRect(x-1,-2,2,6);}
    }
    const gunLength=light?24:abrams?32:29;
    ctx.fillStyle='#374333';ctx.fillRect(-3,-10,6,6);
    const barrel=ctx.createLinearGradient(-2,0,2,0);barrel.addColorStop(0,'#2e392b');barrel.addColorStop(.4,pale);barrel.addColorStop(1,base);
    ctx.fillStyle=barrel;ctx.fillRect(light?-1.2:-1.7,-gunLength,light?2.4:3.4,gunLength-7);
    if(!light){ctx.fillStyle=base;ctx.fillRect(-2.5,-20,5,4);ctx.strokeStyle=pale;ctx.lineWidth=.6;ctx.strokeRect(-2.5,-20,5,4);}
    if(light){ctx.fillStyle='#444f3b';ctx.fillRect(-2.6,-gunLength,5.2,3);ctx.fillStyle='#151d17';ctx.fillRect(-1.8,-gunLength+.6,3.6,.8);}
    hatch(light?0:-4,4,light?2:2.8);
    ctx.strokeStyle='#1b2821';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(8,7);ctx.lineTo(11,20);ctx.stroke();
    if(abrams){ctx.fillStyle='#202b23';ctx.fillRect(4,-1,1.3,10);ctx.fillRect(2,6,5,2);}
    ctx.restore();ctx.restore();
}

// Reference-matched two-man squads: straight torsos, simple faces and two arms.
function drawWW2NationalInfantry(ctx,cx,cy,size,type,facing){
 if(type==='ww2_su_cavalry')return drawWW2SovietCavalry(ctx,cx,cy,size,facing);
 const ss=type==='ww2_de_ss',storm=type==='ww2_de_storm',mg=type==='ww2_de_mg42',guards=type==='ww2_su_guards'||type==='ww2_su_ppsh',mountain=type==='ww2_su_mountain',sov=type.startsWith('ww2_su_'),dp=type==='ww2_su_dp28',ptrd=type==='ww2_su_ptrd',rocket=type==='ww2_de_at',engineer=type==='ww2_de_pioneer'||type==='ww2_su_sapper',volks=type==='ww2_de_volkssturm',grenadier=type==='ww2_de_volksgrenadier',mosin=type==='ww2_su_mosin',nkvd=type==='ww2_su_nkvd';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/26,size/26);if(facing==='left')ctx.scale(-1,1);
 const ink='#28392f',uniform=volks?'#95876b':grenadier?'#7e8877':ss?'#59625c':storm?'#87917a':sov?'#9a9470':'#7e8a74',shade=ss?'#35413c':sov?'#717353':'#5a6954',light=ss?'#aeb9ab':'#d0cfac',skin='#c9ae83',leather='#8b7651';
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 function soldier(x,y,k,assistant){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  oval(1,31,15,3,'#0b1d1844');
  if(volks){box(-10,6,20,15,'#7d725a');line(0,9,0,20,'#bcb18e',.8);box(-10,15,6,5,'#69634c');box(4,15,6,5,'#69634c');}
  if(mountain){box(-11,-6,22,26,'#646f50');box(-12,-9,24,5,'#a7a681');line(-9,-8,-9,17,leather,1.5);line(9,-8,9,17,leather,1.5);line(13,-2,16,27,'#9a9f8b',1.6);line(13,26,18,25,ink,1.6);}
  // Rectangular legs, boots and torso, as in the supplied reference.
  for(const x of [-8,2]){box(x,14,6,16,shade);line(x+1,15,x+1,28,light,.7);box(x-1,29,8,4,'#28392f');}
  box(-10,-8,20,24,ink);box(-9,-7,18,22,uniform);box(-9,-7,2,22,shade);line(-7,-6,-7,13,light,.7);line(0,-3,0,13,shade,.8);
  box(-2,-12,4,5,skin);
  ctx.beginPath();ctx.moveTo(-7,-7);ctx.lineTo(0,-2);ctx.lineTo(-2,-8);ctx.closePath();ctx.fillStyle=shade;ctx.fill();
  ctx.beginPath();ctx.moveTo(7,-7);ctx.lineTo(0,-2);ctx.lineTo(2,-8);ctx.closePath();ctx.fill();line(-6,-7,0,-2,light,.8);line(6,-7,0,-2,light,.8);
  for(const x of [-9,5]){box(x,-8,4,2,shade);line(x,-8,x+4,-8,light,.5);}
  for(const y of [1,5,9])oval(0,y,.45,.45,'#bebc91');
  for(const x of [-7,2]){box(x,-3,5,7,shade);line(x,-3,x+5,-3,light,.9);line(x,2,x+5,2,light,.5);}
  line(-7,-6,6,14,'#b4ad86',2);line(6,-6,-6,14,'#b4ad86',2);line(-7,-6,-4,-1,light,.5);
  box(-10,13,20,3,leather);box(-2,13,4,3,'#c7b994');
  for(const x of [-12,7]){box(x,16,6,8,leather);line(x+1,17,x+5,17,'#b7b18b',.8);}oval(13,20,2.5,4,'#78855c');box(-15,20,8,10,'#8c8964');line(-14,22,-8,22,'#b5b48e',1);
  // Exactly one left arm and one right arm, with a hand at each cuff.
  line(-11,-5,-15,5,uniform,5);line(-15,5,-11,10,shade,4);line(11,-5,15,5,uniform,5);line(15,5,11,10,shade,4);line(-11,-5,-14,4,light,.6);line(11,-5,14,4,light,.6);oval(-11,11,2,2.5,skin);oval(11,11,2,2.5,skin);
  oval(0,-18,6,7,skin);line(-3,-19,-1,-19,ink,.8);line(1,-19,3,-19,ink,.8);line(-1,-13,1,-13,'#8c7657',.8);
  if(nkvd){oval(0,-29,8,2.7,'#526f48');box(-7,-28,14,5,'#668750');box(-7,-24,14,2,'#415c3b');box(-6,-22,12,1.5,'#263e30');oval(0,-25,1,1,'#c4b37e');}
  else if(ss){oval(0,-29,8.5,3,'#4c5851');box(-8,-29,16,6,'#2e4038');box(-8,-25,16,1.5,'#c0c7b7');box(-7,-23,14,2,'#1d3028');oval(0,-26.5,1.3,1.3,'#ccd1bd');line(-7,-24,7,-24,'#c1c7b5',.6);}
  else if(volks||mosin){box(-7,-28,14,6,volks?'#78745b':'#7d8461');box(-8,-23,16,2,shade);line(-5,-27,5,-27,light,.7);}
  else if(mountain){box(-6,-28,12,6,'#7c8060');box(-8,-23,16,2,'#485d42');line(-5,-27,5,-27,light,.7);}
  else{oval(0,-27,8,5,'#6c7b5e');oval(-1,-28,6.5,4,'#89957a');box(-8,-24,16,1.5,'#435b42');line(-6,-23,6,-23,light,.6);}
  if(volks){box(-15,2,4,4,'#9f9e83');box(-15,3,4,.7,'#d0c4a2');}
  if(grenadier){for(const x of [-9,5]){box(x,0,4,10,leather);for(const y of [2,5,8])line(x+.5,y,x+3.5,y,light,.6);}line(10,13,10,23,'#ad986c',1.5);oval(10,23,1.8,2,'#4f654c');}
  if(mosin){box(8,13,8,8,'#7e6748');line(9,15,15,15,light,.6);}
  if(guards||storm){for(const x of [-8,4]){box(x,-1,4,10,leather);for(let y=0;y<8;y+=3)line(x+.5,y,x+3.5,y,light,.5);}}
  if(mountain){box(-12,9,4,7,'#7b7c56');line(13,5,18,3,'#6c7863',1);}
  // The second man carries supporting equipment, with the same clean silhouette.
  if(engineer){line(-12,25,15,-24,'#9c8054',2.5);box(11,-31,8,10,'#536b53');line(12,-29,17,-29,light,.8);box(-18,18,12,10,'#77815a');line(-17,20,-7,20,light,.8);if(!assistant){box(6,14,12,9,'#9a8660');for(const x of [8,12,16])line(x,15,x,22,'#c2b58c',.7);}}
  else if(rocket&&!assistant){ctx.save();ctx.translate(4,0);ctx.rotate(.42);
   box(-3,-35,6,57,'#304538');box(-2,-34,4,54,'#798b62');line(-1,-32,-1,18,'#bec59a',.8);oval(0,-35,3.6,2.2,ink);oval(0,22,4,2.2,ink);oval(0,-35,2,1,'#101f18');
   box(-10,-13,20,17,'#314839');box(-9,-12,18,15,'#89996e');line(-8,-11,8,-11,light,.7);box(-6,-9,6,6,'#2e4637');box(-5,-8,4,4,'#b0c5af');
   for(const x of [-8,8])for(const y of [-10,1])oval(x,y,.7,.7,'#d2cc9c');box(-2,4,3,7,ink);line(3,-4,7,-4,ink,1.1);line(7,-4,7,-10,ink,1);ctx.restore();}

  else if(ptrd&&!assistant){line(-5,25,15,-43,ink,2.2);line(-5,25,0,9,'#987750',4);line(12,-33,8,-21,ink,1.2);line(12,-33,19,-24,ink,1.2);box(11,-35,4,2,'#a7b29b');}
  else if(dp&&!assistant){line(-6,25,14,-34,ink,3);line(-6,25,-1,10,'#98774e',4);oval(5,-9,7,2.6,'#344a39');oval(5,-9.5,5.3,1.7,'#7b8d6b');line(13,-30,9,-20,ink,1.1);line(13,-30,20,-23,ink,1.1);}
  else if(mg&&!assistant){ctx.save();ctx.translate(2,4);ctx.rotate(.4);box(-2,-31,4,39,'#304438');for(let y=-29;y<-12;y+=3)box(-1,y,2,1.5,'#182d24');box(-4,-6,8,12,'#4c6150');box(-3,6,6,13,'#8b704d');line(-2,-14,-7,-4,ink,1.4);line(2,-14,7,-4,ink,1.4);for(let i=0;i<6;i++)box(4+i*1.1,-3+i*.6,1,2.7,'#c0ad76');ctx.restore();}
  else if(storm){ctx.save();ctx.translate(0,4);ctx.rotate(.38);box(-2,-21,4,25,'#344b3b');box(-3,-10,6,10,'#4b6250');line(-1,-20,-1,-11,'#acb6a0',.6);box(-1,3,3,12,'#304839');line(-2,0,-5,7,ink,1.8);line(-3,6,-1,8,ink,1);line(-2,1,-9,10,'#6b7c61',1.3);line(-9,10,-5,16,'#6b7c61',1.3);box(-2,-22,4,2,ink);ctx.restore();}
  else if(guards&&!assistant){ctx.save();ctx.translate(1,3);ctx.rotate(.42);box(-2,-21,4,27,'#344a3b');for(let y=-19;y<-6;y+=3)box(-1,y,2,1,'#182f25');box(-3,3,6,14,'#8b6f49');oval(1,2,4.5,4.5,'#2b4135');oval(1,2,3,3,'#64715c');line(-1,-20,-1,-7,'#9aa58c',.5);ctx.restore();}
  else{line(-7,23,14,-32,'#afac8b',1.4);line(-7,23,12,-27,leather,4);line(9,-20,14,-32,ink,3);box(-3,4,5,7,'#344b3a');if(ss&&assistant){line(12,-22,17,-28,ink,1.5);line(12,-22,10,-28,ink,1.5);}}
  if(mg&&assistant){box(10,15,8,11,'#647653');line(11,17,17,17,'#aab28b',.7);line(11,-3,16,3,leather,1.2);}
  if(dp&&assistant){for(const y of [14,19,24])oval(14,y,4,1.5,'#667954');}
  if((rocket||ptrd)&&assistant){box(9,14,11,14,'#6d7e57');for(const x of [11,16]){line(x,16,x,26,'#c3bc8c',2);if(rocket){oval(x,15,1.6,3,'#a99d6c');line(x,24,x-1,27,'#7a855b',.7);}}}
  ctx.restore();
 }
 soldier(-11,-3,.94,false);soldier(15,6,.76,true);ctx.restore();
}

function drawWW2SovietCavalry(ctx,cx,cy,size,facing){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/27,size/27);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const ink='#29392e',leather='#665037',metal='#b2b89e';
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke();};
 const oval=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const poly=(points,c)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();};
 function mounted(x,y,k,bay){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  const coat=bay?'#865c3e':'#ac9571',shade=bay?'#503f2d':'#7c6c51',shine=bay?'#ad8057':'#cabc91';
  oval(1,6,14,30,'#0b211849');
  // Four legs visible along the flanks in a strictly overhead projection.
  for(const side of [-1,1]){
   line(side*7,-8,side*11,-11,shade,3.2);line(side*11,-11,side*12,-16,coat,2.3);rect(side*12-1.6,-18,3.2,4,ink);
   line(side*8,13,side*12,17,shade,3.2);line(side*12,17,side*11,22,coat,2.3);rect(side*11-1.6,21,3.2,4,ink);
  }
  ctx.beginPath();ctx.moveTo(-2,19);ctx.bezierCurveTo(-4,25,4,29,1,36);ctx.lineTo(4,34);ctx.bezierCurveTo(6,28,1,24,2,19);ctx.closePath();ctx.fillStyle='#3f402c';ctx.fill();
  ctx.beginPath();ctx.moveTo(0,-17);ctx.bezierCurveTo(-11,-17,-11,-4,-10,5);ctx.bezierCurveTo(-13,22,-6,25,0,25);ctx.bezierCurveTo(7,25,13,21,10,5);ctx.bezierCurveTo(11,-4,10,-17,0,-17);ctx.closePath();ctx.fillStyle=shade;ctx.fill();
  oval(-.7,4,8.8,19,coat);oval(-1,15,8.2,8,coat);oval(0,-8,8,8,coat);oval(-3,6,2.5,12,shine);line(0,15,0,22,'#bb9566',.8);
  ctx.beginPath();ctx.moveTo(-5,-10);ctx.bezierCurveTo(-5,-17,-4,-22,-4,-26);ctx.lineTo(4,-26);ctx.bezierCurveTo(4,-19,5,-16,5,-10);ctx.closePath();ctx.fillStyle=coat;ctx.fill();
  line(-3,-13,-3,-25,'#41432d',2);line(-1,-15,-1,-24,shine,.7);
  // Ears and muzzle point toward the top of the tile.
  poly([[-4,-29],[-5,-38],[-2,-35],[-1,-30]],shade);poly([[1,-30],[3,-37],[5,-38],[4,-29]],shade);
  oval(0,-28,5,7,coat);oval(0,-33,3.2,3.8,shade);line(0,-30,0,-35,'#d1c29b',1.5);oval(-3.5,-28,.7,.8,ink);oval(3.5,-28,.7,.8,ink);oval(-1.2,-35,.4,.5,'#24342a');oval(1.2,-35,.4,.5,'#24342a');
  line(-4,-30,4,-30,leather,1);line(-3,-33,3,-33,leather,1);line(-4,-29,-3,-24,leather,.8);line(4,-29,3,-24,leather,.8);oval(-4,-30,.7,.7,metal);oval(4,-30,.7,.7,metal);
  // Saddle blanket, pommel, bedroll and symmetrical saddlebags.
  rect(-9,-5,18,19,'#617651');line(-8,-4,8,-4,'#c4c69f',1);line(-8,13,8,13,'#b7bf94',.9);rect(-6,-3,12,14,'#493c2d');oval(0,-3,6.8,2,'#ad8c60');line(-8,9,8,9,leather,1);
  for(const side of [-1,1]){rect(side<0?-12:7,9,5,9,'#777858');line(side<0?-11:8,11,side<0?-8:11,11,'#b4ad86',.7);line(side*8,9,side*10,18,leather,.9);}
  oval(0,17,7,2.5,'#a1a17a');line(-4,15,-4,19,leather,.8);line(4,15,4,19,leather,.8);
  // The rider is seen from above: shoulders and cap crown, no portrait face.
  rect(-5.5,-6,11,15,ink);rect(-4.5,-5,9,13,'#a6aa7c');line(-3.5,-4,-3.5,6,'#d2d0a8',.7);line(-3,-4,3,7,'#d0c29a',1.2);line(3,-4,-3,7,'#bfb68c',1.1);rect(-5,6,10,2,leather);rect(-1,6,2,2,'#c5bf9a');
  for(const side of [-1,1]){line(side*4,7,side*7,12,'#6d7b55',3.4);line(side*7,12,side*8,19,'#6d7b55',2.8);rect(side<0?-10:6,18,4,5,'#293c2e');oval(side*8,23,2.6,1.4,metal);}
  line(-5,-4,-8,-10,'#8b9468',3);line(-8,-10,-5,-15,'#9da074',2.5);line(5,-4,8,-10,'#8b9468',3);line(8,-10,5,-15,'#9da074',2.5);oval(-5,-15,1.4,1.7,'#c8ac83');oval(5,-15,1.4,1.7,'#c8ac83');
  ctx.beginPath();ctx.moveTo(-5,-15);ctx.quadraticCurveTo(-8,-21,-4,-30);ctx.moveTo(5,-15);ctx.quadraticCurveTo(8,-21,4,-30);ctx.strokeStyle='#c2ae7f';ctx.lineWidth=.65;ctx.stroke();
  oval(0,-8,3.4,2.6,'#c8ad84');oval(0,-10,4.8,4,'#78865c');oval(-.4,-10.7,3.7,2.9,'#a2ab79');line(-4,-7,4,-7,'#435e42',1);rect(-.7,-11,1.4,1.4,'#a66c50');
  // Rifle secured alongside the saddle, not an extra limb.
  line(11,13,11,-9,'#97754c',2.2);line(11,-9,11,-18,'#334b38',1.3);rect(9.5,11,3,5,'#856343');line(10,-5,12,-5,'#acb697',.7);line(-10,5,-12,18,'#a3ac93',.8);
  ctx.restore();
 }
 mounted(0,1,1,true);ctx.restore();
}

function drawWW2LightTank(ctx,cx,cy,size,type,facing){
 if(type==='ww2_de_motorcycle')return drawWW2Motorcycle(ctx,cx,cy,size,facing);
 const pz1=type==='ww2_de_pz1',pz2=type==='ww2_de_pz2',t70=type==='ww2_su_t70',sov=!pz1&&!pz2;
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/26,size/26);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const ink='#28372e',base=sov?'#78825a':'#6e7770',hi=sov?'#b5ba85':'#a9b2a2',shade=sov?'#4a6041':'#475a4e',length=pz1?22:pz2?25:27,width=pz1?12:14;
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};const poly=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.8;ctx.stroke();};
 oval(1,4,width+9,length+5,'#0c241955');
 const wheels=pz1?4:pz2||t70?5:6;
 for(const side of [-1,1]){const x=side*(width+3);box(x-3,-length,6,length*2,'#203027');for(let y=-length+1;y<length;y+=2.4){box(x-2.5,y,5,1.3,'#8b9178');line(x-2.3,y,x+2.3,y,'#bdba98',.35);}for(let i=0;i<wheels;i++){const y=-length+5+i*(2*length-10)/(wheels-1);oval(x,y,2.2,2.4,shade);oval(x,y,.8,.8,hi);}}
 poly([[-width+2,-length],[width-2,-length],[width,-length+7],[width,length-3],[width-3,length],[-width+3,length],[-width,length-3],[-width,-length+7]],base);
 poly([[-width+2,-length],[width-2,-length],[width,-length+8],[-width,-length+8]],sov?'#9ba579':'#929d8a');line(-width+3,-length+2,width-3,-length+2,hi,.7);
 box(-width,-length+7,2,length*2-10,hi);box(width-2,-length+7,2,length*2-10,shade);
 box(-width+4,length-12,width*2-8,10,shade);for(let y=length-11;y<length-3;y+=2)line(-width+5,y,width-5,y,hi,.6);
 box(-9,-length+5,7,5,shade);line(-8,-length+4,-3,-length+4,ink,1.7);line(-8,-length+2,-3,-length+2,hi,.5);
 const tx=pz1?3:t70?4:0,ty=pz1?-4:pz2?-5:-3;
 ctx.save();ctx.translate(tx,ty);oval(0,0,pz1?8:11,pz1?8:11,ink);
 if(sov){poly([[-7,-11],[6,-11],[10,-5],[8,9],[-6,11],[-10,4],[-10,-5]],base);line(-7,-10,5,-10,hi,.9);line(-9,-5,-8,3,hi,.8);}else{poly([[-7,-9],[6,-9],[9,-4],[7,7],[-6,8],[-9,2],[-9,-4]],base);line(-6,-8,5,-8,hi,.8);}
 oval(2,1,4,4,shade);oval(1.5,.5,3.3,3.3,base);line(-1,0,4,0,hi,.6);box(1,-3,2,1,'#284538');
 if(pz1){box(-5,-11,10,4,shade);for(const x of [-2.5,2.5]){box(x-.65,-23,1.3,13,ink);box(x-1,-23,2,1.3,'#89977d');}}
 else{const gun=pz2?24:32;box(-3,-13,6,7,shade);box(-1.2,-gun,2.4,gun-10,base);line(-.6,-gun+1,-.6,-13,hi,.6);box(-1.6,-gun,3.2,1.5,ink);line(4,-11,4,pz2?-21:-19,ink,1.1);}
 for(const [x,y]of [[-6,-5],[5,-5],[-5,5],[5,5]])oval(x,y,.6,.6,hi);
 if(sov){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?1.1:2.5,x=-3+Math.cos(a)*r,y=5+Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fillStyle='#a55b48';ctx.fill();}
 else{box(-7,1,4,1.3,'#d7d8bb');box(-5.7,-.3,1.3,4,'#d7d8bb');}
 ctx.restore();
 for(const x of [-width+3,width-5]){box(x,length-3,3,5,shade);line(x+.5,length-2,x+2,length-2,hi,.5);}
 box(width-3,3,3,10,'#8b7752');line(width-2,4,width-2,11,'#d0bb87',.7);line(-width+2,1,-width+3,length-4,'#c5baa0',.7);
 for(const y of [-length+4,length-5])for(const x of [-width+2,width-2]){oval(x,y,.7,.7,'#d3c596');}
 ctx.restore();
}

function drawWW2Motorcycle(ctx,cx,cy,size,facing){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 oval(2,5,24,28,'#10271e55');for(const [x,y]of [[-9,-24],[-9,21],[23,14]]){box(x-3,y-6,6,12,'#24362b');line(x,y-5,x,y+5,'#8f9c83',1);}
 line(-9,-24,-9,21,'#5c7059',4);line(-9,8,19,14,'#697b61',3);line(-9,-12,16,-8,'#697b61',2);box(-14,-14,10,9,'#798772');box(-14,10,10,9,'#465c46');oval(-9,-17,5,3,'#7f8e74');oval(-9,-21,3,2,'#ccc6a0');box(-14,-6,10,13,'#52654c');box(-12,7,6,10,'#273d2e');box(-20,9,7,11,'#8c7b52');box(-4,9,7,11,'#8c7b52');
 oval(14,4,9,21,'#334b3a');oval(14,2,8,19,'#869278');oval(14,-10,7,8,'#a4af8b');box(8,-5,12,14,'#2e4936');box(9,0,10,8,'#6b7b57');box(8,15,12,4,'#596c4c');
 function crew(x,y){box(x-5,y-4,10,15,'#8c9679');line(x-5,y,x-8,y+8,'#8c9679',3);line(x+5,y,x+8,y+8,'#8c9679',3);oval(x-8,y+8,1.6,1.6,'#c4aa80');oval(x+8,y+8,1.6,1.6,'#c4aa80');oval(x,y-7,4,4.5,'#c4aa80');oval(x,y-10,5,3,'#5d755a');box(x-5,y-9,10,1,'#344f3a');}
 crew(-9,-4);line(-18,-12,0,-12,'#b5b89a',1.4);crew(14,4);box(12,-20,3,18,'#344b39');box(11,-11,5,5,'#5a7050');for(let y=-20;y<-12;y+=2)box(13,y,1,1,'#102e20');box(19,6,4,5,'#8e8157');ctx.restore();
}
// Illustrated skill scenes, matching the detailed Cold War card art scale.
function drawWW2SkillIcon(ctx,kind,faction){
 ctx.save();const W=420,H=280,ink='#253a30',pale='#c6caaa',steel='#839779',dark='#425e47';
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const poly=(p,c)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();};
 const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,faction==='nato'?'#304649':'#37483e');sky.addColorStop(.65,'#192f30');sky.addColorStop(1,'#10251f');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 ctx.beginPath();ctx.rect(7,7,406,266);ctx.clip();
 function clouds(x,y,n){for(let i=0;i<n;i++)oval(x+i*7,y-i*7,9+i*2,5+i*1.5,'#a4b5a31b');}
 function cylinder(x,y,w,h){box(x,y,w,h,steel);oval(x+w/2,y+h,w/2,7,dark);box(x,y,w,h-2,steel);oval(x+w/2,y,w/2,7,pale);line(x+4,y+3,x+4,y+h-2,'#bdc4a0',1);line(x+w-4,y+3,x+w-4,y+h-2,'#4d6b4e',2);for(const py of [y+h*.35,y+h*.7]){ctx.beginPath();ctx.ellipse(x+w/2,py,w/2-1,5,0,0,Math.PI);ctx.strokeStyle='#b2bd96';ctx.lineWidth=1;ctx.stroke();}}
 function derrick(x,y,k){ctx.save();ctx.translate(x,y);ctx.scale(k,k);poly([[-18,0],[-6,-95],[6,-95],[18,0]],'#506f54');for(let i=0;i<5;i++){const py=-i*18,w=18-i*2.4;line(-w,py,w,py,pale,1.8);if(i<4){const nw=w-2.4;line(-w,py,nw,py-18,'#8da27a',1.2);line(w,py,-nw,py-18,'#8da27a',1.2);}}line(-18,0,-6,-95,pale,2);line(18,0,6,-95,pale,2);line(-7,-96,7,-96,'#d6d3b1',2);box(-22,-2,44,5,'#354f39');ctx.restore();}
 function tank(x,y,k,sov){ctx.save();ctx.translate(x,y);ctx.scale(k,k);oval(5,30,76,14,'#0d211a88');poly([[-61,8],[56,8],[68,18],[57,36],[-59,36],[-70,23]],'#263c2d');for(let i=0;i<7;i++){oval(-54+i*18,23,9,9,'#667c56');oval(-54+i*18,23,5.5,5.5,'#a5af83');oval(-54+i*18,23,2,2,'#405b3c');}line(-61,11,57,11,'#bcc39a',1.5);line(-57,34,56,34,'#82966e',1);for(let i=0;i<20;i++){const xx=-58+i*6;line(xx,10,xx+3,13,'#667d58',.8);line(xx,33,xx+3,36,'#6b825c',.8);}poly([[-57,4],[-37,-13],[39,-13],[62,5],[54,13],[-62,13]],'#81936d');poly([[-37,-13],[39,-13],[48,-4],[-45,-4]],'#bac29a');line(-46,-3,48,-3,'#d0d3ad',1);poly([[-20,-14],[-14,-35],[15,-36],[34,-21],[27,-10]],'#8e9f77');line(-12,-33,13,-34,'#d5d6ac',1);box(21,-26,12,8,'#607c57');box(31,-25,57,4,'#9cad86');line(33,-25,87,-25,'#e2dfb7',.8);box(86,-25,4,5,'#354f36');oval(-2,-35,8,2.6,'#bdc69e');box(-9,-40,15,5,'#5c7953');line(-8,-40,4,-40,'#acbb8e',.7);line(-28,-29,-31,-64,'#b6bd9d',.8);for(const xx of [-40,38]){box(xx,-1,8,6,'#687d50');line(xx,-1,xx+8,-1,pale,.8);}if(sov){poly([[0,-26],[2,-21],[7,-21],[3,-18],[5,-13],[0,-16],[-5,-13],[-3,-18],[-7,-21],[-2,-21]],'#ae6d57');}else{box(5,-25,10,3,'#d8d8b6');box(8,-28,3,10,'#d8d8b6');}ctx.restore();}
 if(kind==='oil'&&faction==='nato'){
  for(const [x,y]of [[50,115],[110,97],[265,121]]){box(x,y,36,55,'#364e42');for(let yy=y+7;yy<y+48;yy+=9)for(let xx=x+5;xx<x+30;xx+=9)box(xx,yy,4,3,'#829178');}
  for(const [x,y,h]of [[46,65,95],[77,43,118],[263,82,80]]){box(x,y,11,h,'#819579');box(x,y,3,h,'#c0c7a2');box(x-1,y-3,13,4,'#4c6c4d');clouds(x+5,y-6,6);}
  poly([[0,178],[420,162],[420,280],[0,280]],'#56654c');for(let i=0;i<10;i++)line(10+i*48,181,70+i*48,280,'#7c8a6466',.6);
  cylinder(112,88,26,90);cylinder(154,57,24,122);for(const y of [86,113,142]){box(103,y,84,4,'#b1b996');line(105,y,105,y+14,'#839c76',2);line(184,y,184,y+14,'#839c76',2);}for(let y=82;y<173;y+=6)line(144,y,151,y,'#d1cda6',1);line(145,80,145,176,'#8ca17c',1);
  cylinder(208,128,73,49);cylinder(300,143,64,36);line(179,172,201,172,'#c0c89e',5);line(199,172,199,151,'#c0c89e',5);line(282,171,298,171,'#c0c89e',5);oval(194,169,5,5,'#3f5c3d');line(190,169,198,169,pale,1);line(194,165,194,173,pale,1);
  for(const y of [230,245])line(25,y,390,y,'#263e2d',3);poly([[43,211],[321,205],[350,223],[53,231]],'#4e6a48');for(const x of [82,117,275,312]){oval(x,232,9,9,'#243d2b');oval(x,232,4,4,'#8f9f76');}box(68,187,255,28,'#859976');oval(68,201,12,14,'#576f4b');oval(323,201,12,14,'#b8c19b');for(const x of [91,287]){line(x,188,x,214,'#c5cbaa',3);}box(183,181,26,7,'#415f40');for(let y=187;y<217;y+=5)line(219,y,229,y,'#536f4a',1);line(221,185,221,220,'#536f4a',1);line(228,185,228,220,'#536f4a',1);
 }else if(kind==='oil'){
  poly([[0,121],[53,67],[98,109],[149,32],[203,99],[261,42],[322,113],[380,61],[420,100],[420,218],[0,218]],'#697967');poly([[119,64],[149,32],[177,66],[151,54]],'#c5ccaf');poly([[239,66],[261,42],[285,75],[262,62]],'#b9c3a5');poly([[0,181],[90,144],[168,170],[266,133],[420,174],[420,280],[0,280]],'#4d684b');
  for(const [x,y,k]of [[68,175,.8],[179,189,1.3],[301,177,1]])derrick(x,y,k);for(let i=0;i<6;i++)line(0,199+i*8,420,190+i*11,'#7a8d5d66',.8);
  cylinder(325,183,57,38);line(204,211,324,211,'#b1bc91',5);line(207,211,207,185,'#b1bc91',5);box(215,222,66,15,'#70845a');box(213,237,70,4,'#374f38');line(240,221,240,196,'#c6c99d',3);line(224,196,274,183,'#b9c397',5);poly([[267,177],[280,183],[276,197],[270,196]],'#8c9c73');line(229,196,229,219,'#7f956e',2);oval(248,227,7,7,'#3e593c');oval(248,227,3,3,'#a9b78a');
  for(const [x,y]of [[36,219],[60,224],[88,217]]){cylinder(x,y,18,21);line(x,y+10,x+18,y+10,'#526d49',1);}box(112,230,53,17,'#859469');line(113,235,164,235,pale,.6);line(131,230,131,247,'#536b45',1);
 }else if(kind==='blitz'){
  poly([[0,148],[70,111],[144,143],[226,93],[317,141],[420,107],[420,280],[0,280]],'#4e6552');poly([[0,257],[235,129],[269,129],[420,235],[420,280],[0,280]],'#8f9472');for(let i=0;i<7;i++)line(220-i*22,154+i*15,229-i*18,154+i*15,'#c2c6a0',2);
  for(const [x,y]of [[46,152],[345,136],[379,155]]){box(x,y-21,13,21,'#425c45');poly([[x-4,y-21],[x+6,y-29],[x+18,y-21]],'#637d5b');}
  for(const [x,y,k]of [[276,145,.38],[187,164,.62],[116,205,1.05]])tank(x,y,k,false);
  for(let i=0;i<9;i++)oval(36+i*16,219-i*2,15+i*1.5,5,'#c6b98421');line(344,116,344,217,'#4a543c',3);line(328,129,361,129,'#899274',2);line(344,126,420,143,'#879178',.8);line(344,126,269,91,'#879178',.8);
  for(const [x,y]of [[291,230],[318,238],[348,246]]){box(x,y,22,8,'#506b48');line(x+2,y+1,x+20,y+1,pale,.7);}poly([[302,190],[314,172],[309,184],[322,181],[304,205],[309,191]],'#e1cc86');
 }else{
  poly([[0,136],[62,96],[154,125],[217,76],[322,119],[420,89],[420,280],[0,280]],'#556f57');poly([[0,196],[116,148],[234,168],[420,132],[420,280],[0,280]],'#7b8760');
  for(const y of [105,129]){line(198,y,340,y-18,'#aab88b66',2);line(330,y-24,340,y-18,'#aab88b66',2);line(331,y-10,340,y-18,'#aab88b66',2);}tank(288,173,.64,true);tank(353,130,.32,true);
  poly([[0,232],[91,206],[167,215],[224,195],[246,203],[181,235],[81,234],[0,257]],'#364f3b');for(let i=0;i<15;i++){const x=5+i*15,y=233-i*1.2;box(x,y,14,6,i%2?'#9ca880':'#879872');line(x+1,y+1,x+12,y+1,'#c1c6a0',.6);}
  drawWW2NationalInfantry(ctx,88,181,47,'ww2_su_guards','right');drawWW2NationalInfantry(ctx,180,188,42,'ww2_su_rifle','right');
  for(const [x,y]of [[258,225],[302,213],[354,206]]){line(x,y,x+1,y-25,'#304c37',2);line(x-8,y-16,x+10,y-16,'#a6b48c',.6);for(const dx of [-5,3]){line(x+dx,y-19,x+dx+3,y-13,'#a6b48c',.6);line(x+dx+3,y-19,x+dx,y-13,'#a6b48c',.6);}}line(257,208,365,185,'#a6b48c',.7);
 }
 for(let i=0;i<75;i++){const x=10+(i*61)%400,y=230+(i*13)%35;line(x,y,x+2,y+1,'#d0d2aa22',.5);}ctx.strokeStyle='#a5b497';ctx.lineWidth=2;ctx.strokeRect(7,7,406,266);ctx.restore();
}

// Deterministic terrain artwork shared by both eras; movement rules remain in the map.
function drawRemodeledTerrainTile(ctx,x,y,c,t,definition,tiles){
 if(![0,1,2,3,4,5,6,7,8,11].includes(t))return;
 ctx.save();ctx.translate(x*c,y*c);ctx.scale(c/64,c/64);ctx.beginPath();ctx.rect(0,0,64,64);ctx.clip();
 const rect=(a,b,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(a,b,w,h);};
 const line=(a,b,d,e,col,w=1)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(d,e);ctx.stroke();};
 const poly=(p,col)=>{ctx.fillStyle=col;ctx.beginPath();p.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fill();};
 const oval=(a,b,w,h,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(a,b,w,h,0,0,Math.PI*2);ctx.fill();};
 const at=(dx,dy)=>tiles[y+dy]?.[x+dx]?.terrain,seed=(x*73+y*131)%97;
 rect(0,0,64,64,definition.color);
 for(let i=0;i<17;i++){let a=(seed+i*19)%64,b=(seed*3+i*29)%64;line(a,b,a+2,b-1,i%2?'#e3d9b323':'#1c302b22',.7);}
 if(t===0){for(let i=0;i<5;i++){let a=5+(seed+i*17)%54,b=7+(seed+i*23)%50;line(a,b,a-1,b-3,'#3e56354d');line(a,b,a+2,b-2,'#d1c48755');}}
 if(t===1){for(const [a,b,s]of [[14,18,12],[43,17,15],[28,35,15],[51,45,12],[10,48,11]]){oval(a+3,b+7,s,s*.55,'#101e2755');rect(a-1,b+2,3,10,'#5b4d34');oval(a,b,s,s*.8,'#1d3d30');oval(a-3,b-3,s*.76,s*.65,'#31583b');oval(a-5,b-5,s*.4,s*.35,'#52704b');line(a-6,b+3,a+3,b+4,'#142f28',.7);}}
 if(t===2||t===11){poly([[0,58],[9,35],[21,11],[32,28],[44,6],[64,43],[64,64]],'#444e40');poly([[0,58],[21,11],[29,32],[15,51]],'#a3a186');poly([[29,32],[44,6],[50,32],[64,43],[49,48]],'#848a72');poly([[21,11],[32,28],[29,43],[27,29]],'#626c57');poly([[44,6],[64,43],[52,35]],'#35473d');for(let i=0;i<5;i++){line(8+i*8,49-i*3,17+i*8,45-i*3,'#ccc5a266',.8);oval(7+i*12,58+(i%2)*2,3,1.7,'#b2ac91');}if(t===11)for(let i=0;i<4;i++)line(36+i*6,35,32+i*7,53,'#263c36',1.5);}
 if(t===3){rect(7,13,23,39,'#15242555');rect(35,6,25,32,'#15242555');rect(5,9,23,36,'#767e75');rect(8,11,17,26,'#a1a291');rect(8,11,17,3,'#cbc2a3');rect(33,3,24,29,'#707d79');rect(36,6,18,19,'#a6a99a');for(const a of [10,19,38,47])for(const b of [17,25])rect(a,b,3,4,'#32433e');poly([[5,45],[14,34],[22,43],[28,34],[28,48]],'#414d44');rect(13,31,8,8,'#293e39');for(let i=0;i<7;i++)rect(7+(seed+i*9)%47,46+i%4*3,3,2,i%2?'#b0a088':'#5a6558');line(33,39,54,58,'#454c42',2);line(35,50,58,37,'#b2ac94',1);}
 if(t===4||t===5){rect(0,0,64,64,'#376b7b');const g=ctx.createLinearGradient(0,0,64,64);g.addColorStop(0,'#152f3f44');g.addColorStop(.5,'#8ab0a22b');g.addColorStop(1,'#122c4244');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);for(let i=0;i<5;i++){let b=8+i*12;line((seed+i*7)%18,b,46+(i%2)*15,b-2,'#b6d2ca55',.9);}if(t===4){for(const [dx,dy,a,b,w,h]of [[-1,0,0,0,3,64],[1,0,61,0,3,64],[0,-1,0,0,64,3],[0,1,0,61,64,3]])if(![4,5].includes(at(dx,dy)))rect(a,b,w,h,'#9b9a72');}}
 if(t===5){const horizontal=at(-1,0)===5||at(1,0)===5||(![4,5].includes(at(-1,0))&&![4,5].includes(at(1,0))&&[4,5].includes(at(0,-1)));if(horizontal){ctx.translate(64,0);ctx.rotate(Math.PI/2);}const stone=/석조|돌/.test(definition.name);rect(17,0,34,64,'#132b354d');rect(13,0,34,64,stone?'#a59576':'#94815c');for(let b=1;b<64;b+=7){line(15,b,45,b,stone?'#625f51':'#4d4837');if(stone)line(23+(b%2)*9,b,23+(b%2)*9,b+7,'#625f51');}rect(11,0,4,64,stone?'#d0bea0':'#b4b2a0');rect(46,0,4,64,stone?'#d0bea0':'#b4b2a0');for(let b=4;b<64;b+=14){rect(10,b,6,4,'#56605a');rect(45,b,6,4,'#56605a');}if(!stone){line(13,2,13,62,'#d6cfb9');line(48,2,48,62,'#d6cfb9');}}
 if(t===6){oval(34,43,27,15,'#142c2755');poly([[6,24],[17,12],[47,12],[57,24],[53,48],[11,48]],'#4f594d');poly([[6,24],[17,12],[47,12],[57,24]],'#9a9b83');rect(14,24,36,17,'#76816a');rect(22,30,21,5,'#1c302a');line(15,26,48,26,'#b1b29b');for(let i=0;i<6;i++)rect(7+i*8,48,7,5,'#a99b76');}
 if(t===7){poly([[2,30],[14,23],[29,30],[45,23],[62,28],[62,42],[45,37],[29,44],[14,37],[2,43]],'#282e25');for(let i=0;i<8;i++){let a=3+i*8,b=25+(i%2)*5;oval(a,b,5,3,'#b2a17b');line(a-3,b-1,a+3,b-1,'#d4c4a0',.7);oval(a,b+15,5,3,'#8c805d');}for(let a=9;a<61;a+=9)line(a,31,a,37,'#6c6247',2);}
 if(t===8){rect(0,0,64,64,'#777865');const links=[at(0,-1),at(1,0),at(0,1),at(-1,0)].map(v=>[5,7,8].includes(v));if(!links.some(Boolean)){links[0]=true;links[2]=true;}rect(17,17,30,30,'#4e5654');for(let i=0;i<4;i++)if(links[i]){ctx.save();ctx.translate(32,32);ctx.rotate(i*Math.PI/2);rect(-15,-32,30,32,'#4e5654');line(-16,-32,-16,-14,'#b6ae91',1.3);line(16,-32,16,-14,'#b6ae91',1.3);line(0,-28,0,-20,'#cec7a0',1.5);ctx.restore();}line(25,43,30,38,'#303d38');line(30,38,36,40,'#303d38');}
 ctx.restore();
}
