// User-provided photographs; effects and cooldowns are unchanged.
(function(){
 const images={me_golan_airdefense:'assets/skill-me-photo-golan-airdefense.png?v=20261024-user-1',me_reserve_call:'assets/skill-me-photo-reserve-call.png?v=20261024-user-1',me_sky_spear:'assets/skill-me-photo-sky-spear.png?v=20261024-user-1',me_low_fire:'assets/skill-me-photo-low-fire.png?v=20261024-user-1'};
 function apply(s){if(!images[s.id])return s;return {...s,image:images[s.id],imageSize:'detailed',...(s.id==='me_reserve_call'?{name:'예비군 소집'}:{})};}
 for(const list of Object.values(CAMPAIGN_STRATEGIES.middle_east_1973))for(let i=0;i<list.length;i++)list[i]=apply(list[i]);
 const original=getCampaignStrategies;getCampaignStrategies=function(...args){return original(...args).map(apply);};
})();