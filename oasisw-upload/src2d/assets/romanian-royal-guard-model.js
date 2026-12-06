// User-requested royal guard appearance; existing Cold War unit stats remain unchanged.
function drawRomanianRoyalGuard(ctx,cx,cy,size,facing='up'){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/26,size/26);if(facing==='down')ctx.rotate(Math.PI);
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const poly=(p,c)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#3b4132';ctx.lineWidth=.6;ctx.stroke();};
 const tunic=ctx.createLinearGradient(-7,0,7,0);tunic.addColorStop(0,'#6b7259');tunic.addColorStop(.45,'#b0ad85');tunic.addColorStop(1,'#7c8263');
 const helmet=ctx.createLinearGradient(-7,0,7,0);helmet.addColorStop(0,'#72775b');helmet.addColorStop(.4,'#e0d9ad');helmet.addColorStop(.65,'#adae83');helmet.addColorStop(1,'#596b50');
 function guard(x,y,k){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  oval(0,28,12,2.7,'#071c1955');
  rect(-5,10,4.2,14,'#555e49');rect(.8,10,4.2,14,'#555e49');line(-3,12,-3,23,'#a1a17d',.6);line(3,12,3,23,'#a1a17d',.6);
  rect(-5.7,21,5,6,'#26372e');rect(.7,21,5,6,'#26372e');rect(-7,26,6.3,2,'#26372e');rect(.7,26,6.3,2,'#26372e');line(-6,27,-1,27,'#87917d',.5);line(1,27,6,27,'#87917d',.5);
  // Slim rectangular tunic, square hem and two separate arms.
  rect(-7,-9,14,23,tunic);rect(-6.6,4,5,5,'#8c9671');rect(1.6,4,5,5,'#8c9671');line(-6,5,-2,5,'#cbd0a0',.5);line(2,5,6,5,'#cbd0a0',.5);line(0,-5,0,13,'#656b4e',.6);
  rect(-6,-10,12,3,'#485e48');rect(-5.4,-9.8,1.8,2.6,'#bba657');rect(3.6,-9.8,1.8,2.6,'#bba657');
  rect(-8.3,-9,4,2,'#c5b268');rect(4.3,-9,4,2,'#c5b268');line(-7.5,-8.8,-5,-8.8,'#eee0a4',.5);line(5,-8.8,7.5,-8.8,'#eee0a4',.5);
  for(const yy of [-4,0,4,8,12])oval(.6,yy,.65,.65,'#ddcf91');
  line(-7,-6,-9,8,'#8d9671',3.2);line(7,-6,9,8,'#8d9671',3.2);rect(-10,7,3.2,3,'#53644d');rect(6.8,7,3.2,3,'#53644d');oval(-8.8,11,1.5,2.2,'#d4c9a7');oval(8.8,11,1.5,2.2,'#d4c9a7');
  rect(-7,9,14,2.2,'#443e2b');rect(-1.9,8.8,3.8,2.6,'#d1c07f');line(2,9,8,16,'#c6b67c',.6);oval(5,14,3,3,'#c3b179');oval(5,14,2.2,2.2,'#8a8964');
  rect(-6.2,-19,12.4,9,'#c8b28a');poly([[-6,-13],[-3,-9],[3,-9],[6,-13]],'#c8b28a');line(-3.6,-15,-1.3,-15,'#535d45',.5);line(1.3,-15,3.6,-15,'#535d45',.5);line(0,-14,-.6,-11.5,'#8f8562',.5);line(-1.8,-10.5,1.8,-10.5,'#725e46',.5);
  // Bright metal crested helmet, inspired by the supplied reference rather than a modern steel helmet.
  ctx.fillStyle=helmet;ctx.beginPath();ctx.moveTo(-7,-18);ctx.quadraticCurveTo(-8,-28,0,-29);ctx.quadraticCurveTo(8,-28,7,-18);ctx.closePath();ctx.fill();
  poly([[-8,-19],[8,-19],[10,-17],[4,-16],[-4,-16],[-10,-17]],'#b4b68b');line(-6,-22,-3,-26,'#f1e4b3',.7);line(-5,-18,-3,-10,'#b8a66b',.9);line(5,-18,3,-10,'#b8a66b',.9);
  poly([[-1.8,-28],[0,-34],[1.8,-28]],'#c7b276');oval(0,-30,1.5,1,'#e0c88b');
  ctx.fillStyle='#4b5140';ctx.beginPath();ctx.moveTo(0,-32);ctx.quadraticCurveTo(-2,-39,4,-45);ctx.quadraticCurveTo(9,-49,7,-51);ctx.quadraticCurveTo(13,-43,6,-38);ctx.lineTo(2,-32);ctx.closePath();ctx.fill();line(1,-33,7,-46,'#aaa17b',.7);for(let i=0;i<4;i++)line(2+i*.8,-35-i*2,5+i*.8,-37-i*2,'#888b68',.6);
  // Long upright rifle with a slim bayonet, held beside the right hand.
  rect(9.1,-15,1.8,35,'#3a4434');rect(9,10,2.6,12,'#846342');rect(9,-1,2.2,9,'#a18455');line(10,-15,10,-29,'#bcc4a8',.85);line(10,-28,11,-32,'#e0dcc1',.6);line(8,5,11,5,'#d1bd8c',.6);
  rect(-6.5,-4,1,2.6,'#375d86');rect(-5.5,-4,1,2.6,'#dbc25f');rect(-4.5,-4,1,2.6,'#a04d42');ctx.restore();
 }
 guard(-14,4,.7);guard(14,4,.7);guard(0,3,1);ctx.restore();
}
const romanianRoyalOriginalDraw=drawWarsawAddedUnit;
drawWarsawAddedUnit=function(ctx,cx,cy,size,facing,type){return type==='wp_ro_guard'?drawRomanianRoyalGuard(ctx,cx,cy,size,facing):romanianRoyalOriginalDraw(ctx,cx,cy,size,facing,type);};
UNITS.wp_ro_guard.description='사용자가 제공한 왕실 근위대 복장 사진을 참고한 가상 외형. 깃 달린 금속 투구·단정한 제복·직사각형 몸통·의장 소총. 냉전기 실제 왕실 부대라는 뜻은 아니며 기존 능력치를 유지합니다.';
