// Shared detailed figure construction, preserved from the original Weser artwork.
function drawRhineDetailedFigure(ctx,x,y,scale,kind){
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const ellipse=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.fillStyle=c;ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
 const line=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const poly=(points,c)=>{ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();};
 function soldier(x,y,scale,kind){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 const police=kind==='police',ddr=kind==='ddr',civil=kind==='civil',ink='#24332c',cloth=police?'#365848':ddr?'#828478':civil?(x>0?'#637568':'#8a7962'):kind==='warsaw'?'#7d8057':'#5d7659',lit=police?'#708976':ddr?'#adae98':civil?'#b4aa8a':kind==='warsaw'?'#b8b68c':'#a8b99a';
 const gradient=(x1,y1,x2,y2,colors)=>{const g=ctx.createLinearGradient(x1,y1,x2,y2);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;};
 const shape=(points,fill,stroke=ink,width=.5)=>{poly(points,fill);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}};
 const leg=ddr?'#73796a':police?'#3b5544':'#5b6653';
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
 else if(!civil){shape([[-7,-20],[-6,-24],[-3,-26],[3,-26],[6,-24],[7,-19],[3,-18],[-5,-18]],gradient(-6,-25,7,-18,['#a4aa8c','#79836b','#4b5d48']));line(-6,-20,5,-20,'#b4bba0',.65);line(-4,-18,-3,-14,'#827658',.65);line(4,-18,3,-14,'#827658',.65);if(kind==='nato'){for(const [a,b]of [[-4,-23],[1,-22],[-2,-20]])line(a,b,a+2,b+1,'#425b40',1);}}
 else if(x>0){shape([[-6,-22],[-4,-25],[3,-25],[6,-22],[5,-20],[-6,-20]],'#5b6d55');line(-7,-20,7,-20,'#a7aa81',1);}
 else{shape([[-5,-23],[-3,-25],[4,-24],[6,-21],[-6,-21]],'#77674e');line(-6,-21,7,-21,'#b5a27b',.8);}
 // Belt, buckles, load-bearing straps, canvas pouches and canteen.
 rect(-7,5,14,2,police?'#242f28':'#655e46');rect(-1,5,2.5,2,'#b5b293');rect(-.5,5.5,1.5,1,'#555c47');
 if(!police){line(-5,-10,3,5,'#3a4837',2.2);line(-5.3,-10,2.7,5,'#b0ac87',1);ellipse(-8,8,2,3,'#536148');line(-8,6,-8,9,'#9fa782',.5);}
 
 if(civil){rect(-9,-6,3.4,4.5,'#d3bc75');line(-8.4,-5.5,-8.4,-2,'#f0dd9f',.5);}
 if(ddr){rect(-8,-9,2.4,.75,'#292a25');rect(-8,-8.25,2.4,.75,'#945345');rect(-8,-7.5,2.4,.75,'#bda363');}
 // Recognizable straight rifle: stock, receiver, magazine, front sight and sling.
 if(kind!=='crew'){ctx.save();ctx.translate(1,0);ctx.rotate(.38);shape([[-2,12],[1,12],[2,4],[1,1],[-2,1]],police?'#334439':'#866c4a');rect(-1.8,-11,3.6,13,'#28372e');rect(-1,-23,2,13,'#3d4b3d');rect(-.45,-29,.9,7,'#b1b7a0');rect(-1,-29,2,1,'#2b382e');rect(1,-2,2.5,5,'#28382e');line(-1,-12,-4,9,'#aaa283',.65);line(-1,-10,-1,1,'#8c9b80',.55);ctx.restore();}
 if(kind==='nato'||kind==='warsaw'){
  for(const [a,b]of [[-5,-7],[2,-5],[-4,-1],[3,3]]){shape([[a,b],[a+2,b-.5],[a+3,b+1],[a+1,b+2]],kind==='nato'?'#465e42':'#636e47',null);}
  shape([[6,6],[9,6],[10,12],[7,13],[6,11]],'#53684a');line(7,7,8,11,'#a4b08b',.6);
  line(-7,-8,-7,4,'#c0b68e',.8);line(6,-8,6,4,'#c0b68e',.8);
 }
 ctx.restore();}

 soldier(x,y,scale,kind);
}

