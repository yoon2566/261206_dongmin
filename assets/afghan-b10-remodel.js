// B-10 photo reference: slim tube, perforated breech sleeve, paired wheels and tripod.
function drawAfghanB10Reference(ctx,cx,cy,size,u){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/30,size/30);
 ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing||(u.owner==='player'?'down':'up')]||0);
 const ink='#293a30',base='#777e60',hi='#bcc2a1',shade='#4c5d45',steel='#959e80';
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.6;ctx.stroke();};
 e(2,14,26,17,'#14271c44');
 // Two Afghan crewmen flank the gun, leaving its tube and mount visible.
 function crew(x,y,loader){
  ctx.save();ctx.translate(x,y);ctx.rotate(-(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing||(u.owner==='player'?'down':'up')]||0));ctx.scale(.68,.68);
  const cloth=loader?'#857653':'#68745b',light=loader?'#b8a780':'#a6b28b';
  e(0,18,8,2.5,'#10221955');
  for(const xx of [-5,1]){r(xx,6,4,10,cloth);r(xx-1,15,6,3,ink);l(xx+1,8,xx+1,13,light,.6);}
  p([[-6,-8],[5,-8],[8,9],[-8,9]],cloth);l(-4,-6,-3,5,light,.7);l(3,-6,4,5,light,.6);
  r(-6,-3,12,7,'#555b3e');for(const xx of [-5,0]){r(xx,-2,4,5,'#8e8860');l(xx,-1,xx+3,-1,light,.5);}
  e(0,-13,4,5,'#c1a27b');l(-2,-13,-1,-13,ink,.6);l(1,-13,2,-13,ink,.6);
  e(0,-17,5,2.5,'#b5ac8c');r(-5,-17,10,1.5,'#716f54');l(-4,-18,4,-18,'#d5c8a8',.6);
  l(-6,-5,-9,2,cloth,3);l(6,-5,9,1,cloth,3);e(-8,3,1.7,1.4,'#c1a27b');e(8,2,1.7,1.4,'#c1a27b');
  if(loader){r(6,-3,2.5,14,'#8b8555');p([[6,-3],[7.25,-7],[8.5,-3]],'#b3a773');r(5.5,9,3.5,2,'#b8aa73');}
  else{l(7,1,11,-3,light,1.2);e(11,-3,1.4,1.2,'#c1a27b');}
  ctx.restore();
 }
 crew(-19,0,false);crew(20,4,true);
 // Narrow splayed legs and small feet; no howitzer shield or split trail.
 for(const [x,y]of [[-23,28],[23,28],[1,-15]]){
  p([[-1,6],[2,6],[x+1.5,y],[x-1.5,y]],base);l(0,7,x,y,hi,.6);r(x-2.5,y,5,2,shade);
 }
 l(-17,12,17,12,ink,3);l(-17,11.5,17,11.5,steel,1.4);
 for(const x of [-17,17]){e(x,13,4.4,8,ink);e(x,12.5,3.4,6.5,base);e(x,12.5,2.6,5,shade);e(x,12,1.1,1.5,steel);l(x-2,9,x+2,15,hi,.6);}
 e(0,9,6.5,5,shade);e(0,8,5.2,4,base);r(-2,0,4,10,steel);l(-1,1,-1,9,hi,.6);
 // Forward tube is longer than the breech; subtle cylindrical lighting.
 const tube=ctx.createLinearGradient(-4,0,4,0);tube.addColorStop(0,shade);tube.addColorStop(.35,hi);tube.addColorStop(.6,base);tube.addColorStop(1,ink);
 p([[-3,-36],[3,-36],[4,13],[-4,13]],tube);l(-1.8,-34,-2.3,-1,'#d1d5b9',.6);
 e(0,-36,3.4,2.3,steel);e(0,-36,2.5,1.5,'#182b22');e(0,-36,.9,.6,'#071b15');
 for(const y of [-9,2]){r(-4.5,y,9,2,shade);l(-4,y,4,y,hi,.6);}
 // Perforated rear sleeve and flared venturi visible behind the receiver.
 r(-4,11,8,13,base);l(-3.2,12,-3.2,23,hi,.5);
 for(let y=13;y<23;y+=3)for(const x of [-2,1.5])e(x,y,.8,1,ink);
 p([[-3,23],[3,23],[5,28],[-5,28]],tube);e(0,28,5,2.5,steel);e(0,28,3.8,1.6,ink);
 // Offset optical sight, receiver lever and hand-operated elevation wheel.
 l(-3,-4,-9,-7,shade,1.4);r(-11,-13,3,9,ink);r(-10.5,-12,2,7,base);e(-9.5,-13,1.8,1.3,hi);e(-9.5,-13,1,.7,'#355b55');
 l(4,8,9,4,ink,1.2);l(9,4,12,4,steel,1.4);
 ctx.strokeStyle=steel;ctx.lineWidth=1;ctx.beginPath();ctx.arc(8,10,3.3,0,Math.PI*2);ctx.stroke();l(5,10,11,10,hi,.6);l(8,7,8,13,hi,.6);
 r(-4,4,8,4,shade);l(-3,4,3,4,hi,.7);
 ctx.restore();return true;
}
unitModelRegistry.register('afghan-b10-reference',450,function(ctx,cx,cy,size,u){return u.type==='af_mj_b10'?drawAfghanB10Reference(ctx,cx,cy,size,u):false;});
