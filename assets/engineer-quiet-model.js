// Reference-inspired shoulder-carried spade and a relaxed, front-facing stance.
function drawQuietSkirmishEngineers(ctx,cx,cy,size,u,faction){
 const original=skirmishPersonnelProfile(u.type,faction),west=original.west;
 // Restrained contrast and sparse detail stay readable at actual tile size.
 const country=original.country,kit=country==='uk'?'field':country==='poland'?'clearance':west?'combat':'sapper';
 const palettes={usa:['#728169','#9da88a','#53664f','#969a77'],uk:['#74785d','#a3aa86','#495b47','#919574'],poland:['#7a8060','#a7ae87','#525e43','#999575'],ussr:['#7c8261','#a8ac87','#5a6647','#999975']};
 const colors=palettes[country]||[original.base,original.hi,original.shade,original.web];
 const a={...original,base:colors[0],hi:colors[1],shade:colors[2],web:colors[3]};
 const {r,l,e,p}=skirmishModelTools(ctx);
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);if(u.id!==-999&&u.facing==='left')ctx.scale(-1,1);
 function figure(x,y,k,lead){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  // A small flat pack, rather than several overlapping high-contrast accessories.
  r(-8,-8,15,15,a.shade);r(-7,-7,13,13,a.base);
  drawSkirmishDetailedSoldier(ctx,0,0,1,a,'unarmed');
  if(lead){
   // The blade sits behind the shoulder; the shaft crosses to the supporting hand.
   if(kit==='field'){
    // Field team: a compact pick and a rolled work rope.
    p([[-18,-23],[-10,-26],[-4,-23],[-11,-24],[-17,-21]],'#a8b1b4');l(-16,-23,-10,-25,'#e0e5e6',.6);
   }else{
    p([[-15,-25],[-7,-27],[-5,-22],[-8,-18],[-12,-19]],'#a8b1b4');
    l(-13,-24,-8,-25,'#e0e5e6',.6);l(-12,-20,-8,-19,'#737f85',.5);
   }
   l(-9,-20,5,9,'#a18e67',1.6);l(-8.7,-19,5.2,8,'#beb08a',.35);
   p([[-6,-8],[-10,-7],[-11,-1],[-6,2],[-2,-7],[-4,-10]],a.base);
   l(-9,-4,-7,-1,a.hi,.5);e(-3.5,-7.5,1.9,1.5,'#c5ab83');l(-3.5,-8,-2.7,-6.5,'#927b57',.35);
   // Resting right arm and low slung rifle do not hide the frontal legs.
   l(7,-4,9,6,a.base,3);e(9,7,1.7,1.5,'#c5ab83');
   l(11,-7,13,19,a.ink,1.2);p([[11,14],[14,14],[15,23],[11,23]],'#796646');l(11,-6,7,8,a.web,.65);
  }else{
   if(kit==='clearance'){
    // Clearance team: detector wand in the hand, cable routed to a small control box.
    l(9,5,17,25,'#7b8778',1.3);e(18,27,5,2,a.ink);e(18,27,3.7,1.1,a.web);r(7,7,5,5,a.shade);r(8,8,3,2,a.web);l(11,10,14,15,a.ink,.55);
   }else{
    r(7,6,8,7,a.shade);r(8,7,6,5,a.web);l(9,6,9,4,a.shade,.8);l(9,4,13,4,a.shade,.8);l(13,4,13,6,a.shade,.8);
    if(kit==='combat'){l(10,8,10,11,'#b3bbb3',.7);l(12,8,12,11,'#b3bbb3',.7);}
    if(kit==='sapper'){r(8.5,8,5,3,'#797a5d');l(9,9,13,9,'#b0ac85',.5);}
   }
   l(5,0,9,5,a.base,2.5);e(9,5,1.6,1.4,'#c5ab83');
  }
  ctx.restore();
 }
 figure(13,5,.8,false);figure(-11,1,1,true);
 // One muted cable coil; no bright tool spread or busy floor props.
 if(kit!=='clearance'){ctx.strokeStyle=a.web;ctx.lineWidth=.7;for(const radius of [2.2,3.4]){ctx.beginPath();ctx.ellipse(24,24,radius,radius,0,0,Math.PI*2);ctx.stroke();}}
 ctx.restore();return true;
}
