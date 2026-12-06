const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const fixture=fs.readFileSync('check-korean-late-skills.cjs','utf8').split("vm.runInContext(fs.readFileSync('assets/expanded-campaign-maps.js'")[0];
eval(fixture.replace('const fs=require(\'fs\'),vm=require(\'vm\'),assert=require(\'assert/strict\');','').replace('const env=','var env='));
env.assert=assert;env.document.querySelector=()=>env.document.createElement('div');
vm.runInContext('render=()=>{};updateUI=()=>{};',env);
for(const file of ['coalition-expansion','nato-coalition-units','warsaw-army-groups','auxiliary-support-units','coalition-national-models'])vm.runInContext(fs.readFileSync('assets/'+file+'.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/formations-and-wreckage.js','utf8'),env);
vm.runInContext(`{
 gameMode='headquarters';playerFaction='nato';gameOver=false;turn='player';turnNum=1;
 assert.equal(getUnitDisplayName('shock','player'),'제10충격보병사단');
 assert.equal(UNITS.wp_pl_mech.category,'tank');assert.equal(UNITS.wp_pl_rifle.cost,55);assert.equal(UNITS.wp_pl_t72.cost,265);
 for(const type of ['wp_pl_mech','wp_pl_rifle','wp_ro_guard','wp_hu_capital'])drawWarsawAddedUnit(document.getElementById('canvas').getContext('2d'),0,0,24,'up',type);
 for(const mode of ['headquarters','defense'])for(const [type,d] of Object.entries(FORMATION_ARMOR)){
  gameMode=mode;assert.equal(isUnitTypeAvailableToFaction(type,d.coalition),true);assert.equal(isUnitTypeAvailableToFaction(type,d.coalition==='nato'?'soviet':'nato'),false);
  gameMode='campaign';assert.equal(isUnitTypeAvailableToFaction(type,d.coalition),false);
 }
 for(const side of ['nato','soviet'])assert.equal(Object.values(FORMATION_ARMOR).filter(d=>d.coalition===side&&d.category==='tank').length,2);
 gameMode='headquarters';configureBattlefieldSize(15);map=Array.from({length:15},()=>Array.from({length:15},()=>({terrain:0})));
 units=[];unitIdCounter=0;let tank=spawnUnit('medium','enemy',3,3);tank.hp=0;destroyUnitAndCargo(tank);assert.ok(getWreckAt(3,3));assert.equal(units.length,0);
 assert.equal(getDeployTiles('enemy').some(t=>t.x===3&&t.y===3),false);
 const infantry=spawnUnit('shock','player',2,3);assert.equal(getReachableTiles(infantry).some(t=>t.x===3&&t.y===3),false);
 assert.equal(clearBattlefieldWreck(infantry.id,3,3),false);
 const engineer=spawnUnit('formation_us_engineer','player',3,2);
 assert.equal(clearBattlefieldWreck(engineer.id,3,3),true);assert.equal(getWreckAt(3,3),null);assert.equal(engineer.hasMoved,true);assert.ok(engineer.attacksUsed>0);
 tank=spawnUnit('medium','enemy',4,3);destroyUnitAndCargo(tank,false);assert.equal(getWreckAt(4,3),null);
 const helicopter=spawnUnit('cobra','enemy',5,5);destroyUnitAndCargo(helicopter);assert.equal(getWreckAt(5,5).air,true);
 const jet=spawnUnit('f4_phantom','enemy',6,6);destroyUnitAndCargo(jet);assert.equal(getWreckAt(6,6),null);
 const cart=spawnUnit('ox_cart','enemy',7,7);destroyUnitAndCargo(cart);assert.equal(getWreckAt(7,7),null);
 const before=battlefieldWrecks.length,snapshot=buildMultiplayerSnapshot();assert.equal(snapshot.battlefieldWrecks.length,before);snapshot.battlefieldWrecks[0].x=10;assert.equal(battlefieldWrecks[0].x,5);
 resetBattlefieldWrecks();assert.equal(battlefieldWrecks.length,0);
}`,env);
console.log('PASS: formation names, four armor faction/mode gates, vehicle/helicopter wreck creation, movement/deployment blocking, engineer action cost, sale/jet/cart exclusion, snapshot copy and reset');
