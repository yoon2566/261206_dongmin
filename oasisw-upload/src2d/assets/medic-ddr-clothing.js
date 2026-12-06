// Clothing-only pass: no roster, stats, actions or vehicle changes.
(function(){
 const profile=skirmishPersonnelProfile;
 skirmishPersonnelProfile=function(type,faction){const a=profile(type==='eu_ddr_rifle'?'aux_ddr_rifle':type,faction);return {...a,type};};
 const figure=drawSkirmishFrontFigure;
 drawSkirmishFrontFigure=function(ctx,x,y,k,a,kneel=false){
  figure(ctx,x,y,k,a,kneel);
  const medic=['inf_us_combat_medic','vietnam_medic'].includes(a.type),ddr=['aux_ddr_rifle','eu_ddr_rifle'].includes(a.type);if(!medic&&!ddr)return;
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);if(kneel)ctx.translate(-1,6);else ctx.rotate(x<0?-.025:.02);
  const {r,l,e,p,g}=skirmishModelTools(ctx),base=medic?'#74866a':'#91917a',hi=medic?'#b7c3a0':'#c2c0a2',shade=medic?'#435d45':'#646b57',web=medic?'#929575':'#777e69';
  // Loose jacket, collar and four working pockets. It is cloth, not a plate carrier.
  p([[-6,-11],[-3,-13],[3,-13],[7,-10],[8,5],[5,8],[-6,7],[-8,2]],g(-8,0,8,0,[shade,base,hi,base,shade]));
  for(const sign of [-1,1]){p([[sign*6,-10],[sign*9,-7],[sign*10,0],[sign*6,5],[sign*3,2],[sign*7,-1],[sign*5,-6]],g(-10,0,10,0,[shade,base,hi,base]));l(sign*8,-4,sign*7,-1,hi,.55);}
  p([[-3,-13],[0,-9],[-3,-7],[-5,-11]],hi);p([[3,-13],[0,-9],[2,-7],[5,-11]],base);l(0,-8,0,5,shade,.65);for(const yy of [-6,-2,2])e(.4,yy,.35,.35,hi);
  for(const [xx,yy,w,h]of [[-6,-7,4,5],[2,-7,4,5],[-6,1,4,5],[2,1,4,5]]){r(xx,yy,w,h,base);p([[xx,yy],[xx+w,yy],[xx+w-1,yy+1.4],[xx+1,yy+1.4]],hi);l(xx+.5,yy+2,xx+.5,yy+h,shade,.4);}
  if(ddr){
   // Fine brown rain strokes stay within the fabric silhouette.
   ctx.save();ctx.beginPath();ctx.moveTo(-6,-11);ctx.lineTo(-3,-13);ctx.lineTo(3,-13);ctx.lineTo(9,-7);ctx.lineTo(10,0);ctx.lineTo(6,7);ctx.lineTo(-7,7);ctx.lineTo(-10,0);ctx.lineTo(-9,-7);ctx.closePath();ctx.clip();
   for(let row=0;row<8;row++)for(let col=0;col<8;col++){const xx=-10+col*2.7+(row%2)*1.1,yy=-13+row*2.8;l(xx,yy,xx+.15,yy+1.6,'#69634d',.42);}ctx.restore();
   p([[-7,-20],[-5,-25],[2,-26],[6,-23],[7,-19],[3,-18],[-5,-18]],g(-7,-26,7,-18,['#bdc0a1','#8d967c','#596e56']));l(-6,-20,5,-20,'#d0cbae',.65);l(-4,-18,-3,-14,web,.6);l(4,-18,3,-14,web,.6);
   l(-5,-10,-2,6,web,1.5);l(5,-10,2,6,web,1.5);l(-5,-10,5,-10,hi,.5);r(-8,-8,2.6,.7,'#303c31');r(-8,-7.3,2.6,.7,'#a86a54');r(-8,-6.6,2.6,.7,'#c9b179');
   e(9,8,2,3,'#5d7056');
  }else{
   // Canvas helmet cover, cotton sleeves, medical armband and hanging aid satchel.
   p([[-6,-20],[-5,-24],[-2,-26],[3,-26],[5,-24],[6,-20],[4,-18],[-5,-18]],g(-6,-26,6,-18,[hi,base,shade]));for(const [xx,yy]of [[-4,-23],[1,-24],[3,-21]])p([[xx,yy],[xx+3,yy],[xx+1.5,yy+2]],'#536c4b');l(-5,-20,5,-20,'#abb994',.55);
   r(-10,-6,4,4,'#dddcc0');r(-8.5,-5.7,1,3.4,'#9f5e4d');r(-9.6,-4.6,3.2,1,'#9f5e4d');
   l(-5,-10,7,9,web,1.3);l(5,-10,-5,8,web,1);r(7,8,9,8,'#859777');r(8,9,7,1,hi);r(10.5,10,1.5,4.5,'#e0dec1');r(9,11.5,4.5,1.5,'#e0dec1');l(8,15,14,15,shade,.5);
   // No ammunition pouches; the medical aid bag remains role equipment.
  }
  r(-7,6,14,1.8,web);r(-1,6,2.3,1.8,'#bfc09e');l(-.5,6.4,.8,6.4,shade,.5);ctx.restore();
 };
 function draw(ctx,cx,cy,size,u){if(gameMode!=='campaign'||campaignId!=='europe_total_war'||u?.type!=='eu_ddr_rifle')return false;return drawSkirmishFrontRole(ctx,cx,cy,size,u,'soviet');}
 if(typeof unitModelRegistry!=='undefined')unitModelRegistry.register('ddr-rifle-clothing',580,draw);else if(typeof drawRestoredCampaignModel==='function'){const previous=drawRestoredCampaignModel;drawRestoredCampaignModel=function(...args){return draw(...args)||previous(...args);};}
})();
