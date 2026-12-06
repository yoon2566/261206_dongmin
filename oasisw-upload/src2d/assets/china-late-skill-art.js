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
  if(skill.id==='people_mobilize'&&campaignMission===5)return {...skill,name:'소련 전차대대 지원',kind:'summon',category:'tank',unitType:'ccw_soviet_t34',count:1,cooldown:5,image:'assets/skill-soviet-tank-battalion-v3-model.svg',imageSize:'detailed'};
  return {...skill,image:skill.id==='people_mobilize'?'assets/skill-china-liberated-reinforcements-m4-v5-model.svg':CHINA_LATE_SKILL_ART[skill.id]||skill.image,imageSize:'detailed'};
 });
};
UNITS.ccw_soviet_t34={...UNITS.kp_t34,name:'소련 지원 T-34-85 전차대대',sym:'T34',description:'국공 내전 제5임무의 소련 전차대대 지원으로 등장하는 게임용 가상 지원 편성. 스킬로만 증원합니다.',atkNote:'85mm포 · 전차대대 지원 스킬 전용 · 5턴마다 1개 증원'};
const chinaTankReinforcement=getStrategyReinforcementType;
getStrategyReinforcementType=function(skill,owner){if(gameMode==='campaign'&&campaignId==='chinese_civil_war'&&campaignMission===5&&skill.id==='people_mobilize'&&skill.unitType==='ccw_soviet_t34'&&getCampaignSideForOwner(owner)==='people')return 'ccw_soviet_t34';return chinaTankReinforcement(skill,owner);};
const chinaTankAvailability=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,faction){return type==='ccw_soviet_t34'?false:chinaTankAvailability(type,faction);};
const chinaTankBuy=buyUnit;
buyUnit=function(type){if(type==='ccw_soviet_t34')return;return chinaTankBuy(type);};
