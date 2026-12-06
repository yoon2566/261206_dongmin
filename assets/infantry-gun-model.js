// Compact infantry support gun; does not replace campaign mortar models.
function drawInfantrySupportGun(ctx,cx,cy,size,facing='up'){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/27,size/27);
 ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const ink='#26382e',base='#657654',hi='#a9b58b',shade='#46583e',steel='#899582';
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.7;ctx.stroke();};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;};
 e(1,15,24,16,'#10211955');
 // A short box trail and broad rear spade distinguish the compact infantry gun.
 p([[-5,4],[5,4],[8,25],[-8,25]],shade);p([[-3,5],[3,5],[5,24],[-5,24]],g(-5,0,5,0,[shade,base,hi]));
 r(-8,24,16,3,ink);p([[-9,25],[9,25],[11,29],[-11,29]],steel);l(-8,26,8,26,hi,.7);
 for(const y of [13,20]){r(-3,y,6,1,shade);e(-2,y,.4,.4,hi);e(2,y,.4,.4,hi);}e(0,27,2,1.3,ink);e(0,27,1,.65,hi);
 l(-19,6,19,6,ink,5);l(-18,5,18,5,base,2.8);l(-17,4,17,4,hi,.7);
 // Small rubber-tyred wheels, recessed hubs and riveted mounting brackets.
 for(const x of [-18,18]){
  e(x+.6,7,4.6,7.8,ink);e(x,6,4.2,7.4,'#344232');
  for(let y=0;y<13;y+=2.4){l(x-3.4,y,x-1.5,y+.7,'#6a765d',.65);l(x+1.5,y+.7,x+3.4,y,'#53654c',.65);}
  e(x,6,2.8,5.3,ink);e(x-.2,5.7,2.3,4.6,g(x-2,0,x+2,0,[hi,base,shade]));e(x,6,.9,1.8,steel);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;e(x+Math.cos(a)*1.5,6+Math.sin(a)*3,.28,.4,hi);}
 }
 // Low flat shield with folded side wings and a deep central barrel opening.
 p([[-16,8],[-17,-9],[-13,-14],[-4,-14],[-3,-5],[-3,9]],g(-17,0,-3,0,[shade,base,hi]));
 p([[3,9],[3,-5],[4,-14],[13,-14],[17,-9],[16,8]],g(3,0,17,0,[hi,base,shade]));
 p([[-17,-9],[-13,-14],[-12,7],[-16,8]],shade);p([[13,-14],[17,-9],[16,8],[12,7]],shade);
 l(-12,-13,-5,-13,hi,.75);l(5,-13,12,-13,hi,.75);l(-12,7,-4,7,hi,.5);l(4,7,12,7,hi,.5);
 for(const [x,y]of [[-11,-10],[-6,-10],[-11,4],[6,-10],[11,-10],[11,4]]){e(x,y,.6,.6,steel);e(x+.15,y+.15,.25,.25,ink);}
 // Short thick tube with an open muzzle; compact recoil housing beneath it.
 r(-5,-15,10,20,ink);r(-4,-14,8,17,base);l(-3,-13,-3,1,hi,.8);
 p([[-3.5,-25],[3.5,-25],[4.3,-9],[3.5,-4],[-3.5,-4],[-4.3,-9]],g(-4,0,4,0,[shade,hi,base,ink]));
 r(-4.3,-26,8.6,2,steel);e(0,-26,4.3,1.7,ink);e(0,-26,3.1,1.05,'#45573e');l(-2.2,-23,-2.2,-10,hi,.65);
 r(-5,-8,10,2,shade);l(-4,-7.5,4,-7.5,steel,.65);
 // Breech lever, short loading tray and flanking elevation/traverse controls.
 p([[-4,0],[4,0],[5,7],[3,13],[-3,13],[-5,7]],steel);r(-3,1,6,9,base);r(-2,3,4,4,shade);l(-2,3,2,3,hi,.6);
 r(-2,12,4,6,ink);r(-1.3,12.5,2.6,4.5,base);l(4,5,8,8,steel,1.1);e(8,8,1,1,ink);
 for(const [x,y]of [[-10,10],[10,10]]){ctx.beginPath();ctx.arc(x,y,3.1,0,Math.PI*2);ctx.strokeStyle=steel;ctx.lineWidth=.9;ctx.stroke();l(x-2.8,y,x+2.8,y,hi,.55);l(x,y-2.8,x,y+2.8,hi,.55);e(x,y,.65,.65,ink);}
 l(9,-3,10,-13,ink,1.3);r(8,-15,5,3,shade);r(9,-14.5,3,1,'#8ba69a');
 r(-15,18,9,5,ink);r(-14.3,18.7,7.6,3.6,'#827953');l(-13.5,20,-7.5,20,'#c3b385',.55);
 drawArtilleryCrewman(ctx,-24,19,.7,'loader','shell',1);
 drawArtilleryCrewman(ctx,24,17,.7,'assistant','shell',-1);
 ctx.restore();
}
(function(){
 function draw(ctx,cx,cy,size,u){
  if(u.type!=='mortargun')return false;
  const name=typeof getUnitDisplayName==='function'?getUnitDisplayName(u.type,u.owner):'';
  if(/박격포|mortar|houfnice/i.test(name))return false;
  drawInfantrySupportGun(ctx,cx,cy,size,u.id===-999?'up':u.facing||(u.owner==='player'?'down':'up'));return true;
 }
 if(typeof unitModelRegistry!=='undefined')unitModelRegistry.register('infantry-support-gun',520,draw);
 else if(typeof drawRestoredCampaignModel==='function'){const previous=drawRestoredCampaignModel;drawRestoredCampaignModel=function(...args){return draw(...args)||previous(...args);};}
})();
