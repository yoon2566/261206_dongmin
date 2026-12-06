// Catalog visibility only: campaign purchases, missions and unit statistics stay intact.
(function(){
 const hiddenCampaign='europe_total_war';
 const available=isEncyclopediaFactionUnit;
 isEncyclopediaFactionUnit=function(type,faction){
  if((typeof AFGHAN_UNITS!=='undefined'&&Object.hasOwn(AFGHAN_UNITS,type))||/^(af_|eu_|ks_|rhine_)/.test(type))return false;
  return available(type,faction);
 };
})();
