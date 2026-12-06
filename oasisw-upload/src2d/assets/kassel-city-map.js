// Kassel centre, north up: compressed geographic reconstruction for the 23x23 board.
// Sources and historical limits: KASSEL_MAP_NOTES.md. No map tiles are bundled.
(function(){
 const n=23,g=Array.from({length:n},()=>Array(n).fill(0)),features=new Map();
 const rect=(x,y,w,h,t)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(g[yy]?.[xx]!==undefined)g[yy][xx]=t;};
 rect(1,3,17,17,3);rect(2,1,6,4,3);rect(20,4,3,14,3);
 // The Fulda bends east in the north and follows the eastern edge of the centre.
 const bank=y=>y<5?20:y<10?19:18;
 for(let y=0;y<n;y++)for(let x=bank(y);x<=bank(y)+1;x++)g[y][x]=4;
 rect(14,15,4,8,1);rect(15,12,3,4,1);rect(21,18,2,5,1);
 function road(points){for(let i=1;i<points.length;i++){
  let [x,y]=points[i-1];const [tx,ty]=points[i];
  while(x!==tx||y!==ty){g[y][x]=[4,5].includes(g[y][x])?5:8;if(x!==tx){x+=Math.sign(tx-x);g[y][x]=[4,5].includes(g[y][x])?5:8;}if(y!==ty)y+=Math.sign(ty-y);}
  g[y][x]=[4,5].includes(g[y][x])?5:8;
 }}
 // Königsstrasse, Kurt-Schumacher-Strasse, Steinweg and the inner ring.
 road([[3,20],[6,16],[8,12],[10,8],[13,4],[15,0]]);
 road([[1,8],[5,5],[10,2],[16,4],[18,4],[22,4]]);
 road([[3,15],[7,15],[7,16],[12,16],[12,15],[16,15],[16,13],[17,13],[17,8],[22,8]]);
 road([[2,12],[5,10],[8,8],[14,8],[18,8],[22,8]]);
 road([[2,4],[2,18],[7,20],[15,20]]);
 road([[6,3],[6,7],[4,10],[4,15]]);
 road([[12,3],[12,6],[16,6],[17,10],[17,15],[16,19],[14,22]]);
 road([[6,6],[9,6],[14,6]]);road([[5,13],[9,13],[14,13]]);
 road([[7,18],[10,18],[13,18]]);road([[14,4],[18,4],[22,4]]);
 road([[22,4],[22,18]]);
 // Open circular Königsplatz and the long civic green of Friedrichsplatz.
 for(let y=6;y<=10;y++)for(let x=8;x<=12;x++)if(Math.hypot(x-10,y-8)<=2.25){g[y][x]=8;features.set(x+','+y,'koenigsplatz');}
 rect(9,11,5,4,8);for(let y=11;y<=14;y++)for(let x=9;x<=13;x++)features.set(x+','+y,'friedrichsplatz');
 // Keep the existing capture coordinate and deployment footprints traversable.
 rect(7,0,9,3,3);rect(7,20,9,3,3);
 road([[7,1],[15,1]]);road([[11,0],[11,3]]);
 road([[7,21],[15,21]]);road([[11,19],[11,22]]);g[11][11]=8;
 const landmarks=[
  {id:'station',name:'Hauptbahnhof',x:3,y:3,w:3,h:2},
  {id:'martin',name:'Martinskirche',x:14,y:5,w:2,h:2},
  {id:'museum',name:'Fridericianum',x:12,y:10,w:3,h:1},
  {id:'rathaus',name:'Rathaus',x:5,y:16,w:2,h:2},
  {id:'orangery',name:'Orangerie',x:15,y:19,w:3,h:1}
 ];
 for(const a of landmarks)for(let y=a.y;y<a.y+a.h;y++)for(let x=a.x;x<a.x+a.w;x++){g[y][x]=3;features.set(x+','+y,a.id);}
 // Explicit bypasses keep the street network clear of landmark footprints.
 road([[13,4],[13,7],[17,7]]);road([[4,15],[4,18],[7,18]]);
 road([[14,17],[14,22]]);road([[8,1],[8,4],[7,5]]);
 road([[8,18],[8,21]]);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(g[y][x]===8&&!features.has(x+','+y)){
  const connected=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>[5,8].includes(g[y+dy]?.[x+dx]));if(!connected)g[y][x]=3;
 }
 MAPS.europe_total_war_3.data=g;
 const old=drawExtendedTerrainTile;
 drawExtendedTerrainTile=function(ctx,x,y,c,t,tiles){
  if(gameMode!=='campaign'||campaignId!=='europe_total_war'||campaignMission!==3)return old(ctx,x,y,c,t,tiles);
  const col=Math.round(x/c),row=Math.round(y/c),kind=features.get(col+','+row);
  const landmark=landmarks.find(a=>a.id===kind);
  if(landmark&&t===3){ctx.save();ctx.beginPath();ctx.rect(x,y,c,c);ctx.clip();drawKasselLandmark(ctx,landmark.x*c,landmark.y*c,c,landmark);ctx.restore();return;}
  drawKasselCityTile(ctx,x,y,c,t,tiles,col,row,kind);
 };
 window.kasselCityMap={data:g,landmarks,features,version:'20261103-roads-2',northUp:true};
})();
function drawKasselCityTile(ctx,x,y,c,t,tiles,col,row,kind){
 ctx.save();ctx.translate(x,y);ctx.scale(c/64,c/64);
 ctx.beginPath();ctx.rect(0,0,64,64);ctx.clip();
 const r=(a,b,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(a,b,w,h);};
 const l=(a,b,d,e,color,w=1)=>{ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(d,e);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();};
 const e=(a,b,w,h,color)=>{ctx.beginPath();ctx.ellipse(a,b,w,h,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();};
 const p=(pts,color)=>{ctx.beginPath();pts.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fillStyle=color;ctx.fill();};
 const hash=(col*17+row*31)>>>0;
 if(t===4){r(0,0,64,64,'#4d777b');for(let i=0;i<8;i++){const a=(hash+i*19)%55,b=(i*13+hash)%61;l(a,b,a+8,b-2,i%2?'#73928c':'#426e73',.7);}for(const [dx,dy]of [[-1,0],[1,0],[0,-1],[0,1]])if(tiles?.[row+dy]?.[col+dx]&&![4,5].includes(tiles[row+dy][col+dx].terrain)){const a=dx===1?63:0,b=dy===1?63:0;l(a,b,dx? a:64,dy?b:64,'#9b9d85',3);}}
 else if(t===5){r(0,0,64,64,'#4d777b');r(0,10,64,44,'#b8b7a3');r(0,15,64,34,'#59615d');for(const yy of [12,52]){l(0,yy,64,yy,'#d1ccb4',1.1);for(let xx=3;xx<64;xx+=8)l(xx,yy-2,xx,yy+2,'#4b5b51',.8);}for(let xx=4;xx<64;xx+=20)l(xx,32,xx+10,32,'#c3c0a2',.9);}
 else if(t===1){r(0,0,64,64,'#6d8058');for(let i=0;i<6;i++){const a=9+(hash+i*13)%47,b=8+(hash+i*23)%48;e(a+2,b+3,8,7,'#263e3340');e(a,b,8,7,'#425c40');e(a-2,b-2,5,4,'#7d9360');}l(0,52,64,12,'#bdad87',5);l(0,52,64,12,'#d0c098',3);}
 else if(t===8){
  r(0,0,64,64,'#aba897');
  if(kind==='koenigsplatz'||kind==='friedrichsplatz'){
   for(let yy=0;yy<64;yy+=8){l(0,yy,64,yy,'#969b8c',.55);for(let xx=(yy%16)/2;xx<64;xx+=12)l(xx,yy,xx,yy+8,'#bab9a4',.45);}
   if(kind==='friedrichsplatz'&&col>=10&&col<=12&&row>=12){const left=col===10?7:0,top=row===12?7:0,right=col===12?7:0,bottom=row===14?7:0;r(left,top,64-left-right,64-top-bottom,'#899b6c');}
   if(kind==='koenigsplatz'){const dx=(col-10)*64,dy=(row-8)*64;ctx.save();ctx.translate(-dx+32,-dy+32);ctx.beginPath();ctx.arc(0,0,128,0,Math.PI*2);ctx.strokeStyle='#d3c9aa';ctx.lineWidth=4;ctx.stroke();ctx.restore();}
   if(kind==='friedrichsplatz'&&col===11&&row===13){e(33,38,9,5,'#4d5a4840');r(27,28,10,10,'#c5c0a3');r(30,17,4,13,'#a8ac93');e(32,16,2.7,3,'#b9bba3');}
  }else{
   const links=[[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>[5,8].includes(tiles?.[row+dy]?.[col+dx]?.terrain)),degree=links.filter(Boolean).length;
   // Draw one continuous carriageway. Curbs follow actual connections; no tile islands.
   r(13,13,38,38,'#d0cab5');e(32,32,19,19,'#d0cab5');
   for(let i=0;i<4;i++)if(links[i]){ctx.save();ctx.translate(32,32);ctx.rotate(i*Math.PI/2);r(-19,-32,38,33,'#d0cab5');ctx.restore();}
   r(15,15,34,34,'#626964');e(32,32,17,17,'#626964');
   for(let i=0;i<4;i++)if(links[i]){ctx.save();ctx.translate(32,32);ctx.rotate(i*Math.PI/2);r(-17,-32,34,33,'#626964');
    l(-18,-32,-18,-19,'#aaa992',.65);l(18,-32,18,-19,'#aaa992',.65);
    if(degree===2&&links[(i+2)%4])l(0,-31,0,-22,'#c4c0a4',.8);
    if(degree>=3&&((col+row)%3===0)){for(let xx=-13;xx<=11;xx+=6)r(xx,-25,3.5,5,'#d0cbb3');}
    ctx.restore();
   }
   // Four adjacent road cells share asphalt; remove artificial sidewalk holes.
   for(const [dx,dy]of [[-1,-1],[1,-1],[-1,1],[1,1]]){
    const horizontal=links[dx<0?3:1],vertical=links[dy<0?0:2];
    if(horizontal&&vertical&&[5,8].includes(tiles?.[row+dy]?.[col+dx]?.terrain))r(dx<0?0:32,dy<0?0:32,32,32,'#626964');
   }
  }
 }else if(t===3){
  r(0,0,64,64,'#8b8e7c');
  // Courtyard perimeter blocks, postwar stucco facades and varied roof forms.
  r(22,23,22,27,'#6b785f');e(32,34,7,6,'#7b8d64');
  function block(a,b,w,h,k){const wall=['#c4b89e','#c3c3b1','#b5b7a7','#b2a591'][(hash+k)%4],roof=['#797b74','#78614f','#6c7471'][(hash+k)%3];
   r(a+3,b+5,w,h,'#26382f55');r(a,b+5,w,h,wall);r(a,b,w,h-4,roof);l(a+1,b+1,a+w-1,b+1,'#a9ac9b',.8);
   if((hash+k)%3===1){p([[a,b],[a+w/2,b-3],[a+w,b],[a+w/2,b+h-3]],roof);l(a+w/2,b-2,a+w/2,b+h-4,'#a8a28d',.7);}
   for(let xx=a+3;xx<a+w-2;xx+=6){r(xx,b+h+1,2.6,3,'#3b5654');l(xx,b+h,xx+3,b+h,'#e0d4b8',.45);}
   for(let yy=b+5;yy<b+h-6;yy+=7)for(let xx=a+4;xx<a+w-3;xx+=7){r(xx,yy,2,2,'#4a5c58');}
   r(a+w-6,b+3,2.5,5,'#9b9481');l(a+2,b+h+5,a+w-2,b+h+5,'#d4cab0',.65);
  }
  block(3,3,55,14,0);block(3,24,14,30,1);block(46,23,13,30,2);if(hash%3!==0)block(23,48,18,10,3);
 }else{r(0,0,64,64,'#81916a');for(let i=0;i<7;i++)r((hash+i*13)%63,(hash+i*23)%63,2,1,'#9ba77c');}
 ctx.restore();
}
function drawKasselLandmark(ctx,x,y,c,a){
 ctx.save();ctx.translate(x,y);ctx.scale(c/64,c/64);const w=a.w*64,h=a.h*64;
 const r=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,color,k=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=k;ctx.stroke();};
 const p=(pts,color)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();};
 r(0,0,w,h,'#aaa897');r(9,17,w-12,h-24,'#23382e55');
 if(a.id==='museum'||a.id==='orangery'){
  const wall=a.id==='museum'?'#d1c9b1':'#c8ad72';r(6,15,w-12,h-29,wall);r(4,9,w-8,15,'#6c7771');l(7,10,w-7,10,'#a8b0a0',1);
  for(let xx=14;xx<w-10;xx+=12){r(xx,29,4,10,'#3e5957');l(xx-1,28,xx+5,28,'#e0d5bb',1);}
  const mid=w/2;r(mid-21,21,42,24,wall);for(let i=0;i<6;i++){r(mid-17+i*6,26,2,15,'#e3dac0');l(mid-16+i*6,26,mid-16+i*6,40,'#b3af9a',.5);}p([[mid-23,24],[mid,13],[mid+23,24]],'#d9cfb4');r(mid-23,43,46,4,'#bebca6');
 }else if(a.id==='martin'){
  r(26,11,77,94,'#b6b8ac');r(36,16,55,73,'#66736d');l(63,17,63,86,'#a5ada0',1.4);
  for(const xx of [28,77]){r(xx,70,23,40,'#aaa99a');r(xx+3,67,17,34,'#6f8078');p([[xx+3,67],[xx+11,40],[xx+20,67]],'#71847b');for(const yy of [77,87])r(xx+8,yy,6,6,'#354f4d');}
  for(let yy=23;yy<70;yy+=14){r(27,yy,5,8,'#405854');r(94,yy,5,8,'#405854');}
 }else if(a.id==='station'){
  r(6,9,w-12,42,'#c3bc9f');r(6,8,w-12,16,'#717970');r(w/2-20,4,40,52,'#d0c6aa');r(w/2-14,16,28,28,'#3b5554');
  for(let xx=14;xx<w-8;xx+=10)r(xx,29,4,12,'#3d5756');
  for(let xx=12;xx<w;xx+=14){r(xx,64,8,h-65,'#696f65');l(xx+1,66,xx+1,h-3,'#c0bd9e',.7);l(xx+6,66,xx+6,h-3,'#c0bd9e',.7);}
 }else{
  r(8,13,w-16,h-28,'#b4ad95');r(7,9,w-14,33,'#67726b');r(w/2-14,6,28,h-20,'#c8bea1');r(w/2-11,7,22,22,'#7e8878');
  for(let yy=48;yy<h-20;yy+=13)for(let xx=16;xx<w-12;xx+=11)r(xx,yy,4,7,'#3b5551');r(w/2-5,h-31,10,15,'#40584a');
 }
 ctx.restore();
}
