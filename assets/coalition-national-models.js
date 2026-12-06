// Every mixed-army unit uses the same finishing pass in battle and encyclopedia.
function isGeneralArmyModel(type){
 if(!UNITS[type]||typeof getPurchaseArmyGroup!=='function')return false;
 if(!['headquarters','defense','multiplayer'].includes(gameMode))return false;
 const d=UNITS[type];return (d.category==='infantry'||!!d.country||type==='tank_destroyer')&&!type.startsWith('af_')&&!['usa','ussr'].includes(d.country)&&getPurchaseArmyGroup(type)==='general';
}
function drawGeneralArmyModel(ctx,cx,cy,size,facing,unit){
 const type=unit.type,d=UNITS[type];
 if(d.category==='infantry'&&type!=='wp_ro_guard')return drawMixedArmyInfantry(ctx,cx,cy,size,facing,type);
 if(d.category==='artillery')return drawUpgradedArtillery(ctx,cx,cy,size,facing,unit);
 if(typeof COLD_WAR_AIR_DEFENSE!=='undefined'&&COLD_WAR_AIR_DEFENSE[type])drawColdWarAirDefense(ctx,cx,cy,size,facing,type);
 else if(type==='tank_destroyer')drawTankDestroyer(ctx,cx,cy,size,getUnitModelPalette(unit),'nato',facing,unit.tankDestroyerEntrenched);
 else if(typeof COALITION_AIRCRAFT!=='undefined'&&COALITION_AIRCRAFT[type])drawCoalitionAircraft(ctx,cx,cy,size,facing,type);
 else if(typeof AUXILIARY_UNITS!=='undefined'&&AUXILIARY_UNITS[type])drawAuxiliaryUnit(ctx,cx,cy,size,facing,type);
 else if(typeof WARSAW_ADDED_UNITS!=='undefined'&&WARSAW_ADDED_UNITS[type])drawWarsawAddedUnit(ctx,cx,cy,size,facing,type);
 else if(typeof NATO_COALITION_UNITS!=='undefined'&&NATO_COALITION_UNITS[type])drawNatoCoalitionUnit(ctx,cx,cy,size,facing,type);
 else if(typeof SKIRMISH_INFANTRY_UNITS!=='undefined'&&SKIRMISH_INFANTRY_UNITS[type])drawExpandedInfantry(ctx,cx,cy,size,facing,type);
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const line=(x,y,a,b,c,w=.6)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 if(d.category==='tank'){
  // Roof welds, stowage straps, periscopes and paired towing eyes.
  ctx.fillStyle='#31473a';for(const x of [-9,5]){ctx.fillRect(x,12,5,7);line(x,15,x+5,15,'#b9b78e',1);ctx.fillRect(x,-15,4,2);line(x,-15,x+3,-15,'#a3c4ba',.8);}
  for(let y=-12;y<18;y+=6){line(-12,y,-10,y,'#b6bf9b');line(10,y,12,y,'#b6bf9b');}
  line(11,8,15,30,'#233c30',.8);line(-7,19,7,19,'#afb993');
 }else if(d.category==='air'){
  line(0,-22,0,-15,'#c8d4c4');for(const x of [-10,10]){line(x,-1,x,12,'#718d83');line(x-3,7,x+3,7,'#a2b4a6');}
  ctx.fillStyle='#d0cc9b';ctx.fillRect(-1,14,2,2);line(-3,18,3,18,'#465b54',1);
 }
 ctx.restore();
}
function drawMixedArmyInfantry(ctx,cx,cy,size,facing,type){
 const d=UNITS[type],country=d.country||(type==='rok_sf'?'south_korea':/czech/.test(type)?'czechoslovakia':'poland'),medic=/medic/.test(type),recon=/recon|scout/.test(type),at=/(_at|panzer)/.test(type),mg=/mag|team/.test(type),mountain=/mountain|alpini/.test(type),special=/sas|commando|special|para|rok_sf/.test(type),engineer=/engineer/.test(type);
 const colors={west_germany:['#69745c','#a8b29a'],east_germany:['#72715a','#b1b399'],uk:['#59634a','#a7aa81'],france:['#637655','#b1ba8d'],poland:['#667b54','#b7be91'],romania:['#73774f','#bcb68a'],hungary:['#667050','#b0b48a'],czechoslovakia:['#68745a','#b0b99c'],italy:['#65775b','#bbc3a2'],belgium:['#65705b','#afb99a']};
 const [base,light]=colors[country]||colors.poland,ink='#26382e';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);if(facing==='down')ctx.rotate(Math.PI);else if(facing==='left')ctx.rotate(-.12);else if(facing==='right')ctx.rotate(.12);
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
 const flags={poland:['#e0ddc5','#a34d46'],hungary:['#a75349','#d8dac2','#62805a'],romania:['#496c91','#c7ae58','#a65245'],france:['#536b91','#dedec8','#a65b4e'],west_germany:['#28352e','#a45344','#c1aa5e'],east_germany:['#28352e','#a45344','#c1aa5e'],italy:['#618562','#dedec8','#a65b4e'],belgium:['#28352e','#c4b05f','#a45344'],uk:['#455e7c','#dbdac6','#a75c53'],czechoslovakia:['#dfdec4','#a45248','#526c91']};
 function soldier(x,y,k,lead){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  oval(0,22,10,3,'#0005');box(-8,-9,16,25,ink);box(-7,-8,14,23,base);box(-10,-6,3,13,base);box(7,-6,3,13,base);
  box(-6,14,5,15,base);box(1,14,5,15,base);box(-7,26,6,4,ink);box(1,26,6,4,ink);line(-5,16,-5,24,light,.7);line(2,16,2,24,light,.7);
  // Rectangular tunic, two sleeves and two visible hands.
  box(-9,5,3,4,'#c0ad87');box(6,5,3,4,'#c0ad87');line(-5,-7,-3,11,'#b4aa80',1.5);line(5,-7,3,11,'#b4aa80',1.5);
  box(-7,10,14,2,'#4e4b36');for(const px of [-6,2]){box(px,4,4,5,'#8c9470');line(px,5,px+4,5,light,.6);}
  if(country==='east_germany')for(let row=-6;row<8;row+=4)for(let col=-4;col<6;col+=4)line(col,row,col+.3,row+2,'#454e3b',.5);
  if(['uk','france','canada','south_korea'].includes(country))for(const [x,y]of [[-5,-5],[2,-2],[-4,5],[3,8]]){line(x,y,x+3,y+2,'#3e513b',1.5);line(x+1,y+2,x+3,y+3,'#928d5f',.8);}
  oval(0,-15,4.5,5.8,'#c0ad87');line(-2,-14,-1,-14,ink,.6);line(1,-14,2,-14,ink,.6);line(-1,-11,1,-11,'#75664d',.6);
  const headgear=special?(country==='uk'?'#ab9d7b':country==='france'?'#765342':'#4c5e43'):base;
  oval(0,-19,6,4,headgear);line(-6,-17,6,-17,light,.8);line(-4,-16,-2,-10,'#6d7151',.6);line(4,-16,2,-10,'#6d7151',.6);box(-2,-21,2,2,'#bdb68b');
  if(mountain){line(-4,-20,-8,-29,'#263e2c',2);box(-11,-6,3,14,'#637251');box(-8,-10,16,3,'#929675');}
  const flag=flags[country]||flags.poland;if(country==='south_korea'){box(-7,-5,4,3,'#dcdcc7');oval(-5,-4,1,1,'#b36051');box(-6,-4,2,1,'#547a99');}else if(country==='canada'){box(-7,-5,4,3,'#dddcc6');box(-7,-5,1,3,'#a35449');box(-4,-5,1,3,'#a35449');box(-5.5,-4,1,1,'#a35449');}else flag.forEach((c,i)=>box(-7,-5+i,3,1,c));
  if(engineer&&lead){box(6,11,9,7,'#868565');line(-9,14,-9,-18,'#9a825b',2);box(-12,-22,6,6,'#6b7d68');}
  else if(medic&&lead){box(6,10,9,8,'#b4b29a');box(9,11,2,6,'#d8d6b7');box(7,13,6,2,'#d8d6b7');}
  else if(recon&&lead){box(-5,-5,10,4,ink);oval(-3,-3,2,2,'#96b4a8');oval(3,-3,2,2,'#96b4a8');line(9,5,10,-15,ink,.6);}
  else if((at||type.includes('milan'))&&lead){if(type.includes('milan')){line(7,7,-2,24,ink,2);line(7,7,17,24,ink,2);box(3,-21,8,29,ink);box(4,-20,6,26,base);box(12,-8,4,6,'#547d75');}else{line(8,17,8,-32,ink,5);line(7,12,7,-27,'#9aaa77',2);oval(8,-30,3,6,'#89966a');}}
  else{line(9,14,7,-24,ink,2);box(7,6,4,8,'#88704b');box(5,-7,4,6,'#88704b');line(7,-22,7,-27,'#526255',1);}
  ctx.restore();}
 oval(0,9,25,23,'#07181033');soldier(-11,0,.85,true);soldier(12,6,.78,false);
 if(mg){box(-4,-5,8,15,base);line(0,5,-9,25,ink,2);line(0,5,9,25,ink,2);line(0,-4,0,-33,ink,3);line(-1,-31,-1,-7,light,.6);box(5,2,7,6,'#8c8255');}
 ctx.restore();
}
// 국가별 편성 모델과 폴란드의 저가 병력 편성. 수치는 게임용이다.
function updateNationalFormation(type,changes){
 Object.assign(UNITS[type],changes);
 if(WARSAW_ADDED_UNITS[type])Object.assign(WARSAW_ADDED_UNITS[type],changes);
 if(AUXILIARY_UNITS[type])Object.assign(AUXILIARY_UNITS[type],changes);
 const candidate=COALITION_EXPANSION_CANDIDATES.find(c=>c.id===type);if(candidate)Object.assign(candidate,changes);
 if(changes.name)FACTION_UNIT_NAMES.soviet[type]=changes.name;
}
updateNationalFormation('wp_pl_mech',{name:'폴란드 SKOT 기계화보병대',category:'tank',cost:120,hp:130,atk:50,move:4,visSize:24,role:'저가 차량화 편성 · 보병 탑승 모델',atkNote:'차량에 탑승한 보병을 포함한 단일 부대 · 별도 승하차 없음'});
updateNationalFormation('wp_pl_t72',{cost:265,hp:285,atk:115});
updateNationalFormation('aux_pl_at',{cost:90,hp:90,atk:28});
updateNationalFormation('aux_pl_skot',{cost:115,hp:140,atk:40});
updateNationalFormation('aux_pl_2s1',{cost:180,hp:110,atk:78});
const polishMobilizedRifle={name:'폴란드 동원소총중대',country:'poland',category:'infantry',cost:55,hp:95,atk:40,move:3,range:2,minRange:1,visSize:18,sym:'PL',role:'저가 동원 보병 · 물량 보충',atkNote:'저렴한 가격 · 정예 보병보다 낮은 능력치'};
UNITS.wp_pl_rifle={...polishMobilizedRifle};WARSAW_ADDED_UNITS.wp_pl_rifle=polishMobilizedRifle;FACTION_UNIT_NAMES.soviet.wp_pl_rifle=polishMobilizedRifle.name;
COALITION_EXPANSION_CANDIDATES.push({id:'wp_pl_rifle',...polishMobilizedRifle,coalition:'soviet',status:'available'});
const nationalBuyPanel=document.querySelector('.buy-section');
const rifleButton=document.createElement('button');rifleButton.className='buy-btn soviet-only';rifleButton.dataset.unitType='wp_pl_rifle';rifleButton.style.display='none';rifleButton.innerHTML='<span class="unit-name">폴란드 동원소총중대</span><span class="cost">55G</span>';rifleButton.onclick=()=>buyUnit('wp_pl_rifle');(nationalBuyPanel.querySelector('.buy-category[data-category="infantry"]')||nationalBuyPanel).appendChild(rifleButton);
const mechButton=nationalBuyPanel.querySelector('[data-unit-type="wp_pl_mech"]');if(mechButton)(nationalBuyPanel.querySelector('.buy-category[data-category="tank"]')||nationalBuyPanel).appendChild(mechButton);
const originalNationalDraw=drawWarsawAddedUnit;
drawWarsawAddedUnit=function(ctx,cx,cy,size,facing,type){
 if(!['wp_pl_mech','wp_pl_rifle','wp_ro_guard','wp_hu_capital'].includes(type)){
  originalNationalDraw(ctx,cx,cy,size,facing,type);
  if(WARSAW_ADDED_UNITS[type]?.category==='tank')drawWarsawTankFittings(ctx,cx,cy,size,facing,type);
  return;
 }
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);if(facing==='down')ctx.rotate(Math.PI);
 const olive=type==='wp_ro_guard'?'#64734e':type==='wp_hu_capital'?'#66705a':'#607d58',light='#a9b88b',dark='#263b30';
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const ellipse=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
 function flag(x,y){if(type==='wp_ro_guard'){rect(x,y,1.5,3,'#3c5b85');rect(x+1.5,y,1.5,3,'#d9b94d');rect(x+3,y,1.5,3,'#a4493c');}else if(type==='wp_hu_capital'){rect(x,y,5,1,'#ab5548');rect(x,y+1,5,1,'#d8d8be');rect(x,y+2,5,1,'#55714c');}else{rect(x,y,5,1.5,'#d9dfc4');rect(x,y+1.5,5,1.5,'#ab493e');}}
 function soldier(x,y,scale=1,mounted=false){
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  if(!mounted){line(-3,9,-4,21,dark,4);line(3,9,4,21,dark,4);rect(-6,19,5,3,'#242b25');rect(1,19,5,3,'#242b25');}
  rect(-7,-5,14,17,dark);rect(-6,-5,12,16,olive);rect(-5,-4,2,11,light);line(4,-4,3,9,'#b4aa77',1.3);rect(-6,8,12,2,'#8f8056');
  for(const x of [-5,2]){rect(x,3,3,4,'#919c72');line(x,4,x+3,4,dark,.6);line(x+1,5,x+1,6,'#c7c5a0',.5);}
  line(-4,-4,4,8,'#384f38',1.8);line(-4,-4,4,8,'#b2ad7b',.6);
  rect(-1,-3,3,3,'#7d9269');line(-.5,-2,1.5,-2,'#c8d0a6',.5);line(-5,10,5,10,'#afb38a',.5);
  line(-7,-2,-9,8,olive,3.5);line(7,-2,9,6,olive,3.5);ellipse(-9,8,1.8,2,'#bcb08b');ellipse(9,6,1.8,2,'#bcb08b');
  ellipse(0,-10,4.1,5,'#c1b28b');line(-2,-9,-.5,-9,dark,.6);line(1,-9,2.5,-9,dark,.6);line(-1,-6,1,-6,dark,.6);ellipse(0,-14,5.5,3.9,dark);ellipse(-.5,-14.7,4.9,3.1,olive);line(-5,-12,5,-12,light,.8);
  line(-3,-15,0,-16,light,.6);line(-3.8,-11,-2,-6,'#777653',.6);line(3.8,-11,2,-6,'#777653',.6);
  line(9,13,9,-18,'#25302b',2);rect(7,8,3,6,'#8b6e44');rect(8,-4,2,5,'#856d45');line(9,-5,11,-5,dark,1);flag(-2,-2);ctx.restore();
 }
 ellipse(0,6,25,24,'#0004');
 if(type==='wp_pl_mech'){
  drawPolishMountedSKOT(ctx);
 }else{
  const positions=type==='wp_pl_rifle'?[[-12,-3],[12,-3],[-10,15],[10,15]]:[[-12,7],[12,7],[0,-10]];
  for(const [x,y] of positions)soldier(x,y,type==='wp_pl_rifle'?.72:.9);
  if(type==='wp_hu_capital')for(let x=-17;x<18;x+=9){rect(x,26,8,4,'#aaa47c');line(x,26,x+8,26,light,.7);}
 }
 ctx.restore();
};
// 장갑차의 지붕과 측면을 먼저 그리고, 열린 후방 해치 안에 상반신만 표시한다.
function drawPolishMountedSKOT(ctx){
 const ink='#20372b',light='#b4c197';
 // A shallow three-quarter projection exposes the eight wheels and hull thickness.
 const p=(x,z,h=0)=>[x+z*.32,z*.74-h];
 const poly=(points,fill,edge=ink,w=.6)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=w;ctx.stroke();};
 const panel=(points,h,fill,edge=ink,w=.6)=>poly(points.map(([x,z])=>p(x,z,h)),fill,edge,w);
 const line=(a,b,color,w=.6)=>{ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,rx,ry,color)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();};
 const wheel=(x,z,near)=>{const [a,b]=p(x,z,.5);oval(a,b,3.8,5.4,'#16271f');oval(a-.2,b-.3,3,4.5,'#354a34');oval(a+.25,b,1.7,3,'#82946b');oval(a+.25,b,.7,1.3,'#bac39d');for(const d of [-3,-1,1,3])line([a-2.9,b+d],[a-1.5,b+d-.4],'#8c9a76',.55);if(near)line([a+2.1,b-3],[a+2.1,b+3],'#1c3325',.7);};
 oval(1,4,25,25,'#0003');
 for(const z of [-23,-11,11,23])wheel(-17,z,false);
 const roof=[[-9,-31],[9,-31],[14,-23],[14,24],[10,30],[-10,30],[-14,24],[-14,-23]];
 panel(roof,0,'#314d34');
 poly([p(-14,-23,8),p(-14,24,8),p(-10,30,8),p(-10,30,0),p(-14,24,0),p(-14,-23,0)],'#80946b');
 poly([p(14,-23,8),p(14,24,8),p(10,30,8),p(10,30,0),p(14,24,0),p(14,-23,0)],'#344e35');
 poly([p(-9,-31,8),p(9,-31,8),p(14,-23,8),p(14,-23,0),p(9,-31,0),p(-9,-31,0),p(-14,-23,0),p(-14,-23,8)],'#70885e');
 panel(roof,8,'#6e875b');
 // Flush armor seams and restrained camouflage keep the silhouette legible at game size.
 panel([[-10,-14],[-3,-17],[3,-12],[1,-5],[-9,-3]],8.12,'#526c47');
 panel([[5,6],[12,3],[12,17],[7,21],[3,15]],8.12,'#596d46');
 line(p(-12,-22,8.3),p(-12,24,8.3),'#c0caa1',.45);
 line(p(12,-22,8.3),p(12,24,8.3),'#2b442f',.7);
 panel([[-9,-30],[9,-30],[13,-23],[-13,-23]],8.2,'#a8b98b');
 panel([[-13,-22],[-10,-18],[-10,23],[-13,25]],8.2,'#99ad7f');
 panel([[13,-22],[10,-18],[10,23],[13,25]],8.2,'#455f40');
 panel([[-10,-22],[10,-22],[10,-13],[-10,-13]],9,'#899e72');
 for(const x of [-8,2]){panel([[x,-21],[x+6,-21],[x+6,-17],[x,-17]],9.2,'#243e3b');line(p(x+.7,-20.3,9.3),p(x+5,-20.3,9.3),'#b8cdb8',.5);}
 line(p(0,-22,9.3),p(0,-14,9.3),'#c4cda3',.8);
 panel([[-8,-12],[8,-12],[8,-3],[-8,-3]],8.4,'#354f35');
 for(let z=-11;z<-3;z+=1.5)line(p(-7,z,8.7),p(7,z,8.7),'#a7b38b',.6);
 // Short roof weapon mount, not a tank turret.
 const [tx,ty]=p(0,2,9);oval(tx,ty,5.5,3.7,ink);oval(tx,ty-1,4.5,3.2,'#9aaf80');
 panel([[-2,-1],[2,-1],[2,5],[-2,5]],10,'#506c47');line(p(0,1,11),p(0,-15,11),'#243a29',1.8);line(p(-.3,0,11.5),p(-.3,-14,11.5),'#b0bf95',.4);
 for(const x of [-6.1,6.1]){
  panel([[x-4.2,10],[x+4.2,10],[x+4.2,24],[x-4.2,24]],8.6,'#152b21');
  panel([[x-3.4,11],[x+3.4,11],[x+3.4,22],[x-3.4,22]],8.8,'#0d211b');
  const side=x<0?-1:1;poly([p(x+side*4.2,10,9),p(x+side*5.6,10,12),p(x+side*5.6,24,12),p(x+side*4.2,24,9)],'#a0b182');
  const [a,b]=p(x,18,10);
  // Two seated passengers: one torso, two arms, two hands; legs remain inside.
  poly([[a-2.8,b-1],[a+2.8,b-1],[a+3,b+4],[a-3,b+4]],'#82966d');
  line([a-2,b],[a+1.6,b+3],'#beb086',.8);line([a-2.7,b],[a-3.4,b+3.3],'#9eac82',1.6);line([a+2.7,b],[a+3.4,b+3.3],'#9eac82',1.6);
  oval(a-3.4,b+3.3,.85,.75,'#c1ab83');oval(a+3.4,b+3.3,.85,.75,'#c1ab83');
  oval(a,b-2.8,2.1,2.6,'#c6b08a');oval(a,b-5,3.1,2.2,ink);oval(a-.2,b-5.4,2.7,1.8,'#8b9f72');
  line([a-2.5,b-3.9],[a+2.5,b-3.9],light,.5);line([a-1.3,b-2.5],[a-.4,b-2.5],ink,.4);line([a+.5,b-2.5],[a+1.3,b-2.5],ink,.4);
  line(p(x-3.7,24,9),p(x+3.7,24,9),'#c2cba3',.8);
 }
 for(const z of [-23,-11,11,23])wheel(17,z,true);
 // Four distinct axles, with hub bolts rather than a continuous tracked silhouette.
 for(const z of [-23,-11,11,23]){
  const [wx,wy]=p(17,z,.5);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;oval(wx+.25+Math.cos(a)*1.05,wy+Math.sin(a)*1.8,.22,.28,'#d0d4af');}
 }
 // Overhanging wheel guards tie each axle into the hull.
 for(const side of [-1,1]){
  line(p(side*15,-25,5),p(side*15,26,5),'#adb994',1.1);
  for(const z of [-23,-11,11,23])line(p(side*15,z-4,5),p(side*18,z-4,4),'#7f966c',1.3);
  for(const z of [-5,5,22])line(p(side*14,z,7),p(side*14,z,4),'#b9c298',.65);
  panel([[side*11,-26],[side*13,-26],[side*13,-24],[side*11,-24]],8.8,'#e4d6a7');
  panel([[side*10,26],[side*12,26],[side*12,28],[side*10,28]],8.8,'#b05b47');
 }
 panel([[-3,25],[3,25],[3,26.8],[-3,26.8]],8.6,'#e5e5ca');panel([[-3,26.8],[3,26.8],[3,28.5],[-3,28.5]],8.6,'#af5147');
 line(p(-9,29,7),p(9,29,7),'#b7c39a',.9);line(p(-10,30,2),p(10,30,2),ink,1.4);
 // Polish recognition panel and rear split doors; no floating labels over the unit.
 poly([p(14,7,6),p(14,15,6),p(14,15,4.5),p(14,7,4.5)],'#e6e5d5',ink,.25);
 poly([p(14,7,4.5),p(14,15,4.5),p(14,15,3),p(14,7,3)],'#ad413b',ink,.25);
 line(p(0,30,1),p(0,30,7),'#30472f',.65);
 for(const x of [-7,5])line(p(x,30,5),p(x+2,30,5),'#c2c9a4',.7);
 line(p(11,-7,9),p(13,-24,21),'#cfdbb8',.45);const [ax,ay]=p(11,-7,9);oval(ax,ay,1,1,'#304b34');
 for(const [x,z]of [[-12,-15],[12,-15],[-10,24],[10,24]]){const [a,b]=p(x,z,9);oval(a,b,.45,.45,'#c7d1ac');}
}
function drawWarsawTankFittings(ctx,cx,cy,size,facing,type){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);if(facing==='down')ctx.rotate(Math.PI);
 const d=WARSAW_ADDED_UNITS[type],length=d.model==='tr85'?27:23;
 ctx.strokeStyle='#bfca9f';ctx.lineWidth=.55;
 for(const x of [-11,10]){ctx.strokeRect(x,-length+4,2,3);ctx.fillStyle='#d1c18b';ctx.fillRect(x,-length+4,2,1);}
 ctx.strokeStyle='#2b4230';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-12,10);ctx.lineTo(-11,length-1);ctx.lineTo(10,length-1);ctx.stroke();
 ctx.strokeStyle='#b2bf98';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(-12.4,10);ctx.lineTo(-11.4,length-1.4);ctx.lineTo(10,length-1.4);ctx.stroke();
 ctx.fillStyle='#687b52';ctx.fillRect(-8,length-10,16,3);ctx.strokeStyle='#c4c49a';ctx.strokeRect(-8,length-10,16,3);
 for(const x of [-5,5]){ctx.fillStyle='#334b34';ctx.fillRect(x,length-10,1,3);}
 ctx.strokeStyle='#b8c6a0';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(-7,-5);ctx.lineTo(-5,-7);ctx.lineTo(2,-7);ctx.moveTo(-7,5);ctx.lineTo(1,6);ctx.stroke();
 ctx.fillStyle='#b8c5a1';for(const [x,y]of [[-12,-10],[12,-10],[-12,8],[12,8]])ctx.fillRect(x,y,.8,.8);
 ctx.restore();
}
const nationalPolishAI=chooseAIProduction;
chooseAIProduction=function(){
 if(['headquarters','defense'].includes(gameMode)&&getFactionKeyForOwner('enemy')==='soviet'&&turnNum%3===1){
  const force=getEnemyUnits().filter(u=>u.category!=='structure');
  if(force.length<18)for(const [type,cap] of [['wp_pl_rifle',3],['wp_pl_mech',2],['wp_pl_t72',2]])if(force.filter(u=>u.type===type).length<cap&&gold.enemy>=getUnitPurchaseCost(type,'enemy'))return type;
 }
 return nationalPolishAI();
};

// Use the same remodel in battle and the encyclopedia; NATO variants retain their own models.
const armorPreviousAPC=drawArmoredPersonnelCarrier;
drawArmoredPersonnelCarrier=function(ctx,x,y,s,fc,faction,facing,cargo){
 if(!['soviet','ussr'].includes(faction))return armorPreviousAPC(ctx,x,y,s,fc,faction,facing,cargo);
 drawSovietArmorRemodel(ctx,x,y,s,'btr80',facing);
 if(cargo>0){ctx.save();ctx.fillStyle='#b7c990';ctx.beginPath();ctx.arc(x+s*.7,y+s*.6,4,0,Math.PI*2);ctx.fill();ctx.restore();}
};
const armorPreviousDestroyer=drawTankDestroyer;
drawTankDestroyer=function(ctx,x,y,s,fc,faction,facing,entrenched){
 if(faction==='nato')return armorPreviousDestroyer(ctx,x,y,s,fc,faction,facing,entrenched);
 drawSovietArmorRemodel(ctx,x,y,s,'asu85',facing,{entrenched});
 ctx.save();ctx.translate(x,y);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);drawTankDestroyerDirectionAndFlanks(ctx,s*.95);ctx.restore();
};
drawBRM1K=function(ctx,x,y,s,fc,facing){drawSovietArmorRemodel(ctx,x,y,s,'brm1k',facing);};
const armorPreviousBMP2=drawBMP2Guards;
drawBMP2Guards=function(ctx,x,y,s,fc,facing,label='BMP-2',marking='soviet'){
 if(marking!=='soviet')return armorPreviousBMP2(ctx,x,y,s,fc,facing,label,marking);
 drawSovietArmorRemodel(ctx,x,y,s,label==='BMP-1'?'bmp1':'bmp2',facing);
};
