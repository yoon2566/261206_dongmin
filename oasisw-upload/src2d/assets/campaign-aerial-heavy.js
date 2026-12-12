// Campaign-only aerial (top-down) remodel of air units and artillery.
// Every air unit and the towed/emplaced artillery that appear in the seven campaigns are drawn from above
// with a proper planform / gun layout, panel shading, faction markings and a soft offset ground shadow.
// Skirmish, defense, headquarters (tutorial) and multiplayer keep their existing art: everything here is gated on
// gameMode==='campaign'. Unit ids, stats, sizes, HP bars, selection rings and facing are untouched; the model is
// drawn through unitModelRegistry (inside drawUnit) and cached per look/scale on offscreen canvases.
// Already top-down self-propelled models (2S1, M109, SU-76M) keep their own art.
(function(){
 'use strict';
 if(typeof unitModelRegistry==='undefined')return;
 const CAMPAIGNS=new Set(['chinese_civil_war','korean_war','vietnam_war','slovak_spring','middle_east_1973','soviet_afghan','europe_total_war']);
 const ROT={up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2};
 const TAU=Math.PI*2;
 const api={enabled:true,version:'1'};
 const active=()=>api.enabled&&typeof gameMode!=='undefined'&&gameMode==='campaign'&&typeof campaignId!=='undefined'&&CAMPAIGNS.has(campaignId);

 // ---------- small drawing kit ----------
 function kit(g){
  const P=pts=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();};
  const paint=(fill,stroke,w)=>{if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w||.5;g.stroke();}};
  return {
   g,P,paint,
   poly(pts,fill,stroke,w){P(pts);paint(fill,stroke,w);},
   ell(x,y,a,b,fill,stroke,w,rot){g.beginPath();g.ellipse(x,y,Math.max(.01,a),Math.max(.01,b),rot||0,0,TAU);paint(fill,stroke,w);},
   rect(x,y,w,h,fill,stroke,lw,rad){g.beginPath();if(rad&&g.roundRect)g.roundRect(x,y,w,h,rad);else g.rect(x,y,w,h);paint(fill,stroke,lw);},
   line(x,y,a,b,c,w,cap){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=c;g.lineWidth=w||.5;g.lineCap=cap||'butt';g.stroke();g.lineCap='butt';},
   ring(x,y,r,c,w){g.beginPath();g.arc(x,y,r,0,TAU);g.strokeStyle=c;g.lineWidth=w||.5;g.stroke();},
   lg(x0,y0,x1,y1,stops){const v=g.createLinearGradient(x0,y0,x1,y1);stops.forEach((c,i)=>Array.isArray(c)?v.addColorStop(c[0],c[1]):v.addColorStop(i/(stops.length-1),c));return v;},
   rg(x,y,r0,r1,stops,fx,fy){const v=g.createRadialGradient(fx??x,fy??y,r0,x,y,r1);stops.forEach((c,i)=>Array.isArray(c)?v.addColorStop(c[0],c[1]):v.addColorStop(i/(stops.length-1),c));return v;}
  };
 }
 function hex(c){const n=parseInt(c.slice(1),16);return [n>>16&255,n>>8&255,n&255];}
 // t>0 lightens towards white, t<0 darkens towards black.
 function tone(c,t){const [r,g,b]=hex(c),f=t<0?0:255,a=Math.abs(t);return '#'+[r,g,b].map(v=>Math.round(v+(f-v)*a).toString(16).padStart(2,'0')).join('');}
 function rgba(c,a){const [r,g,b]=hex(c);return `rgba(${r},${g},${b},${a})`;}
 function rng(seed){let s=seed>>>0;return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
 const mirror=right=>right.concat(right.slice().reverse().map(([x,y])=>[-x,y]));
 // Closed smooth outline through station half-widths ([y, halfWidth] from nose to tail).
 function bodyPath(g,st){
  const pts=st.map(([y,w])=>[w,y]).concat(st.slice().reverse().map(([y,w])=>[-w,y]));
  const n=pts.length,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  g.beginPath();const s=mid(pts[n-1],pts[0]);g.moveTo(s[0],s[1]);
  for(let i=0;i<n;i++){const p=pts[i],q=mid(p,pts[(i+1)%n]);g.quadraticCurveTo(p[0],p[1],q[0],q[1]);}
  g.closePath();
 }
 function blob(g,x,y,r,rand){
  const k=7,pts=[];for(let i=0;i<k;i++){const a=i/k*TAU,rr=r*(.62+rand()*.6);pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr*(.7+rand()*.5)]);}
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];g.beginPath();const s=mid(pts[k-1],pts[0]);g.moveTo(s[0],s[1]);
  for(let i=0;i<k;i++){const q=mid(pts[i],pts[(i+1)%k]);g.quadraticCurveTo(pts[i][0],pts[i][1],q[0],q[1]);}g.closePath();
 }

 // ---------- national insignia, seen from above ----------
 function star(g,x,y,r,inner){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?r*(inner||.4):r;const px=x+Math.cos(a)*k,py=y+Math.sin(a)*k;i?g.lineTo(px,py):g.moveTo(px,py);}g.closePath();}
 function insignia(g,country,x,y,r){
  const d=kit(g);g.save();
  switch(country){
   case 'usa':
    d.rect(x-r*2,y-r*.42,r*4,r*.84,'#e8e6dc','#2f4a78',r*.14);d.rect(x-r*2,y-r*.13,r*4,r*.26,'#a8463f');
    d.ell(x,y,r,r,'#2f4a78');star(g,x,y,r*.92,.38);g.fillStyle='#ecebe2';g.fill();break;
   case 'roc':
    d.ell(x,y,r,r,'#2c4d86');star(g,x,y,r*.82,.62);g.fillStyle='#eeede4';g.fill();d.ell(x,y,r*.42,r*.42,'#2c4d86');d.ell(x,y,r*.34,r*.34,'#eeede4');break;
   case 'china':
    d.rect(x-r*1.9,y-r*.3,r*3.8,r*.6,'#b33a30','#e3c45a',r*.1);star(g,x,y,r*1.05,.42);g.fillStyle='#b33a30';g.fill();g.strokeStyle='#e3c45a';g.lineWidth=r*.12;g.stroke();
    d.rect(x-r*.22,y-r*.18,r*.44,r*.32,'#e3c45a');break;
   case 'vietnam':
    d.rect(x-r*1.9,y-r*.28,r*3.8,r*.56,'#b33a30','#e3c45a',r*.1);d.ell(x,y,r,r,'#e3c45a');d.ell(x,y,r*.8,r*.8,'#b33a30');star(g,x,y,r*.72,.42);g.fillStyle='#e3c45a';g.fill();break;
   case 'north_korea':
    d.ell(x,y,r,r,'#b33a30');d.ell(x,y,r*.84,r*.84,'#f0efe6');d.ell(x,y,r*.7,r*.7,'#2c4d86');d.ell(x,y,r*.56,r*.56,'#f0efe6');star(g,x,y,r*.55,.42);g.fillStyle='#b33a30';g.fill();break;
   case 'south_korea':
    d.ell(x,y,r,r,'#f0efe6','#2f3a40',r*.08);g.beginPath();g.arc(x,y,r*.66,Math.PI,0);g.arc(x+r*.33,y,r*.33,0,Math.PI,true);g.arc(x-r*.33,y,r*.33,0,Math.PI,false);g.closePath();g.fillStyle='#b33a30';g.fill();
    g.beginPath();g.arc(x,y,r*.66,0,Math.PI);g.arc(x-r*.33,y,r*.33,Math.PI,0,true);g.arc(x+r*.33,y,r*.33,Math.PI,0,false);g.closePath();g.fillStyle='#2c4d86';g.fill();break;
   case 'ussr':case 'east_germany':case 'poland':case 'bulgaria':case 'romania':case 'hungary':
    star(g,x,y,r*1.12,.42);g.fillStyle='#f2f0e6';g.fill();star(g,x,y,r*.98,.42);g.fillStyle='#a93229';g.fill();star(g,x,y,r*.8,.42);g.fillStyle='#c83d31';g.fill();
    g.strokeStyle='rgba(255,220,200,.45)';g.lineWidth=r*.06;g.beginPath();g.moveTo(x,y-r*.75);g.lineTo(x,y);g.stroke();break;
   case 'israel':
    d.ell(x,y,r,r,'#f2f1ea','#2f5d9a',r*.14);g.strokeStyle='#2f5d9a';g.lineWidth=r*.16;
    for(const f of [1,-1]){g.beginPath();g.moveTo(x,y-r*.62*f);g.lineTo(x+r*.54,y+r*.31*f);g.lineTo(x-r*.54,y+r*.31*f);g.closePath();g.stroke();}break;
   case 'syria':
    d.ell(x,y,r,r,'#a63c30');d.ell(x,y,r*.68,r*.68,'#f0efe6');d.ell(x,y,r*.38,r*.38,'#26302a');break;
   case 'czechoslovakia':
    g.beginPath();g.moveTo(x,y);g.arc(x,y,r,-Math.PI/2,Math.PI*1/6);g.closePath();g.fillStyle='#f0efe6';g.fill();
    g.beginPath();g.moveTo(x,y);g.arc(x,y,r,Math.PI/6,Math.PI*5/6);g.closePath();g.fillStyle='#b33a30';g.fill();
    g.beginPath();g.moveTo(x,y);g.arc(x,y,r,Math.PI*5/6,Math.PI*3/2);g.closePath();g.fillStyle='#2c4d86';g.fill();break;
   case 'none':break;
   default:
    if(typeof drawAircraftWingFlag==='function')drawAircraftWingFlag(g,x,y,r*2.2,r*1.4,country);
  }
  g.restore();
 }

 // ---------- paint schemes (base, camouflage colours, panel ink) ----------
 const PAL={
  metal:{base:'#b3bcb9',hi:'#e4e9e6',lo:'#7f8a88',camo:[],ink:'#47524f',metal:true},
  sea:{base:'#a99470',hi:'#d6c6a0',lo:'#6c5f45',camo:['#59623f','#7a7f50'],ink:'#3b3a2b'},
  euro1:{base:'#566249',hi:'#899579',lo:'#353e2d',camo:['#3c433b','#6a6e58'],ink:'#262c22'},
  sac:{base:'#636b61',hi:'#949c90',lo:'#3e463d',camo:['#48523f','#7a7c70'],ink:'#2a3029'},
  ilSand:{base:'#bda676',hi:'#e2d3a6',lo:'#7f6c4b',camo:['#8b6c48','#6f7349'],ink:'#4a3f2c'},
  syrDesert:{base:'#b7a679',hi:'#e0d3a9',lo:'#7c704f',camo:['#8a6a49','#a08f68'],ink:'#4a412e'},
  afgJet:{base:'#b29e74',hi:'#dccba1',lo:'#776649',camo:['#7d6748','#5f6a47'],ink:'#433b2b'},
  afgHeli:{base:'#ab9a72',hi:'#d4c59e',lo:'#6f6347',camo:['#725f42','#5c6845'],ink:'#3d3627'},
  suGreen:{base:'#6c7349',hi:'#9ea47a',lo:'#434a2d',camo:['#8c7d55','#4b5236'],ink:'#2b301e'},
  syrHeli:{base:'#b09b6c',hi:'#d9c99b',lo:'#75664a',camo:['#7f6343','#8f8a62'],ink:'#463c2b'},
  od:{base:'#4f5538',hi:'#7f8662',lo:'#30351f',camo:[],ink:'#23271a'},
  ilHeli:{base:'#b39d6e',hi:'#dccb9e',lo:'#776749',camo:['#86684a'],ink:'#463d2c'}
 };

 // ---------- air units ----------
 function airFaction(u){return typeof getFactionKeyForOwner==='function'?getFactionKeyForOwner(u.owner):(u.owner==='player'?'nato':'soviet');}
 function supplyCountry(u){
  const side=typeof getCampaignSideForOwner==='function'?getCampaignSideForOwner(u.owner):null,west=side==='nationalist';
  return ({chinese_civil_war:west?'roc':'china',korean_war:west?'south_korea':'north_korea',vietnam_war:west?'usa':'vietnam',slovak_spring:west?'czechoslovakia':'ussr',middle_east_1973:west?'israel':'syria',soviet_afghan:west?'ussr':'none',europe_total_war:west?'usa':'ussr'})[campaignId]||'none';
 }
 const AIR_IDS={f86f:'f86',j5:'mig17',f4_phantom:'f4',mig21:'mig21',af_su_recon_air:'su17r',b52:'b52',il28:'il28',
  uh1c:'uh1c',ah1g:'ah1g',cobra:'ah1s',me_israel_attack_heli:'ah1il',hind:'mi24',af_su_hind:'mi24',me_syria_gunship:'mi8gun'};
 function airSpec(u){
  if(u.category!=='air'&&UNITS[u.type]?.category!=='air')return null;
  let model=AIR_IDS[u.type];
  if(u.type==='supply_helicopter'){
   const soviet=airFaction(u)==='soviet'&&!(campaignId==='soviet_afghan'&&getCampaignSideForOwner(u.owner)==='people');
   model=soviet?'mi8':'uh1d';
  }
  if(!model)return null;
  let country;
  if(u.type==='supply_helicopter')country=supplyCountry(u);
  else if(u.type==='me_israel_attack_heli')country='israel';
  else if(u.type==='me_syria_gunship')country='syria';
  else if(typeof preciseAirProfile==='function'){try{country=preciseAirProfile(u).country;}catch(e){country=null;}}
  if(!country)country=airFaction(u)==='nato'?'usa':'ussr';
  const C=campaignId;let pal;
  if(['f86','mig17','il28'].includes(model))pal='metal';
  else if(model==='mig21')pal=C==='middle_east_1973'?'syrDesert':'metal';
  else if(model==='su17r')pal='afgJet';
  else if(model==='f4')pal=C==='middle_east_1973'?'ilSand':C==='europe_total_war'?'euro1':'sea';
  else if(model==='b52')pal=C==='europe_total_war'?'sac':'sea';
  else if(model==='mi24')pal=C==='soviet_afghan'?'afgHeli':'suGreen';
  else if(model==='mi8gun')pal='syrHeli';
  else if(model==='mi8')pal=C==='middle_east_1973'?'syrHeli':C==='soviet_afghan'?'afgHeli':'suGreen';
  else if(model==='ah1il')pal='ilHeli';
  else pal=C==='middle_east_1973'?'ilHeli':'od';
  const heli=['uh1c','uh1d','ah1g','ah1s','ah1il','mi24','mi8','mi8gun'].includes(model);
  const bomber=model==='b52'||model==='il28';
  return {air:true,heli,model,country,pal,armed:(UNITS[u.type]?.atk||0)>0,
   key:'air|'+model+'|'+country+'|'+pal,R:heli?27:bomber?30:30,
   shadow:heli?[.16,.27]:bomber?[.24,.36]:[.3,.44],shadowAlpha:heli?.34:.28,blur:heli?1.4:2};
 }

 // Generic airframe painter. Parts are given facing up (nose at -y), units where 24 = unit size.
 function drawAirframe(g,m,palKey,country,seed){
  const d=kit(g),pal=PAL[palKey]||PAL.metal,ink=pal.ink;
  const wing=mirror(m.wing),tail=mirror(m.tail);
  const span=Math.max(...m.wing.map(p=>p[0]));
  // stores hang under the wings: draw first so the wing covers their roots
  for(const s of m.stores||[])for(const sx of [-1,1])store(d,s.type,sx*s.x,s.y,s.len||6,s.w||1.4);
  // engine nacelles under wings (bombers)
  const nac=(m.nacelles||[]);
  for(const n of nac)for(const sx of [-1,1])nacelle(d,sx*n.x,n.y0,n.y1,n.w,pal,ink,n.twin);
  // base fills
  d.poly(wing,pal.base);d.poly(tail,pal.base);bodyPath(g,m.body);g.fillStyle=pal.base;g.fill();
  // camouflage / metal panels clipped to the airframe
  g.save();g.beginPath();
  const addPoly=pts=>{pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();};
  addPoly(wing);addPoly(tail);g.clip();
  const rand=rng(seed);
  if(pal.metal){for(let i=0;i<16;i++){const x=(rand()-.5)*span*2,y=-12+rand()*34;g.fillStyle=i%2?'rgba(255,255,255,.10)':'rgba(40,50,50,.08)';g.fillRect(x-2,y-1.5,4+rand()*4,3+rand()*2);}}
  else pal.camo.forEach((c,ci)=>{g.fillStyle=c;for(let i=0;i<7;i++){blob(g,(rand()-.5)*span*2.1,-12+rand()*38,4+rand()*4.5,rand);g.fill();}});
  // span-wise shading: roots lighter, tips darker; leading edges catch the light
  g.fillStyle=d.lg(-span,0,span,0,[rgba('#000000',.22),rgba('#ffffff',.10),rgba('#ffffff',.04),rgba('#000000',.24)]);g.fillRect(-span-2,-40,span*2+4,80);
  g.restore();
  // fuselage camo + cylinder shading
  g.save();bodyPath(g,m.body);g.clip();
  const rand2=rng(seed+7);
  if(pal.metal){for(let y=m.body[0][0];y<m.body[m.body.length-1][0];y+=4.2){g.fillStyle=rand2()<.5?'rgba(255,255,255,.08)':'rgba(30,40,40,.07)';g.fillRect(-6,y,12,4.2);}}
  else pal.camo.forEach(c=>{g.fillStyle=c;for(let i=0;i<5;i++){blob(g,(rand2()-.5)*8,m.body[0][0]+rand2()*(m.body[m.body.length-1][0]-m.body[0][0]),2.5+rand2()*3,rand2);g.fill();}});
  const bw=Math.max(...m.body.map(s=>s[1]));
  g.fillStyle=d.lg(-bw,0,bw,0,[[0,rgba('#000000',.42)],[.3,rgba('#ffffff',.26)],[.48,rgba('#ffffff',.08)],[.8,rgba('#000000',.12)],[1,rgba('#000000',.45)]]);g.fillRect(-bw-1,-40,bw*2+2,80);
  g.restore();
  // outlines and panel lines
  d.poly(wing,null,ink,.45);d.poly(tail,null,ink,.42);
  const W=m.wing,tipI=W.findIndex(p=>p[0]===span),tipJ=W.length-1-W.slice().reverse().findIndex(p=>p[0]===span);
  for(const sx of [-1,1]){
   const [rl,tl,tt,rt]=[W[0],W[tipI],W[tipJ],W[W.length-1]];
   // leading-edge highlight
   for(let i=0;i<tipI;i++)d.line(sx*W[i][0],W[i][1]+.35,sx*W[i+1][0]*.98,W[i+1][1]+.35,rgba(pal.hi,.85),.55);
   // aileron / flap hinge line at ~72% chord
   const f=.72,ax=rl[0]+(tl[0]-rl[0])*.45,ay=rl[1]+(tl[1]-rl[1])*.45,bx=rt[0]+(tt[0]-rt[0])*.45,by=rt[1]+(tt[1]-rt[1])*.45;
   const h1=[rl[0]+(rt[0]-rl[0])*f,rl[1]+(rt[1]-rl[1])*f],h2=[tl[0]+(tt[0]-tl[0])*f,tl[1]+(tt[1]-tl[1])*f];
   d.line(sx*h1[0],h1[1],sx*h2[0],h2[1],rgba(ink,.55),.3);
   const hm=[ax+(bx-ax)*f,ay+(by-ay)*f];d.line(sx*hm[0],hm[1]-.8,sx*hm[0],hm[1]+(by-ay)*(1-f)+.6,rgba(ink,.45),.28);
   for(const fx of m.fences||[]){const t=(fx-rl[0])/(tl[0]-rl[0]),y0=rl[1]+(tl[1]-rl[1])*t,y1=rt[1]+(tt[1]-rt[1])*t;d.line(sx*fx,y0-.3,sx*fx,y1,rgba(pal.hi,.9),.45);d.line(sx*fx+sx*.35,y0,sx*fx+sx*.35,y1,rgba(ink,.55),.3);}
  }
  bodyPath(g,m.body);g.strokeStyle=ink;g.lineWidth=.5;g.stroke();
  for(const y of m.panels||[]){const w=bodyHalf(m.body,y)*.92;d.line(-w,y,w,y,rgba(ink,.4),.26);}
  if(m.spine)d.rect(-m.spine[2],m.spine[0],m.spine[2]*2,m.spine[1]-m.spine[0],d.lg(-m.spine[2],0,m.spine[2],0,[rgba(pal.hi,.7),rgba(pal.base,.2),rgba(ink,.35)]),null,0,m.spine[2]);
  // nose intake with shock cone, or side intakes
  if(m.intake==='nose'){const y=m.body[0][0]+.3,w=m.body[0][1]*.95;d.ell(0,y,w,w*.42,'#141b1c',ink,.4);if(m.cone)d.ell(0,y-.2,w*.45,w*.3,d.rg(0,y,0,w*.5,['#d8dedb','#6e7876']));else d.line(-w*.8,y,w*.8,y,'#5c6664',.4);}
  for(const it of m.sideIntakes||[])for(const sx of [-1,1]){d.poly([[sx*it[0],it[1]],[sx*(it[0]+it[2]),it[1]+.6],[sx*(it[0]+it[2]),it[1]+it[3]],[sx*it[0],it[1]+it[3]]],d.lg(0,it[1],0,it[1]+it[3],['#111717','#3a4442']),ink,.35);d.line(sx*(it[0]-.25),it[1]-.6,sx*(it[0]-.25),it[1]+it[3],rgba(pal.hi,.8),.4);}
  // vertical fin seen edge-on
  if(m.fin){const [y0,y1,w]=m.fin;d.poly([[0,y0],[w,y0+(y1-y0)*.35],[w*.8,y1],[-w*.8,y1],[-w,y0+(y1-y0)*.35]],d.lg(-w,0,w,0,[pal.lo,pal.hi,pal.base,pal.lo]),ink,.35);}
  // exhausts
  for(const nz of m.nozzles||[]){d.ell(nz[0],nz[1],nz[2],nz[2]*.55,'#2b2725','#8a8580',.35);d.ell(nz[0],nz[1]+.1,nz[2]*.6,nz[2]*.3,'#0e0c0b');}
  // canopy / glazing
  for(const c of m.canopy||[])canopy(d,c[0],c[1],c[2],c[3],c[4]);
  if(m.glazedNose){const [y0,y1,w]=m.glazedNose;g.save();bodyPath(g,m.body);g.clip();d.rect(-w,y0,w*2,y1-y0,d.lg(-w,0,w,0,['#2d4a55','#8fb3bb','#46666f']));for(let y=y0+1.2;y<y1;y+=1.3)d.line(-w,y,w,y,'#3c4c4c',.25);d.line(0,y0,0,y1,'#3c4c4c',.3);g.restore();}
  if(m.tailGun){const y=m.tailGun;d.ell(0,y,1.2,1.2,d.rg(0,y,0,1.3,['#9bc0c6','#2c4a52']),ink,.3);d.line(-.4,y+1,-.4,y+3,'#26302d',.45);d.line(.4,y+1,.4,y+3,'#26302d',.45);}
  // markings
  for(const mk of m.marks||[])for(const sx of mk.both===false?[-1]:[-1,1])insignia(g,country,sx*mk.x,mk.y,mk.r);
  if(m.finMark&&!pal.metal)d.rect(-.5,m.finMark,1,1.6,country==='usa'?'#e6e2cf':'#b83a2f');
  // wingtip navigation lights: port red, starboard green
  const tip=W[tipI];d.ell(-tip[0]+.3,tip[1]+.6,.55,.55,'#ff5048');d.ell(tip[0]-.3,tip[1]+.6,.55,.55,'#4cf07d');
 }
 function bodyHalf(st,y){for(let i=1;i<st.length;i++)if(y<=st[i][0]){const [y0,w0]=st[i-1],[y1,w1]=st[i];return w0+(w1-w0)*(y-y0)/Math.max(.01,y1-y0);}return st[st.length-1][1];}
 function canopy(d,y0,y1,w,frames,x){
  x=x||0;const g=d.g,cy=(y0+y1)/2,b=(y1-y0)/2;
  d.ell(x,cy,w+.35,b+.35,'#1d2624');
  d.ell(x,cy,w,b,d.rg(x-w*.3,cy-b*.35,.2,Math.max(w,b)*1.2,['#9fc4cc','#3f6f7c','#152c33']));
  g.save();g.beginPath();g.ellipse(x,cy,w,b,0,0,TAU);g.clip();
  d.line(x-w*.55,cy-b*.6,x-w*.15,cy+b*.2,'rgba(240,250,250,.65)',.45);
  for(const f of frames||[])d.line(x-w,f,x+w,f,'#26302e',.35);
  g.restore();
 }
 function store(d,type,x,y,len,w){
  if(type==='tank'){d.ell(x,y,w,len/2,d.lg(x-w,0,x+w,0,['#5a625f','#c3c9c4','#7c8582']),'#333b38',.3);d.ell(x,y-len/2+.6,w*.5,.6,'#e3e6e0');}
  else if(type==='bomb'){for(const dx of [-.9,.9]){d.ell(x+dx,y,.75,2.3,'#4d5233','#262a1b',.25);d.line(x+dx-.7,y+2.3,x+dx+.7,y+2.3,'#262a1b',.4);}}
  else if(type==='missile'){d.rect(x-.45,y-len/2,.9,len,'#e7e7dc','#4a4f4c',.2);d.poly([[x-.45,y-len/2],[x,y-len/2-1.2],[x+.45,y-len/2]],'#9c3b32');d.line(x-1.3,y+len/2-.4,x+1.3,y+len/2-.4,'#4a4f4c',.45);d.line(x-1,y-len/2+1.2,x+1,y-len/2+1.2,'#4a4f4c',.35);}
  else if(type==='pod'){d.ell(x,y,w,len/2,d.lg(x-w,0,x+w,0,['#3c4238','#8a907e','#4a5045']),'#252a22',.3);}
 }
 function nacelle(d,x,y0,y1,w,pal,ink,twin){
  const ys=[y0,y1],cy=(y0+y1)/2,b=(y1-y0)/2;
  for(const dx of twin?[-w*.55,w*.55]:[0]){
   const ww=twin?w*.52:w;
   d.ell(x+dx,cy,ww,b,d.lg(x+dx-ww,0,x+dx+ww,0,[pal.lo,pal.hi,pal.base,pal.lo]),ink,.35);
   d.ell(x+dx,y0+.5,ww*.72,.5,'#151b1b');d.ell(x+dx,y1-.3,ww*.5,.35,'#2b2622');
   if(!twin)d.line(x+dx-ww*.8,cy+b*.35,x+dx+ww*.8,cy+b*.35,rgba(ink,.5),.25);
  }
  void ys;
 }

 const JETS={
  f86:{body:[[-25.2,2.7],[-22.5,3.7],[-15,4.4],[-4,4.7],[6,4.3],[14,3.4],[21,2.5],[25,2.2]],intake:'nose',
   wing:[[4.5,-5.2],[24.5,9.8],[24.6,15.4],[4.5,7.8]],tail:[[2.5,17],[9.2,21.6],[9.4,24.3],[2.2,24.6]],fin:[13,25.4,1.05],
   canopy:[[-16.6,-9.2,2.25,[-12]]],nozzles:[[0,25.1,1.9]],panels:[-19,-5,4,15],stores:[{type:'tank',x:10.5,y:3.6,len:7.6,w:1.25}],
   marks:[{x:15.5,y:10.4,r:2.1}]},
  mig17:{body:[[-25,3.0],[-21,3.9],[-12,4.6],[0,4.8],[10,4.2],[18,3.2],[24,2.6],[25.2,2.5]],intake:'nose',
   wing:[[4.6,-6.2],[21.4,11.8],[21.6,16.8],[4.6,8.4]],tail:[[2.2,16.5],[8.3,22.4],[8.5,24.6],[2.1,24.4]],fin:[12,25.4,1.05],fences:[8.8,13.2,17.4],
   canopy:[[-17.6,-11.6,2.2,[-14.2]]],nozzles:[[0,25.2,2.0]],panels:[-20,-8,5,16],stores:[{type:'tank',x:12,y:4.5,len:6.4,w:1.15}],
   marks:[{x:15,y:11.4,r:2}]},
  f4:{body:[[-26.6,.4],[-24.8,1.6],[-21,2.5],[-16,3.1],[-11,3.5],[-6,5.0],[0,5.3],[8,5.3],[16,4.7],[22,4.3],[25.6,4.1]],
   sideIntakes:[[3.4,-11.4,1.9,4.2]],
   wing:[[5.2,-7],[10.8,-1.1],[10.8,-2.3],[17.8,3.7],[17.9,7.5],[10.8,9.6],[5.2,10.8]],
   tail:[[4.3,18.4],[11,23.6],[11.1,25.8],[4.2,25.4]],fin:[11.5,26,1.15],
   canopy:[[-19.4,-7.2,2.05,[-13.6,-10.2]]],nozzles:[[-2.2,25.6,1.65],[2.2,25.6,1.65]],panels:[-21.5,-4,4,12,19],
   stores:[{type:'tank',x:14,y:1.4,len:9,w:1.35},{type:'bomb',x:7.8,y:-5}],marks:[{x:12.2,y:4.8,r:1.9}]},
  mig21:{body:[[-26.2,2.45],[-23,2.95],[-15,3.25],[-5,3.4],[5,3.5],[15,3.3],[22,2.9],[26,2.7]],intake:'nose',cone:true,
   wing:[[3.2,-3.2],[13.4,12.6],[13.8,14.2],[3.2,14.6]],tail:[[2.7,18.6],[8,22.6],[8.2,24.6],[2.6,24.4]],fin:[11,26.2,1.0],
   spine:[-9,17,1.05],canopy:[[-15.6,-9.4,1.85,[-12.6]]],nozzles:[[0,26.1,2.3]],panels:[-19,-3,8,18],
   stores:[{type:'missile',x:8.6,y:4.6,len:8.2}],marks:[{x:9.6,y:10.4,r:1.6}]},
  su17r:{body:[[-26.2,2.9],[-22,3.5],[-14,3.9],[-4,4.0],[8,4.0],[16,3.7],[22,3.4],[26,3.1]],intake:'nose',cone:true,
   wing:[[3.6,-9.2],[7.4,-1.8],[16.2,7.2],[16.3,10.2],[7.4,8.6],[7.4,10.8],[3.6,12.6]],
   tail:[[3,17.6],[9.8,23],[9.9,25.2],[2.9,24.8]],fin:[10,26.2,1.1],spine:[-11,16,1.2],
   canopy:[[-18,-11.6,2.05,[-15.6]]],nozzles:[[0,26.1,2.55]],panels:[-20,-6,4,14],
   stores:[{type:'tank',x:5.8,y:-3.2,len:7.6,w:1.3}],marks:[{x:12.6,y:6.8,r:1.6}]},
  b52:{body:[[-23.4,1.3],[-21.8,2.15],[-18,2.55],[-10,2.65],[6,2.55],[14,2.15],[20,1.55],[23.2,1.05]],
   wing:[[2.4,-6.4],[27,10.9],[27.1,12.9],[12.4,8.5],[2.4,4.9]],tail:[[1.6,14.6],[9.8,19.2],[9.9,21.2],[1.4,21.6]],fin:[9,23,.95],
   canopy:[[-21.2,-18.9,1.75,[-20]]],tailGun:22.4,panels:[-14,-6,10,16],
   nacelles:[{x:8.6,y0:-6.6,y1:.2,w:1.9,twin:true},{x:15.8,y0:-1.6,y1:5.2,w:1.9,twin:true}],
   stores:[{type:'tank',x:23,y:9.6,len:6,w:1.0}],marks:[{x:20,y:9.2,r:1.9,both:false}]},
  il28:{body:[[-21.2,1.9],[-19.5,2.6],[-14,2.95],[-4,3.05],[6,2.9],[14,2.2],[19,1.6],[21.2,1.35]],glazedNose:[-21.6,-17.2,2.8],
   wing:[[2.8,-4.6],[24.4,-1.8],[24.6,2.6],[2.8,5.4]],tail:[[1.6,13.6],[8.8,17.8],[8.9,20],[1.4,20.4]],fin:[9,21.5,1],
   canopy:[[-14.6,-10.2,1.55,[],-.7]],tailGun:20.8,panels:[-9,0,8,15],
   nacelles:[{x:8.4,y0:-11.4,y1:8.6,w:2.55}],marks:[{x:17,y:.3,r:2}]}
 };

 function drawHelicopter(g,model,palKey,country,seed){
  const d=kit(g),pal=PAL[palKey]||PAL.od,ink=pal.ink,rand=rng(seed);
  const M={
   uh1c:{mast:-3,body:[[-16.5,2.6],[-14.5,3.8],[-9,4.1],[0,4.1],[3,3.3],[6,2.0],[12,1.45],[19,1.05],[23.5,.9]],skids:5.3,eng:[-6.5,8.5,2.5],blades:2,chord:1.7,R:22.5,tr:{x:-1.65,y:21.6,len:4.5,b:2},elev:[12.4,4.6],rocket:true,roof:true,fin:[19.5,24.2]},
   uh1d:{mast:-3,body:[[-17,2.6],[-15,3.9],[-9,4.2],[1,4.2],[4,3.3],[7,2.0],[13,1.45],[20,1.05],[24,.9]],skids:5.3,eng:[-6,9,2.5],blades:2,chord:1.7,R:22.5,tr:{x:-1.65,y:22,len:4.5,b:2},elev:[13,4.6],roof:true,fin:[20,24.6],cargo:true},
   ah1g:{mast:-1,body:[[-19.6,1.2],[-17.5,1.9],[-12,2.1],[-4,2.2],[4,2.3],[8,1.6],[14,1.15],[21,.85],[24,.7]],eng:[-4,9,2.15],blades:2,chord:2.2,R:22.5,tr:{x:-1.25,y:22.2,len:4.4,b:2},elev:[14.6,3.8],stub:[-2.4,2.2,6.6],pylons:[[3.8,'rocket7'],[5.9,'rocket19']],turret:'minigun',canopy:[-17.6,-5,1.75,[-11]],fin:[20.4,24.4]},
   ah1s:{mast:-1,body:[[-19.6,1.25],[-17.5,1.95],[-12,2.15],[-4,2.25],[4,2.35],[8,1.65],[14,1.15],[21,.85],[24,.7]],eng:[-4,9.5,2.2],blades:2,chord:2.3,R:22.5,tr:{x:1.25,y:22.2,len:4.4,b:2},elev:[14.6,3.8],stub:[-2.4,2.2,6.6],pylons:[[3.8,'rocket19'],[6.1,'tow']],turret:'cannon',canopy:[-17.6,-5,1.8,[-11.2]],flat:true,fin:[20.4,24.4]},
   ah1il:{mast:-1,body:[[-19.6,1.25],[-17.5,1.95],[-12,2.15],[-4,2.25],[4,2.35],[8,1.65],[14,1.15],[21,.85],[24,.7]],eng:[-4,9.5,2.2],blades:2,chord:2.3,R:22.5,tr:{x:1.25,y:22.2,len:4.4,b:2},elev:[14.6,3.8],stub:[-2.4,2.2,6.6],pylons:[[3.8,'rocket19'],[6.1,'tow']],turret:'cannon',canopy:[-17.6,-5,1.8,[-11.2]],flat:true,fin:[20.4,24.4]},
   mi24:{mast:-1,body:[[-20.6,1.4],[-19,2.3],[-14,2.6],[-9,3.3],[-2,3.4],[4,3.0],[7,1.9],[13,1.4],[20,1.0],[23.6,.85]],eng:[-10,4.5,3.0],twinEng:true,blades:5,chord:1.5,R:22.5,tr:{x:-1.6,y:21,len:3.8,b:3},elev:[15,4.6],stub:[-1.4,3.6,8.4],pylons:[[4.6,'ub32'],[6.9,'ub32']],tips:true,turret:'chin',bubbles:[[-19.3,-14.4,1.85],[-13.4,-8.6,2.05]],fin:[19.8,24]},
   mi8:{mast:-4,body:[[-17.6,2.4],[-16,3.6],[-11,3.9],[0,3.9],[6,3.6],[9,2.2],[14,1.45],[19,1.05],[22.6,.85]],eng:[-13.4,0,2.7],twinEng:true,blades:5,chord:1.5,R:22.5,tr:{x:1.6,y:20.6,len:3.8,b:3},elev:[16,3.4],glazed:true,tanks:true,fin:[18.6,23.2],cargo:true},
   mi8gun:{mast:-4,body:[[-17.6,2.4],[-16,3.6],[-11,3.9],[0,3.9],[6,3.6],[9,2.2],[14,1.45],[19,1.05],[22.6,.85]],eng:[-13.4,0,2.7],twinEng:true,blades:5,chord:1.5,R:22.5,tr:{x:1.6,y:20.6,len:3.8,b:3},elev:[16,3.4],glazed:true,tanks:true,fin:[18.6,23.2],outrigger:[-3.8,1.2,8.6],pylons:[[6.0,'ub16'],[8.2,'gunpod']]}
  }[model];
  const st=M.body,SX=1.38,SY=1.04;
  // Airframes are widened slightly against the rotor disc so slim gunships still read at unit scale.
  g.save();g.scale(SX,SY);
  // skids
  if(M.skids){for(const sx of [-1,1]){d.line(sx*M.skids,-12,sx*M.skids,6.5,'#2a2d25',1.05,'round');d.line(sx*M.skids-.25*sx,-12,sx*M.skids-.25*sx,6,'#8b8f80',.3);g.beginPath();g.moveTo(sx*M.skids,-12);g.quadraticCurveTo(sx*M.skids,-14.2,sx*(M.skids-1.2),-14.4);g.strokeStyle='#2a2d25';g.lineWidth=1.05;g.stroke();}
   for(const y of [-8.5,3])d.line(-M.skids,y,M.skids,y,'#2a2d25',.9);}
  // stub wings / outriggers and their stores
  const wing=M.stub||M.outrigger;
  if(wing){const [y0,y1,sp]=wing;
   d.poly([[-sp,y0+.5],[sp,y0+.5],[sp,y1],[-sp,y1]],d.lg(0,y0,0,y1,[pal.hi,pal.base,pal.lo]),ink,.4);
   if(M.outrigger)for(const sx of [-1,1])d.line(sx*3,y0+1,sx*sp,y0+2.2,'#3b3f35',.6);
   for(const [px,kind] of M.pylons||[])for(const sx of [-1,1])heliStore(d,sx*px,(y0+y1)/2,kind,pal);
   if(M.tips)for(const sx of [-1,1]){d.rect(sx*sp-.6,y0-1,1.2,y1-y0+2.6,pal.lo,ink,.3);for(const dx of [-.55,.55])store(d,'missile',sx*(sp+.9)+dx*sx,(y0+y1)/2-.6,5.4);}
  }
  // tail boom + body
  bodyPath(g,st);g.fillStyle=pal.base;g.fill();
  g.save();bodyPath(g,st);g.clip();
  pal.camo.forEach(c=>{g.fillStyle=c;for(let i=0;i<6;i++){blob(g,(rand()-.5)*8,st[0][0]+rand()*(st[st.length-1][0]-st[0][0]),2.4+rand()*3.2,rand);g.fill();}});
  const bw=Math.max(...st.map(s=>s[1]));
  g.fillStyle=d.lg(-bw,0,bw,0,[[0,rgba('#000000',.45)],[.28,rgba('#ffffff',.28)],[.5,rgba('#ffffff',.06)],[.8,rgba('#000000',.14)],[1,rgba('#000000',.48)]]);g.fillRect(-bw-1,-30,bw*2+2,60);
  g.restore();bodyPath(g,st);g.strokeStyle=ink;g.lineWidth=.5;g.stroke();
  // horizontal stabilisers / elevators
  if(M.elev){const [y,sp]=M.elev;d.poly([[-sp,y],[sp,y],[sp*.9,y+1.9],[-sp*.9,y+1.9]],d.lg(0,y,0,y+2,[pal.hi,pal.base,pal.lo]),ink,.35);}
  // fin edge-on
  if(M.fin)d.poly([[0,M.fin[0]],[.55,M.fin[0]+1.2],[.45,M.fin[1]],[-.45,M.fin[1]],[-.55,M.fin[0]+1.2]],d.lg(-.6,0,.6,0,[pal.lo,pal.hi,pal.lo]),ink,.3);
  // glazing
  if(M.canopy){const [y0,y1,w,frames]=M.canopy;canopy(d,y0,y1,w,frames);if(M.flat){for(const f of [-14.5,-8])d.line(-w*.95,f,w*.95,f,'#26302e',.3);d.line(0,y0+.6,0,y1-.6,'rgba(30,40,40,.6)',.25);}}
  for(const b of M.bubbles||[])canopy(d,b[0],b[1],b[2],[]);
  if(M.glazed){const y0=st[0][0];g.save();bodyPath(g,st);g.clip();d.rect(-3.2,y0,6.4,4.4,d.lg(-3,0,3,0,['#244049','#8db1b8','#3c5f68']));for(const x of [-1.6,0,1.6])d.line(x,y0,x,y0+4.4,'#28322f',.3);d.line(-3.2,y0+2.4,3.2,y0+2.4,'#28322f',.3);g.restore();}
  if(M.roof){g.save();bodyPath(g,st);g.clip();d.ell(0,st[0][0]+1.6,3.6,2.4,d.lg(-3,0,3,0,['#25414a','#8ab0b8','#3a5c65']));g.restore();for(const sx of [-1,1])d.rect(sx*1.9-.8,-11.6,1.6,2.1,'rgba(90,170,140,.75)','#26302e',.25);d.line(-3.6,st[0][0]+3.3,3.6,st[0][0]+3.3,'#2a3331',.35);}
  if(M.turret==='minigun'){d.ell(0,st[0][0]+.6,1.1,1.1,'#2e322a');d.line(0,st[0][0],0,st[0][0]-2.6,'#1c1f19',.6);}
  if(M.turret==='cannon'){d.ell(0,st[0][0]+.6,1.2,1.2,'#2e322a');for(const dx of [-.35,0,.35])d.line(dx,st[0][0],dx,st[0][0]-3.2,'#1c1f19',.35);}
  if(M.turret==='chin'){d.ell(0,st[0][0]+.2,1.15,1.15,'#2b2f28');for(const dx of [-.4,.4])d.line(dx,st[0][0],dx,st[0][0]-2.3,'#1c1f19',.4);}
  // engine deck / transmission fairing
  if(M.eng){const [y0,y1,w]=M.eng;
   if(M.twinEng){for(const sx of [-1,1]){d.rect(sx*w*.5-w*.48,y0,w*.96,y1-y0,d.lg(sx*w*.5-w*.48,0,sx*w*.5+w*.48,0,[pal.lo,pal.hi,pal.base,pal.lo]),ink,.35,1);d.ell(sx*w*.5,y0+.3,w*.34,.7,'#151a19',ink,.25);for(let y=y0+2.2;y<y1-1;y+=1.6)d.line(sx*w*.5-w*.36,y,sx*w*.5+w*.36,y,rgba(ink,.45),.25);
     d.poly([[sx*w*.6,y1-.6],[sx*(w*1.3),y1+.8],[sx*(w*1.25),y1+2],[sx*w*.4,y1+.6]],'#2a2622',ink,.25);}
    d.rect(-w*.42,y1,w*.84,3.2,d.lg(-w*.4,0,w*.4,0,[pal.lo,pal.hi,pal.lo]),ink,.3,.8);}
   else{d.rect(-w,y0,w*2,y1-y0,d.lg(-w,0,w,0,[pal.lo,pal.hi,pal.base,pal.lo]),ink,.35,1.2);for(let y=y0+1.6;y<y1-1;y+=1.5)d.line(-w*.7,y,w*.7,y,rgba(ink,.45),.25);d.ell(0,y1+.2,w*.62,.9,'#25201c',ink,.3);}
  }
  if(M.tanks)for(const sx of [-1,1])d.rect(sx*3.7-1.15,-8.6,2.3,9.6,d.lg(sx*3.7-1.2,0,sx*3.7+1.2,0,[pal.lo,pal.hi,pal.lo]),ink,.3,1.1);
  if(M.cargo&&M.skids)for(const sx of [-1,1])d.rect(sx*4.15-.35,-6.5,.7,6,'#1d211b');
  // markings: on tail boom (top) for identification
  insignia(g,country,0,M.elev?M.elev[0]-3:14,1.2);
  // tail rotor seen edge-on beside the fin
  const tr=M.tr;d.ell(tr.x,tr.y,.8,tr.len,'rgba(28,30,26,.22)');d.line(tr.x,tr.y-tr.len,tr.x,tr.y+tr.len,'#1d1e1a',.55);d.ell(tr.x,tr.y,.5,.5,'#3a3c36');
  // nav lights
  d.ell(-(wing?wing[2]:3.8),wing?wing[1]-.4:-2,.45,.45,'#ff5048');d.ell(wing?wing[2]:3.8,wing?wing[1]-.4:-2,.45,.45,'#4cf07d');
  g.restore();
  // main rotor: motion disc, blades and hub
  const R=M.R-1.5,my=M.mast*SY;
  d.ell(0,my,R,R,d.rg(0,my,R*.15,R,[[0,'rgba(28,30,26,.05)'],[.8,'rgba(28,30,26,.13)'],[1,'rgba(28,30,26,.2)']]));
  d.ring(0,my,R-.3,'rgba(230,230,210,.18)',.4);
  const a0=-.42;for(let i=0;i<M.blades;i++){const a=a0+i*TAU/M.blades;g.save();g.globalAlpha=.88;g.translate(0,my);g.rotate(a);
   d.poly([[1.2,-M.chord/2],[R,-M.chord/2],[R+.3,0],[R,M.chord/2],[1.2,M.chord/2]],d.lg(0,-M.chord/2,0,M.chord/2,['#4b4e46','#2b2d28','#1b1c19']),'#111210',.25);
   d.rect(R-2.2,-M.chord/2,2,M.chord,'#c9b84e');d.line(2,-M.chord/2+.25,R-2.4,-M.chord/2+.25,'rgba(200,205,190,.35)',.3);
   g.restore();}
  if(M.blades===2&&!['ah1g','ah1s','ah1il'].includes(model)){g.save();g.translate(0,my);g.rotate(a0+Math.PI/2);d.line(-6.6,0,6.6,0,'#24261f',.6);for(const s of [-1,1])d.ell(s*6.8,0,.9,.6,'#2b2c27');g.restore();}
  d.ell(0,my,M.blades>2?2.1:1.6,M.blades>2?2.1:1.6,d.rg(-.4,my-.4,.1,2.2,['#8b8f84','#3a3d36','#1b1c19']),'#111',.3);
 }
 function heliStore(d,x,y,kind,pal){
  if(kind==='rocket7'||kind==='rocket19'||kind==='ub16'||kind==='ub32'){const w=kind==='rocket7'?.95:kind==='ub16'?1.0:1.2,len=kind==='rocket7'?4.6:kind==='ub32'?5.4:5;
   d.rect(x-w,y-len/2,w*2,len,d.lg(x-w,0,x+w,0,['#2c3127','#7b836d','#363b30']),'#1c2018',.3,w*.8);d.ell(x,y-len/2+.4,w*.8,.5,'#14170f');for(const dx of [-.4,.4])d.ell(x+dx,y-len/2+.4,.18,.18,'#a99b6b');}
  else if(kind==='tow'){d.rect(x-1.6,y-3.4,3.2,6.4,d.lg(x-1.6,0,x+1.6,0,['#4c5340','#8f977d','#4c5340']),'#20241b',.3,.4);for(const dx of [-.8,.8])d.ell(x+dx,y-3,.6,.45,'#1a1d15');d.line(x,y-3.4,x,y+3,'rgba(30,30,20,.5)',.25);}
  else if(kind==='gunpod'){d.rect(x-.9,y-2.6,1.8,5,d.lg(x-1,0,x+1,0,['#33382e','#7b8270','#33382e']),'#1c2018',.3,.6);d.line(x,y-2.6,x,y-4.4,'#15170f',.55);}
 }

 // ---------- artillery ----------
 const CREW_FALLBACK={
  nato:{cloth:['#66714b','#98a37a','#3f4830'],head:{kind:'helmet',c:['#5d6845','#929c74','#39412a']}},
  soviet:{cloth:['#857c52','#b5ad80','#59533a'],head:{kind:'helmet',c:['#66704e','#9ca37f','#424a33']}},
  rok:{cloth:['#6c7853','#a0ab82','#454f35'],head:{kind:'helmet',c:['#5a6542','#8f9a72','#394029']}},
  nk:{cloth:['#a08d5c','#cdb989','#6c5f3f'],head:{kind:'pilotka',c:['#a08d5c','#cdb989','#6c5f3f']}},
  nra:{cloth:['#8e8b5a','#c0bb89','#605e3e'],head:{kind:'cap',c:['#8e8b5a','#c0bb89','#605e3e']}},
  pla:{cloth:['#7f8964','#bdc49a','#535f44'],head:{kind:'cap',c:['#7f8964','#bdc49a','#535f44']}},
  us_vn:{cloth:['#5f6a44','#909b6c','#3b4430'],head:{kind:'helmet',c:['#5c6a44','#93a173','#3a4529']}},
  nva:{cloth:['#87845a','#bbb88a','#5c5a3c'],head:{kind:'pith',c:['#94936a','#c9c79c','#626142']}},
  israel:{cloth:['#76805c','#a9b08a','#4a5a40'],head:{kind:'helmet',c:['#5f6a48','#97a17c','#3c4630'],net:true}},
  arab:{cloth:['#a3966c','#cbbf95','#73694a'],head:{kind:'helmet',c:['#66704e','#9ca37f','#424a33']}},
  afgSoviet:{cloth:['#8c825d','#c2b68d','#5e6046'],head:{kind:'boonie',c:['#8c825d','#c2b68d','#5e6046']}},
  czech:{cloth:['#a2a38c','#cfd0b8','#6c6d58'],head:{kind:'helmet',c:['#56604a','#8c967c','#363d2e']}},
  bw:{cloth:['#5e6448','#8f9575','#3c412d'],head:{kind:'helmet',c:['#555c42','#8a9073','#363b28']}}
 };
 const MUJ=[
  {cloth:['#a9a28a','#d3ccb2','#77705c'],head:{kind:'pakol',c:['#7b6448','#a88e6c','#53432f']}},
  {cloth:['#8b7a62','#b9a88c','#5f5241'],head:{kind:'turban',c:['#3e4044','#686b70','#25272a']}},
  {cloth:['#7c806c','#aeb19b','#555848'],head:{kind:'pakol',c:['#8d8a7d','#b9b6a8','#5f5d53']}},
  {cloth:['#7d8486','#b1b7b6','#555c5f'],head:{kind:'turban',c:['#d7d0bb','#efe9d8','#a59e8a']}}
 ];
 function crewKits(u,side,faction){
  const t=u.type,C=campaignId;
  if(t.startsWith('af_mj_'))return MUJ;
  let spec=null;try{spec=typeof window.getCampaignUniformSpec==='function'?window.getCampaignUniformSpec(u):null;}catch(e){spec=null;}
  if(spec&&spec.cloth)return [{cloth:spec.cloth,head:spec.head||null,pattern:spec.pattern||null}];
  const key=t.startsWith('af_su_')?'afgSoviet':t.startsWith('kr_')?'rok':t.startsWith('kp_')?'nk':t.startsWith('cp_')?'pla':
   C==='chinese_civil_war'?(side==='nationalist'?'nra':'pla'):C==='korean_war'?(side==='nationalist'?'rok':'nk'):C==='vietnam_war'?(side==='nationalist'?'us_vn':'nva'):
   C==='slovak_spring'?(side==='nationalist'?'czech':'soviet'):C==='middle_east_1973'?(side==='nationalist'?'israel':'arab'):C==='soviet_afghan'?(side==='nationalist'?'afgSoviet':'arab'):
   C==='europe_total_war'?(side==='nationalist'?'bw':'soviet'):(faction==='nato'?'nato':'soviet');
  return [CREW_FALLBACK[key]];
 }
 function gunPalette(u,side,faction){
  const C=campaignId,t=u.type;
  if(t.startsWith('af_mj_'))return {base:'#5f604c',hi:'#8f8f76',lo:'#383a2c',ink:'#1f2119'};
  if(C==='middle_east_1973')return side==='nationalist'?{base:'#968b62',hi:'#c8bc90',lo:'#5f573c',ink:'#2d2a1d'}:{base:'#a19468',hi:'#cfc298',lo:'#675e41',ink:'#2f2b1e'};
  if(C==='soviet_afghan')return {base:'#69704b',hi:'#9aa07a',lo:'#40462c',ink:'#22261a'};
  if(faction==='nato'||side==='nationalist')return {base:'#5c6743',hi:'#8f9a6e',lo:'#38402a',ink:'#20261a'};
  return {base:'#58623f',hi:'#8a946b',lo:'#353c26',ink:'#1f2418'};
 }
 function artySpec(u){
  if(u.category!=='artillery'&&UNITS[u.type]?.category!=='artillery')return null;
  const t=u.type,side=getCampaignSideForOwner(u.owner),faction=typeof getFactionKeyForOwner==='function'?getFactionKeyForOwner(u.owner):'soviet',C=campaignId;
  let tpl=null,gun=null;
  switch(t){
   case 'kr_howitzer':case 'kr_un_howitzer':tpl='towed';gun='m101';break;
   case 'af_su_d30':tpl='d30';break;
   case 'kr_mortar':tpl='mortar';gun='m81';break;
   case 'cp_mortar':tpl='mortar';gun='m60';break;
   case 'af_su_mortar':tpl='mortar';gun='m120';break;
   case 'mortargun':if(typeof campaignId!=='undefined'&&campaignId==='slovak_spring'&&side==='nationalist')return null;/* 개혁군은 이 유닛을 122mm 곡사포로 쓴다 */tpl='mortar';gun=faction==='nato'?'m81':'m82';break;
   case 'af_mj_b10':tpl='b10';break;
   case 'af_mj_dshk':tpl='dshk';break;
   case 'aa_gun':tpl='aa';gun=faction==='nato'?'bofors':'s60';break;
   case 'nva_bofors':tpl='aa';gun='bofors';break;
   case 'eu_nato_flak88':tpl='flak88';break;
   case 'bm27':tpl='mrl';break;
   case 'howitzer':
    if(C==='slovak_spring'&&side==='nationalist'){tpl='towed';gun='vz52';}
    else if(C==='chinese_civil_war'||C==='korean_war')tpl='towed',gun=side==='nationalist'?'m101':'m30';
    else if(C==='vietnam_war')tpl='towed',gun=faction==='nato'?'m101':'m30';
    else if(faction==='nato')tpl='towed',gun=C==='europe_total_war'?'m114':'m101';
    else tpl='d30';
    break;
   default:return null; // m109, gvozdika, kp_su76 and others keep their existing top-down art
  }
  const kits=crewKits(u,side,faction),pal=gunPalette(u,side,faction);
  return {air:false,tpl,gun,kits,pal,R:30,shadow:tpl==='mrl'?[.07,.1]:[.05,.075],shadowAlpha:.42,blur:.9,
   key:'arty|'+tpl+'|'+gun+'|'+JSON.stringify(kits)+'|'+pal.base};
 }

 // Overhead crewman, facing -y when ang=0. pose: kneel | stand | sit | carry | brace.
 function crewman(g,x,y,ang,kitc,pose,hold){
  const d=kit(g),[cloth,light,dark]=kitc.cloth;
  g.save();g.translate(x,y);g.rotate(ang||0);
  d.ell(.5,.9,3.3,3.6,'rgba(8,16,10,.22)');
  if(pose==='kneel'){d.rect(-2.2,.8,1.7,4.6,dark,null,0,.7);d.ell(-1.35,5.4,.95,.9,'#2a241c');d.rect(.6,.4,1.6,2.6,dark,null,0,.6);}
  else if(pose==='sit'){d.rect(-2.1,-2.6,1.6,3.6,dark,null,0,.6);d.rect(.5,-2.6,1.6,3.6,dark,null,0,.6);}
  else{d.rect(-1.9,.7,1.5,2.6,dark,null,0,.6);d.rect(.4,.4,1.5,2.4,dark,null,0,.6);}
  // shoulders and back
  d.ell(0,.5,3.25,2.15,d.lg(-3,0,3,0,[light,cloth,cloth,dark]),'#23281e',.3);
  if(kitc.pattern==='quilt'){g.save();g.beginPath();g.ellipse(0,.5,3.2,2.1,0,0,TAU);g.clip();for(let k=-1.6;k<2.6;k+=1)d.line(-3.2,k,3.2,k,rgba(dark,.8),.28);g.restore();}
  d.line(-2.1,-.6,-1.2,2.4,rgba(dark,.8),.35);d.line(2.1,-.6,1.2,2.4,rgba(dark,.8),.35);
  // arms
  const skin='#c8ad84';
  const arms=hold==='shell'||pose==='carry'?[[-2.6,-.2,-1.2,-3.1],[2.6,-.2,1.2,-3.1]]:pose==='brace'?[[-2.7,-.3,-1.6,-3.9],[2.7,-.3,1.6,-3.9]]:hold==='sight'?[[-2.6,-.3,-.9,-3.2],[2.6,-.2,2.6,-2.6]]:[[-2.7,-.2,-2.3,-2.9],[2.7,-.2,2.1,-2.8]];
  for(const [a,b,c2,e2] of arms){d.line(a,b,c2,e2,cloth,1.35,'round');d.line(a,b,c2,e2,rgba(light,.45),.35,'round');d.ell(c2,e2-.1,.55,.55,skin);}
  if(hold==='shell'){d.rect(-.55,-5.6,1.1,3.4,d.lg(-.6,0,.6,0,['#8b6b2c','#e1c477','#9b7a35']),'#4e3c17',.2,.4);d.ell(0,-5.6,.55,.6,'#5d6247');}
  if(hold==='clip'){d.rect(-1.6,-4.4,3.2,1.2,'#5b5236','#2b2618',.2);for(const k of [-1.1,-.37,.37,1.1])d.ell(k,-4.4,.32,.5,'#d9bb68');}
  if(hold==='box'){d.rect(-1.8,-4.6,3.6,2.4,'#5e5a3a','#2a2818',.25);d.line(-1.6,-3.4,1.6,-3.4,'#8f8a5e',.25);}
  // head / headgear (shared campaign headgear art when available)
  const H=kitc.head,shared=window.campaignUniformCorrections&&typeof window.campaignUniformCorrections.drawTopHead==='function';
  if(H&&shared){g.save();g.translate(0,-.15);g.scale(.5,.5);g.translate(0,6.1);try{window.campaignUniformCorrections.drawTopHead(g,H);}catch(e){}g.restore();}
  else{const c=H&&H.c?H.c:[cloth,light,dark];d.ell(0,-.15,2.05,2.15,d.rg(-.5,-.7,.2,2.2,[c[1],c[0],c[2]]),'#22261c',.25);}
  g.restore();
 }
 function wheel(d,x,y,w,len,pal,spokes){
  d.rect(x-w/2,y-len/2,w,len,d.lg(x-w/2,0,x+w/2,0,['#151714','#3a3d36','#4b4e46','#1b1d19']),'#0f100e',.3,w*.45);
  for(let k=-len/2+.9;k<len/2-.4;k+=1.05)d.line(x-w/2+.2,k+y,x+w/2-.2,k+y,'rgba(110,112,100,.45)',.25);
  d.rect(x-w*.18-.15,y-len*.28,w*.36+.3,len*.56,pal.base,pal.ink,.25,.3);if(spokes)d.line(x,y-len*.26,x,y+len*.26,pal.hi,.3);
 }
 function barrel(d,y0,y1,w0,w1,pal,brake){
  // y0 = breech end (larger y), y1 = muzzle (smaller y)
  d.poly([[-w0/2,y0],[-w1/2,y1],[w1/2,y1],[w0/2,y0]],d.lg(-w0/2,0,w0/2,0,[pal.lo,pal.hi,pal.base,pal.lo]),pal.ink,.35);
  d.line(-w0/2+.45,y0-.4,-w1/2+.4,y1+.6,rgba('#ffffff',.25),.3);
  if(brake==='double'){d.rect(-w1*.85,y1-2.6,w1*1.7,2.8,d.lg(-w1,0,w1,0,[pal.lo,pal.hi,pal.lo]),pal.ink,.3,.3);d.line(-w1*.85,y1-1.25,w1*.85,y1-1.25,pal.ink,.4);}
  else if(brake==='multi'){d.rect(-w1*.8,y1-3.4,w1*1.6,3.6,d.lg(-w1,0,w1,0,[pal.lo,pal.hi,pal.lo]),pal.ink,.3,.3);for(let k=y1-3;k<y1;k+=.75)d.line(-w1*.8,k,w1*.8,k,pal.ink,.25);}
  else if(brake==='pepper'){d.rect(-w1*.7,y1-3.2,w1*1.4,3.4,d.lg(-w1,0,w1,0,[pal.lo,pal.hi,pal.lo]),pal.ink,.3,.3);for(let k=y1-2.6;k<y1;k+=.8)for(const dx of [-.35,.35])d.ell(dx*w1,k,.18,.18,'#11140d');}
  else if(brake==='flash'){d.poly([[-w1/2,y1+.2],[-w1*.85,y1-2.8],[w1*.85,y1-2.8],[w1/2,y1+.2]],d.lg(-w1,0,w1,0,[pal.lo,pal.hi,pal.lo]),pal.ink,.3);}
  else d.rect(-w1*.62,y1-.9,w1*1.24,1.1,d.lg(-w1,0,w1,0,[pal.lo,pal.hi,pal.lo]),pal.ink,.25,.2);
 }
 function trail(d,x0,y0,x1,y1,w0,w1,pal,spade){
  const ang=Math.atan2(y1-y0,x1-x0),nx=-Math.sin(ang),ny=Math.cos(ang);
  d.poly([[x0+nx*w0/2,y0+ny*w0/2],[x1+nx*w1/2,y1+ny*w1/2],[x1-nx*w1/2,y1-ny*w1/2],[x0-nx*w0/2,y0-ny*w0/2]],d.lg(x0+nx*w0/2,y0+ny*w0/2,x0-nx*w0/2,y0-ny*w0/2,[pal.hi,pal.base,pal.lo]),pal.ink,.35);
  d.line(x0+nx*w0*.3,y0+ny*w0*.3,x1+nx*w1*.3,y1+ny*w1*.3,rgba('#ffffff',.18),.3);
  if(spade){const sw=w1*1.9;d.poly([[x1+nx*sw,y1+ny*sw],[x1+nx*sw+Math.cos(ang)*1.5,y1+ny*sw+Math.sin(ang)*1.5],[x1-nx*sw+Math.cos(ang)*1.5,y1-ny*sw+Math.sin(ang)*1.5],[x1-nx*sw,y1-ny*sw]],d.lg(x1+nx*sw,y1+ny*sw,x1-nx*sw,y1-ny*sw,[pal.hi,pal.lo]),pal.ink,.3);
   d.ell(x1+Math.cos(ang)*2.1,y1+Math.sin(ang)*2.1,.8,.8,'rgba(60,48,32,.5)');}
 }
 function ammo(d,x,y,n,ang){
  const g=d.g;g.save();g.translate(x,y);g.rotate(ang||0);
  d.rect(-n*.9-.6,-2.4,n*1.8+1.2,4.8,'#5b5638','#262416',.3,.4);
  for(let i=0;i<n;i++){const sx=-n*.9+.9+i*1.8;d.rect(sx-.55,-1.8,1.1,3.6,d.lg(sx-.6,0,sx+.6,0,['#8b6b2c','#e2c579','#9a7934']),'#4b3a17',.2,.35);d.ell(sx,-1.7,.5,.55,'#596048');}
  g.restore();
 }
 function crate(d,x,y,w,h,ang,open){
  const g=d.g;g.save();g.translate(x,y);g.rotate(ang||0);
  d.rect(-w/2,-h/2,w,h,'#5e5a39','#2b2818',.3,.3);d.line(-w/2+.4,-h/2+.6,w/2-.4,-h/2+.6,'#8f8a5c',.3);
  if(open){d.rect(-w/2+.5,-h/2+.9,w-1,h-1.4,'#2c2a1b');for(let i=0;i<Math.floor((w-1)/1.2);i++)d.ell(-w/2+1.1+i*1.2,0,.45,h*.32,'#c9a85a');}
  else{d.line(0,-h/2,0,h/2,'#2b2818',.3);d.rect(-.6,-.3,1.2,.6,'#a89b6a');}
  g.restore();
 }
 function ground(d,r,rx,ry){d.ell(0,ry||4,rx||r,r,d.rg(0,ry||4,0,rx||r,[[0,'rgba(70,58,38,.28)'],[.7,'rgba(70,58,38,.16)'],[1,'rgba(70,58,38,0)']]));}

 function drawTowed(g,s){
  const d=kit(g),pal=s.pal,K=i=>s.kits[i%s.kits.length];
  const G={m101:{len:-24.5,w0:3.3,w1:2.5,brake:'plain',shield:'flat',wheel:[12.4,3.2,10.5],trail:[11.5,24]},
   m114:{len:-27,w0:3.9,w1:3.0,brake:'plain',shield:'small',wheel:[12.8,3.8,11.5],trail:[12,24.5]},
   m30:{len:-22.5,w0:3.9,w1:3.4,brake:'plain',shield:'wide',wheel:[12.6,3.6,11],trail:[12.5,23.5]},
   vz52:{len:-28.5,w0:2.9,w1:2.2,brake:'double',shield:'wavy',wheel:[11.6,3,9.5],trail:[13,24]}}[s.gun]||{};
  ground(d,20,23,8);
  // split trails with spades
  for(const sx of [-1,1])trail(d,sx*1.8,5,sx*G.trail[0],G.trail[1],3.1,2.2,pal,true);
  d.line(-G.trail[0]+.6,G.trail[1]-1.2,-G.trail[0]-1.4,G.trail[1]+1.6,'#2a2a22',.5);
  // axle, wheels
  const [wx,ww,wl]=G.wheel;d.rect(-wx,.2,wx*2,1.6,pal.lo,pal.ink,.3);
  for(const sx of [-1,1])wheel(d,sx*wx,1,ww,wl,pal,true);
  // carriage body (top carriage + sleigh)
  d.rect(-3.6,-6,7.2,13.5,d.lg(-3.6,0,3.6,0,[pal.lo,pal.base,pal.hi,pal.lo]),pal.ink,.35,.6);
  // shield seen from above
  if(G.shield==='flat')d.poly([[-14.2,-3.6],[-6.2,-6.4],[6.2,-6.4],[14.2,-3.6],[14.2,-2.2],[6.2,-5],[-6.2,-5],[-14.2,-2.2]],d.lg(0,-6.4,0,-2.2,[pal.hi,pal.base,pal.lo]),pal.ink,.35);
  else if(G.shield==='wide')d.poly([[-15,-2.6],[-6.6,-6.8],[6.6,-6.8],[15,-2.6],[15,-1],[6.6,-5.3],[-6.6,-5.3],[-15,-1]],d.lg(0,-6.8,0,-1,[pal.hi,pal.base,pal.lo]),pal.ink,.35);
  else if(G.shield==='wavy'){const pts=[];for(let x=-13;x<=13;x+=1)pts.push([x,-5.4-Math.sin(x*.9)*.35-(Math.abs(x)>6?(Math.abs(x)-6)*-.18:0)]);for(let x=13;x>=-13;x-=1)pts.push([x,-4.2-(Math.abs(x)>6?(Math.abs(x)-6)*-.18:0)]);d.poly(pts,d.lg(0,-6,0,-4,[pal.hi,pal.base,pal.lo]),pal.ink,.3);}
  else if(G.shield==='small')d.poly([[-8,-4.6],[-4,-6.2],[4,-6.2],[8,-4.6],[8,-3.4],[4,-5],[-4,-5],[-8,-3.4]],d.lg(0,-6.2,0,-3.4,[pal.hi,pal.base,pal.lo]),pal.ink,.3);
  // barrel, recuperator, breech
  barrel(d,8.6,G.len,G.w0,G.w1,pal,G.brake);
  d.rect(-1.25,-9.5,2.5,12,d.lg(-1.3,0,1.3,0,[pal.lo,pal.hi,pal.lo]),pal.ink,.25,1);
  d.rect(-2.6,7.6,5.2,4,d.lg(-2.6,0,2.6,0,['#3d4136','#7c806f','#2e3129']),'#1d1f19',.3,.5);d.line(2.6,9.3,4.6,11,'#2a2c25',.6,'round');d.ell(4.6,11,.45,.45,'#8b8f7c');
  // sight and handwheels on the gunner's side
  d.ring(-4.8,1.6,1.25,'#2a2d25',.5);d.line(-6,1.6,-3.6,1.6,'#2a2d25',.3);d.rect(-5.6,-3.2,1.6,2.2,'#2b2f27','#15170f',.25,.4);d.ell(-4.8,-3.4,.55,.4,'#79a5ad');
  d.ring(4.8,2.6,1.1,'#2a2d25',.45);
  // ready rounds and spent cases
  ammo(d,16.2,6,3,Math.PI/2);d.ell(-2.6,15.6,.55,1.3,'#c9a85a',null,0,.6);d.ell(-.6,17,.55,1.3,'#b89548',null,0,-.3);
  // crew: gunner, assistant, loader, ammunition number
  crewman(g,-7.4,4.2,.15,K(0),'kneel','sight');
  crewman(g,7.3,5,-.2,K(1),'kneel');
  crewman(g,2.2,15.2,0,K(2),'stand','shell');
  crewman(g,13.6,13.8,-.9,K(3),'carry','shell');
 }
 function drawD30(g,s){
  const d=kit(g),pal=s.pal,K=i=>s.kits[i%s.kits.length];
  ground(d,22,22,1);
  // three trails at 120 degrees: one to the rear, two forward-outward
  for(const a of [Math.PI/2,Math.PI/2+TAU/3,Math.PI/2-TAU/3]){const x1=Math.cos(a)*19,y1=Math.sin(a)*19+1;trail(d,Math.cos(a)*3,Math.sin(a)*3+1,x1,y1,3.2,2.3,pal,true);}
  // raised road wheels on both sides
  for(const sx of [-1,1])wheel(d,sx*8.6,1.5,3,9.5,pal,true);
  // firing base and top carriage
  d.ell(0,1,5.2,5.2,d.rg(-1,0,.5,5.4,[pal.hi,pal.base,pal.lo]),pal.ink,.4);d.ring(0,1,3.8,rgba(pal.ink,.6),.3);
  for(const sx of [-1,1])d.poly([[sx*2.6,-7.2],[sx*7.4,-5.6],[sx*7.2,-4.2],[sx*2.6,-5.8]],d.lg(0,-7.4,0,-4,[pal.hi,pal.base,pal.lo]),pal.ink,.3);
  barrel(d,9.6,-24.5,3.4,2.6,pal,'multi');
  d.ell(0,-26.4,1,.8,null,pal.ink,.45);
  for(const sx of [-1,1])d.rect(sx*1.95-.8,-7.5,1.6,13,d.lg(sx*1.95-.8,0,sx*1.95+.8,0,[pal.lo,pal.hi,pal.lo]),pal.ink,.25,.7);
  d.rect(-2.7,8.6,5.4,4,d.lg(-2.7,0,2.7,0,['#3d4136','#7c806f','#2e3129']),'#1d1f19',.3,.5);
  d.ring(-5.4,4.4,1.2,'#2a2d25',.45);d.rect(-6.4,-1.6,1.8,2.2,'#2b2f27','#15170f',.25,.4);d.ell(-5.5,-1.8,.55,.4,'#79a5ad');
  crate(d,15.6,10.6,5.2,3.2,.4,true);crate(d,-15.8,12.4,5.2,3.2,-.3,false);
  crewman(g,-8.2,6.6,.3,K(0),'kneel','sight');crewman(g,7.8,7.4,-.3,K(1),'kneel');crewman(g,3.2,16.4,0,K(2),'stand','shell');crewman(g,12.8,15.4,-.8,K(3),'carry','shell');
 }
 function drawMortar(g,s){
  const d=kit(g),pal=s.pal,K=i=>s.kits[i%s.kits.length];
  const M={m60:{bp:3.6,tw:1.9,top:-7.5,feet:5.2},m81:{bp:4.8,tw:2.5,top:-9.5,feet:6.4},m82:{bp:5,tw:2.5,top:-9.5,feet:6.6},m120:{bp:6.6,tw:3.5,top:-11,feet:8}}[s.gun];
  ground(d,17,19,4);
  // shallow pit rim
  d.ell(0,3,13.5,12,null,'rgba(70,58,38,.22)',1.2);
  // baseplate: round (81/82/120 mm), small rectangular (60 mm)
  const by=7;
  if(s.gun!=='m60'){d.ell(0,by,M.bp,M.bp*.92,d.rg(-1,by-1,.4,M.bp,['#5d6150','#3f4236','#26281f']),'#17180f',.35);d.ring(0,by,M.bp*.7,'rgba(140,145,125,.35)',.3);for(let k=0;k<8;k++){const a=k*TAU/8;d.line(Math.cos(a)*1.4,by+Math.sin(a)*1.3,Math.cos(a)*(M.bp-.4),by+Math.sin(a)*(M.bp-.4)*.92,'rgba(150,155,135,.45)',.3);}}
  else{d.rect(-M.bp,by-M.bp*.7,M.bp*2,M.bp*1.4,d.lg(-M.bp,0,M.bp,0,['#5d6150','#3f4236','#26281f']),'#17180f',.35,.6);d.line(-M.bp*.7,by,M.bp*.7,by,'rgba(150,155,135,.45)',.3);}
  d.ell(0,by,1.3,1.1,'#262a1f');
  // bipod with traversing gear
  const cy=M.top+5.2;
  for(const sx of [-1,1]){d.line(sx*.6,cy,sx*M.feet,cy-1.6,pal.lo,1.1,'round');d.line(sx*.6,cy-.25,sx*M.feet,cy-1.85,rgba(pal.hi,.6),.3);d.ell(sx*M.feet,cy-1.6,.95,.65,'#3a3d33');}
  d.line(-M.feet*.55,cy+.6,M.feet*.55,cy+.6,pal.ink,.8);d.ring(M.feet*.55+.8,cy+.6,.75,pal.ink,.4);
  // tube (elevated: foreshortened, muzzle open towards the viewer)
  d.poly([[-M.tw/2,by],[-M.tw/2*.92,M.top],[M.tw/2*.92,M.top],[M.tw/2,by]],d.lg(-M.tw/2,0,M.tw/2,0,[pal.lo,pal.hi,pal.base,pal.lo]),pal.ink,.35);
  d.rect(-M.tw/2-.4,cy-.9,M.tw+.8,1.8,pal.lo,pal.ink,.3,.4);
  d.ell(0,M.top,M.tw*.62,M.tw*.42,'#c2c4b0',pal.ink,.3);d.ell(0,M.top,M.tw*.46,M.tw*.3,'#0d0f0b');
  d.rect(-M.tw/2-2.4,cy-.5,1.6,1.4,'#2b2f27','#15170f',.2,.3);d.ell(-M.tw/2-1.6,cy-.6,.45,.35,'#79a5ad');
  if(s.gun==='m120'){for(const sx of [-1,1])wheel(d,-15+sx*3.6,16,2,6.4,pal,true);d.line(-18.6,16,-11.4,16,pal.lo,1);d.line(-15,16,-15,10,pal.lo,.9);}
  // ammunition and crew
  crate(d,14,6.5,5.4,3.4,-.2,true);crate(d,15.2,10.8,5.4,3.4,.1,false);
  crewman(g,-6.6,1,.55,K(0),'kneel','sight');
  crewman(g,5.6,-2.6,-.7,K(1),'kneel','shell');
  crewman(g,8.8,15.2,-.3,K(2),'carry','shell');
  if(s.gun==='m120')crewman(g,-6,16.2,.2,K(3),'kneel','shell');
 }
 function drawB10(g,s){
  const d=kit(g),pal=s.pal,K=i=>s.kits[i%s.kits.length];
  ground(d,16,16,4);
  // back-blast scorch fan behind the venturi
  d.ell(0,22,7,5.6,d.rg(0,19,.5,7.5,[[0,'rgba(34,28,20,.42)'],[.6,'rgba(52,44,30,.2)'],[1,'rgba(52,44,30,0)']]));
  // tripod
  for(const [x,y] of [[-8,7],[8,7],[0,-10]])d.line(0,1,x,y,pal.lo,1,'round');
  for(const sx of [-1,1])wheel(d,sx*7.4,3,2.2,7,pal,true);
  d.line(-7.4,3,7.4,3,pal.lo,.9);
  // tube and venturi
  barrel(d,12.5,-21,3.2,2.9,pal,'plain');
  d.poly([[-1.7,12.5],[-2.7,18],[2.7,18],[1.7,12.5]],d.lg(-2.7,0,2.7,0,[pal.lo,pal.hi,pal.lo]),pal.ink,.3);d.ell(0,18,2.6,.7,'#0d0f0b');
  d.rect(-2.2,-2.5,4.4,5,d.lg(-2.2,0,2.2,0,[pal.lo,pal.hi,pal.lo]),pal.ink,.3,.4);
  d.rect(-4.4,-3.6,1.6,2.6,'#2b2f27','#15170f',.2,.3);d.ell(-3.6,-3.9,.45,.35,'#79a5ad');
  d.line(2.2,1.5,3.8,2.6,'#2a2c25',.6,'round');
  crate(d,13,-1,5,3,.5,true);ammo(d,-13.5,8,2,-.5);
  crewman(g,-6,7.2,.2,K(0),'kneel','sight');crewman(g,6,9.6,-.3,K(1),'kneel','shell');crewman(g,12.6,6.4,-1,K(2),'stand');
 }
 function drawDShK(g,s){
  const d=kit(g),pal=s.pal,K=i=>s.kits[i%s.kits.length];
  ground(d,18,20,4);
  // low ring of stones around the rear of the position
  const rand=rng(41);for(let a=-.15;a<=Math.PI+.15;a+=.24){const r=17.5+rand()*1.6,x=Math.cos(a)*r,y=Math.sin(a)*r*.9+2,rr=1.6+rand()*1;d.ell(x,y,rr,rr*.8,d.rg(x-.4,y-.4,.2,rr,['#a69e8a','#7a7466','#4f4b42']),'#3a372f',.25,rand());}
  // AA tripod
  for(const [x,y] of [[-11,11],[11,11],[0,-11]]){d.line(0,3,x,y,pal.lo,1.25,'round');d.line(0,2.7,x,y-.3,rgba(pal.hi,.5),.3);d.ell(x,y,1,.8,'#30332a');}
  d.ell(0,3,2.1,2.1,d.rg(-.4,2.6,.2,2.2,[pal.hi,pal.base,pal.lo]),pal.ink,.3);
  // receiver, ribbed barrel and flat muzzle brake
  d.rect(-1.8,-4,3.6,13.4,d.lg(-1.8,0,1.8,0,[pal.lo,pal.hi,pal.base,pal.lo]),pal.ink,.3,.5);
  d.rect(-.85,-22,1.7,18.4,d.lg(-.9,0,.9,0,[pal.lo,pal.hi,pal.lo]),pal.ink,.25);
  for(let y=-14;y<-5;y+=.9)d.line(-1.25,y,1.25,y,pal.ink,.35);
  d.rect(-1.4,-24.2,2.8,2.4,d.lg(-1.4,0,1.4,0,[pal.lo,pal.hi,pal.lo]),pal.ink,.25,.3);
  // ring sight
  d.ring(0,-8,3.4,'#2a2c22',.35);d.line(-3.4,-8,3.4,-8,'#2a2c22',.2);d.line(0,-11.4,0,-4.6,'rgba(42,44,34,.5)',.2);
  // ammo box and belt, spade grips
  d.rect(-5.6,-1.6,3.2,5,'#5b5a3b','#25261a',.3,.3);g.beginPath();g.moveTo(-2.4,0);g.quadraticCurveTo(-1.6,-1.2,-1.4,-.6);g.strokeStyle='#c4a457';g.lineWidth=.8;g.stroke();
  for(const sx of [-1,1])d.line(sx*.8,9.4,sx*1.9,11.2,'#2b2c25',.7,'round');
  crate(d,-12.4,12.6,4.6,3,-.4,false);crate(d,9.4,14.8,4.6,3,.5,true);
  crewman(g,0,13.2,0,K(0),'brace');crewman(g,-8.4,4.2,.8,K(1),'kneel','box');crewman(g,10.4,8.6,-.6,K(2),'stand');
 }
 function drawAA(g,s){
  const d=kit(g),pal=s.pal,K=i=>s.kits[i%s.kits.length],s60=s.gun==='s60';
  ground(d,20,22,3);
  // cruciform carriage with outriggers and levelling jacks
  d.rect(-4.2,-14.5,8.4,29,d.lg(-4.2,0,4.2,0,[pal.lo,pal.base,pal.hi,pal.lo]),pal.ink,.35,.6);
  for(const sx of [-1,1]){trail(d,sx*4,0,sx*18,0,2.4,1.8,pal,false);d.ell(sx*18,0,1.6,1.6,d.rg(sx*18,0,.2,1.7,[pal.hi,pal.lo]),pal.ink,.3);}
  for(const y of [-14,14])d.ell(0,y,1.5,1.5,d.rg(0,y,.2,1.6,[pal.hi,pal.lo]),pal.ink,.3);
  for(const sx of [-1,1])for(const y of [-10.5,10.5])wheel(d,sx*6.8,y,2.4,6.6,pal,true);
  // traversing platform, seats and handwheels
  d.ell(0,1,7.2,7.2,d.rg(-1.4,-.5,.6,7.4,[pal.hi,pal.base,pal.lo]),pal.ink,.35);d.ring(0,1,6.2,rgba(pal.ink,.5),.3);
  for(const sx of [-1,1]){d.rect(sx*6.4-1.1,1.4,2.2,2.2,'#2f322a','#17190f',.25,.5);d.ring(sx*4.6,-1,1.05,'#2a2d25',.45);}
  // gun: cradle, (shield), barrel
  if(s60)d.poly([[-6.6,-5.4],[6.6,-5.4],[6.6,-4.2],[-6.6,-4.2]],d.lg(0,-5.4,0,-4.2,[pal.hi,pal.lo]),pal.ink,.3);
  d.rect(-2.7,-6,5.4,14,d.lg(-2.7,0,2.7,0,[pal.lo,pal.hi,pal.base,pal.lo]),pal.ink,.35,.5);
  barrel(d,-5,s60?-28:-25.5,s60?2.3:1.9,s60?1.9:1.6,pal,s60?'pepper':'flash');
  d.rect(-1.35,-11,2.7,5.4,d.lg(-1.4,0,1.4,0,[pal.lo,pal.hi,pal.lo]),pal.ink,.25,.4);
  // auto-loader with a clip of rounds
  d.rect(-1.7,-3.6,3.4,4.6,'#3a3d33','#1a1c15',.3,.3);for(const y of [-2.8,-1.6,-.4])d.rect(-1.2,y,2.4,.8,'#d5b663');
  for(const sx of [-1,1]){d.line(sx*3.4,-4,sx*3.4,-6.4,'#24261f',.45);d.ring(sx*3.4,-7,.75,'#24261f',.3);}
  crate(d,-14,12.6,5.6,3.4,-.2,true);crate(d,14.4,13,5.6,3.4,.2,true);
  crewman(g,-7.2,3.4,0,K(0),'sit');crewman(g,7.2,3.4,0,K(1),'sit');crewman(g,0,12.2,0,K(2),'stand','clip');crewman(g,10.6,17.2,-.7,K(3),'carry','clip');
 }
 function drawFlak88(g,s){
  const d=kit(g),pal=s.pal,K=i=>s.kits[i%s.kits.length];
  ground(d,22,23,2);
  // sandbag emplacement ring, open at the rear
  for(let a=Math.PI*.62;a<Math.PI*2.38;a+=.19){const x=Math.cos(a)*21.6,y=Math.sin(a)*20.6+1.5;d.ell(x,y,2.4,1.45,d.lg(x,y-1.4,x,y+1.4,['#b9ab80','#8f8360','#5f573f']),'#4a4331',.3,a+Math.PI/2);}
  // cruciform platform
  for(const [x0,y0,x1,y1] of [[0,-3,0,-17],[0,4,0,17],[-3,0.5,-17,.5],[3,.5,17,.5]]){trail(d,x0,y0,x1,y1,3,2.2,pal,false);d.ell(x1,y1,1.8,1.8,d.rg(x1,y1,.2,1.9,[pal.hi,pal.lo]),pal.ink,.3);}
  d.ell(0,.8,5.6,5.6,d.rg(-1,0,.4,5.8,[pal.hi,pal.base,pal.lo]),pal.ink,.35);
  // shield, cradle with equilibrators, long barrel
  d.poly([[-9,-4.6],[-3.6,-7],[3.6,-7],[9,-4.6],[9,-3.4],[3.6,-5.8],[-3.6,-5.8],[-9,-3.4]],d.lg(0,-7,0,-3.4,[pal.hi,pal.base,pal.lo]),pal.ink,.3);
  d.rect(-2.8,-8,5.6,15.4,d.lg(-2.8,0,2.8,0,[pal.lo,pal.hi,pal.base,pal.lo]),pal.ink,.35,.5);
  for(const sx of [-1,1])d.rect(sx*3.9-.85,-3.5,1.7,8.6,d.lg(sx*3.9-.9,0,sx*3.9+.9,0,[pal.lo,pal.hi,pal.lo]),pal.ink,.25,.8);
  barrel(d,-6,-29.5,2.5,2,pal,'plain');
  d.rect(-1.3,-15,2.6,8.2,d.lg(-1.3,0,1.3,0,[pal.lo,pal.hi,pal.lo]),pal.ink,.25,.6);
  d.rect(-2.4,7,4.8,3.2,d.lg(-2.4,0,2.4,0,['#3d4136','#7c806f','#2e3129']),'#1d1f19',.3,.4);
  d.rect(-8.8,5.2,3.4,3,'#3c4034','#1a1c15',.3,.3);
  for(const sx of [-1,1])d.ring(sx*5.6,-1.2,1.05,'#2a2d25',.45);
  ammo(d,13,9.6,3,Math.PI/2.6);ammo(d,-13.4,10.6,2,-Math.PI/2.4);
  crewman(g,-6.6,2.4,.1,K(0),'sit');crewman(g,6.6,2.4,-.1,K(0),'sit');crewman(g,1.4,12.6,0,K(0),'stand','shell');crewman(g,-7.4,14,.5,K(0),'kneel');
 }
 function drawMRL(g,s){
  const d=kit(g),pal={base:'#56603c',hi:'#8a9468',lo:'#353c24',ink:'#1e2316'};
  // four axles of the ZIL-135 chassis
  for(const y of [-18,-10,8,16])for(const sx of [-1,1])wheel(d,sx*10.4,y,3.2,6.6,pal,true);
  // hull
  d.rect(-9.6,-21,19.2,46,d.lg(-9.6,0,9.6,0,[pal.lo,pal.base,pal.hi,pal.base,pal.lo]),pal.ink,.4,1);
  // cab
  d.rect(-10.4,-28,20.8,8.8,d.lg(-10.4,0,10.4,0,[pal.lo,pal.hi,pal.base,pal.lo]),pal.ink,.4,2.2);
  d.rect(-8.6,-27.6,17.2,2.4,d.lg(0,-27.6,0,-25.2,['#90b3ba','#26414a']),'#1c2421',.3,.6);
  for(const sx of [-1,1])d.rect(sx*4.4-2.4,-24.4,4.8,3.6,pal.base,pal.ink,.3,.4);
  d.ell(-4.4,-22.4,1.1,1.1,pal.lo,pal.ink,.3);d.ell(4.4,-22.4,1.1,1.1,pal.lo,pal.ink,.3);
  for(const sx of [-1,1])d.line(sx*10.6,-26.6,sx*12.2,-27.4,'#22261b',.5);
  // engine deck grilles
  d.rect(-7.6,-18.4,15.2,6.8,pal.lo,pal.ink,.3,.4);for(let x=-6.8;x<7;x+=1.15)d.line(x,-17.8,x,-12.2,rgba(pal.hi,.45),.3);
  // launcher pack: 16 tubes, lower rows of six, top row of four, muzzles forward
  const y0=-13,y1=22;
  d.rect(-9.6,y0-1,19.2,y1-y0+2,pal.ink,null,0,.6);
  for(let i=0;i<6;i++){const x=-8+i*3.2;d.rect(x-1.5,y0,3,y1-y0,d.lg(x-1.5,0,x+1.5,0,[pal.lo,pal.hi,pal.base,pal.lo]),pal.ink,.25,1.2);d.ell(x,y0+.6,1.15,.7,'#0f120b');}
  for(let i=0;i<4;i++){const x=-4.8+i*3.2;d.rect(x-1.5,y0+2.4,3,y1-y0-3,d.lg(x-1.5,0,x+1.5,0,[pal.lo,pal.hi,pal.base,pal.lo]),pal.ink,.25,1.2);d.ell(x,y0+3,1.15,.7,'#0f120b');}
  for(const y of [y0+8,y0+20,y1-3])d.rect(-9.8,y,19.6,1.4,pal.lo,pal.ink,.25);
  // rear stabiliser jacks and stowage
  for(const sx of [-1,1])d.rect(sx*8.2-1.3,24.2,2.6,2.6,'#30352a','#17190f',.3,.4);
  d.ell(-6.8,-5.6,1.6,1.6,'#1b1d18');
 }

 // ---------- sprite cache ----------
 const cache=new Map();
 function render(spec,ppu){
  const key=spec.key+'|'+ppu.toFixed(3);
  let sp=cache.get(key);if(sp)return sp;
  if(cache.size>240)cache.clear();
  const half=Math.ceil(spec.R*ppu)+3,n=half*2;
  const body=document.createElement('canvas');body.width=body.height=n;
  const g=body.getContext('2d');g.translate(half,half);g.scale(ppu,ppu);g.lineJoin='round';
  let seed=0;for(const ch of spec.key)seed=(seed*31+ch.charCodeAt(0))>>>0;
  if(spec.air){if(spec.heli)drawHelicopter(g,spec.model,spec.pal,spec.country,seed);else drawAirframe(g,JETS[spec.model],spec.pal,spec.country,seed);}
  else ({towed:drawTowed,d30:drawD30,mortar:drawMortar,b10:drawB10,dshk:drawDShK,aa:drawAA,flak88:drawFlak88,mrl:drawMRL})[spec.tpl](g,spec);
  const shadow=document.createElement('canvas');shadow.width=shadow.height=n;
  const sg=shadow.getContext('2d');
  try{sg.filter=`blur(${Math.max(.5,spec.blur*ppu)}px)`;}catch(e){}
  sg.drawImage(body,0,0);sg.filter='none';sg.globalCompositeOperation='source-in';sg.fillStyle=`rgba(6,14,10,${spec.shadowAlpha})`;sg.fillRect(0,0,n,n);
  sp={body,shadow,n};cache.set(key,sp);return sp;
 }
 function resolve(u){
  if(!active()||!u||!u.type||typeof UNITS==='undefined'||!UNITS[u.type])return null;
  try{return airSpec(u)||artySpec(u);}catch(e){return null;}
 }
 function drawModel(ctx,cx,cy,size,u,spec){
  const facing=u.id===-999?'up':(u.facing||(u.owner==='player'?'down':'up'));
  const rot=ROT[facing]||0;
  // Small towed pieces (visSize 14) get a little more room so the gun and crew stay legible.
  const eff=spec.air?size:Math.max(size,Math.min(size+6,20))*(spec.tpl==='mortar'?1.15:1);
  let ps=1;try{const t=ctx.getTransform();ps=Math.hypot(t.a,t.b)||1;}catch(e){ps=1;}
  ps=Math.max(.5,Math.round(ps*4)/4);
  const ppu=eff/24*ps*1.5; // 1.5x oversampling keeps edges clean when rotated / scaled
  const sp=render(spec,ppu),half=sp.n/2/(ps*1.5);
  ctx.save();ctx.translate(cx+spec.shadow[0]*eff,cy+spec.shadow[1]*eff);ctx.rotate(rot);ctx.drawImage(sp.shadow,-half,-half,half*2,half*2);ctx.restore();
  ctx.save();ctx.translate(cx,cy);ctx.rotate(rot);ctx.drawImage(sp.body,-half,-half,half*2,half*2);ctx.restore();
 }

 unitModelRegistry.register('campaign-aerial-heavy',995,function(ctx,cx,cy,size,u){
  const spec=resolve(u);if(!spec)return false;
  try{drawModel(ctx,cx,cy,size,u,spec);return true;}catch(e){if(!api.warned){api.warned=true;console.warn('campaign-aerial-heavy',e);}return false;}
 });
 // Upright-era finishing props (side ammo, navigation lights) are replaced by the overhead model's own details.
 if(typeof drawUnitFinishingDetails==='function'){
  const previousFinishing=drawUnitFinishingDetails;
  drawUnitFinishingDetails=function(ctx,unit,cx,cy,s){
   if(resolve(unit)){if(typeof drawAfghanEvacuationMarker==='function')drawAfghanEvacuationMarker(ctx,unit,cx,cy,s);return;}
   return previousFinishing.apply(this,arguments);
  };
 }
 window.campaignAerialHeavy=Object.assign(api,{resolve,clearCache:()=>cache.clear(),airIds:Object.keys(AIR_IDS).concat('supply_helicopter')});
})();
