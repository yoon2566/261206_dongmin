function drawAfghanSupportMortar(ctx,cx,cy,size,facing){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 ctx.fillStyle='#10251b44';ctx.beginPath();ctx.ellipse(1,12,21,12,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#3b5035';ctx.beginPath();ctx.ellipse(0,13,12,7,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#adb68b';ctx.lineWidth=.7;ctx.stroke();
 for(const x of [-12,12]){line(0,-4,x,16,'#354b33',3);line(.5,-3,x+.5,15,'#adba8d',.7);}
 const steel=ctx.createLinearGradient(-4,0,4,0);steel.addColorStop(0,'#344b33');steel.addColorStop(.45,'#a6b487');steel.addColorStop(1,'#5c7748');box(-3.5,-27,7,39,steel);box(-4,-29,8,3,'#243a2a');box(-2.5,-28,5,1,'#101e17');
 box(-5,-8,10,4,'#748a58');line(-5,-6,-10,-12,'#c1c5a1',1);box(-12,-16,4,5,'#354f3b');box(-11,-15,2,2,'#7fa99a');
 box(13,7,10,8,'#8d8154');line(14,8,22,8,'#c9b782',.7);for(let i=0;i<3;i++){box(15+i*3,-6,2,8,'#b5ab73');box(15+i*3,-8,2,2,'#5c724b');}
 ctx.restore();
}
function drawAfghanReconAircraft(ctx,cx,cy,size,facing){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/27,size/27);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const poly=(p,c)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#364c42';ctx.lineWidth=.7;ctx.stroke();};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 ctx.fillStyle='#0a241e33';ctx.beginPath();ctx.ellipse(2,12,25,11,0,0,Math.PI*2);ctx.fill();
 poly([[-4,-12],[-29,-3],[-29,3],[-4,1],[4,1],[29,3],[29,-3],[4,-12]],'#9caaa0');
 for(const x of [-13,13]){poly([[x-3,-15],[x+3,-15],[x+4,6],[x-4,6]],'#71887a');line(x,-18,x,7,'#cad3c2',.7);line(x-7,-16,x+7,-16,'#344f44',1.4);}
 poly([[0,-31],[-4,-23],[-5,12],[-2,24],[2,24],[5,12],[4,-23]],'#bbc5b5');
 poly([[-3,-22],[3,-22],[3,-15],[-3,-15]],'#355f65');line(-2,-21,2,-21,'#9dc4c1',.8);
 poly([[-2,14],[-13,21],[-13,25],[0,21],[13,25],[13,21],[2,14]],'#849c89');line(0,13,0,27,'#d4dacb',1);
 ctx.fillStyle='#3a5349';ctx.fillRect(-2,2,4,7);ctx.fillStyle='#8ec3c0';ctx.beginPath();ctx.arc(0,6,1.4,0,Math.PI*2);ctx.fill();
 for(const x of [-21,21]){ctx.fillStyle='#9a5146';ctx.font='7px sans-serif';ctx.textAlign='center';ctx.fillText('★',x,1);}
 line(-4,10,4,10,'#6b8675',.6);ctx.restore();
}
const afghanReconObjective=getAIObjective;
getAIObjective=function(u){if(isAfghanBattle()&&u?.type==='af_su_recon_air'){
 const targets=units.filter(t=>t.hp>0&&t.owner!==u.owner&&!t.transportId&&t.category==='infantry'&&[2,12].includes(map[t.y]?.[t.x]?.terrain));
 targets.sort((a,b)=>getDistance(u.x,u.y,a.x,a.y)-getDistance(u.x,u.y,b.x,b.y));if(targets[0])return {x:targets[0].x,y:targets[0].y};
 }return afghanReconObjective(u);};
UNITS.af_su_recon_air.atkNote='주변 3칸 산악 은신 탐지 · 비무장 · 전장 최대 1개';
const afghanReconInit=initCampaignGame;
initCampaignGame=function(){const result=afghanReconInit();if(isAfghanBattle()){addLog('산악 은신: 무자헤딘 보병은 능선·바위 엄폐호에서 자동 은신. 사격 시 2턴 노출. 지상군 인접 또는 소련 정찰항공대 주변 3칸에서 탐지됩니다.','system');}return result;};
const afghanReconUI=updateUI;
updateUI=function(){const result=afghanReconUI();if(!isAfghanBattle())return result;const u=getUnitById(selectedUnitId);if(!u||u.owner!=='player')return result;
 let text='';if(u.type==='af_su_recon_air')text='비무장 항공 정찰 · 주변 3칸 산악 은신 자동 탐지 · 이동 즉시 갱신 · 최대 1개';
 else if(isAfghanMountainConcealed(u))text=isUnitHiddenFromObserver(u,u.owner==='player'?'enemy':'player')?'산악 은신 중 · 사격 시 2턴 노출 · 적 지상군 인접/정찰기에 탐지됨':'산악 엄폐 중 · 현재 적에게 위치 노출';
 if(text){const p=document.createElement('p');p.textContent=text;p.style.cssText='color:#b7d3a1;font-size:12px;line-height:1.5';document.getElementById('unitInfo').appendChild(p);}return result;
};
// Distinct campaign bases: Soviet fortified command post and Afghan mountain compound.
function drawAfghanHeadquarters(ctx,cx,cy,size,side){
 const soviet=side==='nationalist';ctx.save();ctx.translate(cx,cy);ctx.scale(size/28,size/28);
 const ink='#493f2e',sand='#c3ad80',pale='#e2cda1';
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const poly=(p,c)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.6;ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 oval(1,18,30,10,'#261d1655');poly([[-30,10],[-19,-13],[23,-10],[30,19],[4,26],[-25,23]],'#8a7c58');
 if(soviet){
  // Prefabricated olive command shelter behind blast walls.
  box(-19,-6,35,23,'#64734e');poly([[16,-6],[24,-12],[24,11],[16,17]],'#495c40');
  poly([[-22,-8],[-15,-18],[24,-12],[17,-4]],'#9da17a');poly([[-22,-8],[17,-4],[17,-1],[-22,-5]],'#788361');
  for(let x=-17;x<17;x+=6)line(x,-7,x+6,-15,'#c3c6a0',.6);
  for(const x of [-14,6]){box(x,-1,7,5,'#263f35');box(x+1,0,5,1,'#9fb7a0');line(x+3,0,x+3,4,'#6f8c75',.7);}
  box(-4,2,8,15,'#293d2d');box(-3,3,6,13,'#7c8860');box(1,10,1,1,'#d6c89d');box(-6,17,12,3,'#b5af8b');
  box(9,6,5,7,'#3f573c');for(let y=7;y<13;y+=2)line(10,y,13,y,'#9fac7e',.6);
  // Triangular mast, guy wires and microwave link.
  for(const x of [-25,-21])line(x,8,-23,-31,'#b5b99c',.8);
  for(let y=-25;y<7;y+=6){line(-25+(7-y)*.05,y,-21-(7-y)*.05,y,'#bcc1a3',.7);}
  line(-23,-25,-30,15,'#7e8969',.5);line(-23,-25,-14,14,'#7e8969',.5);line(-28,-26,-18,-26,'#d0cfaa',.9);
  oval(-23,-12,4,3,'#a3b08c');line(-26,-14,-21,-10,'#58694b',.7);
  // Power trailer, fuel drum and connected field telephone cable.
  box(24,7,8,9,'#4c6241');for(let y=9;y<15;y+=2)box(25,y,5,.8,'#263b2c');line(25,8,30,8,'#c0bd93',.6);
  ctx.beginPath();ctx.moveTo(25,16);ctx.quadraticCurveTo(16,22,13,16);ctx.strokeStyle='#303d2c';ctx.lineWidth=.8;ctx.stroke();
  box(-29,8,6,8,'#70805a');oval(-26,8,3,1.5,'#9ca582');line(-29,11,-23,11,'#3d533b',.7);
  line(20,-12,20,-30,'#c7bea0',1);poly([[21,-29],[33,-27],[31,-22],[21,-24]],'#a64b3d');
  line(24,-27,28,-23,'#dfbf66',.9);line(24,-26,26,-28,'#dfbf66',1.1);ctx.beginPath();ctx.arc(26,-25.5,1.7,-.6,2.4);ctx.strokeStyle='#dfbf66';ctx.lineWidth=.7;ctx.stroke();
  for(let row=0;row<2;row++)for(let i=0;i<7;i++){const x=-29+i*8+(row?3:0);if(x>-8&&x<7)continue;ctx.fillStyle='#b5a17a';ctx.beginPath();ctx.roundRect(x,19+row*3,8,4,1.5);ctx.fill();ctx.strokeStyle='#786f50';ctx.lineWidth=.5;ctx.stroke();line(x+1,20+row*3,x+6,20+row*3,'#dfcda3',.5);}
 }else{
  // Flat roof, thick adobe walls and a recessed courtyard entrance.
  box(-23,-7,34,25,'#a98b5e');poly([[11,-7],[22,-15],[22,12],[11,18]],'#806c48');
  poly([[-25,-9],[-15,-18],[23,-15],[12,-6]],'#d2b787');box(-23,-9,35,4,'#b99b6c');line(-22,-9,11,-6,pale,.8);
  poly([[-20,-11],[-13,-16],[17,-13],[10,-9]],'#b29b70');line(-19,-11,9,-9,'#e0cda3',.6);
  // Roof parapet with an open firing slit, not a modern radar installation.
  box(-21,-17,4,7,'#b99d71');box(-17,-17,17,3,'#cbb181');box(2,-16,15,3,'#cbb181');box(14,-14,4,6,'#b99d71');
  box(-8,5,10,13,'#493e2c');ctx.fillStyle='#493e2c';ctx.beginPath();ctx.arc(-3,5,5,Math.PI,0);ctx.fill();
  box(-7,6,8,12,'#6b5737');for(let x=-6;x<1;x+=2)line(x,7,x,17,'#9d8253',.6);box(-1,11,1,1,'#c6ad77');
  for(const x of [-18,5]){box(x,-1,5,5,'#514832');for(let k=1;k<5;k+=2)line(x+k,0,x+k,4,'#b8a074',.5);}
  // Stone boundary walls stop short of the gateway.
  for(const [a,b]of [[-29,-12],[9,29]])for(let row=0;row<2;row++)for(let x=a;x<b;x+=6){box(x,18+row*4,6,4,row?'#8d8160':'#b1a17b');line(x+.5,18+row*4,x+5,18+row*4,'#d0bc91',.5);line(x,19+row*4,x,21+row*4,'#6c644b',.5);}
  // Rolled bedding, ammunition chests and a small field radio.
  box(-20,8,8,7,'#776844');line(-19,9,-13,9,'#b8a071',.7);line(-17,8,-17,15,'#493f2c',.7);
  for(let i=0;i<3;i++){oval(15+i*3,13,1.8,3,'#8c9363');line(14+i*3,12,16+i*3,12,'#c1bc86',.5);}
  box(3,-12,7,4,'#5e6b45');line(8,-12,9,-22,'#655f45',.6);box(4,-11,3,1,'#a5ad7b');
  line(-27,7,-27,-16,'#8a7952',1);poly([[-26,-16],[-16,-14],[-18,-9],[-26,-11]],'#56764a');
  for(const [x,y]of [[-19,4],[9,9],[15,-2]]){line(x,y,x+2,y+2,'#7d6947',.6);line(x+2,y+2,x+1,y+4,'#7d6947',.6);}
 }
 ctx.restore();
}
// Encyclopedia descriptions are shared with battle definitions; no duplicate image assets.
for(const [type,description]of Object.entries({
 af_su_heavy:'방탄 조끼와 중장비를 갖춘 소련 보병. 높은 체력으로 기갑과 포병의 접근로를 지킵니다.',
 af_su_mountain:'배낭과 산악 장비를 갖춘 소련 산악중대. 능선과 바위 엄폐 지형에서 기동하기 좋습니다.',
 af_su_conscript:'저렴한 비용으로 전선을 보충하는 소련 징집병. 정예 부대보다 화력이 낮아 다른 병과의 엄호가 필요합니다.',
 af_su_t62:'둥근 포탑과 긴 주포를 가진 소련 전차. 게임에서는 한 대의 위에서 본 차량 모델로 표시합니다.',
 af_su_d30:'삼각 지지대를 펼친 D-30 122mm 견인 곡사포. 최소 사거리 2칸, 최대 사거리 5칸으로 후방 화력을 지원합니다.',
 af_mj_light:'경량 군장과 소총을 갖춘 무자헤딘. 저렴한 비용과 기동력으로 산악 길목을 확보합니다.',
 af_mj_rpg:'RPG 발사관과 예비 탄두를 운용하는 대전차반. 전차 상대 공격력이 높지만 보병과의 정면 교전에는 약합니다.',
 af_mj_sniper:'조준경을 단 장총으로 원거리에서 교전하는 무자헤딘 저격대대. 최소 사거리와 낮은 체력에 주의하세요.',
 af_mj_dshk:'삼각대와 탄약 상자, 환형 조준기를 갖춘 DShK 중기관총반. 지상 지원과 항공기 견제를 담당합니다.',
 af_mj_stinger:'어깨에 메는 스팅어 대공미사일 운용반. 항공기만 공격하며, 일반 구매는 1986년 이후 임무에서 가능합니다.',
 af_mj_b10:'삼각대 위의 B-10 무반동포. 전차에 강하지만 이동한 턴에는 사격할 수 없고 항공기를 공격하지 못합니다.'
})){if(UNITS[type])UNITS[type].description=description;}
// Shared weapon mount: receiver, cooling fins, ammunition belt and braced tripod.
function drawAfghanDetailedDshk(ctx,cx,cy,size,facing){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const line=(x,y,a,b,c,w)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 ctx.fillStyle='#0005';ctx.beginPath();ctx.ellipse(2,12,22,15,0,0,Math.PI*2);ctx.fill();
 for(const [x,y] of [[-19,23],[19,23],[0,-16]]){line(0,5,x,y,'#27352b',4);line(-.6,5,x-.6,y,'#9b9b73',1);box(x-3,y-1,6,3,'#4c5a3b');}
 box(-5,-11,10,21,'#27352d');box(-4,-10,8,18,'#788365');line(-3,-9,-3,7,'#b5ba93',1);box(-2,-34,4,25,'#303d36');
 for(let y=-31;y<-12;y+=2.3)line(-3,y,3,y,'#8c977e',1);box(-3,-39,6,5,'#24332c');box(-1,-38,2,2,'#0c1714');
 box(-18,-4,10,10,'#777c4e');box(-17,-3,8,1,'#c0b17b');for(let i=0;i<7;i++){box(-13+i*1.7,-9+Math.sin(i*.5)*3,1.2,4,'#bda86b');}
 line(5,-6,12,-10,'#8c9783',1);ctx.strokeStyle='#a8b393';ctx.lineWidth=1;ctx.beginPath();ctx.arc(12,-12,4,0,Math.PI*2);ctx.stroke();line(8,-12,16,-12,'#a8b393',.6);line(12,-16,12,-8,'#a8b393',.6);
 box(-7,8,3,6,'#856e4f');box(4,8,3,6,'#856e4f');box(-2,4,4,3,'#b4ad86');ctx.restore();
}
// Orthographic top views: one vehicle per unit, shared by battle and encyclopedia.
function drawAfghanTopdownArmor(ctx,cx,cy,size,facing,type){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/26,size/26);if(facing==='down')ctx.rotate(Math.PI);else if(facing==='left')ctx.rotate(-Math.PI/2);else if(facing==='right')ctx.rotate(Math.PI/2);
 const bmp=type==='af_su_bmp1',ink='#293e2e',light='#bec79a';
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.65;ctx.stroke();};
 const poly=(p,c)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.9;ctx.stroke();};
 const paint=ctx.createLinearGradient(-16,0,16,0);paint.addColorStop(0,'#555e43');paint.addColorStop(.35,'#96956c');paint.addColorStop(1,'#69724e');
 const cast=ctx.createRadialGradient(-3,-7,1,0,-3,16);cast.addColorStop(0,'#b7b38a');cast.addColorStop(.6,'#858c60');cast.addColorStop(1,'#4d6040');
 oval(1,4,23,31,'#0d251b44');
 for(const x of [-20,14]){rect(x,-25,6,52,'#25372b');for(let y=-24;y<27;y+=2.7){rect(x+.4,y,5.2,1.4,'#7f8d6b');line(x+.7,y,x+5.2,y,'#aab58b',.4);}line(x,-22,x,24,'#1a2d23',.8);line(x+6,-22,x+6,24,'#1a2d23',.8);}
 if(bmp){
  poly([[-10,-30],[10,-30],[15,-21],[15,23],[11,29],[-11,29],[-15,23],[-15,-21]],paint);
  poly([[-10,-30],[10,-30],[14,-22],[-14,-22]],'#b0bc8b');line(-9,-27,9,-27,'#566f46',1.3);
  rect(-15,-20,3,43,'#a2b482');rect(12,-20,3,43,'#506f43');
  rect(2,-22,9,15,'#344e35');for(let y=-21;y<-7;y+=1.8)line(3,y,10,y,'#a9bb89',.6);
  oval(-7,-18,3.5,4.2,'#374f35');oval(-7,-18.5,2.8,3.5,'#a4b786');rect(-9,-24,4,2,'#284f45');
  oval(-2,-2,8,8.5,cast);oval(1,-1,2.3,2.5,'#556c43');line(-2,-5,-2,-22,ink,3.5);line(-2.5,-6,-2.5,-22,'#b4c493',.8);line(-2,-9,-2,-25,'#6c8653',2.4);rect(-3,-25,2,1.2,'#273d2c');
  rect(-1,-16,1.1,10,'#405b39');rect(-3.5,-8,3,3,'#354e33');
  // Closed troop roof hatches, hinges and rear double doors; no standing figures.
  for(const x of [-10,1]){rect(x,9,9,13,'#3c5939');rect(x+.7,9.7,7.6,11.5,'#8fa976');line(x+1,11,x+7.6,11,light,.7);line(x+1,20,x+7.6,20,'#557447',.7);rect(x+3,14,2.5,1.4,'#364f34');}
  line(-10,25,10,25,light,1);line(0,24,0,29,ink,.8);for(const x of [-10,8])rect(x,26,2,2,'#a99d69');
  for(const y of [-12,-4,7,17]){line(-14,y,-11,y,ink,.8);line(11,y,14,y,ink,.8);}
  line(11,2,13,28,'#c0c9a0',.6);
 }else{
  poly([[-12,-28],[12,-28],[16,-20],[16,22],[12,28],[-12,28],[-16,22],[-16,-20]],paint);
  poly([[-12,-28],[12,-28],[15,-19],[-15,-19]],'#a9b783');line(-11,-25,11,-25,'#506e42',1.1);
  rect(-16,-19,3,41,'#a0b080');rect(13,-19,3,41,'#4c6b40');
  rect(-10,12,20,12,'#3c5636');for(let y=13;y<24;y+=1.7)line(-9,y,9,y,'#9dad7e',.7);line(0,12,0,24,ink,.8);
  for(const x of [-11,7]){rect(x,25,4,7,'#526d43');line(x+1,26,x+1,31,'#aab88b',.7);}
  oval(0,-4,13,14,ink);oval(-.3,-5,12.3,13.2,cast);line(-9,-12,-5,-15,'#d0d6a8',.9);
  oval(-5,-8,4,4.4,'#6e8857');oval(5,-1,3.6,4,'#7d9863');rect(-7,-12,4,1.4,'#294b41');rect(3,-5,3.4,1.4,'#294b41');line(-7,-7,-3,-7,light,.7);line(3,0,7,0,light,.6);
  poly([[-4,-14],[4,-14],[4,-6],[-4,-6]],'#718953');rect(-1.7,-37,3.4,27,paint);rect(-2.5,-30,5,6,'#7f9561');line(-.8,-36,-.8,-11,'#d0d7a8',.7);rect(-1.7,-38,3.4,1.6,'#1e3527');
  line(-10,2,-13,29,ink,.7);line(-10.3,2,-13.3,29,'#b5bd91',.35);
  rect(-15,7,3,11,'#819465');rect(12,6,3,12,'#728857');
 }
 for(let i=0;i<12;i++){const x=-12+(i*7)%24,y=10+(i*3)%17;line(x,y,x+2,y+.5,'#c7b58a',.5);}
 for(const x of [-12,10]){rect(x,-24,2,2,'#dbd1a4');oval(x+1,-22.5,1.1,1,'#5a7147');}
 ctx.restore();
}
if(typeof drawAfghanUnit==='function'){
 const afghanTopdownPrevious=drawAfghanUnit;
 drawAfghanUnit=function(ctx,cx,cy,size,unit){
  if(unit.type==='af_su_recon_air')return drawAfghanReconAircraft(ctx,cx,cy,size,unit.id===-999?'up':unit.facing||'up');
  if(unit.type==='af_su_mortar')return drawAfghanSupportMortar(ctx,cx,cy,size,unit.id===-999?'up':unit.facing||'up');
  if(unit.type==='af_su_d30')return drawSovietD30(ctx,cx,cy,size,unit.id===-999?'up':unit.facing||'up');
  if(unit.type==='af_mj_dshk')return drawAfghanDetailedDshk(ctx,cx,cy,size,unit.id===-999?'up':unit.facing||'up');
  if(unit.category==='infantry'&&unit.type.startsWith('af_su_'))return drawAfghanSovietFieldInfantry(ctx,cx,cy,size,unit.type);
  if(unit.category==='infantry'&&unit.type.startsWith('af_'))return drawAfghanInfantryRefined(ctx,cx,cy,size,unit.type);
  if(['af_su_t62','af_su_bmp1'].includes(unit.type))return drawAfghanTopdownArmor(ctx,cx,cy,size,unit.id===-999?'up':unit.facing||'up',unit.type);return afghanTopdownPrevious(ctx,cx,cy,size,unit);
 };
}
function drawAfghanInfantryRefined(ctx,cx,cy,size,type){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);const sov=type.startsWith('af_su_'),heavy=type==='af_su_heavy',mountain=type==='af_su_mountain',sniper=type==='af_mj_sniper',rpg=type==='af_mj_rpg',stinger=type==='af_mj_stinger',grenadier=type==='af_su_grenadiers',antiTank=type==='af_su_at_team';
 const ink='#293e2d',base=sov?'#849369':'#b1a47d',light=sov?'#bbc69a':'#dbcea4';
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 oval(0,23,19,4,'#11281d66');if(mountain){rect(-10,-12,20,23,'#5e7650');rect(-11,-16,22,6,'#a2af84');line(-7,-16,-7,-10,ink,1);line(7,-16,7,-10,ink,1);}
 for(const x of [-5,2]){rect(x,8,3.8,14,sov?'#697e51':'#8b8866');rect(x-1,19,5,4,'#344632');line(x+1,10,x+1,18,light,.6);}
 rect(-7,-9,14,20,base);line(-6,-8,-6,10,light,.7);line(0,-6,0,10,'#697854',.6);
 if(heavy){rect(-6,-8,12,16,'#647a50');line(-5,-6,5,-6,light,.6);rect(-5,-2,4,7,'#97a574');rect(1,-2,4,7,'#97a574');}
 else{line(-5,-8,4,8,'#68704b',2.4);line(-5,-8,4,8,light,.55);rect(-6,2,4,5,'#92996b');rect(2,2,4,5,'#92996b');}
 line(-7,-6,-10,4,base,3);line(-10,4,-4,7,base,3);line(7,-6,10,4,base,3);line(10,4,5,7,base,3);oval(-4,7,1.7,1.7,'#c5ae86');oval(5,7,1.7,1.7,'#c5ae86');rect(-7,8,14,2,'#5b5739');rect(-1.5,8,3,2,'#c6be8d');
 oval(0,-15,4.5,5.5,'#c5ac82');line(-2.8,-15,-1,-15,ink,.55);line(1,-15,2.8,-15,ink,.55);line(0,-14,-.5,-12,'#877b54',.6);
 if(!sov){oval(0,-11.8,3.3,2.7,'#5c5c3e');rect(-5,-23,10,5,'#a49772');oval(0,-19.5,6.2,2,'#7d7f59');line(-4,-22,4,-22,'#d2c19a',.6);line(-7,-9,0,-6,'#d3c69d',2);line(0,-6,6,-9,'#d3c69d',2);}
 else if(heavy||grenadier||antiTank){oval(0,-20,6,4.5,'#637c50');line(-5,-18,5,-18,light,.8);line(-4,-24,0,-25,light,.6);}
 else{rect(-4.5,-24,9,5,base);oval(0,-19,6,1.7,'#5d7549');if(mountain){line(4,-24,8,-29,ink,1.1);line(13,8,15,25,'#bac5a0',1.4);}}
 ctx.save();ctx.translate(0,3);ctx.rotate(-.45);if(grenadier){line(0,1,-9,20,ink,2);line(0,1,10,20,ink,2);rect(-7,-4,13,8,'#687f4e');rect(4,-2,14,3,ink);rect(17,-3,3,5,'#3c5435');oval(-7,3,5,5,'#536d43');line(-5,-3,3,-3,light,.7);}
 else if(antiTank){line(-1,4,-9,20,ink,2);line(-1,4,11,20,ink,2);rect(-15,-5,31,7,'#68814c');rect(-16,-6,3,9,ink);rect(14,-6,4,9,ink);rect(0,2,4,8,ink);rect(-3,-9,8,3,'#31594d');line(-11,-4,11,-4,light,.7);}
 else if(type==='af_mj_engineer'){rect(-13,-2,25,3,'#8d704a');rect(8,-7,8,11,'#526653');line(-10,-5,12,9,'#3a4c39',2);oval(-9,6,5,3,'#73764e');rect(-15,10,9,7,'#5e6847');}
 else if(type==='af_mj_at_rifle'){rect(-16,-1,19,4,'#947147');rect(-4,-4,35,3,ink);rect(29,-5,6,5,'#4b5a45');line(19,-1,15,12,ink,1.5);line(19,-1,25,12,ink,1.5);rect(-3,1,5,8,'#516046');line(4,-3,27,-3,light,.7);}
 else if(stinger){rect(-15,-5,31,6,'#5b7548');rect(-16,-6,3,8,ink);rect(13,-6,4,8,ink);rect(-2,1,5,7,ink);rect(3,-8,5,2,'#334e34');line(-11,-4,10,-4,light,.7);}
 else if(rpg){rect(-14,-2,27,4,'#6f8052');ctx.fillStyle='#435d3b';ctx.beginPath();ctx.moveTo(13,-4);ctx.lineTo(22,0);ctx.lineTo(13,4);ctx.closePath();ctx.fill();rect(-15,-3,2,6,'#b3a073');rect(-2,2,3,5,ink);}
 else{rect(-12,-1,15,4,'#907148');rect(-6,-3,sniper?28:24,2,ink);rect(0,3,3,7,'#4e653b');if(sniper){rect(-1,-6,9,2.5,ink);line(1,-4,1,-2,light,.7);}}
 ctx.restore();ctx.restore();
}

// Period-inspired Soviet field kit, drawn directly at game/encyclopedia scale.
function drawAfghanSovietFieldInfantry(ctx,cx,cy,size,type){
 const year=typeof getAfghanMissionYear==='function'?getAfghanMissionYear():1982,late=year>=1985,heavy=type==='af_su_heavy',mountain=type==='af_su_mountain',ags=type==='af_su_grenadiers',at=type==='af_su_at_team';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);
 const ink='#34382a',cloth=late?'#a7976c':'#8e9168',shade=late?'#786f50':'#6c7550',edge='#d1c197',skin='#bca17b',web='#786744';
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 oval(0,24,21,4,'#12201655');
 if(mountain){box(-11,-15,22,27,'#5f6547');box(-12,-16,24,5,'#9a9370');for(const x of [-9,7]){box(x,-17,2,26,web);line(x,-14,x,7,edge,.5);}line(12,-10,15,21,'#888d7b',1.7);line(12,20,17,18,'#454f3c',2);}
 for(const x of [-6,2]){box(x,8,4.5,13,shade);line(x+1,11,x+1,18,cloth,1);box(x-.5,18,5.5,5,'#363d31');box(x-1,22,7,2,'#242e28');line(x,19,x+4,19,'#8c8765',.5);}
 // Straight rectangular torso with sewn pockets, subdued shoulder straps and belt.
 box(-8,-10,16,21,shade);box(-7,-10,14,20,cloth);line(0,-6,0,9,shade,.7);
 for(const x of [-7,2]){box(x,-7,5,5,shade);line(x,-7,x+5,-7,edge,.6);box(x,-9,5,1.5,shade);}
 if(late)for(const x of [-7,2]){box(x,3,5,6,shade);line(x,3,x+5,3,edge,.6);}
 if(heavy&&year>=1980){box(-7,-8,14,17,'#707b54');line(-6,-7,6,-7,'#a2a67d',.7);for(const y of [-3,2,6])line(-5,y,5,y,'#525e40',.8);for(const x of [-5,2]){box(x,-1,3,7,'#8a9167');line(x,-1,x+3,-1,edge,.5);}line(-7,7,7,7,'#4e5d41',1);}
 else{for(const x of [-5,4])line(x,-10,x,7,web,2);line(-5,-9,5,6,web,1.8);}
 box(-8,8,16,2.5,web);box(-1,8,3,2.5,'#b2a675');box(-10,6,3,6,'#787550');oval(10,10,2.4,4,'#5f6c47');
 // Two bent arms, each ending at one hand gripping the weapon.
 line(-8,-7,-11,1,cloth,4);line(-11,1,-5,6,cloth,3.6);line(8,-7,11,1,cloth,4);line(11,1,5,6,cloth,3.6);line(-10,0,-6,4,edge,.5);line(10,0,6,4,edge,.5);oval(-5,6,1.8,1.6,skin);oval(5,6,1.8,1.6,skin);
 oval(0,-16,4.7,5.6,skin);oval(-4.6,-16,1,1.8,skin);oval(4.6,-16,1,1.8,skin);line(-2.8,-16,-1,-16,ink,.6);line(1,-16,2.8,-16,ink,.6);line(0,-15,-.5,-13,'#8e795d',.6);line(-1.4,-12,1.5,-12,'#785f48',.5);
 if(mountain){oval(0,-21,8,2,'#777c54');oval(0,-23,5,3,'#a39c71');line(-4,-24,4,-24,edge,.6);line(-5,-20,-3,-12,web,.5);line(5,-20,3,-12,web,.5);}
 else{oval(0,-22,6.4,4.7,'#59694a');oval(-1,-23,5.2,3.5,'#89936a');box(-6.7,-20,13.4,1.6,'#4b5d42');line(-4,-19,-3,-12,web,.7);line(4,-19,3,-12,web,.7);line(-4,-24,-1,-25,'#b8b88d',.7);}
 ctx.save();ctx.translate(0,5);ctx.rotate(-.3);
 if(ags){
  for(const [x,y]of [[-14,19],[15,19],[2,-9]]){line(1,5,x,y,ink,2.3);line(1,5,x+.5,y,'#83906b',.5);}box(-6,-4,13,10,'#5e6d4b');box(-5,-3,10,7,'#7b8861');box(6,-2,13,3,'#303c30');box(17,-3,3,5,'#4d5f42');oval(-9,3,5.5,5.5,'#4b5b40');oval(-9,3,4,4,'#7d8761');line(-9,0,-6,0,edge,.6);box(-4,-7,6,2,'#27392b');line(-1,-5,-1,-8,ink,1);box(9,12,8,6,'#6b7250');line(10,13,16,13,edge,.6);
 }else if(at){for(const x of [-10,11])line(0,5,x,20,ink,2);box(-17,-5,34,7,'#66754e');oval(-17,-1.5,2,4,'#303d2e');oval(17,-1.5,2,4,'#303d2e');line(-13,-4,12,-4,edge,.7);box(-1,2,4,6,'#3e4b35');box(-4,-9,9,3,'#344d43');line(0,-6,0,-3,ink,1.3);}
 else{
  // Wood/polymer furniture, receiver cover, curved magazine and muzzle brake.
  box(-16,0,8,3,'#917045');box(-8,-2,13,4,'#343c30');box(4,-1,9,3,'#9b7145');line(13,0,24,0,ink,1.8);box(23,-1.2,4,2.4,'#414a36');line(17,0,17,-3,ink,1);line(4,-2,4,-4,ink,1);line(-5,-2,2,-2,'#a4a58a',.6);line(-1,2,-3,7,ink,2);ctx.beginPath();ctx.moveTo(3,2);ctx.quadraticCurveTo(6,8,2,12);ctx.lineTo(-1,11);ctx.quadraticCurveTo(2,7,0,2);ctx.closePath();ctx.fillStyle='#976e42';ctx.fill();line(1,4,3,8,'#b49460',.6);
 }
 ctx.restore();ctx.restore();
}
