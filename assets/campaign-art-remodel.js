// Campaign-only visual layer. All skill effect fields remain untouched.
(function(){
 const cache=new Map();
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 function motif(s){const n=s.name||'',k=s.kind||'';
  if(/그레이트 게임|아프가니스탄 개입/.test(n))return 'great_game';if(/제국의 무덤/.test(n))return 'mountain';if(/관료|장악/.test(n))return 'bureau';if(/미합중국|강력한 지원/.test(n))return 'eagle';
  if(/DShK|중화기/.test(n))return 'machinegun';if(/DP.?28|경화기|농기구|무기|장비/.test(n))return 'weapons';if(/기습|남침/.test(n))return 'ambush';
  if(/방송|broadcast/.test(k+' '+n))return 'radio';if(/기갑|전차|armor|reform/.test(n+' '+k)||s.category==='tank')return 'armor';
  if(/heal|fieldcare|의료|의무|구호/.test(k+' '+n))return 'medical';if(/summon|mobiliz|reserve|동원|예비|증원|결성/.test(k+' '+n))return 'reserves';
  if(/korean_artillery|포병|집중사격/.test(k+' '+n))return 'artillery';if(/move|기동|진격/.test(k+' '+n))return 'maneuver';if(/funds|resupply|equipment|covert|보급|지원/.test(k+' '+n))return 'supplies';return 'command';
 }
 function art(s,id,side,mission){
  const kind=motif(s),key=JSON.stringify([id,side,mission,s.id,s.name,kind]);if(cache.has(key))return cache.get(key);
  const east=side==='people',desert=['soviet_afghan','middle_east_1973'].includes(id),snow=id==='korean_war'&&mission===5;
  const earth=snow?'#9fa89a':desert?'#8b7854':'#445747',cloth=east?'#7c8760':'#74876b';
  let body='';
  const soldier=(x,y,k=1,cap=false)=>`<g transform="translate(${x} ${y}) scale(${k})" stroke="#263b2f" stroke-linejoin="round"><ellipse cy="82" rx="22" ry="5" fill="#12271d" opacity=".6"/><path d="M-11 31h9v45h-11Zm13 0h9l3 45H3Z" fill="#475c43"/><path d="M-15 73h12v10h-15Zm18 0h12l3 10H3Z" fill="#263c30"/><rect x="-15" y="-23" width="30" height="58" fill="url(#cloth)"/><path d="M-13-23 0-13 13-23M0-12v44M-12-19-10 31M12-19 10 31" fill="none" stroke="#b6c29a" stroke-width="1.4"/><path d="M-12-7h10v12h-10ZM2-7h10v12H2Z" fill="#637b58"/><path d="M-15 23h30v6h-30Z" fill="#756449"/><rect x="-3" y="23" width="6" height="6" fill="#c3bd8c"/><path d="M-16-20-24 7-20 17-14 13-15 5-9-13M16-20 22 4 19 17 13 14 15 4 9-13" fill="url(#cloth)"/><ellipse cx="-17" cy="17" rx="3" ry="4" fill="#c6b08b"/><ellipse cx="16" cy="17" rx="3" ry="4" fill="#c6b08b"/><path d="M-11-46h22v23L4-16h-8l-7-7Z" fill="url(#skin)"/><path d="m-7-32 4-1m6 0 4 1m-6 1-1 8h3m-5 3h8" fill="none" stroke="#5b6751" stroke-width=".8"/>${cap?'<path d="M-15-44v-12h30v12Z" fill="#6d7956"/><path d="M-17-45h34v4h-34Z" fill="#344d38"/>':'<path d="M-18-40q-1-23 18-25 19 2 18 25l-18 3Z" fill="url(#helmet)"/><path d="M-16-49q8-13 18-13" fill="none" stroke="#bcc6a8"/>'}<path d="M-22 61 14-18" stroke="#394d3a" stroke-width="6"/><path d="M-21 61-12 42" stroke="#a48b5c" stroke-width="7"/><path d="m14-18 7-17" stroke="#a3b59d" stroke-width="2"/><path d="M-12 39 6-2" stroke="#c1bc92" stroke-width="1"/></g>`;
  const crate=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})" stroke="#304834"><path d="M0 8 15 0h50l10 8-10 39H0Z" fill="#566e47"/><path d="M0 8h65v39H0Z" fill="url(#crate)"/><path d="M5 12h55M5 42h55M13 9v37m37-37v37M8 16l49 23" fill="none" stroke="#b8b084" stroke-width="2"/><path d="M28 25h12v7H28Z" fill="#384d35"/></g>`;
  const tank=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})" stroke="#263b2f" stroke-width="2"><path d="M-78 2H63l20 18-12 26H-68l-22-20Z" fill="#263a2c"/>${[-61,-36,-11,14,39,64].map(a=>`<circle cx="${a}" cy="23" r="12" fill="#6c805b"/><circle cx="${a}" cy="23" r="4" fill="#354d37"/>`).join('')}<path d="m-75 2 27-21H52L75 2Z" fill="url(#steel)"/><path d="m-31-20 14-24H28l20 27Z" fill="url(#steel)"/><path d="M19-38h111v8H19Z" fill="#95a77d"/><path d="M124-40h10v12h-10Z" fill="#526749"/><path d="M-79 38H69" stroke="#bcc7a4"/><path d="M-22-44h38" stroke="#c0caa7"/></g>`;
  const gun=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})" stroke="#284432" stroke-width="2"><path d="M-12 8-59 51m64-43 54 43" stroke="#839669" stroke-width="8"/><path d="M-51 51h-17m119 0h17" stroke="#afb98c" stroke-width="5"/><path d="M-24 10h48v-33h-48Z" fill="url(#steel)"/><path d="M-3-11 65-70l5 6L5-5Z" fill="#acb792"/><path d="m61-72 13 0 1 8-9 4Z" fill="#4b624a"/>${[-29,29].map(a=>`<circle cx="${a}" cy="22" r="19" fill="#263a2c"/><circle cx="${a}" cy="22" r="14" fill="#8e9d73"/><path d="M${a-10} 22h20m-10-10v20" stroke="#bac29c"/>`).join('')}<circle cy="8" r="6" fill="#a3ad81"/></g>`;
  const truck=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})" stroke="#2c4230" stroke-width="2"><path d="M-83-9h48v42h-48l-9-10v-19Z" fill="#738762"/><path d="M-76-5h18v15h-18Z" fill="#32575c"/><path d="M-31-24h111v57H-31Z" fill="url(#crate)"/><path d="M-30-7H80M-30 11H80m-82-33v53m36-53v53m36-53v53" stroke="#bcc29b"/>${[-68,4,58].map(a=>`<circle cx="${a}" cy="32" r="15" fill="#26382c"/><circle cx="${a}" cy="32" r="7" fill="#95a27d"/>`).join('')}<path d="M-88 16h11v7h-11Z" fill="#e4d8ac"/></g>`;
  if(kind==='eagle'){
   body=`<path d="M53 253q7-65 81-76h151q76 11 84 76" fill="#3c302c" stroke="#182d28" stroke-width="3"/><path d="m94 178 8-55-9-16 19-10-8-18 26-12-8-15 31 2 6-19 30 7 22-12 21 13 29-6 9 21 24-1-7 19 25 10-12 20 17 17-9 45-20-11-4 29-23-12-8 33-25-20-14 33-14-32-23 22-8-32-22 10-4-27Z" fill="#e4e5d5" stroke="#263a33" stroke-width="3"/><path d="m121 94 38-18 22 14m63-1 25-15 29 22M117 152l31-8m122 0 24 10m-154 25 18-12m102 3 19 13" fill="none" stroke="#a3afa3" stroke-width="4"/><path d="M112 99q35-13 85 0l-4 36q-36 26-72-1Zm111 0q48-14 84 0l-10 35q-36 26-71 1Z" fill="#0c1414" stroke="#4a5851" stroke-width="5"/><path d="M194 104q15-9 31 0" fill="none" stroke="#182621" stroke-width="6"/><path d="m132 107 39-3m75 2 37-3" stroke="#5d6c67" stroke-width="2"/><path d="M193 135q17-15 35 0l-3 35-15 44-18-43Z" fill="#d69e45" stroke="#624b2c" stroke-width="3"/><path d="m210 145 8 21-8 36-7-37Z" fill="#f2cb73"/>`;
  }else if(kind==='great_game'){
   body=`<path d="M18 44h170v73H18Z" fill="#8d3e3a"/><path d="M228 44h174v73H228Z" fill="#334f78"/><path d="m228 44 174 73m-174 0 174-73" stroke="#d9ded3" stroke-width="13"/><path d="M315 44v73m-87-36h174" stroke="#d9ded3" stroke-width="24"/><path d="M315 44v73m-87-36h174" stroke="#984d49" stroke-width="12"/><path d="m44 61 5 12h13l-10 8 4 12-12-8-11 8 4-12-10-8h13Z" fill="#d5ba6a"/><g fill="#715f49" stroke="#293e30" stroke-width="3"><ellipse cx="95" cy="181" rx="59" ry="64"/><ellipse cx="90" cy="128" rx="38" ry="33"/><circle cx="65" cy="103" r="12"/><circle cx="110" cy="101" r="12"/><ellipse cx="88" cy="140" rx="20" ry="15" fill="#a79268"/><ellipse cx="88" cy="135" rx="10" ry="7" fill="#23372b"/><path d="m54 170 30 39 32-37" fill="none" stroke-width="14"/></g><g stroke="#35432e" stroke-width="3"><path d="m265 144 13-34 26-16 34 5 25 25 6 44-13 43-28 18-35-16-23-28Z" fill="#7f7044"/><ellipse cx="319" cy="151" rx="29" ry="36" fill="#c6ad6c"/><ellipse cx="319" cy="169" rx="15" ry="12" fill="#d4c18d"/><path d="m307 141 5 0m14 0h5m-13 18v14m-9-1 9 6 10-7" fill="none"/></g>`+soldier(210,161,.8,true);
  }else if(kind==='medical'){
   body='<path d="M32 213v-70l62-47 65 47v70Z" fill="#a1ac80" stroke="#354c38" stroke-width="3"/><path d="M94 96v117m-54-69h111" stroke="#d1d2ac" stroke-width="2"/><path d="M69 152h50v10H69Zm20-20h10v50H89Z" fill="#a35e50"/><path d="M172 204h151v12H172m0 0v25m151-25v25" stroke="#b9b48a" stroke-width="5"/><path d="M181 188h128v17H181Z" fill="#aab89a"/>'+soldier(345,164,.8)+crate(24,217,.7);
  }else if(kind==='bureau'){
   body='<path d="M18 87h384v146H18Z" fill="#253c38"/><path d="M29 96h92v116H29Zm275 0h87v116h-87Z" fill="#64705b"/><path d="M37 108h76m-76 22h76m-76 22h76m-76 22h76m199-66h70m-70 22h70m-70 22h70" stroke="#a7b18d" stroke-width="3"/><path d="M111 193h198v21H111Zm11 20h12v49h-12Zm165 0h12v49h-12Z" fill="#7b7653"/><path d="M160 183h76v8h-76m16-10h76v-7h-76" stroke="#d7d5ba" stroke-width="7"/><path d="m256 190 17-21 5 4-17 20Z" fill="#bfc5aa"/>'+soldier(210,138,.74,true);
  }else if(kind==='machinegun'){
   body='<g transform="translate(180 160)" stroke="#304735" stroke-width="3"><path d="M0 13-83 81m83-81 85 81m-85-81v-43" stroke="#8d9f71" stroke-width="8"/><path d="M-22-16h62v35h-62Z" fill="url(#steel)"/><path d="M22-8h134v-10H22Z" fill="#829870"/><path d="M147-21h20v16h-20Z" fill="#3d5740"/><path d="M-55-14h32v33h-32Z" fill="#a7a171"/><path d="M-48-20h64" stroke="#c8b47b" stroke-width="7"/><path d="M50-20v13m9-13v13m9-13v13m9-13v13m9-13v13m9-13v13m9-13v13" stroke="#bac6a6" stroke-width="2"/><circle cx="36" cy="-31" r="11" fill="none" stroke="#b8c7aa"/></g>'+crate(23,205,.8)+soldier(342,176,.7);
  }else if(kind==='weapons'){
   body=crate(31,175,1.45)+crate(248,180,1.3)+'<g stroke="#253d2e" stroke-width="6"><path d="m108 223 164-109m-135 132 139-101m-105 106 126-82"/><path d="m108 223 37-25m-8 48 34-27m0 32 26-22" stroke="#9a7e4d" stroke-width="12"/></g><g fill="#6b8157" stroke="#2b4230"><circle cx="204" cy="161" r="19"/><circle cx="204" cy="161" r="7" fill="#a7b48b"/></g><path d="M56 153h66v15H56Zm245 1h58v17h-58Z" fill="#b7ad7c"/>';
  }else if(kind==='artillery'){body=gun(122,189,1.25)+gun(307,145,.75)+soldier(235,188,.63);}
  else if(kind==='armor'){body='<path d="M23 169V55h13v114m0-114h247v12H36m235-1v53" fill="#627968" stroke="#263c31" stroke-width="3"/><path d="m266 117 8 10 8-10" stroke="#b5c5a7" fill="none" stroke-width="3"/>'+tank(191,186,1.12)+soldier(352,172,.8)+crate(31,222,.6);}
  else if(kind==='radio'){body='<path d="M229 242V68m-48 174 48-174 48 174m-84-60h72m-65-28h51m-42-27h33" fill="none" stroke="#b3c4a1" stroke-width="4"/><path d="M208 74q-43-31 0-62m41 62q43-31 0-62" fill="none" stroke="#abc3bd" stroke-width="3"/><path d="M59 171h96v63H59Z" fill="#4c654a" stroke="#b9c49c"/><path d="M67 180h51v24H67Z" fill="#9aa981"/><circle cx="137" cy="188" r="8" fill="#203b30"/><circle cx="137" cy="217" r="6" fill="#bac6a2"/>'+soldier(332,168,.85);}
  else if(kind==='supplies'){body=truck(170,183,1.15)+crate(269,211,1)+crate(330,234,.7)+soldier(51,169,.7);}
  else if(kind==='mountain'){body='<path d="M14 239 91 66 159 174 218 80 300 218 350 89 407 245Z" fill="#6e7656" stroke="#344d3c" stroke-width="3"/><path d="m61 135 30-69 26 43-20-12-9 16-12-3Z" fill="#bdbaa0"/><path d="m292 194 58-105 31 68-22-12-13 13-13-2Z" fill="#b1b59a"/>'+soldier(182,187,.9,true)+soldier(269,202,.68,true);}
  else if(kind==='ambush'){body=tank(288,181,.86)+soldier(93,175,1)+soldier(165,193,.7)+'<path d="m19 257 18-55 9 39 21-52 3 51 28-40-12 53m220 1 12-57 15 47 29-49-9 59 35-29-13 31" stroke="#83996c" stroke-width="7" fill="none"/>';}
  else if(kind==='reserves'){body=soldier(107,164,.95)+soldier(213,149,1.1)+soldier(319,171,.85)+crate(25,227,.6)+crate(350,231,.55);}
  else if(kind==='maneuver'){body=tank(132,191,1)+tank(311,143,.65)+'<path d="M34 112q111-57 267-30m-18-18 23 18-28 14" fill="none" stroke="#c4c89a" stroke-width="5"/>';}
  else{body='<path d="M50 150 302 115l69 106-258 41Z" fill="#9fae82" stroke="#324a34" stroke-width="3"/><path d="m78 165 203-29m-181 64 205-28m-91-45 46 111m-114-100 54 116" stroke="#627a5b" stroke-width="2"/><path d="m109 206 83-43 73 16 51-28" fill="none" stroke="#a45d4c" stroke-width="5"/><circle cx="192" cy="164" r="11" fill="none" stroke="#d5d8b2" stroke-width="3"/>'+soldier(74,131,.75,true)+soldier(340,132,.75,true);}
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="280" viewBox="0 0 420 280" role="img" aria-label="${esc(s.name)}"><title>${esc(s.name)}</title><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#30494b"/><stop offset="1" stop-color="#122e29"/></linearGradient><linearGradient id="cloth" x2="1" y2=".3"><stop stop-color="#4b6247"/><stop offset=".5" stop-color="${cloth}"/><stop offset="1" stop-color="#3a513c"/></linearGradient><linearGradient id="helmet" x2="0" y2="1"><stop stop-color="#b5c19d"/><stop offset=".5" stop-color="${cloth}"/><stop offset="1" stop-color="#344b36"/></linearGradient><linearGradient id="skin" x2="1" y2="1"><stop stop-color="#d7c29c"/><stop offset="1" stop-color="#9c8d6c"/></linearGradient><linearGradient id="steel" x2="1" y2="1"><stop stop-color="#bdc9a0"/><stop offset=".5" stop-color="#879b70"/><stop offset="1" stop-color="#465f42"/></linearGradient><linearGradient id="crate" x2="1" y2="1"><stop stop-color="#b6ae7c"/><stop offset="1" stop-color="#657b50"/></linearGradient></defs><rect x="3" y="3" width="414" height="274" rx="12" fill="url(#sky)" stroke="#899e88" stroke-width="2"/><path d="M12 135 69 93 115 117 171 68 218 114 272 81 329 117 371 90 408 127v141H12Z" fill="#3f5c4b"/><path d="M12 191 101 162 196 191 306 159 408 184v84H12Z" fill="${earth}"/><path d="M18 253h384" stroke="#9cad89" stroke-width=".7" opacity=".4"/>${body}<path d="M19 24h382" stroke="#a5b797" stroke-width=".7" opacity=".5"/><circle cx="28" cy="17" r="2" fill="#c2c9a8"/><circle cx="392" cy="17" r="2" fill="#c2c9a8"/></svg>`;
  const result='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);cache.set(key,result);return result;
 }
 const strategies=getCampaignStrategies;
 // Preserve each campaign skill's original image asset; unit and artillery artwork remain active.
 getCampaignStrategies=function(owner='player'){return strategies(owner);};
 if(typeof encyclopediaSkillImage==='function'){const original=encyclopediaSkillImage;encyclopediaSkillImage=function(s){return s.image?.startsWith('data:image/svg+xml')?s.image:original(s);};}
 window.campaignSkillArtwork={art,motif};
})();
// All campaign artillery paths already share this renderer, including encyclopedia previews.
(function(){
 const original=drawPreciseFieldArtillery;
 drawPreciseFieldArtillery=function(ctx,cx,cy,size,facing,u){
  const result=original(ctx,cx,cy,size,facing,u);if(!result||gameMode!=='campaign')return result;
  const kind=fieldArtilleryProfile(u),east=getFactionKeyForOwner(u.owner)==='soviet',desert=['soviet_afghan','middle_east_1973'].includes(campaignId),base=desert?'#a69b6d':east?'#7e8a5c':'#74886a',hi=desert?'#dfd2a5':'#bbc79f',dark='#2c4030';
  ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
  const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
  const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
  const ring=(x,y,radius)=>{ctx.strokeStyle=hi;ctx.lineWidth=.6;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke();l(x-radius,y,x+radius,y,hi,.5);l(x,y-radius,x,y+radius,hi,.5);};
  const box=(x,y,w=8,h=6)=>{r(x,y,w,h,dark);r(x+.6,y+.6,w-1.2,h-1.2,'#a3966b');l(x+1,y+1,x+w-1,y+h-1,'#e1cda1',.6);l(x+w/2,y+.5,x+w/2,y+h-.5,dark,.7);};
  const tracked=['m270','m109','2s1','su76','vulcan','shilka','zsu57','duster','vintage_aa'].includes(kind),truck=['bm27','dana','aa_truck'].includes(kind);
  if(tracked||truck){
   if(tracked){for(const x of [-17,12])for(let y=-23;y<25;y+=6){l(x+.5,y,x+4.5,y,'#d1c8a1',.6);r(x+1,y+1,3,1,'#46543d');}}
   else{for(const x of [-18,13])for(const y of [-22,-12,9,20])for(let t=-2;t<=2;t+=2)l(x+1,y+t,x+4,y+t,'#a7ae8a',.6);}
   for(const x of [-11,10])for(const y of [-18,8,19])e(x,y,.65,.65,hi);
   if(['m109','2s1','dana'].includes(kind)){r(-9,13,6,3,base);l(-8,14,-4,14,hi,.6);r(10,-8,1.3,15,dark);l(10,-8,10,5,hi,.4);ring(-7,-7,2);box(-9,18,7,5);l(5,13,10,23,dark,.7);}
   else if(kind==='m270'){for(const x of [-11,2]){l(x,-6,x,18,hi,.7);for(let y=-2;y<17;y+=5)e(x+3,y,.7,.7,dark);}r(-4,22,8,3,base);}
   else if(kind==='bm27'){for(const x of [-11,-7,-3,1,5,9])l(x,-4,x,19,hi,.5);for(const x of [-14,11]){r(x,22,3,5,dark);r(x+.5,23,2,3,hi);}r(-9,-25,7,1,'#c0d2c0');}
   else if(kind==='su76'){box(4,13,3,8);for(let y=14;y<21;y+=2)r(4.5,y,2,1,'#dbc697');l(-9,1,-9,22,hi,.7);l(9,1,9,22,hi,.7);}
   else{ring(-6,6,2);r(-8,13,7,4,'#a19564');for(let x=-7;x<0;x+=2)r(x,13,1,3,'#d6c58b');if(kind==='shilka'){ring(7,14,3);l(7,11,7,17,dark,.5);}if(kind==='aa_truck')box(5,18,6,6);}
   r(-10,-27,3,1.5,'#dfd7b0');r(7,-27,3,1.5,'#dfd7b0');r(-10,25,3,1,'#a26544');r(7,25,3,1,'#a26544');
  }else{
   if(kind==='mortar'){box(-8,22,16,6);for(let x=-5;x<8;x+=3){r(x,23,1.4,4,'#d3c394');e(x+.7,23,1,.8,hi);}ring(5,0,1.8);l(-3,-12,-3,7,hi,.6);}
   else if(kind==='dshk'){box(-19,16,9,8);for(let x=-11;x<-4;x+=2)r(x,-8,1,4,'#d1c38d');l(-2,-23,-2,-7,hi,.5);ring(4,-13,2);}
   else{for(const x of [-15,15]){r(x-1,0,2,8,'#899575');l(x-1.7,1,x+1.7,1,hi,.5);l(x-1.7,7,x+1.7,7,hi,.5);}ring(-7,3,2.2);r(5,-5,3,2,'#2d4a3b');l(6,-4,6,4,hi,.6);
    if(kind==='d30'){for(const [x,y]of [[-20,24],[20,24],[0,-20]]){r(x-3,y-1,6,2,'#a8b091');l(x-2,y-1,x+2,y-1,hi,.5);}box(19,18,7,9);}
    else if(['bofors','heavy_aa'].includes(kind)){ring(7,-9,3);l(4,-9,10,-9,hi,.5);box(-9,25,18,5);for(let x=-7;x<9;x+=3)r(x,25.5,1.5,3,'#d0bc7a');}
    else{box(-9,24,18,5);for(let x=-7;x<9;x+=4)r(x,25,2,3,'#c9bc83');l(-3,-17,-3,-6,hi,.7);}
   }
  }
  ctx.restore();return true;
 };
})();
