// Optional post-defeat play, scoped to Europe mission 2; persisted with map.
(function(){
 const active=()=>gameMode==='campaign'&&campaignId==='europe_total_war'&&campaignMission===2;
 const state=()=>{const s=active()?map?.[0]?.[0]?.weserAfterDefeat:null;if(s)s.multiplier=.9;return s;};
 const label=()=>campaignSide==='nationalist'?'서유럽의 불안 징조':'사회주의의 모순';
 function offer(){let b=document.getElementById('weserContinueDefeat');if(!b){b=document.createElement('button');b.id='weserContinueDefeat';b.className='menu-btn';b.type='button';b.onclick=resume;document.getElementById('victoryDetail').parentNode.appendChild(b);}b.textContent='패전 후 전투 계속 · '+label();b.style.display='';}
 function resume(){if(!active()||!gameOver||document.getElementById('victoryText').textContent!=='임무 실패'||state())return false;
 map[0][0].weserAfterDefeat={side:campaignSide,name:label(),multiplier:.9};gameOver=false;document.getElementById('victoryOverlay').classList.remove('show');const b=document.getElementById('weserContinueDefeat');if(b)b.style.display='none';
 addLog(label()+' · 아군 공격력 '+'−10%'+' · 패배 기록 유지, 잔존 전투부대 소진까지 계속','system');updateUI();render();if(turn==='enemy')executeAI();return true;}
 const check=checkVictory;checkVictory=function(...args){if(state()){if(gameOver)return true;const remains=owner=>units.some(u=>u.owner===owner&&u.hp>0&&u.atk>0&&!u.transportId);if(remains('player')&&remains('enemy'))return false;gameOver=true;document.getElementById('victoryText').textContent='패전 후 전투 종료';document.getElementById('victoryDetail').textContent='베저강 교두보의 기존 임무 패배는 유지됩니다.';document.getElementById('victoryOverlay').classList.add('show');return true;}const result=check(...args);if(active()&&gameOver&&document.getElementById('victoryText').textContent==='임무 실패'&&units.some(u=>u.owner==='player'&&u.hp>0&&u.atk>0))offer();else{const b=document.getElementById('weserContinueDefeat');if(b)b.style.display='none';}return result;};
 const atk=getEffectiveAtk;getEffectiveAtk=function(a,d){const v=atk(a,d),s=state();return s&&s.side===campaignSide&&a?.owner==='player'&&a.atk>0?v*s.multiplier:v;};
 const ui=updateUI;updateUI=function(...args){const r=ui(...args),s=state();if(s)document.getElementById('modeDisplay').textContent+=' · '+s.name+' · 공격 '+(s.multiplier<1?'−10%':'＋10%')+' · 패전 후 계속';return r;};
 window.weserDefeatContinuation={resume,state};
})();
