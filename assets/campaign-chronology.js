// Reorder live nodes, retaining existing mission handlers and selection state.
const CAMPAIGN_CHRONOLOGY=[
 {card:'chineseCivilWarCampaign',missions:'chineseCampaignMissions',era:'1940년대 후반 · 국공 내전',number:'CAMPAIGN 01'},
 {card:'koreanWarCampaign',missions:'koreanWarCampaignMissions',era:'1950–1953 · 한국전쟁',number:'CAMPAIGN 02'},
 {card:'vietnamWarCampaign',missions:'vietnamWarCampaignMissions',era:'1955–1975 · 베트남 전쟁',number:'CAMPAIGN 03'},
 {card:'slovakSpringCampaign',missions:'slovakCampaignMissions',era:'1968 · 체코슬로바키아의 봄',number:'CAMPAIGN 04'},
 {card:'afghanCampaign',missions:null,era:'1979–1989 · 소련–아프가니스탄 전쟁',number:'CAMPAIGN 05'},
 {card:'newOrderCampaign',missions:'newOrderCampaignMissions',era:'가상 역사 · 신질서',number:'ALTERNATE CAMPAIGN 01'}
];
const chronologyAnchor=document.getElementById('campaignStatus');
for(const entry of CAMPAIGN_CHRONOLOGY){
 const card=document.getElementById(entry.card);if(!card)continue;
 const missions=entry.missions?document.getElementById(entry.missions):card.nextElementSibling;
 const group=document.createElement('section');group.className='campaign-chronology-entry';group.dataset.campaignCard=entry.card;group.setAttribute('aria-label',entry.era);
 const era=document.createElement('h3');era.textContent=entry.era;era.style.cssText='margin:22px 0 7px;color:#d6cca4;font-size:16px;text-align:left;border-bottom:1px solid #4e6048;padding-bottom:7px';
 group.appendChild(era);group.appendChild(card);if(missions?.classList.contains('campaign-missions'))group.appendChild(missions);
 const number=card.querySelector('.campaign-number');if(number)number.textContent=entry.number;
 chronologyAnchor.before(group);
}
