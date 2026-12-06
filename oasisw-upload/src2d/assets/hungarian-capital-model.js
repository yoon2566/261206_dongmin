// Separate outlined head, face, tunic, sleeves, hands, trouser legs and boots.
function drawHungarianCapitalGuard(ctx,cx,cy,size,u,profile=null){
 const romanian=u.type==='wp_ro_guard';
 const paratrooper=u.type==='nato_de_paratroopers'||!!profile;
 const {r,l,e,p,g}=skirmishModelTools(ctx),ink='#29382d',base=profile?.base||(romanian?'#344957':paratrooper?'#68735c':'#837b55'),hi=profile?.hi||(romanian?'#758b92':paratrooper?'#a1a487':'#b6ad80'),shade=profile?.shade||(romanian?'#1f3544':paratrooper?'#3d4b3c':'#555b3d');
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);if(u.id!==-999&&u.facing==='left')ctx.scale(-1,1);
 function guard(x,y,k,rear=false){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  e(0,29,10,2.5,'#10261d55');
  // Left and right legs are separate shapes with a visible dark gap.
  for(const xx of [-7,2]){
   p([[xx,9],[xx+5,9],[xx+5,21],[xx+4,26],[xx,26],[xx-1,20]],g(xx,0,xx+5,0,[shade,base,hi,base]));
   l(xx+2,12,xx+2.5,19,hi,.55);l(xx+.5,19,xx+4,20,shade,.55);l(xx+1,17,xx+3,17.7,hi,.35);
   p([[xx-1,24],[xx+5,24],[xx+6,28],[xx-2,28],[xx-2,26]],'#26372d');l(xx,26.5,xx+4,26.5,'#869078',.55);
  }
  // Compact rectangular tunic clearly ends at the waist, above both legs.
  if(paratrooper){
   p([[-8,-14],[6,-15],[10,-10],[10,6],[-9,6],[-10,-9]],'#696448');
   l(-9,-10,-9,3,'#9b946c',.8);
  }
  p([[-7,-11],[-4,-13],[4,-13],[8,-10],[8,7],[5,10],[-6,10],[-8,7]],g(-8,0,8,0,[shade,base,hi,base,shade]));
  if(profile)for(const [xx,yy]of [[-6,-8],[2,-5],[-5,2],[3,4]])p([[xx,yy],[xx+3,yy-1],[xx+4,yy+2],[xx+1,yy+3]],shade);
  if(!paratrooper){
   p([[-4,-12],[0,-9],[-2,-5],[-6,-10]],'#e2dfc8');p([[4,-12],[0,-9],[2,-5],[6,-10]],'#eae6cf');
   p([[0,-9],[1,-7],[.8,-2],[-.8,-2],[-1,-7]],'#303c2e');
  }
  p([[-7,-10],[-4,-11],[-1,-3],[-5,-5]],hi);p([[6,-10],[4,-11],[1,-3],[5,-5]],base);
  for(const xx of [-6,2]){p([[xx,-3],[xx+4,-3],[xx+4,2],[xx,2]],base);p([[xx,-3],[xx+4,-3],[xx+2,-1],[xx,-2]],hi);e(xx+2,-1.5,.5,.5,'#dbc284');l(xx+.5,0,xx+.5,1.5,hi,.4);}
  l(0,-2,0,6,shade,.55);for(const yy of [0,3,5.5]){e(0,yy,.65,.65,'#cfb477');e(-.2,yy-.2,.25,.25,'#f1ddb0');}
  r(-8,6,16,3.5,profile?'#465742':'#a28d58');for(const yy of [6.6,7.7,8.8])l(-7.5,yy,7.5,yy,profile?'#879576':'#d9bd81',.45);r(-1.4,6.2,2.8,3,profile?'#9ba387':'#d8c08a');r(-.7,6.8,1.4,1.8,'#82784e');
  if(!profile)for(const sign of [-1,1]){p([[sign*4,-13],[sign*8,-11],[sign*8,-9.8],[sign*4,-11.8]],'#a8a172');l(sign*4.5,-12.5,sign*7.5,-11,'#e0c892',.6);e(sign*5,-12,.5,.5,'#d5bd83');}
  // Short tapered neck sits inside the collar, with a soft shadow under the jaw.
  ctx.beginPath();ctx.moveTo(-2.4,-15);ctx.quadraticCurveTo(-2.2,-12.8,-3,-11.8);ctx.quadraticCurveTo(0,-10.5,3,-11.8);ctx.quadraticCurveTo(2.1,-13,2.2,-15);ctx.closePath();ctx.fillStyle=g(-2.5,0,3,0,['#9b805e','#cdb18a','#d9bf98','#ac906a']);ctx.fill();
  if(paratrooper){
   p([[-2.6,-12.5],[0,-9.6],[-2.3,-8.5],[-4.5,-11.3]],hi);
   p([[2.6,-12.5],[0,-9.6],[2.3,-8.5],[4.5,-11.3]],base);
   l(0,-9.6,0,-4.1,shade,.55);
  }else{
   p([[-2.5,-12.3],[0,-10.5],[-1.8,-7.1],[-4.6,-11]],'#dfddc5');p([[2.5,-12.3],[0,-10.5],[1.8,-7.1],[4.6,-11]],'#ece7cf');
   p([[0,-10.3],[1,-8.8],[.65,-3.2],[-.65,-3.2],[-1,-8.8]],'#34402f');
  }
  if(romanian){p([[-5,-12.5],[0,-10.5],[5,-12.5],[5,-8],[-5,-8]],'#3f5846');l(-4.5,-11.5,-.5,-9.5,'#d8c18a',.8);l(.5,-9.5,4.5,-11.5,'#d8c18a',.8);r(-4.5,-10.5,1.5,2,'#bca46b');r(3,-10.5,1.5,2,'#bca46b');}
  if(paratrooper){
   p([[-5.6,-11],[-2.3,-7],[-1.9,7],[-3.6,7],[-4,-6],[-7,-10]],'#a19a72');
   p([[5.6,-11],[2.3,-7],[1.9,7],[3.6,7],[4,-6],[7,-10]],'#a19a72');
   p([[-3.7,-3],[3.7,-3],[4,1.8],[2.8,3],[-3.2,3],[-4,1.8]],'#7f7858');
   l(-2.5,-2.6,-2.5,2.6,'#b5ab7e',.65);l(2.5,-2.6,2.5,2.6,'#b5ab7e',.65);
  }
  ctx.save();ctx.translate(0,2);
  e(-5.3,-21,1,1.7,'#ad9169');e(5.2,-21,1,1.7,'#c5a980');
  ctx.beginPath();ctx.moveTo(-4.5,-26);ctx.lineTo(4,-26);ctx.quadraticCurveTo(5.4,-24,5,-21.3);ctx.lineTo(4,-18.5);ctx.quadraticCurveTo(2.8,-16.2,.7,-16);ctx.quadraticCurveTo(-1.2,-15.8,-2.8,-17);ctx.lineTo(-4.5,-19.2);ctx.quadraticCurveTo(-5.5,-22,-4.5,-26);ctx.closePath();ctx.fillStyle=g(-5,0,5,0,['#947a56','#d1b58c','#e2c7a0','#b3976d']);ctx.fill();ctx.strokeStyle='#7e6d50';ctx.lineWidth=.4;ctx.stroke();
  l(-3.3,-23,-1.2,-23,'#745f44',.7);l(1.2,-23,3.3,-23,'#745f44',.7);e(-2,-22.2,.4,.4,ink);e(2,-22.2,.4,.4,ink);
  l(0,-22,1,-19.8,'#987b55',.5);l(-1.4,-18.3,1.8,-18.3,'#8c6e4e',.5);l(-.8,-17.5,1,-17.5,'#e5cea4',.35);
  // Police-style structured peaked cap: crown, band, visor and badge are distinct.
  if(profile?.beret){
   p([[-6,-24],[-7,-28],[-3,-31],[3,-31],[7,-28],[5,-25]],g(-7,0,7,0,[shade,base,hi,base]));r(-5,-25,10,1.2,shade);e(-2,-27,.6,.8,'#b9bea1');
  }else if(paratrooper){
   p([[-6.1,-23.8],[-6.5,-27.1],[-4.5,-31.6],[-1.8,-33],[2.4,-33],
      [5.1,-31.2],[6.6,-27],[6,-23.8],[3.3,-24.6],[-3.6,-24.6]],
      g(-6,0,6,0,[shade,base,hi,base]));
   l(-5.8,-24.8,5.6,-24.8,hi,.8);
   l(-5,-24,-2.8,-18.2,'#566149',.6);
   l(5,-24,2.8,-18.2,'#566149',.6);
  }else if(!romanian){
  p([[-7,-27],[-7,-31],[-3,-34],[4,-33],[8,-29],[6,-26],[-5,-26]],g(-7,-34,7,-26,[shade,base,hi,base,shade]));
  r(-6,-27,12,2,'#4c583b');l(-5.5,-26,5.5,-26,'#d6bc81',.8);
  p([[-7,-25],[6,-25],[4,-23],[-3,-23],[-7,-24]],'#26392d');l(-5,-24.3,3,-24.3,'#738166',.5);
  e(0,-28.3,1,1.3,'#d9be7d');e(0,-28.3,.45,.65,'#77784f');l(-5,-31,0,-32,'#d0c093',.45);
  }else{
   // Current Romanian ceremonial dress: cylindrical cap and restrained gold fittings.
   p([[-6,-24],[-6,-33],[-4,-35],[5,-35],[7,-33],[6,-24]],g(-6,0,7,0,['#152c3a','#4d6570','#223e4e']));
   e(0,-34,6,1.8,'#344f60');r(-6,-26,12,2,'#b9a46b');p([[-7,-24],[6,-24],[4,-22],[-4,-22]],'#152d3a');
   l(-5,-25,5,-25,'#e1cb91',.65);e(0,-29,1,1.3,'#d8be7c');e(0,-29,.4,.6,'#7b744f');

  }
  ctx.restore();
  // Angular upper arms, separate forearms and hands grasping the rifle.
  for(const sign of [-1,1]){ctx.beginPath();ctx.moveTo(sign*7,-10);ctx.quadraticCurveTo(sign*10,-10,sign*11,-6);ctx.lineTo(sign*11.5,0);ctx.lineTo(sign*9,1);ctx.lineTo(sign*7,-4);ctx.closePath();ctx.fillStyle=g(-12,0,12,0,[shade,base,hi,base]);ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.5;ctx.stroke();l(sign*9,-7,sign*10,-1,hi,.55);}
  ctx.save();ctx.translate(rear?2:0,rear?2:7);ctx.rotate(rear?-.18:1.08);
  if(profile?.tube&&!rear){
   r(-2.5,-22,5,38,'#56644c');l(-1.7,-20,-1.7,14,'#a5af90',.8);e(0,-22,2.6,1.5,ink);e(0,-22,1.6,.8,'#121f1b');r(-3.5,10,7,4,'#40543f');r(-4,-7,2.5,7,ink);r(-3.8,-9,2,2,'#8da184');r(1.5,-1,3,4,ink);
  }else if(paratrooper){
   p([[-1.4,5],[1.3,5],[2.6,15],[-2.7,15]],'#4b5742');
   l(-1,7,-1.6,14,'#798468',.6);
   r(-1.7,-8,3.4,14,ink);
   r(-1.85,-17,3.7,10,'#536149');l(-1,-16,-1,-9,'#879174',.55);
   l(0,-28,0,-17,ink,1.55);l(-.45,-27,-.45,-18,'#9ba592',.45);
   r(-1.1,-28,2.2,2,ink);l(1,-23,2.1,-23,ink,.7);
   p([[1,-3],[3.9,-3],[4.6,3.8],[2.3,4],[1,1]],'#424c42');
   l(3.2,-2,3.8,3,'#7b8779',.45);
  }else{
  p([[-2,5],[2,5],[3,16],[-3,16]],'#786344');l(-1,7,-1,14,'#ac956b',.55);r(-1.8,-11,3.6,17,ink);r(-1.6,-16,3.2,8,'#8b704d');l(-1,-15,-1,-9,'#b9a077',.5);
  l(0,-28,0,-16,ink,1.5);l(-.4,-27,-.4,-18,'#9ca98b',.45);r(-1,-28,2,1.3,ink);p([[1,-1],[4,0],[4,7],[2,10],[1,7]],'#3c4933');l(-2,-12,-4,12,'#b6a67c',.55);
  }
  ctx.restore();
  if(rear){p([[-10,0],[-12,7],[-5,10],[-2,7],[-8,5],[-7,-1]],base);p([[10,0],[11,7],[5,10],[3,7],[7,5],[7,-1]],base);e(-2,7,2.2,1.7,'#c9ac83');e(3,7,2.2,1.7,'#d0b48b');}
  else{p([[-10,-1],[-13,5],[-6,11],[0,8],[-1,5],[-6,6],[-8,1]],g(-13,0,0,0,[shade,base,hi,base]));p([[10,-1],[13,5],[7,8],[2,4],[3,1],[7,4],[8,0]],g(2,0,13,0,[hi,base,shade]));l(-11,5,-6,8,hi,.65);l(7,6,10,4,hi,.55);e(0,7,2.3,1.7,'#c9ac83');e(3,3,2.3,1.7,'#d0b48b');}
  if(profile&&profile.country==='bulgaria'){r(6,-8,3.8,.8,'#d7d5bc');r(6,-7.2,3.8,.8,'#6b8261');r(6,-6.4,3.8,.8,'#a56757');}else if(profile){const country=profile.country,bg=country==='norway'?'#965c51':country==='finland'?'#d2d6bd':'#4f6c83',cross=country==='sweden'?'#c9b36b':'#d3d9c2';r(6,-8,3.8,2.5,bg);r(7,-8,.55,2.5,cross);r(6,-7.1,3.8,.55,cross);if(country!=='sweden'){r(7.15,-8,.25,2.5,'#435e77');r(6,-6.95,3.8,.25,'#435e77');}}
  ctx.restore();
 }
 guard(13,4,.83,true);guard(-10,2,1,false);
 ctx.restore();return true;
}
(function(){const previous=drawSkirmishDetailedInfantry;drawSkirmishDetailedInfantry=function(ctx,cx,cy,size,u,faction){if(['wp_hu_capital','wp_ro_guard'].includes(u.type)&&['headquarters','defense','multiplayer'].includes(gameMode))return drawHungarianCapitalGuard(ctx,cx,cy,size,u);return previous(ctx,cx,cy,size,u,faction);};})();

