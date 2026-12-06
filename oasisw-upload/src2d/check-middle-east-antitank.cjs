const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync('check-campaign-art-remodel.cjs','utf8').split("console.log('PASS actual local script load order');")[0];
eval(source.replace("const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');",'').replace('const html=','var loadedHtml=').replace('html.matchAll','loadedHtml.matchAll').replaceAll("fs.readFileSync('cold-war-tank-game.html'","fs.readFileSync('cold-war-beta.html'"));
vm.runInContext(`gameMode='campaign';campaignId='middle_east_1973';campaignMission=1;campaignSide='people';playerFaction='soviet';
assert(getCampaignRoster('people',1).includes('me_eg_sagger'));assert(!getCampaignRoster('people',3).includes('me_eg_sagger'));
assert(getCampaignRoster('nationalist',1).includes('me_il_at_team'));assert(!getCampaignRoster('nationalist',1).includes('me_eg_sagger'));
assert(isUnitTypeAvailableToFaction('me_eg_sagger','soviet'));assert(!isUnitTypeAvailableToFaction('me_eg_sagger','nato'));
campaignMission=3;assert(!isUnitTypeAvailableToFaction('me_eg_sagger','soviet'));campaignMission=1;
assert(collectCampaignArchiveUnits().some(e=>e.type==='me_eg_sagger'&&e.missions.join(',')==='1,2,4,5'));
`,env);
let depth=0,ops=0;env.pen=new Proxy({},{get(t,k){if(k.includes('Gradient'))return()=>({addColorStop(){}});return(...args)=>{if(k==='save')depth++;if(k==='restore')depth--;assert(depth>=0);for(const x of args)if(typeof x==='number')assert(Number.isFinite(x));ops++;};},set(){return true;}});
vm.runInContext(`for(const type of ['me_il_at_team','me_eg_sagger'])for(const facing of ['up','down','left','right']){const u={...UNITS[type],type,id:1,owner:type==='me_il_at_team'?'enemy':'player',facing},before=JSON.stringify(u);assert(unitModelRegistry.draw(pen,50,50,20,u));assert.equal(JSON.stringify(u),before);}`,env);assert.equal(depth,0);
const {createCanvas}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');
const canvas=createCanvas(1100,500),c=canvas.getContext('2d');c.fillStyle='#172621';c.fillRect(0,0,1100,500);
for(const [i,type]of ['me_il_at_team','me_eg_sagger'].entries()){
 c.fillStyle='#d1c8a1';c.font='24px sans-serif';c.fillText(i?'EGYPT · 9M14 MALYUTKA':'ISRAEL · EARLY TOW',i*550+35,45);
 env.drawMiddleEastAntitankTeam(c,i*550+275,240,135,{type,id:-999});env.drawMiddleEastAntitankTeam(c,i*550+470,430,20,{type,id:-999});
}
fs.writeFileSync('middle-east-antitank-review.png',canvas.toBuffer('image/png'));
console.log('PASS faction/mission restrictions, encyclopedia entries, 8 model directions, unchanged units and balanced Canvas ('+ops+' ops)');
