const nativeFs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const {createCanvas,GlobalFonts}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');
GlobalFonts.registerFromPath('C:/Windows/Fonts/malgun.ttf','Malgun Gothic');
function load(before){
 const fs={...nativeFs,readFileSync(path,...args){let s=nativeFs.readFileSync(path,...args);if(before&&typeof s==='string'){
  if(path==='cold-war-tank-game.html')s=s.replace(/<script src="assets\/period-infantry-equipment\.js[^"']*"><\/script>/g,'');
  if(path==='assets/skirmish-role-reference.js')s=s.replace("if(['usa','uk'].includes(a.country)||u.type==='spetsnaz')for(const [x,y]","for(const [x,y]");
 }return s;}};
 const source=fs.readFileSync('check-campaign-art-remodel.cjs','utf8').split("console.log('PASS actual local script load order');")[0];
 eval(source.replace("const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');",'').replace('const html=','var loadedHtml=').replace('html.matchAll','loadedHtml.matchAll'));
 vm.runInContext(`gameMode='headquarters';campaignId=null;globalThis.comparisonDraw=function(c,x,y,type,faction,full){playerFaction=faction;const d=UNITS[type],u={...d,type,id:-999,owner:'player',facing:'up',x:0,y:0,hp:d.hp,maxHp:d.hp,cargo:[]};if(full){c.save();try{c.translate(x,y);c.scale(57/d.visSize,57/d.visSize);c.translate(-CELL/2,-CELL/2);drawUnit(c,u);}finally{c.restore();}}else unitModelRegistry.draw(c,x,y,57,u);};`,env);
 return env;
}
const before=load(true),after=load(false),rows=[['nato_de_rifle','nato','서독 소총병 · G3 / 올리브색'],['nato_fr_special','nato','프랑스 특수전조 · FAMAS'],['nato_uk_sas','nato','영국 SAS · M16 / 특수전 역할'],['inf_su_svd','soviet','소련 지정사수 · SVD'],['inf_it_alpini','nato','이탈리아 산악병 · BM59'],['inf_us_combat_medic','nato','미군 의무병 · 공통 탄약낭 확인']];
const canvas=createCanvas(1140,90+rows.length*260),c=canvas.getContext('2d');c.fillStyle='#182f27';c.fillRect(0,0,canvas.width,canvas.height);c.font='bold 21px "Malgun Gothic"';c.fillStyle='#eee4ca';c.fillText('직전 수정 전 기본 모델',20,34);c.fillText('수정 후 기본 모델',400,34);c.fillText('현재 백과사전 전체 표시',780,34);c.font='14px "Malgun Gothic"';c.fillText('좌·중: 추가 장비 효과 제외 / 우: drawUnit 전체 경로, 탄약낭·체력 표시 포함',20,65);
for(let i=0;i<rows.length;i++){const [type,faction,label]=rows[i],y=90+i*260;for(let col=0;col<3;col++){c.fillStyle=col===2?'#364a40':'#526249';c.fillRect(col*380+5,y,370,250);c.fillStyle='#eee4ca';c.font='15px "Malgun Gothic"';c.fillText(label,col*380+15,y+23,345);(col===0?before:after).comparisonDraw(c,col*380+178,y+124,type,faction,col===2);} }
nativeFs.writeFileSync('period-infantry-before-after.png',canvas.toBuffer('image/png'));console.log('PASS comparison: previous equipment layer reconstructed in memory; current full drawUnit path shown separately');
