const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync('check-campaign-art-remodel.cjs','utf8').split("console.log('PASS actual local script load order');")[0];
eval(source.replace("const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');",'').replace('const html=','var loadedHtml=').replace('html.matchAll','loadedHtml.matchAll').replaceAll("fs.readFileSync('cold-war-tank-game.html'","fs.readFileSync('cold-war-beta.html'"));
const pen=new Proxy({},{get:()=>()=>{},set:()=>true});env.pen=pen;
vm.runInContext(`const originalBofors=drawBofors40mm;let hits=0;drawBofors40mm=()=>{hits++;};
for(const id of ['europe_total_war','middle_east_1973'])for(const facing of ['up','right','down','left']){
gameMode='campaign';campaignId=id;campaignMission=1;campaignSide='nationalist';playerFaction='nato';const before=hits;
assert(unitModelRegistry.draw(pen,10,10,18,{...UNITS.aa_gun,type:'aa_gun',owner:'player',id:1,facing}));assert.equal(hits,before+1);}
drawBofors40mm=originalBofors;`,env);
const {createCanvas}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');const c=createCanvas(600,480),ctx=c.getContext('2d');ctx.fillStyle='#526448';ctx.fillRect(0,0,600,480);env.drawBofors40mm(ctx,300,225,130,'up');env.drawBofors40mm(ctx,500,415,18,'up');fs.writeFileSync('bofors-restored-review.png',c.toBuffer('image/png'));
console.log('PASS preview model selected in both beta campaigns and four directions');
