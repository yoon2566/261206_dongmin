// Visual references: Norfolk Tank Museum FV721; Estrella Warbird Museum M901;
// NY National Guard M901 exhibit account. Art only, no changes to combat rules.
unitModelRegistry.register('fox-itv-researched',720,function(ctx,x,y,s,u){
 if(u?.type==='aux_uk_ferret'){drawResearchedFoxITV(ctx,x,y,s,u,true);return true;}
 if(u?.type==='m901'){drawResearchedFoxITV(ctx,x,y,s,u,false);return true;}return false;
});
function drawResearchedFoxITV(ctx,cx,cy,size,u,fox){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/26,size/26);
 ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing||'up']||0);
 const {r,l,e,p,g}=skirmishModelTools(ctx),ink='#26382f',dark='#485240',base='#788269',hi='#a4af8e',black='#303c32';
 e(2,5,24,29,'#10231c55');
 if(fox){
  // Four separated rubber tires, broad shoulders and the short sharply sloped bow.
  for(const x of [-23,16])for(const y of [-19,11]){
   p([[x+1,y],[x+6,y],[x+7,y+2],[x+7,y+13],[x+5,y+15],[x+1,y+15],[x,y+12],[x,y+3]],'#25312b');
   for(let yy=y+2;yy<y+14;yy+=2){l(x+.5,yy,x+3,yy+1,'#626b5c',.85);l(x+4,yy+1,x+6.5,yy,'#626b5c',.85);}l(x+3.5,y+1,x+3.5,y+14,'#4a5549',.7);
  }
  p([[-12,-27],[12,-27],[18,-17],[18,24],[12,27],[-12,27],[-18,24],[-18,-17]],g(-18,0,18,0,[dark,base,hi,base,dark]));
  p([[-12,-26],[12,-26],[17,-16],[-17,-16]],hi);p([[-12,-25],[-2,-25],[0,-16],[-15,-16]],base);
  p([[-4,-23],[5,-23],[7,-18],[-6,-18]],dark);r(-3,-22,7,2,ink);r(-2.5,-21.5,6,1,'#718e84');
  for(const x of [-22,16]){p([[x,-20],[x+6,-20],[x+6,-7],[x,-8]],base);r(x,10,6,15,base);l(x,-19,x+6,-19,hi,.8);l(x,11,x+6,11,hi,.6);}
  for(const x of [-14,14]){e(x,-22,2,2,ink);e(x,-22,1.3,1.3,'#d7d2af');l(x-2,-24,x+2,-24,dark,.7);}
  // Rear engine deck and side bins remain visible around the large turret.
  r(-13,15,26,9,dark);for(let y=16;y<24;y+=1.6)l(-12,y,12,y,'#929d7d',.6);l(0,15,0,24,ink,.7);
  for(const x of [-18,13]){r(x,-3,5,12,dark);r(x+.5,-2.5,4,11,base);r(x+1,1,3,1,ink);l(x+1,6,x+4,6,hi,.5);}
  e(1,0,12,12,ink);
  p([[-13,-13],[7,-15],[15,-8],[15,4],[9,11],[-9,12],[-16,5],[-17,-6]],g(-17,0,15,0,[dark,base,hi,base,dark]));
  p([[-11,-11],[6,-13],[11,-7],[10,4],[-8,7],[-13,3],[-14,-5]],base);
  p([[-17,-5],[-12,-3],[-9,10],[-15,5]],'#414e3e');p([[10,-10],[15,-7],[15,4],[10,7]],dark);
  // Two offset roof hatches, periscopes and paired smoke-discharger clusters.
  e(-6,0,4.7,4.9,ink);e(-6,0,3.9,4.1,dark);l(-8,-1,-4,-1,hi,.6);
  e(6,0,3.5,3.8,ink);e(6,0,2.9,3.2,base);l(4,0,8,0,hi,.6);
  for(const x of [-9,3]){r(x,-9,5,2,ink);r(x+.5,-8.8,4,.7,'#839a8a');}
  for(const x of [-15,12])for(let i=0;i<3;i++){r(x,-6+i*2,2.5,1.4,ink);l(x,-6+i*2,x+2,-6+i*2,hi,.4);}
  // Narrow RARDEN barrel with a compact mantlet, no oversized tank muzzle.
  p([[-4,-15],[2,-15],[3,-9],[-4,-9]],dark);r(-2,-24,2.7,11,black);r(-1.6,-36,1.8,13,ink);l(-1.1,-35,-1.1,-17,hi,.5);r(-2,-37,2.5,2,ink);
  l(10,9,16,30,ink,.6);e(10,9,1,1,dark);r(-16,25,32,2,ink);
  r(7,24,7,3,'#bdbfa9');l(7,24,14,27,'#9c6257',.8);l(14,24,7,27,'#9c6257',.8);r(10,24,1,3,'#d7d5bc');
 }else{
  // M113 rectangular hull with continuous tracks, rear ramp and front engine deck.
  for(const x of [-23,16]){r(x,-27,7,56,ink);for(let y=-26;y<29;y+=2.5){r(x,y,7,1.4,'#737c68');l(x,y,x+7,y,'#9ca58b',.4);}for(let y=-21;y<25;y+=10){e(x+3.5,y,2.6,4,dark);e(x+3.5,y,1.2,2.1,base);}}
  p([[-16,-29],[14,-29],[19,-21],[19,27],[-19,27],[-19,-21]],g(-19,0,19,0,[dark,base,hi,base,dark]));
  p([[-16,-28],[14,-28],[18,-20],[-18,-20]],hi);l(-15,-25,13,-25,dark,.8);
  for(const x of [-20,16]){r(x,-22,4,48,base);l(x,-20,x,25,hi,.7);}
  p([[-17,-13],[-8,-17],[-2,-11],[-5,2],[-17,7]],'#52614d');p([[7,12],[17,6],[17,25],[8,24]],'#4c5a47');
  r(0,-25,14,13,dark);for(let y=-24;y<-12;y+=1.6)l(1,y,13,y,'#98a184',.6);l(7,-25,7,-12,ink,.6);
  e(-10,-19,4.2,4.5,ink);e(-10,-19,3.5,3.8,base);l(-12,-20,-8,-20,hi,.6);
  r(-13,12,26,12,dark);r(-12,13,24,10,base);l(0,13,0,23,dark,.7);for(const x of [-11,7])r(x,18,4,1,ink);l(-11,23,11,23,hi,.5);
  r(-15,25,30,3,dark);for(const x of [-16,13])r(x,25,3,2,'#a66d55');
  e(1,1,9.5,10,ink);e(1,1,8.4,9,base);
  // Raised articulated support: shadow, two parallel arms and pivot pins.
  p([[-8,3],[9,3],[13,-9],[-6,-10]],'#263b3155');
  for(const x of [-6,4]){p([[x,5],[x+4,5],[x+5,-9],[x+2,-14],[x,-11]],dark);l(x+1,3,x+2,-10,hi,1);e(x+2,4,1.5,1.5,ink);e(x+2,-10,1.4,1.4,hi);}
  // Broad hammerhead housing; the two TOW tubes flank the central sight.
  p([[-15,-20],[14,-20],[17,-16],[17,-7],[13,-4],[-14,-4],[-17,-8],[-17,-16]],ink);
  p([[-14,-20],[13,-20],[16,-16],[15,-8],[-15,-8],[-16,-15]],base);
  p([[-16,-8],[15,-8],[13,-4],[-14,-4]],dark);l(-13,-19,12,-19,hi,.9);
  for(const x of [-13,7]){r(x,-21,7,13,dark);r(x+.8,-20,5.4,10,base);r(x+.7,-21,5.6,2,ink);l(x+1,-18,x+6,-18,hi,.7);l(x+1,-10,x+6,-10,ink,.7);}
  r(-4,-21,8,9,ink);r(-3,-20,6,6,dark);r(-2,-20,4,2,'#809c8c');r(-1,-16,2,2,'#b6c3a8');l(-3,-12,3,-12,hi,.6);
  for(const x of [-12,9])for(const y of [-16,-10])e(x,y,.5,.5,hi);
  e(-11,5,3.8,4,ink);e(-11,5,3,3.3,dark);l(-13,5,-9,5,hi,.6);
  l(13,12,19,33,ink,.65);e(13,12,1,1,dark);
 }
 ctx.restore();
}
