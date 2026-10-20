// TNO 독일 내전의 내부 마찰. 대아 대전(3·4임무)에는 적용하지 않는다.
let tnoInternalFrictionState=null;
function hasTnoInternalFriction(){return gameMode==='campaign'&&campaignId==='new_order'&&[1,2,5].includes(campaignMission);}
function getTnoFrictionSide(owner){return owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist';}
function isStudentSabotageSuppressed(owner){return !!tnoInternalFrictionState&&turnNum<(tnoInternalFrictionState.suppressedUntil[owner]||0);}
// 당 조직·관료망을 장악하는 보어만의 정치적 역할을 게임 능력으로 재구성.
if(typeof TNO_FACTION_SKILLS!=='undefined'){
 const apparatus=TNO_FACTION_SKILLS.people.find(s=>s.id==='bormann_reserve');
 if(apparatus){apparatus.name='당 관료조직 장악';apparatus.description='보급 +160G · 보병 +25HP · 다음 2회 보급의 학생 사보타주 억제';}
}
const tnoFrictionStrategies=getCampaignStrategies;
getCampaignStrategies=function(owner='player'){
 return tnoFrictionStrategies(owner).map(skill=>hasTnoInternalFriction()&&getTnoFrictionSide(owner)==='people'&&skill.id==='war_industry'?{...skill,name:'당 관료조직 장악'}:skill);
};
const tnoFrictionDescription=strategyDescription;
strategyDescription=function(skill,owner='player'){return tnoFrictionDescription(skill,owner)+(hasTnoInternalFriction()&&getTnoFrictionSide(owner)==='people'&&skill.id==='war_industry'?' · 다음 2회 보급의 학생 사보타주 억제':'');};
function suppressStudentSabotage(owner){
 if(!hasTnoInternalFriction()||getTnoFrictionSide(owner)!=='people'||!tnoInternalFrictionState)return;
 tnoInternalFrictionState.suppressedUntil[owner]=turnNum+3;
 addLog('보어만의 당 관료조직 장악 · 다음 2회 보급에서 학생 사보타주 손실을 억제합니다.',owner);updateUI();
}
const tnoFrictionUseStrategy=useCampaignStrategy;
useCampaignStrategy=function(id,owner='player',ai=false){const used=tnoFrictionUseStrategy(id,owner,ai);if(used&&id==='war_industry')suppressStudentSabotage(owner);return used;};
if(typeof useTnoFactionSkill==='function'){
 const tnoFrictionUseFaction=useTnoFactionSkill;
 useTnoFactionSkill=function(id,owner='player'){const used=tnoFrictionUseFaction(id,owner);if(used&&id==='bormann_reserve')suppressStudentSabotage(owner);return used;};
}
const tnoFrictionInit=initCampaignGame;
initCampaignGame=function(){
 tnoInternalFrictionState=null;tnoFrictionInit();
 if(hasTnoInternalFriction()&&!gameOver){tnoInternalFrictionState={session:gameSessionToken,lastTurn:turnNum,suppressedUntil:{player:0,enemy:0}};addLog('내부 마찰: 보어만은 학생들의 사보타주로 매턴 보급 -30G · 슈페어는 흑적금 기사단의 감시로 지상 공격력 -10%','system');updateUI();}
};
const tnoFrictionReset=resetTurnState;
resetTurnState=function(){
 tnoFrictionReset();if(!hasTnoInternalFriction()||gameOver||turn!=='player'||tnoInternalFrictionState?.session!==gameSessionToken||turnNum<=tnoInternalFrictionState.lastTurn)return;
 tnoInternalFrictionState.lastTurn=turnNum;
 const owner=campaignSide==='people'?'player':'enemy';if(isStudentSabotageSuppressed(owner))return;
 const loss=Math.min(30,gold[owner]);gold[owner]-=loss;addLog('학생들의 사보타주 · 보어만 진영 보급 -'+loss+'G',owner);
};
const tnoFrictionAttack=getEffectiveAtk;
getEffectiveAtk=function(a,d){const value=tnoFrictionAttack(a,d);return hasTnoInternalFriction()&&getTnoFrictionSide(a.owner)==='nationalist'&&['infantry','tank','artillery'].includes(a.category)&&value>0?Math.max(1,Math.round(value*.9)):value;};
const tnoFrictionAI=executeAI;
executeAI=function(){
 if(hasTnoInternalFriction()&&turn==='enemy'&&!gameOver&&getTnoFrictionSide('enemy')==='people'&&!isStudentSabotageSuppressed('enemy')&&typeof canUseTnoFactionSkill==='function'&&canUseTnoFactionSkill('bormann_reserve','enemy'))useTnoFactionSkill('bormann_reserve','enemy');
 return tnoFrictionAI();
};
const tnoFrictionPanel=document.createElement('div');tnoFrictionPanel.className='info-box';tnoFrictionPanel.hidden=true;document.getElementById('unitInfo').before(tnoFrictionPanel);
const tnoFrictionUI=updateUI;
updateUI=function(){
 tnoFrictionUI();tnoFrictionPanel.hidden=!hasTnoInternalFriction();if(tnoFrictionPanel.hidden)return;
 const bormannOwner=campaignSide==='people'?'player':'enemy',suppressed=isStudentSabotageSuppressed(bormannOwner);
 tnoFrictionPanel.innerHTML='<h3>독일 내전 · 진영 디버프</h3><p style="font-size:12px;line-height:1.7;color:#e7ad96">보어만 — 학생들의 사보타주<br>'+(suppressed?'관료조직 장악으로 억제 중':'매턴 보급 -30G')+'</p><p style="font-size:12px;line-height:1.7;color:#d6c791">슈페어 — 흑적금 기사단의 감시<br>지상 전투부대 공격 -10%</p>';
};
