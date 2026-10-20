const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const fixture=fs.readFileSync('check-korean-late-skills.cjs','utf8').split("vm.runInContext(fs.readFileSync('assets/expanded-campaign-maps.js'")[0];
eval(fixture.replace('const fs=require(\'fs\'),vm=require(\'vm\'),assert=require(\'assert/strict\');','').replace('const env=','var env='));
env.assert=assert;env.Image=class{set src(v){this.complete=false;}};env.document.querySelector=()=>env.document.createElement('div');env.document.getElementById('campaignStatus').before=()=>{};env.document.getElementById('skillPanel').after=()=>{};
vm.runInContext('render=()=>{};updateUI=()=>{};',env);
for(const file of ['campaign-strategies','unit-passive-traits','afghan-kabul-campaign','encyclopedia','afghan-soviet-strategies','afghan-missions-23','afghan-resistance-and-fortifications'])vm.runInContext(fs.readFileSync('assets/'+file+'.js','utf8'),env);
vm.runInContext(`{
 gameMode='headquarters';campaignId='';playerFaction='nato';selectedMap='original';configureBattlefieldSize(9,9);map=Array.from({length:9},()=>Array.from({length:9},()=>({terrain:0})));units=[];fieldTrenches=[];unitIdCounter=0;
 UNITS.balance_rifle={...UNITS.shock,category:'infantry',atk:90};UNITS.balance_gun={...UNITS.howitzer,category:'artillery',atk:90,ignoresDef:false};
 const rifle=spawnUnit('balance_rifle','enemy',1,1),gun=spawnUnit('balance_gun','enemy',1,2),inf=spawnUnit('shock','player',3,3),tank=spawnUnit('medium','player',5,3),art=spawnUnit('howitzer','player',6,3);
 map[3][3].terrain=7;assert.equal(getDefenseBonus(inf),30);assert.equal(getNormalAttackDamage(rifle,inf),60);assert.equal(getNormalAttackDamage(gun,inf),73);
 fieldTrenches=[{x:3,y:3,builtBy:'player'}];assert.equal(getDefenseBonus(inf),30,'built and map trench must not stack');
 map[3][3].terrain=3;assert.equal(getDefenseBonus(inf),30,'city plus field trench uses best cover, then training');
 map[3][3].terrain=6;assert.equal(getDefenseBonus(inf),30,'legacy field trench on fort gives no extra training');assert.equal(getNormalAttackDamage(rifle,inf),60);assert.equal(getNormalAttackDamage(gun,inf),75);
 map[3][5].terrain=7;map[3][6].terrain=7;assert.equal(getDefenseBonus(tank),10);assert.equal(getDefenseBonus(art),15);
 fieldTrenches.push({x:5,y:3},{x:6,y:3});assert.equal(getDefenseBonus(tank),10);assert.equal(getDefenseBonus(art),15);
 map[3][5].terrain=6;map[3][6].terrain=6;assert.equal(getDefenseBonus(tank),15);assert.equal(getDefenseBonus(art),20);
 MAPS.balance_custom={terrainRules:[{id:6,name:'검문 방벽',defense:90,shield:40,passable:true},{id:7,name:'야전 참호',defense:80,shield:0,passable:true}]};selectedMap='balance_custom';assert.equal(getTerrainDefinition(6).defense,30);assert.equal(getTerrainDefinition(7).defense,25);selectedMap='original';
 const builder=spawnUnit('trench','player',2,2);map[1][2].terrain=4;map[2][1].terrain=6;map[2][3].terrain=7;assert.ok(getTrenchPlacementTiles(builder).every(p=>![[2,1],[1,2],[3,2]].some(([x,y])=>p.x===x&&p.y===y)));
 fieldTrenches=[];const before=builder.attacksUsed;placeFieldTrench(builder,2,3);assert.equal(fieldTrenches.length,1);assert.equal(builder.hasMoved,true);assert.ok(builder.attacksUsed>before);placeFieldTrench(builder,2,3);assert.equal(fieldTrenches.length,1);
 for(const side of ['nationalist','people']){
  gameMode='campaign';campaignId='soviet_afghan';campaignMission=2;campaignSide=side;playerFaction=side==='nationalist'?'soviet':'nato';selectedMap='afghan_panjshir';map=Array.from({length:9},()=>Array.from({length:9},()=>({terrain:0})));units=[];fieldTrenches=[];
  const muj=afghanOwner('people'),sov=afghanOwner('nationalist'),rpg=spawnUnit('af_mj_rpg',muj,4,4),heavy=spawnUnit('af_su_heavy',sov,3,4),hind=spawnUnit('af_su_hind',sov,3,3),b10=spawnUnit('af_mj_b10',muj,6,4);
  const skillState=JSON.stringify(campaignStrategyState),normalAttack=getEffectiveAtk(rpg,heavy),normalMove=getEffectiveMoveRange(rpg);map[4][4].terrain=2;
  assert.equal(getEffectiveAtk(rpg,heavy),Math.round(normalAttack*1.3));assert.equal(getEffectiveMoveRange(rpg),normalMove+1);assert.equal(hasAfghanMountainMobility(rpg),true);
  assert.equal(getNormalAttackDamage(heavy,rpg),Math.round(resistanceDamage(heavy,rpg)*.75));
  for(const y of [1,2,3])map[y][4].terrain=2;assert.ok(getReachableTiles(rpg).some(p=>p.x===4&&p.y===1),'mountain trail movement must use cost 1');
  map[4][4].terrain=12;assert.equal(getNormalAttackDamage(hind,rpg),resistanceDamage(hind,rpg),'stronger air cover must not multiply');
  map[4][4].terrain=8;assert.equal(getEffectiveAtk(rpg,heavy),normalAttack);assert.equal(getEffectiveMoveRange(rpg),normalMove);
  map[4][4].terrain=2;rpg.trapImmobilized=true;assert.equal(getEffectiveMoveRange(rpg),0);rpg.trapImmobilized=false;rpg.transportId=123;assert.equal(hasAfghanResistanceCover(rpg),false);rpg.transportId=null;
  map[4][6].terrain=2;assert.equal(getEffectiveMoveRange(b10),1);assert.equal(hasAfghanMountainMobility(b10),false);b10.hasMoved=true;assert.equal(canAttackTarget(b10,heavy),false);
  map[4][3].terrain=2;assert.equal(hasAfghanResistanceCover(heavy),false);assert.equal(JSON.stringify(campaignStrategyState),skillState,'passive cannot change skill state');
  gameMode='headquarters';assert.equal(hasAfghanResistanceCover(rpg),false);assert.equal(hasAfghanMountainMobility(rpg),false);
 }
}`,env);
vm.runInContext(`{
 gameMode='campaign';campaignId='soviet_afghan';campaignMission=2;campaignSide='people';playerFaction='nato';turn='player';turnNum=1;gameOver=false;units=[];unitIdCounter=0;map=Array.from({length:9},()=>Array.from({length:9},()=>({terrain:0})));
 const rpg=spawnUnit('af_mj_rpg','player',4,4),tank=spawnUnit('af_su_t62','enemy',3,4),plainAttack=getEffectiveAtk(rpg,tank),plainMove=getEffectiveMoveRange(rpg);map[4][4].terrain=2;campaignStrategyChoice={player:'af_graveyard_of_empires',enemy:null};campaignStrategyState={player:{},enemy:{}};
 assert.equal(useCampaignStrategy('af_graveyard_of_empires'),true);assert.equal(getEffectiveAtk(rpg,tank),Math.round(plainAttack*2));assert.equal(getEffectiveMoveRange(rpg),plainMove+2);assert.equal(getNormalAttackDamage(tank,rpg),resistanceDamage(tank,rpg));consumeAfghanFirstStrike(rpg,tank);assert.equal(getEffectiveAtk(rpg,tank),Math.round(plainAttack*1.3));turnNum=3;assert.equal(hasAfghanGraveyard(rpg),false);turnNum=7;assert.equal(canUseCampaignStrategy('af_graveyard_of_empires'),true);
}`,env);
console.log('PASS: fortifications and both-side mountain passive; no damage/first-strike/movement multiplication with Graveyard; six-turn cooldown retained; air cover, trap/cargo/B-10 and mode guards.');
