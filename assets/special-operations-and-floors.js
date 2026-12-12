// Local single-player HQ/defense rules. State lives on units for save compatibility.
(()=>{
 const enabled=()=>['headquarters','defense'].includes(gameMode)&&!(typeof gameEra!=='undefined'&&gameEra==='ww2');
 for(const [type,note] of Object.entries({nato_fr_special:'통신 교란: 3칸 내 적 정찰 행동을 다음 턴까지 봉쇄.',nato_uk_sas:'유령 분대: 빈 칸에 2턴 유지되는 가짜 표적, 공격 1회에 소멸.',shock:'수류탄: 인접 적 보병에 엄폐 무시 45 피해.'})){
  if(UNITS[type]){UNITS[type].description=(UNITS[type].description||'')+' · 본부전·방어전 전용 '+note+' 공격 행동 소비, 재사용 3턴.';UNITS[type].atkNote=(UNITS[type].atkNote||'')+' / '+note;}
 }
 const distance=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
 const city=u=>!!u&&inBounds(u.x,u.y)&&map[u.y]?.[u.x]?.terrain===3;
 const alive=u=>u&&u.hp>0&&!u.transportId;
 const usable=u=>enabled()&&!gameOver&&alive(u)&&u.owner===turn&&canUnitAttack(u);
 const ready=u=>turnNum>=(u.specialReady||0);
 const ghosts=()=>units.filter(alive).filter(u=>u.ghostTarget&&u.ghostTarget.until>turnNum).map(u=>({...u.ghostTarget,owner:u.owner,source:u}));
 const finish=(u,text)=>{u.specialReady=turnNum+3;consumeAttack(u,true);validAttacks=[];validMoves=[];addLog(text,u.owner);checkVictory();render();updateUI();};
 function targetList(u){return units.filter(t=>alive(t)&&t.owner!==u.owner&&t.category==='infantry'&&distance(u,t)<=1&&!isUnitHiddenFromObserver(t,u.owner));}
 function ghostTile(u){
  const tiles=[];
  for(let y=u.y-3;y<=u.y+3;y++)for(let x=u.x-3;x<=u.x+3;x++){
   if(!inBounds(x,y)||getUnitAt(x,y)||getTerrainDefinition(map[y][x].terrain).passable===false||ghosts().some(g=>g.x===x&&g.y===y))continue;
   const enemies=units.filter(t=>alive(t)&&t.owner!==u.owner&&!['air','naval','structure'].includes(t.category));
   const score=enemies.length?Math.min(...enemies.map(t=>distance({x,y},t))):distance({x,y},u);
   tiles.push({x,y,score});
  }
  return tiles.sort((a,b)=>a.score-b.score||a.y-b.y||a.x-b.x)[0];
 }
 function use(id,targetId){
  const u=getUnitById(id);if(!usable(u)||!ready(u))return false;
  if(u.type==='nato_fr_special'){
   const targets=units.filter(t=>alive(t)&&t.owner!==u.owner&&(isReconUnit(t)||t.type==='inf_ddr_border_recon')&&distance(u,t)<=3&&!isUnitHiddenFromObserver(t,u.owner));
   if(!targets.length)return false;
   targets.forEach(t=>{t.reconJammedUntil=turnNum+1;});
   finish(u,'통신 교란: 주변 3칸 적 정찰 행동 봉쇄 · 다음 턴까지');return true;
  }
  if(u.type==='nato_uk_sas'){
   if(u.ghostTarget?.until>turnNum)return false;
   const tile=ghostTile(u);if(!tile)return false;
   u.ghostTarget={x:tile.x,y:tile.y,until:turnNum+2};
   finish(u,'유령 분대: 가짜 표적 배치 · 2턴 유지 · 공격 1회에 소멸');return true;
  }
  if(u.type==='shock'){
   const t=targetList(u).find(t=>t.id===targetId);if(!t)return false;
   const damage=typeof applyGuardEscortDamage==='function'?applyGuardEscortDamage(t,45):45;t.hp-=damage;
   if(t.hp<=0)destroyUnitAndCargo(t);
   finish(u,'수류탄: 인접 적 보병에 엄폐 무시 '+damage+' 피해');return true;
  }
  return false;
 }
 function changeFloor(id){
  const u=getUnitById(id);if(!enabled()||gameOver||!alive(u)||u.owner!==turn||u.category!=='infantry'||!city(u)||u.hasMoved||!canUnitAttack(u))return false;
  u.buildingFloor=u.buildingFloor===2?1:2;u.hasMoved=true;
  validMoves=[];validAttacks=[];addLog('건물 '+u.buildingFloor+'층으로 이동 · 이동 행동 소비',u.owner);render();updateUI();return true;
 }
 const oldMove=moveUnit;
 moveUnit=function(u,x,y){const before=[u.x,u.y];const result=oldMove.apply(this,arguments);if(u.x!==before[0]||u.y!==before[1]){delete u.buildingFloor;render();updateUI();}return result;};
 const jammed=u=>u&&beforeNextOwnerTurn(u.owner==='player'?'enemy':'player',u.reconJammedUntil);
 const oldRecon=performReconSweep;
 performReconSweep=function(u){if(enabled()&&jammed(u))return false;return oldRecon.apply(this,arguments);};
 const oldHidden=isUnitHiddenFromObserver;
 isUnitHiddenFromObserver=function(u,owner){
  const hidden=oldHidden.apply(this,arguments);
  if(!enabled()||!hidden||!alive(u)||u.owner===owner)return hidden;
  // Only ordinary visibility gains a fourth tile. Camouflage and storm rules remain authoritative.
  if(u.camouflaged)return hidden;
  if(typeof isDesertStormActive==='function'&&isDesertStormActive())return hidden;
  const observers=units.filter(t=>alive(t)&&t.owner===owner&&t.category==='infantry'&&city(t)&&t.buildingFloor===2);
  if(observers.some(t=>distance(t,u)<=4))return false;
  return hidden;
 };
 function shootGhost(u,g){
  const d=distance(u,g);
  if(!usable(u)||u.owner===g.owner||d>getEffectiveAttackRange(u)||d<(u.minRange||1)||!g.source.ghostTarget||getUnitAt(g.x,g.y)||!canAttackTarget(u,g.source))return false;
  delete g.source.ghostTarget;consumeAttack(u,true);addLog('유령 분대가 공격을 유도했습니다! 가짜 표적 소멸',u.owner);render();updateUI();return true;
 }
 const oldUI=updateUI;
 updateUI=function(){
  const r=oldUI.apply(this,arguments);if(!enabled())return r;
  const u=getUnitById(selectedUnitId),panel=document.getElementById('unitInfo');if(!panel||!alive(u)||u.owner!=='player')return r;
  panel.querySelectorAll('[data-special-operations]').forEach(n=>n.remove());
  const box=document.createElement('div');box.dataset.specialOperations='true';
  function button(label,disabled,fn){const b=document.createElement('button');b.className='unit-action-btn';b.textContent=label;b.disabled=disabled;b.onclick=fn;box.appendChild(b);}
  const active=usable(u),wait=Math.max(0,(u.specialReady||0)-turnNum);
  if(['nato_fr_special','nato_uk_sas','shock'].includes(u.type)){
   const note=document.createElement('p');note.style.cssText='font-size:12px;line-height:1.6;color:#d3d8bd';
   note.textContent=({nato_fr_special:'통신 교란: 3칸 안 적 정찰 행동을 다음 턴까지 차단.',nato_uk_sas:'유령 분대: 3칸 안 빈 지상 칸에 가짜 표적. 2턴 유지, 적 공격 1회에 소멸. 점령·보급·길막 기능 없음.',shock:'수류탄: 인접 적 보병 1명에게 엄폐 무시 45 피해.'})[u.type]+' 공격 행동 소비 · 재사용 3턴';box.appendChild(note);
   if(u.type==='shock')for(const t of targetList(u))button('수류탄 → '+getUnitDisplayName(t.type,t.owner)+(wait?' · '+wait+'턴 대기':''),!active||wait>0,()=>use(u.id,t.id));
   else button((u.type==='nato_fr_special'?'통신 교란':'유령 분대')+(wait?' · '+wait+'턴 대기':''),!active||wait>0||(u.type==='nato_fr_special'&&!units.some(t=>alive(t)&&t.owner!==u.owner&&(isReconUnit(t)||t.type==='inf_ddr_border_recon')&&distance(u,t)<=3&&!isUnitHiddenFromObserver(t,u.owner)))||(u.type==='nato_uk_sas'&&!!u.ghostTarget&&u.ghostTarget.until>turnNum),()=>use(u.id));
   if(u.type==='shock'&&!targetList(u).length){const n=document.createElement('small');n.textContent='수류탄: 인접한 적 보병이 필요합니다.';box.appendChild(n);}
  }
  if(city(u)&&u.category==='infantry')button('현재 '+(u.buildingFloor===2?2:1)+'층 · '+(u.buildingFloor===2?'1층으로 내려가기':'2층으로 올라가기 (시야 +1)'),!active||u.hasMoved,()=>changeFloor(u.id));
  for(const g of ghosts().filter(g=>g.owner!==u.owner&&distance(u,g)<=getEffectiveAttackRange(u)&&distance(u,g)>=(u.minRange||1)&&!getUnitAt(g.x,g.y)))button('의심 표적 공격 ('+g.x+','+g.y+')',!active,()=>shootGhost(u,g));
  if(jammed(u)){const n=document.createElement('p');n.textContent='통신 교란 중: 정찰 행동 사용 불가';box.appendChild(n);}
  panel.appendChild(box);return r;
 };
 const oldAI=executeAI;
 executeAI=function(){
  if(enabled()&&turn==='enemy'&&!gameOver){
   for(const u of units.filter(t=>alive(t)&&t.owner==='enemy')){
    if(!usable(u))continue;
    const g=ghosts().find(g=>g.owner!==u.owner&&distance(u,g)<=getEffectiveAttackRange(u)&&distance(u,g)>=(u.minRange||1)&&!getUnitAt(g.x,g.y)&&!['air','naval','structure'].includes(u.category));
    if(g&&shootGhost(u,g))continue;
    if(ready(u)&&u.type==='shock'){const t=targetList(u)[0];if(t){use(u.id,t.id);continue;}}
    if(ready(u)&&['nato_fr_special','nato_uk_sas'].includes(u.type)){if(use(u.id))continue;}
    if(city(u)&&u.category==='infantry'&&!u.hasMoved&&u.buildingFloor!==2)changeFloor(u.id);
   }
  }
  return oldAI.apply(this,arguments);
 };
 const oldTerrain=drawTerrain;
 drawTerrain=function(c){
  const r=oldTerrain.apply(this,arguments);if(!enabled())return r;
  const selected=getUnitById(selectedUnitId);c.save();
  for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++)if(map[y][x].terrain===3){
   const px=x*CELL,py=y*CELL,open=selected&&selected.x===x&&selected.y===y;
   c.fillStyle=open?'rgba(180,189,173,.18)':'rgba(108,118,112,.88)';c.strokeStyle='#263833';c.lineWidth=1;
   c.fillRect(px+CELL*.18,py+CELL*.18,CELL*.64,CELL*.6);c.strokeRect(px+CELL*.18,py+CELL*.18,CELL*.64,CELL*.6);
   c.fillStyle='#b5c3b1';for(let k=0;k<3;k++)c.fillRect(px+CELL*(.25+k*.19),py+CELL*.68,CELL*.09,CELL*.06);
   c.fillStyle='#e0ddbf';c.font='bold 10px sans-serif';c.textAlign='left';c.fillText('1·2F',px+3,py+11);
  }
  c.restore();return r;
 };
 const oldRender=render;
 render=function(){
  const r=oldRender.apply(this,arguments);if(!enabled())return r;ctx.save();
  for(const g of ghosts()){
   if(getUnitAt(g.x,g.y))continue;
   ctx.save();ctx.globalAlpha=g.owner==='player'?.45:.85;
   drawUnit(ctx,{...g.source,x:g.x,y:g.y,ghostTarget:null});ctx.restore();
   ctx.fillStyle=g.owner==='player'?'#c3cba4':'#ce9e79';ctx.font='10px sans-serif';ctx.textAlign='center';ctx.fillText(g.owner==='player'?'가짜 표적':'의심 표적',g.x*CELL+CELL/2,g.y*CELL+CELL-3);
  }
  for(const u of units.filter(t=>alive(t)&&city(t)&&t.category==='infantry'&&(t.owner==='player'||!isUnitHiddenFromObserver(t,'player')))){
   ctx.fillStyle='#1f3029';ctx.fillRect(u.x*CELL+CELL-19,u.y*CELL+2,17,13);ctx.fillStyle='#eee4b7';ctx.font='bold 10px sans-serif';ctx.fillText((u.buildingFloor===2?'2':'1')+'F',u.x*CELL+CELL-18,u.y*CELL+12);
  }
  ctx.restore();return r;
 };
 window.specialOperations={use,changeFloor,ghosts,shootGhost};
})();
