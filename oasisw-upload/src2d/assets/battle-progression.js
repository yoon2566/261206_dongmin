// Shared single-player save, supply and veteran progression.
(function(){
 const levels=[0,3,7,12],names=['신병','숙련병','베테랑','정예'];
 const era=()=>window.coldWarEdition==='beta'?'cold-beta':typeof gameEra!=='undefined'&&gameEra==='ww2'?'ww2':'cold';
 const key=slot=>'iron-front:'+era()+':'+slot+':v1';
 let loading=false,saveTimer=null,supplyCache=null,lastStatus='';
 const enabled=()=>gameMode&&gameMode!=='multiplayer'&&map.length===GRID_HEIGHT&&units.length>0;
 const eligible=u=>!!u&&u.hp>0&&!['structure','air','naval'].includes(u.category)&&u.type!=='dux';
 function level(u){let result=0;for(let i=1;i<levels.length;i++)if((u?.veteranXp||0)>=levels[i])result=i;return result;}
 function notice(text){lastStatus=text;for(const id of ['battleSaveStatus','homeSaveStatus']){const n=document.getElementById(id);if(n)n.textContent=text;}}
 function supply(owner){
  const live=units.filter(u=>u.hp>0&&!u.transportId);
  const limitedHeadquarters=gameMode==='headquarters'&&!(typeof gameEra!=='undefined'&&gameEra==='ww2');
  const rangeLimit=limitedHeadquarters?(getFactionKeyForOwner(owner)==='nato'?7:5):Infinity;
  const signature=gameMode+':'+playerFaction+':'+GRID_WIDTH+':'+GRID_HEIGHT+':'+live.map(u=>[u.id,u.owner,u.x,u.y].join(',')).join(';')+':'+map.map(r=>r.map(t=>t.terrain).join(',')).join(';');
  if(!supplyCache||supplyCache.signature!==signature)supplyCache={signature};
  if(supplyCache[owner])return supplyCache[owner].reached;
  const blocked=new Set(),reached=new Set(),parents=new Map(),frontier=new Set(),queue=[];
  const tileKey=(x,y)=>y*GRID_WIDTH+x;
  for(const u of live.filter(u=>u.owner!==owner&&!['air','naval'].includes(u.category))){
   for(const [dx,dy]of [[0,0],[0,-1],[1,0],[0,1],[-1,0]])if(inBounds(u.x+dx,u.y+dy))blocked.add(tileKey(u.x+dx,u.y+dy));
   for(const p of u.footprint||[])blocked.add(tileKey(p.x,p.y));
  }
  let sources=live.filter(u=>u.owner===owner&&(limitedHeadquarters?u.type==='hq':['hq','armory','airfield'].includes(u.type)));
  // Some scenarios use a defensive position rather than an HQ. Its rear edge is the supply entry.
  if(!sources.length&&!limitedHeadquarters){const z=DEPLOY_ZONE[owner];if(z)for(let y=z.y1;y<=z.y2;y++)for(let x=z.x1;x<=z.x2;x++)sources.push({x,y});}
  for(const s of sources)if(inBounds(s.x,s.y)&&!blocked.has(tileKey(s.x,s.y))){reached.add(tileKey(s.x,s.y));queue.push({...s,n:0});}
  for(let i=0;i<queue.length;i++)for(const [dx,dy]of [[0,-1],[1,0],[0,1],[-1,0]]){
   const x=queue[i].x+dx,y=queue[i].y+dy,k=tileKey(x,y);
   if(queue[i].n>=rangeLimit){frontier.add(tileKey(queue[i].x,queue[i].y));continue;}
   if(!inBounds(x,y)||reached.has(k))continue;
   if(blocked.has(k)||getTerrainDefinition(map[y][x].terrain).passable===false){
    frontier.add(k);
    if(!parents.has(k))parents.set(k,tileKey(queue[i].x,queue[i].y));
    continue;
   }
   parents.set(k,tileKey(queue[i].x,queue[i].y));reached.add(k);queue.push({x,y,n:queue[i].n+1});
  }
  supplyCache[owner]={reached,parents,frontier};return reached;
 }
 function connected(u){if(!enabled()||!eligible(u))return true;if(u.transportId){const carrier=units.find(t=>t.id===u.transportId);return carrier?connected(carrier):false;}if(window.simpleSupply?.enabled()&&window.simpleSupply.covered(u))return true;return u.mobileSupplyRound===turnNum||supply(u.owner).has(u.y*GRID_WIDTH+u.x);}
 function supplyRoute(unit){
  if(!enabled()||!eligible(unit)||unit.transportId)return null;
  const reached=supply(unit.owner), {parents,frontier}=supplyCache[unit.owner];
  const destination=unit.y*GRID_WIDTH+unit.x;
  const point=key=>({x:key%GRID_WIDTH,y:Math.floor(key/GRID_WIDTH)});
  function trace(key){
   const path=[];
   for(let tile=key;tile!==undefined;tile=parents.get(tile))path.push(point(tile));
   return path.reverse();
  }
  if(reached.has(destination))return {path:trace(destination),connected:true};
  if(connected(unit))return {path:[],connected:true,mobile:true};
  let closest, distance=Infinity;
  for(const tile of frontier){
   const {x,y}=point(tile), steps=Math.abs(x-unit.x)+Math.abs(y-unit.y);
   if(steps<distance){closest=tile;distance=steps;}
  }
  return {path:closest===undefined?[]:trace(parents.get(closest)),connected:false,cut:closest===undefined?null:point(closest)};
 }
 function attach(u){
  if(window.fieldSupply?.isProvider(u))window.fieldSupply.normalize(u);
  if(!eligible(u))return;
  if(!Number.isFinite(u.supplyAmmo))u.supplyAmmo=3;
  if(!Number.isFinite(u.veteranXp))u.veteranXp=0;
  if(Object.getOwnPropertyDescriptor(u,'hp')?.get)return;
  let hp=u.hp;
  Object.defineProperty(u,'hp',{enumerable:true,configurable:true,get(){return hp;},set(value){
   // All recovery routes (medics, logistics, events and repair) use this same rule.
   if(Number.isFinite(value)&&value>hp&&hp>0&&!loading&&enabled()&&!connected(u))hp+=Math.floor((value-hp)*.25);
   else hp=value;
  }});
 }
 function award(u,amount){if(!eligible(u)||!enabled())return;const before=level(u);u.veteranXp=Math.min(12,(u.veteranXp||0)+amount);if(level(u)>before)addLog(getUnitDisplayName(u.type,u.owner)+' 승급! '+names[level(u)],u.owner);}
 function recordCombat(a,d,before,used){
  if(!enabled()||!eligible(a)||(a.attacksUsed||0)<=used||d.hp>=before)return;
  if(a.veteranCombatTurn!==turnNum){award(a,1);a.veteranCombatTurn=turnNum;}
  if(d.hp<=0&&d.category!=='structure')award(a,2);
  a.veteranFought=true;
 }
 const spawn=spawnUnit;
 spawnUnit=function(...args){const u=spawn(...args);if(u)attach(u);return u;};
 const canAttack=canUnitAttack;
 canUnitAttack=function(u){return canAttack(u)&&(!enabled()||!eligible(u)||(u.supplyAmmo??3)>0);};
 const consume=consumeAttack;
 consumeAttack=function(u,...args){const before=u.attacksUsed||0;const result=consume(u,...args);if(enabled()&&eligible(u)&&!args[0]&&(u.attacksUsed||0)>before){u.supplyAmmo=Math.max(0,(u.supplyAmmo??3)-1);syncAttackState(u);}return result;};
 const attack=attackUnit;
 attackUnit=function(a,d,...args){const hp=d.hp,used=a.attacksUsed||0;const result=attack(a,d,...args);recordCombat(a,d,hp,used);updateUI();return result;};
 const aiAttack=performAIAttack;
 performAIAttack=function(a,d,...args){const hp=d.hp,used=a.attacksUsed||0;const result=aiAttack(a,d,...args);recordCombat(a,d,hp,used);return result;};
 const rawAttack=getRawAttack;
 getRawAttack=function(a,d){return rawAttack(a,d)*(enabled()?(1+level(a)*.05)*((a.unsuppliedTurns||0)>=4?.7:(a.unsuppliedTurns||0)>=2?.85:1):1);};
 const defense=getDefenseBonus;
 getDefenseBonus=function(u){return defense(u)+(enabled()?level(u)*2:0);};
 const movement=getEffectiveMoveRange;
 getEffectiveMoveRange=function(u){const value=movement(u),penalty=enabled()&&eligible(u)?(u.unsuppliedTurns||0)>=4?2:(u.unsuppliedTurns||0)>=2?1:0:0;return value<=0?value:Math.max(1,value-penalty);};
 const reset=resetTurnState;
 resetTurnState=function(...args){
  if(enabled()&&window.fieldSupply)window.fieldSupply.prepareTurn(turn,u=>supply(u.owner).has(u.y*GRID_WIDTH+u.x));
  if(enabled())for(const u of units){attach(u);if(u.owner!==turn||!eligible(u))continue;
   if(u.veteranFought){award(u,1);u.veteranFought=false;}
   if(u.lastSupplyTick!==turnNum){u.unsuppliedTurns=connected(u)?0:(u.unsuppliedTurns||0)+1;u.lastSupplyTick=turnNum;}
   if(connected(u)){u.supplyAmmo=3;u.unsuppliedTurns=0;}
  }
  return reset(...args);
 };
 const fields=('gameMode gameEra playerFaction selectedMap defenseDifficulty campaignId campaignMission selectedCampaignMission campaignSide campaignTurnsElapsed campaignFiveBridgeheadEstablished campaignArmoryDestroyedByPeople campaignHeadquartersOutcome campaignLandlordOutcome campaignAirfieldOutcome map units gold turn turnNum unitIdCounter strongpoints fieldTrenches vietnamTemporaryBunkers vietnamTraps vietnamUSLosses selectedStrategicSkill strategicSkillNextReady enemyCampaignStrategicSkill enemyCampaignSkillNextReady campaignInfantryAttackBonus campaignInfantryAntiTankBonus artillerySupportActive infantryAssaultActive airLandBattleActive reconRevealUntil enemyMarinesNextReady enemyDefenseSkillNextReady defenseTurnsSurvived headquartersDestructionMarker logEntries gameOver campaignStrategyState campaignStrategyChoice campaignStrategyChoiceKey koreanScenario hangangEventStage hangangBlast afghanProgress afghanExtendedProgress battlePeriodicState battlefieldWrecks selectedBattleArmy enemyBattleArmy enemySecretSkill enemySecretReady enemySecretRevealed vietnamBribeLastTurn skirmishPace ww2SkillState ww2EnemySkill regionalBalanceRound').split(' ');
 // Units removed from the roster; saves made before the removal are converted to their active equivalent on load.
 const RETIRED_UNIT_MIGRATION={kp_is1:'kp_ot34',aa_vehicle:'aa_gun',nva_vintage_aa:'aa_gun',af_mj_at_rifle:'af_mj_rpg',aux_hu_light:'wp_hu_capital',aux_ro_mountain:'wp_ro_guard',aux_pl_skot:'wp_pl_mech',aux_pl_2s1:'gvozdika'};
 function migrateRetiredUnits(list){
  for(const u of list){
   const to=u&&Object.hasOwn(RETIRED_UNIT_MIGRATION,u.type)?RETIRED_UNIT_MIGRATION[u.type]:null,def=to&&UNITS[to];
   if(!def)continue;
   u.type=to;u.category=def.category;u.atk=def.atk;u.moveRange=def.move;u.range=def.range||1;u.minRange=def.minRange||1;u.ignoresDefense=def.ignoresDef||false;
   u.maxHp=def.hp;u.hp=Math.min(Number.isFinite(u.hp)?u.hp:def.hp,def.hp);
  }
 }
 function read(name){try{return eval(name);}catch(e){return undefined;}}
 function write(name,value){try{eval(name+'=value');}catch(e){/* era-specific state does not exist in the other game */}}
 function snapshot(){const state={};for(const name of fields){const value=read(name);if(value!==undefined)state[name]=value;}return {version:1,era:era(),savedAt:Date.now(),width:GRID_WIDTH,height:GRID_HEIGHT,zones:DEPLOY_ZONE,state};}
 function canSave(){return enabled()&&!gameOver&&turn==='player'&&!loading&&!actionMode&&!document.querySelector('dialog[open]')&&!document.querySelector('.overlay.show');}
 function save(slot='manual'){if(slot!=='manual'&&window.firstBattleTutorial&&window.firstBattleTutorial.isActive())return false;
  if(!canSave()){if(slot==='manual')notice('전투 중 아군 턴에서 저장할 수 있습니다.');return false;}
  try{localStorage.setItem(key(slot),JSON.stringify(snapshot()));if(slot==='manual')notice('현재 전투를 저장했습니다.');return true;}catch(e){notice('저장 공간을 사용할 수 없습니다. 브라우저 저장 설정을 확인하세요.');return false;}
 }
 function parse(slot){try{const v=JSON.parse(localStorage.getItem(key(slot))||'null');return v?.version===1&&v.era===era()?v:null;}catch(e){return null;}}
 function load(slot='latest'){
  const candidates=slot==='latest'?[parse('manual'),parse('auto')].filter(Boolean).sort((a,b)=>b.savedAt-a.savedAt):[parse(slot)];
  const saved=candidates[0],s=saved?.state;
  if(!saved||!s){notice('저장된 전투가 없습니다.');return false;}
  if(!['headquarters','defense','campaign'].includes(s.gameMode)||!['nato','soviet'].includes(s.playerFaction)||s.turn!=='player'||!Number.isInteger(saved.width)||!Number.isInteger(saved.height)||saved.width<3||saved.height<3||saved.width>64||saved.height>64||!Array.isArray(s.units)||s.units.length>2000||!Array.isArray(s.map)||s.map.length!==saved.height||s.map.some(r=>!Array.isArray(r)||r.length!==saved.width)){notice('저장 데이터가 올바르지 않습니다.');return false;}
  loading=true;clearTimeout(saveTimer);
  try{
   migrateRetiredUnits(s.units);
   // Initialize scenario definitions first, then restore the exact saved turn without resetting actions.
   for(const name of fields)if(!['units','map'].includes(name)&&Object.hasOwn(s,name))write(name,s[name]);
   if(s.gameMode==='campaign')initCampaignGame();else initGame();
   configureBattlefieldSize(saved.width,saved.height);
   for(const name of fields)if(Object.hasOwn(s,name))write(name,s[name]);
   if(saved.zones){Object.assign(DEPLOY_ZONE.player,saved.zones.player);Object.assign(DEPLOY_ZONE.enemy,saved.zones.enemy);}
   gameSessionToken++;if(typeof skirmishPace!=='undefined'&&skirmishPace)skirmishPace.session=gameSessionToken;
   supplyCache=null;for(const u of units)attach(u);
   document.querySelectorAll('.overlay.show').forEach(n=>n.classList.remove('show'));
   document.querySelectorAll('dialog[open]').forEach(n=>n.close());
   clearSelection();organizePurchaseButtons();render();updateUI();notice('저장된 '+turnNum+'턴 전투를 이어갑니다.');return true;
  }catch(e){notice('전투를 불러오지 못했습니다. '+e.message);return false;}finally{loading=false;}
 }
 function progressUI(){
  const u=getUnitById(selectedUnitId),box=document.getElementById('unitInfo');if(!box||!u)return;
  if(u.category==='air'&&window.fieldSupply?.isProvider(u)){const old=document.getElementById('veteranProgress');if(old)old.remove();const panel=document.createElement('div');panel.id='veteranProgress';panel.style.cssText='margin-top:10px;padding:10px;border:1px solid #6e8763;border-radius:6px;font-size:13px;line-height:1.8';panel.textContent='항공 보급 · 남은 보급 '+(u.supplyStock??window.fieldSupply.maxCapacity(u))+'/'+window.fieldSupply.maxCapacity(u)+' · 범위 '+UNITS[u.type].supplyRadius+'칸 · 아군 본부 중심 3×3칸에서 자동 적재';box.appendChild(panel);window.fieldSupply.decoratePanel(u,box);return;}
  if(!eligible(u))return;
  const old=document.getElementById('veteranProgress');if(old)old.remove();attach(u);
  const rank=level(u),xp=u.veteranXp||0,next=levels[rank+1],percent=next?Math.round((xp-levels[rank])/(next-levels[rank])*100):100;
  const panel=document.createElement('div');panel.id='veteranProgress';panel.style.cssText='margin-top:10px;padding:10px;border:1px solid #6e8763;border-radius:6px;font-size:12px;line-height:1.7';
  const supplied=connected(u);
  panel.innerHTML='<strong>부대 진척도 · '+names[rank]+'</strong><div>'+(next?xp+' / '+next+' 경험치 · 승급까지 '+(next-xp):'12 / 12 경험치 · 최고 등급')+'</div><progress max="100" value="'+percent+'" style="width:100%;height:14px;accent-color:#b5c77d" aria-label="다음 숙련 단계 진행률"></progress><div>공격 +'+rank*5+'% · 방어 +'+rank*2+'</div><div style="color:'+(supplied?'#b9dca2':'#efb08b')+'">보급선 '+(supplied?'연결':'차단')+' · 탄약 '+(u.supplyAmmo??3)+'/3</div><small>전투 참여 +1(턴당 1회), 격파 +2, 전투 후 생존 +1<br>고립 시 탄약 재보급 중단 · 회복량 25%</small>';
  const shortage=u.unsuppliedTurns||0;const warning=document.createElement('div');warning.style.color=shortage>=2?'#edb08b':'#bccbad';warning.textContent='보급 미수령 '+shortage+'턴 · '+(shortage>=4?'공격 −30% · 이동 −2':shortage>=2?'공격 −15% · 이동 −1':'보급 부족 디버프 없음');panel.appendChild(warning);if(window.fieldSupply?.isProvider(u)){const stock=document.createElement('div');stock.textContent='남은 보급 '+(u.supplyStock??window.fieldSupply.maxCapacity(u))+'/'+window.fieldSupply.maxCapacity(u)+' · 보급 범위 '+UNITS[u.type].supplyRadius+'칸';panel.appendChild(stock);}
  box.appendChild(panel);if(window.fieldSupply?.isProvider(u))window.fieldSupply.decoratePanel(u,box);
 }
 function openEncirclementGuide(){const dialog=document.getElementById('quickGameGuide');if(dialog&&!dialog.open)dialog.showModal();}
 function installUI(){
  if(!document.getElementById('encirclementGuideBattleButton')){const panel=document.querySelector('.side-panel');if(panel){const button=document.createElement('button');button.id='encirclementGuideBattleButton';button.type='button';button.className='action-btn';button.textContent='게임 방법';button.onclick=openEncirclementGuide;panel.appendChild(button);}}
  const controls=document.getElementById('battleSaveControls');
  if(controls){let chooser=document.getElementById('veteranUnitPicker');if(!chooser){chooser=document.createElement('select');chooser.id='veteranUnitPicker';chooser.setAttribute('aria-label','부대 진척도 확인');chooser.style.cssText='grid-column:1/-1;max-width:100%;padding:9px;background:#18281e;color:#e4ebdc;border:1px solid #6e8763;border-radius:5px';chooser.onchange=()=>{const u=getUnitById(Number(chooser.value));if(u&&u.owner==='player'&&!u.transportId){selectUnit(u);focusBattlefieldOnTile(u.x,u.y);}};controls.appendChild(chooser);}chooser.replaceChildren();const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='부대 진척도 확인';chooser.appendChild(placeholder);for(const u of units.filter(u=>u.owner==='player'&&eligible(u)&&!u.transportId)){const option=document.createElement('option');option.value=String(u.id);option.textContent=getUnitDisplayName(u.type,u.owner)+' · '+names[level(u)]+' '+(u.veteranXp||0)+'/'+(levels[level(u)+1]||12);chooser.appendChild(option);}chooser.value=selectedUnitId?String(selectedUnitId):'';}

  if(!document.getElementById('battleSaveControls')){
   const panel=document.querySelector('.side-panel');if(panel){const row=document.createElement('div');row.id='battleSaveControls';row.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:6px';
    for(const [text,fn]of [['전투 저장',()=>save()],['불러오기',()=>load('manual')]]){const b=document.createElement('button');b.type='button';b.className='action-btn';b.textContent=text;b.onclick=fn;row.appendChild(b);}const status=document.createElement('small');status.id='battleSaveStatus';status.style.cssText='grid-column:1/-1;font-size:11px;line-height:1.6;color:#b7c7ad';status.textContent='아군 턴 자동 저장 · 저장은 현재 브라우저에 보관';row.appendChild(status);panel.appendChild(row);}
  }
  if(!document.getElementById('continueSavedBattle')){const home=document.querySelector('#homeOverlay .home-actions')||document.querySelector('#homeOverlay .overlay-box')||document.getElementById('homeOverlay');if(home){const b=document.createElement('button');b.id='continueSavedBattle';b.type='button';b.className='home-main-btn';b.style.cssText='margin:12px auto;display:block;max-width:100%;font-size:15px;padding:12px 20px';b.textContent='저장된 전투 이어하기';b.onclick=()=>load();home.appendChild(b);const status=document.createElement('small');status.id='homeSaveStatus';status.style.cssText='display:block;font-size:11px;color:#bcc9b3';status.setAttribute('aria-live','polite');home.appendChild(status);}}
 }
 const ui=updateUI;
 updateUI=function(...args){const result=ui(...args);installUI();if(enabled())progressUI();clearTimeout(saveTimer);if(canSave())saveTimer=setTimeout(()=>save('auto'),300);return result;};
 // Public entry points are useful for the UI and deterministic save round-trip tests.
 window.battleProgression={save,load,connected,supplyRoute,level,award,snapshot,attach,resetCache:()=>{supplyCache=null;}};
 installUI();
})();
