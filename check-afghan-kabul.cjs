const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const fixture=fs.readFileSync('check-korean-late-skills.cjs','utf8').split("vm.runInContext(fs.readFileSync('assets/expanded-campaign-maps.js'")[0];
eval(fixture.replace('const fs=require(\'fs\'),vm=require(\'vm\'),assert=require(\'assert/strict\');','').replace('const env=','var env='));
env.assert=assert;env.Image=class{set src(v){this.complete=false;}};
env.document.querySelector=()=>env.document.createElement('div');env.document.getElementById('campaignStatus').before=()=>{};
env.document.getElementById('afghanCampaign').prepend=()=>{};
vm.runInContext('render=()=>{};updateUI=()=>{};',env);
vm.runInContext(fs.readFileSync('assets/afghan-kabul-campaign.js','utf8'),env);
vm.runInContext(`{
 campaignId='soviet_afghan';campaignMission=1;gameMode='campaign';
 for(const side of ['nationalist','people']){
  campaignSide=side;playerFaction=side==='nationalist'?'soviet':'nato';configureBattlefieldSize(19,19);configureCampaignDeploymentZones();map=MAPS.afghan_kabul.data.map(row=>row.map(terrain=>({terrain})));units=[];unitIdCounter=0;gameOver=false;turn='player';turnNum=1;campaignTurnsElapsed=0;setupAfghanForces();
  assert.equal(units.length,23);const sov=afghanOwner('nationalist'),muj=afghanOwner('people');
  assert.ok(units.filter(u=>u.category==='air').every(u=>u.owner===sov));assert.equal(getCampaignRoster('people').includes('af_su_hind'),false);
  const keys=new Set();for(const u of units){assert.ok(getTerrainDefinition(map[u.y][u.x].terrain).passable);assert.ok(!keys.has(u.x+','+u.y));keys.add(u.x+','+u.y);}
  assert.equal(isUnitTypeAvailableToFaction('af_su_hind','soviet'),false);assert.equal(canAttackTarget(units.find(u=>u.type==='af_mj_light'),units.find(u=>u.category==='air')),false);assert.equal(canAttackTarget(units.find(u=>u.type==='af_mj_dshk'),units.find(u=>u.category==='air')),true);
  const attacker=units.find(u=>u.type==='af_su_hind'),target=units.find(u=>u.type==='af_mj_rpg');target.x=6;target.y=10;const protectedDamage=getNormalAttackDamage(attacker,target);map[10][6].terrain=0;const openDamage=getNormalAttackDamage(attacker,target);assert.ok(protectedDamage<openDamage*.7);map[10][6].terrain=12;
  assert.equal(checkVictory(),false);const lead=units.find(u=>u.type==='af_su_t62');lead.x=9;lead.y=16;
  for(const u of units.filter(u=>u.owner===muj&&u.category!=='structure')){u.x=1;u.y=17;}campaignTurnsElapsed=1;checkVictory();assert.equal(afghanProgress.held,1);checkVictory();assert.equal(afghanProgress.held,1);campaignTurnsElapsed=2;assert.equal(checkVictory(),true);assert.equal(afghanProgress.held,2);
 }
 gameOver=false;afghanProgress={held:0,lastRound:-1};campaignTurnsElapsed=18;for(const u of units)if(u.type==='af_su_t62'){u.x=8;u.y=2;}assert.equal(checkVictory(),true);assert.equal(afghanProgress.held,0);
 gameMode='headquarters';assert.equal(isUnitTypeAvailableToFaction('af_su_heavy','soviet'),false);
 gameMode='campaign';campaignMission=1;assert.ok(getCampaignRoster('nationalist').includes('af_su_mountain'));assert.ok(getCampaignRoster('nationalist').includes('af_su_conscript'));assert.ok(!getCampaignRoster('people').includes('af_mj_stinger'));
 assert.equal(canAttackTarget({type:'af_mj_stinger',category:'infantry'},{category:'air'}),false);
 campaignMission=4;assert.ok(getCampaignRoster('people').includes('af_mj_stinger'));assert.equal(canAttackTarget({type:'af_mj_stinger',category:'infantry'},{category:'air'}),true);assert.equal(canAttackTarget({type:'af_mj_stinger',category:'infantry'},{category:'tank'}),false);assert.equal(getEffectiveAtk({type:'af_mj_stinger'},{category:'infantry'}),0);
 assert.equal(hasAfghanMountainMobility({type:'af_su_mountain'}),true);gameMode='headquarters';assert.equal(hasAfghanMountainMobility({type:'af_su_mountain'}),false);
}`,env);
console.log('PASS: both sides deployment/rosters, no overlap or cliff spawns, one helicopter cap, infantry air restriction, DShK anti-air, rock air cover, 2-round capture/no duplicate checks, timeout and mode isolation');

vm.runInContext(fs.readFileSync('assets/afghan-resistance-and-fortifications.js','utf8'),env);
vm.runInContext(`{
 gameMode='campaign';campaignId='soviet_afghan';campaignMission=2;campaignSide='people';playerFaction='nato';turn='player';gameOver=false;turnNum=1;
 configureBattlefieldSize(19,19);selectedMap='afghan_kabul';map=MAPS.afghan_kabul.data.map(row=>row.map(terrain=>({terrain})));units=[];gold={player:300,enemy:300};
 assert.ok(getCampaignRoster('people',1).includes('af_mj_at_rifle'));assert.ok(getCampaignRoster('people',5).includes('af_mj_engineer'));assert.ok(getCampaignRoster('nationalist',2).includes('af_su_grenadiers'));assert.ok(UNITS.af_su_grenadiers.name.includes('AGS-17'));
 map[5][5].terrain=2;map[5][6].terrain=0;map[5][7].terrain=0;
 const eng=spawnUnit('af_mj_engineer','player',5,5),tank=spawnUnit('af_su_t62','enemy',7,5);
 const defense=getTileDefenseBonus(eng,5,5);assert.equal(performAfghanEngineerWork(eng.id,'fortify',5,5),true);assert.equal(gold.player,265);assert.equal(map[5][5].terrain,2);assert.equal(getTileDefenseBonus(eng,5,5),defense+20);assert.equal(performAfghanEngineerWork(eng.id,'mine',6,5),false);
 eng.hasMoved=false;eng.attacksUsed=0;eng.hasAttacked=false;
 assert.equal(performAfghanEngineerWork(eng.id,'mine',6,5),true);assert.equal(gold.player,240);assert.equal(getAfghanMineCount('player'),1);
 const hp=tank.hp;turn='enemy';const arrival=resolveVietnamMove(tank,6,5);assert.equal(arrival.x,6);assert.equal(tank.hp,hp-140);assert.equal(tank.hasMoved,true);assert.ok(tank.attacksUsed>0);assert.equal(getAfghanMineCount('player'),0);
 turn='player';eng.hasMoved=false;eng.attacksUsed=0;eng.hasAttacked=false;gold.player=0;assert.equal(performAfghanEngineerWork(eng.id,'mine',5,6),false);
 gold.player=100;map[6][5].afMine={owner:'enemy'};assert.equal(performAfghanEngineerWork(eng.id,'clear',5,6),true);assert.equal(map[6][5].afMine,undefined);
 const rifle=spawnUnit('af_mj_at_rifle','player',1,1);assert.ok(getEffectiveAtk(rifle,tank)>getEffectiveAtk(rifle,eng));assert.equal(canAttackTarget(rifle,{category:'air'}),false);
 gameMode='headquarters';eng.hasMoved=false;eng.attacksUsed=0;assert.equal(performAfghanEngineerWork(eng.id,'mine',5,6),false);
}`,env);
console.log('PASS: AGS-17 and Mujahideen rosters, engineer cost/action locks, mountain fortification defense, vehicle mine damage/consumption, clearing, insufficient funds and mode isolation');

vm.runInContext(`{
 gameMode='campaign';campaignId='soviet_afghan';campaignMission=2;campaignSide='people';turn='player';gameOver=false;units=[];gold={player:100,enemy:100};
 selectedMap='afghan_kabul';map=MAPS.afghan_kabul.data.map(row=>row.map(terrain=>({terrain})));configureBattlefieldSize(19,19);map[5][5].terrain=0;map[5][6].terrain=4;map[6][6].terrain=4;
 const eng=spawnUnit('af_mj_engineer','player',5,5);
 assert.equal(performAfghanEngineerWork(eng.id,'bridge',6,6),false,'Diagonal bridge must be rejected');assert.equal(gold.player,100);
 assert.equal(performAfghanEngineerWork(eng.id,'bridge',6,5),true);assert.equal(map[5][6].terrain,5);assert.equal(gold.player,40);assert.ok(eng.hasMoved&&eng.attacksUsed>0);
 eng.hasMoved=false;eng.attacksUsed=0;map[5][6].terrain=4;assert.equal(performAfghanEngineerWork(eng.id,'bridge',6,5),false,'Insufficient bridge funds');assert.equal(map[5][6].terrain,4);
 gold.player=100;eng.transportId=999;assert.equal(performAfghanEngineerWork(eng.id,'bridge',6,5),false,'Passengers cannot construct bridges');
}`,env);
console.log('PASS: adjacent river bridge construction, 60G payment, action consumption, diagonal/funds/transport rejection');
