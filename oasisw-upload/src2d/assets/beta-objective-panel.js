/* Campaign briefing reflects the existing victory predicates; no rule changes. */
(()=>{
 const style=document.createElement('style');
 style.textContent=`#modeDisplay.beta-objectives{display:grid;gap:10px;white-space:normal!important;text-align:left;line-height:1.65;font-family:inherit;font-size:13px;overflow-wrap:anywhere;min-width:0;padding:14px;background:#111f20;border:1px solid #51645e;border-radius:8px;margin-bottom:12px;color:#d6dfd6} .beta-objectives .brief-heading{font-size:17px;font-weight:700;color:#f0dfad;line-height:1.45}.beta-objectives .brief-series{font-size:11px;color:#9eafa6}.beta-objectives .brief-row{border-top:1px solid #344843;padding-top:8px}.beta-objectives .brief-label{display:block;color:#a8c6b5;font-size:11px;font-weight:700;margin-bottom:2px}.beta-objectives .brief-progress{color:#f0dfad}.beta-objectives .brief-notice{color:#d5bd92}#turnIndicator.beta-turn{white-space:normal!important;line-height:1.6;font-size:14px;padding:10px 12px;height:auto;overflow-wrap:anywhere}@media(max-width:540px){#modeDisplay.beta-objectives{font-size:12px;padding:11px}.beta-objectives .brief-heading{font-size:16px}}`;
 document.head.appendChild(style);
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function briefing(){
  const c=EXTENDED_CAMPAIGNS[campaignId],rhine=campaignId==='europe_total_war',d=rhine?RHINE_MISSIONS[campaignMission]:null;
  const limit=getCampaignTurnLimit(),elapsed=campaignTurnsElapsed,rows=[];
  const add=(label,text,cls='')=>rows.push({label,text,cls});
  if(rhine){
   const attacker=rhineOwner(d.attacker),ours=attacker==='player',hq=units.find(u=>u.type==='hq'&&u.owner===attacker&&u.hp>0);
   add('승리 목표',ours?(d.objective==='hold'?`금색 거점 ${d.points.length}곳을 모두 ${d.hold}라운드 연속 확보하거나 적 본부를 파괴하세요.`:'제한 시간 안에 적 본부를 파괴하세요.'):'아군 본부를 지키며 공격 측의 목표 달성을 저지하세요. 공격 측 본부를 파괴해도 승리합니다.');
   add('종료 조건',`아군 본부 파괴 시 패배. ${limit}라운드까지 공격 측이 목표를 달성하지 못하면 방어 측 승리.`);
   if(d.objective==='hold'){
    const controlled=d.points.filter(p=>rhinePointControlled(p,attacker)).length;
    add('거점 진행',`공격 측 확보 ${controlled}/${d.points.length}곳 · 연속 유지 ${hq?.rhineHeld||0}/${d.hold}라운드`,'brief-progress');
    add('점령 방법','거점 주변 3×3칸에 수송 중이 아닌 지상 전투부대를 배치하세요. 적 지상 전투부대가 함께 있으면 점령되지 않으며, 모든 거점을 확보하지 못한 라운드에는 연속 유지가 초기화됩니다. 보급 차량은 점령에서 제외됩니다.');
   }
  }else{
   add('승리 목표','아군 본부를 지키면서 적 본부를 파괴하세요.');
   add('종료 조건','아군 본부만 파괴되면 패배. 30라운드 종료 시 양측 본부가 생존하면 무승부입니다.');
   if(campaignMission===3){
    const israel=units.find(u=>u.type==='hq'&&getFactionKeyForOwner(u.owner)==='nato'),seen=units.some(u=>u.type==='hq'&&u.nightOfBridgesSeen),left=Math.max(0,(israel?.valleyDebuffEnd||0)-turnNum);
    add('시리아 초기 지원','시작 자금 +150G · 전차 1개 부대 · 보병 1개 부대 추가','brief-notice');
    add('눈물의 계곡',left?`효과 적용 중 · ${left}라운드 남음. 이스라엘 지상 전투부대 공격 −20% · 이동 −1 (최소 1).`:seen?'이벤트 종료 · 이스라엘 지상부대의 일시적 약화 효과가 끝났습니다.':'3라운드 경과 후 발생 · 이스라엘 지상 전투부대 공격 −20% · 이동 −1, 3라운드 지속.','brief-notice');
    add('이스라엘 보급','보급 차량 직접 구매 불가. 4·8·12…턴마다 경 보급 차량 1대가 본부 주변에 도착합니다. 도착 칸이 막혀 있으면 빈칸이 생길 때 지원됩니다.');
   }
  }
  add('본부 상태',['player','enemy'].map(owner=>{const h=units.find(u=>u.type==='hq'&&u.owner===owner&&u.hp>0);return (owner==='player'?'아군':'적군')+' '+Math.max(0,h?.hp||0)+' HP';}).join(' · '),'brief-progress');
  return {series:c.name,title:c.missions[campaignMission-1],limit,elapsed,rows};
 }
 const original=updateUI;updateUI=function(...args){const result=original(...args),panel=document.getElementById('modeDisplay'),indicator=document.getElementById('turnIndicator');
  const active=gameMode==='campaign'&&!!EXTENDED_CAMPAIGNS[campaignId]&&!!playerFaction;
  panel.classList.toggle('beta-objectives',active);indicator.classList.toggle('beta-turn',active);if(!active)return result;
  const b=briefing();panel.innerHTML='<div class="brief-series">'+escape(b.series)+' · 임무 '+campaignMission+'/5</div><div class="brief-heading">'+escape(b.title)+'</div>'+b.rows.map(r=>'<div class="brief-row '+r.cls+'"><span class="brief-label">'+escape(r.label)+'</span>'+escape(r.text)+'</div>').join('');
  const side=turn==='player'?campaignSide:(campaignSide==='nationalist'?'people':'nationalist');
  indicator.textContent=`${gameOver?'전투 종료':getCampaignSideName(side)+' 차례'} · 턴 ${turnNum} · 완료 ${b.elapsed}/${b.limit}라운드`;
  return result;
 };
 window.betaObjectivePanel={briefing};
})();
