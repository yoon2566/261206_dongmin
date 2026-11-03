// Restore the supplied classic upright field-gun model. Other artillery classes keep their own profiles.
(function(){
 const previous=drawPreciseFieldArtillery;
 drawPreciseFieldArtillery=function(ctx,cx,cy,size,facing,u){
  const kind=fieldArtilleryProfile(u);
  if(gameMode!=='campaign'||!['howitzer','infantry_gun','heavy_aa','bofors','d30'].includes(kind))return previous(ctx,cx,cy,size,facing,u);
  drawClassicCampaignGun(ctx,cx,cy,size,facing,u,kind);return true;
 };
})();
function drawClassicCampaignGun(ctx,cx,cy,size,facing,u,kind){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/34,size/34);
 const base='#7f8f5e',hi='#bac49a',dark='#3a5238',shade='#536b45',metal='#a9b589';
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.9;ctx.stroke();};
 // Round dark-green ground plate from the original artwork; no rectangular image background.
 e(0,18,34,29,'#09261dcc');
 // Split trails sit behind the shield, wheels and crew.
 l(-2,10,-27,29,dark,6);l(-2,9,-27,28,base,4.4);l(-3,9,-27,27,hi,.9);
 l(3,10,28,29,dark,6);l(3,9,28,28,base,4.4);l(4,9,28,27,hi,.9);
 e(0,11,10,7,base);e(0,9,9,5,shade);l(-23,8,23,8,dark,4);
 // Full-height angular gun shield, with folded side plates.
 p([[-14,-13],[-10,-20],[10,-20],[15,-12],[13,7],[8,12],[-11,11]],base);
 p([[-14,-13],[-18,-7],[-16,8],[-11,11],[-12,-8]],'#657d4f');
 p([[10,-20],[17,-9],[15,6],[11,9],[12,-10]],'#647c4e');
 l(-10,-18,-9,5,hi,1.3);l(-9,-18,-3,-18,hi,.8);l(5,-18,10,-18,hi,.8);
 for(const x of [-7,11])e(x,-13,.85,.85,hi);
 // Wheels in the original frontal three-quarter view.
 for(const x of [-20,20]){e(x,1.5,5.8,9.2,dark);e(x-.5,.7,4.7,7.8,base);e(x-1,.1,3.6,6.1,'#94a173');e(x-1,.2,1.7,3.1,'#bdc89b');l(x-3.8,-4,x-1,-2,hi,.8);l(x-4.1,3,x-1,5,hi,.8);}
 // Recoil housing and the long, straight barrel point upward exactly as in the reference.
 r(-5,-35,10,5,dark);r(-4,-34,8,3,shade);r(-3,-25,6,29,dark);r(-2,-24,4,28,hi);
 const short=kind==='infantry_gun',top=short?-37:-48;
 r(-2.8,top,5.6,-top+2,base);r(-2.1,top+1,1.3,-top-1,hi);r(.8,top+1,1.6,-top-1,'#899866');
 r(-4,top-4,8,5,'#a4b283');r(-3.2,top-3,6.4,1.9,'#233e2c');
 r(-4.5,-3,9,9,dark);r(-3.7,-2.3,7.4,7.8,base);r(-2.7,-1.4,5.3,2.6,hi);
 // Handwheel and ready ammunition rack are separate readable shapes.
 ctx.strokeStyle=hi;ctx.lineWidth=1;ctx.beginPath();ctx.arc(-8,3,3.2,0,Math.PI*2);ctx.stroke();l(-11,3,-5,3,hi,.8);l(-8,0,-8,6,hi,.8);
 r(18,-28,14,2,dark);r(19,-27,12,1,hi);l(22,-27,22,-20,dark,1.3);l(29,-27,29,-20,dark,1.3);
 for(const x of [21,26,31]){r(x-1,-13,2,7,'#c6b184');p([[x-1.4,-13],[x,-17],[x+1.4,-13]],'#526e46');l(x,-15,x,-13,hi,.5);}
 if(['bofors','heavy_aa'].includes(kind)){ctx.strokeStyle=hi;ctx.lineWidth=.7;ctx.beginPath();ctx.arc(8,-25,2.8,0,Math.PI*2);ctx.stroke();l(8,-28,8,-22,hi,.6);}
 // Exactly two crew, with flat rectangular jackets and two independent arms each.
 function crew(x){
  r(x-4,22,3.4,12,dark);r(x+.8,22,3.4,12,dark);r(x-3.4,23,2.2,9,base);r(x+1.4,23,2.2,9,base);
  r(x-4.5,32,4,2.8,'#29442f');r(x+.7,32,4,2.8,'#29442f');
  r(x-5,11,10,14,base);r(x-4.4,11.6,2.8,12,hi);r(x+2,12,2.3,10,'#879668');r(x-4,23,8,1.4,shade);
  l(x-5,13,x-7.6,19,base,4);l(x-7.6,19,x-3.4,22,base,3);l(x+5,13,x+7.6,19,base,4);l(x+7.6,19,x+3.4,22,base,3);
  l(x-7,18,x-5,19,hi,1.8);l(x+7,18,x+5,19,hi,1.8);r(x-4,21,2.2,2.2,'#c9b68c');r(x+2,21,2.2,2.2,'#c9b68c');
  e(x,8,3.5,4.3,'#c6b58c');e(x,3.4,5,3.1,base);l(x-3.8,2.5,x+2.5,1.3,hi,.9);l(x-4.7,4.8,x+4.5,4,shade,.8);
 }
 crew(-30);crew(30);ctx.restore();
}
