const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');const html=fs.readFileSync('cold-war-tank-game.html','utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
const ctx=new Proxy({}, {get(t,k){if(k.includes('Gradient'))return ()=>({addColorStop(){}});if(k==='measureText')return ()=>({width:30});return ()=>{}},set(){return true}});
function node(){return {style:{},dataset:{},value:'',textContent:'',innerHTML:'',classList:{add(){},remove(){},contains(){return false},toggle(){}},children:[],clientWidth:1000,clientHeight:800,width:900,height:900,scrollTop:0,scrollLeft:0,getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:900,height:900}),closest(){return this},querySelector(){return node()},querySelectorAll:()=>[],setAttribute(){},removeAttribute(){},addEventListener(){},appendChild(){},prepend(){},replaceChildren(){},pause(){},load(){},scrollTo(){},focus(){},getAttribute(){return null},canPlayType(){return ''}};}
const nodes={};const env={console,document:{getElementById:id=>nodes[id]??=node(),querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>node(),body:node()},window:{innerHeight:1000,addEventListener(){},scrollTo(){},location:{search:'',href:'http://localhost',protocol:'http:'}},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},getComputedStyle:()=>({maxHeight:'800px'}),URL,URLSearchParams,Image:class{},Audio:class{pause(){}},navigator:{},performance:{now:()=>0}};vm.createContext(env);
vm.runInContext(fs.readFileSync('assets/unit-models.js','utf8'),env);
for(const script of scripts)vm.runInContext(script,env);

env.Path2D=class {constructor(){return new Proxy({}, {get:()=>()=>{}})}};
vm.runInContext('organizePurchaseButtons=()=>{};',env);
env.document.getElementById('unitInfo').before=()=>{};
env.document.getElementById('skillPanel').after=()=>{};
vm.runInContext(fs.readFileSync('assets/campaign-strategies.js','utf8'),env);
env.assert=assert;
vm.runInContext(fs.readFileSync('assets/expanded-campaign-maps.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/regional-campaign-balance.js','utf8'),env);

for(const id of ['chinese_civil_war','slovak_spring'])for(let mission=1;mission<=5;mission++)for(const side of ['nationalist','people'])vm.runInContext(`{
 gameMode='campaign';campaignId='${id}';campaignMission=${mission};campaignSide='${side}';playerFaction=campaignSide==='nationalist'?'nato':'soviet';selectedMap=Object.keys(MAPS)[0];initCampaignGame();
 const economy=getRegionalCampaignEconomy();const bonusSide=campaignArmoryDestroyedByPeople?'people':'nationalist',bonusPlayer=campaignId==='chinese_civil_war'&&campaignMission===5&&campaignSide===bonusSide?100:0,bonusEnemy=campaignId==='chinese_civil_war'&&campaignMission===5&&campaignSide!==bonusSide?100:0;if(gold.player!==economy[0]+bonusPlayer||gold.enemy!==economy[1]+bonusEnemy)throw Error('Faction economy wrong '+campaignId+'/'+campaignMission+'/'+campaignSide+' '+JSON.stringify(gold));
 if(gameOver||new Set(units.map(u=>u.x+','+u.y)).size!==units.length)throw Error('Invalid mission start');
 if(campaignId==='slovak_spring'){
  const owner=campaignSide==='people'?'player':'enemy';const heavy=units.find(u=>u.type==='soviet_t62_guards')||spawnUnit('soviet_t62_guards',owner,0,0);
  if(heavy.hp!==360||heavy.atk!==160||heavy.moveRange!==3||getUnitPurchaseCost(heavy.type,owner)!==450)throw Error('T62 stats incorrect');
  if(getWarsawConfusionTurnLimit(heavy)!==2||getWarsawConfusionMultiplier(heavy)!==.9)throw Error('Confusion owner asymmetry');
 }else{
  if(campaignMission===1&&units.find(u=>u.type==='armory').hp!==90)throw Error('Armory HP');
  if(campaignMission===3&&getCampaignTurnLimit()!==8)throw Error('Landlord turn limit');
  const oldP=gold.player,oldE=gold.enemy;turn='player';turnNum=2;gold.player+=50;gold.enemy+=campaignMission===1?0:50;resetTurnState();resetTurnState();
  if(gold.player!==oldP+economy[2]||gold.enemy!==oldE+economy[3])throw Error('Income or duplicate income');
 }
 turn='enemy';executeAI();render();updateUI();
}`,env);
vm.runInContext(`{
 gameMode='campaign';campaignId='slovak_spring';campaignMission=3;campaignSide='people';initCampaignGame();const heavy=units.find(u=>u.type==='soviet_t62_guards');turnNum=3;const hindered=getEffectiveMoveRange(heavy);turnNum=4;if(getEffectiveMoveRange(heavy)!==hindered+1)throw Error('Prague mobility did not recover');
 if(UNITS.soviet_t62_guards.hp!==395||UNITS.soviet_t62_guards.cost!==500)throw Error('Global unit definition mutated');
 if(CAMPAIGN_STRATEGIES.chinese_civil_war.people.find(s=>s.id==='people_mobilize').count!==3||CAMPAIGN_STRATEGIES.slovak_spring.people.find(s=>s.id==='warsaw_armor').cooldown!==5)throw Error('Skill balance not applied');
 for(const other of ['korean_war','new_order','vietnam_war']){campaignId=other;if(getRegionalCampaignEconomy())throw Error('Economy leaked into other campaign');}
 gameMode='headquarters';const standard=spawnUnit('soviet_t62_guards','enemy',0,0);if(standard.hp!==395||standard.atk!==180||getUnitPurchaseCost(standard.type)!==500)throw Error('T62 nerf leaked into ordinary mode');
}`,env);
console.log('PASS: 2 campaigns × 5 missions × both factions, mirrored faction economy, income once, scoped T62 price/stats, confusion recovery, objective/turn changes, AI/render and other-mode isolation');
vm.runInContext(`{
 for(const mission of [1,2,3,4,5]){
  gameMode='campaign';campaignId='chinese_civil_war';campaignMission=mission;campaignSide='people';playerFaction='soviet';initCampaignGame();turn='player';
  const skill=getCampaignStrategies().find(s=>s.id===(mission<=3?'people_mobilize':'soviet_at'));
  if(mission<=3){
   if(skill.name!=='소련의 경화기 지원'||skill.kind!=='infantryattack'||skill.amount!==10)throw Error('Lightarms mission scope');
   const troop=spawnUnit('militia','player',0,0),opponent=spawnUnit('police','enemy',1,0);const previous=getEffectiveAtk(troop,opponent);
   campaignStrategyChoice.player=skill.id;if(!useCampaignStrategy(skill.id)||getEffectiveAtk(troop,opponent)!==previous+10)throw Error('Lightarms infantry effect');
   turnNum++;if(getEffectiveAtk(troop,opponent)!==previous)throw Error('Lightarms effect did not expire');
  }else if(skill.kind!=='antitank'||skill.name!=='소련의 대전차 지원')throw Error('Later anti-tank skill changed');
 }
}`,env);
console.log('PASS: Chinese civil war missions 1/2/3 lightarms name and infantry +10 effect/expiry; missions 4/5 retain Soviet anti-tank support');
vm.runInContext(`{
 for(const [id,getEconomy] of [['vietnam_war',getVietnamWarEconomy],['new_order',getNewOrderEconomy]])for(let mission=1;mission<=5;mission++){
  campaignId=id;campaignMission=mission;campaignSide='nationalist';const south=getEconomy();campaignSide='people';const north=getEconomy();
  const chinaSupport=id==='new_order'&&[3,4].includes(mission);assert.deepEqual(Array.from(north),[south[1]+(chinaSupport?100:0),south[0],south[3]+(chinaSupport?10:0),south[2]]);north[0]=0;assert.ok(getEconomy()[0]>0);
 }
 gameMode='campaign';campaignId='vietnam_war';campaignMission=4;campaignSide='nationalist';gold={player:500,enemy:500};vietnamUSLosses={player:0,enemy:0};
 assert.equal(getVietnamIncomeAfterLosses('player',100),100);vietnamUSLosses.player=100;assert.equal(getVietnamIncomeAfterLosses('player',100),60);assert.equal(getVietnamIncomeAfterLosses('enemy',100),100);
 applyVietnamUSLossPenalty([{type:'us_aircav',owner:'player',category:'infantry',purchaseCost:80}]);assert.equal(gold.player,460);assert.equal(gold.enemy,500);
 applyVietnamUSLossPenalty([{type:'us_aircav',owner:'player',category:'infantry',purchaseCost:0}]);assert.equal(gold.player,460);
 campaignSide='people';applyVietnamUSLossPenalty([{type:'us_aircav',owner:'enemy',category:'infantry',purchaseCost:80}]);assert.equal(gold.enemy,460);
 gameMode='headquarters';assert.equal(getVietnamIncomeAfterLosses('player',100),100);
}`,env);
console.log('PASS: Vietnam/TNO five-mission faction economy symmetry; Vietnam loss floor, price-scaled deductions, free reinforcement and both-owner isolation');
vm.runInContext(fs.readFileSync('assets/tno-asia-units.js','utf8'),env);
env.nanjingModelContext=ctx;
vm.runInContext(`{
 render=()=>{};updateUI=()=>{};
 for(const side of ['people','nationalist']){
  gameMode='campaign';campaignId='new_order';campaignMission=3;campaignSide=side;playerFaction=side==='people'?'soviet':'nato';gameOver=false;turn='player';initCampaignGame();
  assert.ok(nanjingBetrayalState);turnNum=3;assert.equal(processNanjingBetrayal(),0);assert.equal(nanjingBetrayalState.warned,true);
  const japanOwner=side==='nationalist'?'player':'enemy',beforeRelief=gold[japanOwner];
  turnNum=5;const occupied=getUnitAt;getUnitAt=()=>({id:999});assert.equal(processNanjingBetrayal(),0);assert.equal(gold[japanOwner],beforeRelief);assert.equal(nanjingBetrayalState.pending.length,10);getUnitAt=occupied;
  assert.equal(processNanjingBetrayal(),10);const force=units.filter(u=>u.nanjingBetrayal),chinaOwner=side==='nationalist'?'player':'enemy',rear=DEPLOY_ZONE[chinaOwner];
  assert.equal(force.length,10);assert.equal(force.filter(u=>u.category==='infantry').length,5);assert.equal(force.filter(u=>u.type==='tno_nanjing_61kai').length,5);assert.equal(force.filter(u=>u.type==='tno_nanjing_chiha'||u.type==='tno_nanjing_t38').length,0);
  assert.ok(force.every(u=>u.owner===(side==='people'?'player':'enemy')&&u.hasMoved&&u.attacksUsed>0&&u.y>=GRID_HEIGHT-4&&getTerrainDefinition(map[u.y][u.x].terrain).passable));
  assert.equal(new Set(units.filter(u=>u.hp>0&&!u.transportId).map(u=>u.x+','+u.y)).size,units.filter(u=>u.hp>0&&!u.transportId).length);
  assert.equal(processNanjingBetrayal(),0);force[0].hp=0;turnNum=6;assert.equal(processNanjingBetrayal(),0);assert.equal(gold[japanOwner],beforeRelief,'Betrayal grants no emergency funding, including blocked arrival retries');
  assert.ok(getUnitSellBlockReason(force[1]));assert.equal(isUnitTypeAvailableToFaction('tno_nanjing_guard',playerFaction),false);
  for(const type of ['tno_nanjing_guard','tno_nanjing_chiha','tno_nanjing_t38'])for(const facing of ['up','right','down','left'])drawTnoAsiaAddition(nanjingModelContext,60,60,24,facing,type);
  const amphib=spawnUnit('tno_nanjing_t38','player',5,5);units=[amphib];amphib.x=5;amphib.y=5;amphib.hasMoved=false;map[5][5].terrain=0;map[5][6].terrain=4;assert.ok(getReachableTiles(amphib).some(t=>t.x===6&&t.y===5));
 }
 for(const mission of [1,2,4,5]){gameMode='campaign';campaignId='new_order';campaignMission=mission;gameOver=false;turnNum=5;assert.equal(processNanjingBetrayal(),0);}
 gameMode='headquarters';campaignMission=3;assert.equal(processNanjingBetrayal(),0);
 gameMode='campaign';campaignId='new_order';campaignMission=3;campaignSide='people';initCampaignGame();assert.equal(nanjingBetrayalState.spawned,0);assert.equal(nanjingBetrayalState.started,false);
}`,env);
console.log('PASS: Nanjing betrayal both sides; turn-3 warning/turn-5 wave, blocked arrival retry, exactly 5 infantry+5 armor, rear placement/no overlaps/action lock, one-shot/restart/mode isolation, river crossing and models');
vm.runInContext(`{
 gameMode='campaign';campaignId='new_order';campaignMission=3;units=[];turnNum=1;
 for(const owner of ['player','enemy']){
  const other=owner==='player'?'enemy':'player';
  const armor=spawnUnit('tno_nanjing_chiha',owner,5,5),scout=spawnUnit('tno_nanjing_t38',owner,6,5),rifle=spawnUnit('tno_cn_assault',other,4,5),rocket=spawnUnit('tno_cn_at',other,3,5),tank=spawnUnit('type59',other,2,5),gun=spawnUnit('mortargun',other,1,5),engineer=spawnUnit('people_engineer',other,0,5);
  assert.equal(armor.hp,220);assert.equal(scout.hp,125);assert.equal(scout.moveRange,4);
  assert.equal(getNormalAttackDamage(rifle,armor),Math.max(1,Math.round(nanjingSupportDamage(rifle,armor)*.45)));
  assert.equal(getNormalAttackDamage(rifle,scout),Math.max(1,Math.round(nanjingSupportDamage(rifle,scout)*.7)));
  assert.ok(getNormalAttackDamage(rifle,armor)*3<armor.hp);
  for(const attacker of [rocket,tank,gun,engineer])for(const target of [armor,scout])assert.equal(getNormalAttackDamage(attacker,target),nanjingSupportDamage(attacker,target));
  assert.equal(getEffectiveAtk(armor,rifle),nanjingSupportAttack(armor,rifle)+45);assert.equal(getEffectiveAtk(armor,tank),nanjingSupportAttack(armor,tank));
  assert.equal(getEffectiveAtk(scout,rifle),nanjingSupportAttack(scout,rifle)+20);
  gameMode='headquarters';assert.equal(getNormalAttackDamage(rifle,armor),nanjingSupportDamage(rifle,armor));gameMode='campaign';
 }
 assert.equal(UNITS.chi_ha.hp,120);assert.equal(UNITS.t38.hp,110);
}`,env);
console.log('PASS: Nanjing infantry-support armor both owners; rifle protection, anti-infantry bonus, rocket/armor/artillery/engineer counters, scout mobility and standard-unit isolation');
env.nanjingMusicCalls=[];env.nanjingEventNodes=[];
const originalNanjingCreate=env.document.createElement;
env.document.createElement=(tag)=>{const n=originalNanjingCreate(tag);env.nanjingEventNodes.push(n);return n;};
env.spotifyTestApi={createController(element,options,callback){const player={listeners:{},addListener(name,fn){this.listeners[name]=fn;},restart(){this.restarted=true;this.played=true;},resume(){this.played=true;},pause(){this.paused=true;},destroy(){this.destroyed=true;}};env.nanjingMusicCalls.push({options,player});callback(player);}};
vm.runInContext('nanjingSpotifyApi=spotifyTestApi;',env);
vm.runInContext(`{
 gameMode='campaign';campaignId='new_order';campaignMission=3;gameOver=false;turn='player';
 for(const side of ['nationalist','people']){
  campaignSide=side;showNanjingBetrayalNotice('후방 봉기 확인');assert.equal(nanjingEventOpen,true);assert.equal(nanjingBetrayalNotice.style.display,'grid');
  const entry=nanjingMusicCalls.at(-1);assert.equal(entry.options.uri,'spotify:track:'+(side==='nationalist'?'05LrGAAaHImjRcehszRpUS':'0IDOf7tvzaZOrAGoh752uf'));entry.player.listeners.ready();assert.equal(entry.player.played,true);assert.equal(entry.player.restarted,true);
  assert.ok(nanjingEventNodes.some(n=>n.textContent==='배신'));assert.ok(nanjingEventNodes.some(n=>n.textContent===(side==='nationalist'?'반자이':'제국을 분쇄하리')));
  endTurn();assert.equal(turn,'player');entry.player.listeners.playback_update({data:{isPaused:false,position:1200}});assert.ok(document.getElementById('nanjingEventMusicStatus').textContent.includes('재생 중'));
  closeNanjingBetrayalEvent();assert.equal(entry.player.destroyed,true);assert.equal(nanjingEventOpen,false);assert.equal(nanjingEventMusicWanted,false);
 }
 showNanjingBetrayalNotice('초기화 검사');const player=nanjingEventPlayer;initCampaignGame();assert.equal(player.destroyed,true);assert.equal(nanjingEventOpen,false);
}`,env);
console.log('PASS: Betrayal event title/both faction captions; Spotify track selection/autoplay request, real playback status feedback, turn guard and close/restart cleanup (mock player, no live audio verification)');
env.nanjingDeferredTurns=[];env.setTimeout=(callback)=>{env.nanjingDeferredTurns.push(callback);return env.nanjingDeferredTurns.length;};
vm.runInContext(`{
 assert.ok(NANJING_EVENT_IMAGE.startsWith('data:image/png;base64,'));assert.ok(NANJING_EVENT_IMAGE.length>100000);
 render=()=>{};updateUI=()=>{};executeAI=()=>{};
 for(const side of ['people','nationalist']){
  gameMode='campaign';campaignId='new_order';campaignMission=3;campaignSide=side;playerFaction=side==='nationalist'?'nato':'soviet';initCampaignGame();
  nanjingDeferredTurns.length=0;
  for(let round=1;round<=4;round++){assert.equal(turnNum,round);endTurn();const callback=nanjingDeferredTurns.shift();assert.equal(typeof callback,'function');callback();}
  assert.equal(turnNum,5);assert.equal(nanjingBetrayalState.spawned,10);assert.equal(units.filter(u=>u.nanjingBetrayal).length,10);assert.equal(nanjingEventOpen,true);
  const photo=nanjingEventNodes.filter(n=>n.alt==='사용자가 제공한 대아대전 전장 사진').at(-1);assert.equal(photo.src,NANJING_EVENT_IMAGE);closeNanjingBetrayalEvent();
 }
 gameMode='campaign';campaignId='new_order';campaignMission=3;campaignSide='people';initCampaignGame();turnNum=5;
 const show=showNanjingBetrayalNotice;showNanjingBetrayalNotice=()=>{throw Error('Simulated presentation failure');};
 assert.equal(processNanjingBetrayal(),10);assert.equal(units.filter(u=>u.nanjingBetrayal).length,10);assert.equal(nanjingEventOpen,false);showNanjingBetrayalNotice=show;
}`,env);
console.log('PASS: provided photo embedded/displayed; real endTurn callback flow reaches turn-5 ten-unit wave for both sides; presentation failure cannot prevent spawning');
vm.runInContext(`{
 for(const side of ['people','nationalist']){
  gameMode='campaign';campaignId='new_order';campaignMission=3;campaignSide=side;playerFaction=side==='people'?'soviet':'nato';initCampaignGame();turnNum=5;processNanjingBetrayal();
  const china=side==='nationalist'?'player':'enemy',zone=DEPLOY_ZONE[china],centerX=(zone.x1+zone.x2)/2;
  const wave=units.filter(u=>u.nanjingBetrayal);assert.equal(wave.length,10);assert.ok(wave.every(u=>u.y>=GRID_HEIGHT-4),'Wave must enter along the southern battlefield edge');assert.ok(wave.every(u=>u.hasMoved&&u.hasAttacked),'Arrivals cannot act immediately');closeNanjingBetrayalEvent();
 }
}`,env);
console.log('PASS: both factions receive ten inactive betrayal units at the southern battlefield edge');
vm.runInContext(`{
 for(const type of ['type59','tno_jp_61kai','tno_nanjing_61kai'])for(const facing of ['up','right','down','left'])drawReworkedAsianTank(nanjingModelContext,60,60,24,facing,type);
 for(const side of ['nationalist','people']){
  gameMode='campaign';campaignId='new_order';campaignMission=3;campaignSide=side;initCampaignGame();turnNum=5;processNanjingBetrayal();
  const tanks=units.filter(u=>u.nanjingBetrayal&&u.category==='tank');assert.equal(tanks.length,5);assert.ok(tanks.every(u=>u.type==='tno_nanjing_61kai'&&u.hp===290&&u.atk===125&&u.owner===(side==='people'?'player':'enemy')));
  for(const tank of tanks)drawTnoAsiaAddition(nanjingModelContext,60,60,24,tank.facing,tank.type);
  closeNanjingBetrayalEvent();
 }
}`,env);
console.log('PASS: Type-59/modern Japanese/captured tank models in four directions; five 61-kai tanks join China and oppose Japan');
vm.runInContext(`{
 for(const mission of [3,4])for(const side of ['people','nationalist']){
  gameMode='campaign';campaignId='new_order';campaignMission=mission;campaignSide=side;playerFaction=side==='nationalist'?'nato':'soviet';initCampaignGame();
  const roster=getCampaignRoster('people');for(const retired of TNO_CHINA_RETIRED){assert.ok(!roster.includes(retired));assert.equal(isUnitTypeAvailableToFaction(retired,'soviet'),false);assert.equal(units.some(u=>u.type===retired),false);}
  for(const type of ['tno_cn_militia','tno_cn_assault','people_engineer','type59','mortargun'])assert.ok(roster.includes(type));
  assert.equal(isUnitTypeAvailableToFaction('tno_cn_assault','nato'),false);assert.equal(isUnitTypeAvailableToFaction('tno_cn_assault','soviet'),true);
  const owner=side==='people'?'player':'enemy';assert.ok(units.some(u=>u.type==='tno_cn_assault'&&u.owner===owner));
  turn='enemy';assert.ok(!TNO_CHINA_RETIRED.includes(chooseAIProduction()));turn='player';
 }
 for(const type of ['tno_cn_militia','tno_cn_assault','people_engineer','tno_nanjing_guard'])for(const facing of ['up','right','down','left'])drawReworkedChineseInfantry(nanjingModelContext,60,60,24,facing,type);
 assert.ok(CAMPAIGN_MISSION_ROSTERS[3].people.includes('people_at'));assert.ok(CAMPAIGN_MISSION_ROSTERS[3].people.includes('people_elite'));
}`,env);
console.log('PASS: Nanjing/Shanghai both factions simplified China roster/start/AI, two infantry+engineer models, retained armor/artillery and original civil-war roster isolation');
vm.runInContext(`{
 campaignId='new_order';campaignSide='people';assert.deepEqual(Array.from(getNewOrderEconomy(3)),[1000,1000,110,110]);assert.deepEqual(Array.from(getNewOrderEconomy(4)),[1200,1200,125,125]);
 campaignSide='nationalist';assert.deepEqual(Array.from(getNewOrderEconomy(3)),[1000,900,110,100]);assert.deepEqual(Array.from(getNewOrderEconomy(4)),[1200,1100,125,115]);
 const drawGun=drawChiHaLightMachineGun;let machineGuns=0;drawChiHaLightMachineGun=function(...args){machineGuns++;return drawGun(...args);};
 for(const facing of ['up','right','down','left']){drawChiHa(nanjingModelContext,60,60,24,facing);drawNanjingReserve(nanjingModelContext,60,60,24,facing,'tno_nanjing_chiha');draw1950sCampaignTank(nanjingModelContext,60,60,24,facing,'type59');}
 assert.equal(machineGuns,8);drawChiHaLightMachineGun=drawGun;assert.equal(UNITS.chi_ha.atk,65);assert.equal(UNITS.type59.atk,120);
}`,env);
console.log('PASS: scoped China player economy aid, unchanged Japanese economy; standard/captured Chi-Ha use machine guns in all four directions, Type-59 drawing and combat stats retained');
vm.runInContext('globalThis.tnoModelStatsBefore=JSON.stringify(Object.entries(UNITS).map(([type,d])=>[type,d.cost,d.hp,d.atk,d.move,d.range]));',env);
vm.runInContext(fs.readFileSync('assets/tno-faction-skills.js','utf8'),env);
env.tnoModelTraces=[];
env.tnoTraceContext=new Proxy({}, {get(target,key){if(String(key).includes('Gradient'))return ()=>({addColorStop(){}});return (...args)=>env.tnoModelTraces.push([key,...args]);},set(target,key,value){env.tnoModelTraces.push([key,value]);return true;}});
vm.runInContext(`{
 const types=Object.keys(UNITS).filter(type=>type.startsWith('tno_')&&!TNO_ASIA_ADDITIONS[type]);assert.equal(types.length,13);
 const signatures=[];
 for(const type of types){const def=UNITS[type];assert.ok(def.description);
  for(const facing of ['up','right','down','left']){
   tnoModelTraces.length=0;const draw=def.category==='infantry'?drawTnoGermanInfantryDetailed:def.category==='tank'?drawTnoGermanVehicleDetailed:drawTnoGermanAircraft;draw(tnoTraceContext,60,60,24,facing,type);
   assert.equal(tnoModelTraces.filter(c=>c[0]==='save').length,tnoModelTraces.filter(c=>c[0]==='restore').length);assert.ok(tnoModelTraces.length>60,type);
   assert.ok(tnoModelTraces.filter(c=>['translate','scale','rotate','fillRect','ellipse','moveTo','lineTo'].includes(c[0])).every(c=>c.slice(1).every(n=>Number.isFinite(n))),type+' invalid geometry');
   if(facing==='up')signatures.push(JSON.stringify(tnoModelTraces));
  }
 }
 assert.equal(new Set(signatures).size,13,'Every named unit needs its own silhouette/equipment');
 for(const [type,kind]of [['engineer','infantry'],['logistics','infantry'],['atgm','infantry'],['bmp2','vehicle'],['m109','artillery'],['gvozdika','artillery'],['bm27','artillery']])drawTnoFieldModel(tnoTraceContext,60,60,24,'up',type,kind);
 assert.equal(JSON.stringify(Object.entries(UNITS).map(([type,d])=>[type,d.cost,d.hp,d.atk,d.move,d.range])),tnoModelStatsBefore);
}`,env);
console.log('PASS: 13 distinct TNO German field models × four directions, valid geometry/balanced canvas state, support/transport/artillery variants and unchanged combat stats');
vm.runInContext(`{
 const types=['national_assault','campaign_engineer','m3_scout','marine','m41a3','f86f'];
 const before=JSON.stringify(types.map(t=>[t,UNITS[t].cost,UNITS[t].hp,UNITS[t].atk,UNITS[t].move]));
 for(const side of ['nationalist','people']){
  gameMode='campaign';campaignId='new_order';campaignMission=3;campaignSide=side;const owner=side==='nationalist'?'player':'enemy';
  for(const type of types){assert.equal(isTnoJapaneseModel({type,owner}),true);assert.equal(isTnoJapaneseModel({type,owner:owner==='player'?'enemy':'player'}),false);assert.ok(getTnoJapaneseModelDescription(type));for(const facing of ['up','right','down','left'])drawTnoJapaneseModel(tnoTraceContext,60,60,24,facing,type);}
 }
 const draw=drawTnoJapaneseModel;let routed=0;drawTnoJapaneseModel=(...args)=>{routed++;return draw(...args);};
 for(const type of types)drawUnit(nanjingModelContext,{...UNITS[type],type,id:-999,owner:'enemy',x:0,y:0,maxHp:UNITS[type].hp,hp:UNITS[type].hp,attacksUsed:0,cargo:[]});assert.equal(routed,6);drawTnoJapaneseModel=draw;
 gameMode='headquarters';assert.equal(isTnoJapaneseModel({type:'m41a3',owner:'player'}),false);gameMode='campaign';campaignId='korean_war';assert.equal(isTnoJapaneseModel({type:'f86f',owner:'player'}),false);
 assert.equal(JSON.stringify(types.map(t=>[t,UNITS[t].cost,UNITS[t].hp,UNITS[t].atk,UNITS[t].move])),before);
}`,env);
console.log('PASS: six Japanese campaign models × four directions, real renderer routing, both-side/mode isolation and unchanged combat stats');
vm.runInContext(`{
 const before=JSON.stringify(Object.entries(UNITS).map(([type,d])=>[type,d.cost,d.hp,d.atk,d.move]));
 const draw=drawChineseCivilWarInfantry;let routed=0;drawChineseCivilWarInfantry=(...args)=>{routed++;return draw(...args);};
 for(const mission of [1,2,3,4,5])for(const side of ['nationalist','people']){
  gameMode='campaign';campaignId='chinese_civil_war';campaignMission=mission;campaignSide=side;
  const types=getCampaignRoster(side).filter(t=>UNITS[t]?.category==='infantry');
  for(const type of types){assert.ok(getChineseCivilWarModelDescription(type));
   for(const facing of ['up','right','down','left'])draw(tnoTraceContext,60,60,24,facing,type,side);
   const count=routed;drawUnit(nanjingModelContext,{...UNITS[type],type,id:-999,owner:'player',x:0,y:0,maxHp:UNITS[type].hp,hp:UNITS[type].hp,attacksUsed:0,cargo:[]});assert.equal(routed,count+1);
  }
 }
 gameMode='headquarters';assert.equal(isChineseCivilWarInfantryModel({type:'militia',category:'infantry'}),false);gameMode='campaign';campaignId='new_order';assert.equal(isChineseCivilWarInfantryModel({type:'militia',category:'infantry'}),false);
 assert.equal(JSON.stringify(Object.entries(UNITS).map(([type,d])=>[type,d.cost,d.hp,d.atk,d.move])),before);drawChineseCivilWarInfantry=draw;
}`,env);
console.log('PASS: civil-war infantry all five missions/both sides, four-direction models, actual draw routing, campaign isolation and unchanged stats');
vm.runInContext(`{
 const before=JSON.stringify(Object.entries(UNITS).map(([type,d])=>[type,d.cost,d.hp,d.atk,d.move]));
 const draw=drawCzechCampaignFieldModel;let calls=0;drawCzechCampaignFieldModel=(...args)=>{calls++;return draw(...args);};
 for(const mission of [1,2,3,4,5])for(const side of ['nationalist','people']){
  gameMode='campaign';campaignId='slovak_spring';campaignMission=mission;campaignSide=side;
  for(const type of getCampaignRoster(side).filter(t=>t!=='zsu57'&&['infantry','tank'].includes(UNITS[t]?.category))){
   assert.ok(getCzechCampaignModelDescription(type,side));for(const facing of ['up','right','down','left'])draw(tnoTraceContext,60,60,24,facing,type,side);
   const n=calls;drawUnit(nanjingModelContext,{...UNITS[type],type,id:-999,owner:'player',x:0,y:0,hp:UNITS[type].hp,maxHp:UNITS[type].hp,attacksUsed:0,cargo:[]});assert.equal(calls,n+1,type);
  }
 }
 gameMode='headquarters';assert.equal(isCzechCampaignFieldModel({type:'medium',category:'tank'}),false);gameMode='campaign';campaignId='new_order';assert.equal(isCzechCampaignFieldModel({type:'shock',category:'infantry'}),false);
 assert.equal(JSON.stringify(Object.entries(UNITS).map(([type,d])=>[type,d.cost,d.hp,d.atk,d.move])),before);drawCzechCampaignFieldModel=draw;
}`,env);
console.log('PASS: Czech/Slovak/Warsaw infantry and armor, all five missions/both sides, four directions, live renderer routing, scope and unchanged stats');
