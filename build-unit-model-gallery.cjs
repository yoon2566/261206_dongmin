const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const {createCanvas,GlobalFonts,Path2D}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');
GlobalFonts.registerFromPath('C:/Windows/Fonts/malgun.ttf','Malgun Gothic');
const prefix=fs.readFileSync('check-campaign-art-remodel.cjs','utf8').split("console.log('PASS actual local script load order');")[0].replace("const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');",'').replace('const html=','var loadedHtml=').replace('html.matchAll','loadedHtml.matchAll');eval(prefix);env.Path2D=Path2D;
vm.runInContext(`globalThis.galleryRows=[];selectedBattleArmy=null;enemyBattleArmy=null;
for(const [type,d]of Object.entries(UNITS)){
 if(!['tank','artillery','infantry'].includes(d.category))continue;
 if(/^(af_|eu_|ks_|kr_|kp_|vn_|tno_|me_|rhine_)/.test(type)&&type!=='eu_ddr_rifle')continue;
 for(const faction of ['nato','soviet']){
  playerFaction=faction;const modes=['headquarters','defense'].filter(mode=>{gameMode=mode;return isUnitTypeAvailableToFaction(type,faction);});
  if(!modes.length)continue;
  galleryRows.push({type,category:d.category,faction,modes,context:'본부전·방어전 · '+(faction==='nato'?'NATO':'바르샤바'),name:FACTION_UNIT_NAMES[faction]?.[type]||d.name});
 }
}
globalThis.renderGalleryRow=function(ctx,row){gameMode=row.modes[0];playerFaction=row.faction;const d=UNITS[row.type];drawUnit(ctx,{...d,type:row.type,id:-999,x:0,y:0,owner:'player',facing:'up',hp:d.hp,maxHp:d.hp});};`,env);
const rows=env.galleryRows,dir='assets/unit-gallery';fs.mkdirSync(dir,{recursive:true});let failures=[];const cards=[];
for(const [i,row]of rows.entries()){
 const c=createCanvas(320,250),ctx=c.getContext('2d');ctx.fillStyle='#15282c';ctx.fillRect(0,0,320,250);
 ctx.strokeStyle='#20353a';ctx.lineWidth=.5;for(let x=0;x<320;x+=25){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,250);ctx.stroke();}for(let y=0;y<250;y+=25){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(320,y);ctx.stroke();}
 const cell=vm.runInContext('CELL',env);ctx.save();ctx.translate(160,118);ctx.scale(2.5,2.5);ctx.translate(-cell/2,-cell/2);
 try{env.renderGalleryRow(ctx,row);}catch(e){failures.push({type:row.type,context:row.context,error:e.stack});}ctx.restore();
 const file=String(i).padStart(4,'0')+'-'+row.type+'.png';fs.writeFileSync(path.join(dir,file),c.toBuffer('image/png'));cards.push({...row,image:dir+'/'+file});
}
assert.equal(failures.length,0,JSON.stringify(failures,null,2));
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const counts=Object.fromEntries(['tank','artillery','infantry'].map(k=>[k,cards.filter(c=>c.category===k).length]));
const markup=cards.map(c=>`<article data-category="${c.category}" data-search="${escape(c.name+' '+c.type+' '+c.context)}"><a href="${c.image}" target="_blank"><img loading="lazy" src="${c.image}" alt="${escape(c.name)}"></a><h2>${escape(c.name)}</h2><p>${escape(c.context)}</p><small>${escape(c.type)}</small></article>`).join('\n');
fs.writeFileSync('unit-model-gallery.html',`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>본부전·방어전 유닛 모델 사진</title><style>*{box-sizing:border-box}body{margin:0;background:#102126;color:#e1e6d4;font:16px 'Malgun Gothic',sans-serif}header{padding:24px;position:sticky;top:0;background:#102126f5;z-index:2;border-bottom:1px solid #425951}h1{font-size:24px;margin:0 0 10px}p{color:#b7c7bf;line-height:1.6}input,button,select{padding:10px;border:1px solid #647865;background:#213b3c;color:#eef1da;border-radius:6px;margin:3px;font:inherit}input{width:min(440px,95%)}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;padding:24px}article{background:#1a3032;border:1px solid #3a5350;border-radius:8px;overflow:hidden}article img{width:100%;display:block}article h2{font-size:16px;margin:12px}article p,article small{display:block;margin:8px 12px 12px}small{color:#9bb0a5}article[hidden]{display:none}#count{margin-left:12px}a{color:#bddab0}</style><header><h1>본부전·방어전 유닛 모델 사진</h1><p>게임의 실제 렌더러로 출력한 현재 모델입니다. 실물 사진이 아닙니다. 본부전·방어전에서 사용 가능한 유닛만 담았습니다. 캠페인 전용 유닛은 제외했습니다. 이미지를 누르면 크게 볼 수 있습니다.</p><input id="query" placeholder="유닛 이름, 국가, 캠페인 검색"><select id="category"><option value="all">전체 ${cards.length}개</option><option value="tank">전차·장갑차 ${counts.tank}개</option><option value="artillery">포병 ${counts.artillery}개</option><option value="infantry">보병 ${counts.infantry}개</option></select><span id="count"></span><a href="cold-war-tank-game.html?model=gepard-blueprint-1">게임 열기</a></header><main>${markup}</main><script>function filter(){let n=0;const q=document.querySelector('#query').value.trim().toLowerCase(),category=document.querySelector('#category').value;document.querySelectorAll('article').forEach(a=>{a.hidden=!((category==='all'||a.dataset.category===category)&&a.dataset.search.toLowerCase().includes(q));if(!a.hidden)n++});document.querySelector('#count').textContent=n+'개 표시'}document.querySelector('#query').oninput=filter;document.querySelector('#category').onchange=filter;filter();</script></html>`,'utf8');
fs.writeFileSync(path.join(dir,'manifest.js'),'window.unitGalleryManifest='+JSON.stringify(cards)+';','utf8');console.log(JSON.stringify({images:cards.length,uniqueTypes:new Set(cards.map(c=>c.type)).size,counts,failures},null,2));
