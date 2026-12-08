// 바로 시작: AI 본부전을 한 번에 시작한다(첫 화면 버튼은 제거됨).
// 기존 선택 화면(플레이 방식 → 모드 → 진영 → 편성 → 스킬 → 전장)을 같은 순서로 대신 눌러 준다.
// 기본값: AI전 · 본부전 · NATO · 자국 군대 · 원래 전장
// 스킬: 빠른 전투에서 마지막으로 고른 스킬. 고른 적이 없으면 무작위.
const QUICK_START_DEFAULTS={mode:'headquarters',faction:'nato',army:'national',map:'original'};
function getQuickStartSkillIds(faction){
 return typeof getSkillSetIds==='function'?getSkillSetIds(faction):['intervention','marines','close_air_support','airland_battle'];
}
function getQuickStartSavedSkill(faction){
 const saved=typeof getSavedSkillSet==='function'?getSavedSkillSet(faction):null;
 return saved&&getQuickStartSkillIds(faction).includes(saved)?saved:null;
}
function getQuickStartSkillName(id){
 if(typeof skillSetName==='function')return skillSetName(id);
 return document.querySelector(`[onclick="selectStrategicSkill('${id}')"] .fname`)?.textContent||id;
}
function quickStartBattle(){
 const d=QUICK_START_DEFAULTS;
 startAIFromPlayType();
 selectGameMode(d.mode);
 selectFaction(d.faction);
 if(typeof selectBattleArmy==='function')selectBattleArmy(d.army);
 const skills=getQuickStartSkillIds(d.faction);
 selectStrategicSkill(getQuickStartSavedSkill(d.faction)||skills[Math.floor(Math.random()*skills.length)]);
 selectMap(d.map);
}
// 첫 화면의 바로 시작 버튼은 없앴다. quickStartBattle은 튜토리얼이 쓰므로 남긴다.
