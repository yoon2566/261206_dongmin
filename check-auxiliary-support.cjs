const fs=require('fs');
const base=fs.readFileSync('check-warsaw-army-groups.cjs','utf8');
const extra=`
c.isReconUnit=()=>false;c.isLightArmoredTarget=()=>false;c.getEffectiveAtk=()=>50;c.getTileDefenseBonus=()=>5;c.map=[[{terrain:2}]];c.getTerrainDefinition=()=>({name:'언덕'});
vm.runInContext(fs.readFileSync('assets/auxiliary-support-units.js','utf8'),c);
const added=Object.keys(c.UNITS).filter(t=>t.startsWith('aux_'));assert.equal(added.length,11);
for(const type of added){const faction=c.UNITS[type].coalition;c.gameMode='headquarters';assert(c.isUnitTypeAvailableToFaction(type,faction));assert(!c.isUnitTypeAvailableToFaction(type,faction==='soviet'?'nato':'soviet'));c.playerFaction=faction;assert.equal(c.getPurchaseArmyGroup(type),'general');c.buyUnit(type);assert.equal(c.bought,type);c.gameMode='campaign';c.bought=null;c.buyUnit(type);assert.equal(c.bought,null);c.gameMode='headquarters';c.drawAuxiliaryUnit(ctx,0,0,22,'up',type);c.drawAuxiliaryUnit(ctx,0,0,22,'down',type);}
assert(c.isReconUnit({type:'aux_uk_ferret'}));assert(c.isReconUnit({type:'aux_hu_fug'}));assert(c.isLightArmoredTarget({type:'aux_pl_skot'}));assert.equal(c.getEffectiveAtk({type:'aux_pl_at'},{category:'tank'}),90);assert.equal(c.getEffectiveAtk({type:'aux_pl_at'},{category:'infantry'}),50);assert.equal(c.getTileDefenseBonus({type:'aux_ro_mountain'},0,0),15);c.getTerrainDefinition=()=>({name:'평야'});assert.equal(c.getTileDefenseBonus({type:'aux_ro_mountain'},0,0),5);
for(const faction of ['nato','soviet']){c.playerFaction=faction;c.organizePurchaseButtons();for(const group of ['general','national']){vm.runInContext('purchaseArmyGroup='+JSON.stringify(group),c);c.organizePurchaseButtons();for(const b of panel.querySelectorAll('.buy-btn'))assert.equal(b.style.display!=='none',c.isUnitTypeAvailableToFaction(b.dataset.unitType,faction)&&c.getPurchaseArmyGroup(b.dataset.unitType)===group);}}
console.log('PASS: 보조11종 구매·진영·캠페인 제한 / 정찰·대전차·언덕방어 / 양방향모델 / 2탭');
`;
eval(base+extra);
