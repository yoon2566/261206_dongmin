const fs=require('fs'),vm=require('vm'),assert=require('assert');
const {createCanvas,GlobalFonts}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');
if(fs.existsSync('C:/Windows/Fonts/malgun.ttf'))GlobalFonts.registerFromPath('C:/Windows/Fonts/malgun.ttf','sans-serif');
const html=fs.readFileSync('cold-war-tank-game.html','utf8');
for(const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))new vm.Script(m[1]);
const box={MAPS:{}};vm.createContext(box);
const a=html.indexOf('MAPS.vietnam3_tonkin_gulf ='),b=html.indexOf('\n};',a)+3;
assert(a>=0&&b>a);vm.runInContext(html.slice(a,b),box);
vm.runInContext(fs.readFileSync('assets/tonkin-scene.js','utf8'),box);
const grid=box.MAPS.vietnam3_tonkin_gulf.data.map(row=>row.map(terrain=>({terrain})));
assert.equal(grid.length,15);assert(grid.every(row=>row.length===15));
const before=JSON.stringify(grid),canvas=createCanvas(900,900),ctx=canvas.getContext('2d');
for(const size of [30,60,90]){ctx.save();box.drawTonkinScene(ctx,grid,size);box.drawTonkinTacticalGrid(ctx,grid,size);ctx.restore();}
assert.equal(JSON.stringify(grid),before,'Scene changed gameplay terrain');
box.drawTonkinScene(ctx,grid,60);box.drawTonkinTacticalGrid(ctx,grid,60);
for(const name of ['drawShipBridgeCommandCenter','drawNavalSailorSquad','drawCoastalCombatBoat']){
    const start=html.indexOf('function '+name+'('),end=/\r?\nfunction\s/.exec(html.slice(start+1));assert(start>=0&&end);vm.runInContext(html.slice(start,start+1+end.index),box);
}
box.drawShipBridgeCommandCenter(ctx,450,810,24,{hp:600,maxHp:600});
for(const [x,y]of [[6,12],[8,12],[7,11]])box.drawNavalSailorSquad(ctx,(x+.5)*60,(y+.5)*60,15,'up');
for(const x of [0,14])box.drawCoastalCombatBoat(ctx,(x+.5)*60,450,19,'down','people');
fs.writeFileSync('tonkin-scene-preview.png',canvas.toBuffer('image/png'));
// Verify dedicated HUD reads the actual objective and correct US owner.
const elements={},el=id=>elements[id]??={};
Object.assign(box,{isVietnamShipboardBattle:()=>true,document:{body:{classList:{toggle(){}}},getElementById:el},campaignSide:'people',units:[{vietnamObjective:true,hp:450,maxHp:600}],campaignTurnsElapsed:3,vietnamUSLosses:{player:0,enemy:2},getCampaignTurnLimit:()=>16,getVietnamWarObjectiveHp:()=>600,getVietnamWarEconomy:()=>[800,750,90,85],getVietnamIncomeAfterLosses:(owner,base)=>Math.max(0,base-box.vietnamUSLosses[owner]*25)});
const uiStart=html.indexOf('function updateUI() {')+'function updateUI() {'.length,uiEnd=html.indexOf('    if (!playerFaction) return;',uiStart);
assert(uiEnd>uiStart);vm.runInContext(html.slice(uiStart,uiEnd),box);
assert.equal(el('tonkinUSLosses').textContent,'2개 부대');assert.equal(el('tonkinUSSupply').textContent,'35G/턴');assert.equal(el('tonkinBridgeMeter').value,450);
for(const p of ['assets/tonkin-ui.css','assets/game-ui.css']){const css=fs.readFileSync(p,'utf8').replace(/\/\*[\s\S]*?\*\//g,'');let depth=0;for(const ch of css){if(ch==='{')depth++;if(ch==='}')depth--;assert(depth>=0);}assert.equal(depth,0,p);}
console.log('Real Canvas scene rendered at 3 sizes; terrain unchanged; attacker HUD objective/loss/supply values passed; syntax/CSS passed');
