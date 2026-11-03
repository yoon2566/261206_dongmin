// Separate campaign editions share assets, but have different entry pages and save slots.
(function(){
 const beta=window.coldWarEdition==='beta',experimental=new Set(['europe_total_war','middle_east_1973']);
 const allowed=id=>beta?experimental.has(id):!experimental.has(id);
 const style=document.createElement('style');style.textContent=beta?'.campaign-chronology-entry,.korean-campaign-entry,.afghan-campaign-entry{display:none!important}.extended-campaign-entry{display:block!important}':'.extended-campaign-entry{display:none!important}';document.head.appendChild(style);
 for(const node of document.querySelectorAll('.extended-campaign-entry'))node.hidden=!beta;
 for(const node of document.querySelectorAll('.campaign-chronology-entry'))node.hidden=beta;
 const select=selectCampaignMission;selectCampaignMission=function(m,id=campaignId){if(!allowed(id))return;return select(m,id);};
 const start=startCampaignMission;startCampaignMission=function(...args){if(!allowed(campaignId))return;return start(...args);};
 const init=initCampaignGame;initCampaignGame=function(...args){if(!allowed(campaignId))return;return init(...args);};
 if(typeof collectEncyclopediaSkills==='function'){const collect=collectEncyclopediaSkills;collectEncyclopediaSkills=function(...args){return collect(...args).filter(s=>allowed(s.campaign));};}
 if(typeof CAMPAIGN_ARCHIVE_NAMES!=='undefined'&&beta){CAMPAIGN_ARCHIVE_NAMES.middle_east_1973='1973년 중동 전쟁';CAMPAIGN_ARCHIVE_NAMES.europe_total_war='라인 강을 넘어라';}
 if(typeof collectCampaignArchiveUnits==='function'){const collect=collectCampaignArchiveUnits;collectCampaignArchiveUnits=function(...args){return collect(...args).filter(s=>allowed(s.campaign));};}
 if(beta){openPlayTypeMenu=function(){openCampaignMenu();};}
 window.campaignEdition={beta,allows:allowed};
})();
