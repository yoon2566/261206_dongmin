const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync('check-campaign-art-remodel.cjs','utf8').split("console.log('PASS actual local script load order');")[0];
eval(source.replace("const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');",'').replace('const html=','var loadedHtml=').replace('html.matchAll','loadedHtml.matchAll').replaceAll("fs.readFileSync('cold-war-tank-game.html'","fs.readFileSync('cold-war-beta.html'"));
vm.runInContext(`for(const side of ['nationalist','people']){
 gameMode='campaign';campaignId='europe_total_war';campaignSide=side;playerFaction=side==='nationalist'?'nato':'soviet';campaignMission=2;selectedCampaignMission=2;initCampaignGame();
 const west=rhineOwner('nationalist'),east=rhineOwner('people');
 assert.equal(units.filter(u=>u.type==='eu_weser_post'&&u.owner===west).length,2);
 assert.equal(units.filter(u=>u.type==='eu_hu_mechanized'&&u.owner===east).length,1);
 const flak=units.filter(u=>u.type==='eu_nato_flak88'&&u.owner===west);assert.equal(flak.length,2);assert(flak.some(u=>u.x===5&&u.y===14));assert(flak.some(u=>u.x===17&&u.y===14));
 assert.equal(new Set(units.map(u=>u.x+','+u.y)).size,units.length);
 assert(collectCampaignArchiveUnits().some(e=>e.type==='eu_hu_mechanized'&&e.side==='people'));
 assert(!isUnitTypeAvailableToFaction('eu_hu_mechanized','soviet'));
 campaignMission=1;selectedCampaignMission=1;initCampaignGame();assert(!units.some(u=>['eu_hu_mechanized','eu_weser_post'].includes(u.type)));
 gameMode='campaign';campaignId='europe_total_war';campaignSide=side;playerFaction=side==='nationalist'?'nato':'soviet';campaignMission=3;selectedCampaignMission=3;initCampaignGame();gameOver=false;campaignTurnsElapsed=0;
 for(const owner of ['player','enemy']){assert.equal(units.filter(u=>u.owner===owner&&u.type==='hq').length,1);assert.equal(units.filter(u=>u.owner===owner&&u.type==='eu_objective_hq').length,1);assert.equal(units.filter(u=>u.owner===owner&&u.type==='eu_objective_camp').length,2);}
 const cells=units.map(u=>u.x+','+u.y);assert.equal(new Set(cells).size,cells.length);
 assert.equal(checkVictory(),false);assert.equal(window.rhineMissionThreeTargets.progress('enemy').hq,0);
 const hq=units.find(u=>u.owner==='enemy'&&u.type==='hq');hq.hp=0;assert.equal(checkVictory(),false);
 units=units.filter(u=>u!==hq);assert.equal(window.rhineMissionThreeTargets.progress('enemy').hq,1);
 const saved=JSON.stringify(units);units=JSON.parse(saved);assert.equal(window.rhineMissionThreeTargets.progress('enemy').hq,1);
 units.filter(u=>u.owner==='enemy'&&u.type==='eu_objective_hq').forEach(u=>u.hp=0);assert.equal(checkVictory(),false);
 const camps=units.filter(u=>u.owner==='enemy'&&u.type==='eu_objective_camp');camps[0].hp=0;assert.equal(checkVictory(),false);camps[1].hp=0;assert.equal(checkVictory(),true);assert.equal(document.getElementById('victoryText').textContent,'임무 성공');
 gameOver=false;campaignTurnsElapsed=0;initCampaignGame();gameOver=false;units.filter(u=>u.owner==='player'&&['hq','eu_objective_hq','eu_objective_camp'].includes(u.type)).forEach(u=>u.hp=0);assert(checkVictory());assert.equal(document.getElementById('victoryText').textContent,'임무 실패');
}
`,env);console.log('PASS both factions, exact targets, no overlaps, partial kills, removed units, serialized progress, victory and defeat');
