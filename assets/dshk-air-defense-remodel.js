// DShK AA team based on the supplied raised-barrel/ring-sight reference. No image sprites or stat changes.
(function(){
 const previous=drawPreciseFieldArtillery;
 drawPreciseFieldArtillery=function(ctx,cx,cy,size,facing,u){if(fieldArtilleryProfile(u)!=='dshk')return previous(ctx,cx,cy,size,facing,u);drawDShKReferenceTeam(ctx,cx,cy,size,facing,u);return true;};
})();
function drawDShKReferenceTeam(ctx,cx,cy,size,facing,u){
 const desert=gameMode==='campaign'&&['soviet_afghan','middle_east_1973'].includes(campaignId),cloth=desert?'#9c9470':'#82946b',hi=desert?'#d0c39a':'#bcc9a0',ink='#263e30',steel='#4c624c',gun='#374e3f';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/32,size/32);if(facing==='right')ctx.scale(-1,1);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.8;ctx.stroke();};
 e(1,25,32,10,'#09261b66');
 // Tripod has three independent legs and a central elevation mount.
 for(const [x,y]of [[-23,28],[25,27],[-3,5]]){l(0,11,x,y,ink,4.4);l(0,10,x,y,steel,2.8);l(-.5,9,x-.5,y-1,hi,.6);r(x-3,y,6,1.8,ink);}
 r(-2.8,-3,5.6,18,ink);r(-1.5,-2,3,16,steel);e(0,0,5,5,ink);e(-.7,-.5,3.6,3.6,cloth);l(-4,7,7,4,hi,.8);
 // Rear assistant is drawn behind the receiver.
 function person(x,y,k,gunner){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 r(-4,8,3.3,13,ink);r(.8,8,3.3,13,ink);r(-3.4,9,2.1,10,cloth);r(1.4,9,2.1,10,cloth);r(-5,20,4,3,'#263d2c');r(1,20,4,3,'#263d2c');r(-6,-8,12,17,ink);r(-5.3,-7.4,10.6,15.8,cloth);l(-4,-7,-3,7,hi,.8);l(4,-7,3,7,hi,.8);r(-4,-2,3,4,steel);r(1,-2,3,4,steel);r(-6,6,12,2,'#726749');
 // Two arms connect shoulders to hands; the gunner reaches toward the grips.
 l(-6,-6,gunner?-13:-10,-1,cloth,3.8);l(gunner?-13:-10,-1,gunner?-15:-7,gunner?-6:5,cloth,3);e(gunner?-15:-7,gunner?-6:5,1.5,1.5,'#c4b18a');
 l(6,-6,gunner?0:10,-4,cloth,3.8);l(gunner?0:10,-4,gunner?-8:8,gunner?-10:3,cloth,3);e(gunner?-8:8,gunner?-10:3,1.5,1.5,'#c4b18a');
 p([[-4,-18],[4,-18],[4,-11],[1,-7],[-3,-9]],'#c2ae87');e(0,-20,6,4.3,ink);e(-.5,-20.7,5.2,3.6,steel);l(-4,-22,1,-24,hi,.7);l(-5.5,-18,5.5,-18,ink,1);l(-3.5,-16,-2,-16,ink,.6);l(-2,-15,-3,-12,'#8a8062',.5);
 ctx.restore();}
 person(-23,6,.76,false);
 // Long barrel rises leftward. A cylindrical perforated jacket and muzzle remain readable at tile size.
 p([[-6,-8],[1,-14],[16,-4],[12,4],[-2,1]],gun);p([[-5,-8],[1,-12],[15,-4],[11,-1]],steel);
 l(-2,-8,-29,-33,ink,5);l(-2,-9,-29,-34,steel,3.1);l(-2.7,-10,-29.2,-34.5,hi,.7);
 for(let i=0;i<7;i++){const x=-7-i*2.7,y=-14-i*2.4;e(x,y,.8,.65,ink);}
 p([[-32,-37],[-27,-36],[-25,-32],[-28,-30],[-33,-34]],ink);l(-32,-36,-29,-33,hi,.7);
 r(-4,-5,10,5,ink);l(-3,-4,4,-2,hi,.6);l(10,-2,19,3,ink,2);l(16,0,15,6,ink,2);r(12,-7,2,6,steel);
 // Two-hand rear grips and the side-mounted ammunition box/belt.
 l(15,1,21,-1,ink,2);l(20,-2,20,4,steel,2);l(13,3,18,6,ink,2);
 p([[-8,0],[-18,-4],[-19,5],[-9,9]],'#96885d');l(-17,-2,-10,1,hi,.8);l(-18,5,-10,8,hi,.6);
 for(let i=0;i<6;i++){const x=-15+i*2.4,y=-4+i*.7;r(x,y,1.5,3.6,'#c2ab75');l(x,y,x+1.3,y,hi,.5);}
 // Raised concentric AA ring sight with crosshair and a separate support post.
 l(-7,-13,-6,-31,steel,1.2);l(-6,-31,1,-34,steel,1);
 ctx.strokeStyle=hi;ctx.lineWidth=.8;for(const radius of [2.2,4.4,6.5]){ctx.beginPath();ctx.arc(1,-35,radius,0,Math.PI*2);ctx.stroke();}l(-6.5,-35,8.5,-35,hi,.6);l(1,-42.5,1,-27.5,hi,.6);l(1,-28.5,1,-23,ink,1);
 person(24,10,.98,true);
 // Ready ammunition stays on the ground, clear of the crew silhouettes.
 p([[-12,24],[0,24],[5,28],[-7,28]],'#a39164');p([[-7,28],[5,28],[5,33],[-7,33]],'#6e744c');for(let i=0;i<4;i++)r(-5+i*2.4,28,1.4,4,'#c7b47d');
 ctx.restore();
}
