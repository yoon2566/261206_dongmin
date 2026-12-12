// Composite game scenarios. Maps, unit statistics and deployments are game abstractions.
const AFGHAN_MISSIONS_23={2:{name:'판지시르의 그림자',key:'afghan_panjshir',size:23,limit:22,year:1982},3:{name:'살랑의 생명선',key:'afghan_salang',size:25,limit:24,year:1985}};
// Candidate data only: do not register these in UNITS or the purchase/AI rosters yet.
const AFGHAN_PREPARED_UNITS={
 af_mj_guide:{name:'무자헤딘 산악 길잡이',category:'infantry',plannedCost:75,fromMission:4,role:'산악 우회로 확보 · 주변 보병 기동 보조',status:'prepared'},
 af_mj_field_medic:{name:'무자헤딘 야전 의무반',category:'infantry',plannedCost:90,fromMission:4,role:'인접 보병 1개 회복 · 치료 시 행동 소모 · 차량 수리 불가',status:'prepared'},
 af_mj_ambush_engineer:{name:'무자헤딘 매복 공병반',category:'infantry',plannedCost:110,fromMission:5,role:'게임용 도로 장애물 배치 · 철수로 지연 · 제한 횟수와 제거 수단 필요',status:'prepared'}
};
// Mission design data is shared by playable missions, briefings and objective limits.
const AFGHAN_PREPARED_MISSIONS={
 4:{name:'산길을 여는 자',year:1987,size:25,limit:26,status:'prepared',
  terrain:'협곡을 관통하는 굽은 보급로 · 양쪽 산악 능선 · 바위 엄폐호 · 돌다리 · 남쪽 보급 거점',
  sovietGoal:'소련 본부를 지키며 수송차 5대 중 3대를 남쪽 보급 거점으로 통과',
  mujahideenGoal:'수송차 3대 파괴 또는 26라운드 지연, 소련 본부 파괴',
  focus:'스팅어 도입 · 정찰기로 은신 탐지 후 지상군으로 방공반 제거',
  startingStingers:2,airRecon:1,convoys:5,convoysRequired:3,
  skills:['af_partial_mobilization','af_second_great_game','af_covert_us_aid','af_graveyard_of_empires']},
 5:{name:'마지막 철수',year:1989,size:27,limit:28,status:'prepared',
  terrain:'남쪽 집결지에서 북쪽 국경으로 향하는 철수로 · 산악 매복 구역 · 아무다리야강의 우정의 다리',
  sovietGoal:'소련 본부를 지키며 지정 철수 부대 8개 중 5개 이상을 북쪽 출구로 이동',
  mujahideenGoal:'지정 철수 부대 4개 이상 파괴, 28라운드 지연 또는 소련 본부 파괴',
  focus:'공중 수송에 의존하기 어려운 철수전 · 정찰과 후위 엄호 · 출구 도달 즉시 중복 없이 집계',
  startingStingers:3,airRecon:1,evacuationUnits:8,evacuationRequired:5,
  skills:['af_partial_mobilization','af_second_great_game','af_covert_us_aid','af_graveyard_of_empires']}
};
for(const mission of [4,5]){const d=AFGHAN_PREPARED_MISSIONS[mission];d.status='available';AFGHAN_MISSIONS_23[mission]={...d,key:mission===4?'afghan_supply_route':'afghan_withdrawal'};}
function getAfghanRoadX(y,mission=campaignMission){return mission===5?13+Math.round(3*Math.sin(y*.23)):mission===4?10+Math.round(3*Math.sin(y*.27)):getSalangRoadX(y);}
function getAfghanLateExit(){const n=AFGHAN_MISSIONS_23[campaignMission].size,y=campaignMission===5?0:n-1;return {x:getAfghanRoadX(y),y};}
function buildAfghanLateMap(mission){
 const n=AFGHAN_MISSIONS_23[mission].size,a=Array.from({length:n},()=>Array(n).fill(0));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const distance=Math.abs(x-getAfghanRoadX(y,mission));
  if(distance>=4)a[y][x]=(x*3+y)%7===0?11:2;
  if(distance===3&&y%3!==0)a[y][x]=12;
 }
 for(const y of mission===4?[11,18]:[5,17])for(let x=0;x<n;x++)a[y][x]=4;
 for(let y=0;y<n;y++)for(let dx=-1;dx<=1;dx++)a[y][getAfghanRoadX(y,mission)+dx]=a[y][getAfghanRoadX(y,mission)+dx]===4?5:8;
 // Clear staging zones without cutting through the river rows.
 for(let y=0;y<=3;y++)for(let x=7;x<=15;x++)a[y][x]=8;
 for(let y=n-4;y<n;y++)for(let x=mission===5?10:18;x<=(mission===5?16:22);x++)a[y][x]=0;
 if(mission===5){for(let y=0;y<3;y++)for(let x=1;x<=5;x++)a[y][x]=0;for(let y=n-4;y<n;y++)for(let dx=-1;dx<=1;dx++)a[y][getAfghanRoadX(y,mission)+dx]=8;a[26][18]=0;}
 return a;
}
function setupAfghanLateForces(){
 selectedMap=getAfghanMissionMapKey();afghanExtendedProgress={held:0,lastRound:-1,spawned:0,escaped:0,evacuationIds:[]};
 const sov=afghanOwner('nationalist'),muj=afghanOwner('people'),mission=campaignMission;
 gold={[sov]:mission===4?650:500,[muj]:500};
 const force=(type,owner,x,y,extra={})=>{map[y][x].terrain=[2,5,8,12].includes(map[y][x].terrain)?map[y][x].terrain:0;return spawnUnit(type,owner,x,y,{purchaseCost:0,...extra});};
 if(mission===4){
  force('hq',sov,10,0,{hp:600,maxHp:600});force('hq',muj,20,24,{hp:450,maxHp:450});force('af_su_recon_air',sov,13,0);
  for(const [type,x,y]of [['af_su_t62',8,1],['af_su_bmp1',10,2],['af_su_heavy',12,1],['af_su_mountain',9,3],['af_su_mountain',13,3],['af_su_conscript',8,2],['af_su_d30',12,2],['af_su_grenadiers',7,2],['af_su_at_team',14,2],['af_su_mortar',14,1],['af_su_hind',15,0]])force(type,sov,x,y);
 }else{
  force('hq',sov,13,26,{hp:650,maxHp:650});force('hq',muj,3,0,{hp:450,maxHp:450});force('af_su_recon_air',sov,18,26);
  for(const [type,x,y]of [['af_su_t62',11,25],['af_su_t62',15,25],['af_su_bmp1',12,24],['af_su_bmp1',14,24],['af_su_heavy',10,25],['af_su_heavy',16,25],['af_su_mountain',11,24],['af_su_conscript',15,24]]){
   const u=force(type,sov,x,y,{afEvacuationObjective:true});afghanExtendedProgress.evacuationIds.push(u.id);
  }
  for(const [type,x,y]of [['af_su_d30',13,25],['af_su_grenadiers',10,24],['af_su_at_team',16,24],['af_su_mortar',14,25],['af_su_hind',17,26]])force(type,sov,x,y);
 }
 const positions=mission===4?[[5,6],[16,8],[6,13],[16,15],[5,19],[17,21],[6,16],[18,20],[7,9],[15,17]]:[[7,6],[20,8],[6,12],[21,14],[7,18],[20,20],[6,16],[15,18],[8,8],[18,12],[9,19]];
 const types=['af_mj_light','af_mj_light','af_mj_rpg','af_mj_rpg','af_mj_sniper','af_mj_sniper','af_mj_b10','af_mj_dshk','af_mj_stinger','af_mj_stinger','af_mj_stinger'];
 positions.forEach(([x,y],i)=>{map[y][x].terrain=i%2?12:2;force(types[i],muj,x,y);});
 const jeepPos=mission===4?{x:19,y:23}:{x:4,y:1};force('af_mj_tow_jeep',muj,jeepPos.x,jeepPos.y);
 if(mission===4)spawnAfghanConvoy();
}
function getAfghanLateLivingObjectives(){const sov=afghanOwner('nationalist');return units.filter(u=>u.hp>0&&u.owner===sov&&(campaignMission===5?afghanExtendedProgress.evacuationIds.includes(u.id):u.convoyObjective));}
function checkAfghanLateVictory(){
 if(gameOver)return true;
 const d=AFGHAN_MISSIONS_23[campaignMission],sov=afghanOwner('nationalist'),exit=getAfghanLateExit();
 const baseAlive=units.some(u=>u.type==='hq'&&u.owner===sov&&u.hp>0);
 for(const u of getAfghanLateLivingObjectives())if(!u.transportId&&u.y===exit.y&&Math.abs(u.x-exit.x)<=1){
  afghanExtendedProgress.escaped++;units=units.filter(v=>v.id!==u.id);if(selectedUnitId===u.id){selectedUnitId=null;validMoves=[];validAttacks=[];}
  addLog((campaignMission===5?'지정 부대 철수':'보급 차량 통과')+' · '+afghanExtendedProgress.escaped+'/'+(campaignMission===5?5:3),sov);
 }
 if(campaignMission===4)spawnAfghanConvoy();
 const total=campaignMission===5?8:afghanExtendedProgress.spawned,living=getAfghanLateLivingObjectives().length,lost=total-afghanExtendedProgress.escaped-living;
 const success=baseAlive&&afghanExtendedProgress.escaped>=(campaignMission===5?5:3),failed=!baseAlive||lost>=(campaignMission===5?4:3)||campaignTurnsElapsed>=d.limit;
 if(!success&&!failed)return false;
 gameOver=true;const win=campaignSide==='nationalist'?success:!success;
 document.getElementById('victoryText').textContent=d.name+' · '+(win?'임무 성공':'임무 실패');
 document.getElementById('victoryDetail').textContent=!baseAlive?'소련군 본부가 파괴되었습니다.':success?(campaignMission===5?'지정 부대 5개 이상이 국경 철수를 완료했습니다.':'보급 차량 3대가 남쪽 보급 거점에 도착했습니다.'):'무자헤딘이 '+(lost>=(campaignMission===5?4:3)?'임무 병력의 손실을 누적시켜 진격을 저지했습니다.':'제한 시간 동안 이동을 저지했습니다.');
 document.getElementById('victoryOverlay').classList.add('show');return true;
}
function getAfghanLateObjective(u){
 const exit=getAfghanLateExit(),sov=afghanOwner('nationalist'),targets=getAfghanLateLivingObjectives();
 if(u.owner===sov&&(u.convoyObjective||afghanExtendedProgress.evacuationIds.includes(u.id))){const y=campaignMission===5?Math.max(0,u.y-3):Math.min(exit.y,u.y+3);return {x:getAfghanRoadX(y),y};}
 const nearest=targets.sort((a,b)=>getDistance(u.x,u.y,a.x,a.y)-getDistance(u.x,u.y,b.x,b.y))[0];
 if(nearest){if(u.owner===sov)return {x:nearest.x,y:Math.max(0,Math.min(GRID_HEIGHT-1,nearest.y+(campaignMission===5?-2:2)))};return {x:nearest.x,y:nearest.y};}
 return exit;
}
function getAfghanLateBriefing(side,mission=campaignMission){const d=AFGHAN_MISSIONS_23[mission];return side==='nationalist'?d.sovietGoal+'. 정찰기로 은신을 탐지하고 지상군으로 스팅어를 견제하세요.':d.mujahideenGoal+'. 산악 은신·스팅어와 제국의 무덤을 활용하세요.';}
function updateAfghanLateUI(){
 const d=AFGHAN_MISSIONS_23[campaignMission],living=getAfghanLateLivingObjectives().length,total=campaignMission===5?8:afghanExtendedProgress.spawned,lost=total-afghanExtendedProgress.escaped-living;
 document.getElementById('modeDisplay').textContent=d.name+' · '+campaignTurnsElapsed+'/'+d.limit+'라운드 · '+(campaignMission===5?'철수 ':'보급 통과 ')+afghanExtendedProgress.escaped+'/'+(campaignMission===5?5:3)+' · 손실 '+lost;
 document.getElementById('turnIndicator').textContent=d.name+' · '+(turn==='player'?'내 턴':'상대 턴')+' '+turnNum;
 document.querySelector('.legend').textContent='산악 보병 자동 은신 · 정찰기 주변 3칸 탐지 · 스팅어 대공 전용 · 금색 '+(campaignMission===5?'북쪽 국경: 지정 병력 5개 철수':'남쪽 출구: 수송차 3대 통과');
 const u=getUnitById(selectedUnitId);if(u?.afEvacuationObjective){const p=document.createElement('p');p.textContent='지정 철수 부대 · 북쪽 금색 국경으로 이동 · 구매 병력은 철수 수에 포함되지 않음';p.style.color='#efcf81';document.getElementById('unitInfo').appendChild(p);}
}
function drawAfghanLateExit(ctx){
 const exit=getAfghanLateExit();ctx.save();ctx.strokeStyle='#f1ce6e';ctx.lineWidth=3;ctx.strokeRect((exit.x-1)*CELL+2,exit.y*CELL+2,3*CELL-4,CELL-4);
 ctx.fillStyle='#f2d483';ctx.font='bold '+Math.max(10,CELL*.28)+'px sans-serif';ctx.textAlign='center';ctx.fillText(campaignMission===5?'국경 철수':'보급 거점',(exit.x+.5)*CELL,(exit.y+.65)*CELL);ctx.restore();
}
function drawAfghanEvacuationMarker(ctx,u,cx,cy,s){
 if(!isAfghanBattle()||campaignMission!==5||!afghanExtendedProgress.evacuationIds.includes(u.id))return;
 ctx.save();ctx.strokeStyle='#efcc70';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(cx+s*.7,cy-s*.65,5,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#efcc70';ctx.font='bold 7px sans-serif';ctx.textAlign='center';ctx.fillText('↑',cx+s*.7,cy-s*.65+2.5);ctx.restore();
}
const afghanLateSell=getUnitSellBlockReason;
getUnitSellBlockReason=function(u){return isAfghanBattle()&&u?.afEvacuationObjective?'지정 철수 부대는 판매 불가':afghanLateSell(u);};
function getAfghanMissionMapKey(mission=campaignMission){return AFGHAN_MISSIONS_23[mission]?.key||'afghan_kabul';}
function isAfghanExtendedMission(){return isAfghanBattle()&&!!AFGHAN_MISSIONS_23[campaignMission];}
const AFGHAN_NEW_UNITS={
 af_su_bmp1:{name:'소련 BMP-1 기계화보병대대',category:'tank',cost:210,hp:190,atk:70,move:4,range:2,minRange:1,visSize:24,sym:'BMP1',atkNote:'보병 상대 공격 +25 · 탑승 보병을 포함한 단일 부대 · 별도 승하차 없음'},
 af_mj_b10:{name:'무자헤딘 구형 B-10 무반동포반',category:'artillery',cost:100,hp:75,atk:45,move:1,range:4,minRange:2,visSize:22,sym:'B10',atkNote:'구형 82mm 무반동포 · 전차 상대 공격 +65 · 이동 후 사격 불가 · 대공 공격 불가'},
 af_su_convoy:{name:'소련 군수 수송차',category:'tank',cost:0,hp:140,atk:0,move:3,range:1,minRange:1,visSize:23,sym:'SUP',atkNote:'살랑 임무 목표 · 공격·구매 불가 · 5대 중 3대 통과 필요'}
};
for(const [type,data]of Object.entries(AFGHAN_NEW_UNITS)){
 AFGHAN_UNITS[type]={...data};UNITS[type]={...data};
 if(type==='af_su_convoy')continue;
 const button=document.createElement('button');button.type='button';button.className='buy-btn campaign-only';button.dataset.unitType=type;button.style.display='none';
 button.innerHTML='<span><span class="unit-name">'+data.name+'</span><span class="tag">'+data.atkNote+'</span></span><span class="cost">'+data.cost+'G</span>';button.onclick=()=>buyUnit(type);
 document.querySelector('.buy-category[data-category="'+data.category+'"]').appendChild(button);
}
function buildAfghanPanjshirMap(){
 const n=23,a=Array.from({length:n},()=>Array(n).fill(0));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if(x===11)a[y][x]=4;
  if((x>=3&&x<=6)||(x>=16&&x<=19))a[y][x]=(x+y)%5===0?11:2;
  if(x===2||x===20||x===9||x===13)a[y][x]=8;
 }
 for(const y of [5,11,17])for(let x=2;x<=20;x++)a[y][x]=x===11?5:8;
 for(const [x,y]of [[7,6],[15,8],[7,12],[15,15],[7,18]])a[y][x]=12;
 for(const [x,y]of [[8,7],[10,7],[12,11],[14,11],[8,17],[10,17]])a[y][x]=3;
 for(const y of [0,1,2,3,20,21,22])for(let x=8;x<=14;x++)a[y][x]=8;
 return a;
}
// Horizontal stone crossing over the north–south valley stream; terrain ID stays 5.
function drawAfghanStoneBridge(ctx,px,py,size,vertical=false){
 ctx.save();ctx.translate(px,py);ctx.scale(size/60,size/60);
 if(vertical){ctx.translate(30,30);ctx.rotate(Math.PI/2);ctx.translate(-30,-30);}
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 box(0,0,60,60,'#476e73');for(const y of [8,53]){ctx.beginPath();ctx.moveTo(5,y);ctx.quadraticCurveTo(15,y-3,25,y);ctx.strokeStyle='#91b4ae';ctx.lineWidth=.7;ctx.stroke();}
 box(2,23,58,27,'#203c3c55');box(0,16,60,27,'#a39c82');
 // Staggered paving stones, with a clear west–east route between parapets.
 for(let row=0;row<4;row++){const y=19+row*5.5;line(0,y,60,y,'#756f5c',.65);for(let x=(row%2?-5:4);x<60;x+=12){line(Math.max(0,x),y,Math.max(0,x),y+5.5,'#756f5c',.65);line(Math.max(0,x)+1,y+1,Math.min(60,x+10),y+1,'#c9c1a6',.45);}}
 // Visible stone arch face and two abutments above the river.
 box(0,40,60,10,'#827d66');ctx.beginPath();ctx.moveTo(14,50);ctx.quadraticCurveTo(30,30,46,50);ctx.closePath();ctx.fillStyle='#36575a';ctx.fill();
 ctx.beginPath();ctx.moveTo(12,50);ctx.quadraticCurveTo(30,26,48,50);ctx.strokeStyle='#c0b697';ctx.lineWidth=3;ctx.stroke();
 for(let i=0;i<7;i++){const a=Math.PI+(i/6)*Math.PI,x=30+17*Math.cos(a),y=50+12*Math.sin(a);line(x,y,30+20*Math.cos(a),50+15*Math.sin(a),'#6b6855',.65);}
 for(const x of [1,51]){box(x,38,8,13,'#928b71');line(x+1,39,x+7,39,'#d0c6a8',.7);line(x,45,x+8,45,'#665f4e',.6);}
 for(const y of [14,38]){box(0,y,60,4,'#c0b79a');line(0,y,60,y,'#e1d5b8',.8);line(0,y+4,60,y+4,'#625e4e',.8);for(let x=8;x<60;x+=10)line(x,y,x,y+4,'#827b65',.7);}
 ctx.restore();
}
function getSalangRoadX(y){return 9+Math.round(3*Math.sin(y*.32));}
function buildAfghanSalangMap(){
 const n=25,a=Array.from({length:n},()=>Array(n).fill(0));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if(x<=4||x>=19)a[y][x]=(x+y)%4===0?11:2;
  else if(Math.abs(x-getSalangRoadX(y))>=4)a[y][x]=2;
  if(x===2||x===22)a[y][x]=0;
 }
 for(let y=0;y<n;y++)for(let dx=-1;dx<=1;dx++)a[y][getSalangRoadX(y)+dx]=8;
 for(const y of [5,12,19])for(let x=2;x<=22;x++)if(a[y][x]!==8)a[y][x]=0;
 for(const [x,y]of [[5,6],[16,9],[6,13],[15,16],[7,20],[17,21]])a[y][x]=12;
 for(const [x,y]of [[14,10],[15,10],[16,18],[17,18]])a[y][x]=3;
 for(let y=0;y<=3;y++)for(let x=7;x<=13;x++)a[y][x]=8;
 for(let y=21;y<25;y++)for(let x=18;x<=22;x++)a[y][x]=0;
 return a;
}
const afghanExtendedTerrain=[...MAPS.afghan_kabul.terrainRules,{id:4,name:'계곡 하천',color:'#476e73',defense:0,shield:0,moveCost:99,passable:false},{id:5,name:'석조 아치교',color:'#a59470',defense:0,shield:0,moveCost:1,passable:true}];
MAPS.afghan_panjshir={name:AFGHAN_MISSIONS_23[2].name,data:buildAfghanPanjshirMap(),terrainRules:afghanExtendedTerrain};
MAPS.afghan_salang={name:AFGHAN_MISSIONS_23[3].name,data:buildAfghanSalangMap(),terrainRules:afghanExtendedTerrain};
for(const mission of [4,5]){const d=AFGHAN_MISSIONS_23[mission];MAPS[d.key]={name:d.name,data:buildAfghanLateMap(mission),terrainRules:afghanExtendedTerrain};}
let afghanExtendedProgress={held:0,lastRound:-1,spawned:0,escaped:0};
const AFGHAN_VALLEY_OBJECTIVES=[{x:9,y:7},{x:13,y:11},{x:9,y:17}];
const afghan23Roster=getCampaignRoster;
getCampaignRoster=function(side=campaignSide,mission=campaignMission){return afghan23Roster(side,mission).filter(type=>type!=='af_su_convoy'&&(!['af_su_bmp1','af_mj_b10'].includes(type)||mission>=2));};
const afghan23Availability=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,faction){if(type==='af_su_convoy')return false;return afghan23Availability(type,faction);};
const afghan23CanAttack=canAttackTarget;
canAttackTarget=function(a,d){if(a?.type==='af_su_convoy')return false;if(a?.type==='af_mj_b10'&&(a.hasMoved||d?.category==='air'))return false;return afghan23CanAttack(a,d);};
const afghan23Attack=getEffectiveAtk;
getEffectiveAtk=function(a,d){if(a?.type==='af_su_convoy')return 0;const value=afghan23Attack(a,d);if(!isAfghanBattle()||value<=0)return value;return value+(a.type==='af_mj_b10'&&d.category==='tank'?65:0)+(a.type==='af_su_bmp1'&&d.category==='infantry'?25:0);};
const afghan23Limit=getCampaignTurnLimit;
getCampaignTurnLimit=function(mission=campaignMission){return campaignId===AFGHAN_ID&&AFGHAN_MISSIONS_23[mission]?AFGHAN_MISSIONS_23[mission].limit:afghan23Limit(mission);};
const afghan23Zones=configureCampaignDeploymentZones;
configureCampaignDeploymentZones=function(){if(!isAfghanExtendedMission())return afghan23Zones();const n=AFGHAN_MISSIONS_23[campaignMission].size;if(campaignMission===5){Object.assign(DEPLOY_ZONE[afghanOwner('nationalist')],{x1:10,y1:n-3,x2:16,y2:n-1});Object.assign(DEPLOY_ZONE[afghanOwner('people')],{x1:1,y1:0,x2:5,y2:2});return;}Object.assign(DEPLOY_ZONE[afghanOwner('nationalist')],{x1:8,y1:0,x2:12,y2:2});Object.assign(DEPLOY_ZONE[afghanOwner('people')],campaignMission===2?{x1:8,y1:n-3,x2:14,y2:n-1}:{x1:18,y1:n-4,x2:22,y2:n-1});};
const afghan23Setup=setupAfghanForces;
setupAfghanForces=function(){
 if(!isAfghanExtendedMission())return afghan23Setup();
 if(campaignMission>=4)return setupAfghanLateForces();
 selectedMap=getAfghanMissionMapKey();afghanExtendedProgress={held:0,lastRound:-1,spawned:0,escaped:0};
 const sov=afghanOwner('nationalist'),muj=afghanOwner('people'),n=AFGHAN_MISSIONS_23[campaignMission].size;
 gold={[sov]:500,[muj]:400};
 const force=(type,owner,x,y,extra={})=>spawnUnit(type,owner,x,y,{purchaseCost:0,...extra});
 force('hq',sov,10,0,{hp:600,maxHp:600});force('hq',muj,campaignMission===2?11:20,n-1,{hp:420,maxHp:420});
 force('af_su_recon_air',sov,13,0);
 for(const [type,x,y]of [['af_su_t62',8,1],['af_su_bmp1',10,2],['af_su_heavy',12,1],['af_su_mountain',9,3],['af_su_mountain',13,3],['af_su_conscript',8,2],['af_su_d30',12,2]])force(type,sov,x,y);
 const positions=campaignMission===2?[[6,6],[16,8],[7,12],[15,15],[7,18],[13,19],[17,19],[7,14]]:[[5,6],[16,9],[6,13],[15,16],[7,20],[17,21],[18,18],[4,15]];
 const types=['af_mj_light','af_mj_light','af_mj_rpg','af_mj_rpg','af_mj_sniper','af_mj_sniper','af_mj_b10','af_mj_dshk'];
 positions.forEach(([x,y],i)=>{map[y][x].terrain=i>=4?12:2;force(types[i],muj,x,y);});
 if(campaignMission===3)spawnAfghanConvoy();
};
function spawnAfghanConvoy(){
 if(![3,4].includes(campaignMission))return;
 const scheduled=campaignTurnsElapsed>=9?5:campaignTurnsElapsed>=6?4:campaignTurnsElapsed>=3?3:2;
 for(const [x,y]of [[9,1],[11,1],[9,2],[11,2],[10,3]]){
  if(afghanExtendedProgress.spawned>=scheduled)break;
  if(units.some(u=>u.hp>0&&u.x===x&&u.y===y&&!u.transportId))continue;
  spawnUnit('af_su_convoy',afghanOwner('nationalist'),x,y,{purchaseCost:0,convoyObjective:true});afghanExtendedProgress.spawned++;
 }
}
function isAfghanValleyObjectiveHeld({x,y},owner){return units.some(u=>u.hp>0&&!u.transportId&&u.owner===owner&&!['air','structure'].includes(u.category)&&Math.max(Math.abs(u.x-x),Math.abs(u.y-y))<=1)&&!units.some(u=>u.hp>0&&!u.transportId&&u.owner!==owner&&Math.max(Math.abs(u.x-x),Math.abs(u.y-y))<=1);}
function countAfghanValleyObjectives(){return AFGHAN_VALLEY_OBJECTIVES.filter(p=>isAfghanValleyObjectiveHeld(p,afghanOwner('nationalist'))).length;}
const afghan23Victory=checkVictory;
checkVictory=function(){
 if(!isAfghanExtendedMission())return afghan23Victory();if(gameOver)return true;
 if(campaignMission>=4)return checkAfghanLateVictory();
 const sov=afghanOwner('nationalist'),baseAlive=units.some(u=>u.hp>0&&u.owner===sov&&u.type==='hq');let success=false,failed=!baseAlive,detail='';
 if(campaignMission===2){
  if(afghanExtendedProgress.lastRound!==campaignTurnsElapsed){afghanExtendedProgress.lastRound=campaignTurnsElapsed;if(campaignTurnsElapsed>0)afghanExtendedProgress.held=countAfghanValleyObjectives()>=2?afghanExtendedProgress.held+1:0;}
  success=afghanExtendedProgress.held>=3;failed=failed||campaignTurnsElapsed>=22;detail=success?'소련군이 계곡 거점 2곳 이상을 3라운드 연속 유지했습니다.':'무자헤딘이 계곡 진격을 저지했습니다.';
 }else{
  for(const u of [...units])if(u.hp>0&&u.type==='af_su_convoy'&&u.owner===sov&&u.y===24&&Math.abs(u.x-getSalangRoadX(24))<=1){afghanExtendedProgress.escaped++;units=units.filter(v=>v.id!==u.id);if(selectedUnitId===u.id){selectedUnitId=null;validMoves=[];validAttacks=[];}addLog('군수 수송차 통과 · '+afghanExtendedProgress.escaped+'/3',sov);}
  spawnAfghanConvoy();const living=units.filter(u=>u.hp>0&&u.type==='af_su_convoy').length,lost=afghanExtendedProgress.spawned-afghanExtendedProgress.escaped-living;
  success=afghanExtendedProgress.escaped>=3;failed=failed||lost>=3||campaignTurnsElapsed>=24;detail=success?'소련군 수송 차량 3대가 출구까지 통과했습니다.':'무자헤딘이 수송 차량 3대 파괴 또는 제한 시간 지연에 성공했습니다.';
 }
 if(!baseAlive)success=false;
 if(!success&&!failed)return false;gameOver=true;const win=campaignSide==='nationalist'?success:!success;
 document.getElementById('victoryText').textContent=AFGHAN_MISSIONS_23[campaignMission].name+' · '+(win?'임무 성공':'임무 실패');document.getElementById('victoryDetail').textContent=baseAlive?detail:'소련군 보급 기지가 파괴되었습니다.';document.getElementById('victoryOverlay').classList.add('show');return true;
};
const afghan23Objective=getAIObjective;
getAIObjective=function(u){
 if(!isAfghanExtendedMission())return afghan23Objective(u);
 if(campaignMission>=4)return getAfghanLateObjective(u);
 if(campaignMission===3){if(u.type==='af_su_convoy'){const y=Math.min(24,u.y+3);return {x:getSalangRoadX(y),y};}const convoy=units.filter(t=>t.hp>0&&t.type==='af_su_convoy').sort((a,b)=>getDistance(u.x,u.y,a.x,a.y)-getDistance(u.x,u.y,b.x,b.y))[0];if(convoy)return {x:convoy.x,y:Math.min(24,convoy.y+(u.owner===afghanOwner('nationalist')?3:0))};}
 const objectives=AFGHAN_VALLEY_OBJECTIVES.filter(p=>!isAfghanValleyObjectiveHeld(p,u.owner));
 return [...(objectives.length?objectives:AFGHAN_VALLEY_OBJECTIVES)].sort((a,b)=>getDistance(u.x,u.y,a.x,a.y)-getDistance(u.x,u.y,b.x,b.y))[0];
};
const afghan23Strategies=getCampaignStrategies;
getCampaignStrategies=function(owner='player'){if(!isAfghanExtendedMission())return afghan23Strategies(owner);const side=owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist';return (CAMPAIGN_STRATEGIES[AFGHAN_ID]?.[side]||[]).map(s=>({...s}));};
const afghan23Select=selectCampaignMission;
selectCampaignMission=function(mission,id=campaignId||'chinese_civil_war'){
 if(id!==AFGHAN_ID||!AFGHAN_MISSIONS_23[mission])return afghan23Select(mission,id);
 campaignId=id;selectedCampaignMission=mission;const d=AFGHAN_MISSIONS_23[mission];
 document.querySelectorAll('.campaign-card').forEach(c=>c.classList.toggle('selected',c.id==='afghanCampaign'));
 document.querySelectorAll('[data-campaign-mission]').forEach(c=>c.classList.toggle('selected',c.dataset.campaignId===id&&Number(c.dataset.campaignMission)===mission));
 document.getElementById('campaignStatus').textContent=d.name+' · '+d.year+'년 배경의 가상 전장 · '+d.size+'×'+d.size+' · '+d.limit+'라운드';
 const button=document.getElementById('campaignStartButton');button.disabled=false;button.style.opacity='1';button.textContent='아프가니스탄 진영 선택';
};
const afghan23Open=openCampaignFactionSelect;
openCampaignFactionSelect=function(){afghan23Open();if(campaignId!==AFGHAN_ID||!AFGHAN_MISSIONS_23[selectedCampaignMission])return;const d=AFGHAN_MISSIONS_23[selectedCampaignMission];if(selectedCampaignMission>=4){document.getElementById('campaignFactionTitle').textContent=d.name+' · 진영 선택';document.getElementById('campaignFactionDetail').textContent=d.year+'년 · '+d.size+'×'+d.size+' · '+d.limit+'라운드 · 스팅어 등장';document.getElementById('campaignNationalistDesc').textContent=getAfghanLateBriefing('nationalist',selectedCampaignMission);document.getElementById('campaignPeopleDesc').textContent=getAfghanLateBriefing('people',selectedCampaignMission);return;}document.getElementById('campaignFactionTitle').textContent=d.name+' · 진영 선택';document.getElementById('campaignFactionDetail').textContent=d.size+'×'+d.size+' · '+d.limit+'라운드 · 가상 전장 · 구형 무반동포와 BMP-1 추가';document.getElementById('campaignNationalistDesc').textContent=selectedCampaignMission===2?'계곡 거점 3곳 중 2곳 이상을 3라운드 연속 확보. BMP-1·산악보병으로 능선과 도로를 함께 공략하세요.':'수송 차량 5대 중 3대를 남쪽 금색 출구로 이동시키세요. 차량은 시작 시 2대, 3·6·9라운드에 1대씩 도착합니다. 직접 이동·호위해야 합니다.';document.getElementById('campaignPeopleDesc').textContent=selectedCampaignMission===2?'22라운드 동안 계곡을 지키거나 소련 기지를 파괴. 구형 B-10 무반동포반은 이동한 턴에 사격할 수 없습니다.':'수송 차량 3대 파괴 또는 24라운드 지연. 소련 기지 파괴로도 승리합니다. 구형 B-10과 저격수로 도로를 압박하세요.';};
const afghan23Update=updateUI;
updateUI=function(){const result=afghan23Update();if(isAfghanExtendedMission()&&campaignMission>=4){updateAfghanLateUI();return result;}if(isAfghanExtendedMission()){const d=AFGHAN_MISSIONS_23[campaignMission],progress=campaignMission===2?'거점 '+countAfghanValleyObjectives()+'/2 · 유지 '+afghanExtendedProgress.held+'/3':'수송차 통과 '+afghanExtendedProgress.escaped+'/3 · 도착 '+afghanExtendedProgress.spawned+'/5';document.getElementById('modeDisplay').textContent=d.name+' · '+campaignTurnsElapsed+'/'+d.limit+'라운드 · '+progress;document.getElementById('turnIndicator').textContent=d.name+' · '+(turn==='player'?'내 턴':'상대 턴')+' '+turnNum;document.querySelector('.legend').textContent=campaignMission===2?'바위 능선 · 절벽(통행 불가) · 계곡 하천 · 돌다리 · 금색 원: 점령 거점 3곳':'황토 보급로 · 바위 엄폐호 · 금색 출구: 수송 차량 통과 · 직접 이동 필요';}return result;};
const afghan23DrawTerrain=drawTerrain;
drawTerrain=function(ctx){afghan23DrawTerrain(ctx);if(!isAfghanExtendedMission())return;if(campaignMission>=4){drawAfghanLateExit(ctx);return;}ctx.save();ctx.strokeStyle='#f1ce6e';ctx.lineWidth=2.5;if(campaignMission===2)for(const {x,y}of AFGHAN_VALLEY_OBJECTIVES){ctx.beginPath();ctx.arc((x+.5)*CELL,(y+.5)*CELL,CELL*.4,0,Math.PI*2);ctx.stroke();}else{ctx.strokeRect((getSalangRoadX(24)-1)*CELL+2,24*CELL+2,3*CELL-4,CELL-4);ctx.fillStyle='#f2d483';ctx.font='bold '+Math.max(10,CELL*.3)+'px sans-serif';ctx.textAlign='center';ctx.fillText('출구',(getSalangRoadX(24)+.5)*CELL,24.65*CELL);}ctx.restore();};
for(const [mission,d]of Object.entries(AFGHAN_MISSIONS_23)){const button=document.createElement('button');button.type='button';button.className='campaign-mission available';button.dataset.campaignId=AFGHAN_ID;button.dataset.campaignMission=mission;button.innerHTML='<strong>0'+mission+'</strong>'+d.name;button.onclick=()=>selectCampaignMission(Number(mission),AFGHAN_ID);document.getElementById('afghanCampaignMissions').appendChild(button);}
document.querySelector('#afghanCampaign .campaign-desc').textContent='카불 진입부터 판지시르 계곡, 살랑 호위, 스팅어가 등장하는 산길 보급전과 마지막 국경 철수까지. 5개 임무에서 양 진영을 지휘한다.';
const afghan23Log=addLog;
addLog=function(message,...args){if(isAfghanExtendedMission()&&typeof message==='string')message=message.replace(/^(지주 저택 방어전|지주 호위전|본부 공방) 진행:/,AFGHAN_MISSIONS_23[campaignMission].name+' 진행:');return afghan23Log(message,...args);};
const afghan23Init=initCampaignGame;
initCampaignGame=function(){const result=afghan23Init();if(isAfghanExtendedMission()&&campaignMission>=4){logEntries=[];addLog(AFGHAN_MISSIONS_23[campaignMission].name+' · '+getAfghanLateBriefing(campaignSide),'system');addLog(campaignMission===5?'금색 철수 표식이 있는 초기 병력 8개만 집계됩니다. 새 구매 병력은 호위용입니다.':'수송차는 시작 2대, 완료 3·6·9라운드에 각 1대 도착합니다. 직접 이동·호위하세요.','system');render();updateUI();return result;}if(isAfghanExtendedMission()){logEntries=[];addLog(AFGHAN_MISSIONS_23[campaignMission].name+' · '+(campaignMission===2?'금색 거점 3곳 중 2곳을 3라운드 연속 확보하세요.':'수송 차량 5대 중 3대를 남쪽 금색 출구로 직접 이동·호위하세요.'),'system');addLog('BMP-1은 보병을 포함한 단일 전투 부대입니다. B-10 무반동포반은 이동한 턴에 사격할 수 없습니다.','system');render();updateUI();}return result;};
const afghan23DrawUnit=drawAfghanUnit;
drawAfghanUnit=function(ctx,cx,cy,size,unit){
 if(!AFGHAN_NEW_UNITS[unit.type])return afghan23DrawUnit(ctx,cx,cy,size,unit);
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);if(unit.facing==='down')ctx.rotate(Math.PI);
 if(unit.type==='af_su_bmp1')drawAfghanBMP1(ctx);else if(unit.type==='af_mj_b10')drawAfghanB10(ctx);else drawAfghanConvoyTruck(ctx);ctx.restore();
};
function afghanModelTools(ctx){return {
 rect:(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);},
 line:(x,y,a,b,color,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();},
 oval:(x,y,rx,ry,color)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();},
 poly:(points,color,edge='#283d2c')=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=.7;ctx.stroke();}
};}
function drawAfghanBMP1(ctx){
 const {rect,line,oval,poly}=afghanModelTools(ctx),p=(x,z,h=0)=>[x+z*.25,z*.8-h],q=(points,h,c)=>poly(points.map(([x,z])=>p(x,z,h)),c);
 oval(0,6,25,25,'#0004');
 for(const x of [-19,14]){const a=p(x,-25),b=p(x,26);poly([[a[0],a[1]],[a[0]+5,a[1]],[b[0]+5,b[1]],[b[0],b[1]]],'#243229');for(let z=-24;z<=25;z+=3){const [a,b]=p(x,z);line(a,b,a+5,b,'#829172',.6);}for(let i=0;i<6;i++){const [a,b]=p(x+2.5,-21+i*8);oval(a,b,2.3,3.3,'#667f51');oval(a,b,1,1.5,'#a9b58b');}}
 const body=[[-10,-30],[10,-30],[15,-22],[15,22],[11,28],[-11,28],[-15,22],[-15,-22]];
 q(body,0,'#344b31');q(body,7,'#72855a');q([[-10,-30],[10,-30],[14,-22],[-14,-22]],7.3,'#acb78d');
 poly([p(15,-21,7),p(15,22,7),p(11,28,7),p(11,28,0),p(15,22,0),p(15,-21,0)],'#3f5937');
 q([[-14,-21],[-11,-17],[-11,22],[-14,24]],7.5,'#9aac80');
 q([[1,-21],[11,-21],[11,-8],[1,-8]],7.5,'#40543a');for(let z=-20;z<-8;z+=1.6){const a=p(2,z,8),b=p(10,z,8);line(...a,...b,'#b4c397',.5);}
 const [dx,dy]=p(-6,-16,8);oval(dx,dy,3.4,2.7,'#263d2b');oval(dx,dy-1,2.7,2,'#a5b489');rect(dx-1.8,dy-3,3.5,1,'#24463f');
 const [tx,ty]=p(-2,0,8);oval(tx,ty,8,6,'#2a412d');oval(tx,ty-1.5,7,5,'#96aa78');poly([[tx-5,ty-4],[tx+4,ty-5],[tx+7,ty],[tx+2,ty+4],[tx-6,ty+2]],'#80986b');
 const front=p(-2,-17,11);line(tx,ty-2,...front,'#29432f',3.8);line(tx-.7,ty-3,front[0]-.7,front[1],'#bcc79c',.7);
 const [ex,ey]=p(-2,-19,11);line(front[0]-2,front[1],ex-2,ey,'#2f4932',1.4);line(front[0]+2,front[1],ex+2,ey,'#2f4932',1.4);
 oval(tx+3,ty,2,1.7,'#344c33');line(tx+2,ty-1,tx+3,ty-8,'#263e2d',1.1);
 for(const x of [-6,6]){q([[x-4,10],[x+4,10],[x+4,23],[x-4,23]],8,'#172e22');q([[x-4,10],[x-3,10],[x-3,23],[x-4,23]],10,'#b2c092');const [a,b]=p(x,18,10);rect(a-2.6,b-1,5.2,4.5,'#819461');line(a-2.4,b,a-3,b+3,'#a5b084',1.5);line(a+2.4,b,a+3,b+3,'#a5b084',1.5);oval(a-3,b+3,.8,.8,'#bda67e');oval(a+3,b+3,.8,.8,'#bda67e');oval(a,b-2.7,2.1,2.6,'#bda782');oval(a,b-4.8,3.1,2,'#738953');line(a-2.6,b-3.6,a+2.6,b-3.6,'#bec69c',.5);}
 for(const x of [-12,10]){const [a,b]=p(x,-25,8);rect(a,b,2,1.8,'#e1d3a2');}
 for(const z of [-12,-5,8,18]){const a=p(-14,z,8),b=p(-12,z,8);line(...a,...b,'#2f4931',.7);}
 const a=p(-10,26,8),b=p(10,26,8);line(...a,...b,'#bac69b',.8);const [fx,fy]=p(11,8,9);line(fx,fy,fx+1,fy-18,'#c4cca8',.45);
}
function drawAfghanB10(ctx){
 const {rect,line,oval,poly}=afghanModelTools(ctx);oval(0,10,25,18,'#0004');
 line(0,4,-13,21,'#4d6341',3);line(0,4,13,21,'#4d6341',3);line(0,4,0,-9,'#69805a',2.5);
 for(const x of [-10,10]){oval(x,14,4.5,6.4,'#253428');oval(x,14,3.2,4.8,'#8c9c6c');oval(x,14,1.2,2,'#c4c9a1');line(x,9.5,x,18.5,'#425a3c',.7);}
 rect(-4,-5,8,13,'#6b8053');line(-8,8,8,8,'#c0c89b',1.3);
 poly([[-3,-29],[3,-29],[3,5],[5,10],[-5,10],[-3,5]],'#85976b');
 line(-1.8,-27,-1.8,5,'#cfce9f',.9);rect(-3.7,-30,7.4,2.4,'#344a32');oval(0,-29,2.7,1.2,'#172d22');
 poly([[-3,8],[3,8],[6,15],[-6,15]],'#798a60');oval(0,15,6,2.5,'#344c32');oval(0,15,3.8,1.6,'#172b20');
 rect(4,-13,3,6,'#3a4f35');line(5.5,-13,5.5,-17,'#9cad7f',1);rect(4,-19,4,2,'#2a4236');
 for(const [x,y]of [[-18,6],[18,10]]){rect(x-4,y-2,8,10,'#a7976f');line(x-3,y+6,x-6,y+13,'#897754',3.2);line(x+2,y+6,x+5,y+13,'#897754',3.2);line(x-4,y,x-6,y+5,'#baa782',2.4);line(x+4,y,x+6,y+4,'#baa782',2.4);oval(x-6,y+5,1.2,1.2,'#c9b18a');oval(x+6,y+4,1.2,1.2,'#c9b18a');oval(x,y-5,2.7,3.3,'#c5a57a');oval(x,y-8,3.6,2,'#b7a77e');line(x-3.4,y-6.5,x+3.4,y-6.5,'#e0cda2',.6);line(x-3,y-1,x+3,y+6,'#5a6344',1.2);}
 for(const [x,y]of [[-18,6],[18,10]]){line(x-1.5,y-5,x-.5,y-5,'#4d5036',.5);line(x+.5,y-5,x+1.5,y-5,'#4d5036',.5);line(x-.8,y-3,x+.8,y-3,'#6f6244',.5);line(x-2.8,y-8.8,x+1,y-9,'#e2d2aa',.6);rect(x-3,y+4,2,3,'#75815a');rect(x+1,y+4,2,3,'#75815a');line(x-5,y+12,x-7,y+13,'#3e4833',2);line(x+4,y+12,x+6,y+13,'#3e4833',2);line(x+1,y-1,x+3,y+2,'#d2bd91',.5);}
 rect(-22,21,10,6,'#73744e');line(-21,23,-13,23,'#b6ae80',.7);for(const x of [15,18,21]){rect(x,23,1.5,6,'#b19c6c');poly([[x,23],[x+.75,20.5],[x+1.5,23]],'#d0bc8c');}
}
function drawAfghanConvoyTruck(ctx){const {rect,line,oval,poly}=afghanModelTools(ctx);oval(0,5,22,26,'#0004');for(const x of [-17,12])for(const y of [-17,9,21])rect(x,y-4,5,8,'#1c2d24');rect(-14,-25,28,52,'#334e35');poly([[-11,-27],[11,-27],[14,-20],[14,-8],[-14,-8],[-14,-20]],'#93a679');rect(-10,-22,8,7,'#284d51');rect(2,-22,8,7,'#284d51');rect(-12,-5,24,30,'#6f8056');for(const y of [0,9,18])line(-11,y,11,y,'#bdc49c',.8);for(const x of [-8,2])for(const y of [-3,11]){rect(x,y,7,10,'#a49669');line(x+1,y+3,x+6,y+3,'#d1c397',.7);}line(-8,-4,-8,24,'#354b32',2);line(7,-4,7,24,'#354b32',2);rect(-11,-26,3,2,'#dccb99');rect(8,-26,3,2,'#dccb99');}
organizePurchaseButtons();

// Connect rear staging grounds to the main route through existing passes/bridges.
function connectAfghanApproachRoads(data,mission){
 const n=data.length,mid=Math.floor(n/2),roadX=y=>mission===1?9:mission===2?9:mission===3?getSalangRoadX(y):getAfghanRoadX(y,mission);
 const home=mission===1?[9,n-2]:mission===2?[10,n-2]:mission===5?[3,1]:[20,n-2];
 const anchors=[home,[2,n-3],[n-3,n-3],[2,mid],[n-3,mid]];
 const legal=(x,y)=>y>=0&&x>=0&&y<n&&x<n&&[0,2,8,5].includes(data[y][x]);
 for(const [ax,ay]of anchors){
  const start=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(legal(x,y))start.push({x,y,d:Math.abs(x-ax)+Math.abs(y-ay)});start.sort((a,b)=>a.d-b.d);if(!start.length)continue;
  const root={x:roadX(mid),y:mid},goal=start[0],dist=new Map([[root.x+','+root.y,0]]),prev=new Map(),queue=[root];
  while(queue.length){queue.sort((a,b)=>dist.get(a.x+','+a.y)-dist.get(b.x+','+b.y));const p=queue.shift(),key=p.x+','+p.y;if(p.x===goal.x&&p.y===goal.y)break;
   for(const [dx,dy]of [[0,1],[1,0],[0,-1],[-1,0]]){const x=p.x+dx,y=p.y+dy;if(!legal(x,y))continue;const k=x+','+y,cost=dist.get(key)+(data[y][x]===8||data[y][x]===5?1:data[y][x]===2?6:2);if(cost<(dist.get(k)??Infinity)){dist.set(k,cost);prev.set(k,p);if(!queue.some(q=>q.x===x&&q.y===y))queue.push({x,y});}}
  }
  let p=goal;if(!dist.has(p.x+','+p.y))continue;while(p){if(data[p.y][p.x]!==5)data[p.y][p.x]=8;p=prev.get(p.x+','+p.y);}
 }
 return data;
}
for(const [mission,key]of [[1,'afghan_kabul'],[2,'afghan_panjshir'],[3,'afghan_salang'],[4,'afghan_supply_route'],[5,'afghan_withdrawal']])connectAfghanApproachRoads(MAPS[key].data,mission);
