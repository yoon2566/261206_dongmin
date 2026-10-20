const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const fixture=fs.readFileSync('check-korean-late-skills.cjs','utf8').split("vm.runInContext(fs.readFileSync('assets/expanded-campaign-maps.js'")[0];
eval(fixture.replace('const fs=require(\'fs\'),vm=require(\'vm\'),assert=require(\'assert/strict\');','').replace('const env=','var env='));
env.assert=assert;const create=env.document.createElement;env.document.createElement=()=>Object.assign(create(),{append(){},after(){},close(){},showModal(){}});env.document.querySelector=()=>env.document.createElement('div');env.document.getElementById('skillPanel').after=()=>{};
vm.runInContext('render=()=>{};updateUI=()=>{};',env);
for(const file of ['korean-campaign','campaign-strategies','afghan-kabul-campaign','encyclopedia','afghan-soviet-strategies','battle-periodic-events'])vm.runInContext(fs.readFileSync('assets/'+file+'.js','utf8'),env);
vm.runInContext(`{
 render=()=>{};updateUI=()=>{};updateCampaignStrategyPanel=()=>{};
 gameMode='campaign';campaignId='soviet_afghan';campaignSide='nationalist';campaignMission=1;playerFaction='soviet';turn='player';turnNum=1;gameOver=false;configureBattlefieldSize(19,19);map=MAPS.afghan_kabul.data.map(row=>row.map(terrain=>({terrain})));units=[];unitIdCounter=0;configureCampaignDeploymentZones();setupAfghanForces();
 campaignStrategyChoice={player:'af_partial_mobilization',enemy:null};campaignStrategyState={player:{},enemy:{}};
 const before=units.length,g=gold.player;assert.equal(useCampaignStrategy('af_partial_mobilization'),true);assert.equal(units.length,before+3);assert.equal(gold.player,g);assert.ok(units.slice(-3).every(u=>u.type==='af_su_conscript'&&u.hasMoved&&u.attacksUsed>0));assert.equal(useCampaignStrategy('af_partial_mobilization'),false);
 turnNum=6;assert.equal(canUseCampaignStrategy('af_partial_mobilization'),true);const deploy=getDeployTiles;getDeployTiles=()=>[];assert.equal(useCampaignStrategy('af_partial_mobilization'),false);getDeployTiles=deploy;
 assert.equal(useCampaignStrategy('af_second_great_game'),false);campaignStrategyChoice.player='af_second_great_game';
 const a=units.find(u=>u.type==='af_su_heavy'),d=units.find(u=>u.type==='af_mj_light'),air=units.find(u=>u.category==='air'),attack=getEffectiveAtk(a,d),airAttack=getEffectiveAtk(air,d),damage=getNormalAttackDamage(d,a),fund=gold.player;
 assert.equal(useCampaignStrategy('af_second_great_game'),true);assert.equal(gold.player,fund+200);assert.equal(getEffectiveAtk(a,d),Math.round(attack*1.2));assert.equal(getEffectiveAtk(air,d),airAttack);assert.equal(getNormalAttackDamage(d,a),Math.max(1,Math.round(damage*.8)));assert.equal(useCampaignStrategy('af_second_great_game'),false);turnNum=8;assert.equal(getEffectiveAtk(a,d),attack);
 const entries=collectEncyclopediaSkills().filter(e=>e.campaign==='soviet_afghan');assert.equal(entries.length,4);assert.ok(entries.every(e=>e.missions.length===1&&e.missions[0]===1));
 for(const type of Object.keys(AFGHAN_UNITS)){assert.equal(isEncyclopediaFactionUnit(type,'nato'),type.startsWith('af_mj_'));assert.equal(isEncyclopediaFactionUnit(type,'soviet'),type.startsWith('af_su_'));}assert.equal(campaignId,'soviet_afghan');
 campaignSide='people';playerFaction='nato';turn='player';turnNum=1;campaignMission=1;campaignTurnsElapsed=0;gameOver=false;units=[];unitIdCounter=0;configureCampaignDeploymentZones();setupAfghanForces();campaignStrategyState={player:{},enemy:{}};campaignStrategyChoice={player:'af_covert_us_aid',enemy:'af_partial_mobilization'};
 const aidGold=gold.player,aidCount=units.length;assert.equal(useCampaignStrategy('af_covert_us_aid'),true);assert.equal(gold.player,aidGold+200);assert.equal(units.length,aidCount+2);assert.ok(units.slice(-2).every(u=>u.afCovertSupport&&u.hasMoved&&u.attacksUsed>0));assert.equal(units.at(-1).type,'af_mj_dshk');assert.ok(getUnitSellBlockReason(units.at(-1)));turnNum=6;assert.equal(useCampaignStrategy('af_covert_us_aid'),true);turnNum=11;assert.equal(useCampaignStrategy('af_covert_us_aid'),false);
 campaignStrategyChoice.player='af_graveyard_of_empires';turnNum=1;const raider=units.find(u=>u.type==='af_mj_light');raider.x=6;raider.y=5;map[5][6].terrain=2;const victim=units.find(u=>u.type==='af_su_heavy'),vehicle=units.find(u=>u.type==='af_su_t62'),oldAtk=getEffectiveAtk(raider,victim),oldMove=getEffectiveMoveRange(raider);assert.equal(useCampaignStrategy('af_graveyard_of_empires'),true);assert.equal(getEffectiveAtk(raider,victim),Math.round(oldAtk*1.7));assert.equal(getEffectiveMoveRange(raider),oldMove+2);assert.equal(useCampaignStrategy('af_graveyard_of_empires'),false);consumeAfghanFirstStrike(raider,victim);assert.equal(getEffectiveAtk(raider,victim),oldAtk);assert.ok(hasAfghanGraveyard(raider));map[5][6].terrain=0;assert.equal(hasAfghanGraveyard(raider),false);map[5][6].terrain=2;turnNum=3;assert.equal(hasAfghanGraveyard(raider),false);
 turnNum=6;assert.equal(canUseCampaignStrategy('af_graveyard_of_empires'),false);turnNum=7;assert.equal(canUseCampaignStrategy('af_graveyard_of_empires'),true);assert.equal(useCampaignStrategy('af_graveyard_of_empires'),true);assert.equal(raider.afFirstStrikeUsed,false);assert.equal(getEffectiveAtk(raider,victim),Math.round(oldAtk*1.7));assert.equal(campaignStrategyState.player.af_graveyard_of_empires.ready,13);turnNum=9;assert.equal(hasAfghanGraveyard(raider),false);assert.equal(canUseCampaignStrategy('af_graveyard_of_empires'),false);turnNum=13;assert.equal(useCampaignStrategy('af_graveyard_of_empires'),true);
 assert.match(strategyDescription(AFGHAN_MUJAHIDEEN_STRATEGIES.find(s=>s.id==='af_graveyard_of_empires')),/6턴마다/);
 for(const mode of ['headquarters','defense']){
  gameMode=mode;turn='player';gameOver=false;gold={player:0,enemy:0};battlePeriodicState={lastRound:0,lastId:null,history:[]};Math.random=()=>0;
  assert.equal(processBattlePeriodicEvent(4),false);assert.equal(processBattlePeriodicEvent(5),true);assert.equal(gold.player,150);assert.equal(gold.enemy,150);assert.equal(processBattlePeriodicEvent(5),false);assert.equal(processBattlePeriodicEvent(10),true);assert.notEqual(battlePeriodicState.history[0].id,battlePeriodicState.history[1].id);assert.equal(battlePeriodicState.history.length,2);
  units=[];for(const owner of ['player','enemy'])for(let i=0;i<5;i++)units.push({id:units.length+1,owner,category:'infantry',type:'shock',hp:50,maxHp:100});BATTLE_PERIODIC_EVENTS.find(e=>e.id==='medicine').apply('player');assert.equal(units.filter(u=>u.owner==='player'&&u.hp===75).length,3);assert.ok(units.filter(u=>u.owner==='enemy').every(u=>u.hp===50));
  units=[{owner:'player',category:'tank',type:'medium',hp:99,maxHp:100},{owner:'player',category:'air',type:'hind',hp:50,maxHp:100},{owner:'player',category:'tank',type:'medium',hp:0,maxHp:100}];BATTLE_PERIODIC_EVENTS.find(e=>e.id==='repairs').apply('player');assert.equal(units[0].hp,100);assert.equal(units[1].hp,50);assert.equal(units[2].hp,0);
 }
 gameMode='campaign';assert.equal(processBattlePeriodicEvent(15),false);gameMode='multiplayer';assert.equal(processBattlePeriodicEvent(15),false);gameMode='headquarters';gameOver=true;assert.equal(processBattlePeriodicEvent(15),false);
}`,env);
env.modelContext=env.document.createElement('canvas').getContext('2d');
vm.runInContext(fs.readFileSync('assets/afghan-topdown-armor.js','utf8'),env);
vm.runInContext(`for(const type of Object.keys(UNITS).filter(type=>type.startsWith('af_')&&(UNITS[type].category==='infantry'||type==='af_su_t62'||type==='af_su_bmp1'))){for(const facing of ['up','right','down','left'])drawAfghanUnit(modelContext,50,50,24,{id:1,type,category:UNITS[type].category,facing});}`,env);
vm.runInContext(`{
 gameMode='campaign';campaignId=AFGHAN_ID;campaignSide='people';campaignMission=1;playerFaction='nato';turn='player';gameOver=false;units=[];unitIdCounter=0;configureBattlefieldSize(19,19);map=MAPS.afghan_kabul.data.map(row=>row.map(terrain=>({terrain})));setupAfghanForces();
 const jeep=units.find(u=>u.type==='af_mj_tow_jeep'),gun=units.find(u=>u.type==='af_mj_dshk'),inf=units.find(u=>u.type==='af_mj_light');
 assert.ok(getCampaignRoster('people').includes(jeep.type));assert.ok(!getCampaignRoster('nationalist').includes(jeep.type));assert.equal(getTransportCapacity(jeep),1);assert.equal(canTransportCarry(jeep,inf),true);assert.ok(getAdjacentAvailableTransports(gun).includes(jeep));
 boardTransport(gun,jeep);assert.equal(gun.transportId,jeep.id);assert.ok(gun.hasMoved&&gun.attacksUsed>0);assert.equal(getTransportCargo(jeep).length,1);assert.ok(!getAdjacentAvailableTransports(units.find(u=>u.type==='af_mj_dshk'&&u.id!==gun.id)).includes(jeep));
 moveUnit(jeep,9,12);assert.equal(gun.x,9);assert.equal(gun.y,12);const tile=getDisembarkTiles(jeep)[0];assert.ok(tile);disembarkTransport(jeep,gun,tile.x,tile.y);assert.equal(gun.transportId,null);assert.ok(gun.hasMoved&&gun.attacksUsed>0);assert.equal(getTransportCargo(jeep).length,0);
 inf.x=jeep.x-1;inf.y=jeep.y;inf.hasMoved=false;inf.attacksUsed=0;jeep.hasMoved=false;assert.ok(getAdjacentAvailableTransports(inf).includes(jeep));boardTransport(inf,jeep);assert.equal(inf.transportId,jeep.id);assert.ok(inf.hasMoved&&inf.attacksUsed>0);assert.equal(canTransportCarry(jeep,{id:-10,owner:'enemy',category:'infantry'}),false);assert.equal(canTransportCarry(jeep,{id:-11,owner:jeep.owner,category:'tank'}),false);
 moveUnit(jeep,10,12);assert.equal(inf.x,10);assert.equal(inf.y,12);const drop=getDisembarkTiles(jeep)[0];disembarkTransport(jeep,inf,drop.x,drop.y);assert.equal(inf.transportId,null);assert.ok(inf.hasMoved&&inf.attacksUsed>0);assert.equal(getTransportCargo(jeep).length,0);
 for(const facing of ['up','right','down','left'])drawAfghanUnit(modelContext,50,50,24,{...jeep,facing});
 gameMode='headquarters';assert.equal(isUnitTypeAvailableToFaction(jeep.type,'nato'),false);
}`,env);
vm.runInContext(`{
 gameMode='campaign';campaignId='soviet_afghan';campaignMission=1;
 const actual=drawAfghanHeadquarters,calls=[];drawAfghanHeadquarters=function(...args){calls.push(args[4]);return actual(...args);};
 for(const side of ['nationalist','people']){campaignSide=side;playerFaction=side==='nationalist'?'soviet':'nato';for(const owner of ['player','enemy'])for(const hp of [300,150,60]){
  drawUnit(modelContext,{...UNITS.hq,type:'hq',id:-999,owner,x:0,y:0,hp,maxHp:300,attacksUsed:0,cargo:[]});
  assert.equal(calls.at(-1),owner===afghanOwner('nationalist')?'nationalist':'people');
 }}assert.equal(calls.length,12);drawAfghanHeadquarters=actual;
}`,env);
vm.runInContext(`{
 for(const side of ['nationalist','people']){
  gameMode='campaign';campaignId='soviet_afghan';campaignMission=1;campaignSide=side;playerFaction=side==='nationalist'?'soviet':'nato';turnNum=1;gameOver=false;turn='player';units=[];unitIdCounter=0;reconRevealUntil={player:0,enemy:0};configureBattlefieldSize(19,19);configureCampaignDeploymentZones();map=Array.from({length:19},()=>Array.from({length:19},()=>({terrain:0})));
  const sov=afghanOwner('nationalist'),muj=afghanOwner('people'),target=spawnUnit('af_mj_light',muj,6,6),rifle=spawnUnit('af_su_heavy',sov,8,6),scout=spawnUnit('af_su_recon_air',sov,10,10);map[6][6].terrain=2;
  assert.ok(isAfghanMountainConcealed(target));assert.equal(isUnitHiddenFromObserver(target,muj),false);assert.equal(isUnitHiddenFromObserver(target,sov),true);assert.equal(canAttackTarget(rifle,target),false);
  scout.x=9;scout.y=9;assert.equal(isUnitHiddenFromObserver(target,sov),false);assert.equal(canAttackTarget(rifle,target),true);assert.equal(canAttackTarget(scout,target),false);
  scout.hp=0;assert.equal(isUnitHiddenFromObserver(target,sov),true);scout.hp=scout.maxHp;scout.transportId=123;assert.equal(isUnitHiddenFromObserver(target,sov),true);scout.transportId=null;scout.x=10;scout.y=10;
  rifle.x=7;assert.equal(isUnitHiddenFromObserver(target,sov),false);rifle.x=8;consumeAttack(target,true);assert.equal(isUnitHiddenFromObserver(target,sov),false);turnNum=2;assert.equal(isUnitHiddenFromObserver(target,sov),false);turnNum=3;assert.equal(isUnitHiddenFromObserver(target,sov),true);
  map[6][6].terrain=0;assert.equal(isAfghanMountainConcealed(target),false);assert.equal(isUnitHiddenFromObserver(target,sov),false);map[6][6].terrain=12;assert.equal(isUnitHiddenFromObserver(target,sov),true);
  assert.equal(isUnitTypeAvailableToFaction('af_su_recon_air','soviet'),false);scout.hp=0;assert.equal(isUnitTypeAvailableToFaction('af_su_recon_air','soviet'),true);assert.equal(isUnitTypeAvailableToFaction('af_su_recon_air','nato'),false);
  if(side==='nationalist'){gold.player=180;const count=units.length;buyUnit('af_su_recon_air');assert.equal(units.length,count+1);assert.equal(gold.player,0);}
  for(const facing of ['up','right','down','left'])drawAfghanUnit(modelContext,50,50,24,{...scout,facing});
  gameMode='headquarters';assert.equal(isAfghanMountainConcealed(target),false);assert.equal(isUnitTypeAvailableToFaction('af_su_recon_air','soviet'),false);
 }
}`,env);
vm.runInContext(`{
 gameMode='campaign';campaignId='soviet_afghan';campaignSide='nationalist';playerFaction='soviet';turn='player';turnNum=1;gameOver=false;units=[];unitIdCounter=0;configureBattlefieldSize(19,19);configureCampaignDeploymentZones();map=Array.from({length:19},()=>Array.from({length:19},()=>({terrain:0})));
 for(const [type,minimum]of [['af_su_grenadiers',2],['af_su_at_team',2],['af_su_mortar',3]]){
  campaignMission=minimum-1;assert.equal(isUnitTypeAvailableToFaction(type,'soviet'),false);campaignMission=minimum;assert.equal(isUnitTypeAvailableToFaction(type,'soviet'),true);assert.equal(isUnitTypeAvailableToFaction(type,'nato'),false);gold.player=UNITS[type].cost;const count=units.length;buyUnit(type);assert.equal(units.length,count+1);assert.equal(gold.player,0);assert.equal(isEncyclopediaFactionUnit(type,'soviet'),true);
  for(const facing of ['up','right','down','left'])drawAfghanUnit(modelContext,50,50,24,{...units.at(-1),facing});
 }
 const grenadier=units.find(u=>u.type==='af_su_grenadiers'),at=units.find(u=>u.type==='af_su_at_team'),mortar=units.find(u=>u.type==='af_su_mortar');const foot={type:'af_mj_light',category:'infantry',owner:'enemy',hp:90,x:8,y:8},armor={type:'af_su_t62',category:'tank',owner:'enemy',hp:270,x:9,y:8};
 assert.equal(getEffectiveAtk(grenadier,foot),80);assert.equal(getEffectiveAtk(grenadier,armor),60);assert.equal(getEffectiveAtk(at,armor),115);assert.equal(getEffectiveAtk(at,foot),25);mortar.hasMoved=false;assert.equal(canAttackTarget(mortar,foot),true);mortar.hasMoved=true;assert.equal(canAttackTarget(mortar,foot),false);assert.equal(canAttackTarget(mortar,{category:'air',type:'af_su_hind'}),false);
 gameMode='headquarters';for(const type of ['af_su_grenadiers','af_su_at_team','af_su_mortar'])assert.equal(isUnitTypeAvailableToFaction(type,'soviet'),false);
}`,env);
console.log('PASS: Afghan skills/events/models/headquarters; concealment and recon; artillery tow jeep; 3 Soviet support units, staged unlock, purchase costs, faction/mode gates, target bonuses, mortar action restriction and models');
vm.runInContext(fs.readFileSync('assets/soviet-d30-artillery.js','utf8'),env);
vm.runInContext(`{
 const before=JSON.stringify([gameMode,campaignId,campaignMission,campaignSide,playerFaction,units,gold]);
 const archive=collectCampaignArchiveUnits();assert.ok(archive.length>100);for(const campaign of Object.keys(CAMPAIGN_ARCHIVE_NAMES))assert.ok(archive.some(e=>e.campaign===campaign));
 assert.equal(JSON.stringify([gameMode,campaignId,campaignMission,campaignSide,playerFaction,units,gold]),before);
 for(const campaign of Object.keys(CAMPAIGN_ARCHIVE_NAMES))for(const side of ['nationalist','people']){
  const list=filterCampaignArchiveUnits(archive,{campaign,side,category:'infantry'});assert.ok(list.length>0);assert.ok(list.every(e=>e.campaign===campaign&&e.side===side&&e.category==='infantry'));
  drawCampaignArchiveModel(document.getElementById('unitDetailCanvas'),list[0]);openCampaignArchiveDetail(list[0]);
 }
 assert.equal(filterCampaignArchiveUnits(archive,{query:'NO_UNIT_MATCH_99882'}).length,0);
 assert.equal(JSON.stringify([gameMode,campaignId,campaignMission,campaignSide,playerFaction,units,gold]),before);
 openCampaignUnitEncyclopedia();assert.ok(document.getElementById('campaignUnitCount').textContent.includes('개 전역 편성'));
 assert.equal(JSON.stringify([gameMode,campaignId,campaignMission,campaignSide,playerFaction,units,gold]),before);
}`,env);
console.log('PASS: separate campaign encyclopedia, all six campaigns/both factions, filters/no-results, model/detail rendering and live battle state preserved');

vm.runInContext(`{
 for(const type of ['af_su_grenadiers','af_mj_at_rifle','af_mj_engineer'])for(const facing of ['up','down','left','right'])drawAfghanUnit(ctx,100,100,24,{type,category:'infantry',facing,id:-999});
}`,env);
console.log('PASS: AGS-17, anti-tank rifle and engineer native models render without image assets');

vm.runInContext(`{
 const types=['af_su_heavy','af_su_mountain','af_su_conscript','af_su_grenadiers','af_su_at_team','af_su_t62','af_su_bmp1'];
 const before=types.map(t=>JSON.stringify(UNITS[t]));let draws=0,depth=0;
 const verified=new Proxy(modelContext,{get(target,key){if(key==='drawImage')return ()=>{throw Error('Soviet field models must use native geometry');};if(key==='save')return ()=>{depth++;};if(key==='restore')return ()=>{depth--;assert.ok(depth>=0);};if(['fillRect','moveTo','lineTo','ellipse','translate','scale','rotate','quadraticCurveTo'].includes(key))return (...args)=>{assert.ok(args.every(Number.isFinite));draws++;};return target[key];},set(target,key,value){target[key]=value;return true;}});
 for(const mission of [1,2,3,4,5]){campaignMission=mission;for(const type of types)for(const facing of ['up','right','down','left']){drawAfghanUnit(verified,60,60,24,{type,category:UNITS[type]?.category||'tank',facing,id:1});assert.equal(depth,0);}}
 assert.ok(draws>1000);assert.deepEqual(types.map(t=>JSON.stringify(UNITS[t])),before);
}`,env);
console.log('PASS: Soviet period field kit and armor across five mission years/four facings, finite native geometry, balanced canvas and unchanged stats');
