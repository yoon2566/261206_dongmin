const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync('check-campaign-art-remodel.cjs','utf8').split("console.log('PASS actual local script load order');")[0];
eval(source.replace("const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');",'').replace('const html=','var loadedHtml=').replace('html.matchAll','loadedHtml.matchAll'));
let depth=0,ops=0;env.pen=new Proxy({},{get(t,k){if(k.includes('Gradient'))return()=>({addColorStop(){}});return(...args)=>{if(k==='save')depth++;if(k==='restore')depth--;assert(depth>=0);for(const v of args)if(typeof v==='number')assert(Number.isFinite(v));ops++;};},set(){return true;}});
vm.runInContext(`const beforeStats=JSON.stringify(UNITS);const detailedOriginal=drawChineseCivilWarDetailedInfantry;let modelHits=0,contexts=0;
drawChineseCivilWarDetailedInfantry=(...args)=>{modelHits++;return detailedOriginal(...args);};
gameMode='campaign';campaignId='chinese_civil_war';
for(let mission=1;mission<=5;mission++)for(const side of ['nationalist','people']){
campaignMission=mission;campaignSide=side;playerFaction=side==='nationalist'?'nato':'soviet';
for(const type of getCampaignRoster(side,mission).filter(t=>UNITS[t]?.category==='infantry'))for(const owner of ['player','enemy'])for(const facing of ['up','right','down','left']){
 const u={...UNITS[type],type,owner,id:1,facing},before=JSON.stringify(u),hits=modelHits;assert(unitModelRegistry.draw(pen,50,50,UNITS[type].visSize,u));assert.equal(modelHits,hits+1);assert.equal(JSON.stringify(u),before);contexts++;
}}
assert.equal(JSON.stringify(UNITS),beforeStats);const hitsBefore=modelHits;
for(const id of ['korean_war','vietnam_war','slovak_spring','new_order','soviet_afghan','middle_east_1973','europe_total_war']){campaignId=id;campaignMission=1;campaignSide='nationalist';playerFaction='nato';drawChineseCivilWarInfantry(pen,50,50,15,'up','police','nationalist');}
assert.equal(modelHits,hitsBefore,'other campaigns changed through shared figure');
gameMode='headquarters';campaignId='chinese_civil_war';unitModelRegistry.draw(pen,50,50,15,{...UNITS.police,type:'police',owner:'player',id:1});assert.equal(modelHits,hitsBefore,'general play changed');
drawChineseCivilWarDetailedInfantry=detailedOriginal;globalThis.chineseModelContexts=contexts;
`,env);assert.equal(depth,0);
const {createCanvas}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');
const list=[['nationalist','police','KMT · GUARD'],['nationalist','national_assault','KMT · ASSAULT'],['nationalist','campaign_engineer','KMT · ENGINEERS'],['nationalist','marine','KMT · MARINES'],['nationalist','logistics','KMT · LOGISTICS'],['people','militia','PLA · RIFLEMEN'],['people','people_elite','PLA · MACHINE GUN'],['people','people_at','PLA · ANTI-TANK'],['people','people_engineer','PLA · ENGINEERS'],['people','people_saboteur','PLA · SAPPERS'],['people','logistics','PLA · LOGISTICS'],['people','protester','CIVILIAN LEVY'],['people','mountain','MOUNTAIN TROOPS'],['people','suicide_militia','SPECIAL GAME UNIT']];
const canvas=createCanvas(1540,670),c=canvas.getContext('2d');c.fillStyle='#172a23';c.fillRect(0,0,1540,670);c.fillStyle='#ded8ba';c.font='bold 22px sans-serif';c.fillText('CHINESE CIVIL WAR · REFERENCE-LED INFANTRY · MODEL REVIEW',25,33);
for(let i=0;i<list.length;i++){const [side,type,label]=list[i],col=i%7,row=Math.floor(i/7),x=col*220,y=55+row*300;c.fillStyle=side==='nationalist'?'#3f4938':'#334840';c.fillRect(x+5,y,210,288);c.fillStyle='#ddd8ba';c.font='bold 12px sans-serif';c.fillText(label,x+16,y+22);env.drawChineseCivilWarDetailedInfantry(c,x+110,y+138,73,{type,id:-999},side,type==='marine'?4:1);env.drawChineseCivilWarDetailedInfantry(c,x+178,y+256,15,{type,id:-999},side,type==='marine'?4:1);}
fs.writeFileSync('chinese-infantry-model-review.png',canvas.toBuffer('image/png'));
console.log('PASS '+env.chineseModelContexts+' roster/mission/owner/facing contexts; unchanged statistics/units; no shared-renderer leakage into seven campaigns or general play; finite balanced Canvas ('+ops+' ops)');
