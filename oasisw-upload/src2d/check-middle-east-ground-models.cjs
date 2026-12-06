const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
let depth=0,ops=0,fallbacks=0;
const ctx=new Proxy({}, {get(target,key){if(key.includes('Gradient'))return()=>({addColorStop(){}});return (...args)=>{if(key==='save')depth++;if(key==='restore')depth--;assert(depth>=0);for(const value of args)if(typeof value==='number')assert(Number.isFinite(value));ops++;};},set(){return true;}});
const env={gameMode:'campaign',campaignId:'middle_east_1973',getFactionKeyForOwner:owner=>owner==='player'?'nato':'soviet',drawRestoredCampaignModel:()=>{fallbacks++;return false;}};
vm.createContext(env);vm.runInContext(fs.readFileSync('assets/middle-east-detailed-infantry.js','utf8'),env);vm.runInContext(fs.readFileSync('assets/middle-east-ground-models.js','utf8'),env);
for(const type of ['shock','recon','trench','me_il_reserve_rifle','me_il_paratrooper','me_il_at_team','medium','af_su_t62','bmp1_guards','m113'])for(const owner of ['player','enemy'])for(const facing of ['up','right','down','left']){
 const unit={type,owner,facing,id:1,category:['medium','af_su_t62','bmp1_guards','m113'].includes(type)?'tank':'infantry',hp:90};const before=JSON.stringify(unit);
 assert.equal(env.drawRestoredCampaignModel(ctx,30,30,18,unit),true);assert.equal(JSON.stringify(unit),before);assert.equal(depth,0);
}
assert.equal(fallbacks,0);
env.drawRestoredCampaignModel(ctx,30,30,18,{type:'aa_gun',category:'artillery',owner:'player'});assert.equal(fallbacks,1);
env.campaignId='europe_total_war';env.drawRestoredCampaignModel(ctx,30,30,18,{type:'medium',category:'tank',owner:'player'});assert.equal(fallbacks,2);
console.log('PASS 80 Middle East model contexts, finite balanced Canvas operations ('+ops+'), unchanged units and unrelated model fallback');
env.campaignMission=1;assert.equal(env.getMiddleEastModelNation({owner:'player'}),'israel');assert.equal(env.getMiddleEastModelNation({owner:'enemy'}),'egypt');
env.campaignMission=3;assert.equal(env.getMiddleEastModelNation({owner:'enemy'}),'syria');
assert.equal(env.getMiddleEastModelNation({owner:'enemy',modelNation:'egypt'}),'egypt');
const variants=new Set();for(let id=1;id<40;id++){const u={id,type:'trench',owner:'player',x:2,y:3},v=env.getMiddleEastTrenchVariant(u);variants.add(v);u.x=10;u.y=12;assert.equal(env.getMiddleEastTrenchVariant(u),v);}
assert.equal(variants.size,3);console.log('PASS national profiles and three stable MG positions independent of movement');
if(process.argv.includes('--preview')){
 const {createCanvas}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');
 const canvas=createCanvas(1440,960),c=canvas.getContext('2d');c.fillStyle='#152321';c.fillRect(0,0,1440,960);
 const list=[['shock','Rifle squad'],['recon','Recon observer'],['trench','Defence section'],['me_il_at_team','Anti-tank team'],['medium','Magach / T-55'],['af_su_t62','T-62'],['bmp1_guards','BMP-1'],['m113','M113']];
 for(let row=0;row<2;row++)for(let i=0;i<list.length;i++){
  const col=i%4,y=row*480+Math.floor(i/4)*240,x=col*360; c.fillStyle=row?'#28302a':'#2c332a';c.fillRect(x+6,y+6,348,228);
  c.fillStyle='#d5ceae';c.font='16px sans-serif';c.fillText((row?'EGYPT / SYRIA  ':'ISRAEL  ')+list[i][1],x+20,y+30);
  const u={type:list[i][0],id:-999,category:i<4?'infantry':'tank',owner:row?'enemy':'player',facing:'up'};
  env.drawMiddleEastGroundModel(c,x+180,y+126,62,u,!row);
  env.drawMiddleEastGroundModel(c,x+310,y+195,18,u,!row);
 }
 fs.writeFileSync('middle-east-model-review.png',canvas.toBuffer('image/png'));console.log('Rendered middle-east-model-review.png');
}
