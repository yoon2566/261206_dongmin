// Middle East ground models: squad silhouettes and top-down armour.
// Visual changes only; unit statistics and battle state remain untouched.
function getMiddleEastModelNation(u){
 if(['israel','egypt','syria'].includes(u.modelNation))return u.modelNation;
 if(getFactionKeyForOwner(u.owner)==='nato')return 'israel';
 // Mission 3 is the Syrian front; other Arab rosters are combined formations.
 return typeof campaignMission!=='undefined'&&campaignMission===3?'syria':'egypt';
}
function getMiddleEastTrenchVariant(u){
 const key=[u.type,u.id??[u.x||0,u.y||0].join(','),getMiddleEastModelNation(u)].join(':');
 let hash=2166136261;for(const char of key)hash=Math.imul(hash^char.charCodeAt(0),16777619);
 return (hash>>>0)%3;
}
function drawMiddleEastGroundModel(ctx,cx,cy,size,u,west){
 const infantry=u.category==='infantry';
 if(!infantry&&!['medium','af_su_t62','bmp1_guards','m113'].includes(u.type))return false;
 const ink='#283a30',base=west?'#96916b':'#8b895e',hi=west?'#d4c89a':'#bdb789',shade=west?'#6b714f':'#5b6546',steel='#65756a';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/(infantry?24:27),size/(infantry?24:27));
 ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing]||0);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.8;ctx.stroke();};
 const gradient=(x,y,a,b,colors)=>{const g=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;};
 const hatch=(x,y,a=3)=>{e(x,y,a+1,a+1,ink);e(x-.4,y-.5,a,a,base);l(x-a+1,y-.6,x+a-1,y-.6,hi,.65);};
 e(2,10,infantry?25:23,infantry?18:28,'#172b2445');
 if(infantry){
  ctx.restore();
  if(drawMiddleEastReferenceRole(ctx,cx,cy,size,u))return true;
  ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);
  if(u.facing==='left'&&u.id!==-999)ctx.scale(-1,1);
  const kind=getMiddleEastModelNation(u),at=u.type==='me_il_at_team',reserve=u.type==='me_il_reserve_rifle';
  // Same tailored figures as the approved detailed models; vary formation by role.
  if(at){drawMiddleEastDetailedFigure(ctx,-11,5,.91,kind);drawMiddleEastDetailedFigure(ctx,11,1,.91,kind);}
  else if(reserve){drawMiddleEastDetailedFigure(ctx,-9,4,.92,kind);drawMiddleEastDetailedFigure(ctx,12,0,.84,kind);}
  else{drawMiddleEastDetailedFigure(ctx,12,-3,.72,kind);drawMiddleEastDetailedFigure(ctx,-12,0,.79,kind);drawMiddleEastDetailedFigure(ctx,0,8,1.04,kind);}
  if(at){
   // Seated launcher, optical sight, folded tripod and spare missile case.
   for(const x of [-9,9]){l(1,15,x,28,ink,1.5);l(1,15,x,28,steel,.7);}l(1,15,4,31,ink,1.5);
   r(-4,6,11,10,shade);r(-3,7,9,8,base);r(0,-15,5,31,ink);r(.6,-14,3.8,29,shade);l(1,-13,1,13,hi,.8);
   r(-2,-17,9,4,ink);r(-1,-16,7,2,steel);r(5,0,7,4,ink);r(7,.5,4,2,'#7f9990');
   r(-19,22,11,5,shade);l(-18,23,-9,23,hi,.7);for(const x of [-16,-11])l(x,22,x,27,ink,.8);
  }
  if(u.type==='me_il_paratrooper'){
   for(const [x,y]of [[-17,7],[13,5]]){r(x,y,5,8,shade);l(x+.7,y+.5,x+.7,y+7,hi,.7);r(x+1,y+2,3,2,base);}
  }
  ctx.restore();return true; }else{
  const bmp=u.type==='bmp1_guards',apc=u.type==='m113',t62=u.type==='af_su_t62'||(!west&&u.type==='medium');
  // Independent track rows and road wheels, visible at the normal tile size.
  for(const x of [-19,13]){r(x,-27,6,55,ink);for(let y=-25;y<28;y+=4)l(x+.5,y,x+5.5,y,steel,.8);for(let y=-20;y<25;y+=9)e(x+3,y,1.8,3,shade);}
  p([[-13,-23],[-9,-29],[9,-29],[13,-23],[13,26],[-13,26]],gradient(-13,0,13,0,[shade,base,hi,base,shade]));
  p([[-12,-22],[-8,-27],[8,-27],[12,-22],[11,-13],[-11,-13]],hi);
  l(-11,-12,-11,23,hi,.8);l(11,-12,11,23,shade,1.3);
  r(-9,15,18,10,shade);for(let y=16;y<25;y+=2)l(-8,y,8,y,hi,.6);
  if(apc){
   r(-10,-13,20,29,shade);r(-9,-12,18,26,base);hatch(-5,-15,3);hatch(5,0,4);l(5,-2,5,-19,ink,1.5);
   for(const y of [6,11]){r(-7,y,14,3,hi);l(-7,y+3,7,y+3,shade,.7);}l(0,18,0,25,ink,1);
  }else if(bmp){
   r(-11,-19,8,11,shade);for(let y=-18;y<-9;y+=2)l(-10,y,-4,y,hi,.6);
   e(3,-4,8,8,ink);e(2.6,-4.5,7,7,base);l(3,-8,3,-28,ink,3);l(2.7,-8,2.7,-27,hi,1.1);
   r(5,-13,7,3,ink);r(6,-12.7,5,1.5,steel);hatch(-6,2,2.5);
   for(const x of [-6,5])for(const y of [10,18]){r(x-3,y-3,6,5,hi);l(x-2,y-1,x+2,y-1,shade,.6);}
  }else{
   if(t62){e(0,-2,13,12,ink);e(-.4,-3,12,11,shade);e(-1,-4,10.8,9.4,gradient(-12,-10,10,8,[hi,base,shade]));l(-9,-7,-7,-10,hi,.7);l(7,1,9,5,shade,1.3);}
   else{p([[-12,-10],[-7,-17],[7,-17],[13,-8],[12,10],[7,15],[-8,14],[-12,8]],ink);e(0,-2,11,14,base);p([[-9,-10],[-5,-14],[6,-14],[10,-8],[9,1],[-9,1]],hi);r(-9,10,18,6,shade);for(let x=-8;x<9;x+=4)l(x,10,x,16,hi,.6);}
   r(-2,-38,4,29,ink);r(-1.4,-37,2.8,27,base);l(-1,-36,-1,-12,hi,.8);r(-3,-23,6,4,shade);
   if(!t62){r(-3,-39,6,3,ink);l(-2,-38,2,-38,steel,.6);}
   hatch(-6,1,3);hatch(6,-3,2.7);l(7,-7,7,-18,ink,1.8);l(9,5,12,26,ink,.7);
   for(const x of [-11,8]){r(x,6,3,8,shade);l(x+.3,7,x+2.5,7,hi,.7);}
   // Cast texture, welded seams, towing eyes and strapped field equipment.
   for(let i=0;i<14;i++){const x=((i*7)%19)-9,y=((i*11)%20)-10;e(x,y,.28,.22,i%2?hi:shade);}
   for(const x of [-9,9]){e(x,-23,1.2,1.5,ink);e(x,-23,.6,.9,steel);l(x,18,x,22,ink,.6);}
   r(-10,20,20,3,shade);for(let x=-9;x<10;x+=3)l(x,20,x,23,hi,.5);
   for(const x of [-11,7]){r(x,11,4,6,shade);r(x+.6,11.6,2.8,4.8,base);l(x+1,12,x+3,16,hi,.5);}
   l(-10,25,9,25,ink,1.2);l(-9,24.5,8,24.5,hi,.6);
  }
 }
 ctx.restore();return true;
}
(function(){
 if(typeof unitModelRegistry!=='undefined'){
  unitModelRegistry.register('middle-east-ground',350,function(ctx,cx,cy,size,u){
   return gameMode==='campaign'&&campaignId==='middle_east_1973'&&drawMiddleEastGroundModel(ctx,cx,cy,size,u,getFactionKeyForOwner(u.owner)==='nato');
  });return;
 }
 if(typeof drawRestoredCampaignModel!=='function')return;
 const previous=drawRestoredCampaignModel;
 drawRestoredCampaignModel=function(ctx,cx,cy,size,u){
  if(gameMode==='campaign'&&campaignId==='middle_east_1973'&&drawMiddleEastGroundModel(ctx,cx,cy,size,u,getFactionKeyForOwner(u.owner)==='nato'))return true;
  return previous(ctx,cx,cy,size,u);
 };
})();
