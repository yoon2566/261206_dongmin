// Model concepts only. No purchases, AI, combat bonuses or recorded music are enabled.
window.militaryBandConcepts=[
 {type:'band_us_pershing',name:'미 육군 군악대 「퍼싱스 오운」',faction:'nato',army:'national',country:'usa',base:'#263d51',hi:'#688097',shade:'#172c3c',trim:'#c5b17b',cap:'#263b4d',status:'modeled',source:'https://usarmyband.com/history'},
 {type:'band_uk_coldstream',name:'영국 콜드스트림 근위군악대',faction:'nato',army:'general',country:'uk',base:'#a25648',hi:'#c88369',shade:'#693c35',trim:'#d2c69b',cap:'#1d2c2a',status:'modeled',source:'https://www.army.mod.uk/learn-and-explore/about-the-army/corps-regiments-and-units/the-royal-corps-of-army-music/band-of-the-coldstream-guards/'},
 {type:'band_su_central',name:'소련 국방부 중앙군악대',faction:'soviet',army:'national',country:'ussr',base:'#747a56',hi:'#afb58b',shade:'#424f3b',trim:'#c9b276',cap:'#74805a',status:'modeled',source:'https://spasstower.ru/en/music-and-wwii/tsentralnyy-voennyy-orkestr-minoborony-rossii-v-gody-vov/'},
 {type:'band_ddr_central',name:'동독 NVA 중앙군악대',faction:'soviet',army:'general',country:'east_germany',base:'#788079',hi:'#afb8a5',shade:'#4b5d52',trim:'#c6c7ad',cap:'#828b7d',status:'modeled',source:'https://www.nationalerverteidigungsrat.de/de/nvr/bilder.html'}
];
for(const band of window.militaryBandConcepts)band.skill={name:'용기를 북돋으라',role:'주변 아군의 사기를 북돋는 지원 스킬',status:'planned'};
window.drawMilitaryBandModel=function(ctx,cx,cy,size,unit){
 const d=window.militaryBandConcepts.find(b=>b.type===unit.type);if(!d)return false;
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);
 const ink='#24382f',skin='#ceb38b';
 function line(x,y,a,b,c,w=1){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
 function ellipse(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();}
 function poly(points,c){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.5;ctx.stroke();}
 function grad(a,b){const g=ctx.createLinearGradient(a,0,b,0);g.addColorStop(0,d.shade);g.addColorStop(.35,d.base);g.addColorStop(.6,d.hi);g.addColorStop(1,d.shade);return g;}
 function brassLine(x,y,a,b,w=2){line(x,y,a,b,'#6c603a',w+1);line(x,y,a,b,'#c5b276',w);line(x-.25,y-.25,a-.25,b-.25,'#eee0ab',.55);}
 function musician(x,y,k,instrument){
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  ellipse(0,27,10,2.4,'#0a211955');
  const trousers=['uk','usa'].includes(d.country)?'#293d46':d.base;
  for(const px of [-6.5,1.5]){poly([[px,8],[px+5,8],[px+5,21],[px+4,25],[px,25],[px-1,19]],trousers);line(px+3,10,px+3,22,d.country==='uk'?'#975e4b':d.trim,.6);poly([[px-1,24],[px+5,24],[px+6,28],[px-2,28],[px-2,26]],'#26362f');line(px,26,px+4,26,'#83917a',.5);}
  poly([[-7,-12],[-3,-14],[4,-14],[8,-10],[8,8],[5,11],[-6,11],[-8,7]],grad(-8,8));
  line(0,-10,0,8,d.shade,.6);for(const yy of [-6,-2,2,6])ellipse(0,yy,.55,.55,d.trim);
  rect(-8,6,16,2.5,d.country==='uk'?'#d0cdb0':d.shade);rect(-1.4,6,2.8,2.8,d.trim);
  for(const side of [-1,1]){poly([[side*4,-13],[side*8,-11],[side*8,-9.5],[side*4,-11]],d.trim);line(side*7,-10,side*8,-2,d.trim,.6);}
  // Soft neck transition, shaded jaw, individual face features.
  poly([[-2.2,-16],[2,-16],[2.5,-12],[0,-10.5],[-2.5,-12]],'#b49a72');
  poly([[-3,-13],[0,-10],[-1.5,-7],[-5,-11]],d.hi);poly([[3,-13],[0,-10],[1.5,-7],[5,-11]],d.base);
  ellipse(-4.8,-21,.9,1.5,'#ae9169');ellipse(4.8,-21,.9,1.5,skin);
  ctx.beginPath();ctx.moveTo(-4.5,-25);ctx.quadraticCurveTo(-5.3,-19,-2.5,-17);ctx.quadraticCurveTo(0,-15,3,-17);ctx.quadraticCurveTo(5.3,-20,4,-25);ctx.closePath();const face=ctx.createLinearGradient(-5,0,5,0);face.addColorStop(0,'#9c805b');face.addColorStop(.45,'#dbc09a');face.addColorStop(1,'#b39770');ctx.fillStyle=face;ctx.fill();
  line(-3,-22,-1,-22,'#6e5d43',.6);line(1,-22,3,-22,'#6e5d43',.6);ellipse(-1.8,-21.2,.35,.35,ink);ellipse(1.8,-21.2,.35,.35,ink);line(0,-21,.8,-19,'#93784f',.5);line(-1.2,-17.8,1.5,-17.8,'#856a48',.5);
  if(d.country==='uk'){
   // Tall fur cap and red plume on the wearer's right.
   poly([[-6,-24],[-7,-31],[-6,-37],[-3,-40],[3,-40],[6,-37],[7,-30],[5,-24]],'#202e2b');
   for(let i=0;i<7;i++)line(-5+i*1.5,-36+(i%2),-5+i*1.4,-26,'#3b4740',.65);
   line(-6,-35,-7,-28,'#a55343',1.8);line(-4,-24,0,-18,'#bbaf7b',.55);line(4,-24,0,-18,'#bbaf7b',.55);
  }else{
   poly([[-7,-27],[-7,-31],[-3,-34],[4,-33],[8,-29],[6,-26],[-5,-26]],grad(-7,8));
   rect(-6,-27,12,2,d.country==='ussr'?'#985e4c':d.shade);line(-5.5,-26,5.5,-26,d.trim,.7);
   poly([[-7,-25],[6,-25],[4,-23],[-3,-23],[-7,-24]],'#21352d');line(-5,-24,3,-24,'#76816c',.5);
   ellipse(0,-28.3,.9,1.1,d.trim);if(d.country==='ussr')poly([[0,-30],[.5,-28.7],[1.7,-28.6],[.7,-27.8],[1,-26.6],[0,-27.3],[-1,-26.6],[-.7,-27.8],[-1.7,-28.6],[-.5,-28.7]],'#b15e48');
  }
  if(d.country==='usa'){rect(-5,-6,2.8,.6,'#bc6b5c');rect(-5,-4.8,2.8,.6,'#d9d5b0');rect(-5,-3.6,2.8,.6,'#66817c');}
  for(const side of [-1,1]){poly([[side*7,-10],[side*10,-9],[side*12,-3],[side*9,0],[side*7,-3]],grad(-12,12));line(side*9,-7,side*10,-3,d.trim,.5);}
  if(instrument==='drum'){
   // Strap, cylindrical shell, metal rims, rope tension and separate sticks.
   line(-5,-11,6,9,'#c7c9a7',1.8);line(5,-11,-6,9,'#c7c9a7',1.8);
   poly([[-8,1],[8,1],[8,11],[-8,11]],d.country==='uk'?'#8f5145':'#596d69');ellipse(0,1,8,2.3,'#d4d1b0');ellipse(0,11,8,2.1,'#697b74');
   line(-8,2,-8,10,d.trim,.8);line(8,2,8,10,d.trim,.8);for(const px of [-6,-2,2,6]){line(px,3,px+1.5,10,'#c8c7a3',.65);line(px+1.5,3,px,10,'#c8c7a3',.65);}
   line(-10,-3,-3,0,d.hi,2.7);line(10,-3,3,-1,d.hi,2.7);ellipse(-3,0,1.7,1.2,skin);ellipse(3,-1,1.7,1.2,skin);line(-3,0,1,2,'#d9c497',.8);line(3,-1,-1,1,'#d9c497',.8);
  }else if(instrument==='trumpet'){
   line(-9,-2,-2,-10,d.hi,2.6);line(10,-3,7,-10,d.base,2.6);ellipse(-2,-10,1.5,1.3,skin);ellipse(7,-10,1.6,1.3,skin);
   brassLine(1,-17,4,-14,1);brassLine(4,-14,15,-14,1.5);brassLine(4,-14,4,-10,1.2);brassLine(4,-10,11,-10,1.2);brassLine(11,-10,11,-14,1.2);
   poly([[13,-15],[18,-18],[18,-10],[13,-13]],'#c5b177');ellipse(18,-14,1.4,4,'#6e5e36');ellipse(18,-14,.7,2.8,'#2d3024');for(const px of [6,8,10])line(px,-15.5,px,-12,'#ece0b0',.6);
  }else{
   // Tuba loop rises beside the face; bell remains separate from the head.
   ctx.strokeStyle='#77653d';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(4,-2,6,10,0,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#c4af72';ctx.lineWidth=2.7;ctx.stroke();
   brassLine(9,-5,9,-20,2.7);poly([[7,-19],[4,-26],[14,-26],[11,-19]],'#c8b47b');ellipse(9,-26,5,2,'#dac994');ellipse(9,-26,3.5,1.2,'#665c39');brassLine(-1,-17,2,-13,1);brassLine(2,-13,2,-6,1.1);
   line(-9,-3,-3,0,d.hi,2.7);line(10,-3,7,0,d.base,2.7);ellipse(-3,0,1.6,1.2,skin);ellipse(7,0,1.6,1.2,skin);for(const px of [0,2,4])line(px,-7,px,-2,'#ded09f',.75);
  }
  ctx.restore();
 }
 musician(0,-9,.72,'trumpet');musician(13,7,.85,'tuba');musician(-12,7,.95,'drum');ctx.restore();return true;
};
if(typeof unitModelRegistry!=='undefined')unitModelRegistry.register('military-band-concepts',940,window.drawMilitaryBandModel);
if(typeof COALITION_EXPANSION_CANDIDATES!=='undefined')for(const b of window.militaryBandConcepts)COALITION_EXPANSION_CANDIDATES.push({id:b.type,name:b.name,country:b.country,coalition:b.faction,army:b.army,category:'infantry',status:'modeled',role:'군악대 · 스킬: 용기를 북돋으라 · 효과 구현 예정'});

