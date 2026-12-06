const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('cold-war-tank-game.html','utf8');
for(const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))new vm.Script(m[1]);
function declaration(name){const a=html.indexOf('const '+name+' =');assert(a>=0,name);const b=html.indexOf('\n};',a);return html.slice(a,b+3)+'\nglobalThis.'+name+'='+name+';';}
function fn(name){const a=html.indexOf('function '+name+'(');assert(a>=0,name);const m=/\r?\nfunction\s/.exec(html.slice(a+1));assert(m,name);return html.slice(a,a+1+m.index);}
const box={gameMode:'headquarters',campaignId:null,campaignMission:0,turn:'player',turnNum:1,airLandBattleActive:false,
campaignInfantryAttackBonus:{player:0,enemy:0},campaignInfantryAntiTankBonus:{player:0,enemy:0},
MOUNTAIN_ANTI_TANK_ATTACK:155,MOUNTAIN_ANTI_PERSONNEL_ATTACK:20,
getUnitDifficultyMultiplier:u=>u.difficultyMultiplier||1,isFlamethrowerTerrainBonus:()=>false,
isLightArmoredTarget:u=>['light','apc','bmp2','m163','shilka'].includes(u.type),
isAntiAirVehicle:u=>['m163','shilka','m42a1','zsu57'].includes(u.type),
hasFederalCohesion:()=>false,isInfantryAssaultEligible:()=>false,isSlovakWarsawUnit:()=>false,
isArtillerySupportEligible:()=>false,getDefenseBonus:()=>0,getAirLandDefenseReduction:()=>0,
isTankDestroyerFlankHit:()=>false,isAttackHelicopter:u=>['cobra','hind'].includes(u.type),isAirLandGroundFollowUp:()=>false,getFortificationBreachReduction:()=>0};
vm.createContext(box);vm.runInContext(declaration('UNITS'),box);
for(const name of ['getEffectiveAtk','getRawAttack','getNormalAttackDamage'])vm.runInContext(fn(name),box);
const units=box.UNITS;
for(const [type,u]of Object.entries(units)){for(const key of ['cost','hp','atk','move'])assert(Number.isFinite(u[key])&&u[key]>=0,type+':'+key);assert(u.hp>0);assert((u.minRange||1)<=(u.range||1),type+':range');}
let pairs=0;function spawned(type){const u=units[type];return {...u,type,owner:'player',maxHp:u.hp,moveRange:u.move,ignoresDefense:!!u.ignoresDef};}
for(const [a,attacker]of Object.entries(units))for(const b of Object.keys(units)){if(!attacker.atk)continue;const damage=box.getNormalAttackDamage(spawned(a),spawned(b));assert(Number.isFinite(damage)&&damage>=1,a+' -> '+b);pairs++;}
assert(box.getEffectiveAtk(spawned('aa_gun'),spawned('mig21'))===180,'AA attack TDZ regression');
assert(box.getEffectiveAtk(spawned('shilka'),spawned('shock'))===110,'SPAAG ground role');
assert(box.getEffectiveAtk(spawned('shilka'),spawned('mig21'))===165,'SPAAG air role');
assert(box.getNormalAttackDamage(spawned('spetsnaz'),spawned('mbt'))<units.mbt.hp,'Special infantry no tank one-shot');
assert.strictEqual(box.getEffectiveAtk(spawned('marine'),spawned('mbt')),83,'Marine anti-tank multiplier');
assert.strictEqual(box.getEffectiveAtk(spawned('rok_sf'),spawned('mbt')),110,'ROK anti-tank multiplier');
assert.strictEqual(box.getEffectiveAtk(spawned('rok_sf'),spawned('shock')),140,'ROK infantry specialty retained');
assert(units.light.hp/units.light.cost>1&&units.medium.move===3,'Basic armor viability');
for(const name of ['CAMPAIGN_MISSION_ROSTERS','SLOVAK_SPRING_ROSTERS','NEW_ORDER_ROSTERS','VIETNAM_WAR_ROSTERS']){vm.runInContext(declaration(name),box);for(const sides of Object.values(box[name]))for(const roster of Object.values(sides))for(const type of roster)assert(units[type],name+':'+type);}
const changed=JSON.parse(fs.readFileSync('balance-v2-changes.json','utf8'));for(const entry of changed)for(const [key,value]of Object.entries(entry.after))assert.strictEqual(units[entry.type][key],value,entry.type+':'+key);
assert(html.includes('assets/game-ui.css'));assert(html.includes("search.type = 'search'"));assert(html.includes('unit-card-stats'));
console.log(JSON.stringify({syntax:'passed',unitDefinitions:Object.keys(units).length,changedUnits:changed.length,flatTerrainDamagePairs:pairs,rosters:'passed',targetedRegressions:'passed',limits:'No browser playtest; damage matrix uses neutral terrain and disabled situational skills'},null,2));
