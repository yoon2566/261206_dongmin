const path=require('node:path');
const {pathToFileURL}=require('node:url');
const runtime=path.join(require('node:os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,runtime]}));
(async()=>{const b=await chromium.launch({channel:process.env.CHINA_TEST_BROWSER||'chrome',headless:true});try{const p=await b.newPage();await p.goto(pathToFileURL(path.join(__dirname,'cold-war-tank-game.html')).href);
 const result=await p.evaluate(()=>{
  const check=(v,m)=>{if(!v)throw Error(m);};gameMode='campaign';campaignId='chinese_civil_war';
  for(let mission=1;mission<=5;mission++)for(const side of ['nationalist','people']){
   campaignMission=mission;campaignSide=side;playerFaction=side==='nationalist'?'nato':'soviet';
   const before=chinaLateArtStrategies(),after=getCampaignStrategies(),strip=s=>{const {image,imageSize,...rest}=s;return rest;};
   const oldSkills=before.filter(s=>!(mission===5&&side==='people'&&s.id==='people_mobilize')),newSkills=after.filter(s=>!(mission===5&&side==='people'&&s.id==='people_mobilize'));check(JSON.stringify(oldSkills.map(strip))===JSON.stringify(newSkills.map(strip)),'Unrelated balance changed');
   if(mission===5&&side==='people'){const tank=after.find(s=>s.id==='people_mobilize');check(tank.name==='미제 전차 노획'&&tank.count===1&&tank.cooldown===5&&tank.unitType==='ccw_captured_m4','Tank support definition');}
   if(mission>=4)for(const skill of after)check(skill.image.includes('skill-china-')&&skill.image.endsWith('.svg'),'Generic late icon remained');
   if(mission<=3)check(JSON.stringify(before)===JSON.stringify(after),'Early skill changed');
  }
  const entries=collectEncyclopediaSkills().filter(s=>s.campaign==='chinese_civil_war'&&s.missions.some(m=>m>=4));check(entries.length>=5,'Missing late encyclopedia entries');check(entries.every(s=>s.image.includes('skill-china-')),'Wrong encyclopedia image');
  const reward=collectCampaignArchiveUnits().filter(e=>e.type==='ccw_captured_m4');
  check(reward.length===1&&reward[0].campaign==='chinese_civil_war'&&reward[0].side==='people'&&String(reward[0].missions)==='5'&&reward[0].skillOnly,'Missing or incorrectly listed reward');
  check(filterCampaignArchiveUnits(reward,{query:'미제 전차 노획'}).length===1,'Skill name search missed the reward');
  check(!getCampaignRoster('people',5).includes(reward[0].type),'Reward leaked into shop');
  for(const side of ['people','nationalist']){
   gameMode='campaign';campaignId='chinese_civil_war';campaignMission=5;campaignSide=side;playerFaction=side==='people'?'soviet':'nato';selectedMap=CAMPAIGN_MISSION_MAPS[5];initCampaignGame();hangangEventStage=null;gameOver=false;
   const owner=side==='people'?'player':'enemy';turn=owner;campaignStrategyChoice[owner]='people_mobilize';campaignStrategyState[owner]={};
   const n=units.filter(u=>u.type==='ccw_captured_m4').length,g=gold[owner];check(useCampaignStrategy('people_mobilize',owner,owner==='enemy'),'Tank skill activation');check(units.filter(u=>u.type==='ccw_captured_m4').length===n+1,'Tank not spawned');check(gold[owner]===g,'Tank aid charged funds');check(!canUseCampaignStrategy('people_mobilize',owner),'Cooldown not enforced');check(campaignStrategyState[owner].people_mobilize.ready===turnNum+5,'Wrong cooldown');
   const arrival=units.find(u=>u.type==='ccw_captured_m4'&&u.owner===owner);
   check(arrival?.purchaseCost===0&&arrival.hasMoved&&arrival.hasAttacked,'Incorrect cost or arrival turn state');
   const count=units.length;buyUnit('ccw_captured_m4');check(units.length===count,'Skill-only tank purchased');
  }
  return entries.map(s=>s.image);
 });
 for(const image of new Set(result))await p.evaluate(async url=>{
  const img=new Image();img.src=url;await img.decode();if(!img.naturalWidth)throw Error('Image unavailable '+url);
 },image);
 console.log('PASS: updated campaign/encyclopedia artwork; player and AI tank support spawns one free captured M4 with five-turn cooldown; direct purchase blocked; unrelated skills and early missions unchanged');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
