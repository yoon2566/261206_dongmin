// Soviet campaign skills. Mujahideen prototypes stay separate until their full effects are implemented.
const AFGHAN_SOVIET_STRATEGIES=[
 {id:'af_partial_mobilization',name:'부분 동원령 시작',kind:'af_mobilize',cooldown:5,image:'assets/skill-afghan-partial-mobilization.svg',imageSize:'detailed'},
 {id:'af_second_great_game',name:'제2차 그레이트 게임 시작',kind:'af_great_game',cooldown:0,once:true,image:'assets/skill-afghan-second-great-game.svg',imageSize:'detailed'}
];
const AFGHAN_MUJAHIDEEN_STRATEGIES=[
 {id:'af_covert_us_aid',name:'미국의 비밀스러운 지원',kind:'af_covert',cooldown:5,image:'assets/skill-afghan-covert-aid-model.svg',imageSize:'detailed'},
 {id:'af_graveyard_of_empires',name:'제국의 무덤',kind:'af_graveyard',cooldown:6,image:'assets/skill-afghan-graveyard-model.svg',imageSize:'detailed'}
];
const AFGHAN_ALL_STRATEGIES=[...AFGHAN_SOVIET_STRATEGIES,...AFGHAN_MUJAHIDEEN_STRATEGIES];
CAMPAIGN_STRATEGIES.soviet_afghan={nationalist:AFGHAN_SOVIET_STRATEGIES,people:AFGHAN_MUJAHIDEEN_STRATEGIES};
const afghanStrategyList=getCampaignStrategies;
getCampaignStrategies=function(owner='player'){return campaignId===AFGHAN_ID&&campaignMission!==1?[]:afghanStrategyList(owner);};
ENCYCLOPEDIA_CAMPAIGNS.soviet_afghan='소련–아프가니스탄 전쟁';
const afghanSkillOption=document.createElement('option');afghanSkillOption.value='soviet_afghan';afghanSkillOption.textContent='소련–아프가니스탄 전쟁';document.getElementById('encyclopediaSkillCampaign').appendChild(afghanSkillOption);
const afghanEncyclopediaRender=renderUnitEncyclopedia;
renderUnitEncyclopedia=function(){const result=afghanEncyclopediaRender();const afghan=document.getElementById('encyclopediaSkillCampaign').value===AFGHAN_ID;const select=document.getElementById('encyclopediaSkillSide');const soviet=select.querySelector('[value="nationalist"]'),muj=select.querySelector('[value="people"]');if(soviet)soviet.textContent=afghan?'소련군':'정부군·NATO 측';if(muj)muj.textContent=afghan?'무자헤딘':'공산군·조약군 측';return result;};
const afghanStrategyDescription=strategyDescription;
strategyDescription=function(s,owner='player'){
 if(s.kind==='af_mobilize')return '후방에 징집병 3개 무료 증원 · 빈 배치칸 3개 필요 · 도착 턴 행동 불가 · 생존 동원 병력 최대 6개';
 if(s.kind==='af_great_game')return '전투당 1회 · 즉시 200G · 2라운드 지상군 공격 +20% / 받는 피해 -20% · 공군·본부 제외';
 if(s.kind==='af_covert')return '200G + RPG반·DShK 방공반 각1개 · 1986년 이후 DShK 대신 스팅어 · 도착 턴 행동 불가 · 생존 지원 병력 최대4개';
 if(s.kind==='af_graveyard')return '6턴마다 재사용 · 발동 당시 숲·능선·바위 엄폐호의 보병만 2라운드 강화 · 이동+2 / 피해-40% · 각자 첫 지상 공격+70%(차량 상대 대신+100%) · 평지에서 효과 없음 · 항공·본부 공격 강화 없음 · 사격 시 은신 노출은 유지';
 return afghanStrategyDescription(s,owner);
};
const afghanStrategyStart=startCampaignMission;
startCampaignMission=function(side){return afghanStrategyStart(side);};
const afghanStrategyCan=canUseCampaignStrategy;
canUseCampaignStrategy=function(id,owner='player'){
 if(!isAfghanBattle()||!AFGHAN_ALL_STRATEGIES.some(s=>s.id===id))return afghanStrategyCan(id,owner);
 const skill=AFGHAN_ALL_STRATEGIES.find(s=>s.id===id),state=campaignStrategyState[owner]?.[id],side=AFGHAN_SOVIET_STRATEGIES.includes(skill)?'nationalist':'people';
 if(owner!==afghanOwner(side)||campaignStrategyChoice[owner]!==id||turn!==owner||gameOver||turnNum<(state?.ready||1)||(skill.once&&state?.used))return false;
 if(skill.kind==='af_covert')return getDeployTiles(owner).length>=2&&units.filter(u=>u.hp>0&&u.owner===owner&&u.afCovertSupport).length<=2;
 if(skill.kind==='af_graveyard')return units.some(u=>u.hp>0&&u.owner===owner&&!u.transportId&&u.category==='infantry'&&[1,2,12].includes(map[u.y]?.[u.x]?.terrain));
 return skill.kind!=='af_mobilize'||(getDeployTiles(owner).length>=3&&units.filter(u=>u.hp>0&&u.owner===owner&&u.afMobilized).length<=3);
};
const afghanStrategyUse=useCampaignStrategy;
useCampaignStrategy=function(id,owner='player',ai=false){
 if(!isAfghanBattle()||!AFGHAN_ALL_STRATEGIES.some(s=>s.id===id))return afghanStrategyUse(id,owner,ai);
 if((owner!=='player'&&!ai)||!canUseCampaignStrategy(id,owner))return false;
 const skill=AFGHAN_ALL_STRATEGIES.find(s=>s.id===id);
 if(skill.kind==='af_mobilize')for(const tile of getDeployTiles(owner).slice(0,3))spawnUnit('af_su_conscript',owner,tile.x,tile.y,{purchaseCost:0,afMobilized:true,hasMoved:true,hasAttacked:true,attacksUsed:1});
 else if(skill.kind==='af_covert'){const types=['af_mj_rpg',getAfghanMissionYear()>=1986?'af_mj_stinger':'af_mj_dshk'],tiles=getDeployTiles(owner).slice(0,2);for(let i=0;i<2;i++)spawnUnit(types[i],owner,tiles[i].x,tiles[i].y,{purchaseCost:0,afCovertSupport:true,hasMoved:true,hasAttacked:true,attacksUsed:1});gold[owner]+=200;}
 else if(skill.kind==='af_graveyard'){for(const u of units.filter(u=>u.hp>0&&u.owner===owner&&!u.transportId&&u.category==='infantry'&&[1,2,12].includes(map[u.y]?.[u.x]?.terrain))){u.afGraveyardUntil=turnNum+2;u.afFirstStrikeUsed=false;}addLog('제국의 무덤: 산악 반격 개시 · 2라운드 지속','system');}
 else gold[owner]+=200;
 campaignStrategyState[owner][id]={used:true,ready:turnNum+skill.cooldown,activeUntil:turnNum+2};
 addLog(skill.name+' · '+strategyDescription(skill,owner),owner);render();updateUI();return true;
};
function hasAfghanGreatGame(owner){return isAfghanBattle()&&turnNum<(campaignStrategyState[owner]?.af_second_great_game?.activeUntil||0);}
const afghanStrategyAtk=getEffectiveAtk;
getEffectiveAtk=function(a,d){const v=afghanStrategyAtk(a,d);if(v<=0)return v;if(hasAfghanGraveyard(a)&&!a.afFirstStrikeUsed&&!['air','structure'].includes(d.category))return Math.round(v*(d.category==='tank'?2:1.7));return hasAfghanGreatGame(a.owner)&&['infantry','tank','artillery'].includes(a.category)?Math.round(v*1.2):v;};
const afghanStrategyDamage=getNormalAttackDamage;
getNormalAttackDamage=function(a,d){const v=afghanStrategyDamage(a,d);if(v>0&&hasAfghanGraveyard(d))return a.category==='air'&&isAfghanAirCover(d)?v:Math.max(1,Math.round(v*.6));return v>0&&hasAfghanGreatGame(d.owner)&&['infantry','tank','artillery'].includes(d.category)?Math.max(1,Math.round(v*.8)):v;};
function hasAfghanGraveyard(u){return isAfghanBattle()&&u?.hp>0&&u.category==='infantry'&&turnNum<(u.afGraveyardUntil||0)&&[1,2,12].includes(map[u.y]?.[u.x]?.terrain);}
function consumeAfghanFirstStrike(a,d){if(hasAfghanGraveyard(a)&&!a.afFirstStrikeUsed&&!['air','structure'].includes(d.category))a.afFirstStrikeUsed=true;}
const afghanGraveyardMove=getEffectiveMoveRange;
getEffectiveMoveRange=function(u){const v=afghanGraveyardMove(u);return hasAfghanGraveyard(u)&&!u.trapImmobilized&&v>0?v+2:v;};
const afghanSupportSellReason=getUnitSellBlockReason;
getUnitSellBlockReason=function(u){return u?.afCovertSupport?'비밀 지원 병력은 판매 불가':afghanSupportSellReason(u);};
const afghanStrategyPanel=updateCampaignStrategyPanel;
updateCampaignStrategyPanel=function(){afghanStrategyPanel();if(!isAfghanBattle())return;for(const p of campaignStrategyPanel.querySelectorAll('p'))p.textContent=p.textContent.replace(' · 0턴마다 사용','');if(campaignStrategyState.player?.af_second_great_game?.used)for(const b of campaignStrategyPanel.querySelectorAll('button'))if(b.textContent.startsWith('제2차 그레이트 게임 시작'))b.textContent='제2차 그레이트 게임 시작 · 사용 완료';campaignStrategyPanel.hidden=false;};
const afghanStrategySelect=startCampaignMission;
startCampaignMission=function(side){const result=afghanStrategySelect(side);if(campaignId===AFGHAN_ID)for(const b of campaignStrategySelectDialog.querySelectorAll('.campaign-strategy-option')){const text=b.lastElementChild;if(text)text.textContent=text.textContent.replace(' · 0턴마다 사용','');}return result;};
