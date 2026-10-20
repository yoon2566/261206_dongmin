// 나무위키 TNO 동아시아·독일·트레슈코프·클로퍼 설정을 전술 효과로 재구성.
// 원작의 버튼/중점 효과를 그대로 복제한 것이 아니라 이 게임 전용 스킬이다.
const TNO_MISSION_UNIQUE_SKILLS={
 3:{
  nationalist:[{id:'industrial_armor',name:'대륙군 기갑 증원',kind:'summon',category:'tank',count:1,preferredType:'tno_jp_61kai',cooldown:5},{id:'front_reorganize',name:'일본 병참망 동원',kind:'funds',amount:220,cooldown:5}],
  people:[{id:'reserve_mobilize',name:'국가안전부 군 현대화',kind:'infantryattack',amount:25,cooldown:4},{id:'war_industry',name:'민족주의 고취',image:'assets/skill-chiang-national-spirit-badge.svg',kind:'infantrymove',amount:1,cooldown:4}]
 },
 5:{
  nationalist:[{id:'industrial_armor',name:'트레슈코프의 군제개혁',kind:'tno_reform',amount:20,cooldown:4},{id:'front_reorganize',name:'에르하르트의 경제개혁',kind:'funds',amount:200,cooldown:4}],
  people:[{id:'reserve_mobilize',name:'클로퍼의 당 조직 동원',kind:'summon',category:'infantry',count:2,preferredType:'tno_bormann_guard',cooldown:5},{id:'war_industry',name:'당 관료조직 장악',kind:'funds',amount:180,cooldown:4}]
 }
};
const tnoUniqueGetStrategies=getCampaignStrategies;
getCampaignStrategies=function(owner='player'){
 const skills=tnoUniqueGetStrategies(owner);
 if(gameMode!=='campaign'||campaignId!=='new_order'||!TNO_MISSION_UNIQUE_SKILLS[campaignMission])return skills;
 const side=owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist';
 return TNO_MISSION_UNIQUE_SKILLS[campaignMission][side].map(skill=>({...skill}));
};
const tnoUniqueDescription=strategyDescription;
strategyDescription=function(skill,owner='player'){
 if(skill.kind==='tno_reform')return '이번 턴 지상군 공격 +20% · 이동 +1 · 이동 완료 행동은 회복하지 않음';
 return tnoUniqueDescription(skill,owner);
};
const tnoUniqueReinforcement=getStrategyReinforcementType;
getStrategyReinforcementType=function(skill,owner){
 if(gameMode==='campaign'&&campaignId==='new_order'&&[3,5].includes(campaignMission)&&skill.preferredType){
  const side=owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist';
  return getCampaignRoster(side,campaignMission).includes(skill.preferredType)?skill.preferredType:null;
 }
 return tnoUniqueReinforcement(skill,owner);
};
const tnoUniqueCanUse=canUseCampaignStrategy;
canUseCampaignStrategy=function(id,owner='player'){
 if(!tnoUniqueCanUse(id,owner))return false;
 const skill=getCampaignStrategies(owner).find(s=>s.id===id);
 return skill?.kind!=='tno_reform'||getStrategyLivingUnits(owner).some(u=>['infantry','tank','artillery'].includes(u.category));
};
const tnoUniqueAttack=getEffectiveAtk;
getEffectiveAtk=function(a,d){const value=tnoUniqueAttack(a,d);return gameMode==='campaign'&&campaignId==='new_order'&&campaignMission===5&&value>0&&['infantry','tank','artillery'].includes(a.category)&&getActiveCampaignStrategyBonus(a.owner,'tno_reform')?Math.round(value*1.2):value;};
const tnoUniqueMove=getEffectiveMoveRange;
getEffectiveMoveRange=function(u){const value=tnoUniqueMove(u);return gameMode==='campaign'&&campaignId==='new_order'&&campaignMission===5&&value>0&&!u.trapImmobilized&&['infantry','tank','artillery'].includes(u.category)&&getActiveCampaignStrategyBonus(u.owner,'tno_reform')?value+1:value;};
const tnoUniqueFactionMenu=openCampaignFactionSelect;
openCampaignFactionSelect=function(){
 tnoUniqueFactionMenu();
 if(campaignId==='new_order'&&[3,4].includes(selectedCampaignMission))document.getElementById('campaignPeopleDesc').innerHTML+='<br><small>중국 플레이 지원: 시작 +100G · 매턴 보급 +10G</small>';
 if(campaignId!=='new_order'||!TNO_MISSION_UNIQUE_SKILLS[selectedCampaignMission])return;
 const skills=TNO_MISSION_UNIQUE_SKILLS[selectedCampaignMission];
 for(const [side,id] of [['nationalist','campaignNationalistDesc'],['people','campaignPeopleDesc']])document.getElementById(id).innerHTML+='<br><br><b>고유 스킬 선택</b><br>'+skills[side].map(s=>s.name).join(' / ')+'<br><small>TNO 설정을 재구성한 게임 전용 효과</small>';
};
