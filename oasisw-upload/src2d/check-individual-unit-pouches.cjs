const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync('check-campaign-art-remodel.cjs','utf8').split("console.log('PASS actual local script load order');")[0];
eval(source.replace("const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');",'').replace('const html=','var loadedHtml=').replace('html.matchAll','loadedHtml.matchAll'));
let depth=0;env.pen=new Proxy({},{get(t,k){if(k.includes('Gradient'))return()=>({addColorStop(){}});return(...args)=>{if(k==='save')depth++;if(k==='restore')depth--;assert(depth>=0);for(const v of args)if(typeof v==='number')assert(Number.isFinite(v));};},set(){return true;}});
vm.runInContext(`gameMode='headquarters';const pouchStats=JSON.stringify(UNITS);for(const [type,countries]of Object.entries(INDIVIDUAL_UNIT_POUCHES))for(const country of Object.keys(countries)){
 const a=skirmishPersonnelProfile(type,country==='usa'?'nato':'soviet');a.country=country;
 assert(individualUnitPouchLayout(a,a.role).length>0,type);drawIndividualUnitPouches(pen,a,a.role);
 for(const pose of ['stand','kneel'])for(const role of [a.role,'ammunition'])skirmishRoleFigure(pen,0,0,1,a,pose,role);
}assert.notDeepEqual(INDIVIDUAL_UNIT_POUCHES.shock.usa,INDIVIDUAL_UNIT_POUCHES.recon.usa);assert.notDeepEqual(INDIVIDUAL_UNIT_POUCHES.inf_su_ags17.ussr,INDIVIDUAL_UNIT_POUCHES.inf_su_svd.ussr);
assert.equal(individualUnitPouchLayout({type:'wp_hu_capital',country:'ussr'},'rifle').length,0);assert.equal(individualUnitPouchLayout({type:'wp_ro_guard',country:'usa'},'rifle').length,0);
gameMode='campaign';assert.equal(individualUnitPouchLayout({type:'shock',country:'usa'},'rifle').length,0);assert.equal(JSON.stringify(UNITS),pouchStats);`,env);assert.equal(depth,0);
const {createCanvas,GlobalFonts}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');GlobalFonts.registerFromPath('C:/Windows/Fonts/malgun.ttf','Malgun Gothic');
const list=vm.runInContext(`Object.entries(INDIVIDUAL_UNIT_POUCHES).flatMap(([type,countries])=>Object.keys(countries).map(country=>({type,country,name:UNITS[type]?.name||type})))`,env);
const canvas=createCanvas(1200,Math.ceil(list.length/4)*240),ctx=canvas.getContext('2d');ctx.fillStyle='#14292b';ctx.fillRect(0,0,canvas.width,canvas.height);
for(let i=0;i<list.length;i++){const {type,country,name}=list[i],x=(i%4)*300,y=Math.floor(i/4)*240;ctx.fillStyle=country==='usa'?'#435b43':'#565e40';ctx.fillRect(x+6,y+6,288,228);ctx.fillStyle='#e1dfc5';ctx.font='13px "Malgun Gothic"';ctx.fillText((country==='usa'?'미국 · ':'소련 · ')+name,x+15,y+27);vm.runInContext("gameMode='headquarters';playerFaction="+JSON.stringify(country==='usa'?'nato':'soviet')+';',env);const u={...vm.runInContext('UNITS['+JSON.stringify(type)+']',env),type,owner:'player',id:-999,facing:'up'};env.drawSkirmishDetailedInfantry(ctx,x+135,y+130,58,u,country==='usa'?'nato':'soviet');}
fs.writeFileSync('individual-pouches-review.png',canvas.toBuffer('image/png'));console.log('PASS '+list.length+' individual unit/faction pouch layouts, poses, assistant roles, no ceremonial pouches or campaign leakage; preview generated');
