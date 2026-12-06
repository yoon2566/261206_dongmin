// Source-led role silhouettes. See SKIRMISH_ROLE_REFERENCE_NOTES.md.
function skirmishRoleFigure(ctx,x,y,k,a,pose='stand',equipment='unarmed'){
 const {r,l,e,p,g}=skirmishModelTools(ctx);ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 if(pose==='kneel'){
  ctx.save();ctx.translate(0,7);ctx.beginPath();ctx.rect(-22,-38,44,44);ctx.clip();drawSkirmishDetailedSoldier(ctx,0,0,1,a,equipment);ctx.restore();
  p([[-7,11],[-1,12],[-4,18],[-12,20],[-16,23],[-20,23],[-19,20],[-12,16]],g(-15,11,0,22,[a.shade,a.base,a.hi,a.base]));p([[-1,12],[5,11],[9,16],[8,21],[3,23],[10,23],[11,26],[0,26],[-2,22],[2,17]],g(0,10,10,24,[a.hi,a.base,a.shade]));e(-11,17,3.2,2.6,a.base);l(-13,16,-9,16,a.hi,.7);l(4,15,6,18,a.hi,.65);p([[-20,22],[-14,22],[-13,25],[-22,25],[-22,23]],a.ink);p([[3,23],[10,23],[12,26],[2,26]],a.ink);l(-21,24,-15,24,'#8b967b',.5);l(4,25,10,25,'#8b967b',.5);e(-1,27,19,2,'#112b2250');
 }else drawSkirmishDetailedSoldier(ctx,0,0,1,a,equipment);
 if(equipment==='unarmed'){const handY=pose==='kneel'?10:3;e(-5,handY,2.1,1.8,a.base);e(5,handY,2.1,1.8,a.base);}
 // Small nationality patch on the upper sleeve; no unit statistics are encoded in paint.
 const yy=pose==='kneel'?-1:-8;const flags={italy:['#5f8064','#d6d6b9','#a26751'],belgium:['#37483b','#cfbb7c','#a2644d'],romania:['#506d7c','#cfba7d','#a2624d'],france:['#526f83','#dbd8bd','#a6604f'],east_germany:['#3c483b','#aa6550','#c5ad71'],poland:['#d6d5ba','#ab6854']};
 if(flags[a.country]){const colors=flags[a.country],vertical=['italy','belgium','romania','france'].includes(a.country);colors.forEach((c,i)=>vertical?r(-8+i*1.15,yy,1.15,3.4,c):r(-8,yy+i*1.2,3.4,1.2,c));}
 if(a.country==='ussr'){r(-8,yy,3.5,3,'#a0644b');e(-6.2,yy+1.4,.6,.6,'#cfb87f');}
 if(a.country==='usa'){r(-8,yy,3.5,3,'#b5b39a');for(let i=0;i<3;i++)r(-8,yy+i,3.5,.4,'#826553');r(-8,yy,1.7,1.5,'#506d76');}
 ctx.restore();
}
function skirmishRoleArm(ctx,points,a){
 const {l,e}=skirmishModelTools(ctx);for(let i=1;i<points.length;i++){l(...points[i-1],...points[i],a.shade,4.2);l(points[i-1][0]-.3,points[i-1][1]-.3,points[i][0]-.3,points[i][1]-.3,a.base,3);}const end=points[points.length-1];e(end[0],end[1],1.8,1.4,'#cfb28a');l(end[0]-.7,end[1],end[0]+.6,end[1],'#987a56',.4);
}
function drawSkirmishRoleInfantry(ctx,cx,cy,size,u,faction){
 return drawSkirmishFrontRole(ctx,cx,cy,size,u,faction);
 const a=skirmishPersonnelProfile(u.type,faction),{r,l,e,p}=skirmishModelTools(ctx);ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);if(u.facing==='left'&&u.id!==-999)ctx.scale(-1,1);
 function crate(x,y,w=12){r(x,y,w,8,a.shade);r(x+1,y+1,w-2,6,a.web);for(const xx of [x+3,x+w-4])l(xx,y+1,xx,y+7,a.hi,.7);}
 function rifle(x,y,scope=false){ctx.save();ctx.translate(x,y);ctx.rotate(scope?1.39:.45);const wood=a.west?'#525e49':'#a07950';p([[-3,6],[1,6],[2,17],[-3,17]],wood);if(scope){p([[-2,8],[.1,8],[.7,14],[-1.5,14]],a.base);l(-2,8,-1.5,14,'#bda17a',.5);}r(-2,-13,4,20,a.ink);r(-1.6,-19,3.2,9,a.west?'#5d6c50':'#9a744d');for(let yy=-17;yy<-10;yy+=2)r(-.8,yy,.8,1,a.ink);l(0,-30,0,-19,a.ink,1.5);l(-.4,-28,-.4,-20,'#a0af97',.4);p([[1,0],[4,1],[4,7],[2,10],[1,8]],a.ink);if(scope){r(-4.8,-14,1.8,11,a.ink);l(-3.3,-11,-1,-11,a.ink,.7);l(-3.3,-5,-1,-5,a.ink,.7);e(-3.9,-14,1.4,.8,'#668b7a');l(-4.5,-12,-4.5,-5,'#8da995',.45);r(-1,-28,2,1,a.shade);}ctx.restore();}
 switch(a.role){
 case 'grenade':
  skirmishRoleFigure(ctx,-12,3,.86,a,'kneel');skirmishRoleFigure(ctx,23,10,.77,a,'kneel','ammunition');
  l(-9,24,0,6,a.ink,2);l(11,24,0,6,a.ink,2);l(-1,26,0,6,a.ink,1.8);for(const [x,y]of [[-9,24],[11,24],[-1,26]])r(x-2,y,4,1.5,a.shade);r(-6,1,13,6,a.shade);r(-5,1,11,3,a.base);l(5,2,18,-1,a.ink,3.5);l(8,1,17,-.5,a.hi,.6);e(18,-1,1,1.8,a.ink);e(7,8,5.5,5.7,a.shade);e(6.7,7.6,4.7,4.8,a.base);l(5,4,9,4,a.hi,.65);for(const yy of [5,8,11])l(7,yy,10,yy,a.shade,.6);r(-3,-2,3,3,a.ink);e(-1.5,-2,1.3,.7,'#5c897a');skirmishRoleArm(ctx,[[-18,4],[-17,11],[-7,7]],a);skirmishRoleArm(ctx,[[-6,5],[-7,8],[-4,5]],a);crate(17,25,10);break;
 case 'antitank':
  skirmishRoleFigure(ctx,-23,7,.85,a,'kneel');skirmishRoleFigure(ctx,26,12,.77,a,'stand','ammunition');
  l(-11,23,1,4,a.ink,1.7);l(12,23,1,4,a.ink,1.7);l(0,25,1,4,a.ink,1.5);r(-4,-1,9,6,a.shade);
  r(-16,-9,35,7,a.ink);r(-15,-8,33,5,a.base);l(-14,-7,17,-7,a.hi,.6);e(19,-5.5,1.6,3.8,a.hi);e(19,-5.5,1.1,2.7,a.ink);for(const x of [-12,12]){r(x,-10,2,9,a.shade);l(x+.4,-9,x+.4,-2,a.hi,.5);}r(-16,-9,2,7,a.shade);r(-1,-2,3,6,a.base);for(const x of [3,6,9])r(x,-7,1,1.5,a.shade);skirmishRoleArm(ctx,[[-28,6],[-27,13],[-14,7]],a);
  if(a.west){r(-10,-17,11,6,a.shade);r(-8,-16,7,3,'#4d7c70');l(-3,-11,-2,-2,a.ink,1.2);}else{r(-9,-2,10,9,a.shade);r(-8,-1,8,4,a.base);e(-10,2,1.2,2,'#5a897b');l(-4,7,-10,9,a.ink,.8);}crate(5,22,18);break;
 case 'sniper':
  skirmishRoleFigure(ctx,-11,4,.95,a,'kneel');rifle(-9,5,true);skirmishRoleArm(ctx,[[-17,4],[-15,12],[-9,6]],a);skirmishRoleArm(ctx,[[-5,4],[-2,9],[8,2]],a);skirmishRoleFigure(ctx,18,7,.8,a,'kneel','recon');r(21,18,6,6,a.shade);l(22,19,26,19,a.hi,.5);break;
 case 'recon':
  skirmishRoleFigure(ctx,-11,3,.9,a,'kneel','recon');skirmishRoleFigure(ctx,14,8,.83,a,'stand','radio');
  p([[-14,13],[-3,12],[-2,19],[-13,20]],'#c9c3a0');l(-11,14,-6,18,'#81966e',.6);l(-12,17,-5,14,'#748b73',.6);r(17,12,9,7,a.shade);r(18,13,7,2,a.base);for(const x of [19,22,24])e(x,13.5,.5,.5,a.hi);l(22,12,23,-21,a.ink,.65);l(22,13,18,-1,a.shade,.65);r(15,-2,3,5,a.ink);skirmishRoleArm(ctx,[[-16,3],[-18,-2],[-13,-4]],a);skirmishRoleArm(ctx,[[-6,3],[-5,-2],[-9,-4]],a);r(-15,-6,5,3,a.ink);r(-9,-6,5,3,a.ink);e(-12.5,-4,1.3,.8,'#608b7c');e(-6.5,-4,1.3,.8,'#608b7c');break;
 case 'engineer':
  skirmishRoleFigure(ctx,-10,4,.92,a,'stand','engineer');skirmishRoleFigure(ctx,14,6,.78,a,'kneel');crate(4,20,18);r(5,14,16,6,a.shade);p([[5,14],[8,10],[23,10],[21,14]],a.base);for(const x of [8,12,16]){l(x,15,x+1,19,'#aab69d',.9);l(x-.8,15,x+1,15,'#aab69d',.8);}l(17,12,22,15,'#9fae91',1);e(25,19,4,4,a.ink);e(25,19,2.7,2.7,a.web);for(const radius of [1.4,2.1]){ctx.beginPath();ctx.ellipse(25,19,radius,radius,0,0,Math.PI*2);ctx.strokeStyle=a.hi;ctx.lineWidth=.4;ctx.stroke();}skirmishRoleArm(ctx,[[9,5],[7,13],[10,16]],a);r(-4,-18,3,2,a.shade);e(-2.5,-17,1.1,.8,'#b4bba4');break;
 case 'medic':
  skirmishRoleFigure(ctx,-12,2,.93,a,'kneel');skirmishRoleFigure(ctx,15,7,.81,a,'stand','rifle');
  p([[-25,18],[-5,18],[0,28],[-22,28]],a.shade);for(let i=0;i<3;i++){r(-23+i*7,19,6,8,a.web);r(-22+i*7,20,4,6,'#c0bd9b');}for(const [x,y]of [[-21,21],[-14,22],[-7,21]]){r(x,y,3,4,'#e4ddc0');l(x,y+2,x+3,y+2,'#b5b69a',.45);}r(-27,14,8,6,a.base);r(-24,15,1.2,4,'#e4ddc0');r(-25.4,16.4,4,1.2,'#e4ddc0');e(-6,25,2,1,'#e7dfc0');r(-18,0,4,3,'#e3ddbd');skirmishRoleArm(ctx,[[-18,3],[-19,12],[-13,18]],a);skirmishRoleArm(ctx,[[-6,4],[-4,13],[-9,18]],a);l(-13,18,-9,18,'#e9dfc0',2);break;
 case 'supply':
  r(-22,-9,21,23,a.shade);r(-21,-8,19,21,a.base);r(-20,-13,17,5,a.web);for(const xx of [-17,-7])l(xx,-13,xx,-8,a.shade,.9);for(const xx of [-21,-5]){r(xx,1,6,10,a.base);l(xx,3,xx+6,3,a.hi,.6);}l(-22,-9,-22,15,a.ink,1);l(-1,-9,-1,15,a.ink,1);
  skirmishRoleFigure(ctx,-11,3,.9,a,'stand');skirmishRoleFigure(ctx,14,5,.8,a,'kneel');crate(-24,14,19);crate(6,19,20);crate(11,12,12);for(const xx of [-18,-6])l(xx,-5,xx+1,12,a.web,1.1);r(-29,9,6,11,a.shade);r(-27,7,2,2,a.ink);l(-28,10,-24,10,a.hi,.5);skirmishRoleArm(ctx,[[9,5],[6,12],[10,15]],a);skirmishRoleArm(ctx,[[18,6],[22,13],[21,16]],a);break;
 case 'mountain':
  skirmishRoleFigure(ctx,-11,3,.92,a,'stand','mountain');skirmishRoleFigure(ctx,13,8,.8,a,'stand','mountain');for(const radius of [3,4,5]){ctx.beginPath();ctx.ellipse(-22,9,radius,radius+1,0,0,Math.PI*2);ctx.strokeStyle=a.web;ctx.lineWidth=.65;ctx.stroke();}l(-23,4,-17,14,a.shade,.65);l(22,-4,20,24,'#a18a63',1.4);l(17,-3,25,-5,a.ink,1.4);l(18,-3,22,-4,a.hi,.5);e(22,-4,1,.8,a.ink);
  if(a.country==='italy')for(const [xx,yy,k]of [[-11,3,.92],[13,8,.8]]){ctx.save();ctx.translate(xx,yy);ctx.scale(k,k);p([[-5,-21],[-4,-27],[1,-28],[5,-25],[6,-21]],a.base);e(0,-20,7.5,1.5,a.shade);l(-3,-26,2,-26,a.hi,.6);e(4,-23,1.4,1.5,'#927a57');l(5,-24,9,-34,a.ink,1.4);l(5.4,-25,8,-29,a.hi,.4);ctx.restore();}break;
 case 'special':
  skirmishRoleFigure(ctx,-11,5,.91,a,'kneel');skirmishRoleFigure(ctx,14,7,.8,a,'stand');rifle(-10,9);rifle(15,5);
  for(const [x,y,k]of [[-11,12,.91],[14,7,.8]]){ctx.save();ctx.translate(x,y);ctx.scale(k,k);p([[-6,-20],[-5,-26],[4,-26],[6,-21],[2,-19],[-5,-19]],a.shade);l(-5,-21,6,-21,a.hi,.6);l(-4,-24,3,-24,a.base,.6);for(const [xx,yy]of [[-4,-8],[2,-3],[-5,3],[-3,12],[2,16],[5,-8]]){p([[xx,yy],[xx+3,yy-1],[xx+2,yy+2]],a.shade);l(xx+1,yy-1,xx+3,yy+1,a.hi,.55);}l(-6,-9,4,6,a.web,1);ctx.restore();}break;
 case 'flame':
  for(const xx of (a.west?[-22,-7]:[-23,-15,-7])){r(xx,-12,6,24,a.shade);e(xx+3,-12,3,3,a.base);e(xx+3,12,3,2,a.shade);l(xx+1,-9,xx+1,9,a.hi,.65);r(xx+2,-16,2,2,a.ink);r(xx,-3,6,2,a.web);}if(a.west){r(-15,-8,5,17,a.shade);e(-12.5,-8,2.5,2,a.base);}
  skirmishRoleFigure(ctx,-10,5,.93,a,'stand');skirmishRoleFigure(ctx,17,8,.8,a,'stand','rifle');r(-16,2,23,3,a.ink);r(-18,1,4,5,a.shade);r(-13,5,2,4,a.ink);r(-2,4,2,4,a.ink);e(7,3.5,1,1.6,a.ink);ctx.beginPath();ctx.moveTo(-16,5);ctx.bezierCurveTo(-31,21,-31,1,-22,-4);ctx.strokeStyle=a.ink;ctx.lineWidth=1.8;ctx.stroke();l(-11,2,6,2,a.hi,.6);skirmishRoleArm(ctx,[[-16,-1],[-18,7],[-12,6]],a);skirmishRoleArm(ctx,[[-4,-1],[1,7],[-1,6]],a);break;
 default:skirmishRoleFigure(ctx,-10,4,.93,a,'stand','rifle');skirmishRoleFigure(ctx,13,8,.8,a,'stand','rifle');
 }
 ctx.restore();return true;
}
function drawSkirmishFrontFigure(ctx,x,y,k,a,kneel=false){
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);const {r,l,e,p,g}=skirmishModelTools(ctx);
 if(kneel){
  ctx.save();ctx.translate(-1,6);ctx.rotate(-.025);ctx.beginPath();ctx.rect(-20,-36,40,44);ctx.clip();skirmishRoleFigure(ctx,0,0,1,a,'stand');ctx.restore();
  if(a.role==='engineer'){
   // Both legs face the viewer, with separate knees, shins and forward-facing boots.
   for(const xx of [-7,2]){
    p([[xx,12],[xx+5,12],[xx+5.5,18],[xx+4.8,26],[xx+.2,26],[xx-.5,18]],g(xx,0,xx+5,0,[a.shade,a.base,a.hi,a.base]));
    p([[xx+.4,16],[xx+4.7,16],[xx+4.4,19],[xx+.6,19]],a.base);
    l(xx+1,16.5,xx+4,16.5,a.hi,.55);l(xx+1.4,20,xx+1.8,24,a.hi,.55);l(xx+.7,19.3,xx+3.8,20,a.shade,.45);
    p([[xx-.2,24],[xx+5,24],[xx+6,27],[xx+5.5,29],[xx-1,29],[xx-1.5,27]],a.ink);
    l(xx+.2,26,xx+4.8,26,'#819078',.6);l(xx,28,xx+5,28,'#9aa38b',.4);
   }
   e(0,30,13,2,'#122b2255');
  }else{
  // One knee touches the ground; the other shin carries the forward foot.
  p([[-7,12],[-1,13],[-3,21],[-6,26],[-15,27],[-18,24],[-14,21],[-10,18]],g(-16,12,0,27,[a.shade,a.base,a.hi,a.base]));
  p([[-1,13],[3,10],[9,11],[12,15],[10,19],[10,26],[5,26],[4,18],[-2,18]],g(1,12,12,20,[a.shade,a.base,a.hi,a.base]));
  e(8,14,4,3,a.base);l(5,13,10,13,a.hi,.55);l(7,18,8,24,a.hi,.6);l(-11,22,-6,23,a.hi,.55);
  p([[-16,25],[-8,25],[-7,28],[-18,28],[-19,27]],a.ink);p([[4,25],[10,25],[14,28],[3,28]],a.ink);l(5,27,11,27,'#8b9479',.5);e(-2,29,18,2,'#122b2255');
  }
 }else{ctx.save();ctx.rotate(x<0?-.025:.02);skirmishRoleFigure(ctx,0,0,1,a,'stand');ctx.restore();}
 ctx.save();if(kneel)ctx.translate(0,6);
 if(a.country==='east_germany'){p([[-7,-20],[-5,-25],[3,-26],[7,-21],[5,-18],[-5,-18]],a.base);l(-5,-20,5,-20,a.hi,.7);}
 else if(!a.west){p([[-6,-20],[-5.6,-23],[-3,-26],[2,-26],[5,-24],[6,-20],[4,-19],[-5,-19]],g(-6,-26,6,-19,[a.hi,a.base,a.shade]));l(-5,-20,5,-20,a.hi,.55);}
 if(a.role==='special'){p([[-6,-20],[-5,-26],[4,-26],[6,-21],[1,-19],[-5,-19]],a.shade);l(-5,-21,6,-21,a.hi,.55);for(const [xx,yy]of [[-4,-8],[2,-3],[-5,3]]){p([[xx,yy],[xx+4,yy-1],[xx+3,yy+3]],a.shade);l(xx,yy,xx+2,yy+1,a.hi,.6);}}
 if(a.type==='spetsnaz'){
  // Heavy assault loadout is a visual variant of the existing unit.
  p([[-7,-12],[-4,-14],[4,-14],[8,-11],[9,5],[6,9],[-7,8],[-9,3]],g(-9,0,9,0,['#364b3c','#657554','#88916b','#4c6248']));
  for(const x of [-6,3]){r(x,-11,3,13,'#4a5c42');l(x+.5,-10,x+.5,1,'#a3ad83',.65);}
  r(-6,-6,12,8,'#526748');l(-5,-5,5,-5,'#a4ad83',.6);
  r(7,-9,4,7,'#344b3b');r(7.5,-8.5,3,2,'#819979');l(9,-9,10,-24,'#293f34',.7);l(9,-4,5,-12,'#334d3c',.7);
  p([[-7,-20],[-6,-25],[-3,-28],[3,-28],[6,-25],[7,-20],[4,-18],[-5,-18]],g(-7,-28,7,-18,['#a0ad83','#6d805e','#344c3c']));
  l(-6,-21,6,-21,'#b0ba92',.7);l(-5,-19,-3,-14,'#45543d',.8);l(5,-19,3,-14,'#45543d',.8);r(-4,-24,8,3,'#3e5544');l(-3,-23,3,-23,'#80977a',.5);
  for(const x of [-5,1]){r(x,12,5,4,'#435c43');l(x+.5,12.5,x+4,12.5,'#a7b38c',.5);}
 }
 if(a.country==='italy'&&a.role==='mountain'){p([[-5,-21],[-4,-27],[1,-28],[5,-25],[6,-21]],a.base);e(0,-20,7.5,1.5,a.shade);l(-3,-26,2,-26,a.hi,.6);e(4,-23,1.3,1.4,'#927a57');l(5,-24,8,-34,a.ink,1.3);}
 ctx.restore();ctx.restore();
}
function drawSkirmishFrontRole(ctx,cx,cy,size,u,faction){
 if(typeof drawQuietSkirmishEngineers==='function'&&skirmishPersonnelProfile(u.type,faction).role==='engineer')return drawQuietSkirmishEngineers(ctx,cx,cy,size,u,faction);
 const a=skirmishPersonnelProfile(u.type,faction),{r,l,e,p,g}=skirmishModelTools(ctx),team=['grenade','antitank'].includes(a.role),kneel=['grenade','antitank','medic','engineer','sniper','recon'].includes(a.role);
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);
 const left=team?-18:-11,right=team?20:13;
 // Cylinders and packs are behind the figure, with faces unobstructed.
 if(u.type==='spetsnaz')for(const [x,y,k]of [[left,4,.92],[right,8,.79]]){ctx.save();ctx.translate(x,y);ctx.scale(k,k);r(-10,-12,20,23,'#3b533e');r(-9,-11,18,20,'#5e7350');for(const xx of [-7,5])l(xx,-11,xx,8,'#a1aa7b',.8);r(-10,-15,20,4,'#74815b');for(const xx of [-9,6]){r(xx,-4,4,11,'#4b6144');l(xx,-3,xx+4,-3,'#a5ae82',.5);}ctx.restore();}
 if(a.role==='flame')for(const xx of (a.west?[-22,-9]:[-24,-16,-8])){r(xx,-11,6,24,a.shade);e(xx+3,-11,3,3,a.base);e(xx+3,13,3,2,a.shade);l(xx+1,-8,xx+1,10,a.hi,.6);r(xx+2,-15,2,2,a.ink);r(xx,-1,6,2,a.web);}
 if(['supply','mountain'].includes(a.role)){r(-22,-10,22,22,a.shade);r(-21,-9,20,20,a.base);r(-20,-14,18,5,a.web);for(const xx of [-17,-6])l(xx,-14,xx,-9,a.shade,.8);}
 drawSkirmishFrontFigure(ctx,left,4,.92,a,kneel);drawSkirmishFrontFigure(ctx,right,8,.79,a,a.role==='medic'||a.role==='supply');
 function box(x,y,w=11){r(x,y,w,7,a.shade);r(x+1,y+1,w-2,5,a.web);for(const xx of [x+3,x+w-4])l(xx,y+1,xx,y+6,a.hi,.7);}
 function heldRifle(x,y,scoped=false){ctx.save();ctx.translate(x,y+(x<0?7:0));ctx.rotate(x<0?1.18:-.2);ctx.scale(.78,.78);if(typeof drawPeriodInfantryWeapon==='function'){drawPeriodInfantryWeapon(ctx,a,scoped);ctx.restore();return;}p([[-2,5],[2,5],[2.5,14],[-3,15]],a.west?'#52624c':'#a27d56');if(scoped)p([[-1,8],[.8,8],[1,12],[-1.4,12]],a.base);r(-1.8,-14,3.6,19,a.ink);r(-1.6,-20,3.2,9,a.west?'#52624c':'#9b7651');for(let yy=-18;yy<-11;yy+=2)r(-.7,yy,.8,1,a.ink);l(0,-30,0,-20,a.ink,1.5);p([[1,-1],[4,0],[4,6],[1.5,8]],a.ink);if(scoped){r(-5,-16,2,10,a.ink);e(-4,-16,1.6,.8,'#6b9585');l(-1,-12,-3,-12,a.hi,.6);l(-1,-7,-3,-7,a.hi,.6);}ctx.restore();}
 if(a.role==='grenade'||a.role==='antitank'){
  l(-10,25,0,4,a.ink,1.8);l(10,25,0,4,a.ink,1.8);l(0,26,0,4,a.ink,1.5);r(-5,-1,10,7,a.shade);r(-4,0,8,4,a.base);
  if(a.role==='antitank'){p([[-4,-10],[3,-10],[5,-2],[-5,-2]],a.shade);r(-3,-14,6,12,g(-3,0,3,0,[a.shade,a.hi,a.base]));e(0,-14,4.2,4,a.hi);e(0,-14,3.2,3.1,a.ink);e(-.5,-14.4,2,2,'#172d25');for(const yy of [-8,-3])r(-3.6,yy,7.2,1.7,a.shade);r(a.west?-11:6,-10,5,10,a.shade);e(a.west?-8.5:8.5,-10,2.4,2.1,'#5f8b7b');l(-6,2,-13,8,a.ink,1);box(9,27,16);}
  else{r(-3,-7,6,10,a.ink);r(-2,-6,4,8,a.base);e(0,-7,3.2,3,a.hi);e(0,-7,2,1.9,a.ink);e(9,4,5.3,6.5,a.shade);e(8.5,3.5,4.2,5.5,a.base);l(6,1,11,1,a.hi,.6);r(-9,-6,4,6,a.shade);e(-7,-6,1.7,1.4,'#5f8b7b');box(12,27);}
  skirmishRoleArm(ctx,[[left-6,4],[left-7,13],[-5,7]],a);skirmishRoleArm(ctx,[[left+5,5],[left+8,11],[-4,3]],a);
 }else if(a.role==='sniper'){heldRifle(-10,8,true);skirmishRoleArm(ctx,[[-17,4],[-19,13],[-12,15]],a);skirmishRoleArm(ctx,[[-5,5],[-2,14],[1,10]],a);r(10,-2,4,3,a.ink);r(15,-2,4,3,a.ink);e(12,0,1.3,.8,'#608a7c');e(17,0,1.3,.8,'#608a7c');box(18,23,7);}
 else if(a.role==='recon'){r(-17,-7,5,4,a.ink);r(-11,-7,5,4,a.ink);e(-14.5,-4,1.5,1,'#608a7c');e(-8.5,-4,1.5,1,'#608a7c');skirmishRoleArm(ctx,[[-17,4],[-20,-1],[-15,-5]],a);skirmishRoleArm(ctx,[[-5,4],[-3,-1],[-9,-5]],a);p([[-18,18],[-7,17],[-6,23],[-17,24]],'#c9c2a0');l(-16,20,-9,22,'#7b9877',.6);r(16,10,9,10,a.shade);r(17,11,7,2,a.base);l(22,10,24,-23,a.ink,.65);r(11,-1,3,5,a.ink);}
 else if(a.role==='engineer'){l(-23,24,-23,-18,'#a38c64',1.7);p([[-27,-21],[-19,-21],[-20,-14],[-23,-11],[-26,-14]],'#6e8271');e(-23,-16,1,.7,a.hi);box(4,22,18);p([[4,22],[7,17],[24,17],[22,22]],a.base);for(const x of [8,12,17]){l(x,23,x+1,28,'#b4bda5',.8);l(x-1,23,x+1,23,'#b4bda5',.6);}e(26,21,3.5,3.5,a.ink);e(26,21,2.5,2.5,a.web);skirmishRoleArm(ctx,[[-17,5],[-20,13],[-23,11]],a);}
 else if(a.role==='medic'){for(let i=0;i<3;i++){r(-26+i*7,22,7,8,a.shade);r(-25+i*7,23,5,6,a.web);r(-24+i*7,24,3,4,'#dfd8bc');}r(-26,15,10,7,a.base);r(-22,16,1.5,5,'#e9e1c4');r(-24,18,5.5,1.5,'#e9e1c4');skirmishRoleArm(ctx,[[-17,5],[-19,14],[-14,21]],a);skirmishRoleArm(ctx,[[-5,5],[-4,14],[-9,21]],a);l(-14,21,-9,21,'#e4d9b9',2);box(18,23,8);}
 else if(a.role==='supply'){box(-25,17,22);box(5,22,21);box(10,15,13);for(const x of [-18,-5])l(x,-6,x+1,13,a.web,1.2);r(-29,12,6,12,a.shade);r(-27,10,2,2,a.ink);skirmishRoleArm(ctx,[[8,7],[5,15],[9,17]],a);skirmishRoleArm(ctx,[[18,7],[23,15],[22,18]],a);}
 else if(a.role==='mountain'){heldRifle(-9,1);heldRifle(15,5);skirmishRoleArm(ctx,[[-17,-3],[-18,6],[-12,9]],a);skirmishRoleArm(ctx,[[-5,-3],[-2,6],[1,5]],a);for(const radius of [3,4,5]){ctx.beginPath();ctx.ellipse(-22,11,radius,radius+1,0,0,Math.PI*2);ctx.strokeStyle=a.web;ctx.lineWidth=.6;ctx.stroke();}l(24,-8,22,26,'#a18b63',1.4);l(19,-7,27,-9,a.ink,1.4);}
 else if(a.role==='flame'){r(-18,5,22,3,a.ink);r(-16,7,2,4,a.ink);r(-4,7,2,4,a.ink);e(5,6.5,1.7,2,a.shade);ctx.beginPath();ctx.moveTo(-17,8);ctx.bezierCurveTo(-31,22,-31,0,-22,-3);ctx.strokeStyle=a.ink;ctx.lineWidth=1.7;ctx.stroke();skirmishRoleArm(ctx,[[-17,-1],[-19,9],[-15,9]],a);skirmishRoleArm(ctx,[[-5,-1],[0,10],[-3,9]],a);heldRifle(16,6);}
 else{heldRifle(-10,4);heldRifle(15,7);if(u.type==='spetsnaz'){ctx.save();ctx.translate(-10,11);ctx.rotate(1.18);ctx.scale(.78,.78);r(2,-18,3.5,13,'#3a5140');e(3.8,-18,1.8,1.3,'#283e31');for(let yy=-16;yy<-5;yy+=2)l(2.5,yy,5,yy,'#91a17c',.5);r(-2,-4,4,6,'#415a43');ctx.restore();}skirmishRoleArm(ctx,[[-17,-3],[-19,7],[-12,12]],a);skirmishRoleArm(ctx,[[-5,-3],[-2,7],[1,7]],a);if(['usa','uk'].includes(a.country)||u.type==='spetsnaz')for(const [x,y]of [[-15,-3],[-8,2],[10,0],[15,5]])p([[x,y],[x+3,y-1],[x+2,y+3]],a.shade);}
 ctx.restore();return true;
}
const skirmishReferenceArtillerySpecs=Object.freeze({m109:{wheels:7,length:58,width:38},'2s1':{wheels:7,length:66,width:32},m270:{wheels:6,length:62,width:38,pods:2,tubes:12},bm27:{axles:4,length:78,width:34,tubes:16},dana:{axles:4,length:78,width:34}});
function drawSkirmishReferenceArtillery(ctx,cx,cy,size,u,faction,kind){
 const spec=skirmishReferenceArtillerySpecs[kind],a=skirmishPersonnelProfile(u.type,faction),{r,l,e,p,g}=skirmishModelTools(ctx);if(!spec)return false;
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/32,size/32);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing||(u.owner==='player'?'down':'up')]||0);
 const {base,hi,shade,ink}=a,half=spec.length/2,hw=spec.width/2,truck=!!spec.axles;
 e(3,10,hw+8,half+2,'#112a2244');
 if(truck){for(const side of [-1,1])for(const y of [-27,-15,14,27]){const x=side<0?-hw-5:hw-1;r(x,y-5,6,10,ink);r(x+1,y-4,4,8,'#3b4c3e');for(let yy=y-4;yy<y+4;yy+=2)l(x+1,yy,x+5,yy,'#6d7f64',.5);}}
 else for(const side of [-1,1]){const x=side<0?-hw-5:hw-1;r(x,-half+1,6,spec.length-2,ink);for(let y=-half+2;y<half-1;y+=2.8){l(x,y,x+6,y,'#9ba58a',.8);r(x+1,y+.5,4,1,'#52634f');}for(let i=0;i<spec.wheels;i++){const yy=-half+7+i*(spec.length-14)/(spec.wheels-1);e(x+3,yy,2.4,3.1,shade);e(x+3,yy,1.1,1.5,hi);}}
 p([[-hw,-half+3],[-hw+4,-half],[hw-4,-half],[hw,-half+5],[hw,half-3],[hw-4,half],[-hw+2,half]],g(-hw,0,hw,0,[shade,base,hi,base,shade]));
 for(const x of [-hw+1,hw-2])l(x,-half+5,x,half-4,hi,.55);
 function hatch(x,y,rx=3.4,ry=3.8){e(x,y,rx+.5,ry+.5,ink);e(x-.2,y-.4,rx,ry,base);l(x-2,y-1,x+1,y-1,hi,.6);}
 function grille(x,y,w,h){r(x,y,w,h,shade);for(let xx=x+1;xx<x+w;xx+=2)l(xx,y+1,xx,y+h-1,ink,.5);l(x,y,x+w,y,hi,.6);}
 function cab(){p([[-hw+1,-half+3],[hw-1,-half+3],[hw,-half+19],[-hw,-half+19]],base);for(const x of [-hw+3,2]){r(x,-half+5,hw-5,5,'#365f5b');l(x,-half+5,x+hw-6,-half+5,'#9cb7a3',.6);l(x+1,-half+9,x+hw-7,-half+6,shade,.5);}r(-3,-half+13,6,6,shade);for(const x of [-hw+2,hw-4])r(x,-half+18,2,2,'#d0c29d');}
 if(kind==='m270'){
  cab();r(-17,-9,34,35,shade);for(const x of [-15,1]){r(x,-7,14,31,ink);r(x+1,-6,12,29,base);for(let xx=x+3;xx<x+13;xx+=3)l(xx,0,xx,22,shade,.5);r(x,-10,14,9,shade);for(let row=0;row<2;row++)for(let col=0;col<3;col++){const xx=x+2.5+col*4.5,yy=-8+row*3.6;e(xx,yy,1.8,1.5,hi);e(xx,yy,1.25,1,ink);}l(x+1,23,x+12,23,hi,.7);}r(-2,-3,4,26,shade);l(-17,26,17,26,hi,.8);hatch(-8,-16,3,2.5);
 }else if(kind==='bm27'){
  cab();grille(-13,-half+20,26,5);r(-16,-9,32,40,shade);for(let i=0;i<6;i++){const xx=-13+i*5.2;r(xx,-6,3.4,33,base);l(xx+.6,-4,xx+.6,26,hi,.55);}for(const [row,count]of [[0,4],[1,6],[2,6]])for(let i=0;i<count;i++){const xx=-(count-1)*2.6+i*5.2,yy=-13+row*4;e(xx,yy,2.3,1.8,hi);e(xx,yy,1.7,1.25,ink);}for(const x of [-17,14]){r(x,30,3,6,ink);r(x,32,3,3,hi);}r(-7,31,14,4,base);l(-11,7,11,7,shade,1);l(-11,22,11,22,shade,1);
 }else{
  if(kind==='dana'){cab();grille(-13,half-10,26,7);p([[-15,-5],[-8,-10],[-3,-8],[-3,20],[-13,19]],base);p([[3,-8],[9,-10],[15,-5],[13,19],[3,20]],base);r(-3,-9,6,31,ink);for(const x of [-14,8]){r(x,1,6,11,shade);l(x+1,3,x+5,3,hi,.6);}hatch(-9,-3,3,3);hatch(9,-3,3,3);}
  else{
   hatch(-hw+7,-half+9,3,3);grille(2,-half+4,hw-4,12);r(-hw+3,-half+16,hw-1,3,shade);
   if(kind==='m109')p([[-14,-3],[-10,-11],[10,-11],[16,-3],[16,20],[9,25],[-15,20]],g(-15,0,16,0,[shade,base,hi,base]));
   else{p([[-12,1],[-8,-9],[7,-10],[13,-1],[13,20],[6,25],[-11,21]],base);l(-10,20,6,24,hi,.7);}hatch(-7,6,3.6,4);hatch(6,10,3.1,3.6);r(-13,18,8,4,shade);l(-12,19,-6,19,hi,.6);l(9,11,15,-2,ink,.75);
  }
  const root=kind==='dana'?-5:-6,top=kind==='m109'?-half-12:kind==='dana'?-half-10:-half-9;
  r(-3,root-8,6,18,shade);r(-2,top,4,root-top+8,g(-2,0,2,0,[hi,base,shade]));for(const yy of [root-6,root+1]){r(-3,yy,6,2,shade);l(-2.5,yy,-2.5,yy+2,hi,.5);}
  r(-3.8,top-3,7.6,5,base);for(const yy of [top-2,top+.3])r(-3.8,yy,7.6,.9,ink);e(0,top-3,2,1,ink);l(-1.4,top+3,-1.4,root-8,hi,.55);
  if(kind==='m109'){r(10,21,4,5,shade);r(-12,22,4,4,shade);l(14,2,20,29,ink,.6);}else if(kind==='2s1'){for(const x of [-13,10])r(x,25,3,4,shade);}
 }
 // Restrained national/tactical markings belong to this owner, not a shared green template.
 if(faction==='nato'){r(-hw+3,half-6,6,3,'#bfc5a5');l(-hw+4,half-5,-hw+2+6,half-5,shade,.6);}else{const x=-hw+6,y=half-6;ctx.beginPath();for(let i=0;i<10;i++){const angle=-Math.PI/2+i*Math.PI/5,rad=i%2?1.1:2.5;const xx=x+Math.cos(angle)*rad,yy=y+Math.sin(angle)*rad;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.closePath();ctx.fillStyle=a.country==='ussr'?'#ac654e':'#c0c5a5';ctx.fill();}
 for(const x of [-hw+2,hw-4])r(x,half-1,2,1.4,'#bd7757');ctx.restore();return true;
}
(function(){
 const oldInfantry=drawSkirmishDetailedInfantry,oldArtillery=drawSkirmishDetailedArtillery;
 drawSkirmishDetailedInfantry=function(ctx,cx,cy,size,u,faction){if(['shock','trench','inf_us_m60_team','inf_be_mag_team'].includes(u.type))return oldInfantry(ctx,cx,cy,size,u,faction);return drawSkirmishRoleInfantry(ctx,cx,cy,size,u,faction);};
 drawSkirmishDetailedArtillery=function(ctx,cx,cy,size,u,faction){if(['howitzer','mortargun','aa_gun'].includes(u.type))return oldArtillery(ctx,cx,cy,size,u,faction);const kind=fieldArtilleryProfile(u);return drawSkirmishReferenceArtillery(ctx,cx,cy,size,u,faction,kind)||oldArtillery(ctx,cx,cy,size,u,faction);};
})();
