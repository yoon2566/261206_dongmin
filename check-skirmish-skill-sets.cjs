const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const fixture=fs.readFileSync('check-korean-late-skills.cjs','utf8').split("vm.runInContext(fs.readFileSync('assets/expanded-campaign-maps.js'")[0];
// Use the game's real inline logic and the existing canvas/DOM fixture.
eval(fixture.replace('const fs=require(\'fs\'),vm=require(\'vm\'),assert=require(\'assert/strict\');','').replace('const env=','var env='));
vm.runInContext('render=()=>{}; updateUI=()=>{};',env);
vm.runInContext(fs.readFileSync('assets/skirmish-skill-sets.js','utf8'),env);
env.assert=assert;
vm.runInContext(`{
 gameMode='headquarters';playerFaction='nato';turn='player';turnNum=1;gameOver=false;
 assert.equal(Object.keys(SKIRMISH_EXTRA_SKILLS).length,10);
 for(const s of Object.values(SKIRMISH_EXTRA_SKILLS))assert.ok(s.cooldown>=3);
 let deployed=[];getDeployTiles=()=>[];spawnUnit=(type,owner,x,y,extra={})=>deployed.push({type,owner,x,y,...extra});
 selectedStrategicSkill='french_recon';strategicSkillNextReady=1;
 useStrategicSkill();assert.equal(strategicSkillNextReady,1);assert.equal(deployed.length,0);
 getDeployTiles=()=>[{x:1,y:1},{x:2,y:1},{x:3,y:1}];
 useStrategicSkill();assert.equal(deployed.length,2);assert.equal(strategicSkillNextReady,6);assert.ok(deployed.every(u=>u.hasMoved&&u.hasAttacked&&u.attacksUsed>0&&u.purchaseCost===0));
 useStrategicSkill();assert.equal(deployed.length,2);
 for(const [id,type,count] of [['rok_special_deployment','rok_sf',1],['spetsnaz_deployment','spetsnaz',1]]){
  playerFaction=SKIRMISH_EXTRA_SKILLS[id].faction;
  deployed=[];selectedStrategicSkill=id;strategicSkillNextReady=1;useStrategicSkill();
  assert.equal(deployed.length,count);assert.ok(deployed.every(u=>u.type===type&&u.owner==='player'));assert.equal(strategicSkillNextReady,1+SKIRMISH_EXTRA_SKILLS[id].cooldown);
 }
 units=[{owner:'player',category:'infantry',hp:10,maxHp:100},{owner:'player',category:'tank',hp:10,maxHp:100},{owner:'enemy',category:'infantry',hp:10,maxHp:100}];
 playerFaction='nato';selectedStrategicSkill='british_medical';strategicSkillNextReady=1;useStrategicSkill();
 assert.equal(units[0].hp,55);assert.equal(units[1].hp,10);assert.equal(units[2].hp,10);
 units[0].hp=100;strategicSkillNextReady=1;useStrategicSkill();assert.equal(strategicSkillNextReady,1);
 selectedStrategicSkill='german_repair';useStrategicSkill();assert.equal(units[1].hp,70);
 playerFaction='soviet';selectedStrategicSkill='warsaw_supply';strategicSkillNextReady=1;gold.player=0;useStrategicSkill();assert.equal(gold.player,250);assert.equal(strategicSkillNextReady,6);
 playerFaction='nato';turn='enemy';turnNum=5;enemySecretSkill='polish_reserves';enemySecretReady=1;enemySecretRevealed=false;deployed=[];
 assert.equal(useAIDefenseFactionSkill(),true);assert.equal(deployed.length,3);assert.equal(enemySecretRevealed,true);assert.equal(enemySecretReady,9);
 assert.equal(useAIDefenseFactionSkill(),false);assert.equal(useAIMarineReinforcement(),false);
 for(const mode of ['headquarters','defense'])for(const faction of ['nato','soviet']){gameMode=mode;assert.equal(isUnitTypeAvailableToFaction('ox_cart',faction),false);}
 gameMode='headquarters';turn='player';turnNum=1;gameOver=false;playerFaction='nato';gold.player=0;selectedStrategicSkill='intervention';strategicSkillNextReady=1;useStrategicSkill();assert.equal(gold.player,240);assert.equal(strategicSkillNextReady,5);useStrategicSkill();assert.equal(gold.player,240);
 playerFaction='soviet';selectedStrategicSkill='china_intervention';strategicSkillNextReady=1;gold.player=0;useStrategicSkill();assert.equal(gold.player,300);assert.equal(strategicSkillNextReady,6);
 selectedStrategicSkill='iron_mass';strategicSkillNextReady=1;units=Array.from({length:6},()=>({owner:'player',hp:1,skirmishSkillSource:'iron_mass'}));deployed=[];useStrategicSkill();assert.equal(deployed.length,0);assert.equal(strategicSkillNextReady,1);units.pop();useStrategicSkill();assert.equal(deployed.length,1);assert.equal(strategicSkillNextReady,6);assert.ok(deployed[0].hasMoved&&deployed[0].skirmishSkillSource==='iron_mass');
 playerFaction='nato';units=Array.from({length:8},(_,id)=>({id,owner:'player',category:'infantry',hp:10+id,maxHp:100}));const oldHealth=units.map(u=>u.hp);selectedStrategicSkill='british_medical';strategicSkillNextReady=1;useStrategicSkill();assert.equal(units.filter((u,i)=>u.hp>oldHealth[i]).length,4);assert.equal(units[0].hp,55);assert.equal(units[7].hp,17);
}`,env);
for(const image of vm.runInContext('Object.values(SKIRMISH_EXTRA_SKILLS).map(s=>s.image)',env))assert.ok(fs.existsSync('assets/'+image),image);
env.document.getElementById('skillPanel').after=()=>{};
vm.runInContext(fs.readFileSync('assets/campaign-strategies.js','utf8'),env);
vm.runInContext(`{
 gameMode='campaign';campaignId='new_order';campaignMission=1;campaignSide='people';playerFaction='soviet';gameOver=false;spawnUnit=(type,owner,x,y,extra={})=>{const u={...UNITS[type],id:units.length+1,type,owner,x,y,...extra};units.push(u);return u;};
 for(const owner of ['player','enemy']){units=[];turn=owner;turnNum=1;campaignStrategyState={player:{},enemy:{}};const skill=getCampaignStrategies(owner).find(s=>s.kind==='summon');campaignStrategyChoice[owner]=skill.id;
  for(let i=0;i<6/skill.count;i++){turnNum=1+i*skill.cooldown;assert.equal(useCampaignStrategy(skill.id,owner,owner==='enemy'),true);}assert.equal(units.length,6);assert.ok(units.every(u=>u.hasMoved&&u.hasAttacked&&u.attacksUsed>0&&u.purchaseCost===0));turnNum+=skill.cooldown;const ready=campaignStrategyState[owner][skill.id].ready;assert.equal(useCampaignStrategy(skill.id,owner,owner==='enemy'),false);assert.equal(campaignStrategyState[owner][skill.id].ready,ready);units.slice(0,skill.count).forEach(u=>u.hp=0);assert.equal(useCampaignStrategy(skill.id,owner,owner==='enemy'),true);
 }
 campaignSide='nationalist';playerFaction='nato';turn='player';turnNum=1;campaignStrategyState={player:{},enemy:{}};units=Array.from({length:8},(_,id)=>({id,owner:'player',category:'infantry',hp:10+id,maxHp:100}));const skill=getCampaignStrategies().find(s=>s.kind==='heal');campaignStrategyChoice.player=skill.id;assert.equal(useCampaignStrategy(skill.id),true);assert.equal(units.filter((u,i)=>u.hp>10+i).length,4);
}`,env);
console.log('PASS: skirmish legacy/extra funding and cooldowns, reinforcement action lock/cap/no-op, bounded healing; campaign six-unit cap and replacements for player/AI, four-patient healing; mode and image guards');
