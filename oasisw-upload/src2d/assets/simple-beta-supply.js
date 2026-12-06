// Beta logistics: automatic local ammunition support, no stock or HQ shuttle loop.
(function(){
 const enabled=()=>window.coldWarEdition==='beta'&&gameMode!=='multiplayer'&&gameMode!=='headquarters';
 const provider=u=>u&&u.hp>0&&!u.transportId&&window.fieldSupply?.isProvider(u);
 const ground=u=>u&&u.hp>0&&!u.transportId&&['infantry','tank','artillery'].includes(u.category)&&!provider(u);
 function covered(u){return enabled()&&ground(u)&&units.some(p=>provider(p)&&p.owner===u.owner&&window.fieldSupply.reaches(p,u));}
 function refresh(owner){if(!enabled())return;for(const p of units)if(provider(p)&&p.owner===owner)window.fieldSupply.normalize(p);for(const u of units)if(u.owner===owner&&covered(u)){u.mobileSupplyRound=turnNum;u.supplyAmmo=3;u.unsuppliedTurns=0;}}
 window.simpleSupply={enabled,covered,refresh};
 const prepare=window.fieldSupply.prepareTurn;
 window.fieldSupply.prepareTurn=function(owner,...args){if(!enabled())return prepare(owner,...args);refresh(owner);};
 const move=moveUnit;moveUnit=function(u,x,y,...args){const beforeX=u?.x,beforeY=u?.y,result=move(u,x,y,...args);if(enabled()&&u&&(u.x!==beforeX||u.y!==beforeY)){refresh(u.owner);render();updateUI();}return result;};
 const spawn=spawnUnit;spawnUnit=function(...args){const u=spawn(...args);if(enabled()&&u){if(provider(u))window.fieldSupply.normalize(u);refresh(u.owner);}return u;};
 for(const type of ['supply_light','supply_armored','supply_helicopter'])if(UNITS[type]){
  const d=UNITS[type];d.description='주변 '+d.supplyRadius+'칸 지상부대의 탄약을 자동 보충합니다. 이동해 가까이 두면 되며 보급품 적재·본부 복귀·보급 버튼 조작은 필요 없습니다. 단, 본부전은 본부 재적재·직접 보급 방식이며 NATO 4회 / 바르샤바 3회입니다.';d.atkNote=d.description;
 }
 const decorate=window.fieldSupply.decoratePanel;
 window.fieldSupply.decoratePanel=function(u,box){if(!enabled())return decorate(u,box);const old=document.getElementById('fieldSupplyCommands');if(old)old.remove();};
 const ui=updateUI;updateUI=function(...args){const result=ui(...args);if(!enabled())return result;
  const u=getUnitById(selectedUnitId),panel=document.getElementById('veteranProgress');if(!u||!panel)return result;
  if(provider(u)){panel.textContent='자동 보급 · 범위 '+UNITS[u.type].supplyRadius+'칸\n가까운 지상 아군의 탄약을 자동 보충합니다. 본부 왕복과 적재는 필요 없습니다.';panel.style.whiteSpace='pre-line';return result;}
  if(!ground(u))return result;
  const supplied=window.battleProgression.connected(u),rank=window.battleProgression.level(u),shortage=u.unsuppliedTurns||0;
  panel.textContent='숙련도 '+['신병','숙련병','베테랑','정예'][rank]+' · 경험치 '+(u.veteranXp||0)+'/12\n'+(supplied?'보급 정상':'보급 차단')+' · 탄약 '+(u.supplyAmmo??3)+'/3'+(shortage>=4?'\n고립: 공격 −30% · 이동 −2':shortage>=2?'\n고립: 공격 −15% · 이동 −1':'')+'\n탄약 부족 시 보급 차량 가까이 이동하세요.';
  panel.style.whiteSpace='pre-line';return result;
 };
})();
