// Suez mission map and Israel-only infantry additions. All numbers are game balance.
(function(){
 const additions={
  me_il_reserve_rifle:{name:'이스라엘 예비보병 중대',category:'infantry',cost:65,hp:105,atk:40,move:3,range:2,minRange:1,visSize:17,sym:'RES',description:'저렴한 예비 보병. 본부·교량·보급로 방어에 적합하며 전차와 정면 교전은 피하세요.',atkNote:'소총40 · 저비용 방어 보병'},
  me_il_paratrooper:{name:'이스라엘 공수보병 중대',category:'infantry',cost:130,hp:135,atk:65,move:4,range:2,minRange:1,visSize:18,sym:'PAR',description:'빠른 지상 이동과 좋은 전투력을 갖춘 정예 보병. 도하 후 교두보 확대와 우회에 적합. 별도 공중 투하 기능은 없습니다.',atkNote:'소총65 · 이동4 · 기동 보병'},
  me_il_at_team:{name:'이스라엘 대전차지원반',category:'infantry',cost:115,hp:95,atk:25,move:2,range:3,minRange:2,visSize:18,sym:'IAT',description:'차량 상대 공격 +85. 보병의 엄호 아래 2~3칸에서 전차를 저지하세요. 인접 공격은 불가능합니다.',atkNote:'보병25 / 차량110 · 사거리2~3'}
 };
 const types=Object.keys(additions);Object.assign(UNITS,additions);for(const t of types)if(!EXTENDED_ROSTERS.middle_east_1973.nationalist.includes(t))EXTENDED_ROSTERS.middle_east_1973.nationalist.push(t);
 const available=isUnitTypeAvailableToFaction;isUnitTypeAvailableToFaction=function(type,faction){return additions[type]?isExtendedCampaign()&&campaignId==='middle_east_1973'&&faction==='nato':available(type,faction);};
 const atk=getEffectiveAtk;getEffectiveAtk=function(a,d){const value=atk(a,d);return value>0&&a.type==='me_il_at_team'&&d.category==='tank'?value+85:value;};
 function buttons(){const box=document.getElementById('purchase-panel-infantry')||document.querySelector('.buy-section');if(!box)return;for(const type of types){if(document.querySelector('[data-unit-type="'+type+'"]'))continue;const b=document.createElement('button');b.type='button';b.className='buy-btn campaign-only';b.dataset.unitType=type;b.style.display='none';b.innerHTML='<span class="unit-name">'+UNITS[type].name+'</span><span class="cost">'+UNITS[type].cost+'G</span>';b.onclick=()=>buyUnit(type);box.appendChild(b);}}
 const organize=organizePurchaseButtons;organizePurchaseButtons=function(...args){buttons();return organize(...args);};buttons();
 // Preserve north/south starting zones while making a continuous, artificial canal.
 const data=Array.from({length:23},()=>Array(23).fill(0));
 for(const y of [8,14])for(let x=0;x<23;x++)data[y][x]=8;
 for(const y of [9,13])for(let x=0;x<23;x++)data[y][x]=2;
 for(let y=10;y<=12;y++)for(let x=0;x<23;x++)data[y][x]=4;
 for(const x of [5,17])for(let y=0;y<23;y++)data[y][x]=y>=10&&y<=12?5:8;
 for(const y of [2,20])for(let x=5;x<=17;x++)data[y][x]=8;
 for(const [x,y]of [[3,6],[4,6],[19,16],[20,16]])data[y][x]=3;
 MAPS.middle_east_1973_1.data=data;
 const rules=MAPS.middle_east_1973_1.terrainRules;MAPS.middle_east_1973_1.terrainRules=rules.map(r=>r.id===2?{...r,name:'운하 모래 제방',defense:15,shield:5,moveCost:2}:r);
 const terrain=drawExtendedTerrainTile;drawExtendedTerrainTile=function(ctx,x,y,c,t,tiles){
  if(gameMode!=='campaign'||campaignId!=='middle_east_1973'||campaignMission!==1)return terrain(ctx,x,y,c,t,tiles);
  const row=Math.round(y/c),col=Math.round(x/c);if(t!==2||![9,13].includes(row)){terrain(ctx,x,y,c,t,tiles);if(t===4){ctx.save();ctx.translate(x,y);ctx.scale(c/64,c/64);ctx.fillStyle=row===11?'#2f636f':'#447d86';ctx.fillRect(0,0,64,64);ctx.strokeStyle='#8bb8b5';ctx.lineWidth=.7;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(5,13+i*19);ctx.lineTo(25,12+i*19);ctx.moveTo(37,21+i*17);ctx.lineTo(59,20+i*17);ctx.stroke();}if(row===10||row===12){ctx.fillStyle='#c9b58a';ctx.fillRect(0,row===10?0:60,64,4);ctx.fillStyle='#9d916e';ctx.fillRect(0,row===10?4:57,64,3);}if(row===11&&col%6===2){ctx.fillStyle='#b2c5b0';ctx.beginPath();ctx.arc(32,31,2.5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#9c5c48';ctx.fillRect(31,25,2,6);}ctx.restore();}return;}
  ctx.save();ctx.translate(x,y);ctx.scale(c/64,c/64);ctx.fillStyle='#b39f72';ctx.fillRect(0,0,64,64);ctx.fillStyle='#cbbc90';ctx.fillRect(0,14,64,26);ctx.fillStyle='#8f805e';ctx.fillRect(0,row===9?43:7,64,10);ctx.strokeStyle='#dfcea0';ctx.lineWidth=1;for(const z of [18,26,35]){ctx.beginPath();ctx.moveTo(0,z);ctx.bezierCurveTo(20,z-3,44,z+3,64,z);ctx.stroke();}ctx.restore();
 };
 const model=drawRestoredCampaignModel;drawRestoredCampaignModel=function(ctx,cx,cy,size,u){const result=model(ctx,cx,cy,size,u);if(!additions[u.type]||!result)return result;
  ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.facing]||0);
  if(u.type==='me_il_paratrooper'){for(const [x,y,k]of [[-11,3,.9],[12,8,.76]]){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.fillStyle='#5b7250';ctx.fillRect(-7,-11,14,10);ctx.strokeStyle='#bcc5a0';ctx.lineWidth=.7;ctx.strokeRect(-6,-10,12,8);ctx.restore();}}
  if(u.type==='me_il_at_team'){ctx.fillStyle='#3d563a';ctx.fillRect(-5,14,13,4);ctx.strokeStyle='#acbc94';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,17);ctx.lineTo(-7,24);ctx.moveTo(0,17);ctx.lineTo(7,24);ctx.stroke();}ctx.restore();return result;};
 window.suezIsraelExpansion={types};
})();

// Connected Suez and Sinai roads, including every base approach and visible junction.
(function(){
 const suez=MAPS.middle_east_1973_1.data;for(const y of [0,1,2,20,21,22])suez[y][11]=8;
 const sinai=Array.from({length:23},()=>Array(23).fill(0));
 for(let y=5;y<=17;y++)for(let x=1;x<=21;x++)if((x>=5&&x<=7&&y>=6&&y<=10)||(x>=15&&x<=17&&y>=12&&y<=16)||(x>=10&&x<=13&&y>=7&&y<=9))sinai[y][x]=2;
 const road=(x1,y1,x2,y2)=>{if(x1!==x2&&y1!==y2)throw Error('Road segments must be orthogonal');for(let y=Math.min(y1,y2);y<=Math.max(y1,y2);y++)for(let x=Math.min(x1,x2);x<=Math.max(x1,x2);x++)sinai[y][x]=8;};
 // Winding central supply corridor, with two connected flanking routes.
 for(const segment of [[11,0,11,5],[8,5,11,5],[8,5,8,11],[8,11,14,11],[14,11,14,17],[11,17,14,17],[11,17,11,22],[3,2,3,20],[19,2,19,20],[3,2,19,2],[3,11,19,11],[3,20,19,20]])road(...segment);
 for(const [x,y]of [[9,6],[9,7],[12,10],[13,10],[12,15],[13,15],[4,16],[18,6]])sinai[y][x]=3;
 MAPS.middle_east_1973_2.data=sinai;
 const old=drawExtendedTerrainTile;drawExtendedTerrainTile=function(ctx,x,y,c,t,tiles){
  if(gameMode!=='campaign'||campaignId!=='middle_east_1973'||![1,2,3,4,5].includes(campaignMission)||t!==8)return old(ctx,x,y,c,t,tiles);
  const col=Math.round(x/c),row=Math.round(y/c),directions=[[0,-1],[1,0],[0,1],[-1,0]],links=directions.map(([dx,dy])=>[5,8].includes(tiles?.[row+dy]?.[col+dx]?.terrain));
  // 꺾이는 곳은 둥글게 도는 사막 도로. 골란(임무 3)은 땅 색을 주변과 맞춘다.
  ctx.save();ctx.translate(x,y);ctx.scale(c/64,c/64);ctx.fillStyle=campaignMission===3?'#7f8060':'#b3a075';ctx.fillRect(0,0,64,64);
  if(!links.some(Boolean))links[0]=links[2]=true;
  const n=links.filter(Boolean).length,E=[[32,0],[64,32],[32,64],[0,32]],C=[[64,0],[64,64],[0,64],[0,0]],parts=[];
  const corner=i=>parts.push(()=>{const a0=[Math.PI/2,Math.PI,Math.PI*1.5,0][i];ctx.arc(C[i][0],C[i][1],32,a0,a0+Math.PI/2);}),straight=i=>parts.push(()=>{ctx.moveTo(E[i][0],E[i][1]);ctx.lineTo(32,32);});
  if(n===2&&!(links[0]&&links[2])&&!(links[1]&&links[3])){for(let i=0;i<4;i++)if(links[i]&&links[(i+1)%4])corner(i);}
  else if(n===3){const miss=links.indexOf(false),stem=(miss+2)%4;straight((miss+1)%4);straight((miss+3)%4);corner(stem);corner((stem+3)%4);}
  else for(let i=0;i<4;i++)if(links[i])straight(i);
  const stroke=(col,w,dash)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap=n===1?'round':'butt';ctx.setLineDash(dash||[]);for(const part of parts){ctx.beginPath();part();ctx.stroke();}ctx.setLineDash([]);ctx.lineCap='butt';if(!dash&&parts.length>1){ctx.fillStyle=col;ctx.beginPath();ctx.arc(32,32,w/2,0,Math.PI*2);ctx.fill();}};
  stroke('#d1bd91',36);stroke('#918c73',30);stroke('#dfd1a3',1.4,[8,8]);ctx.restore();
 };
})();
