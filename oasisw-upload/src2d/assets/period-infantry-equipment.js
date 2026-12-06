// Late-1980s general-battle visual interpretation; sources/limits in PERIOD_INFANTRY_AUDIT.md.
function periodInfantryWeapon(a,scoped=false){
 if(scoped)return 'svd';
 return ({west_germany:'g3',france:'famas',uk:a.type==='nato_uk_sas'?'m16':'l85',italy:'bm59',belgium:'fal',east_germany:'akm',poland:'akm',hungary:'akm',romania:'pm63',ussr:'ak74'})[a.country]|| (a.west?'m16':'akm');
}
function drawPeriodInfantryWeapon(ctx,a,scoped=false){
 const {r,l,e,p}=skirmishModelTools(ctx),kind=periodInfantryWeapon(a,scoped),ink='#27352f',metal='#687368',wood='#9b7048',green='#667456';
 // Muzzle points up. Caller supplies the natural carry angle and the hands.
 const ak=['akm','ak74','amd65','pm63'].includes(kind),bull=['famas','l85'].includes(kind);
 if(bull){
  r(-2.6,-14,5.2,23,green);p([[-2.6,5],[3,5],[3,14],[-3,14]],green);
  r(2,5,2.8,7,ink);r(1,-2,2.2,4,ink);l(0,-27,0,-14,ink,1.5);
  if(kind==='famas'){l(-4,-16,-4,-6,ink,1);l(-4,-16,3,-16,ink,1.2);l(3,-16,3,-6,ink,1);l(-2,-18,-5,-11,metal,.7);l(2,-18,5,-11,metal,.7);}
  else{r(-4,-15,2.5,7,ink);e(-2.8,-15,1.5,.8,'#779283');l(-2,-11,0,-11,metal,.7);}
 }else if(ak){
  const short=kind==='amd65',end=short?-23:-29,stock=kind==='ak74'?'#876146':wood;
  p([[-2,5],[1.6,5],[2,14],[-3,15]],stock);r(-1.9,-11,3.8,17,ink);
  r(-1.8,-19,3.6,9,kind==='amd65'?metal:stock);l(0,end,0,-19,ink,1.7);l(-1.4,-24,-1.4,-16,metal,.65);
  p([[1,-1],[4,0],[5,4],[5,8],[3,11],[1.4,9],[2,5]],kind==='ak74'?'#9f6b45':ink);
  if(kind==='ak74'){r(-1.7,-31,3.4,3,ink);l(-1.7,-30,1.7,-30,metal,.5);}
  if(kind==='pm63')p([[-1.5,-13],[-5,-8],[-4,-5],[-1,-8]],wood);
  if(short){r(-2,-25,4,3,ink);r(-4,-17,2.4,6,ink);l(-2,7,-4,14,metal,.8);l(-4,14,2,14,metal,.8);}
 }else if(kind==='bm59'){
  // Garand-derived wooden fore-end, exposed receiver, detachable box magazine.
  p([[-2.6,-20],[1.8,-20],[2.2,5],[4,13],[1,15],[-3,7]],wood);
  r(-1.7,-13,3.4,18,ink);l(0,-32,0,-20,ink,1.6);r(-1.6,-34,3.2,4,ink);
  r(1,-1,3.5,7,ink);l(-2,-22,-5,-15,metal,.7);l(2,-22,5,-15,metal,.7);
 }else if(kind==='svd'){
  p([[-3,4],[2,4],[3,16],[-3,16]],wood);p([[-1,7],[.7,7],[1,13],[-1,13]],a.base);
  r(-1.7,-13,3.4,18,ink);r(-1.9,-21,3.8,9,wood);for(let y=-20;y<-13;y+=2)r(-1,y,2,.6,ink);
  l(0,-35,0,-21,ink,1.3);r(-1,-32,2,1.5,metal);r(1,-1,3,6,ink);r(-5,-17,2,10,ink);e(-4,-17,1.5,.8,'#6b9585');l(-3,-13,0,-13,metal,.7);
 }else{
  const ar=['m16','car15'].includes(kind),top=kind==='car15'?-24:-31;
  p([[-2.3,5],[1.5,5],[2.5,14],[-3,14]],ar?ink:green);r(-1.8,-12,3.6,18,ink);
  r(-2,-21,4,10,ar?ink:green);for(let y=-20;y<-12;y+=2)l(-1.5,y,1.5,y,metal,.45);
  l(0,top,0,-21,ink,1.5);r(-1,top+2,2,1,ink);r(1,0,3,ar?7:5,ink);r(-3,1,2,4,ink);
  if(ar){l(-4,-12,-4,-5,ink,1);l(-4,-12,-1,-12,ink,1);l(-1,-12,-1,-5,ink,1);l(-1.4,top+3,-3,top+7,ink,.8);}
  if(kind==='g3')l(1,-22,3,-18,metal,.7);
 }
 l(-1.2,-10,-1.2,2,metal,.45);
}
(function(){
 const priorProfile=skirmishPersonnelProfile,priorFigure=drawSkirmishFrontFigure;
 const preserved=new Set(['shock','trench','inf_us_m60_team','inf_be_mag_team']);
 skirmishPersonnelProfile=function(type,faction){
  const a=priorProfile(type,faction);if(preserved.has(type))return a;
  if(type==='nato_uk_sas')a.role='special';
  if(type==='eu_nato_police'||type==='eu_nato_citizen')a.country='west_germany';
  const palettes={west_germany:['#727957','#b2b895','#485440'],france:['#75815e','#b8c39a','#4b5d45'],uk:['#7d8160','#b4bb8c','#475b42'],hungary:['#8a8966','#c1bf96','#565e43']};
  if(palettes[a.country])[a.base,a.hi,a.shade]=palettes[a.country];
  return a;
 };
 drawSkirmishFrontFigure=function(ctx,x,y,k,a,kneel=false){
  priorFigure(ctx,x,y,k,a,kneel);
  if(preserved.has(a.type)||['wp_ro_guard','wp_hu_capital','mountain'].includes(a.type))return;
  // Cloth-only patches avoid the face, gloves, weapon, and existing belt pouches.
  ctx.save();ctx.translate(x,y+(kneel?6:0));ctx.scale(k,k);const {p,l,r}=skirmishModelTools(ctx);
  if(a.country==='uk'||a.country==='usa'){
   ctx.save();ctx.beginPath();ctx.rect(-6,-11,12,10);ctx.clip();
   for(const [xx,yy]of [[-6,-10],[1,-8],[-3,-4],[4,-2]]){p([[xx,yy],[xx+4,yy-1],[xx+6,yy+2],[xx+2,yy+3]],'#536443');l(xx+1,yy+1,xx+4,yy+2,'#776548',1.3);l(xx+3,yy,xx+5,yy+1,'#344638',.8);}ctx.restore();
  }
  // West German pre-1991 olive combat dress: deliberately no Flecktarn dots.
  if(a.country==='west_germany')for(const xx of [-5,2]){r(xx,-7,3.5,4,a.base);l(xx,-6,xx+3.5,-6,a.hi,.6);}
  ctx.restore();
 };
})();
