const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const fixture=fs.readFileSync('check-korean-late-skills.cjs','utf8').split("vm.runInContext(fs.readFileSync('assets/expanded-campaign-maps.js'")[0];
eval(fixture.replace('const fs=require(\'fs\'),vm=require(\'vm\'),assert=require(\'assert/strict\');','').replace('const env=','var env='));
env.assert=assert;env.Image=class{set src(v){this.complete=false;}};env.document.querySelector=()=>env.document.createElement('div');env.document.getElementById('campaignStatus').before=()=>{};env.document.getElementById('skillPanel').after=()=>{};
vm.runInContext('render=()=>{};updateUI=()=>{};',env);
for(const file of ['campaign-strategies','tactical-ai','afghan-kabul-campaign','encyclopedia','afghan-soviet-strategies','afghan-missions-23'])vm.runInContext(fs.readFileSync('assets/'+file+'.js','utf8'),env);
vm.runInContext(`{
 const setup=(mission,side)=>{gameMode='campaign';campaignId='soviet_afghan';campaignMission=mission;campaignSide=side;playerFaction=side==='nationalist'?'soviet':'nato';const d=AFGHAN_MISSIONS_23[mission];configureBattlefieldSize(d.size,d.size);selectedMap=d.key;map=MAPS[d.key].data.map(row=>row.map(terrain=>({terrain})));units=[];unitIdCounter=0;campaignTurnsElapsed=0;gameOver=false;turn='player';turnNum=1;configureCampaignDeploymentZones();setupAfghanForces();};
 for(const mission of [2,3])for(const side of ['nationalist','people']){
  setup(mission,side);const n=AFGHAN_MISSIONS_23[mission].size;assert.equal(map.length,n);assert.ok(map.every(row=>row.length===n));assert.equal(selectedMap,getAfghanMissionMapKey());assert.equal(getCampaignTurnLimit(),mission===2?22:24);
  const occupied=new Set();for(const u of units){assert.ok(u.x>=0&&u.x<n&&u.y>=0&&u.y<n);assert.ok(getTerrainDefinition(map[u.y][u.x].terrain).passable,u.type+' impassable spawn');const key=u.x+','+u.y;assert.ok(!occupied.has(key),'overlapping deployment '+key);occupied.add(key);}
  assert.ok(getCampaignRoster('nationalist').includes('af_su_bmp1'));assert.ok(getCampaignRoster('people').includes('af_mj_b10'));assert.ok(!getCampaignRoster('people').includes('af_mj_stinger'));assert.ok(!getCampaignRoster('nationalist').includes('af_su_convoy'));assert.equal(isUnitTypeAvailableToFaction('af_su_convoy','soviet'),false);
  const visited=new Set(['10,0']),queue=[[10,0]];while(queue.length){const [x,y]=queue.shift();for(const [dx,dy]of [[0,1],[0,-1],[1,0],[-1,0]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(nx>=0&&ny>=0&&nx<n&&ny<n&&!visited.has(k)&&getTerrainDefinition(map[ny][nx].terrain).passable){visited.add(k);queue.push([nx,ny]);}}}
  for(const p of mission===2?AFGHAN_VALLEY_OBJECTIVES:[{x:getSalangRoadX(24),y:24}])assert.ok(visited.has(p.x+','+p.y),'objective unreachable');
  const b10=units.find(u=>u.type==='af_mj_b10');assert.equal(canAttackTarget(b10,{category:'air'}),false);b10.hasMoved=true;assert.equal(canAttackTarget(b10,{category:'tank'}),false);b10.hasMoved=false;
  for(const type of ['af_su_bmp1','af_mj_b10','af_su_convoy'])for(const facing of ['up','down'])drawAfghanUnit(ctx,100,100,24,{type,facing});
  assert.equal(checkVictory(),false);
 }
 for(const side of ['nationalist','people']){
  setup(2,side);const sov=afghanOwner('nationalist'),muj=afghanOwner('people');units=units.filter(u=>u.owner===sov||u.type==='hq');spawnUnit('af_su_heavy',sov,9,7);spawnUnit('af_su_heavy',sov,13,11);
  for(let round=1;round<=2;round++){campaignTurnsElapsed=round;assert.equal(checkVictory(),false);checkVictory();assert.equal(afghanExtendedProgress.held,round);}
  campaignTurnsElapsed=3;assert.equal(checkVictory(),true);assert.equal(afghanExtendedProgress.held,3);
  setup(2,side);campaignTurnsElapsed=22;assert.equal(checkVictory(),true);
  setup(3,side);const base=units.find(u=>u.type==='hq'&&u.owner===afghanOwner('nationalist'));assert.ok(base);assert.equal(afghanExtendedProgress.spawned,2);
  const first=units.find(u=>u.type==='af_su_convoy');assert.equal(canAttackTarget(first,{category:'infantry'}),false);first.x=getSalangRoadX(24);first.y=24;checkVictory();assert.equal(afghanExtendedProgress.escaped,1);checkVictory();assert.equal(afghanExtendedProgress.escaped,1);
  for(const u of units.filter(u=>u.type==='af_su_convoy')){u.x=getSalangRoadX(24);u.y=24;}campaignTurnsElapsed=3;checkVictory();assert.equal(afghanExtendedProgress.spawned,3);
  const third=units.find(u=>u.type==='af_su_convoy');third.x=getSalangRoadX(24);third.y=24;assert.equal(checkVictory(),true);assert.equal(afghanExtendedProgress.escaped,3);
  setup(3,side);for(const u of units.filter(u=>u.type==='af_su_convoy'))u.hp=0;campaignTurnsElapsed=3;checkVictory();assert.equal(afghanExtendedProgress.spawned,3);units.find(u=>u.type==='af_su_convoy'&&u.hp>0).hp=0;assert.equal(checkVictory(),true);
 }
 setup(3,'people');turn='enemy';executeAI();assert.ok(units.some(u=>u.type==='af_su_convoy'&&u.y>1),'Soviet AI must advance a convoy');
 campaignMission=1;assert.ok(!getCampaignRoster('nationalist').includes('af_su_bmp1'));assert.ok(!getCampaignRoster('people').includes('af_mj_b10'));
 for(const mission of [4,5])for(const side of ['nationalist','people']){
  setup(mission,side);const d=AFGHAN_MISSIONS_23[mission],sov=afghanOwner('nationalist'),muj=afghanOwner('people'),exit=getAfghanLateExit();assert.equal(map.length,d.size);assert.ok(map.every(row=>row.length===d.size));assert.equal(getCampaignTurnLimit(),d.limit);assert.equal(getCampaignStrategies('player').length,2);assert.ok(getCampaignRoster('people').includes('af_mj_stinger'));assert.equal(units.filter(u=>u.type==='af_mj_stinger').length,mission===4?2:3);assert.equal(units.filter(u=>u.type==='af_su_recon_air').length,1);
  const occupied=new Set();for(const u of units){assert.ok(inBounds(u.x,u.y));assert.ok(getTerrainDefinition(map[u.y][u.x].terrain).passable);const key=u.x+','+u.y;assert.ok(!occupied.has(key),'late spawn collision '+key);occupied.add(key);}
  for(const owner of ['player','enemy'])for(const tile of getDeployTiles(owner))assert.ok(getTerrainDefinition(map[tile.y][tile.x].terrain).passable);
  const base=units.find(u=>u.type==='hq'&&u.owner===sov),queue=[[base.x,base.y]],visited=new Set([base.x+','+base.y]);while(queue.length){const [x,y]=queue.shift();for(const [dx,dy]of [[0,1],[0,-1],[1,0],[0,-1],[-1,0]]){const nx=x+dx,ny=y+dy,key=nx+','+ny;if(inBounds(nx,ny)&&!visited.has(key)&&getTerrainDefinition(map[ny][nx].terrain).passable){visited.add(key);queue.push([nx,ny]);}}}assert.ok(visited.has(exit.x+','+exit.y),'late exit disconnected');
  const stinger=units.find(u=>u.type==='af_mj_stinger'),air=units.find(u=>u.type==='af_su_recon_air');assert.equal(canAttackTarget(stinger,air),true);assert.equal(canAttackTarget(stinger,{category:'infantry'}),false);assert.equal(checkVictory(),false);drawTerrain(ctx);
  if(side==='people'){gold.player=160;const count=units.length;buyUnit('af_mj_stinger');assert.equal(units.length,count+1);assert.equal(gold.player,0);}
  if(mission===4){
   assert.equal(afghanExtendedProgress.spawned,2);for(const u of getAfghanLateLivingObjectives()){u.x=exit.x;u.y=exit.y;}checkVictory();assert.equal(afghanExtendedProgress.escaped,2);checkVictory();assert.equal(afghanExtendedProgress.escaped,2);campaignTurnsElapsed=3;checkVictory();assert.equal(afghanExtendedProgress.spawned,3);const next=getAfghanLateLivingObjectives()[0];next.x=exit.x;next.y=exit.y;assert.equal(checkVictory(),true);
  }else{
   assert.equal(afghanExtendedProgress.evacuationIds.length,8);const reinforcement=spawnUnit('af_su_heavy',sov,exit.x,exit.y);checkVictory();assert.equal(afghanExtendedProgress.escaped,0);units=units.filter(u=>u.id!==reinforcement.id);const passenger=getAfghanLateLivingObjectives()[0];passenger.x=exit.x;passenger.y=exit.y;passenger.transportId=999;checkVictory();assert.equal(afghanExtendedProgress.escaped,0);passenger.transportId=null;
   for(const u of getAfghanLateLivingObjectives().slice(0,5)){u.x=exit.x;u.y=exit.y;}assert.equal(checkVictory(),true);assert.equal(afghanExtendedProgress.escaped,5);checkVictory();assert.equal(afghanExtendedProgress.escaped,5);
  }
  assert.ok(document.getElementById('victoryText').textContent.includes(side==='nationalist'?'임무 성공':'임무 실패'));
  setup(mission,side);if(mission===4){for(const u of getAfghanLateLivingObjectives())u.hp=0;campaignTurnsElapsed=3;checkVictory();getAfghanLateLivingObjectives()[0].hp=0;}else for(const u of getAfghanLateLivingObjectives().slice(0,4))u.hp=0;assert.equal(checkVictory(),true);assert.ok(document.getElementById('victoryText').textContent.includes(side==='people'?'임무 성공':'임무 실패'));
  setup(mission,side);campaignTurnsElapsed=d.limit;assert.equal(checkVictory(),true);setup(mission,side);units.find(u=>u.type==='hq'&&u.owner===afghanOwner('nationalist')).hp=0;assert.equal(checkVictory(),true);
  campaignMission=mission;selectedCampaignMission=mission;selectCampaignMission(mission,'soviet_afghan');initCampaignGame();assert.equal(GRID_HEIGHT,d.size);assert.equal(GRID_WIDTH,d.size);assert.ok(units.length>20);assert.equal(afghanExtendedProgress.escaped,0);assert.equal(checkVictory(),false);
 }
 setup(5,'people');turn='enemy';executeAI();assert.ok(getAfghanLateLivingObjectives().some(u=>u.y<24),'AI must move marked retreat units north');setup(4,'people');turn='enemy';executeAI();assert.ok(getAfghanLateLivingObjectives().some(u=>u.y>1),'AI must advance mission 4 supply convoy');
 gameMode='headquarters';assert.equal(isUnitTypeAvailableToFaction('af_su_bmp1','soviet'),false);assert.equal(isUnitTypeAvailableToFaction('af_mj_b10','soviet'),false);
}`,env);
console.log('PASS: missions 2–5 both sides; real initialization, deployment, connected exits, dated Stingers/purchase, skills, convoy delivery, marked retreat/no substitute/no passenger escape/no duplicate counts, loss/timeout/base defeat, Soviet AI movement and mode isolation.');

vm.runInContext(`{
 for(const mission of [1,2,3,4,5]){
  const key=mission===1?'afghan_kabul':AFGHAN_MISSIONS_23[mission].key,a=MAPS[key].data,n=a.length,mid=Math.floor(n/2);
  const home=mission===1?[9,n-2]:mission===2?[10,n-2]:mission===5?[3,1]:[20,n-2],root=[mission===1?9:mission===2?9:mission===3?getSalangRoadX(mid):getAfghanRoadX(mid,mission),mid];
  const queue=[home],seen=new Set([home.join(',')]);while(queue.length){const [x,y]=queue.shift();for(const [dx,dy]of [[0,1],[1,0],[0,-1],[-1,0]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if([5,8].includes(a[ny]?.[nx])&&!seen.has(k)){seen.add(k);queue.push([nx,ny]);}}}
  assert.ok(seen.has(root.join(',')),'Rear-to-front road disconnected in mission '+mission);
  const original=mission===1?buildAfghanKabulMap():mission===2?buildAfghanPanjshirMap():mission===3?buildAfghanSalangMap():buildAfghanLateMap(mission);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if([4,5,11,12].includes(original[y][x]))assert.equal(a[y][x],original[y][x],'River/bridge/cliff/cover must remain intact');
 }
}`,env);
console.log('PASS: all five Afghan rear bases connected to central front by road/stone bridge; rivers, cliffs and mountain shelters preserved');
