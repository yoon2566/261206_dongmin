// Additional Cold War infantry: game-balanced formations, available in coalition skirmishes.
const NATO_INFANTRY_ADDITIONS={
 nato_de_paratroopers:{name:'서독 공수보병 분대',country:'west_germany',category:'infantry',cost:145,hp:115,atk:65,move:4,range:2,minRange:1,visSize:19,sym:'FJ',role:'경량 기동보병 · 이동4',description:'G3 소총과 경량 군장을 갖춘 서독 공수보병. 일반 소총분대보다 빠르지만 체력이 낮습니다. 전장의 빈칸 어디에나 강하할 수 있습니다. 강하한 턴에는 이동할 수 없지만 공격은 할 수 있습니다.'},
 nato_uk_milan:{name:'영국 MILAN 대전차반',country:'uk',category:'infantry',cost:155,hp:85,atk:20,move:2,range:3,minRange:2,visSize:20,sym:'MILAN',role:'전차 상대 공격145 · 사거리2~3',description:'삼각대 발사기·조준기·예비 미사일을 운용하는 영국 대전차반. 전차 공격145, 기타 지상 공격20. 인접한 적은 공격할 수 없으며 보병의 호위가 필요합니다.'},
 nato_ca_mechanized:{name:'캐나다 기계화보병 분대',country:'canada',category:'infantry',cost:125,hp:140,atk:55,move:3,range:2,minRange:1,visSize:19,sym:'CA',role:'아군 차량 인접 시 공격+10 · 방어+10',description:'C1 계열 소총과 분대 화기를 갖춘 캐나다 기계화보병. 살아 있는 아군 전차·차량이 인접 1칸에 있으면 공격과 방어가 각각10 증가합니다. 장갑차에 탑승할 수 있지만 이 보병 자체가 수송차량은 아닙니다.'}
};
for(const [type,d] of Object.entries(NATO_INFANTRY_ADDITIONS)){
 UNITS[type]={...d,atkNote:d.role};FACTION_UNIT_NAMES.nato[type]=d.name;
 COALITION_EXPANSION_CANDIDATES.push({id:type,...d,coalition:'nato',status:'available'});
 const button=document.createElement('button');button.type='button';button.className='buy-btn nato-only';button.dataset.unitType=type;button.style.display='none';
 button.innerHTML='<span><span class="unit-name">'+d.name+'</span><span class="tag">'+d.role+'</span></span><span class="cost">'+d.cost+'G</span>';button.addEventListener('click',()=>buyUnit(type));
 const panel=document.querySelector('.buy-section');if(panel)(panel.querySelector('.buy-category[data-category="infantry"]')||panel).appendChild(button);
}
const infantryExpansionAvailability=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,faction){return NATO_INFANTRY_ADDITIONS[type]?['headquarters','defense','multiplayer'].includes(gameMode)&&faction==='nato':infantryExpansionAvailability(type,faction);};
const infantryExpansionBuy=buyUnit;
buyUnit=function(type){if(NATO_INFANTRY_ADDITIONS[type]&&!isUnitTypeAvailableToFaction(type,playerFaction))return;return infantryExpansionBuy(type);};
function hasCanadianVehicleSupport(unit,x=unit?.x,y=unit?.y){
 return unit?.type==='nato_ca_mechanized'&&units.some(a=>a.id!==unit.id&&a.owner===unit.owner&&a.hp>0&&!a.transportId&&a.category==='tank'&&Math.max(Math.abs(a.x-x),Math.abs(a.y-y))<=1);
}
const infantryExpansionAttack=getEffectiveAtk;
getEffectiveAtk=function(a,d){const value=infantryExpansionAttack(a,d);if(value<=0)return value;return value+((a.type==='nato_uk_milan'&&d.category==='tank'?125:0)+(hasCanadianVehicleSupport(a)?10:0))*getUnitDifficultyMultiplier(a);};
const infantryExpansionDefense=getTileDefenseBonus;
getTileDefenseBonus=function(u,x,y){return infantryExpansionDefense(u,x,y)+(hasCanadianVehicleSupport(u,x,y)?10:0);};
const infantryExpansionAI=chooseAIProduction;
chooseAIProduction=function(){
 if(['headquarters','defense'].includes(gameMode)&&getFactionKeyForOwner('enemy')==='nato'){
  const force=getEnemyUnits(),playerArmor=getPlayerUnits().some(u=>u.category==='tank');
  const candidates=playerArmor?['nato_uk_milan','nato_ca_mechanized','nato_de_paratroopers']:['nato_de_paratroopers','nato_ca_mechanized'];
  if(turnNum%3===1){const candidate=candidates.find(t=>gold.enemy>=getUnitPurchaseCost(t,'enemy')&&!force.some(u=>u.type===t));if(candidate)return candidate;}
 }
 return infantryExpansionAI();
};
function drawNatoInfantryAddition(ctx,cx,cy,size,facing,type){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/23,size/23);if(facing==='down')ctx.rotate(Math.PI);
 const german=type==='nato_de_paratroopers',milan=type==='nato_uk_milan',base=german?'#6f795b':milan?'#788465':'#6b8067',light='#b6bd96',dark='#263a30';
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
 function soldier(x,y,gun=true){
  ctx.save();ctx.translate(x,y);oval(1,16,7,3,'#0005');
  rect(-4,7,3.5,10,dark);rect(.5,7,3.5,10,dark);rect(-4,9,3.5,4,base);rect(.5,9,3.5,4,base);rect(-5,16,4.5,2,'#1b2924');rect(.5,16,4.5,2,'#1b2924');
  rect(-6,-5,12,14,dark);rect(-5.3,-4.5,10.6,13,base);rect(-4,-3,1.2,10,light);rect(2.8,-3,1.2,10,light);
  for(const x of [-4,1]){rect(x,0,3,3,'#939c75');line(x,.5,x+3,.5,light,.4);rect(x,5,3,3,'#7d895f');}line(-5,4,5,4,dark,1);
  // Exactly two arms and two hands, contained inside the soldier's silhouette.
  line(-5,-3,-8,3,base,3);line(-8,3,-2,6,base,2.6);oval(-2,6,1.3,1.2,'#c1aa86');
  line(5,-3,8,0,base,3);line(8,0,5,4,base,2.6);oval(5,4,1.3,1.2,'#c1aa86');
  oval(0,-8,3.3,4,'#c3b18e');line(-2,-8,-.6,-8,'#514a35',.5);line(1,-8,2.3,-8,'#514a35',.5);line(-1,-5.8,1,-5.8,'#7a684d',.5);
  oval(0,-11,4.8,3.1,dark);oval(-.4,-11.6,4.2,2.5,base);line(-4,-10,4,-10,light,.7);
  if(german){rect(-2.5,-12.5,1.7,1,'#c5c9a4');rect(-4.8,-2,1.4,1,'#292e24');rect(-4.8,-1,1.4,1,'#ab5545');rect(-4.8,0,1.4,1,'#c8b35d');}
  else if(!milan){rect(-5,-2,2,3,'#b6b59b');rect(-4.5,-1.8,1,2.4,'#9e4a3f');}
  else{rect(-5,-2,2,2,'#384f68');line(-5,-2,-3,0,'#d4ceae',.5);}
  if(gun){line(-4,8,8,-7,dark,2);line(5,-4,10,-11,'#a5ac9a',1);line(-3,7,-5,10,'#877651',2);rect(0,3,2,4,'#384f3b');}
  ctx.restore();
 }
 if(milan){
  soldier(-13,3,false);soldier(14,12,false);oval(0,7,12,5,'#0005');line(0,0,-10,16,dark,2);line(0,0,10,16,dark,2);line(0,0,0,21,light,1.5);
  rect(-4,-22,8,27,dark);rect(-3,-21,6,24,'#9ca781');rect(-4,-23,8,3,'#273d32');oval(0,-22,2.5,1.3,'#172a20');rect(5,-9,5,6,'#b4bb95');rect(6,-8,3,3,'#344d54');line(4,-4,9,-4,light);rect(-23,-24,10,6,'#89976f');line(-21,-23,-15,-23,light);
 }else{soldier(-13,7);soldier(13,9);soldier(0,-12);if(german){line(-4,-10,-1,-6,'#c4ba8d',.8);line(4,-10,1,-6,'#c4ba8d',.8);}}
 ctx.restore();
}
// Star 660: all visible troops are seated inside the open cargo bed.
drawPolishMotorRifleTruck=function(ctx,cx,cy,size,facing){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/23,size/23);if(facing==='down')ctx.rotate(Math.PI);
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
 oval(2,6,22,31,'#0005');for(const x of [-19,13])for(const y of [-18,7,21]){rect(x,y-4,6,9,'#1d2a21');line(x+1,y-2,x+5,y-2,'#8c9b7a');}
 rect(-13,-29,26,59,'#354c35');rect(-12,-28,24,21,'#81936d');rect(-10,-25,8,7,'#284c51');rect(2,-25,8,7,'#284c51');line(-9,-24,-3,-22,'#acc3b1');line(3,-24,9,-22,'#acc3b1');rect(-11,-15,22,5,'#4c5d43');for(let x=-9;x<11;x+=3)line(x,-14,x,-11,'#bcc19d',.6);
 rect(-13,-5,26,33,'#9a9571');rect(-11,-3,22,29,'#4c6143');rect(-10,-2,5,26,'#b0a17d');rect(5,-2,5,26,'#b0a17d');
 for(const y of [3,13,23])for(const x of [-6,6]){
  rect(x-2.3,y-2,4.6,5.5,'#788c5f');line(x-2,y,x-3,y+3,'#b1a783',1);line(x+2,y,x+3,y+3,'#b1a783',1);oval(x,y-3.5,2,2.5,'#bba786');oval(x,y-5,2.8,2,'#70865e');line(x-2,y-4.5,x+2,y-4.5,'#c0c69f',.5);line(x+(x<0?2:-2),y+1,x+(x<0?2:-2),y-8,'#293d2f',1.1);
 }
 // Bed rails are drawn in front of seated bodies to make the boarding position clear.
 for(const x of [-13,11]){rect(x,-5,2,34,'#6f8056');line(x,-5,x,29,'#c3c5a2',.8);}for(const y of [-4,6,17,28])line(-13,y,13,y,'#3a5138',.7);
 rect(-5,-6,10,2,'#30452e');line(0,-5,0,-21,'#223a29',2);rect(-1.5,-10,3,5,'#adb38c');rect(-3.5,28,7,2,'#a1a887');rect(-4,-18,8,3,'#eee2c4');rect(-4,-16.5,8,1.5,'#b45751');rect(-13,28,4,2,'#aa6650');rect(9,28,4,2,'#aa6650');ctx.restore();
};
organizePurchaseButtons();
