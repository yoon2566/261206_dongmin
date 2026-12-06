const fs=require('fs'),vm=require('vm'),assert=require('assert');const h=fs.readFileSync('cold-war-tank-game.html','utf8');
function fn(n){const a=h.indexOf('function '+n+'('),b=h.indexOf('\n}',a);assert(a>=0&&b>a,n);return h.slice(a,b+2);}
const b={gameMode:'campaign',campaignId:'vietnam_war',campaignMission:4,gameOver:false,turn:'player',turnNum:1,
gold:{player:100,enemy:100},map:Array.from({length:3},()=>Array.from({length:3},()=>({terrain:0}))),vietnamTemporaryBunkers:[],
getCampaignSideForOwner:()=> 'people',getAttackLimit:()=>1,syncAttackState(){},addLog(){},render(){},updateUI(){}};
const unit={id:1,type:'people_engineer',owner:'player',hp:70,x:1,y:1,hasMoved:false,attacksUsed:0};b.getUnitById=id=>id===unit.id?unit:null;
vm.createContext(b);for(const n of ['canBuildVietnamBunker','buildVietnamTemporaryBunker','expireVietnamTemporaryBunkers'])vm.runInContext(fn(n),b);
assert(b.canBuildVietnamBunker(unit));assert(b.buildVietnamTemporaryBunker(1));assert.equal(b.gold.player,60);assert.equal(b.map[1][1].terrain,6);assert(unit.hasMoved&&unit.attacksUsed===1);assert.equal(unit.bunkerNextReady,5);assert(!b.buildVietnamTemporaryBunker(1));
b.turnNum=3;b.expireVietnamTemporaryBunkers();assert.equal(b.vietnamTemporaryBunkers.length,1);b.turnNum=4;b.expireVietnamTemporaryBunkers();assert.equal(b.map[1][1].terrain,0);
unit.hasMoved=false;unit.attacksUsed=0;assert(!b.canBuildVietnamBunker(unit));b.turnNum=5;assert(b.canBuildVietnamBunker(unit));
b.gold.player=39;assert(!b.canBuildVietnamBunker(unit));b.gold.player=100;unit.transportId=2;assert(!b.canBuildVietnamBunker(unit));unit.transportId=null;
b.campaignMission=3;assert(!b.canBuildVietnamBunker(unit));b.campaignMission=5;b.getCampaignSideForOwner=()=> 'nationalist';assert(!b.canBuildVietnamBunker(unit));b.getCampaignSideForOwner=()=> 'people';
unit.owner='enemy';b.turn='enemy';assert(b.buildVietnamTemporaryBunker(1,true));assert.equal(b.gold.enemy,60);b.map[1][1].terrain=8;b.turnNum=8;b.expireVietnamTemporaryBunkers();assert.equal(b.map[1][1].terrain,8,'Do not overwrite subsequently changed terrain');
assert(/ox_cart:\{[^\n]*move:4/.test(h));assert(/nva_bofors:\{[^\n]*move:3/.test(h));
console.log('Bunker cost, action, cooldown, duration, terrain restoration, faction/mission/transport restrictions, AI and speed checks passed');
