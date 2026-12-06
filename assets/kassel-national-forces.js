// Fictional Cold War Kassel formation; faction ownership is independent of human side.
(function(){
 const data={
  ks_fr_mp:{name:'프랑스 군사경찰대',category:'infantry',cost:85,hp:115,atk:45,move:3,range:2,minRange:1,visSize:18,sym:'MP',country:'france',description:'카셀 방어에 배속된 프랑스 군사경찰 편성. 삼색 표식·MP 완장과 야전 군장을 표현합니다.'},
  ks_uk_bef:{name:'BEF 영국 원정군 보병대',category:'infantry',cost:115,hp:140,atk:65,move:3,range:2,minRange:1,visSize:18,sym:'BEF',country:'uk',description:'가상 냉전 전역의 영국 원정군 보병 편성. 야전 철모·위장 군복·소총을 갖춘 전선 보병입니다.'},
  ks_pl_skot:{...UNITS.apc,name:'폴란드 차량화 소총병 사단',cost:180,hp:190,atk:55,move:5,range:2,minRange:1,visSize:23,sym:'SKOT',country:'poland',description:'OT-64 SKOT에 탑승한 차량화 소총병을 하나의 전투 편성으로 표현합니다. 별도 기동보병여단이나 탑승 보병 유닛을 생성하지 않습니다.'}
 };
 data.ks_pl_skot_aa={...data.ks_pl_skot,name:'폴란드 차량화 소총병 사단 · 대공형',cost:220,atk:40,range:3,sym:'SKOT AA',description:'쌍열 기관포를 탑재한 게임용 가상 SKOT 개조형. 항공기 공격 가능 · 기본40 / 대공140 · 사거리1~3. 실제 제식 차량 재현은 아닙니다.'};
 data.ks_pl_skot_at={...data.ks_pl_skot,name:'폴란드 차량화 소총병 사단 · 대전차형',cost:230,atk:25,range:3,minRange:2,sym:'SKOT AT',description:'대전차 미사일 발사대를 탑재한 게임용 가상 SKOT 개조형. 차량 상대 공격 +120 · 기본25 / 차량145 · 사거리2~3 · 항공기 공격 불가.'};
 for(const [type,d]of Object.entries(data)){UNITS[type]={...d,atkNote:d.description};}
 const active=()=>gameMode==='campaign'&&campaignId==='europe_total_war'&&campaignMission===3;
 const roster=getCampaignRoster;getCampaignRoster=function(side=campaignSide,m=campaignMission){const list=roster(side,m);if(gameMode!=='campaign'||campaignId!=='europe_total_war'||m!==3)return list;return [...new Set([...list,...(side==='nationalist'?['ks_fr_mp','ks_uk_bef']:['ks_pl_skot','ks_pl_skot_aa','ks_pl_skot_at'])])];};
 const available=isUnitTypeAvailableToFaction;isUnitTypeAvailableToFaction=function(t,f){return data[t]?active()&&f===(t.startsWith('ks_pl_')?'soviet':'nato'):available(t,f);};
 const antiAir=isAntiAirVehicle;isAntiAirVehicle=function(u){return u?.type==='ks_pl_skot_aa'||antiAir(u);};
 const attack=getEffectiveAtk;getEffectiveAtk=function(a,d){if(a?.type==='ks_pl_skot_aa')return attack({...a,type:'aa_vehicle'},d);const v=attack(a,d);return v>0&&a?.type==='ks_pl_skot_at'&&d?.category==='tank'?v+120*getUnitDifficultyMultiplier(a):v;};
 function install(){for(const [type,d]of Object.entries(data)){const panel=document.getElementById(d.category==='infantry'?'purchase-panel-infantry':'purchase-panel-tank');if(!panel||document.querySelector('[data-unit-type="'+type+'"]'))continue;const b=document.createElement('button');b.type='button';b.className='buy-btn campaign-only';b.dataset.unitType=type;b.style.display='none';b.innerHTML='<span class="unit-name">'+d.name+'</span><span class="cost">'+d.cost+'G</span>';b.onclick=()=>buyUnit(type);panel.appendChild(b);}}
 const organize=organizePurchaseButtons;organizePurchaseButtons=function(...args){install();return organize(...args);};install();
 const setup=setupExtendedCampaignForces;setupExtendedCampaignForces=function(...args){const result=setup(...args);if(!active())return result;
  const nato=campaignSide==='nationalist'?'player':'enemy',poland=nato==='player'?'enemy':'player';
  // Replace only the attacker's starting foot infantry, retaining armour and guns.
  units=units.filter(u=>!(u.owner===poland&&u.category==='infantry'&&!u.transportId));
  function add(type,owner,x,y){let spot=null;for(let radius=0;radius<4&&!spot;radius++)for(let dy=-radius;dy<=radius&&!spot;dy++)for(let dx=-radius;dx<=radius;dx++){const a=x+dx,b=y+dy;if(map[b]?.[a]&&map[b][a].terrain!==4&&!getUnitAt(a,b)){spot={x:a,y:b};break;}}if(!spot)throw Error('No deployment space for '+type);return spawnUnit(type,owner,spot.x,spot.y,{purchaseCost:0,facing:owner===nato?'up':'down'});}
  for(const [x,y]of [[8,13],[10,13],[12,13]])add('ks_fr_mp',nato,x,y);
  for(const [x,y]of [[7,16],[9,16],[11,16]])add('ks_uk_bef',nato,x,y);
  for(const [type,x,y]of [['ks_pl_skot',8,5],['ks_pl_skot_aa',11,5],['ks_pl_skot_at',14,4]])add(type,poland,x,y);
  return result;
 };
 unitModelRegistry.register('kassel-national-forces',450,function(ctx,cx,cy,size,u){
  if(!data[u.type])return false;
  if(u.type.startsWith('ks_pl_skot')){
   drawPolishMotorRifleSKOT(ctx,cx,cy,size,u);return true;
  }
  drawKasselNationalInfantry(ctx,cx,cy,size,u);return true;
 });
 window.kasselNationalForces={data};
})();
function drawKasselNationalInfantry(ctx,cx,cy,size,u){
 const police=u.type==='ks_fr_mp';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);
 const draw=(x,y,k)=>{
  drawRhineDetailedFigure(ctx,x,y,k,police?'police':'nato');
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  if(police){
   // Field helmet replaces the source figure's peaked police cap.
   ctx.fillStyle='#4f684e';ctx.beginPath();ctx.ellipse(0,-23,6,4,0,Math.PI,Math.PI*2);ctx.fill();ctx.fillRect(-6,-23,12,3);ctx.strokeStyle='#a4b18b';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(-5,-21);ctx.lineTo(5,-21);ctx.stroke();
   ctx.fillStyle='#e1dec3';ctx.fillRect(-10,-6,4,5);ctx.fillStyle='#283c31';ctx.font='bold 2.7px sans-serif';ctx.textAlign='center';ctx.fillText('MP',-8,-2.5);
   for(const [i,c]of ['#506b8c','#e5e0c8','#ab5147'].entries()){ctx.fillStyle=c;ctx.fillRect(5+i*.8,-9,.8,2);}
  }else{ctx.fillStyle='#40583f';ctx.fillRect(-5,-6,3,1.5);ctx.fillRect(3,0,3,2);ctx.fillStyle='#8d7754';ctx.fillRect(2,-8,3,1.3);ctx.fillRect(-4,2,3,2);}
  ctx.restore();
 };
 draw(11,-4,.78);draw(-10,4,1.02);ctx.restore();
}
function drawPolishMotorRifleSKOT(ctx,cx,cy,size,u){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/33,size/33);
 ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing]||0);
 const ink='#2d382b',base='#838969',hi='#c0c4a0',shade='#5b644a',steel='#9da285';
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.7;ctx.stroke();};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;};
 e(3,9,29,43,'#11241b55');
 // Thick black rubber tyres: restrained shoulder tread and recessed steel rims.
 for(const sign of [-1,1])for(const y of [-27,-11,12,28]){
  const x=sign*22.5;
  e(x+.7,y+1,5,8,'#11201888');
  ctx.beginPath();ctx.moveTo(x-2.5,y-7.2);
  ctx.bezierCurveTo(x-5,y-6,x-5,y+5.8,x-2.5,y+7.2);
  ctx.bezierCurveTo(x-1,y+8.1,x+2,y+8.1,x+3.2,y+6.6);
  ctx.bezierCurveTo(x+5,y+4.7,x+5,y-4.8,x+3,y-6.8);
  ctx.bezierCurveTo(x+1.8,y-8,x-1,y-8,x-2.5,y-7.2);
  ctx.closePath();ctx.fillStyle=g(x-4,y,x+4,y,['#171d1b','#3c413b','#292e2a','#111b17']);ctx.fill();
  // Discrete chevron lugs wrap around the shoulders, not across the metal rim.
  for(let k=-5.4;k<=5.5;k+=2.15){
   p([[x-4.2,y+k],[x-2.8,y+k-.6],[x-1.8,y+k+.25],[x-3.6,y+k+1.05]],'#55594c');
   p([[x+1.8,y+k+.25],[x+3,y+k-.55],[x+4.2,y+k+.2],[x+3.5,y+k+1.1]],'#454b41');
   l(x-4,y+k+1.3,x-2.6,y+k+.9,'#171f1a',.45);
  }
  // Deep sidewall, retaining ring, concave olive wheel dish and projecting hub.
  e(x,y,2.7,5.2,'#1c231e');e(x,y,2.25,4.35,'#747a60');
  e(x+.15,y+.15,1.85,3.6,'#424d3b');e(x-.15,y-.25,1.45,3.05,g(x-2,y,x+2,y,['#8d9275','#657055','#394a36']));
  for(let i=0;i<6;i++){const a=i*Math.PI/3;e(x+Math.cos(a)*1.15,y+Math.sin(a)*2.15,.22,.32,'#a9ad8c');}
  e(x,y,.7,1.35,'#263829');e(x-.15,y-.25,.48,1.05,'#949a7d');
  // Fine dust on the outer rubber edge; keep the tyre visibly separate from hull.
  l(x-sign*2.9,y-5.6,x-sign*3.3,y-2.8,'#777b66',.4);
 }
 // Deep angular hull, narrow sloping bow and long rear troop compartment.
 p([[-19,-30],[-11,-40],[11,-40],[20,-29],[22,28],[17,38],[-18,38],[-22,28]],g(-22,0,22,0,[shade,base,hi,base,shade]));
 p([[-19,-29],[-10,-38],[10,-38],[19,-28],[15,-14],[-15,-14]],g(0,-38,0,-14,[hi,base,shade]));
 p([[-19,-25],[-15,-14],[-16,29],[-20,32]],shade);p([[19,-25],[15,-14],[16,29],[20,32]],'#a2a98a');
 p([[-15,5],[14,5],[17,32],[-17,32]],base);l(-14,7,-16,30,hi,.8);l(14,7,16,30,shade,1.1);
 // Driver's vision shutters and forward roof hatch.
 for(const x of [-10,4]){p([[x,-29],[x+7,-29],[x+6,-23],[x,-23]],shade);r(x+1,-27,5,2,'#3c5148');l(x,-29,x+7,-29,hi,.8);}
 r(-5,-35,10,3,base);for(const x of [-15,15]){e(x,-31,2.2,2.3,ink);e(x-.4,-31.5,1.3,1.3,'#c1bd8d');}
 // The small welded turret has flat faces, rather than a rounded tank dome.
 p([[-9,-13],[-5,-20],[6,-19],[12,-11],[10,0],[-8,1],[-12,-5]],shade);
 p([[-8,-13],[-4,-19],[5,-18],[10,-11],[7,-5],[-7,-5]],g(-9,0,10,0,[hi,base,shade]));
 p([[-10,-5],[-7,-5],[7,-5],[10,-11],[9,0],[-8,1]],base);l(-7,-5,7,-5,hi,.75);
 if(u.type==='ks_pl_skot_aa'){
  // Twin autocannon mount, two separate barrels and open ammunition boxes.
  r(-8,-19,16,12,ink);r(-7,-18,14,10,shade);r(-4,-25,8,14,base);
  for(const x of [-4,4]){r(x-1.4,-32,2.8,15,shade);l(x,-51,x,-28,ink,2.2);l(x-.45,-50,x-.45,-30,steel,.7);r(x-1.5,-52,3,3,ink);for(let y=-44;y<-32;y+=3)l(x-1,y,x+1,y,base,.7);}
  for(const x of [-11,7]){r(x,-16,4,9,shade);l(x+.5,-15,x+3.5,-15,hi,.7);for(let y=-13;y<-7;y+=2)l(x+1,y,x+3,y,'#baa66c',.65);}
  ctx.beginPath();ctx.arc(10,-23,3,0,Math.PI*2);ctx.strokeStyle=steel;ctx.lineWidth=.65;ctx.stroke();l(10,-26,10,-20,hi,.5);
 }else if(u.type==='ks_pl_skot_at'){
  // Two visibly finned missiles above the turret, with a central optical sight.
  r(-12,-16,24,4,ink);r(-11,-15,22,2,steel);
  for(const x of [-8,8]){r(x-2,-35,4,24,shade);p([[x,-42],[x-2,-35],[x+2,-35]],hi);r(x-1.5,-34,3,20,g(x-2,0,x+2,0,[hi,base,shade]));
   p([[x-1,-21],[x-5,-17],[x-5,-13],[x-1,-15]],base);p([[x+1,-21],[x+5,-17],[x+5,-13],[x+1,-15]],hi);e(x,-11,2,1,ink);}
  r(-3,-23,6,10,ink);r(-2.4,-22,4.8,8,base);r(-1.5,-23,3,2,'#78988b');
 }else{
  r(-1.8,-33,3.6,20,shade);p([[-1.8,-32],[1.8,-32],[2,-19],[-2,-19]],base);
  l(0,-50,0,-27,ink,2.3);l(-.5,-49,-.5,-30,steel,.7);r(-1.6,-51,3.2,3,ink);
  for(let y=-46;y<-33;y+=3){r(-1,y,2,.8,shade);}
 }
 r(3,-11,4,2,ink);r(3.5,-10.6,3,1,'#7d9987');
 // Rear troop hatches, hinges, tied-down tools, exhaust and handrails.
 for(const x of [-10,2]){p([[x,10],[x+8,10],[x+9,24],[x,24]],shade);r(x+.7,11,6.4,11,base);l(x+1,11,x+7,11,hi,.7);r(x+3,12,3,1.4,steel);}
 for(const x of [-17,17]){l(x,7,x,31,ink,1.5);l(x-.5,7,x-.5,31,hi,.7);for(const y of [8,19,29])r(x-1,y,2,2,steel);}
 r(-14,27,25,4,shade);for(let x=-13;x<11;x+=3)l(x,27,x,31,hi,.45);
 l(16,-13,19,-5,ink,3.5);l(16,-13,19,-5,base,2);e(18,-7,2.7,3.5,shade);l(17,-10,19,-4,hi,.65);
 l(-18,8,-18,28,'#7b7150',1.7);r(-20,25,4,5,steel);l(-17,12,-13,12,hi,.5);
 ctx.beginPath();ctx.moveTo(-11,33);ctx.bezierCurveTo(-4,37,10,36,13,30);ctx.strokeStyle=ink;ctx.lineWidth=1.1;ctx.stroke();
 l(12,21,17,44,ink,.65);l(-14,7,-18,-9,ink,.65);
 // Polish national marking, deliberately replacing the Czech roundel in the photo.
 r(-15,-8,4.5,2.3,'#e5e1ca');r(-15,-5.7,4.5,2.3,'#ae4c42');
 ctx.fillStyle='#d7d7bc';ctx.font='bold 4px sans-serif';ctx.textAlign='center';ctx.fillText('303',0,7);
 // Small fasteners and edge wear remain subordinate to the main silhouette.
 for(const [x,y]of [[-13,-16],[13,-16],[-13,4],[13,4],[-13,32],[13,32]]){e(x,y,.6,.6,hi);e(x+.2,y+.2,.25,.25,ink);}
 ctx.restore();
}
