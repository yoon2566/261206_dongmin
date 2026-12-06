// Local headquarters/defense only: one shared event after each five completed rounds.
const BATTLE_PERIODIC_EVENTS=[
 {id:'supplies',name:'후방 보급 도착',description:'양측에 추가 보급 자금 150G',apply(owner){gold[owner]+=150;}},
 {id:'medicine',name:'야전 의료 지원',description:'양측 부상 보병 최대 3개, 최대 체력의 25% 회복',apply(owner){healEventUnits(owner,u=>u.category==='infantry',.25);}},
 {id:'repairs',name:'기갑 정비반 도착',description:'양측 손상된 전차·장갑차 최대 3개, 최대 체력의 25% 회복',apply(owner){healEventUnits(owner,u=>u.category==='tank'&&u.type!=='ox_cart',.25);}}
];
let battlePeriodicState={lastRound:0,lastId:null,history:[]};
function isPeriodicBattle(){return ['headquarters','defense'].includes(gameMode);}
function healEventUnits(owner,predicate,fraction){for(const u of units.filter(u=>u.owner===owner&&u.hp>0&&u.hp<u.maxHp&&!u.transportId&&predicate(u)).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp||a.id-b.id).slice(0,3))u.hp=Math.min(u.maxHp,u.hp+Math.ceil(u.maxHp*fraction));}
function processBattlePeriodicEvent(completedRound=turnNum-1){
 if(!isPeriodicBattle()||gameOver||turn!=='player'||completedRound<=0||completedRound%5!==0||completedRound<=battlePeriodicState.lastRound)return false;
 const eligible=BATTLE_PERIODIC_EVENTS.filter(e=>e.id!==battlePeriodicState.lastId),event=eligible[Math.floor(Math.random()*eligible.length)];
 event.apply('player');event.apply('enemy');battlePeriodicState.lastRound=completedRound;battlePeriodicState.lastId=event.id;battlePeriodicState.history.push({round:completedRound,id:event.id});
 addLog('전장 사건 · '+completedRound+'라운드 완료: '+event.name+' — '+event.description,'system');updateBattlePeriodicPanel();return true;
}
const battlePeriodicPanel=document.createElement('div');battlePeriodicPanel.className='info-box';battlePeriodicPanel.hidden=true;battlePeriodicPanel.setAttribute('role','status');battlePeriodicPanel.setAttribute('aria-live','polite');document.getElementById('skillPanel').before(battlePeriodicPanel);
function updateBattlePeriodicPanel(){
 battlePeriodicPanel.hidden=!isPeriodicBattle();if(battlePeriodicPanel.hidden)return;
 const wasOpen=battlePeriodicPanel.querySelector('details')?.open||false;
 const completed=Math.max(0,turnNum-1),next=(Math.floor(completed/5)+1)*5,last=BATTLE_PERIODIC_EVENTS.find(e=>e.id===battlePeriodicState.lastId);
 battlePeriodicPanel.replaceChildren();
 const content=document.createElement('div');
 const p=document.createElement('p');p.style.cssText='font-size:12px;color:#c2ceb2;margin:6px 0';p.textContent=last?battlePeriodicState.lastRound+'라운드: '+last.name+' · '+last.description:'추가 보급·야전 의료·기갑 정비 중 하나 · 양측에 같은 규칙';
 const n=document.createElement('p');n.style.cssText='font-size:12px;color:#9fac99;margin:5px 0';n.textContent='다음 사건: '+next+'라운드 완료 시';content.append(p,n);
 if(gameMode==='headquarters'){const details=document.createElement('details');details.open=wasOpen;const summary=document.createElement('summary');summary.textContent='전장 사건 · '+(last?last.name:'다음 '+next+'라운드');summary.style.cssText='cursor:pointer;font-size:12px;color:#bdc9b9';details.append(summary,content);battlePeriodicPanel.append(details);}
 else{const h=document.createElement('h3');h.textContent='전장 사건 · 5라운드마다';battlePeriodicPanel.append(h,content);}
}

const periodicReset=resetTurnState;
resetTurnState=function(){const result=periodicReset();processBattlePeriodicEvent();return result;};
const periodicInit=initGame;
initGame=function(){battlePeriodicState={lastRound:0,lastId:null,history:[]};return periodicInit();};
const periodicUpdate=updateUI;
updateUI=function(){const result=periodicUpdate();updateBattlePeriodicPanel();return result;};
