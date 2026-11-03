(function(){
 const restricted=()=>gameMode==='campaign'&&['slovak_spring','korean_war','chinese_civil_war'].includes(campaignId);
 const excluded=t=>['supply_armored','supply_helicopter'].includes(t);
 const available=isUnitTypeAvailableToFaction;isUnitTypeAvailableToFaction=function(t,...args){return restricted()&&excluded(t)?false:available(t,...args);};
 const roster=getCampaignRoster;getCampaignRoster=function(...args){const list=roster(...args);return restricted()?list.filter(t=>!excluded(t)):list;};
 const buy=buyUnit;buyUnit=function(t,...args){if(restricted()&&excluded(t))return;return buy(t,...args);};
})();
