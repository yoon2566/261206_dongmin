// Shared campaign/encyclopedia artwork and mission-five tank support.
const CHINA_LATE_SKILL_ART={
 us_aid:'assets/skill-china-us-logistics-model-v2.svg',
 national_rally:'assets/skill-china-national-mobilization-model-v6.svg',
 soviet_at:'assets/skill-china-antitank-support-model-v2.svg'
};
const chinaLateArtStrategies=getCampaignStrategies;
getCampaignStrategies=function(owner='player'){
 const skills=chinaLateArtStrategies(owner);
 if(gameMode!=='campaign'||campaignId!=='chinese_civil_war'||![4,5].includes(campaignMission))return skills;
 return skills.map(skill=>{
  if(skill.id==='people_mobilize'&&campaignMission===5)return {...skill,name:'미제 전차 노획',kind:'summon',category:'tank',unitType:'ccw_captured_m4',count:1,cooldown:5,image:'assets/skill-china-captured-m4.svg',imageSize:'detailed'};
  return {...skill,image:skill.id==='people_mobilize'?'assets/skill-china-liberated-reinforcements-m4-v5-model.svg':CHINA_LATE_SKILL_ART[skill.id]||skill.image,imageSize:'detailed'};
 });
};
// 국공 내전의 전용 보상은 기존 증원 수치를 유지한다.
UNITS.ccw_captured_m4={...UNITS.kr_un_sherman,name:'노획 M4 셔먼',sym:'M4',cost:220,hp:240,move:3,
 description:'국공 내전 제5임무에서 인민군이 노획한 것으로 설정한 가상 편성. 미제 전차 노획 스킬로만 등장합니다.',
 atkNote:'미제 전차 노획 전용 · 5턴마다 1대 무료 증원'};
const chinaTankReinforcement=getStrategyReinforcementType;
getStrategyReinforcementType=function(skill,owner){if(gameMode==='campaign'&&campaignId==='chinese_civil_war'&&campaignMission===5&&skill.id==='people_mobilize'&&skill.unitType==='ccw_captured_m4'&&getCampaignSideForOwner(owner)==='people')return 'ccw_captured_m4';return chinaTankReinforcement(skill,owner);};
const chinaTankAvailability=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,faction){return type==='ccw_captured_m4'?false:chinaTankAvailability(type,faction);};
const chinaTankBuy=buyUnit;
buyUnit=function(type){if(type==='ccw_captured_m4')return;return chinaTankBuy(type);};
