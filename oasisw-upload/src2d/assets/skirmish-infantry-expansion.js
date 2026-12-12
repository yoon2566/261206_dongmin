function isInfantryExpansionBattle(){return ['headquarters','defense'].includes(gameMode);}
for(const [type,d] of Object.entries(SKIRMISH_INFANTRY_UNITS)){
 UNITS[type]={...d};FACTION_UNIT_NAMES[d.faction][type]=d.name;
 COALITION_EXPANSION_CANDIDATES.push({id:type,...d,coalition:d.faction,status:'available'});
 const b=document.createElement('button');b.type='button';b.className='buy-btn';b.dataset.unitType=type;b.style.display='none';b.innerHTML='<span><span class="unit-name">'+d.name+'</span><span class="tag">'+d.role+'</span></span><span class="cost">'+d.cost+'G</span>';b.onclick=()=>buyUnit(type);document.querySelector('.buy-category[data-category="infantry"]').appendChild(b);
}
const expandedInfantryAvailable=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,faction){const d=SKIRMISH_INFANTRY_UNITS[type];if(!d)return expandedInfantryAvailable(type,faction);const group=faction===playerFaction?selectedBattleArmy:enemyBattleArmy;return isInfantryExpansionBattle()&&d.faction===faction&&(!group||d.army===group);};
const expandedInfantryBuy=buyUnit;
buyUnit=function(type){if(SKIRMISH_INFANTRY_UNITS[type]&&!isUnitTypeAvailableToFaction(type,playerFaction))return;return expandedInfantryBuy(type);};
const expandedInfantryEncyclopedia=isEncyclopediaFactionUnit;
isEncyclopediaFactionUnit=function(type,faction){return SKIRMISH_INFANTRY_UNITS[type]?SKIRMISH_INFANTRY_UNITS[type].faction===faction:expandedInfantryEncyclopedia(type,faction);};
const expandedInfantryAttack=getEffectiveAtk;
getEffectiveAtk=function(a,d){const v=expandedInfantryAttack(a,d);if(!isInfantryExpansionBattle()||v<=0)return v;if(a.type==='inf_su_svd'&&['tank','structure'].includes(d.category))return Math.min(20,v);return v+(a.type==='inf_us_m60_team'&&!a.hasMoved&&d.category==='infantry'?20:0);};
const expandedInfantryDefense=getTileDefenseBonus;
getTileDefenseBonus=function(u,x,y){const value=expandedInfantryDefense(u,x,y);return value+(isInfantryExpansionBattle()&&u.type==='inf_be_mag_team'&&[3,6,7].includes(map[y]?.[x]?.terrain)?10:0);};
function hasExpandedInfantryMountainMobility(u){return isInfantryExpansionBattle()&&u?.type==='inf_it_alpini';}
function canUseExpandedInfantryAction(u){return isInfantryExpansionBattle()&&!gameOver&&u?.hp>0&&!u.transportId&&u.owner===turn&&canUnitAttack(u);}
function getExpandedMedicTargets(u){return units.filter(t=>t.id!==u.id&&t.owner===u.owner&&t.hp>0&&t.hp<t.maxHp&&!t.transportId&&t.category==='infantry'&&Math.max(Math.abs(t.x-u.x),Math.abs(t.y-u.y))<=1);}
function useExpandedInfantryHeal(id,targetId){
 const u=getUnitById(id);if(!canUseExpandedInfantryAction(u)||!['inf_us_combat_medic','inf_ro_field_medic'].includes(u.type))return false;
 const target=getExpandedMedicTargets(u).find(t=>t.id===targetId);if(!target)return false;
 const healed=Math.min(30,target.maxHp-target.hp);target.hp+=healed;consumeAttack(u,true);addLog(getUnitDisplayName(u.type,u.owner)+' → '+getUnitDisplayName(target.type,target.owner)+' +'+healed+'HP',u.owner);render();updateUI();return true;
}
function useExpandedBorderRecon(id){
 const u=getUnitById(id);if(!canUseExpandedInfantryAction(u)||u.type!=='inf_ddr_border_recon'||turnNum<(u.borderReconReady||1))return false;
 if(u.reconJammedUntil&&typeof beforeNextOwnerTurn==='function'&&beforeNextOwnerTurn(u.owner==='player'?'enemy':'player',u.reconJammedUntil)){addLog('통신 교란 중: 국경 정찰을 쓸 수 없습니다',u.owner);return false;}
 for(const target of units.filter(t=>t.hp>0&&t.owner!==u.owner&&!t.transportId&&Math.max(Math.abs(t.x-u.x),Math.abs(t.y-u.y))<=2)){target.borderRevealUntil=target.borderRevealUntil||{};target.borderRevealUntil[u.owner]=turnNum;}
 u.borderReconReady=turnNum+4;consumeAttack(u,true);addLog('국경 정찰: 주변 2칸 적 위치 공개 · 4턴 재사용',u.owner);render();updateUI();return true;
}
const expandedInfantryHidden=isUnitHiddenFromObserver;
isUnitHiddenFromObserver=function(u,owner){if(isInfantryExpansionBattle()&&u?.borderRevealUntil?.[owner]>=turnNum)return false;return expandedInfantryHidden(u,owner);};
function applyExpandedInfantrySplash(a,target){
 if(!isInfantryExpansionBattle()||a.type!=='inf_su_ags17'||target.category!=='infantry')return;
 const other=units.filter(u=>u.hp>0&&u.id!==target.id&&u.owner!==a.owner&&!u.transportId&&u.category==='infantry'&&Math.max(Math.abs(u.x-target.x),Math.abs(u.y-target.y))<=1&&!isUnitHiddenFromObserver(u,a.owner)).sort((x,y)=>x.id-y.id)[0];
 if(!other)return;const damage=Math.max(1,Math.round(UNITS[a.type].atk*.3));other.hp-=typeof applyGuardEscortDamage==='function'?applyGuardEscortDamage(other,damage):damage;addLog('AGS-17 파편: 인접 적 보병 '+damage+' 피해',a.owner);if(other.hp<=0)destroyUnitAndCargo(other);
}
const expandedInfantryUpdate=updateUI;
updateUI=function(){const result=expandedInfantryUpdate();const u=getUnitById(selectedUnitId);if(!canUseExpandedInfantryAction(u)||u.owner!=='player')return result;const panel=document.getElementById('unitInfo');
 if(['inf_us_combat_medic','inf_ro_field_medic'].includes(u.type))for(const target of getExpandedMedicTargets(u)){const b=document.createElement('button');b.className='unit-action-btn';b.textContent=getUnitDisplayName(target.type,target.owner)+' 치료 +30HP';b.onclick=()=>useExpandedInfantryHeal(u.id,target.id);panel.appendChild(b);}
 if(u.type==='inf_ddr_border_recon'){const b=document.createElement('button');b.className='unit-action-btn';const remaining=Math.max(0,(u.borderReconReady||1)-turnNum);b.textContent='국경 정찰'+(remaining?' · '+remaining+'턴 대기':' · 주변 2칸');b.disabled=remaining>0;b.onclick=()=>useExpandedBorderRecon(u.id);panel.appendChild(b);}return result;
};
const expandedInfantryAI=chooseAIProduction;
chooseAIProduction=function(){if(isInfantryExpansionBattle()&&turnNum%3===0){const faction=getFactionKeyForOwner('enemy');const pool=Object.keys(SKIRMISH_INFANTRY_UNITS).filter(t=>isUnitTypeAvailableToFaction(t,faction)&&gold.enemy>=getUnitPurchaseCost(t,'enemy')&&units.filter(u=>u.owner==='enemy'&&u.hp>0&&u.type===t).length<2);if(pool.length)return pool[Math.floor(turnNum/3)%pool.length];}return expandedInfantryAI();};
const expandedInfantryExecute=executeAI;
executeAI=function(){if(isInfantryExpansionBattle()&&turn==='enemy'&&!gameOver)for(const u of [...units].filter(u=>u.owner==='enemy'&&u.hp>0)){if(['inf_us_combat_medic','inf_ro_field_medic'].includes(u.type)){const patient=getExpandedMedicTargets(u).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];if(patient)useExpandedInfantryHeal(u.id,patient.id);}else if(u.type==='inf_ddr_border_recon'&&units.some(t=>t.hp>0&&t.owner!==u.owner&&t.camouflaged&&Math.max(Math.abs(t.x-u.x),Math.abs(t.y-u.y))<=2))useExpandedBorderRecon(u.id);}return expandedInfantryExecute();};
function drawExpandedInfantry(ctx,cx,cy,size,facing,type){
 const engineer=type==='formation_warsaw_engineer';
 const d=SKIRMISH_INFANTRY_UNITS[type]||(engineer?{country:'poland',faction:'soviet'}:null),medic=type.includes('medic'),mg=type.includes('team'),ags=type==='inf_su_ags17',recon=type==='inf_ddr_border_recon';
 if(!d)return;
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);if(facing==='down')ctx.rotate(Math.PI);
 const ink='#263e2d',base=d.faction==='nato'?'#7f9271':'#78865b',light='#bdc69a';
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 function soldier(x,y,k,role){ctx.save();ctx.translate(x,y);ctx.scale(k,k);oval(0,23,9,3,'#0c251b66');rect(-5,8,4,13,'#4d6246');rect(1,8,4,13,'#4d6246');rect(-6,19,5,4,ink);rect(1,19,5,4,ink);rect(-7,-10,14,21,base);rect(-6,-9,2,17,light);line(4,-9,3,8,'#b4aa7e',1);rect(-7,7,14,2,'#6e6141');rect(-1.5,7,3,2,'#c9bd88');rect(-5,0,4,5,'#a3b17f');rect(1,0,4,5,'#a3b17f');line(-7,-7,-9,4,base,3);line(7,-7,9,4,base,3);oval(-9,5,1.6,2,'#c3ac84');oval(9,5,1.6,2,'#c3ac84');oval(0,-15,4.3,5,'#c6b08c');line(-2,-15,-.5,-15,ink,.6);line(1,-15,2.5,-15,ink,.6);line(-1,-12,1,-12,ink,.6);
  if(d.country==='italy'){rect(-5,-23,10,5,base);oval(0,-19,7,2,base);line(3,-23,6,-31,ink,1.8);rect(-10,-6,3,13,'#667b4e');}
  else if(d.country==='east_germany'){oval(0,-20,6.7,4.5,base);line(-6,-18,6,-18,light,.8);}
  else{oval(0,-20,6,4.5,ink);oval(-.5,-20.8,5.3,3.6,base);line(-5,-18,5,-18,light,.6);}
  if(role==='medic'){rect(3,8,10,9,'#c8c6a3');rect(6.8,9,2,6,'#5a7b58');rect(4.8,11,6,2,'#5a7b58');rect(-10,-5,5,4,'#d3d4b3');rect(-8,-5,1,4,'#597c53');rect(-10,-3.5,5,1,'#597c53');}
  else if(role==='recon'){rect(-4,-6,8,4,ink);oval(-3,-4,2,2,'#8ca990');oval(3,-4,2,2,'#8ca990');rect(5,10,6,7,'#637b50');line(9,10,11,-1,ink,.6);}
  else if(role==='radio'){rect(4,-3,8,14,'#465b42');rect(5,-2,6,2,'#a1a886');line(10,-3,10,-26,ink,.8);rect(-4,-5,7,5,'#c5b992');line(-3,-4,2,-2,'#786b4d',.7);}
  else if(role==='engineer'){line(-10,13,10,-16,'#8d7653',2);rect(7,-20,7,8,'#46564c');line(8,-18,12,-18,'#a5b1a2',.8);rect(-12,9,9,9,'#56634c');rect(-10,11,5,4,'#c4aa6a');}
  else if(role!=='crew'){line(8,11,8,role==='sniper'?-33:-28,ink,2);rect(6,4,3,6,'#91734b');if(role==='sniper'){rect(6,-12,4,15,'#9f764e');rect(6,9,4,8,'#926c47');rect(5,-18,5,3,'#283f2d');oval(5,-16.5,1.3,1.3,'#91a5a1');rect(10,-4,2,7,'#333f35');line(8,-31,8,-35,light,.7);}}
  const flag={usa:['#b57563','#dedec1','#647c96'],ussr:['#a75a4b','#bda85d'],italy:['#5c8a62','#d9dcc0','#a5594e'],belgium:['#26362c','#c3b361','#a65448'],east_germany:['#2d3f32','#aa5b4b','#bba85b'],romania:['#496e8b','#c8b665','#a9584b'],poland:['#d9d8c4','#a55850']}[d.country];flag.forEach((c,i)=>rect(-3+i*2,-7,2,2,c));ctx.restore();}
 oval(0,6,25,25,'#061c1650');soldier(-12,5,.9,medic?'medic':recon?'recon':engineer?'engineer':ags?'crew':type==='inf_su_svd'?'sniper':'rifle');soldier(13,9,.75,medic?'medic':recon||type==='inf_su_svd'?'radio':engineer?'engineer':ags?'crew':'rifle');
 if(medic){rect(-5,13,12,8,'#b6b99a');rect(-6,13,14,1,ink);rect(-1,14,3,6,'#985c52');rect(-3,16,7,2,'#985c52');line(-3,12,4,12,'#c6c4a6',1);}
 if(engineer){rect(-5,15,13,6,'#737a59');rect(-4,16,11,1,'#b3b68b');line(-2,15,-2,21,ink,.8);line(5,15,5,21,ink,.8);oval(2,8,4,4,'#687960');oval(2,8,2.5,2.5,'#2b4037');}
 if(mg||ags){line(-2,5,-9,24,base,2);line(-2,5,7,24,base,2);line(-2,5,-1,18,ink,1.5);rect(-6,-8,8,16,ink);rect(-5,-8,6,14,base);rect(-3,ags?-20:-28,3,ags?15:23,ink);line(-2,ags?-19:-27,-2,-8,light,.5);rect(3,0,8,7,'#8d8b5c');if(ags){rect(-5,-10,9,11,base);line(-4,-9,2,-9,light,.8);oval(7,4,5,5,ink);oval(7,4,3.7,3.7,'#71815b');oval(7,4,1,1,'#b1b794');rect(-5,-21,6,3,'#38483e');line(-7,-1,-7,5,ink,1.3);rect(9,15,10,6,'#65724f');line(10,17,18,17,light,.6);}else{for(let y=-22;y<-8;y+=3)line(-4,y,1,y,'#748a62',.6);rect(-4,-29,5,3,ink);}}
 ctx.restore();
}
organizePurchaseButtons();
