// AGS-17: low tripod, short automatic launcher and left drum; two kneeling crew.
function drawSkirmishAGS17(ctx,cx,cy,size,u,faction){
 const a=skirmishPersonnelProfile(u.type,faction),{r,l,e,p,g}=skirmishModelTools(ctx),{base,hi,shade,ink,web}=a;
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/26,size/26);if(u.id!==-999&&u.facing==='left')ctx.scale(-1,1);
 e(0,26,30,5,'#10271d55');
 // Kneeling gunner behind the receiver; ammunition assistant offset to the right.
 skirmishRoleFigure(ctx,-9,0,.88,a,'kneel','unarmed');
 skirmishRoleFigure(ctx,22,5,.77,a,'kneel','unarmed');
 // Ammunition case and spare drum are held low by the assistant.
 r(17,10,13,8,shade);r(18,11,11,6,base);l(18,12,28,12,hi,.6);r(22,9,4,1.6,ink);
 skirmishRoleArm(ctx,[[17,3],[15,9],[19,11]],a);skirmishRoleArm(ctx,[[27,4],[29,9],[27,11]],a);
 // Photo's low rear legs and long central forward leg with a flat spade.
 ctx.save();ctx.translate(0,7);ctx.scale(.64,.64);
 for(const [x,y]of [[-16,23],[16,23],[1,32]]){
  p([[-2,9],[2,9],[x+1.5,y],[x-1.5,y]],g(-2,0,3,0,[ink,base,hi,shade]));l(0,11,x,y,hi,.5);
  r(x-2.5,y,5,1.8,ink);
 }
 r(-2,10,5,13,ink);p([[-1,15],[2,15],[3,30],[-1,30]],'#4b5650');r(-3,29,8,4,'#2b3833');l(-1,29,-1,32,'#8f9d87',.55);
 e(0,9,4,3,ink);e(0,8.5,3,2,base);
 // Receiver seen squarely from the front: black metal with separate top cover.
 p([[-5,-11],[5,-11],[7,-6],[6,7],[-5,7],[-7,-5]],g(-7,0,7,0,['#26372f','#59655b','#899384','#39493e','#21362b']));
 r(-5,-12,10,3,'#303d35');l(-4,-11,4,-11,'#a4ac98',.5);r(-5,3,10,2,ink);
 for(const [x,y]of [[-4,-9],[4,-9],[-4,5],[4,5]]){e(x,y,.6,.6,'#9ca58f');}
 // Bore is central and frontal, with thin concentric metal rims.
 e(0,-5,4.3,4.4,'#1a2d24');e(0,-5,3.6,3.7,'#a5ae98');e(0,-5,2.9,3,'#3e5144');e(0,-5,2.1,2.2,'#071b14');
 l(-2.6,-7.7,-1.2,-8.2,'#d2d5bc',.55);r(-1,-1,2,4,'#43554a');
 // Large left ammunition drum is the defining silhouette in the supplied photo.
 e(-14,0,10.7,13.2,ink);e(-14.4,-.3,10,12.5,g(-24,0,-4,0,[shade,'#a8b284','#c0c89a',base]));
 ctx.strokeStyle=shade;ctx.lineWidth=.85;ctx.beginPath();ctx.ellipse(-14.4,-.3,8.4,10.7,0,0,Math.PI*2);ctx.stroke();
 // Pressed spiral channels, central hub, hinged edge and retaining catches.
 for(const [xx,yy,rx,ry,from,to]of [[-14,2,5.8,7.2,-1.9,2.5],[-14,2,3.8,5,-1.8,2.6],[-14,2,1.9,2.9,-1.8,2.5]]){
  ctx.strokeStyle=shade;ctx.lineWidth=.75;ctx.beginPath();ctx.ellipse(xx,yy,rx,ry,0,from,to);ctx.stroke();
  ctx.strokeStyle=hi;ctx.lineWidth=.35;ctx.beginPath();ctx.ellipse(xx-.4,yy-.4,rx,ry,0,from,to);ctx.stroke();
 }
 l(-14,-12,-14,-6,shade,.7);r(-7,-12,2,24,base);l(-6,-11,-6,10,hi,.5);
 for(const [x,y]of [[-23,-1],[-18,-11],[-10,11]]){r(x,y,3,2,shade);r(x+.4,y+.3,2.2,1.2,hi);}
 p([[-13,-13],[-12,-15],[-6,-15],[-5,-13]],base);l(-11,-14,-7,-14,hi,.55);
 // Right-side cocking handle, grip and horizontal traverse linkage from the photograph.
 l(5,0,12,0,'#75836f',2);r(10,-1,6,2.4,ink);for(let x=11;x<16;x++)l(x,-.8,x,1,base,.35);
 r(3,8,13,3,'#33473b');l(4,8.5,14,8.5,hi,.45);p([[14,9],[17,10],[20,20],[17,21]],ink);l(15,11,18,19,base,.7);
 r(5,-7,2,4,shade);e(7,-6,1.6,1.6,'#acb293');e(7,-6,.8,.8,'#355f50');
 ctx.restore();
 // Sleeves taper into wrists; palms wrap the controls instead of floating over the gun.
 p([[-15,0],[-18,3],[-17,9],[-12,12],[-4.5,10.8],[-4.8,8.7],[-12,9],[-13,5]],g(-18,0,-4,0,[shade,base,hi,base]));
 p([[-4,0],[-1,1],[0,7],[5,10],[9.5,12.6],[8.4,14.6],[2,12],[-3,9],[-5,4]],g(-5,0,10,0,[shade,base,hi,base]));
 l(-16,7,-13,10,hi,.55);l(-12,10,-6,9.5,hi,.45);l(-1,6,0,8,shade,.5);l(3,10.5,7,12.4,hi,.45);
 p([[-5.3,8.5],[-3.6,8.4],[-2.5,9.1],[-2.7,10.6],[-4,11.1],[-5.3,10.6]],'#c7aa81');
 p([[8.4,12.3],[10,12.5],[11,13.5],[10.8,15],[9.5,15.6],[8.1,14.5]],'#c7aa81');
 for(const [x,y]of [[-4,9],[-3.4,9.3],[9.2,13.1],[9.8,13.5]])l(x,y,x+.5,y+1,'#927650',.35);
 l(-5,8.7,-4.4,10.5,web,.6);l(8.2,12.5,7.8,14.1,web,.6);
 // Spare compact drum by the assistant, with no extra standing third soldier.
 e(21,24,5,2,shade);r(16,21,10,3,base);e(21,21,5,2,hi);r(20,20,2,1.5,shade);
 ctx.restore();return true;
}
(function(){
 const previous=drawSkirmishDetailedInfantry;
 drawSkirmishDetailedInfantry=function(ctx,cx,cy,size,u,faction){
  if(u.type==='inf_su_ags17'&&['headquarters','defense','multiplayer'].includes(gameMode))return drawSkirmishAGS17(ctx,cx,cy,size,u,faction);
  return previous(ctx,cx,cy,size,u,faction);
 };
})();
