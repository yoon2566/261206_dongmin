// Photo-led standing operator, backpack tanks and a low-held projector.
unitModelRegistry.register('flamethrower-photo-reference',780,function(ctx,x,y,s,u){
 if(u?.type!=='flamethrower'||!['headquarters','defense','multiplayer'].includes(gameMode))return false;
 drawPhotoFlamethrowerCompany(ctx,x,y,s,u,getFactionKeyForOwner(u.owner));return true;
});
function drawPhotoFlamethrowerCompany(ctx,cx,cy,size,u,faction){
 const west=faction==='nato',ink='#29362f',base=west?'#7a8066':'#808064',hi=west?'#adb094':'#b5b294',shade=west?'#505f48':'#586044',web=west?'#8b8c6c':'#97906c',skin='#bda37c';
 const {r,l,e,p,g}=skirmishModelTools(ctx);
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);if(u.id!==-999&&u.facing==='left')ctx.scale(-1,1);
 function figure(x,y,k,lead){ctx.save();ctx.translate(x,y);ctx.scale(k,k);e(1,31,11,2.3,'#10251d66');
  // Backpack silhouette and rounded cylinders stay behind the body and harness.
  for(const xx of [-10,4]){
   p([[xx,-15],[xx+2,-18],[xx+5,-18],[xx+7,-15],[xx+7,7],[xx+5,10],[xx+1,10],[xx,7]],ink);
   r(xx+.8,-14,5.4,21,shade);e(xx+3.5,-14,2.7,2.5,base);e(xx+3.5,7,2.7,1.6,shade);
   l(xx+1.5,-12,xx+1.5,5,hi,.65);for(const yy of [-8,3])r(xx,yy,7,1.6,web);r(xx+2.5,-19,2,2,ink);
  }
  r(-3,-13,6,20,shade);l(-2,-12,-2,4,hi,.6);
  // Relaxed straight trousers and boots; separate thighs, knees and ankles.
  for(const [xx,shift]of [[-7,-.5],[1,.6]]){
   p([[xx,7],[xx+6,7],[xx+5.5+shift,18],[xx+5+shift,27],[xx+shift,27],[xx-.5,17]],g(xx,0,xx+6,0,[shade,base,hi,base]));
   l(xx+2,10,xx+1.5,17,hi,.6);l(xx+1,20,xx+3.5,21,shade,.6);l(xx+.7,25,xx+4.5,25,hi,.5);
   p([[xx+shift,26],[xx+5+shift,26],[xx+5.5+shift,29],[xx+7+shift,31],[xx-2+shift,31],[xx-1+shift,28]],ink);
   l(xx+shift,27,xx+4+shift,27,'#768273',.55);l(xx-1+shift,30,xx+5+shift,30,'#8c947f',.5);
  }
  p([[-6,-13],[-3,-15],[3,-15],[7,-12],[8,2],[6,10],[-6,10],[-8,3]],g(-8,0,8,0,[shade,base,hi,base,shade]));
  p([[-3,-14],[-.5,-10],[-4,-8],[-6,-12]],shade);p([[3,-14],[6,-12],[3,-8],[.5,-10]],shade);
  l(0,-10,.3,8,hi,.5);for(const yy of [-7,-3,1])e(.7,yy,.35,.35,web);
  for(const xx of [-5,2]){r(xx,-6,3.5,4.5,base);l(xx,-5,xx+3.5,-5,hi,.55);r(xx+1.5,-4,.5,1,shade);}
  // Shoulder straps attach to the backpack; no floating waist pouches.
  for(const sign of [-1,1]){l(sign*5,-13,sign*6,7,shade,2);l(sign*5,-12,sign*6,5,web,1.1);r(sign<0?-6.4:4.5,-10,2,2,'#a5a78d');}
  r(-7,7,14,2,shade);r(-1,7,2.5,2,'#b2b095');
  // Naturally joined neck, jaw and the steel helmet's curved shell.
  r(-1.5,-16,3,3,'#a48e68');p([[-3.7,-23],[3.4,-23],[4,-19],[2.8,-15],[0,-14],[-3,-15],[-4,-19]],g(-4,0,4,0,['#927d5b',skin,'#d0b68e','#a68e67']));
  e(-4,-19,.7,1.2,skin);e(4,-19,.7,1.2,skin);l(-2.6,-20,-.9,-20,ink,.5);l(1,-20,2.6,-20,ink,.5);l(.1,-19,.6,-17,'#8d7958',.45);l(-1,-15.8,1.2,-15.8,'#8b7353',.45);
  p([[-6,-21],[-5.6,-26],[-3,-29],[1,-30],[4.5,-28],[6,-25],[6.2,-21],[4,-20],[-4,-20]],g(-6,0,6,0,[shade,base,hi,base,shade]));
  l(-5,-21,5,-21,hi,.65);l(-3.5,-27,-1,-28,hi,.55);l(-4,-21,-3.5,-15,web,.55);l(4,-21,3.4,-15,web,.55);
  // One bent arm grips the projector; the other hangs beside the thigh.
  p([[-7,-12],[-10,-9],[-12,-1],[-9,4],[-3,5],[-2,2],[-7,0],[-6,-6]],base);l(-9,-6,-9,-1,hi,.65);l(-9,1,-5,3,hi,.5);
  p([[7,-12],[10,-8],[11,1],[12,10],[9,11],[7,3],[6,-4]],g(7,0,12,0,[shade,base,hi,base]));l(9,-6,9,1,hi,.6);r(9,9,3,1.5,shade);e(10.7,12,1.6,2,skin);
  // Flexible fuel hose loops out from the tank to the rear of the projector.
  ctx.beginPath();ctx.moveTo(-9,-1);ctx.bezierCurveTo(-21,-6,-25,9,-19,13);ctx.bezierCurveTo(-15,16,-9,11,-9,6);ctx.strokeStyle=ink;ctx.lineWidth=2.8;ctx.stroke();ctx.strokeStyle='#6f7a67';ctx.lineWidth=1.1;ctx.stroke();
  if(lead){
   ctx.save();ctx.translate(0,4);ctx.rotate(-.08);
   l(-13,0,16,0,ink,2.5);l(-11,-.7,14,-.7,'#82907b',.65);
   r(-12,-1.8,3,3.6,shade);r(-6,1,2,4,ink);p([[-3,1],[0,1],[-.4,4],[-2,4]],shade);
   p([[13,-2.1],[19,-1.8],[20,-.6],[20,1],[18,2],[13,2]],shade);l(14,-1.4,18,-1.2,hi,.55);r(19,-1,1.4,2,ink);
   l(10,1.4,18,1.4,ink,.7);r(16,1,2,2,shade);e(18,2,.65,.6,'#88764d');
   // Hand is drawn over the barrel, with fingers wrapped around it.
   e(-3,0,2.1,1.6,skin);for(const xx of [-4,-3,-2])l(xx,-.5,xx,.8,'#8f7957',.3);ctx.restore();
  }else{
   // Assistant holds a small service handle; reduced projector stays readable.
   l(-9,4,12,3,ink,1.7);r(10,1.5,4,3,shade);e(-3,4,1.8,1.4,skin);
  }
  ctx.restore();
 }
 figure(13,4,.78,false);figure(-10,1,1,true);ctx.restore();
}
