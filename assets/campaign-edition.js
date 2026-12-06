// Separate campaign editions share assets, but have different entry pages and save slots.
(function(){
 // new_order: 베타에서 새 세계관(빌헬름 3세 · 독립 연합)으로 시험 중. 본편은 그대로다.
 const beta=window.coldWarEdition==='beta',experimental=new Set(['europe_total_war','middle_east_1973','new_order']);
 const allowed=id=>!beta||experimental.has(id);
 if(beta){
  const style=document.createElement('style');
  style.textContent='.campaign-chronology-entry,.korean-campaign-entry,.afghan-campaign-entry{display:none!important}';
  document.head.appendChild(style);
 }
 for(const node of document.querySelectorAll('.campaign-chronology-entry'))node.hidden=beta;
 const select=selectCampaignMission;selectCampaignMission=function(m,id=campaignId){if(!allowed(id))return;return select(m,id);};
 const start=startCampaignMission;startCampaignMission=function(...args){if(!allowed(campaignId))return;return start(...args);};
 const init=initCampaignGame;initCampaignGame=function(...args){if(!allowed(campaignId))return;return init(...args);};
 if(typeof collectEncyclopediaSkills==='function'){const collect=collectEncyclopediaSkills;collectEncyclopediaSkills=function(...args){return collect(...args).filter(s=>allowed(s.campaign));};}
 if(typeof CAMPAIGN_ARCHIVE_NAMES!=='undefined'&&beta){CAMPAIGN_ARCHIVE_NAMES.middle_east_1973='1973년 중동 전쟁';CAMPAIGN_ARCHIVE_NAMES.europe_total_war='라인 강을 넘어라';}
 if(typeof collectCampaignArchiveUnits==='function'){const collect=collectCampaignArchiveUnits;collectCampaignArchiveUnits=function(...args){return collect(...args).filter(s=>allowed(s.campaign));};}
 if(beta){
  openPlayTypeMenu=function(){openCampaignMenu();};
  function betaCampaignOptions(id){
   const control=document.getElementById(id);if(!control)return;
   const selected=control.value;control.replaceChildren();
   for(const [value,name]of [['middle_east_1973','1973년 중동 전쟁'],['europe_total_war','라인 강을 넘어라'],['new_order','구질서의 종말 (베타)']]){
    const option=document.createElement('option');option.value=value;option.textContent=name;control.appendChild(option);
   }
   control.value=experimental.has(selected)?selected:'middle_east_1973';
  }
  betaCampaignOptions('campaignUnitCampaign');
  betaCampaignOptions('encyclopediaSkillCampaign');
  const openArchive=openCampaignUnitEncyclopedia;
  openCampaignUnitEncyclopedia=function(...args){const result=openArchive(...args);betaCampaignOptions('campaignUnitCampaign');renderCampaignUnitEncyclopedia();return result;};
 }
 window.campaignEdition={beta,allows:allowed};
})();
