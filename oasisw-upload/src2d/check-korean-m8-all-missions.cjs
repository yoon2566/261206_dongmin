const fs=require('fs');const {chromium}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{const page=await browser.newPage();await page.goto('file:///C:/Users/SW/Desktop/opencode/cold-war-tank-game.html');
 const preview=await page.evaluate(()=>{
  const check=(v,m)=>{if(!v)throw Error(m);};
  for(let mission=1;mission<=5;mission++){
   gameMode='campaign';campaignId='korean_war';campaignMission=mission;campaignSide='nationalist';playerFaction='nato';selectedMap='korea'+mission;initCampaignGame();turn='player';gameOver=false;gold.player=5000;
   check(getKoreanRoster().includes('kr_legacy_armor'),'M8 absent from roster');check(getUnitDisplayName('kr_legacy_armor','player').includes('M8'),'Wrong vehicle name');
   const n=units.length,g=gold.player;buyUnit('kr_legacy_armor');check(units.length===n+1,'M8 purchase mission '+mission);check(gold.player===g-UNITS.kr_legacy_armor.cost,'M8 cost');
   updateUI();check(!UNITS.kr_legacy_armor.atkNote.includes('92식'),'Stale note');check(document.querySelector('.buy-btn[data-unit-type="kr_legacy_armor"] .unit-name').textContent.includes('M8'),'Stale purchase label');
   const unit=units.at(-1);unit.hasMoved=false;unit.attacksUsed=0;unit.koreanSkillReady=1;unit.koreanSkillTurn=-1;check(canUseKoreanSkill(unit),'Cover ability lost');useKoreanUnitSkill(unit.id);check(unit.koreanCoverActive,'Cover not activated');
   drawKoreanUnitModel(document.getElementById('gameCanvas').getContext('2d'),100,100,40,'up','kr_legacy_armor');
  }
  const c=document.createElement('canvas');c.width=500;c.height=380;const ctx=c.getContext('2d');ctx.fillStyle='#172a24';ctx.fillRect(0,0,500,380);ctx.fillStyle='#e0e6cf';ctx.font='bold 24px sans-serif';ctx.textAlign='center';ctx.fillText('국군 M8 그레이하운드',250,42);drawKoreanUnitModel(ctx,250,192,110,'up','kr_legacy_armor');ctx.font='17px sans-serif';ctx.fillText('6륜 경장갑차 · 37mm포',250,348);return c.toDataURL('image/png');
 });fs.writeFileSync('korean-m8-preview.png',Buffer.from(preview.split(',')[1],'base64'));console.log('PASS: all five Korean mission rosters, M8 names, actual purchases/costs, UI labels, cover skill and model rendering');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
