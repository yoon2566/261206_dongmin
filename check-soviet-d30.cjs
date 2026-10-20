const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const fixture=fs.readFileSync('check-korean-late-skills.cjs','utf8').split("vm.runInContext(fs.readFileSync('assets/expanded-campaign-maps.js'")[0];
eval(fixture.replace('const fs=require(\'fs\'),vm=require(\'vm\'),assert=require(\'assert/strict\');','').replace('const env=','var env='));
env.assert=assert;env.document.querySelector=()=>env.document.createElement('div');
vm.runInContext('render=()=>{};updateUI=()=>{};',env);
for(const file of ['coalition-expansion','nato-coalition-units','warsaw-army-groups','artillery-model-upgrade','soviet-d30-artillery'])vm.runInContext(fs.readFileSync('assets/'+file+'.js','utf8'),env);
vm.runInContext(`{
 const type='wp_su_d30';assert.equal(UNITS[type].minRange,2);assert.equal(UNITS[type].range,5);assert.equal(UNITS[type].category,'artillery');
 assert.ok(COALITION_EXPANSION_CANDIDATES.some(u=>u.id===type&&u.coalition==='soviet'));
 playerFaction='soviet';assert.equal(getPurchaseArmyGroup(type),'national');
 for(const mode of ['headquarters','defense','multiplayer']){gameMode=mode;assert.equal(isUnitTypeAvailableToFaction(type,'soviet'),true);assert.equal(isUnitTypeAvailableToFaction(type,'nato'),false);}
 gameMode='campaign';assert.equal(isUnitTypeAvailableToFaction(type,'soviet'),false);
 for(const mode of ['headquarters','defense']){
  gameMode=mode;configureBattlefieldSize(15);map=Array.from({length:15},()=>Array.from({length:15},()=>({terrain:0})));units=[];unitIdCounter=0;turn='player';gameOver=false;playerFaction='soviet';gold.player=1000;
  spawnUnit('hq','player',0,0);const before=units.length;buyUnit(type);assert.equal(units.length,before+1);assert.equal(gold.player,815);assert.equal(units.at(-1).type,type);assert.equal(units.at(-1).minRange,2);
  gold.player=0;buyUnit(type);assert.equal(units.length,before+1);playerFaction='nato';gold.player=1000;buyUnit(type);assert.equal(units.length,before+1);assert.equal(gold.player,1000);
 }
 const ctx=document.getElementById('canvas').getContext('2d');for(const face of ['up','down'])drawUpgradedArtillery(ctx,100,100,30,face,{type,owner:'player'});
}`,env);
console.log('PASS: D-30 actual purchases/cost, no funds/wrong faction guards, campaign exclusion, national classification, 2–5 range and shared model');
