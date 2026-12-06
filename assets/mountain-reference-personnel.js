// User photograph: pale camouflage overgarments and relaxed, front-facing mountain troops.
function drawMountainReferencePersonnel(ctx,cx,cy,size,u,faction){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);const {r,l,e,p,g}=skirmishModelTools(ctx),west=faction==='nato';
 const ink='#334337',cloth=west?'#b9b6a0':'#b9b6aa',lit='#e0d7bd',shade=west?'#888f77':'#858c7c',olive=west?'#747c61':'#6c785e',brown='#9b8770',web='#96977b',skin='#c8ab84';
 function soldier(x,y,k,variant){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(variant?.025:-.025);e(0,30,12,2.5,'#142e2250');
  // Pack, roll and rope sit behind the shoulders and beside the hip.
  p([[-10,-12],[-7,-16],[8,-16],[11,-10],[10,9],[-10,10]],olive);r(-8,-15,16,5,web);for(const xx of [-6,5])l(xx,-15,xx,8,ink,.8);r(-12,-5,4,12,shade);r(8,-5,4,12,shade);
  const leftLeg=[[-7,5],[-1,5],[-1,15],[-4,24],[-9,24],[-10,14]],rightLeg=[[1,5],[7,5],[9,14],[9,24],[4,24],[2,16]];
  for(const pts of [leftLeg,rightLeg])p(pts,g(-9,0,9,0,[shade,cloth,lit,cloth]));
  const jacket=[[-6,-12],[-3,-15],[3,-15],[7,-12],[10,-6],[9,5],[6,10],[-7,10],[-10,4],[-9,-6]];
  p(jacket,g(-10,0,10,0,[shade,cloth,lit,cloth,shade]));
  const arms=[[[-7,-11],[-11,-7],[-13,3],[-9,8],[-4,5],[-8,1],[-6,-5]],[[7,-11],[11,-6],[10,2],[5,7],[2,4],[7,-1],[5,-5]]];for(const pts of arms)p(pts,cloth);
  // Fabric-limited irregular patches, rather than camouflage painted on exposed skin.
  ctx.save();ctx.beginPath();for(const pts of [jacket,leftLeg,rightLeg,...arms]){ctx.moveTo(...pts[0]);for(const pt of pts.slice(1))ctx.lineTo(...pt);ctx.closePath();}ctx.clip();
  const patches=[[-8,-9],[-1,-12],[5,-8],[-4,-3],[5,2],[-8,4],[-3,8],[-8,13],[-5,20],[4,12],[6,21],[-12,0],[9,-2]];
  for(let i=0;i<patches.length;i++){const [xx,yy]=patches[i],dx=variant?(i%2?1:-1):0;p([[xx+dx,yy],[xx+3+dx,yy-1],[xx+5+dx,yy+1],[xx+3+dx,yy+3],[xx+4+dx,yy+5],[xx+dx,yy+4],[xx-1+dx,yy+1]],i%3===0?brown:i%3===1?olive:'#d7cab3');}
  ctx.restore();
  // Gathered cloth, knees and reinforced cuffs keep the body readable at game size.
  l(-6,-3,-7,3,lit,.55);l(7,-5,7,0,shade,.6);l(-7,13,-3,15,lit,.7);l(4,14,8,15,shade,.6);l(-5,17,-7,21,lit,.55);l(5,18,7,22,lit,.55);
  for(const xx of [-9,4]){r(xx,22,5,3,olive);p([[xx,24],[xx+5,24],[xx+6,29],[xx+6,30],[xx-2,30],[xx-2,28]],'#394b3c');l(xx-.5,29,xx+5,29,'#8f9c80',.5);for(const yy of [24.5,26])l(xx+.5,yy,xx+4,yy,'#9ca58b',.45);}
  l(-4,-12,-2,6,web,1.1);l(5,-12,3,6,web,1.1);r(-7,6,14,1.6,olive);r(-1,6,2.3,1.6,'#c0bea0');
  r(-1.6,-16,3.2,3,'#ac916a');
  // Raised collar and hood frame the face; no oversized chest block.
  p([[-6,-17],[-7,-24],[-4,-29],[3,-29],[7,-25],[6,-17],[3,-13],[-3,-13]],g(-7,-27,7,-14,[shade,cloth,lit,cloth]));
  p([[-3.5,-24],[3,-24],[4,-20],[3,-16],[0,-14.5],[-3,-16],[-4,-20]],g(-4,0,4,0,['#aa8d65',skin,'#e0c49b','#ae916c']));l(-2.8,-20.5,-1,-20.5,ink,.6);l(1,-20.5,2.7,-20.5,ink,.6);l(.2,-20,.6,-18,shade,.4);l(-1,-16.4,1,-16.4,'#8f7453',.45);
  p([[-6,-24],[-5,-28],[-2,-30],[3,-29],[6,-26],[6,-23],[2,-22],[-5,-22]],cloth);for(const [xx,yy]of [[-4,-27],[1,-28],[3,-24]])p([[xx,yy],[xx+2.5,yy-1],[xx+3,yy+2],[xx,yy+1]],variant?brown:olive);l(-5,-23,5,-23,lit,.6);p([[-4,-15],[0,-12],[-3,-10],[-6,-13]],lit);p([[4,-15],[0,-12],[3,-10],[6,-13]],shade);
  // Rifle rests across the torso with both hands supporting its weight.
  ctx.save();ctx.translate(0,6);ctx.rotate(1.05);ctx.scale(.8,.8);p([[-2,5],[1.5,5],[2,15],[-3,16]],west?'#53664d':'#967550');r(-1.6,-13,3.2,20,ink);r(-1.4,-20,2.8,9,west?'#5f7054':'#9f7a51');l(0,-29,0,-20,ink,1.4);p([[1,0],[3.6,1],[3.4,7],[1.4,9]],west?ink:'#536448');l(-.7,-26,-.7,-20,'#aab59e',.4);ctx.restore();
  skirmishRoleArm(ctx,[[-8,-5],[-11,5],[-4,9]],{base:cloth,shade});skirmishRoleArm(ctx,[[7,-5],[10,4],[7,3]],{base:cloth,shade});
  if(!variant){for(const rad of [2.6,3.5,4.4]){ctx.beginPath();ctx.ellipse(-13,10,rad,rad+1,0,0,Math.PI*2);ctx.strokeStyle='#b3a682';ctx.lineWidth=.6;ctx.stroke();}l(-14,5,-10,15,olive,.6);}else{l(13,-3,14,27,'#a28b65',1.3);l(10,-3,17,-4,ink,1.3);l(10,-3,13,-2,lit,.4);}
  r(-9,-8,2.8,2.2,west?'#8b9b82':'#9b7963');l(-8.6,-7.3,-6.6,-7.3,lit,.4);ctx.restore();}
 soldier(-13,3,.96,false);soldier(14,8,.82,true);ctx.restore();return true;
}
(function(){const previous=drawSkirmishDetailedInfantry;drawSkirmishDetailedInfantry=function(ctx,cx,cy,size,u,faction){if(u?.type==='mountain')return drawMountainReferencePersonnel(ctx,cx,cy,size,u,faction);return previous(ctx,cx,cy,size,u,faction);};})();
