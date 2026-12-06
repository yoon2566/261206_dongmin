// Late-Cold-War Bulgarian contingent. Unit sizes and combat statistics are game abstractions.
(function () {
    const additions={
        bg_mountain:{name:'불가리아 산악사단',country:'bulgaria',category:'infantry',cost:170,hp:160,atk:75,move:4,range:2,minRange:1,visSize:17,sym:'BGM',model:'bg_mountain',role:'산악 이동비용1 · 고지 방어 +15'},
        bg_bmp23:{name:'불가리아군 BMP-23',country:'bulgaria',category:'tank',cost:245,hp:190,atk:65,move:4,range:2,minRange:1,visSize:24,sym:'BMP23',model:'bmp23',role:'기관포 보병지원 · 보병 상대 공격 +35'},
        bg_t72:{name:'불가리아군 T-72',country:'bulgaria',category:'tank',cost:335,hp:325,atk:135,move:4,range:3,minRange:1,visSize:25,sym:'BG72',model:'t72',role:'다목적군 주력전차 · 사거리3'},
        bg_68_recon:{name:'불가리아 제68 공수정찰대',country:'bulgaria',category:'infantry',cost:195,hp:135,atk:90,move:5,range:2,minRange:1,visSize:17,sym:'68',model:'bg_68',role:'공중강하·정예 정찰 · 빈 지상 칸 지정 투입 · 지형 이동비용1'}
    };
    if(!COALITION_COUNTRIES.soviet.some(c=>c.id==='bulgaria'))COALITION_COUNTRIES.soviet.push({id:'bulgaria',name:'불가리아'});
    for(const [type,d]of Object.entries(additions)){
        UNITS[type]={...d,atkNote:d.role,description:d.name+' · '+d.role+' · 바르샤바 다목적군 전용 · 편제와 능력치는 게임용 각색.'};
        WARSAW_ADDED_UNITS[type]=UNITS[type];FACTION_UNIT_NAMES.soviet[type]=d.name;
        COALITION_EXPANSION_CANDIDATES.push({id:type,country:'bulgaria',coalition:'soviet',army:'general',name:d.name,category:d.category,status:'available',role:d.role});
        const button=document.createElement('button');button.type='button';button.className='buy-btn soviet-only';button.dataset.unitType=type;button.style.display='none';
        button.innerHTML='<span><span class="unit-name">'+d.name+'</span><span class="tag">'+d.role+'</span></span><span class="cost">'+d.cost+'G</span>';
        button.onclick=()=>buyUnit(type);const panel=document.querySelector('.buy-section');(panel.querySelector('.buy-category[data-category="'+d.category+'"]')||panel).append(button);
    }
    for(let i=COALITION_EXPANSION_CANDIDATES.length-1;i>=0;i--)if(COALITION_EXPANSION_CANDIDATES[i].id.startsWith('planned_bg_'))COALITION_EXPANSION_CANDIDATES.splice(i,1);
    BULGARIAN_FORCE_PREPARATION.status='available';
    BULGARIAN_FORCE_PREPARATION.units=Object.entries(additions).map(([id,d])=>({id,name:d.name,category:d.category,role:d.role,status:'available'}));
    const mountain=hasExpandedInfantryMountainMobility;
    hasExpandedInfantryMountainMobility=function(u){return u?.type==='bg_mountain'||mountain(u);};
    const recon=isReconUnit;isReconUnit=function(u){return u?.type==='bg_68_recon'||recon(u);};
    const light=isLightArmoredTarget;isLightArmoredTarget=function(u){return u?.type==='bg_bmp23'||light(u);};
    const attack=getEffectiveAtk;getEffectiveAtk=function(a,d){const value=attack(a,d);return value>0&&a?.type==='bg_bmp23'&&d?.category==='infantry'?value+35*getUnitDifficultyMultiplier(a)*(airLandBattleActive&&turn==='player'&&a.owner==='player'?1.3:1):value;};
    const defense=getTileDefenseBonus;getTileDefenseBonus=function(u,x,y){const value=defense(u,x,y);return value+(u?.type==='bg_mountain'&&map[y]?.[x]&&/언덕|산악|고원/.test(getTerrainDefinition(map[y][x].terrain).name)?15:0);};
    unitModelRegistry.register('bulgarian-multirole-force',935,function(ctx,x,y,size,u){
        const def=additions[u.type];if(!def)return false;
        if(def.category==='infantry')return drawHungarianCapitalGuard(ctx,x,y,size,u,{
            country:'bulgaria',beret:u.type==='bg_68_recon',
            base:u.type==='bg_mountain'?'#7a7c59':'#5a6c51',hi:'#b6b791',shade:'#3a503e'
        });
        ctx.save();ctx.translate(x,y);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.facing]||0);
        if(u.type==='bg_t72'){
            drawWarsawAddedUnit(ctx,0,0,size,'up',u.type);
            ctx.restore();return true;
        }
        ctx.scale(size/25,size/25);
        const dark='#283f32',base='#71835c',hi='#b0b996';
        const r=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h);};
        const l=(a,b,c,d,color,w=1)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();};
        const p=(points,color)=>{ctx.beginPath();points.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.7;ctx.stroke();};
        const e=(a,b,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(a,b,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
        e(1,5,22,29,'#0a211855');
        // Low MT-LB-derived hull, broad roof, six-wheel tracks and small central turret.
        for(const side of [-1,1]){r(side*17-3.1,-25,6.2,51,'#243b2e');for(let py=-24;py<26;py+=3){r(side*17-2.8,py,5.6,1.3,'#839171');l(side*17-2.7,py+.5,side*17+2.7,py+.5,'#b1b898',.4);}}
        const metal=ctx.createLinearGradient(-15,0,15,0);metal.addColorStop(0,hi);metal.addColorStop(.35,base);metal.addColorStop(1,'#3f5942');
        p([[-14,-20],[-9,-27],[10,-27],[15,-20],[15,25],[-14,25]],metal);
        p([[-12,-21],[11,-21],[10,-14],[-12,-14]],'#9aa880');l(-12,-20,11,-20,dark,.7);
        r(-10,-16,6,7,dark);for(let py=-15;py<-10;py+=1.3)l(-9.5,py,-4.5,py,'#9ea987',.5);
        e(7,-18,3,3.5,dark);e(7,-18.3,2.3,2.7,'#8b9d73');l(5,-18,9,-18,dark,.6);
        r(-11,7,21,15,'#59714e');for(const px of [-10,1]){r(px,8,9,11,'#83936e');l(px,8,px+9,8,hi,.7);r(px+3,12,3,1,dark);l(px+4.5,8,px+4.5,18,'#536c4a',.5);}
        for(const side of [-1,1]){r(side*13-1,-18,2,40,'#6d8159');l(side*13,-17,side*13,21,hi,.65);for(const py of [7,13,19]){r(side*11-1,py,2,2,dark);}}
        p([[-7,-7],[-4,-11],[5,-10],[9,-5],[8,3],[2,7],[-6,4]],metal);p([[-6,-6],[-3,-10],[0,-9],[-1,3],[-6,3]],'#a5b38a');
        r(-1.5,-30,3,22,'#4e674b');l(-.9,-29,-.9,-10,'#acb796',.7);r(-1.7,-31,3.4,2,'#304a37');
        e(4,-2,2.6,2.8,dark);e(4,-2.3,2,2.2,'#92a47c');l(3,-2,5,-2,dark,.5);
        l(6,3,11,28,'#263f2f',.6);for(const side of [-1,1])e(side*11,-23,1.3,1.2,'#d4d1a9');
        r(-5,18,5,1,'#d8d8bd');r(-5,19,5,1,'#71856b');r(-5,20,5,1,'#a36b59');
        ctx.restore();return true;
    });
    organizePurchaseButtons();
})();

