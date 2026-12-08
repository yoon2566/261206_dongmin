// 손으로 그린 산악 배치. 범례: . 계곡 초지  T 침엽수림  ^ 바위 능선  A 급경사 절벽  + 고갯길
// 15×15: 북동 암괴에서 남서로 굽어 내려가는 주능선, 중앙 안부(7,7)·북동 고개·남서 완경사 세 갈래 통과로.
// 25×25: 북동 암괴, 중앙 바위 구릉, 남서 절벽 장벽과 협곡 하나. 방어전 진입로는 북쪽 계곡·중앙 구릉·서쪽 협곡.
const MOUNTAIN_BATTLEFIELD_LAYOUTS={
 15:[
  '......T.^^^^^A^',
  '..++.T...^^^AA^',
  '...+++..TT^^AA^',
  'T..+.++..+++^^^',
  'TT.+..++++A+^^^',
  'T..+.T.+^A^+^..',
  'T..++^^+A^^.T..',
  '.TT.+^^++++..TT',
  'TT..+^A^^^+..T.',
  '.T.++^^^T.++..T',
  '^^^+A^++...++TT',
  'T^^++++.....+..',
  'T^^^T..TT...+..',
  'TT^T...^^T.....',
  'TTT..^^^TT.....',
 ],
 25:[
  '.....TTT....TT.^^AAAAAAAA',
  '.+++++........T^^^AAAA^AA',
  '.+...+++++....TT^^^AAA^AA',
  '.++...^^.++++..TT^^^^^^TA',
  'T.+..^^^T...++++^^^A^^TT^',
  'TT+...^^T....T^+++^A^TTTT',
  'TT++...T....T^^^^++^^T..T',
  'T..+.......TT^^^^^++T...T',
  '...+.....TTT^^^^^^^+T..TT',
  '...+....TTT^^^^^^^^++T.TT',
  'TT.++....T^^T^^^^^^^+T..T',
  'TTT.+.....^..A^^^^^^+..^^',
  'TT..+....TTAA^TT^^^T++.^^',
  '....+++TTAA^^T..TT...+..^',
  '...TTT+AA^^^T........+T^^',
  '..T^^A+A^^TT^^.......+T.^',
  '.T^^^A++^T^^^^T......+.TT',
  'T^^AA^^++T^^^TT..TT..++..',
  '^AA^^^^T+++TT...TTTT..+..',
  'A^^^^TTT..++++.TT..T..++.',
  '^^^TTT.......++++......+.',
  'TTTT.....TT.....++++...+.',
  'TT.....TTTT....TTT.+++++.',
  '.......TTT....TTTTT......',
  '.........................',
 ],
};
function buildMountainBattlefield(size){
 const legend={'.':0,T:1,'^':2,A:11,'+':8},rows=MOUNTAIN_BATTLEFIELD_LAYOUTS[size]||MOUNTAIN_BATTLEFIELD_LAYOUTS[15];
 return rows.map(row=>[...row].map(ch=>legend[ch]));
}
MAPS.mountain.data=buildMountainBattlefield(15);MAPS.mountain.desc='바위 능선 · 통행 불가 절벽 · 중앙 고개와 양측 우회로';
MAPS.mountain.terrainRules=[{...TERRAIN[0],name:'계곡 초지',color:'#73816a'},{...TERRAIN[1],name:'산지 침엽수림',color:'#3e5b43'},{...TERRAIN[2],name:'바위 능선',color:'#777a66',defense:20,shield:5,moveCost:3},{...TERRAIN[8],name:'고갯길',color:'#8c8469'},{id:11,name:'급경사 절벽',color:'#525f56',defense:0,shield:0,moveCost:99,passable:false}];
const mountainInit=initGame;
initGame=function(){if(selectedMap==='mountain'&&['headquarters','defense','multiplayer'].includes(gameMode))MAPS.mountain.data=buildMountainBattlefield(gameMode==='defense'?DEFENSE_GRID_SIZE:HEADQUARTERS_GRID_SIZE);return mountainInit();};
function drawMountainBattlefield(ctx){
 const c=CELL;ctx.save();
 const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,col,w=1)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const poly=(points,col)=>{ctx.fillStyle=col;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();};
 for(let y=0;y<GRID_HEIGHT;y++)for(let x=0;x<GRID_WIDTH;x++){
  const t=map[y][x].terrain,px=x*c,py=y*c,seed=(x*13+y*17)%9;rect(px,py,c,c,getTerrainDefinition(t).color);
  for(let n=0;n<4;n++){const rx=px+5+(n*17+seed*3)%(c-9),ry=py+5+(n*11+seed*5)%(c-9);line(rx,ry,rx+3,ry-2,t===1?'#6d856744':'#b4b69a55');}
  if(t===11||t===2){
   const high=t===11,top=high?.07+.015*(seed%3):.23+.025*(seed%4);
   poly([[px+3,py+c*.86],[px+c*.25,py+c*top],[px+c*.44,py+c*.32],[px+c*.7,py+c*(top+.04)],[px+c-3,py+c*.86]],high?'#34483f':'#5e6b58');
   poly([[px+3,py+c*.86],[px+c*.25,py+c*top],[px+c*.44,py+c*.32],[px+c*.36,py+c*.7]],high?'#a3aa91':'#a6aa8b');
   poly([[px+c*.36,py+c*.7],[px+c*.44,py+c*.32],[px+c*.7,py+c*(top+.04)],[px+c*.67,py+c*.75]],high?'#778573':'#8a9679');
   poly([[px+c*.67,py+c*.75],[px+c*.7,py+c*(top+.04)],[px+c-3,py+c*.86]],'#455e4c');
   if(high)poly([[px+c*.18,py+c*.3],[px+c*.25,py+c*top],[px+c*.34,py+c*.22],[px+c*.28,py+c*.2],[px+c*.25,py+c*.25]],'#d2d1b9');
   for(let k=0;k<3;k++){const yy=py+c*(.54+k*.12);line(px+8+k*2,yy,px+c*.31,yy-7,'#d1cdb077',.8);line(px+c*.48,yy-4,px+c*.62,yy-9,'#c2c8a288',.8);}
   line(px+c*.28,py+c*.34,px+c*.31,py+c*.56,'#4e6250',1);line(px+c*.76,py+c*.52,px+c*.82,py+c*.76,'#2c4537',1.2);
   for(let k=0;k<3;k++)rect(px+9+k*15,py+c-7,5+k,3,'#b8baa1');
  }else if(t===1){
   for(const [ox,oy,s] of [[.24,.38,.29],[.71,.36,.33],[.47,.77,.35]]){
    const tx=px+c*ox,ty=py+c*oy;line(tx,ty-c*s*.2,tx,ty+c*s*.52,'#393e2c',2);
    poly([[tx+3,ty-c*s],[tx+c*s*.55,ty+c*s*.4],[tx-c*s*.35,ty+c*s*.45]],'#233f30');
    poly([[tx,ty-c*s],[tx+c*s*.4,ty+c*s*.28],[tx-c*s*.45,ty+c*s*.28]],'#54784f');
    poly([[tx,ty-c*s],[tx,ty+c*s*.27],[tx-c*s*.45,ty+c*s*.28]],'#75906b');
   }
  }else if(t===8){
   rect(px,py,c,c,'#748068');ctx.lineCap='round';
   for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]])if(map[y+dy]?.[x+dx]?.terrain===8)line(px+c/2,py+c/2,px+c/2+dx*c/2,py+c/2+dy*c/2,'#b6aa84',c*.23);
   line(px+c*.3,py+c*.5,px+c*.6,py+c*.56,'#e0d0a877',1);ctx.lineCap='butt';
   rect(px+8,py+c*.72,5,3,'#515e48');rect(px+c*.76,py+c*.25,4,3,'#d0c8a8');
  }else{
   for(let k=0;k<3;k++){const rx=px+9+((seed*3+k*19)%(c-15)),ry=py+8+((seed*7+k*17)%(c-14));line(rx,ry,rx+2,ry-5,'#a3b08a',.8);line(rx,ry,rx-3,ry-3,'#425e43',.8);}
  }
 }
 ctx.restore();
}
const mountainCard=document.querySelector('[onclick="selectMap(\'mountain\')"] .fdesc');if(mountainCard)mountainCard.textContent='바위 능선 · 급경사 절벽 · 고갯길 우회';
const mountainUpdate=updateUI;
updateUI=function(){const result=mountainUpdate();if(selectedMap==='mountain'){const legend=document.querySelector('.legend');if(legend)legend.innerHTML='<div class="legend-item">고갯길 · 이동1</div><div class="legend-item">바위 능선 · 방어+20 / 이동3</div><div class="legend-item">침엽수림 · 방어+15 / 이동2</div><div class="legend-item">절벽 · 지상 통행 불가</div>';}return result;};
