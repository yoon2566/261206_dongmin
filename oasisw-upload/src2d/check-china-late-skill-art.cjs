const {chromium}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});try{const p=await b.newPage();await p.goto('file:///C:/Users/SW/Desktop/opencode/cold-war-tank-game.html');
 const result=await p.evaluate(()=>{
  const check=(v,m)=>{if(!v)throw Error(m);};gameMode='campaign';campaignId='chinese_civil_war';
  for(let mission=1;mission<=5;mission++)for(const side of ['nationalist','people']){
   campaignMission=mission;campaignSide=side;playerFaction=side==='nationalist'?'nato':'soviet';
   const before=chinaLateArtStrategies(),after=getCampaignStrategies(),strip=s=>{const {image,imageSize,...rest}=s;return rest;};
   const oldSkills=before.filter(s=>!(mission===5&&side==='people'&&s.id==='people_mobilize')),newSkills=after.filter(s=>!(mission===5&&side==='people'&&s.id==='people_mobilize'));check(JSON.stringify(oldSkills.map(strip))===JSON.stringify(newSkills.map(strip)),'Unrelated balance changed');
   if(mission===5&&side==='people'){const tank=after.find(s=>s.id==='people_mobilize');check(tank.name==='소련 전차대대 지원'&&tank.count===1&&tank.cooldown===5&&tank.unitType==='ccw_soviet_t34','Tank support definition');}
   if(mission>=4)for(const skill of after)check(skill.image.includes('skill-china-')&&skill.image.endsWith('.svg'),'Generic late icon remained');
   if(mission<=3)check(JSON.stringify(before)===JSON.stringify(after),'Early skill changed');
  }
  const entries=collectEncyclopediaSkills().filter(s=>s.campaign==='chinese_civil_war'&&s.missions.some(m=>m>=4));check(entries.length>=5,'Missing late encyclopedia entries');check(entries.every(s=>s.image.includes('skill-china-')),'Wrong encyclopedia image');
  for(const side of ['people','nationalist']){
   gameMode='campaign';campaignId='chinese_civil_war';campaignMission=5;campaignSide=side;playerFaction=side==='people'?'soviet':'nato';selectedMap=CAMPAIGN_MISSION_MAPS[5];initCampaignGame();hangangEventStage=null;gameOver=false;
   const owner=side==='people'?'player':'enemy';turn=owner;campaignStrategyChoice[owner]='people_mobilize';campaignStrategyState[owner]={};
   const n=units.filter(u=>u.type==='ccw_soviet_t34').length,g=gold[owner];check(useCampaignStrategy('people_mobilize',owner,owner==='enemy'),'Tank skill activation');check(units.filter(u=>u.type==='ccw_soviet_t34').length===n+1,'Tank not spawned');check(gold[owner]===g,'Tank aid charged funds');check(!canUseCampaignStrategy('people_mobilize',owner),'Cooldown not enforced');check(campaignStrategyState[owner].people_mobilize.ready===turnNum+5,'Wrong cooldown');
   const count=units.length;buyUnit('ccw_soviet_t34');check(units.length===count,'Skill-only tank purchased');
  }
  return entries.map(s=>s.image);
 });
 for(const path of new Set(result)){const r=await p.request.get('http://localhost:8765/'+path);if(!r.ok())throw Error('Image unavailable '+path);}
 console.log('PASS: updated campaign/encyclopedia artwork; player and AI tank support spawns one free T-34 with five-turn cooldown; direct purchase blocked; unrelated skills and early missions unchanged');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
