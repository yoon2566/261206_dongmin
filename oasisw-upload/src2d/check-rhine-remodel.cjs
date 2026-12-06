const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync('check-campaign-art-remodel.cjs','utf8').split("console.log('PASS actual local script load order');")[0];
const prefix=source.replace("const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');",'').replace('const html=','var loadedHtml=').replace('html.matchAll','loadedHtml.matchAll').replaceAll("fs.readFileSync('cold-war-tank-game.html'","fs.readFileSync('cold-war-beta.html'");
eval(prefix);
let depth=0,ops=0;
env.modelPen=new Proxy({},{get(t,k){if(k.includes('Gradient'))return()=>({addColorStop(){}});return(...args)=>{if(k==='save')depth++;if(k==='restore')depth--;assert(depth>=0);for(const value of args)if(typeof value==='number')assert(Number.isFinite(value));ops++;};},set(){return true;}});
vm.runInContext(`gameMode='campaign';campaignId='europe_total_war';campaignMission=2;
for(const side of ['nationalist','people']){campaignSide=side;playerFaction=side==='nationalist'?'nato':'soviet';
 const roster=[...getCampaignRoster(side),...Object.keys(window.weserInitialForces.data),'hq'];
 for(const type of new Set(roster))for(const facing of ['up','right','down','left']){
  const u={...UNITS[type],type,owner:'player',facing,id:1},before=JSON.stringify(u);
  assert(unitModelRegistry.draw(modelPen,50,50,24,u),'missing model: '+type);
  assert.equal(JSON.stringify(u),before,'mutated unit: '+type);
 }
}
gameMode='campaign';campaignId='middle_east_1973';assert.equal(drawRhineRemodeledModel(modelPen,50,50,24,{...UNITS.shock,type:'shock',owner:'player',id:1}),false);
gameMode='headquarters';campaignId='europe_total_war';assert.equal(unitModelRegistry.draw(modelPen,50,50,24,{...UNITS.shock,type:'shock',owner:'player',id:1}),false);
const beforeIds=unitModelRegistry.ids();assert(beforeIds.includes('rhine-remodel'));
const originalInfantry=drawRhineInfantry;let remodelHits=0;
drawRhineInfantry=(...args)=>{remodelHits++;return originalInfantry(...args);};
gameMode='campaign';campaignId='europe_total_war';
drawRestoredCampaignModel(modelPen,50,50,24,{...UNITS.eu_nato_police,type:'eu_nato_police',owner:'player',id:-999});assert.equal(remodelHits,1,'direct caller bypassed new renderer');
gameMode='headquarters';campaignId=null;
const contextBefore=JSON.stringify([gameMode,campaignId,campaignMission,campaignSide,playerFaction]);
for(const type of ['eu_nato_police','eu_nato_citizen','eu_ddr_rifle'])drawRestoredCampaignModel(modelPen,50,50,24,{...UNITS[type],type,owner:'player',id:-999});
assert.equal(remodelHits,4,'general encyclopedia bypassed new renderer');
assert.equal(JSON.stringify([gameMode,campaignId,campaignMission,campaignSide,playerFaction]),contextBefore);
drawRhineInfantry=originalInfantry;
for(const type of ['eu_objective_camp','aux_uk_l118','eu_weser_post','eu_hu_mechanized'])for(const mode of ['headquarters','defense','campaign'])for(const facing of ['up','right','down','left'])for(const owner of ['player','enemy']){
 gameMode=mode;campaignId='europe_total_war';const u={...UNITS[type],type,owner,facing,id:1},before=JSON.stringify(u);
 assert(unitModelRegistry.draw(modelPen,50,50,24,u));assert.equal(JSON.stringify(u),before);
}
for(const facing of ['up','right','down','left']){
 const b10={...UNITS.af_mj_b10,type:'af_mj_b10',owner:'player',facing,id:1},before=JSON.stringify(UNITS.af_mj_b10);
 assert(unitModelRegistry.draw(modelPen,50,50,22,b10));assert.equal(JSON.stringify(UNITS.af_mj_b10),before);
 for(const mode of ['headquarters','defense','campaign'])for(const faction of ['nato','soviet']){
  gameMode=mode;playerFaction=faction;const beforeGun=JSON.stringify(UNITS.mortargun);
  assert(unitModelRegistry.draw(modelPen,50,50,18,{...UNITS.mortargun,type:'mortargun',owner:'player',facing,id:1}));
  assert.equal(JSON.stringify(UNITS.mortargun),beforeGun);
 }
}
gameMode='campaign';campaignId='europe_total_war';campaignSide='people';playerFaction='soviet';campaignMission=1;
assert(getCampaignRoster('people').includes('eu_wp_cavalry'));assert(!getCampaignRoster('nationalist').includes('eu_wp_cavalry'));
assert(isUnitTypeAvailableToFaction('eu_wp_cavalry','soviet'));assert(!isUnitTypeAvailableToFaction('eu_wp_cavalry','nato'));
initCampaignGame();turn='player';gold.player=9999;const cavalryCount=units.length;buyUnit('eu_wp_cavalry');assert.equal(units.length,cavalryCount+1);
const rider=units.at(-1);assert.equal(rider.type,'eu_wp_cavalry');assert.equal(UNITS.eu_wp_cavalry.move,5);
assert(!canAttackTarget(rider,{category:'air',owner:'enemy'}));assert(!canAttackTarget(rider,{category:'naval',owner:'enemy'}));
assert(collectCampaignArchiveUnits().some(e=>e.type==='eu_wp_cavalry'&&e.side==='people'));
gameMode='headquarters';assert(!isUnitTypeAvailableToFaction('eu_wp_cavalry','soviet'));
gameMode='campaign';campaignId='middle_east_1973';assert(!isUnitTypeAvailableToFaction('eu_wp_cavalry','soviet'));
for(const [type,d]of Object.entries(window.rhineRecoilless.data)){
 gameMode='campaign';campaignId='europe_total_war';campaignSide=d.side;campaignMission=1;playerFaction=d.side==='nationalist'?'nato':'soviet';
 assert(getCampaignRoster(d.side).includes(type));assert(!getCampaignRoster(d.side==='nationalist'?'people':'nationalist').includes(type));
 assert(isUnitTypeAvailableToFaction(type,playerFaction));assert(!isUnitTypeAvailableToFaction(type,playerFaction==='nato'?'soviet':'nato'));
 initCampaignGame();turn='player';gold.player=9999;const count=units.length;buyUnit(type);assert.equal(units.length,count+1);assert.equal(units.at(-1).type,type);
 const a={...UNITS[type],type,owner:'player',x:8,y:8},enemy={...UNITS.medium,type:'medium',owner:'enemy',x:9,y:8};
 assert(canAttackTarget(a,enemy));assert(!canAttackTarget(a,{...enemy,category:'air'}));assert(!canAttackTarget(a,{...enemy,category:'naval'}));
 assert(getEffectiveAtk(a,enemy)>getEffectiveAtk({...a,type:'shock',atk:30},enemy));
 assert(collectCampaignArchiveUnits().some(e=>e.type===type&&e.side===d.side));
 gameMode='headquarters';assert(!isUnitTypeAvailableToFaction(type,playerFaction));
 campaignId='middle_east_1973';gameMode='campaign';assert(!isUnitTypeAvailableToFaction(type,playerFaction));
}
`,env);
assert.equal(depth,0);console.log('PASS Rhine full rosters, initial formations and HQ in four directions, finite balanced Canvas and no unit mutation ('+ops+' operations)');
