// 바로 시작: 첫 화면에서 한 번 눌러 AI 본부전을 시작한다.
// 기존 선택 화면(플레이 방식 → 모드 → 진영 → 편성 → 스킬 → 전장)을 같은 순서로 대신 눌러 준다.
// 기본값: AI전 · 본부전 · NATO · 자국 군대 · 무작위 스킬 · 원래 전장
const QUICK_START_DEFAULTS={mode:'headquarters',faction:'nato',army:'national',map:'original'};
function quickStartBattle(){
 const d=QUICK_START_DEFAULTS;
 startAIFromPlayType();
 selectGameMode(d.mode);
 selectFaction(d.faction);
 if(typeof selectBattleArmy==='function')selectBattleArmy(d.army);
 const skills=typeof getSkillSetIds==='function'?getSkillSetIds(d.faction):['intervention','marines','close_air_support','airland_battle'];
 selectStrategicSkill(skills[Math.floor(Math.random()*skills.length)]);
 selectMap(d.map);
}
(function addQuickStartButton(){
 const primary=document.querySelector('#homeOverlay .home-primary');if(!primary)return;
 const button=document.createElement('button');
 button.type='button';button.id='quickStartButton';button.className='home-quick-start-btn';
 button.innerHTML='🎲 바로 시작<small>NATO · 본부전 · 원래 전장 · 무작위 스킬</small>';
 button.onclick=quickStartBattle;
 primary.before(button);
 const style=document.createElement('style');
 style.textContent=`.home-quick-start-btn{display:flex;flex-direction:column;align-items:center;gap:3px;width:100%;margin-bottom:12px;padding:12px 16px;font:inherit;font-size:18px;font-weight:700;color:#1d1a12;background:linear-gradient(180deg,#f0d78c,#c9a24c);border:1px solid #f5e3a8;border-radius:6px;cursor:pointer;box-shadow:0 0 18px rgba(240,215,140,.25);transition:transform .15s,filter .15s}
.home-quick-start-btn:hover{transform:translateY(-2px);filter:brightness(1.08)}
.home-quick-start-btn small{font-size:11px;font-weight:500;opacity:.75}`;
 document.head.appendChild(style);
})();
