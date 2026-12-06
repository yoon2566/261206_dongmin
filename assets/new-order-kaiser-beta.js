// 신질서 새 세계관 (베타 전용 · cold-war-beta.html 에서만 불러온다)
// 1938년 장군들의 쿠데타로 황제가 돌아온 독일 제국. 1962년 황제 빌헬름 3세가 쓰러지자
// 프랑스 레지스탕스·영국·소련 잔존군이 "독립 연합"으로 일어선다.
// 1·2·5임무: 독일 제국군(방어) vs 독립 연합(공격)
// 3·4임무: 이탈리아 vs 아프리카 주둔군 (2단계에서 만든다 · 지금은 준비 중)
(function(){
if(window.coldWarEdition!=='beta')return;
const isNewOrder=()=>gameMode==='campaign'&&campaignId==='new_order';
const isGermanFront=m=>[1,2,5].includes(m);

// ── 1. 이름 바꾸기 사전 (긴 말부터 바꾼다) ─────────────────────────────
const KAISER_TEXT=[
 ['하이드리히 SS 돌격단','자유 프랑스 특수전조'],['괴링 국방군 기갑여단','영국 치프틴 기갑대'],['부르군트 기사단 기갑대','소련 잔존군 주력전차대'],
 ['보어만 당근위대','영국 원정군 보병대'],['괴링 공군강하엽병','영국 SAS 특수전조'],['보어만 Me 262 요격비행단','자유 프랑스 미라주 전투비행대'],['보어만 Me 264 중폭격비행단','소련 잔존군 Il-28 폭격대'],
 ['슈페어 Ho 229 개혁전투비행단','제국 Ho 229 전투비행단'],['슈페어 Ar 234 전술폭격비행단','제국 Ar 234 전술폭격비행단'],['슈페어 학생동맹','제국 학도의용대'],
 ['슈페어 개혁파','독일 제국군'],['보어만 보수파','독립 연합'],['슈페어파','제국군'],['보어만파','독립 연합군'],['슈페어의','제국군의'],['슈페어','제국군'],['보어만','독립 연합'],
 ['게르마니아 중앙통수부','베를린 제국 통수부'],['게르마니아','베를린'],['중앙통수부','제국 통수부'],['베를린 중앙방송청','베를린 제국방송청'],
 ['독일 내전 최종전','제국 독립전쟁 최종전'],['독일 내전','제국 독립전쟁'],['개혁정부','제국 정부'],
 ['학생들의 사보타주','보급선 단절'],['학생 사보타주','보급선 단절'],['흑적금 기사단의 감시','황위 계승 혼란'],['당 관료조직 장악','지하 보급망 재건'],['당 사령부','연합 사령부'],
 ['개혁군','제국군'],['보수파 ',''],['보수파','독립 연합'],
 // 캠페인 이름: 신질서 → 구질서의 종말
 ['신질서','구질서의 종말']
];
const CAMPAIGN_TITLE='구질서의 종말';
if(typeof CAMPAIGN_ARCHIVE_NAMES!=='undefined')CAMPAIGN_ARCHIVE_NAMES.new_order=CAMPAIGN_TITLE;
function kaiserText(s){if(typeof s!=='string')return s;for(const [a,b] of KAISER_TEXT)s=s.split(a).join(b);return s.replace(/TNO\s*/g,'');}

// ── 2. 임무·목표 이름 ─────────────────────────────────────────────────
Object.assign(NEW_ORDER_MISSION_TITLES,{1:'황제가 쓰러진 밤',2:'엘베강의 철로',3:'아프리카 전선 ① (준비 중)',4:'아프리카 전선 ② (준비 중)',5:'베를린 최종전'});
Object.assign(NEW_ORDER_OBJECTIVE_NAMES,{1:'베를린 제국방송청',2:'마그데부르크 군수사령부',5:'베를린 제국 통수부'});

// ── 3. 유닛 이름 ──────────────────────────────────────────────────────
const EMPIRE_UNIT_NAMES={tno_studentenbund:'제국 학도의용대',tno_reform_panzergrenadier:'제국 장갑척탄병',tno_leopard_proto:'레오파르트 시제전차대대',tno_luchs_recon:'룩스 장갑정찰대',tno_speer_ho229:'제국 Ho 229 전투비행단',tno_speer_ar234:'제국 Ar 234 전술폭격비행단',
 tno_bormann_guard:'제국 근위보병',tno_goring_panzer:'제국 중기갑여단',tno_fallschirmjager:'제국 강하엽병',tno_ss_sturmgruppe:'제국 돌격단',tno_ordenspanzer:'제국 초중전차대',tno_bormann_me262:'제국 Me 262 요격비행단',tno_bormann_me264:'제국 Me 264 중폭격비행단'};
for(const [type,name] of Object.entries(EMPIRE_UNIT_NAMES)){
 if(!UNITS[type])continue;UNITS[type].name=name;
 if(UNITS[type].atkNote)UNITS[type].atkNote=UNITS[type].atkNote.replace(/TNO\s*(개혁파|개혁군|개혁정부|보수파|군국파|SS파)\s*/,'제국군 ');
 for(const label of document.querySelectorAll(`.buy-btn[data-unit-type="${type}"] .unit-name`))label.textContent=name;
}
// 독립 연합이 쓰는 기본 보병: 영국 원정군(카셀 모듈) → 없으면 일반 충격보병
const COALITION_INFANTRY=UNITS.ks_uk_bef?'ks_uk_bef':'shock';
NEW_ORDER_UNIT_NAMES.nationalist={hq:'제국 사령부',tno_studentenbund:'제국 학도의용대',tno_reform_panzergrenadier:'제국 장갑척탄병',tno_leopard_proto:'레오파르트 시제전차대대',tno_luchs_recon:'룩스 장갑정찰대',tno_speer_ho229:'제국 Ho 229 전투비행단',tno_speer_ar234:'제국 Ar 234 전술폭격비행단',shock:'제국 기계화척탄병',trench:'제국 베를린 수비대',recon:'제국 정찰대',logistics:'제국 군수대',apc:'제국 HS.30',m3_bradley:'제국 시험형 보병전투차',medium:'제국 레오파르트 대대',mbt:'제국 E-50M 대대',howitzer:'제국 FH70 포대',m109:'제국 PzH 자주포대',m163:'제국 게파트 대공대'};
NEW_ORDER_UNIT_NAMES.people={hq:'독립 연합 사령부',[COALITION_INFANTRY]:'영국 원정군 보병대',nato_uk_chieftain:'영국 치프틴 기갑대',nato_uk_sas:'영국 SAS 특수전조',nato_uk_milan:'영국 MILAN 대전차반',nato_fr_special:'자유 프랑스 특수전조',nato_fr_amx13:'자유 프랑스 AMX-13',air_fr_mirage3:'자유 프랑스 미라주 전투비행대',il28:'소련 잔존군 Il-28 폭격대',engineer:'레지스탕스 파괴공작조',atgm:'레지스탕스 대전차조',spetsnaz:'소련 잔존군 스페츠나츠',bmp2:'소련 잔존군 BMP-2',medium:'소련 잔존군 T-55 대대',mbt:'소련 잔존군 T-64 대대',gvozdika:'소련 잔존군 자주포대',bm27:'소련 잔존군 로켓포대',shilka:'소련 잔존군 대공전차'};

// ── 4. 독립 연합 편성 (프랑스·영국·소련 잔존군) ───────────────────────
const COALITION_ROSTER_BASE=[COALITION_INFANTRY,'nato_fr_special','nato_uk_sas','nato_fr_amx13','nato_uk_milan','air_fr_mirage3','engineer','atgm','bmp2','medium','gvozdika'];
NEW_ORDER_ROSTERS[1].people=COALITION_ROSTER_BASE.filter(t=>UNITS[t]);
NEW_ORDER_ROSTERS[2].people=[...COALITION_ROSTER_BASE,'nato_uk_chieftain','il28','spetsnaz','mbt','bm27','shilka'].filter(t=>UNITS[t]);
NEW_ORDER_ROSTERS[5].people=[...COALITION_ROSTER_BASE,'nato_uk_chieftain','il28','spetsnaz','mbt','bm27','shilka'].filter(t=>UNITS[t]&&t!=='medium');
// 시작 부대: 옛 보어만 진영 유닛을 같은 역할의 연합 유닛으로 바꾼다. 싸게 바뀐 만큼 자금으로 돌려준다.
const COALITION_SWAP={tno_bormann_guard:COALITION_INFANTRY,tno_goring_panzer:'nato_uk_chieftain',tno_fallschirmjager:'nato_uk_sas',tno_ss_sturmgruppe:'nato_fr_special',tno_ordenspanzer:'mbt',tno_bormann_me262:'air_fr_mirage3',tno_bormann_me264:'il28'};
let swapRefund=null;
const kaiserSpawn=spawnUnit;
spawnUnit=function(type,owner,x,y,options){
 if(swapRefund&&COALITION_SWAP[type]&&UNITS[COALITION_SWAP[type]]){
  const next=COALITION_SWAP[type];swapRefund[owner]=(swapRefund[owner]||0)+Math.max(0,(UNITS[type].cost||0)-(UNITS[next].cost||0));type=next;
 }
 return kaiserSpawn.call(this,type,owner,x,y,options);
};

// 독립 연합은 게임 안에서 "소련 진영"으로 처리돼서 영국·프랑스 유닛이 구매 목록에서 숨겨진다.
// 신질서 1·2·5임무에서는 진영 대신 그 임무의 편성표(로스터)로 구매 가능 여부를 정한다.
const kaiserAvailable=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,factionKey){
 if(isNewOrder()&&isGermanFront(campaignMission)&&UNITS[type]?.category!=='structure'){
  const side=factionKey===playerFaction?campaignSide:(campaignSide==='nationalist'?'people':'nationalist');
  if(getCampaignRoster(side,campaignMission).includes(type))return true;
 }
 return kaiserAvailable.apply(this,arguments);
};

// 5임무 전용 스킬: TNO 인물 이름을 빼고, 연합 예비대는 연합 보병을 부른다.
if(typeof TNO_MISSION_UNIQUE_SKILLS!=='undefined'&&TNO_MISSION_UNIQUE_SKILLS[5]){
 const [reform,economy]=TNO_MISSION_UNIQUE_SKILLS[5].nationalist,[reserve,network]=TNO_MISSION_UNIQUE_SKILLS[5].people;
 if(reform)reform.name='제국 군제개혁';if(economy)economy.name='전시 경제 동원';
 if(reserve){reserve.name='레지스탕스 총동원';reserve.preferredType=COALITION_INFANTRY;}
 if(network)network.name='지하 보급망 재건';
}

// 베타의 보급 차량 모듈은 무장 보급차량을 "전차"로 분류해서, 기갑 증원 스킬이 보급차를 부르는 문제가 있다.
if(typeof getStrategyReinforcementType==='function'){
 const kaiserReinforcement=getStrategyReinforcementType;
 getStrategyReinforcementType=function(skill,owner){
  const type=kaiserReinforcement.apply(this,arguments);
  if(!isNewOrder()||!type||!type.startsWith('supply_'))return type;
  const side=owner==='player'?campaignSide:(campaignSide==='nationalist'?'people':'nationalist');
  return getCampaignRoster(side,campaignMission).filter(t=>UNITS[t]?.category===skill.category&&UNITS[t].atk>0&&!t.startsWith('supply_')).sort((a,b)=>UNITS[a].cost-UNITS[b].cost)[0]||null;
 };
}

// ── 5. 3·4임무는 2단계(이탈리아 vs 아프리카 주둔군)까지 잠가 둔다 ────────
const kaiserSelectMission=selectCampaignMission;
selectCampaignMission=function(mission,id=campaignId){
 if(id==='new_order'&&[3,4].includes(mission)){
  const status=document.getElementById('campaignStatus');
  if(status)status.textContent='아프리카 전선(이탈리아 vs 아프리카 주둔군)은 다음 단계에서 만들 예정이에요 · 지금은 1·2·5임무를 해 보세요';
  return;
 }
 const result=kaiserSelectMission.apply(this,arguments);
 if(id==='new_order')for(const el of [document.getElementById('campaignStatus'),document.getElementById('campaignFactionDetail')])if(el&&el.textContent.includes('신질서'))el.textContent=kaiserText(el.textContent);
 return result;
};

// ── 6. 전투 시작: 시작 부대 교체 · 이름 바꾸기 ─────────────────────────
const kaiserInit=initCampaignGame;
initCampaignGame=function(){
 const german=campaignId==='new_order'&&isGermanFront(campaignMission);
 swapRefund=german?{}:null;
 try{return kaiserInit.apply(this,arguments);}
 finally{
  if(swapRefund)for(const [owner,amount] of Object.entries(swapRefund))if(amount>0&&gold[owner]!==undefined)gold[owner]+=amount;
  swapRefund=null;
  if(german&&typeof updateUI==='function')updateUI();
 }
};

// ── 7. 진영 이름 · 진영 선택 화면 ─────────────────────────────────────
const kaiserSideName=getCampaignSideName;
getCampaignSideName=function(side){
 if(isNewOrder()&&isGermanFront(campaignMission))return side==='nationalist'?'독일 제국군':'독립 연합';
 return kaiserSideName.apply(this,arguments);
};
const kaiserFactionSelect=openCampaignFactionSelect;
openCampaignFactionSelect=function(){
 const result=kaiserFactionSelect.apply(this,arguments);
 const m=selectedCampaignMission;
 if(campaignId!=='new_order'||!isGermanFront(m))return result;
 const turns=getCampaignTurnLimit(m),target=NEW_ORDER_OBJECTIVE_NAMES[m];
 const set=(id,html)=>{const el=document.getElementById(id);if(el)el.innerHTML=html;};
 set('campaignFactionTitle',`${CAMPAIGN_TITLE} · 제${m}임무 진영 선택`);
 const detail=document.getElementById('campaignFactionDetail');if(detail)detail.textContent=kaiserText(detail.textContent);
 set('campaignNationalistName','독일 제국군');set('campaignPeopleName','독립 연합');
 set('campaignNationalistRole','빌헬름 3세의 제국 · 방어군');set('campaignPeopleRole','프랑스·영국·소련 잔존군 · 공격군');
 const empire={
  1:'황제 빌헬름 3세가 쓰러진 밤, 제국군은 혼란을 막으려고 베를린 제국방송청을 지킵니다. 장갑척탄병과 레오파르트 전차로 봉기를 막으십시오.',
  2:'제국군이 자주포와 군수 부대로 엘베강 철로를 지킵니다. 이 철로가 끊기면 제국 서쪽이 고립됩니다.',
  5:'제국의 모든 기갑·항공 전력이 베를린에 모입니다. 제국의 운명이 걸린 마지막 방어전입니다.'
 }[m];
 const coalition={
  1:'황제가 쓰러진 밤, 프랑스 레지스탕스와 영국군, 소련 잔존군이 함께 일어섭니다. 제국방송청을 점령해 독립을 선포하십시오.',
  2:'영국 치프틴 전차와 소련 잔존군 로켓포가 엘베강 철로를 끊어 제국의 보급을 막습니다.',
  5:'독립 연합의 모든 군대가 베를린으로 진격합니다. 제국을 끝낼 마지막 싸움입니다.'
 }[m];
 // 받침이 있으면 "을", 없으면 "를" (제국방송청을 / 제국 통수부를)
 const code=target.charCodeAt(target.length-1)-0xAC00,objectParticle=code>=0&&code<11172&&code%28===0?'를':'을';
 set('campaignNationalistDesc',`${empire}<br><b>목표: ${target}${objectParticle} ${turns}턴 동안 사수</b>`);
 set('campaignPeopleDesc',`${coalition}<br><b>목표: ${turns}턴 안에 ${target} 파괴</b>`);
 return result;
};

// ── 8. 전투 기록 · 결과 화면 · 진영 디버프 · 전략 스킬 이름 ─────────────
const kaiserLog=addLog;
addLog=function(message,...rest){return kaiserLog.call(this,isNewOrder()?kaiserText(message):message,...rest);};
new MutationObserver(()=>{
 if(!isNewOrder()||!document.getElementById('victoryOverlay').classList.contains('show'))return;
 for(const id of ['victoryText','victoryDetail']){const el=document.getElementById(id);const t=kaiserText(el.textContent);if(t!==el.textContent)el.textContent=t;}
}).observe(document.getElementById('victoryOverlay'),{attributes:true,attributeFilter:['class']});
if(typeof TNO_FACTION_SKILLS!=='undefined')for(const side of Object.values(TNO_FACTION_SKILLS))for(const s of side){s.name=kaiserText(s.name);s.description=kaiserText(s.description);}
if(typeof getCampaignStrategies==='function'){
 const kaiserStrategies=getCampaignStrategies;
 getCampaignStrategies=function(){const list=kaiserStrategies.apply(this,arguments);return isNewOrder()?list.map(s=>({...s,name:kaiserText(s.name),description:kaiserText(s.description)})):list;};
}
if(typeof strategyDescription==='function'){
 const kaiserStrategyText=strategyDescription;
 strategyDescription=function(){const t=kaiserStrategyText.apply(this,arguments);return isNewOrder()?kaiserText(t):t;};
}
const kaiserUI=updateUI;
updateUI=function(){
 const result=kaiserUI.apply(this,arguments);
 if(isNewOrder()){
  // 진영 약점 패널, 진영 스킬 패널: 원래 코드가 매번 옛 이름으로 다시 그리므로 그린 뒤에 바꾼다.
  const panels=[typeof tnoFrictionPanel!=='undefined'?tnoFrictionPanel:null,typeof tnoFactionSkillsPanel!=='undefined'?tnoFactionSkillsPanel:null];
  for(const panel of panels){
   if(!panel||panel.hidden)continue;
   const html=kaiserText(panel.innerHTML).replace('제국 독립전쟁 · 진영 디버프','제국 독립전쟁 · 진영 약점');
   if(html!==panel.innerHTML)panel.innerHTML=html;
  }
  // 위쪽 상태 줄 "신질서 1/5 · ..." → "구질서의 종말 1/5 · ..."
  const mode=document.getElementById('modeDisplay');
  if(mode&&mode.textContent.includes('신질서'))mode.textContent=kaiserText(mode.textContent);
 }
 return result;
};

// ── 9. 캠페인 카드 · 세계관 설명창 ─────────────────────────────────────
const card=document.getElementById('newOrderCampaign');
if(card){
 const img=card.querySelector('img');if(img){img.src='assets/campaign-kaiser-cover.svg?v=6';img.alt='흑백 보도사진 느낌: 연기 덮인 베를린, 돌계단 위에 쓰러진 왕관, 프랑스·영국·소련 잔존군의 깃발';
  // 옛 TNO 로고(정사각형)용 "contain" 설정을 풀어서 사진이 카드를 꽉 채우게 한다.
  img.style.setProperty('object-fit','cover','important');img.style.setProperty('object-position','center 40%','important');}
 const name=card.querySelector('.campaign-name');if(name)name.textContent=CAMPAIGN_TITLE;
 const number=card.querySelector('.campaign-number');if(number)number.textContent='ALTERNATE CAMPAIGN 01 · BETA';
 const desc=card.querySelector('.campaign-desc');if(desc)desc.textContent='가상 역사 · 1962년, 황제 빌헬름 3세가 쓰러진 독일 제국. 점령당한 나라들이 독립을 위해 일어서고, 남쪽에서는 이탈리아가 아프리카 식민지를 되찾으려 한다.';
 card.closest('.campaign-chronology-entry')?.classList.add('kaiser-beta-visible');
 const entry=card.closest('.campaign-chronology-entry');
 if(entry){entry.hidden=false;entry.setAttribute('aria-label',`가상 역사 · ${CAMPAIGN_TITLE}`);const era=entry.querySelector('h3');if(era)era.textContent=`가상 역사 · ${CAMPAIGN_TITLE}`;}
}
document.getElementById('newOrderCampaignMissions')?.setAttribute('aria-label',`${CAMPAIGN_TITLE} 임무 목록`);
for(const el of document.querySelectorAll('.campaign-mission[data-campaign-id="new_order"]')){
 const m=Number(el.dataset.campaignMission),strong=el.querySelector('strong');
 el.replaceChildren(strong||'',NEW_ORDER_MISSION_TITLES[m].replace(' (준비 중)',''));
 if([3,4].includes(m)){el.classList.add('kaiser-locked');el.title='다음 단계에서 만들 예정이에요';const tag=document.createElement('small');tag.textContent='준비 중';el.appendChild(tag);}
}
if(typeof newOrderLoreDialog!=='undefined'){
 newOrderLoreDialog.innerHTML=`<article class="new-order-lore">
 <div class="new-order-lore-kicker">THE END OF THE OLD ORDER · ALTERNATE HISTORY · BETA</div>
 <h2 id="newOrderLoreTitle">${CAMPAIGN_TITLE} — 황제가 쓰러진 밤</h2>
 <p class="new-order-lore-lead">만약 1938년, 독일 장군들이 히틀러를 몰아내고 황제를 다시 세웠다면?</p>
 <p>1938년 9월, 독일 장군들은 실제로 히틀러를 체포하려는 계획을 세웠지만 실행하지 못했습니다. 이 캠페인은 <strong>그 계획이 성공했다면</strong>이라는 가정에서 출발하는 가상 역사입니다. 다시 세워진 독일 제국은 전쟁에서 이겨 유럽을 지배합니다.</p>
 <div class="new-order-lore-fronts">
  <section><span>01 · 02 · 05</span><h3>제국 독립전쟁</h3><p>1962년, 황제 빌헬름 3세가 쓰러지자 점령당한 나라들이 일어섭니다. 프랑스 레지스탕스, 영국군, 소련 잔존군이 <b>독립 연합</b>을 만들어 독일 제국군과 싸웁니다.</p></section>
  <section><span>03 · 04</span><h3>아프리카 전선 <small>(준비 중)</small></h3><p>독일의 동맹 이탈리아가 잃어버린 아프리카 식민지를 되찾으려 합니다. 아프리카에 남은 프랑스·영국 주둔군이 이를 막습니다.</p></section>
 </div>
 <p class="new-order-lore-note">빌헬름 3세와 독립 연합, 이 캠페인의 이야기는 모두 이 게임을 위해 만든 가상 설정입니다. 실제 역사를 그대로 재현하지 않습니다.</p>
 <div class="new-order-lore-actions"><button type="button" id="newOrderLoreContinue">세계관 확인 · 임무 선택으로</button></div>
 </article>`;
 newOrderLoreDialog.setAttribute('aria-labelledby','newOrderLoreTitle');
 document.getElementById('newOrderLoreContinue').addEventListener('click',()=>newOrderLoreDialog.close());
}
const style=document.createElement('style');
style.textContent=`.campaign-chronology-entry.kaiser-beta-visible{display:block!important}
.campaign-mission.kaiser-locked{opacity:.5;cursor:not-allowed}
.campaign-mission.kaiser-locked small{display:block;font-size:10px;color:#e0b070}`;
document.head.appendChild(style);
})();
