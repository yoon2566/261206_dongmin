// 부대 번호는 게임용 편성 이름이며 실제 사단의 전투서열을 재현하지 않는다.
const LEGACY_FORMATION_NAMES={shock:'제10충격보병사단',trench:'제21방어보병사단',recon:'제7정찰대대',logistics:'제5군수지원대대',flamethrower:'제9화염방사중대',engineer:'제12전투공병대대',spetsnaz:'제3스페츠나츠여단',airborne:'제82공수보병사단'};
for(const [type,name] of Object.entries(LEGACY_FORMATION_NAMES))if(UNITS[type]){
 UNITS[type].name=name;
 for(const side of ['nato','soviet'])FACTION_UNIT_NAMES[side][type]=name;
 document.querySelectorAll(`[data-unit-type="${type}"] .unit-name`).forEach(label=>{label.textContent=name;});
}
const FORMATION_ARMOR={
 formation_us_armor:{coalition:'nato',country:'usa',name:'제3기갑돌파대대',category:'tank',model:'m48',cost:340,hp:330,atk:135,move:3,range:2,role:'자국 · 중장갑 정면 돌파'},
 formation_nato_mobile:{coalition:'nato',country:'uk',name:'연합 기갑기동전대',category:'tank',model:'centurion',cost:255,hp:220,atk:105,move:5,range:2,role:'다목적 · 고속 측면 기동'},
 formation_su_guard:{coalition:'soviet',country:'ussr',name:'제4근위기갑대대',category:'tank',model:'t72',cost:330,hp:330,atk:135,move:3,range:2,role:'자국 · 중장갑 정면 돌파'},
 formation_warsaw_support:{coalition:'soviet',country:'czechoslovakia',name:'연합 기갑지원대대',category:'tank',model:'t55am2',cost:250,hp:250,atk:110,move:4,range:2,role:'다목적 · 균형형 기갑 지원'},
 formation_us_engineer:{coalition:'nato',country:'usa',name:'제16전투공병대대',category:'infantry',cost:100,hp:90,atk:20,move:3,range:1,role:'잔해 제거 · 인접 잔해 정리'},
 formation_nato_engineer:{coalition:'nato',country:'uk',name:'연합 야전공병대',category:'infantry',cost:100,hp:90,atk:20,move:3,range:1,role:'다목적 · 잔해 제거'},
 formation_warsaw_engineer:{coalition:'soviet',country:'poland',name:'연합 전투공병대',category:'infantry',cost:95,hp:95,atk:20,move:3,range:1,role:'다목적 · 잔해 제거'}
};
for(const [type,d] of Object.entries(FORMATION_ARMOR)){
 const def={...d,minRange:1,visSize:d.category==='tank'?24:17,atkNote:d.role,description:d.role+' · 본부전·방어전용 게임 편성'};UNITS[type]=def;FACTION_UNIT_NAMES[d.coalition][type]=d.name;
 if(d.coalition==='nato')NATO_COALITION_UNITS[type]=def;else WARSAW_ADDED_UNITS[type]=def;
 COALITION_EXPANSION_CANDIDATES.push({id:type,...def,status:'available'});
 const button=document.createElement('button');button.className='buy-btn '+(d.coalition==='nato'?'nato-only':'soviet-only');button.dataset.unitType=type;button.style.display='none';
 button.innerHTML=`<span><span class="unit-name">${d.name}</span><span class="tag">${d.role}</span></span><span class="cost">${d.cost}G</span>`;button.onclick=()=>buyUnit(type);
 const panel=document.querySelector('.buy-section');(panel.querySelector(`.buy-category[data-category="${d.category}"]`)||panel).appendChild(button);
}
const formationAvailable=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,faction){return FORMATION_ARMOR[type]?['headquarters','defense'].includes(gameMode)&&FORMATION_ARMOR[type].coalition===faction:formationAvailable(type,faction);};
const formationBuy=buyUnit;
buyUnit=function(type){if(FORMATION_ARMOR[type]&&!isUnitTypeAvailableToFaction(type,playerFaction))return;return formationBuy(type);};
// 잔해는 전투 유닛과 분리하여 승패·병력 수·시야를 바꾸지 않는다.
let battlefieldWrecks=[];
function getWreckAt(x,y){return battlefieldWrecks.find(w=>w.x===x&&w.y===y)||null;}
function isWreckableVehicle(unit){return (unit?.category==='tank'&&unit.type!=='ox_cart')||(unit?.category==='air'&&['cobra','hind','uh1c','ah1g'].includes(unit.type));}
const wreckDestroy=destroyUnitAndCargo;
destroyUnitAndCargo=function(target,combatLoss=true){
 const create=!!target&&combatLoss&&isWreckableVehicle(target)&&!target.transportId&&!getWreckAt(target.x,target.y);
 const result=wreckDestroy(target,combatLoss);
 if(create&&!getUnitAt(target.x,target.y)&&getTerrainDefinition(map[target.y]?.[target.x]?.terrain)?.passable){battlefieldWrecks.push({x:target.x,y:target.y,name:getUnitDisplayName(target.type,target.owner),air:target.category==='air'});addLog('차량 잔해 발생 · 인접한 공병·군수지원대가 제거할 수 있습니다.','system');}
 return result;
};
function resetBattlefieldWrecks(){battlefieldWrecks=[];}
const wreckInit=initGame,wreckCampaignInit=initCampaignGame;
initGame=function(){resetBattlefieldWrecks();return wreckInit();};
initCampaignGame=function(){resetBattlefieldWrecks();return wreckCampaignInit();};
const wreckDeploy=getDeployTiles;
getDeployTiles=function(owner){return wreckDeploy(owner).filter(t=>!getWreckAt(t.x,t.y));};
const wreckReachable=getReachableTiles;
getReachableTiles=function(unit){return wreckReachable(unit).filter(t=>!getWreckAt(t.x,t.y));};
const wreckSnapshot=buildMultiplayerSnapshot,wreckApply=applyMultiplayerSnapshot;
buildMultiplayerSnapshot=function(){return {...wreckSnapshot(),battlefieldWrecks:battlefieldWrecks.map(w=>({...w}))};};
applyMultiplayerSnapshot=function(snapshot){battlefieldWrecks=(snapshot.battlefieldWrecks||[]).map(w=>({...w}));return wreckApply(snapshot);};
const WRECK_CLEARERS=new Set(['engineer','logistics','campaign_engineer','people_engineer','m32cev','mtu12','vc_sapper','kp_engineer','formation_us_engineer','formation_nato_engineer','formation_warsaw_engineer']);
function canClearWreck(unit){return !!unit&&unit.hp>0&&!unit.transportId&&WRECK_CLEARERS.has(unit.type)&&!unit.hasMoved&&(unit.attacksUsed||0)===0;}
function adjacentWrecks(unit){return battlefieldWrecks.filter(w=>Math.max(Math.abs(w.x-unit.x),Math.abs(w.y-unit.y))<=1);}
function clearBattlefieldWreck(unitId,x,y,byAI=false){
 const unit=getUnitById(unitId),wreck=getWreckAt(x,y);
 if(!unit||!wreck||gameOver||unit.owner!==turn||(!byAI&&unit.owner!=='player')||!canClearWreck(unit)||!adjacentWrecks(unit).includes(wreck))return false;
 battlefieldWrecks=battlefieldWrecks.filter(w=>w!==wreck);unit.hasMoved=true;consumeAttack(unit,true);validMoves=[];validAttacks=[];
 addLog(`${getUnitDisplayName(unit.type,unit.owner)}: ${wreck.name} 잔해 제거 · 통행로 확보`,unit.owner);render();updateUI();return true;
}
const wreckTerrain=drawTerrain;
drawTerrain=function(ctx){
 wreckTerrain(ctx);
 for(const w of battlefieldWrecks){
  if(typeof isTileVisibleToPlayer==='function'&&!isTileVisibleToPlayer(w.x,w.y))continue;
  const x=(w.x+.5)*CELL,y=(w.y+.5)*CELL;ctx.save();ctx.translate(x,y);ctx.rotate(-.3);ctx.fillStyle='#302b27';ctx.strokeStyle='#a38c68';ctx.lineWidth=1;
  ctx.beginPath();ctx.ellipse(0,4,CELL*.34,CELL*.24,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#655344';ctx.fillRect(-CELL*.22,-CELL*.16,CELL*.44,CELL*.28);ctx.strokeRect(-CELL*.22,-CELL*.16,CELL*.44,CELL*.28);
  ctx.fillStyle='#242624';ctx.fillRect(-CELL*.28,-CELL*.18,5,CELL*.36);ctx.fillRect(CELL*.21,-CELL*.18,5,CELL*.36);
  ctx.strokeStyle='#aa8e65';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(CELL*.22,-CELL*.28);ctx.stroke();
  if(w.air){ctx.beginPath();ctx.moveTo(-CELL*.34,-CELL*.2);ctx.lineTo(CELL*.32,CELL*.15);ctx.moveTo(-CELL*.22,CELL*.2);ctx.lineTo(CELL*.2,-CELL*.22);ctx.stroke();}
  ctx.rotate(.3);ctx.fillStyle='#efc78c';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText('잔해',0,CELL*.35);ctx.restore();
 }
};
const wreckUpdate=updateUI;
updateUI=function(){
 const result=wreckUpdate(),unit=selectedUnitId?getUnitById(selectedUnitId):null;
 if(unit?.owner==='player'&&WRECK_CLEARERS.has(unit.type)){
  const panel=document.getElementById('unitInfo'),old=document.getElementById('wreckClearActions');if(old)old.remove();
  const section=document.createElement('div');section.id='wreckClearActions';
  for(const wreck of adjacentWrecks(unit)){const button=document.createElement('button');button.className='unit-action-btn';button.textContent=`잔해 제거 (${wreck.x}, ${wreck.y})`;button.title=wreck.name;button.disabled=gameOver||turn!=='player'||!canClearWreck(unit);button.onclick=()=>clearBattlefieldWreck(unit.id,wreck.x,wreck.y);section.appendChild(button);}
  if(!section.children.length)section.textContent='잔해 제거: 인접한 잔해가 없습니다.';panel.appendChild(section);
 }
 return result;
};
const wreckAI=executeAI;
executeAI=function(){for(const unit of getEnemyUnits())if(canClearWreck(unit)){const wreck=adjacentWrecks(unit)[0];if(wreck)clearBattlefieldWreck(unit.id,wreck.x,wreck.y,true);}return wreckAI();};
