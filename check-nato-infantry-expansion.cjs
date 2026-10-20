const {chromium}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage();await page.goto('file:///C:/Users/SW/Desktop/opencode/cold-war-tank-game.html');
 const report=await page.evaluate(()=>{
  const check=(v,m)=>{if(!v)throw Error(m);};const types=Object.keys(NATO_INFANTRY_ADDITIONS);check(types.length===3,'Three infantry required');
  for(const mode of ['headquarters','defense','multiplayer']){gameMode=mode;for(const t of types){check(isUnitTypeAvailableToFaction(t,'nato'),'NATO availability');check(!isUnitTypeAvailableToFaction(t,'soviet'),'Wrong faction');}}
  gameMode='campaign';for(const t of types)check(!isUnitTypeAvailableToFaction(t,'nato'),'Campaign leak');
  for(const mode of ['headquarters','defense']){
   gameMode=mode;campaignId='';playerFaction='nato';selectedMap='river_village';defenseDifficulty='very_easy';selectedStrategicSkill='intervention';initGame();turn='player';gameOver=false;gold.player=5000;
   for(const t of types){const n=units.length,g=gold.player;buyUnit(t);check(units.length===n+1&&units.at(-1).type===t,'Purchase '+t);check(gold.player===g-UNITS[t].cost,'Cost '+t);check(getPurchaseArmyGroup(t)==='general','Mixed army group');check(!canAttackTarget(units.at(-1),{type:'mig21',category:'air'}),'Infantry attacks jets');const u=units.at(-1);u.x=2;u.y=5;}
   const canadian=units.find(u=>u.type==='nato_ca_mechanized'),armor=units.find(u=>u.type==='hq');canadian.x=7;canadian.y=3;
   const before=getEffectiveAtk(canadian,{type:'shock',category:'infantry',owner:'enemy'}),defBefore=getTileDefenseBonus(canadian,7,3);
   spawnUnit('medium','player',8,3,{purchaseCost:0});const vehicle=units.at(-1);
   check(hasCanadianVehicleSupport(canadian),'Missing adjacent support');check(getEffectiveAtk(canadian,{type:'shock',category:'infantry',owner:'enemy'})===before+10,'Canadian attack bonus');check(getTileDefenseBonus(canadian,7,3)===defBefore+10,'Canadian defense bonus');vehicle.hp=0;check(!hasCanadianVehicleSupport(canadian),'Dead vehicle support');vehicle.hp=10;vehicle.owner='enemy';check(!hasCanadianVehicleSupport(canadian),'Enemy vehicle support');
   const milan=units.find(u=>u.type==='nato_uk_milan');check(getEffectiveAtk(milan,{type:'medium',category:'tank',owner:'enemy'})===145,'MILAN armor attack');check(milan.minRange===2&&milan.range===3,'MILAN range');
   playerFaction='soviet';const n=units.length,g=gold.player;buyUnit(types[0]);check(n===units.length&&g===gold.player,'Wrong faction purchase guard');
  }
  gameMode='headquarters';playerFaction='soviet';turnNum=1;gold.enemy=5000;units=[];check(types.includes(chooseAIProduction()),'AI does not buy new infantry');
  const c=document.createElement('canvas');c.width=500;c.height=500;const ctx=c.getContext('2d');for(const t of types)for(const face of ['up','down'])drawNatoInfantryAddition(ctx,200,200,80,face,t);for(const face of ['up','down'])drawPolishMotorRifleTruck(ctx,200,200,80,face);
  check(UNITS.polish_motor_rifle.category==='tank','Truck changed category');check(!isTransportableUnit({...UNITS.polish_motor_rifle,type:'polish_motor_rifle'}),'Truck can board APC');
  openUnitEncyclopedia();encyclopediaSelectedFaction='nato';encyclopediaSelectedCategory='infantry';document.getElementById('encyclopediaSearch').value='MILAN';renderUnitEncyclopedia();check(document.getElementById('encyclopediaEntries').textContent.includes('영국 MILAN'),'Missing encyclopedia entry');
  return 'PASS: actual browser; three infantry availability, purchases/costs/mixed army, campaign exclusion, jet restriction, MILAN damage/range, Canadian adjacency/death/enemy checks, AI production, both model orientations and encyclopedia';
 });console.log(report);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
