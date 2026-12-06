function buildUrbanDistrict(size){
 const middle=Math.floor(size/2),roads=new Set([3,size-4,middle]);if(size>=21){roads.add(7);roads.add(size-8);}
 return Array.from({length:size},(_,y)=>Array.from({length:size},(_,x)=>{
  if((x<3&&y<3)||(x>=size-3&&y>=size-3))return 8;
  if(roads.has(x)||roads.has(y)){
   // 중앙 진입로 양쪽에 방어선을 두되 교차로와 후방 배치 구역은 비운다.
   const barrier=x>3&&x<size-4&&y>3&&y<size-4&&((roads.has(x)&&!roads.has(y)&&(y===middle-2||y===middle+2))||(roads.has(y)&&!roads.has(x)&&(x===middle-2||x===middle+2)));
   return barrier?7:8;
  }
  if(Math.abs(x-middle)<=1&&Math.abs(y-middle)<=1)return 0;
  const hash=Math.min(y*size+x,(size-1-y)*size+size-1-x);
  if(hash%13===0||hash%13===1)return 1;
  if(hash%11===0||hash%5===0)return 2;
  return 3;
 }));
}
MAPS.urban.name='시가지';MAPS.urban.desc='파괴된 건물 · 포탄 구덩이 · 모래주머니 바리케이드 · 중앙 광장';MAPS.urban.data=buildUrbanDistrict(15);
MAPS.urban.terrainRules=[{...TERRAIN[0],name:'훼손된 광장',color:'#888579'},{...TERRAIN[1],name:'훼손된 공원',color:'#55614b'},{...TERRAIN[2],name:'붕괴 건물·차량 잔해',color:'#726c61'},{...TERRAIN[3],name:'손상된 건물 구역',color:'#666b67',moveCost:2},{...TERRAIN[7],name:'바리케이드',color:'#42494c',defense:30,shield:10,moveCost:2},{...TERRAIN[8],name:'파손된 도로',color:'#424749'}];
const urbanInitGame=initGame;
initGame=function(){if(selectedMap==='urban'&&['headquarters','defense','multiplayer'].includes(gameMode))MAPS.urban.data=buildUrbanDistrict(gameMode==='defense'?DEFENSE_GRID_SIZE:HEADQUARTERS_GRID_SIZE);return urbanInitGame();};
function drawUrbanDistrict(ctx){
 const c=CELL,m=Math.floor(GRID_WIDTH/2);ctx.save();
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,color,width=1)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 for(let y=0;y<GRID_HEIGHT;y++)for(let x=0;x<GRID_WIDTH;x++){
  const t=map[y][x].terrain,px=x*c,py=y*c,damage=(x*17+y*29)%7;rect(px,py,c,c,getTerrainDefinition(t).color);
  if(t===8){
   rect(px,py,c,3,'#b0aba0');rect(px,py,3,c,'#b0aba0');
   const roadAt=(a,b)=>[7,8].includes(map[b]?.[a]?.terrain);
   const vertical=roadAt(x,y-1)||roadAt(x,y+1),horizontal=roadAt(x-1,y)||roadAt(x+1,y);
   if(vertical)for(let k=7;k<c;k+=17)rect(px+c/2-1,py+k,2,8,'#d6c99a');
   if(horizontal)for(let k=7;k<c;k+=17)rect(px+k,py+c/2-1,8,2,'#d6c99a');
   if(vertical&&horizontal&&x===m)for(let k=8;k<c-8;k+=7){rect(px+5,py+k,8,3,'#d2d3c7');rect(px+c-13,py+k,8,3,'#d2d3c7');}
   line(px+9,py+c*.72,px+c*.43,py+c*.52,'#252d2d',1.4);line(px+c*.43,py+c*.52,px+c*.66,py+c*.65,'#252d2d',1.1);
   if(damage<2){ctx.fillStyle='#242929';ctx.beginPath();ctx.ellipse(px+c*.65,py+c*.4,c*.13,c*.1,-.3,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#777265';ctx.stroke();}
  }else if(t===7){
   // 실제 방어 지형: 방어 +30, 이동 비용 2.
   rect(px+4,py+c*.4,c-8,c*.26,'#282b28');
   for(let row=0;row<2;row++)for(let k=7;k<c-9;k+=13){rect(px+k+(row?3:0),py+c*.39+row*8,11,7,'#9e9473');line(px+k+1,py+c*.4+row*8,px+k+9,py+c*.4+row*8,'#c1b28a',1);}
   for(const ox of [.25,.76]){line(px+c*(ox-.12),py+c*.18,px+c*(ox+.12),py+c*.5,'#292e2c',5);line(px+c*(ox+.12),py+c*.18,px+c*(ox-.12),py+c*.5,'#70685a',4);}
   line(px+5,py+c*.77,px+c-5,py+c*.69,'#b0aaa0',1);
   for(let k=8;k<c-7;k+=8){line(px+k,py+c*.67,px+k+3,py+c*.8,'#b0aaa0',.8);line(px+k-2,py+c*.78,px+k+5,py+c*.68,'#b0aaa0',.8);}
  }else if(t===3){
   rect(px+9,py+12,c-12,c-15,'#242c2e88');rect(px+5,py+5,c-14,c-14,'#b0aaa0');
   const roof=['#656f70','#7b7067','#778074'][(x+y)%3];rect(px+8,py+8,c-20,c-20,roof);line(px+8,py+8,px+c-12,py+8,'#d0c6b4',2);
   for(let k=14;k<c-15;k+=12){rect(px+k,py+c-11,6,3,'#b9d0cc');rect(px+c-11,py+k,3,6,'#aec4c3');}
   rect(px+c*.31,py+c*.3,c*.22,c*.15,'#424d50');rect(px+c*.31,py+c*.3,c*.22,2,'#9ea9a5');
   rect(px+c*.64,py+11,5,9,'#b6b2a3');line(px+12,py+c*.65,px+c-16,py+c*.65,'#55605d');
   if(damage<3){ctx.fillStyle='#292e2c';ctx.beginPath();ctx.moveTo(px+c*.48,py+8);ctx.lineTo(px+c*.65,py+c*.29);ctx.lineTo(px+c*.51,py+c*.37);ctx.lineTo(px+c*.75,py+c*.58);ctx.lineTo(px+c*.42,py+c*.51);ctx.lineTo(px+c*.3,py+c*.28);ctx.closePath();ctx.fill();line(px+c*.47,py+c*.49,px+c*.29,py+c*.7,'#353831',1.5);line(px+c*.6,py+c*.5,px+c*.76,py+c*.73,'#353831',1.5);}
   else{line(px+c*.58,py+c*.17,px+c*.65,py+c*.3,'#424741',1);line(px+c*.65,py+c*.3,px+c*.56,py+c*.4,'#424741',1);}
   for(let k=0;k<4;k++)rect(px+5+k*10,py+c-8-(k%2)*3,6,3,k%2?'#9f8b72':'#595750');
  }else if(t===1){
   line(px+c/2,py,px+c/2,py+c,'#b5aa89',6);line(px,py+c/2,px+c,py+c/2,'#b5aa89',6);
   for(const [tx,ty] of [[.23,.24],[.72,.25],[.25,.72],[.72,.72]]){ctx.fillStyle='#233d2d';ctx.beginPath();ctx.arc(px+c*tx+2,py+c*ty+3,c*.13,0,Math.PI*2);ctx.fill();ctx.fillStyle='#668260';ctx.beginPath();ctx.arc(px+c*tx,py+c*ty,c*.12,0,Math.PI*2);ctx.fill();}
   if(damage<4){rect(px+c*.18,py+c*.57,4,c*.19,'#393b30');line(px+c*.2,py+c*.62,px+c*.1,py+c*.54,'#423e32',2);rect(px+c*.62,py+c*.19,c*.18,4,'#35382d');}
  }else if(t===2){
   for(let k=0;k<7;k++){const rx=px+8+((x*7+k*13)%(c-18)),ry=py+9+((y*9+k*17)%(c-20));rect(rx,ry,8+k%4,5,'#595953');line(rx,ry,rx+9,ry+2,'#b9ae96',1);}
   line(px+7,py+10,px+c*.28,py+c*.24,'#c5ba9e',4);line(px+7,py+10,px+10,py+c*.7,'#9d9480',4);line(px+c*.8,py+c*.25,px+c*.75,py+c*.77,'#99917e',3);
   if(damage<4){rect(px+c*.29,py+c*.33,c*.39,c*.25,'#292e2c');rect(px+c*.38,py+c*.35,c*.15,c*.12,'#4d5048');for(const ox of [.3,.62]){rect(px+c*ox,py+c*.28,5,5,'#222724');rect(px+c*ox,py+c*.56,5,5,'#222724');}line(px+c*.34,py+c*.49,px+c*.72,py+c*.42,'#9c6f45',1.5);}
  }else{
   for(let k=0;k<c;k+=12){line(px+k,py,px+k,py+c,'#7d817a55');line(px,py+k,px+c,py+k,'#7d817a55');}
   rect(px+c*.22,py+c*.7,c*.5,4,'#5c594b');line(px+c*.22,py+c*.7-2,px+c*.72,py+c*.7-2,'#c4ba9d',2);
   line(px+c*.18,py+c*.2,px+c*.44,py+c*.4,'#585b52',1.6);line(px+c*.44,py+c*.4,px+c*.39,py+c*.66,'#585b52',1.2);
  }
 }
 ctx.restore();
}
const urbanMapCard=document.querySelector('[onclick="selectMap(\'urban\')"] .fdesc');if(urbanMapCard)urbanMapCard.textContent='손상된 건물 · 도로 바리케이드 · 폐허';
const urbanLegend=document.querySelector('.legend'),originalUrbanLegend=urbanLegend?.innerHTML;
const urbanUpdate=updateUI;
updateUI=function(){const result=urbanUpdate();if(urbanLegend)urbanLegend.innerHTML=selectedMap==='urban'?'<div class="legend-item">파손 도로 · 이동1</div><div class="legend-item">바리케이드 · 방어+30 / 이동2</div><div class="legend-item">손상 건물 · 방어+20 / 이동2</div><div class="legend-item">공원 · 방어+15 / 이동2</div><div class="legend-item">폐허 · 방어+10 / 이동2</div>':originalUrbanLegend;return result;};
