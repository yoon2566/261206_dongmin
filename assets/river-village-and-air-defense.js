// 강변 마을과 냉전 다국적 대공 편성. 수송헬기는 설계만 등록한다.
const riverVillageData=Array.from({length:15},(_,y)=>Array.from({length:15},(_,x)=>{
 if(y===6||y===7)return x===4||x===10?5:4;
 if(x===4||x===10)return 8;
 if((y===4||y===9||y===11)&&[2,3,6,8,11,12].includes(x))return 3;
 if((x<3||x>12)&&y>1&&y<13)return 1;
 if((x===6||x===8)&&(y===2||y===12))return 2;
 return 0;
}));
MAPS.river_village={name:'강변 마을',desc:'논과 강변 주택, 정글과 두 교량을 이용하는 도하·우회 전장',data:riverVillageData,terrainRules:TERRAIN.slice(0,9).map(t=>({...t,...(t.id===0?{name:'논·밭',color:'#92955c'}:t.id===3?{name:'강변 마을',color:'#666a52'}:{})}))};
MAPS.vietnam3_river_village={...MAPS.river_village,name:'강변 마을 방어전',data:riverVillageData.map(r=>[...r])};
// 본부전·멀티(15×15)와 방어전(25×25)용 손으로 그린 강변 마을. 범례: . 논·밭  T 정글  ^ 언덕  # 강변 마을  ~ 강  = 교량  + 도로
// 굽이치는 강 하나가 폭을 바꾸며 흐르고, 도로가 건너는 곳에만 교량이 있다. 마을은 교량 머리에 모인다.
const RIVER_VILLAGE_SKIRMISH_LAYOUTS={
 15:[
  '.............TT',
  '........^.....T',
  '..+++....^##...',
  '..+.+++...+##~~',
  'T.++..++..+#~~T',
  'T#.+.##+#~=~~TT',
  '...++##+~~+.T..',
  '....+.~=~#++...',
  '~T..+.~+##.+...',
  '~~TT+~~+##.+.#.',
  '.~~~=~.++..+.TT',
  '..~~+...++++..T',
  '..####....+++..',
  'TT...^^........',
  'TTT...^........',
 ],
 25:[
  '.........TT.....+...TTTTT',
  '..+++....TTT....+....TTTT',
  '..+.+...#.....^^+.....TTT',
  'T.+.+++.....T..^++^....TT',
  'TT+^..+#...T.....+.^....~',
  'TT++^.+++.....#..+.....~~',
  'T..+..TT+........++#..~~~',
  'TT.+...T+++......#+#~~~~.',
  'T.#+.#.T.#+.#....#+~~~...',
  '..#++#~~~.++..T.T.=~~T.TT',
  '...#+~~~~~#+.TTT.~=~T.TTT',
  '~.~~=~~.~~#+#TT.~~+#..TTT',
  '~~~~+#TT.~~+#..~~~+#...TT',
  '~~~#+#TTT.~=#.~~~#+..#..T',
  '.~T#+..T...=~~~~T.+++...T',
  '..........#+~~~..T..+..TT',
  'TT.....^^.#+##......+#TT.',
  'TTT.....^..+++~~...++....',
  'TTTT.........+.~.#.+.....',
  'TTT..........++++..+..^#.',
  'TTTT......TT..TT++++.^...',
  'TTT......TTTT..#...++++..',
  'TT......TTTTT............',
  'TT......TTTT.............',
  'T.......TT...............',
 ],
};
function buildRiverVillageSkirmish(size){
 const legend={'.':0,T:1,'^':2,'#':3,'~':4,'=':5,'+':8},rows=RIVER_VILLAGE_SKIRMISH_LAYOUTS[size]||RIVER_VILLAGE_SKIRMISH_LAYOUTS[15];
 return rows.map(row=>[...row].map(ch=>legend[ch]));
}
MAPS.river_village.data=buildRiverVillageSkirmish(15);MAPS.river_village.desc='논과 강변 주택, 정글과 세 교량을 이용하는 도하·우회 전장';
const riverVillageSkirmishInit=initGame;
initGame=function(){if(selectedMap==='river_village'&&['headquarters','defense','multiplayer'].includes(gameMode))MAPS.river_village.data=buildRiverVillageSkirmish(gameMode==='defense'?DEFENSE_GRID_SIZE:HEADQUARTERS_GRID_SIZE);return riverVillageSkirmishInit();};
{const card=document.querySelector('[onclick*="river_village"] .fdesc');if(card)card.innerHTML='굽이치는 강과 교량 세 곳<br>본부전 수륙전차 양측 배치';}

const COLD_WAR_AIR_DEFENSE={
 coalition_gepard:{name:'서독 게파르트 대공전차',country:'west_germany',coalition:'nato',category:'tank',cost:285,hp:190,atk:35,move:4,range:3,airAtk:195,sym:'GEP',role:'레이더 대공 엄호 · 중전차 상대 취약'},
 coalition_praga:{name:'체코슬로바키아 M53/59 프라가',country:'czechoslovakia',coalition:'soviet',category:'tank',cost:170,hp:115,atk:30,move:5,range:2,airAtk:150,sym:'PRAGA',role:'트럭형 쌍열 대공포 · 저가 기동 엄호'}
};
for(const [type,d] of Object.entries(COLD_WAR_AIR_DEFENSE)){
 UNITS[type]={...d,minRange:1,visSize:24,atkNote:d.role+' · 지상 '+d.atk+' / 항공 '+d.airAtk,description:d.name+'. '+d.role+'. 항공기 공격에 특화되며 장갑 전차와의 정면 교전에는 불리합니다. 수치는 게임 밸런스용입니다.'};
 FACTION_UNIT_NAMES[d.coalition][type]=d.name;
 COALITION_EXPANSION_CANDIDATES.push({id:type,...d,status:'available'});
 const button=document.createElement('button');button.className='buy-btn';button.type='button';button.dataset.unitType=type;button.style.display='none';
 button.innerHTML='<span><span class="unit-name">'+d.name+'</span><span class="tag">'+d.role+'</span></span><span class="cost">'+d.cost+'G</span>';button.addEventListener('click',()=>buyUnit(type));
 const panel=document.querySelector('.buy-section');if(panel)(panel.querySelector('.buy-category[data-category="tank"]')||panel).appendChild(button);
}
const riverAAAvailability=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,faction){const d=COLD_WAR_AIR_DEFENSE[type];return d?['headquarters','defense','multiplayer'].includes(gameMode)&&d.coalition===faction:riverAAAvailability(type,faction);};
const riverAABuy=buyUnit;
buyUnit=function(type){if(COLD_WAR_AIR_DEFENSE[type]&&!isUnitTypeAvailableToFaction(type,playerFaction))return;return riverAABuy(type);};
const riverAAClassifier=isAntiAirVehicle;
isAntiAirVehicle=function(unit){return !!COLD_WAR_AIR_DEFENSE[unit?.type]||riverAAClassifier(unit);};
const riverAAAttack=getEffectiveAtk;
getEffectiveAtk=function(a,d){
 const value=riverAAAttack(a,d),spec=COLD_WAR_AIR_DEFENSE[a?.type];
 if(!spec||value<=0)return value;
 // Existing AA dispatch adds +100 against air and +45 against infantry/light armor.
 const oldBonus=d.category==='air'?100:(d.category==='infantry'||isLightArmoredTarget(d)?45:0);
 const desired=d.category==='air'?spec.airAtk:spec.atk;
 return Math.max(0,value+(desired-spec.atk-oldBonus)*getUnitDifficultyMultiplier(a));
};
const riverAAProduction=chooseAIProduction;
chooseAIProduction=function(){
 if(['headquarters','defense'].includes(gameMode)&&getPlayerUnits().some(u=>u.category==='air')&&!getEnemyUnits().some(isAntiAirVehicle)){
  const t=Object.keys(COLD_WAR_AIR_DEFENSE).find(t=>COLD_WAR_AIR_DEFENSE[t].coalition===getFactionKeyForOwner('enemy'));
  if(t&&gold.enemy>=getUnitPurchaseCost(t,'enemy'))return t;
 }
 return riverAAProduction();
};
function drawColdWarAirDefense(ctx,cx,cy,size,facing,type){
 const truck=type==='coalition_praga';ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);if(facing==='down')ctx.rotate(Math.PI);
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
 oval(2,5,22,29,'#0005');
 if(truck){
  for(const x of [-18,12])for(const y of [-18,7,20]){box(x,y,6,9,'#17241c');line(x+1,y+2,x+5,y+2,'#859279');}
  box(-13,-27,26,54,'#334831');box(-12,-26,24,20,'#89916a');box(-10,-23,8,7,'#203f44');box(2,-23,8,7,'#203f44');
  box(-11,-5,22,29,'#687650');for(const x of [-10,9])line(x,-3,x,23,'#b2b58b');
  oval(0,10,10,9,'#31482c');box(-11,0,22,11,'#a2a77a');
  for(const x of [-4,4]){box(x-2,-23,4,33,'#344635');line(x-.5,-22,x-.5,7,'#c0c5a1',1.1);box(x-3,-25,6,3,'#25382b');box(x-3,7,6,7,'#b5b18b');}
  box(-10,-14,3,3,'#e0d7a3');box(7,-14,3,3,'#e0d7a3');
 }else{
  for(const x of [-19,13]){box(x,-27,6,54,'#253029');for(let y=-25;y<27;y+=3)line(x,y,x+6,y,'#9da58c',.7);}
  box(-13,-26,26,51,'#65765d');box(-11,-24,22,10,'#9da786');box(-10,15,20,8,'#3c4e3e');for(let y=16;y<23;y+=2)line(-9,y,9,y,'#8f9d80');
  oval(0,-2,12,13,'#334b3b');box(-10,-13,20,23,'#94a381');box(-7,-10,14,17,'#718865');
  for(const x of [-13,13]){box(x-2,-32,4,35,'#354c3d');line(x-.5,-30,x-.5,-1,'#c6ccb0');box(x-3,-34,6,3,'#263d31');}
  box(-3,9,6,12,'#405646');oval(0,19,9,3,'#b1bca5');for(const x of [-6,-3,0,3,6])line(x,17,x,21,'#506753',.6);
  oval(0,-10,4,4,'#3e5646');oval(-.6,-10.7,2.8,2.8,'#afbaa0');
 }
 line(-9,27,9,27,'#c0c4a1');ctx.restore();
}
// No UNITS registration or purchase buttons until loading, safe landing, and loss handling are ready.
const TRANSPORT_HELICOPTER_PLANS=Object.freeze([
 Object.freeze({id:'transport_uh1d',name:'UH-1D 휴이 수송헬기',coalition:'nato',category:'air',status:'planned',capacity:2,passengers:'infantry',landing:'빈 평야·도로',role:'보병 공중 수송'}),
 Object.freeze({id:'transport_mi8',name:'Mi-8T 수송헬기',coalition:'soviet',category:'air',status:'planned',capacity:3,passengers:'infantry',landing:'빈 평야·도로',role:'보병 대량 수송'})
]);

// Campaign models follow the named vehicle, including the Czech reskins.
const CAMPAIGN_AA_PROFILES={
 duster:{name:'M42 더스터',role:'개방형 포탑·쌍열 40mm·노출된 승조원',trait:'정지 대공 사격 +10',bonus:'stationary',barrels:2,radar:false},
 zsu57:{name:'ZSU-57-2',role:'넓은 개방형 포탑·긴 쌍열 57mm·대형 탄약함',trait:'지상 보병 상대 공격 +10',bonus:'infantry',barrels:2,radar:false},
 vulcan:{name:'M163 VADS',role:'작은 상자형 차체·6총열 회전포·측면 거리측정기',trait:'거리 2칸 이내 항공기 공격 +15',bonus:'near',barrels:6,radar:true},
 shilka:{name:'ZSU-23-4 실카',role:'낮은 밀폐 포탑·4연장 기관포·후방 접시형 레이더',trait:'이동 후 대공 사격 +10',bonus:'mobile',barrels:4,radar:true},
 gepard:{name:'게파르트형 대공전차',role:'대형 포탑 양옆의 기관포·후방 탐색 레이더',trait:'정지 대공 사격 +10',bonus:'stationary',barrels:2,radar:true},
 praga:{name:'M53/59 프라가',role:'6륜 트럭·개방 적재함·쌍열 기관포·무레이더',trait:'이동 후 대공 사격 +10',bonus:'mobile',barrels:2,radar:false,truck:true},
 kugel:{name:'쿠겔블리츠형 대공전차',role:'둥근 구형 밀폐 포탑·가까이 붙은 쌍열포',trait:'거리 2칸 이내 항공기 공격 +15',bonus:'near',barrels:2,radar:false},
 taisei:{name:'타이세이 대공전차',role:'일본제 궤도 차체·각진 포탑·측면 쌍열포',trait:'정지 대공 사격 +10',bonus:'stationary',barrels:2,radar:false},
 vintage:{name:'북베트남 야전 개조 대공차량',role:'손상된 궤도 차체·외부 단장포·용접 철판·녹슨 적재함',trait:'정지 대공 사격 +10',bonus:'stationary',barrels:1,radar:false,damaged:true},
 truck:{name:'기동 대공 트럭',role:'트럭 적재함·개방 대공포좌·방탄판',trait:'이동 후 대공 사격 +10',bonus:'mobile',barrels:2,radar:false,truck:true}
};
function getCampaignAirDefenseProfile(unit){
 if(gameMode!=='campaign'||!unit)return null;
 let key=({m42a1:'duster',zsu57:'zsu57',m163:'vulcan',shilka:'shilka',nva_vintage_aa:'vintage',aa_vehicle:'truck',coalition_gepard:'gepard',coalition_praga:'praga'})[unit.type];
 if(campaignId==='slovak_spring'&&unit.type==='zsu57'&&getCampaignSideForOwner(unit.owner)==='nationalist')key='praga';
 return CAMPAIGN_AA_PROFILES[key]||null;
}
const campaignAAEffectiveAttack=getEffectiveAtk;
getEffectiveAtk=function(a,d){const value=campaignAAEffectiveAttack(a,d),profile=getCampaignAirDefenseProfile(a);if(!profile||value<=0)return value;
 if(profile.bonus==='infantry')return d.category==='infantry'?value+10:value;
 if(d.category!=='air')return value;
 const qualifies=profile.bonus==='stationary'?!a.hasMoved:profile.bonus==='mobile'?!!a.hasMoved:getDistance(a.x,a.y,d.x,d.y)<=2;
 return qualifies?value+(profile.bonus==='near'?15:10):value;
};
function drawCampaignAirDefenseModel(ctx,cx,cy,size,facing,p){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const ink='#293b30',base=p.damaged?'#797a51':'#778667',light='#b9c097';
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 oval(1,6,25,29,'#061b1755');
 if(p.truck){for(const x of [-18,12])for(const y of [-19,7,19]){box(x,y,6,9,'#24332a');line(x+1,y+1,x+5,y+1,'#819278',.7);}box(-13,-26,26,51,ink);box(-12,-25,24,17,base);box(-10,-23,8,7,'#3b5951');box(2,-23,8,7,'#3b5951');line(-10,-22,-4,-22,'#bdcbb0',.7);line(3,-22,9,-22,'#bdcbb0',.7);box(-11,-6,22,29,'#66734f');for(const x of [-11,10])line(x,-5,x,23,light,1);}
 else{for(const x of [-18,12]){box(x,-25,6,50,'#26372a');for(let y=-24;y<25;y+=3)line(x,y,x+6,y,'#98a084',.7);}box(-12,-24,24,47,base);box(-10,-22,20,7,'#a7b18a');box(-9,15,18,7,'#354f38');for(let y=16;y<22;y+=2)line(-8,y,8,y,'#919d79',.7);}
 const open=p.truck||!p.radar&&p!==CAMPAIGN_AA_PROFILES.kugel;
 if(p===CAMPAIGN_AA_PROFILES.kugel){oval(0,0,13,13,ink);oval(-1,-1,11,11,base);oval(-3,-4,6,7,'#a8b18a');}
 else{box(-12,-9,24,23,ink);box(-11,-8,22,21,open?'#3c513b':base);if(open){for(const x of [-11,8])box(x,-7,3,20,'#a7ac82');box(-9,10,18,3,base);}else{box(-8,-6,16,14,'#8e9f78');line(-8,-5,8,-5,light,.8);}}
 const length=p===CAMPAIGN_AA_PROFILES.zsu57?40:p===CAMPAIGN_AA_PROFILES.vulcan?27:p.damaged?35:34;
 const xs=p.barrels===1?[0]:p.barrels===4?[-6,-2,2,6]:p.barrels===6?[-2.5,-1.5,-.5,.5,1.5,2.5]:p===CAMPAIGN_AA_PROFILES.gepard||p===CAMPAIGN_AA_PROFILES.taisei?[-13,13]:[-5,5];
 for(const x of xs){line(x,1,x,-length,ink,p.barrels===6?.7:3.3);line(x-.5,-3,x-.5,-length+2,light,p.barrels===6?.3:.65);if(p.barrels!==6){box(x-2,-length-2,4,3,ink);box(x-3,-1,6,6,base);}}
 if(p.barrels===6){for(const y of [-24,-15,-5])box(-4,y,8,2,'#929f7f');box(-5,-28,10,3,ink);}
 if(open){for(const x of [-7,7]){oval(x,6,2.7,3,'#bca782');oval(x,4,3.3,2.6,'#748663');box(x-3,9,6,4,'#667a55');}box(-10,16,8,5,'#9d9466');line(-9,17,-3,17,light,.7);}
 if(p.radar){line(0,10,0,21,ink,3);oval(0,20,9,3,light);line(-8,20,8,20,'#526c50',.8);for(const x of [-6,-3,0,3,6])line(x,18,x,22,'#526c50',.5);if(p===CAMPAIGN_AA_PROFILES.vulcan){oval(11,-3,4,4,ink);oval(11,-3,3,3,'#b0bb97');}}
 if(p.damaged){for(const [x,y]of [[-11,-17],[5,17],[-9,6]]){box(x,y,6,5,'#8e6646');line(x,y,x+5,y+4,'#b39c68',.7);}line(11,-14,8,-7,'#d0bc89',1);line(-12,17,-7,20,'#d0bc89',1);}
 for(const x of [-10,10])for(const y of [-19,13,21])oval(x,y,.7,.7,light);line(-9,24,9,24,'#a1ad87',1);ctx.restore();
}
function drawM41A3WalkerBulldog(ctx,cx,cy,size,facing){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/23,size/23);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const ink='#2b382b',base='#8b8a5f',light='#c3bb8d';
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const poly=(p,c)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.9;ctx.stroke();};
 oval(1,6,24,27,'#071b1755');
 for(const x of [-15,15]){box(x-4,-24,8,48,'#2b352b');for(let y=-23;y<24;y+=3){box(x-3,y,6,1,'#9c9c7c');box(x-2,y+1,4,1,'#526048');}for(let y=-18;y<=18;y+=9){oval(x,y,2.9,3.1,'#687650');oval(x,y,1,1,'#bbb68b');}}
 poly([[-12,-23],[12,-23],[14,-15],[13,23],[-13,23],[-14,-15]],base);box(-12,-17,3,35,'#b6b282');line(11,-16,11,18,'#596b45',1.5);
 box(-10,12,20,10,'#3d5237');for(let y=13;y<22;y+=1.8)line(-9,y,9,y,'#9d9e74',.7);box(-9,-20,8,6,'#a3a777');box(-8,-19,6,1,ink);
 poly([[-11,-10],[-6,-15],[6,-14],[12,-8],[11,10],[8,16],[-8,16],[-11,8]],'#6e7950');poly([[-10,-9],[-5,-13],[1,-12],[-5,8]],'#a5ab7a');box(-7,10,14,5,'#8f9568');line(-6,12,6,12,light,.6);
 line(0,-12,0,-40,ink,5.5);line(-.7,-13,-.7,-39,'#9ba375',3.7);line(-1.2,-15,-1.2,-37,light,.6);box(-4,-43,8,5,'#3c5037');box(-3,-42,2,3,'#bbc49a');box(1,-42,2,3,'#bbc49a');box(-4,-15,8,6,'#9ba173');
 oval(6,1,4.3,4.5,ink);oval(5.5,.5,3.2,3.3,'#a8ae7b');oval(-5,2,3.7,4,ink);oval(-5,1.5,2.7,3,'#a8ae7b');line(7,-1,8,-19,ink,1.4);box(5,-4,4,5,'#6f7f52');line(-8,7,-12,24,ink,.7);
 for(const x of [-10,10]){oval(x,-21,1.8,1.7,'#d4cd9b');box(x-2,17,4,6,'#88734e');for(const y of [-12,9,21])oval(x,y,.65,.65,light);}box(-7,23,14,2,'#526440');
 ctx.restore();
}
const campaignAAUpdateUI=updateUI;
const campaignAAOldClassic=draw1950sCampaignAntiAir;
draw1950sCampaignAntiAir=function(ctx,cx,cy,size,facing,type){const profile=CAMPAIGN_AA_PROFILES[type==='m42a1'?'duster':type==='zsu57'?'zsu57':''];return profile?drawCampaignAirDefenseModel(ctx,cx,cy,size,facing,profile):campaignAAOldClassic(ctx,cx,cy,size,facing,type);};
drawM163VADS=function(ctx,cx,cy,size,color,facing){drawCampaignAirDefenseModel(ctx,cx,cy,size,facing,CAMPAIGN_AA_PROFILES.vulcan);};
drawZSU234Shilka=function(ctx,cx,cy,size,color,facing){drawCampaignAirDefenseModel(ctx,cx,cy,size,facing,CAMPAIGN_AA_PROFILES.shilka);};
drawM5359Praga=function(ctx,cx,cy,size,facing){drawCampaignAirDefenseModel(ctx,cx,cy,size,facing,CAMPAIGN_AA_PROFILES.praga);};
drawColdWarAirDefense=function(ctx,cx,cy,size,facing,type){drawCampaignAirDefenseModel(ctx,cx,cy,size,facing,CAMPAIGN_AA_PROFILES[type==='coalition_praga'?'praga':'gepard']);};
updateUI=function(){const result=campaignAAUpdateUI(),unit=getUnitById(selectedUnitId),profile=getCampaignAirDefenseProfile(unit);if(profile){const note=document.createElement('p');note.className='campaign-aa-trait';note.style.cssText='font-size:12px;line-height:1.6;color:#c5d3b7';note.textContent=profile.name+' · '+profile.role+' · '+profile.trait;document.getElementById('unitInfo').appendChild(note);}return result;};
COALITION_EXPANSION_CANDIDATES.push(...TRANSPORT_HELICOPTER_PLANS);
VIETNAM_WAR_MISSION_THREE_UNIT_NAMES.people.vn_boarding_raider='인민군 강변 기습대';
const riverVillageStrategies=getCampaignStrategies;
getCampaignStrategies=function(owner='player'){
 const skills=riverVillageStrategies(owner);
 if(gameMode!=='campaign'||campaignId!=='vietnam_war'||campaignMission!==3)return skills;
 return skills.map(s=>({...s,...(s.name==='전함 무기고 오픈'?{name:'강변기지 무기고 개방',weaponName:'기지 소총·기관총 재보급'}:{})}));
};
const riverVillageTerrain=drawTerrain;
drawTerrain=function(ctx){
 riverVillageTerrain(ctx);
 if(!['river_village','vietnam3_river_village'].includes(selectedMap))return;
 ctx.save();
 for(let y=0;y<GRID_HEIGHT;y++)for(let x=0;x<GRID_WIDTH;x++){
  const id=map[y][x].terrain,px=x*CELL,py=y*CELL;
  if(id===0){ctx.strokeStyle='#d0ca7c44';ctx.lineWidth=1;for(let n=7;n<CELL;n+=9){ctx.beginPath();ctx.moveTo(px+4,py+n);ctx.lineTo(px+CELL-4,py+n-3);ctx.stroke();}}
  if(id===3){ctx.fillStyle='#322b22';ctx.fillRect(px+CELL*.2,py+CELL*.29,CELL*.62,CELL*.5);ctx.fillStyle='#c5b38b';ctx.fillRect(px+CELL*.2,py+CELL*.25,CELL*.55,CELL*.45);ctx.fillStyle='#815b41';ctx.beginPath();ctx.moveTo(px+CELL*.1,py+CELL*.36);ctx.lineTo(px+CELL*.48,py+CELL*.1);ctx.lineTo(px+CELL*.85,py+CELL*.36);ctx.closePath();ctx.fill();ctx.fillStyle='#3b4439';ctx.fillRect(px+CELL*.42,py+CELL*.49,CELL*.13,CELL*.22);ctx.fillStyle='#496466';ctx.fillRect(px+CELL*.25,py+CELL*.46,CELL*.12,CELL*.1);}
 }
 ctx.restore();
};
organizePurchaseButtons();
