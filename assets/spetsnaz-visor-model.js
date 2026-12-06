// Combined user references: camouflaged assault team and visor-equipped helmets.
unitModelRegistry.register('spetsnaz-visor-reference',790,function(ctx,x,y,s,u){
 if(u?.type!=='spetsnaz'||!['headquarters','defense','multiplayer'].includes(gameMode))return false;
 drawVisorSpetsnazBrigade(ctx,x,y,s,u);return true;
});
function drawVisorSpetsnazBrigade(ctx,cx,cy,size,u){
 const {r,l,e,p,g}=skirmishModelTools(ctx),ink='#27332d',base='#737b5b',hi='#a1a989',shade='#48563f',armor='#4b573f',web='#8b9070';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);if(u.id!==-999&&u.facing==='left')ctx.scale(-1,1);
 function cloth(points){p(points,g(-9,0,9,0,[shade,base,hi,base,shade]));ctx.save();ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();
  for(const [x,y]of [[-7,-13],[1,-8],[-3,-2],[5,5],[-6,12],[2,18],[-5,25]]){p([[x,y],[x+3,y-1],[x+5,y+1],[x+3,y+4],[x-1,y+2]],shade);l(x+1,y,x+3,y+1,'#87866a',.9);}ctx.restore();}
 function figure(x,y,k,lead){ctx.save();ctx.translate(x,y);ctx.scale(k,k);e(0,32,11,2,'#10231c66');
  r(-9,-12,18,19,shade);r(-8,-11,16,16,armor);for(const xx of [-8,6])l(xx,-10,xx,3,web,.7);
  for(const [xx,shift]of [[-7,-.5],[1,.5]]){
   cloth([[xx,7],[xx+6,7],[xx+6,18],[xx+5+shift,28],[xx+shift,28],[xx-1,17]]);l(xx+2,10,xx+1.5,16,hi,.55);
   p([[xx,18],[xx+4,18],[xx+5,20],[xx+4,24],[xx,24],[xx-1,21]],armor);l(xx+.4,19,xx+3.6,19,web,.5);
   p([[xx+shift,27],[xx+5+shift,27],[xx+5+shift,30],[xx+7+shift,32],[xx-2+shift,32],[xx-1+shift,29]],ink);l(xx+shift,28,xx+4+shift,28,'#6f7b67',.5);l(xx-1+shift,31,xx+5+shift,31,'#87917b',.45);
  }
  cloth([[-7,-13],[-3,-15],[4,-15],[8,-11],[9,5],[6,11],[-6,11],[-9,5]]);
  // Plate carrier with fitted shoulder straps and stitched panel seams.
  p([[-6,-12],[6,-12],[8,-4],[7,8],[-7,8],[-8,-4]],armor);r(-5,-8,10,10,shade);l(-4,-7,4,-7,web,.55);l(-4,1,4,1,web,.45);
  for(const xx of [-6,5]){l(xx,-13,xx,-3,ink,2);l(xx,-12,xx,-5,web,.7);r(xx-.8,-10,1.6,2,'#b0b393');}
  for(const yy of [-2,1,4])l(-6,yy,6,yy,'#788267',.55);l(-2,-1,-2,5,shade,.5);l(2,-1,2,5,shade,.5);
  r(-8,8,16,2,shade);r(-1,8,2.5,2,'#a6ab8b');
  // Both elbows bend inward so the gloved hands meet the rifle.
  cloth([[-7,-12],[-10,-10],[-12,-2],[-9,5],[-5,4],[-8,-2],[-5,-8]]);
  cloth([[7,-12],[10,-9],[12,-1],[8,6],[4,4],[7,-2],[5,-8]]);
  p([[-11,-1],[-8,-2],[-2,4],[-4,7],[-9,4]],base);p([[10,-1],[12,1],[7,7],[3,5],[6,2]],base);l(-9,1,-5,4,hi,.55);l(9,2,6,5,hi,.55);
  // Balaclava connects the jaw and neck; no respirator is added.
  r(-2,-16,4,4,shade);p([[-4,-24],[4,-24],[5,-20],[4,-15],[1,-13],[-2,-13],[-4,-16],[-5,-20]],ink);
  r(-3,-21,6,2.2,'#a28e69');l(-2.5,-20,-1,-20,ink,.5);l(1,-20,2.5,-20,ink,.5);l(-2,-16,2,-16,'#4d5a4b',.5);
  // Rounded heavy helmet, reinforced visor rim and one continuous tinted shield.
  p([[-7,-22],[-7,-28],[-5,-32],[-1,-34],[3,-33],[6,-30],[7,-26],[7,-21],[4,-20],[-5,-20]],g(-7,0,7,0,[shade,base,hi,base,shade]));
  l(-4,-30,-1,-31,hi,.65);l(1,-32,4,-30,hi,.5);
  p([[-7,-27],[6,-27],[7,-25],[6,-18],[-6,-18],[-7,-20]],ink);
  p([[-5.5,-25.5],[5,-25.5],[5.5,-24],[4.7,-19.5],[-4.8,-19.5],[-5.5,-21]],g(-5,-25,5,-19,['#65786e','#3c4e48','#74847a','#3c4c44']));
  l(-4.5,-25,4.3,-25,'#a4b1a1',.6);l(-3.7,-24.5,-4,-20.5,'#94a69a',.5);l(.5,-24,.2,-20.3,'#617b70',.6);r(-.4,-25.5,.8,6,ink);
  for(const xx of [-7,6]){e(xx,-23,1.2,1.5,shade);e(xx,-23,.55,.65,hi);}l(-5,-18,5,-18,web,.6);
  // Small Soviet-colour sleeve patch, subdued to match the reference uniform.
  r(-11,-9,3,2.5,'#925f4c');e(-9.5,-7.8,.5,.5,'#c5b17c');
  // AK-shaped rifle across the waist, curved magazine and compact optic.
  ctx.save();ctx.translate(-1,3);ctx.rotate(lead?-.45:-.65);
  p([[-15,0],[-8,-1],[-6,1],[-8,3],[-16,4]],'#81714e');r(-8,-2,13,4,ink);r(-7,-1.6,10,.8,'#78816b');r(4,-2,8,3,base);
  for(const xx of [5,7,9])r(xx,-1.5,.6,1,shade);l(12,-.6,22,-.6,ink,1.3);l(12,-2,18,-2,shade,.65);r(20,-2.5,1,2,ink);r(22,-1.5,2,2,ink);
  p([[0,1],[4,1],[5,4],[4,8],[2,10],[.3,8],[2,5]],shade);l(3,3,3,6,web,.5);p([[-5,1],[-2,1],[-2,5],[-4,5]],ink);
  r(-3,-4,5,1.4,ink);r(-1.5,-5,2.8,1.8,shade);e(1.3,-4.1,.65,.65,'#6c8b79');l(-11,3,7,5,web,.55);
  e(-5,2,2,1.5,ink);l(-6,2,-4,2,'#76816e',.4);e(7,1,2,1.5,ink);l(6,1,8,1,'#76816e',.4);ctx.restore();
  ctx.restore();
 }
 figure(13,4,.8,false);figure(-10,1,1,true);ctx.restore();
}
