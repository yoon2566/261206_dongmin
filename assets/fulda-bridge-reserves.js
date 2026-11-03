// NATO bridge reserves: six formations after five completed rounds, once per battle.
(function(){
 const active=()=>gameMode==='campaign'&&campaignId==='europe_total_war'&&campaignMission===1;
 function deploy(){
  if(!active()||gameOver||turn!=='player'||campaignTurnsElapsed<5)return 0;
  const owner=campaignSide==='nationalist'?'player':'enemy';
  const hq=units.find(u=>u.owner===owner&&u.type==='hq'&&u.hp>0);if(!hq)return 0;
  const done=hq.fuldaBridgeReserves||(hq.fuldaBridgeReserves=[]);
  const bridges=[];map.forEach((row,y)=>row.forEach((t,x)=>{if(t.terrain===5)bridges.push({x,y});}));
  if(!bridges.length)return 0;
  const cells=[];map.forEach((row,y)=>row.forEach((t,x)=>{
   if(t.terrain===5||getTerrainDefinition(t.terrain).passable===false||units.some(u=>u.hp>0&&u.x===x&&u.y===y))return;
   const distance=Math.min(...bridges.map(b=>Math.abs(b.x-x)+Math.abs(b.y-y)));
   if(distance<=4)cells.push({x,y,distance});
  }));cells.sort((a,b)=>a.distance-b.distance||b.x-a.x||b.y-a.y);
  let count=0;
  for(let i=0;i<6;i++){
   if(done.includes(i))continue;const cell=cells.shift();if(!cell)break;
   const french=i>=3,type=french&&UNITS.nato_fr_special?'nato_fr_special':'shock';
   const u=spawnUnit(type,owner,cell.x,cell.y,{purchaseCost:0,fuldaBridgeFormation:french?'프랑스 정부군':'예비대',facing:'right'});
   if(u){done.push(i);count++;}
  }
  if(count)addLog(`풀다 교량 증원 도착: 예비대 ${done.filter(i=>i<3).length}/3 · 프랑스 정부군 ${done.filter(i=>i>=3).length}/3`,'system');
  return count;
 }
 const reset=resetTurnState;resetTurnState=function(...args){const result=reset(...args);deploy();return result;};
 window.fuldaBridgeReserves={deploy,active};
})();
