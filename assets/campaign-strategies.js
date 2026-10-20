// 각 캠페인·진영별 2개 전략 스킬. 원작 설정에서 영감을 받은 게임 효과.
let campaignStrategyState={player:{},enemy:{}};
let campaignStrategyChoice={player:null,enemy:null},campaignStrategyChoiceKey='';
const CAMPAIGN_STRATEGIES={
 chinese_civil_war:{nationalist:[{id:'us_aid',name:'미국의 군수 지원',kind:'funds',amount:180,cooldown:4},{id:'national_rally',name:'국민정부 총동원령',kind:'attack',amount:25,cooldown:3}],people:[{id:'people_mobilize',name:'해방구 병력 동원',kind:'summon',category:'infantry',count:2,cooldown:4},{id:'soviet_at',name:'소련의 대전차 지원',kind:'antitank',amount:35,cooldown:3}]},
 slovak_spring:{nationalist:[{id:'free_broadcast',name:'자유 방송의 격려',kind:'heal',amount:40,cooldown:3,image:'assets/skill-free-broadcast-model-v2.svg',imageSize:'detailed'},{id:'civil_supplies',name:'공중 보급',kind:'funds',amount:160,cooldown:4,image:'assets/skill-airdrop-v4-model.svg',imageSize:'detailed'}],people:[{id:'warsaw_armor',name:'바르샤바 기갑 증원',kind:'summon',category:'tank',count:1,cooldown:4,image:'assets/skill-warsaw-reinforcements-model.svg',imageSize:'detailed'},{id:'coordinated_advance',name:'합동 진격 명령',kind:'move',amount:1,cooldown:3,image:'assets/skill-warsaw-coordinated-advance-model.svg',imageSize:'detailed'}]},
 new_order:{nationalist:[{id:'industrial_armor',name:'군수 공장의 전차 증원',kind:'summon',category:'tank',count:1,cooldown:4},{id:'front_reorganize',name:'전선 재편성',kind:'heal',amount:40,cooldown:3}],people:[{id:'reserve_mobilize',name:'예비대 동원령',kind:'summon',category:'infantry',count:2,cooldown:4},{id:'war_industry',name:'전시 산업 동원',kind:'funds',amount:180,cooldown:4}]},
 vietnam_war:{nationalist:[{id:'allied_fire',name:'연합군 화력 조정',kind:'attack',amount:25,cooldown:3},{id:'field_evacuation',name:'야전 의무 후송',kind:'heal',amount:45,cooldown:4}],people:[{id:'jungle_reinforce',name:'정글 침투 증원',kind:'summon',category:'infantry',count:2,cooldown:4},{id:'ambush_command',name:'매복 공격 명령',kind:'attack',amount:30,cooldown:3}]},
 korean_war:{nationalist:[{id:'korean_allied_reinforce',name:'국군·UN군 증원 요청',kind:'summon',category:'infantry',count:2,cooldown:4},{id:'korean_field_support',name:'야전 의료 지원',kind:'heal',amount:50,cooldown:4}],people:[{id:'northern_wave',name:'인민군 예비대 투입',kind:'summon',category:'infantry',count:2,cooldown:4},{id:'mountain_march',name:'산악 우회 기동',kind:'move',amount:1,cooldown:3}]}
};
function getCampaignStrategies(owner='player'){
 if(gameMode!=='campaign')return [];
 const side=owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist';
 return (CAMPAIGN_STRATEGIES[campaignId]?.[side]||[]).map(skill=>{
  const item={...skill};
  if(campaignId==='chinese_civil_war'&&[1,2,3].includes(campaignMission)){
   const early={
    us_aid:{name:'후방 보급 분배',kind:'resupply',amount:60,healing:15,cooldown:4,image:'assets/skill-china-rear-supply-model.svg',imageSize:'detailed'},
    national_rally:{name:'임시 방어진지',kind:'defense',amount:8,cooldown:4,image:'assets/skill-china-field-defense-model.svg',imageSize:'detailed'},
    people_mobilize:{name:'소련의 경화기 지원',kind:'infantryattack',amount:10,cooldown:4,image:'assets/skill-china-dp28-model.svg',imageSize:'detailed'},
    soviet_at:{name:'노획 의약품',kind:'fieldcare',amount:20,cooldown:4,image:'assets/skill-china-captured-medicine-model.svg',imageSize:'detailed'}
   };
   Object.assign(item,early[skill.id]);
  }
  if(campaignId==='vietnam_war'&&campaignMission===3){
   const names={allied_fire:'함상 화력 통제',field_evacuation:'함상 응급 처치',jungle_reinforce:'승선 돌격대 증원',ambush_command:'갑판 돌격 명령'};
   item.name=names[skill.id]||item.name;
  }
  if(campaignId==='new_order'){
   const asia=[3,4].includes(campaignMission);
   if(side==='nationalist')item.name=skill.kind==='summon'?(asia?'일본 대륙군 기갑 증원':'슈페어파 기갑 재편'):(asia?'대륙 병참 의료 지원':'개혁군 전선 재편');
   else item.name=skill.kind==='summon'?(asia?'중국 해방군 총동원':'보어만파 예비대 투입'):(asia?'중국 후방 군수 지원':'보수파 전시 산업 동원');
  }
  if(campaignId==='korean_war'){
   if(skill.kind==='summon')item.name=side==='nationalist'?(campaignMission>=3?'UN군 증원 요청':'국군 예비대 투입'):(campaignMission===5?'중공군 포위 증원':'인민군 예비대 투입');
  }
  return item;
 });
}
function getStrategyLivingUnits(owner){return units.filter(u=>u.owner===owner&&u.hp>0&&!u.transportId&&u.category!=='structure');}
function getStrategyReinforcementType(skill,owner){
 const side=owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist';
 let candidates=getCampaignRoster(side,campaignMission).filter(type=>UNITS[type]?.category===skill.category&&UNITS[type].atk>0);
 candidates=candidates.filter(type=>{
  if(typeof KOREAN_UNIT_CAPS!=='undefined'&&KOREAN_UNIT_CAPS[type]&&units.filter(u=>u.hp>0&&u.owner===owner&&u.type===type).length+skill.count>KOREAN_UNIT_CAPS[type])return false;
  return !(typeof isSlovakEliteUnitCapReached==='function'&&isSlovakEliteUnitCapReached(type,owner));
 });
 if(campaignId==='korean_war'&&side==='nationalist'&&campaignMission>=3&&candidates.includes('kr_un_rifle'))return 'kr_un_rifle';
 if(campaignId==='korean_war'&&side==='people'&&campaignMission===5)return candidates.includes('cp_rifle')?'cp_rifle':null;
 return candidates.sort((a,b)=>UNITS[a].cost-UNITS[b].cost)[0]||null;
}
function strategyDescription(skill,owner='player'){
 if(skill.kind==='resupply')return '즉시 '+skill.amount+'G · 부상 보병 1개 +'+skill.healing+'HP';
 if(skill.kind==='defense')return '다음 자기 턴 시작까지 보병 방어 +'+skill.amount;
 if(skill.kind==='infantryattack')return 'DP-28 경기관총 지원 · 이번 턴 보병 공격 +'+skill.amount;
 if(skill.kind==='infantrymove')return '이번 턴 보병 이동 +1 · 이동 완료 부대의 행동은 회복하지 않음';
 if(skill.kind==='fieldcare')return '부상 보병 1개 +'+skill.amount+'HP · 본부·차량 제외';
 if(skill.kind==='funds')return '즉시 '+skill.amount+'G 지원';
 if(skill.kind==='heal')return '부상 아군 최대 4개 +'+skill.amount+'HP · 체력 비율이 낮은 부대 우선 · 본부 제외';
 if(skill.kind==='summon'){const type=getStrategyReinforcementType(skill,owner);return (type?getUnitDisplayName(type,owner):'배치 가능한 병력')+' '+skill.count+'개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개';}
 if(skill.kind==='move')return '이번 턴 지상군 이동 +'+skill.amount+' · 이동 완료 부대는 행동 회복 없음';
 if(skill.kind==='lightarms')return '이번 턴 보병 공격 +'+skill.amount+' · 소총·기관총 보급';
 if(skill.kind==='antitank')return '이번 턴 보병의 전차 상대 공격 +'+skill.amount;
 return '이번 턴 전투 부대 공격 +'+skill.amount+' · 대공 가능 여부 유지';
}
function canUseCampaignStrategy(id,owner='player'){
 const skill=getCampaignStrategies(owner).find(s=>s.id===id);
 if(!skill||campaignStrategyChoice[owner]!==id||gameOver||turn!==owner||(typeof hangangEventStage!=='undefined'&&hangangEventStage)||turnNum<(campaignStrategyState[owner][id]?.ready||1))return false;
 if(skill.kind==='fieldcare')return getStrategyLivingUnits(owner).some(u=>u.category==='infantry'&&u.hp<u.maxHp);
 if(['defense','infantrymove','infantryattack'].includes(skill.kind))return getStrategyLivingUnits(owner).some(u=>u.category==='infantry');
 if(skill.kind==='heal')return getStrategyLivingUnits(owner).some(u=>u.hp<u.maxHp);
 if(skill.kind==='summon')return !!getStrategyReinforcementType(skill,owner)&&getDeployTiles(owner).length>=skill.count&&units.filter(u=>u.owner===owner&&u.hp>0&&u.campaignSkillSource===id).length+skill.count<=6;
 if(['attack','antitank','move','lightarms'].includes(skill.kind))return getStrategyLivingUnits(owner).length>0;
 return true;
}
function useCampaignStrategy(id,owner='player',ai=false){
 if(owner!=='player'&&!ai)return false;
 if(!canUseCampaignStrategy(id,owner))return false;
 const skill=getCampaignStrategies(owner).find(s=>s.id===id);
 const state={ready:turnNum+skill.cooldown,activeUntil:turnNum+1,kind:skill.kind,amount:skill.amount||0};
 if(['resupply','fieldcare'].includes(skill.kind)){
  if(skill.kind==='resupply')gold[owner]+=skill.amount;
  const patient=getStrategyLivingUnits(owner).filter(u=>u.category==='infantry'&&u.hp<u.maxHp).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
  if(patient)patient.hp=Math.min(patient.maxHp,patient.hp+(skill.kind==='resupply'?skill.healing:skill.amount));
 }
 else if(skill.kind==='funds')gold[owner]+=skill.amount;
 else if(skill.kind==='heal')for(const unit of getStrategyLivingUnits(owner).filter(u=>u.hp<u.maxHp).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp||a.id-b.id).slice(0,4))unit.hp=Math.min(unit.maxHp,unit.hp+skill.amount);
 else if(skill.kind==='summon'){
  const type=getStrategyReinforcementType(skill,owner),tiles=getDeployTiles(owner).slice(0,skill.count);
  for(const tile of tiles)spawnUnit(type,owner,tile.x,tile.y,{purchaseCost:0,campaignSkillSource:id,hasMoved:true,hasAttacked:true,attacksUsed:getAttackLimit({type,category:UNITS[type].category})});
 }
 campaignStrategyState[owner][id]=state;
 addLog(getCampaignSideName(owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist')+' · '+skill.name+'! '+strategyDescription(skill,owner),owner);
 render();updateUI();return true;
}
function getActiveCampaignStrategyBonus(owner,kind){
 if(gameMode!=='campaign'||!CAMPAIGN_STRATEGIES[campaignId])return 0;
 return Object.values(campaignStrategyState[owner]||{}).filter(s=>s.kind===kind&&turnNum<s.activeUntil).reduce((sum,s)=>sum+s.amount,0);
}
const campaignStrategyAttack=getEffectiveAtk;
getEffectiveAtk=function(a,d){const original=campaignStrategyAttack(a,d);if(original<=0)return original;return original+getActiveCampaignStrategyBonus(a.owner,'attack')+(a.category==='infantry'?getActiveCampaignStrategyBonus(a.owner,'infantryattack'):0)+(a.category==='infantry'?getActiveCampaignStrategyBonus(a.owner,'lightarms'):0)+(a.category==='infantry'&&d.category==='tank'?getActiveCampaignStrategyBonus(a.owner,'antitank'):0);};
const campaignStrategyMove=getEffectiveMoveRange;
getEffectiveMoveRange=function(unit){const original=campaignStrategyMove(unit);if(unit.trapImmobilized||['structure','air','naval'].includes(unit.category))return original;if(original<=0)return original;return original+getActiveCampaignStrategyBonus(unit.owner,'move')+(unit.category==='infantry'?getActiveCampaignStrategyBonus(unit.owner,'infantrymove'):0);};
const campaignStrategyDefense=getTileDefenseBonus;
getTileDefenseBonus=function(unit,x,y){return campaignStrategyDefense(unit,x,y)+(unit.category==='infantry'?getActiveCampaignStrategyBonus(unit.owner,'defense'):0);};
const campaignStrategyPanel=document.createElement('div');campaignStrategyPanel.className='info-box campaign-strategy-panel';campaignStrategyPanel.hidden=true;
document.getElementById('skillPanel').after(campaignStrategyPanel);
function updateCampaignStrategyPanel(){
 const skills=getCampaignStrategies().filter(skill=>skill.id===campaignStrategyChoice.player);campaignStrategyPanel.hidden=!skills.length;
 if(!skills.length)return;
 document.getElementById('skillPanel').style.display='none';
 campaignStrategyPanel.replaceChildren();const title=document.createElement('h3');title.textContent='진영 전략 스킬';campaignStrategyPanel.appendChild(title);
 for(const skill of skills){
  const card=document.createElement('div');card.className='campaign-strategy-card';
  const button=document.createElement('button');button.className='unit-action-btn';const remaining=Math.max(0,(campaignStrategyState.player[skill.id]?.ready||1)-turnNum);
  button.textContent=skill.name+(remaining?' · '+remaining+'턴 대기':' · 사용');button.disabled=!canUseCampaignStrategy(skill.id);button.addEventListener('click',()=>useCampaignStrategy(skill.id));
  const detail=document.createElement('p');detail.textContent=strategyDescription(skill)+' · '+skill.cooldown+'턴마다 사용';card.appendChild(button);card.appendChild(detail);campaignStrategyPanel.appendChild(card);
 }
}
const campaignStrategyUpdate=updateUI;
updateUI=function(){campaignStrategyUpdate();updateCampaignStrategyPanel();};
const campaignStrategyInit=initCampaignGame;
initCampaignGame=function(){const key=campaignId+':'+campaignMission+':'+campaignSide;if(key!==campaignStrategyChoiceKey){campaignStrategyChoiceKey=key;campaignStrategyChoice={player:getCampaignStrategies()[0]?.id||null,enemy:getCampaignStrategies('enemy')[Math.floor(Math.random()*2)]?.id||null};}campaignStrategyState={player:{},enemy:{}};if(gameMode==='campaign'&&CAMPAIGN_STRATEGIES[campaignId]){selectedStrategicSkill=null;enemyCampaignStrategicSkill=null;}campaignStrategyInit();if(gameMode==='campaign'&&CAMPAIGN_STRATEGIES[campaignId]){selectedStrategicSkill=null;enemyCampaignStrategicSkill=null;}updateCampaignStrategyPanel();};
const campaignStrategyAI=executeAI;
executeAI=function(){
 if(gameMode==='campaign'&&turn==='enemy'&&!gameOver){const skill=getCampaignStrategies('enemy').find(s=>s.id===campaignStrategyChoice.enemy);if(skill)useCampaignStrategy(skill.id,'enemy',true);}
 return campaignStrategyAI();
};
const campaignStrategyHome=resetToFactionSelect;
resetToFactionSelect=function(){campaignStrategyChoice={player:null,enemy:null};campaignStrategyChoiceKey='';campaignStrategyState={player:{},enemy:{}};campaignStrategyPanel.hidden=true;return campaignStrategyHome();};

// 진영 선택 다음에 2개 중 하나를 확정한 뒤 전투를 시작한다.
let campaignStrategyPendingStart=null;
const campaignStrategySelectDialog=document.createElement('dialog');
campaignStrategySelectDialog.id='campaignStrategySelectDialog';campaignStrategySelectDialog.setAttribute('aria-labelledby','campaignStrategySelectTitle');
campaignStrategySelectDialog.innerHTML='<h2 id="campaignStrategySelectTitle">전략 스킬 선택</h2><p>이번 임무에서 사용할 스킬 하나를 선택하세요. 선택한 스킬만 전투 중 사용할 수 있습니다.</p><div id="campaignStrategyOptions"></div><button type="button" id="campaignStrategyBack">진영 선택으로 돌아가기</button>';
document.body.appendChild(campaignStrategySelectDialog);
const campaignStrategyOriginalStart=startCampaignMission;
startCampaignMission=function(side){
 if(!CAMPAIGN_STRATEGIES[campaignId])return campaignStrategyOriginalStart(side);
 if(!['nationalist','people'].includes(side))return;
 campaignStrategyPendingStart={side,previousMode:gameMode,previousSide:campaignSide,previousMission:campaignMission};
 gameMode='campaign';campaignSide=side;campaignMission=selectedCampaignMission||1;
 const skills=getCampaignStrategies();
 campaignStrategySelectDialog.classList.toggle('campaign-strategy-select-red',side==='people');
 document.getElementById('campaignStrategySelectTitle').textContent=getCampaignSideName(side)+' · 전략 스킬 선택';
 const options=document.getElementById('campaignStrategyOptions');options.replaceChildren();
 for(const skill of skills){
  const button=document.createElement('button');button.type='button';button.className='campaign-strategy-option';
  const icon=document.createElement('span');icon.className='campaign-strategy-option-icon';
  const drawing=document.createElement('img');
  const bormannParty=campaignId==='new_order'&&[1,2,5].includes(campaignMission)&&skill.id==='war_industry';
  const artwork=bormannParty?'skill-bormann-party-control':skill.name.includes('보어만')&&skill.id==='reserve_mobilize'?'skill-bormann-reserves':campaignId==='new_order'&&skill.id==='front_reorganize'&&[1,2].includes(campaignMission)?'skill-front-reorganization':skill.name.includes('슈페어')&&skill.name.includes('기갑')?'skill-speer-armor-reform':campaignId==='new_order'&&campaignMission===3&&campaignSide==='nationalist'&&skill.id==='front_reorganize'?'skill-japan-logistics':skill.kind==='infantryattack'?'skill-dp28':skill.id==='national_rally'?'skill-national-rally':skill.id==='civil_supplies'?'civil-supply-network':skill.id==='free_broadcast'?'skill-broadcast':'skill-'+(skill.kind==='summon'?(skill.category==='tank'?'armor':'infantry'):({resupply:'funds',defense:'infantry',infantrymove:'move',fieldcare:'heal',tno_reform:'armor'}[skill.kind]||skill.kind));
  drawing.src=skill.image||'assets/'+artwork+'.svg';drawing.alt=skill.name+' 스킬 그림';drawing.width=skill.id==='civil_supplies'?160:120;drawing.height=100;if(['skill-speer-armor-reform','skill-front-reorganization','skill-bormann-reserves'].includes(artwork)){drawing.width=230;drawing.height=154;}if(['assets/skill-vietnam-offensive.svg','assets/skill-soviet-equipment.svg','assets/skill-us-eagle.svg'].includes(skill.image)){drawing.width=210;drawing.height=135;}if(skill.image==='assets/skill-us-eagle.svg'){drawing.width=180;drawing.height=180;}if(skill.image==='assets/skill-chiang-national-spirit-v2.png'){drawing.width=120;drawing.height=120;drawing.style.height='120px';drawing.style.objectFit='contain';}
  if(skill.image==='assets/skill-us-eagle-model.svg'){drawing.width=230;drawing.height=150;drawing.style.width='230px';drawing.style.height='150px';drawing.style.objectFit='contain';}
  if(bormannParty){drawing.width=230;drawing.height=154;drawing.style.width='230px';drawing.style.height='154px';drawing.style.objectFit='contain';}
  if(skill.image==='assets/skill-chiang-national-spirit-badge.svg'){drawing.width=180;drawing.height=113;drawing.style.width='180px';drawing.style.height='113px';drawing.style.objectFit='contain';}
  if(skill.image?.startsWith('assets/skill-korea-')){drawing.width=180;drawing.height=120;drawing.style.width='180px';drawing.style.height='120px';drawing.style.objectFit='contain';}
  if(skill.imageSize==='detailed'){drawing.width=230;drawing.height=150;drawing.style.width='230px';drawing.style.height='150px';drawing.style.objectFit='contain';}
  icon.appendChild(drawing);
  const name=document.createElement('strong');name.textContent=skill.name;
  const description=document.createElement('span');description.textContent=strategyDescription(skill)+' · '+skill.cooldown+'턴마다 사용';
  button.appendChild(icon);button.appendChild(name);button.appendChild(description);button.addEventListener('click',()=>chooseCampaignStrategy(skill.id));options.appendChild(button);
 }
 document.getElementById('campaignFactionOverlay').classList.remove('show');campaignStrategySelectDialog.showModal();options.querySelector('button')?.focus();
};
function chooseCampaignStrategy(id){
 if(!campaignStrategyPendingStart||!getCampaignStrategies().some(s=>s.id===id))return false;
 const side=campaignStrategyPendingStart.side;
 campaignStrategyChoiceKey=campaignId+':'+campaignMission+':'+side;
 const enemySkills=getCampaignStrategies('enemy');campaignStrategyChoice={player:id,enemy:enemySkills[Math.floor(Math.random()*enemySkills.length)]?.id||null};
 campaignStrategyPendingStart=null;campaignStrategySelectDialog.close();campaignStrategyOriginalStart(side);return true;
}
function cancelCampaignStrategySelection(){
 if(campaignStrategyPendingStart){const old=campaignStrategyPendingStart;gameMode=old.previousMode;campaignSide=old.previousSide;campaignMission=old.previousMission;campaignStrategyPendingStart=null;}
 campaignStrategySelectDialog.close();document.getElementById('campaignFactionOverlay').classList.add('show');
}
document.getElementById('campaignStrategyBack').addEventListener('click',cancelCampaignStrategySelection);
campaignStrategySelectDialog.addEventListener('cancel',event=>{event.preventDefault();cancelCampaignStrategySelection();});
const campaignStrategyLegacySelect=openCampaignFourSkillSelect;
openCampaignFourSkillSelect=function(){if(gameMode==='campaign'&&CAMPAIGN_STRATEGIES[campaignId]&&campaignStrategyChoice.player){initCampaignGame();return;}return campaignStrategyLegacySelect();};



