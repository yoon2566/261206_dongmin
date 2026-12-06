// Detailed Rhine infantry: original tailored figures, shaded kit and distinct formations.
function drawRhineInfantry(ctx,cx,cy,size,u){
 if(drawRhineReferenceRole(ctx,cx,cy,size,u))return true;
 const west=getFactionKeyForOwner(u.owner)==='nato';
 const police=u.type==='eu_nato_police',civil=u.type==='eu_nato_citizen',ddr=u.type==='eu_ddr_rifle';
 const kind=police?'police':civil?'civil':ddr?'ddr':west?'nato':'warsaw';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);
 if(u.facing==='left'&&u.id!==-999)ctx.scale(-1,1);
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 e(0,25,24,6,'#0b201940');
 drawRhineDetailedFigure(ctx,12,-3,.72,kind);
 drawRhineDetailedFigure(ctx,-12,0,.79,kind);
 drawRhineDetailedFigure(ctx,0,8,1.04,kind);
 if(u.type==='recon'){
  r(-18,-8,4,10,'#344b3a');r(-17,-7,2,3,'#8b9a7b');l(-15,-8,-14,-30,'#263d2d',.7);
  r(-3,-10,2.8,2,'#253b32');r(1,-10,2.8,2,'#253b32');l(-.5,-9,1,-9,'#a1ad90',.6);
 }
 if(u.type==='trench'){
  for(let i=0;i<5;i++){const x=-20+i*9;const g=ctx.createLinearGradient(x,26,x,33);g.addColorStop(0,'#c6b88e');g.addColorStop(.5,'#9a8b65');g.addColorStop(1,'#645b43');e(x+4,29,5.5,3.7,g);l(x+1,27,x+7,27,'#dbcca2',.6);}
  r(-6,18,24,2.6,'#26392d');r(-7,18,7,4,'#617052');l(10,21,5,29,'#283c2f',1.2);l(10,21,15,29,'#283c2f',1.2);r(-14,22,6,5,'#7a704e');
 }
 ctx.restore();return true;
}
function drawRhineRemodeledModel(ctx,cx,cy,size,u){
 if(u.rhineBasePass||gameMode!=='campaign'||campaignId!=='europe_total_war')return false;
 if(u.category==='infantry')return drawRhineInfantry(ctx,cx,cy,size,u);
 // Keep vehicle-specific silhouettes (including prototypes), then add field fittings.
 let rendered=unitModelRegistry.drawBelow(300,ctx,cx,cy,size,u)||drawRestoredCampaignModel(ctx,cx,cy,size,{...u,rhineBasePass:true});
 if(!rendered&&UNITS[u.type]?.purchaseCategory==='supply'){drawFieldSupplyVehicle(ctx,cx,cy,size,u);rendered=true;}
 if(!rendered)return false;
 const west=getFactionKeyForOwner(u.owner)==='nato',base=west?'#566d52':'#6b7048',light=west?'#afbea0':'#bbb991',ink='#283b2c';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);if(u.type!=='hq')ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing]||0);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 if(u.category==='tank'||u.category==='artillery'){
  if(u.type!=='eu_nato_flak88'){
   for(const [x,y]of [[-10,12],[5,16]]){r(x,y,6,5,ink);r(x+.5,y+.5,5,4,base);l(x+1,y+1,x+5,y+4,light,.55);l(x+1,y+4,x+5,y+1,light,.55);}
   for(const x of [-12,11]){r(x,4,1.5,8,base);l(x+.4,4,x+.4,11,light,.55);}
   l(10,7,12,27,ink,.65);l(-8,21,7,21,light,.6);
   if(!west){r(-9,24,18,2,'#8b7854');l(-8,24,8,24,light,.65);}
   else{r(-8,0,4,3,ink);r(-7.5,.5,3,1,'#88a4a1');}
  }
 }else if(u.category==='air'){
  const heli=['cobra','hind'].includes(u.type);
  if(heli){r(-3,-12,6,6,'#294b4c');l(-2,-11,2,-9,'#b4c9bd',.8);for(const x of [-10,8]){r(x,5,3,8,base);l(x,6,x+2,6,light,.6);}}
  else{for(const x of [-12,10]){l(x,3,x,10,light,.6);l(x,11,x,17,ink,.6);}l(-2,-18,-2,-11,'#c7d8c9',.7);}
 }else if(u.type==='hq'){
  for(const x of [-22,-15]){r(x,20,6,5,base);l(x+.5,20.5,x+5,24,light,.5);}l(19,13,20,-19,ink,.9);l(15,-14,24,-14,light,.7);
 }
 ctx.restore();
 return rendered;
}
unitModelRegistry.register('rhine-remodel',300,function(ctx,cx,cy,size,u){
 if(u.rhineBasePass)return false;
 if(gameMode==='campaign'&&campaignId==='europe_total_war')return drawRhineRemodeledModel(ctx,cx,cy,size,u);
 // Unique Europe units also appear in the general encyclopedia outside a battle.
 if(!u.type.startsWith('eu_'))return false;
 const east=u.type.startsWith('eu_wp_')||u.type.startsWith('eu_hu_')||u.type==='eu_ddr_rifle';
 const side=east?'people':'nationalist';
 return withCampaignArchiveContext({campaign:'europe_total_war',mission:2,side},()=>drawRhineRemodeledModel(ctx,cx,cy,size,u));
});
// Install after legacy campaign wrappers so direct model callers use the same priority.
const rhineLegacyModel=drawRestoredCampaignModel;
drawRestoredCampaignModel=function(...args){return unitModelRegistry.draw(...args)||rhineLegacyModel(...args);};
