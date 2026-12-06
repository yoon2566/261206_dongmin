// 본부전·방어전은 진영 → 군대 편성 → 스킬 하나 → 전장 순서로 선택한다.
let selectedBattleArmy=null,enemyBattleArmy=null,pendingArmyFaction=null,buildingArmyDeployment=false;
function isArmySelectionBattle(){return ['headquarters','defense'].includes(gameMode);}
function classifyBattleArmy(type,faction){
 const saved=playerFaction;
 try{playerFaction=faction;return getPurchaseArmyGroup(type);}finally{playerFaction=saved;}
}
const armySelectionOverlay=document.createElement('div');armySelectionOverlay.id='armySelectionOverlay';armySelectionOverlay.className='overlay';
armySelectionOverlay.innerHTML=`<div class="overlay-box" style="max-width:850px"><h2 id="armySelectionTitle">군대 편성 선택</h2><p>이번 전투에서 지휘할 군대 하나를 선택하세요.</p><div class="faction-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px"><button class="faction-card nato" style="width:auto;color:inherit" onclick="selectBattleArmy('national')"><div style="font-size:38px">★</div><h3>자국 군대</h3><p>미국 또는 소련 중심의 전력</p><p>기존 보병과 자국 기갑·포병·항공 유닛으로 편성</p></button><button class="faction-card soviet" style="width:auto;color:inherit" onclick="selectBattleArmy('general')"><div style="font-size:38px">◆</div><h3>다목적 군대</h3><p>여러 동맹국을 조합한 전력</p><p>각국 보병·기갑·지원 유닛으로 편성</p></button></div><p style="font-size:13px;color:#b5c0ae;margin-top:20px">선택한 편성으로 시작하며 해당 군대의 병력을 구매합니다.<br>전투 중 편성 변경 불가 · 스킬로 받는 증원은 별도 적용</p><button class="home-back-btn" onclick="backFromArmySelection()">진영 선택으로 돌아가기</button></div>`;
document.body.appendChild(armySelectionOverlay);
armySelectionOverlay.querySelector('p[style]').textContent='선택한 편성으로 시작하며 해당 군대의 병력을 구매합니다. 반대 편성의 항공기·핵심 유닛은 별도 지원 요청으로 확보할 수 있습니다.';
const armySelectionFaction=selectFaction;
selectFaction=function(faction){
 if(!isArmySelectionBattle())return armySelectionFaction(faction);
 if(!['nato','soviet'].includes(faction))return;
 pendingArmyFaction=faction;selectedBattleArmy=null;enemyBattleArmy=null;
 document.getElementById('factionOverlay').classList.remove('show');
 document.getElementById('armySelectionTitle').textContent=(faction==='nato'?'NATO':'바르샤바 조약군')+' · 군대 편성 선택';
 armySelectionOverlay.classList.add('show');
};
function selectBattleArmy(group){
 if(!isArmySelectionBattle()||!['national','general'].includes(group)||!pendingArmyFaction)return;
 selectedBattleArmy=group;enemyBattleArmy=Math.random()<.5?'national':'general';
 purchaseArmyGroup=group;purchaseArmyFaction=pendingArmyFaction;
 armySelectionOverlay.classList.remove('show');armySelectionFaction(pendingArmyFaction);pendingArmyFaction=null;
}
function backFromArmySelection(){armySelectionOverlay.classList.remove('show');pendingArmyFaction=null;document.getElementById('factionOverlay').classList.add('show');}
const armySelectionAvailability=isUnitTypeAvailableToFaction;
const CROSS_ARMY_KEY_UNITS=new Set(['formation_us_armor','formation_nato_mobile','formation_su_guard','formation_warsaw_support','formation_us_engineer','formation_nato_engineer','formation_warsaw_engineer','nato_de_leopard2','nato_uk_challenger','wp_su_t80','wp_pl_t72','m109','m270','gvozdika','bm27','aux_uk_l118','aux_cs_dana','m163','shilka','engineer','logistics']);
function isCrossArmySupport(type,faction){
 const group=faction===playerFaction?selectedBattleArmy:enemyBattleArmy;
 return !!group&&isArmySelectionBattle()&&armySelectionAvailability(type,faction)&&classifyBattleArmy(type,faction)!==group&&(UNITS[type]?.category==='air'||CROSS_ARMY_KEY_UNITS.has(type));
}
isUnitTypeAvailableToFaction=function(type,faction){
 if(!armySelectionAvailability(type,faction))return false;
 if(!isArmySelectionBattle()||UNITS[type]?.category==='structure'||type==='dux')return true;
 const group=faction===playerFaction?selectedBattleArmy:enemyBattleArmy;
 return !group||classifyBattleArmy(type,faction)===group||isCrossArmySupport(type,faction);
};
const armySelectionBuy=buyUnit;
buyUnit=function(type){if(isArmySelectionBattle()&&!isUnitTypeAvailableToFaction(type,playerFaction))return;return armySelectionBuy(type);};
const armySelectionOrganize=organizePurchaseButtons;
organizePurchaseButtons=function(){
 if(isArmySelectionBattle()&&selectedBattleArmy&&purchaseArmyFaction!==playerFaction){purchaseArmyGroup=selectedBattleArmy;purchaseArmyFaction=playerFaction;}
 const result=armySelectionOrganize();
 for(const button of armyTabs.children){button.disabled=false;button.title=isArmySelectionBattle()&&selectedBattleArmy?(button.dataset.army===selectedBattleArmy?'선택한 군대의 구매 목록':'반대 편성의 항공기·핵심 지원 전력 목록'):'';}
 return result;
};
const MIXED_STARTERS={nato:{mbt:'nato_uk_chieftain',medium:'nato_de_m48',light:'nato_fr_amx13',shock:'nato_de_rifle',recon:'aux_uk_ferret',f4_phantom:'air_de_f4f'},soviet:{mbt:'wp_pl_t72',medium:'wp_ro_tr85',light:'aux_hu_fug',shock:'wp_pl_rifle',recon:'aux_hu_fug',mig21:'air_ro_mig21mf'}};
const armySelectionSpawn=spawnUnit;
spawnUnit=function(type,owner,x,y,options){
 if(buildingArmyDeployment&&isArmySelectionBattle()){
  const faction=getFactionKeyForOwner(owner),group=owner==='player'?selectedBattleArmy:enemyBattleArmy;
  if(group==='general'&&MIXED_STARTERS[faction]?.[type])type=MIXED_STARTERS[faction][type];
 }
 return armySelectionSpawn(type,owner,x,y,options);
};
const armySelectionInit=initGame;
initGame=function(){
 if(!isArmySelectionBattle())return armySelectionInit();
 selectedBattleArmy=selectedBattleArmy||'national';enemyBattleArmy=enemyBattleArmy||(Math.random()<.5?'national':'general');
 buildingArmyDeployment=true;
 try{return armySelectionInit();}finally{buildingArmyDeployment=false;}
};
const armySelectionAI=chooseAIProduction;
chooseAIProduction=function(){
 const candidate=armySelectionAI();if(!isArmySelectionBattle()||!enemyBattleArmy)return candidate;
 const faction=getFactionKeyForOwner('enemy');
 if(candidate&&isUnitTypeAvailableToFaction(candidate,faction))return candidate;
 const purchasable=new Set([...document.querySelectorAll('.buy-btn[data-unit-type]')].map(b=>b.dataset.unitType));
 const pool=[...purchasable].filter(type=>type!=='dux'&&UNITS[type]?.category!=='structure'&&isUnitTypeAvailableToFaction(type,faction)&&gold.enemy>=getUnitPurchaseCost(type,'enemy'));
 return pool.length?pool[turnNum%pool.length]:null;
};
const armySelectionReset=resetToFactionSelect;
resetToFactionSelect=function(){selectedBattleArmy=null;enemyBattleArmy=null;pendingArmyFaction=null;buildingArmyDeployment=false;armySelectionOverlay.classList.remove('show');return armySelectionReset();};
const crossArmyOverlay=document.createElement('div');crossArmyOverlay.id='crossArmySupportOverlay';crossArmyOverlay.className='overlay';crossArmyOverlay.style.zIndex='1050';document.body.appendChild(crossArmyOverlay);
const crossArmyButton=document.createElement('button');crossArmyButton.className='unit-action-btn';crossArmyButton.textContent='반대 편성 지원 · 항공기 / 핵심 유닛';crossArmyButton.onclick=()=>openCrossArmySupport();crossArmyButton.style.display='none';armyTabs.after(crossArmyButton);
function openCrossArmySupport(){
 if(!isArmySelectionBattle()||!selectedBattleArmy||gameOver)return;
 crossArmyOverlay.replaceChildren();const box=document.createElement('div');box.className='overlay-box';box.style.cssText='width:min(1000px,94vw);max-width:1000px;max-height:90vh;overflow:auto';
 const heading=document.createElement('h2');heading.textContent=(selectedBattleArmy==='national'?'다목적 군대':'자국 군대')+' 지원 요청';box.appendChild(heading);
 const note=document.createElement('p');note.textContent='선택하지 않은 편성의 항공기와 핵심 전력입니다. 표시된 자금을 지불하고 후방에 배치하세요.';box.appendChild(note);
 const list=document.createElement('div');list.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px';
 const types=Object.keys(UNITS).filter(type=>isCrossArmySupport(type,playerFaction));
 for(const type of types){const d=UNITS[type],price=getUnitPurchaseCost(type,'player'),button=document.createElement('button');button.className='cross-army-choice';button.style.cssText='display:flex;align-items:center;min-height:80px;padding:14px;background:#263c33;color:#e2e8d8;border:1px solid #82936e;border-radius:6px;font:inherit;cursor:pointer';button.disabled=turn!=='player'||gold.player<price;button.textContent=`${getUnitDisplayName(type,'player')} · ${price}G · HP ${d.hp} / 공격 ${d.atk}`;button.onclick=()=>requestCrossArmySupport(type);list.appendChild(button);}
 box.appendChild(list);const close=document.createElement('button');close.className='home-back-btn';close.textContent='전투로 돌아가기';close.onclick=()=>crossArmyOverlay.classList.remove('show');box.appendChild(close);crossArmyOverlay.appendChild(box);crossArmyOverlay.classList.add('show');
}
function requestCrossArmySupport(type){if(!isCrossArmySupport(type,playerFaction)||turn!=='player'||gameOver||gold.player<getUnitPurchaseCost(type,'player'))return;crossArmyOverlay.classList.remove('show');buyUnit(type);}
const crossArmyUpdate=updateUI;
updateUI=function(){const result=crossArmyUpdate();crossArmyButton.style.display=isArmySelectionBattle()&&selectedBattleArmy?'':'none';crossArmyButton.disabled=gameOver||turn!=='player';if(!isArmySelectionBattle()||gameOver)crossArmyOverlay.classList.remove('show');return result;};
