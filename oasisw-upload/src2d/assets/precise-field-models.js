// Shared top-down artillery profiles. Generic game units remain generic, not falsely named real weapons.
function fieldArtilleryProfile(u){
 const t=u.type,name=(UNITS[t]?.name||'')+' '+t;
 if(t==='ox_cart'||UNITS[t]?.purchaseCategory==='supply')return null;
 if(['m163','shilka','zsu57','m42a1'].includes(t))return ({m163:'vulcan',shilka:'shilka',zsu57:'zsu57',m42a1:'duster'})[t];
 if(t==='m270')return 'm270';if(t==='bm27')return 'bm27';
 if(/dana/i.test(name))return 'dana';if(/m109/i.test(name))return 'm109';if(/gvozdika|2s1/i.test(name))return '2s1';
 if(t==='kp_su76')return 'su76';if(/d30|d-30/i.test(name))return 'd30';
 if(/dshk|dshk|중기관총|방공반/i.test(name)&&u.category==='artillery')return 'dshk';
 if(/bofors|보포스|보프스/i.test(name))return 'bofors';
 if(/mortar|박격포/i.test(name)&&t!=='mortargun')return 'mortar';
 if(t==='mortargun')return 'infantry_gun';
 if(t==='aa_gun')return 'heavy_aa';
 if(u.category==='artillery')return /howitzer|곡사|유탄포/i.test(name)?'howitzer':'infantry_gun';
 return null;
}
function drawPreciseFieldArtillery(ctx,cx,cy,size,facing,u){
 const kind=fieldArtilleryProfile(u);if(!kind)return false;
 const east=getFactionKeyForOwner(u.owner)==='soviet',desert=typeof campaignId!=='undefined'&&gameMode==='campaign'&&campaignId==='middle_east_1973';
 const base=desert?'#a79c73':east?'#7a8558':'#748768',hi=desert?'#d9cba0':'#b8c49a',ink='#25372c',metal='#4b5c4d';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const e=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.7;ctx.stroke();};
 const wheel=(x,y)=>{r(x-2.6,y-5,5.2,10,ink);r(x-1.8,y-4,3.6,8,metal);l(x,y-3,x,y+3,hi,.8);};
 const barrel=(y,len,w=3)=>{r(-w/2,y-len,w,len,ink);r(-w/2+.4,y-len+1,w-.8,len-2,base);l(-w/2+.5,y-len+1,-w/2+.5,y-1,hi,.6);r(-w/2-.6,y-len-1,w+1.2,2,ink);};
 const trail=(x,y)=>{l(0,7,x,y,ink,4);l(0,7,x,y,base,2.5);r(x-3,y-1,6,3,metal);};
 const hatch=(x,y)=>{e(x,y,3.5,3.5,ink);e(x,y,2.8,2.8,base);l(x-2,y,x+2,y,hi,.7);};
 const tracks=()=>{for(const x of [-17,12]){r(x,-26,5,52,ink);for(let y=-24;y<26;y+=3)l(x,y,x+5,y,hi,.6);for(let y=-19;y<24;y+=8)e(x+2.5,y,1.6,2.5,base);}};
 const crew=(x,y)=>{e(x+1,y+2,4,6,'#12231b55');r(x-3,y-3,6,10,base);l(x-3,y-1,x-5,y+3,ink,1.7);l(x+3,y-1,x+5,y+3,ink,1.7);e(x,y-4,3.3,3,hi);e(x,y-5,2.8,2.4,base);};
 e(2,7,24,25,'#0b1c1455');
 if(['m270','bm27','dana','m109','2s1','su76','vulcan','shilka','zsu57','duster','vintage_aa','aa_truck'].includes(kind)){
  const truck=kind==='bm27'||kind==='dana'||kind==='aa_truck';if(truck)for(const x of [-18,13])for(const y of [-22,-12,9,20])wheel(x+2,y);else tracks();
  r(-12,-27,24,53,ink);r(-11,-26,22,51,base);r(-9,-24,18,6,'#36565b');l(0,-24,0,-18,hi,.8);
  if(['vulcan','shilka','zsu57','duster','vintage_aa','aa_truck'].includes(kind)){
   const open=['zsu57','duster','vintage_aa','aa_truck'].includes(kind);p([[-11,-8],[9,-8],[12,-2],[11,13],[-10,13]],hi);if(open)r(-8,-4,16,14,ink);else{hatch(-5,4);hatch(5,5);}
   const count=kind==='vulcan'?6:kind==='shilka'?4:kind==='vintage_aa'?1:2;
   for(let i=0;i<count;i++){ctx.save();ctx.translate((i-(count-1)/2)*(count===6?1.5:count===4?3:5),0);barrel(-2,kind==='zsu57'?32:24,count===6?1:count===4?1.5:2.5);ctx.restore();}
   if(kind==='shilka'){e(7,15,5,4,metal);e(7,14,4,3,hi);l(7,11,7,6,ink);}
   if(kind==='vintage_aa'){for(const y of [1,8,18])r(-11,y,3,2,'#8c6e45');}
  }else if(kind==='m270'){r(-13,-9,26,32,ink);r(-12,-8,24,29,hi);for(const x of [-10,2]){r(x,-6,9,25,base);for(let y=-5;y<19;y+=4)l(x,y,x+9,y,hi,.6);for(let col=0;col<3;col++)for(let row=0;row<2;row++)e(x+1.7+col*2.8,-7+row*2,1,1,ink);}}
  else if(kind==='bm27'){r(-13,-7,26,31,metal);for(let i=0;i<6;i++){r(-11+i*4,-5,2.5,27,base);l(-10+i*4,-5,-10+i*4,21,hi,.6);}for(let row=0;row<3;row++){const n=row===0?4:6;for(let i=0;i<n;i++)e(-(n-1)*2+i*4,-10+row*3,1.5,1.3,ink);}r(-15,24,4,5,base);r(11,24,4,5,base);}
  else if(kind==='su76'){r(-10,-2,20,26,hi);r(-8,0,16,22,ink);r(-5,4,10,14,metal);r(-3,8,6,9,base);r(-7,-7,14,8,base);barrel(-5,28,3);crew(-6,17);}
  else{const high=kind==='m109',w=kind==='dana'?13:high?12:10;p([[-w,-9],[-w+4,-14],[w-2,-14],[w,-7],[w,12],[w-4,16],[-w,13]],hi);barrel(-11,high?28:kind==='dana'?32:26,high?4:3.2);r(-3,-12,6,9,base);hatch(-5,0);hatch(5,5);r(7,-12,1.5,10,ink);for(let y=17;y<23;y+=2)l(-8,y,8,y,metal,.7);}
 }else if(kind==='mortar'){
  e(0,13,9,7,ink);e(0,13,7.5,5.5,base);l(-9,13,-2,-3,hi,2);l(9,13,2,-3,hi,2);l(-6,4,6,4,ink,2);r(-2.6,-19,5.2,29,ink);r(-1.7,-18,3.4,27,base);e(0,-19,3,2,hi);e(0,-19,1.8,1.1,ink);crew(-16,12);crew(16,12);
 }else if(kind==='dshk'){
  trail(-15,23);trail(15,23);l(0,7,0,-13,base,3);r(-3,-7,6,18,base);barrel(-5,22,2);r(-13,-5,8,7,'#8e855b');for(let x=-12;x<-4;x+=2)r(x,-7,1,4,'#c6b67a');crew(10,12);
 }else{
  const aa=['bofors','heavy_aa'].includes(kind);wheel(-15,4);wheel(15,4);l(-15,4,15,4,metal,3);
  if(kind==='d30'){e(0,5,6,6,metal);trail(-20,24);trail(20,24);l(0,5,0,-20,base,3);r(-3,-22,6,4,metal);}
  else if(aa){for(const [x,y]of [[-23,7],[23,7],[0,-21],[0,26]]){l(0,7,x,y,base,3);r(x-2,y-1,4,3,metal);}if(kind==='bofors'){wheel(-14,-13);wheel(14,-13);r(-6,-7,12,15,base);r(-2,-11,4,5,hi);}else{e(0,4,9,8,base);r(-11,-6,22,4,hi);}}
  else{trail(-17,26);trail(17,26);p([[-11,-8],[10,-8],[12,0],[-12,0]],hi);}
  r(-4,-6,8,15,base);if(['howitzer','infantry_gun','d30'].includes(kind)){r(-5,-15,2,13,metal);r(3,-15,2,13,metal);l(-5,-15,-5,-3,hi,.6);l(4,-15,4,-3,hi,.6);e(8,7,3,3,metal);l(6,7,10,7,hi,.7);l(8,5,8,9,hi,.7);r(-12,22,7,4,'#8b7a54');}barrel(-4,kind==='bofors'?24:kind==='infantry_gun'?19:kind==='heavy_aa'?34:30,kind==='bofors'?2.4:kind==='infantry_gun'?3:4);
  if(kind==='d30'){r(-3,-10,6,8,metal);l(-6,-7,-6,-24,hi,1.2);}if(aa){e(10,-9,3.6,3.6,metal);e(10,-9,2.4,2.4,hi);r(8,7,5,4,base);}crew(-19,16);crew(18,17);
 }
 ctx.restore();return true;
}
function drawRestoredCampaignModel(ctx,cx,cy,size,u){
 const facing=u.id===-999?'up':u.facing||(u.owner==='player'?'down':'up');
 if(fieldArtilleryProfile(u))return drawPreciseFieldArtillery(ctx,cx,cy,size,facing,u);
 if(u.category==='air'&&UNITS[u.type]?.purchaseCategory!=='supply')return drawPreciseAirUnit(ctx,cx,cy,size,facing,u);
 if(gameMode!=='campaign')return false;
 if(u.type==='hq'&&['middle_east_1973','europe_total_war'].includes(campaignId)){drawHeadquarters(ctx,cx,cy,size,getUnitModelPalette(u),getFactionKeyForOwner(u.owner));return true;}
 if(campaignId==='korean_war'&&u.category!=='structure'){drawKoreanUnitModelTopdown(ctx,cx,cy,size,facing,u.type);return true;}
 // 구매형 보급차는 베트남 전용 모델이 없어 예외가 났다. 공용 보급차 그림으로 보낸다.
 if(campaignId==='vietnam_war'&&['supply_light','supply_armored'].includes(u.type)&&typeof drawFieldSupplyVehicle==='function'){drawFieldSupplyVehicle(ctx,cx,cy,size,u);return true;}
 if(campaignId==='vietnam_war'&&typeof drawVietnamCampaignModelTopdown==='function')return drawVietnamCampaignModelTopdown(ctx,cx,cy,size,facing,u,getCampaignSideForOwner(u.owner));
 if(u.category==='infantry'&&['soviet_afghan','middle_east_1973','europe_total_war'].includes(campaignId)){
  const north=getFactionKeyForOwner(u.owner)==='soviet',at=/rpg|at_|_at$|bazooka/.test(u.type),recon=/recon|sniper/.test(u.type),engineer=/engineer/.test(u.type);
  const type=engineer?'kp_engineer':recon?'kr_recon':at?(north?'cp_captured_at':'kr_un_bazooka'):north?'kp_rifle':'kr_un_rifle';drawKoreanUnitModelTopdown(ctx,cx,cy,size,facing,type);return true;
 }
 return false;
}
function preciseAirProfile(u){
 if(['me_israel_attack_heli','me_syria_gunship'].includes(u.type))return {model:u.type==='me_syria_gunship'?'uh1c':'advanced_heli',country:u.type==='me_syria_gunship'?'syria':'israel',helicopter:true};
 if(typeof COALITION_AIRCRAFT!=='undefined'&&COALITION_AIRCRAFT[u.type])return {...COALITION_AIRCRAFT[u.type]};
 const t=u.type,heli=/hind|cobra|uh1|ah1/.test(t),model=heli?(/hind/.test(t)?'hind':/uh1/.test(t)?'uh1c':'cobra'):/f4|phantom/.test(t)?'phantom':/b52/.test(t)?'b52':/il28/.test(t)?'il28':/f86|kr_un_jet/.test(t)?'f86':/j5|mig15/.test(t)?'mig15':/me264/.test(t)?'me264':/me262/.test(t)?'me262':/ar234/.test(t)?'ar234':/ho229/.test(t)?'ho229':'mig21';
 return {model,country:gameMode==='campaign'&&campaignId==='middle_east_1973'?(getFactionKeyForOwner(u.owner)==='nato'?'israel':'syria'):typeof getAircraftPaintCountry==='function'?getAircraftPaintCountry(t,getFactionKeyForOwner(u.owner)==='nato'?'usa':'ussr'):'ussr',helicopter:heli};
}
function drawPreciseAirUnit(ctx,cx,cy,size,facing,u){
 const profile=preciseAirProfile(u);if(profile.helicopter){
  if(['me_israel_attack_heli','me_syria_gunship'].includes(u.type)&&typeof drawExtendedEquipment==='function')return drawExtendedEquipment(ctx,cx,cy,size,{...u,facing});
  drawRebuiltAttackHelicopter(ctx,cx,cy,size,facing,profile.model,profile.country);
  ctx.save();ctx.translate(cx,cy);ctx.scale(size/28,size/28);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
  ctx.strokeStyle='#c6cfb0';ctx.lineWidth=.6;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*5,-10);ctx.lineTo(side*5,2);ctx.stroke();}ctx.fillStyle='#304b3d';for(const x of [-5,2])ctx.fillRect(x,-10,3,5);ctx.restore();return true;
 }
 const model=profile.model,bomber=['b52','il28','me264'].includes(model),delta=['mirage','mig21'].includes(model),flying=model==='ho229',silver=['mig15','f86','lightning'].includes(model);
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/(bomber?32:28),size/(bomber?32:28));ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const base=silver?'#a1b0ac':'#819383',hi='#d2dcc8',ink='#29443f';
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.7;ctx.stroke();};
 e(2,6,bomber?35:27,25,'#10271e44');
 const span=bomber?36:flying?34:27,wing=flying?[[0,-26],[34,15],[25,23],[0,9],[-25,23],[-34,15]]:delta?[[0,-15],[27,18],[24,22],[0,10],[-24,22],[-27,18]]:model==='lightning'?[[0,-10],[23,12],[21,17],[0,6],[-21,17],[-23,12]]:[[0,-11],[span,9],[span-2,15],[0,5],[-span+2,15],[-span,9]];
 p(wing,base);for(const side of [-1,1]){l(side*6,3,side*(span-4),11,hi,.7);l(side*7,6,side*(span-5),14,ink,.5);}
 if(!flying){p([[0,-36],[3,-30],[5,-10],[5,21],[3,29],[0,33],[-3,29],[-5,21],[-5,-10],[-3,-30]],base);p([[-3,18],[-14,29],[-13,33],[0,27],[13,33],[14,29],[3,18]],base);e(0,-18,model==='phantom'?3:2.5,model==='phantom'?10:7,'#315c62');l(-1,-24,-1,-13,'#86a9a5',.7);l(0,-7,0,24,hi,.6);
 if(['mig21','mig15','f86','lightning'].includes(model)){e(0,-30,2.4,1.5,ink);if(model==='mig21')p([[0,-37],[-1,-30],[1,-30]],'#83976e');}
 else for(const x of [-6,4]){r(x,-12,2,11,ink);l(x,-12,x+2,-12,hi,.6);}
 }
 const engines=model==='b52'?[-26,-18,18,26]:model==='me264'?[-24,-12,12,24]:['phantom','il28','me262','ar234'].includes(model)?[-11,11]:[];
 for(const x of engines){e(x,7,2.6,9,ink);e(x,6,1.9,8,base);e(x,14,1.6,1.3,'#1f3831');if(model==='me264'){l(x-6,-3,x+6,-3,ink,1.2);l(x,-8,x,2,ink,1);}}
 if(flying){e(-5,-6,2,5,ink);e(5,-6,2,5,ink);e(0,-14,3,5,'#315b60');}
 if(!bomber&&!flying&&u.atk>0)for(const x of [-12,12]){r(x-.8,7,1.6,12,'#c6cfb4');p([[x,4],[x-1.4,8],[x+1.4,8]],hi);l(x-2,15,x+2,15,ink,.6);}
 // Paint national markings inside the wing polygon, not floating beside the model.
 if(typeof drawAircraftWingFlag==='function'){ctx.save();ctx.beginPath();wing.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();for(const side of [-1,1]){const x=side*(bomber?23:15),y=delta?14:11;
 if(profile.country==='israel'){r(x-3.5,y-2,7,4,'#e4e9dc');r(x-3.5,y-1.8,7,.6,'#507a9d');r(x-3.5,y+1.2,7,.6,'#507a9d');ctx.strokeStyle='#507a9d';ctx.lineWidth=.4;for(const flip of [-1,1]){ctx.beginPath();ctx.moveTo(x,y-1.1*flip);ctx.lineTo(x-1,y+.6*flip);ctx.lineTo(x+1,y+.6*flip);ctx.closePath();ctx.stroke();}}
 else if(profile.country==='syria'){e(x,y,2.4,2.4,'#9c5146');e(x,y,1.7,1.7,'#e0e0cb');e(x,y,.9,.9,'#354539');}
 else drawAircraftWingFlag(ctx,x,y,bomber?9:7,bomber?5:4,profile.country);}ctx.restore();}
 ctx.restore();return true;
}
