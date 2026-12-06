// Shared detailed figure construction, preserved from the original Weser artwork.
function drawMiddleEastDetailedFigure(ctx,x,y,scale,kind,role='rifle'){
 const nation=kind;kind=nation==='israel'?'nato':['egypt','syria'].includes(nation)?'warsaw':kind;
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const ellipse=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.fillStyle=c;ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
 const line=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const poly=(points,c)=>{ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();};
 function soldier(x,y,scale,kind){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 const police=kind==='police',ddr=kind==='ddr',civil=kind==='civil',ink='#24332c',cloth=police?'#365848':ddr?'#828478':civil?(x>0?'#637568':'#8a7962'):kind==='warsaw'?(nation==='syria'?'#827e57':'#aa9d77'):'#737e58',lit=police?'#708976':ddr?'#adae98':civil?'#b4aa8a':kind==='warsaw'?(nation==='syria'?'#b7b18a':'#d6c59d'):'#a9b18a';
 const gradient=(x1,y1,x2,y2,colors)=>{const g=ctx.createLinearGradient(x1,y1,x2,y2);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;};
 const shape=(points,fill,stroke=ink,width=.5)=>{poly(points,fill);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}};
 const leg=ddr?'#73796a':police?'#3b5544':'#777653';
 ellipse(1,24,11,2.7,'#071b1766');
 // Individually shaped trouser legs, knee folds, heel and toe caps.
 for(const [offset,shift]of [[-5,-1],[2,1]]){shape([[offset-1,4],[offset+4,4],[offset+4+shift,14],[offset+3+shift,21],[offset-1+shift,21],[offset-1,14]],gradient(offset,0,offset+5,0,[ink,leg,lit,leg]));line(offset+1,8,offset+1+shift,18,lit,.55);line(offset,13,offset+3,14,'#344638',.65);shape([[offset-1+shift,19],[offset+4+shift,19],[offset+4+shift,23],[offset-2+shift,24],[offset-3+shift,23]],'#26342c');line(offset-1+shift,22,offset+3+shift,22,'#788274',.6);}
 // Tailored tunic and collar, shaded side panels and stitched pockets.
 shape([[-6,-11],[-3,-13],[3,-13],[7,-10],[8,5],[5,8],[-6,7],[-8,4]],gradient(-8,0,8,0,[ink,cloth,lit,cloth,ink]));
 shape([[-4,-12],[0,-8],[-3,-5],[-6,-10]],lit);shape([[3,-12],[0,-8],[2,-5],[5,-10]],cloth);line(0,-7,0,5,'#bac0a0',.5);
 for(const px of [-5,2]){shape([[px,-6],[px+3,-6],[px+3,-2],[px,-2]],cloth);line(px,-5,px+3,-5,lit,.6);ellipse(px+1.5,-4.5,.35,.35,'#c1c2a3');}
 for(const yy of [-6,-2,2])ellipse(0,yy,.45,.45,'#c2bf9b');
 // Bent sleeves, cuffs and hands hold the rifle across the body.
 for(const sign of [-1,1]){shape([[sign*6,-10],[sign*9,-7],[sign*11,0],[sign*6,5],[sign*3,2],[sign*7,-1],[sign*5,-6]],gradient(-10,0,10,0,[cloth,lit,cloth]));line(sign*9,-1,sign*6,2,lit,.65);line(sign*8,-4,sign*7,-2,'#304237',.65);ellipse(sign*5,3,2.1,1.8,'#d0b692');line(sign*5-1,3,sign*5+1,3,'#92785c',.5);}
 // Neck, ears, cheek shadow and face; all headgear is faction specific.
 rect(-2,-14,4,3,'#b49b76');ellipse(-4.6,-18,1,1.7,'#b39a74');ellipse(4.6,-18,1,1.7,'#c9b18a');
 shape([[-4,-22],[3,-22],[4.7,-18],[3.4,-14],[0,-12.7],[-3.4,-14],[-4.7,-18]],gradient(-5,0,5,0,['#9b805f','#d4bd98','#e0caa5','#b49a73']));
 line(-2.9,-18.8,-.8,-18.8,ink,.65);line(1,-18.8,2.8,-18.8,ink,.65);line(.3,-18,.9,-15.8,'#a48863',.55);line(-1,-14.6,1.8,-14.6,'#876c52',.5);
 if(police){shape([[-7,-23],[-4,-26],[1,-27],[6,-25],[7,-22],[3,-21],[-5,-21]],gradient(-6,-26,6,-21,['#182f25','#557259','#274736']));line(-5,-21.8,5,-21.8,'#101e19',1);ellipse(-3,-23,1,1.25,'#c7c29d');ellipse(-3,-23,.5,.7,'#344e3d');shape([[-4,-11],[0,-8],[3,-11],[0,-7]],'#b5bda2');shape([[0,-8],[1,-6],[1,0],[-1,-1],[-1,-6]],'#20382b');rect(-7,-10,2,1,'#c2c0a1');rect(5,-10,2,1,'#c2c0a1');}
 else if(!civil){shape([[-7,-20],[-6,-24],[-3,-26],[3,-26],[6,-24],[7,-19],[3,-18],[-5,-18]],gradient(-6,-25,7,-18,kind==='nato'?['#b9b28b','#7c8663','#46593d']:['#c7bd91','#a19d70','#6f7450']));line(-6,-20,5,-20,'#b4bba0',.65);line(-4,-18,-3,-14,'#827658',.65);line(4,-18,3,-14,'#827658',.65);if(kind==='nato'){line(-4,-24,4,-21,'#a7ae87',.5);line(-5,-21,4,-23,'#536746',.5);}}
 else if(x>0){shape([[-6,-22],[-4,-25],[3,-25],[6,-22],[5,-20],[-6,-20]],'#5b6d55');line(-7,-20,7,-20,'#a7aa81',1);}
 else{shape([[-5,-23],[-3,-25],[4,-24],[6,-21],[-6,-21]],'#77674e');line(-6,-21,7,-21,'#b5a27b',.8);}
 // Belt, buckles, load-bearing straps, canvas pouches and canteen.
 rect(-7,5,14,2,police?'#242f28':'#655e46');rect(-1,5,2.5,2,'#b5b293');rect(-.5,5.5,1.5,1,'#555c47');
 if(!police){line(-5,-10,3,5,'#3a4837',2.2);line(-5.3,-10,2.7,5,'#b0ac87',1);ellipse(-8,8,2,3,'#536148');line(-8,6,-8,9,'#9fa782',.5);}
 
 if(civil){rect(-9,-6,3.4,4.5,'#d3bc75');line(-8.4,-5.5,-8.4,-2,'#f0dd9f',.5);}
 if(ddr){rect(-8,-9,2.4,.75,'#292a25');rect(-8,-8.25,2.4,.75,'#945345');rect(-8,-7.5,2.4,.75,'#bda363');}
 // Recognizable straight rifle: stock, receiver, magazine, front sight and sling.
 if(kind!=='crew'&&role!=='gunner'){ctx.save();ctx.translate(1,0);ctx.rotate(.38);shape([[-2,12],[1,12],[2,4],[1,1],[-2,1]],police?'#334439':'#655c3e');rect(-1.8,-11,3.6,13,'#28372e');rect(-1,-23,2,13,'#3d4b3d');rect(-.45,-29,.9,7,'#b1b7a0');rect(-1,-29,2,1,'#2b382e');if(kind==='warsaw'){shape([[1,-2],[3,-1],[4,3],[3,7],[1,7],[2,3]],'#6d5a3d');rect(-1.6,-10,3.2,7,'#816547');}else{rect(1,-2,2.5,6,'#28382e');rect(-1.6,-10,3.2,7,'#8c7952');}line(-1,-12,-4,9,'#aaa283',.65);line(-1,-10,-1,1,'#8c9b80',.55);ctx.restore();}
 if(false){ // No generic NATO/Warsaw camouflage on 1973 regular infantry.
  for(const [a,b]of [[-5,-7],[2,-5],[-4,-1],[3,3]]){shape([[a,b],[a+2,b-.5],[a+3,b+1],[a+1,b+2]],kind==='nato'?'#465e42':'#636e47',null);}
  shape([[6,6],[9,6],[10,12],[7,13],[6,11]],'#53684a');line(7,7,8,11,'#a4b08b',.6);
  line(-7,-8,-7,4,'#c0b68e',.8);line(6,-8,6,4,'#c0b68e',.8);
 }
 ctx.restore();}

 soldier(x,y,scale,kind);
}


// Reference-driven silhouettes: two soldiers in a timber trench, one field observer.
function drawMiddleEastReferenceRole(ctx,cx,cy,size,u){
 if(!['trench','recon'].includes(u.type))return false;
 const nation=getMiddleEastModelNation(u),west=nation==='israel',ink='#26382d',cloth=west?'#8a8a60':'#999168',hi=west?'#d1c49b':'#dbcca4';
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
  drawMiddleEastDetailedFigure(ctx,10,-5,.86,getMiddleEastModelNation(u));
  drawMiddleEastDetailedFigure(ctx,-8,4,1.03,getMiddleEastModelNation(u));
  // The parapet occludes the lower bodies: soldiers actually stand inside the trench.
  p([[-28,15],[-14,12],[-3,17],[13,12],[28,16],[27,29],[-27,29]],g(0,12,0,30,['#d2b985','#ac8d5e','#78613e']));
  for(let i=0;i<7;i++){const x=-26+i*8;l(x,20,x+4,19,'#ccb38a',.6);r(x+2,24+(i%2),2,1,'#493e2d');}
  for(const x of [-23,18]){r(x,3,4,23,g(x,0,x+4,0,['#665038','#c0a37a','#806345']));l(x+1,4,x+1,24,'#dec298',.6);for(const y of [8,21])e(x+2,y,.7,.7,'#493e2e');}
  // Stable per-unit variety: three firing positions, always with a mounted MG.
  const variant=getMiddleEastTrenchVariant(u),gunX=[-9,1,10][variant];
  ctx.save();ctx.translate(gunX,10);ctx.rotate([-.16,.06,.2][variant]);
  // FN MAG-style western gun / PK-type eastern gun: stock, receiver and barrel.
  p([[-16,2],[-8,2],[-5,4],[-7,7],[-16,7]],west?'#786543':'#805f3e');
  r(-8,1,17,5,ink);r(-7,1.5,15,3.5,west?'#566252':'#4f5945');
  r(8,2,18,1.9,'#34463a');l(9,2,25,2,'#a8b095',.6);r(25,1,3,3,ink);
  l(16,4,11,13,ink,1.4);l(16,4,21,13,ink,1.4);l(11,13,21,13,'#6e785e',.65);
  r(-1,-2,6,3,ink);l(1,-2,3,-3,'#9aa181',.6);r(-3,5,3,4,ink);
  r(-9,9,8,5,west?'#68704d':'#7d7951');l(-8,10,-2,10,hi,.6);
  for(let i=0;i<6;i++){l(-3+i,7,-4+i,9,'#bfab6d',1);l(-3+i,7,-3+i,8,'#535b3e',.35);}
  ctx.restore();
 }else{
  e(0,27,18,4,'#0a201955');
  // One observer, asymmetrical stance and a shaded field jacket.
  for(const [x,shift]of [[-8,-2],[1,3]]){p([[x,5],[x+7,5],[x+6+shift,19],[x+5+shift,27],[x+shift,27],[x-1,17]],g(x,0,x+8,0,[ink,'#7c7a62','#a5a18a','#515b48']));l(x+2,11,x+2+shift,23,hi,.7);p([[x+shift-1,25],[x+shift+6,25],[x+shift+7,29],[x+shift-3,29]],'#28372c');l(x+shift-1,27,x+shift+5,27,'#74816c',.6);}
  p([[-8,-14],[2,-17],[9,-11],[10,5],[6,10],[-10,8],[-13,-2]],g(-12,0,11,0,['#494d36',cloth,hi,cloth,'#626446']));
  // Plain period field clothing; national identity comes from helmet and kit.
  r(-10,6,19,2,'#3e4533');r(-2,6,3,2,'#b5ad83');r(-1.5,6.5,2,1,'#4e563e');
  for(const x of [-11,4]){p([[x,3],[x+6,3],[x+6,11],[x,10]],'#596447');l(x+.5,4,x+5.5,4,hi,.6);r(x+2,5,1,2,'#a4a67b');}
  p([[-5,-24],[2,-26],[7,-22],[8,-15],[3,-11],[-3,-14]],g(-5,0,8,0,['#927958','#d3b88d','#b49c73']));
  // Field scarf and faction-specific helmet, with no aviator goggles.
  p([[-7,-17],[2,-15],[7,-17],[8,-12],[1,-8],[-7,-12]],g(-7,0,8,0,['#35463b','#859080','#465a49']));l(-6,-13,1,-10,'#acb49b',.6);l(-5,-15,3,-13,'#293d30',.6);
  p(west?[[-8,-24],[-7,-28],[-3,-31],[3,-30],[7,-27],[8,-23],[3,-22],[-5,-22]]:[[-8,-25],[-6,-29],[-2,-31],[4,-29],[7,-25],[7,-22],[-6,-22]],g(-7,-30,8,-22,west?['#293e30','#819278','#4b664c']:['#48543b','#a0a27c','#667348']));l(-6,-23,7,-23,hi,.8);
  if(west){for(const [x,y]of [[-5,-28],[1,-27],[-2,-24]])l(x,y,x+3,y+1,'#3e573e',1.1);}else{l(-4,-29,3,-27,'#c1bf97',.5);l(4,-23,3,-16,'#847858',.7);}
  // Bent elbows and two hands support compact binoculars at eye level.
  for(const [points,shade]of [[[[ -10,-11],[-16,-17],[-12,-21],[-7,-17],[2,-24],[5,-21],[-4,-9]],cloth],[[[6,-11],[12,-12],[15,-21],[11,-24],[8,-20],[7,-16]],'#566d51']]){p(points,g(-12,0,14,0,[ink,shade,hi,shade]));}
  l(-13,-17,-8,-12,hi,.7);l(11,-18,10,-14,hi,.7);
  for(const [y,length]of [[-25,12],[-20.5,11]]){
   p([[5,y-1.8],[5+length,y-2.4],[6+length,y+1.6],[5,y+1.8]],g(0,y-2.4,0,y+2,west?['#81917b','#3a5140','#233c30']:['#9a9e71','#626d45','#394a30']));
   e(6+length,y-.2,1.3,2,ink);e(6.4+length,y-.2,.8,1.35,'#527c78');l(7,y-1,13,y-1,hi,.45);
  }
  r(8,-24,2,4,ink);e(9,-22,1.2,1.2,hi);e(7,-24,2,1.6,'#c9af86');e(13,-20,2,1.7,'#d5bb91');for(const x of [6,8,12,14])l(x,-22,x+.4,-20,'#947b5b',.45);
  l(7,-19,1,-8,'#b6aa80',.7);l(14,-19,8,-7,'#b6aa80',.7);
  // Slung rifle and radio remain secondary to the clear observation silhouette.
  l(-12,-11,-16,18,ink,1.6);r(-18,13,3,9,west?'#405744':'#8c6e45');l(-14,-5,-7,10,'#c0ae82',1);r(-15,-5,5,12,west?'#415b40':'#6c724d');l(-14,-4,-11,-4,hi,.6);l(-13,-5,-15,-25,ink,.6);
  if(west){r(-9,-6,3,1,'#9cae8e');r(-8,-5,1,2,'#899b7d');}else{p([[-8,-6],[-4,-6],[-4,0],[-6,2],[-8,0]],'#8b855a');l(-7,-5,-5,-5,hi,.6);}
 }
 ctx.restore();return true;
}

