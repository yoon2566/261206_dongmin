// First playable prototype. The map and orders are a composite game scenario, not a reconstruction.
const AFGHAN_ID='soviet_afghan';
function isAfghanBattle(){return gameMode==='campaign'&&campaignId===AFGHAN_ID;}
function hasAfghanMountainMobility(unit){return isAfghanBattle()&&(unit?.type==='af_su_mountain'||(typeof hasAfghanGraveyard==='function'&&hasAfghanGraveyard(unit)));}
const AFGHAN_UNITS={
 af_mj_at_rifle:{name:'무자헤딘 대전차 소총대',category:'infantry',cost:70,hp:80,atk:20,move:3,range:3,minRange:2,description:'노후 대전차 소총을 재활용한 게임용 편성. 차량 상대 공격 +55, 최소 사거리 2. RPG보다 저렴하지만 중전차 격파에는 집중 사격이 필요합니다.'},
 af_mj_engineer:{name:'무자헤딘 산악공병대',category:'infantry',cost:100,hp:95,atk:15,move:3,range:1,description:'산악·엄폐호에서 현재 칸 요새화 35G(지상 아군 방어 +20). 인접 빈 지상에 대전차 지뢰 설치 25G(차량 140피해·해당 턴 행동 종료), 진영당 최대 8개. 인접 강 칸 돌다리 설치 60G, 인접 지뢰 제거 가능. 작업은 이동·공격을 모두 소모합니다.'},
 af_su_grenadiers:{name:'소련 AGS-17 유탄발사반',category:'infantry',cost:135,hp:100,atk:60,move:2,range:3,minRange:2,description:'2번째 임무부터 구매하는 소련 지원보병. 자동유탄발사기로 보병 상대 공격 +20. 최소 사거리 2칸이라 전방 보병의 엄호가 필요합니다.'},
 af_su_at_team:{name:'소련 대전차지원반',category:'infantry',cost:120,hp:90,atk:25,move:2,range:3,minRange:2,description:'2번째 임무부터 구매하는 소련 대전차반. 삼각대 발사기 운용, 차량 상대 공격 +90. 보병 상대 화력이 낮고 인접 사격은 불가능합니다.'},
 af_su_mortar:{name:'소련 120mm 박격포반',category:'artillery',cost:150,hp:75,atk:85,move:1,range:4,minRange:2,description:'3번째 임무부터 구매하는 경량 포병. 사거리 2~4칸으로 산악 접근로를 지원하지만 이동한 턴에는 사격할 수 없습니다. 낮은 체력과 대공 능력 부재에 주의하세요.'},
 af_su_recon_air:{name:'소련 전술 정찰항공대',category:'air',cost:180,hp:90,atk:0,move:7,range:1,description:'아프가니스탄 전역용 비무장 정찰기. 주변 3칸의 산악 은신 보병을 자동 탐지합니다. 이동 즉시 탐지 범위가 바뀌고 격추되면 탐지가 해제됩니다. 전장 최대 1개.'},
 af_mj_tow_jeep:{name:'무자헤딘 병력수송·견인 지프',category:'tank',cost:80,hp:75,atk:0,move:5,range:1,description:'경량 견인 차량. 인접한 아군 보병 또는 포병 1개를 수송합니다. 병력 선택 → 탑승 → 지프 이동 → 하차 순서로 운용하며, 탑승·하차한 병력은 그 턴 이동·공격할 수 없습니다. 탑승 중에도 공격할 수 없습니다.'},
 af_su_t62:{name:'소련 T-62 전차중대',category:'tank',cost:255,hp:270,atk:120,move:3,range:2,art:'afghan-t62-advance-v2.svg'},
 af_su_heavy:{name:'소련 중장보병중대',category:'infantry',cost:110,hp:165,atk:62,move:2,range:2,art:'afghan-heavy-design.svg'},
 af_su_mountain:{name:'소련 산악중대',category:'infantry',cost:125,hp:120,atk:52,move:4,range:2,art:'afghan-mountain-design.svg'},
 af_su_conscript:{name:'소련 징집보병중대',category:'infantry',cost:55,hp:100,atk:35,move:3,range:2,art:'afghan-conscript-design.svg'},
 af_su_d30:{name:'소련 D-30 곡사포대',category:'artillery',cost:185,hp:85,atk:90,move:1,range:5,minRange:2},
 af_su_hind:{name:'소련 Mi-24 지원편대',category:'air',cost:320,hp:150,atk:75,move:5,range:2},
 af_mj_light:{name:'무자헤딘 경보병대',category:'infantry',cost:50,hp:90,atk:40,move:4,range:2,art:'afghan-light-design.svg'},
 af_mj_rpg:{name:'무자헤딘 RPG 대전차반',category:'infantry',cost:85,hp:85,atk:25,move:3,range:2,art:'afghan-rpg-design.svg'},
 af_mj_sniper:{name:'무자헤딘 저격대대',category:'infantry',cost:115,hp:70,atk:70,move:3,range:4,minRange:2,art:'afghan-sniper-design.svg'},
 af_mj_dshk:{name:'무자헤딘 DShK 방공반',category:'artillery',cost:100,hp:80,atk:30,move:2,range:3},
 af_mj_stinger:{name:'무자헤딘 스팅어 운용반',category:'infantry',cost:160,hp:70,atk:120,move:3,range:3,art:'afghan-stinger-design.svg'}
};
const afghanImages={};
for(const [type,d] of Object.entries(AFGHAN_UNITS)){
 UNITS[type]={...d,minRange:d.minRange||1,visSize:d.category==='infantry'?17:24,sym:type.toUpperCase(),atkNote:type==='af_mj_rpg'?'전차 상대 공격 +95':type==='af_mj_dshk'?'항공 상대 공격 +70':type==='af_su_hind'?'전장 최대 1개 · 바위 엄폐 병력 상대 피해 감소':'아프가니스탄 전역 전용 · 수치는 게임용'};
 if(type==='af_mj_at_rifle')UNITS[type].atkNote='차량 상대 공격 +55 · 사거리 2~3';
 if(type==='af_mj_engineer')UNITS[type].atkNote='산악 요새화 35G · 대전차 지뢰 25G · 돌다리 60G · 지뢰 제거';
 if(type==='af_su_grenadiers')UNITS[type].atkNote='보병 상대 공격 +20 · 사거리 2~3 · 2번부터';
 if(type==='af_su_at_team')UNITS[type].atkNote='차량 상대 공격 +90 · 사거리 2~3 · 2번부터';
 if(type==='af_su_mortar')UNITS[type].atkNote='사거리 2~4 · 이동 후 사격 불가 · 3번부터';
 if(d.art){const img=new Image();img.onload=()=>{if(isAfghanBattle())render();};img.src='assets/'+d.art;afghanImages[type]=img;}
 const b=document.createElement('button');b.type='button';b.className='buy-btn campaign-only';b.dataset.unitType=type;b.style.display='none';b.innerHTML='<span><span class="unit-name">'+d.name+'</span><span class="tag">'+UNITS[type].atkNote+'</span></span><span class="cost">'+d.cost+'G</span>';b.onclick=()=>buyUnit(type);(document.querySelector('.buy-category[data-category='+d.category+']')||document.querySelector('.buy-section')).appendChild(b);
}
function buildAfghanKabulMap(){
 const n=19,data=Array.from({length:n},()=>Array(n).fill(0));
 for(let y=3;y<16;y++)for(let x=0;x<n;x++){
  if((x>=2&&x<=5)||(x>=13&&x<=16))data[y][x]=((x+y)%4===0)?11:2;
  if((x===6||x===12)&&y%3!==0)data[y][x]=12;
 }
 for(let y=0;y<n;y++)for(let dx=-1;dx<=1;dx++)data[y][9+dx]=8;
 for(const x of [1,17])for(let y=1;y<18;y++)data[y][x]=8;
 for(const y of [2,8,14,17])for(let x=1;x<=17;x++)data[y][x]=8;
 for(const [x,y] of [[6,5],[12,5],[6,10],[12,10],[6,13],[12,13]])data[y][x]=12;
 for(const [x,y] of [[7,15],[11,15],[7,16],[11,16]])data[y][x]=3;
 return data;
}
MAPS.afghan_kabul={name:'카불로의 진격',data:buildAfghanKabulMap(),terrainRules:[
 {id:0,name:'건조한 계곡',color:'#797a50',defense:0,shield:0,moveCost:1,passable:true},
 {id:2,name:'바위 능선',color:'#737458',defense:20,shield:5,moveCost:3,passable:true},
 {id:3,name:'흙벽 마을',color:'#a28f67',defense:25,shield:5,moveCost:2,passable:true},
 {id:8,name:'진입 도로',color:'#a4966e',defense:0,shield:0,moveCost:1,passable:true},
 {id:11,name:'급경사 절벽',color:'#4e5946',defense:0,shield:0,moveCost:99,passable:false},
 {id:12,name:'바위 엄폐호',color:'#5a674e',defense:25,shield:5,moveCost:2,passable:true}
]};
let afghanProgress={held:0,lastRound:-1};
const afghanOwner=side=>campaignSide===side?'player':'enemy';
function setupAfghanForces(){
 const sov=afghanOwner('nationalist'),muj=afghanOwner('people');selectedMap='afghan_kabul';afghanProgress={held:0,lastRound:-1};
 gold={player:campaignSide==='nationalist'?450:350,enemy:campaignSide==='nationalist'?350:450};
 spawnUnit('hq',sov,9,0,{hp:600,maxHp:600,purchaseCost:0});spawnUnit('hq',muj,9,18,{hp:420,maxHp:420,purchaseCost:0});
 for(const [t,x,y] of [['af_su_t62',8,2],['af_su_t62',10,2],['af_su_heavy',7,2],['af_su_heavy',11,2],['af_su_mountain',9,3],['af_su_conscript',8,1],['af_su_conscript',10,1],['af_su_d30',9,1],['af_su_hind',7,1]])spawnUnit(t,sov,x,y,{purchaseCost:0});
 for(const [t,x,y] of [['af_mj_light',6,7],['af_mj_light',12,7],['af_mj_light',8,14],['af_mj_light',10,14],['af_mj_rpg',6,10],['af_mj_rpg',12,10],['af_mj_sniper',6,13],['af_mj_sniper',12,13],['af_mj_dshk',7,12],['af_mj_dshk',11,12]])spawnUnit(t,muj,x,y,{purchaseCost:0});
 spawnUnit('af_mj_tow_jeep',muj,8,12,{purchaseCost:0});
 spawnUnit('af_su_recon_air',sov,12,0,{purchaseCost:0});
}
const afghanRoster=getCampaignRoster;
function getAfghanMissionYear(mission=campaignMission){return ({1:1979,2:1982,3:1985,4:1987,5:1989})[mission]||1979;}
getCampaignRoster=function(side=campaignSide,mission=campaignMission){return campaignId===AFGHAN_ID?Object.keys(AFGHAN_UNITS).filter(t=>t.startsWith(side==='nationalist'?'af_su_':'af_mj_')&&(t!=='af_mj_stinger'||getAfghanMissionYear(mission)>=1986)&&mission>=({af_su_grenadiers:2,af_su_at_team:2,af_su_mortar:3}[t]||1)):afghanRoster(side,mission);};
const afghanSideName=getCampaignSideName;
getCampaignSideName=function(side){return campaignId===AFGHAN_ID?(side==='nationalist'?'소련군 진격부대':'무자헤딘 저항세력'):afghanSideName(side);};
const afghanUnitName=getUnitDisplayName;
getUnitDisplayName=function(type,owner){if(isAfghanBattle())return type==='hq'?(owner===afghanOwner('nationalist')?'소련군 진입기지':'무자헤딘 후방거점'):UNITS[type]?.name||type;return afghanUnitName(type,owner);};
const afghanLimit=getCampaignTurnLimit;
getCampaignTurnLimit=function(m=campaignMission){return campaignId===AFGHAN_ID?18:afghanLimit(m);};
const afghanZones=configureCampaignDeploymentZones;
configureCampaignDeploymentZones=function(){if(campaignId!==AFGHAN_ID)return afghanZones();Object.assign(DEPLOY_ZONE[afghanOwner('nationalist')],{x1:7,y1:0,x2:11,y2:2});Object.assign(DEPLOY_ZONE[afghanOwner('people')],{x1:6,y1:16,x2:12,y2:18});};
const afghanAvailable=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,faction){
 if(isAfghanBattle()){const side=faction==='soviet'?'nationalist':'people';return getCampaignRoster(side).includes(type)&&(!['af_su_hind','af_su_recon_air'].includes(type)||!units.some(u=>u.hp>0&&u.type===type&&getFactionKeyForOwner(u.owner)===faction));}
 return AFGHAN_UNITS[type]?false:afghanAvailable(type,faction);
};
const afghanBuy=buyUnit;
buyUnit=function(type){if((isAfghanBattle()||AFGHAN_UNITS[type])&&!isUnitTypeAvailableToFaction(type,playerFaction))return;return afghanBuy(type);};
const afghanAA=isAntiAirVehicle;
isAntiAirVehicle=function(u){return ['af_mj_dshk','af_mj_stinger'].includes(u?.type)||afghanAA(u);};
const afghanTarget=canAttackTarget;
canAttackTarget=function(a,d){if(a?.type==='af_su_recon_air'||(a?.type==='af_su_mortar'&&a.hasMoved))return false;if(a?.owner&&d?.owner&&isAfghanMountainConcealed(d)&&isUnitHiddenFromObserver(d,a.owner))return false;if(a?.type==='af_mj_stinger')return !!d&&isAfghanBattle()&&getAfghanMissionYear()>=1986&&d.category==='air';return afghanTarget(a,d);};
const afghanAtk=getEffectiveAtk;
getEffectiveAtk=function(a,d){if(a.type==='af_mj_stinger'&&d.category!=='air')return 0;const v=afghanAtk(a,d);if(!isAfghanBattle()||v<=0)return v;if(a.type==='af_mj_sniper'&&['tank','structure'].includes(d.category))return Math.max(1,Math.round(v*.25));return v+(a.type==='af_mj_at_rifle'&&d.category==='tank'?55:0)+(a.type==='af_mj_rpg'&&d.category==='tank'?95:0)+(a.type==='af_mj_dshk'&&d.category==='air'?70:0)+(a.type==='af_su_grenadiers'&&d.category==='infantry'?20:0)+(a.type==='af_su_at_team'&&d.category==='tank'?90:0);};
function isAfghanAirCover(u){return isAfghanBattle()&&u.category==='infantry'&&map[u.y]?.[u.x]?.terrain===12;}
function isAfghanMountainConcealed(u){return isAfghanBattle()&&u?.hp>0&&!u.transportId&&u.owner===afghanOwner('people')&&u.category==='infantry'&&[2,12].includes(map[u.y]?.[u.x]?.terrain);}
function isAfghanScoutDetecting(u,observer){return isAfghanBattle()&&units.some(v=>v.hp>0&&!v.transportId&&v.owner===observer&&v.type==='af_su_recon_air'&&Math.max(Math.abs(v.x-u.x),Math.abs(v.y-u.y))<=3);}
const afghanHidden=isUnitHiddenFromObserver;
isUnitHiddenFromObserver=function(u,observer){
 if(isAfghanMountainConcealed(u)&&u.owner!==observer){
  if((u.afMountainExposedUntil??-1)>=turnNum||isReconRevealActive(observer)||isAfghanScoutDetecting(u,observer))return false;
  return !units.some(v=>v.hp>0&&!v.transportId&&v.owner===observer&&v.category!=='air'&&v.category!=='structure'&&Math.max(Math.abs(v.x-u.x),Math.abs(v.y-u.y))<=1);
 }
 return afghanHidden(u,observer);
};
const afghanConsumeAttack=consumeAttack;
consumeAttack=function(u,all=false){const result=afghanConsumeAttack(u,all);if(isAfghanMountainConcealed(u))u.afMountainExposedUntil=turnNum+1;return result;};
const afghanDamage=getNormalAttackDamage;
getNormalAttackDamage=function(a,d){const v=afghanDamage(a,d);return a.category==='air'&&isAfghanAirCover(d)?Math.max(1,Math.round(v*.45)):v;};
const afghanAI=chooseAIProduction;
chooseAIProduction=function(){if(!isAfghanBattle())return afghanAI();const side=campaignSide==='nationalist'?'people':'nationalist';return getCampaignRoster(side).find(t=>(t!=='af_mj_tow_jeep'||units.some(u=>u.owner==='enemy'&&u.hp>0&&u.category==='artillery'&&!u.transportId))&&isUnitTypeAvailableToFaction(t,getFactionKeyForOwner('enemy'))&&gold.enemy>=UNITS[t].cost&&units.filter(u=>u.hp>0&&u.owner==='enemy'&&u.type===t).length<(['af_su_hind','af_su_recon_air','af_mj_tow_jeep'].includes(t)?1:t.includes('d30')?2:4))||null;};
const afghanObjective=getAIObjective;
getAIObjective=function(u){if(!isAfghanBattle())return afghanObjective(u);if(u.type==='af_mj_tow_jeep'&&!getTransportCargo(u).length)return units.filter(t=>t.hp>0&&t.owner===u.owner&&t.category==='artillery'&&!t.transportId).sort((a,b)=>getDistance(u.x,u.y,a.x,a.y)-getDistance(u.x,u.y,b.x,b.y))[0]||{x:9,y:14};if(u.owner===afghanOwner('nationalist'))return {x:9,y:16};return units.filter(t=>t.hp>0&&t.owner!==u.owner&&!t.transportId).sort((a,b)=>getDistance(u.x,u.y,a.x,a.y)-getDistance(u.x,u.y,b.x,b.y))[0]||{x:9,y:14};};
const afghanVictory=checkVictory;
checkVictory=function(){
 if(!isAfghanBattle())return afghanVictory();if(gameOver)return true;
 const sov=afghanOwner('nationalist'),muj=afghanOwner('people');
 if(afghanProgress.lastRound!==campaignTurnsElapsed){afghanProgress.lastRound=campaignTurnsElapsed;if(campaignTurnsElapsed>0){const near=u=>Math.max(Math.abs(u.x-9),Math.abs(u.y-16))<=1;const held=units.some(u=>u.hp>0&&u.owner===sov&&!u.transportId&&u.category!=='air'&&u.category!=='structure'&&near(u))&&!units.some(u=>u.hp>0&&u.owner===muj&&!u.transportId&&near(u));afghanProgress.held=held?afghanProgress.held+1:0;}}
 const baseAlive=units.some(u=>u.hp>0&&u.type==='hq'&&u.owner===sov),sovWon=afghanProgress.held>=2;
 if(baseAlive&&!sovWon&&campaignTurnsElapsed<18)return false;
 gameOver=true;const won=campaignSide==='nationalist'?sovWon:!sovWon;
 document.getElementById('victoryText').textContent=won?'카불 진입전 · 임무 성공':'카불 진입전 · 임무 실패';document.getElementById('victoryDetail').textContent=sovWon?'소련군이 남쪽 진입 거점을 2라운드 연속 확보했습니다.':baseAlive?'무자헤딘이 18라운드 동안 진입을 지연했습니다.':'소련군 진입기지가 파괴되었습니다.';document.getElementById('victoryOverlay').classList.add('show');return true;
};
const afghanSelect=selectCampaignMission;
selectCampaignMission=function(m,id=campaignId||'chinese_civil_war'){if(id!==AFGHAN_ID)return afghanSelect(m,id);if(m!==1)return;campaignId=id;selectedCampaignMission=1;document.querySelectorAll('.campaign-card').forEach(c=>c.classList.toggle('selected',c.id==='afghanCampaign'));document.querySelectorAll('[data-campaign-mission]').forEach(c=>c.classList.toggle('selected',c.dataset.campaignId===id));document.getElementById('campaignStatus').textContent='카불로의 진격 · 1979년 배경의 가상 전장 · 19×19 · 18라운드 · 첫 임무 시험판';const b=document.getElementById('campaignStartButton');b.disabled=false;b.style.opacity='1';b.textContent='아프가니스탄 진영 선택';};
const afghanOpen=openCampaignFactionSelect;
openCampaignFactionSelect=function(){if(campaignId!==AFGHAN_ID)return afghanOpen();document.getElementById('campaignOverlay').classList.remove('show');document.getElementById('campaignFactionTitle').textContent='카불로의 진격 · 진영 선택';document.getElementById('campaignFactionDetail').textContent='19×19 산악 진입전 · 장비·배치는 게임용 각색 · 양측 전략 스킬 2개 중 1개 선택';for(const [key,name,role,desc] of [['Nationalist','소련군 진격부대','기갑·중장보병·포병','18라운드 안에 남쪽 진입 거점을 지상 병력으로 2라운드 연속 점유. Mi-24는 전장 최대 1개.'],['People','무자헤딘 저항세력','경보병·RPG·저격·DShK','진입을 18라운드 지연하거나 소련 기지를 파괴. 바위 엄폐호의 보병은 항공 공격 피해 55% 감소. 스팅어 없음.']])for(const [suffix,value] of [['Name',name],['Role',role],['Desc',desc]])document.getElementById('campaign'+key+suffix).textContent=value;document.getElementById('campaignFactionOverlay').classList.add('show');};
const afghanInit=initCampaignGame;
initCampaignGame=function(){const result=afghanInit();if(isAfghanBattle()){selectedMap=typeof getAfghanMissionMapKey==='function'?getAfghanMissionMapKey(campaignMission):'afghan_kabul';stopFactionMusic();logEntries=[];addLog('카불로의 진격: 남쪽 금색 진입 거점을 지상군으로 2라운드 연속 확보 / 무자헤딘은 18라운드 지연.','system');addLog('바위 엄폐호: 보병의 항공 피격 피해 -55%. DShK 방공반으로 헬기 접근을 견제하세요. 양측 매 라운드 +50G.','system');render();updateUI();}return result;};
const afghanUpdate=updateUI;
updateUI=function(){const result=afghanUpdate();if(isAfghanBattle()){document.getElementById('modeDisplay').textContent='카불로의 진격 · '+campaignTurnsElapsed+'/18라운드 · 진입 거점 '+afghanProgress.held+'/2 · 바위 엄폐: 항공 피해 -55%';document.getElementById('skillPanel').style.display='none';document.getElementById('turnIndicator').textContent='카불 진입전 · '+(turn==='player'?'내 턴':'상대 턴')+' '+turnNum;document.getElementById('factionMusicLabel').textContent='';document.getElementById('factionMusicButton').style.display='none';document.getElementById('factionYoutubeLink').style.display='none';const legend=document.querySelector('.legend');if(legend)legend.textContent='황토 도로 · 바위 능선 · 절벽(통행 불가) · 원형 바위 엄폐호(보병 항공 피해 -55%) · 금색 진입 거점';}return result;};
const afghanTerrain=drawTerrain;
drawTerrain=function(ctx){afghanTerrain(ctx);if(!isAfghanBattle())return;ctx.save();for(let y=0;y<GRID_HEIGHT;y++)for(let x=0;x<GRID_WIDTH;x++){const t=map[y][x].terrain,px=x*CELL,py=y*CELL;if([11,12].includes(t)){ctx.fillStyle=t===11?'#62664b':'#8a8760';ctx.beginPath();ctx.moveTo(px+5,py+CELL-6);ctx.lineTo(px+CELL*.3,py+8);ctx.lineTo(px+CELL*.65,py+5);ctx.lineTo(px+CELL-5,py+CELL-9);ctx.closePath();ctx.fill();ctx.strokeStyle='#b4ab7d';ctx.stroke();if(t===12){ctx.strokeStyle='#d6c59a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px+CELL/2,py+CELL/2,CELL*.25,0,Math.PI*2);ctx.stroke();}}}if(campaignMission===1){ctx.strokeStyle='#f1ce6e';ctx.lineWidth=3;ctx.strokeRect(8*CELL+3,15*CELL+3,3*CELL-6,3*CELL-6);}ctx.restore();};
function drawAfghanDshk(ctx,cx,cy,s){ctx.save();ctx.translate(cx,cy);ctx.scale(s/24,s/24);ctx.strokeStyle='#324b36';ctx.lineWidth=4;for(const [x,y] of [[-16,19],[16,19],[0,-10]]){ctx.beginPath();ctx.moveTo(0,4);ctx.lineTo(x,y);ctx.stroke();}ctx.fillStyle='#83946a';ctx.fillRect(-5,-7,10,18);ctx.fillStyle='#a3ae84';ctx.fillRect(-3,-28,6,25);ctx.fillStyle='#263f30';ctx.fillRect(-2,-36,4,20);ctx.fillRect(-5,-37,10,3);ctx.fillStyle='#657a50';ctx.fillRect(-14,-5,10,9);ctx.fillStyle='#c4b386';for(let i=0;i<5;i++)ctx.fillRect(-13+i*2,-8,1,5);ctx.strokeStyle='#c3c9a1';ctx.lineWidth=1;ctx.beginPath();ctx.arc(8,-18,4,0,Math.PI*2);ctx.stroke();ctx.restore();}
function drawAfghanUnit(ctx,cx,cy,s,unit){if(unit.type==='af_mj_tow_jeep')return drawAfghanTowJeep(ctx,cx,cy,s,unit);const image=afghanImages[unit.type];if(image?.complete&&image.naturalWidth){const width=unit.category==='infantry'?s*1.7:s*2.5,height=unit.category==='infantry'?s*2.1:s*2.2;ctx.drawImage(image,cx-width/2,cy-height/2,width,height);}else if(unit.type==='af_su_d30')drawSovietD30(ctx,cx,cy,s,unit.owner==='player'?'down':'up');else if(unit.type==='af_su_hind')drawAttackHelicopter(ctx,cx,cy,s,UNIT_MODEL_PALETTES.soviet,'soviet',unit.owner==='player'?'down':'up');else if(unit.type==='af_mj_dshk')drawAfghanDshk(ctx,cx,cy,s);}
function drawAfghanTowJeep(ctx,cx,cy,size,unit){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[unit.id===-999?'up':unit.facing]||0);
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 box(-14,-20,28,44,'#0a171a66');for(const y of [-17,10]){box(-15,y,6,12,'#202b29');box(9,y,6,12,'#202b29');box(-14,y+2,2,7,'#55605a');box(12,y+2,2,7,'#55605a');}
 box(-11,-23,22,46,'#303c33');box(-10,-22,20,43,'#8b9065');box(-8,-20,16,14,'#a3a17b');box(-7,-19,2,12,'#c0bb90');box(-9,-5,18,3,'#3c554f');box(-8,-4,16,2,'#99b7b0');box(-8,0,16,16,'#3d4b3d');box(-6,4,5,8,'#8a815b');box(2,4,5,8,'#8a815b');box(-1,0,2,16,'#777852');box(-10,19,20,3,'#b0a67c');box(-12,-24,24,2,'#596756');box(-9,-23,4,2,'#ddd5a2');box(5,-23,4,2,'#ddd5a2');box(-2,23,4,6,'#363d34');box(-4,27,8,2,'#a4a384');
 ctx.restore();
}
const afghanMenu=document.createElement('div');afghanMenu.className='korean-campaign-entry afghan-campaign-entry';
afghanMenu.innerHTML=`<div class="campaign-card" id="afghanCampaign" role="button" tabindex="0" aria-label="소련–아프가니스탄 전쟁 캠페인 선택" onclick="selectCampaignMission(1,'soviet_afghan')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectCampaignMission(1,'soviet_afghan')}">
 <div class="afghan-campaign-art"><span class="korean-era-tag">1979 · 산악 진입전 · 카불</span></div>
 <div class="campaign-card-shade"><div class="campaign-number">캠페인 05 · 산악 전선</div><div class="campaign-name">소련–아프가니스탄 전쟁</div><div class="campaign-desc">산악 진입로를 둘러싼 소련군 기갑·중장보병과 무자헤딘 경보병·대전차반·저격대대의 전투. 카불로의 진격 · 첫 임무 시험판.</div></div>
 </div><div class="campaign-missions" id="afghanCampaignMissions" aria-label="소련–아프가니스탄 전쟁 임무 목록"><button type="button" class="campaign-mission available" data-campaign-id="soviet_afghan" data-campaign-mission="1" onclick="selectCampaignMission(1,'soviet_afghan')"><strong>01</strong>카불로의 진격</button></div>`;
document.getElementById('campaignStatus').before(afghanMenu);
const afghanCoverStyle=document.createElement('style');afghanCoverStyle.textContent=`.afghan-campaign-art{position:relative;height:245px;overflow:hidden;background:#263c3b}.campaign-select-box #afghanCampaign .afghan-campaign-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 35%;filter:saturate(.8) brightness(.88)}.afghan-campaign-art:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,#152e3622,#10232255 48%,#080d12aa)}.afghan-campaign-art .korean-era-tag{z-index:1}#afghanCampaign .campaign-card-shade{z-index:2}#afghanCampaignMissions>.campaign-mission{font-family:inherit;text-align:center}#afghanCampaign:focus-visible,#afghanCampaignMissions button:focus-visible{outline:2px solid #fff0bd;outline-offset:4px}@media(max-width:540px){#afghanCampaign .campaign-name{font-size:22px}#afghanCampaign .campaign-card-shade{padding-left:16px;padding-right:16px}}`;
document.head.appendChild(afghanCoverStyle);
const afghanCover=document.createElement('img');afghanCover.src='assets/afghan-campaign-poster.png';afghanCover.alt='사용자가 제공한 아프가니스탄 포스터 · 국기와 소총을 든 인물';afghanMenu.querySelector('.afghan-campaign-art').prepend(afghanCover);
organizePurchaseButtons();
