// User reference: enclosed goggles, respirator, padded vest and knee guards.
// Only the general-battle shock infantry's appearance is replaced.
unitModelRegistry.register('shock-respirator-machinegun',760,function(ctx,x,y,s,u){
 if(u?.type!=='shock'||!['headquarters','defense','multiplayer'].includes(gameMode))return false;
 drawRespiratorShockInfantry(ctx,x,y,s,u,getFactionKeyForOwner(u.owner));return true;
});
function drawRespiratorShockInfantry(ctx,cx,cy,size,u,faction){
 const west=faction==='nato',ink='#25312f',base=west?'#727c66':'#687678',hi=west?'#a1aa8c':'#9caeac',shade=west?'#485747':'#425454',armor=west?'#424e42':'#3b4b4d',edge=west?'#7d8974':'#788d8b';
 const {r,l,e,p,g}=skirmishModelTools(ctx);
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/26,size/26);if(u.id!==-999&&u.facing==='left')ctx.scale(-1,1);
 function soldier(x,y,k,lead){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  e(0,32,11,2.3,'#10231c66');
  // Pack stays behind the shoulders, with a short padded collar below the mask.
  p([[-10,-13],[-7,-17],[8,-17],[11,-12],[10,7],[-10,7]],shade);r(-8,-13,16,16,armor);
  function cloth(points){p(points,g(-8,0,8,0,[shade,base,hi,base]));ctx.save();ctx.beginPath();points.forEach(([xx,yy],i)=>i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy));ctx.closePath();ctx.clip();
   for(const [xx,yy]of [[-8,-13],[-1,-8],[5,-1],[-6,7],[1,15],[-5,24],[5,28]]){
    p([[xx,yy],[xx+3,yy-1],[xx+5,yy+2],[xx+2,yy+4],[xx-2,yy+2]],shade);l(xx,yy+1,xx+3,yy+2,hi,.7);
   }ctx.restore();}
  // Two complete frontal legs with soft knees and separate ankle/boot shapes.
  for(const xx of [-7,1]){
   cloth([[xx,8],[xx+6,8],[xx+6,19],[xx+5,28],[xx,28],[xx-1,19]]);
   l(xx+1,12,xx+1,17,hi,.5);r(xx-1,14,8,1.3,armor);
   p([[xx,18],[xx+4,18],[xx+5,20],[xx+4,24],[xx,24],[xx-1,21]],armor);l(xx,19,xx+3,19,edge,.55);
   p([[xx,27],[xx+5,27],[xx+5,30],[xx+7,32],[xx-2,32],[xx-1,29]],ink);l(xx,28,xx+4,28,edge,.5);l(xx-1,31,xx+5,31,'#73817a',.55);
  }
  cloth([[-7,-13],[7,-13],[9,-6],[8,8],[5,12],[-6,12],[-9,7],[-9,-5]]);
  p([[-7,-13],[-3,-15],[3,-15],[8,-12],[7,-6],[-7,-6]],armor);l(-5,-12,5,-12,edge,.65);
  p([[-7,-9],[6,-9],[8,5],[5,10],[-6,10],[-8,5]],armor);r(-5,-7,10,7,shade);l(-4,-6,4,-6,edge,.65);r(-3,-5,6,2,base);
  for(const xx of [-7,5]){l(xx,-12,xx-1,5,ink,2.5);l(xx,-12,xx-1,1,edge,.65);r(xx-1,-9,2,2,'#9da893');}
  r(-8,8,16,2,ink);r(-1,8,3,2,'#a1ab99');
  // Compact, correctly attached vest pockets rather than oversized waist boxes.
  for(const xx of [-6,-1,4]){r(xx,2,4,5,shade);p([[xx,2],[xx+4,2],[xx+3.7,4],[xx+.4,4]],base);l(xx+1,3,xx+3,3,edge,.45);r(xx+1.5,4,.8,2,ink);}
  // Rounded upper arms, sleeves and black gloves; hands drawn again over the gun.
  cloth([[-8,-11],[-11,-9],[-12,-2],[-9,2],[-6,-2],[-5,-8]]);
  cloth([[7,-11],[11,-8],[13,-1],[9,3],[6,-2],[5,-8]]);
  p([[-11,-2],[-9,-3],[-3,4],[-5,7],[-12,2]],base);p([[10,-2],[13,0],[8,8],[4,6],[7,2]],base);
  r(-12,-2,4,2,armor);r(9,-1,4,2,armor);
  // Short neck and a respirator joined naturally to the raised collar.
  r(-2,-17,4,4,shade);p([[-5,-19],[5,-19],[6,-14],[3,-12],[-3,-12],[-6,-14]],armor);
  e(0,-23,6,7,ink);p([[-5,-27],[5,-27],[6,-22],[4,-17],[0,-15],[-4,-18],[-6,-23]],shade);
  for(const xx of [-4.7,.4]){p([[xx,-25],[xx+4.2,-25],[xx+4.3,-21],[xx+.2,-21]],ink);l(xx+.6,-24.2,xx+3.5,-24.2,'#718783',.55);l(xx+.7,-23.6,xx+1.3,-22.3,'#4c6562',.5);}
  p([[-1.4,-22],[1.4,-22],[3,-18],[0,-16],[-3,-18]],ink);e(0,-18,2,2.1,armor);for(const xx of [-1,0,1])l(xx,-19,xx,-17,'#7c8d83',.4);
  e(-4.5,-19,1.7,2.3,armor);e(4.5,-19,1.7,2.3,armor);l(-5.4,-20,-5,-18,edge,.5);
  // Helmet cover retains its dome and rim; sparse patches keep the face readable.
  cloth([[-6,-25],[-6,-30],[-3,-33],[2,-34],[6,-31],[7,-25],[5,-24],[-5,-24]]);l(-5,-25,5,-25,hi,.7);l(-1,-32,0,-26,shade,.6);
  p([[-5,-31],[-2,-32],[0,-29],[-3,-27]],shade);p([[2,-32],[5,-30],[6,-27],[3,-28]],shade);
  // A restrained shoulder hose and small faction patch.
  ctx.beginPath();ctx.moveTo(4,-16);ctx.bezierCurveTo(10,-15,10,-10,8,-6);ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.stroke();ctx.strokeStyle=edge;ctx.lineWidth=.6;ctx.stroke();
  r(-11,-9,3,3,west?'#a5a18a':'#8c6657');if(west){r(-11,-9,1.3,1.5,'#4d6870');l(-11,-7,-8,-7,'#795e51',.5);}else e(-9.5,-7.5,.65,.65,'#baa574');
  // Belt-fed machine gun across the body: stock, receiver, box, handguard,
  // exposed barrel, gas tube and folded bipod. A small muzzle, no rifle magazine.
  ctx.save();ctx.translate(-1,3);ctx.rotate(lead?-.35:-.55);
  p([[-16,-1],[-9,-2],[-7,1],[-9,3],[-17,4]],west?ink:'#8c704c');r(-10,-2,14,5,ink);r(-8,-1.7,10,1.4,'#647268');r(-5,3,3,3,ink);
  r(-3,1,7,6,armor);l(-2,2,3,2,edge,.6);r(3,-2,9,3.5,shade);for(let xx=4;xx<11;xx+=2)r(xx,-1.5,.7,1,ink);
  l(11,-.6,24,-.6,ink,1.5);l(12,.7,21,.7,shade,.65);r(23,-1.7,2.5,2,ink);r(17,-2.5,1,2,ink);l(12,1,18,2.7,edge,.65);l(12,1,19,1.8,ink,.7);
  l(-1,-3,3,-3,ink,.9);l(-1,-3,-1,-1,ink,.7);for(let xx=-6;xx<-2;xx+=1.3){r(xx,1,.9,2,'#9d9368');}
  // Grip hand and supporting hand overlap the weapon at plausible hold points.
  e(-5,2,2,1.5,ink);l(-6,2,-4,2,edge,.4);e(7,1,2.1,1.5,ink);l(6,1,8,1,edge,.4);ctx.restore();
  ctx.restore();
 }
 soldier(13,4,.79,false);soldier(-10,1,1,true);ctx.restore();
}
