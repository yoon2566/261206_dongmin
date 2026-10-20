// 본부전·방어전 전용 템포 패치. 캠페인·멀티플레이에는 적용하지 않는다.
let skirmishPace=null;
function isPacedSkirmish(){return ['headquarters','defense'].includes(gameMode)&&skirmishPace?.session===gameSessionToken;}
const pacedDefenseLimits={very_easy:12,very_hard:18,impossible:24};
const paceDefenseLimit=getDefenseTurnLimit;
getDefenseTurnLimit=function(){return gameMode==='defense'?(pacedDefenseLimits[defenseDifficulty]||12):paceDefenseLimit();};
for(const [id,turns] of Object.entries(pacedDefenseLimits))DEFENSE_DIFFICULTIES[id].turns=turns;
function findPaceTile(cx,cy,category='infantry'){
 const candidates=[];
 for(let y=Math.max(0,cy-3);y<=Math.min(GRID_HEIGHT-1,cy+3);y++)for(let x=Math.max(0,cx-3);x<=Math.min(GRID_WIDTH-1,cx+3);x++){
  const terrain=map[y]?.[x]?.terrain;if(terrain===undefined||!TERRAIN[terrain].passable||getUnitAt(x,y)||(terrain===10&&category!=='infantry'))continue;
  candidates.push({x,y,distance:Math.abs(x-cx)+Math.abs(y-cy)});
 }
 return candidates.sort((a,b)=>a.distance-b.distance||a.y-b.y||a.x-b.x)[0]||null;
}
const paceInitGame=initGame;
initGame=function(){
 skirmishPace=null;paceInitGame();
 if(!['headquarters','defense'].includes(gameMode)||gameOver||!units.length)return;
 skirmishPace={session:gameSessionToken,lastTurn:turnNum,held:{player:0,enemy:0},waves:[],caches:[]};
 if(gameMode==='defense'){
  // 적 주력은 중간 접근선에서 출발. 물·사다리·기존 병력과 겹치지 않는 지점만 사용.
  const enemies=units.filter(u=>u.owner==='enemy'&&u.category!=='structure');
  for(let i=0;i<enemies.length;i++){
   const u=enemies[i],tile=findPaceTile(GRID_WIDTH-4-(i%3)*2,Math.floor(GRID_HEIGHT*.55)+Math.floor(i/3)*2,u.category);
   if(tile){u.x=tile.x;u.y=tile.y;}
  }
  for(const [x,y] of [[5,6],[Math.floor(GRID_WIDTH/2),7]]){const tile=findPaceTile(x,y);if(tile)skirmishPace.caches.push({x:tile.x,y:tile.y,claimed:null});}
  addLog('템포 패치: 적 주력은 전방 접근선에서 시작 · 3턴마다 측면 공세 · 보급상자 회수 +160G / 본부 +35HP','system');
 }else{
  for(const [owner,x,y] of [['player',3,3],['enemy',GRID_WIDTH-4,GRID_HEIGHT-4]]){
   const tile=findPaceTile(x,y);if(tile)spawnUnit('recon',owner,tile.x,tile.y,{purchaseCost:0});
  }
  addLog('템포 패치: 1~3턴 지상군 이동 +1 · 거점 3개를 3턴 연속 확보해 승리 · 12턴부터 본부 피해 +50%','system');
 }
 render();updateUI();
};
const paceMovement=getEffectiveMoveRange;
getEffectiveMoveRange=function(u){const normal=paceMovement(u);return isPacedSkirmish()&&gameMode==='headquarters'&&turnNum<=3&&!u.trapImmobilized&&normal>0&&!['air','naval','structure'].includes(u.category)?normal+1:normal;};
const paceDamage=getNormalAttackDamage;
getNormalAttackDamage=function(a,d){const damage=paceDamage(a,d);return isPacedSkirmish()&&gameMode==='headquarters'&&turnNum>=12&&d.type==='hq'?Math.round(damage*1.5):damage;};
const paceCapture=captureStrongpoints;
captureStrongpoints=function(unit){
 paceCapture(unit);if(!isPacedSkirmish()||gameMode!=='defense'||unit.hp<=0||['air','naval','structure'].includes(unit.category)||unit.transportId)return;
 const cache=skirmishPace.caches.find(c=>!c.claimed&&c.x===unit.x&&c.y===unit.y);if(!cache)return;
 cache.claimed=unit.owner;gold[unit.owner]+=160;
 const hq=units.find(u=>u.type==='hq'&&u.owner===unit.owner&&u.hp>0);if(hq)hq.hp=Math.min(hq.maxHp,hq.hp+35);
 addLog((unit.owner==='player'?'아군':'적군')+'이 보급상자 회수! +160G · 본부 수리 +35HP',unit.owner);
};
function processPaceDefenseWave(){
 if(!isPacedSkirmish()||gameMode!=='defense'||turn!=='enemy'||gameOver||turnNum%3!==0||skirmishPace.waves.includes(turnNum))return;
 skirmishPace.waves.push(turnNum);
 const west=Math.floor(turnNum/3)%2===1,x=west?2:GRID_WIDTH-3,y=Math.floor(GRID_HEIGHT*.4);
 const types=turnNum>=9?['medium','howitzer']:['shock','light'];
 let count=0;
 for(const type of types){if(units.filter(u=>u.owner==='enemy'&&u.hp>0&&u.category!=='structure').length>=18)break;const tile=findPaceTile(x+(count?west?2:-2:0),y,UNITS[type].category);if(!tile)continue;spawnUnit(type,'enemy',tile.x,tile.y,{purchaseCost:0});count++;}
 if(count)addLog((west?'서쪽':'동쪽')+' 측면 공세! '+count+'개 부대 접근 · 경보에 표시된 진입로입니다.','enemy');
}
const paceAI=executeAI;
executeAI=function(){processPaceDefenseWave();return paceAI();};
const paceResetTurn=resetTurnState;
resetTurnState=function(){
 paceResetTurn();if(!isPacedSkirmish()||gameOver||turn!=='player'||turnNum<=skirmishPace.lastTurn)return;
 skirmishPace.lastTurn=turnNum;
 if(gameMode==='headquarters')for(const owner of ['player','enemy']){
  const points=strongpoints.filter(p=>p.owner===owner).length;
  skirmishPace.held[owner]=points>=3?skirmishPace.held[owner]+1:0;
 }
};
const paceVictory=checkVictory;
checkVictory=function(){
 if(!isPacedSkirmish()||gameMode!=='headquarters'||gameOver)return paceVictory();
 // 본부 파괴 결과를 우선한다. 거점 승리는 양측에 동일하게 적용.
 if(!units.some(u=>u.type==='hq'&&u.owner==='player'&&u.hp>0)||!units.some(u=>u.type==='hq'&&u.owner==='enemy'&&u.hp>0))return paceVictory();
 const winner=['player','enemy'].find(owner=>skirmishPace.held[owner]>=3);
 if(!winner)return paceVictory();
 gameOver=true;document.getElementById('victoryText').textContent=winner==='player'?'거점 장악 승리!':'거점 장악 패배';
 document.getElementById('victoryDetail').textContent=(winner==='player'?getPlayerName():getEnemyName())+'이 거점 3개를 3턴 연속 유지해 전선의 보급망을 장악했습니다.';
 document.getElementById('victoryOverlay').classList.add('show');addLog('거점 장악으로 전투 종료','system');render();updateUI();return true;
};
// AI도 거점 승리 조건을 인식한다. 긴급 방어·사거리 선택은 기존 AI에 맡긴다.
const paceAIObjective=getAIObjective;
getAIObjective=function(u){
 if(isPacedSkirmish()&&gameMode==='headquarters'&&u.category!=='air'&&u.category!=='naval'&&strongpoints.filter(p=>p.owner==='enemy').length<3){
  const targets=strongpoints.filter(p=>p.owner!=='enemy');if(targets.length)return targets.sort((a,b)=>getDistance(u.x,u.y,a.x,a.y)-getDistance(u.x,u.y,b.x,b.y))[0];
 }
 return paceAIObjective(u);
};
const paceBrief=document.createElement('div');paceBrief.className='info-box';paceBrief.hidden=true;
document.getElementById('unitInfo').before(paceBrief);
const paceUI=updateUI;
updateUI=function(){
 paceUI();paceBrief.hidden=!isPacedSkirmish();if(paceBrief.hidden)return;
 if(gameMode==='headquarters')paceBrief.innerHTML='<h3>전선 목표</h3><p style="font-size:12px;line-height:1.6">거점 3개 이상을 3턴 연속 유지하면 승리<br>아군 '+strongpoints.filter(p=>p.owner==='player').length+'/5 · 유지 '+skirmishPace.held.player+'/3턴<br>적군 '+strongpoints.filter(p=>p.owner==='enemy').length+'/5 · 유지 '+skirmishPace.held.enemy+'/3턴<br>'+(turnNum<=3?'초반 진격: 지상군 이동 +1':turnNum>=12?'최종 공방: 본부 받는 피해 +50%':'12턴부터 본부 받는 피해 +50%')+'</p>';
 else{
  const next=turnNum%3===0?turnNum:turnNum+(3-turnNum%3),west=Math.floor(next/3)%2===1;
  paceBrief.innerHTML='<h3>공세 예보</h3><p style="font-size:12px;line-height:1.6">'+next+'턴 '+(west?'서쪽':'동쪽')+' 측면 공세 · 2개 부대<br>보급상자 '+skirmishPace.caches.filter(c=>!c.claimed).length+'개 남음 · 회수 +160G / 본부 +35HP<br>목표 '+getDefenseTurnLimit()+'턴 생존</p>';
 }
};
const paceTerrain=drawTerrain;
drawTerrain=function(context){
 paceTerrain(context);if(!isPacedSkirmish()||gameMode!=='defense')return;
 context.save();
 for(const cache of skirmishPace.caches){if(cache.claimed)continue;const x=(cache.x+.5)*CELL,y=(cache.y+.5)*CELL;context.fillStyle='#b5aa67';context.fillRect(x-9,y-7,18,14);context.strokeStyle='#4d5436';context.lineWidth=2;context.strokeRect(x-9,y-7,18,14);context.beginPath();context.moveTo(x,y-7);context.lineTo(x,y+7);context.stroke();context.fillStyle='#fff1b5';context.font='bold 9px sans-serif';context.textAlign='center';context.fillText('보급 +160G',x,y+22);}
 const next=turnNum%3===0?turnNum:turnNum+(3-turnNum%3),west=Math.floor(next/3)%2===1,x=(west?2.5:GRID_WIDTH-2.5)*CELL,y=(Math.floor(GRID_HEIGHT*.4)+.5)*CELL;
 context.strokeStyle='#e59663';context.setLineDash([5,5]);context.lineWidth=2;context.strokeRect(x-CELL,y-CELL,CELL*2,CELL*2);context.setLineDash([]);context.fillStyle='#ffe0a1';context.font='bold 11px sans-serif';context.textAlign='center';context.fillText(next+'턴 적 접근',x,y-CELL-5);context.restore();
};
// 난이도 선택창의 안내도 실제 목표 턴과 일치시킨다.
const paceDifficultyText=document.querySelector('#difficultyOverlay .detail');
if(paceDifficultyText)paceDifficultyText.textContent='12·18·24턴 집중 방어 · 3턴마다 측면 공세';
for(const card of document.querySelectorAll('#difficultyOverlay .faction-card')){
 const match=(card.getAttribute('onclick')||'').match(/very_easy|very_hard|impossible/);const detail=card.querySelector('.fdesc');
 if(match&&detail)detail.innerHTML=detail.innerHTML.replace(/\d+턴 방어/,pacedDefenseLimits[match[0]]+'턴 방어');
}
