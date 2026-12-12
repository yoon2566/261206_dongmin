// Campaign-only aerial personnel art (appearance only; stats, sizes, hit areas and facing are untouched).
//  1. Cavalry (eu_wp_cavalry): drawn from above like the campaign infantry squads -- three horses with riders.
//     headquarters-overhead-infantry.js skips /cavalry|horse/, so campaign cavalry fell back to the upright
//     frontal card of rhine-soviet-cavalry.js. Outside campaign that card is kept.
//  2. Campaign infantry: drawHeadquartersOverheadInfantry is reused as is (uniform remaps from
//     campaign-uniform-corrections.js still apply), with a dark silhouette pass under it, a soft cast shadow
//     instead of the dark halo, a crisper helmet rim, and a small fixed per-soldier spacing/pose offset.
// Skirmish, headquarters, defense, multiplayer and the tutorial never reach this code (gameMode check).
(function(){
 if(typeof unitModelRegistry==='undefined')return;
 const api={enabled:true};
 // Campaign squads are drawn larger inside their unchanged tile/hit area so soldiers read at 1x.
 const SQUAD_SCALE=1.24;
 const isCampaign=()=>api.enabled&&typeof gameMode!=='undefined'&&gameMode==='campaign';
 const ROT={up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2};
 // Local offset that points to the screen's lower right whatever the facing rotation (fixed sun direction).
 const shadowOffset=(ctx,len)=>{try{const m=ctx.getTransform(),det=m.a*m.d-m.b*m.c;if(!det)return [len*.6,len*.8];const k=Math.hypot(m.a,m.b)*len,wx=k*.6,wy=k*.8;return [(m.d*wx-m.c*wy)/det,(-m.b*wx+m.a*wy)/det];}catch(e){return [len*.6,len*.8];}};
 const hash=(n)=>{let h=(Number(n)|0)*2654435761>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return (h>>>0)/4294967295;};

 // ------------------------------------------------------------------ cavalry, seen from above (front is -y)
 const CAV_TYPE='eu_wp_cavalry';
 const COATS=[['#7a5233','#a07450','#4f3420'],['#8b5a35','#b27d52','#5a3a22'],['#5b4030','#7f5f48','#382619']];
 function drawAerialCavalry(ctx,x,y,size,u){
  const cloth='#918660',light='#b6ad81',dark='#626442',ink='#1d2a21',leather='#5b4129',skin='#bda580',metal='#2f3d36';
  const e=(a,b,rx,ry,c,rot=0)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(a,b,rx,ry,rot,0,Math.PI*2);ctx.fill();};
  const l=(a,b,c,d,col,w=1)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();};
  const r=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h);};
  function horseBody(){ // one path: hindquarters, barrel, shoulders
   ctx.beginPath();
   ctx.moveTo(0,-9.4);
   ctx.bezierCurveTo(3.4,-9.4,4.6,-6.6,4.4,-3.6);
   ctx.bezierCurveTo(4.2,-.6,4.5,2.4,4.9,5.2);
   ctx.bezierCurveTo(5.3,8.6,3.6,11.2,0,11.4);
   ctx.bezierCurveTo(-3.6,11.2,-5.3,8.6,-4.9,5.2);
   ctx.bezierCurveTo(-4.5,2.4,-4.2,-.6,-4.4,-3.6);
   ctx.bezierCurveTo(-4.6,-6.6,-3.4,-9.4,0,-9.4);
   ctx.closePath();
  }
  function horseman(hx,hy,k,coat,stride,turn,lead){
   ctx.save();ctx.translate(hx,hy);ctx.rotate(turn);ctx.scale(k,k);
   ctx.lineCap='round';ctx.lineJoin='round';
   // Soft cast shadow (sun from the upper left), offset so the silhouette reads against any terrain.
   {const [sx,sy]=shadowOffset(ctx,3.2);ctx.save();ctx.translate(sx,sy);}ctx.fillStyle='rgba(12,22,15,.30)';horseBody();ctx.fill();
   ctx.beginPath();ctx.ellipse(0,-15.5,2.4,6.6,0,0,Math.PI*2);ctx.fill();ctx.restore();
   // Hooves/legs just visible beyond the barrel, in a walking stride.
   for(const [lx,ly,s] of [[-3.2,-7.2,1],[3.2,-7.2,-1],[-3.4,8.6,-1],[3.4,8.6,1]]){
    const dy=s*stride;l(lx,ly,lx*1.12,ly+dy*1.6,coat[2],2.3);e(lx*1.14,ly+dy*1.9,1.15,1.35,ink);
   }
   // Tail, swinging slightly.
   ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,10.4);ctx.quadraticCurveTo(stride*1.2,14,stride*.6,17.6);ctx.stroke();
   ctx.strokeStyle='#2f2219';ctx.lineWidth=2.1;ctx.stroke();
   // Neck and head with the forward-pointing ears; outlined for a crisp silhouette at game scale.
   ctx.beginPath();ctx.moveTo(-2.9,-7.6);ctx.quadraticCurveTo(-2.3,-12.5,-1.75,-15.4);ctx.lineTo(1.75,-15.4);ctx.quadraticCurveTo(2.3,-12.5,2.9,-7.6);ctx.closePath();
   ctx.fillStyle=coat[0];ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.9;ctx.stroke();
   ctx.beginPath();ctx.ellipse(0,-18.4,1.95,4.1,0,0,Math.PI*2);
   const head=ctx.createLinearGradient(-2,0,2,0);head.addColorStop(0,coat[2]);head.addColorStop(.45,coat[1]);head.addColorStop(1,coat[2]);
   ctx.fillStyle=head;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.8;ctx.stroke();
   e(0,-21.6,1.45,1.25,'#3a2a1e');
   for(const s of [-1,1]){ctx.fillStyle=coat[2];ctx.beginPath();ctx.moveTo(s*.8,-15.4);ctx.lineTo(s*1.9,-17.8);ctx.lineTo(s*1.9,-15.2);ctx.closePath();ctx.fill();}
   l(0,-8,0,-15.6,'#2f2219',1.25); // mane along the crest
   // Barrel and quarters.
   horseBody();const body=ctx.createLinearGradient(-5,0,5,0);body.addColorStop(0,coat[2]);body.addColorStop(.32,coat[0]);body.addColorStop(.55,coat[1]);body.addColorStop(.78,coat[0]);body.addColorStop(1,coat[2]);
   ctx.fillStyle=body;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=1;ctx.stroke();
   l(0,4.6,0,10.6,coat[2],.6); // croup line
   // Saddle cloth, saddle, rolled greatcoat behind the rider, saddlebags.
   ctx.beginPath();ctx.moveTo(-4.3,-4.6);ctx.lineTo(4.3,-4.6);ctx.lineTo(4.6,4.2);ctx.lineTo(-4.6,4.2);ctx.closePath();ctx.fillStyle=dark;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.55;ctx.stroke();
   l(-4.1,-4.1,4.1,-4.1,light,.45);
   e(0,-.4,3.1,4,leather);e(-.6,-1.1,2,2.8,'#7a5838');
   ctx.strokeStyle=ink;ctx.lineWidth=3.6;ctx.beginPath();ctx.moveTo(-4,4.6);ctx.quadraticCurveTo(0,6.6,4,4.6);ctx.stroke();
   ctx.strokeStyle='#8f8761';ctx.lineWidth=2.6;ctx.stroke();ctx.strokeStyle='#b0a77c';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(-3.4,4.4);ctx.quadraticCurveTo(0,6.1,3.4,4.4);ctx.stroke();
   r(-5.9,1.4,1.9,3.4,'#4f4a33');r(4,1.4,1.9,3.4,'#4f4a33');
   // Sabre scabbard along the left flank and carbine sling on the rider's back.
   l(-4.9,-3.6,-5.6,6.4,ink,1.25);l(-4.9,-3.4,-5.5,6,'#5e6a5f',.55);e(-4.85,-4.2,.8,.7,'#a99c6c');
   // Rider: legs over the flanks, shoulders, arms holding the reins, helmet on top.
   for(const s of [-1,1]){
    l(s*2.4,.8,s*4.8,1.2,dark,2.6);l(s*4.8,1.2,s*5.2,3.6,'#27302a',2.2);
   }
   e(0,-.9,4.3,2.9,ink);
   const coatG=ctx.createLinearGradient(-4,0,4,0);coatG.addColorStop(0,dark);coatG.addColorStop(.38,cloth);coatG.addColorStop(.7,cloth);coatG.addColorStop(1,dark);
   e(0,-.9,3.75,2.45,coatG);
   for(const s of [-1,1]){
    l(s*3.3,-1.6,s*3.1,-4.2,cloth,1.7);l(s*3.1,-4.2,s*1.7,-6.2,cloth,1.45);e(s*1.6,-6.5,.85,.8,skin);
    l(s*1.6,-6.6,s*1.4,-17.4,'#2a1f17',.4); // reins to the bit
   }
   l(-3.2,1,3.3,-2.6,'#3b3a28',.9); // sling
   ctx.save();ctx.translate(-1.6,.9);ctx.rotate(-.95);r(-.6,-1.2,7.4,1.2,metal);r(-3.2,-1.1,2.8,1.2,'#7a5a3a');r(6.8,-1,2.2,.7,ink);ctx.restore();
   // SSh-68 helmet, same palette as the campaign Soviet rifle squads.
   e(0,-1.6,2.55,2.6,ink);
   const helm=ctx.createRadialGradient(-.8,-2.6,.3,0,-1.6,2.6);helm.addColorStop(0,light);helm.addColorStop(.6,cloth);helm.addColorStop(1,dark);
   e(0,-1.6,2.2,2.25,helm);l(-1.6,-1.6,1.6,-1.6,dark,.35);
   if(lead){e(2.5,1.3,.75,.75,'#c9b27a');}
   ctx.restore();
  }
  const f=u&&u.id===-999?'up':(u&&u.facing)||'up';
  const seed=hash(u&&u.id);
  ctx.save();ctx.translate(x,y);ctx.scale(size/24,size/24);ctx.rotate(ROT[f]??0);
  const coatOf=i=>COATS[Math.floor(hash((u&&u.id||0)*7+i)*COATS.length)%COATS.length];
  // Loose wedge: two flankers behind, the lead horse ahead; slight spacing and heading differences.
  horseman(-9,7+seed*1.2,.8,coatOf(1),-1,-.05+seed*.06,false);
  horseman(9.2,6.2-seed,.8,coatOf(2),1,.04-seed*.05,false);
  horseman(.3,-5.6,.82,coatOf(0),.6,.02,true);
  ctx.restore();
 }
 unitModelRegistry.register('campaign-aerial-cavalry',990,function(ctx,x,y,size,u){
  if(!isCampaign()||!u||u.type!==CAV_TYPE)return false;
  drawAerialCavalry(ctx,x,y,size,u);return true;
 });

 // ------------------------------------------------------------------ motorcycle regiment (kp_motorcycle), seen from above
 // The Korean-war art shows a sidecar outfit (rider + passenger), so two sidecar rigs ride in a staggered pair.
 const BIKE_TYPE='kp_motorcycle';
 const NK_DEFAULT=['#a08d5c','#cdb989','#6c5f3f'];
 function drawAerialMotorcycle(ctx,x,y,size,u){
  const spec=typeof window.getCampaignUniformSpec==='function'?window.getCampaignUniformSpec(u):null;
  const [cloth,light,dark]=spec&&spec.cloth||NK_DEFAULT;
  const ink='#141c16',paint='#66724f',paintHi='#9aa77a',paintSh='#3e4832',tyre='#1b1f1c',chrome='#a9ae9c',skin='#bda580',wood='#9a7448',gun='#56605a';
  const headFn=window.campaignUniformCorrections&&window.campaignUniformCorrections.drawTopHead;
  const e=(a,b,rx,ry,c,rot=0)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(a,b,rx,ry,rot,0,Math.PI*2);ctx.fill();};
  const l=(a,b,c,d,col,w=1)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();};
  const rr=(a,b,w,h,rad,c,stroke)=>{ctx.beginPath();if(ctx.roundRect)ctx.roundRect(a,b,w,h,rad);else ctx.rect(a,b,w,h);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.7;ctx.stroke();}};
  function head(hx,hy,k){
   e(hx,hy,2.55*k,2.65*k,ink);
   if(headFn){ctx.save();ctx.translate(hx,hy);ctx.scale(.56*k,.56*k);ctx.translate(0,6.1);headFn(ctx,{kind:'pilotka',c:[cloth,light,dark]});ctx.restore();}
   else e(hx,hy,2.2*k,2.3*k,cloth);
   e(hx-.7*k,hy-.9*k,.7*k,.45*k,'rgba(246,244,222,.3)');
  }
  function torso(tx,ty,k){
   e(tx,ty,3.9*k,2.6*k,ink);
   const g=ctx.createLinearGradient(tx-3.6*k,0,tx+3.6*k,0);g.addColorStop(0,dark);g.addColorStop(.38,cloth);g.addColorStop(.62,light);g.addColorStop(1,dark);
   e(tx,ty,3.4*k,2.15*k,g);
  }
  function rig(rx,ry,turn,seed){
   ctx.save();ctx.translate(rx,ry);ctx.rotate(turn);ctx.lineCap='round';ctx.lineJoin='round';
   // Soft cast shadow of the whole outfit.
   {const [sx,sy]=shadowOffset(ctx,2.8);ctx.save();ctx.translate(sx,sy);ctx.fillStyle='rgba(10,20,14,.30)';
    ctx.beginPath();ctx.ellipse(0,-1,3.6,12.5,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(7.4,.2,4.2,7.2,0,0,Math.PI*2);ctx.fill();ctx.restore();}
   // Sidecar frame and its wheel (right side).
   l(2,-3.5,6,-3,ink,1.6);l(2,5,6,4.5,ink,1.6);l(2,-3.5,6,-3,paintSh,.8);l(2,5,6,4.5,paintSh,.8);
   rr(10.4,-.6,2.2,5.6,1,tyre);l(11.5,-.2,11.5,4.6,'#4a4f49',.5);
   // Front and rear wheels seen edge-on, fork, mudguards.
   rr(-1.3,-14.6,2.6,7,1.2,tyre);rr(-1.4,5.2,2.8,7.6,1.2,tyre);
   rr(-1.1,-13.4,2.2,4.6,1,paint);rr(-1.2,6.4,2.4,5.4,1,paint);l(0,-13,0,-9.4,paintHi,.6);
   // Frame, engine block, exhaust and fuel tank.
   rr(-2.7,-2.4,5.4,4.4,1,'#3a403a',ink);l(-2.4,-1.2,2.4,-1.2,chrome,.45);l(-2.4,.6,2.4,.6,chrome,.45);
   l(-2.9,1.4,-3.4,9.6,ink,1.7);l(-2.9,1.4,-3.4,9.6,chrome,.85);
   ctx.beginPath();ctx.ellipse(0,-4.8,2.3,3.1,0,0,Math.PI*2);const tank=ctx.createLinearGradient(-2.3,0,2.3,0);tank.addColorStop(0,paintSh);tank.addColorStop(.45,paintHi);tank.addColorStop(1,paintSh);ctx.fillStyle=tank;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.7;ctx.stroke();
   e(0,-9.3,1.05,.8,'#d9d2a8');l(-5,-8,5,-8,ink,1.3);l(-4.7,-8,4.7,-8,chrome,.6);e(-5,-8,.75,.75,'#262b26');e(5,-8,.75,.75,'#262b26');
   rr(-1.7,2.2,3.4,4.2,1.4,'#3b2c20',ink);rr(-1.6,7.2,3.2,2.6,.6,'#5b4a35');
   // Sidecar tub with passenger and pintle-mounted DP machine gun (drum magazine on top).
   ctx.beginPath();ctx.moveTo(7.6,-8.6);ctx.bezierCurveTo(10.6,-8.2,11,-3,10.8,2.6);ctx.bezierCurveTo(10.6,6.6,9,7.6,7.4,7.6);ctx.bezierCurveTo(5.6,7.6,4.4,6.4,4.4,2.6);ctx.bezierCurveTo(4.4,-3,4.8,-8.2,7.6,-8.6);ctx.closePath();
   const tub=ctx.createLinearGradient(4.4,0,10.8,0);tub.addColorStop(0,paintSh);tub.addColorStop(.5,paintHi);tub.addColorStop(1,paintSh);ctx.fillStyle=tub;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.8;ctx.stroke();
   e(7.6,1.6,2.2,3.4,'#262b24');
   torso(7.6,2.4,1);
   l(7.6,-4.6,7.6,-13.2,ink,1.25);l(7.6,-4.6,7.6,-12.6,gun,.65);e(7.6,-5.3,1.75,1.75,ink);e(7.6,-5.3,1.35,1.35,gun);e(7.6,-5.3,.4,.4,ink);
   for(const s of [-1,1]){l(7.6+s*2.9,1.6,7.6+s*1.3,-3.4,ink,1.6);l(7.6+s*2.9,1.6,7.6+s*1.3,-3.4,cloth,1.05);e(7.6+s*1.2,-3.7,.65,.65,skin);}
   head(7.6,1.6,1.05);
   // Rider: knees along the tank, arms to the grips, carbine slung across the back.
   for(const s of [-1,1]){l(s*2.3,2.2,s*2.9,-2.4,dark,1.9);e(s*2.9,-2.9,.9,1.1,'#22291f');}
   torso(0,2.6,1.2);
   for(const s of [-1,1]){l(s*3.6,2,s*4.2,-2.6,ink,1.7);l(s*4.2,-2.6,s*4.6,-7.4,ink,1.5);l(s*3.6,2,s*4.2,-2.6,cloth,1.15);l(s*4.2,-2.6,s*4.6,-7.4,cloth,.95);e(s*4.6,-7.6,.72,.72,skin);}
   ctx.save();ctx.translate(.2,4);ctx.rotate(-.7+seed*.1);ctx.fillStyle=ink;ctx.fillRect(-5.2,-.75,10.4,1.5);ctx.fillStyle=wood;ctx.fillRect(-5,-.5,3.6,1);ctx.fillStyle=gun;ctx.fillRect(-1.4,-.42,6.2,.84);ctx.restore();
   head(0,1.8,1.2);
   ctx.restore();
  }
  const f=u&&u.id===-999?'up':(u&&u.facing)||'up';
  const seed=hash(u&&u.id);
  ctx.save();ctx.translate(x,y);ctx.scale(size*SQUAD_SCALE*1.08/24,size*SQUAD_SCALE*1.08/24);ctx.rotate(ROT[f]??0);
  rig(-9.6,-5.6+seed,-.03,seed);
  rig(3.4,8.4-seed*.8,.04,1-seed);
  ctx.restore();
 }
 unitModelRegistry.register('campaign-aerial-motorcycle',990,function(ctx,x,y,size,u){
  if(!isCampaign()||!u||u.type!==BIKE_TYPE)return false;
  drawAerialMotorcycle(ctx,x,y,size,u);return true;
 });

 // ------------------------------------------------------------------ campaign infantry refinement
 const base=globalThis.drawHeadquartersOverheadInfantry;
 if(typeof base!=='function'){window.campaignAerialPersonnel=Object.assign(api,{drawAerialCavalry,drawAerialMotorcycle});return;}
 const INK='#0f1712',OUT=.85,STROKE_OUT=.45;
 // Weapon/metal tones of headquarters-overhead-infantry.js lifted so rifles separate from the uniform.
 const WEAPON={'#34473e':'#5d665f','#293b35':'#545e58','#263b35':'#545e58','#243830':'#545e58','#8b774d':'#ae8550','#8a774c':'#ae8550','#394c40':'#5f6a55','#3d5045':'#5f6a55','#886c43':'#ad8650'};
 const HALO='#091c1555';
 const HEAD_SIG=[-1.3,-7.5,.5,0,-6,4.8];
 const sameArgs=(a,b)=>a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<1e-6);
 // Outline radius for the replacement headgear drawn by campaign-uniform-corrections.js.
 const HEAD_R={conical:[7.5,7.5,-6],boonie:[6.1,6.1,-6],pith:[5.9,6.1,-6.1],pakol:[5,5.2,-6.1],turban:[5.1,5.3,-6.1],furhat:[6,4.7,-6],m35:[5.1,5.3,-5.9]};
 const translucent=v=>typeof v==='string'&&(/^#[0-9a-f]{8}$/i.test(v)||/^rgba|^hsla/i.test(v));

 // Shared state for one squad draw: per-soldier offset applied to the soldier() translate.
 function jitterTracker(u){
  let depth=0,justSaved=false,index=0;const id=u&&u.id!=null?u.id:0;
  return {
   save(){depth++;justSaved=true;},
   restore(){depth=Math.max(0,depth-1);justSaved=false;},
   other(){justSaved=false;},
   translate(raw,a,b){
    // depth 2 directly after save(): the per-soldier translate inside drawHeadquartersOverheadInfantry.
    if(depth===2&&justSaved){
     justSaved=false;const h1=hash(id*13+index*5+1),h2=hash(id*29+index*11+3),h3=hash(id*41+index*17+7);index++;
     raw.translate(a+(h1-.5)*1.1,b+(h2-.5)*1.1);raw.rotate((h3-.5)*.12);return;
    }
    justSaved=false;raw.translate(a,b);
   }
  };
 }
 function silhouettePen(raw,tracker,head){
  let fill=null,stroke=null,headNext=false;const grads=new WeakSet(),cache={};
  return new Proxy(raw,{
   get(t,k){
    switch(k){
     case 'save':return ()=>{tracker.save();t.save();};
     case 'restore':return ()=>{tracker.restore();t.restore();};
     case 'translate':return (a,b)=>tracker.translate(t,a,b);
     case 'createRadialGradient':return (...a)=>{tracker.other();const g=t.createRadialGradient(...a);if(sameArgs(a,HEAD_SIG))grads.add(g);return g;};
     case 'fill':return (...a)=>{tracker.other();
      if(translucent(fill)){return;}
      const w=t.lineWidth;t.fillStyle=INK;t.strokeStyle=INK;
      if(headNext&&head&&HEAD_R[head.kind]){const [rx,ry,cy]=HEAD_R[head.kind];t.beginPath();t.ellipse(0,cy,rx,ry,0,0,Math.PI*2);t.fill();t.lineWidth=OUT*2;t.stroke();t.lineWidth=w;headNext=false;return;}
      headNext=false;t.fill(...a);t.lineWidth=OUT*2;if(a[0]&&typeof a[0]==='object')t.stroke(a[0]);else t.stroke();t.lineWidth=w;};
     case 'stroke':return (...a)=>{tracker.other();if(translucent(stroke))return;const w=t.lineWidth;t.strokeStyle=INK;t.lineWidth=w+STROKE_OUT*2;t.stroke(...a);t.lineWidth=w;};
     case 'fillRect':return (x,y,w,h)=>{tracker.other();if(translucent(fill))return;t.fillStyle=INK;t.fillRect(x-OUT,y-OUT,w+OUT*2,h+OUT*2);};
     case 'strokeRect':return (x,y,w,h)=>{tracker.other();const lw=t.lineWidth;t.strokeStyle=INK;t.lineWidth=lw+STROKE_OUT*2;t.strokeRect(x,y,w,h);t.lineWidth=lw;};
     case 'fillText':case 'strokeText':case 'drawImage':return ()=>{};
    }
    const v=t[k];if(typeof v!=='function')return v;
    return cache[k]||(cache[k]=(...a)=>{tracker.other();return v.apply(t,a);});
   },
   set(t,k,v){
    if(k==='fillStyle'){fill=v;headNext=grads.has(v);return true;}
    if(k==='strokeStyle'){stroke=v;return true;}
    t[k]=v;return true;
   }
  });
 }
 function detailPen(ctx,raw,tracker,head){
  let fill=null,headNext=false;const grads=new WeakSet(),cache={};
  return new Proxy(ctx,{
   get(t,k){
    switch(k){
     case 'save':return ()=>{tracker.save();t.save();};
     case 'restore':return ()=>{tracker.restore();t.restore();};
     case 'translate':return (a,b)=>tracker.translate(t,a,b);
     case 'createRadialGradient':return (...a)=>{tracker.other();const g=t.createRadialGradient(...a);if(sameArgs(a,HEAD_SIG))grads.add(g);return g;};
     case 'fill':return (...a)=>{tracker.other();
      if(fill===HALO){
       // Replace the dark all-round halo with a soft shadow cast to the lower right.
       const [sx,sy]=shadowOffset(t,2.6);
       t.beginPath();t.ellipse(.4+sx,2.8+sy,6.1,10,0,0,Math.PI*2);t.fillStyle='rgba(10,20,14,.26)';t.fill();
       t.beginPath();t.ellipse(.4,2.4,5.2,8,0,0,Math.PI*2);t.fillStyle='rgba(10,20,14,.14)';t.fill();
       return;
      }
      const wasHead=headNext;headNext=false;t.fill(...a);
      if(wasHead){
       // Distinct headgear disc: dark rim on the kept helmet, specular highlight on every headgear.
       raw.save();
       if(!head){raw.lineWidth=.75;raw.strokeStyle='rgba(12,20,15,.95)';raw.beginPath();raw.ellipse(0,-6.1,4,4.3,0,0,Math.PI*2);raw.stroke();}
       raw.fillStyle='rgba(250,248,228,.42)';raw.beginPath();raw.ellipse(-1.5,-7.8,1.35,.85,-.5,0,Math.PI*2);raw.fill();raw.restore();
      }
     };
    }
    const v=t[k];if(typeof v!=='function')return v;
    return cache[k]||(cache[k]=(...a)=>{tracker.other();return v.apply(t,a);});
   },
   set(t,k,v){
    if(typeof v==='string'&&(k==='fillStyle'||k==='strokeStyle'))v=WEAPON[v.toLowerCase()]||v;
    if(k==='fillStyle'){fill=v;headNext=grads.has(v);}
    t[k]=v;return true;
   }
  });
 }
 function rawContext(ctx){
  try{const c=ctx&&ctx.canvas;const raw=c&&typeof c.getContext==='function'?c.getContext('2d'):null;return raw||ctx;}catch(e){return ctx;}
 }
 // 파월 한국군 세 부대는 군복이 같아 구분이 안 됐다. 분대 오른쪽 위에 부대 표식을 단다(회전하지 않음).
 const ROK_BADGES={rok_tiger:['맹','#e8c33a','#1d1a10','#1d1a10'],rok_whitehorse:['백','#f1efe6','#1b2a44','#1b2a44'],rok_bluedragon:['청','#2f5fae','#f4d24a','#c0392b']};
 function drawRokBadge(c,bx,by,[ch,fill,ink,rim]){
  c.save();c.globalAlpha=1;c.beginPath();c.moveTo(bx-5,by-5.5);c.lineTo(bx+5,by-5.5);c.lineTo(bx+5,by+1.5);c.lineTo(bx,by+6);c.lineTo(bx-5,by+1.5);c.closePath();
  c.fillStyle=fill;c.fill();c.lineWidth=1.3;c.strokeStyle=rim;c.stroke();
  c.fillStyle=ink;c.font='bold 7px "Malgun Gothic",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(ch,bx,by-.6);c.restore();
 }
 unitModelRegistry.register('campaign-aerial-infantry',985,function(ctx,x,y,size,u){
  if(!isCampaign()||!u||u.category!=='infantry'||u.type===CAV_TYPE||u.type===BIKE_TYPE)return false;
  const raw=rawContext(ctx);
  const spec=typeof window.getCampaignUniformSpec==='function'?window.getCampaignUniformSpec(u):null;
  const head=spec&&spec.infantry&&!spec.mounted?spec.head:null;
  const inTrench=Number.isInteger(u.x)&&Number.isInteger(u.y)&&typeof getFieldTrenchAt==='function'&&!!getFieldTrenchAt(u.x,u.y);
  const band=typeof u.type==='string'&&u.type.startsWith('band_');
  // Silhouette pass first (below). It returns false without drawing for types the base model skips.
  const drawSize=band?size:size*SQUAD_SCALE;
  // The base model skips /horse/ ids, which also caught the ROK White Horse infantry (rok_whitehorse).
  // It is drawn like its sister ROK Tiger squad; the real unit object is never modified.
  const rokBadge=ROK_BADGES[u.type];
  if(u.type==='rok_whitehorse')u={...u,type:'rok_tiger'};
  if(!inTrench&&!band&&raw.globalAlpha>=.99){
   const ok=base(silhouettePen(raw,jitterTracker(u),head),x,y,drawSize,u);
   if(!ok)return false;
  }
  const drawn=base(detailPen(ctx,raw,jitterTracker(u),head),x,y,drawSize,u);
  if(drawn&&rokBadge)drawRokBadge(raw,x+size*.95,y-size*.95,rokBadge);
  return drawn;
 });
 window.campaignAerialPersonnel=Object.assign(api,{drawAerialCavalry,drawAerialMotorcycle});
})();
