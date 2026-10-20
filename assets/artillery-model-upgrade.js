// Canvas-native artillery models shared by battlefield and encyclopedia previews.
function drawUpgradedArtillery(ctx,cx,cy,size,facing,unit){
 const type=unit.type,faction=getFactionKeyForOwner(unit.owner),east=faction==='soviet';
 const model=type==='m270'?'mlrs':type==='bm27'?'uragan':type==='aux_cs_dana'?'dana':/m109|gvozdika|aux_pl_2s1/.test(type)?'spg':type==='mortargun'?'mortar':/aa_gun|nva_bofors/.test(type)?'aa':'towed';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/23,size/23);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const dark='#26362b',base=east?'#6d8054':'#788773',light=east?'#b2b787':'#b8c3a8',metal='#abb5a4';
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
 const poly=(points,c)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.7;ctx.stroke();};
 const steel=ctx.createLinearGradient(-8,0,8,0);steel.addColorStop(0,dark);steel.addColorStop(.45,light);steel.addColorStop(1,base);
 function wheel(x,y,r=6){oval(x+1,y+1,r,r*1.3,'#13231c');oval(x,y,r-1,r*1.22,'#394638');oval(x,y,r*.6,r*.7,base);oval(x,y,1.5,1.7,metal);for(let a=0;a<6;a++){const v=a*Math.PI/3;line(x+Math.cos(v)*2,y+Math.sin(v)*2,x+Math.cos(v)*(r-2),y+Math.sin(v)*(r-2),light,.6);}}
 function rivets(x,y,w){for(let i=x;i<=x+w;i+=4)oval(i,y,.65,.65,light);}
 function tracks(){for(const x of [-19,13]){rect(x,-24,6,49,dark);for(let y=-22;y<25;y+=3){rect(x+.6,y,4.8,1.5,'#8e9780');line(x+1,y,x+5,y,'#c0c4aa',.4);}for(let y=-18;y<22;y+=8)oval(x+3,y,1.8,3,'#465d46');}}
 function barrel(x,y,length,width){rect(x-width/2,y-length,width,length,steel);line(x-width/2+.6,y-length+1,x-width/2+.6,y-2,light,.7);rect(x-width/2-.6,y-length-2,width+1.2,3,dark);rect(x-width/2+.4,y-length-1,width-.8,.7,'#080f0c');rect(x-width/2-1,y-7,width+2,4,base);}
 function crew(x,y){ctx.save();ctx.translate(x,y);rect(-2.8,1,2.2,6,dark);rect(.8,1,2.2,6,dark);rect(-4,-7,8,10,steel);line(-4,-5,-6,-1,base,2);line(-6,-1,-3,0,'#c2ae88',1.8);line(4,-5,6,-2,base,2);line(6,-2,3,0,'#c2ae88',1.8);oval(0,-9,2.5,2.8,'#c4ae87');oval(0,-11,3.4,2.3,base);line(-3,-10,3,-10,light,.6);rect(-3,-2,2,3,'#a5a575');rect(1,-2,2,3,'#a5a575');ctx.restore();}
 oval(2,6,25,27,'#0004');
 if(['mlrs','uragan','dana','spg'].includes(model)){
  const truck=model==='uragan'||model==='dana';
  if(truck){for(const x of [-21,15])for(const y of [-20,-9,9,20]){rect(x,y-3,6,8,dark);line(x+1,y-1,x+5,y-1,'#84957a');oval(x+3,y+1,1.7,2.5,'#718363');}}
  else tracks();
  poly([[-12,-26],[12,-26],[15,-18],[15,22],[10,27],[-10,27],[-15,22],[-15,-18]],steel);
  rect(-10,-23,20,11,base);rect(-9,-22,7,6,'#254343');rect(2,-22,7,6,'#254343');line(-9,-20,-3,-22,'#92b3ad',.7);line(3,-20,9,-22,'#92b3ad',.7);
  if(model==='mlrs'||model==='uragan'){
   rect(-12,-6,24,30,dark);rect(-11,-8,22,28,steel);line(-11,4,11,4,dark,1.6);
   const cols=model==='mlrs'?6:4,rows=model==='mlrs'?2:4;
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const px=-9+x*18/(cols-1),py=-5+y*9/(rows-1);oval(px,py,model==='mlrs'?1.35:1.8,2.1,'#16281f');oval(px-.3,py-.4,.6,.9,'#687b61');}
   rect(-9,8,18,11,base);for(let x=-8;x<=8;x+=4)line(x,9,x,18,light,.65);rivets(-10,21,20);
  }else{
   const wide=type==='m109'||model==='dana';
   if(model==='dana'){
    // DANA has a forward driving cabin and a broad two-part gun turret on its eight-wheel chassis.
    rect(-14,-5,11,22,steel);rect(3,-5,11,22,steel);rect(-2,-3,4,22,dark);rect(-11,2,5,10,base);rect(6,2,5,10,base);line(-13,13,-5,13,light);line(5,13,13,13,light);
   }else if(type==='m109'){
    poly([[-12,-5],[-10,-13],[10,-13],[13,-5],[13,14],[-12,14]],steel);rect(-9,-8,18,19,base);rect(-15,2,4,10,'#4d624b');rect(11,2,4,10,'#4d624b');line(-7,7,7,7,light,.6);
   }else{
    oval(0,3,10,12,dark);oval(-.5,1.8,9.3,10.8,steel);poly([[-8,2],[-4,-7],[7,-5],[8,6],[1,11]],base);line(-8,4,-5,10,light,.6);
   }
   barrel(0,-7,wide?31:35,wide?5:4);
   oval(6,4,4,4,dark);oval(5.5,3.5,3.2,3.2,light);line(-7,1,-7,8,metal,.8);rivets(-8,10,16);
   rect(-12,14,24,7,'#40533e');for(let x=-10;x<11;x+=3)line(x,15,x,20,light,.6);
  }
  rect(-12,24,5,2,'#b0a16d');rect(7,24,5,2,'#b0a16d');line(12,8,15,30,dark,.65);
 }else if(model==='mortar'){
  oval(0,8,11,7,dark);oval(0,7,9,5,base);for(const x of [-7,7]){line(0,-2,x,13,dark,2);line(.6,-2,x+.6,12,light,.7);}barrel(0,5,28,5);rect(-4,-5,8,3,base);line(-7,-4,-7,-12,metal);oval(-7,-12,1.5,1.5,dark);
  crew(-17,8);crew(17,12);rect(9,-17,9,6,'#8d8762');rivets(10,-15,6);
 }else{
  const aa=model==='aa',triple=east&&!aa&&type!=='aux_uk_l118';
  wheel(-14,7,6);wheel(14,7,6);line(-14,7,14,7,metal,2);
  if(aa){for(const x of [-16,16]){line(0,7,x,23,base,3);rect(x-3,22,6,2,dark);}line(-19,0,19,0,base,3);}
  else{for(const x of [-14,14]){line(x/2,8,x,25,dark,4);line(x/2,8,x,24,light,1.4);rect(x-3,24,6,3,base);}if(triple)line(0,7,0,27,base,3);}
  poly([[-11,0],[-9,-10],[9,-10],[12,0],[9,9],[-9,9]],steel);rivets(-8,-8,16);line(-8,1,8,1,dark,.8);
  barrel(0,5,aa?34:type==='aux_uk_l118'?34:40,aa?3.5:5);rect(3,-7,3,13,metal);line(5,-10,9,-14,dark,1.2);oval(9,-14,2,2,dark);oval(-6,4,3.2,3.2,metal);oval(-6,4,1.5,1.5,dark);
  if(aa){oval(0,6,8,8,'#0003');line(-7,-2,-13,-8,metal);oval(-13,-8,4,4,metal);oval(-13,-8,2.8,2.8,base);crew(-21,15);crew(21,17);}
  else{crew(-23,16);crew(23,17);rect(13,-16,10,6,'#97845d');rect(14,-15,8,1,light);for(let x=14;x<23;x+=3)line(x,-8,x,-3,'#c5b780',1.5);}
 }
 // Recoil rails, adjustment wheels and ammunition stay separate from the silhouette.
 if(['spg','dana','towed'].includes(model)){
  for(const x of [-4,4]){line(x,-10,x,-24,metal,1.4);line(x-.4,-11,x-.4,-23,light,.5);}
  oval(-8,5,3,3,dark);oval(-8,5,2.1,2.1,base);line(-10,5,-6,5,metal,.6);line(-8,3,-8,7,metal,.6);
  rect(7,12,4,5,'#4e654c');line(7,14,11,14,light,.6);
 }else if(['mlrs','uragan'].includes(model)){
  for(const x of [-13,13]){line(x,0,x,18,metal,.8);rect(x-1,12,2,5,light);}line(-8,22,8,22,metal,.7);
 }else if(model==='mortar'){
  line(3,-14,10,-4,metal,1);rect(8,-5,3,3,base);for(let x=-9;x<=6;x+=5){rect(x,18,3,7,'#91835e');rect(x,18,3,1,'#d2bd7e');}
 }
 // Deliberate sparse wear: bright edges and a few small paint chips.
 for(const [x,y] of [[-8,-5],[6,8],[-5,13]]){line(x,y,x+2,y+.6,light,.6);line(x+.5,y+1,x+1.5,y+1,dark,.6);}
 ctx.restore();
}
