// Campaign-only uniform corrections (appearance only; unit stats, rosters and maps are untouched).
// Each campaign side gets period-appropriate cloth colours and headgear so both armies read apart:
//  - overhead infantry (headquarters-overhead-infantry.js): colour remap pen + headgear swap at its helmet,
//  - upright gun crews (artillery-crew.js / campaign-artillery-legacy-style.js) and small overhead crews
//    (early-campaign-artillery.js): remap pen or a same-geometry crew redraw.
// Only active while gameMode==='campaign' for the listed campaign/unit ids. HQ, defence and skirmish keep their art.
(function(){
 if(typeof drawUnit!=='function')return;
 // Source palettes used by headquarters-overhead-infantry.js for campaign infantry ([cloth, light, dark]).
 const SRC={
  chinese_civil_war:{west:['#8a8f6a','#b9bd97','#5c6247'],east:['#7f8a86','#b1bbb3','#55625e']},
  korean_war:{west:['#788469','#b3bc9a','#4b604d'],east:['#7c8580','#b8c3b1','#4e625d']},
  vietnam_war:{west:['#68805a','#a9b68c','#3e5d42'],east:['#666e60','#a5ac97','#414f45']},
  slovak_spring:{west:['#82907a','#b7c4a7','#536958'],east:['#777f59','#afb78d','#4c5c42']},
  soviet_afghan:{west:['#8c825d','#c2b68d','#5e6046'],east:['#8f795c','#c7b092','#635440']},
  middle_east_1973:{west:['#76805c','#a9b08a','#4a5a40'],east:['#a3966c','#cbbf95','#73694a']}
 };
 const WINTER_SRC=['#85866f','#c3c6ad','#59604e'];            // cp_* override in the overhead model
 const CREW_SRC=['#687c53','#acb792','#465a3c'];              // drawArtilleryCrewman cloth
 // Kit ([cloth, light, dark]).
 const K={
  nra:['#8e8b5a','#c0bb89','#605e3e'], nraHelmet:['#6b7466','#a1a99a','#444d44'], nraPolice:['#4d5664','#808a98','#303843'],
  plaEarly:['#7f8a86','#b1bbb3','#55625e'], plaLate:['#7f8964','#bdc49a','#535f44'],
  peasant:['#4a5560','#7f8a95','#2e353d'], civilian:['#6f665a','#a39886','#4a443c'], saboteur:['#3f4448','#6d7378','#26292c'],
  nk:['#a08d5c','#cdb989','#6c5f3f'], sovHelmet:['#66704e','#9ca37f','#424a33'],
  pva:['#8c8e6a','#c2c4a0','#5d6047'],
  vc:['#2f3235','#62686d','#1b1d20'], vcHat:['#4f5844','#7d886f','#33392c'], nva:['#87845a','#bbb88a','#5c5a3c'], pith:['#94936a','#c9c79c','#626142'], straw:['#d4c08a','#ecdcae','#9e8a58'],
  czech:['#a2a38c','#cfd0b8','#6c6d58'], czHelmet:['#56604a','#8c967c','#363d2e'], soviet:['#9c8a54','#c8b47f','#6b5c38'],
  ilHelmet:['#5f6a48','#97a17c','#3c4630'], arab:['#a3966c','#cbbf95','#73694a'],
  afgSoviet:['#8c825d','#c2b68d','#5e6046'],
  mjLight:['#a9a28a','#d3ccb2','#77705c'], mjRpg:['#8b7a62','#b9a88c','#5f5241'], mjSniper:['#7c806c','#aeb19b','#555848'],
  mjEngineer:['#7d8486','#b1b7b6','#555c5f'], mjStinger:['#6e6c50','#a19f7d','#4a4935'],
  pakolBrown:['#7b6448','#a88e6c','#53432f'], pakolGrey:['#8d8a7d','#b9b6a8','#5f5d53'], turbanDark:['#3e4044','#686b70','#25272a'], turbanWhite:['#d7d0bb','#efe9d8','#a59e8a']
 };
 const FUR='#6e5a40';
 const H=(kind,c,extra)=>Object.assign({kind,c},extra||{});
 const S=(cloth,head,extra)=>Object.assign({cloth,head},extra||{});
 // Campaign -> (side, unit id, mission) -> spec | null (null keeps the existing art).
 const SPECS={
  chinese_civil_war(side,t,m){
   if(side==='nationalist'){
    if(t==='police')return S(K.nraPolice,H('cap',K.nraPolice));
    if(['national_assault','marine','howitzer'].includes(t))return S(K.nra,H(t==='howitzer'?'cap':'m35',t==='howitzer'?K.nra:K.nraHelmet));
    if(['campaign_engineer','logistics'].includes(t))return S(K.nra,H('cap',K.nra));
    return null;
   }
   const pla=m>=4?K.plaLate:K.plaEarly;
   if(t==='protester')return S(K.civilian,H('hair'));
   if(t==='militia'||t==='suicide_militia')return S(K.peasant,H('headband'));
   if(t==='people_saboteur')return S(K.saboteur,H('cap',K.saboteur));
   if(['people_elite','people_engineer','people_at','mountain','logistics','mortargun'].includes(t))return S(pla,H('cap',pla));
   return null;
  },
  korean_war(side,t,m){
   if(side==='nationalist'&&m===5&&t==='kr_un_rifle'){
    const winterOlive=['#646c52','#a7ac8b','#3e493b'];
    return S(winterOlive,H('helmet',winterOlive),{pattern:'quilt'});
   }
   if(side==='nationalist')return null; // ROK and US: olive drab with M1 helmets already.
   if(t==='kp_rifle')return S(K.nk,H('pilotka',K.nk));
   if(t==='kp_engineer')return S(K.nk,H('helmet',K.sovHelmet));
   if(t==='kp_motorcycle')return S(K.nk,null,{mounted:true});
   if(['cp_rifle','cp_assault','cp_captured_at','cp_mortar'].includes(t))return S(K.pva,H('furhat',K.pva),{pattern:'quilt'});
   return null;
  },
  vietnam_war(side,t){
   if(side==='nationalist')return null; // ARVN, US and ROK forces keep olive drab with M1 helmets.
   if(t==='militia'||t==='vc_guerrilla')return S(K.vc,H('conical',K.straw));
   if(t==='vc_sapper')return S(K.vc,H('boonie',K.vcHat));
   if(t==='recon'||t==='vn_boarding_raider')return S(K.nva,H('boonie',K.nva));
   if(['people_elite','people_engineer','people_at','logistics','vietnam_medic','howitzer','mortargun','nva_bofors'].includes(t))return S(K.nva,H('pith',K.pith));
   return null;
  },
  slovak_spring(side,t){
   if(side==='nationalist'){
    if(['shock','trench','recon','mountain','logistics','czech_at_infantry','howitzer','mortargun'].includes(t))return S(K.czech,H('helmet',K.czHelmet),{pattern:'needle'});
    return null;
   }
   if(t==='spetsnaz')return S(K.soviet,null);
   if(['engineer','atgm','logistics','howitzer'].includes(t))return S(K.soviet,H('helmet',K.sovHelmet));
   return null;
  },
  middle_east_1973(side,t){
   if(side==='nationalist'){
    if(['shock','trench','recon','me_il_reserve_rifle','me_il_at_team'].includes(t))return S(SRC.middle_east_1973.west,H('helmet',K.ilHelmet,{net:true}));
    return null;
   }
   if(['shock','trench','recon'].includes(t))return S(K.arab,H('helmet',K.sovHelmet));
   if(t==='mortargun'||t==='aa_gun')return S(K.arab,H('helmet',K.sovHelmet));
   return null;
  },
  soviet_afghan(side,t){
   if(side==='nationalist'){
    if(t==='af_su_mountain'||t==='af_su_at_team')return S(K.afgSoviet,H('boonie',K.afgSoviet));
    if(['af_su_conscript','af_su_heavy','af_su_grenadiers'].includes(t))return S(K.afgSoviet,H('helmet',K.sovHelmet));
    return null;
   }
   return ({
    af_mj_light:S(K.mjLight,H('pakol',K.pakolBrown)),
    af_mj_rpg:S(K.mjRpg,H('turban',K.turbanDark)),
    af_mj_sniper:S(K.mjSniper,H('pakol',K.pakolGrey)),
    af_mj_engineer:S(K.mjEngineer,H('turban',K.turbanWhite)),
    af_mj_stinger:S(K.mjStinger,H('pakol',K.pakolGrey))
   })[t]||null;
  }
 };

 const lower=v=>typeof v==='string'?v.toLowerCase():v;
 function mapFrom(src,dst){const m={};if(src)src.forEach((c,i)=>{if(c&&dst[i])m[c.toLowerCase()]=dst[i];});return m;}
 function sig(a,b){return a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<1e-6);}

 // ----- headgear, overhead view (head centre 0,-6.1; front is -y) -----
 function kit(ctx){
  return {
   e(x,y,a,b,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();},
   ring(x,y,a,b,c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.stroke();},
   l(x,y,a,b,c,w){ctx.strokeStyle=c;ctx.lineWidth=w||1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();},
   r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);},
   p(pts,c,s,w){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();if(s){ctx.strokeStyle=s;ctx.lineWidth=w||.45;ctx.stroke();}},
   rad(c){const g=ctx.createRadialGradient(-1.3,-7.6,.4,0,-6.1,4.9);g.addColorStop(0,c[1]);g.addColorStop(.6,c[0]);g.addColorStop(1,c[2]);return g;},
   lin(x,y,a,b,cs){const g=ctx.createLinearGradient(x,y,a,b);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g;}
  };
 }
 function drawTopHead(ctx,h){
  const d=kit(ctx),c=h.c||['#2f261e','#4d4034','#1f1913'];
  ctx.save();
  switch(h.kind){
   case 'helmet':
    d.e(0,-6.1,4,4.3,d.rad(c));d.l(-3,-8,-1.4,-9.5,c[1],.55);d.l(-3.5,-6.7,3.5,-6.7,c[2],.55);d.l(0,-10,0,-2.4,c[2],.55);
    if(h.net){ctx.save();ctx.beginPath();ctx.ellipse(0,-6.1,4,4.3,0,0,Math.PI*2);ctx.clip();for(let k=-5;k<=5;k+=1.6){d.l(k-3,-11,k+3,-1,'#3a432c',.35);d.l(k+3,-11,k-3,-1,'#3a432c',.35);}ctx.restore();d.ring(0,-6.1,3.3,3.6,'#2f3624',.45);}
    break;
   case 'm35':
    d.e(0,-5.9,4.9,5.1,c[2]);d.e(0,-5.9,4.55,4.75,d.rad(c));d.e(0,-6.3,3.3,3.5,d.rad(c));d.ring(0,-6.2,3.5,3.7,c[2],.5);d.l(0,-9.6,0,-2.8,c[1],.45);break;
   case 'cap':
    d.e(0,-6.1,4,4.3,c[2]);d.e(0,-10.1,2.9,1.5,c[2]);d.e(0,-6.2,3.75,4,d.rad(c));d.ring(0,-6.2,3.75,4,c[2],.45);d.l(0,-9.6,0,-2.8,c[2],.45);d.l(-2.4,-8.4,-1,-9.4,c[1],.45);break;
   case 'pilotka':
    d.e(0,-6.1,4,4.3,'#3a2f25');d.l(-2.6,-8.2,-1.4,-9.2,'#6a5642',.45);d.e(.4,-6.2,2,4.2,d.lin(-2,0,2.4,0,[c[2],c[0],c[1]]));d.l(.4,-10.1,.4,-2.3,c[2],.5);break;
   case 'furhat':
    d.e(-4.1,-5,1.8,2.9,FUR);d.e(4.1,-5,1.8,2.9,FUR);d.e(0,-6.1,4.2,4.4,d.rad(c));d.ring(0,-6.1,4.2,4.4,c[2],.4);d.e(0,-9.2,4,1.8,FUR);
    for(let k=-3;k<=3;k+=1.2)d.l(k,-10.4,k+.4,-8.4,'#9b8462',.4);for(const s of [-1,1])for(let k=0;k<3;k++)d.l(s*4.2,-6.6+k*1.3,s*5.4,-6+k*1.3,'#9b8462',.35);break;
   case 'pith':
    d.e(0,-6.1,5.6,5.8,c[2]);d.e(0,-6.1,5.2,5.4,c[0]);d.ring(0,-6.1,4.6,4.8,c[1],.35);d.e(0,-6.3,3.6,3.8,d.rad(c));d.e(0,-6.4,.8,.8,c[2]);d.l(0,-9.8,0,-2.6,c[1],.45);break;
   case 'conical':{
    d.e(0,-6,7.3,7.3,'#5f5233');const g=ctx.createRadialGradient(0,-6,.2,0,-6,7);g.addColorStop(0,c[1]);g.addColorStop(.55,c[0]);g.addColorStop(1,c[2]);d.e(0,-6,6.9,6.9,g);
    for(const rr of [2.3,4.6])d.ring(0,-6,rr,rr,'#8f7a4b',.35);for(let k=0;k<8;k++){const a=k*Math.PI/4;d.l(Math.cos(a)*1,-6+Math.sin(a)*1,Math.cos(a)*6.7,-6+Math.sin(a)*6.7,'#a08b58',.3);}d.e(0,-6,.7,.7,'#8f7a4b');break;}
   case 'boonie':
    d.e(0,-6,5.9,5.9,c[2]);d.e(0,-6,5.5,5.5,c[0]);for(let k=0;k<3;k++)d.ring(0,-6,4.6+k*.35,4.6+k*.35,c[2],.25);d.e(0,-6.3,3.4,3.6,d.rad(c));d.ring(0,-6.2,3.45,3.65,c[2],.55);break;
   case 'pakol':
    d.e(0,-6.1,4.7,4.9,c[2]);d.e(0,-6.1,4.35,4.55,c[0]);d.ring(0,-6.1,3.9,4.1,c[1],.4);d.e(0,-6.3,3,3.2,d.rad(c));d.ring(0,-6.3,3,3.2,c[2],.55);break;
   case 'turban':
    d.e(0,-6.1,4.9,5.1,c[2]);d.e(0,-6.1,4.55,4.75,d.rad(c));
    for(let k=0;k<4;k++){ctx.save();ctx.translate(0,-6.1);ctx.rotate(-.6+k*.42);d.ring(0,0,4.2-k*.7,2.2-k*.25,k%2?c[2]:c[1],.45);ctx.restore();}
    d.e(1.6,-1.7,1.3,1.8,c[0]);d.l(1.2,-2.8,2,-.4,c[2],.4);break;
   case 'headband':
    d.e(0,-6.1,3.95,4.25,'#2f261e');d.l(-2.4,-8.4,-1,-9.3,'#5d4c3c',.45);ctx.strokeStyle='#d6cfb6';ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(0,-6.1,3.7,4,0,Math.PI*1.08,Math.PI*1.92);ctx.stroke();d.e(2.6,-3,.9,.7,'#d6cfb6');break;
   default: // 'hair'
    d.e(0,-6.1,3.95,4.25,'#2f261e');d.l(-2.4,-8.4,-1,-9.3,'#5d4c3c',.5);d.l(1,-9.2,2.2,-7.8,'#4a3d30',.4);
  }
  ctx.restore();
 }
 // ----- headgear, upright view (artillery-crew.js coordinates: face y -19..-10, helmet y -22..-15) -----
 function drawFrontHead(ctx,h){
  const d=kit(ctx),c=h.c||['#2f261e','#4d4034','#1f1913'],ink='#283b2d';
  ctx.save();
  switch(h.kind){
   case 'helmet':
    d.p([[-5,-16],[-5,-19],[-2,-22],[2,-22],[5,-19],[5.5,-16],[1,-15],[-4,-15]],d.lin(-5,-22,5,-16,[c[1],c[0],c[2]]),ink,.5);
    d.l(-4,-16,4,-16,c[1],.55);d.l(-3.5,-15,-2.5,-11.5,'#7e7757',.5);d.l(3.5,-15,2.5,-11.5,'#7e7757',.5);
    if(h.net){for(let k=-5;k<=5;k+=1.7)d.l(k-1.5,-21.6,k+1.5,-15.4,'#3a432c',.35);d.l(-5,-18,5.3,-18,'#3a432c',.35);}
    break;
   case 'm35':
    d.p([[-6.2,-15.2],[-5,-18.6],[-2.8,-22],[2.8,-22],[5,-18.6],[6.4,-15.2],[4.4,-16.4],[-4.4,-16.4]],d.lin(-6,-22,6,-15,[c[1],c[0],c[2]]),ink,.5);d.l(-4.6,-17.6,4.6,-17.6,c[1],.5);break;
   case 'cap':
    d.e(0,-18.6,5,3.5,c[2]);d.p([[-4.6,-17],[-4.4,-20.8],[-2,-22.4],[2.4,-22.4],[4.6,-20.8],[4.8,-17]],d.lin(-5,-22,5,-17,[c[1],c[0],c[2]]),ink,.45);
    d.r(-4.7,-18.2,9.5,1.3,c[2]);d.p([[-4.4,-16.9],[4.6,-16.9],[5.8,-15.5],[-3.8,-15.6]],c[2],ink,.4);break;
   case 'pilotka':
    d.e(0,-18.6,4.9,3.4,'#3a2f25');d.p([[-4.2,-18.4],[-3.2,-21.4],[1,-21.9],[4,-20.6],[4.6,-18.2]],d.lin(-4,-21,4,-18,[c[1],c[0],c[2]]),ink,.45);d.l(-3.8,-19.2,4.3,-19,c[2],.45);break;
   case 'furhat':
    d.e(0,-20.4,5,3.1,d.lin(-5,-23,5,-18,[c[1],c[0],c[2]]));d.p([[-6.6,-18.8],[6.6,-18.8],[6.4,-16],[-6.4,-16]],FUR,ink,.4);
    d.r(-6.8,-17.5,2.5,6.8,FUR);d.r(4.3,-17.5,2.5,6.8,FUR);for(let k=-6;k<=6;k+=1.3)d.l(k,-18.6,k+.4,-16.4,'#9b8462',.35);break;
   case 'pith':{
    d.e(0,-18.6,5,3.5,c[2]);ctx.save();ctx.beginPath();ctx.rect(-8,-26,16,9.6);ctx.clip();d.e(0,-17.2,5.2,5.2,d.lin(-5,-22,5,-16,[c[1],c[0],c[2]]));ctx.restore();
    d.e(0,-16.6,7.6,1.9,c[2]);d.e(0,-16.9,7.2,1.4,c[0]);d.e(0,-22.5,1,.55,c[2]);d.l(-4.6,-18,4.6,-18,c[1],.45);break;}
   case 'conical':
    d.e(0,-18.6,5,3.5,'#2f261e');d.p([[-10,-15.8],[10,-15.8],[0,-25.6]],d.lin(-10,-25,10,-16,[c[1],c[0],c[2]]),'#6b5a35',.5);
    d.l(0,-25.2,-5.2,-15.9,c[1],.4);d.l(0,-25.2,4.6,-15.9,c[2],.4);d.l(-6.5,-17.8,6.5,-17.8,'#a08b58',.35);break;
   case 'boonie':
    d.e(0,-18.6,5,3.5,c[2]);d.p([[-4,-16.8],[-3.7,-21.4],[3.7,-21.4],[4,-16.8]],d.lin(-4,-21,4,-17,[c[1],c[0],c[2]]),ink,.4);d.r(-4,-18.4,8,1.2,c[2]);
    d.e(0,-16.6,7.2,1.7,c[0]);d.ring(0,-16.6,7.2,1.7,c[2],.4);break;
   case 'pakol':
    d.e(0,-18.6,5,3.5,'#2f261e');d.e(0,-20.6,5.1,1.7,c[1]);d.p([[-5.4,-20.4],[5.4,-20.4],[5.6,-16.6],[-5.6,-16.6]],d.lin(-5,-20,5,-17,[c[1],c[0],c[2]]),ink,.45);
    d.l(-5.4,-18.6,5.4,-18.6,c[2],.45);d.l(-5.2,-17.4,5.2,-17.4,c[1],.35);break;
   case 'turban':
    d.e(0,-19.2,6,4.1,d.lin(-6,-23,6,-16,[c[1],c[0],c[2]]));d.ring(0,-19.2,6,4.1,ink,.4);
    for(let k=0;k<3;k++)d.l(-5.4,-17.4-k*1.6,5.2,-19.6-k*1.2,k%2?c[1]:c[2],.5);break;
   case 'headband':
    d.e(0,-18.8,4.8,3.4,'#2f261e');d.r(-4.9,-18.2,9.8,1.6,'#ddd6bf');break;
   default:
    d.e(0,-18.8,4.8,3.4,'#2f261e');d.l(-3,-20.2,-.6,-21.2,'#5d4c3c',.5);
  }
  ctx.restore();
 }
 // ----- cloth patterns on the overhead blouse ellipse(0,.3,4.9,6.4) -----
 // Strokes are drawn inside a clip already set by the caller; (x0,y0,w,h) is the patterned box.
 function patternStrokes(ctx,kind,c,x0,y0,w,h){
  const d=kit(ctx);
  if(kind==='quilt'){for(let y=y0+1.2;y<y0+h;y+=2.3){d.l(x0,y,x0+w,y,c[2],.5);d.l(x0,y+.45,x0+w,y+.45,c[1],.3);}}
  else if(kind==='needle'){const n=Math.round(w*h/2.2);for(let k=0;k<n;k++){const x=x0+((k*7)%19)/19*w,y=y0+((k*11)%31)/31*h;d.l(x,y,x+.45,y+1.9,k%3?'#4d5b39':'#6e4f36',.55);}}
 }
 function drawPattern(ctx,kind,c){ctx.save();ctx.beginPath();ctx.ellipse(0,.3,4.9,6.4,0,0,Math.PI*2);ctx.clip();patternStrokes(ctx,kind,c,-5,-6.2,10,13);ctx.restore();}
 function drawCrewPattern(ctx,kind,c){ // artillery-crew.js jacket outline
  ctx.save();ctx.beginPath();[[-6,-9],[-2,-11],[4,-10],[7,-6],[7,5],[-6,6],[-8,1]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();patternStrokes(ctx,kind,c,-8,-11,15,17);ctx.restore();
 }

 // ----- colour remap pen (same technique as campaign-infantry-unified.js) with a headgear hook -----
 function makePen(ctx,map,opt){
  const cache={};let headGrad=null,fabricGrad=null,suppress=0;
  function wrapGrad(kind,args){
   const g=ctx[kind](...args),add=g.addColorStop.bind(g);
   g.addColorStop=(o,col)=>add(o,map[lower(col)]||col);
   if(opt.head&&kind===opt.headSig[0]&&sig(args,opt.headSig[1]))headGrad=g;
   if(opt.pattern&&kind==='createLinearGradient'&&sig(args,opt.patternSig||[-5,0,5,0]))fabricGrad=g;
   return g;
  }
  return new Proxy(ctx,{
   get(t,k){
    if(k==='createLinearGradient'||k==='createRadialGradient')return (...a)=>wrapGrad(k,a);
    if(k==='fill')return function(...a){const fs=t.fillStyle;
     if(headGrad&&fs===headGrad){headGrad=null;opt.drawHead(t,opt.head);suppress=opt.suppress;return;}
     t.fill(...a);if(fabricGrad&&fs===fabricGrad){fabricGrad=null;(opt.drawPattern||drawPattern)(t,opt.pattern,opt.cloth);}};
    if(k==='stroke')return function(...a){if(suppress>0){suppress--;return;}t.stroke(...a);};
    const v=t[k];return typeof v==='function'?(cache[k]||(cache[k]=v.bind(t))):v;
   },
   set(t,k,v){t[k]=(k==='fillStyle'||k==='strokeStyle')&&typeof v==='string'?(map[lower(v)]||v):v;return true;}
  });
 }

 let active=null;
 const api={enabled:true};
 function resolve(u){
  if(!api.enabled||typeof gameMode==='undefined'||gameMode!=='campaign'||!u||!SPECS[campaignId]||typeof UNITS==='undefined'||!UNITS[u.type])return null;
  const side=getCampaignSideForOwner(u.owner);if(side!=='nationalist'&&side!=='people')return null;
  const spec=SPECS[campaignId](side,u.type,campaignMission||1);if(!spec)return null;
  return {...spec,side,infantry:UNITS[u.type].category==='infantry'};
 }
 window.getCampaignUniformSpec=resolve;

 const baseDrawUnit=drawUnit;
 drawUnit=function(ctx,u){
  const spec=resolve(u);
  if(!spec)return baseDrawUnit.apply(this,arguments);
  const previous=active;active=spec;
  try{
   if(!spec.infantry)return baseDrawUnit.call(this,ctx,u);
   if(spec.mounted){ // kp_motorcycle riders: colours from campaign-infantry-unified.js (fill palette + gradient stops).
    const [c,l,dk]=spec.cloth;
    return baseDrawUnit.call(this,makePen(ctx,{'#8a896a':c,'#7f9391':c,'#7c8b76':c,'#a2b19b':c,'#a46550':c,'#b6c6b7':l,'#bec8a5':l,'#546860':dk},{}),u);
   }
   const src=u.type.startsWith('cp_')?WINTER_SRC:SRC[campaignId][spec.side==='nationalist'?'west':'east'];
   const pen=makePen(ctx,mapFrom(src,spec.cloth),{head:spec.head,headSig:['createRadialGradient',[-1.3,-7.5,.5,0,-6,4.8]],drawHead:drawTopHead,suppress:3,pattern:spec.pattern,cloth:spec.cloth});
   return baseDrawUnit.call(this,pen,u);
  }finally{active=previous;}
 };

 // Upright gun crew (towed howitzer, Bofors, field mortar card): cloth remap + headgear.
 if(typeof drawArtilleryCrewman==='function'){
  const base=drawArtilleryCrewman;
  drawArtilleryCrewman=function(ctx,...rest){
   if(!active||active.infantry)return base.call(this,ctx,...rest);
   const pen=makePen(ctx,mapFrom(CREW_SRC,active.cloth),{head:active.head,headSig:['createLinearGradient',[-5,-22,5,-16]],drawHead:drawFrontHead,suppress:4,pattern:active.pattern,patternSig:[-8,0,8,0],drawPattern:drawCrewPattern,cloth:active.cloth});
   return base.call(this,pen,...rest);
  };
 }
 const rot=f=>({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[f]||0;
 // Small overhead crew of early-campaign field guns/mortars: same geometry redrawn in the campaign kit.
 if(typeof drawEarlyCampaignFieldCrew==='function'){
  const base=drawEarlyCampaignFieldCrew;
  drawEarlyCampaignFieldCrew=function(ctx,cx,cy,size,facing,u,kind){
   const result=base.apply(this,arguments);const spec=active;
   if(!spec||spec.infantry)return result;
   const [cloth,light,dark]=spec.cloth,d=kit(ctx);
   ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);ctx.rotate(rot(facing));
   function crew(x,y,load){
    d.r(x-3,y+4,2.5,8,dark);d.r(x+.5,y+4,2.5,8,dark);d.r(x-3.5,y+11,3,2,'#2c4231');d.r(x+.5,y+11,3,2,'#2c4231');
    d.p([[x-4,y-4],[x+4,y-4],[x+4,y+5],[x-4,y+5]],cloth,'#2c4231',.8);d.l(x-3,y-3,x-2,y+3,light,.7);d.l(x+3,y-3,x+2,y+3,light,.7);
    if(spec.pattern){ctx.save();ctx.beginPath();ctx.rect(x-4,y-4,8,9);ctx.clip();patternStrokes(ctx,spec.pattern,spec.cloth,x-4,y-4.5,8,9.5);ctx.restore();}
    d.r(x-3,y+3,6,1,'#766648');d.l(x-4,y-2,x+(load?1:-6),y+1,cloth,2.8);d.l(x+4,y-2,x+(load?7:2),y+1,cloth,2.8);
    d.e(x+(load?1:-6),y+1,1.1,1.2,'#c6b08b');d.e(x+(load?7:2),y+1,1.1,1.2,'#c6b08b');d.e(x,y-6,3,3.5,'#c1aa83');
    if(spec.head){ctx.save();ctx.translate(x-.3,y-7);ctx.scale(.95,.68);ctx.translate(0,6.1);drawTopHead(ctx,spec.head);ctx.restore();}
    else{d.e(x-.3,y-7,3.8,2.8,cloth);d.l(x-2.8,y-8,x+1,y-9,light,.6);}
   }
   crew(-20,8,false);crew(20,7,true);ctx.restore();return result;
  };
 }
 // Classic upright field-gun card (Middle East AA gun): redraw its two crewmen in the campaign kit.
 if(typeof drawClassicCampaignGun==='function'){
  const base=drawClassicCampaignGun;
  drawClassicCampaignGun=function(ctx,cx,cy,size,facing,u,kind){
   const result=base.apply(this,arguments);const spec=active;
   if(!spec||spec.infantry)return result;
   const [cloth,light,dark]=spec.cloth,d=kit(ctx);
   ctx.save();ctx.translate(cx,cy);ctx.scale(size/34,size/34);
   for(const x of [-30,30]){
    d.r(x-4,22,3.4,12,'#3a5238');d.r(x+.8,22,3.4,12,'#3a5238');d.r(x-3.4,23,2.2,9,cloth);d.r(x+1.4,23,2.2,9,cloth);
    d.r(x-4.5,32,4,2.8,'#29442f');d.r(x+.7,32,4,2.8,'#29442f');
    d.r(x-5,11,10,14,cloth);d.r(x-4.4,11.6,2.8,12,light);d.r(x+2,12,2.3,10,dark);d.r(x-4,23,8,1.4,dark);
    d.l(x-5,13,x-7.6,19,cloth,4);d.l(x-7.6,19,x-3.4,22,cloth,3);d.l(x+5,13,x+7.6,19,cloth,4);d.l(x+7.6,19,x+3.4,22,cloth,3);
    d.l(x-7,18,x-5,19,light,1.8);d.l(x+7,18,x+5,19,light,1.8);d.r(x-4,21,2.2,2.2,'#c9b68c');d.r(x+2,21,2.2,2.2,'#c9b68c');
    d.e(x,8,3.5,4.3,'#c6b58c');
    if(spec.head){ctx.save();ctx.translate(x,8);ctx.translate(0,15.4);drawFrontHead(ctx,spec.head);ctx.restore();}
   }
   ctx.restore();return result;
  };
 }
 // enabled=false shows the previous art (comparison captures only).
 window.campaignUniformCorrections=Object.assign(api,{specs:SPECS,drawTopHead,drawFrontHead});
})();
