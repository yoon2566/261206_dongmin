// Monumental fountain spanning the whole 2x2 civic square, not one tile.
(function(){
 const cells=new Set(['9,9','10,9','9,10','10,10']);const previous=drawExtendedTerrainTile;
 drawExtendedTerrainTile=function(ctx,x,y,c,t,tiles){const col=Math.round(x/c),row=Math.round(y/c);if(gameMode!=='campaign'||campaignId!=='europe_total_war'||campaignMission!==1||!cells.has(col+','+row))return previous(ctx,x,y,c,t,tiles);ctx.save();ctx.beginPath();ctx.rect(x,y,c,c);ctx.clip();drawFuldaGrandFountain(ctx,9*c,9*c,2*c);ctx.restore();};
 window.fuldaGrandFountain={cells:[...cells]};
})();
function drawFuldaGrandFountain(ctx,x,y,width){
 ctx.save();ctx.translate(x,y);ctx.scale(width/128,width/128);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const p=(pts,c)=>{ctx.fillStyle=c;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.strokeStyle='#536657';ctx.lineWidth=.7;ctx.stroke();};
 r(0,0,128,128,'#9a9d89');for(let y=2;y<128;y+=8){l(0,y,128,y,'#808d7b',.45);for(let x=y%3*3;x<128;x+=12)l(x,y,x,y+8,'#b9baa3',.5);}
 e(67,95,58,25,'#2e483a44');p([[8,78],[25,55],[101,55],[120,78],[115,106],[99,120],[28,120],[10,104]],'#aeb39a');p([[10,78],[27,58],[99,58],[117,78],[111,103],[97,114],[30,114],[15,101]],'#ccd0b2');
 e(64,83,49,30,'#778c7d');e(64,79,49,27,'#d2d4b8');e(64,79,43,22,'#547f80');e(64,77,39,18,'#6e9e9a');ctx.strokeStyle='#b9d5c6';ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(64,78,34,15,0,0,Math.PI*2);ctx.stroke();
 for(let i=0;i<12;i++){const a=i*Math.PI/6;e(64+45*Math.cos(a),79+24*Math.sin(a),1,.8,'#f0e6c5');}
 p([[51,82],[61,75],[76,78],[80,92],[68,102],[50,97]],'#a8b095');r(59,61,13,32,'#a8b49a');r(60,62,3,29,'#d4d7b6');r(68,63,3,28,'#7f9783');
 e(65,65,27,13,'#6c8a78');e(65,61,29,12,'#c0c9a8');e(65,60,25,9,'#719f98');l(42,64,44,81,'#a8dbcd',1);l(88,64,86,81,'#a8dbcd',1);l(51,68,52,88,'#c4e4d4',.75);l(78,68,79,87,'#c4e4d4',.75);
 r(60,38,10,23,'#8ca58b');r(61,39,2,20,'#ced5b0');e(65,41,18,8,'#799581');e(65,38,20,8,'#d1d6b5');e(65,37,16,5.5,'#78a79e');
 // Bronze central figure and sculpted scrolls supporting the upper bowl.
 p([[60,20],[68,20],[73,32],[69,40],[59,38],[56,30]],'#5b8073');e(64,16,3.8,4.5,'#79998a');l(61,19,58,29,'#bfd0b2',.8);l(59,25,52,24,'#698b79',2);l(69,24,76,19,'#698b79',2);l(76,19,79,13,'#a7bda2',.8);p([[59,30],[52,37],[60,37]],'#658978');
 // High, symmetric jets and four side spouts, all contained in the basin.
 ctx.strokeStyle='#b9e0d3';ctx.lineWidth=1.1;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(64+side*10,38);ctx.bezierCurveTo(64+side*31,7,64+side*50,29,64+side*40,77);ctx.stroke();ctx.beginPath();ctx.moveTo(64+side*20,63);ctx.bezierCurveTo(64+side*34,47,64+side*46,64,64+side*35,85);ctx.stroke();}e(24,78,4,1.6,'#c3e4d3');e(104,78,4,1.6,'#c3e4d3');
 for(const [x,y]of [[22,36],[106,36],[19,109],[109,109]]){r(x-2,y,4,8,'#6c8270');e(x,y,4,2,'#c6ccb0');r(x-1,y-9,2,9,'#587465');e(x,y-10,2.5,3,'#b7cbb2');}
 ctx.restore();
}
