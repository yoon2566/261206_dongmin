// Two-role gun crew shared by the Bofors and generic towed-howitzer previews.
function drawArtilleryCrewman(ctx,x,y,size,role,ammunition='shell',side=1){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);ctx.scale(side,1);
 const ink='#283b2d',cloth='#687c53',lit='#acb792',shade='#465a3c',skin='#c8ad82';
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.5;ctx.stroke();};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;};
 e(0,19,11,3,'#11251a55');
 // One planted knee and the opposite boot, leaving the breech area open.
 p([[-5,3],[1,4],[2,12],[-5,16],[-12,15],[-12,11],[-5,10]],g(-12,0,2,0,[shade,cloth,lit]));
 p([[1,4],[6,4],[8,12],[13,15],[12,19],[4,19],[1,14]],g(1,0,13,0,[lit,cloth,shade]));
 p([[-12,12],[-8,12],[-8,16],[-15,17],[-16,14]],ink);r(6,17,10,3,ink);l(-8,13,-3,13,lit,.55);l(4,9,6,14,lit,.65);
 // Tailored jacket, breast pockets, canvas belt and a compact pouch.
 p([[-6,-9],[-2,-11],[4,-10],[7,-6],[7,5],[-6,6],[-8,1]],g(-8,0,8,0,[ink,cloth,lit,cloth,shade]));
 p([[-4,-10],[0,-6],[-3,-3],[-5,-7]],lit);p([[3,-9],[0,-6],[2,-3],[5,-7]],cloth);
 for(const x of [-5,2]){r(x,-4,3,4,cloth);l(x,-3.5,x+3,-3.5,lit,.5);e(x+1.5,-2,.3,.3,lit);}
 l(0,-5,0,4,lit,.45);r(-6,4,13,2,'#666346');r(-1,4,2,2,lit);r(-7,2,3,6,shade);l(-6.5,3,-4.5,3,lit,.5);
 l(-5,-8,3,4,'#444f36',1.7);l(-5,-8,3,4,'#b2b08a',.6);
 // Face, ears, neck and a rounded field helmet with chin straps.
 r(-1.5,-12,3,3,'#aa906a');e(-4,-15,.8,1.3,'#b29a74');e(4,-15,.8,1.3,skin);
 p([[-3.5,-19],[3,-19],[4,-15],[2.8,-11],[0,-10],[-3,-12],[-4,-15]],g(-4,0,4,0,['#9b805c',skin,'#e0c99f','#b39a72']));
 l(-2.5,-15,-.8,-15,ink,.55);l(1,-15,2.6,-15,ink,.55);l(.4,-14.7,.8,-12.8,'#997d58',.45);l(-1,-11.9,1.5,-11.9,'#886d50',.4);
 p([[-5,-16],[-5,-19],[-2,-22],[2,-22],[5,-19],[5.5,-16],[1,-15],[-4,-15]],g(-5,-22,5,-16,[lit,cloth,shade]));
 l(-4,-16,4,-16,lit,.55);l(-3.5,-15,-2.5,-11.5,'#7e7757',.5);l(3.5,-15,2.5,-11.5,'#7e7757',.5);
 // Bent arms reach the ammunition or the nearby handwheel, rather than hold rifles.
 if(role==='loader'){
  p([[-6,-7],[-10,-3],[-7,3],[3,1],[3,-2],[-5,-1],[-3,-5]],g(-10,0,3,0,[shade,cloth,lit]));
  p([[5,-7],[10,-4],[12,-1],[8,2],[5,-1],[6,-3],[3,-5]],cloth);
  l(-8,-2,-6,0,lit,.6);e(3,-.5,1.6,1.4,skin);e(9,0,1.6,1.4,'#d5bc93');
  if(ammunition==='clip'){
   r(2,-5,11,2,shade);for(let i=0;i<4;i++){r(3+i*2.7,-10,1.8,8,'#b19f64');p([[3+i*2.7,-10],[3.9+i*2.7,-12],[4.8+i*2.7,-10]],'#909a7f');l(3.3+i*2.7,-9,3.3+i*2.7,-3,'#e0cf97',.4);}
  }else{
   ctx.save();ctx.translate(6,-1);ctx.rotate(-.24);p([[-7,-2],[4,-2],[8,0],[4,2],[-7,2]],'#a99a65');r(-7,-2,5,4,'#b9a56a');l(-6,-1.2,3,-1.2,'#e2d19e',.55);p([[4,-2],[8,0],[4,2]],'#7d8c72');r(-7.5,-2.3,1,4.6,'#81784f');ctx.restore();
  }
 }else{
  p([[-5,-7],[-8,-3],[-5,1],[6,1],[7,-2],[-2,-3],[-2,-5]],g(-8,0,7,0,[shade,cloth,lit]));
  p([[5,-7],[10,-5],[13,0],[10,3],[7,0],[6,-3],[3,-5]],cloth);
  e(6,0,1.7,1.4,skin);e(11,1,1.6,1.4,'#d5bc93');l(-5,-1,1,0,lit,.55);
 }
 ctx.restore();
}
