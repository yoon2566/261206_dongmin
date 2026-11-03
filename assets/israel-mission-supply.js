// Mission-specific logistics: Israel receives a light truck every fourth own turn.
(function(){
 function active(){return gameMode==='campaign'&&campaignId==='middle_east_1973'&&campaignMission===3;}
 function supplyType(type){return UNITS[type]?.purchaseCategory==='supply';}
 const available=isUnitTypeAvailableToFaction;
 isUnitTypeAvailableToFaction=function(type,faction){if(active()&&faction==='nato'&&supplyType(type))return false;return available(type,faction);};
 const roster=getCampaignRoster;
 getCampaignRoster=function(side=campaignSide,...args){const list=roster(side,...args);return active()&&side==='nationalist'?list.filter(t=>!supplyType(t)):list;};
 const buy=buyUnit;
 buyUnit=function(type,...args){if(active()&&playerFaction==='nato'&&supplyType(type)){addLog('이 임무의 이스라엘군은 보급 차량을 구매할 수 없습니다. 4·8·12…턴에 경 보급 차량 1대가 지원됩니다.','system');return;}return buy(type,...args);};
 const production=chooseAIProduction;
 chooseAIProduction=function(...args){const candidate=production(...args);if(!active()||getFactionKeyForOwner('enemy')!=='nato'||!supplyType(candidate))return candidate;return getCampaignRoster('nationalist').find(t=>UNITS[t].cost<=gold.enemy&&isUnitTypeAvailableToFaction(t,'nato'))||null;};
 function reinforce(){
  if(!active()||gameOver||turnNum<4||getFactionKeyForOwner(turn)!=='nato')return false;
  const hq=units.find(u=>u.type==='hq'&&u.owner===turn&&u.hp>0);if(!hq)return false;
  const due=Math.floor(turnNum/4),delivered=Math.max(0,Number(hq.israelSupplyTrucksDelivered)||0);if(delivered>=due)return false;
  const positions=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const x=hq.x+dx,y=hq.y+dy;if(inBounds(x,y)&&!getUnitAt(x,y)&&getTerrainDefinition(map[y][x].terrain).passable!==false)positions.push({x,y});}
  if(!positions.length)return false;
  const tile=positions[0],truck=spawnUnit('supply_light',turn,tile.x,tile.y,{purchaseCost:0});if(!truck)return false;
  hq.israelSupplyTrucksDelivered=delivered+1;
  addLog('이스라엘 경 보급 차량 1대 도착 · 본부 3×3칸 자동 적재 · 다음 정기 지원 '+((due+1)*4)+'턴',turn);
  return true;
 }
 const reset=resetTurnState;resetTurnState=function(...args){const result=reset(...args);reinforce();return result;};
 const menu=openCampaignFactionSelect;openCampaignFactionSelect=function(...args){const result=menu(...args);if(campaignId==='middle_east_1973'&&selectedCampaignMission===3)document.getElementById('campaignNationalistDesc').textContent='보급 차량 직접 구매 불가 · 4·8·12…턴에 경 보급 차량 1대 무료 지원. 본부 주변이 막혀 있으면 빈칸이 생길 때 도착합니다.';return result;};
 const ui=updateUI;updateUI=function(...args){const result=ui(...args);if(active())document.getElementById('modeDisplay').textContent+=' · 이스라엘 보급차: 구매 불가 / 4턴마다 1대 지원';return result;};
 window.israelMissionSupply={reinforce};
})();
