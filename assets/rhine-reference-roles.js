// Reference-driven silhouettes: two soldiers in a timber trench, one field observer.
function drawRhineReferenceRole(ctx,cx,cy,size,u){
 if(!['trench','recon'].includes(u.type))return false;
 const west=getFactionKeyForOwner(u.owner)==='nato',ink='#26382d',cloth=west?'#596c50':'#707653',hi=west?'#a6b08b':'#b3b38a';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);
 if(u.facing==='left'&&u.id!==-999)ctx.scale(-1,1);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const p=(points,c,stroke=ink)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.6;ctx.stroke();}};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;};
 if(u.type==='trench'){
  e(1,23,29,8,'#10211966');
  // A recessed zigzag firing bay, with visible wooden wall lining.
  p([[-28,-2],[-10,-15],[12,-13],[27,1],[26,24],[-26,26]],'#4b3d2b');
  p([[-23,2],[-9,-9],[10,-8],[20,3],[18,22],[-20,22]],'#252a20');
  for(let i=0;i<5;i++){const x=-24+i*10;r(x,-4+(i%2)*2,8,17,g(x,0,x+8,0,['#4d3b2a','#9c805a','#6b5238']));l(x+2,-1,x+2,10,'#b0996a',.5);l(x+6,0,x+6,11,'#493c2b',.5);}
  // Rear rifleman remains visible above the smaller foreground gunner.
  drawRhineDetailedFigure(ctx,12,-8,.72,west?'nato':'warsaw');
  ctx.save();ctx.translate(-5,5);ctx.scale(.75,.75);
  drawRhineFrontalMachineGunner(ctx,west);
  ctx.restore();
  // The parapet occludes the lower bodies: soldiers actually stand inside the trench.
  p([[-28,15],[-14,12],[-3,17],[13,12],[28,16],[27,29],[-27,29]],g(0,12,0,30,['#b29870','#826b4b','#574631']));
  for(let i=0;i<7;i++){const x=-26+i*8;l(x,20,x+4,19,'#ccb38a',.6);r(x+2,24+(i%2),2,1,'#493e2d');}
  for(const x of [-23,18]){r(x,3,4,23,g(x,0,x+4,0,['#665038','#c0a37a','#806345']));l(x+1,4,x+1,24,'#dec298',.6);for(const y of [8,21])e(x+2,y,.7,.7,'#493e2e');}
  // Bipod feet and ammunition stay on the viewer's side of the parapet.
  l(-7.25,12.5,-12.5,20,ink,1.3);l(-2.75,12.5,2.5,20,ink,1.3);r(-14,19,3,1.5,ink);r(1,19,3,1.5,ink);
  r(12,22,8,5,'#5e6645');l(13,23,19,23,'#a8ad7d',.6);r(15,21,3,1,ink);
 }else{
  drawRhineObserverProfile(ctx,west);
 }
 ctx.restore();return true;
}
function drawRhineFrontalMachineGunner(ctx,west){
 const ink='#24372d',base=west?'#5d7555':'#7e8257',hi=west?'#aebb98':'#baba8c';
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.6;ctx.stroke();};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;};
 // Broad shoulders behind the weapon; head slightly offset so one eye aims down the sight.
 p([[-16,-10],[-9,-16],[7,-16],[15,-9],[16,15],[-16,15]],g(-16,0,16,0,[ink,base,hi,base,ink]));
 for(const x of [-11,5]){r(x,-5,6,8,base);l(x+.5,-4,x+5.5,-4,hi,.6);r(x+2,-3,1,2,'#b8b38c');}
 l(-10,-13,-6,13,'#c1b38d',1.3);l(9,-13,6,13,'#c1b38d',1.3);
 p([[-9,-28],[3,-29],[8,-23],[6,-14],[1,-11],[-6,-14],[-11,-21]],g(-10,0,8,0,['#927958','#d5bb94','#e2cba7','#b29873']));
 e(-10,-21,1.4,2,'#ae9270');e(7,-21,1.3,2,'#c5ab85');
 l(-7,-22,-3,-22,ink,.8);l(2,-22,5,-22,ink,.8);l(-5,-21,-4,-21,'#e3d5b3',.4);
 l(-1,-22,0,-18,'#93795c',.65);l(-3,-15,2,-15,'#866d54',.6);
 p([[-12,-24],[-11,-30],[-7,-34],[1,-35],[7,-32],[10,-27],[9,-24]],g(-12,-34,10,-24,[ink,base,hi,base,ink]));
 l(-11,-25,9,-25,hi,.8);l(-8,-24,-5,-15,'#8c8867',.7);l(6,-24,4,-15,'#8c8867',.7);
 if(west){for(const [x,y]of [[-8,-30],[-2,-32],[3,-28]])l(x,y,x+3,y+1,'#3c553b',1.2);}else{l(-7,-32,2,-32,'#d0cb9b',.5);}
 // Forearms and hands converge behind the muzzle, not beside a horizontal barrel.
 p([[-15,-8],[-19,0],[-13,9],[-4,5],[-4,1],[-11,2],[-10,-6]],g(-19,0,-3,0,[ink,base,hi,base]));
 p([[12,-8],[18,-1],[14,9],[5,5],[4,1],[11,2],[8,-5]],g(4,0,18,0,[hi,base,ink]));
 e(-5,3,3,2.3,'#cfb58d');e(5,3,3,2.3,'#bca17b');
 // Perspective receiver narrows toward the eye and widens toward the camera.
 p([[-2,-20],[2,-20],[4,-3],[5,9],[-5,9],[-4,-3]],g(-5,0,5,0,['#263b31','#68786a','#a0aa92','#405747','#20362b']));
 r(-2,-18,4,5,'#142a21');r(-1,-17,2,2,'#8d9e86');l(-3,-10,-2,-2,hi,.6);l(3,-10,2,-2,ink,.7);
 // Front sight ears rise above a black circular bore, matching the reference viewpoint.
 ctx.strokeStyle='#9da98e';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,-12,3.8,Math.PI*.9,Math.PI*2.1);ctx.stroke();
 l(0,-15,0,-10,ink,1.2);r(-1,-11,2,1.5,ink);
 e(0,7,3.7,3.8,ink);e(0,7,3.3,3.4,'#a5ae98');e(0,7,2.7,2.8,'#4b6151');e(0,7,2.1,2.2,'#081b15');
 l(-2.4,5.2,-1.8,4.6,'#d6d7b5',.5);l(1.8,9.4,2.4,8.8,'#788e75',.4);
 // Linked belt entering from the faction's feed side.
 const sign=west?-1:1;for(let i=0;i<6;i++){const x=sign*(5+i*1.9),y=-1+i*.7;r(x-.65,y,1.3,3,'#b4a16a');l(x,y,x,y+1.8,'#dfca8b',.45);l(x,y+3,x+sign*1.8,y+3.5,ink,.5);}
}
function drawRhineObserverProfile(ctx,west){
 const ink='#25372e',base=west?'#60785a':'#7c8056',lit=west?'#acbb99':'#b9b88c',shadow=west?'#3b533d':'#515f3c';
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.65;ctx.stroke();};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;};
 e(-2,30,17,3.5,'#0e211955');
 // Diagram anchor 1: a full-length vertical rifle immediately behind the body.
 ctx.save();ctx.translate(-19,24);ctx.rotate(-Math.PI/2);
 if(west){
  // Compact M16 silhouette: stock, carry handle, magazine and a clean fore-end.
  p([[0,-3],[12,-1.5],[12,1.5],[0,4]],'#283e35');
  r(12,-2,12,4,'#354a42');p([[14,-2],[14,-5],[22,-5],[24,-2],[21,-2],[20,-4],[16,-4],[16,-2]],ink);
  p([[16,2],[19,2],[17,7],[14,7]],ink);r(21,2,4,8,'#30483c');
  r(24,-1.7,15,3.4,'#304c40');l(25,-1,38,-1,'#7b8e7e',.55);r(39,-.6,10,1.2,ink);p([[40,-.5],[42,-4],[44,-.5]],ink);
 }else{
  // Reference 2: long barrel, vented wooden fore-end, optic and skeleton stock.
  p([[0,-3],[12,-1],[13,2],[0,5]],'#8d704b');p([[2,-1],[9,-.2],[10,1.6],[2,3]],'#334334');l(1,-2,10,-.5,'#c2a275',.6);
  r(12,-2,12,4,'#344335');l(13,-1.4,23,-1.4,'#939d82',.55);
  p([[17,2],[21,2],[22,9],[19,10]],'#344432');l(20,3,21,8,'#809074',.45);
  r(14,-4,9,2.5,'#263b2d');r(13,-4.5,2,3.5,'#526048');r(22,-4.5,2,3.5,'#526048');l(16,-4,21,-4,'#9aa78a',.5);
  p([[24,-1.9],[38,-1.5],[39,1.5],[24,2]],'#9c8155');for(let x=26;x<38;x+=3)r(x,-.9,1.7,1.6,'#38442f');
  r(39,-.6,15,1.2,'#354a37');l(40,-.4,51,-.4,'#a6ae93',.4);p([[49,-.5],[51,-3.5],[52,-.5]],'#30412e');r(53,-1,3,2,'#2a3c2c');
 }
 ctx.restore();
 // Straight standing silhouette, restrained knee folds and separated boots.
 for(const [x,dy]of [[-9,0],[-1,1]]){
  p([[x,6],[x+7,6],[x+6,19],[x+5,28+dy],[x,28+dy],[x-1,18]],g(x,0,x+7,0,[ink,base,lit,shadow]));
  l(x+2,12,x+2,23,lit,.65);l(x,18,x+4,19,shadow,.7);
  p([[x,26+dy],[x+5,26+dy],[x+8,29+dy],[x+8,31+dy],[x-1,31+dy]],'#26372d');l(x,29+dy,x+6,29+dy,'#7d8c77',.55);
 }
 // Diagram anchor 2: upright torso, rather than a leaning or twisted pose.
 p([[-10,-14],[-5,-17],[2,-16],[7,-11],[8,7],[4,11],[-10,10],[-12,3]],g(-12,0,8,0,[ink,shadow,base,lit,shadow]));
 for(const [x,y]of [[-7,-10],[-2,-5],[-8,1],[3,3]]){p([[x,y],[x+3,y-1],[x+4,y+1],[x+1,y+2]],west?'#425d40':'#606a43');}
 l(-9,-12,-8,7,'#c2b58c',1.2);l(-8,-12,-7,7,ink,.35);r(-10,7,18,2,'#414a35');r(-1,7,2.5,2,'#bdb48b');
 for(const [x,y]of [[-10,4],[2,5]]){p([[x,y],[x+5,y],[x+5,y+7],[x,y+7]],shadow);l(x+.5,y+1,x+4.5,y+1,lit,.6);r(x+2,y+2,1,2,'#9fa778');}
 // Small radio pack does not conceal the rifle's long straight profile.
 p([[-14,-11],[-10,-12],[-10,2],[-15,1]],shadow);l(-14,-9,-11,-9,lit,.6);l(-13,-12,-14,-27,ink,.6);
 // Profile face and helmet face right; visible nose, ear, jaw and chin strap.
 p([[-5,-25],[2,-26],[6,-23],[6,-20],[9,-18],[6,-17],[5,-13],[1,-12],[-4,-16]],g(-5,0,8,0,['#92795c','#cbb28a','#dec39a','#b29672']));
 e(-3,-20,1.5,2,'#b49a73');l(-3,-21,-2,-19,'#846d52',.5);l(3,-21,5,-21,ink,.65);l(4,-15,6,-15,'#8f7559',.5);
 p(west?[[-8,-24],[-7,-28],[-3,-30],[3,-29],[6,-26],[7,-23],[-4,-22]]:[[-8,-25],[-5,-29],[0,-30],[5,-27],[6,-23],[-5,-22]],g(-8,-29,7,-22,[shadow,lit,base,ink]));
 l(-6,-23,6,-23,lit,.65);l(-3,-23,1,-13,'#8b8966',.7);
 if(west){for(const [x,y]of [[-5,-27],[0,-26],[-3,-24]])l(x,y,x+2,y+1,shadow,1.1);}else{l(-4,-28,2,-27,'#ceca9c',.55);}
 // Far arm supports the optic; near arm rises cleanly from shoulder to eyepiece.
 p([[3,-11],[8,-8],[12,-11],[14,-18],[11,-20],[8,-14],[7,-14]],g(3,0,14,0,[shadow,base,lit,base]));
 p([[-6,-11],[-9,-5],[-5,0],[1,-3],[8,-16],[5,-20],[1,-18],[-3,-9]],g(-9,0,8,0,[ink,base,lit,base]));
 l(-6,-5,-3,-3,lit,.8);l(0,-5,5,-15,lit,.65);l(10,-11,13,-12,shadow,.7);
 // Diagram anchor 3: a single horizontal telescope extends right from eye level.
 p([[6,-22.3],[18,-22.3],[19,-19],[6,-19]],g(0,-22.3,0,-19,[lit,base,shadow]));
 r(6,-22.3,2,3.3,ink);r(12,-22.3,.7,3.3,'#afb18b');r(17,-22.3,2,3.3,'#344a35');
 e(19,-20.6,.8,1.8,'#b4baa0');e(19.3,-20.6,.45,1.2,'#315953');l(9,-21.7,16,-21.7,lit,.45);
 e(6,-20,2,1.5,'#d2b78e');e(13,-18.7,2,1.4,'#c5a87e');
 for(const x of [5,6.5,12,13.5])l(x,-20,x+.2,-18.7,'#927553',.35);
 l(9,-18.5,7,-8,'#b4a77d',.5);l(16,-18.5,8,-8,'#b4a77d',.5);
}
