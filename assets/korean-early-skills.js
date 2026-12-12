// 한국전쟁 초기 1·2임무 고유 스킬. 후반 UN군·중공군 편성은 유지.
const KOREAN_EARLY_STRATEGIES={
 nationalist:[{id:'korean_allied_reinforce',name:'반공주의 정서',kind:'infantryattack',amount:20,cooldown:4,image:'assets/skill-korea-anticommunist-model.svg'},
 {id:'korean_field_support',name:'미 군사고문단',kind:'resupply',amount:100,healing:20,cooldown:4,image:'assets/skill-korea-us-adviser-jeep-v2-model.svg'}],
 people:[{id:'northern_wave',name:'기습 남침',kind:'infantrymove',amount:1,cooldown:4,image:'assets/skill-korea-surprise-invasion-v5.svg',imageSize:'detailed'},
 {id:'mountain_march',name:'소련의 무기 지원',kind:'infantryattack',amount:20,cooldown:4,image:'assets/skill-korea-china-aid-model.svg'}]
};
const koreanEarlyStrategies=getCampaignStrategies;
getCampaignStrategies=function(owner='player'){
 if(gameMode==='campaign'&&campaignId==='korean_war'&&[1,2].includes(campaignMission)){
  const side=owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist';return KOREAN_EARLY_STRATEGIES[side].map(s=>({...s}));
 }
 return koreanEarlyStrategies(owner);
};
const koreanEarlyStrategyDescription=strategyDescription;
strategyDescription=function(skill,owner='player'){
 if(gameMode==='campaign'&&campaignId==='korean_war'&&[1,2].includes(campaignMission)){
  if(skill.id==='korean_allied_reinforce')return '이번 턴 보병 공격 +20 · 전투 의지 고취';
  if(skill.id==='korean_field_support')return '군사고문단의 군수 조정 · +100G / 부상 보병 1개 +20HP';
  if(skill.id==='northern_wave')return '이번 턴 보병 이동 +1 · 이동 완료 부대는 행동 회복 없음';
  if(skill.id==='mountain_march')return '소련제 경화기 상자 보급 · 이번 턴 보병 공격 +20 · 소총·기관단총·탄약 지원';
 }
 return koreanEarlyStrategyDescription(skill,owner);
};
const koreanEarlyFactionMenu=openCampaignFactionSelect;
openCampaignFactionSelect=function(){
 koreanEarlyFactionMenu();if(campaignId!=='korean_war'||![1,2].includes(selectedCampaignMission))return;
 document.getElementById('campaignNationalistDesc').innerHTML+='<br><br><b>스킬 선택: 반공주의 정서 / 미 군사고문단</b>';
 document.getElementById('campaignPeopleDesc').innerHTML+='<br><br><b>스킬 선택: 기습 남침 / 소련의 무기 지원</b>';
};

