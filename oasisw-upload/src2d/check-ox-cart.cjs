const fs=require('fs'),vm=require('vm'),assert=require('assert');
const h=fs.readFileSync('cold-war-tank-game.html','utf8');
function fn(name){const a=h.indexOf('function '+name+'(');assert(a>=0,name);const end=h.indexOf('\n}',a);assert(end>a,name);return h.slice(a,end+2);}
const map=Array.from({length:15},()=>Array.from({length:15},()=>({terrain:0})));
const b={units:[],map,ADJ_DIRS:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],
pendingSellUnitId:null,pendingTransportPassengerId:null,selectedUnitId:null,validMoves:[],validAttacks:[],actionMode:null,
inBounds:(x,y)=>x>=0&&y>=0&&x<15&&y<15,getTerrainDefinition:id=>({passable:id!==4,name:'평야'}),
getAttackLimit:()=>1,syncAttackState(){},clearSelection(){},captureStrongpoints(){},addLog(){},getUnitDisplayName:t=>t,
applyVietnamUSLossPenalty(){},updateUnitFacingAfterMove(){},triggerVietnamTrap:()=>false,getTargetsForUnit:()=>[],canUnitAttack:()=>false,checkVictory(){},render(){},updateUI(){}};
b.getUnitAt=(x,y)=>b.units.find(u=>u.hp>0&&!u.transportId&&u.x===x&&u.y===y);
vm.createContext(b);
// Helpers declared on one line need explicit extraction.
vm.runInContext("function isGroundTransport(u){return !!u&&['apc','ox_cart'].includes(u.type)} function getTransportCapacity(u){return u?.type==='ox_cart'?1:3}",b);
for(const n of ['canTransportCarry','getTransportCargo','isTransportableUnit','getAdjacentAvailableTransports','boardTransport','getDisembarkTiles','disembarkTransport','destroyUnitAndCargo','moveUnit'])vm.runInContext(fn(n),b);
const make=(id,type,category,x,y)=>({id,type,category,x,y,owner:'player',hp:70,hasMoved:false,attacksUsed:0});
const cart=make(1,'ox_cart','tank',3,3),gun=make(2,'howitzer','artillery',3,4),gun2=make(3,'mortargun','artillery',4,3),inf=make(4,'people_elite','infantry',2,3);
b.units=[cart,gun,gun2,inf];assert(b.getAdjacentAvailableTransports(gun).includes(cart));assert(!b.getAdjacentAvailableTransports(inf).includes(cart));
b.boardTransport(gun,cart);assert.equal(gun.transportId,1);assert(gun.hasMoved&&gun.attacksUsed===1);b.boardTransport(gun2,cart);assert(!gun2.transportId);assert.equal(b.getTransportCargo(cart).length,1);
b.moveUnit(cart,5,5);assert.equal(gun.x,5);assert.equal(gun.y,5);
map[5][6].terrain=4;b.disembarkTransport(cart,gun,6,5);assert.equal(gun.transportId,1);b.disembarkTransport(cart,gun,14,14);assert.equal(gun.transportId,1);
b.disembarkTransport(cart,gun,5,6);assert.equal(gun.transportId,null);assert(gun.hasMoved&&gun.attacksUsed===1);
gun.hasMoved=false;gun.attacksUsed=0;b.boardTransport(gun,cart);b.destroyUnitAndCargo(cart);assert(!b.units.some(u=>[1,2].includes(u.id)));
const apc=make(5,'apc','tank',2,2);b.units=[apc,inf];inf.x=2;inf.y=3;b.boardTransport(inf,apc);assert.equal(inf.transportId,5);
// Northern terrain retains road cells, adds distinct fortification density in mission 5.
vm.runInContext(fn('fortifyVietnamNorthernApproach'),b);
for(const mission of [4,5]){const grid=Array.from({length:15},()=>Array(15).fill(1));for(let y=0;y<15;y++)grid[y][7]=8;b.fortifyVietnamNorthernApproach(grid,mission);assert(grid.every(r=>r[7]===8));assert(grid.slice(0,4).flat().includes(0));assert(grid.flat().includes(6)&&grid.flat().includes(7));}
console.log('Cart artillery-only/capacity, cargo movement, terrain-safe unloading, cargo destruction, APC compatibility and fortified maps passed');
