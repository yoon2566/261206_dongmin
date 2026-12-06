// Limited to the two extended campaigns; saved effects live on units / campaignStrategyState.
const EXTENDED_AIR_UNITS={
 me_israel_attack_heli:{name:'이스라엘 신형 공격헬기',category:'air',cost:360,hp:150,atk:95,move:7,range:3,minRange:1,visSize:23,sym:'IAH',description:'가상 개량 장비. 센서·미사일을 갖춘 정예 공격헬기. 차량 상대 공격 +55. 높은 가격과 대공 위협에 주의.',atkNote:'기본95 / 차량150 · 지상 공격 전용 · 가상 신형 장비'},
 me_syria_gunship:{name:'시리아 구형 기관포 헬기',category:'air',cost:150,hp:80,atk:30,move:5,range:2,minRange:1,visSize:22,sym:'SGH',description:'미국제 구형 수송헬기를 노획·개조했다는 가상 설정. 노출형 기관포와 탄약통. 보병 상대 공격 +35, 경장갑·대공 공격에 취약.',atkNote:'기본30 / 보병65 · 지상 공격 전용 · 가상 개조 장비'}
};
for(const [type,d]of Object.entries(EXTENDED_AIR_UNITS)){UNITS[type]={...d};const b=document.createElement('button');b.type='button';b.className='buy-btn campaign-only';b.dataset.unitType=type;b.style.display='none';b.innerHTML='<span class="unit-name">'+d.name+'</span><span class="cost">'+d.cost+'G</span>';b.onclick=()=>buyUnit(type);document.querySelector('.buy-section')?.appendChild(b);}
EXTENDED_ROSTERS.middle_east_1973.nationalist.push('me_israel_attack_heli');EXTENDED_ROSTERS.middle_east_1973.people.push('me_syria_gunship');
const extendedAirAvailability=isUnitTypeAvailableToFaction;isUnitTypeAvailableToFaction=function(type,faction){if(EXTENDED_AIR_UNITS[type]&&(!isExtendedCampaign()||campaignId!=='middle_east_1973'))return false;return extendedAirAvailability(type,faction);};
const extendedAirTargets=canAttackTarget;canAttackTarget=function(a,d){if(EXTENDED_AIR_UNITS[a?.type]&&(!d||['air','naval'].includes(d.category)))return false;return extendedAirTargets(a,d);};
const extendedAirNames=getUnitDisplayName;getUnitDisplayName=function(type,owner){return EXTENDED_AIR_UNITS[type]?.name||extendedAirNames(type,owner);};
CAMPAIGN_STRATEGIES.middle_east_1973={nationalist:[
 {id:'me_sky_spear',name:'하늘의 창끝',kind:'extended_air',cooldown:5,description:'현재 턴 공격 항공기 공격력 +20% · 보급 헬기 제외'},
 {id:'me_reserve_call',name:'예비군 긴급 집결',kind:'summon',category:'infantry',count:2,cooldown:5}
],people:[
 {id:'me_low_fire',name:'저공 화력 집중',kind:'extended_low',cooldown:4,description:'현재 턴 구형 기관포 헬기 대보병 공격 +30%·이동 +1 · 이동 완료 상태 유지'},
 {id:'me_golan_airdefense',name:'골란의 방공망',kind:'extended_aa',cooldown:5,description:'현재 턴 대공부대 대항공 공격 +25% · 해당 부대 체력 20 회복'}
]};
CAMPAIGN_STRATEGIES.europe_total_war={nationalist:[
 {id:'rhine_joint_fire',name:'연합 화력 조정',kind:'extended_joint',cooldown:5,description:'현재 턴 포병 공격 +20%·공격 항공기 공격 +10%'},
 {id:'rhine_field_repair',name:'기갑 긴급 정비',kind:'extended_repair',cooldown:5,description:'부상 차량 최대 2개 체력 40 회복·탄약 1 보충 · 보급 단절 회복 제한 적용'}
],people:[
 {id:'rhine_mass_advance',name:'기갑 제대 돌파',kind:'extended_armor',cooldown:5,description:'현재 턴 전투 차량 공격 +10%·이동 +1 · 이미 이동한 부대 행동 회복 없음'},
 {id:'rhine_artillery',name:'돌파 준비 사격',kind:'extended_barrage',cooldown:5,description:'현재 턴 대공부대를 제외한 포병 공격 +25%'}
]};
for(const [id,sides]of Object.entries(CAMPAIGN_STRATEGIES))if(EXTENDED_CAMPAIGNS[id])for(const [side,skills]of Object.entries(sides))for(const [i,s]of skills.entries()){s.image='assets/extended-skill-'+id+'-'+side+'-'+i+'.svg';s.imageSize='detailed';}
function isExtendedAA(u){return !!u&&(['aa_gun','aa_vehicle','m163','shilka'].includes(u.type)||isAntiAirVehicle(u));}
function extendedCombatUnits(owner){return units.filter(u=>u.hp>0&&u.owner===owner&&!u.transportId&&!['structure','naval'].includes(u.category)&&UNITS[u.type]?.purchaseCategory!=='supply');}
function extendedSkillOn(owner,kind){return isExtendedCampaign()&&Object.values(campaignStrategyState[owner]||{}).some(s=>s.kind===kind&&turnNum<s.activeUntil);}
const extendedDescription=strategyDescription;strategyDescription=function(s,owner='player'){return s.kind.startsWith('extended_')?s.description:extendedDescription(s,owner);};
const extendedCanSkill=canUseCampaignStrategy;canUseCampaignStrategy=function(id,owner='player'){if(!extendedCanSkill(id,owner))return false;const s=getCampaignStrategies(owner).find(s=>s.id===id);if(!s?.kind.startsWith('extended_'))return true;const eligible=extendedCombatUnits(owner);if(s.kind==='extended_air')return eligible.some(u=>u.category==='air'&&u.atk>0);if(s.kind==='extended_low')return eligible.some(u=>u.type==='me_syria_gunship');if(s.kind==='extended_aa')return eligible.some(isExtendedAA);if(s.kind==='extended_repair')return eligible.some(u=>u.category==='tank'&&u.hp<u.maxHp);if(s.kind==='extended_armor')return eligible.some(u=>u.category==='tank');return eligible.some(u=>u.category==='artillery'&&!isExtendedAA(u))||(s.kind==='extended_joint'&&eligible.some(u=>u.category==='air'&&u.atk>0));};
const extendedUseSkill=useCampaignStrategy;useCampaignStrategy=function(id,owner='player',ai=false){if(owner!=='player'&&!ai)return false;const s=getCampaignStrategies(owner).find(s=>s.id===id);if(!s?.kind.startsWith('extended_'))return extendedUseSkill(id,owner,ai);if(!canUseCampaignStrategy(id,owner))return false;
 if(s.kind==='extended_aa')for(const u of extendedCombatUnits(owner).filter(isExtendedAA))u.hp=Math.min(u.maxHp,u.hp+20);
 if(s.kind==='extended_repair')for(const u of extendedCombatUnits(owner).filter(u=>u.category==='tank'&&u.hp<u.maxHp).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp).slice(0,2)){u.hp=Math.min(u.maxHp,u.hp+40);u.supplyAmmo=Math.min(3,(u.supplyAmmo??3)+1);}
 campaignStrategyState[owner][id]={kind:s.kind,activeUntil:turnNum+1,ready:turnNum+s.cooldown};addLog(s.name+' · '+s.description,owner);render();updateUI();return true;};
const extendedAttackValues=getEffectiveAtk;getEffectiveAtk=function(a,d){let v=extendedAttackValues(a,d);if(v<=0||!isExtendedCampaign())return v;if(a.type==='me_israel_attack_heli'&&d.category==='tank')v+=55;if(a.type==='me_syria_gunship'&&d.category==='infantry')v+=35;
 if(a.category==='air'&&UNITS[a.type]?.purchaseCategory!=='supply'&&extendedSkillOn(a.owner,'extended_air'))v*=1.2;
 if(a.type==='me_syria_gunship'&&d.category==='infantry'&&extendedSkillOn(a.owner,'extended_low'))v*=1.3;
 if(isExtendedAA(a)&&d.category==='air'&&extendedSkillOn(a.owner,'extended_aa'))v*=1.25;
 if(extendedSkillOn(a.owner,'extended_joint')){if(a.category==='artillery'&&!isExtendedAA(a))v*=1.2;if(a.category==='air'&&UNITS[a.type]?.purchaseCategory!=='supply')v*=1.1;}
 if(a.category==='tank'&&UNITS[a.type]?.purchaseCategory!=='supply'&&extendedSkillOn(a.owner,'extended_armor'))v*=1.1;
 if(a.category==='artillery'&&!isExtendedAA(a)&&extendedSkillOn(a.owner,'extended_barrage'))v*=1.25;return v;};
const extendedMoveValues=getEffectiveMoveRange;getEffectiveMoveRange=function(u){const v=extendedMoveValues(u);if(v<=0||u.trapImmobilized||!isExtendedCampaign())return v;return v+((u.type==='me_syria_gunship'&&extendedSkillOn(u.owner,'extended_low'))||(u.category==='tank'&&UNITS[u.type]?.purchaseCategory!=='supply'&&extendedSkillOn(u.owner,'extended_armor'))?1:0);};
organizePurchaseButtons();
const RHINE_MISSIONS=[null,
 {name:'풀다 방어선',limit:18,attacker:'people',objective:'hq'},
 {name:'베저강 교두보',limit:22,attacker:'people',objective:'hold',points:[{x:5,y:13},{x:17,y:13}],hold:2},
 {name:'카셀 시가전',limit:22,attacker:'people',objective:'hold',points:[{x:11,y:11}],hold:2},
 {name:'NATO 역습',limit:24,attacker:'nationalist',objective:'hq'},
 {name:'라인 강을 넘어라',limit:26,attacker:'people',objective:'hold',points:[{x:5,y:14},{x:17,y:14}],hold:3}
];
EXTENDED_CAMPAIGNS.europe_total_war.missions=RHINE_MISSIONS.slice(1).map(m=>m.name);
function rhineOwner(side){return campaignSide===side?'player':'enemy';}
function rhineMission(){return campaignId==='europe_total_war'?RHINE_MISSIONS[campaignMission]:null;}
function rhineBrief(m=selectedCampaignMission){const d=RHINE_MISSIONS[m];return d.objective==='hq'?(d.attacker==='nationalist'?'NATO가 제한 시간 안에 바르샤바 본부 파괴 · 바르샤바군은 방어':'바르샤바군이 제한 시간 안에 NATO 본부 파괴 · NATO는 방어'):'바르샤바 지상부대로 금색 거점 '+d.points.length+'곳을 모두 '+d.hold+'라운드 연속 확보 · NATO는 저지';}
function buildRhineFinaleMap() {
 const terrain=Array.from({length:23},()=>Array(23).fill(0));
 function fill(x1,y1,x2,y2,tile){
  for(let y=y1;y<=y2;y++)terrain[y].fill(tile,x1,x2+1);
 }

 // The north bank offers woodland approaches and a ridge overlooking the river bend.
 fill(0,3,4,6,1);
 fill(2,6,4,8,1);
 fill(8,5,13,8,2);
 fill(18,3,22,7,1);
 fill(20,7,22,10,1);

 // Each south-bank bridgehead has its own village and defensive approaches.
 fill(2,13,7,15,3);
 fill(15,13,20,15,3);
 fill(3,16,4,16,7);
 fill(18,16,19,16,7);
 fill(2,15,2,16,6);
 fill(20,15,20,16,6);
 fill(8,13,13,16,1);
 fill(10,15,14,17,2);
 fill(8,19,14,22,3);
 fill(0,18,3,21,1);
 fill(19,18,22,21,1);

 // Twin approaches connect both fronts, with lateral roads behind each line.
 for(const x of [5,17])fill(x,2,x,20,8);
 fill(5,3,17,3,8);
 fill(4,18,18,18,8);
 fill(11,18,11,22,8);
 fill(3,14,7,14,8);
 fill(15,14,19,14,8);

 const riverNorthBank=[8,8,8,9,9,9,9,10,10,10,11,11,11,11,10,10,10,9,9,9,9,8,8];
 riverNorthBank.forEach((y,x)=>fill(x,y,x,y+2,[5,17].includes(x)?5:4));
 return terrain;
}
function buildRhineMap(m){if(m===5)return buildRhineFinaleMap();const d=Array.from({length:23},()=>Array(23).fill(0));for(let y=3;y<20;y++)for(let x=0;x<23;x++){if((x*5+y*3+m)%13<4)d[y][x]=1;if(m===1&&(x===7||x===15)&&y>6&&y<17)d[y][x]=2;}
 for(const x of [5,11,17])for(let y=0;y<23;y++)d[y][x]=8;for(const y of [2,20])for(let x=3;x<=19;x++)d[y][x]=8;
 if(m===2){for(let y=10;y<=11;y++)for(let x=0;x<23;x++)d[y][x]=4;for(const x of [5,17]){d[10][x]=5;d[11][x]=5;for(let y=12;y<=15;y++)d[y][x]=8;}}
 if(m===3)for(let y=7;y<=15;y++)for(let x=6;x<=16;x++)d[y][x]=(x===11||y===11)?8:3;
 if(m===4){for(let y=6;y<18;y++){d[y][8]=2;d[y][14]=2;}for(let x=4;x<19;x++)d[12][x]=8;}
 return d;}
for(let m=1;m<=5;m++)MAPS['europe_total_war_'+m]={name:RHINE_MISSIONS[m].name,data:buildRhineMap(m)};
const rhineSetup=setupExtendedCampaignForces;setupExtendedCampaignForces=function(){rhineSetup();if(campaignId!=='europe_total_war')return;const d=rhineMission(),attacker=rhineOwner(d.attacker),defender=attacker==='player'?'enemy':'player';gold[attacker]=650;gold[defender]=550;const hq=units.find(u=>u.type==='hq'&&u.owner===attacker);hq.rhineHeld=0;hq.rhineLastRound=0;spawnUnit('medium',attacker,8,d.attacker==='people'?3:19,{purchaseCost:0});};
const rhineLimit=getCampaignTurnLimit;getCampaignTurnLimit=function(m=campaignMission){return isExtendedCampaign()&&campaignId==='europe_total_war'?RHINE_MISSIONS[m].limit:rhineLimit(m);};
function rhinePointControlled(point,owner){const near=u=>u.hp>0&&!u.transportId&&UNITS[u.type]?.purchaseCategory!=='supply'&&['infantry','tank','artillery'].includes(u.category)&&Math.max(Math.abs(u.x-point.x),Math.abs(u.y-point.y))<=1;return units.some(u=>u.owner===owner&&near(u))&&!units.some(u=>u.owner!==owner&&near(u));}
const rhineCheck=checkVictory;checkVictory=function(){if(!isExtendedCampaign()||campaignId!=='europe_total_war')return rhineCheck();if(gameOver)return true;const d=rhineMission(),attacker=rhineOwner(d.attacker),defender=attacker==='player'?'enemy':'player',ah=units.find(u=>u.owner===attacker&&u.type==='hq'&&u.hp>0),dh=units.find(u=>u.owner===defender&&u.type==='hq'&&u.hp>0);
 if(ah&&d.objective==='hold'&&campaignTurnsElapsed>ah.rhineLastRound){ah.rhineLastRound=campaignTurnsElapsed;ah.rhineHeld=d.points.every(p=>rhinePointControlled(p,attacker))?(ah.rhineHeld||0)+1:0;}
 const victory=!!ah&&(!dh||(d.objective==='hold'&&ah.rhineHeld>=d.hold)),defended=!ah||campaignTurnsElapsed>=d.limit;if(!victory&&!defended)return false;gameOver=true;const won=(victory?attacker:defender)==='player';document.getElementById('victoryText').textContent=won?'임무 성공':'임무 실패';document.getElementById('victoryDetail').textContent= d.name+' · '+(victory?'공격 측이 목표를 달성했습니다.':'방어 측이 공격을 저지했습니다.');document.getElementById('victoryOverlay').classList.add('show');return true;};
const rhineObjective=getAIObjective;getAIObjective=function(u){if(!isExtendedCampaign()||campaignId!=='europe_total_war')return rhineObjective(u);const d=rhineMission();if(d.objective==='hold')return [...d.points].sort((a,b)=>{const ac=rhinePointControlled(a,u.owner)?1:0,bc=rhinePointControlled(b,u.owner)?1:0;return ac-bc||getDistance(u.x,u.y,a.x,a.y)-getDistance(u.x,u.y,b.x,b.y);})[0];return rhineObjective(u);};
const rhineTerrain=drawTerrain;drawTerrain=function(ctx){rhineTerrain(ctx);if(!isExtendedCampaign()||campaignId!=='europe_total_war'||rhineMission().objective!=='hold')return;ctx.save();for(const p of rhineMission().points){ctx.strokeStyle='#e4ca80';ctx.lineWidth=3;ctx.strokeRect(p.x*CELL+3,p.y*CELL+3,CELL-6,CELL-6);ctx.fillStyle='#e4ca8055';ctx.fillRect(p.x*CELL+4,p.y*CELL+4,CELL-8,CELL-8);}ctx.restore();};
const rhineOpen=openCampaignFactionSelect;openCampaignFactionSelect=function(){const r=rhineOpen();if(campaignId==='europe_total_war')document.getElementById('campaignFactionDetail').textContent='1980년대 가상 전선 · '+RHINE_MISSIONS[selectedCampaignMission].limit+'라운드 · '+rhineBrief();return r;};
const rhineSelect=selectCampaignMission;selectCampaignMission=function(m,id=campaignId){const r=rhineSelect(m,id);if(id==='europe_total_war'&&RHINE_MISSIONS[m])document.getElementById('campaignStatus').textContent=RHINE_MISSIONS[m].name+' · '+rhineBrief(m);return r;};
const rhineUI=updateUI;updateUI=function(...args){const result=rhineUI(...args);if(isExtendedCampaign()&&campaignId==='europe_total_war'){const d=rhineMission(),hq=units.find(u=>u.type==='hq'&&u.owner===rhineOwner(d.attacker));document.getElementById('modeDisplay').textContent='라인 강을 넘어라 · '+d.name+' · '+campaignTurnsElapsed+'/'+d.limit+'라운드'+(d.objective==='hold'?' · 거점 유지 '+(hq?.rhineHeld||0)+'/'+d.hold:' · 공격: '+getCampaignSideName(d.attacker));}return result;};
for(const button of document.querySelectorAll('[data-campaign-id="europe_total_war"][data-campaign-mission]')){const m=Number(button.dataset.campaignMission),label=button.querySelector('span');if(label)label.textContent=RHINE_MISSIONS[m].name;}

EXTENDED_CAMPAIGNS.middle_east_1973.note='1973년 전쟁 배경 · 신형 이스라엘 헬기와 미국제 개조 시리아 헬기는 가상 설정입니다.';
