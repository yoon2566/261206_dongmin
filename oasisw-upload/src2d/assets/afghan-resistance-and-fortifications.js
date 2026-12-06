// Permanent faction trait, independent of selected strategic skills and cooldowns.
function isAfghanResistanceUnit(unit){return !!unit&&isAfghanBattle()&&!!unit.type?.startsWith('af_mj_')&&unit.owner===afghanOwner('people')&&['infantry','artillery'].includes(unit.category)&&!unit.transportId&&unit.hp>0;}
function hasAfghanResistanceCover(unit){return isAfghanResistanceUnit(unit)&&[2,12].includes(map[unit.y]?.[unit.x]?.terrain);}
const resistanceAttack=getEffectiveAtk;
getEffectiveAtk=function(attacker,defender){const value=resistanceAttack(attacker,defender);const firstStrike=typeof hasAfghanGraveyard==='function'&&hasAfghanGraveyard(attacker)&&!attacker.afFirstStrikeUsed;return value>0&&!firstStrike&&hasAfghanResistanceCover(attacker)&&defender?.category!=='air'&&defender?.category!=='structure'?Math.round(value*1.3):value;};
const resistanceDamage=getNormalAttackDamage;
getNormalAttackDamage=function(attacker,defender){const value=resistanceDamage(attacker,defender);if(value<=0||!hasAfghanResistanceCover(defender))return value;
 if(typeof hasAfghanGraveyard==='function'&&hasAfghanGraveyard(defender))return value;
 // The existing rock shelter's stronger air protection wins; do not multiply reductions.
 if(attacker.category==='air'&&isAfghanAirCover(defender))return value;
 return Math.max(1,Math.round(value*.75));
};
const resistanceMove=getEffectiveMoveRange;
getEffectiveMoveRange=function(unit){const value=resistanceMove(unit);const empowered=typeof hasAfghanGraveyard==='function'&&hasAfghanGraveyard(unit);return value>0&&!empowered&&!unit.trapImmobilized&&unit.category==='infantry'&&hasAfghanResistanceCover(unit)?value+1:value;};
const resistanceMountainMobility=hasAfghanMountainMobility;
hasAfghanMountainMobility=function(unit){return resistanceMountainMobility(unit)||(isAfghanResistanceUnit(unit)&&unit.category==='infantry');};
function getAfghanResistanceDescription(){return '산악 저항전 · 상시 특성: 바위 능선·엄폐호에서 지상 전투부대 상대 공격 +30%, 받는 피해 -25%. 보병은 이동 +1, 능선·엄폐호 이동 비용 1. 평지·도로에서는 비활성. 기존 엄폐호의 대공 피해 감소와 제국의 무덤의 강화 효과는 더 강한 쪽을 우선 적용.';}
const resistanceFactionScreen=openCampaignFactionSelect;
openCampaignFactionSelect=function(){const result=resistanceFactionScreen();if(campaignId===AFGHAN_ID){const node=document.getElementById('campaignPeopleDesc');node.textContent+=' '+getAfghanResistanceDescription();}return result;};
const resistanceUI=updateUI;
updateUI=function(){const result=resistanceUI();if(!isAfghanBattle())return result;const unit=getUnitById(selectedUnitId);if(!isAfghanResistanceUnit(unit))return result;const box=document.createElement('div');box.className='unit-passive-traits afghan-resistance-trait';box.style.cssText='padding:9px;margin-top:8px;border:1px solid #8b9d68;border-radius:5px;color:#dce3b9;font-size:11px;line-height:1.6';box.textContent=(hasAfghanResistanceCover(unit)?'산악 저항전 적용 중 · ':'산악 저항전 대기 · ')+(unit.category==='infantry'?'산악 공격 +30% / 피해 -25% / 이동 +1 / 산악 이동 비용 1':'산악 공격 +30% / 피해 -25% · 무반동포 이동 후 사격 제한 유지');if(typeof hasAfghanGraveyard==='function'&&hasAfghanGraveyard(unit))box.textContent+=' · 제국의 무덤 우선: 중복 강화 없음';document.getElementById('unitInfo').appendChild(box);return result;};
const resistanceNotes={infantry:'산악 저항전: 능선·엄폐호에서 공격 +30% / 피해 -25% / 이동 +1',artillery:'산악 저항전: 능선·엄폐호에서 지상 공격 +30% / 피해 -25%'};
for(const [type,data]of Object.entries(AFGHAN_UNITS))if(type.startsWith('af_mj_')&&resistanceNotes[data.category])UNITS[type].atkNote+=' · '+resistanceNotes[data.category];
for(const data of Object.values(UNITS))if(data.atkNote)data.atkNote=data.atkNote.replace('참호 숙련: 방어 +10','참호 숙련: 방어 +5');

// Afghan engineer works remain on map cells, so restarting a mission clears them.
function canAfghanEngineerWork(u,ai=false){return isAfghanBattle()&&!gameOver&&u?.type==='af_mj_engineer'&&u.hp>0&&!u.transportId&&!u.hasMoved&&!(u.attacksUsed>0)&&!u.trapImmobilized&&u.owner===afghanOwner('people')&&(ai?u.owner==='enemy':u.owner==='player')&&turn===u.owner;}
function getAfghanMineCount(owner){return map.flat().filter(t=>t.afMine?.owner===owner).length;}
function getAfghanEngineerSites(u){const sites=[];for(const [dx,dy]of [[0,1],[1,0],[0,-1],[-1,0]]){const x=u.x+dx,y=u.y+dy,t=map[y]?.[x];if(t&&getTerrainDefinition(t.terrain).passable&&![4,9].includes(t.terrain)&&!getUnitAt(x,y))sites.push({x,y,tile:t});}return sites;}
function performAfghanEngineerWork(id,action,x,y,ai=false){
 const u=getUnitById(id);if(!canAfghanEngineerWork(u,ai))return false;
 const tile=map[y]?.[x];if(!tile)return false;
 if(action==='fortify'){
  if(x!==u.x||y!==u.y||![2,12].includes(tile.terrain)||tile.afFort||gold[u.owner]<35)return false;
  gold[u.owner]-=35;tile.afFort={owner:u.owner};
 }else if(action==='mine'){
  if(!getAfghanEngineerSites(u).some(p=>p.x===x&&p.y===y)||tile.afMine||getAfghanMineCount(u.owner)>=8||gold[u.owner]<25)return false;
  gold[u.owner]-=25;tile.afMine={owner:u.owner};
 }else if(action==='bridge'){
  if(Math.abs(x-u.x)+Math.abs(y-u.y)!==1||tile.terrain!==4||getUnitAt(x,y)||gold[u.owner]<60)return false;
  gold[u.owner]-=60;tile.terrain=5;
 }else if(action==='clear'){
  if(Math.max(Math.abs(x-u.x),Math.abs(y-u.y))>1||!tile.afMine)return false;
  delete tile.afMine;
 }else return false;
 u.hasMoved=true;consumeAttack(u,true);validMoves=[];validAttacks=[];
 addLog('산악공병: '+({fortify:'산악 요새화 완료 · 지상 아군 방어 +20',mine:'대전차 지뢰 설치 · 차량 140피해',clear:'대전차 지뢰 제거',bridge:'돌다리 설치 완료 · 60G · 보병·차량 통행 가능'})[action]+' ('+x+','+y+')',u.owner);render();updateUI();return true;
}
const afghanWorksDefense=getTileDefenseBonus;
getTileDefenseBonus=function(u,x,y){return afghanWorksDefense(u,x,y)+(isAfghanBattle()&&map[y]?.[x]?.afFort?.owner===u.owner&&u.category!=='air'&&u.category!=='structure'?20:0);};
const afghanMineMove=resolveVietnamMove;
resolveVietnamMove=function(u,x,y){
 if(!isAfghanBattle()||u.category!=='tank')return afghanMineMove(u,x,y);
 const path=getReachableTiles(u).find(p=>p.x===x&&p.y===y)?.path||[{x,y}];
 for(const p of path){const tile=map[p.y]?.[p.x];if(!tile?.afMine||tile.afMine.owner===u.owner)continue;
  delete tile.afMine;u.x=p.x;u.y=p.y;u.hp=Math.max(0,u.hp-140);u.hasMoved=true;consumeAttack(u,true);
  addLog(getUnitDisplayName(u.type,u.owner)+' 대전차 지뢰 피격 · 140피해 · 이번 턴 행동 종료',u.owner);
  if(u.hp<=0)destroyUnitAndCargo(u);return {x:p.x,y:p.y,dead:u.hp<=0};
 }
 return afghanMineMove(u,x,y);
};
const afghanWorksUI=updateUI;
updateUI=function(){const result=afghanWorksUI();if(!isAfghanBattle())return result;const u=getUnitById(selectedUnitId);if(u?.type!=='af_mj_engineer'||u.owner!=='player')return result;
 const panel=document.createElement('div');panel.className='afghan-engineer-actions';panel.style.cssText='display:grid;gap:8px;margin-top:10px;padding:10px;border:1px solid #73815b;border-radius:7px;background:#17251e';
 const note=text=>{const p=document.createElement('p');p.textContent=text;p.style.cssText='font-size:11px;color:#c1cab8;margin:0;line-height:1.5';panel.appendChild(p);};
 const heading=document.createElement('strong');heading.textContent='산악공병 작업';heading.style.color='#e5d393';panel.appendChild(heading);
 const unavailable=u.transportId?'탑승 중에는 작업 불가':u.trapImmobilized?'이동 불가 상태':turn!=='player'?'내 턴에 사용 가능':u.hasMoved||u.attacksUsed>0?'이번 턴 행동 소모':'';
 note(unavailable||'작업 1회 · 이동과 공격 모두 소모');
 const direction=(x,y)=>{const dy=y-u.y,dx=x-u.x;return (dy<0?'북':dy>0?'남':'')+(dx<0?'서':dx>0?'동':'')||'현재 칸';};
 const button=(label,action,x,y,reason='')=>{const b=document.createElement('button');b.type='button';b.textContent=label+(reason?' · '+reason:'');b.disabled=!!reason||!canAfghanEngineerWork(u);b.title=reason||unavailable||label;b.style.cssText='width:100%;min-height:40px;padding:8px;border:1px solid '+(b.disabled?'#465246':'#a1aa74')+';border-radius:5px;background:'+(b.disabled?'#222e28':'#344630')+';color:'+(b.disabled?'#9aa396':'#f2edcf')+';font-size:12px;line-height:1.5;white-space:normal;text-align:left;cursor:'+(b.disabled?'default':'pointer');b.onclick=()=>performAfghanEngineerWork(u.id,action,x,y);panel.appendChild(b);};
 const own=map[u.y][u.x];
 button('산악 요새화 · 35G · 방어 +20','fortify',u.x,u.y,own.afFort?'설치 완료':![2,12].includes(own.terrain)?'산악에서 사용':gold.player<35?'자금 부족':'');
 note('대전차 지뢰 · 차량 140피해 · '+getAfghanMineCount('player')+'/8개');
 const sites=getAfghanEngineerSites(u).filter(p=>!p.tile.afMine);
 for(const p of sites)button(direction(p.x,p.y)+'쪽 지뢰 설치 · 25G','mine',p.x,p.y,gold.player<25?'자금 부족':getAfghanMineCount('player')>=8?'설치 한도':'');
 if(!sites.length)note('지뢰를 설치할 인접 빈칸이 없습니다.');
 let bridges=0;for(const [dx,dy]of [[0,-1],[1,0],[0,1],[-1,0]]){const x=u.x+dx,y=u.y+dy;if(map[y]?.[x]?.terrain===4&&!getUnitAt(x,y)){bridges++;button(direction(x,y)+'쪽 돌다리 설치 · 60G','bridge',x,y,gold.player<60?'자금 부족':'');}}
 if(!bridges)button('돌다리 설치 · 60G','bridge',u.x,u.y,'강 옆에서 사용');
 for(let y=Math.max(0,u.y-1);y<=Math.min(GRID_HEIGHT-1,u.y+1);y++)for(let x=Math.max(0,u.x-1);x<=Math.min(GRID_WIDTH-1,u.x+1);x++)if(map[y][x].afMine)button(direction(x,y)+' 지뢰 제거 · 무료','clear',x,y);
 document.getElementById('unitInfo').appendChild(panel);return result;
};
const afghanWorksTerrain=drawTerrain;
drawTerrain=function(ctx){afghanWorksTerrain(ctx);if(!isAfghanBattle())return;ctx.save();for(let y=0;y<GRID_HEIGHT;y++)for(let x=0;x<GRID_WIDTH;x++){
 const t=map[y][x],px=x*CELL,py=y*CELL;
 if(t.afFort){ctx.fillStyle='#b9a47a';ctx.strokeStyle='#4c4935';ctx.lineWidth=1;for(let i=0;i<4;i++){ctx.fillRect(px+6+i*(CELL-12)/4,py+CELL-11,(CELL-16)/4,6);ctx.strokeRect(px+6+i*(CELL-12)/4,py+CELL-11,(CELL-16)/4,6);}}
 if(t.afMine&&(t.afMine.owner==='player'||units.some(u=>u.hp>0&&!u.transportId&&u.owner==='player'&&['af_mj_engineer','af_su_recon_air'].includes(u.type)&&Math.max(Math.abs(u.x-x),Math.abs(u.y-y))<=2))){ctx.fillStyle='#d4b869';ctx.beginPath();ctx.ellipse(px+CELL/2,py+CELL/2,7,4,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#4e422b';ctx.stroke();}
 }ctx.restore();};
const afghanWorksAI=executeAI;
executeAI=function(){if(isAfghanBattle()&&turn==='enemy')for(const u of units.filter(u=>canAfghanEngineerWork(u,true))){const own=map[u.y][u.x];if([2,12].includes(own.terrain)&&!own.afFort&&performAfghanEngineerWork(u.id,'fortify',u.x,u.y,true))continue;const p=getAfghanEngineerSites(u).filter(p=>!p.tile.afMine).sort((a,b)=>Number(b.tile.terrain===8)-Number(a.tile.terrain===8))[0];if(p)performAfghanEngineerWork(u.id,'mine',p.x,p.y,true);}return afghanWorksAI();};
