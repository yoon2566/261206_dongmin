const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync('check-campaign-art-remodel.cjs','utf8').split("console.log('PASS actual local script load order');")[0];
eval(source.replace("const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');",'').replace('const html=','var loadedHtml=').replace('html.matchAll','loadedHtml.matchAll').replaceAll("fs.readFileSync('cold-war-tank-game.html'","fs.readFileSync('cold-war-beta.html'"));
vm.runInContext(`render=()=>{};updateUI=()=>{};startFactionMusic=()=>{};
for(const side of ['nationalist','people']){
 gameMode='campaign';campaignId='europe_total_war';campaignMission=3;selectedCampaignMission=3;campaignSide=side;playerFaction=side==='nationalist'?'nato':'soviet';initCampaignGame();
 const west=side==='nationalist'?'player':'enemy',east=west==='player'?'enemy':'player';
 assert.equal(units.filter(u=>u.type==='ks_fr_mp'&&u.owner===west).length,3);
 assert.equal(units.filter(u=>u.type==='ks_uk_bef'&&u.owner===west).length,3);
 const carriers=units.filter(u=>u.type.startsWith('ks_pl_skot')&&u.owner===east);assert.equal(carriers.length,3);for(const type of ['ks_pl_skot','ks_pl_skot_aa','ks_pl_skot_at'])assert.equal(carriers.filter(u=>u.type===type).length,1);
 assert.equal(units.filter(u=>u.type==='ks_pl_rifle').length,0);assert(!UNITS.ks_pl_rifle);
 for(const t of carriers){assert(!isGroundTransport(t));assert.equal(getTransportCargo(t).length,0);assert(!t.transportId);assert(UNITS[t.type].name.startsWith('폴란드 차량화 소총병 사단'));}
 const aa=carriers.find(u=>u.type==='ks_pl_skot_aa'),at=carriers.find(u=>u.type==='ks_pl_skot_at'),target={...UNITS.medium,type:'medium',owner:west,category:'tank',x:1,y:1},air={...UNITS.cobra,type:'cobra',owner:west,category:'air',x:1,y:1},foot={...UNITS.shock,type:'shock',owner:west,category:'infantry',x:1,y:1};
 assert(isAntiAirVehicle(aa));assert(canAttackTarget(aa,air));assert(!canAttackTarget(at,air));assert(getEffectiveAtk(aa,air)>aa.atk);assert(getEffectiveAtk(at,target)>getEffectiveAtk(at,foot));assert.equal(at.minRange,2);
 assert(!units.some(u=>u.owner===east&&u.category==='infantry'&&!u.transportId));
 const visible=units.filter(u=>!u.transportId);assert.equal(new Set(visible.map(u=>u.x+','+u.y)).size,visible.length);
 assert(getCampaignRoster('nationalist',3).includes('ks_fr_mp'));assert(!getCampaignRoster('people',3).includes('ks_fr_mp'));assert(!getCampaignRoster('people',2).includes('ks_pl_skot'));
 const archive=collectCampaignArchiveUnits();assert(archive.some(e=>e.type==='ks_pl_skot'&&e.missions.join(',')==='3'));assert(!archive.some(e=>e.type==='ks_pl_rifle'));assert(!getCampaignRoster('people',3).includes('ks_pl_rifle'));
}
`,env);
let depth=0;env.pen=new Proxy({},{get(t,k){if(k.includes('Gradient'))return()=>({addColorStop(){}});return(...args)=>{if(k==='save')depth++;if(k==='restore')depth--;assert(depth>=0);for(const v of args)if(typeof v==='number')assert(Number.isFinite(v));};},set(){return true;}});
vm.runInContext(`for(const type of Object.keys(window.kasselNationalForces.data))for(const facing of ['up','down','left','right']){const u={...UNITS[type],type,owner:'player',id:1,facing};assert(unitModelRegistry.draw(pen,50,50,23,u));}`,env);assert.equal(depth,0);
console.log('PASS both sides: 3 French MP + 3 BEF + one each SKOT/base-AA-AT, AA targeting, AT damage/min range, no passengers and 20 model contexts');
const {createCanvas}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');const canvas=createCanvas(850,650),ctx=canvas.getContext('2d');ctx.fillStyle='#1a2923';ctx.fillRect(0,0,850,650);ctx.fillStyle='#d3cfac';ctx.font='bold 25px sans-serif';ctx.fillText('POLISH MOTORIZED RIFLE DIVISION · OT-64 SKOT',25,40);
env.drawPolishMotorRifleSKOT(ctx,350,330,175,{id:-999});for(const [i,facing]of ['up','right','down','left'].entries()){env.drawPolishMotorRifleSKOT(ctx,700,170+i*115,25,{id:1,facing});ctx.font='12px sans-serif';ctx.fillStyle='#d3cfac';ctx.fillText(facing,750,175+i*115);}fs.writeFileSync('polish-motor-rifle-review.png',canvas.toBuffer('image/png'));
const variants=createCanvas(1200,620),v=variants.getContext('2d');v.fillStyle='#1a2923';v.fillRect(0,0,1200,620);for(const [i,type]of ['ks_pl_skot','ks_pl_skot_aa','ks_pl_skot_at'].entries()){v.fillStyle='#d3cfac';v.font='bold 20px sans-serif';v.fillText(['STANDARD','ANTI-AIRCRAFT','ANTI-TANK'][i],i*400+35,35);env.drawPolishMotorRifleSKOT(v,i*400+200,305,145,{type,id:-999});env.drawPolishMotorRifleSKOT(v,i*400+340,555,23,{type,id:-999});}fs.writeFileSync('polish-skot-variants-review.png',variants.toBuffer('image/png'));
