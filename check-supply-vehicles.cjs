const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
for(const which of ['cold','ww2']){
 let fixture=fs.readFileSync('check-korean-late-skills.cjs','utf8').split("vm.runInContext(fs.readFileSync('assets/unit-models.js'")[0]
  .replace("const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');",'').replace('const env=','var env=');
 if(which==='ww2')fixture=fixture.replace("'cold-war-tank-game.html'","'world-war-2/index.html'");
 eval(fixture);
 env.assert=assert;env.kind=which;
 env.document.querySelector=()=>env.document.createElement('div');
 env.document.createTextNode=()=>env.document.createElement('span');
 const lookup=env.document.getElementById;
 env.document.getElementById=id=>{const result=lookup(id);result.remove=()=>{};return result;};
 vm.runInContext(fs.readFileSync(which==='cold'?'assets/unit-models.js':'world-war-2/assets/unit-models.js','utf8'),env);
 for(const m of fs.readFileSync(which==='cold'?'cold-war-tank-game.html':'world-war-2/index.html','utf8').matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))vm.runInContext(m[1],env);
 env.document.querySelector=()=>null;
 vm.runInContext('render=()=>{};updateUI=()=>{};organizePurchaseButtons=()=>{};',env);
 vm.runInContext('moveUnit=(u,x,y)=>{u.x=x;u.y=y;u.hasMoved=true;};',env);
 vm.runInContext(fs.readFileSync('assets/supply-vehicles.js','utf8'),env);
 vm.runInContext(fs.readFileSync('assets/battle-progression.js','utf8'),env);
 vm.runInContext(`
 gameMode='headquarters';playerFaction='soviet';selectedMap='';turn='player';turnNum=1;gameOver=false;
 configureBattlefieldSize(9);map=Array.from({length:9},()=>Array.from({length:9},()=>({terrain:0})));units=[];gold={player:1000,enemy:1000};
 const type=kind==='ww2'?'ww2_su_rifle':'shock',hq=spawnUnit('hq','player',1,1),soldier=spawnUnit(type,'player',6,4);
 for(let y=0;y<9;y++)map[y][4].terrain=4;
 const base=getRawAttack(soldier,hq),move=getEffectiveMoveRange(soldier);
 resetTurnState();assert.equal(soldier.unsuppliedTurns,1);turnNum=2;resetTurnState();
 assert.equal(soldier.unsuppliedTurns,2);assert(Math.abs(getRawAttack(soldier,hq)-base*.85)<.0001);
 assert.equal(getEffectiveMoveRange(soldier),Math.max(1,move-1));resetTurnState();assert.equal(soldier.unsuppliedTurns,2);
 turnNum=3;resetTurnState();turnNum=4;resetTurnState();assert.equal(soldier.unsuppliedTurns,4);
 assert(Math.abs(getRawAttack(soldier,hq)-base*.7)<.0001);
 buyUnit('supply_light');assert.equal(gold.player,910);
 const truck=units.find(u=>u.type==='supply_light');assert(truck);assert.equal(truck.supplyStock,3);
 truck.supplyStock=0;truck.attacksUsed=0;truck.hasMoved=false;truck.x=6;truck.y=5;assert.equal(window.fieldSupply.reload(truck.id),false);
 truck.x=2;truck.y=3;assert(!window.fieldSupply.nearHeadquarters(truck));truck.x=2;truck.y=2;assert(window.fieldSupply.nearHeadquarters(truck));window.fieldSupply.prepareTurn('player');assert.equal(truck.supplyStock,3);assert(truck.hasMoved);
 assert.equal(window.fieldSupply.reload(truck.id),false);truck.x=6;truck.y=5;soldier.supplyAmmo=0;
 assert.equal(window.fieldSupply.deliver(truck.id),false,'loading consumed this turn');
 const second=spawnUnit(type,'player',7,4);second.supplyAmmo=0;
 for(let round=5;round<=7;round++){
  turnNum=round;resetTurnState();soldier.supplyAmmo=0;second.supplyAmmo=0;
  assert(window.fieldSupply.deliver(truck.id));assert.equal(truck.supplyStock,7-round);
  assert.equal(soldier.supplyAmmo,3);assert.equal(second.supplyAmmo,3);assert.equal(soldier.unsuppliedTurns,0);
  assert.equal(window.fieldSupply.deliver(truck.id),false,'no repeated delivery in one turn');
 }
 assert.equal(truck.supplyStock,0);turnNum=8;resetTurnState();soldier.supplyAmmo=0;
 assert.equal(window.fieldSupply.deliver(truck.id),false);map[4][4].terrain=5;turnNum=9;resetTurnState();
 assert.equal(truck.supplyStock,0,'HQ supply path is not an automatic reload');assert.equal(window.fieldSupply.reload(truck.id),false,'must physically return to HQ');
 truck.x=3;truck.y=2;truck.attacksUsed=0;moveUnit(truck,2,2);assert.equal(truck.supplyStock,3);assert.equal(truck.attacksUsed>0,true);
 const stored=JSON.parse(JSON.stringify(window.battleProgression.snapshot()));assert.equal(stored.state.units.find(v=>v.id===truck.id).supplyStock,3);
 const legacy={...truck,supplyLoadVersion:undefined,supplyStock:8};window.fieldSupply.normalize(legacy);assert.equal(legacy.supplyStock,0);
 buyUnit('supply_armored');assert.equal(gold.player,755);assert(units.some(u=>u.type==='supply_armored'));
 assert.equal(canAttackTarget({...truck,type:'supply_armored',atk:35},{category:'air'}),false);
 truck.x=2;truck.y=5;soldier.x=4;soldier.y=5;for(let y=0;y<9;y++)map[y][3].terrain=4;
 assert.equal(window.fieldSupply.reaches(truck,soldier),false);
 if(kind==='cold'){
  buyUnit('supply_helicopter');assert.equal(gold.player,515);
  const heli=units.find(u=>u.type==='supply_helicopter');assert(heli);assert.equal(heli.supplyStock,3);heli.supplyStock=0;heli.attacksUsed=0;heli.hasMoved=false;heli.x=2;heli.y=5;
  assert(window.fieldSupply.reaches(heli,soldier));assert.equal(window.fieldSupply.reload(heli.id),false);
  heli.x=1;heli.y=2;assert(window.fieldSupply.reload(heli.id));assert.equal(heli.supplyStock,3);
 }else{assert(!UNITS.supply_helicopter);assert(getWW2Roster('soviet').includes('supply_light'));}
 turn='enemy';assert.equal(window.fieldSupply.reload(truck.id),false);assert.equal(window.fieldSupply.deliver(truck.id),false);turn='player';
 `,env);
 let depth=0,operations=0;
 env.drawctx=new Proxy({},{get(t,k){return(...args)=>{if(k==='save')depth++;if(k==='restore')depth--;assert(depth>=0);for(const a of args)if(typeof a==='number')assert(Number.isFinite(a));operations++;};},set(){return true;}});
 vm.runInContext(`for(const type of ['supply_light','supply_armored',...(kind==='cold'?['supply_helicopter']:[])])for(const facing of ['up','right','down','left'])drawFieldSupplyVehicle(drawctx,30,30,23,{type,owner:'player',facing});`,env);
 env.overlayStyles=[];env.overlayTiles=[];env.overlayContext=new Proxy({},{get(t,k){return(...args)=>{if(k==='save')depth++;if(k==='restore')depth--;if(k==='fillRect')env.overlayTiles.push(args);for(const a of args)if(typeof a==='number')assert(Number.isFinite(a));};},set(t,k,value){if(k==='fillStyle')env.overlayStyles.push(value);return true;}});
 vm.runInContext("truck.supplyStock=3;truck.attacksUsed=0;selectedUnitId=truck.id;window.fieldSupply.drawOverlay(overlayContext);",env);
 assert(env.overlayStyles.includes('rgba(91,184,103,.24)'));assert(!env.overlayTiles.some(v=>v[0]===4*60+2&&v[1]===5*60+2));env.overlayStyles.length=0;
 vm.runInContext("truck.supplyStock=0;window.fieldSupply.drawOverlay(overlayContext);",env);assert(!env.overlayStyles.includes('rgba(91,184,103,.24)'));
 assert.equal(depth,0);
 console.log('PASS '+which+': purchases, era gates, 2/4-turn shortage, manual HQ loading, exactly three area deliveries, return trips, save/migration, terrain delivery and four-direction models ('+operations+' operations)');
}
