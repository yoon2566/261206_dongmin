// A restrained detail pass; silhouettes, weapons and combat values remain intact.
(function(){
 const previous=drawRestoredCampaignModel;
 drawRestoredCampaignModel=function(ctx,cx,cy,size,u){
  const result=previous(ctx,cx,cy,size,u);
  if(!result||gameMode!=='campaign'||campaignId!=='europe_total_war'||getFactionKeyForOwner(u.owner)!=='soviet'||u.category!=='tank')return result;
  if(UNITS[u.type]?.purchaseCategory==='supply')return result;
  ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);
  ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing]||0);
  ctx.fillStyle='#374331';ctx.strokeStyle='#939772';ctx.lineWidth=.65;
  for(const x of [-15,12]){ctx.fillRect(x,0,3,17);for(let y=1;y<17;y+=3){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+3,y);ctx.stroke();}}
  for(const x of [-11,7]){ctx.fillStyle='#596143';ctx.fillRect(x,10,4,7);ctx.strokeRect(x,10,4,7);}
  ctx.strokeStyle='#3b4330';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-9,19);ctx.lineTo(0,21);ctx.lineTo(9,19);ctx.stroke();
  ctx.fillStyle='#b0a57b';for(const [x,y]of [[-13,9],[12,13],[-8,18],[7,18]])ctx.fillRect(x,y,1.5,.7);
  ctx.restore();return result;
 };
})();
