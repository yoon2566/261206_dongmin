const fs=require('fs'),vm=require('vm');
eval(fs.readFileSync('check-chinese-environment.cjs','utf8').split('const canvas=createCanvas')[0].replace("const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');","const assert=require('assert/strict');").replace('const {createCanvas}=','var {createCanvas}='));
require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas').GlobalFonts.registerFromPath('C:/Windows/Fonts/malgun.ttf','Malgun Gothic');
const keys=['campaign1_new_battlefield','campaign2_new_battlefield','campaign3_landlord_bridge','campaign4_airfield','campaign5_yangtze_crossing'];
const names=['01 무기고 공방','02 새로운 전장','03 지주 호위전','04 비행장 확보','05 양쯔강 도하전'];
env.exportKeys=keys;vm.runInContext('globalThis.exportMaps=exportKeys.map(key=>MAPS[key].data);',env);
const sheet=createCanvas(1800,650),sc=sheet.getContext('2d');sc.fillStyle='#1c3028';sc.fillRect(0,0,1800,650);
for(let i=0;i<5;i++){
 const d=env.exportMaps[i],grid=d.map(row=>row.map(terrain=>({terrain}))),cell=72,canvas=createCanvas(d[0].length*cell,d.length*cell+66),c=canvas.getContext('2d');c.fillStyle='#20372d';c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle='#e4dfc9';c.font='bold 25px "Malgun Gothic", sans-serif';c.fillText(names[i],18,35);c.save();c.translate(0,66);
 env.mapPreviewCtx=c;env.mapPreviewGrid=grid;env.mapPreviewKey=keys[i];env.mapPreviewMission=i+1;
 vm.runInContext(`gameMode='campaign';campaignId='chinese_civil_war';campaignMission=mapPreviewMission;selectedMap=mapPreviewKey;map=mapPreviewGrid;GRID_WIDTH=map[0].length;GRID_HEIGHT=map.length;mapPreviewCtx.save();mapPreviewCtx.scale(72/CELL,72/CELL);drawTerrain(mapPreviewCtx);mapPreviewCtx.restore();`,env);
 c.restore();fs.writeFileSync('chinese-mission-map-'+(i+1)+'.png',canvas.toBuffer('image/png'));
 const x=i*360,w=340,h=Math.min(935,canvas.height*w/canvas.width);sc.drawImage(canvas,x+10,45,w,h);sc.fillStyle='#d3cfb9';sc.font='14px "Malgun Gothic", sans-serif';sc.fillText(d[0].length+' × '+d.length+' · 실제 임무 지형 배치',x+15,625);
}
sc.fillStyle='#e3dfc8';sc.font='bold 22px "Malgun Gothic", sans-serif';sc.fillText('국공 내전 · 5개 임무 맵 / 유닛과 목표물 배치 전 지형',16,27);fs.writeFileSync('chinese-mission-maps-review.png',sheet.toBuffer('image/png'));
fs.writeFileSync('chinese-mission-maps.html','<!doctype html><html lang="ko"><meta charset="utf-8"><title>국공 내전 임무 맵</title><style>body{background:#1d3128;color:#e6e0c9;font:18px "Malgun Gothic", sans-serif;margin:30px}nav a{color:#d8c58c;margin:12px}img{max-width:100%;display:block;margin:20px 0}section{max-width:900px;margin:50px auto}h1,p,nav{text-align:center}</style><h1>국공 내전 · 실제 임무 맵</h1><p>지형 배치 미리보기 · 전투 유닛과 목표물은 게임에서 표시됩니다.</p><nav>'+names.map((n,i)=>'<a href="#m'+i+'">'+n+'</a>').join('')+'</nav>'+names.map((n,i)=>'<section id="m'+i+'"><h2>'+n+'</h2><img src="chinese-mission-map-'+(i+1)+'.png" alt="'+n+'"></section>').join('')+'</html>');
const review=createCanvas(1440,1120),rc=review.getContext('2d');rc.fillStyle='#20372d';rc.fillRect(0,0,1440,1120);rc.fillStyle='#e5dfc6';rc.font='bold 24px "Malgun Gothic"';rc.fillText('국공 내전 · 시설 모델과 제2임무 연결 교량',25,35);
for(const [i,type]of ['hq','armory','landlord','airfield'].entries()){rc.fillStyle='#4f614a';rc.fillRect(15+i*355,55,340,255);env.drawChineseSceneStructure(rc,180+i*355,175,105,{type,id:-999},true);rc.fillStyle='#e5dfc6';rc.font='20px "Malgun Gothic"';rc.fillText(['본부','무기고','지주','공항'][i],30+i*355,294);}
const reviewGrid=env.exportMaps[1].map(row=>row.map(terrain=>({terrain})));rc.save();rc.translate(370,355);for(let y=0;y<10;y++)for(let x=0;x<10;x++)env.drawChineseLandscapeTile(rc,x,y,70,reviewGrid[y][x].terrain,reviewGrid);rc.restore();rc.fillStyle='#e5dfc6';rc.font='19px "Malgun Gothic"';rc.fillText('제2임무 · 세 도하로와 가로 교량을 연결한 모습',370,1090);fs.writeFileSync('chinese-bridge-facilities-review.png',review.toBuffer('image/png'));
console.log('Rendered all five actual mission layouts and map gallery');
