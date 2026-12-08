const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const fixture=fs.readFileSync('check-korean-late-skills.cjs','utf8').split("vm.runInContext(fs.readFileSync('assets/expanded-campaign-maps.js'")[0];
eval(fixture.replace('const fs=require(\'fs\'),vm=require(\'vm\'),assert=require(\'assert/strict\');','').replace('const env=','var env='));
env.assert=assert;env.document.querySelector=()=>env.document.createElement('div');
vm.runInContext('render=()=>{};updateUI=()=>{};',env);
for(const file of ['coalition-expansion','nato-coalition-units','warsaw-army-groups','auxiliary-support-units','coalition-aircraft','coalition-national-models','formations-and-wreckage'])vm.runInContext(fs.readFileSync('assets/'+file+'.js','utf8'),env);
vm.runInContext(`armyTabs.after=()=>{};selectFaction=f=>{playerFaction=f;};initGame=()=>{units=[];for(const owner of ['player','enemy'])for(const [type,x] of [['mbt',1],['medium',2],['light',3],['shock',4],['recon',5],[getFactionKeyForOwner(owner)==='nato'?'f4_phantom':'mig21',6]])spawnUnit(type,owner,x,owner==='player'?1:10);};`,env);
vm.runInContext(fs.readFileSync('assets/army-selection.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/urban-rework.js','utf8'),env);
vm.runInContext(`{
 for(const mode of ['headquarters','defense'])for(const faction of ['nato','soviet'])for(const group of ['national','general']){
  gameMode=mode;selectFaction(faction);assert.equal(pendingArmyFaction,faction);assert.equal(selectedBattleArmy,null);
  selectBattleArmy(group);assert.equal(playerFaction,faction);assert.equal(selectedBattleArmy,group);assert.equal(purchaseArmyGroup,group);
  const own=faction==='nato'?'formation_us_armor':'formation_su_guard',mixed=faction==='nato'?'formation_nato_mobile':'formation_warsaw_support';
  assert.equal(isUnitTypeAvailableToFaction(own,faction),true);assert.equal(isUnitTypeAvailableToFaction(mixed,faction),true);
  assert.equal(isCrossArmySupport(own,faction),group==='general');assert.equal(isCrossArmySupport(mixed,faction),group==='national');
  const foreignInfantry=faction==='nato'?'nato_de_rifle':'wp_pl_rifle';assert.equal(isUnitTypeAvailableToFaction(foreignInfantry,faction),group==='general');
  const air=faction==='nato'?'air_de_f4f':'air_pl_mig21bis';assert.equal(isUnitTypeAvailableToFaction(air,faction),true);
  const savedFaction=playerFaction;classifyBattleArmy(mixed,faction==='nato'?'soviet':'nato');assert.equal(playerFaction,savedFaction);
  enemyBattleArmy=group;initGame();
  for(const u of units)assert.equal(classifyBattleArmy(u.type,getFactionKeyForOwner(u.owner)),group,u.type);
  assert.equal(buildingArmyDeployment,false);
 }
 gameMode='headquarters';playerFaction='soviet';selectedBattleArmy='general';purchaseArmyFaction='soviet';purchaseArmyGroup='national';
 organizePurchaseButtons();assert.equal(purchaseArmyGroup,'national','browsing support tab must not reset to selected roster');
 assert.equal(selectedBattleArmy,'general','browsing must not change the chosen army');
 for(const button of armyTabs.children)assert.equal(button.disabled,false,'army catalogue tabs must stay clickable');
 assert.equal(isUnitTypeAvailableToFaction('wp_pl_rifle','soviet'),true);
 assert.equal(isCrossArmySupport('wp_su_t80','soviet'),true);
 purchaseArmyGroup='general';organizePurchaseButtons();assert.equal(purchaseArmyGroup,'general');
 gameMode='campaign';assert.equal(isArmySelectionBattle(),false);
 gameMode='headquarters';pendingArmyFaction=null;selectedBattleArmy=null;selectBattleArmy('general');assert.equal(selectedBattleArmy,null);
 gameMode='headquarters';playerFaction='nato';selectedBattleArmy='national';gameOver=false;turn='player';gold.player=2000;
 const savedBuy=buyUnit;let requested=null;buyUnit=type=>{requested=type;};
 requestCrossArmySupport('air_de_f4f');assert.equal(requested,'air_de_f4f');requested=null;
 requestCrossArmySupport('nato_de_rifle');assert.equal(requested,null);
 requestCrossArmySupport('air_pl_mig21bis');assert.equal(requested,null);
 gold.player=0;requestCrossArmySupport('air_de_f4f');assert.equal(requested,null);buyUnit=savedBuy;
 for(const size of [15,25]){
  const data=buildUrbanDistrict(size);assert.equal(data.length,size);assert.ok(data.every(row=>row.length===size));
  assert.notDeepEqual(data,data.map((row,y)=>row.map((_,x)=>data[size-1-y][size-1-x])),'hand-drawn urban layout should not be a 180-degree copy');
  const visited=new Set(['0,0']),queue=[[0,0]];while(queue.length){const [x,y]=queue.shift();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if([0,7,8].includes(data[ny]?.[nx])&&!visited.has(k)){visited.add(k);queue.push([nx,ny]);}}}
  assert.ok(visited.has((size-1)+','+(size-1)));
  for(const id of [0,1,2,3,7,8])assert.ok(data.flat().includes(id));
 }
 assert.equal(MAPS.urban.terrainRules.find(t=>t.id===3).moveCost,2);
 assert.equal(MAPS.urban.terrainRules.find(t=>t.id===7).defense,30);
 assert.equal(MAPS.urban.terrainRules.find(t=>t.id===7).moveCost,2);
}`,env);
console.log('PASS: both army choices/factions/modes, starting formations, opposite-army air/key-unit support and cost guards; 15/25 hand-drawn urban layouts, connected streets, five terrain types and building movement cost');
