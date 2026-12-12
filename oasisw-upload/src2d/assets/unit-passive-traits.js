// 첫 특성 업데이트: 작은 병과 보너스로 지형 활용을 강조한다.
function hasRoadMobility(unit){return unit?.category==='tank'&&!unit.transportId&&map[unit.y]?.[unit.x]&&/도로|고갯길/.test(getTerrainDefinition(map[unit.y][unit.x].terrain).name);}
function hasInfantryTrenchTraining(unit){return unit?.category==='infantry'&&!['kr_un_jeep','kp_motorcycle','dux'].includes(unit.type);}
function isInfantryTrenchTile(unit,x,y){return hasInfantryTrenchTraining(unit)&&!!map[y]?.[x]&&map[y][x].terrain!==6&&(getTerrainDefinition(map[y][x].terrain).name.includes('참호')||!!getFieldTrenchAt(x,y));}
const unitTraitOriginalMove=getEffectiveMoveRange;
getEffectiveMoveRange=function(unit){const normal=unitTraitOriginalMove(unit);return normal>0&&!unit.trapImmobilized&&hasRoadMobility(unit)?normal+1:normal;};
const unitTraitOriginalDefense=getTileDefenseBonus;
getTileDefenseBonus=function(unit,x,y){return unitTraitOriginalDefense(unit,x,y)+(isInfantryTrenchTile(unit,x,y)?5:0);};
function getUnitPassiveTraits(type){
 const data=UNITS[type];if(!data||type==='dux')return [];
 if(data.category==='tank')return ['도로 기동: 포장 도로·고갯길에서 이동을 시작하면 이동력 +1'];
 if(hasInfantryTrenchTraining({type,category:data.category}))return ['참호 숙련: 참호에서 추가 방어 +5'];
 return [];
}
for(const [type,data] of Object.entries(UNITS)){const traits=getUnitPassiveTraits(type);if(traits.length)data.atkNote=(data.atkNote||'')+' · '+traits.join(' · ');}
const unitTraitOriginalUI=updateUI;
updateUI=function(){
 unitTraitOriginalUI();const unit=getUnitById(selectedUnitId);if(!unit||unit.hp<=0)return;
 const traits=getUnitPassiveTraits(unit.type);if(!traits.length)return;
 const box=document.createElement('div');box.className='unit-passive-traits';
 const active=unit.category==='tank'?hasRoadMobility(unit)&&getEffectiveMoveRange(unit)>0:isInfantryTrenchTile(unit,unit.x,unit.y);
 box.textContent='특성 · '+traits.join(' / ')+(active?' · 적용 중':'');
 document.getElementById('unitInfo').appendChild(box);
};
