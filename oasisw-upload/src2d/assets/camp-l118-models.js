// Dedicated objective camp and L118 artwork; gameplay definitions remain unchanged.
function drawCampOrL118(ctx,cx,cy,size,u){
 const camp=u.type==='eu_objective_camp';if(!camp&&u.type!=='aux_uk_l118')return false;
 const east=getFactionKeyForOwner(u.owner)==='soviet',base=east?'#7b8158':'#657d59',hi=east?'#bdc197':'#b5c6a0',shade=east?'#515e3d':'#405b40',ink='#263b2e';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/(camp?30:27),size/(camp?30:27));
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.65;ctx.stroke();};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;};
 if(camp){
  e(0,15,33,19,'#11251b55');p([[-31,3],[-21,-19],[20,-17],[32,4],[28,29],[-28,28]],'#6c7253');
  // Low supply tent and separate fighting position distinguish this from the radio HQ.
  p([[-23,-1],[-10,-19],[8,-16],[17,-1],[15,14],[-24,12]],base);
  p([[-10,-19],[8,-16],[17,-1],[0,-4],[-23,-1]],g(-20,-18,12,2,[shade,hi,base]));
  p([[0,-4],[17,-1],[15,14],[-1,11]],shade);p([[-19,1],[-6,0],[-5,11],[-20,11]],'#263e2c');
  p([[-19,1],[-13,1],[-15,10],[-20,11]],hi);l(-10,-18,-10,-13,hi,.7);l(-22,-1,-24,12,hi,.7);
  for(const [x,y,a,b]of [[-22,-1,-29,8],[8,-16,22,-15],[17,-1,25,8]]){l(x,y,a,b,'#bdc1a0',.6);r(a-1,b,2,2,ink);}
  // Camouflage-net storage rack with crates and fuel drums.
  for(const x of [17,29])l(x,-9,x,13,ink,1.3);p([[15,-10],[29,-12],[32,0],[18,3]],shade);
  for(let i=0;i<5;i++){l(16+i*3,-10,20+i*3,1,hi,.4);l(17,-8+i*2,29,-10+i*2,base,.5);}
  for(const [x,y]of [[18,5],[25,7],[-13,18]]){r(x,y,7,5,shade);l(x+.5,y+.5,x+6.5,y+4.5,'#b4a57a',.6);l(x+3,y,x+3,y+5,hi,.4);}
  for(const x of [21,27]){r(x,16,4,7,shade);e(x+2,16,2,1,hi);l(x,20,x+4,20,ink,.6);}
  // Sandbag wall with a front entrance gap and a compact machine-gun post.
  for(const [x,y]of [[-27,17],[-24,23],[-18,27],[-11,29],[10,29],[17,28],[24,25]]){e(x,y,4.7,2.6,shade);e(x-.3,y-.5,4.2,2,'#a4a781');l(x-2,y-.8,x+2,y-.8,'#d0cbaa',.45);}
  r(10,17,12,2,ink);l(16,19,12,24,ink,1);l(16,19,21,23,ink,1);r(8,16,5,4,base);
  for(const [x,y]of [[-25,12],[8,23]]){r(x-1,y,1.5,4,ink);r(x+1,y,1.5,4,ink);r(x-2,y-5,5,6,base);e(x,y-7,2,2,'#bba37d');e(x,y-8,2.4,1.6,shade);l(x+3,y-4,x+4,y+2,ink,.8);}
 }else{
  // Same elevated front three-quarter perspective as the infantry gun.
  if(u.id!==-999&&u.facing==='left')ctx.scale(-1,1);
  e(0,24,29,6,'#11251b55');
  e(0,18,14,6,ink);e(0,17,12.5,5.2,base);e(0,17,10.8,4,shade);
  p([[-5,8],[5,8],[10,28],[-9,28]],base);p([[-2,12],[2,12],[5,25],[-4,25]],ink);r(-10,27,21,3,shade);l(-5,10,-8,26,hi,.7);
  // Two field-gun wheels, with visible hubs and radial spokes.
  l(-17,12,17,12,ink,3);
  for(const x of [-17,17]){
   ctx.strokeStyle=ink;ctx.lineWidth=2.6;ctx.beginPath();ctx.ellipse(x,13,6.3,10.5,0,0,Math.PI*2);ctx.stroke();
   ctx.strokeStyle=base;ctx.lineWidth=1.1;ctx.beginPath();ctx.ellipse(x,13,5.1,9.1,0,0,Math.PI*2);ctx.stroke();
   for(let i=0;i<8;i++){const a=i*Math.PI/4;l(x,13,x+Math.cos(a)*5,13+Math.sin(a)*8.8,i%2?base:hi,.65);}
   e(x,13,1.8,2.5,ink);e(x-.2,12.7,1.1,1.8,base);l(x-1,12,x+1,12,hi,.5);
  }
  // Open cradle and exposed breech, rather than the infantry gun's tall armour shield.
  p([[-8,7],[-7,-7],[-2,-14],[4,-13],[10,-3],[9,10]],g(-8,0,10,0,[shade,hi,base,shade]));
  p([[-5,4],[-4,-6],[0,-10],[5,-5],[6,5]],shade);r(-3,-3,7,10,ink);r(-2,-2,5,7,base);
  // Long 105 mm barrel projects toward the viewer's right with a narrow muzzle brake.
  p([[-1,-10],[3,-12],[22,-24],[25,-20],[5,-4]],g(-2,-10,25,-20,[shade,hi,base,ink]));
  l(1,-9,22,-22,hi,.7);p([[21,-25],[25,-26],[28,-22],[24,-19]],base);e(26,-22.5,2,1.4,ink);e(26,-22.5,1.1,.7,'#10281d');
  l(-4,-8,16,-22,shade,2.1);l(-3.5,-8,16.5,-22,hi,.65);
  l(-6,-5,-11,-9,ink,1.2);r(-13,-13,3,6,shade);e(-11.5,-13,1.7,1.3,hi);e(-11.5,-13,.8,.6,'#34564c');
  ctx.strokeStyle=hi;ctx.lineWidth=.85;ctx.beginPath();ctx.arc(-7,7,2.8,0,Math.PI*2);ctx.stroke();l(-9.8,7,-4.2,7,hi,.55);l(-7,4.2,-7,9.8,hi,.55);
  // Kneeling crew at the sides, matching the infantry gun's human scale.
  for(const [x,y,flip]of [[-24,1,1],[22,10,-1]]){
   ctx.save();ctx.translate(x,y);ctx.scale(.65*flip,.65);
   p([[-6,-8],[4,-9],[8,6],[5,12],[-7,11]],g(-7,0,8,0,[shade,base,hi,base]));
   p([[-6,9],[2,9],[5,15],[-3,20],[-10,20],[-10,16]],base);r(-11,19,9,3,ink);r(3,15,5,7,ink);
   e(0,-14,4,5,'#c3a982');e(0,-18,5.5,3.5,base);l(-4,-18,4,-18,hi,.6);l(-2,-14,-1,-14,ink,.6);l(1,-14,2,-14,ink,.6);
   l(4,-5,12,-10,base,3);e(12,-10,2,1.5,'#c3a982');l(-6,-4,-8,5,base,3);e(-7,6,1.7,1.4,'#c3a982');
   r(-6,-2,4,5,'#7f8059');r(1,-2,4,5,'#7f8059');ctx.restore();
  }
  r(13,25,10,5,'#817954');l(14,26,22,26,'#c6b58a',.55);for(const x of [15,18,21]){r(x,23,1.2,3,'#bca66e');e(x+.6,23,.6,.8,'#d8c38a');}

 }
 ctx.restore();return true;
}
unitModelRegistry.register('temporary-camp-and-l118',500,drawCampOrL118);
