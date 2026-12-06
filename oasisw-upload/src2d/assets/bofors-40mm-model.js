// Photo reference: single elevated barrel, angular shield, open seats and cruciform carriage.
function drawBofors40mm(ctx,cx,cy,size,facing='up'){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/32,size/32);
 ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const ink='#26382e',base='#657654',hi='#a9b58b',shade='#46583e',steel='#899582';
 const line=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const oval=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const poly=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.85;ctx.stroke();};
 oval(2,17,30,16,'#10211955');
 // Four deployed stabilizers and leveling feet, beneath the rotating gun platform.
 for(const [x,y]of [[-30,20],[30,20],[-5,-16],[5,34]]){
  line(0,15,x,y,ink,5);line(0,14,x,y,base,3);line(0,13,x,y-1,hi,.7);
  box(x-3,y,6,3,shade);line(x,y-4,x,y+1,steel,1.5);oval(x,y-5,2,1,ink);
 }
 for(const x of [-22,18]){box(x-2,9,5,15,ink);box(x-1,10,3,12,'#465147');line(x,12,x,20,steel,.8);}
 oval(0,16,14,7,ink);oval(0,14,13,6,shade);oval(0,13,10,4,base);
 // Open rear frame, two exposed operator seats and control wheels.
 for(const sign of [-1,1]){
  line(sign*8,10,sign*14,28,ink,2.4);line(sign*14,28,sign*14,7,base,2);
  poly([[sign*8,20],[sign*17,20],[sign*17,25],[sign*9,25]],shade);
  poly([[sign*10,17],[sign*18,16],[sign*18,5],[sign*12,7]],base);
  line(sign*13,8,sign*17,7,hi,.8);
  ctx.strokeStyle=steel;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(sign*10,13,3.4,0,Math.PI*2);ctx.stroke();
  line(sign*13,13,sign*7,13,steel,.8);line(sign*10,10,sign*10,16,steel,.8);
 }
 // Split angular shield: visible folds, central opening and small fastening rivets.
 poly([[-19,9],[-18,-7],[-10,-10],[-4,-7],[-4,10]],base);
 poly([[4,10],[4,-7],[11,-10],[19,-6],[21,8]],base);
 poly([[-19,9],[-18,-7],[-14,-7],[-12,9]],shade);
 poly([[15,-8],[19,-6],[21,8],[17,8]],shade);
 line(-17,-7,-10,-9,hi,1);line(5,-6,11,-9,hi,1);
 for(const [x,y]of [[-16,-4],[-7,-4],[-16,6],[7,-4],[17,-3],[18,5]])oval(x,y,.7,.7,steel);
 // Breech and recoil sleeve, with one long narrow barrel and flared muzzle.
 box(-4,-3,8,18,ink);box(-3,-2,6,14,shade);box(-2,2,4,7,base);
 poly([[-4,0],[-5,-13],[-2,-21],[2,-21],[5,-13],[4,0]],shade);
 line(-2,-4,-2,-18,hi,1.2);line(0,-17,0,-42,ink,3.6);line(-.5,-18,-.5,-42,steel,1.5);
 poly([[-1.7,-40],[-3,-46],[3,-46],[1.7,-40]],shade);line(-2.4,-45,2.4,-45,ink,1.4);
 // Compact open ring sight on a braced mount beside the breech.
 line(5,1,8,-9,ink,2);line(8,-9,10,-14,steel,1.2);
 line(6,-3,12,-8,shade,1.2);line(12,-8,10,-14,shade,1);
 box(6,-2,3,3,steel);oval(7.5,-.5,.7,.7,ink);
 ctx.save();ctx.translate(10,-15);ctx.rotate(-.24);
 ctx.strokeStyle=ink;ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(0,0,3.2,4.1,0,0,Math.PI*2);ctx.stroke();
 ctx.strokeStyle=steel;ctx.lineWidth=.55;ctx.beginPath();ctx.ellipse(0,0,2.7,3.6,0,0,Math.PI*2);ctx.stroke();
 line(-2.7,0,2.7,0,hi,.45);line(0,-3.6,0,3.6,hi,.45);
 oval(0,0,.55,.55,hi);ctx.restore();
 // Short rear aperture aligned with the forward ring.
 line(7,2,10,-4,ink,1);box(8.5,-5,3,2,shade);oval(10,-4,.65,.65,ink);
 box(-2,9,4,5,steel);for(let i=0;i<4;i++)box(-1.6+i,8,.65,4,'#b6a56c');
 drawArtilleryCrewman(ctx,-26,21,.76,'loader','clip',1);
 drawArtilleryCrewman(ctx,27,17,.78,'assistant','clip',-1);
 ctx.restore();
}
(function(){
 function draw(ctx,cx,cy,size,u){
  const name=typeof getUnitDisplayName==='function'?getUnitDisplayName(u.type,u.owner):UNITS[u.type]?.name||'';
  const natoBofors=u.type==='aa_gun'&&typeof getFactionKeyForOwner==='function'&&getFactionKeyForOwner(u.owner)==='nato';
  if(u.type==='nva_bofors'||natoBofors||/bofors|보포스|보프스/i.test(name)){
   drawBofors40mm(ctx,cx,cy,size,u.id===-999?'up':u.facing||(u.owner==='player'?'down':'up'));return true;
  }
  return false;
 }
 if(typeof unitModelRegistry!=='undefined')unitModelRegistry.register('bofors-40mm',500,draw);
 else if(typeof drawRestoredCampaignModel==='function'){
  const previous=drawRestoredCampaignModel;
  drawRestoredCampaignModel=function(...args){return draw(...args)||previous(...args);};
 }
})();
