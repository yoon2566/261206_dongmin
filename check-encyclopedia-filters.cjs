const {chromium}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  await page.goto('file:///C:/Users/SW/Desktop/opencode/cold-war-tank-game.html');
  await page.getByRole('button',{name:'▤ 백과사전',exact:true}).click();
  await page.locator('#encyclopediaSectionTabs [data-section="skills"]').click();
  await page.locator('#encyclopediaSkillControls').waitFor({state:'visible'});
  const before=await page.evaluate(()=>JSON.stringify([gameMode,campaignId,campaignMission,campaignSide,playerFaction,units,gold]));
  let contexts=0;
  for(const campaign of ['chinese_civil_war','slovak_spring','new_order','vietnam_war','korean_war']){
   await page.selectOption('#encyclopediaSkillCampaign',campaign);
   for(let mission=1;mission<=5;mission++){
    await page.selectOption('#encyclopediaSkillMission',String(mission));
    for(const side of ['nationalist','people']){
     await page.selectOption('#encyclopediaSkillSide',side);
     const data=await page.evaluate(()=>({count:document.querySelectorAll('#encyclopediaEntries article').length,entries:filterEncyclopediaSkills(collectEncyclopediaSkills(),{campaign:document.getElementById('encyclopediaSkillCampaign').value,mission:document.getElementById('encyclopediaSkillMission').value,side:document.getElementById('encyclopediaSkillSide').value})}));
     assert.equal(data.count,2,campaign+' '+mission+' '+side);assert(data.entries.every(e=>e.campaign===campaign&&e.side===side&&e.missions.includes(mission)));contexts++;
    }
   }
  }
  await page.selectOption('#encyclopediaSkillCampaign','all');await page.selectOption('#encyclopediaSkillMission','all');await page.selectOption('#encyclopediaSkillSide','all');
  const total=await page.locator('#encyclopediaEntries article').count();assert(total>40);
  await page.locator('#encyclopediaSearch').fill('소련의 경화기');assert(await page.locator('#encyclopediaEntries article').count()>0);assert(await page.locator('#encyclopediaEntries article').count()<total);
  await page.locator('#encyclopediaSearch').fill('없는스킬xyz');assert.equal(await page.locator('#encyclopediaEntries article').count(),0);
  await page.locator('#encyclopediaSearch').fill('');await page.selectOption('#encyclopediaSkillCampaign','skirmish');assert(await page.locator('#encyclopediaSkillMission').isDisabled());assert(await page.locator('#encyclopediaEntries article').count()>=8);
  const after=await page.evaluate(()=>JSON.stringify([gameMode,campaignId,campaignMission,campaignSide,playerFaction,units,gold]));assert.equal(before,after,'Encyclopedia changed battle state');
  await page.locator('#encyclopediaSectionTabs [data-section="units"]').click();assert(await page.locator('#encyclopediaUnitControls').isVisible());assert(!await page.locator('#encyclopediaSkillControls').isVisible());assert(await page.locator('#encyclopediaEntries article').count()>0);
  console.log('PASS: real browser tab switches, '+contexts+' campaign/mission/side filter combinations, all filters, search/no results, skirmish mission reset, and live battle state preservation');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
