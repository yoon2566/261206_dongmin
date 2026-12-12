// Public-domain photographs (credits in news-sources.html); effects and cooldowns are unchanged.
(function(){
 const images={me_golan_airdefense:'assets/skill-me-photo-golan-airdefense.jpg?v=20261212-pd',me_reserve_call:'assets/skill-me-photo-reserve-call.jpg?v=20261212-pd',me_sky_spear:'assets/skill-me-photo-sky-spear.jpg?v=20261212-pd'};
 function apply(s){if(!images[s.id])return s;return {...s,image:images[s.id],imageSize:'detailed',...(s.id==='me_reserve_call'?{name:'예비군 소집'}:{})};}
 for(const list of Object.values(CAMPAIGN_STRATEGIES.middle_east_1973))for(let i=0;i<list.length;i++)list[i]=apply(list[i]);
 const original=getCampaignStrategies;getCampaignStrategies=function(...args){return original(...args).map(apply);};
})();