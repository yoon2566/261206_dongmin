const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');const html=fs.readFileSync('cold-war-tank-game.html','utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
const ctx=new Proxy({}, {get(t,k){if(k.includes('Gradient'))return ()=>({addColorStop(){}});if(k==='measureText')return ()=>({width:30});return ()=>{}},set(){return true}});
function node(){return {style:{},dataset:{},value:'',textContent:'',innerHTML:'',classList:{add(){},remove(){},contains(){return false},toggle(){}},children:[],clientWidth:1000,clientHeight:800,width:900,height:900,scrollTop:0,scrollLeft:0,getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:900,height:900}),closest(){return this},querySelector(){return node()},querySelectorAll:()=>[],setAttribute(){},removeAttribute(){},addEventListener(){},appendChild(){},prepend(){},before(){},replaceChildren(){},pause(){},load(){},scrollTo(){},focus(){},getAttribute(){return null},canPlayType(){return ''}};}
const nodes={};const env={console,document:{getElementById:id=>nodes[id]??=node(),querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>node(),body:node(),head:node()},window:{innerHeight:1000,addEventListener(){},scrollTo(){},location:{search:'',href:'http://localhost',protocol:'http:'}},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},getComputedStyle:()=>({maxHeight:'800px'}),URL,URLSearchParams,Image:class{},Audio:class{pause(){}},navigator:{},performance:{now:()=>0}};vm.createContext(env);
vm.runInContext(fs.readFileSync('assets/unit-models.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/korean-unit-models.js','utf8'),env);
for(const script of scripts)vm.runInContext(script,env);
vm.runInContext(fs.readFileSync('assets/expanded-campaign-maps.js','utf8'),env);
// 외부 음원과 UI 스크롤은 테스트하지 않고 게임 초기화·모델·편성·구매 UI 경로를 실행한다.
vm.runInContext(fs.readFileSync('assets/korean-campaign.js','utf8'),env); vm.runInContext('organizePurchaseButtons = () => {};',env);
for(const mission of [1,2])for(const side of ['nationalist','people']){
 vm.runInContext(`gameMode='campaign';campaignId='korean_war';campaignMission=${mission};campaignSide='${side}';playerFaction=campaignSide==='nationalist'?'nato':'soviet';initCampaignGame();if(units.length!==(campaignMission===2?18:16))throw Error('Wrong forces '+units.length);if(gameOver)throw Error('Instant ending');if(new Set(units.map(u=>u.x+','+u.y)).size!==units.length)throw Error('Overlap');render();updateUI();turn='enemy';executeAI();`,env);
 vm.runInContext(`campaignTurnsElapsed=getCampaignTurnLimit();if(!checkVictory()||!gameOver)throw Error('Defense ending failed');`,env);
 vm.runInContext(`initCampaignGame();units.find(u=>u.koreanObjective).hp=0;if(!checkVictory())throw Error('HQ loss failed');`,env);
}
vm.runInContext(`campaignSide='nationalist';campaignMission=1;initCampaignGame();const a=units.find(u=>u.type==='kr_rifle');const d=units.find(u=>u.type==='kp_t34');const grouped=getEffectiveAtk(a,d);for(const u of units)if(u.owner===a.owner&&u.id!==a.id){u.x=0;u.y=14;}if(getEffectiveAtk(a,d)>=grouped)throw Error('Comrade bonus failed');turnNum=5;if(getEffectiveMoveRange(a)!==3)throw Error('Confusion recovery failed');turnNum=4;tickKoreanReinforcements();if(!koreanScenario.reinforced)throw Error('No reinforcements');if(isUnitTypeAvailableToFaction('kp_t34','nato'))throw Error('Enemy roster exposed');`,env);
console.log('PASS: Korea missions 1/2 × both sides, forces, map bounds, AI, success/loss endings, comrade buff, command recovery, reinforcements, roster isolation');vm.runInContext(`if(MAPS.korea2.data[7][7]!==5||MAPS.korea2.data[7][6]!==4)throw Error('Han river crossings incorrect');for(const mission of [1,2]){campaignMission=mission;initCampaignGame();if(units.some(u=>!TERRAIN[map[u.y][u.x].terrain].passable))throw Error('Deployment on blocked terrain');}selectCampaignMission(2,'korean_war');openCampaignFactionSelect();startCampaignMission('nationalist');if(campaignId!=='korean_war'||campaignMission!==2||units.length!==(campaignMission===2?18:16))throw Error('Menu start failed');`,env);
console.log('PASS: Han river, bridges, passable deployments and menu-to-game start');vm.runInContext(`{
 campaignSide='nationalist';campaignMission=1;initCampaignGame();turn='player';turnNum=2;
 const medic=units.find(u=>u.type==='kr_medic'),patient=units.find(u=>u.type==='kr_rifle');patient.x=medic.x;patient.y=medic.y-1;patient.hp=20;
 resetTurnState();if(patient.hp!==60)throw Error('Medic healing failed');resetTurnState();if(patient.hp!==60)throw Error('Repeated healing');
 const special=spawnUnit('kr_legacy_special','player',3,12),enemy=units.find(u=>u.type==='kp_t34');
 const weak=getEffectiveAtk(special,enemy);if(!useKoreanUnitSkill(special.id)||getEffectiveAtk(special,enemy)<=weak)throw Error('Rally effect failed');if(useKoreanUnitSkill(special.id))throw Error('Repeated rally');
 const armor=spawnUnit('kr_legacy_armor','player',10,12);const original=getNormalAttackDamage(enemy,armor);if(!useKoreanUnitSkill(armor.id)||getNormalAttackDamage(enemy,armor)>=original)throw Error('Cover failed');turn='enemy';resetTurnState();if(!armor.koreanCoverActive)throw Error('Cover expired on opposing turn');turn='player';turnNum++;resetTurnState();if(armor.koreanCoverActive)throw Error('Cover not expired');
 const scout=spawnUnit('kr_recon','player',4,12);if(!isReconUnit(scout))throw Error('Scout not recognized');if(getEffectiveAtk(medic,enemy)!==0)throw Error('Medic armed');
 spawnUnit('kr_medic','player',3,13);if(isUnitTypeAvailableToFaction('kr_medic',playerFaction))throw Error('Medic cap ignored');
 if(KOREAN_ROSTERS.nationalist.some(t=>t.includes('legacy_rifle')||t.includes('legacy_mg')||t.includes('legacy_gun')))throw Error('Superseded legacy units remain');
}` ,env);
console.log('PASS: medical healing and cap, noncombat medic, rally effect/cooldown, cover across enemy turn and expiry, recon classification, final roster scope');vm.runInContext(`{
 campaignId='korean_war';campaignMission=2;campaignSide='nationalist';playerFaction='nato';gameMode='campaign';initCampaignGame();turn='player';turnNum=2;updateUI();if(hangangEventStage)throw Error('Event too early');
 turnNum=3;updateUI();if(hangangEventStage!=='decision'||koreanScenario.bridgeDecision!=='pending')throw Error('Missing third turn question');
 endTurn();if(turn!=='player')throw Error('Event failed to pause turn');
 chooseHangangBridge(false);if(hangangEventStage||koreanScenario.bridgeDecision!=='preserved'||map[7][7].terrain!==5)throw Error('Decline damaged bridge');updateUI();if(hangangEventStage)throw Error('Event repeated after decline');
 initCampaignGame();turn='player';turnNum=3;const evac=spawnUnit('kr_rifle','player',7,7);updateUI();chooseHangangBridge(true);if(hangangEventStage!=='blast')throw Error('No battlefield explosion');showHangangSuperEvent();
 if(hangangEventStage!=='super'||map[7][7].terrain!==4||map[8][7].terrain!==4||map[7][4].terrain!==5||map[7][10].terrain!==5)throw Error('Bridge demolition incorrect');
 if(!TERRAIN[map[evac.y][evac.x].terrain].passable)throw Error('Unit stranded by demolition');
 if(document.getElementById('hangangEventTitle').textContent!=='한강대교 폭발')throw Error('Wrong super event title');
 closeHangangEvent();updateUI();if(hangangEventStage)throw Error('Super event repeated');
 initCampaignGame();if(hangangEventStage||koreanScenario.bridgeDecision!==undefined||map[7][7].terrain!==5)throw Error('Restart failed to reset event');
 for(const [mission,side] of [[1,'nationalist'],[1,'people']]){campaignMission=mission;campaignSide=side;playerFaction=side==='nationalist'?'nato':'soviet';initCampaignGame();turn='player';turnNum=3;updateUI();if(hangangEventStage)throw Error('Event leaked into another mission/faction');}
}`,env);
assert(fs.existsSync('assets/hangang-bridge-1950.jpg'));
console.log('PASS: turn-3 decision, paused turn, decline, one-shot event, central bridge destruction, flank crossings, safe evacuation, title, restart and mission/faction isolation');
vm.runInContext(`{
 campaignId='korean_war';campaignMission=2;campaignSide='people';playerFaction='soviet';gameMode='campaign';initCampaignGame();turn='player';turnNum=5;
 for(const y of [6,7,8,9])if(map[y][7].terrain!==5||map[y][6].terrain!==4)throw Error('Long bridge/river missing');
 koreanScenario.bridgeDecision='destroyed';koreanScenario.destroyedBridgeCells=[6,7,8,9].map(y=>({x:7,y}));for(const p of koreanScenario.destroyedBridgeCells)map[p.y][p.x].terrain=4;
 const engineer=units.find(u=>u.type==='kp_engineer');engineer.x=7;engineer.y=5;gold.player=200;
 if(repairKoreanBridge(engineer.id,7,9))throw Error('Remote repair');gold.player=34;if(repairKoreanBridge(engineer.id,7,6))throw Error('Unaffordable repair');gold.player=200;
 if(!repairKoreanBridge(engineer.id,7,6)||map[6][7].terrain!==5||gold.player!==165)throw Error('First repair failed');if(repairKoreanBridge(engineer.id,7,7))throw Error('Second repair same turn');
 turnNum++;resetTurnState();engineer.y=6;if(!repairKoreanBridge(engineer.id,7,7))throw Error('Progressive repair failed');
 for(const y of [8,9]){turnNum++;resetTurnState();engineer.y=y-1;if(!repairKoreanBridge(engineer.id,7,y))throw Error('Incomplete restoration');}
 if(gold.player!==60||koreanScenario.destroyedBridgeCells.some(p=>map[p.y][p.x].terrain!==5))throw Error('Full crossing/cost incorrect');
 initCampaignGame();turn='player';turnNum=5;koreanScenario.bridgeDecision='destroyed';koreanScenario.destroyedBridgeCells=[6,7,8,9].map(y=>({x:7,y}));for(const p of koreanScenario.destroyedBridgeCells)map[p.y][p.x].terrain=4;
 const aiEngineer=units.find(u=>u.type==='kp_engineer');aiEngineer.x=7;aiEngineer.y=5;gold.player=500;
 for(let i=0;i<10;i++){turnNum++;resetTurnState();performAIKoreanEngineer(aiEngineer);}
 if(koreanScenario.destroyedBridgeCells.some(p=>map[p.y][p.x].terrain!==5))throw Error('Engineer AI cannot restore long bridge');
 initCampaignGame();if((koreanScenario.destroyedBridgeCells||[]).length||hangangBlast||window.hangangBlastActiveUntil)throw Error('Explosion/repair reset leak');
}`,env);
console.log('PASS: four-tile bridges/river, engineer adjacency/funds/action consumption, progressive restoration, complete crossing cost, AI restoration and clean restart');
for(const side of ['nationalist','people'])vm.runInContext(`{
 selectCampaignMission(3,'korean_war');startCampaignMission('${side}');
 if(campaignMission!==3||units.length!==23||GRID_WIDTH!==15||getCampaignTurnLimit()!==18)throw Error('Daegu setup failed');
 if(new Set(units.map(u=>u.x+','+u.y)).size!==units.length||units.some(u=>!TERRAIN[map[u.y][u.x].terrain].passable))throw Error('Daegu invalid deployment');
 const south=koreanOwner('nationalist');if(getCampaignRoster('nationalist',3).filter(t=>t.startsWith('kr_un_')).length!==6)throw Error('UN roster missing');
 if(getCampaignRoster('nationalist',2).some(t=>t.startsWith('kr_un_'))||getCampaignRoster('people',3).some(t=>t.startsWith('kr_un_')))throw Error('UN leaked to other mission/side');
 const rifle=units.find(u=>u.type==='kr_un_rifle'),tank=units.find(u=>u.type==='kp_t34');
 if(getEffectiveMoveRange(rifle)!==3||getEffectiveAtk(rifle,tank)!==koreanOriginalAtk(rifle,tank))throw Error('UN confusion applied');
 if(campaignSide==='nationalist'){gold.player=10000;turn='player';for(const type of KOREAN_UN_ROSTER){const count=units.filter(u=>u.type===type&&u.owner==='player').length;buyUnit(type);if(units.filter(u=>u.type===type&&u.owner==='player').length!==count+1)throw Error('UN summon failed '+type);}}
 for(let round=1;round<=4;round++){turnNum=round;turn='enemy';resetTurnState();executeAI();render();updateUI();if(units.some(u=>!Number.isFinite(u.hp)||!inBounds(u.x,u.y)))throw Error('Daegu AI invalid');}
 campaignTurnsElapsed=18;if(!checkVictory())throw Error('Daegu defense end missing');initCampaignGame();units.find(u=>u.koreanObjective).hp=0;if(!checkVictory())throw Error('Daegu capture missing');
}`,env);
console.log('PASS: Daegu both factions, five UN summons, earlier mission/faction isolation, UN confusion immunity, four AI rounds and both objective endings');
for(const mission of [4,5])for(const side of ['nationalist','people'])vm.runInContext(`{
 selectCampaignMission(${mission},'korean_war');openCampaignFactionSelect();startCampaignMission('${side}');
 if(campaignMission!==${mission}||GRID_WIDTH!==15||GRID_HEIGHT!==15||getCampaignTurnLimit()!==(${mission}===4?20:22)||gameOver)throw Error('Later mission start failed');
 if(new Set(units.map(u=>u.x+','+u.y)).size!==units.length||units.some(u=>!TERRAIN[map[u.y][u.x].terrain].passable))throw Error('Invalid later deployment');
 const objective=units.find(u=>u.koreanObjective);
 if(objective.owner!==koreanOwner(${mission}===4?'people':'nationalist'))throw Error('Objective owner wrong');
 if(${mission}===5){
  if(getCampaignRoster('people').some(t=>!t.startsWith('cp_'))||!units.some(u=>u.type==='cp_assault'))throw Error('Chinese roster missing');
  if(UNITS.cp_rifle.cost>=UNITS.kp_rifle.cost||UNITS.cp_rifle.hp<=UNITS.kp_rifle.hp)throw Error('Chinese cheap/durable requirement');
  const before=units.filter(u=>u.type.startsWith('cp_')).length;turnNum=3;tickKoreanReinforcements();const after=units.filter(u=>u.type.startsWith('cp_')).length;
  if(after<=before)throw Error('No encirclement wave');tickKoreanReinforcements();if(units.filter(u=>u.type.startsWith('cp_')).length!==after)throw Error('Duplicate wave');
  if(isUnitTypeAvailableToFaction('cp_rifle',playerFaction)!==('${side}'==='people'))throw Error('Chinese purchase isolation failed');
  if(isUnitTypeAvailableToFaction('kp_t34',playerFaction))throw Error('North Korean tank leaked into Chinese roster');
 }
 render();updateUI();for(let i=0;i<3;i++){turn='enemy';executeAI();turnNum++;resetTurnState();render();}
 initCampaignGame();campaignTurnsElapsed=getCampaignTurnLimit();checkVictory();
 const defender=${mission}===4?'people':'nationalist';
 if(document.getElementById('victoryText').textContent!==('${side}'===defender?'한국전쟁 임무 성공!':'한국전쟁 임무 실패'))throw Error('Defense ending inverted');
 initCampaignGame();units.find(u=>u.koreanObjective).hp=0;checkVictory();
 if(document.getElementById('victoryText').textContent!==('${side}'===defender?'한국전쟁 임무 실패':'한국전쟁 임무 성공!'))throw Error('Capture ending inverted');
}`,env);
vm.runInContext(`{campaignMission=3;campaignSide='people';initCampaignGame();if(getCampaignRoster().some(t=>t.startsWith('cp_'))||isUnitTypeAvailableToFaction('cp_rifle',playerFaction))throw Error('Chinese units leaked into previous campaign');}`,env);
console.log('PASS: Pyongyang/Chosin both sides, maps/deployment, attack/defense endings, three AI rounds, affordable durable Chinese roster, one-shot encirclement waves and earlier-mission isolation');
vm.runInContext(`{
 campaignId='korean_war';campaignMission=5;campaignSide='nationalist';playerFaction='nato';initCampaignGame();
 if(units.some(u=>u.owner===koreanOwner('people')&&u.category==='tank'))throw Error('North Korean tank in Chosin');
 const team=units.find(u=>u.type==='cp_captured_at'),tank=units.find(u=>u.type==='kr_un_pershing');
 if(!team||units.filter(u=>u.type==='cp_captured_at').length!==2||!getCampaignRoster('people').includes(team.type))throw Error('Captured bazooka team missing');
 if(getEffectiveAtk(team,tank)!==koreanOriginalAtk(team,tank)+85)throw Error('Anti-tank bonus missing');
 const infantry=units.find(u=>u.type==='kr_un_rifle');if(getEffectiveAtk(team,infantry)!==koreanOriginalAtk(team,infantry))throw Error('Anti-tank bonus applied to infantry');
 turn='enemy';gold.enemy=100;if(chooseAIProduction()!=='cp_captured_at')throw Error('AI cannot produce captured bazooka');
 drawKoreanUnitModel(ctx,100,100,22,'up','cp_captured_at');render();
 for(const mission of [1,2,3,4])if(getKoreanRoster('people',mission).includes('cp_captured_at'))throw Error('Captured weapon leaked into earlier mission');
}`,env);
console.log('PASS: Chosin no northern tanks, two captured bazooka teams, tank-only damage bonus, AI production, model rendering and mission isolation');
vm.runInContext(`{
 campaignId='korean_war';campaignMission=5;campaignSide='people';playerFaction='soviet';initCampaignGame();units=[];turn='player';turnNum=6;
 for(let y=0;y<15;y++)for(let x=0;x<15;x++)map[y][x].terrain=2;
 const troop=spawnUnit('cp_captured_at','player',7,7);
 if(!getReachableTiles(troop).some(p=>p.x===7&&p.y===10))throw Error('Mountain movement still penalized');
 const enemy=spawnUnit('kr_un_rifle','enemy',0,0);if(getReachableTiles(enemy).some(p=>p.x===0&&p.y===3))throw Error('UN mountain movement changed');
 map[8][7].terrain=4;if(getReachableTiles(troop).some(p=>p.x===7&&p.y===8))throw Error('Mountain mobility crossed water');
 if(hasKoreanMountainMobility({type:'kp_t34',category:'tank'})||hasKoreanMountainMobility({type:'cp_mortar',category:'artillery'}))throw Error('Vehicle/artillery received infantry mountain bonus');
 if(!hasKoreanMountainMobility({type:'kp_rifle',category:'infantry'}))throw Error('North Korean infantry not supported');
 campaignId='vietnam_war';if(hasKoreanMountainMobility(troop))throw Error('Mountain trait leaked outside Korean campaign');
}`,env);
console.log('PASS: Korean northern infantry mountain cost 1, bazooka 3-tile hill traversal, water blocked and allied/vehicle/artillery/campaign isolation');
vm.runInContext(`{gameMode='campaign';campaignId='korean_war';campaignMission=2;campaignSide='people';playerFaction='soviet';initCampaignGame();turn='player';turnNum=3;updateUI();if(hangangEventStage!=='blast'||koreanScenario.bridgeDecision!=='destroyed')throw Error('Northern event missing');showHangangSuperEvent();if(!document.getElementById('hangangEventQuote').innerHTML.includes('저놈들이 진짜 했군')||document.getElementById('hangangSuperClose').textContent!=='저놈들이 진짜 했군')throw Error('Northern reaction missing');closeHangangEvent();updateUI();if(hangangEventStage)throw Error('Northern event repeated');}`,env);
console.log('PASS: North Korean bridge explosion, reaction text, close and one-shot event');for(const mission of [3,4])vm.runInContext(`{
 campaignId='korean_war';campaignMission=${mission};campaignSide='nationalist';playerFaction='nato';initCampaignGame();
 const jeep=units.find(u=>u.type==='kr_un_jeep');if(!jeep||jeep.owner!=='player'||jeep.category!=='infantry'||!isReconUnit(jeep)||getEffectiveMoveRange(jeep)!==6)throw Error('Jeep roster/recon/movement failed');
 if(!getCampaignRoster().includes(jeep.type)||!isUnitTypeAvailableToFaction(jeep.type,playerFaction))throw Error('Jeep purchase unavailable');
 drawKoreanUnitModel(ctx,100,100,22,'up',jeep.type);render();turn='enemy';executeAI();
 for(const m of [1,2,5])if(getKoreanRoster('nationalist',m).includes(jeep.type))throw Error('Jeep leaked outside 3/4');
 if(getKoreanRoster('people',${mission}).includes(jeep.type))throw Error('Enemy faction can buy jeep');
}`,env);
console.log('PASS: US recon jeep missions 3/4 only, initial deployment, infantry purchase category, recon recognition, movement 6, purchase availability and model/AI rendering');
for(const mission of [3,4])vm.runInContext(`{
 gameMode='campaign';campaignId='korean_war';campaignMission=${mission};campaignSide='nationalist';playerFaction='nato';initCampaignGame();turn='player';gold.player=400;
 const before=units.filter(u=>u.owner==='player'&&u.type==='kr_un_jeep').length;
 buyUnit('kr_un_jeep');buyUnit('kr_un_jeep');
 const jeeps=units.filter(u=>u.owner==='player'&&u.type==='kr_un_jeep');
 if(jeeps.length!==before+2||gold.player!==210)throw Error('Repeated jeep purchase/placement or price failed');
 if(new Set(jeeps.map(u=>u.x+','+u.y)).size!==jeeps.length)throw Error('Jeep placement overlap');
 if(!isUnitTypeAvailableToFaction('kr_un_jeep',playerFaction))throw Error('Jeep purchase relocked');
}`,env);
console.log('PASS: missions 3/4 jeep repeatedly purchased and placed, 95G deducted each time, no overlap or count lock');
// 캠페인 전략 스킬을 실제 게임 함수·로스터와 함께 검사한다.
vm.runInContext(fs.readFileSync('assets/tonkin-scene.js','utf8'),env);
env.Path2D=class {constructor(){return new Proxy({}, {get:()=>()=>{}})}};
env.document.getElementById('skillPanel').after=()=>{};
vm.runInContext(fs.readFileSync('assets/tno-asia-units.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/campaign-strategies.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/coalition-expansion.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/river-village-and-air-defense.js','utf8'),env);
for(const campaign of ['chinese_civil_war','slovak_spring','new_order','vietnam_war','korean_war'])for(const mission of [1,3,4,5])for(const side of ['nationalist','people'])vm.runInContext(`{
 gameMode='campaign';campaignId='${campaign}';campaignMission=${mission};campaignSide='${side}';playerFaction=campaignSide==='nationalist'?'nato':'soviet';initCampaignGame();turn='player';
 const skills=getCampaignStrategies();if(skills.length!==2||getCampaignStrategies('enemy').length!==2)throw Error('Missing faction skill pair');
 for(const skill of skills){campaignStrategyChoice.player=skill.id;
  if(skill.kind==='heal')for(const u of getStrategyLivingUnits('player'))u.hp=Math.max(1,u.maxHp-60);
  const oldGold=gold.player,oldCount=units.filter(u=>u.owner==='player'&&u.hp>0).length;
  if(!canUseCampaignStrategy(skill.id))continue;
  if(!useCampaignStrategy(skill.id)||useCampaignStrategy(skill.id))throw Error('Skill use/cooldown failed');
  if(skill.kind==='funds'&&gold.player!==oldGold+skill.amount)throw Error('Funds effect failed');
  if(skill.kind==='summon'&&units.filter(u=>u.owner==='player'&&u.hp>0).length!==oldCount+skill.count)throw Error('Reinforcement count failed');
  if(skill.kind==='heal'&&getStrategyLivingUnits('player').some(u=>u.hp>u.maxHp))throw Error('Healing over max HP');
  if(['attack','antitank','move'].includes(skill.kind)&&getActiveCampaignStrategyBonus('player',skill.kind)!==skill.amount)throw Error('Missing combat effect');
  if(useCampaignStrategy(skill.id,'enemy'))throw Error('Unauthorized enemy skill');
 }
 turnNum+=1;for(const kind of ['attack','antitank','move'])if(getActiveCampaignStrategyBonus('player',kind))throw Error('Combat bonus failed to expire');
 turn='enemy';const aiCan=canUseCampaignStrategy(campaignStrategyChoice.enemy,'enemy');executeAI();render();updateUI();if(aiCan&&!Object.keys(campaignStrategyState.enemy).length)throw Error('AI never used selected skill');
 initCampaignGame();if(Object.keys(campaignStrategyState.player).length||Object.keys(campaignStrategyState.enemy).length)throw Error('Skill reset leak');
}`,env);
vm.runInContext(`{
 gameMode='campaign';campaignId='korean_war';campaignMission=5;campaignSide='people';playerFaction='soviet';initCampaignGame();turn='player';
 const skill=getCampaignStrategies().find(s=>s.kind==='summon');if(getStrategyReinforcementType(skill,'player')!=='cp_rifle')throw Error('Chosin spawns wrong faction');
 const before=units.length;for(let y=DEPLOY_ZONE.player.y1;y<=DEPLOY_ZONE.player.y2;y++)for(let x=DEPLOY_ZONE.player.x1;x<=DEPLOY_ZONE.player.x2;x++)if(!getUnitAt(x,y))spawnUnit('cp_rifle','player',x,y);
 const filled=units.length;if(useCampaignStrategy(skill.id)||units.length!==filled||campaignStrategyState.player[skill.id])throw Error('Full-zone skill consumed cooldown or overlapped');
 const troop=units.find(u=>u.type==='cp_rifle');troop.trapImmobilized=true;campaignStrategyChoice.player='mountain_march';useCampaignStrategy('mountain_march');if(getEffectiveMoveRange(troop)!==0)throw Error('Move boost freed trap victim');
 gameMode='headquarters';if(getCampaignStrategies().length||useCampaignStrategy(skill.id))throw Error('Campaign skill leaked into ordinary game');
}`,env);
console.log('PASS: all 5 campaigns × both factions × missions 1/3/4/5 have 2 skills, effects/cooldowns/expiry, AI use, clean reset, Chosin roster, full deployment rejection and trap immobilization');
vm.runInContext(`campaignStrategySelectDialog.showModal=function(){this.open=true};campaignStrategySelectDialog.close=function(){this.open=false};`,env);
for(const id of Object.keys(vm.runInContext('CAMPAIGN_STRATEGIES',env)))for(const mission of [3,4])for(const side of ['nationalist','people'])for(const index of [0,1])vm.runInContext(`{
 gameMode='campaign';campaignId='${id}';selectedCampaignMission=${mission};campaignMission=1;campaignSide='nationalist';gameOver=false;
 startCampaignMission('${side}');
 if(!campaignStrategySelectDialog.open||!campaignStrategyPendingStart)throw Error('No pre-battle choice');
 const skills=getCampaignStrategies(),chosen=skills[${index}],other=skills[1-${index}];
 if(!chooseCampaignStrategy(chosen.id)||campaignStrategySelectDialog.open||campaignMission!==${mission}||campaignStrategyChoice.player!==chosen.id)throw Error('Chosen skill start failed');
 if(useCampaignStrategy(other.id)||canUseCampaignStrategy(other.id))throw Error('Unselected player skill usable');
 if(chosen.kind==='heal')for(const u of getStrategyLivingUnits('player'))u.hp=Math.max(1,u.hp-50);
 if(canUseCampaignStrategy(chosen.id)&&!useCampaignStrategy(chosen.id))throw Error('Selected skill cannot be used');
 turn='enemy';executeAI();if(Object.keys(campaignStrategyState.enemy).some(k=>k!==campaignStrategyChoice.enemy)||Object.keys(campaignStrategyState.enemy).length>1)throw Error('AI used both skills');
 const selected=campaignStrategyChoice.player;initCampaignGame();if(campaignStrategyChoice.player!==selected)throw Error('Restart lost chosen skill');
}`,env);
vm.runInContext(`{const previousMode=gameMode,previousSide=campaignSide,previousMission=campaignMission;selectedCampaignMission=3;startCampaignMission('people');cancelCampaignStrategySelection();if(campaignStrategyPendingStart||campaignStrategySelectDialog.open||gameMode!==previousMode||campaignSide!==previousSide||campaignMission!==previousMission)throw Error('Skill cancel failed');}`,env);
console.log('PASS: all campaigns both factions can choose either skill before missions 3/4; other skill blocked, AI chooses one, restart retains choice and cancel restores faction selection');
vm.runInContext(fs.readFileSync('assets/unit-passive-traits.js','utf8'),env);
vm.runInContext(`{
 gameMode='campaign';campaignId='korean_war';campaignMission=4;campaignSide='nationalist';initCampaignGame();turnNum=6;
 const tank=units.find(u=>u.type==='kr_un_pershing');map[tank.y][tank.x].terrain=8;
 if(getEffectiveMoveRange(tank)!==unitTraitOriginalMove(tank)+1)throw Error('Road mobility missing');
 map[tank.y][tank.x].terrain=0;if(getEffectiveMoveRange(tank)!==unitTraitOriginalMove(tank))throw Error('Road buff leaked into plains');
 tank.trapImmobilized=true;map[tank.y][tank.x].terrain=8;if(getEffectiveMoveRange(tank)!==0)throw Error('Road trait bypassed trap');
 const rifle=units.find(u=>u.type==='kr_un_rifle');map[rifle.y][rifle.x].terrain=7;
 if(getTileDefenseBonus(rifle,rifle.x,rifle.y)!==unitTraitOriginalDefense(rifle,rifle.x,rifle.y)+5)throw Error('Infantry trench trait missing');
 map[rifle.y][rifle.x].terrain=1;if(getTileDefenseBonus(rifle,rifle.x,rifle.y)!==unitTraitOriginalDefense(rifle,rifle.x,rifle.y))throw Error('Trench bonus leaked into forest');
 const jeep=units.find(u=>u.type==='kr_un_jeep');if(hasInfantryTrenchTraining(jeep))throw Error('Jeep given infantry trench bonus');
 selectedUnitId=rifle.id;render();updateUI();
}`,env);
console.log('PASS: road-start tank mobility +1, infantry trench defense +5, terrain/jeep isolation, immobilization preserved and trait UI');
vm.runInContext(`{
 gameMode='campaign';campaignId='chinese_civil_war';
 for(const side of ['nationalist','people'])for(const mission of [1,2,3,4,5]){
  campaignSide=side;campaignMission=mission;
  for(const owner of ['player','enemy'])for(const skill of getCampaignStrategies(owner)){
   const early=mission<=3,expected={us_aid:early?60:180,national_rally:early?8:25,people_mobilize:early?10:2,soviet_at:early?20:35};
   if((skill.kind==='summon'?skill.count:skill.amount)!==expected[skill.id])throw Error('Chinese early skill scaling incorrect');
  }
 }
}`,env);
console.log('PASS: Chinese missions 1/2/3 skills reduced for both sides/player/AI; missions 4/5 retain full strength');
for(const mission of [1,2,3])vm.runInContext(`{
 gameMode='campaign';campaignId='chinese_civil_war';campaignMission=${mission};campaignSide='nationalist';playerFaction='nato';initCampaignGame();turn='player';units=[];
 map[3][3].terrain=0;map[3][4].terrain=0;map[3][5].terrain=0;const infantry=spawnUnit('shock','player',3,3),second=spawnUnit('shock','player',4,3),tank=spawnUnit('medium','player',5,3);infantry.hp=20;second.hp=30;tank.hp=10;
 let skill=getCampaignStrategies().find(s=>s.id==='us_aid');campaignStrategyChoice.player=skill.id;const money=gold.player;
 if(!useCampaignStrategy(skill.id)||gold.player!==money+60||infantry.hp!==35||second.hp!==30||tank.hp!==10)throw Error('Small supply effect incorrect');
 skill=getCampaignStrategies().find(s=>s.id==='national_rally');campaignStrategyChoice.player=skill.id;
 if(!useCampaignStrategy(skill.id)||getActiveCampaignStrategyBonus('player','defense')!==8||getActiveCampaignStrategyBonus('player','attack'))throw Error('Temporary defense effect incorrect');
 if(getTileDefenseBonus(infantry,3,3)!==campaignStrategyDefense(infantry,3,3)+8||getTileDefenseBonus(tank,5,3)!==campaignStrategyDefense(tank,5,3))throw Error('Defense affected tank');
 campaignSide='people';campaignStrategyState.player={};
 skill=getCampaignStrategies().find(s=>s.id==='people_mobilize');campaignStrategyChoice.player=skill.id;const oldCount=units.length,oldMove=getEffectiveMoveRange(infantry),tankMove=getEffectiveMoveRange(tank),oldAttack=getEffectiveAtk(infantry,tank);
 if(!useCampaignStrategy(skill.id)||units.length!==oldCount||getEffectiveMoveRange(infantry)!==oldMove||getEffectiveAtk(infantry,tank)!==oldAttack+10||getEffectiveMoveRange(tank)!==tankMove)throw Error('DP28 light weapons support incorrect');
 skill=getCampaignStrategies().find(s=>s.id==='soviet_at');campaignStrategyChoice.player=skill.id;const firstHp=infantry.hp,secondHp=second.hp;
 if(!useCampaignStrategy(skill.id)||second.hp!==secondHp+20||infantry.hp!==firstHp||tank.hp!==10||getActiveCampaignStrategyBonus('player','antitank'))throw Error('Captured medicine incorrect');
 turnNum++;if(getActiveCampaignStrategyBonus('player','defense')||getActiveCampaignStrategyBonus('player','infantryattack'))throw Error('Early skills did not expire');
}`,env);
console.log('PASS: early China renamed supply/defense/guidance/medicine effects, small values, single-patient healing, infantry-only bonuses and expiry');
vm.runInContext(fs.readFileSync('assets/vietnam-phase-skills.js','utf8'),env);
for(const mission of [1,2,3,4,5])for(const side of ['nationalist','people'])vm.runInContext(`{
 gameMode='campaign';campaignId='vietnam_war';campaignMission=${mission};campaignSide='${side}';playerFaction=campaignSide==='nationalist'?'nato':'soviet';selectedMap=VIETNAM_WAR_MISSION_MAPS[campaignMission];initCampaignGame();turn='player';
 const skills=getCampaignStrategies();if(skills.length!==2)throw Error('Vietnam skill pair missing');
 if(campaignSide==='people'){
  const first=skills[0],second=skills[1];
  if(campaignMission<=2&&(first.name!=='소련의 중화기 지원'||first.amount!==20||first.image!=='assets/skill-vn-dshk-support-v2-model.svg'))throw Error('Heavy weapon support missing');
  if(campaignMission===3&&(first.name!=='강변 기습대 증원'||getStrategyReinforcementType(first,'player')!=='vn_boarding_raider'))throw Error('Boarding raid skill missing');
  if(campaignMission<=3&&(second.name!=='해방구 군자금 조달'||second.amount!==100))throw Error('Landlord skill missing');
  if(campaignMission>=4&&(first.name!=='미 제국주의 타도'||second.kind!=='equipment'))throw Error('Late communist skills missing');
 }else if(campaignMission>=3&&skills[0].name!=='미합중국의 강력한 지원')throw Error('US support missing');
 for(const skill of skills){campaignStrategyChoice.player=skill.id;if(skill.kind==='heal')for(const u of getStrategyLivingUnits('player'))u.hp=Math.max(1,u.maxHp-40);if(canUseCampaignStrategy(skill.id)&&!useCampaignStrategy(skill.id))throw Error('Phase skill failed');}
 render();updateUI();turn='enemy';executeAI();
}`,env);
vm.runInContext(`{
 gameMode='campaign';campaignId='vietnam_war';campaignMission=4;campaignSide='people';playerFaction='soviet';initCampaignGame();turn='player';units=[];
 const infantry=spawnUnit('people_elite','player',4,1),tank=spawnUnit('medium','enemy',6,1),support=spawnUnit('vietnam_medic','player',5,1);infantry.hp=50;
 const attack=getEffectiveAtk(infantry,tank);campaignStrategyChoice.player='ambush_command';if(!useCampaignStrategy('ambush_command')||infantry.hp!==70||getEffectiveAtk(infantry,tank)!==attack+30||getEffectiveAtk(support,tank)!==0)throw Error('Equipment effect incorrect');
 turnNum++;if(getEffectiveAtk(infantry,tank)!==attack)throw Error('Equipment bonus did not expire');
 campaignSide='nationalist';campaignMission=3;turn='player';gold.player=100;turnNum=2;resetTurnState();if(gold.player!==85)throw Error('Bribe loss missing');resetTurnState();if(gold.player!==85)throw Error('Duplicate bribe loss');
 campaignMission=2;gold.player=100;turnNum=3;resetTurnState();if(gold.player!==100)throw Error('Early government bribe leaked');
 const normal=vietnamPhaseAttack(infantry,tank);if(getEffectiveAtk(infantry,tank)!==Math.max(1,Math.round(normal*.85)))throw Error('Ngo penalty missing');
 campaignSide='people';if(getEffectiveAtk(infantry,tank)!==vietnamPhaseAttack(infantry,tank))throw Error('Ngo penalty affects North');
 campaignMission=3;campaignSide='people';initCampaignGame();turn='player';campaignStrategyChoice.player='jungle_reinforce';const before=units.filter(u=>u.type==='vn_boarding_raider').length;
 if(!useCampaignStrategy('jungle_reinforce')||units.filter(u=>u.type==='vn_boarding_raider').length!==before+2)throw Error('Raid does not spawn two new units');
 for(const m of [1,2,4,5])if(getCampaignRoster('people',m).includes('vn_boarding_raider'))throw Error('Raider roster leaked');
}`,env);
console.log('PASS: Vietnam 1-5 both factions phase-specific skill pairs, DShK photo, raid units, Soviet equipment/expiry, unarmed medics, Ngo penalty and once-per-turn bribe');
