// Each unit has its own equipment layout. Coordinates are in the figure's local frame,
// so standing/kneeling poses, scale and arm/weapon occlusion are preserved.
const INDIVIDUAL_UNIT_POUCHES={
 shock:{usa:[[-7,3,4,5.5,-.08],[4,3,3.5,5.5,.09]],ussr:[[-8,2,5,7,-.06],[4,4,3,4,.08]]},
 trench:{usa:[[-8,3,3.5,5,-.12],[4,4,3.5,5,.12]],ussr:[[-8,3,4,6,-.1],[4,4,3.5,5,.1]]},
 recon:{usa:[[-8,5,3,4.5,-.15],[5,5,2.5,4,.12]],ussr:[[-8,4,4,5.5,-.12]]},
 mountain:{usa:[[-8,3,3.5,5.5,-.1],[5,4,3,5,.14]],ussr:[[-8,3,4.5,6.5,-.08],[5,5,3,4,.12]]},
 flamethrower:{usa:[[-8,5,3,4,-.12]],ussr:[[5,5,3.5,4.5,.12]]},
 logistics:{usa:[[-8,5,3,4,-.1]],ussr:[[5,5,3.2,4.5,.1]]},
 engineer:{usa:[[-8,4,3.5,5,-.1],[5,5,2.5,4,.13]],ussr:[[-8,4,4,5.5,-.1]]},
 airborne:{usa:[[-8,2,3.7,6,-.1],[4,2,3.7,6,.1]],ussr:[[-8,2,4.5,6.5,-.08],[4,4,3,4.5,.1]]},
 spetsnaz:{ussr:[[-8,2,4,5.5,-.1],[4,3,3.5,5,.09]]},
 atgm:{usa:[[-8,5,3,4.5,-.15]],ussr:[[-8,4,4.2,5.8,-.12]]},
 inf_us_m60_team:{usa:[[-8,4,3.3,5,-.1],[5,5,2.8,4,.12]]},
 inf_us_combat_medic:{usa:[[5,5,3,4,.1]]},
 inf_su_ags17:{ussr:[[-8.5,4.5,3.6,5.2,-.16]]},
 inf_su_svd:{ussr:[[4.8,4,3.8,5.8,.13]]}
};
function individualUnitPouchLayout(a,role){
 return []; // User preference: no wearable ammunition pouches on any infantry.
 if(!['headquarters','defense','multiplayer'].includes(gameMode))return [];
 const layout=(INDIVIDUAL_UNIT_POUCHES[a.type]?.[a.country]||[]).map(([x,y,w,h,angle])=>[
  x<0?Math.max(-8,x):Math.min(5,x),Math.max(4,Math.min(5,y)),Math.min(4,w*.86),Math.min(5.2,h*.8),angle*.65
 ]);
 // Assistant's carried box occupies the front belt; only one small side pouch remains.
 if(role==='ammunition'||role==='supply'||role==='medic')return layout.slice(-1).map(([x,y,w,h,angle])=>[x<0?-8:5,Math.max(5,y),Math.min(3,w),Math.min(4.5,h),angle]);
 return layout;
}
function drawIndividualUnitPouches(ctx,a,role){
 for(const [x,y,w,h,angle]of individualUnitPouchLayout(a,role)){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);drawReferenceFieldPouch(ctx,0,0,w,h,a.country);ctx.restore();
  // Two narrow belt loops, rather than a bag floating on the thigh.
  const {l}=skirmishModelTools(ctx);for(const dx of [w*.25,w*.75]){l(x+dx,4.7,x+dx,y+.6,a.web,.5);l(x+dx+.2,4.7,x+dx+.2,y+.6,a.hi,.2);}
 }
}
