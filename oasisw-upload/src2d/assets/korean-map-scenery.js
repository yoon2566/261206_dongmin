// 한국전쟁 캠페인 전용 전장 그림: 1950년 시가지(한옥·초가·벽돌 건물), 장진호 설경, 한강 교량, 임무별 랜드마크.
// 지형 배열·좌표·이동 규칙은 바꾸지 않고 그림만 바꾼다. 정적인 지형은 HiDPI 배율로 캐시에 한 번 그려 두고,
// 지형(교량 폭파·복구, 참호 구축 등)이나 화면 배율이 바뀔 때만 다시 그린다. 다른 캠페인·본부전·방어전은 그대로 둔다.
// 이 파일은 맨 마지막에 읽어야 한다: 앞쪽 html의 공용 타일 리모델(drawRemodeledTerrainTile)이 모든 칸을 다시 칠하므로
// korean-campaign.js의 장진호 설원·한강 교량 덧그림이 그 아래에 가려져 보이지 않았다.
(function(){
 if(typeof drawTerrain!=='function')return;
 const isKoreanBattle=()=>typeof gameMode!=='undefined'&&gameMode==='campaign'&&typeof campaignId!=='undefined'&&campaignId==='korean_war'&&[1,2,3,4,5].includes(campaignMission)&&Array.isArray(map)&&map.length===GRID_HEIGHT&&map.every(row=>row.length===GRID_WIDTH);
 const SUMMER={winter:false,paddy:'#86984f',paddy2:'#7a8e47',field:'#a59a62',field2:'#958a56',dike:'#c3b783',ground:'#958f63',tree:'#2d4a2c',tree2:'#44653a',tree3:'#6d8a4c',autumn:null,
  hill:'#7b7851',hillLit:'#a39b6c',hillShade:'#545438',rock:'#bdb6a0',road:'#ab9c7d',roadEdge:'#7f725a',rut:'#8b7d62',water:'#3d6b77',waterDeep:'#2b5461',waterLit:'#a4c7c7',shore:'#c5b98f',
  cityGround:'#a3977a',alley:'#c0b28f',label:'#f6f0d8',halo:'rgba(22,30,24,.88)'};
 const PALETTES={1:SUMMER,2:SUMMER,
  3:{...SUMMER,paddy:'#76913f',paddy2:'#6a8538',field:'#999856',field2:'#8a8a4e'},
  4:{...SUMMER,paddy:'#b39a52',paddy2:'#a48d4a',field:'#a88c58',field2:'#957b4c',ground:'#9b8a60',tree3:'#8c8a4b',autumn:['#a4552c','#c08a32','#8f3f26'],hill:'#857250',hillLit:'#ac9b71',hillShade:'#5c5038'},
  5:{winter:true,snow:'#d6dde0',snowLit:'#f1f5f5',snowShade:'#a9b8c0',tree:'#28433b',tree2:'#3a584d',hill:'#e0e6e8',hillLit:'#f5f8f8',hillShade:'#c2ced3',rock:'#66767a',
   road:'#b4ae9f',roadEdge:'#958f83',rut:'#7f7c73',ice:'#a6c1cb',iceLit:'#e0edf1',crack:'#6a8c99',cityGround:'#ccd3d5',label:'#243d40',halo:'rgba(242,247,247,.9)'}};
 function rnd(x,y,k){let h=(x*374761393+y*668265263+k*974634211+campaignMission*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296;}
 const at=(x,y)=>map[y]?.[x]?.terrain;
 const isWater=t=>t===4||t===5;
 function tools(c){
  return {
   R:(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);},
   P:(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fill();},
   O:(a,b,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(a,b,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);c.fill();},
   L:(a,b,d,e,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke();},
   PL:(pts,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke();}
  };
 }
 // ---------- 바탕 타일 (64×64 좌표) ----------
 function paintGround(c,x,y,p,{plainOnly=false}={}){
  const {R,P,O,L,PL}=tools(c);
  if(p.winter){
   R(0,0,64,64,p.snow);
   for(let i=0;i<4;i++){const a=rnd(x,y,10+i)*64,b=rnd(x,y,20+i)*64;O(a,b,10+rnd(x,y,30+i)*10,3+rnd(x,y,40+i)*3,i%2?p.snowLit:'#c3ced3');}
   if(!plainOnly&&rnd(x,y,5)<.45){const b=10+rnd(x,y,6)*44;PL([[0,b],[22,b+rnd(x,y,7)*6-3],[44,b+rnd(x,y,8)*6-3],[64,b+2]],'#9aa8ae',.8);}
   if(!plainOnly)for(let i=0;i<3;i++)if(rnd(x,y,50+i)<.5){const a=6+rnd(x,y,60+i)*52,b=6+rnd(x,y,70+i)*52;O(a+1,b+1,2.4,1.6,'#8d9a9f66');O(a,b,2,1.4,'#5d6b62');O(a-.6,b-.6,1.1,.7,p.snowLit);}
   return;
  }
  const nearWater=[[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]].some(([dx,dy])=>isWater(at(x+dx,y+dy)));
  const paddy=!plainOnly&&(nearWater?rnd(x,y,1)<.85:rnd(x,y,1)<.45);
  if(paddy){
   R(0,0,64,64,p.paddy);
   const cut1=14+rnd(x,y,2)*36,cut2=10+rnd(x,y,3)*44;
   P([[0,0],[cut1,0],[cut1+rnd(x,y,4)*8-4,64],[0,64]],p.paddy2);
   for(let i=0;i<9;i++){const yy=4+i*7+rnd(x,y,80+i)*2;L(2,yy,62,yy+rnd(x,y,90+i)*2-1,'#5f733544',.7);}
   PL([[cut1,0],[cut1+rnd(x,y,4)*8-4,64]],p.dike,2);
   PL([[0,cut2],[64,cut2+rnd(x,y,9)*8-4]],p.dike,2);
   for(let i=0;i<3;i++){const a=rnd(x,y,100+i)*54,b=rnd(x,y,110+i)*58;L(a,b,a+9,b-1,'#d8e3c444',1);}
  }else{
   R(0,0,64,64,plainOnly?p.ground:p.field);
   const dir=rnd(x,y,11)<.5;
   if(!plainOnly){const split=18+rnd(x,y,12)*28;if(dir)R(0,split,64,64-split,p.field2);else R(split,0,64-split,64,p.field2);
    for(let i=1;i<13;i++){const v=i*5+rnd(x,y,120+i)*1.5;if(dir)L(0,v,64,v+2,'#6e6a4255',.7);else L(v,0,v+2,64,'#6e6a4255',.7);}
    if(dir)L(0,split,64,split,p.dike,1.6);else L(split,0,split,64,p.dike,1.6);}
   else for(let i=0;i<10;i++){const a=rnd(x,y,130+i)*64,b=rnd(x,y,140+i)*64;L(a,b,a+3,b-1,'#5e5b3c44',.8);}
  }
  if(!plainOnly&&rnd(x,y,13)<.3){const a=8+rnd(x,y,14)*48,b=8+rnd(x,y,15)*48;O(a+2,b+2,4,3,'#1d2a1a55');O(a,b,4,3.2,p.tree2);O(a-1,b-1,2,1.6,p.tree3);}
 }
 function paintForest(c,x,y,p){
  const {R,O,L,P}=tools(c);
  if(p.winter){
   R(0,0,64,64,p.snow);
   const n=7+Math.floor(rnd(x,y,1)*3);
   for(let i=0;i<n;i++){const a=6+rnd(x,y,10+i)*52,b=6+rnd(x,y,20+i)*52,s=6+rnd(x,y,30+i)*4;
    O(a+s*.5,b+s*.95,s*.85,s*.3,'#7d8f9677');R(a-.8,b+s*.55,1.6,s*.45,'#4a3a2c');
    for(let k=0;k<3;k++){const ty=b-s+k*s*.48,hw=s*(.38+k*.2);P([[a,ty],[a+hw,ty+s*.62],[a-hw,ty+s*.62]],k%2?p.tree2:p.tree);P([[a,ty+1],[a+hw*.7,ty+s*.42],[a+hw*.15,ty+s*.36],[a-hw*.75,ty+s*.48]],k?'#eef3f3':'#f6f9f9');}}
   return;
  }
  R(0,0,64,64,'#55673c');
  for(let i=0;i<6;i++){const a=rnd(x,y,50+i)*64,b=rnd(x,y,60+i)*64;L(a,b,a+3,b+1,'#3d4f2c66',1);}
  const n=7+Math.floor(rnd(x,y,1)*3);
  for(let i=0;i<n;i++){const a=5+rnd(x,y,10+i)*54,b=5+rnd(x,y,20+i)*54,s=7+rnd(x,y,30+i)*5;
   const autumn=p.autumn&&rnd(x,y,40+i)<.35?p.autumn[Math.floor(rnd(x,y,45+i)*p.autumn.length)]:null;
   O(a+3,b+4,s,s*.7,'#14201455');O(a,b,s,s*.85,autumn||p.tree);O(a-2,b-2,s*.7,s*.55,autumn?'#d0a04a':p.tree2);O(a-3,b-4,s*.35,s*.28,autumn?'#e2bc6a':p.tree3);}
 }
 function paintHill(c,x,y,p){
  const {R,P,O,L,PL}=tools(c);
  paintGround(c,x,y,p,{plainOnly:true});
  const links=[[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>at(x+dx,y+dy)===2);
  const ends=[[32,-6],[70,32],[32,70],[-6,32]];
  // 타일마다 모양이 다른 산덩이 + 이웃 산과 이어지는 능선
  const blob=[];for(let i=0;i<11;i++){const a=i/11*Math.PI*2,r=24+rnd(x,y,10+i)*8;blob.push([32+Math.cos(a)*r,34+Math.sin(a)*r*.86]);}
  const band=i=>{const e=ends[i],w=19+rnd(x,y,30+i)*5;return i%2?[[32,32-w],[e[0],e[1]-w],[e[0],e[1]+w],[32,32+w]]:[[32-w,32],[e[0]-w,e[1]],[e[0]+w,e[1]],[32+w,32]];};
  const shadowCol=p.winter?'#8c9ea866':'#2a2a1a44';
  const massPath=()=>{c.beginPath();const m=(i)=>{const A=blob[i%11],B=blob[(i+1)%11];return[(A[0]+B[0])/2,(A[1]+B[1])/2];};const s0=m(0);c.moveTo(s0[0],s0[1]);for(let i=1;i<=11;i++){const q=blob[i%11],e=m(i);c.quadraticCurveTo(q[0],q[1],e[0],e[1]);}c.closePath();links.forEach((on,i)=>{if(!on)return;const e=ends[i],w=17+rnd(x,y,30+i)*5;[.45,.75,1].forEach((t,k)=>{const cx=32+(e[0]-32)*t,cy=33+(e[1]-33)*t,r=w-k*1.5+rnd(x,y,80+i*3+k)*3;c.moveTo(cx+r,cy);c.arc(cx,cy,r,0,Math.PI*2);});});};
  c.save();c.translate(3,4);massPath();c.fillStyle=shadowCol;c.fill('nonzero');c.restore();
  c.save();massPath();c.fillStyle=p.hill;c.fill('nonzero');c.clip('nonzero');
  const peak=[24+rnd(x,y,1)*16,22+rnd(x,y,2)*14];
  let ridge=links.map((on,i)=>on?ends[i]:null).filter(Boolean);
  if(!ridge.length){const ang=rnd(x,y,3)*Math.PI;ridge=[[peak[0]+Math.cos(ang)*24,peak[1]+Math.sin(ang)*20],[peak[0]-Math.cos(ang)*24,peak[1]-Math.sin(ang)*20]];}
  else if(ridge.length===1)ridge.push([peak[0]-(ridge[0][0]-peak[0])*.6,peak[1]-(ridge[0][1]-peak[1])*.6]);
  for(const e of ridge){P([peak,e,[e[0]+18,e[1]+20],[peak[0]+22,peak[1]+26]],p.hillShade);P([peak,e,[e[0]-16,e[1]-14],[peak[0]-18,peak[1]-16]],p.hillLit);}
  P([[peak[0]-4,peak[1]+2],[peak[0]+3,peak[1]-3],[peak[0]+18,peak[1]+24],[peak[0]+8,peak[1]+30]],p.hillShade);
  for(let i=0;i<5;i++){const yy=peak[1]+8+i*6;PL([[peak[0]-14+i,yy],[peak[0]-2,yy-4],[peak[0]+10+i,yy+2]],p.winter?'#c4d0d544':'#4a49304a',.8);}
  c.restore();
  for(const e of ridge)PL([peak,[(peak[0]+e[0])/2+rnd(x,y,4)*4-2,(peak[1]+e[1])/2+rnd(x,y,5)*4-2],e],p.winter?'#ffffff':'#cdbf8c',1.3);
  for(let i=0;i<4;i++){const a=10+rnd(x,y,40+i)*44,b=18+rnd(x,y,50+i)*36;O(a+1,b+1,2.6,1.6,p.winter?'#3e4a4c':'#5f5c4a');O(a,b,2.6,1.7,p.rock);}
  if(p.winter){for(let i=0;i<3;i++){const a=10+rnd(x,y,60+i)*44,b=30+rnd(x,y,70+i)*26;O(a,b,2.8,2.8,p.tree);O(a-.7,b-.9,1.7,1.1,p.snowLit);}}
  else for(let i=0;i<5;i++){const a=8+rnd(x,y,60+i)*48,b=26+rnd(x,y,70+i)*30;O(a+1,b+1,3.4,2.6,'#1a26174d');O(a,b,3.2,2.8,p.autumn&&i%3===0?p.autumn[i%p.autumn.length]:(i%2?p.tree:p.tree2));}
 }
 function roadLinks(x,y){const l=[[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>[5,8].includes(at(x+dx,y+dy)));if(!l.some(Boolean)){l[0]=l[2]=true;}return l;}
 function isAirstrip(x,y){if(campaignMission!==5||at(x,y)!==8||y<GRID_HEIGHT-2)return false;let run=1;for(let i=x-1;at(i,y)===8;i--)run++;for(let i=x+1;at(i,y)===8;i++)run++;return run>=5;}
 function paintRoad(c,x,y,p){
  const {R,P,O,L}=tools(c);
  paintGround(c,x,y,p,{plainOnly:true});
  if(isAirstrip(x,y)){
   const west=at(x-1,y)!==8,east=at(x+1,y)!==8;
   R(0,10,64,44,'#eef3f3');R(0,14,64,36,'#9a9a8f');
   for(let a=0;a<64;a+=8)L(a,14,a,50,'#7b7b72',.8);for(let b=18;b<50;b+=8)L(0,b,64,b,'#7b7b72',.6);
   for(let a=4;a<64;a+=16)R(a,31,8,2,'#e7e2c4');
   if(west)for(let b=17;b<48;b+=5)R(3,b,6,3,'#e7e2c4');
   if(east)for(let b=17;b<48;b+=5)R(55,b,6,3,'#e7e2c4');
   return;
  }
  // 꺾이는 곳은 둥글게 돌고, 가장자리(눈둑·흙둑) → 노면 → 바퀴자국 순서로 칠한다.
  const links=roadLinks(x,y),w=p.winter?24:20,n=links.filter(Boolean).length;
  const E=[[32,0],[64,32],[32,64],[0,32]],C=[[64,0],[64,64],[0,64],[0,0]],parts=[];
  const corner=i=>parts.push(()=>{const a0=[Math.PI/2,Math.PI,Math.PI*1.5,0][i];c.arc(C[i][0],C[i][1],32,a0,a0+Math.PI/2);});
  const straight=i=>parts.push(()=>{c.moveTo(E[i][0],E[i][1]);c.lineTo(32,32);});
  if(n===2&&!(links[0]&&links[2])&&!(links[1]&&links[3])){for(let i=0;i<4;i++)if(links[i]&&links[(i+1)%4])corner(i);}
  else if(n===3){const miss=links.indexOf(false),stem=(miss+2)%4;straight((miss+1)%4);straight((miss+3)%4);corner(stem);corner((stem+3)%4);}
  else for(let i=0;i<4;i++)if(links[i])straight(i);
  const curved=parts.length===1;
  const stroke=(col,width)=>{c.strokeStyle=col;c.lineWidth=width;c.lineCap=n===1?'round':'butt';for(const part of parts){c.beginPath();part();c.stroke();}if(!curved&&n>1)O(32,32,width/2,width/2,col);c.lineCap='butt';};
  c.save();
  if(p.winter)stroke('#eef3f3',w+8);
  stroke(p.roadEdge,w+3);stroke(p.road,w);stroke(p.rut,9.4);stroke(p.road,6.6);
  for(let k=0;k<4;k++)O(22+rnd(x,y,200+k)*20,22+rnd(x,y,210+k)*20,1.6,1,p.winter?'#e9eeee':'#c4b694');
  c.restore();
 }
 function paintWater(c,x,y,p){
  const {R,P,O,L,PL}=tools(c);
  const dry=[[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>{const t=at(x+dx,y+dy);return t!==undefined&&!isWater(t);});
  if(p.winter){
   R(0,0,64,64,p.ice);
   for(let i=0;i<5;i++){const a=rnd(x,y,10+i)*64,b=rnd(x,y,20+i)*64;O(a,b,12,4,i%2?'#bdd3db':'#9bb6c1');}
   for(let i=0;i<3;i++){const a=rnd(x,y,30+i)*64,b=rnd(x,y,40+i)*64;PL([[a,b],[a+8+rnd(x,y,50+i)*8,b+4-rnd(x,y,60+i)*8],[a+18,b+6-rnd(x,y,70+i)*12],[a+26,b+2]],p.crack,.9);}
   for(let i=0;i<4;i++){const a=rnd(x,y,80+i)*60,b=rnd(x,y,90+i)*60;L(a,b,a+10,b-3,p.iceLit,1.2);}
   const edges=[[0,0,64,7],[57,0,7,64],[0,57,64,7],[0,0,7,64]];
   dry.forEach((d,i)=>{if(!d)return;const [a,b,w,h]=edges[i];R(a,b,w,h,'#eef3f3');R(a+(i===3?6:0),b+(i===0?6:0),i%2?2:w,i%2?h:2,'#b9cdd5');});
   return;
  }
  R(0,0,64,64,p.water);
  const g=c.createLinearGradient(0,0,0,64);g.addColorStop(0,'#ffffff10');g.addColorStop(.5,'#00000014');g.addColorStop(1,'#ffffff0c');c.fillStyle=g;c.fillRect(0,0,64,64);
  if(!dry.some(Boolean))R(0,0,64,64,p.waterDeep+'44');
  for(let i=0;i<5;i++){const b=6+i*12+rnd(x,y,10+i)*4,a=rnd(x,y,20+i)*20;PL([[a,b],[a+12,b-2],[a+26,b+1],[a+38,b-1]],p.waterLit+'66',.9);}
  const edges=[[0,0,64,6],[58,0,6,64],[0,58,64,6],[0,0,6,64]];
  dry.forEach((d,i)=>{if(!d)return;const [a,b,w,h]=edges[i];R(a,b,w,h,p.shore);
   for(let k=0;k<6;k++){const t=k*11+rnd(x,y,30+i*6+k)*6;if(i%2)O(i===1?57:7,t,2.5,4,p.shore);else O(t,i===0?7:57,4,2.5,p.shore);}
   R(a+(i===3?5:0)+(i===1?-1:0),b+(i===0?5:0)+(i===2?-1:0),i%2?1.5:w,i%2?h:1.5,'#e6dcb455');});
 }
 function paintTrench(c,x,y,p){
  const {R,P,O,L,PL}=tools(c);
  paintGround(c,x,y,p,{plainOnly:true});
  const horizontal=at(x-1,y)===7||at(x+1,y)===7||!(at(x,y-1)===7||at(x,y+1)===7);
  c.save();if(!horizontal){c.translate(64,0);c.rotate(Math.PI/2);}
  const path=[[0,30],[10,30],[16,24],[28,24],[34,34],[46,34],[52,28],[64,28]];
  PL(path,p.winter?'#eef3f3':'#8a7a55',12);PL(path,p.winter?'#4d4a40':'#3e3423',7);PL(path,p.winter?'#2f2e28':'#261f15',3);
  for(let a=2;a<64;a+=6){O(a,20+rnd(x,y,a)*2,3,2,p.winter?'#e4ebeb':'#b19d72');O(a+.5,19.5+rnd(x,y,a)*2,1.6,.8,p.winter?'#ffffff':'#d2c299');}
  c.restore();
 }
 function paintFort(c,x,y,p){
  const {O,R}=tools(c);
  paintGround(c,x,y,p,{plainOnly:true});
  O(34,36,22,16,'#1b241b55');O(32,32,21,15,p.winter?'#e7eded':'#a2906a');O(32,32,14,9,p.winter?'#565a52':'#5a5240');R(24,30,16,3,'#1d1a14');
  for(let i=0;i<10;i++){const a=Math.cos(i/10*Math.PI*2),b=Math.sin(i/10*Math.PI*2);O(32+a*20,32+b*14,3.4,2.4,p.winter?'#f2f6f6':'#c2ad80');}
 }
 // ---------- 1950년 한국 시가지 ----------
 function hanokRoof(c,p,a,b,w,h,shape){
  const {R,P,O,L}=tools(c);const along=w>=h;
  R(a+2.5,b+2.5,w,h,'#1a1c1a55');
  const roof=p.winter?'#e6ecee':'#4b5357',tile=p.winter?'#b7c5cc':'#383f43',ridge=p.winter?'#9aabb3':'#262b2e',edge=p.winter?'#ffffff':'#79858a';
  R(a,b,w,h,roof);
  if(along){for(let k=a+2;k<a+w-1;k+=2.6)L(k,b+1,k,b+h-1,tile,.6);L(a+1.5,b+h/2,a+w-1.5,b+h/2,ridge,2.2);L(a,b+.6,a+w,b+.6,edge,1);P([[a-1.5,b-1],[a+2,b+1.5],[a,b+3]],roof);P([[a+w+1.5,b-1],[a+w-2,b+1.5],[a+w,b+3]],roof);P([[a-1.5,b+h+1],[a+2,b+h-1.5],[a,b+h-3]],roof);P([[a+w+1.5,b+h+1],[a+w-2,b+h-1.5],[a+w,b+h-3]],roof);}
  else{for(let k=b+2;k<b+h-1;k+=2.6)L(a+1,k,a+w-1,k,tile,.6);L(a+w/2,b+1.5,a+w/2,b+h-1.5,ridge,2.2);L(a+.6,b,a+.6,b+h,edge,1);}
  if(shape==='ㄱ'){const ww=along?Math.min(9,w*.4):w,hh=along?h*1.6:Math.min(9,h*.4);R(a+(along?w-ww:0),b+(along?h:h-hh)-0,ww,along?hh-h:hh,roof);}
 }
 function thatchRoof(c,p,a,b,w,h){
  const {O,L}=tools(c);const cx=a+w/2,cy=b+h/2;
  O(cx+2.5,cy+2.5,w/2,h/2,'#1a1c1a55');O(cx,cy,w/2,h/2,p.winter?'#eef3f3':'#b49b63');O(cx-w*.1,cy-h*.14,w*.36,h*.28,p.winter?'#ffffff':'#c9b27a');
  const along=w>=h;if(along)L(a+3,cy,a+w-3,cy,p.winter?'#a9b9c0':'#8a6d38',1.4);else L(cx,b+3,cx,b+h-3,p.winter?'#a9b9c0':'#8a6d38',1.4);
  for(let k=1;k<4;k++){if(along)L(a+k*w/4,b+2,a+k*w/4,b+h-2,p.winter?'#c6d3d8':'#9b7d44',.6);else L(a+2,b+k*h/4,a+w-2,b+k*h/4,p.winter?'#c6d3d8':'#9b7d44',.6);}
 }
 function brickBlock(c,p,a,b,w,h,stone,floors){
  const {R,L}=tools(c);
  R(a+3+floors,b+3+floors,w,h,'#15151366');
  const roof=p.winter?'#e3e9eb':stone?'#a29d90':'#9b5c46',wall=stone?'#7c776c':'#6e3b2c',par=p.winter?'#8d989c':stone?'#6f6b61':'#5d3226';
  R(a,b,w,h,wall);R(a+1.5,b+1.5,w-3,h-3,roof);
  L(a+1,b+1,a+w-1,b+1,stone?'#cfc8b6':'#c7876e',1);
  R(a,b,w,1.5,par);R(a,b+h-1.5,w,1.5,par);R(a,b,1.5,h,par);R(a+w-1.5,b,1.5,h,par);
  if(!p.winter){R(a+w*.62,b+h*.25,Math.max(3,w*.18),Math.max(3,h*.2),stone?'#8a8577':'#7f4434');for(let k=a+4;k<a+w-3;k+=5)L(k,b+h-3,k+2,b+h-3,'#3a2a2266',.8);}
  else R(a+w*.62,b+h*.25,Math.max(3,w*.18),Math.max(3,h*.2),'#c3cfd4');
 }
 function tentShape(c,p,a,b,s){
  const {P,R,L}=tools(c);
  R(a+2,b+2,s,s,'#3a463f44');P([[a,b],[a+s,b],[a+s/2,b+s/2]],'#d9e1e2');P([[a+s,b],[a+s,b+s],[a+s/2,b+s/2]],'#9fae9f');P([[a,b+s],[a+s,b+s],[a+s/2,b+s/2]],'#7d8c78');P([[a,b],[a,b+s],[a+s/2,b+s/2]],'#c4cec8');
  L(a+s/2,b+s/2-.5,a+s/2,b+s/2+.5,'#2f3a33',2);
 }
 function paintCity(c,x,y,p){
  const {R,P,O,L,PL}=tools(c);
  let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&at(x+dx,y+dy)===3)n++;
  R(0,0,64,64,p.winter?p.cityGround:p.cityGround);
  if(!p.winter)for(let i=0;i<8;i++){const a=rnd(x,y,300+i)*64,b=rnd(x,y,310+i)*64;L(a,b,a+4,b+1,'#7d725a55',.8);}
  // 골목: 타일마다 한두 갈래, 위치를 비틀어 격자처럼 보이지 않게
  const ax=20+rnd(x,y,1)*24,ay=18+rnd(x,y,2)*28;
  const alley=p.winter?'#e9eef0':p.alley;
  PL([[ax,0],[ax+rnd(x,y,3)*8-4,ay],[ax+rnd(x,y,4)*10-5,64]],alley,n>=5?4:5);
  PL([[0,ay],[ax,ay+rnd(x,y,5)*6-3],[64,ay+rnd(x,y,6)*10-5]],alley,n>=5?3.5:4.5);
  if(campaignMission===5){
   // 하갈우리 철수기지: 눈 덮인 천막과 판잣집
   for(let i=0;i<4;i++){const qa=i%2?ax+3:3,qb=i<2?3:ay+3,qw=(i%2?61-ax:ax-6),qh=(i<2?ay-6:61-ay);if(qw<8||qh<8)continue;const s=Math.min(qw,qh,18)*(.75+rnd(x,y,20+i)*.25);
    if(rnd(x,y,30+i)<.7)tentShape(c,p,qa+(qw-s)*rnd(x,y,40+i),qb+(qh-s)*rnd(x,y,50+i),s);else thatchRoof(c,p,qa,qb,Math.min(qw,20),Math.min(qh,13));}
   for(let i=0;i<4;i++){const a=4+rnd(x,y,60+i)*56,b=4+rnd(x,y,70+i)*56;R(a,b,4,3,'#6f6550');L(a,b+1,a+4,b+1,'#ece7d0',.6);}
   return;
  }
  const quads=[[2,2,ax-4,ay-4],[ax+2,2,62-ax,ay-4],[2,ay+2,ax-4,62-ay],[ax+2,ay+2,62-ax,62-ay]];
  quads.forEach(([qa,qb,qw,qh],i)=>{
   if(qw<7||qh<7)return;const r=rnd(x,y,40+i),r2=rnd(x,y,50+i);
   if(n>=5){
    if(r<.42){const fl=1+Math.floor(r2*2);brickBlock(c,p,qa+1,qb+1,qw-2,qh-2,rnd(x,y,60+i)<.4,fl);}
    else if(r<.85){hanokRoof(c,p,qa+1,qb+1,qw-2,Math.min(qh-2,qw>qh?qh-2:12),qw>qh?'ㅡ':'ㄱ');if(qh>16)hanokRoof(c,p,qa+1,qb+qh-9,qw-2,8,'ㅡ');}
    else{hanokRoof(c,p,qa+1,qb+1,Math.min(qw-2,10),qh-2,'ㅡ');if(qw>14)brickBlock(c,p,qa+12,qb+2,qw-13,qh-4,true,1);}
   }else if(n>=2){
    if(r<.18&&qw>10&&qh>10)brickBlock(c,p,qa+2,qb+2,qw-4,qh-4,rnd(x,y,60+i)<.5,1);
    else if(r<.75){const vertical=qh>qw;hanokRoof(c,p,qa+1,qb+1,vertical?Math.min(10,qw-2):qw-2,vertical?qh-2:Math.min(10,qh-2),'ㅡ');
     if(!vertical&&qh>16)hanokRoof(c,p,qa+1,qb+12,Math.min(10,qw-2),qh-13,'ㅡ');
     if(vertical&&qw>16)hanokRoof(c,p,qa+12,qb+1,qw-13,Math.min(10,qh-2),'ㅡ');
     if(!p.winter)L(qa,qb+qh,qa+qw,qb+qh,'#8b8068',1);}
    else thatchRoof(c,p,qa+1,qb+1,qw-2,Math.min(qh-2,14));
   }else{
    if(r<.6)thatchRoof(c,p,qa+1+(qw-Math.min(qw-2,18))*r2,qb+1,Math.min(qw-2,18),Math.min(qh-2,13));
    else if(r<.8&&!p.winter){for(let k=0;k<5;k++)L(qa+1,qb+2+k*(qh-3)/5,qa+qw-1,qb+2+k*(qh-3)/5,'#6f7d45',1.6);}
    else hanokRoof(c,p,qa+1,qb+1,qw-2,Math.min(qh-2,9),'ㅡ');
    if(r2<.5&&!p.winter){O(qa+qw-4,qb+qh-4,4,3.4,p.tree);O(qa+qw-5,qb+qh-5,2,1.6,p.tree3);}
   }
  });
 }
 function paintTile(c,x,y){
  const t=at(x,y),p=PALETTES[campaignMission];if(![0,1,2,3,4,5,6,7,8].includes(t))return;
  c.save();c.translate(x*CELL,y*CELL);c.scale(CELL/64,CELL/64);c.beginPath();c.rect(0,0,64,64);c.clip();
  if(t===0)paintGround(c,x,y,p);else if(t===1)paintForest(c,x,y,p);else if(t===2)paintHill(c,x,y,p);else if(t===3)paintCity(c,x,y,p);
  else if(t===4||t===5)paintWater(c,x,y,p);else if(t===6)paintFort(c,x,y,p);else if(t===7)paintTrench(c,x,y,p);else if(t===8)paintRoad(c,x,y,p);
  c.restore();
 }
 // ---------- 교량 (연속 구조로 한 번에) ----------
 const BRIDGE_KIND={2:{4:'rail',7:'arch',10:'girder'},4:{4:'rail',7:'arch',10:'girder'}};
 function bridgeRuns(){
  const runs=[];const destroyed=new Set((typeof koreanScenario!=='undefined'&&koreanScenario?.destroyedBridgeCells||[]).map(q=>q.x+','+q.y));
  for(let x=0;x<GRID_WIDTH;x++){let y=0;while(y<GRID_HEIGHT){
   const cell=yy=>at(x,yy)===5||destroyed.has(x+','+yy);
   if(!cell(y)){y++;continue;}let y1=y;while(y1+1<GRID_HEIGHT&&cell(y1+1))y1++;
   if(isWater(at(x-1,y))||isWater(at(x+1,y))||y1>y)runs.push({x,y0:y,y1,destroyed});y=y1+1;}}
  return runs;
 }
 function drawBridges(c,p){
  const {R,P,O,L,PL}=tools(c);
  for(const run of bridgeRuns()){
   const {x,y0,y1,destroyed}=run,kind=(BRIDGE_KIND[campaignMission]||{})[x]||'girder';
   const cx=(x+.5)*CELL,top=y0*CELL,bottom=(y1+1)*CELL,u=CELL/64;
   const deckW=(kind==='rail'?24:kind==='arch'?26:20)*u,half=deckW/2;
   const broken=yy=>destroyed.has(x+','+yy)&&at(x,yy)===4,repaired=yy=>destroyed.has(x+','+yy)&&at(x,yy)===5;
   c.save();
   // 교대(양 끝 접속부)
   for(const [yy,dir] of [[top,-1],[bottom,1]]){P([[cx-half-6*u,yy],[cx+half+6*u,yy],[cx+half+2*u,yy+dir*15*u],[cx-half-2*u,yy+dir*15*u]],p.winter?'#c9d0d2':'#a49d8a');L(cx-half-6*u,yy,cx+half+6*u,yy,p.winter?'#8f9a9e':'#6f6a5c',2*u);}
   // 수면의 그림자
   if(!p.winter){c.fillStyle='rgba(12,30,36,.32)';for(let yy=y0;yy<=y1;yy++)if(!broken(yy))c.fillRect(cx-half+7*u,yy*CELL+3*u,deckW,CELL);
    if(kind==='arch'){c.strokeStyle='rgba(12,30,36,.38)';c.lineWidth=2*u;for(let yy=y0;yy<=y1;yy++){if(broken(yy))continue;c.beginPath();c.moveTo(cx+half+3*u,yy*CELL+4*u);c.quadraticCurveTo(cx+half+20*u,yy*CELL+CELL/2,cx+half+3*u,yy*CELL+CELL-4*u);c.stroke();}}
    if(kind==='rail'){c.strokeStyle='rgba(12,30,36,.34)';c.lineWidth=1.4*u;for(let yy=y0;yy<=y1;yy++){if(broken(yy))continue;c.beginPath();for(let k=0;k<=8;k++)c.lineTo(cx+half+(k%2?14:5)*u,yy*CELL+k*CELL/8);c.stroke();}}}
   // 교각
   for(let yy=y0;yy<=y1+1;yy++){const py=yy*CELL;if(yy===y0||yy===y1+1)continue;
    O(cx+2*u,py+2*u,half+5*u,5*u,'rgba(10,25,30,.35)');O(cx,py,half+4*u,4.5*u,p.winter?'#b9c4c8':'#8f8a7c');if(broken(yy-1)||broken(yy)){O(cx,py,half+1*u,3*u,'#4a463f');for(const sd of [-1,1])L(cx+sd*(half-2*u),py,cx+sd*(half+1*u),py+sd*7*u,'#7a4a33',1.6*u);}
    if(!p.winter){c.strokeStyle='rgba(225,240,240,.55)';c.lineWidth=1.2*u;c.beginPath();c.arc(cx+half+6*u,py,6*u,-Math.PI/2.4,Math.PI/2.4);c.stroke();}}
   for(let yy=y0;yy<=y1;yy++){
    const t0=yy*CELL,t1=t0+CELL;
    if(broken(yy)){
     // 폭파된 구간: 끊어진 상판 조각·휘어진 거더·잔해
     for(const [py,dir] of [[t0,1],[t1,-1]]){const attached=dir>0?(yy===y0||!broken(yy-1)):(yy===y1||!broken(yy+1));if(!attached&&rnd(x,yy,dir>0?1:2)<.5)continue;
      P([[cx-half,py],[cx+half,py],[cx+half-2*u,py+dir*(9+rnd(x,yy,3)*6)*u],[cx+2*u,py+dir*5*u],[cx-half+3*u,py+dir*(12+rnd(x,yy,4)*5)*u]],'#6c6a62');
      L(cx-half,py,cx-half-3*u,py+dir*16*u,'#7a4a33',2*u);L(cx+half,py,cx+half+4*u,py+dir*13*u,'#7a4a33',2*u);}
     {const sx=(rnd(x,yy,5)-.5)*8*u,ang=(rnd(x,yy,6)-.5)*.5;c.save();c.translate(cx+sx,t0+CELL*.55);c.rotate(ang);c.globalAlpha=.55;R(-half*.9,-CELL*.2,deckW*.9,CELL*.4,'#4f5452');c.globalAlpha=1;L(-half*.9,-CELL*.2,-half*.9,CELL*.2,'#3b3328',1.4*u);L(half*.9-1*u,-CELL*.2,half*.9-1*u,CELL*.2,'#3b3328',1.4*u);c.restore();}
     for(let k=0;k<4;k++){const a=cx+(rnd(x,yy,10+k)-.5)*deckW*1.6,b=t0+(.2+rnd(x,yy,20+k)*.6)*CELL;P([[a-5*u,b-2*u],[a+4*u,b-4*u],[a+6*u,b+2*u],[a-3*u,b+4*u]],k%2?'#55524b':'#7b776d');}
     c.strokeStyle='rgba(235,245,245,.6)';c.lineWidth=1*u;for(let k=0;k<3;k++){const a=cx+(rnd(x,yy,30+k)-.5)*deckW*1.4,b=t0+(.25+rnd(x,yy,40+k)*.5)*CELL;c.beginPath();c.ellipse(a,b,7*u,3*u,0,0,Math.PI*2);c.stroke();}
     continue;}
    if(repaired(yy)){R(cx-half,t0,deckW,CELL,'#7a5a37');for(let k=t0+2*u;k<t1;k+=5*u)L(cx-half,k,cx+half,k,'#4b3620',1.2*u);L(cx-half+1*u,t0,cx-half+1*u,t1,'#b48f5c',1.4*u);L(cx+half-1*u,t0,cx+half-1*u,t1,'#b48f5c',1.4*u);continue;}
    if(kind==='rail'){
     R(cx-half,t0,deckW,CELL,p.winter?'#d9e0e2':'#5d5a52');
     for(let k=t0+1.5*u;k<t1;k+=4*u){R(cx-half+2*u,k,deckW-4*u,1.8*u,p.winter?'#9aa4a6':'#6b5238');}
     for(const off of [-8,-3.5,3.5,8])L(cx+off*u,t0,cx+off*u,t1,'#b7bcb8',1.2*u);
     for(const side of [-1,1])L(cx+side*(half-.8*u),t0,cx+side*(half-.8*u),t1,'#2c383d',3.2*u);
     c.strokeStyle='#33424a';c.lineWidth=1.7*u;c.beginPath();for(let k=0;k<=4;k++){const py=t0+k*CELL/4;c.moveTo(cx-half,py);c.lineTo(cx+half,py+CELL/8);c.moveTo(cx+half,py);c.lineTo(cx-half,py+CELL/8);}c.stroke();
    }else{
     R(cx-half,t0,deckW,CELL,p.winter?'#e2e8ea':'#8a877c');
     R(cx-half+1*u,t0,3.5*u,CELL,p.winter?'#f2f6f6':'#b9b4a3');R(cx+half-4.5*u,t0,3.5*u,CELL,p.winter?'#f2f6f6':'#b9b4a3');
     if(!p.winter)for(let k=t0+3*u;k<t1;k+=10*u)L(cx,k,cx,k+5*u,'#ddd6b2',1.3*u);
     for(const side of [-1,1]){L(cx+side*half,t0,cx+side*half,t1,'#3b4448',1.6*u);for(let k=t0+2*u;k<t1;k+=6*u)O(cx+side*half,k,.9*u,.9*u,'#2d3437');}
     if(kind==='arch'){for(const side of [-1,1]){c.strokeStyle='#3f4e55';c.lineWidth=3.4*u;c.beginPath();c.moveTo(cx+side*(half+1*u),t0+2*u);c.quadraticCurveTo(cx+side*(half+11*u),t0+CELL/2,cx+side*(half+1*u),t1-2*u);c.stroke();
       c.strokeStyle='#7f9097';c.lineWidth=1*u;c.beginPath();c.moveTo(cx+side*(half+1*u),t0+2*u);c.quadraticCurveTo(cx+side*(half+9*u),t0+CELL/2,cx+side*(half+1*u),t1-2*u);c.stroke();
       for(let k=1;k<6;k++){const f=k/6,bulge=4*f*(1-f)*(10*u);L(cx+side*half,t0+f*CELL,cx+side*(half+bulge),t0+f*CELL,'#4b5a60',.9*u);}}
      c.strokeStyle='#6c7a80';c.lineWidth=1*u;c.beginPath();for(let k=1;k<4;k++){c.moveTo(cx-half-2*u,t0+k*CELL/4);c.lineTo(cx+half+2*u,t0+k*CELL/4);}c.stroke();}
    }
   }
   c.restore();
  }
 }
 // ---------- 랜드마크와 이름표 ----------
 function landmarkStation(c,cx,cy,u,p,vertical){
  const {R,L,O}=tools(c);
  if(vertical){for(const off of [-10,-6])L(cx+off*u,cy-26*u,cx+off*u,cy+26*u,'#5b5f5d',1.4*u);for(let k=-25;k<26;k+=4)L(cx-12*u,cy+k*u,cx-4*u,cy+k*u,'#6d5a40',.8*u);}
  else{for(const off of [10,14])L(cx-26*u,cy+off*u,cx+26*u,cy+off*u,'#5b5f5d',1.4*u);for(let k=-25;k<26;k+=4)L(cx+k*u,cy+8*u,cx+k*u,cy+16*u,'#6d5a40',.8*u);}
  R(cx-13*u+2*u,cy-7*u+2*u,26*u,13*u,'#1a1a1855');R(cx-13*u,cy-7*u,26*u,13*u,p.winter?'#e7ecee':'#9a5a44');R(cx-11*u,cy-5*u,22*u,9*u,p.winter?'#cfd8dc':'#b0715a');O(cx,cy-1*u,4*u,4*u,'#58696b');O(cx-1*u,cy-2*u,1.6*u,1.6*u,'#9fb2b3');
 }
 function landmarkGate(c,cx,cy,u){
  const {R,L}=tools(c);
  R(cx-16*u+2*u,cy-6*u+2*u,32*u,13*u,'#1a1a1866');R(cx-16*u,cy-6*u,32*u,13*u,'#b9b19c');R(cx-4*u,cy-6*u,8*u,13*u,'#4a4438');
  R(cx-13*u,cy-9*u,26*u,10*u,'#3d4446');R(cx-10*u,cy-7*u,20*u,6*u,'#566064');L(cx-10*u,cy-4*u,cx+10*u,cy-4*u,'#20262a',1.6*u);
  for(const s of [-1,1])for(const d of [-1,1]){L(cx+s*13*u,cy+d*4*u-4*u,cx+s*15*u,cy+d*6*u-4*u,'#3d4446',1.4*u);}
 }
 function landmarkCapitol(c,cx,cy,u){
  const {R,O,L}=tools(c);
  R(cx-20*u+2*u,cy-6*u+2*u,40*u,12*u,'#1a1a1866');R(cx-20*u,cy-6*u,40*u,12*u,'#c9c2ad');R(cx-20*u,cy-6*u,6*u,16*u,'#bdb6a1');R(cx+14*u,cy-6*u,6*u,16*u,'#bdb6a1');
  O(cx,cy,6.5*u,6.5*u,'#6f7f82');O(cx-1.5*u,cy-1.5*u,3*u,3*u,'#a9b9bb');L(cx-20*u,cy-6*u,cx+20*u,cy-6*u,'#ece6d2',1*u);
 }
 function landmarkPavilion(c,cx,cy,u,p){
  const {R,L,O}=tools(c);
  O(cx+1.5*u,cy+1.5*u,10*u,8*u,'#1a1a1866');R(cx-9*u,cy-7*u,18*u,14*u,p.winter?'#eef2f2':'#3f474a');R(cx-6*u,cy-4.5*u,12*u,9*u,p.winter?'#c8d2d6':'#59656a');L(cx-6*u,cy,cx+6*u,cy,'#22282b',1.4*u);
  for(const s of [-1,1])for(const d of [-1,1])L(cx+s*9*u,cy+d*7*u,cx+s*11*u,cy+d*9*u,p.winter?'#9fb0b7':'#3f474a',1.3*u);
 }
 function landmarkTents(c,cx,cy,u,p){for(let i=0;i<3;i++){const s=10*u;tentShape(c,p,cx-16*u+i*11*u,cy-5*u+(i%2)*3*u,s);}}
 const LANDMARKS={
  1:[{x:5,y:8,icon:'station',text:'의정부역'},{x:7,y:8,text:'의정부 삼거리',dy:.36},{x:2,y:5,text:'동두천'},{x:12,y:3,text:'포천'},{x:7,y:0,text:'38선 ↑',dy:-.32},{x:12,y:10,text:'수락산'},{x:1,y:12,text:'도봉산'},{x:7,y:14,text:'서울 미아리 ↓',dy:.32}],
  2:[{x:6,y:0,icon:'capitol',text:'중앙청'},{x:6,y:3,icon:'gate',text:'숭례문'},{x:5,y:4,icon:'station',text:'서울역'},{x:8.5,y:3.5,text:'남산'},{x:2,y:4,text:'용산'},{x:5.5,y:11.5,text:'노량진'},{x:1,y:12,text:'영등포'},{x:4,y:5,text:'한강철교',dy:.38},{x:7,y:5,text:'한강인도교',dy:.38},{x:10,y:5,text:'광진교',dy:.38},{x:12,y:7.5,text:'한강'}],
  3:[{x:8,y:11,icon:'station',text:'대구역'},{x:13,y:2,icon:'pavilion',text:'팔공산'},{x:7,y:2,text:'다부동',dx:.5},{x:3,y:1,text:'왜관 방면',dx:-.1},{x:0,y:11,text:'낙동강',vertical:true},{x:9,y:5,text:'금호강',dy:.1},{x:2.5,y:13.5,text:'앞산'}],
  4:[{x:6,y:5,icon:'gate',text:'대동문'},{x:11,y:1,icon:'pavilion',text:'모란봉 을밀대'},{x:2,y:4,icon:'station',text:'평양역',rotIcon:true},{x:8.5,y:6.5,text:'대동강'},{x:0,y:3,text:'보통강',vertical:true},{x:7,y:14,text:'사리원·중화 ↓',dy:.32}],
  5:[{x:5.8,y:5.8,text:'장진호 저수지',raw:true},{x:1.8,y:7,text:'서쪽 포위 능선',raw:true},{x:12.8,y:7,text:'동쪽 포위 능선',raw:true},{x:7.5,y:14.9,text:'철수기지',raw:true},
   {x:6.5,y:14,text:'하갈우리 활주로',dy:.08,dx:-1.6},{x:6,y:13,icon:'tents'},{x:0,y:8,text:'← 유담리',dx:.25,dy:-.36},{x:2,y:9,text:'덕동 고개',dy:-.38},{x:7,y:0,text:'신흥리 ↑',dy:-.33}]};
 function drawLandmarks(c,p){
  const list=LANDMARKS[campaignMission]||[];const u=CELL/64;
  for(const m of list){if(!m.icon)continue;const cx=(m.x+.5)*CELL,cy=(m.y+.5)*CELL;
   if(m.icon==='station')landmarkStation(c,cx,cy,u,p,m.rotIcon);else if(m.icon==='gate')landmarkGate(c,cx,cy,u);else if(m.icon==='capitol')landmarkCapitol(c,cx,cy,u);
   else if(m.icon==='pavilion')landmarkPavilion(c,cx,cy,u,p);else if(m.icon==='tents')landmarkTents(c,cx,cy,u,p);}
  const size=Math.max(7,Math.round(CELL*(p.winter?.17:.15)));
  c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  for(const m of list){if(!m.text)continue;
   let tx,ty;if(m.raw){tx=m.x*CELL;ty=m.y*CELL;}else{tx=(m.x+.5+(m.dx||0))*CELL;ty=(m.y+.5+(m.icon?.3:0)+(m.dy||0))*CELL;}
   c.font='bold '+(m.raw?Math.max(8,Math.round(CELL*.17)):size)+'px sans-serif';
   if(m.vertical){c.save();c.translate(tx,ty);c.rotate(-Math.PI/2);tx=0;ty=0;}
   c.strokeStyle=p.halo;c.lineWidth=Math.max(2,size*.32);c.strokeText(m.text,tx,ty);c.fillStyle=p.label;c.fillText(m.text,tx,ty);
   if(m.vertical)c.restore();}
  c.restore();
 }
 function paintKoreanScenery(c){
  const p=PALETTES[campaignMission];
  for(let y=0;y<GRID_HEIGHT;y++)for(let x=0;x<GRID_WIDTH;x++)paintTile(c,x,y);
  drawBridges(c,p);drawLandmarks(c,p);
 }
 // ---------- 캐시 ----------
 const previous=drawTerrain;let cache=null,cacheCtx=null,lastKey='',lastMap=null,builds=0,hits=0;
 drawTerrain=function(context,...args){
  if(!isKoreanBattle())return previous(context,...args);
  const ratio=(typeof canvas!=='undefined'&&canvas.__pixelRatio)||1,width=GRID_WIDTH*CELL,height=GRID_HEIGHT*CELL;
  const key=[ratio,campaignMission,GRID_WIDTH,GRID_HEIGHT,CELL,map.map(row=>row.map(t=>t.terrain).join('')).join('|'),typeof koreanScenario!=='undefined'?(koreanScenario?.bridgeDecision||'')+(koreanScenario?.destroyedBridgeCells||[]).length:''].join(':');
  if(!cache){cache=document.createElement('canvas');cacheCtx=cache.getContext('2d');}
  if(!cacheCtx)return previous(context,...args);
  if(key!==lastKey||lastMap!==map){
   cache.width=Math.round(width*ratio);cache.height=Math.round(height*ratio);cacheCtx.setTransform(ratio,0,0,ratio,0,0);cacheCtx.clearRect(0,0,width,height);
   previous(cacheCtx,...args);paintKoreanScenery(cacheCtx);lastKey=key;lastMap=map;builds++;
  }else hits++;
  context.drawImage(cache,0,0,width,height);
 };
 window.koreanMapScenery={stats:()=>({builds,hits}),invalidate:()=>{lastKey='';lastMap=null;}};
})();
