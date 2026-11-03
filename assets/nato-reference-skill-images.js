// NATO skill artwork only; combat behavior remains unchanged.
(function(){
 const images={rhine_field_repair:'assets/beta-skill-reference-rhine_field_repair.svg?v=20261031-photo-reference-2',rhine_joint_fire:'assets/beta-skill-reference-rhine_joint_fire.svg?v=20261031-depth-3'};
 const get=getCampaignStrategies;getCampaignStrategies=function(...args){return get(...args).map(s=>images[s.id]?{...s,image:images[s.id],imageSize:'detailed'}:s);};
 for(const list of Object.values(CAMPAIGN_STRATEGIES.europe_total_war))for(const s of list)if(images[s.id]){s.image=images[s.id];s.imageSize='detailed';}
})();
