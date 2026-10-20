// 한국전쟁 3·4·5임무의 선택형 전략 스킬.
const KOREAN_LATE_STRATEGIES={
 nationalist:[{id:'korean_allied_reinforce',name:'미합중국의 개입',kind:'resupply',amount:220,healing:35,cooldown:4,image:'assets/skill-korea-us-intervention-model.svg'},
 {id:'korean_field_support',name:'UN 연합군 결성',kind:'summon',category:'infantry',count:2,cooldown:5,image:'assets/skill-korea-un-formation-model.svg'}],
 people:[{id:'northern_wave',name:'전선 예비대 투입',kind:'summon',category:'infantry',count:2,cooldown:4,image:'assets/skill-korea-reserve-wave-model.svg'},
 {id:'mountain_march',name:'포병 집중사격',kind:'korean_artillery',amount:25,cooldown:4,image:'assets/skill-korea-artillery-concentration-model.svg'}]
};
const koreanLateStrategies=getCampaignStrategies;
getCampaignStrategies=function(owner='player'){
 if(gameMode==='campaign'&&campaignId==='korean_war'&&[3,4,5].includes(campaignMission)){
  const side=owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist';
  return KOREAN_LATE_STRATEGIES[side].map(s=>({...s,name:campaignMission===5&&s.id==='northern_wave'?'중공군 포위 예비대':s.name,...(campaignMission!==5&&s.id==='northern_wave'?{image:'assets/skill-korea-frontline-reserves-v2-model.svg',imageSize:'detailed'}:{})}));
 }
 return koreanLateStrategies(owner);
};
const koreanLateDescription=strategyDescription;
strategyDescription=function(skill,owner='player'){
 if(gameMode==='campaign'&&campaignId==='korean_war'&&campaignMission>=3){
  if(skill.id==='korean_allied_reinforce')return '군수 지원 +220G · 부상 보병 1개 +35HP';
  if(skill.kind==='korean_artillery')return '이번 턴 포병 공격 +25 · 최소 사거리 유지';
 }
 return koreanLateDescription(skill,owner);
};
const koreanLateReinforcement=getStrategyReinforcementType;
getStrategyReinforcementType=function(skill,owner){
 if(gameMode==='campaign'&&campaignId==='korean_war'&&[3,4,5].includes(campaignMission)&&skill.kind==='summon'){
  const side=owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist';
  const type=side==='nationalist'?'kr_un_rifle':campaignMission===5?'cp_rifle':'kp_rifle';return getCampaignRoster(side,campaignMission).includes(type)?type:null;
 }
 return koreanLateReinforcement(skill,owner);
};
const koreanLateCanUse=canUseCampaignStrategy;
canUseCampaignStrategy=function(id,owner='player'){
 if(!koreanLateCanUse(id,owner))return false;
 const skill=getCampaignStrategies(owner).find(s=>s.id===id);return skill?.kind!=='korean_artillery'||getStrategyLivingUnits(owner).some(u=>u.category==='artillery'&&u.atk>0);
};
const koreanLateAttack=getEffectiveAtk;
getEffectiveAtk=function(a,d){const value=koreanLateAttack(a,d);return gameMode==='campaign'&&campaignId==='korean_war'&&[3,4,5].includes(campaignMission)&&a.category==='artillery'&&value>0?value+getActiveCampaignStrategyBonus(a.owner,'korean_artillery'):value;};
const koreanLateFactionMenu=openCampaignFactionSelect;
openCampaignFactionSelect=function(){
 koreanLateFactionMenu();if(campaignId!=='korean_war'||![3,4,5].includes(selectedCampaignMission))return;
 document.getElementById('campaignNationalistDesc').innerHTML+='<br><br><b>고유 스킬: 미합중국의 개입 / UN 연합군 결성</b>';
 document.getElementById('campaignPeopleDesc').innerHTML+='<br><br><b>고유 스킬: '+(selectedCampaignMission===5?'중공군 포위 예비대':'전선 예비대 투입')+' / 포병 집중사격</b>';
};

