// Cathedral landmark in the church block beside Fulda's central avenue.
(function(){
 const cells=new Set(['12,12','13,12','12,13','13,13']);
 for(const key of cells){const [x,y]=key.split(',').map(Number);MAPS.europe_total_war_1.data[y][x]=3;}
 const previous=drawExtendedTerrainTile;drawExtendedTerrainTile=function(ctx,x,y,c,t,tiles){
  const col=Math.round(x/c),row=Math.round(y/c);
  if(gameMode!=='campaign'||campaignId!=='europe_total_war'||campaignMission!==1||!cells.has(col+','+row))return previous(ctx,x,y,c,t,tiles);
  ctx.save();ctx.beginPath();ctx.rect(x,y,c,c);ctx.clip();drawFuldaCathedral(ctx,12*c,12*c,2*c);ctx.restore();
 };
 window.fuldaCathedral={cells:[...cells],terrain:3};
})();
function drawFuldaCathedral(ctx,x,y,width){
 ctx.save();ctx.translate(x,y);ctx.scale(width/128,width/128);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const p=(points,c)=>{ctx.fillStyle=c;ctx.beginPath();points.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fill();ctx.strokeStyle='#374c45';ctx.lineWidth=.85;ctx.stroke();};
 r(0,0,128,128,'#969888');for(let y=3;y<128;y+=8){l(0,y,128,y,'#828b7a',.5);for(let x=(y%3)*3;x<128;x+=10)l(x,y,x,y+8,'#adb09b',.5);}
 p([[37,25],[48,11],[79,11],[92,25],[92,48],[117,48],[117,82],[98,82],[98,118],[30,118],[30,82],[12,82],[12,48],[37,48]],'#344c3b44');
 // Apse, long nave and transept, with visible stone buttresses.
 p([[43,29],[49,16],[63,10],[78,16],[85,29],[85,105],[43,105]],'#c2c0a5');
 p([[44,28],[50,18],[64,12],[78,18],[84,28],[64,42]],'#6d7e78');
 p([[43,29],[64,41],[85,29],[85,98],[64,113],[43,98]],'#aeb39b');
 for(let y=35;y<92;y+=13)for(const side of [-1,1]){const a=side<0?38:85;r(a,y,5,10,'#a7ad93');l(a,y,a+4,y,'#ddd9bb',.8);p([[side<0?38:90,y],[side<0?33:95,y+8],[side<0?38:90,y+10]],'#87987f');}
 r(16,54,96,26,'#b9baa0');r(19,77,91,8,'#8d9b83');
 p([[16,54],[64,39],[112,54],[64,68]],'#617772');p([[16,54],[64,68],[112,54],[112,62],[64,77],[16,62]],'#879b8b');
 p([[43,30],[64,21],[64,105],[43,92]],'#718780');p([[64,21],[85,30],[85,92],[64,105]],'#4d6864');l(64,21,64,105,'#c7cdb1',1.1);
 for(let y=40;y<88;y+=12){l(45,y,61,y+8,'#aebda3',.7);l(67,y+8,83,y,'#8ba28f',.7);}
 // Crossing lantern and cross.
 p([[54,56],[64,49],[74,56],[74,68],[64,76],[54,68]],'#b3baa0');p([[52,56],[64,38],[76,56],[64,63]],'#4f7067');l(64,38,64,29,'#d6d8bd',1.1);l(60,32,68,32,'#d6d8bd',1.1);
 // Western front, paired tall spires and pointed lancet windows.
 r(34,91,60,28,'#bfc1a6');r(36,114,56,5,'#939f87');
 for(const a of [36,92]){
  r(a-9,73,18,42,'#b1b69a');p([[a-9,73],[a,66],[a+9,73],[a,80]],'#d2d1b2');
  p([[a-10,74],[a,27],[a+10,74],[a,83]],'#4d6863');p([[a-10,74],[a,27],[a,83]],'#82988a');l(a,27,a,82,'#bbc9ac',.6);l(a,27,a,19,'#d6d8b9',.9);l(a-3,22,a+3,22,'#d6d8b9',.9);
  for(const yy of [86,99])for(const xx of [a-5,a+1]){p([[xx,yy+6],[xx,yy+1],[xx+1.5,yy-1],[xx+3,yy+1],[xx+3,yy+6]],'#314e4b');l(xx+.8,yy+1,xx+.8,yy+5,'#a3b9a3',.4);}
  l(a-8,82,a-8,113,'#e0dbc0',.7);l(a+8,82,a+8,113,'#899c83',.7);
 }
 e(64,99,8,8,'#6a8173');e(64,99,6.5,6.5,'#304e4d');ctx.strokeStyle='#c6ceb2';ctx.lineWidth=.65;ctx.beginPath();ctx.arc(64,99,5.2,0,Math.PI*2);ctx.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;l(64,99,64+5*Math.cos(a),99+5*Math.sin(a),'#95b4a6',.65);}e(64,99,1.5,1.5,'#bfad7b');
 p([[58,119],[58,112],[64,107],[70,112],[70,119]],'#3e5847');l(64,110,64,118,'#b3bea0',.6);for(let y=120;y<=125;y+=2){r(54-(y-120),y,20+(y-120)*2,1.5,'#bcc0a6');}
 ctx.restore();
}
