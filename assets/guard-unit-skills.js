(()=>{
 const enabled=()=>['headquarters','defense'].includes(gameMode)&&!(typeof gameEra!=='undefined'&&gameEra==='ww2');
 const alive=u=>u&&u.hp>0&&!u.transportId;
 const distance=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
 const available=u=>enabled()&&!gameOver&&alive(u)&&u.owner===turn&&turnNum>=(u.guardSkillReady||0);
 const allies=u=>units.filter(t=>alive(t)&&t.id!==u.id&&t.owner===u.owner&&t.category==='infantry'&&distance(u,t)<=1);
 const movable=u=>alive(u)&&!u.hasMoved&&!u.trapImmobilized&&getEffectiveMoveRange(u)>0&&getTerrainDefinition(map[u.y]?.[u.x]?.terrain).passable!==false;
 function refresh(){validMoves=[];validAttacks=[];render();updateUI();}
 function protect(id,targetId){
  const u=getUnitById(id),t=getUnitById(targetId);
  if(!available(u)||u.type!=='wp_ro_guard'||!canUnitAttack(u)||!allies(u).includes(t))return false;
  if(units.some(g=>alive(g)&&g.escortTarget===t.id&&beforeNextOwnerTurn(g.owner,g.escortUntil)))return false;
  u.escortTarget=t.id;u.escortUntil=turnNum+1;u.guardSkillReady=turnNum+3;consumeAttack(u,true);
  addLog('호위 대형: '+getUnitDisplayName(t.type,t.owner)+'의 다음 피해 절반을 대신 받습니다 (최대 35 · 다음 턴까지)',u.owner);refresh();return true;
 }
 function swap(id,targetId){
  const u=getUnitById(id),t=getUnitById(targetId);
  if(!available(u)||u.type!=='wp_hu_capital'||!allies(u).includes(t)||!movable(u)||!movable(t))return false;
  [u.x,t.x]=[t.x,u.x];[u.y,t.y]=[t.y,u.y];u.hasMoved=true;t.hasMoved=true;delete u.buildingFloor;delete t.buildingFloor;
  u.guardSkillReady=turnNum+3;captureStrongpoints(u);captureStrongpoints(t);
  addLog('전선 교대: '+getUnitDisplayName(t.type,t.owner)+'와 위치 교환 · 양쪽 이동 소비 · 공격 유지',u.owner);refresh();return true;
 }
 window.applyGuardEscortDamage=function(target,damage){
  if(!enabled()||!alive(target)||target.category!=='infantry'||!Number.isFinite(damage)||damage<=0)return damage;
  const g=units.find(u=>alive(u)&&u.type==='wp_ro_guard'&&u.owner===target.owner&&u.escortTarget===target.id&&beforeNextOwnerTurn(u.owner,u.escortUntil)&&distance(u,target)<=1);
  if(!g)return damage;
  const shared=Math.min(35,Math.floor(damage/2),g.hp);delete g.escortTarget;delete g.escortUntil;
  g.hp-=shared;addLog('호위 대형 발동: 근위대가 '+shared+' 피해를 대신 받았습니다.',g.owner);
  if(g.hp<=0)destroyUnitAndCargo(g);
  return damage-shared;
 };
 const oldUI=updateUI;
 updateUI=function(){const r=oldUI.apply(this,arguments);if(!enabled())return r;
  const u=getUnitById(selectedUnitId),panel=document.getElementById('unitInfo');if(!panel||!alive(u)||u.owner!=='player')return r;
  panel.querySelectorAll('[data-guard-skills]').forEach(n=>n.remove());const box=document.createElement('div');box.dataset.guardSkills='true';
  const guard=units.find(g=>alive(g)&&g.escortTarget===u.id&&beforeNextOwnerTurn(g.owner,g.escortUntil)&&distance(g,u)<=1);
  if(guard){const n=document.createElement('p');n.textContent='호위 대형 적용 중 · 다음 피해 절반 분담 (최대 35)';box.appendChild(n);}
  if(['wp_ro_guard','wp_hu_capital'].includes(u.type)){
   const ro=u.type==='wp_ro_guard',wait=Math.max(0,(u.guardSkillReady||0)-turnNum),note=document.createElement('p');
   note.style.cssText='font-size:12px;line-height:1.6;color:#d2d9bf';note.textContent=ro?'호위 대형: 인접 아군 보병의 다음 피해 절반 분담, 최대 35. 공격 소비 · 재사용 3턴.':'전선 교대: 인접 아군 보병과 위치 교환. 양쪽 이동 소비, 공격 유지 · 재사용 3턴.';box.appendChild(note);
   const targets=allies(u);
   for(const t of targets){const b=document.createElement('button');b.className='unit-action-btn';b.textContent=(ro?'호위 대형 → ':'전선 교대 → ')+getUnitDisplayName(t.type,t.owner)+(wait?' · '+wait+'턴 대기':'');b.disabled=!available(u)||(ro?!canUnitAttack(u)||units.some(g=>alive(g)&&g.escortTarget===t.id&&beforeNextOwnerTurn(g.owner,g.escortUntil)):!movable(u)||!movable(t));b.onclick=()=>ro?protect(u.id,t.id):swap(u.id,t.id);box.appendChild(b);}
   if(!targets.length){const n=document.createElement('small');n.textContent='인접한 아군 보병이 필요합니다.';box.appendChild(n);}
  }
  if(box.childNodes.length)panel.appendChild(box);return r;
 };
 const oldAI=executeAI;
 executeAI=function(){if(enabled()&&turn==='enemy'&&!gameOver)for(const u of [...units].filter(u=>alive(u)&&u.owner==='enemy')){
  if(!available(u))continue;
  if(u.type==='wp_ro_guard'){const t=allies(u).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp).find(t=>!units.some(g=>alive(g)&&g.escortTarget===t.id&&beforeNextOwnerTurn(g.owner,g.escortUntil)));if(t)protect(u.id,t.id);}
  else if(u.type==='wp_hu_capital'&&movable(u)){const t=allies(u).find(t=>movable(t)&&t.hp/t.maxHp<.5&&u.hp/u.maxHp>.6&&units.some(e=>alive(e)&&e.owner!==u.owner&&distance(e,t)<=2&&distance(e,u)>distance(e,t)));if(t)swap(u.id,t.id);}
 }return oldAI.apply(this,arguments);};
 for(const [type,text]of Object.entries({wp_ro_guard:'호위 대형: 인접 아군 보병의 다음 피해 절반을 대신 받음 (최대 35). 공격 소비, 재사용 3턴.',wp_hu_capital:'전선 교대: 인접 아군 보병과 위치 교환. 양쪽 이동 소비, 공격 유지, 재사용 3턴.'}))if(UNITS[type]){UNITS[type].description=(UNITS[type].description||'')+' · 본부전·방어전 전용 '+text;UNITS[type].atkNote=(UNITS[type].atkNote||'')+' / '+text;}
 window.guardUnitSkills={protect,swap};
})();
