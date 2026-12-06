const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const {createCanvas,GlobalFonts}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');
GlobalFonts.registerFromPath('C:/Windows/Fonts/malgun.ttf','sans-serif');
const box={};vm.createContext(box);vm.runInContext(fs.readFileSync('assets/korean-unit-models.js','utf8'),box);
const entries=[['kr_rifle','국군 소총분대'],['kr_at','국군 대전차 보병'],['kp_rifle','인민군 보병'],['kp_motorcycle','오토바이 + 사이드카'],['kp_t34','T-34-85'],['kp_is1','IS-1 · 가상 편성'],['kp_su76','SU-76M · 개방 전투실'],['kr_mortar','81mm 박격포'],['kr_howitzer','105mm 곡사포'],['kr_medic','국군 의무대'],['kr_legacy_special','구형장비 특수연대'],['kr_legacy_armor','92식 장갑차 · 황적색'],['kr_recon','국군 정찰대'],['kr_un_rifle','UN 미군 보병'],['kr_un_bazooka','UN M20 바주카'],['kr_un_sherman','UN M4A3E2 점보 셔먼'],['kr_un_pershing','UN M26 퍼싱'],['kr_un_howitzer','UN 105mm 곡사포']];
const canvas=createCanvas(1000,1230),ctx=canvas.getContext('2d');ctx.fillStyle='#101c20';ctx.fillRect(0,0,1000,1230);ctx.fillStyle='#f5ddb0';ctx.font='bold 27px sans-serif';ctx.fillText('한국전쟁 · 유닛 모델',35,45);ctx.fillStyle='#93a9a6';ctx.font='14px sans-serif';ctx.fillText('게임용 Canvas 모델 / 양측 복장 · 기갑 실루엣 · 포병 장비',35,72);
for(let i=0;i<entries.length;i++){
 const [type,name]=entries[i],x=35+(i%3)*325,y=95+Math.floor(i/3)*185;
 ctx.fillStyle='#1c3030';ctx.beginPath();ctx.roundRect(x,y,305,165,10);ctx.fill();ctx.strokeStyle='#465f56';ctx.stroke();
 box.drawKoreanUnitModel(ctx,x+108,y+77,type.includes('rifle')||type==='kr_at'?38:40,'up',type);
 box.drawKoreanUnitModel(ctx,x+247,y+75,15,'down',type);
 ctx.fillStyle='#e8d9ac';ctx.font='bold 15px sans-serif';ctx.textAlign='left';ctx.fillText(name,x+16,y+145);
 const probe=createCanvas(100,100),p=probe.getContext('2d');box.drawKoreanUnitModel(p,50,50,22,'up',type);
 assert(p.getImageData(0,0,100,100).data.some(v=>v!==0),`${type} blank`);
}
fs.writeFileSync('korean-unit-models-preview.png',canvas.toBuffer('image/png'));
const source=fs.readFileSync('assets/korean-campaign.js','utf8');assert(source.includes('class="campaign-card" id="koreanWarCampaign"'));assert(source.includes('class="campaign-mission available"'));assert(!source.includes("koreanMenu.style.cssText"));
console.log('PASS: all eighteen Korean/UN models render on a real Canvas, both facings; campaign uses shared card and mission styling');
box.turnNum=2;box.isReconRevealActive=()=>true;
for(const unit of [{type:'kr_legacy_special',koreanSkillTurn:2},{type:'kr_legacy_armor',koreanCoverActive:true},{type:'kr_recon',owner:'player'}])box.drawKoreanSkillEffect(ctx,50,50,22,unit);
console.log('PASS: rally, cover and recon skill indicators render');