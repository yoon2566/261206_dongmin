// Late Cold War skirmish aircraft. All statistics and strike roles are game abstractions.
(function () {
    const additions = {
        air_us_a10a:{name:'미국 A-10A 썬더볼트 II',country:'usa',coalition:'nato',model:'a10a',cost:380,hp:200,atk:85,airAtk:40,antiTank:90,move:5,range:2,sym:'A10',role:'대전차 공격기 · 전차 공격 +90 · 공중전 취약'},
        air_uk_harrier_gr3:{name:'영국 해리어 GR.3',country:'uk',coalition:'nato',model:'harrier_gr3',cost:320,hp:150,atk:115,airAtk:65,move:6,range:2,sym:'GR3',role:'근접항공지원 · 경량 기체 · 공중전 취약'}
    };
    for (const [type,d] of Object.entries(additions)) {
        COALITION_AIRCRAFT[type] = d;
        UNITS[type] = {...d,category:'air',minRange:1,visSize:27,atkNote:d.role,
            description:d.name+' · '+d.role+' · 본부전·방어전의 후기 냉전 편성. 능력치는 게임용이며 수직이착륙·공중정지 기능은 별도 구현하지 않습니다.'};
        FACTION_UNIT_NAMES.nato[type] = d.name;
        COALITION_EXPANSION_CANDIDATES.push({id:type,country:d.country,coalition:'nato',name:d.name,category:'air',status:'available',role:d.role});
        const button = document.createElement('button');
        button.type='button';button.className='buy-btn';button.dataset.unitType=type;button.style.display='none';
        button.innerHTML='<span><span class="unit-name">'+d.name+'</span><span class="tag">'+d.role+'</span></span><span class="cost">'+d.cost+'G</span>';
        button.onclick=()=>buyUnit(type);
        const panel=document.querySelector('.buy-section');
        (panel.querySelector('.buy-category[data-category="air"]')||panel).append(button);
    }
    const attack = getEffectiveAtk;
    getEffectiveAtk = function (a,d) {
        const value=attack(a,d);
        return value>0&&a?.type==='air_us_a10a'&&d?.category==='tank'
            ? value+90*getUnitDifficultyMultiplier(a)*(airLandBattleActive&&turn==='player'&&a.owner==='player'?1.3:1) : value;
    };
    unitModelRegistry.register('a10-harrier-expansion', 920, function(ctx,x,y,size,u) {
        if(!additions[u.type])return false;
        const a10=u.type==='air_us_a10a';
        ctx.save();ctx.translate(x,y);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.facing]||0);ctx.scale(size/29,size/29);
        const dark='#283631',light='#abb39e',paint=a10?'#6b7764':'#637061';
        function poly(points,color){ctx.beginPath();points.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.8;ctx.stroke();}
        function line(x1,y1,x2,y2,color,w=1){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
        function ellipse(px,py,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(px,py,rx,ry,0,0,Math.PI*2);ctx.fill();}
        const metal=ctx.createLinearGradient(-8,0,8,0);metal.addColorStop(0,'#46534b');metal.addColorStop(.45,'#9aa48c');metal.addColorStop(1,'#5a6757');
        const glass=ctx.createLinearGradient(-3,0,3,0);glass.addColorStop(0,'#192c32');glass.addColorStop(.5,'#88a6a0');glass.addColorStop(1,'#293e42');
        function pod(px,py,length){poly([[px,py-length/2],[px-1.2,py-length/2+2],[px-1.3,py+length/2-1],[px,py+length/2],[px+1.3,py+length/2-1],[px+1.2,py-length/2+2]],'#c3c2a5');line(px-.5,py-2,px-.5,py+2,'#e1dfc4',.45);}
        ellipse(2,5,a10?35:23,31,'#0004');
        if(a10){
            // Near-straight wings, blunt tips, long fuselage and widely separated H-tail.
            poly([[-5,-6],[-36,-3],[-37,2],[-35,5],[-6,8],[6,8],[35,5],[37,2],[36,-3],[5,-6]],'#7b8770');
            poly([[-6,-5],[-15,-5],[-21,-1],[-12,4],[-5,3]],'#46584a');
            poly([[18,-4],[32,-3],[34,1],[24,3],[16,1]],'#536250');
            poly([[-5,23],[-20,25],[-21,30],[-4,29],[4,29],[21,30],[20,25],[5,23]],'#7b8870');
            for(const side of [-1,1]){
                // Dorsal nacelles: elliptical inlet, barrel casing, exhaust at the rear.
                poly([[side*8,7],[side*11,5],[side*15,8],[side*15,20],[side*13,25],[side*8,23]],metal);
                ellipse(side*11.5,7.7,3.4,2.1,'#29352f');ellipse(side*11.5,7.5,2.3,1.1,'#111c1a');
                line(side*10,10,side*10,21,'#bdc4ad',.7);line(side*13,10,side*13,21,'#53644f',.8);
                ellipse(side*11.5,23,2.3,1,'#28332f');
                poly([[side*18,21],[side*20,24],[side*20,32],[side*17,32],[side*17,25]],'#52644e');
                line(side*18,24,side*18,30,light,.5);
                for(const wing of [14,22,29]){line(side*wing,0,side*wing,5,dark,1.6);pod(side*wing,5,8);}
                line(side*8,3,side*33,1,dark,.55);line(side*9,5,side*32,3,light,.55);
                line(side*33,-1,side*33,3,dark,.7);
            }
            poly([[0,-36],[-3,-34],[-4.4,-28],[-4.8,-14],[-5.5,-3],[-4,14],[-2,32],[2,32],[4,14],[5.5,-3],[4.8,-14],[4.4,-28],[3,-34]],metal);
            poly([[-4,-13],[-2,-10],[-3,0],[-4,4],[-5,-2]],'#45584b');
            ellipse(0,-22,2.9,7.6,'#202f31');ellipse(0,-22.5,2.2,6.6,glass);line(-2.5,-21,2.5,-21,'#b3b69a',.65);line(-1.5,-27,-1.5,-24,'#bed5c9',.8);
            line(0,-13,0,20,'#a7b397',.6);line(-2,10,2,10,dark,.55);line(-1.2,-35,-1.2,-31,'#161f1c',1.4);
            ellipse(0,-33.5,1.7,1,'#3b493e');
            // US star-and-bar marking.
            line(-29,0,-22,0,'#c9cebe',1);poly([[-25.5,-2],[-25, -.6],[-23.4,-.6],[-24.7,.3],[-24.1,1.7],[-25.5,.8],[-26.8,1.7],[-26.3,.3],[-27.6,-.6],[-26,-.6]],'#d7d9c4');
            ellipse(-36,1,.65,.65,'#9e5a50');ellipse(36,1,.65,.65,'#89a48b');
        }else{
            // GR.3: much narrower span than length, swept wing, LRMTS nose.
            poly([[-4,-8],[-19,6],[-21,13],[-16,13],[-5,6],[5,6],[16,13],[21,13],[19,6],[4,-8]],'#74816b');
            poly([[-5,-7],[-12,0],[-11,5],[-5,5]],'#46594a');poly([[13,2],[19,7],[20,10],[15,8],[9,3]],'#46594a');
            poly([[-3,21],[-12,29],[-11,33],[0,28],[11,33],[12,29],[3,21]],'#6d7c63');
            poly([[0,-37],[-2,-35],[-3,-29],[-3.6,-19],[-5,-11],[-6,-5],[-5,14],[-2,33],[2,33],[5,14],[6,-5],[5,-11],[3.6,-19],[3,-29],[2,-35]],metal);
            poly([[-3,-17],[-4,-10],[-3,6],[-1,7],[-1,-12]],'#45564c');poly([[1,1],[5,4],[4,18],[1,23]],'#536350');
            for(const side of [-1,1]){
                poly([[side*4,-14],[side*7,-12],[side*8,-8],[side*7,-3],[side*5,-3]],'#a3ac95');
                ellipse(side*6,-10,1.8,3.8,'#223530');line(side*7,-11,side*7,-7,'#bac2a9',.6);
                for(const py of [-4,8]){poly([[side*4,py-1],[side*6.2,py],[side*6.2,py+3],[side*4,py+3]],'#3b4c43');line(side*4.7,py+.3,side*5.5,py+2.5,'#a1aa91',.6);}
                for(const py of [-7,-4,-1])line(side*5.5,py,side*6.8,py+.5,'#6d7e6a',.5);
                pod(side*10,9,10);pod(side*17,13,9);line(side*10,1,side*10,6,dark,1);
                line(side*7,3,side*18,11,dark,.6);line(side*8,4,side*17,10,light,.5);
                ellipse(side*15,7,2,2,'#b9bba8');ellipse(side*15,7,1.5,1.5,'#3f526a');ellipse(side*15,7,.7,.7,'#a15e53');
            }
            ellipse(0,-22,2.7,7,'#1f3032');ellipse(0,-22.5,2.1,6,glass);line(-2,-22,2,-22,'#a1af95',.6);line(-1.2,-27,-1.2,-24,'#c0d4bd',.7);
            poly([[0,13],[-1,30],[1,32],[2.5,21]],'#435742');line(.3,15,.3,29,light,.55);
            poly([[-1.8,-35],[-1.4,-32],[1.4,-32],[1.8,-35]],'#293b36');line(-1,-35,1,-35,'#b3c8b1',.5);
            for(const side of [-1,1])line(side*3,18,side*4,23,dark,.8);
        }
        ctx.restore();return true;
    });
    organizePurchaseButtons();
})();
