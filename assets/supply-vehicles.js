// Purchase category is separate from the physical category used for movement and anti-air rules.
(function(){
 const ww2=typeof gameEra!=='undefined'&&gameEra==='ww2';
 const definitions={
  supply_light:{name:'경 보급 차량',category:'tank',purchaseCategory:'supply',cost:90,hp:100,atk:0,move:5,range:1,minRange:1,visSize:21,sym:'SUP',capacity:3,supplyRadius:2,description:'비무장 보급 트럭. 주변 2칸의 지상부대에 직접 보급. 기본 보급 3회(본부전 NATO 4회). 아군 본부 중심 3×3칸에 진입해 자동 적재한 뒤 보급 버튼으로 전달.'},
  supply_armored:{name:'무장 보급차량',category:'tank',purchaseCategory:'supply',cost:155,hp:180,atk:35,move:3,range:1,minRange:1,visSize:23,sym:'ASUP',capacity:3,supplyRadius:2,description:'기관총과 장갑판을 갖춘 보급차량. 주변 2칸 보급·기본 보급 3회(본부전 NATO 4회). 본부 중심 3×3칸에서 자동 재적재. 적 전투기는 공격 불가.'},
  supply_helicopter:{name:'보급 헬기',category:'air',purchaseCategory:'supply',cost:240,hp:115,atk:0,move:7,range:1,minRange:1,visSize:24,sym:'HSUP',capacity:3,supplyRadius:3,description:'비무장 공중 보급기. 지형을 넘어 주변 3칸 보급·기본 보급 3회(본부전 NATO 4회). 아군 본부 중심 3×3칸에서 자동 재적재. 대공 공격에 취약.'}
 };
 const types=Object.keys(definitions).filter(type=>!ww2||type!=='supply_helicopter');
 for(const type of types){UNITS[type]={...definitions[type],atkNote:'운용: 빈 차 구매 → 아군 본부 중심 3×3칸에서 기본 3회분(본부전 NATO 4회) 자동 적재 → 전선에서 주변 부대 보급 → 소진 후 본부 복귀. 한 번 보급하면 범위 안 대상 전체에 탄약을 채우고 보급 단절을 해제합니다. 자동 적재와 보급은 남은 행동을 소모합니다.'};if(ww2)for(const faction of ['nato','soviet'])WW2_ARMY_GROUPS[faction].general.push(type);}
 const isProvider=u=>!!u&&types.includes(u.type);
 function allowed(type){return types.includes(type)&&gameMode!=='multiplayer'&&!(typeof isVietnamShipboardBattle==='function'&&isVietnamShipboardBattle())&&selectedMap!=='carrier_deck';}
 const available=isUnitTypeAvailableToFaction;
 isUnitTypeAvailableToFaction=function(type,faction){return isProvider({type})?allowed(type):available(type,faction);};
 const roster=getCampaignRoster;
 getCampaignRoster=function(...args){return [...new Set([...roster(...args),...types.filter(allowed)])];};
 if(ww2){const group=getWW2UnitArmyGroup;getWW2UnitArmyGroup=function(type,faction){return isProvider({type})?ww2SelectedArmyGroup[faction]:group(type,faction);};}
 else if(typeof getPurchaseArmyGroup==='function'){const group=getPurchaseArmyGroup;getPurchaseArmyGroup=function(type){return isProvider({type})?purchaseArmyGroup:group(type);};}
 if(typeof isEncyclopediaFactionUnit==='function'){const availableInBook=isEncyclopediaFactionUnit;isEncyclopediaFactionUnit=function(type,faction){return isProvider({type})||availableInBook(type,faction);};}
 const target=canAttackTarget;
 canAttackTarget=function(a,d){return isProvider(a)?a.atk>0&&d.category!=='air'&&d.category!=='naval':target(a,d);};
 function reaches(provider,recipient){
  const radius=UNITS[provider.type].supplyRadius;if(getDistance(provider.x,provider.y,recipient.x,recipient.y)>radius)return false;
  if(provider.category==='air')return true;
  const queue=[{x:provider.x,y:provider.y,n:0}],seen=new Set([provider.x+','+provider.y]);
  for(let i=0;i<queue.length;i++){const p=queue[i];if(p.x===recipient.x&&p.y===recipient.y)return true;if(p.n>=radius)continue;
   for(const [dx,dy]of [[0,-1],[1,0],[0,1],[-1,0]]){const x=p.x+dx,y=p.y+dy,k=x+','+y;if(!inBounds(x,y)||seen.has(k)||getTerrainDefinition(map[y][x].terrain).passable===false)continue;const enemy=units.some(u=>u.hp>0&&!u.transportId&&u.owner!==provider.owner&&u.category!=='air'&&u.x===x&&u.y===y);if(enemy)continue;seen.add(k);queue.push({x,y,n:p.n+1});}
  }return false;
 }
 function maxCapacity(u){return !ww2&&gameMode==='headquarters'&&getFactionKeyForOwner(u.owner)==='nato'?4:3;}
 function normalize(u){if(!isProvider(u))return;if(window.simpleSupply?.enabled()){u.supplyStock=3;u.supplyLoadVersion=3;return;}if(u.supplyLoadVersion!==2){u.supplyStock=0;u.supplyLoadVersion=2;}u.supplyStock=Math.max(0,Math.min(maxCapacity(u),Math.floor(Number(u.supplyStock)||0)));}
 function nearHeadquarters(u){return units.some(v=>v.hp>0&&v.owner===u.owner&&v.type==='hq'&&!(typeof isFrontHqInTransit==='function'&&isFrontHqInTransit(v))&&Math.max(Math.abs(u.x-v.x),Math.abs(u.y-v.y))<=1);}
 function canAct(u){return isProvider(u)&&u.hp>0&&!u.transportId&&!gameOver&&gameMode!=='multiplayer'&&turn===u.owner&&(u.attacksUsed||0)===0;}
 function recipients(u){return units.filter(v=>v.hp>0&&!v.transportId&&v.owner===u.owner&&['infantry','tank','artillery'].includes(v.category)&&!isProvider(v)&&reaches(u,v)&&((v.supplyAmmo??3)<3||(v.unsuppliedTurns||0)>0||!window.battleProgression?.connected(v)));}
 function finish(u,message,ai){u.hasMoved=true;consumeAttack(u,true);addLog(message,u.owner);if(!ai){clearSelection();selectUnit(u);}return true;}
 function reloadUnit(u,ai=false){if(window.simpleSupply?.enabled()){if(u)normalize(u);return false;}if(!u||(!ai&&u.owner!=='player')||!canAct(u))return false;normalize(u);if(!nearHeadquarters(u)||u.supplyStock===maxCapacity(u))return false;u.supplyStock=maxCapacity(u);return finish(u,getUnitDisplayName(u.type,u.owner)+' · 본부에서 보급품 '+maxCapacity(u)+'회분 적재',ai);}
 function deliverUnit(u,ai=false){if(!u||(!ai&&u.owner!=='player')||!canAct(u))return false;normalize(u);const targets=recipients(u);if(u.supplyStock<=0||!targets.length)return false;u.supplyStock--;for(const v of targets){v.mobileSupplyRound=turnNum;v.supplyAmmo=3;v.unsuppliedTurns=0;}return finish(u,'주변 '+targets.length+'개 부대에 직접 보급 · 남은 보급 '+u.supplyStock+'/'+maxCapacity(u)+'회',ai);}
 function prepareTurn(owner){for(const u of units)if(u.owner===owner&&isProvider(u)){normalize(u);reloadUnit(u,true);}}
 const move=moveUnit;
 moveUnit=function(u,x,y){const result=move(u,x,y);if(isProvider(u)&&u.x===x&&u.y===y&&reloadUnit(u,true)){render();updateUI();}return result;};
 const spawn=spawnUnit;
 spawnUnit=function(type,owner,x,y,options={}){const u=spawn(type,owner,x,y,options);if(u&&isProvider(u)){u.supplyLoadVersion=2;u.supplyStock=0;reloadUnit(u,true);}return u;};
 function decoratePanel(u,box){
  if(!isProvider(u)||u.owner!=='player')return;normalize(u);const old=document.getElementById('fieldSupplyCommands');if(old)old.remove();const panel=document.createElement('div');panel.id='fieldSupplyCommands';panel.style.cssText='display:grid;gap:7px;margin-top:10px';
  const info=document.createElement('div');info.style.cssText='font-size:12px;line-height:1.7;color:#b8cca8';info.textContent='남은 보급 '+u.supplyStock+'/'+maxCapacity(u)+'회 · 초록: 보급 범위 · 주황: 보급 차단 아군. 적재·보급은 이동 후에도 가능하며 남은 행동을 소모합니다.';panel.appendChild(info);
  const loading=document.createElement('div');loading.style.cssText='font-size:12px;color:#b8cca8';loading.textContent='아군 본부 중심 3×3칸(대각선 포함)에서 '+maxCapacity(u)+'회분 자동 적재 · 적재 시 남은 행동 소모';panel.appendChild(loading);
  const targets=recipients(u),deliver=document.createElement('button');deliver.type='button';deliver.className='unit-action-btn';deliver.textContent=u.supplyStock<=0?'보급품 없음 · 본부 재적재 필요':'주변 부대 보급 ('+targets.length+'개 · 1회 사용)';deliver.disabled=!canAct(u)||!u.supplyStock||!targets.length;deliver.onclick=()=>deliverUnit(u);panel.appendChild(deliver);box.appendChild(panel);
 }
 function drawOverlay(ctx){
  const u=getUnitById(selectedUnitId);if(!u||u.owner!=='player'||!isProvider(u)||gameMode==='multiplayer')return;
  const radius=UNITS[u.type].supplyRadius,loaded=u.supplyStock>0&&canAct(u);ctx.save();
  for(let y=Math.max(0,u.y-radius);y<=Math.min(GRID_HEIGHT-1,u.y+radius);y++)for(let x=Math.max(0,u.x-radius);x<=Math.min(GRID_WIDTH-1,u.x+radius);x++)if(reaches(u,{x,y})){
   ctx.fillStyle=loaded?'rgba(91,184,103,.24)':'rgba(133,145,126,.08)';ctx.fillRect(x*CELL+2,y*CELL+2,CELL-4,CELL-4);ctx.strokeStyle=loaded?'#91c987':'#788477';ctx.lineWidth=1;ctx.strokeRect(x*CELL+2,y*CELL+2,CELL-4,CELL-4);
  }
  for(const v of units)if(v.owner==='player'&&v.hp>0&&!v.transportId&&['infantry','tank','artillery'].includes(v.category)&&!window.battleProgression?.connected(v)){ctx.strokeStyle='#edab62';ctx.lineWidth=3;ctx.strokeRect(v.x*CELL+5,v.y*CELL+5,CELL-10,CELL-10);}
  ctx.restore();
 }
 const execute=executeAI;
 executeAI=function(){
  for(const u of units.filter(v=>v.owner==='enemy'&&canAct(v))){normalize(u);if(!u.supplyStock&&reloadUnit(u,true))continue;if(u.supplyStock&&deliverUnit(u,true))continue;
   const objective=!u.supplyStock?units.filter(v=>v.hp>0&&v.owner===u.owner&&v.type==='hq').sort((a,b)=>getDistance(u.x,u.y,a.x,a.y)-getDistance(u.x,u.y,b.x,b.y))[0]:units.filter(v=>v.hp>0&&v.owner===u.owner&&!isProvider(v)&&['infantry','tank','artillery'].includes(v.category)&&((v.unsuppliedTurns||0)>0||(v.supplyAmmo??3)<3)).sort((a,b)=>getDistance(u.x,u.y,a.x,a.y)-getDistance(u.x,u.y,b.x,b.y))[0];
   if(objective&&!u.hasMoved){const tile=getReachableTiles(u).filter(t=>!getUnitAt(t.x,t.y)).sort((a,b)=>getDistance(a.x,a.y,objective.x,objective.y)-getDistance(b.x,b.y,objective.x,objective.y))[0];if(tile&&getDistance(tile.x,tile.y,objective.x,objective.y)<getDistance(u.x,u.y,objective.x,objective.y))moveUnit(u,tile.x,tile.y);}
   if(!u.supplyStock)reloadUnit(u,true);else deliverUnit(u,true);
   // Reserve supply vehicles for their logistics route; never send an empty truck into the assault.
   u.hasMoved=true;consumeAttack(u,true);
  }return execute();
 };
 function installButtons(){
  const panel=document.querySelector('.buy-section'),group=document.getElementById('purchase-panel-supply');if(!panel||!group)return;
  for(const type of types){if(panel.querySelector('[data-unit-type="'+type+'"]'))continue;const b=document.createElement('button');b.type='button';b.className='buy-btn';b.dataset.unitType=type;b.style.display='none';b.innerHTML='<span class="unit-name">'+UNITS[type].name+'</span><span class="cost">'+UNITS[type].cost+'G</span>';b.onclick=()=>buyUnit(type);group.appendChild(b);}
 }
 const organize=organizePurchaseButtons;
 organizePurchaseButtons=function(){installButtons();return organize();};
 const produce=chooseAIProduction;
 chooseAIProduction=function(){if(gameMode!=='multiplayer'&&turnNum>=2&&canLoadSomewhere('enemy')&&!units.some(u=>u.hp>0&&u.owner==='enemy'&&isProvider(u))&&units.filter(u=>u.hp>0&&u.owner==='enemy'&&u.category==='infantry').length>=3&&allowed('supply_light')&&gold.enemy>=getUnitPurchaseCost('supply_light','enemy'))return 'supply_light';return produce();};
 // 본부가 없는 진영은 보급품을 실을 곳이 없다. 빈 차를 사서 자금을 버리지 않게 구매를 막는다(AI 포함).
 function canLoadSomewhere(owner){return !!window.simpleSupply?.enabled()||units.some(u=>u.hp>0&&u.owner===owner&&u.type==='hq');}
 if(typeof buyUnit==='function'){const buy=buyUnit;buyUnit=function(type,...rest){if(isProvider({type})&&gameMode!=='multiplayer'&&!canLoadSomewhere('player')){addLog('이 전장에는 아군 본부가 없어 보급 차량에 보급품을 실을 수 없습니다. 구매하지 않았습니다.','player');return false;}return buy.call(this,type,...rest);};}
 window.fieldSupply={maxCapacity,isProvider,prepareTurn,reaches,normalize,nearHeadquarters,recipients,decoratePanel,drawOverlay,reload:id=>reloadUnit(getUnitById(id)),deliver:id=>deliverUnit(getUnitById(id))};
 installButtons();
})();

function drawFieldSupplyVehicle(ctx,cx,cy,size,unit){
 const heli=unit.type==='supply_helicopter',armored=unit.type==='supply_armored';
 const nato=getFactionKeyForOwner(unit.owner)==='nato',desert=typeof isExtendedCampaign==='function'&&isExtendedCampaign()&&campaignId==='middle_east_1973',base=desert?(nato?'#a39f77':'#ac9969'):(nato?'#687b53':'#777b4d'),edge='#243229',lit=desert?'#d8c79a':'#a5b185';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/28,size/28);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[unit.facing]||0);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const crate=(x,y,w,h)=>{r(x,y,w,h,'#4b4935');r(x+1,y+1,w-2,h-2,'#a18e60');l(x+2,y+2,x+w-2,y+h-2,'#d1bd86',.8);r(x+w/2-.5,y+1,1,h-2,'#504e39');};
 e(3,5,heli?20:19,27,'#07110d66');
 if(heli){
  r(-3,9,6,28,edge);r(-2,10,4,25,base);r(-13,30,26,3,base);l(-12,30,12,30,lit);
  e(0,-5,12,23,edge);e(0,-5,10.5,22,base);e(0,-20,8,7,'#243e43');l(0,-26,0,-16,'#9cae9b');l(-7,-18,7,-18,'#6d9395');
  r(-8,-11,16,22,'#3b4935');crate(-7,-9,6,16);crate(1,-9,6,16);l(-8,-1,8,-1,'#bdc4a0',1.5);
  for(const x of [-15,15]){l(x,-14,x,19,edge,3);l(x,-14,x,19,'#99a78c',.8);l(x,-8,x*.6,-6,lit);l(x,12,x*.6,9,lit);}
  r(-6,-15,12,9,base);for(const x of [-4,2]){r(x,-14,2,6,edge);}
  e(0,-8,4,4,edge);e(0,-8,2,2,lit);
  l(-31,-13,31,-3,edge,3);l(-7,23,7,-39,edge,3);l(-31,-14,31,-4,'#a4b29a',.6);l(-8,23,6,-39,'#a4b29a',.6);
  l(-7,35,7,35,edge,2);l(0,29,0,41,edge,2);
 }else{
  // Three axles, chassis rails and a separate cab make the cargo truck readable from above.
  for(const x of [-17,12])for(const y of [-21,6,17]){r(x,y,5,9,'#131d19');for(let k=1;k<8;k+=2)l(x,y+k,x+5,y+k,'#3a4238',.7);}
  r(-12,-27,24,55,edge);r(-11,-27,22,21,base);r(-9,-25,18,5,'#263f43');l(0,-25,0,-20,'#87998b');l(-9,-19,9,-19,lit);
  r(-9,-17,18,9,base);for(let x=-7;x<8;x+=3)l(x,-15,x,-9,'#82926b',.6);
  r(-14,-6,28,32,edge);r(-12,-4,24,28,armored?'#596a48':'#7d815b');
  for(const y of [-2,9])for(const x of [-10,1])crate(x,y,9,10);
  for(const y of [-3,8,21]){r(-14,y,28,1,lit);r(-14,y,2,3,edge);r(12,y,2,3,edge);}
  l(-12,-4,-12,24,lit);l(11,-4,11,24,lit);r(-12,25,24,3,'#354332');
  r(-10,-29,5,2,'#dcd5aa');r(5,-29,5,2,'#dcd5aa');r(-10,28,4,2,'#a15f41');r(6,28,4,2,'#a15f41');
  for(const x of [-14,12]){r(x,-24,2,5,edge);l(x,-22,x+(x<0?-4:4),-22,lit);}
  if(armored){
   r(-14,-17,3,12,'#86916b');r(11,-17,3,12,'#86916b');e(0,-12,6,6,edge);e(0,-12,4.5,4.5,base);
   r(-5,-16,10,3,lit);r(-1,-31,2,19,edge);r(-2,-32,4,2,'#697660');r(2,-17,5,4,'#b0a16e');
   for(const x of [-14,12])for(const y of [0,11])r(x,y,2,8,'#91a075');
  }else{e(7,-12,3,3,edge);e(7,-12,2,2,lit);}
 }
 ctx.restore();
}
