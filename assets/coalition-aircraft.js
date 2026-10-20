// 냉전 국가별 항공 편성. 수치는 게임 밸런스용이며 캠페인 편성에는 섞지 않는다.
const COALITION_AIRCRAFT={
 air_pl_mig21bis:{name:'폴란드 MiG-21bis',country:'poland',coalition:'soviet',model:'mig21',cost:270,hp:145,atk:90,airAtk:190,move:7,range:3,sym:'PL21',role:'저가 요격기 · 가벼운 기체'},
 air_ro_mig21mf:{name:'루마니아 MiG-21MF',country:'romania',coalition:'soviet',model:'mig21',cost:295,hp:160,atk:100,airAtk:210,move:7,range:3,sym:'RO21',role:'균형형 요격기 · 위장 도색'},
 air_cs_mig23ml:{name:'체코슬로바키아 MiG-23ML',country:'czechoslovakia',coalition:'soviet',model:'mig23',cost:345,hp:185,atk:115,airAtk:240,move:8,range:3,sym:'CS23',role:'가변익 요격기 · 고속 기동'},
 air_fr_mirage3:{name:'프랑스 미라주 IIIE',country:'france',coalition:'nato',model:'mirage',cost:325,hp:165,atk:115,airAtk:220,move:7,range:3,sym:'MIIIE',role:'삼각익 전투기 · 균형 화력'},
 air_uk_lightning:{name:'영국 라이트닝 F.6',country:'uk',coalition:'nato',model:'lightning',cost:335,hp:160,atk:90,airAtk:245,move:8,range:3,sym:'F6',role:'고속 요격기 · 대공 특화'},
 air_de_f4f:{name:'서독 F-4F 팬텀 II',country:'west_germany',coalition:'nato',model:'phantom',cost:365,hp:205,atk:125,airAtk:235,move:7,range:3,sym:'F4F',role:'쌍발 전투기 · 높은 생존력'}
};
for(const [type,d] of Object.entries(COALITION_AIRCRAFT)){
 UNITS[type]={...d,category:'air',minRange:1,visSize:26,atkNote:d.role+' · 지상 '+d.atk+' / 항공 '+d.airAtk,description:d.name+' · '+d.role+'. 국가별 외형과 표식을 갖춘 냉전 항공 편성입니다. 보병 소화기에는 공격받지 않으며 적 전투기와 대공포를 주의하세요. 능력치는 게임용으로 조정했습니다.'};
 FACTION_UNIT_NAMES[d.coalition][type]=d.name;
 COALITION_EXPANSION_CANDIDATES.push({id:type,country:d.country,coalition:d.coalition,name:d.name,category:'air',status:'available',role:d.role});
 const b=document.createElement('button');b.type='button';b.className='buy-btn';b.dataset.unitType=type;b.style.display='none';
 b.innerHTML='<span><span class="unit-name">'+d.name+'</span><span class="tag">'+d.role+'</span></span><span class="cost">'+d.cost+'G</span>';b.addEventListener('click',()=>buyUnit(type));
 const p=document.querySelector('.buy-section');if(p)(p.querySelector('.buy-category[data-category="air"]')||p).appendChild(b);
}
const aircraftAvailability=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,faction){return COALITION_AIRCRAFT[type]?['headquarters','defense','multiplayer'].includes(gameMode)&&COALITION_AIRCRAFT[type].coalition===faction:aircraftAvailability(type,faction);};
const aircraftBuy=buyUnit;
buyUnit=function(type){if(COALITION_AIRCRAFT[type]&&!isUnitTypeAvailableToFaction(type,playerFaction))return;return aircraftBuy(type);};
const aircraftJet=isJetFighter;
isJetFighter=function(u){return !!COALITION_AIRCRAFT[u?.type]||aircraftJet(u);};
const aircraftAttack=getEffectiveAtk;
getEffectiveAtk=function(a,d){const value=aircraftAttack(a,d),def=COALITION_AIRCRAFT[a?.type];return value>0&&def&&d.category==='air'?value+(def.airAtk-def.atk)*getUnitDifficultyMultiplier(a)*(airLandBattleActive&&turn==='player'&&a.owner==='player'?1.3:1):value;};
const aircraftAI=chooseAIProduction;
chooseAIProduction=function(){
 if(!['headquarters','defense'].includes(gameMode))return aircraftAI();
 const faction=getFactionKeyForOwner('enemy'),force=getEnemyUnits();
 if(force.some(u=>u.category==='air')||turnNum%3!==0)return aircraftAI();
 const types=Object.keys(COALITION_AIRCRAFT).filter(t=>COALITION_AIRCRAFT[t].coalition===faction),start=Math.floor(turnNum/3)%types.length;
 return [...types.slice(start),...types.slice(0,start)].find(t=>gold.enemy>=getUnitPurchaseCost(t,'enemy'))||aircraftAI();
};
function drawCoalitionAircraft(ctx,cx,cy,size,facing,type){const d=COALITION_AIRCRAFT[type];return drawRebuiltCombatAircraft(ctx,cx,cy,size,facing,{model:d.model,country:d.country});
}
organizePurchaseButtons();
