// 구질서의 종말 (베타 전용): 독일 제국군 교리와 보병 항공뷰 모델
// 1) 제국 보병 = 슈토스트루펜(돌격대)처럼 철모·어깨 장갑을 갖춘 중장 보병
// 2) 제국 전차 = 보병을 돕는 "보병 지원 전차" (보병·건물에 강하고, 전차끼리 싸움에는 약하다)
// 3) 이 캠페인의 보병은 본부 모드·백과사전 보병처럼 위에서 내려다보는 모습(항공뷰)으로 그린다
(function(){
if(window.coldWarEdition!=='beta')return;
const active=()=>gameMode==='campaign'&&campaignId==='new_order'&&[1,2,5].includes(campaignMission);
const sideOf=u=>{try{return getCampaignSideForOwner(u.owner);}catch(e){return null;}};
const isEmpire=u=>sideOf(u)==='nationalist';

// ── 1. 제국 중장 보병 ────────────────────────────────────────────────
const HEAVY={
 tno_studentenbund:{name:'제국 돌격척탄병',cost:90,hp:115,atk:65,move:3,atkNote:'제국군 경장 돌격보병 · 철모·어깨 장갑 · 보병에게 받는 피해 -20%'},
 tno_reform_panzergrenadier:{name:'제국 중장 돌격보병',cost:200,hp:220,atk:95,move:3,atkNote:'제국군 중장갑 돌격보병 · 사거리1~2 · 보병에게 받는 피해 -20%'}
};
// 제국 편에서 쓰는 일반 보병도 같은 중장 돌격대 모습·방호를 받는다.
const EMPIRE_INFANTRY=new Set([...Object.keys(HEAVY),'shock','trench','recon','logistics']);
const ARMORED=new Set([...Object.keys(HEAVY),'shock','trench']);
const SUPPORT_TANK_NOTE=' · 보병 지원 전차: 보병·건물 상대 피해 +25% · 전차 상대 -20% · 옆칸 아군 보병 공격 +20%';
for(const [type,stats] of Object.entries(HEAVY))if(UNITS[type])Object.assign(UNITS[type],stats);
if(UNITS.tno_leopard_proto){UNITS.tno_leopard_proto.name='레오파르트 보병지원전차대';UNITS.tno_leopard_proto.atkNote='제국군 보병 지원 전차 · 사거리1~2'+SUPPORT_TANK_NOTE;}
if(UNITS.tno_luchs_recon){UNITS.tno_luchs_recon.atkNote='제국군 고속 장갑정찰차'+SUPPORT_TANK_NOTE;}
if(typeof NEW_ORDER_UNIT_NAMES!=='undefined'){
 Object.assign(NEW_ORDER_UNIT_NAMES.nationalist,{tno_studentenbund:HEAVY.tno_studentenbund.name,tno_reform_panzergrenadier:HEAVY.tno_reform_panzergrenadier.name,tno_leopard_proto:'레오파르트 보병지원전차대',shock:'제국 돌격대',medium:'제국 보병지원전차 대대',mbt:'제국 E-50M 보병지원전차 대대'});
}
for(const type of ['tno_studentenbund','tno_reform_panzergrenadier','tno_leopard_proto'])
 for(const label of document.querySelectorAll(`.buy-btn[data-unit-type="${type}"] .unit-name`))label.textContent=UNITS[type].name;

// ── 2. 전투 규칙: 보병 지원 전차 · 전차 엄호 · 중장갑 ────────────────
const hasTankEscort=u=>units.some(t=>t!==u&&t.hp>0&&t.owner===u.owner&&t.category==='tank'&&Math.abs(t.x-u.x)+Math.abs(t.y-u.y)===1);
const kaiserDamage=getNormalAttackDamage;
getNormalAttackDamage=function(attacker,defender){
 let damage=kaiserDamage.apply(this,arguments);
 if(!active()||!attacker||!defender)return damage;
 if(isEmpire(attacker)&&attacker.category==='tank')damage*=defender.category==='tank'?0.8:1.25;
 if(isEmpire(attacker)&&attacker.category==='infantry'&&hasTankEscort(attacker))damage*=1.2;
 if(isEmpire(defender)&&ARMORED.has(defender.type)&&attacker.category==='infantry')damage*=0.8;
 return Math.max(1,Math.round(damage));
};

// ── 3. 항공뷰 보병 ────────────────────────────────────────────────────
// 독립 연합 보병의 나라 (무늬·국기 패치에 쓰인다)
const COALITION_COUNTRY={engineer:'france',atgm:'france',spetsnaz:'ussr',shock:'ussr',ks_uk_bef:'uk',nato_uk_sas:'uk',nato_uk_milan:'uk',nato_fr_special:'france'};
function drawOverhead(ctx,x,y,size,unit,drawType,country){
 const proxy=drawType===unit.type?unit:{...unit,type:drawType};
 const info=UNITS[drawType],savedCountry=info?.country,savedMode=gameMode;
 if(info)info.country=country;
 gameMode='headquarters';
 try{return drawHeadquartersOverheadInfantry(ctx,x,y,size,proxy);}
 finally{gameMode=savedMode;if(info){if(savedCountry===undefined)delete info.country;else info.country=savedCountry;}}
}
// 기본 그림 위에 슈토스트루펜 장비(철모 · 어깨·등 장갑 · 막대 수류탄 · 제국기 패치)를 덧그린다.
function drawStormtrooperKit(ctx,x,y,size,unit,heavy){
 const inTrench=Number.isInteger(unit.x)&&Number.isInteger(unit.y)&&typeof getFieldTrenchAt==='function'&&!!getFieldTrenchAt(unit.x,unit.y);
 ctx.save();ctx.translate(x,y);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[unit.facing]??0);
 if(inTrench){ctx.translate(0,3);ctx.scale(.94,.94);}
 const ellipse=(a,b,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(a,b,rx,ry,0,0,Math.PI*2);ctx.fill();};
 const rect=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h);};
 const line=(a,b,c,d,color,w)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();};
 const ink='#1d2420',steel='#5d6560',hi='#a3aaa2';
 for(const [a,b] of [[-10,2],[10,6]]){
  ctx.save();ctx.translate(a,b);
  // 어깨 장갑판
  for(const s of [-1,1]){ellipse(s*4.4,-2.4,2.3,3,ink);ellipse(s*4.4,-2.6,1.85,2.5,steel);line(s*3.5,-4,s*5.1,-3.4,hi,.5);}
  // 등 장갑 (중장 보병만): 겹쳐진 철판 세 장
  if(heavy){rect(-3.7,-1.4,7.4,6,ink);rect(-3.3,-1.1,6.6,5.4,steel);for(let k=0;k<3;k++)line(-3.3,.2+k*1.7,3.3,.2+k*1.7,ink,.5);line(-2.9,-.8,2.9,-.8,hi,.5);}
  // 막대 수류탄 두 개 (허리띠)
  for(const s of [-1,1]){line(s*2.6,4.2,s*3.4,8.4,'#7d6942',.9);rect(s*3.4-1,8,2,2.3,'#4b544a');}
  // 넓은 챙의 철모 + 옆 돌기
  ellipse(0,-5.9,5.2,5.3,ink);
  const g=ctx.createRadialGradient(-1.2,-7.6,.4,0,-6.2,4.6);g.addColorStop(0,'#a7ad9f');g.addColorStop(.6,'#69715f');g.addColorStop(1,'#3d453b');
  ellipse(0,-6.1,4.7,4.8,g);ellipse(0,-6.4,3.5,3.7,'#6e7664');
  ellipse(-4.3,-6.1,.75,.75,'#2b322c');ellipse(4.3,-6.1,.75,.75,'#2b322c');
  if(heavy){rect(-3.1,-11.1,6.2,1.7,ink);rect(-2.8,-10.9,5.6,1.2,'#7f857b');}
  // 제국기 패치 (검정 · 하양 · 빨강)
  const px=-6,py=-2.6,w=2.8,h=1.9;
  rect(px,py,w,h/3,'#1f2421');rect(px,py+h/3,w,h/3,'#dedcc5');rect(px,py+h*2/3,w,h/3,'#aa4a42');
  ctx.strokeStyle='#334638';ctx.lineWidth=.25;ctx.strokeRect(px,py,w,h);
  ctx.restore();
 }
 ctx.restore();
}
if(typeof unitModelRegistry!=='undefined'&&typeof drawHeadquartersOverheadInfantry==='function'){
 unitModelRegistry.register('kaiser-overhead-infantry',990,function(ctx,x,y,size,unit){
  if(gameMode!=='campaign'||campaignId!=='new_order'||!unit||unit.category!=='infantry'||/cavalry|horse/.test(unit.type))return false;
  if(isEmpire(unit)&&EMPIRE_INFANTRY.has(unit.type)){
   // 돌격 자세(무기를 앞으로 든 모습)는 원래 그림의 "충격보병" 자세를 빌려 쓴다.
   const assault=ARMORED.has(unit.type);
   if(!drawOverhead(ctx,x,y,size,unit,assault?'shock':unit.type,'west_germany'))return false;
   if(assault)drawStormtrooperKit(ctx,x,y,size,unit,unit.type!=='tno_studentenbund');
   return true;
  }
  return drawOverhead(ctx,x,y,size,unit,unit.type,UNITS[unit.type]?.country||COALITION_COUNTRY[unit.type]||(isEmpire(unit)?'west_germany':'ussr'));
 });
}
})();
