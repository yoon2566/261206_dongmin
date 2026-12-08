const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const fixture=fs.readFileSync('check-korean-late-skills.cjs','utf8').split("vm.runInContext(fs.readFileSync('assets/expanded-campaign-maps.js'")[0];
eval(fixture.replace('const fs=require(\'fs\'),vm=require(\'vm\'),assert=require(\'assert/strict\');','').replace('const env=','var env='));
env.assert=assert;env.document.querySelector=()=>env.document.createElement('div');
vm.runInContext('render=()=>{};updateUI=()=>{};',env);vm.runInContext(fs.readFileSync('assets/mountain-rework.js','utf8'),env);
vm.runInContext(`{
 selectedMap='mountain';gameMode='headquarters';playerFaction='nato';
 for(const size of [15,25]){
  const data=buildMountainBattlefield(size);assert.equal(data.length,size);assert.ok(data.every(row=>row.length===size));
  assert.notDeepEqual(data,data.map((row,y)=>row.map((_,x)=>data[size-1-y][size-1-x])),'hand-drawn layout should not be a 180-degree copy');
  for(const id of [0,1,2,8,11])assert.ok(data.flat().includes(id));
  for(let y=0;y<3;y++)for(let x=0;x<3;x++){assert.notEqual(getTerrainDefinition(data[y][x]).passable,false);assert.notEqual(getTerrainDefinition(data[size-1-y][size-1-x]).passable,false);}
  const queue=[[0,0]],seen=new Set(['0,0']);while(queue.length){const [x,y]=queue.shift();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(data[ny]?.[nx]!==undefined&&getTerrainDefinition(data[ny][nx]).passable&&!seen.has(k)){seen.add(k);queue.push([nx,ny]);}}}
  assert.ok(seen.has((size-1)+','+(size-1)));
 }
 assert.equal(getTerrainDefinition(11).passable,false);assert.equal(getTerrainDefinition(2).moveCost,3);
 configureBattlefieldSize(15);map=buildMountainBattlefield(15).map(row=>row.map(terrain=>({terrain})));units=[];const u=spawnUnit('shock','player',3,3);
 assert.ok(getReachableTiles(u).every(t=>map[t.y][t.x].terrain!==11));drawMountainBattlefield(document.getElementById('canvas').getContext('2d'));
 selectedMap='original';assert.equal(getTerrainDefinition(2).moveCost,2);
}`,env);
console.log('PASS: mountain 15/25 hand-drawn (non-mirrored) layouts, base clearance and ground connectivity; cliffs block ground movement; rocky ridge costs and original-map isolation; terrain renderer');
