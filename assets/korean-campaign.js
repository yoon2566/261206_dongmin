// 한국전쟁 전용 편성. 북한군 OT-34는 게임용 가상 편성이다.
const KOREAN_ROSTERS = {
    nationalist:['kr_rifle','kr_student','kr_police','kr_at','kr_legacy_armor','kr_recon','kr_medic','kr_mortar'],
    people:['kp_engineer','kp_rifle','kp_t34','kp_su76','kp_ot34','kp_motorcycle']
};
const KOREAN_TITLES = {1:'남침 · 초기 방어전',2:'한강 방어선',3:'대구 방어선',4:'평양 점령전',5:'장진호 전투'};
const KOREAN_UN_ROSTER=['kr_un_rifle','kr_un_bazooka','kr_un_sherman','kr_un_pershing','kr_un_howitzer'];
const KOREAN_CHINESE_ROSTER=['cp_rifle','cp_assault','cp_captured_at','cp_mortar'];
function getKoreanRoster(side=campaignSide,mission=campaignMission){
 if(side==='people')return [...(mission===5?KOREAN_CHINESE_ROSTER:KOREAN_ROSTERS.people)];
 const roster=KOREAN_ROSTERS.nationalist.filter(type=>
  !(type==='kr_student'&&mission===1)&&!(type==='kr_police'&&mission>=4));
 if(mission>=3)roster.push(...KOREAN_UN_ROSTER);
 if(mission===3||mission===4)roster.push('kr_un_jeep');
 return roster;
}
let koreanScenario = null;
const koreanUnitData = [
 ['kr_rifle','국군 소총분대','infantry',60,125,48,3,2,'동지를 위해서: 2칸 내 동료가 있으면 공격 +55%'],
 ['kr_student','비상 학도대','infantry',45,85,34,3,2,'교복 차림의 학도의용군 · 저가 편성 · 동지를 위해서: 2칸 내 동료가 있으면 공격 +55%'],
 ['kr_police','서울시 경찰국 대원','infantry',55,105,42,3,2,'정복 차림의 경찰 전투대 · 카빈 소총 · 치안 유지: 도시 칸에서 받는 피해 -20% · 동지를 위해서: 2칸 내 동료가 있으면 공격 +55%'],
 ['kr_at','국군 대전차 특공대','infantry',100,110,65,2,2,'전차 상대 공격 +35 · 특공: 이동 후에도 사용 · 바로 옆 적 전차 1대에 수류탄 육탄 공격(피해 130) · 자신도 체력 절반 손실 · 체력 20 이상일 때만 · 재사용 4턴'],
 ['kr_legacy_armor','국군 M8 그레이하운드','tank',155,165,48,4,2,'M8 그레이하운드 · 6륜 경장갑차 · 37mm포 · 엄호 태세: 다음 자기 턴까지 일반 공격 피해 -35%'],
 ['kr_recon','국군 정찰대','infantry',75,90,30,5,2,'전장 정찰: 숨은 적 2턴 공개 · 재사용 4턴'],
 ['kr_medic','국군 야전 의무대','infantry',90,95,0,3,1,'비무장 · 자기 턴 시작에 인접 부상 아군 1개 +40HP · 자신·본부 치료 불가 · 최대 2개'],
 ['kr_mortar','국군 81mm 박격포','artillery',120,80,60,2,4,'120G · 보급과 배치 공간이 있으면 추가 소환 가능'],
 ['kr_un_jeep','미군 지프 정찰대','infantry',95,95,25,6,2,'대구·평양 전용 · 비장갑 지프 · 고속 이동·전장 정찰 · 국군 지휘 혼선 미적용'],
 ['kr_un_rifle','UN 미군 소총분대','infantry',110,150,62,3,2,'대구·평양 미군 보병 / 장진호 미 제1해병사단 · 국군 지휘 혼선 미적용'],
 ['kr_un_bazooka','UN M20 바주카 대전차반','infantry',140,115,65,3,2,'3.5인치 M20 · 전차 상대 공격 +50 · 대구·평양·장진호 전용'],
 ['kr_un_sherman','UN M4 셔먼','tank',290,350,85,2,3,'높은 생존력 / 낮은 기동·화력 · 대구·평양·장진호 전용'],
 ['kr_un_pershing','UN M26 퍼싱','tank',320,310,115,2,3,'90mm포 · 강한 기갑 대응 · 대구·평양·장진호 전용'],
 ['kr_un_howitzer','UN 105mm 곡사포대','artillery',190,95,90,1,5,'1950년 미군 견인포 · 최소 사거리 2 · 대구·평양·장진호 전용'],
 ['cp_rifle','중공군 동계 보병중대','infantry',55,160,40,3,2,'장진호 전용 · 저가·높은 체력 · 동계복 보병'],
 ['cp_assault','중공군 돌격중대','infantry',70,195,52,3,1,'장진호 전용 · 근거리 돌격 · 체력이 높은 대규모 편성'],
 ['cp_captured_at','중공군 대전차 화기반','infantry',95,150,35,3,2,'장진호 전용 · 노획 미군 바주카 · 전차 상대 공격 +85 · 보병 상대 낮은 화력'],
 ['cp_mortar','중공군 60mm 박격포반','artillery',100,110,65,2,4,'장진호 전용 · 최소 사거리 2 · 저가 화력 지원'],
 ['kp_engineer','인민군 도하 공병대','infantry',120,110,25,3,1,'파괴된 중앙 교량 복구: 인접 1칸 · 35G · 턴당 1구간 · 최대 2개'],
 ['kp_rifle','인민군 보병중대','infantry',70,125,48,3,2,'기갑부대와 함께 전선 압박'],
 ['kp_t34','T-34-85 전차','tank',220,240,85,3,3,'기갑 돌파 · 보병에게 강함'],
 ['kp_su76','SU-76M 자주포','artillery',170,130,90,2,5,'개방형 전투실 · 최소 사거리 2'],
 ['kp_ot34','OT-34 전차 (가상 편성)','tank',330,320,105,2,3,'한국전쟁 가상 편성 · 전장 최대 1개'],
 ['kp_motorcycle','인민군 오토바이 연대','infantry',100,90,38,5,2,'빠른 우회 · 낮은 생존력']
];
for(const [id,name,category,cost,hp,atk,move,range,atkNote] of koreanUnitData){
 UNITS[id]={name,category,cost,hp,atk,move,range,minRange:category==='artillery'?2:1,visSize:category==='infantry'?15:22,sym:id.toUpperCase(),atkNote};
}

// 산악 기동: 인민군·중공군 보병의 언덕 진입 비용 2 → 1. 강·저수지는 통과 불가.
function hasKoreanMountainMobility(unit){return gameMode==='campaign'&&campaignId==='korean_war'&&unit?.category==='infantry'&&(unit.type.startsWith('kp_')||unit.type.startsWith('cp_'));}
for(const [type,data] of Object.entries(UNITS))if(data.category==='infantry'&&(type.startsWith('kp_')||type.startsWith('cp_')))data.atkNote+=' · 산악 기동: 언덕 이동비용 1';
const KOREAN_UNIT_CAPS={kr_medic:2,kp_engineer:2,kp_ot34:1,kp_su76:1};
function applyKoreanMedicalSupport(){
 if(gameMode!=='campaign'||campaignId!=='korean_war'||gameOver)return;
 const treated=new Set();
 for(const medic of units.filter(u=>u.hp>0&&!u.transportId&&u.owner===turn&&u.type==='kr_medic')){
  if(medic.koreanMedicalTurn===turnNum)continue;
  medic.koreanMedicalTurn=turnNum;
  const target=units.filter(u=>u.id!==medic.id&&u.owner===medic.owner&&u.hp>0&&u.hp<u.maxHp&&!u.transportId&&u.category!=='structure'&&!treated.has(u.id)&&Math.max(Math.abs(u.x-medic.x),Math.abs(u.y-medic.y))<=1).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
  if(!target)continue;
  const healed=Math.min(40,target.maxHp-target.hp);target.hp+=healed;treated.add(target.id);
  addLog(`국군 의무대 → ${getUnitDisplayName(target.type,target.owner)} +${healed}HP`,medic.owner);
 }
}
const koreanOriginalResetTurn=resetTurnState;
resetTurnState=function(){koreanOriginalResetTurn();if(gameMode==='campaign'&&campaignId==='korean_war')for(const u of units)if(u.owner===turn)u.koreanCoverActive=false;applyKoreanMedicalSupport();};
function koreanOwner(side){return campaignSide===side?'player':'enemy';}
const koreanOriginalDeployment=configureCampaignDeploymentZones;
configureCampaignDeploymentZones=function(){
 if(campaignId!=='korean_war')return koreanOriginalDeployment();
 const north={x1:0,y1:0,x2:14,y2:2},south={x1:3,y1:11,x2:11,y2:14};
 Object.assign(DEPLOY_ZONE.player,campaignSide==='nationalist'?south:north);
 Object.assign(DEPLOY_ZONE.enemy,campaignSide==='nationalist'?north:south);
};
const koreanOriginalUnitName=getUnitDisplayName;
getUnitDisplayName=function(type,owner){
 if(type==='kr_legacy_armor'&&gameMode==='campaign'&&campaignId==='korean_war')return '국군 M8 그레이하운드';
 if(gameMode==='campaign'&&campaignId==='korean_war')return type==='hq'?(campaignMission===3?'대구 국군·UN 방어사령부':'국군 방어사령부'):UNITS[type]?.name||type;
 return koreanOriginalUnitName(type,owner);
};
function setupKoreanForces(){
 const south=koreanOwner('nationalist'),north=koreanOwner('people');
 const delay=2+Math.floor(Math.random()*3),flank=Math.random()<.5?2:12;
 koreanScenario={delay,flank,reinforced:false};
 const southernGold=campaignMission===3?450:220,northernGold=campaignMission===3?500:300;
 gold={player:campaignSide==='nationalist'?southernGold:northernGold,enemy:campaignSide==='nationalist'?northernGold:southernGold};
 const hqHp=campaignMission===3?600:campaignMission===1?360:460;
 spawnUnit('hq',south,7,13,{hp:hqHp,maxHp:hqHp,koreanObjective:true});
 for(const [type,x,y] of [['kr_rifle',5,10],['kr_rifle',9,10],['kr_rifle',7,11],['kr_at',7,10],['kr_mortar',6,12],['kr_mortar',8,12]])spawnUnit(type,south,x,y,{purchaseCost:0});
 spawnUnit('kr_medic',south,6,11,{purchaseCost:0});
 if(campaignMission===2){spawnUnit('kr_police',south,9,11,{purchaseCost:0});spawnUnit('kp_engineer',north,10,2,{purchaseCost:0});}
 if(campaignMission===3){
  for(const [type,x,y] of [['kr_un_rifle',8,10],['kr_un_sherman',4,11],['kr_un_pershing',10,11],['kr_un_howitzer',4,12]])spawnUnit(type,south,x,y,{purchaseCost:0});
  spawnUnit('kr_un_jeep',south,3,11,{purchaseCost:0});
  spawnUnit('kp_t34',north,4,2,{purchaseCost:0});spawnUnit('kp_engineer',north,10,2,{purchaseCost:0});
 }
 for(const [type,x,y] of [['kp_rifle',6,2],['kp_rifle',8,2],['kp_t34',7,1],['kp_t34',9,1],['kp_su76',5,1],['kp_ot34',7,0],['kp_motorcycle',2,2],['kp_motorcycle',12,2]])spawnUnit(type,north,x,y,{purchaseCost:0});
}
function tickKoreanReinforcements(){
 if(!koreanScenario||koreanScenario.reinforced||turnNum<koreanScenario.delay)return;
 const owner=koreanOwner('people'),x=koreanScenario.flank;
 for(const [type,dx] of [['kp_motorcycle',0],['kp_rifle',1]]){
  const tile=[[x+dx,1],[x+dx,2],[x+dx,0]].find(([tx,ty])=>!units.some(u=>u.hp>0&&u.x===tx&&u.y===ty));
  if(tile)spawnUnit(type,owner,...tile,{purchaseCost:0});
 }
 koreanScenario.reinforced=true;
 addLog(`북한군 우회 증원: ${x<7?'서쪽':'동쪽'} 진입로!`,'system');
}
const koreanOriginalSelect=selectCampaignMission;
selectCampaignMission=function(mission,id=campaignId||'chinese_civil_war'){
 if(id!=='korean_war')return koreanOriginalSelect(mission,id);
 if(![1,2,3,4,5].includes(mission))return;
 campaignId=id;selectedCampaignMission=mission;
 document.querySelectorAll('.campaign-card').forEach(el=>el.classList.toggle('selected',el.id==='koreanWarCampaign'));
 document.querySelectorAll('[data-campaign-mission]').forEach(el=>el.classList.toggle('selected',el.dataset.campaignId===id&&Number(el.dataset.campaignMission)===mission));
 document.getElementById('campaignStatus').textContent=`한국전쟁 제${mission}임무 「${KOREAN_TITLES[mission]}」 · ${mission===3?18:mission===1?12:16}턴 본부 방어 · ${mission===3?'국군·UN 미군 기갑·포병 합동 방어':'남한 보병·소수 포병 / 북한 기갑 공세'} · OT-34 가상 편성`;
 const b=document.getElementById('campaignStartButton');b.disabled=false;b.style.opacity='1';b.style.cursor='pointer';b.textContent='한국전쟁 진영 선택';
};
const koreanOriginalOpen=openCampaignFactionSelect;
openCampaignFactionSelect=function(){
 if(campaignId!=='korean_war')return koreanOriginalOpen();
 document.getElementById('campaignOverlay').classList.remove('show');
 document.getElementById('campaignFactionTitle').textContent=`한국전쟁 · ${KOREAN_TITLES[selectedCampaignMission]}`;
 document.getElementById('campaignFactionDetail').textContent='국군: 보병·의무대·소수 포병 / 북한: 기갑 돌파 · OT-34는 가상 편성';
 for(const [prefix,name,role,desc] of [['Nationalist','대한민국 국군','방어군','지휘 혼선: 1~4턴 공격 -40%, 이동 -1 / 이후 공격 -15%. 2칸 내 동료와 함께 싸우면 「동지를 위해서」 공격 +55%. 의무대는 자기 턴 시작 인접 부상 아군 1개 +40HP.'],['People','북한 인민군','공격군','T-34-85 · SU-76M · OT-34(가상) · 오토바이 연대 · 도하 공병대. 한강 방어선에서 공병이 파괴된 교량을 인접 1칸씩 복구(35G)합니다. 무작위 방향·시점의 우회 증원.']]){
  document.getElementById(`campaign${prefix}Name`).textContent=name;
  document.getElementById(`campaign${prefix}Role`).textContent=role;
  document.getElementById(`campaign${prefix}Desc`).textContent=desc;
 }
 document.getElementById('campaignFactionOverlay').classList.add('show');
 if(selectedCampaignMission===3){document.getElementById('campaignFactionDetail').textContent='1950년 8~9월 대구·낙동강 방어를 바탕으로 한 15×15 전장 · 국군·UN군 사령부를 18턴 방어';document.getElementById('campaignNationalistDesc').textContent='UN 미군 보병·M20 바주카·M4 셔먼·M26 퍼싱·105mm 곡사포 소환 가능. UN군은 국군 지휘 혼선 미적용. 국군 의무대는 UN 부대도 치료합니다.';}
};
const koreanOriginalStart=startCampaignMission;
startCampaignMission=function(side){
 if(campaignId!=='korean_war')return koreanOriginalStart(side);
 if(!['nationalist','people'].includes(side)||![1,2,3,4,5].includes(selectedCampaignMission))return;
 campaignMission=selectedCampaignMission;campaignSide=side;gameMode='campaign';playerFaction=side==='nationalist'?'nato':'soviet';selectedMap=`korea${campaignMission}`;selectedStrategicSkill=null;defenseDifficulty=null;
 document.getElementById('campaignFactionOverlay').classList.remove('show');initCampaignGame();
};
const koreanOriginalName=getCampaignSideName;
getCampaignSideName=function(side){return campaignId==='korean_war'?(side==='nationalist'?'대한민국 국군':'북한 인민군'):koreanOriginalName(side);};
const koreanOriginalAtk=getEffectiveAtk;
getEffectiveAtk=function(a,d){
 let value=koreanOriginalAtk(a,d);
 if(gameMode==='campaign'&&campaignId==='korean_war'&&a.type==='cp_captured_at'&&d.category==='tank')return value+85;
 if(value<=0)return value;
 if(gameMode==='campaign'&&campaignId==='korean_war'&&a.type.startsWith('kr_un_'))return value+(a.type==='kr_un_bazooka'&&d.category==='tank'?50:0);
 if(gameMode!=='campaign'||campaignId!=='korean_war'||!a.type.startsWith('kr_'))return value;
 if(a.type==='kr_at'&&d.category==='tank')value+=35;
 const comrades=units.some(u=>u.hp>0&&!u.transportId&&u.id!==a.id&&u.owner===a.owner&&u.type.startsWith('kr_')&&Math.abs(u.x-a.x)+Math.abs(u.y-a.y)<=2);
 return Math.max(1,Math.round(value*(turnNum<=4?.6:.85)*(comrades?1.55:1)));
};
const koreanOriginalMove=getEffectiveMoveRange;
const koreanOriginalRecon=isReconUnit;
isReconUnit=function(u){return u?.type==='kr_recon'||u?.type==='kr_un_jeep'||koreanOriginalRecon(u);};
function canUseKoreanSkill(u){return !!u&&gameMode==='campaign'&&campaignId==='korean_war'&&!gameOver&&u.hp>0&&!u.transportId&&u.owner===turn&&(u.type==='kr_at'||!u.hasMoved)&&(u.attacksUsed||0)===0&&turnNum>=(u.koreanSkillReady||1)&&u.koreanSkillTurn!==turnNum&&(u.type==='kr_legacy_armor'||(u.type==='kr_at'&&u.hp>=20&&!!getKoreanGrenadeTarget(u)));}
// 특공 모션: 수류탄이 포물선으로 날아가 전차 위에서 터진다(약 0.9초). 판정은 이미 끝난 뒤의 연출이다.
// 같은 턴에 특공이 여러 번 나오면 겹치지 않게 차례로 보여 준다(그리기 루프는 하나만 돈다).
let koreanGrenadeMotions=[],koreanGrenadeLoop=false;
function playKoreanGrenadeMotion(m){
 if(typeof requestAnimationFrame!=='function'||typeof CELL==='undefined')return;
 const now=performance.now(),total=900,last=koreanGrenadeMotions[koreanGrenadeMotions.length-1];
 koreanGrenadeMotions.push({fx:m.fx,fy:m.fy,tx:m.tx,ty:m.ty,start:last?Math.max(now,last.start+total):now,total});
 if(koreanGrenadeLoop)return;koreanGrenadeLoop=true;
 function tick(t){
  koreanGrenadeMotions=koreanGrenadeMotions.filter(q=>t<q.start+q.total);
  render();
  for(const q of koreanGrenadeMotions)if(t>=q.start)drawKoreanGrenadeFrame(q,(t-q.start)/q.total);
  if(koreanGrenadeMotions.length)requestAnimationFrame(tick);else koreanGrenadeLoop=false;
 }
 requestAnimationFrame(tick);
}
function drawKoreanGrenadeFrame(m,p){
 const fly=.45,sx=m.fx*CELL+CELL/2,sy=m.fy*CELL+CELL/2,ex=m.tx*CELL+CELL/2,ey=m.ty*CELL+CELL/2;
 const sparks=Array.from({length:14},(_,i)=>({a:i*Math.PI*2/14+(i%3)*.21,r:.55+(i%4)*.16}));
 {
  ctx.save();
  if(p<fly){
   const k=p/fly,x=sx+(ex-sx)*k,y=sy+(ey-sy)*k-Math.sin(k*Math.PI)*CELL*.55;
   ctx.strokeStyle='rgba(255,244,200,.55)';ctx.lineWidth=2;ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo((sx+x)/2,(sy+y)/2-Math.sin(k*Math.PI)*CELL*.3,x,y);ctx.stroke();ctx.setLineDash([]);
   ctx.translate(x,y);ctx.rotate(k*Math.PI*4);ctx.fillStyle='#1c261b';ctx.beginPath();ctx.ellipse(0,0,6,8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#55663f';ctx.beginPath();ctx.ellipse(0,0,4.5,6.5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#c8bd8f';ctx.fillRect(-2,-11,4,4);
  }else{
   const k=(p-fly)/(1-fly),r=CELL*(.25+k*.75),fade=1-k;
   const g=ctx.createRadialGradient(ex,ey,0,ex,ey,r);g.addColorStop(0,`rgba(255,250,215,${fade})`);g.addColorStop(.35,`rgba(255,180,70,${fade*.95})`);g.addColorStop(.7,`rgba(200,70,30,${fade*.7})`);g.addColorStop(1,'rgba(60,40,30,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(ex,ey,r,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle=`rgba(255,235,170,${fade})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(ex,ey,r*1.1,0,Math.PI*2);ctx.stroke();
   ctx.strokeStyle=`rgba(255,215,120,${fade})`;ctx.lineWidth=2;for(const s of sparks){const d=CELL*s.r*(.4+k);ctx.beginPath();ctx.moveTo(ex+Math.cos(s.a)*d*.6,ey+Math.sin(s.a)*d*.6);ctx.lineTo(ex+Math.cos(s.a)*d,ey+Math.sin(s.a)*d);ctx.stroke();}
   ctx.fillStyle=`rgba(255,246,214,${Math.min(1,fade*1.6)})`;ctx.strokeStyle=`rgba(40,20,10,${Math.min(1,fade*1.6)})`;ctx.lineWidth=4;ctx.font='bold 20px sans-serif';ctx.textAlign='center';ctx.strokeText('특공! -130',ex,ey-CELL*.55-k*14);ctx.fillText('특공! -130',ex,ey-CELL*.55-k*14);
  }
  ctx.restore();
 }
}
// 대전차 특공대: 바로 옆(상하좌우) 적 전차 가운데 체력이 가장 많은 1대를 노린다.
function getKoreanGrenadeTarget(u){return units.filter(t=>t.hp>0&&!t.transportId&&t.owner!==u.owner&&t.category==='tank'&&Math.abs(t.x-u.x)+Math.abs(t.y-u.y)===1).sort((a,b)=>b.hp-a.hp)[0]||null;}
function useKoreanUnitSkill(id){
 const u=getUnitById(id);if(!canUseKoreanSkill(u))return false;
 u.koreanSkillTurn=turnNum;u.koreanSkillReady=turnNum+4;
 if(u.type==='kr_at'){
  const t=getKoreanGrenadeTarget(u),loss=Math.min(u.hp-1,Math.ceil(u.hp/2)),targetName=getUnitDisplayName(t.type,t.owner);
  t.hp=Math.max(0,t.hp-130);u.hp-=loss;u.hasMoved=true;consumeAttack(u,true);
  addLog(getUnitDisplayName(u.type,u.owner)+' · 특공: 수류탄으로 '+targetName+'에 130 피해'+(t.hp<=0?' · 격파':'')+' · 특공대 체력 -'+loss,u.owner);
  const motion={fx:u.x,fy:u.y,tx:t.x,ty:t.y};
  if(t.hp<=0)destroyUnitAndCargo(t);
  clearSelection();render();updateUI();checkVictory();playKoreanGrenadeMotion(motion);return true;
 }
 if(u.type==='kr_legacy_armor'){u.koreanCoverActive=true;u.hasMoved=true;consumeAttack(u,true);}
 addLog(getUnitDisplayName(u.type,u.owner)+' · 엄호 태세 발동',u.owner);render();updateUI();return true;
}
// AI 국군 대전차 특공대: 공격 차례에 바로 옆 적 전차가 있고 스킬이 준비됐으며 체력이 50 이상이면 일반 공격 대신 특공을 쓴다.
const koreanOriginalAIAttack=performAIAttack;
performAIAttack=function(unit,target){
 if(gameMode==='campaign'&&campaignId==='korean_war'&&unit&&unit.type==='kr_at'&&unit.owner==='enemy'&&unit.hp>=50&&(unit.attacksUsed||0)===0&&turnNum>=(unit.koreanSkillReady||1)&&unit.koreanSkillTurn!==turnNum&&getKoreanGrenadeTarget(unit)){
  const moved=unit.hasMoved;unit.hasMoved=false;
  if(useKoreanUnitSkill(unit.id))return gameOver;
  unit.hasMoved=moved;
 }
 return koreanOriginalAIAttack(unit,target);
};
const koreanOriginalDamage=getNormalAttackDamage;
getNormalAttackDamage=function(a,d){const damage=koreanOriginalDamage(a,d);if(!(gameMode==='campaign'&&campaignId==='korean_war')||!(damage>0))return damage;if(d.type==='kr_legacy_armor'&&d.koreanCoverActive)return Math.max(1,Math.round(damage*.65));/* 치안 유지: 경찰대원은 도시 칸에서 받는 피해 -20% */if(d.type==='kr_police'&&map[d.y]?.[d.x]?.terrain===3)return Math.max(1,Math.round(damage*.8));return damage;};
getEffectiveMoveRange=function(u){return Math.max(0,koreanOriginalMove(u)-(gameMode==='campaign'&&campaignId==='korean_war'&&u.type.startsWith('kr_')&&!u.type.startsWith('kr_un_')&&turnNum<=4?1:0));};
const koreanOriginalAvailable=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,faction){
 if(type.startsWith('kr_')||type.startsWith('kp_')||type.startsWith('cp_'))return gameMode==='campaign'&&campaignId==='korean_war'&&getCampaignRoster().includes(type)&&(!KOREAN_UNIT_CAPS[type]||units.filter(u=>u.hp>0&&u.owner==='player'&&u.type===type).length<KOREAN_UNIT_CAPS[type]);
 return koreanOriginalAvailable(type,faction);
};
const koreanOriginalAI=chooseAIProduction;
const koreanOriginalBuy=buyUnit;
buyUnit=function(type){
 if((type.startsWith('kr_')||type.startsWith('kp_')||type.startsWith('cp_'))&&!isUnitTypeAvailableToFaction(type,playerFaction))return;
 return koreanOriginalBuy(type);
};
chooseAIProduction=function(){
 if(gameMode!=='campaign'||campaignId!=='korean_war')return koreanOriginalAI();
 const side=campaignSide==='nationalist'?'people':'nationalist';
 const priorities=side==='nationalist'?['kr_medic','kr_recon','kr_legacy_armor','kr_at','kr_rifle','kr_police','kr_student','kr_mortar']:KOREAN_ROSTERS[side];
 if(side==='nationalist'&&campaignMission===3)priorities.unshift('kr_un_jeep','kr_un_pershing','kr_un_sherman','kr_un_bazooka','kr_un_howitzer','kr_un_rifle');
 const roster=getKoreanRoster(side);
 return priorities.find(type=>roster.includes(type)&&gold.enemy>=UNITS[type].cost&&units.filter(u=>u.hp>0&&u.owner==='enemy'&&u.type===type).length<(KOREAN_UNIT_CAPS[type]||3))||null;
};
const koreanOriginalVictory=checkVictory;
checkVictory=function(){
 if(gameMode!=='campaign'||campaignId!=='korean_war')return koreanOriginalVictory();
 const alive=units.some(u=>u.hp>0&&u.koreanObjective),limit=getCampaignTurnLimit();
 if(alive&&campaignTurnsElapsed<limit)return false;
 const won=campaignSide==='nationalist'?alive:!alive;gameOver=true;
 document.getElementById('victoryText').textContent=won?'한국전쟁 임무 성공!':'한국전쟁 임무 실패';
 document.getElementById('victoryDetail').textContent=alive?`${KOREAN_TITLES[campaignMission]} · ${limit}턴 방어 성공.`:`${KOREAN_TITLES[campaignMission]}의 방어사령부가 함락되었습니다. 캠페인 메뉴에서 임무를 선택할 수 있습니다.`;
 document.getElementById('victoryOverlay').classList.add('show');playVictoryMusic(won?playerFaction:(playerFaction==='nato'?'soviet':'nato'));return true;
};
const koreanOriginalUpdate=updateUI;
updateUI=function(){
 koreanOriginalUpdate();
 if(gameMode==='campaign'&&campaignId==='korean_war'){
  document.getElementById('modeDisplay').textContent=`한국전쟁 ${campaignMission}/5 · ${KOREAN_TITLES[campaignMission]} · ${campaignTurnsElapsed}/${getCampaignTurnLimit()}턴 · 국군 지휘 혼선 ${turnNum<=4?'-40% / 이동 -1':'-15%'} · 동료 2칸 이내 공격 +55%${campaignMission===3?' · UN군 소환 가능 / 지휘 혼선 면제':''}`;
  const u=getUnitById(selectedUnitId);
  if(u&&u.owner==='player'&&['kr_at','kr_legacy_armor'].includes(u.type)){
   const button=document.createElement('button');button.className='unit-action-btn';button.textContent=(u.type==='kr_at'?'특공(수류탄)':'엄호 태세')+(turnNum<(u.koreanSkillReady||1)?` · ${u.koreanSkillReady-turnNum}턴 대기`:u.type==='kr_at'&&u.hp<20?' · 체력 20 이상 필요':u.type==='kr_at'&&!getKoreanGrenadeTarget(u)?' · 옆 칸에 적 전차 필요':' 사용');button.disabled=!canUseKoreanSkill(u);button.setAttribute('onclick',`useKoreanUnitSkill(${u.id})`);
   (document.getElementById('unitInfo').querySelector('.unit-quick-actions')||document.getElementById('unitInfo')).appendChild(button);
  }
 }
};
// 한국전쟁 1~5임무 전장. 좌표 고정 요소(본부·배치·교량·증원 칸)는 그대로 두고 지형만 실제 전장에 맞춰 손으로 그렸다.
// 기호: . 평야  T 숲  ^ 언덕  # 도시  ~ 강  = 교량  X 참호  + 도로
const KOREAN_WAR_LAYOUTS={
 // 의정부 회랑: 동두천·포천 두 침공로가 의정부에서 합류, 양옆 소요산·수락산·도봉산 능선, 창동 앞 참호선
 1:[
  '^T.+..T+.T.+.^^',
  '^..+#..+..#+..^',
  'T..+...+...+.TT',
  '^^.+..++^T.+#.^',
  '^^.++++^^T++#T^',
  '^T##+.^^T^+..^^',
  '^^#.++^T^++.T^^',
  '^T..T++.++.TT^^',
  'T^.T.#+++#.T^^^',
  '^^^T..#+#..T^^T',
  '^^T..XX+XX.T^^.',
  '^T..T..+..T.^T.',
  '^T..#..+..#.T^.',
  'T^..###+###..^T',
  '^^..###+##...^^'
 ],
 // 한강: 서쪽으로 흐르는 강폭 4칸, 북안 서울 시가지·남산·용산, 남안 노량진 고지·영등포, 교량 3개(가운데 한강대교)
 2:[
  '^^..##.+.##.^^T',
  '^..###.+.###..^',
  'T.+++++++++++.T',
  '.###+#.+^^+#...',
  '..##+##+T^+..T.',
  '...#+..+..+.~~~',
  '~~~~=~~=~~=~~~~',
  '~~~~=~~=~~=~~~~',
  '~~~~=~~=~~=~~~~',
  '~~~~=~~=~~=~~~~',
  '~~~.+XX+XX+....',
  '###.+^^+..+.T^^',
  '###++.^+..+.^^^',
  '##..+++++++.^^T',
  '#..T.##+##.T^^^'
 ],
 // 대구: 서쪽 낙동강과 북쪽 금호강 합류, 다부동 계곡 도로와 가산·팔공산 능선, 남쪽 대구 시가지와 앞산
 3:[
  '~~.+.T^+^T.+T^^',
  '~~.+T^^+.^.+.T^',
  '~~.+.^.+.^.+.^^',
  '~~.+^^T+T^^+.^^',
  '~~T+^T.+.T^+#.^',
  '~~.+..#+~~~+..T',
  '~~~=~.~=~.~=~..',
  '~~~+~~~+...+~~~',
  '~~.+.T.+.T.+.T.',
  '~.T+XXX+XXX+T.^',
  '~..+...+...+.^^',
  '~.T+##.+##.+.^^',
  '~.^+++++++++.T^',
  '~.^^###+###..^^',
  '~T^^##.+.##.T^^'
 ],
 // 평양: 북동→남서로 흐르는 대동강과 서쪽 보통강, 북안 시가지·모란봉, 남쪽 사리원·중화 방면 도로
 4:[
  '~.##+#####+^T..',
  '~.##+#####+^^..',
  '~.##+#X+X#+#T..',
  '~+++++++++++++~',
  '~.##+##+##+#~~~',
  '~.T#+#.+~~+~~~~',
  '~..~=~~=~~=~~~.',
  '~~~~=~~=~~=~...',
  '~~~~+..+..+..T.',
  '~~.#+#.+.#+.TT^',
  '..T.+..+..+.^^^',
  '^..T+..+..+T^^T',
  '^^..+..+..+..^^',
  '^T.++..+..++.T^',
  'T.++..T+T..++.T'
 ],
 // 장진호: 남북으로 긴 저수지 동안 도로, 서쪽 유담리 도로와 덕동 고개, 남쪽 하갈우리 철수기지·활주로
 5:[
  '^T....T+..T.^^T',
  '^^T....+.T..T^^',
  '^^^.T~.+..T.^^^',
  'T^^T.~~+T..^^T^',
  '^^.T~~~+.T^^.^^',
  '^.^~~~~+T^^T^.^',
  '^^T^~~~+.T^^T^^',
  'T^.^T~~+.T^T.^T',
  '++^T..~+..T^^T^',
  '^+++++++..T^^^T',
  '^^T.XXX+XXX^^T^',
  '^T.....+...^^T^',
  'T....##+##.T^^T',
  '.....#.+.#..T^^',
  '..T++++++++..T^'
 ]
};
const KOREAN_WAR_TERRAIN={'.':0,'T':1,'^':2,'#':3,'~':4,'=':5,'X':7,'+':8};
for(let mission=1;mission<=5;mission++)MAPS[`korea${mission}`]={name:KOREAN_TITLES[mission],data:KOREAN_WAR_LAYOUTS[mission].map(row=>[...row].map(symbol=>KOREAN_WAR_TERRAIN[symbol]))};
const koreanMenu=document.createElement('div');koreanMenu.className='korean-campaign-entry';
koreanMenu.innerHTML=`<div class="campaign-card" id="koreanWarCampaign" role="button" tabindex="0" aria-label="한국전쟁 캠페인 선택" onclick="selectCampaignMission(1,'korean_war')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectCampaignMission(1,'korean_war')}">
 <img src="assets/campaign-korea-cover.jpg" alt="능선에서 포격하는 M4A3E8 전차, 1952년 (미 육군 통신대 사진)">
 <div class="campaign-card-shade"><div class="campaign-number">CAMPAIGN 04 · HOLD THE LINE</div><div class="campaign-name">한국전쟁</div><div class="campaign-desc">남침·한강·대구 방어전에서 평양 점령전과 장진호 전투까지. 국군·UN군과 인민군·중공군을 지휘한다.</div></div>
 </div><div class="campaign-missions" id="koreanWarCampaignMissions" aria-label="한국전쟁 임무 목록">${[1,2,3,4,5].map(n=>`<button type="button" class="campaign-mission available" data-campaign-id="korean_war" data-campaign-mission="${n}" onclick="selectCampaignMission(${n},'korean_war')"><strong>0${n}</strong>${KOREAN_TITLES[n]}</button>`).join('')}</div>`;
document.getElementById('campaignStatus').before(koreanMenu);
const purchaseContainer=document.querySelector('.buy-section');
if(purchaseContainer)for(const [type,name] of koreanUnitData){const b=document.createElement('button');b.className='buy-btn campaign-only';b.style.display='none';b.dataset.unitType=type;b.setAttribute('onclick',`buyUnit('${type}')`);b.innerHTML=`<span class="unit-name">${name}</span><span class="cost">${UNITS[type].cost}G</span>`;(purchaseContainer.querySelector(`.buy-category[data-category="${UNITS[type].category}"]`)||purchaseContainer).appendChild(b);}
organizePurchaseButtons();

// 한강 방어선: 국군 3턴의 단발 선택과 슈퍼 이벤트.
const hangangEventOverlay=document.createElement('div');
hangangEventOverlay.id='hangangEventOverlay';hangangEventOverlay.className='hangang-event-backdrop';hangangEventOverlay.hidden=true;
hangangEventOverlay.setAttribute('role','dialog');hangangEventOverlay.setAttribute('aria-modal','true');hangangEventOverlay.setAttribute('aria-labelledby','hangangEventTitle');
hangangEventOverlay.innerHTML=`<article class="hangang-event-frame">
 <h2 id="hangangEventTitle" class="hangang-event-title">국군이 한강대교를 폭파할까요?</h2>
 <div class="hangang-event-photo"><img src="assets/hangang-event-photo.jpg" alt="1950년 12월 대동강을 건너 남쪽으로 피난하는 사람들 · 미 육군 사진" width="1020" height="824">
  <blockquote id="hangangEventQuote" class="hangang-event-quote" hidden>“서울 시민 여러분, 안심하고 서울을 지키시오.”<cite>— 이승만의 서울 사수 방송으로 전해지는 문구</cite></blockquote>
  <p id="hangangDecisionText" class="hangang-decision-text">중앙 교량을 끊으면 적의 정면 진격을 늦출 수 있지만, 아군의 이동과 후퇴도 제한됩니다.<br>양옆 교량은 남습니다. 지금 폭파를 지시하시겠습니까?</p>
 </div>
 <div id="hangangDecisionButtons" class="hangang-event-actions"><button id="hangangAccept" type="button" onclick="chooseHangangBridge(true)">예, 중앙 교량을 폭파한다.</button><button type="button" onclick="chooseHangangBridge(false)">아니오, 교량을 유지한다.</button></div>
 <div id="hangangSuperButtons" class="hangang-event-actions" hidden><button id="hangangSuperClose" type="button" onclick="closeHangangEvent()">정말 또다른 선택지는 없을까?</button></div>
 <details class="hangang-event-sources"><summary>사진·인용문 출처</summary><p>사진: 1950년 12월 3일 대동강을 건너는 피난민 · 미 육군 D. Helms 중사 촬영(NARA), 퍼블릭 도메인. 한강대교 폭파 순간이 아닌 한국전쟁 자료사진으로 사용했습니다.<br>인용문: 서울 사수 방송으로 전해지는 표현(경향신문, 2014.06.26). 원문 녹취 인용이 아닌 후대에 전해진 문구입니다.</p><a href="https://commons.wikimedia.org/wiki/File:Refugees_fleeing_Pyongyang.jpg" target="_blank" rel="noopener">사진 기록</a> · <a href="https://www.khan.co.kr/article/201406262036305" target="_blank" rel="noopener">인용문 자료</a></details>
</article>`;
document.body.appendChild(hangangEventOverlay);
let hangangEventStage=null;
let hangangBlast=null;
let hangangReturnFocus=null;
function closeHangangEvent(reset=false){
 hangangEventOverlay.hidden=true;hangangEventStage=null;hangangBlast=null;window.hangangBlastActiveUntil=0;
 if(!reset){const target=hangangReturnFocus||document.getElementById('btnEndTurn');target?.focus();}
 hangangReturnFocus=null;
}
function maybeShowHangangDecision(){
 // 저장된 전투를 이어할 때: 사건 단계만 복원되고 창은 숨겨져 턴이 멈추던 문제. 창을 다시 띄운다.
 if(hangangEventStage&&hangangEventOverlay.hidden&&gameMode==='campaign'&&campaignId==='korean_war'&&campaignMission===2&&!gameOver&&!document.getElementById('hangangNewsOverlay')&&!(hangangEventStage==='blast'&&hangangBlast&&Date.now()<hangangBlast.start+1600)){
  if(hangangEventStage==='decision'&&campaignSide==='nationalist'){document.getElementById('hangangEventTitle').textContent='국군이 한강대교를 폭파할까요?';document.getElementById('hangangEventQuote').hidden=true;document.getElementById('hangangDecisionText').hidden=false;document.getElementById('hangangDecisionButtons').hidden=false;document.getElementById('hangangSuperButtons').hidden=true;hangangEventOverlay.hidden=false;return;}
  else{hangangEventStage='blast';showHangangSuperEvent();return;}
 }
 if(gameMode!=='campaign'||campaignId!=='korean_war'||campaignMission!==2||gameOver||turn!=='player'||turnNum<3||!koreanScenario||koreanScenario.bridgeDecision!==undefined||hangangEventStage)return;
 if(campaignSide==='people'){koreanScenario.bridgeDecision='destroyed';hangangReturnFocus=document.activeElement;detonateHangangBridge();return;}
 koreanScenario.bridgeDecision='pending';hangangEventStage='decision';hangangReturnFocus=document.activeElement;
 clearSelection();
 document.getElementById('hangangEventTitle').textContent='국군이 한강대교를 폭파할까요?';
 document.getElementById('hangangEventQuote').hidden=true;document.getElementById('hangangDecisionText').hidden=false;
 document.getElementById('hangangDecisionButtons').hidden=false;document.getElementById('hangangSuperButtons').hidden=true;
 hangangEventOverlay.hidden=false;document.getElementById('hangangAccept').focus();
}
function chooseHangangBridge(demolish){
 if(hangangEventStage!=='decision'||gameMode!=='campaign'||campaignId!=='korean_war'||campaignMission!==2||campaignSide!=='nationalist'||gameOver)return;
 koreanScenario.bridgeDecision=demolish?'destroyed':'preserved';
 if(!demolish){addLog('국군은 중앙 교량을 유지하기로 결정했습니다.','system');closeHangangEvent();updateUI();return;}
 detonateHangangBridge();
}
function detonateHangangBridge(){
 const broken=[];
 for(const y of [6,7,8,9])if(map[y]?.[7]?.terrain===5){map[y][7].terrain=4;broken.push({x:7,y});}
 // 폭파 선택 시 교량 위 지상 병력을 가까운 빈 육지로 철수시킨다.
 for(const unit of units.filter(u=>u.hp>0&&!u.transportId&&!['air','naval'].includes(u.category)&&broken.some(p=>p.x===u.x&&p.y===u.y))){
   // 자기 진영 쪽 강변으로만 물러난다(국군은 남안, 인민군은 북안). 폭파가 적의 도하를 돕지 않게 한다.
   const south=getCampaignSideForOwner(unit.owner)==='nationalist';
   const shore=[];for(let y=0;y<GRID_HEIGHT;y++)for(let x=0;x<GRID_WIDTH;x++)if((south?y>9:y<6)&&getTerrainDefinition(map[y][x].terrain).passable&&!getUnitAt(x,y))shore.push({x,y});
   shore.sort((a,b)=>Math.abs(a.x-unit.x)+Math.abs(a.y-unit.y)-Math.abs(b.x-unit.x)-Math.abs(b.y-unit.y));
   if(shore[0]){unit.x=shore[0].x;unit.y=shore[0].y;unit.hasMoved=true;if(isGroundTransport(unit))getTransportCargo(unit).forEach(p=>{p.x=unit.x;p.y=unit.y;});}
 }
 koreanScenario.destroyedBridgeCells=broken;hangangBlast={start:Date.now(),cells:broken};window.hangangBlastActiveUntil=hangangBlast.start+1100;
 clearSelection();addLog('한강대교 폭발: 4칸 중앙 교량이 끊어졌습니다. 양옆 교량으로 우회하거나 공병으로 복구해야 합니다.','system');
 hangangEventStage='blast';hangangEventOverlay.hidden=true;render();
 const session=gameSessionToken;setTimeout(()=>{if(session===gameSessionToken&&hangangEventStage==='blast')showHangangSuperEvent();},1100);
}
function showHangangSuperEvent(){
 if(hangangEventStage!=='blast'||gameMode!=='campaign'||campaignId!=='korean_war'||campaignMission!==2||gameOver)return;
 hangangEventStage='super';hangangEventOverlay.hidden=false;document.getElementById('hangangEventTitle').textContent='한강대교 폭발';
 document.getElementById('hangangEventQuote').hidden=false;document.getElementById('hangangDecisionText').hidden=true;
 document.getElementById('hangangEventQuote').innerHTML=campaignSide==='people'?'“저놈들이 진짜 했군”<cite>— 북한군 지휘관 · 게임 대사</cite>':'“서울 시민 여러분, 안심하고 서울을 지키시오.”<cite>— 이승만의 서울 사수 방송으로 전해지는 문구</cite>';
 document.getElementById('hangangSuperClose').textContent=campaignSide==='people'?'저놈들이 진짜 했군':'정말 또다른 선택지는 없을까?';
 document.getElementById('hangangDecisionButtons').hidden=true;document.getElementById('hangangSuperButtons').hidden=false;
 render();updateUI();document.getElementById('hangangSuperClose').focus();
}
hangangEventOverlay.addEventListener('keydown',event=>{
 if(event.key==='Escape'){event.preventDefault();if(hangangEventStage==='super')closeHangangEvent();return;}
 if(event.key==='Tab'){
  const buttons=Array.from(hangangEventOverlay.querySelectorAll('button')).filter(b=>!b.closest('[hidden]'));
  const first=buttons[0],last=buttons[buttons.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
 }
});
const hangangOriginalUpdate=updateUI;
updateUI=function(){hangangOriginalUpdate();maybeShowHangangDecision();};
const hangangOriginalEndTurn=endTurn;
endTurn=function(){if(hangangEventStage)return;return hangangOriginalEndTurn();};
const hangangOriginalSetup=setupKoreanForces;
setupKoreanForces=function(){closeHangangEvent(true);return hangangOriginalSetup();};
const hangangOriginalHome=resetToFactionSelect;
resetToFactionSelect=function(){closeHangangEvent(true);return hangangOriginalHome();};
canvas.addEventListener('click',event=>{if(hangangEventStage)event.stopImmediatePropagation();},true);

function getKoreanBridgeRepairTargets(unit){
 if(!unit||unit.type!=='kp_engineer'||unit.hp<=0||unit.transportId||gameMode!=='campaign'||campaignId!=='korean_war'||campaignMission!==2)return [];
 return (koreanScenario?.destroyedBridgeCells||[]).filter(p=>map[p.y]?.[p.x]?.terrain===4&&Math.max(Math.abs(p.x-unit.x),Math.abs(p.y-unit.y))<=1&&!getUnitAt(p.x,p.y));
}
function canRepairKoreanBridge(unit){
 return !!unit&&!gameOver&&!hangangEventStage&&unit.owner===turn&&!unit.hasMoved&&(unit.attacksUsed||0)===0&&gold[unit.owner]>=35&&getKoreanBridgeRepairTargets(unit).length>0;
}
function repairKoreanBridge(id,x,y,ai=false){
 const unit=getUnitById(id);if(!canRepairKoreanBridge(unit)||(!ai&&unit.owner!=='player')||!getKoreanBridgeRepairTargets(unit).some(p=>p.x===x&&p.y===y))return false;
 gold[unit.owner]-=35;map[y][x].terrain=5;unit.hasMoved=true;consumeAttack(unit,true);
 addLog('인민군 공병이 중앙 교량 ('+x+','+y+') 구간을 복구했습니다. · 35G',unit.owner);render();updateUI();return true;
}
function performAIKoreanEngineer(unit){
 if(unit.type!=='kp_engineer'||gameMode!=='campaign'||campaignId!=='korean_war'||campaignMission!==2)return false;
 const broken=(koreanScenario?.destroyedBridgeCells||[]).filter(p=>map[p.y][p.x].terrain===4);if(!broken.length)return false;
 const target=getKoreanBridgeRepairTargets(unit)[0];if(target&&repairKoreanBridge(unit.id,target.x,target.y,true))return true;
 if(!unit.hasMoved){const tiles=getReachableTiles(unit);const distance=p=>Math.min(...broken.map(b=>Math.max(Math.abs(p.x-b.x),Math.abs(p.y-b.y))));tiles.sort((a,b)=>distance(a)-distance(b));
  if(tiles[0]&&distance(tiles[0])<distance(unit)){const fromX=unit.x,fromY=unit.y;unit.x=tiles[0].x;unit.y=tiles[0].y;updateUnitFacingAfterMove(unit,fromX,fromY,unit.x,unit.y);unit.hasMoved=true;}
 }
 return true;
}
const koreanBridgeUpdate=updateUI;
updateUI=function(){
 koreanBridgeUpdate();if(gameMode!=='campaign'||campaignId!=='korean_war'||campaignMission!==2)return;
 const repaired=(koreanScenario?.destroyedBridgeCells||[]).filter(p=>map[p.y][p.x].terrain===5).length;
 if(koreanScenario?.bridgeDecision==='destroyed')document.getElementById('modeDisplay').textContent+=' · 중앙 교량 복구 '+repaired+'/4';
 const unit=getUnitById(selectedUnitId);if(unit?.type!=='kp_engineer'||unit.owner!=='player')return;
 const panel=document.getElementById('unitInfo').querySelector('.unit-quick-actions')||document.getElementById('unitInfo');
 const targets=getKoreanBridgeRepairTargets(unit);
 for(const p of targets){const button=document.createElement('button');button.className='unit-action-btn';button.textContent='교량 복구 ('+p.x+','+p.y+') · 35G · 1구간';button.disabled=!canRepairKoreanBridge(unit);button.setAttribute('onclick','repairKoreanBridge('+unit.id+','+p.x+','+p.y+')');panel.appendChild(button);}
 if(!targets.length){const info=document.createElement('div');info.className='korean-engineer-hint';info.textContent='끊어진 중앙 교량 옆으로 이동한 뒤 다음 턴에 복구하세요. 1회 35G · 이동·공격 소모';panel.appendChild(info);}
};
const koreanBridgeTerrain=drawTerrain;
drawTerrain=function(context){
 koreanBridgeTerrain(context);if(gameMode!=='campaign'||campaignId!=='korean_war'||campaignMission!==2)return;
 context.save();
 for(const x of [4,7,10])for(const y of [6,7,8,9]){
  const left=x*CELL+14,top=y*CELL,width=CELL-28;
  if(map[y][x].terrain===5){
   context.fillStyle='#777d72';context.fillRect(left,top,width,CELL);context.fillStyle='#434b47';context.fillRect(left+4,top,width-8,CELL);
   context.strokeStyle='#d1c7a2';context.lineWidth=1;context.setLineDash([7,7]);context.beginPath();context.moveTo(x*CELL+CELL/2,top);context.lineTo(x*CELL+CELL/2,top+CELL);context.stroke();context.setLineDash([]);
   for(const rail of [left,left+width]){context.strokeStyle='#a3aaa1';context.lineWidth=2;context.beginPath();context.moveTo(rail,top);context.lineTo(rail,top+CELL);context.stroke();context.lineWidth=1;for(let yy=0;yy<CELL;yy+=12){context.beginPath();context.moveTo(rail-3,top+yy);context.lineTo(rail+3,top+yy+12);context.stroke();}}
   if(y===6||y===9){context.fillStyle='#9a9d89';context.fillRect(left-3,top+(y===6?1:CELL-6),width+6,5);}
  }else if(x===7&&koreanScenario?.bridgeDecision==='destroyed'){
   context.strokeStyle='#3d4541';context.lineWidth=5;context.beginPath();context.moveTo(left+4,top+8);context.lineTo(left+width-2,top+CELL-12);context.stroke();
   context.strokeStyle='#84877d';context.lineWidth=2;context.beginPath();context.moveTo(left-2,top+CELL-6);context.lineTo(left+width+2,top+9);context.stroke();
   context.fillStyle='#5b655e';context.fillRect(left+width/2-4,top+CELL/2-3,9,7);
  }
 }
 context.font='bold 9px sans-serif';context.textAlign='center';context.fillStyle='#ece5c6';
 for(const x of [4,7,10])context.fillText(x===7?'한강대교':'우회 교량',x*CELL+CELL/2,6*CELL-5);
 context.restore();
};
const koreanBlastRender=render;
render=function(){
 koreanBlastRender();if(!hangangBlast||gameMode!=='campaign'||campaignId!=='korean_war'||campaignMission!==2)return;
 const elapsed=Date.now()-hangangBlast.start;if(elapsed<0||elapsed>1100)return;
 const t=elapsed/1100;ctx.save();
 for(const cell of hangangBlast.cells){const x=(cell.x+.5)*CELL,y=(cell.y+.5)*CELL;
  const glow=ctx.createRadialGradient(x,y,1,x,y,CELL*(.4+t));glow.addColorStop(0,'rgba(255,244,166,'+(1-t)+')');glow.addColorStop(.3,'rgba(245,121,36,'+(1-t)+')');glow.addColorStop(1,'rgba(63,53,40,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(x,y,CELL*(.4+t),0,Math.PI*2);ctx.fill();
  for(let i=0;i<12;i++){const angle=i*Math.PI/6+cell.y*.3,r=(10+t*CELL)*(.5+(i%3)*.2);ctx.fillStyle=i%2?'#dcab68':'#3d423e';ctx.globalAlpha=1-t;ctx.fillRect(x+Math.cos(angle)*r,y+Math.sin(angle)*r-t*16,3+i%3,4);}
  ctx.globalAlpha=(1-t)*.5;ctx.fillStyle='#333c37';ctx.beginPath();ctx.ellipse(x+Math.sin(cell.y)*t*20,y-t*CELL,CELL*.3+t*20,CELL*.3+t*25,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
 }
 ctx.restore();
};

// 제4·5임무: 공격 목표 전환과 중공군 포위전.
// 평양·장진호 전장 지형은 위 KOREAN_WAR_LAYOUTS[4]·[5]에서 정의한다.
const koreanLaterSetup=setupKoreanForces;
setupKoreanForces=function(){
 if(campaignMission<4)return koreanLaterSetup();
 closeHangangEvent(true);
 const south=koreanOwner('nationalist'),north=koreanOwner('people');
 koreanScenario={delay:3,flank:2,reinforced:false,waveTurns:[]};
 gold={[south]:campaignMission===4?550:500,[north]:campaignMission===4?400:350};
 const objectiveOwner=campaignMission===4?north:south,objectiveY=campaignMission===4?2:13;
 spawnUnit('hq',objectiveOwner,7,objectiveY,{hp:campaignMission===4?650:750,maxHp:campaignMission===4?650:750,koreanObjective:true});
 const allied=[['kr_un_rifle',5,10],['kr_un_rifle',9,10],['kr_rifle',7,11],['kr_un_bazooka',6,11],['kr_medic',8,11],['kr_un_sherman',5,12],['kr_un_pershing',9,12],['kr_un_howitzer',6,13],['kr_mortar',8,13]];
 for(const [type,x,y] of allied)spawnUnit(type,south,x,y,{purchaseCost:0});
 if(campaignMission===4)spawnUnit('kr_un_jeep',south,5,11,{purchaseCost:0});
 const opposing=campaignMission===4?[['kp_rifle',5,2],['kp_rifle',9,2],['kp_rifle',6,4],['kp_rifle',8,4],['kp_t34',4,1],['kp_t34',10,1],['kp_su76',6,1],['kp_engineer',8,1],['kp_motorcycle',2,2]]:[['cp_rifle',4,1],['cp_rifle',6,1],['cp_rifle',8,1],['cp_rifle',10,1],['cp_assault',3,2],['cp_assault',11,2],['cp_rifle',2,4],['cp_rifle',12,4],['cp_mortar',5,0],['cp_mortar',9,0],['cp_assault',7,2],['cp_captured_at',4,3],['cp_captured_at',10,3]];
 for(const [type,x,y] of opposing)spawnUnit(type,north,x,y,{purchaseCost:0});
};
const koreanLaterReinforcements=tickKoreanReinforcements;
tickKoreanReinforcements=function(){
 if(campaignMission!==5)return koreanLaterReinforcements();
 if(!koreanScenario||gameOver||![3,6,9,12].includes(turnNum)||koreanScenario.waveTurns.includes(turnNum))return;
 koreanScenario.waveTurns.push(turnNum);
 const owner=koreanOwner('people');
 for(const [type,x,y] of [['cp_rifle',1,5],['cp_assault',13,5],['cp_rifle',2,7],['cp_rifle',12,7]]){
  const tile=[[x,y],[x,y-1],[x,y+1]].find(([tx,ty])=>TERRAIN[map[ty][tx].terrain].passable&&!getUnitAt(tx,ty));
  if(tile)spawnUnit(type,owner,...tile,{purchaseCost:0});
 }
 addLog('중공군 포위 증원 · 동서 산악 능선에서 보병이 접근합니다.','system');
};
const koreanLaterName=getCampaignSideName;
getCampaignSideName=function(side){if(campaignId==='korean_war'&&(gameMode==='campaign'?campaignMission:selectedCampaignMission)>=4)return side==='nationalist'?'국군·UN 연합군':(gameMode==='campaign'?campaignMission:selectedCampaignMission)===5?'중국 인민지원군':'북한 인민군';return koreanLaterName(side);};
const koreanLaterUnitName=getUnitDisplayName;
getUnitDisplayName=function(type,owner){
 if(type==='kr_un_rifle'&&gameMode==='campaign'&&campaignId==='korean_war'&&campaignMission===5)return '미 해병대 소총분대';
 if(type==='kr_legacy_armor'&&gameMode==='campaign'&&campaignId==='korean_war')return '국군 M8 그레이하운드';if(gameMode==='campaign'&&campaignId==='korean_war'&&type==='hq'&&campaignMission>=4)return campaignMission===4?'평양 방어사령부':'장진호 철수기지';return koreanLaterUnitName(type,owner);};
const koreanLaterSelect=selectCampaignMission;
selectCampaignMission=function(mission,id=campaignId||'chinese_civil_war'){
 koreanLaterSelect(mission,id);
 if(id==='korean_war'&&mission>=4)document.getElementById('campaignStatus').textContent=mission===4?'제4임무 평양 점령전 · 20턴 안에 북쪽 평양 사령부 점령 · 인민군은 도시 방어':'제5임무 장진호 전투 · 22턴 철수기지 방어 · 중공군 40G/210HP 보병과 산악 포위 증원';
};
const koreanLaterOpen=openCampaignFactionSelect;
openCampaignFactionSelect=function(){
 koreanLaterOpen();if(campaignId!=='korean_war'||selectedCampaignMission<4)return;
 const chosin=selectedCampaignMission===5;
 document.getElementById('campaignFactionDetail').textContent=chosin?'설원·산악 능선·철수 도로 · 국군·UN군 방어 / 중공군 포위 공세':'대동강 교량과 평양 시가지 · 국군·UN군 공격 / 인민군 방어';
 document.getElementById('campaignNationalistName').textContent='국군·UN 연합군';
 document.getElementById('campaignNationalistRole').textContent=chosin?'철수기지 방어군':'평양 진격군';
 document.getElementById('campaignNationalistDesc').textContent=chosin?'미 제1해병사단을 중심으로 하갈우리 철수기지를 22턴 동안 지키십시오. 미 해병대 소총분대와 M4 셔먼, 국군 의무대가 함께합니다.':'20턴 안에 강을 건너 북쪽 평양 사령부를 파괴하십시오. UN 기갑·포병으로 도시 방어선을 돌파하세요.';
 document.getElementById('campaignPeopleName').textContent=chosin?'중국 인민지원군':'북한 인민군';
 document.getElementById('campaignPeopleRole').textContent=chosin?'포위 공격군':'평양 방어군';
 document.getElementById('campaignPeopleDesc').textContent=chosin?'보병 55G·160HP / 돌격중대 70G·195HP / 중공군 대전차 화기반 95G·150HP / 박격포반 100G·110HP. 북한 전차 없이 보병 대전차 화기로 전투합니다. 3·6·9·12턴 동서 산악 증원으로 철수기지를 포위하세요.':'20턴 동안 평양 사령부를 지키십시오. 시가지 엄폐와 교량 병목을 활용하고 T-34·SU-76으로 진격군을 저지하세요.';
};
const koreanLaterAI=chooseAIProduction;
chooseAIProduction=function(){
 if(gameMode!=='campaign'||campaignId!=='korean_war'||campaignMission<4)return koreanLaterAI();
 const side=campaignSide==='nationalist'?'people':'nationalist';
 const roster=getKoreanRoster(side);
 const priority=campaignMission===5&&side==='people'?['cp_captured_at','cp_rifle','cp_assault','cp_mortar']:side==='nationalist'?(campaignMission===4?['kr_un_jeep','kr_un_rifle','kr_un_bazooka','kr_un_sherman','kr_un_howitzer','kr_medic']:['kr_un_rifle','kr_un_bazooka','kr_un_sherman','kr_un_howitzer','kr_medic']):roster;
 return priority.find(t=>roster.includes(t)&&gold.enemy>=UNITS[t].cost&&units.filter(u=>u.hp>0&&u.owner==='enemy'&&u.type===t).length<(KOREAN_UNIT_CAPS[t]||(t.startsWith('cp_')?8:3)))||null;
};
const koreanLaterVictory=checkVictory;
checkVictory=function(){
 if(gameMode!=='campaign'||campaignId!=='korean_war'||campaignMission<4)return koreanLaterVictory();
 const alive=units.some(u=>u.hp>0&&u.koreanObjective),limit=getCampaignTurnLimit();
 if(alive&&campaignTurnsElapsed<limit)return false;
 const defendingSide=campaignMission===4?'people':'nationalist';
 const won=campaignSide===defendingSide?alive:!alive;gameOver=true;
 document.getElementById('victoryText').textContent=won?'한국전쟁 임무 성공!':'한국전쟁 임무 실패';
 document.getElementById('victoryDetail').textContent=campaignMission===4?(alive?'평양 사령부가 20턴 동안 진격군을 저지했습니다.':'평양 사령부가 함락되었습니다. 국군·UN군이 평양을 점령했습니다.'):(alive?'장진호 철수기지가 22턴을 버텼습니다. 하갈우리 기지를 끝까지 지켜 냈습니다.':'장진호 철수기지가 함락되었습니다. 중공군이 포위망을 완성했습니다.');
 document.getElementById('victoryOverlay').classList.add('show');playVictoryMusic(won?playerFaction:(playerFaction==='nato'?'soviet':'nato'));return true;
};
const koreanLaterUpdate=updateUI;
updateUI=function(){
 koreanLaterUpdate();if(gameMode!=='campaign'||campaignId!=='korean_war'||campaignMission<4)return;
 document.getElementById('modeDisplay').textContent='한국전쟁 '+campaignMission+'/5 · '+KOREAN_TITLES[campaignMission]+' · '+campaignTurnsElapsed+'/'+getCampaignTurnLimit()+'턴 · '+(campaignMission===4?'평양 사령부 점령 / 방어':'철수기지 방어 / 중공군 포위 · 동계 전장');
 const objective=getUnitById(selectedUnitId);
 if(objective?.koreanObjective)document.getElementById('unitInfo').innerHTML='<h3>'+getUnitDisplayName('hq',objective.owner)+'</h3><p>HP '+objective.hp+'/'+objective.maxHp+'</p><p>'+((campaignMission===4?campaignSide==='people':campaignSide==='nationalist')?'제한 턴까지 방어하십시오.':'제한 턴 안에 파괴하십시오.')+'</p>';
};
const koreanSnowTerrain=drawTerrain;
drawTerrain=function(context){
 koreanSnowTerrain(context);if(gameMode!=='campaign'||campaignId!=='korean_war'||campaignMission!==5)return;
 context.save();
 function stroke(x,y,xx,yy,color,width=1){context.strokeStyle=color;context.lineWidth=width;context.beginPath();context.moveTo(x,y);context.lineTo(xx,yy);context.stroke();}
 for(let y=0;y<15;y++)for(let x=0;x<15;x++){
  const terrain=map[y][x].terrain,left=x*CELL,top=y*CELL,mid=left+CELL/2;
  context.fillStyle=terrain===4?'#789ca9':terrain===8?'#788787':terrain===2?'#9faeac':terrain===1?'#b3c6bf':'#d3dfdb';context.fillRect(left+1,top+1,CELL-2,CELL-2);
  if(terrain===4){
   stroke(left+9,top+15,left+CELL-8,top+20,'#bfd8df',1);stroke(left+CELL*.4,top+8,left+CELL*.6,top+CELL-9,'#4b7588',1);
   stroke(left+CELL*.6,top+CELL-9,left+CELL-6,top+CELL-16,'#4b7588',1);
  }else if(terrain===2){
   context.beginPath();context.moveTo(left+5,top+CELL-8);context.lineTo(mid,top+9);context.lineTo(left+CELL-4,top+CELL-8);context.closePath();context.fillStyle='#687c7b';context.fill();
   context.beginPath();context.moveTo(mid,top+9);context.lineTo(mid+11,top+29);context.lineTo(mid+1,top+24);context.lineTo(mid-8,top+28);context.closePath();context.fillStyle='#eef4ef';context.fill();
   stroke(mid,top+11,mid-3,top+CELL-9,'#c1cfca',1);
  }else if(terrain===1){
   for(const dx of [-12,0,12]){const yy=top+CELL*.55+(dx===0?-8:4);stroke(mid+dx,yy-12,mid+dx,yy+12,'#53675c',2);for(let i=0;i<3;i++){const h=yy-12+i*6;stroke(mid+dx,h,mid+dx-7,h+8,'#506f60',3);stroke(mid+dx,h,mid+dx+7,h+8,'#506f60',3);stroke(mid+dx-5,h+6,mid+dx+3,h+7,'#e5efdf',1.4);}}
  }else if(terrain===8){
   stroke(left+CELL*.35,top+2,left+CELL*.35,top+CELL-2,'#536869',2);stroke(left+CELL*.65,top+2,left+CELL*.65,top+CELL-2,'#536869',2);
   for(let yy=8;yy<CELL;yy+=15)stroke(mid,top+yy,mid,top+yy+6,'#d4d6b6',1.5);
   stroke(left+4,top+3,left+4,top+CELL-3,'#ecf2e5',3);stroke(left+CELL-4,top+3,left+CELL-4,top+CELL-3,'#ecf2e5',3);
  }else if(terrain===3){
   context.fillStyle='#737f75';context.fillRect(left+10,top+16,CELL-20,CELL-27);context.fillStyle='#f1f2df';context.fillRect(left+8,top+12,CELL-16,8);stroke(left+9,top+22,left+CELL-10,top+22,'#465950',1);
   context.fillStyle='#c6d5c9';context.fillRect(mid-3,top+28,6,7);
  }else if(terrain===7){
   stroke(left+5,top+CELL/2,left+CELL-5,top+CELL/2,'#4f635d',8);for(let xx=8;xx<CELL-7;xx+=10)stroke(left+xx,top+CELL/2-5,left+xx,top+CELL/2+5,'#b9c6ac',2);
  }else{for(let i=0;i<3;i++){const xx=left+8+(i*17+x*7)%(CELL-14),yy=top+10+(i*13+y*5)%(CELL-18);stroke(xx,yy,xx+5,yy-2,'#eff4e9',1.5);}}
 }
 context.font='bold 10px sans-serif';context.textAlign='center';context.fillStyle='#243d40';
 context.fillText('장진호 저수지',5.8*CELL,5.8*CELL);context.fillText('서쪽 포위 능선',1.8*CELL,7*CELL);context.fillText('동쪽 포위 능선',12.8*CELL,7*CELL);context.fillText('철수기지',7.5*CELL,14.9*CELL);
 context.restore();
};


// All five Korean missions use the M8 Greyhound.
const koreanM8OriginalArmorNote=UNITS.kr_legacy_armor.atkNote;
const koreanM8UI=updateUI;
updateUI=function(){
 const early=gameMode==='campaign'&&campaignId==='korean_war';
 UNITS.kr_legacy_armor.atkNote=early?'M8 그레이하운드 · 6륜 장갑정찰차 · 37mm포 · 엄호 태세: 다음 자기 턴까지 일반 공격 피해 -35%':koreanM8OriginalArmorNote;
 koreanM8UI();
 const label=document.querySelector('.buy-btn[data-unit-type="kr_legacy_armor"] .unit-name');
 if(label)label.textContent=early?'국군 M8 그레이하운드':UNITS.kr_legacy_armor.name;
};

