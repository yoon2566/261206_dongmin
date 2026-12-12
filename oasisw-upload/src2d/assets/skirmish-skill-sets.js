// Shared player/AI limits: free reinforcements enter inactive and cannot accumulate forever.
const BALANCED_LEGACY_SKILLS={
 intervention:{faction:'nato',kind:'fund',amount:240,cooldown:4,description:'즉시 240G 지원 · 4턴마다 사용'},
 china_intervention:{faction:'soviet',kind:'fund',amount:300,cooldown:5,description:'즉시 300G 지원 · 5턴마다 사용'},
 ploiesti_oil:{faction:'soviet',kind:'fund',amount:260,cooldown:4,description:'즉시 260G 지원 · 4턴마다 사용'},
 marines:{faction:'nato',kind:'summon',type:'marine',count:2,cooldown:5,description:'해병대 2개 · 도착 턴 행동 불가 · 생존 증원 최대 6개 · 5턴마다 사용'},
 rok_intervention:{faction:'nato',kind:'summon',type:'rok_sf',count:1,cooldown:5,description:'특전사 1개 · 방어전 전용 · 도착 턴 행동 불가 · 생존 증원 최대 6개 · 5턴마다 사용 · 가상 설정'},
 iron_mass:{faction:'soviet',kind:'summon',type:'medium',count:1,cooldown:5,description:'중형전차 1대 · 도착 턴 행동 불가 · 생존 증원 최대 6개 · 5턴마다 사용'}
};
function getSkillReinforcementCount(id,owner){return units.filter(u=>u.hp>0&&u.owner===owner&&u.skirmishSkillSource===id).length;}
function spawnSkillReinforcements(id,s,owner){
 const tiles=getDeployTiles(owner);if(tiles.length<s.count||getSkillReinforcementCount(id,owner)+s.count>6)return false;
 for(const tile of tiles.slice(0,s.count))spawnUnit(s.type,owner,tile.x,tile.y,{purchaseCost:0,skirmishSkillSource:id,hasMoved:true,hasAttacked:true,attacksUsed:getAttackLimit({type:s.type,category:UNITS[s.type].category})});
 return true;
}
function executeBalancedLegacySkill(id,owner){if(!isSkillSetBattle())return false;const s=BALANCED_LEGACY_SKILLS[id];if(!s||s.faction!==getFactionKeyForOwner(owner)||(id==='rok_intervention'&&gameMode!=='defense'))return false;if(s.kind==='fund')gold[owner]+=s.amount;else if(!spawnSkillReinforcements(id,s,owner))return false;addLog((owner==='player'?'아군':'적군')+' 스킬: '+s.description,owner);return true;}
// 본부전·방어전: 선택지는 확대하되 전투에는 스킬 하나만 가져간다.
const SKIRMISH_EXTRA_SKILLS = {
 rok_special_deployment:{faction:'nato',name:'한국 특전사 파견(가상)',kind:'summon',type:'rok_sf',count:1,cooldown:4,image:'skill-rok-intervention-model.svg',description:'후방에 대한민국 특전사 1개 증원 · HP 240 · 공격 100 · 빈칸 1개 필요 · 4턴마다 사용 · 가상 설정'},
 spetsnaz_deployment:{faction:'soviet',name:'스페츠나츠 침투조',kind:'summon',type:'spetsnaz',count:2,cooldown:4,image:'skill-korea-frontline-reserves-v2-model.svg',description:'후방에 스페츠나츠 2개 증원 · 각각 HP 150 · 공격 85 · 빈칸 2개 필요 · 4턴마다 사용'},
 british_medical:{faction:'nato',name:'영국 야전병원',kind:'heal',category:'infantry',amount:45,cooldown:4,image:'skill-china-captured-medicine-model.svg',description:'모든 아군 보병 HP 45 회복 · 4턴마다 사용'},
 french_recon:{faction:'nato',name:'프랑스 기동정찰 지원',kind:'summon',type:'recon',count:2,cooldown:4,image:'skill-nato-airland-model.svg',description:'후방에 정찰차 2대 증원 · 빈칸 2개 필요 · 4턴마다 사용'},
 german_repair:{faction:'nato',name:'서독 기갑 정비대',kind:'heal',category:'tank',amount:60,cooldown:4,image:'skill-audit-west-german-repair-model.svg',description:'모든 아군 전차·차량 HP 60 회복 · 4턴마다 사용'},
 allied_artillery:{faction:'nato',name:'연합군 포병 증원',kind:'summon',type:'howitzer',count:1,cooldown:5,image:'skill-allied-howitzer-v5-model.svg',description:'후방에 견인포 1문 증원 · 빈칸 1개 필요 · 5턴마다 사용'},
 warsaw_medical:{faction:'soviet',name:'전선 의무지원',kind:'heal',category:'infantry',amount:50,cooldown:4,image:'skill-china-captured-medicine-model.svg',description:'모든 아군 보병 HP 50 회복 · 4턴마다 사용'},
 warsaw_supply:{faction:'soviet',name:'전선 군수자금 지원',kind:'fund',amount:450,cooldown:4,image:'skill-warsaw-ammo-convoy-v2-model.svg',description:'즉시 보급 자금 450G 확보 · 4턴마다 사용'},
 polish_reserves:{faction:'soviet',name:'폴란드 동원 예비대',kind:'summon',type:'wp_pl_rifle',count:3,cooldown:4,image:'skill-korea-frontline-reserves-v2-model.svg',description:'후방에 폴란드 동원소총중대 3개 증원 · 빈칸 3개 필요 · 4턴마다 사용'},
 warsaw_recovery:{faction:'soviet',name:'예비 경전차 투입',kind:'summon',type:'light',count:1,cooldown:3,image:'skill-soviet-iron-mass.svg',description:'후방에 경전차 1대 증원 · 빈칸 1개 필요 · 3턴마다 사용'}
};
Object.assign(SKIRMISH_EXTRA_SKILLS.spetsnaz_deployment,{count:1,description:'스페츠나츠 1개 증원 · 4턴마다 사용'});
Object.assign(SKIRMISH_EXTRA_SKILLS.rok_special_deployment,{cooldown:5,description:'대한민국 특전사 1개 증원 · 5턴마다 사용 · 가상 설정'});
Object.assign(SKIRMISH_EXTRA_SKILLS.french_recon,{cooldown:5,description:'정찰대 2개 증원 · 5턴마다 사용'});
Object.assign(SKIRMISH_EXTRA_SKILLS.warsaw_supply,{amount:250,cooldown:5,description:'즉시 보급 자금 250G 확보 · 5턴마다 사용'});
Object.assign(SKIRMISH_EXTRA_SKILLS.warsaw_medical,{amount:45});
for(const s of Object.values(SKIRMISH_EXTRA_SKILLS)){
 if(s.kind==='heal'){s.targetLimit=s.category==='tank'?3:4;s.description='부상 '+(s.category==='tank'?'차량':'보병')+' 최대 '+s.targetLimit+'개 · 각각 '+s.amount+'HP 회복 · '+s.cooldown+'턴마다 사용';}
 if(s.kind==='summon')s.description+=' · 도착 턴 행동 불가 · 생존 증원 최대 6개 · 후방 빈칸 필요';
}
// 증원 유닛은 선택적 국가 모델 모듈의 로드 여부에 관계없이 사용할 수 있다.
if(!UNITS.wp_pl_rifle)UNITS.wp_pl_rifle={name:'폴란드 동원소총중대',country:'poland',category:'infantry',cost:55,hp:95,atk:40,move:3,range:2,minRange:1,visSize:18,sym:'PL'};
let skirmishSkillEditor=false;
let enemySecretSkill=null, enemySecretReady=1, enemySecretRevealed=false;
function isSkillSetBattle(){return ['headquarters','defense'].includes(gameMode);}
function skillSetOverlay(faction){return document.getElementById(faction==='nato'?'skillOverlay':'sovietSkillOverlay');}
function readSkillSetCards(faction){return [...skillSetOverlay(faction).querySelectorAll('.skill-card')];}
function getSkillSetIds(faction){return readSkillSetCards(faction).map(card=>card.dataset.skillId).filter(id=>id!=='rok_intervention'||gameMode==='defense').filter(id=>id!=='rok_special_deployment'||gameMode!=='defense');}// 효과가 같은 한국 특전사 스킬은 방어전에는 '방어 증원', 본부전에는 '파견' 하나만 보인다.
function skillSetName(id){return SKIRMISH_EXTRA_SKILLS[id]?.name||document.querySelector(`[data-skill-id="${id}"] .fname`)?.textContent||id;}
function refreshSkillSetPicker(faction){
 const overlay=skillSetOverlay(faction);
 overlay.querySelector('.result').textContent=`${faction==='nato'?'NATO':'바르샤바 조약군'} · 스킬 셋`;
 overlay.querySelector('.detail').textContent=skirmishSkillEditor?'사용할 스킬 하나를 골라 저장하세요. 전투 시작 전 다시 바꿀 수 있습니다.':'이번 전투에서 사용할 스킬 하나를 선택하세요. 상대의 선택은 사용 전까지 비공개입니다.';
 overlay.querySelector('.skill-set-switch').style.display=skirmishSkillEditor?'':'none';
 const ids=getSkillSetIds(faction);
 for(const card of readSkillSetCards(faction)){
  card.style.display=ids.includes(card.dataset.skillId)?'':'none';
  card.classList.toggle('skill-set-saved',card.dataset.skillId===getSavedSkillSet(faction));
 }
}
function getSavedSkillSet(faction){try{return localStorage.getItem('cold-war-skill-set-'+faction);}catch{return null;}}
function openSkirmishSkillSet(faction='nato'){
 skirmishSkillEditor=true;
 for(const side of ['nato','soviet'])skillSetOverlay(side).classList.remove('show');
 refreshSkillSetPicker(faction);skillSetOverlay(faction).classList.add('show');
}
function closeSkirmishSkillSet(){
 for(const side of ['nato','soviet'])skillSetOverlay(side).classList.remove('show');
 if(!skirmishSkillEditor)document.getElementById('factionOverlay').classList.add('show');
 skirmishSkillEditor=false;
}
for(const faction of ['nato','soviet']){
 const overlay=skillSetOverlay(faction),cards=overlay.querySelector('.faction-cards');
 for(const card of cards.querySelectorAll('.skill-card')){
  card.dataset.skillId=card.getAttribute('onclick').match(/selectStrategicSkill\('([^']+)'\)/)[1];
  if(BALANCED_LEGACY_SKILLS[card.dataset.skillId])card.querySelector('.skill-desc').textContent=BALANCED_LEGACY_SKILLS[card.dataset.skillId].description;
  card.setAttribute('role','button');card.tabIndex=0;
  card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click();}};
 }
 for(const [id,s] of Object.entries(SKIRMISH_EXTRA_SKILLS).filter(([,s])=>s.faction===faction)){
  const card=document.createElement('div');card.className=`faction-card ${faction} skill-card`;card.dataset.skillId=id;card.setAttribute('role','button');card.tabIndex=0;
  card.setAttribute('onclick',`selectStrategicSkill('${id}')`);
  card.innerHTML=`<div class="skill-icon"><img src="assets/${s.image}" alt="" width="200" height="138"></div><div class="fname">${s.name}</div><div class="skill-desc">${s.description}</div>`;
  card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click();}};cards.appendChild(card);
 }
 const footer=document.createElement('div');footer.className='skill-set-footer';
 footer.innerHTML=`<button onclick="openSkirmishSkillSet('${faction==='nato'?'soviet':'nato'}')" class="skill-set-switch">${faction==='nato'?'바르샤바 조약군':'NATO'} 스킬 보기</button><button onclick="closeSkirmishSkillSet()">돌아가기</button>`;
 overlay.querySelector('.overlay-box').appendChild(footer);
}
const skillSetStyle=document.createElement('style');skillSetStyle.textContent=`
#skillOverlay .overlay-box,#sovietSkillOverlay .overlay-box{width:min(1180px,94vw);max-width:1180px!important;max-height:90vh;overflow:auto}
#skillOverlay .faction-cards,#sovietSkillOverlay .faction-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
#skillOverlay .skill-card,#sovietSkillOverlay .skill-card{width:auto;min-width:0;padding:18px 12px;box-sizing:border-box}
#skillOverlay .skill-icon img,#sovietSkillOverlay .skill-icon img{width:100%;height:138px;object-fit:contain}
.skill-set-saved{outline:3px solid #d6bd65;outline-offset:2px}.skill-set-footer{display:flex;justify-content:center;gap:12px;margin-top:20px}.skill-set-footer button{padding:10px 20px;background:#263b34;color:#e3e8db;border:1px solid #73846a;border-radius:5px;cursor:pointer}
`;
document.head.appendChild(skillSetStyle);
const skillSetSelectFaction=selectFaction;
selectFaction=function(faction){skirmishSkillEditor=false;skillSetSelectFaction(faction);if(isSkillSetBattle())refreshSkillSetPicker(faction);};
const skillSetSelect=selectStrategicSkill;
selectStrategicSkill=function(id){
 const faction=SKIRMISH_EXTRA_SKILLS[id]?.faction||(['intervention','marines','close_air_support','airland_battle','rok_intervention'].includes(id)?'nato':'soviet');
 if(!getSkillSetIds(faction).includes(id))return;
 if(!skirmishSkillEditor&&(!isSkillSetBattle()||faction!==playerFaction))return;
 try{localStorage.setItem('cold-war-skill-set-'+faction,id);}catch{}
 if(skirmishSkillEditor){closeSkirmishSkillSet();return;}
 if(!SKIRMISH_EXTRA_SKILLS[id])return skillSetSelect(id);
 selectedStrategicSkill=id;
 skillSetOverlay(faction).classList.remove('show');document.getElementById('mapOverlay').classList.add('show');
};
function executeExtraSkirmishSkill(id,owner){
 if(!isSkillSetBattle())return false;
 const s=SKIRMISH_EXTRA_SKILLS[id];if(!s||s.faction!==getFactionKeyForOwner(owner))return false;
 if(s.kind==='fund')gold[owner]+=s.amount;
 if(s.kind==='heal'){
  const targets=units.filter(u=>u.owner===owner&&u.hp>0&&!u.transportId&&u.category===s.category&&u.hp<u.maxHp).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp||a.id-b.id).slice(0,s.targetLimit);
  if(!targets.length)return false;
  for(const u of targets)u.hp=Math.min(u.maxHp,u.hp+s.amount);
 }
 if(s.kind==='summon'){
  if(!UNITS[s.type])return false;
  if(!spawnSkillReinforcements(id,s,owner))return false;
 }
 addLog(`${owner==='enemy'?'적군':'아군'} 스킬 공개: ${s.name} · ${s.description}`,owner);return true;
}
const skillSetUse=useStrategicSkill;
useStrategicSkill=function(){
 const legacy=BALANCED_LEGACY_SKILLS[selectedStrategicSkill];
 if(legacy&&isSkillSetBattle()){
  if(gameOver||turn!=='player'||turnNum<strategicSkillNextReady)return;
  if(!executeBalancedLegacySkill(selectedStrategicSkill,'player')){addLog('스킬 사용 불가: 후방 빈칸 또는 생존 증원 6개 제한을 확인하세요.','system');return;}
  strategicSkillNextReady=turnNum+legacy.cooldown;render();updateUI();return;
 }
 const s=SKIRMISH_EXTRA_SKILLS[selectedStrategicSkill];
 if(!s||!isSkillSetBattle())return skillSetUse();
 if(gameOver||turn!=='player'||turnNum<strategicSkillNextReady)return;
 if(!executeExtraSkirmishSkill(selectedStrategicSkill,'player')){addLog('스킬 사용 불가: 회복할 부대 또는 필요한 후방 빈칸을 확인하세요.','system');return;}
 strategicSkillNextReady=turnNum+s.cooldown;render();updateUI();
};
const skillSetInit=initGame;
initGame=function(){
 enemySecretSkill=null;enemySecretReady=1;enemySecretRevealed=false;
 if(isSkillSetBattle()){
  const faction=playerFaction==='nato'?'soviet':'nato';
  const pool=getSkillSetIds(faction).filter(id=>Object.hasOwn(SKIRMISH_EXTRA_SKILLS,id)||(id==='rok_intervention'&&gameMode==='defense'));// 방어전의 적 NATO도 한국 특전사 방어 증원을 쓸 수 있다.
  enemySecretSkill=pool[Math.floor(Math.random()*pool.length)];
 }
 return skillSetInit();
};
const skillSetDefenseAI=useAIDefenseFactionSkill,skillSetMarineAI=useAIMarineReinforcement;
useAIDefenseFactionSkill=function(){
 if(!isSkillSetBattle())return skillSetDefenseAI();
 if(!enemySecretSkill||turnNum<enemySecretReady||gameOver)return false;
 const legacy=BALANCED_LEGACY_SKILLS[enemySecretSkill];
 if(!(legacy?executeBalancedLegacySkill(enemySecretSkill,'enemy'):executeExtraSkirmishSkill(enemySecretSkill,'enemy')))return false;
 enemySecretRevealed=true;enemySecretReady=turnNum+(legacy||SKIRMISH_EXTRA_SKILLS[enemySecretSkill]).cooldown;return true;
};
useAIMarineReinforcement=function(){return isSkillSetBattle()?false:skillSetMarineAI();};
const skillSetUpdate=updateUI;
updateUI=function(){
 const result=skillSetUpdate();if(!isSkillSetBattle()){const old=document.getElementById('enemySecretSkillStatus');if(old)old.style.display='none';return result;}
 const s=SKIRMISH_EXTRA_SKILLS[selectedStrategicSkill],panel=document.getElementById('skillPanel');
 const legacy=BALANCED_LEGACY_SKILLS[selectedStrategicSkill];if(legacy){document.getElementById('btnStrategicSkill').textContent=skillSetName(selectedStrategicSkill)+' 사용';const ready=turnNum>=strategicSkillNextReady;const space=legacy.kind!=='summon'||(getDeployTiles('player').length>=legacy.count&&getSkillReinforcementCount(selectedStrategicSkill,'player')+legacy.count<=6);document.getElementById('btnStrategicSkill').disabled=gameOver||turn!=='player'||!ready||!space;document.getElementById('skillStatus').textContent=(ready?'':'재사용까지 '+(strategicSkillNextReady-turnNum)+'턴 · ')+legacy.description;}
 if(s){
  panel.style.display='';const button=document.getElementById('btnStrategicSkill'),status=document.getElementById('skillStatus');
  const ready=turnNum>=strategicSkillNextReady;
  button.textContent=s.name+' 사용';button.disabled=gameOver||turn!=='player'||!ready;
  status.textContent=ready?s.description:`재사용까지 ${strategicSkillNextReady-turnNum}턴 · ${s.description}`;
 }
 let secret=document.getElementById('enemySecretSkillStatus');
 if(!secret){secret=document.createElement('p');secret.id='enemySecretSkillStatus';secret.style.cssText='font-size:12px;color:#a5b4aa;margin-top:10px';panel.appendChild(secret);}
 secret.style.display='';
 secret.textContent=enemySecretRevealed?`상대 스킬 공개: ${skillSetName(enemySecretSkill)}`:'상대 스킬: 비공개 · 사용 시 공개';return result;
};
