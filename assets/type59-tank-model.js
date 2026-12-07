// Type 59 tank top-down model, shared by the Chinese Civil War, Korean War and Vietnam War campaigns.
function drawType59TankModel(ctx,cx,cy,size,facing,type){
 const w=16,l=25;
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const box=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,a,b);};
 const line=(x,y,a,b,c,k=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=k;ctx.stroke();};
 const oval=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const shape=(points,c)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#263b30';ctx.lineWidth=.8;ctx.stroke();};
 oval(1,6,26,29,'#0006');
 for(const x of [-w,w]){box(x-4,-l,8,l*2,'#1f2926');for(let y=-l+1;y<l;y+=3){box(x-3,y,6,1,'#8e957f');box(x-2,y+1,4,1,'#485649');}for(let y=-l+5;y<l;y+=9){oval(x,y,2.8,3.3,'#5f7054');oval(x,y,1,1.3,'#acaf8d');}}
 const hull=ctx.createLinearGradient(-15,0,15,0);hull.addColorStop(0,'#45583b');hull.addColorStop(.45,'#9ca66b');hull.addColorStop(1,'#5c6b45');
 shape([[-13,-24],[13,-24],[15,-17],[14,24],[-14,24],[-15,-17]],hull);
 box(-14,-19,3,41,'#5c714b');box(11,-19,3,41,'#5c714b');line(-12,-17,-12,19,'#b2b88a',.8);line(12,-17,12,19,'#b2b88a',.8);
 box(-10,13,20,9,'#344b37');for(let y=14;y<22;y+=1.8)line(-9,y,9,y,'#8c9b6c',.7);
 box(-10,-22,8,6,'#8d9e69');line(-9,-21,-3,-21,'#bec395',1);box(-8,-18,5,1,'#243e32');
 for(const x of [-10,10]){oval(x,-21,2,2,'#c9c7a0');oval(x,-21,1,1,'#d9dbbe');}
  // Low cast turret, separate commander's cupola and loader's hatch.
  oval(0,-1,13.4,14,'#293f30');const turret=ctx.createRadialGradient(-4,-7,1,0,-1,15);turret.addColorStop(0,'#adb98a');turret.addColorStop(.55,'#7e925e');turret.addColorStop(1,'#425c3e');oval(-.3,-2,12.5,12.8,turret);
  line(-9,-10,-5,-13,'#c3caa0',.8);line(-10,4,-7,8,'#526d45',.7);line(8,6,5,9,'#526d45',.7);
  // Long slim cannon without a muzzle brake; mantlet and recoil sleeve remain distinct.
  shape([[-5,-12],[3,-12],[4,-6],[-5,-6]],'#71865b');box(-3,-39,3.8,29,'#465f42');line(-2.3,-38,-2.3,-12,'#c1c9a0',.65);box(-3.6,-20,5,4,'#87966b');box(-3,-41,3.8,2,'#263e30');box(-2.4,-40.5,2.6,.6,'#13271d');
  oval(-6,.5,4.4,4.8,'#344b34');oval(-6,0,3.5,3.8,'#98aa77');line(-8,-2,-4,2,'#cbd0a5',.65);box(-8,-4,4,1,'#284c46');line(-8,2,-4,2,'#566d48',.6);
  oval(6,2,4.1,4.4,'#304932');oval(6,1.5,3.2,3.3,'#a5b27c');box(4,-2,4,1.2,'#284b40');line(6,-1,7,-17,'#263d2e',1.7);box(5,-7,4,5,'#62764f');box(8,-6,3,4,'#8d9364');
  box(5,-12,6,4,'#3e5740');box(6,-11,4,1,'#b5c2a0');line(-11,9,-11,23,'#596f49',2.5);line(-10,9,-10,22,'#bcc18d',.6);
  // Glacis spare tracks, fender tool boxes and rear external fuel drums.
  for(let x=-4;x<9;x+=3){box(x,-22,2.6,4,'#43533c');line(x,-21,x+2,-21,'#a7af87',.6);}
  for(const x of [-14,11]){box(x,10,3,9,'#6a7c50');line(x+.5,11,x+2,11,'#b5bd8c',.6);}
  for(const x of [-9,5]){box(x,24,5,7,'#5b7049');oval(x+2.5,24,2.5,1.1,'#a4af80');line(x+1,25,x+1,30,'#aab58a',.6);line(x,27,x+5,27,'#354f36',.8);}
  line(10,8,14,29,'#344d34',.55);ctx.fillStyle='#a65749';ctx.font='6px sans-serif';ctx.textAlign='center';ctx.fillText('★',0,7);
 for(const x of [-10,10])for(const y of [-13,12,22])oval(x,y,.7,.7,'#d0cd9e');
 box(-8,23,16,2,'#4b6042');box(-6,22,3,2,'#b2784d');box(4,22,3,2,'#b2784d');ctx.restore();
}
const type59TankPrevious=draw1950sCampaignTank;
draw1950sCampaignTank=function(ctx,cx,cy,size,facing,type){return type==='type59'?drawType59TankModel(ctx,cx,cy,size,facing,type):type59TankPrevious(ctx,cx,cy,size,facing,type);};
