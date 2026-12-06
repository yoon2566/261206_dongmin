// D-30: shared Canvas model for the battlefield, encyclopedia and design review.
function drawSovietD30(ctx,cx,cy,size,facing='up'){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/28,size/28);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const dark='#253b2c',light='#bec399',base='#78895b';
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const poly=(points,c)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.8;ctx.stroke();};
 const metal=ctx.createLinearGradient(-10,0,10,0);metal.addColorStop(0,'#3c563a');metal.addColorStop(.38,'#b2bc8c');metal.addColorStop(1,'#5a7049');
 oval(2,9,30,26,'#071f1955');
 // Three equally separated trails; the forward trail is distinct from the two rear ones.
 for(const [x,y] of [[0,-29],[-25,19],[25,19]]){
  const dx=x*.22,dy=y*.22;
  line(dx,dy,x,y,dark,5.8);line(dx-.4,dy,x-.4,y,base,3.7);line(dx-1,dy,x-1,y,light,.7);
  poly([[x-4,y-1],[x+4,y-1],[x+4,y+3],[x-4,y+3]],'#536c46');
 }
 oval(0,3,9,8,dark);oval(0,2,7.7,6.6,metal);oval(0,2,3,3,'#3c5539');
 line(-16,5,16,5,'#465d40',3);
 for(const x of [-17,17]){
  oval(x,3,5,8,'#182e24');oval(x-.2,2.5,4.1,6.8,'#485a41');oval(x-.3,2,2.8,4.5,base);oval(x-.3,2,1.1,1.8,light);
  for(let y=-3;y<=8;y+=2.5)line(x-3,y,x-1,y+1,'#8d9972',.55);
 }
 // Angled shield, folded side panels, breech, recoil cylinder and sight.
 poly([[-13,-9],[-9,-16],[9,-16],[13,-9],[11,4],[4,5],[4,-1],[-4,-1],[-4,5],[-11,4]],metal);
 poly([[-13,-9],[-9,-16],[-8,1],[-11,4]],'#5b744c');poly([[9,-16],[13,-9],[11,4],[8,1]],'#667d51');
 line(-8,-14,8,-14,light,.7);for(const x of [-9,-5,5,9])oval(x,-10,.65,.65,'#c6cba1');
 rect(-3,-21,6,24,metal);rect(-2.1,-24,4.2,26,'#667d4c');line(-1.3,-23,-1.3,0,light,.85);
 rect(-2,-39,4,22,metal);line(-1.2,-38,-1.2,-18,'#d0d3a9',.7);
 rect(-3.5,-43,7,5,'#71815a');rect(-3,-42,6,1.5,'#1b3025');line(-2.7,-38,2.7,-38,light,.6);
 rect(3,-22,2.7,15,'#acb78c');rect(3.5,-23,1.7,3,'#3d5538');
 rect(-4,-2,8,8,'#5e764a');rect(-2.5,-1,5,3,'#bdc29b');
 oval(-7,3,3.2,3.2,'#c0c49c');oval(-7,3,2.3,2.3,'#4c6845');line(-10,3,-4,3,'#bdc49c',.6);line(-7,0,-7,6,'#bdc49c',.6);
 line(-8,-7,-12,-11,'#aeb993',1.4);rect(-14,-14,4,3,'#263e2c');rect(-13,-13,2,1,'#b2c8af');
 // Two crew, each with a rectangular torso and exactly two arms.
 for(const x of [-25,25]){ctx.save();ctx.translate(x,5);
  line(-1.6,10,-2.8,18,'#384d34',2.3);line(1.6,10,2.8,18,'#384d34',2.3);rect(-4,0,8,11,metal);rect(-3,1,2,7,'#aaa982');
  line(-4,2,-6,6,base,2.4);line(-6,6,-3,8,'#c4af86',1.8);line(4,2,6,6,base,2.4);line(6,6,3,8,'#c4af86',1.8);
  oval(0,-2,2.7,3.2,'#c2ab83');oval(0,-4.5,4,2.8,base);line(-3,-5,2,-6,'#b8bf91',.7);rect(-3,17,2.8,2,'#293e2d');rect(1,17,2.8,2,'#293e2d');ctx.restore();
 }
 rect(15,-23,13,8,'#6b7250');rect(16,-22,11,1.3,'#bbc197');line(19,-22,19,-16,'#344e34',1);line(25,-22,25,-16,'#344e34',1);
 for(const x of [17,21,25]){rect(x,-11,1.8,6,'#c6b280');poly([[x,-11],[x+.9,-14],[x+1.8,-11]],'#7b895b');}
 ctx.restore();
}
if(typeof drawUpgradedArtillery==='function'){
 const sovietD30OriginalArtillery=drawUpgradedArtillery;
 drawUpgradedArtillery=function(ctx,cx,cy,size,facing,unit){return unit.type==='wp_su_d30'?drawSovietD30(ctx,cx,cy,size,facing):sovietD30OriginalArtillery(ctx,cx,cy,size,facing,unit);};
}
