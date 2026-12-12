// Code-native field models. No external portraits or name labels on units.
function drawExtendedCampaignUnit(ctx,cx,cy,size,u){
 if(typeof isExtendedCampaign!=='function'||!isExtendedCampaign())return false;
 if(u.category!=='infantry')return drawExtendedEquipment(ctx,cx,cy,size,u);
 const desert=campaignId==='middle_east_1973',west=getFactionKeyForOwner(u.owner)==='nato';
 const base=desert?(west?'#9b9b76':'#ad9968'):(west?'#617b56':'#778258'),lit=desert?'#d6c99e':'#a4b18a',ink='#26372c';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.8;ctx.stroke();};
 e(2,9,23,22,'#09181055');
 if(u.category==='infantry'){
  const recon=u.type==='recon',support=u.type==='trench';
  function person(x,y,k,radio){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
   r(-6,7,5,14,ink);r(1,7,5,14,ink);r(-5,8,3,11,base);r(2,8,3,11,base);r(-7,20,6,3,'#1e2922');r(1,20,7,3,'#1e2922');
   if(radio){r(5,-8,5,15,ink);r(6,-7,3,11,base);l(8,-7,9,-25,ink,.7);}
   r(-7,-9,14,18,ink);r(-6,-8,12,16,base);r(-5,-7,3,12,lit);r(2,-7,2,12,lit);r(-5,-1,4,5,'#7f8058');r(1,-1,4,5,'#7f8058');r(-7,6,14,2,'#4a5036');
   e(0,-16,5,6,'#c9b58e');e(0,-20,west?6:5.5,west?3.5:4.5,base);r(-6,-20,12,2,base);if(!desert){l(-4,-22,-1,-19,ink,.8);l(2,-22,4,-20,ink,.8);r(-4,-7,2,3,ink);r(3,1,2,3,ink);}l(-5,-22,4,-22,lit,.7);
   if(recon&&!radio){l(-7,-6,-9,-10,base,4);l(-9,-10,-4,-15,base,3);l(7,-6,9,-10,base,4);l(9,-10,4,-15,base,3);e(-4,-15,1.7,1.5,'#c9b58e');e(4,-15,1.7,1.5,'#c9b58e');r(-5,-17,4,4,ink);r(1,-17,4,4,ink);r(-1,-16,2,2,lit);}
   else {l(-7,-6,-9,2,base,4);l(-9,2,-2,6,base,3);l(7,-6,9,1,base,4);l(9,1,4,4,base,3);l(-7,9,8,-11,ink,2.4);r(-7,7,3,5,'#86704b');e(-2,6,1.6,1.5,'#c9b58e');e(4,4,1.6,1.5,'#c9b58e');}
   ctx.restore();}
  person(11,-2,.77,recon);person(-8,1,1,false);
  if(support){r(-14,15,24,3,ink);l(-7,16,-14,24,ink,2);l(2,16,9,24,ink,2);r(-4,11,20,3,'#59674d');r(14,10,7,4,ink);}
 }else{
 ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing]||0);
 if(u.category==='structure'){
  r(-21,-19,42,40,ink);r(-19,-17,38,35,base);p([[-23,-16],[0,-28],[23,-16],[20,-12],[-20,-12]],lit);r(-8,2,16,17,'#314235');r(-15,-8,9,6,'#365356');r(6,-8,9,6,'#365356');for(const y of [-9,-3,3,9]){r(-25,y,5,5,'#8b8762');r(20,y,5,5,'#8b8762');}l(16,-16,16,-32,ink);r(16,-32,11,6,west?'#7193aa':'#99564b');
 }else if(u.category==='air'){
  if(['cobra','hind'].includes(u.type)){r(-2,8,4,28,ink);r(-10,29,20,3,base);e(0,-6,9,21,base);e(0,-19,6,7,'#35565a');r(-5,-10,10,14,lit);l(-14,-16,-14,17,ink,2);l(14,-16,14,17,ink,2);r(-22,-2,44,4,base);r(-21,1,9,4,ink);r(12,1,9,4,ink);l(-30,-10,30,-4,ink,2.5);l(-3,23,3,-37,ink,2.5);}
  else {p([[0,-32],[5,-15],[8,-7],[28,10],[27,15],[6,8],[5,24],[14,28],[13,32],[0,27],[-13,32],[-14,28],[-5,24],[-6,8],[-27,15],[-28,10],[-8,-7],[-5,-15]],base);e(0,-12,3,8,'#31565e');l(0,-29,0,25,lit,.6);for(const x of [-18,18]){e(x,9,3.5,3.5,west?'#e4e3ce':'#c16953');e(x,9,2,2,'#4b7186');}r(-3,26,6,4,ink);}
 }else if(u.category==='artillery'){
  if(u.type==='mortargun'){e(0,2,10,10,ink);e(0,2,8,8,base);l(-10,15,0,0,lit,2);l(10,15,0,0,lit,2);r(-3,-19,6,22,base);r(-3,-20,6,2,ink);}
  else {const aa=u.type==='aa_gun';for(const x of [-13,13]){e(x,6,4,7,ink);e(x,6,2,4,base);}p([[-9,-3],[9,-3],[11,12],[-11,12]],base);for(const x of [-1,1])l(x*4,7,x*20,27,base,3);r(-7,-8,14,10,lit);if(aa){for(const x of [-5,1]){r(x,-28,4,24,base);r(x,-30,4,3,ink);}}else{r(-3,-34,6,30,base);r(-4,-35,8,3,ink);}r(-15,-4,7,8,'#87845c');}
 }else{
  const apc=['apc','m113','bmp2'].includes(u.type),aa=['m163'].includes(u.type),gun=['m109','gvozdika'].includes(u.type);
  for(const x of [-17,12]){r(x,-24,5,49,ink);for(let y=-22;y<25;y+=3)l(x,y,x+5,y,lit,.7);for(let y=-16;y<=16;y+=8)e(x+2.5,y,1.5,2,base);}
  p([[-10,-26],[10,-26],[14,-17],[14,21],[10,24],[-10,24],[-14,21],[-14,-17]],base);p([[-10,-25],[10,-25],[13,-17],[-13,-17]],lit);
  for(let x=-9;x<11;x+=3)l(x,14,x,21,ink,.8);r(-10,-14,6,4,'#3b534d');
  if(apc){r(-10,-6,20,18,lit);for(const x of [-7,2]){r(x,-3,5,9,base);l(x,1,x+5,1,ink);}e(0,-12,5,4,ink);e(0,-12,3.5,3,base);r(-1,-26,2,15,ink);}
  else if(aa){e(0,0,10,10,ink);e(0,-1,9,9,base);for(const x of [-7,-3,1,5])r(x,-29,2,23,ink);e(6,8,5,4,lit);}
  else{if(west)p([[-11,-6],[-6,-13],[8,-12],[12,-5],[10,7],[3,11],[-9,8]],lit);else{e(0,-1,12,11,ink);e(0,-2,11,10,lit);}r(-3,-14,6,10,base);r(-2.2,gun?-39:-36,4.4,27,ink);r(-1.5,gun?-38:-35,3,25,base);r(-3,gun?-40:-37,6,2,ink);e(-6,2,3,3,base);e(6,-3,3,3,base);r(6,-16,1.5,12,ink);l(9,7,12,23,ink,.6);}
  for(const x of [-12,10])r(x,-21,2,2,'#e0d5a6');for(const x of [-10,7])r(x,22,3,2,'#965c44');
 }
 }
 ctx.restore();return true;
}
function extendedEquipmentProfile(u){
 const west=getFactionKeyForOwner(u.owner)==='nato',desert=campaignId==='middle_east_1973';
 const profiles={me_israel_attack_heli:'advanced_heli',me_syria_gunship:'old_gunship',medium:west?'m60':'t55',mbt:west?'abrams':'t72',af_su_t62:'t62',apc:west?'bradley':'btr80',bmp2:'bmp2',bmp1_guards:'bmp1',m109:'m109',gvozdika:'gvozdika',m163:'vulcan',cobra:'cobra',hind:'hind',f4_phantom:'phantom',mig21:'mig21',mortargun:'mortar',aa_gun:west?'bofors':'s60',hq:desert?'desert_hq':'europe_hq'};
 return {kind:profiles[u.type]||u.category,west,desert,base:desert?(west?'#9c9c78':'#ad9865'):(west?'#607754':'#7b8358'),lit:desert?'#ded2a3':'#acb893',dark:'#26372b'};
}
function drawExtendedEquipment(ctx,cx,cy,size,u){
 const profile=extendedEquipmentProfile(u),{kind,west,desert,base,lit,dark}=profile;
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing]||0);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.8;ctx.stroke();};
 const track=(w=15,h=24)=>{for(const x of [-w,w-5]){r(x,-h,5,2*h,dark);for(let y=-h+1;y<h;y+=3)l(x,y,x+5,y,lit,.6);for(let y=-h+6;y<h-3;y+=7){e(x+2.5,y,1.8,2.4,base);e(x+2.5,y,.6,.7,lit);}}};
 const hatch=(x,y,a=3)=>{e(x,y,a+1,a+1,dark);e(x,y,a,a,base);l(x-a+1,y,x+a-1,y,lit,.7);};
 const grille=(x,y,w,h)=>{r(x,y,w,h,dark);for(let a=y+1;a<y+h;a+=2)l(x+1,a,x+w-1,a,lit,.5);};
 const barrel=(x,y,length,width=3)=>{r(x-width/2,y-length,width,length, dark);r(x-width/2+.4,y-length+1,width-.8,length-2,base);r(x-width/2-.5,y-length-1,width+1,2,dark);};
 const crate=(x,y)=>{r(x,y,7,6,'#77684b');l(x,y,x+7,y+6,'#c9bb8b',.7);l(x+3,y,x+3,y+6,dark,.8);};
 const insignia=(x,y)=>{e(x,y,3,3,desert&&west?'#e5e3d2':west?'#c6cbb3':'#b76b59');if(desert&&west){l(x-2,y-1,x+2,y-1,'#54799c',.7);l(x-2,y+1,x+2,y+1,'#54799c',.7);}else e(x,y,1.5,1.5,west?'#657fa0':'#d6bd83');};
 e(2,5,23,26,'#07140d55');
 if(kind.endsWith('_hq')){
  r(-23,-18,46,39,'#374334');r(-21,-16,42,35,base);p([[-24,-18],[0,-28],[24,-18],[19,-13],[-19,-13]],lit);
  if(desert){for(const y of [-12,-6,0,6])l(-20,y,20,y,'#8d845c',.7);r(-9,1,18,18,'#414d37');r(-7,3,14,16,'#25382e');}
  else{r(-19,-15,38,11,'#536348');for(let x=-17;x<20;x+=6)r(x,-13,3,5,'#94aaa0');r(-17,2,15,16,'#354936');r(1,3,15,12,'#9d9a6c');l(2,4,15,13,dark);}
  for(const side of [-1,1])for(let y=-9;y<=16;y+=6){e(side*24,y,4,2.5,'#a29570');l(side*24-2,y,side*24+2,y,'#d1c19a',.5);}
  l(16,-16,18,-34,dark);l(18,-34,27,-27,lit);l(18,-34,10,-27,lit);r(-5,-19,10,6,dark);r(-4,-18,8,4,'#7f9981');crate(-14,16);crate(8,17);
 }else if(['phantom','mig21'].includes(kind)){
  if(kind==='phantom'){p([[0,-35],[4,-27],[6,-12],[12,-9],[28,12],[25,17],[8,8],[7,23],[17,29],[16,33],[3,28],[-3,28],[-16,33],[-17,29],[-7,23],[-8,8],[-25,17],[-28,12],[-12,-9],[-6,-12],[-4,-27]],base);for(const x of [-5,3]){r(x,-5,3,26,'#46554a');r(x,25,3,5,dark);}e(0,-16,3,9,'#2c555b');l(0,-22,0,-10,lit,.6);}
  else{p([[0,-36],[3,-28],[4,-9],[26,15],[25,20],[4,13],[3,25],[12,31],[10,34],[0,29],[-10,34],[-12,31],[-3,25],[-4,13],[-25,20],[-26,15],[-4,-9],[-3,-28]],base);e(0,-29,2,3,dark);e(0,-16,2.5,7,'#32545c');r(-2,26,4,6,dark);}
  for(const x of [-17,17]){insignia(x,12);r(x<0?x+5:x-5,10,2,10,dark);}l(0,-7,0,23,lit,.6);
  }else if(kind==='old_gunship'){
  r(-2,9,4,27,dark);r(-11,29,22,3,base);e(0,-4,10,23,base);e(0,-21,8,6,'#3b6267');l(0,-26,0,-17,lit,.8);r(-8,-12,16,20,'#334735');for(const x of [-7,1])r(x,-9,6,13,'#8a835e');
  for(const x of [-1,1]){r(x<0?-15:10,-5,5,8,'#aa9260');barrel(x*13,-3,17,2);l(x*10,0,x*16,9,dark,2);l(x*15,-14,x*15,20,dark,2);l(x*8,-8,x*15,-5,lit);}
  l(-31,-10,31,-4,dark,3);l(-3,24,3,-38,dark,3);l(-31,-11,31,-5,lit,.6);for(const y of [8,13])r(-5,y,10,1,'#7d704a');
 }else if(kind==='advanced_heli'){
  r(-3,10,6,29,dark);p([[-3,24],[-12,32],[12,32],[3,28]],base);e(0,-4,8,23,base);e(0,-23,4,6,'#244b55');e(0,-13,4,6,'#345e63');r(-21,1,42,4,base);
  for(const x of [-1,1]){r(x<0?-10:5,-8,5,13,dark);l(x*7,-8,x*7,4,lit);for(const a of [0,4]){r(x<0?-23+a:15+a,4,3,13,dark);r(x<0?-22+a:16+a,5,1,10,lit);}}
  e(0,-28,4,3,dark);e(1,-29,1.5,1.5,'#729e9e');barrel(0,-24,7,1.5);l(-30,-14,30,2,dark,3);l(-18,20,18,-33,dark,3);l(-31,-15,29,1,lit,.5);l(-19,20,17,-33,lit,.5);l(-7,36,7,36,dark,2);
 }else if(['cobra','hind'].includes(kind)){
  const wide=kind==='hind';r(-2,8,4,28,dark);p([[-2,24],[-11,31],[11,31],[2,27]],base);e(0,-5,wide?10:6,23,base);
  e(0,-22,wide?6:3.5,6,'#2c5056');if(wide){grille(-7,-10,5,10);grille(2,-10,5,10);r(-24,0,48,4,base);for(const x of [-22,15])r(x,2,7,6,dark);for(const y of [-1,5,11]){r(-8,y,3,3,'#49695e');r(5,y,3,3,'#49695e');}}
  else{e(0,-12,3,7,'#34575e');r(-19,1,38,3,base);for(const x of [-18,13]){r(x,3,5,8,dark);for(let y=4;y<11;y+=2)l(x,y,x+5,y,lit,.5);}l(-11,-8,-11,20,dark,2);l(11,-8,11,20,dark,2);}
  barrel(0,-21,8,1.7);e(0,-5,4,4,dark);e(0,-5,2,2,lit);l(-31,-13,31,3,dark,3);l(-16,22,16,-32,dark,3);l(-31,-14,31,2,lit,.6);l(-17,22,15,-32,lit,.6);l(-6,35,6,35,dark,2);l(0,29,0,41,dark,2);
 }else if(kind==='aa_truck'){
  for(const x of [-17,12])for(const y of [-20,5,17])r(x,y,5,9,dark);r(-13,-26,26,52,dark);r(-12,-25,24,17,base);r(-9,-23,18,5,'#38575b');r(-12,-6,24,31,'#777c55');for(const y of [-4,8,21])l(-13,y,13,y,lit);
  e(0,7,10,10,dark);e(0,6,8,8,base);for(const x of [-4,1])barrel(x,5,30,2.5);hatch(-7,15,2);crate(6,17);l(8,-5,12,-15,dark,.8);
 }else if(['mortar','bofors','s60'].includes(kind)){
  if(kind==='mortar'){e(0,7,11,9,dark);e(0,7,9,7,base);for(const x of [-1,1])l(x*12,18,x*2,0,lit,2);barrel(0,4,23,6);l(-8,18,8,18,dark,2);crate(13,11);}
  else{for(const x of [-14,14]){e(x,7,4,7,dark);e(x,7,2,4,base);}for(const x of [-1,1])l(x*3,7,x*21,27,base,3);r(-9,-5,18,15,base);r(-11,-8,22,6,lit);barrel(0,-3,kind==='s60'?33:25,kind==='s60'?4:3);r(-16,-2,7,8,'#96905d');hatch(8,5,2);e(8,-15,4,4,dark);e(8,-15,2.8,2.8,lit);}
 }else{
  const wheeled=kind==='btr80',sp=['m109','gvozdika'].includes(kind),apc=['bradley','bmp1','bmp2','btr80'].includes(kind);
  if(wheeled){for(const x of [-16,12])for(const y of [-21,-9,6,17]){r(x,y,4,9,dark);l(x+1,y+1,x+1,y+7,lit,.6);}}else track(kind==='abrams'?18:16,25);
  const w=kind==='abrams'?15:kind==='bradley'?13:12;p([[-w+3,-27],[w-3,-27],[w,-17],[w,23],[w-3,26],[-w+3,26],[-w,23],[-w,-17]],base);p([[-w+3,-26],[w-3,-26],[w-1,-18],[-w+1,-18]],lit);grille(-w+3,15,w*2-6,8);
  if(!desert){p([[-w,-5],[-w+5,-11],[-2,-5],[-5,3],[-w,5]],'#3c513b');p([[6,10],[w,6],[w,20],[8,19]],'#3b4c38');}
  if(kind==='btr80'){hatch(-6,-12,2);hatch(6,-12,2);r(-7,1,14,10,lit);l(0,1,0,11,dark);e(0,-4,6,5,dark);e(0,-5,5,4,base);barrel(0,-5,19,1.8);}
  else if(apc){r(-10,0,20,12,lit);for(const x of [-7,1]){r(x,2,6,8,base);l(x,6,x+6,6,dark);}e(kind==='bradley'?2:0,-8,7,6,dark);e(kind==='bradley'?2:0,-9,6,5,base);barrel(kind==='bradley'?2:0,-8,kind==='bmp1'?14:24,kind==='bmp1'?3.5:2);r(8,-15,4,10,dark);r(9,-14,2,8,lit);}
  else if(kind==='vulcan'){r(-10,-9,20,21,lit);e(0,1,9,9,dark);e(0,0,7,7,base);for(let x=-4;x<=4;x+=2)barrel(x,-2,27,1);e(8,10,4,3,lit);}
  else if(sp){p([[-11,-10],[9,-10],[12,-5],[12,10],[7,14],[-10,12]],lit);barrel(0,-7,kind==='m109'?34:29,4);hatch(-5,1,3);r(8,-4,3,12,base);r(-12,21,24,3,dark);}
  else{
   if(['m60','t55','t62','t72'].includes(kind)){const round=kind!=='m60';e(0,-2,kind==='t62'?12:11,round?10:13,dark);e(0,-3,kind==='t62'?11:10,round?9:12,lit);if(kind==='t72'){for(let i=0;i<5;i++){r(-10+i*4,-11,3,3,base);r(-10+i*4,6,3,3,base);}}}
   else{p([[-14,-8],[-7,-15],[10,-14],[15,-6],[13,9],[7,13],[-12,9]],lit);p([[-13,-7],[-6,-13],[-3,-3],[-11,3]],base);r(-10,10,20,5,dark);}
   barrel(0,-9,kind==='abrams'?32:kind==='t72'?31:27,kind==='t62'?4:3.5);hatch(-6,0,3);hatch(6,-4,2.5);r(6,-18,1.4,12,dark);crate(-9,9);l(9,6,12,23,dark,.6);
  }
  for(const x of [-w,w-3]){r(x,-21,3,2,'#e5dba9');r(x,23,3,2,'#9c6043');}for(const y of [-12,0,12]){r(-w-2,y,2,6,base);l(-w-2,y,-w,y,lit,.7);}
 }
 ctx.restore();return true;
}
function drawExtendedTerrainTile(ctx,x,y,c,t,tiles){
 const desert=campaignId==='middle_east_1973';ctx.save();ctx.translate(x,y);ctx.scale(c/64,c/64);
 const r=(a,b,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(a,b,w,h);};
 const l=(a,b,d,e,color,w=1)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(d,e);ctx.stroke();};
 const p=(pts,color)=>{ctx.beginPath();pts.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fillStyle=color;ctx.fill();};
 const e=(a,b,w,h,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(a,b,w,h,0,0,Math.PI*2);ctx.fill();};
 const at=(dx,dy)=>tiles?.[Math.round(y/c)+dy]?.[Math.round(x/c)+dx]?.terrain;
 const ground=desert?'#b3a075':'#6d7c56';r(0,0,64,64,ground);
 for(let i=0;i<9;i++){const a=(i*19+Math.round(x)*3)%61,b=(i*13+Math.round(y)*7)%61;l(a,b,a+3,b+1,desert?'#ccb98b':'#89956c',.7);}
 if(t===0&&desert){l(3,17,28,12,'#c9b58b');l(26,45,59,38,'#99885f');e(49,23,4,2,'#8e8666');}
 if(t===1){for(const [a,b,k]of [[12,16,.8],[39,15,1],[24,40,1.1],[51,44,.8]]){e(a+2,b+10,11*k,5*k,'#243e3044');r(a-1,b,2,13,'#6c6246');p([[a,b-17*k],[a-11*k,b+5],[a+11*k,b+5]],'#304e37');p([[a,b-17*k],[a,b+4],[a+10*k,b+4]],'#4b6944');}}
 if(t===2||t===11){p([[1,51],[12,24],[30,9],[42,21],[61,49],[50,59],[14,59]],desert?'#8b8064':'#63715a');p([[12,24],[30,9],[35,34],[21,42]],desert?'#ccba90':'#a1ac87');p([[30,9],[42,21],[61,49],[35,34]],desert?'#746b53':'#475b48');for(const [a,b]of [[12,46],[40,48],[49,37]]){e(a,b,5,3,desert?'#b6a47a':'#8c9476');l(a-3,b-1,a+2,b-2,'#d5c29a',.7);}}
 if(t===3){r(2,1,60,62,desert?'#a79773':'#707a66');r(26,0,12,64,'#5b6158');l(32,1,32,63,'#bbb79b',1);for(const [a,b]of [[3,4],[41,7],[4,35],[41,39]]){r(a+2,b+3,19,21,'#23362d55');r(a,b,18,20,desert?'#bcb08d':'#9b9c83');p([[a-1,b],[a+9,b-6],[a+19,b],[a+9,b+5]],desert?'#d3c39a':'#667769');r(a+3,b+7,4,4,'#3d5350');r(a+11,b+7,4,4,'#3d5350');l(a,b+20,a+18,b+20,'#555e4a');}r(7,59,12,3,'#9c8e67');r(45,33,9,3,'#aa9876');}
 if(t===4||t===5){r(0,0,64,64,desert?'#507f86':'#436f78');for(let b=6;b<64;b+=11){l(4,b,23,b-1,'#8bafb0',.7);l(37,b+3,58,b+2,'#7ca0a5',.7);}if(t===4){for(const [dx,dy,a,b,w,h]of [[-1,0,0,0,4,64],[1,0,60,0,4,64],[0,-1,0,0,64,4],[0,1,0,60,64,4]])if(![4,5].includes(at(dx,dy)))r(a,b,w,h,desert?'#d0bd91':'#8f9d79');}
 else{const horizontal=at(-1,0)===5||at(1,0)===5||(![4,5].includes(at(-1,0))&&![4,5].includes(at(1,0))&&[4,5].includes(at(0,-1)));if(horizontal){ctx.translate(64,0);ctx.rotate(Math.PI/2);}r(15,0,36,64,'#1a394655');r(12,0,36,64,'#818b81');r(15,0,30,64,'#606e68');for(let b=4;b<64;b+=10){l(13,b,47,b,'#384b47');r(10,b,5,3,'#c2c5ac');r(46,b,5,3,'#c2c5ac');}for(const a of [12,48]){l(a,0,a,64,'#d5d6bd',2);l(a,1,a===12?48:12,22,'#b3bea9',1);}l(30,0,30,64,'#c5ba8a',1);}}
 if(t===8){/* 꺾이는 곳은 둥글게 도는 도로 */const links=[at(0,-1),at(1,0),at(0,1),at(-1,0)].map(v=>[5,8].includes(v));if(!links.some(Boolean))links[0]=links[2]=true;const n=links.filter(Boolean).length,E=[[32,0],[64,32],[32,64],[0,32]],C=[[64,0],[64,64],[0,64],[0,0]],parts=[];const corner=i=>parts.push(()=>{const a0=[Math.PI/2,Math.PI,Math.PI*1.5,0][i];ctx.arc(C[i][0],C[i][1],32,a0,a0+Math.PI/2);}),straight=i=>parts.push(()=>{ctx.moveTo(E[i][0],E[i][1]);ctx.lineTo(32,32);});if(n===2&&!(links[0]&&links[2])&&!(links[1]&&links[3])){for(let i=0;i<4;i++)if(links[i]&&links[(i+1)%4])corner(i);}else if(n===3){const miss=links.indexOf(false),stem=(miss+2)%4;straight((miss+1)%4);straight((miss+3)%4);corner(stem);corner((stem+3)%4);}else for(let i=0;i<4;i++)if(links[i])straight(i);const stroke=(col,w,dash)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap=n===1?'round':'butt';ctx.setLineDash(dash||[]);for(const part of parts){ctx.beginPath();part();ctx.stroke();}ctx.setLineDash([]);ctx.lineCap='butt';if(!dash&&parts.length>1){ctx.fillStyle=col;ctx.beginPath();ctx.arc(32,32,w/2,0,Math.PI*2);ctx.fill();}};stroke(desert?'#d1bb8c':'#b3b79b',36);stroke(desert?'#8d896f':'#52635e',32);stroke('#d8cda4',1.2,[7,7]);}
 if(t===6||t===7){r(4,24,56,17,'#304534');for(let i=0;i<7;i++){e(7+i*8,24+(i%2)*2,5,3,desert?'#b6a47a':'#929671');e(7+i*8,43+(i%2)*2,5,3,desert?'#a89872':'#7c8763');}if(t===6){r(15,13,34,24,'#68775e');r(14,10,36,9,'#a4ab8b');r(22,22,20,5,'#233a2e');}}
 ctx.restore();
}
