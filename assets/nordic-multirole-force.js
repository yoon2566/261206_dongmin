// Fictional late-Cold-War coalition reinforcements; Sweden/Finland are not
// described as historical NATO members. Statistics are game abstractions.
(function () {
    const additions = {
        nordic_se_strv104:{name:'스웨덴 Strv 104',country:'sweden',category:'tank',cost:350,hp:365,atk:145,move:3,range:3,minRange:1,visSize:25,sym:'104',model:'strv104',atkNote:'중장갑 주력전차 · 사거리3 · 이동3'},
        nordic_se_ikv91:{name:'스웨덴 Ikv 91',country:'sweden',category:'tank',cost:230,hp:150,atk:100,move:5,range:3,minRange:1,visSize:23,sym:'IKV',model:'ikv91',atkNote:'경장갑 화력지원 · 이동5 · 사거리3'},
        nordic_se_mech_infantry:{name:'스웨덴 기계화소총분대',country:'sweden',category:'infantry',cost:175,hp:170,atk:80,move:3,range:2,minRange:1,visSize:17,sym:'SE',model:'nordic_rifle',atkNote:'전선 유지 · 전차 상대 공격 +35 · 별도 수송차 미포함'},
        nordic_no_infantry:{name:'노르웨이 마리네예거',country:'norway',category:'infantry',cost:190,hp:135,atk:90,move:5,range:2,minRange:1,visSize:17,sym:'NO',model:'nordic_commando',atkNote:'정예 침투·정찰 · 지형 이동비용1 · 낮은 체력'},
        nordic_fi_infantry:{name:'핀란드 시시 정찰보병',country:'finland',category:'infantry',cost:165,hp:140,atk:75,move:4,range:2,minRange:1,visSize:17,sym:'FI',model:'nordic_sissi',atkNote:'정찰 · 숲에서 공격 +20·방어 +15'}
    };
    for (const [type,d] of Object.entries(additions)) {
        d.description=d.name+' · '+d.atkNote+' · NATO 다목적군의 가상 북유럽 증원 편성. 능력치와 편제는 게임용입니다.';
        NATO_COALITION_UNITS[type]=d;UNITS[type]=d;FACTION_UNIT_NAMES.nato[type]=d.name;
        const planned=NORDIC_FORCE_PREPARATION.units.find(item=>item.id===type);
        if(planned)Object.assign(planned,{status:'available',role:d.atkNote});
        COALITION_EXPANSION_CANDIDATES.push({id:type,country:d.country,coalition:'nato',name:d.name,category:d.category,status:'available',role:d.atkNote});
        const button=document.createElement('button');button.type='button';button.className='buy-btn nato-only';button.dataset.unitType=type;button.style.display='none';
        button.innerHTML='<span><span class="unit-name">'+d.name+'</span><span class="tag">'+d.atkNote+'</span></span><span class="cost">'+d.cost+'G</span>';
        button.onclick=()=>buyUnit(type);
        const panel=document.querySelector('.buy-section');(panel.querySelector('.buy-category[data-category="'+d.category+'"]')||panel).append(button);
    }
    NORDIC_FORCE_PREPARATION.status='partially-available';
    const recon=isReconUnit;
    isReconUnit=function(unit){return ['nordic_no_infantry','nordic_fi_infantry'].includes(unit?.type)||recon(unit);};
    const light=isLightArmoredTarget;
    isLightArmoredTarget=function(unit){return unit?.type==='nordic_se_ikv91'||light(unit);};
    const inForest=unit=>!!map[unit?.y]?.[unit?.x]&&/숲|정글/.test(getTerrainDefinition(map[unit.y][unit.x].terrain).name);
    const attack=getEffectiveAtk;
    getEffectiveAtk=function(a,d){
        const value=attack(a,d);if(value<=0)return value;
        const bonus=a?.type==='nordic_se_mech_infantry'&&d?.category==='tank'?35:a?.type==='nordic_fi_infantry'&&inForest(a)?20:0;
        return value+bonus*getUnitDifficultyMultiplier(a)*(airLandBattleActive&&turn==='player'&&a.owner==='player'?1.3:1);
    };
    const defense=getTileDefenseBonus;
    getTileDefenseBonus=function(unit,x,y){const value=defense(unit,x,y);return value+(unit?.type==='nordic_fi_infantry'&&map[y]?.[x]&&/숲|정글/.test(getTerrainDefinition(map[y][x].terrain).name)?15:0);};
    unitModelRegistry.register('nordic-multirole-force',930,function(ctx,x,y,size,u){
        const def=additions[u.type];if(!def)return false;
        if(def.category==='infantry')return drawHungarianCapitalGuard(ctx,x,y,size,u,{
            country:def.country,beret:def.country==='norway',tube:def.country==='sweden',
            base:def.country==='norway'?'#4c6556':def.country==='finland'?'#6c7c5e':'#72825d',
            hi:def.country==='norway'?'#91a28b':'#b0b995',shade:'#374e3e'
        });
        ctx.save();ctx.translate(x,y);ctx.scale(size/25,size/25);
        const dark='#263b32',paint='#65785c',hi='#adba91';
        const poly=(points,c)=>{ctx.beginPath();points.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.6;ctx.stroke();};
        const rect=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h);};
        const line=(a,b,c,d,color,w=1)=>{ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();};
        const ellipse=(a,b,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(a,b,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
        function flag(a,b,country){const bg=country==='norway'?'#9d524a':country==='finland'?'#d3d4be':'#41617b';const cross=country==='sweden'?'#ccb66c':'#d8d9c6';rect(a,b,5,3,bg);rect(a+1.5,b,.7,3,cross);rect(a,b+1.1,5,.7,cross);if(country!=='sweden'){rect(a+1.7,b,.35,3,'#405f79');rect(a,b+1.3,5,.35,'#405f79');}}
        if(def.category==='tank'){
            ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.facing]||0);
            const heavy=u.type==='nordic_se_strv104',w=heavy?17:14,l=heavy?25:23;
            ellipse(2,6,w+5,l+3,'#081a1555');
            for(const side of [-1,1]){rect(side*w-3.3,-l,6.6,l*2,'#1d2b27');for(let py=-l+1;py<l;py+=3){rect(side*w-2.9,py,5.8,1.4,'#7f8871');line(side*w-2.6,py+.5,side*w+2.6,py+.5,'#a2ac91',.4);}}
            const metal=ctx.createLinearGradient(-w,0,w,0);metal.addColorStop(0,'#a8b18a');metal.addColorStop(.4,paint);metal.addColorStop(1,'#3b5142');
            poly([[-w+2,-l+5],[-w+6,-l],[w-6,-l],[w-2,-l+5],[w-2,l],[-w+2,l]],metal);
            poly([[-w+3,-l+5],[-3,-l+2],[-6,-10],[-w+3,-7]],'#3f5c4b');poly([[4,8],[w-3,4],[w-3,19],[8,21]],'#405645');
            rect(-w+4,l-11,(w-4)*2,8,dark);for(let py=l-10;py<l-3;py+=1.5)line(-w+5,py,w-5,py,'#849577',.6);
            if(heavy){
                poly([[-12,5],[-13,-3],[-9,-10],[-3,-14],[5,-12],[12,-6],[13,3],[10,10],[1,13],[-8,11]],metal);
                poly([[-12,-2],[-8,-9],[-3,-13],[0,-10],[-3,3],[-10,7]],'#a2af8a');
                // ERA blocks distinguish Strv 104 from the unmodified Centurion.
                for(const side of [-1,1])for(let py=-9;py<5;py+=4)poly([[side*7,py],[side*12,py+2],[side*11,py+5],[side*6,py+3]],'#8d9b7b');
                for(let px=-8;px<=8;px+=4)rect(px,-17,3.2,4,'#8b9977');
                rect(-11,10,21,4,'#455c48');for(let px=-9;px<10;px+=4)line(px,10,px,14,hi,.5);
            }else{
                poly([[-9,5],[-10,-3],[-6,-11],[2,-13],[8,-8],[11,-1],[9,8],[0,12]],metal);
                poly([[-8,-5],[-4,-12],[0,-11],[-1,5]],'#9eac86');rect(-6,8,12,5,'#4b634d');
            }
            poly([[-3,-7],[-3,-16],[3,-16],[3,-7]],'#8c9b77');
            rect(-1.7,-38,3.4,24,'#697e61');line(-1,-37,-1,-15,'#b7c19c',.65);rect(-2,-39,4,3,'#4a6049');
            if(heavy){rect(-2.3,-29,4.6,3,'#8d9d7c');rect(-2.3,-21,4.6,3,'#8d9d7c');}
            ellipse(5,1,3.1,3.7,dark);ellipse(5,.6,2.5,3,'#91a17a');line(3,1,7,1,dark,.5);
            line(6,-3,6,-11,dark,1.3);rect(5.2,-11,1.6,3,'#253c32');
            line(-8,8,-12,29,'#293e32',.6);flag(-9,1,'sweden');
            for(const side of [-1,1])ellipse(side*(w-4),-l+5,1.2,1,'#c5c6a7');
            // Reuse the layered finishing of the earlier Centurion-family models.
            for(const side of [-1,1]){
                poly([[side*(w-2),-l+6],[side*(w-5),-l+4],[side*(w-5),l-2],[side*(w-2),l-1]],'#6b7d5c');
                line(side*(w-3),-l+7,side*(w-3),l-3,'#abb694',.65);
                for(let py=-l+7;py<l-3;py+=7){rect(side*(w-3)-1.2,py,2.4,4,'#52694e');line(side*(w-3)-1,py,side*(w-3)+1,py,'#a5b28c',.5);}
                for(const py of [-12,-6,0,6]){rect(side*10-1,py,2,2,'#304637');line(side*10-1,py,side*10+1,py,'#8b9f79',.4);}
            }
            ellipse(-4,3,2.3,2.7,dark);ellipse(-4,2.6,1.6,1.9,'#8e9f78');line(-5,2,-3,2,'#c4caa8',.5);
            rect(heavy?-11:-8,11,heavy?21:16,3,'#3b513d');for(let px=heavy?-10:-7;px<9;px+=3)line(px,11,px,14,'#8d9d7a',.5);
            for(const side of [-1,1]){rect(side*9-2,15,4,5,'#7a8061');line(side*9-1,16,side*9-1,19,'#b1b38c',.55);}
            line(-8,12,-11,27,'#a8b18c',.5);line(9,9,12,23,'#2a4233',.55);
        }else{
            function figure(px,py,k,variant){ctx.save();ctx.translate(px,py);ctx.scale(k,k);
                const norway=def.country==='norway',finland=def.country==='finland',cloth=norway?'#465e50':finland?'#65775b':'#6e7d59';
                ellipse(0,25,11,2,'#09201666');
                // Separate boots, trouser legs, torso, neck and face.
                for(const side of [-1,1]){poly([[side*1,7],[side*7,7],[side*6,22],[side*2,22]],cloth);line(side*3,10,side*4,20,hi,.7);poly([[side*1,21],[side*7,21],[side*8,25],[side*1,25]],'#293c32');line(side*2,23,side*6,23,'#7d8d70',.65);}
                rect(-8,-10,16,15,'#3c5544');poly([[-7,-12],[0,-14],[7,-12],[8,7],[-8,7]],cloth);
                for(const [a,b]of [[-5,-9],[2,-5],[-4,1],[3,5]])poly([[a,b],[a+3,b-1],[a+4,b+3],[a+1,b+4]],'#3a5546');
                rect(-2,-16,4,4,'#b79e7a');ellipse(0,-20,5,6,'#c8b18b');
                if(norway){poly([[-6,-22],[-4,-27],[3,-28],[6,-24],[4,-22]],'#39584d');line(-5,-22,5,-22,'#74876b',1);}else{poly([[-6,-21],[-5,-26],[-2,-28],[4,-27],[6,-23],[5,-21]],cloth);line(-6,-21,6,-21,hi,1);line(-2,-27,-1,-23,'#364d3b',.7);}
                line(-3,-19,-1,-19,'#35473b',.7);line(1,-19,3,-19,'#35473b',.7);line(0,-18,.5,-16,'#967c5f',.6);line(-1.5,-15,1.5,-15,'#715f4c',.6);
                line(-5,-11,1,4,'#acb18a',1.5);line(5,-11,-1,4,'#acb18a',1.5);rect(-7,4,14,2,'#394d3d');for(const a of [-6,-1,4]){rect(a,1,3,4,'#9ba37e');line(a,2,a+3,2,'#475b44',.5);}
                poly([[-7,-11],[-10,-9],[-12,3],[-7,7],[-5,3],[-8,0]],cloth);poly([[7,-11],[10,-8],[12,2],[7,6],[5,2],[8,-1]],cloth);
                // Cold-War rifle or 84mm recoilless launcher, held across the body.
                ctx.save();ctx.rotate(-.45);if(def.country==='sweden'&&variant===0){rect(-14,-1,28,4,'#3f5142');ellipse(14,1,2.5,2.5,'#20362e');rect(-2,-4,5,3,'#344b3d');}else{rect(-15,1,8,3,'#5f6049');rect(-8,0,16,3,'#273e34');line(7,1,17,1,'#263d33',1.3);rect(-2,2,3,5,'#3b5140');rect(3,-2,4,2,'#364d40');}ctx.restore();
                ellipse(-6,3,2.4,1.7,'#bfa984');ellipse(5,-1,2.4,1.7,'#bfa984');flag(4,-10,def.country);ctx.restore();}
            figure(11,4,.74,1);figure(-7,1,.95,0);
        }
        ctx.restore();return true;
    });
    organizePurchaseButtons();
})();
