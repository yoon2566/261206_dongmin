// Fulda urban defensive map inspired by the supplied old-town aerial photograph.
(function(){
 const g=Array.from({length:23},()=>Array(23).fill(0));
 for(let y=0;y<23;y++)for(let x=0;x<=2;x++)g[y][x]=4;
 for(let y=4;y<=18;y++)for(let x=5;x<=21;x++)g[y][x]=3;
 const line=(x1,y1,x2,y2)=>{for(let y=Math.min(y1,y2);y<=Math.max(y1,y2);y++)for(let x=Math.min(x1,x2);x<=Math.max(x1,x2);x++)g[y][x]=g[y][x]===4?5:8;};
 for(const x of [3,5,11,17,21])line(x,2,x,20);
 for(const y of [2,6,11,16,20])line(3,y,21,y);
 for(const x of [8,14])line(x,6,x,16);for(const y of [8,14])line(5,y,17,y);
 for(const y of [6,16])line(0,y,3,y);
 line(11,0,11,22);
 // Civic square beside the central avenue, and a smaller church courtyard.
 for(const [x,y]of [[9,9],[10,9],[9,10],[10,10],[12,12],[13,12],[12,13],[13,13]])g[y][x]=8;
 for(const [x,y]of [[19,4],[20,4],[19,18],[20,18]])g[y][x]=1;
 MAPS.europe_total_war_1.data=g;
 const previous=drawExtendedTerrainTile;
 drawExtendedTerrainTile=function(ctx,x,y,c,t,tiles){
  if(gameMode!=='campaign'||campaignId!=='europe_total_war'||campaignMission!==1)return previous(ctx,x,y,c,t,tiles);
  if(![3,8].includes(t))return previous(ctx,x,y,c,t,tiles);
  const col=Math.round(x/c),row=Math.round(y/c);ctx.save();ctx.translate(x,y);ctx.scale(c/64,c/64);
  const r=(a,b,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(a,b,w,h);};
  const l=(a,b,d,e,color,w=1)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(d,e);ctx.stroke();};
  const poly=(pts,color)=>{ctx.fillStyle=color;ctx.beginPath();pts.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fill();};
  if(t===8){r(0,0,64,64,'#8b8b7b');for(let yy=3;yy<64;yy+=9){l(0,yy,64,yy,'#777f72',.5);for(let xx=(yy%2)*5;xx<64;xx+=11)l(xx,yy,xx,yy+8,'#9b9e8a',.4);}const near=(dx,dy)=>[5,8].includes(tiles?.[row+dy]?.[col+dx]?.terrain);const links=[[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>near(dx,dy));const square=(col>=9&&col<=10&&row>=9&&row<=10)||(col>=12&&col<=13&&row>=12&&row<=13);
   if(!square){r(16,16,32,32,'#596860');for(let i=0;i<4;i++)if(links[i]){ctx.save();ctx.translate(32,32);ctx.rotate(i*Math.PI/2);r(-16,-32,32,33,'#596860');l(-17,-32,-17,-17,'#b8bba6',.9);l(17,-32,17,-17,'#b8bba6',.9);l(0,-27,0,-20,'#c0bc96',.8);ctx.restore();}}
   if(square&&col===9&&row===9){ctx.fillStyle='#536d67';ctx.beginPath();ctx.ellipse(36,37,10,7,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#b6b7a0';ctx.lineWidth=2;ctx.stroke();r(34,24,4,13,'#abb39b');}ctx.restore();return;
  }
  r(0,0,64,64,'#737c70');r(28,0,7,64,'#4f6058');
  function building(a,b,w,h,index){const roof=['#5b6968','#7c6856','#667366'][(col+row+index)%3],wall=['#c4bda5','#abae99','#bdb7a1'][(col*2+row+index)%3];r(a+3,b+5,w,h,'#20382b66');r(a,b+7,w,h-6,wall);poly([[a-1,b+8],[a+w/2,b-3],[a+w+1,b+8],[a+w/2,b+18]],roof);l(a+w/2,b-3,a+w/2,b+18,'#a8af97',.7);poly([[a,b+8],[a+w/2,b+18],[a+w,b+8],[a+w,b+13],[a+w/2,b+23],[a,b+13]],'#8a917b');for(let yy=b+23;yy<b+h-2;yy+=8)for(let xx=a+4;xx<a+w-3;xx+=7){r(xx,yy,3,4,'#334b48');l(xx,yy,xx+3,yy,'#dfd8bd',.6);}r(a+w/2-2,b+h-6,4,6,'#485a49');r(a+w-7,b,3,7,'#9e9d85');if((col+row+index)%4===0){l(a+3,b+23,a+w-3,b+h-2,'#7a7c65',.7);l(a+w-3,b+23,a+3,b+h-2,'#7a7c65',.7);}}
  building(2,4,23,49,0);building(37,9,23,46,1);l(29,3,29,60,'#abb09a',.5);ctx.restore();
 };
 window.fuldaUrbanMap={version:'20261031',urban:true};
})();
