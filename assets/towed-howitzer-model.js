// Generic towed howitzer, matching the Bofors preview's palette and model density.
// A visual model for the generic 'howitzer' unit, not a named historical weapon.
function drawTowedHowitzer(ctx,cx,cy,size,facing='up'){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/32,size/32);
 ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const ink='#26382e',base='#657654',hi='#a9b58b',shade='#46583e',steel='#899582';
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.8;ctx.stroke();};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;};
 e(2,16,30,22,'#10211955');
 // Deployed split trails with box-section sides, tow eyes and broad ground spades.
 for(const sign of [-1,1]){
  p([[sign*3,7],[sign*9,7],[sign*26,34],[sign*21,38]],shade);
  p([[sign*4,7],[sign*7,7],[sign*24,34],[sign*22,35]],g(-25,0,25,0,[shade,base,hi]));
  l(sign*7,12,sign*22,33,hi,.7);l(sign*10,17,sign*16,21,ink,.65);
  p([[sign*19,33],[sign*28,31],[sign*31,36],[sign*20,40]],steel);l(sign*21,37,sign*29,34,hi,.7);
  for(const y of [13,20,28])e(sign*(6+(y-8)*.59),y,.55,.55,hi);
  e(sign*23,34,2,1.5,ink);e(sign*23,34,1.1,.7,hi);
 }
 // Wide axle and large tyres, subdued rubber with inset olive hubs.
 l(-23,9,23,9,ink,6);l(-22,8,22,8,base,3);l(-21,7,21,7,hi,.8);
 for(const x of [-23,23]){
  e(x+1,10,6.5,11,ink);e(x,8,6,10,'#303e31');e(x-1,7,5.2,9,'#465143');
  for(let y=-.5;y<17;y+=2.7){l(x-4.5,y,x-2.2,y+1,'#74806a',.8);l(x+2,y+1,x+4.5,y,'#62725d',.7);}
  e(x,8,3.7,6.5,ink);e(x-.3,7.6,3.1,5.5,base);e(x-.5,7.2,2.1,3.8,hi);e(x,8,1.3,2.2,shade);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;e(x+Math.cos(a)*2,8+Math.sin(a)*3.8,.35,.45,steel);}
 }
 // Lower cradle and compact angular splinter shield; central slot clears the barrel.
 p([[-11,0],[-7,-7],[7,-7],[11,0],[10,14],[-10,14]],shade);e(0,9,10,4,ink);e(0,8,9,3,base);
 p([[-20,-5],[-16,-16],[-5,-18],[-4,-7],[-7,4],[-19,6]],g(-20,0,-4,0,[shade,hi,base]));
 p([[20,-5],[16,-16],[5,-18],[4,-7],[7,4],[19,6]],g(4,0,20,0,[hi,base,shade]));
 l(-16,-15,-7,-17,hi,.75);l(7,-17,16,-15,hi,.75);l(-18,-3,-8,-5,shade,.65);l(8,-5,18,-3,shade,.65);
 for(const [x,y]of [[-16,-10],[-10,-14],[-16,2],[16,-10],[10,-14],[16,2]]){e(x,y,.7,.7,hi);e(x+.2,y+.2,.25,.25,ink);}
 // Parallel recoil cylinders and the stout elevated gun tube.
 for(const x of [-5,5]){r(x-1.5,-23,3,22,ink);r(x-1,-22,2,20,steel);r(x-1.6,-18,3.2,15,base);l(x-.7,-17,x-.7,-4,hi,.6);}
 p([[-4,-30],[4,-30],[5,-10],[4,-2],[-4,-2],[-5,-10]],g(-5,0,5,0,[shade,hi,base,ink]));
 r(-3.5,-40,7,14,g(-3.5,0,3.5,0,[ink,base,hi,shade]));r(-4.5,-41,9,3,steel);
 e(0,-41,4.5,1.8,ink);e(0,-41,3,1,shade);l(-2.5,-39,-2.5,-28,hi,.65);r(-5,-28,10,3,base);l(-4,-27,4,-27,hi,.7);
 // Breech block, interrupted screw outline and loading tray behind the barrel.
 p([[-5,-5],[5,-5],[7,3],[5,12],[-5,12],[-7,3]],steel);r(-4,-3,8,12,base);r(-3,-1,6,6,shade);l(-3,0,3,0,hi,.7);
 r(-3,10,6,9,ink);r(-2,11,4,7,base);l(-1.5,12,-1.5,17,hi,.5);l(5,4,9,6,steel,1.2);e(9,6,1.2,1,ink);
 // Elevation/traverse wheels, layered optical sight and a seat beside the breech.
 for(const [x,y]of [[-12,9],[12,9]]){ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.strokeStyle=steel;ctx.lineWidth=1;ctx.stroke();l(x-3.5,y,x+3.5,y,hi,.6);l(x,y-3.5,x,y+3.5,hi,.6);e(x,y,.8,.8,ink);}
 l(-10,-8,-12,-19,ink,1.4);r(-15,-20,6,4,shade);e(-15,-18,1,2,ink);r(-14.5,-19,3,1,'#8da99a');
 l(12,11,17,19,ink,2);p([[12,17],[21,16],[23,21],[14,23]],shade);l(14,18,21,18,hi,.7);
 // A restrained ammunition box and two loose shell silhouettes, no crew collision.
 r(-18,24,11,6,ink);r(-17,24.7,9,4.6,'#817b52');l(-16,26,-9,26,'#c2b486',.6);r(-14,23,3,1,steel);
 for(const x of [-5,-1]){r(x,24,1.7,7,'#b2a16a');p([[x,24],[x+.85,22],[x+1.7,24]],steel);l(x+.4,25,x+.4,30,'#d4c592',.45);}
 drawArtilleryCrewman(ctx,-29,23,.78,'loader','shell',1);
 drawArtilleryCrewman(ctx,29,18,.78,'assistant','shell',-1);
 ctx.restore();
}
(function(){
 function draw(ctx,cx,cy,size,u){if(u.type!=='howitzer')return false;drawTowedHowitzer(ctx,cx,cy,size,u.id===-999?'up':u.facing||(u.owner==='player'?'down':'up'));return true;}
 if(typeof unitModelRegistry!=='undefined')unitModelRegistry.register('towed-howitzer',510,draw);
 else if(typeof drawRestoredCampaignModel==='function'){const previous=drawRestoredCampaignModel;drawRestoredCampaignModel=function(...args){return draw(...args)||previous(...args);};}
})();
