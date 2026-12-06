// Tactical decisions use visible opponents and existing movement/combat/economy rules.
const tacticalDistance=getDistance;
getDistance=function(ax,ay,bx,by){return typeof ax==='object'&&typeof ay==='object'?tacticalDistance(ax.x,ax.y,ay.x,ay.y):tacticalDistance(ax,ay,bx,by);};
let tacticalAITurn=null;
function tacticalAIDistance(a,b){return Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));}
function tacticalAITargetValue(unit,target){
 if(!canAttackTarget(unit,target))return -Infinity;
 const damage=getNormalAttackDamage(unit,target);if(!Number.isFinite(damage)||damage<=0)return -Infinity;
 const applied=Math.min(damage,target.hp),value=UNITS[target.type]?.cost||100;
 return applied*1.4+(damage>=target.hp?200+value*.65:0)+applied/Math.max(1,target.maxHp||target.hp)*value*.5+
  (['hq','armory','landlord','airfield'].includes(target.type)?220:0)+(target.category==='air'&&isAntiAirVehicle(unit)?65:0)+(target.atk===0&&target.category!=='structure'?15:0);
}
const tacticalOldTarget=chooseAITarget;
chooseAITarget=function(unit,targets){return targets.length?[...targets].sort((a,b)=>tacticalAITargetValue(unit,b)-tacticalAITargetValue(unit,a)||a.hp-b.hp)[0]:tacticalOldTarget(unit,targets);};
function tacticalAIThreats(){
 if(tacticalAITurn?.threats)return tacticalAITurn.threats;
 const threats=getVisiblePlayerUnitsForAI().filter(u=>u.category!=='structure'&&u.atk>0).map(unit=>{
  const positions=[{x:unit.x,y:unit.y}];
  if(!unit.trapImmobilized)positions.push(...tacticalOldReachable({...unit,hasMoved:false,attacksUsed:0}));
  return {unit,positions};
 });
 if(tacticalAITurn)tacticalAITurn.threats=threats;
 return threats;
}
function tacticalAIIncoming(unit,tile){
 const target={...unit,x:tile.x,y:tile.y};let total=0;
 for(const {unit:attacker,positions} of tacticalAIThreats()){
  if(attacker.hp<=0)continue;
  if(!canAttackTarget(attacker,target))continue;
  const min=attacker.minRange??1,max=getEffectiveAttackRange(attacker);
  const direct=tacticalAIDistance(attacker,tile),standing=direct>=min&&direct<=max;
  const canReach=standing||positions.some(p=>{const d=tacticalAIDistance(p,tile);return d>=min&&d<=max;});
  if(!canReach)continue;
  const damage=getNormalAttackDamage(attacker,target);if(Number.isFinite(damage))total+=Math.max(0,damage)*(standing?1:.4);
 }
 return total;
}
function tacticalAIRoute(unit,objective){
 if(!objective||unit.category==='air')return null;
 const key=[unit.type,objective.x,objective.y].join(':');if(tacticalAITurn?.routes.has(key))return tacticalAITurn.routes.get(key);
 const distances=new Map(),queue=[{x:objective.x,y:objective.y,cost:0}];distances.set(objective.x+','+objective.y,0);
 while(queue.length){queue.sort((a,b)=>a.cost-b.cost);const p=queue.shift();if(distances.get(p.x+','+p.y)!==p.cost)continue;
  for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
   const x=p.x+dx,y=p.y+dy;if(!inBounds(x,y))continue;const terrain=getTerrainDefinition(map[y][x].terrain);
   if(unit.category==='naval'?terrain.id!==4:terrain.passable===false)continue;
   if(terrain.id===10&&unit.category!=='infantry')continue;
   const cost=p.cost+(isReconUnit(unit)||unit.type==='mountain'||unit.category==='naval'?1:Math.max(1,terrain.moveCost||1)),k=x+','+y;
   if(cost<(distances.get(k)??Infinity)){distances.set(k,cost);queue.push({x,y,cost});}
  }
 }
 if(tacticalAITurn)tacticalAITurn.routes.set(key,distances);return distances;
}
const tacticalOldObjective=getAIObjective;
getAIObjective=function(unit){
 const base=tacticalOldObjective(unit);
 if(!tacticalAITurn)return base;
 if(unit.type==='logistics'||unit.type==='vietnam_medic'||unit.type==='kr_medic'){
  const wounded=getEnemyUnits().filter(a=>a.id!==unit.id&&a.category!=='structure'&&a.hp<a.maxHp);
  return wounded.sort((a,b)=>(a.hp/a.maxHp*8+getDistance(unit,a))-(b.hp/b.maxHp*8+getDistance(unit,b)))[0]||getEnemyUnits().find(a=>a.category==='tank')||base;
 }
 // Preserve scenario-specific demolition, bridge and transport tasks.
 if(['campaign_engineer','people_engineer','people_saboteur','police','kp_engineer','ox_cart'].includes(unit.type))return base;
 const home=getEnemyUnits().find(a=>['hq','armory','airfield'].includes(a.type));
 if(home){const danger=getVisiblePlayerUnitsForAI().filter(a=>a.atk>0&&tacticalAIDistance(a,home)<=5);if(danger.length)return danger.sort((a,b)=>tacticalAIDistance(a,home)-tacticalAIDistance(b,home)||b.atk-a.atk)[0];}
 return base;
};
const tacticalOldScore=scoreAITile;
scoreAITile=function(unit,tile,objective){
 if(!tacticalAITurn)return tacticalOldScore(unit,tile,objective);
 const cacheKey=[unit.id,unit.hp,unit.attacksUsed||0,objective?.x,objective?.y,tile.x,tile.y].join(':');if(tacticalAITurn.scores.has(cacheKey))return tacticalAITurn.scores.get(cacheKey);
 const preview={...unit,x:tile.x,y:tile.y},route=tacticalAIRoute(unit,objective),distance=objective?(route?.get(tile.x+','+tile.y)??getDistance(tile.x,tile.y,objective.x,objective.y)+25):0;
 let score=-distance*(unit.hp<unit.maxHp*.4?6:12)+getTileDefenseBonus(preview,tile.x,tile.y)*.65;
 let bestAttack=0;
 for(const target of getVisiblePlayerUnitsForAI()){
  const d=tacticalAIDistance(tile,target);if(d<(unit.minRange??1)||d>getEffectiveAttackRange(unit)||!canAttackTarget(preview,target))continue;
  bestAttack=Math.max(bestAttack,tacticalAITargetValue(preview,target));
 }
 score+=bestAttack*.45;
 const danger=tacticalAIIncoming(unit,tile),fragile=unit.atk===0||unit.category==='artillery'||unit.hp<unit.maxHp*.4;
 score-=danger*(fragile?1.2:.7);if(danger>=unit.hp)score-=fragile?200:85;
 const point=strongpoints.find(p=>p.x===tile.x&&p.y===tile.y);if(point&&point.owner!=='enemy'&&unit.category!=='air')score+=125;
 if(unit.category==='artillery'){
  const nearest=Math.min(...getVisiblePlayerUnitsForAI().filter(a=>a.atk>0&&a.category!=='structure').map(a=>tacticalAIDistance(tile,a)));
  if(nearest<(unit.minRange??1)+1)score-=130;
 }
 const friends=getEnemyUnits().filter(a=>a.id!==unit.id&&a.category!=='structure'&&tacticalAIDistance(tile,a)<=2);
 score+=Math.min(3,friends.length)*7;
 if(unit.hp<unit.maxHp*.5&&friends.some(a=>['logistics','vietnam_medic','kr_medic','engineer'].includes(a.type)))score+=45;
 if(tile.x===unit.x&&tile.y===unit.y)score+=4;
 tacticalAITurn.scores.set(cacheKey,score);return score;
};
const tacticalOldReachable=getReachableTiles;
getReachableTiles=function(unit){const tiles=tacticalOldReachable(unit);if(tacticalAITurn&&unit.owner==='enemy'&&!unit.hasMoved&&tiles.length)tiles.push({x:unit.x,y:unit.y,path:[]});return tiles;};
const tacticalOldProduction=chooseAIProduction;
chooseAIProduction=function(){
 const faction=getFactionKeyForOwner('enemy'),side=gameMode==='campaign'?getCampaignSideForOwner('enemy'):null;
 const roster=gameMode==='campaign'?getCampaignRoster(side,campaignMission):Object.keys(UNITS).filter(t=>isUnitTypeAvailableToFaction(t,faction));
 const pool=roster.filter(t=>UNITS[t]&&UNITS[t].cost>0&&UNITS[t].atk>0&&getUnitPurchaseCost(t,'enemy')<=gold.enemy);
 const visible=getVisiblePlayerUnitsForAI(),force=getEnemyUnits();
 const air=visible.filter(u=>u.category==='air').length,aa=force.filter(isAntiAirVehicle).length;
 if(air&&aa<Math.min(3,Math.ceil(air*.6))){
  const choices=pool.filter(t=>isAntiAirVehicle({type:t})).sort((a,b)=>(UNITS[b].range*15+UNITS[b].move*8-UNITS[b].cost*.15)-(UNITS[a].range*15+UNITS[a].move*8-UNITS[a].cost*.15));if(choices.length)return choices[0];
 }
 const tank={type:'medium',category:'tank',owner:'player',hp:200,maxHp:200},inf={type:'shock',category:'infantry',owner:'player',hp:100,maxHp:100};
 const antiTank=t=>{const d={...UNITS[t],type:t,owner:'enemy',x:0,y:0};return d.category==='infantry'&&getEffectiveAtk(d,tank)-getEffectiveAtk(d,inf)>=35;};
 const armor=visible.filter(u=>u.category==='tank').length;
 if(armor>=2&&force.filter(u=>antiTank(u.type)).length<Math.min(3,Math.ceil(armor/2))){const choices=pool.filter(antiTank).sort((a,b)=>getUnitPurchaseCost(a,'enemy')-getUnitPurchaseCost(b,'enemy'));if(choices.length)return choices[0];}
 return tacticalOldProduction();
};
const tacticalOldExecute=executeAI;
executeAI=function(){
 tacticalAITurn={routes:new Map(),scores:new Map(),threats:null};
 try{
  const result=tacticalOldExecute();
  // Retreat after firing only when a legal move remains; do not restore actions or hit points.
  if(!gameOver)for(const unit of getEnemyUnits().filter(u=>u.category!=='structure'&&u.hp<u.maxHp*.4&&!u.hasMoved&&!u.trapImmobilized)){
   tacticalAITurn.scores.clear();const here=tacticalAIIncoming(unit,unit);if(here<unit.hp*.5)continue;
   const objective=getAIObjective(unit),tiles=tacticalOldReachable(unit).filter(p=>tacticalAIIncoming(unit,p)<here*.6);if(!tiles.length)continue;
   const best=tiles.sort((a,b)=>scoreAITile(unit,b,objective)-scoreAITile(unit,a,objective))[0],fromX=unit.x,fromY=unit.y,arrival=resolveVietnamMove(unit,best.x,best.y);if(arrival.dead)continue;
   updateUnitFacingAfterMove(unit,fromX,fromY,arrival.x,arrival.y);unit.x=arrival.x;unit.y=arrival.y;unit.hasMoved=true;
   if(isGroundTransport(unit))for(const p of getTransportCargo(unit)){p.x=unit.x;p.y=unit.y;}
   if(!isUnitHiddenFromObserver(unit,'player'))addLog('적 '+getUnitDisplayName(unit.type,'enemy')+'이 엄폐 지점으로 후퇴합니다.','enemy');
   if(triggerVietnamTrap(unit))continue;captureStrongpoints(unit);
  }
  return result;
 }finally{tacticalAITurn=null;}
};
