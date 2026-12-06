const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const fixture=fs.readFileSync('check-korean-late-skills.cjs','utf8').split("vm.runInContext(fs.readFileSync('assets/expanded-campaign-maps.js'")[0];
eval(fixture.replace('const fs=require(\'fs\'),vm=require(\'vm\'),assert=require(\'assert/strict\');','').replace('const env=','var env='));
env.location={search:''};env.URLSearchParams=URLSearchParams;
env.assert=assert;env.Path2D=class{constructor(){return new Proxy(this,{get:()=>()=>{}});}};env.document.querySelector=()=>env.document.createElement('div');
const create=env.document.createElement;env.document.createElement=()=>Object.assign(create(),{after(){}});
vm.runInContext('render=()=>{};updateUI=()=>{};',env);
for(const file of ['coalition-expansion','nato-coalition-units','warsaw-army-groups','auxiliary-support-units','coalition-aircraft','coalition-national-models','nato-infantry-and-polish-truck','formations-and-wreckage','army-selection','urban-rework','mountain-rework','skirmish-infantry-data','skirmish-infantry-expansion'])vm.runInContext(fs.readFileSync('assets/'+file+'.js','utf8'),env);
for(const file of ['artillery-model-upgrade','soviet-d30-artillery','romanian-royal-guard-model'])vm.runInContext(fs.readFileSync('assets/'+file+'.js','utf8'),env);
vm.runInContext(`{
 render=()=>{};updateUI=()=>{};let purchases=0;
 for(const mode of ['headquarters','defense'])for(const faction of ['nato','soviet'])for(const army of ['national','general']){
  gameMode=mode;playerFaction=faction;selectedBattleArmy=army;enemyBattleArmy=army;turn='player';turnNum=1;gameOver=false;selectedMap='original';defenseDifficulty='very_easy';configureBattlefieldSize(mode==='defense'?25:15);map=Array.from({length:GRID_HEIGHT},()=>Array.from({length:GRID_WIDTH},()=>({terrain:0})));units=[];battlefieldWrecks=[];
  const types=Object.keys(UNITS).filter(t=>t!=='dux'&&UNITS[t].category!=='structure'&&isUnitTypeAvailableToFaction(t,faction));assert.ok(types.length>10);
  for(const type of types){
   units=[];unitIdCounter=0;actionMode=null;gold={player:10000,enemy:10000};spawnUnit('hq','player',DEPLOY_ZONE.player.x1,DEPLOY_ZONE.player.y1);const n=units.length,cost=getUnitPurchaseCost(type,'player');buyUnit(type);
   if(['airborne','airborne_tank'].includes(type)){assert.equal(units.length,n);assert.equal(gold.player,10000);assert.ok(validAirborneTiles.length);performAirborneDeployment(validAirborneTiles[0].x,validAirborneTiles[0].y);}
   assert.equal(units.length,n+1,mode+'/'+faction+'/'+army+'/'+type+' placement');assert.equal(units.at(-1).type,type);assert.equal(gold.player,10000-cost,type+' price');assert.equal(units.at(-1).purchaseCost,cost);assert.ok(inBounds(units.at(-1).x,units.at(-1).y));assert.equal(new Set(units.map(u=>u.x+','+u.y)).size,units.length);
   units=[];gold.player=0;buyUnit(type);assert.equal(units.length,0,type+' insufficient funds');assert.equal(gold.player,0);purchases++;
  }
  units=[];gold.player=10000;actionMode=null;for(const t of getDeployTiles('player'))spawnUnit('shock','player',t.x,t.y);const full=units.length;buyUnit(types.find(t=>!['airborne','airborne_tank'].includes(t)));assert.equal(units.length,full);assert.equal(gold.player,10000);
  units=[];battlefieldWrecks=[];const z=DEPLOY_ZONE.player;map[z.y1][z.x1].terrain=4;assert.ok(!getDeployTiles('player').some(t=>t.x===z.x1&&t.y===z.y1),'Water is offered for ground deployment');map[z.y1][z.x1].terrain=0;
  for(const type of types){units=[];gold.player=10000;turn='enemy';const before=gold.player;buyUnit(type);assert.equal(units.length,0);assert.equal(gold.player,before);}turn='player';
  for(const type of Object.keys(UNITS).filter(t=>t!=='dux'&&UNITS[t].category!=='structure'&&!isUnitTypeAvailableToFaction(t,faction))){units=[];gold.player=10000;buyUnit(type);assert.equal(units.length,0,type+' forbidden roster');assert.equal(gold.player,10000);}
 }
 gameMode='headquarters';playerFaction='nato';selectedBattleArmy='national';turn='player';gameOver=false;selectedMap='mountain';configureBattlefieldSize(15);map=Array.from({length:15},()=>Array.from({length:15},()=>({terrain:4})));map[7][7].terrain=0;units=[];battlefieldWrecks=[];gold.player=1000;actionMode=null;buyUnit('airborne');assert.equal(validAirborneTiles.length,1);assert.equal(validAirborneTiles[0].x,7);assert.equal(validAirborneTiles[0].y,7);
 map[7][7].terrain=11;performAirborneDeployment(7,7);assert.equal(units.length,0);assert.equal(gold.player,1000);
 map[7][7].terrain=0;battlefieldWrecks=[{x:7,y:7}];performAirborneDeployment(7,7);assert.equal(units.length,0);assert.equal(gold.player,1000);
 battlefieldWrecks=[];turn='enemy';performAirborneDeployment(7,7);assert.equal(units.length,0);turn='player';gameOver=true;performAirborneDeployment(7,7);assert.equal(units.length,0);gameOver=false;gold.player=0;performAirborneDeployment(7,7);assert.equal(units.length,0);assert.equal(gold.player,0);
 let starts=0;
 for(const mode of ['headquarters','defense'])for(const faction of ['nato','soviet'])for(const army of ['national','general'])for(const mapId of ['original','urban','mountain']){
  gameMode=mode;playerFaction=faction;selectedBattleArmy=army;enemyBattleArmy=army;selectedMap=mapId;defenseDifficulty='very_easy';selectedStrategicSkill=null;initGame();
  const positions=new Set();for(const u of units.filter(u=>u.hp>0&&!u.transportId)){assert.ok(inBounds(u.x,u.y));assert.ok(!positions.has(u.x+','+u.y),'Initial overlapping units');positions.add(u.x+','+u.y);if(u.category!=='air')assert.notEqual(getTerrainDefinition(map[u.y][u.x].terrain).passable,false,'Initial unit on impassable terrain');}
  for(const tile of getDeployTiles('player'))assert.ok(isGroundDeploymentTile(tile.x,tile.y));starts++;
 }
 gameMode='headquarters';let modelCount=0;const context=document.getElementById('canvas').getContext('2d');
 for(const faction of ['nato','soviet']){playerFaction=faction;selectedBattleArmy='general';enemyBattleArmy='general';for(const type of Object.keys(UNITS).filter(t=>isUnitTypeAvailableToFaction(t,faction)&&getPurchaseArmyGroup(t)==='general')){
  assert.ok(isGeneralArmyModel(type),'Mixed army model coverage: '+type);const d=UNITS[type];for(const face of ['up','right','down','left'])drawGeneralArmyModel(context,100,100,24,face,{...d,type,owner:'player',id:-999,hp:d.hp,maxHp:d.hp});modelCount++;
 }}
 for(const faction of ['nato','soviet'])for(const style of ['modern','china','korea','vietnam','afghan'])drawWorkbenchHeadquarters(context,100,100,24,faction,style);
 for(const campaign of ['chinese_civil_war','korean_war','vietnam_war','soviet_afghan','slovak_spring','new_order'])for(const health of [300,150,60]){
  gameMode='campaign';campaignId=campaign;campaignSide='nationalist';campaignMission=campaign==='vietnam_war'?3:1;playerFaction='nato';const hq={type:'hq',owner:'player',hp:health,maxHp:300};
  drawChineseCampaignHeadquarters(context,100,100,24,'nationalist');drawChineseCampaignHeadquarters(context,100,100,24,'people');drawCommandPostCondition(context,hq,100,100,24);
  if(campaign==='vietnam_war')drawShipBridgeCommandCenter(context,100,100,24,hq);if(campaign==='slovak_spring')drawCzechoslovakBroadcastHeadquarters(context,100,100,24,hq);
 }
 gameMode='headquarters';campaignId=null;const labels=[],wingFlags=[],previousFlag=drawAircraftWingFlag,markedContext=new Proxy(context,{get(target,key){if(key==='fillText')return text=>labels.push(String(text));return target[key];}});
 drawAircraftWingFlag=function(...args){wingFlags.push({x:args[1],country:args[5]});return previousFlag(...args);};
 for(const facing of ['up','right','down','left']){
  drawAttackHelicopter(markedContext,100,100,24,{},'nato',facing);drawAttackHelicopter(markedContext,100,100,24,{},'soviet',facing);for(const type of ['uh1c','ah1g'])drawVietnamHelicopter(markedContext,100,100,24,facing,type);
  for(const type of ['f86f','j5'])draw1950sJetFighter(markedContext,100,100,24,facing,type);for(const type of ['f4_phantom','mig21','b52','il28'])drawVietnamEraAircraft(markedContext,100,100,24,facing,type);
  for(const type of Object.keys(COALITION_AIRCRAFT))drawCoalitionAircraft(markedContext,100,100,24,facing,type);
  for(const type of ['tno_speer_ho229','tno_speer_ar234','tno_bormann_me262','tno_bormann_me264'])drawTnoGermanAircraft(markedContext,100,100,24,facing,type);
 }
 drawAircraftWingFlag=previousFlag;assert.equal(labels.length,0,'Aircraft model names must not be drawn');assert.equal(wingFlags.length,160);assert.equal(wingFlags.filter(f=>f.x<0).length,80);for(const country of ['usa','ussr','china','poland','romania','czechoslovakia','france','uk','west_germany','tno_germany'])assert.ok(wingFlags.some(f=>f.country===country),country+' wing flag missing');
 gameMode='campaign';campaignId='new_order';campaignMission=3;assert.equal(getAircraftPaintCountry('f86f'),'japan');assert.equal(getAircraftPaintCountry('j5'),'china');campaignId='vietnam_war';assert.equal(getAircraftPaintCountry('mig21'),'vietnam');
 console.log('PASS: '+purchases+' purchases and '+starts+' real starts; '+modelCount+' mixed army models; 20 aircraft/helicopter variants in four directions, 160 wing flags and no model labels; country mapping, headquarters and deployment guards');
}`,env);

vm.runInContext(`{
 for(const type of ['coastal_boat','river_battleship']){
  for(const mode of ['headquarters','defense','campaign']){gameMode=mode;campaignId='vietnam_war';campaignMission=3;assert.equal(isUnitTypeAvailableToFaction(type,'nato'),false);assert.equal(isUnitTypeAvailableToFaction(type,'soviet'),false);assert.equal(isEncyclopediaFactionUnit(type,'nato'),false);const count=units.length;assert.equal(spawnUnit(type,'player',0,0),null);assert.equal(units.length,count);}
 }
 let depth=0;const aaContext=new Proxy(document.createElement('canvas').getContext('2d'),{get(target,key){if(key==='save')return ()=>{depth++;};if(key==='restore')return ()=>{depth--;assert.ok(depth>=0);};if(['fillRect','lineTo','moveTo','ellipse','translate','scale','rotate'].includes(key))return (...args)=>{assert.ok(args.every(Number.isFinite));};return target[key];},set(target,key,value){target[key]=value;return true;}});
 for(const facing of ['up','right','down','left']){drawM163VADS(aaContext,60,60,24,null,facing);drawZSU234Shilka(aaContext,60,60,24,null,facing);drawVintageVietnamAA(aaContext,60,60,24,facing);for(const type of ['m42a1','zsu57'])draw1950sCampaignAntiAir(aaContext,60,60,24,facing,type);assert.equal(depth,0);}
}`,env);
console.log('PASS: ships blocked from purchase/spawn/catalog; five rebuilt tracked AA models in four directions');
