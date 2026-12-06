// User photo: soft boonie hat, face paint, woodland cloth and shoulder scrim.
unitModelRegistry.register('recon-boonie-reference',770,function(ctx,x,y,s,u){
 if(u?.type!=='recon'||!['headquarters','defense','multiplayer'].includes(gameMode))return false;
 drawBoonieReconInfantry(ctx,x,y,s,u,getFactionKeyForOwner(u.owner));return true;
});
function drawBoonieReconInfantry(ctx,cx,cy,size,u,faction){
 const west=faction==='nato',a={...skirmishPersonnelProfile('recon',faction),base:west?'#69775c':'#7b8060',hi:west?'#a0ac86':'#aeb18a',shade:west?'#43543f':'#515e43',web:west?'#7f8969':'#92906c'},skin='#b09b78';
 const {r,l,e,p,g}=skirmishModelTools(ctx);
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);if(u.id!==-999&&u.facing==='left')ctx.scale(-1,1);
 function figure(x,y,k,lead){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  // Radio and rifle sit behind the torso and leave the frontal legs visible.
  if(!lead){r(4,-12,8,17,a.shade);r(5,-11,6,14,a.base);l(10,-11,12,-31,a.ink,.65);r(10,-5,2,3,a.web);}
  ctx.save();ctx.beginPath();ctx.rect(-19,-13,38,42);ctx.clip();drawSkirmishDetailedSoldier(ctx,0,0,1,a,'unarmed');ctx.restore();
  // Sparse woodland shapes stay within the cloth, never across the face or hands.
  for(const [xx,yy]of [[-5,-9],[1,-5],[-4,0],[3,2],[-5,10],[2,14]]){
   p([[xx,yy],[xx+3,yy-1],[xx+4,yy+2],[xx+1,yy+3],[xx-1,yy+1]],a.shade);l(xx+.5,yy+1,xx+2,yy+1,a.hi,.45);
  }
  p([[-6,-13],[-2,-15],[3,-15],[7,-12],[5,-9],[-5,-9]],a.shade);r(-1.5,-15,3,3,skin);
  // Neck, ears and jaw are discrete but joined, with subdued camouflage paint.
  e(-4,-19,.8,1.4,skin);e(4,-19,.8,1.4,skin);
  p([[-3.8,-24],[3.5,-24],[4.2,-19],[2.8,-14],[0,-13],[-3,-14],[-4,-19]],g(-4,0,4,0,['#766f52',skin,'#c1ac84','#8d8764']));
  p([[-3.5,-23],[-.5,-23],[-1,-20],[-3.5,-18]],'#4b6049');p([[1,-21],[3.8,-22],[3.6,-17],[1.5,-17]],'#445942');p([[-2.8,-16],[-1,-17],[1,-15],[0,-13.5],[-2,-14]],'#65734f');
  l(-2.7,-20,-1,-20,a.ink,.6);l(1,-20,2.7,-20,a.ink,.6);l(0,-19,.5,-17,'#7b7354',.45);l(-1,-15,1.2,-15,'#6e624b',.5);
  // Flattened fabric crown and a broad, floppy brim distinguish it from a helmet.
  p([[-5,-24],[-4.5,-28],[-2,-30],[3,-30],[5,-27],[5.5,-24]],g(-5,0,5,0,[a.shade,a.base,a.hi,a.base]));
  p([[-5,-25],[-8,-23],[-9,-21],[-6,-20],[-3,-21],[3,-21],[7,-20],[9,-22],[6,-24],[3,-25]],a.shade);
  p([[-6,-24],[-2,-25],[4,-25],[7,-22],[3,-22],[-3,-22],[-7,-21.5]],a.base);l(-7,-22,-3,-23,a.hi,.6);l(3,-23,7,-22,a.hi,.5);
  l(-4,-26,4,-26,a.shade,1.3);for(const xx of [-3,0,3])r(xx,-27,.6,2,a.hi);
  p([[-3,-29],[0,-29],[1,-27],[-2,-27]],a.shade);p([[2,-28],[4,-27],[4,-25],[2,-26]],a.shade);
  r(-1.6,-28,3.2,1.2,a.web);l(-5,-22,-4,-15,a.web,.45);l(5,-22,4,-15,a.web,.45);
  // Shoulder scrim follows both shoulders with short, low-contrast fibres.
  for(const sign of [-1,1]){
   p([[sign*4,-13],[sign*8,-13],[sign*11,-9],[sign*10,-3],[sign*7,-5],[sign*5,-10]],a.shade);
   for(let i=0;i<7;i++){const xx=sign*(5+i*.7),yy=-12+(i%3);l(xx,yy,xx+sign*(1+(i%2)),yy+4+(i%3),i%2?a.web:a.base,.55);}
   for(let i=0;i<3;i++)l(sign*6,-11+i*2,sign*10,-8+i*2,a.web,.35);
  }
  l(-4,-10,-2,-3,a.web,.7);l(4,-10,2,-3,a.web,.7);
  // Compact binoculars hang at the chest instead of an oversized telescope.
  for(const xx of [-3,1]){r(xx,-3,2.6,4,a.ink);e(xx+1.3,1,1.4,.7,a.shade);e(xx+1.3,-3,1.2,.6,'#63877b');}r(-.5,-2,1.5,1,a.ink);
  if(lead){r(1,-8,4.5,1.3,a.web);l(1.4,-7.6,5,-7.6,a.shade,.35);}
  // Country-appropriate compact rifle, slung along the outer arm.
  ctx.save();ctx.translate(10,5);ctx.rotate(.16);ctx.scale(.55,.55);drawPeriodInfantryWeapon(ctx,a,false);ctx.restore();l(7,-9,10,10,a.web,.6);
  ctx.restore();
 }
 figure(13,4,.8,false);figure(-10,1,1,true);ctx.restore();
}
