// General battle visual layer. Campaign renderers and unit rules are untouched.
function skirmishModelTools(ctx){
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);},l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();},p=(pts,c)=>{ctx.fillStyle=c;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.strokeStyle='#293e34';ctx.lineWidth=.4;ctx.stroke();};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;};return {r,l,e,p,g};
}
function skirmishPersonnelProfile(type,faction){
 const d=typeof UNITS!=='undefined'?UNITS[type]||{}:{},west=faction==='nato',country=d.country||(/rok/.test(type)?'south_korea':west?'usa':'ussr'),name=type+' '+(d.name||'');
 const role=/medic|의무/.test(name)?'medic':/logistics|군수|보급/.test(name)?'supply':/engineer|공병/.test(name)?'engineer':/ags17/.test(type)?'grenade':/svd|저격|지정사수/.test(name)?'sniper':/atgm|대전차/.test(name)?'antitank':/flame|화염/.test(name)?'flame':/trench|team|기관총/.test(name)?'machinegun':/recon|정찰/.test(name)?'recon':/mountain|alpini|산악/.test(name)?'mountain':/spetsnaz|특전|공수/.test(name)?'special':'rifle';
 const palettes={usa:['#7d8d6b','#b9c7a0','#495f46'],ussr:['#85885e','#c3c49a','#545e40'],italy:['#75826a','#bbc6a3','#465e49'],belgium:['#7a8766','#bbc39b','#4e6146'],east_germany:['#8c8b70','#c0c0a1','#5d6751'],poland:['#7c8860','#bac398','#4c6145'],romania:['#89916d','#c7c7a0','#536347'],south_korea:['#778669','#b7c39b','#455b43']};
 const colors=palettes[country]||palettes[west?'usa':'ussr'];return {type,role,country,west,base:colors[0],hi:colors[1],shade:colors[2],web:west?'#9d9971':'#a49b6e',ink:'#263c32'};
}
function drawReferenceFieldPouch(ctx,x,y,w,h,country){
 const {r,l,e,p,g}=skirmishModelTools(ctx),east=country==='ussr',ink='#344434';
 ctx.save();ctx.translate(x,y);ctx.scale(w/10,h/13);
 p([[0,0],[10,0],[10,10],[8.5,13],[1.5,13],[0,10]],g(0,0,10,0,east?['#5d6248','#96967a','#74785b']:['#7d835c','#b6b58a','#969e70']));
 // Flap overlaps the rounded bag and casts a narrow shadow.
 p([[0,0],[10,0],[9.7,5],[5,6],[.3,5]],east?'#858971':'#a9ae81');l(.5,5,5,6,ink,.45);l(5,6,9.5,5,ink,.45);
 if(east){
  for(let i=0;i<18;i++){const xx=1+(i*7)%9,yy=1+(i*5)%11;l(xx,yy,xx+.15,yy+1.1,'#525a45',.28);}
  for(const xx of [2,7]){r(xx,1,1.2,6.8,'#435c58');r(xx-.4,6,2,1.5,'#a3aaa0');r(xx,6.4,1.2,.6,'#4c5d52');p([[xx,7.5],[xx+1.2,7.5],[xx+1.1,9],[xx+.5,9.6],[xx,9]],'#9aa59a');}
 }else{
  l(.5,.4,9.5,.4,'#d3c99b',.5);l(.4,1,.4,10,'#c4bd8e',.45);l(9.6,1,9.6,10,'#777f56',.5);
  for(const xx of [1.8,8.2]){e(xx,2,1,1,'#707e74');e(xx,2,.4,.4,'#c5c6a8');}
  l(1,5,5,6.4,'#d0c498',.5);l(9,5,5,6.4,'#d0c498',.5);r(4.5,6,1,6,'#8a9469');l(5,7,5,11,'#bfc393',.35);
 }
 l(1.5,10,2,12,'#b2ad85',.35);l(8.5,10,8,12,ink,.35);ctx.restore();
}
function drawSkirmishDetailedSoldier(ctx,x,y,k,a,role=a.role,variant=0){
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);const {r,l,e,p,g}=skirmishModelTools(ctx),{base,hi,shade,web,ink}=a,skin='#c8ac83';
 e(1,25,10,2.6,'#122c2255');
 // Rear equipment lies behind the shoulder and elbow, straps attach to the tunic.
 if(['mountain','supply','medic','radio','engineer','flame'].includes(role)){r(-9,-10,18,20,shade);r(-8,-9,16,17,base);for(const xx of [-6,5])l(xx,-9,xx,7,web,1);r(-7,-13,14,5,web);l(-7,-11,7,-11,hi,.5);}
 if(role==='flame'){for(const xx of [-9,4]){r(xx,-14,5,22,shade);e(xx+2.5,-14,2.5,2,hi);e(xx+2.5,8,2.5,2,shade);l(xx+1,-11,xx+1,5,hi,.6);}}
 for(const [xx,shift]of [[-6,-1],[1,1]]){p([[xx,5],[xx+5,5],[xx+5+shift,14],[xx+4+shift,21],[xx+shift,21],[xx-1,13]],g(xx,0,xx+6,0,[shade,base,hi,base]));l(xx+1,9,xx+3+shift,15,hi,.65);r(xx+shift,17,4,6,'#414e3c');for(let yy=18;yy<22;yy+=1.5)l(xx+shift,yy,xx+shift+4,yy,web,.35);p([[xx+shift-1,21],[xx+shift+4,21],[xx+shift+5,24],[xx+shift-2,24]],'#263b31');l(xx+shift-1,23,xx+shift+4,23,'#818a6b',.5);}
 p([[-6,-11],[-3,-13],[3,-13],[7,-10],[8,5],[5,8],[-6,7],[-8,2]],g(-8,0,8,0,[shade,base,hi,base,shade]));
 for(const xx of [-5,2]){r(xx,-6,3.5,5,base);l(xx,-5,xx+3.5,-5,hi,.6);e(xx+1.8,-4,.3,.3,hi);}l(0,-8,0,5,hi,.45);
 if(a.country==='east_germany')for(let i=0;i<16;i++){const xx=-6+(i*7)%13,yy=-9+(i*5)%14;l(xx,yy,xx+.5,yy+1.7,'#5f6751',.5);}
 if(role==='special')for(const [xx,yy]of [[-4,-8],[2,-3],[-5,3],[4,4]])p([[xx,yy],[xx+4,yy-1],[xx+3,yy+3],[xx,yy+2]],shade);
 for(const sign of [-1,1]){p([[sign*6,-10],[sign*9,-7],[sign*10,0],[sign*5,5],[sign*2,2],[sign*7,-1],[sign*5,-6]],g(-10,0,10,0,[shade,base,hi,base]));l(sign*8,-5,sign*7,-1,hi,.5);}
 for(const xx of [-5,5])l(xx,-10,xx*.6,6,web,1.3);r(-7,5,14,2,web);r(-1,5,2.3,2,'#c4bea0');
 // Wearable ammunition pouches removed; sewn uniform pockets remain.
 e(-9,9,2.3,3,shade);l(-9.5,7,-9.5,10,hi,.5);
 r(-1.6,-14,3.2,3,'#ab8e68');p([[-3.5,-22],[3,-22],[4.2,-18],[3,-14],[0,-13],[-3,-14],[-4.1,-18]],g(-4,0,4,0,['#a68a64',skin,'#e0c79e','#b29771']));e(-4,-18,.8,1.2,'#ad906a');e(4,-18,.8,1.2,skin);l(-2.7,-18.5,-1,-18.5,ink,.55);l(1,-18.5,2.6,-18.5,ink,.55);l(.2,-18,.7,-16,'#9c805b',.45);l(-1,-14.8,1.4,-14.8,'#856d4d',.45);
 if(a.country==='italy'&&role==='mountain'){p([[-5,-20],[-4,-25],[4,-25],[5,-20]],base);e(0,-20,7,1.6,shade);l(4,-23,7,-32,ink,1.2);l(5,-24,7,-28,hi,.6);}
 else if(role==='special'){e(0,-23,5.8,3.1,a.west?'#4c6550':'#5a7b8a');p([[-5,-24],[5,-25],[6,-22],[1,-21],[-5,-22]],a.west?'#64775b':'#7499a1');}
 else{const wide=a.country==='east_germany'?7:6;p([[-wide,-20],[-5,-24],[-2,-26],[3,-26],[5,-24],[wide,-20],[5,-18],[-5,-18]],g(-6,-26,6,-18,[hi,base,shade]));l(-5,-20,5,-20,hi,.6);l(-4,-18,-3,-14,web,.55);l(4,-18,3,-14,web,.55);if(a.west){for(const xx of [-3,2])l(xx,-24,xx+1,-20,shade,.5);}}
 // Role equipment uses Cold War silhouettes, not the Chinese campaign's bolt rifles.
 if(['rifle','special','mountain','sniper','machinegun'].includes(role)){
  ctx.save();ctx.translate(1,0);ctx.rotate(.35);const wood=a.west?'#4a5141':'#96734d';p([[-2,5],[1,6],[2,14],[-3,14]],wood);r(-1.8,-15,3.6,20,ink);r(-1.5,-18,3,10,wood);l(-.5,-25,-.5,-17,ink,1.6);l(-.7,-24,-.7,-19,'#a4b39c',.5);r(1,-2,3,7,ink);if(!a.west)p([[1,-2],[4,-1],[4,5],[2,7],[1,5]],'#555d43');
  if(role==='sniper'){r(-1,-12,5,2,ink);r(1,-15,2,7,'#596d5b');e(2,-15,1.5,.8,'#70938a');l(-.5,-32,-.5,-25,ink,1.4);}
  if(role==='machinegun'){r(-2,-20,4,14,shade);for(let yy=-19;yy<-7;yy+=2)l(-2,yy,2,yy,hi,.4);r(-5,-7,4,6,shade);for(let i=0;i<7;i++)r(-6-i*.5,-4+i*.8,2,.8,'#bdab77');l(0,-22,-5,-14,ink,.8);l(0,-22,5,-14,ink,.8);}
  ctx.restore();
 }else if(role==='engineer'){l(-8,13,8,-23,'#a2875d',1.7);p([[6,-25],[12,-24],[11,-17],[7,-15],[5,-18]],'#657c68');r(-13,10,9,7,'#687951');l(-11,11,-6,11,hi,.7);}
 else if(role==='medic'||role==='supply'){r(-13,8,10,10,web);r(4,8,11,9,'#a6b18c');l(5,9,14,9,hi,.6);r(8,10,2,5,'#e6e1c4');r(6.5,11.5,5,2,'#e6e1c4');}
 else if(role==='radio'||role==='recon'){r(-5,-7,4,3,ink);r(1,-7,4,3,ink);e(-3,-7,1.3,.7,'#73968a');e(3,-7,1.3,.7,'#73968a');r(6,9,7,9,shade);r(7,10,5,2,base);l(11,9,11,-20,ink,.7);}
 else if(role==='flame'){l(1,-16,1,10,ink,2.4);r(-1,-9,4,7,shade);ctx.beginPath();ctx.moveTo(2,6);ctx.bezierCurveTo(17,14,16,-2,9,-8);ctx.strokeStyle=ink;ctx.lineWidth=1.4;ctx.stroke();}
 else if(role==='ammunition'){r(-6,6,14,10,shade);r(-5,7,12,8,web);for(const xx of [-2,3]){r(xx,7,1.8,7,'#c5b784');p([[xx,7],[xx+.9,4],[xx+1.8,7]],'#7f9079');}}
 e(-5,3,1.9,1.6,skin);e(5,3,1.9,1.6,'#d4ba93');l(-6,3,-4,3,'#997b55',.4);ctx.restore();
}
function drawSkirmishDetailedInfantry(ctx,cx,cy,size,u,faction){
 const a=skirmishPersonnelProfile(u.type,faction),{r,l,e,p}=skirmishModelTools(ctx);ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);if(u.facing==='left'&&u.id!==-999)ctx.scale(-1,1);
 const team=['machinegun','grenade','antitank'].includes(a.role);
 drawSkirmishDetailedSoldier(ctx,team?-14:-9,team?6:4,team?.82:.92,a,a.role==='antitank'||a.role==='grenade'?'radio':a.role);
 drawSkirmishDetailedSoldier(ctx,team?15:11,9,.77,a,team?'ammunition':a.role==='medic'?'rifle':a.role==='sniper'?'recon':a.role==='engineer'?'engineer':a.role==='supply'?'supply':'rifle',1);
 if(a.role==='antitank'||a.role==='grenade'){
  l(-8,13,0,-7,a.ink,1.7);l(8,13,0,-7,a.ink,1.7);l(0,15,0,-7,a.ink,1.4);r(-5,-13,10,7,a.shade);r(-3,-12,6,5,a.base);
  if(a.role==='antitank'){r(-3,-30,6,26,a.ink);r(-2,-29,4,24,a.base);e(0,-30,3.3,1.5,a.hi);e(0,-30,2.4,.9,a.ink);r(4,-18,3,6,a.ink);e(5.5,-18,1.5,.8,'#608b7a');}
  else{r(-2,-22,4,12,a.ink);e(0,-22,2.4,1.2,a.hi);e(0,-22,1.6,.7,a.ink);e(6,-10,4,5,a.shade);l(0,-10,5,-10,a.hi,.7);}
 }
 if(u.type==='trench'){for(let i=0;i<10;i++){e(-24+i*5,24,3.4,2.6,a.shade);e(-25+i*5,23,3,2.2,'#b6a982');}l(0,13,-7,24,a.ink,1);l(0,13,7,24,a.ink,1);r(-2,-7,4,24,a.ink);r(-1,-6,2,15,a.base);}
 ctx.restore();return true;
}
function drawSkirmishArtilleryCrew(ctx,x,y,k,role,ammunition,side=1){
 const a=skirmishPersonnelProfile('shock',getFactionKeyForOwner(skirmishArtilleryOwner));ctx.save();ctx.translate(x,y);ctx.scale(side,1);drawSkirmishDetailedSoldier(ctx,0,2,k*.82,a,role==='loader'?'ammunition':'radio');ctx.restore();
}
let skirmishArtilleryOwner='player';
function drawSkirmishEmplacedArtillery(ctx,cx,cy,size,u,faction,kind,facing){
 const a=skirmishPersonnelProfile(u.type,faction);ctx.save();ctx.translate(cx,cy);ctx.scale(size/30,size/30);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);const {r,l,e,p,g}=skirmishModelTools(ctx),{base,hi,shade,ink}=a;
 e(2,14,27,19,'#172c2255');
 if(kind==='mortar'){
  e(0,15,10,6,ink);e(-.5,14,8.5,5,base);l(-9,13,-2,-6,hi,2);l(9,13,2,-6,hi,2);l(-7,6,7,6,ink,1);r(-3,-21,6,33,ink);r(-2,-20,4,30,g(-2,0,2,0,[hi,base,shade]));e(0,-21,3.4,1.7,hi);e(0,-21,2.4,1.1,ink);
 }else{
  const aa=kind==='heavy_aa'||kind==='dshk',tripod=aa||kind==='d30';
  for(const side of [-1,1]){const x=side*17;r(x-3,1,6,13,ink);r(x-2,2,4,11,shade);l(x,3,x,11,hi,.7);l(0,8,side*19,27,ink,3.5);l(0,8,side*19,27,base,2);r(side*19-3,26,6,3,shade);}
  if(tripod){l(0,7,0,-24,base,3);r(-3,-25,6,4,shade);}l(-17,7,17,7,shade,3);
  if(aa){e(0,5,10,8,shade);e(-.5,4,8.5,6.8,base);r(-12,-5,24,4,hi);}else p([[-12,-10],[11,-10],[15,2],[-15,2]],base);
  r(-4,-6,8,18,shade);r(-3,-5,6,14,base);r(-2,-35,4,31,ink);r(-1.5,-34,3,29,g(-2,0,2,0,[hi,base,shade]));r(-3,-37,6,3,shade);e(0,-37,2.3,1.1,ink);
  for(const x of [-5,4]){r(x,-16,1.5,15,shade);l(x,-15,x,-2,hi,.5);}e(9,8,3,3,ink);e(9,8,2.4,2.4,base);l(7,8,11,8,hi,.5);l(9,6,9,10,hi,.5);r(-12,21,8,5,shade);l(-11,22,-5,22,hi,.6);
 }
 drawSkirmishDetailedSoldier(ctx,-26,8,.58,a,'ammunition');drawSkirmishDetailedSoldier(ctx,26,7,.58,a,'radio');ctx.restore();return true;
}
function drawSkirmishDetailedArtillery(ctx,cx,cy,size,u,faction){
 const facing=u.id===-999?'up':u.facing||(u.owner==='player'?'down':'up'),a=skirmishPersonnelProfile(u.type,faction),kind=fieldArtilleryProfile(u);
 if(u.type==='aa_gun'&&faction==='soviet')return drawSkirmishEmplacedArtillery(ctx,cx,cy,size,u,faction,'heavy_aa',facing);
 if(['howitzer','mortargun','aa_gun'].includes(u.type)){
  const old=drawArtilleryCrewman,oldOwner=skirmishArtilleryOwner;skirmishArtilleryOwner=u.owner;drawArtilleryCrewman=drawSkirmishArtilleryCrew;
  try{if(u.type==='howitzer')drawTowedHowitzer(ctx,cx,cy,size,facing);else if(u.type==='mortargun'){if(usesReferenceInfantryGun(u))drawReferenceInfantryGun(ctx,cx,cy,size,u);else drawInfantrySupportGun(ctx,cx,cy,size,facing);}else drawBofors40mm(ctx,cx,cy,size,facing);}finally{drawArtilleryCrewman=old;skirmishArtilleryOwner=oldOwner;}return true;
 }
 if(['mortar','howitzer','d30','infantry_gun','heavy_aa','dshk'].includes(kind))return drawSkirmishEmplacedArtillery(ctx,cx,cy,size,u,faction,kind,facing);
 if(!['m109','2s1','m270','bm27','dana'].includes(kind))return drawPreciseFieldArtillery(ctx,cx,cy,size,facing,u);
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/27,size/27);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);const {r,l,e,p,g}=skirmishModelTools(ctx),{base,hi,shade,ink}=a;
 e(3,13,23,25,'#142d2255');const truck=kind==='bm27'||kind==='dana';
 for(const side of [-1,1]){const x=side<0?-22:15;if(truck){for(const y of [-19,-9,10,21]){r(x,y,7,9,'#253b32');l(x+1,y+1,x+5,y+1,'#6a7e62',.8);}}else{r(x,-24,7,49,ink);for(let y=-23;y<24;y+=3){r(x,y,7,1.5,'#869176');l(x,y,x+6,y,'#3d5342',.6);}for(let y=-18;y<23;y+=8){e(x+3.5,y,2.5,3,shade);e(x+3.5,y,1,1.2,hi);}}}
 p([[-16,-25],[14,-25],[18,-18],[18,22],[12,26],[-16,24]],g(-17,0,18,0,[shade,base,hi,base,shade]));r(-13,-22,25,9,base);for(let x=-11;x<12;x+=3)l(x,-21,x,-14,shade,.7);r(-12,18,24,4,shade);l(-12,24,12,24,hi,.7);
 if(kind==='m270'||kind==='bm27'){
  if(truck){r(-14,-25,28,16,base);for(const x of [-11,2]){r(x,-23,9,6,'#355f59');l(x,-23,x+8,-23,'#adc0a0',.6);}r(-3,-17,6,6,shade);}
  else{r(-13,-23,25,14,base);r(-10,-21,8,4,'#40685f');r(2,-21,8,4,'#40685f');}
  r(-14,-5,28,24,shade);const columns=kind==='m270'?6:4,rows=kind==='m270'?2:4;for(let x=0;x<columns;x++)for(let y=0;y<rows;y++){const xx=-11+x*(22/(columns-1)),yy=-1+y*(17/(rows-1));e(xx,yy,2.3,3.2,ink);e(xx-.3,yy-.5,1.7,2.3,base);e(xx,yy,1,1.4,'#263b31');}for(const x of [-15,14])l(x,-6,x,20,hi,.8);l(-14,20,14,20,hi,.8);
 }else{
  const rounded=kind==='2s1';if(rounded){e(0,3,13,14,ink);e(-.5,2,12,13,base);}else p([[-12,-10],[11,-10],[15,-3],[15,12],[7,17],[-13,13]],base);
  r(-3,-34,6,33,ink);r(-2,-33,4,31,g(-2,0,2,0,[hi,base,shade]));r(-4,-36,8,4,shade);e(0,-36,3,1.3,ink);r(-3,-9,6,11,shade);r(-2,-8,4,9,base);
  for(const x of [-7,7]){e(x,5,3.8,4.6,shade);e(x-.4,4.3,3.1,3.8,base);l(x-2,3,x+1,3,hi,.6);}l(9,9,17,-7,ink,.8);r(-13,11,7,4,shade);l(-12,12,-7,12,hi,.5);
  if(kind==='dana'){for(const x of [-14,5]){r(x,-24,9,10,base);r(x+1,-23,7,4,'#3b6860');l(x+1,-23,x+7,-23,hi,.5);}r(-15,1,6,12,shade);r(9,1,6,12,shade);l(-15,4,-9,4,hi,.6);l(9,4,15,4,hi,.6);}
 }
 for(const x of [-14,12]){r(x,24,2.5,1.5,'#b96e50');r(x,-24,2.5,1.5,'#dacaa4');}l(15,16,19,32,ink,.6);ctx.restore();return true;
}
(function(){
 function draw(ctx,cx,cy,size,u){if(!['headquarters','defense','multiplayer'].includes(gameMode)||!u)return false;const faction=getFactionKeyForOwner(u.owner);if(u.category==='infantry'){if(/motor_rifle|panzergrenadier/.test(u.type))return false;return drawSkirmishDetailedInfantry(ctx,cx,cy,size,u,faction);}if(u.category==='artillery')return drawSkirmishDetailedArtillery(ctx,cx,cy,size,u,faction);return false;}
 if(typeof unitModelRegistry!=='undefined')unitModelRegistry.register('skirmish-detailed-personnel',560,draw);else if(typeof drawRestoredCampaignModel==='function'){const previous=drawRestoredCampaignModel;drawRestoredCampaignModel=function(...args){return draw(...args)||previous(...args);};}
})();
