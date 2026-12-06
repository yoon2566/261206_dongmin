const fs=require('fs'),vm=require('vm');
let harness=fs.readFileSync('check-nato-coalition.cjs','utf8');harness=harness.slice(0,harness.indexOf('env.Path2D'));
harness=harness.replace('prepend(){},replaceChildren()','prepend(){},before(){},after(){},replaceChildren()');
const extras=`
env.Path2D=class {constructor(){return new Proxy({}, {get:()=>()=>{}})}};
env.document.head=node();env.document.getElementById('skillPanel').after=()=>{};env.document.getElementById('unitInfo').before=()=>{};
const panel=node();env.document.querySelector=s=>s==='.buy-section'?panel:null;
for(const file of ['korean-campaign','tno-asia-units','campaign-strategies','unit-passive-traits','coalition-expansion','nato-coalition-units','warsaw-army-groups','auxiliary-support-units','coalition-aircraft','river-village-and-air-defense','artillery-model-upgrade'])vm.runInContext(fs.readFileSync('assets/'+file+'.js','utf8'),env);
vm.runInContext(\`{
 const context=document.createElement('canvas').getContext('2d');
 for(const profile of Object.values(CAMPAIGN_AA_PROFILES))for(const facing of ['up','right','down','left'])drawCampaignAirDefenseModel(context,60,60,24,facing,profile);
 for(const facing of ['up','right','down','left'])drawM41A3WalkerBulldog(context,60,60,24,facing);
 gameMode='campaign';campaignId='vietnam_war';campaignMission=5;
 const air={type:'mig21',category:'air',x:6,y:5,owner:'enemy'},inf={type:'militia',category:'infantry',x:6,y:5,owner:'enemy'};
 for(const [type,bonus,amount]of [['m42a1','stationary',10],['shilka','mobile',10],['m163','near',15],['zsu57','infantry',10]]){
  const u={...UNITS[type],type,owner:'player',x:5,y:5,hasMoved:bonus==='mobile'};const d=bonus==='infantry'?inf:air;
  if(getEffectiveAtk(u,d)!==campaignAAEffectiveAttack(u,d)+amount)throw Error('Campaign AA trait '+type);
  gameMode='headquarters';if(getEffectiveAtk(u,d)!==campaignAAEffectiveAttack(u,d))throw Error('Campaign AA bonus leaked');gameMode='campaign';
 }
 campaignId='new_order';campaignMission=1;if(getCampaignAirDefenseProfile({type:'m163'}).name!=='게파르트형 대공전차')throw Error('German AA identity');if(getCampaignAirDefenseProfile({type:'shilka'}).name!=='쿠겔블리츠형 대공전차')throw Error('German gun turret');
 campaignMission=3;if(getCampaignAirDefenseProfile({type:'m42a1'}).name!=='타이세이 대공전차')throw Error('Japanese AA identity');
 for(const mode of ['headquarters','defense','multiplayer'])for(const faction of ['nato','soviet']){
  gameMode=mode;playerFaction=faction;
  for(const [type,spec] of Object.entries(COLD_WAR_AIR_DEFENSE)){
   if(isUnitTypeAvailableToFaction(type,faction)!==(spec.coalition===faction))throw Error('Faction gate');
   if(spec.coalition===faction&&getPurchaseArmyGroup(type)!=='general')throw Error('Mixed army filter');
   const u={...UNITS[type],type,owner:'player'};
   if(!canAttackTarget(u,{type:'f4_phantom',category:'air'}))throw Error('AA cannot target jets');
   const atk=getEffectiveAtk(u,{category:'air',type:'f4_phantom',owner:'enemy'});
   if(atk!==spec.airAtk)throw Error('AA damage '+type+': '+atk);
   drawColdWarAirDefense(ctx,100,100,50,'up',type);
  }
 }
 for(const mode of ['headquarters','defense'])for(const faction of ['nato','soviet']){
  gameMode=mode;playerFaction=faction;selectedMap='river_village';defenseDifficulty='very_easy';selectedStrategicSkill=faction==='nato'?'intervention':'ura_assault';initGame();turn='player';gameOver=false;gold.player=5000;
  const type=Object.keys(COLD_WAR_AIR_DEFENSE).find(t=>COLD_WAR_AIR_DEFENSE[t].coalition===faction),n=units.length,g=gold.player;buyUnit(type);
  if(units.length!==n+1||units.at(-1).type!==type||gold.player!==g-UNITS[type].cost)throw Error('AA purchase failed');drawUnit(ctx,units.at(-1));
 }
 gameMode='campaign';for(const t of Object.keys(COLD_WAR_AIR_DEFENSE))if(isUnitTypeAvailableToFaction(t,'nato')||isUnitTypeAvailableToFaction(t,'soviet'))throw Error('Campaign gate');
 for(const side of ['nationalist','people']){
  gameMode='campaign';campaignId='vietnam_war';campaignMission=3;selectedMap=VIETNAM_WAR_MISSION_MAPS[3];campaignSide=side;playerFaction=side==='nationalist'?'nato':'soviet';initCampaignGame();
  if(selectedMap!=='vietnam3_river_village'||isVietnamBoardingMission()||isVietnamShipboardBattle())throw Error('Old deck logic active');
  if(units.some(u=>!getTerrainDefinition(map[u.y][u.x].terrain).passable))throw Error('Spawn in water');
  if(units.some(u=>u.type==='coastal_boat'))throw Error('Boarding boats remained');
  if(units.find(u=>u.type==='hq').y!==13)throw Error('HQ on river');
  if(!getDeployTiles('player').length||!getDeployTiles('enemy').length)throw Error('No deployment');
  const q=[{x:7,y:1}],seen=new Set(['7,1']);while(q.length){const a=q.shift();for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){const x=a.x+dx,y=a.y+dy,k=x+','+y;if(inBounds(x,y)&&!seen.has(k)&&getTerrainDefinition(map[y][x].terrain).passable){seen.add(k);q.push({x,y});}}}if(!seen.has('7,13'))throw Error('No land route to objective');
  turn='enemy';gold.enemy=1000;executeAI();render();
 }
 for(const spec of TRANSPORT_HELICOPTER_PLANS)if(UNITS[spec.id])throw Error('Unfinished transport on sale');
 gameMode='headquarters';campaignId='';playerFaction='nato';for(const type of ['howitzer','mortargun','m109','gvozdika','m270','bm27','aa_gun','aux_uk_l118','aux_cs_dana','aux_pl_2s1'])for(const owner of ['player','enemy'])drawUpgradedArtillery(ctx,100,100,50,'up',{...UNITS[type],type,owner});
}\`,env);
console.log('PASS: AA factions/modes/mixed filter/jet targets/damage/models; both river mission sides, passable spawns, ground routes, deployment and AI; artillery render branches; planned helicopters unavailable');
`;
new Function('require',harness+extras)(require);
