// Kassel: each faction destroys two enemy headquarters and two temporary camps.
(function(){
 const active=()=>gameMode==='campaign'&&campaignId==='europe_total_war'&&campaignMission===3;
 UNITS.eu_objective_hq={name:'전방 본부',category:'structure',cost:0,hp:450,atk:0,move:0,visSize:27,sym:'HQ',eventOnly:true,description:'3번 임무 파괴 목표. 적 본부 2개와 임시 군사기지 2개를 모두 파괴하세요.'};
 UNITS.eu_objective_camp={name:'임시 군사기지',category:'structure',cost:0,hp:260,atk:0,move:0,visSize:23,sym:'CAMP',eventOnly:true,description:'3번 임무 파괴 목표. 일반 구매 불가.'};
 RHINE_MISSIONS[3].objective='destroy_bases';
 const targetType=t=>['hq','eu_objective_hq','eu_objective_camp'].includes(t);
 function progress(owner){const remaining=units.filter(u=>u.owner===owner&&u.hp>0&&targetType(u.type));return {hq:2-remaining.filter(u=>u.type!=='eu_objective_camp').length,camp:2-remaining.filter(u=>u.type==='eu_objective_camp').length};}
 const setup=setupExtendedCampaignForces;setupExtendedCampaignForces=function(...args){const result=setup(...args);if(!active())return result;
  for(const side of ['nationalist','people']){const owner=rhineOwner(side),top=side==='people',y=top?1:21;
   for(const [type,x,yy]of [['eu_objective_hq',17,y],['eu_objective_camp',5,top?4:18],['eu_objective_camp',17,top?4:18]]){
    const occupied=getUnitAt(x,yy);if(occupied){const alternatives=[];for(let r=1;r<=4;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const nx=x+dx,ny=yy+dy;if(nx>=0&&nx<23&&ny>=0&&ny<23&&!getUnitAt(nx,ny)&&![4,11].includes(map[ny]?.[nx]?.terrain))alternatives.push({x:nx,y:ny});}if(alternatives[0]){occupied.x=alternatives[0].x;occupied.y=alternatives[0].y;}}
    map[yy][x].terrain=3;spawnUnit(type,owner,x,yy,{purchaseCost:0});
   }
  }return result;
 };
 const victory=checkVictory;checkVictory=function(...args){if(!active())return victory(...args);if(gameOver)return true;
  const enemy=progress('enemy'),ours=progress('player'),won=enemy.hq>=2&&enemy.camp>=2,lost=ours.hq>=2&&ours.camp>=2;
  if(!won&&!lost&&campaignTurnsElapsed<getCampaignTurnLimit())return false;
  gameOver=true;document.getElementById('victoryText').textContent=won?'임무 성공':lost?'임무 실패':'시간 종료';
  document.getElementById('victoryDetail').textContent=won?'적 본부 2개와 임시 군사기지 2개를 파괴했습니다.':lost?'아군 본부와 임시 군사기지가 모두 파괴됐습니다.':'목표를 모두 파괴하지 못했습니다. 무승부입니다.';
  document.getElementById('victoryOverlay').classList.add('show');return true;
 };
 const objective=getAIObjective;getAIObjective=function(u){if(!active())return objective(u);return units.filter(v=>v.owner!==u.owner&&v.hp>0&&targetType(v.type)).sort((a,b)=>getDistance(u.x,u.y,a.x,a.y)-getDistance(u.x,u.y,b.x,b.y))[0]||objective(u);};
 const brief=rhineBrief;rhineBrief=function(m=selectedCampaignMission){return m===3?'적 본부 2개와 임시 군사기지 2개를 모두 파괴하세요.':brief(m);};
 const briefing=window.betaObjectivePanel.briefing;
 function simpleBrief(){const b=briefing();if(!active())return b;const p=progress('enemy');b.rows=[{label:'목표',text:'적 본부 2개 + 임시 군사기지 2개 파괴'},{label:'파괴한 목표',text:'본부 '+p.hq+'/2 · 임시 군사기지 '+p.camp+'/2',cls:'brief-progress'},{label:'제한',text:b.limit+'라운드 안에 모두 파괴하세요. 아군 목표 4개가 모두 파괴되면 패배합니다.'}];return b;}
 const ui=updateUI;updateUI=function(...args){const result=ui(...args);if(!active())return result;const b=simpleBrief(),panel=document.getElementById('modeDisplay');panel.replaceChildren();for(const text of [b.series+' · 3번 임무',b.title,...b.rows.map(r=>r.label+': '+r.text)]){const p=document.createElement('div');p.textContent=text;panel.appendChild(p);}return result;};
 unitModelRegistry.register('rhine-mission-target-buildings',450,function(ctx,cx,cy,size,u){if(!['eu_objective_hq','eu_objective_camp'].includes(u.type))return false;drawFieldCommandCamp(ctx,cx,cy,size,u);if(u.type==='eu_objective_hq'){ctx.save();ctx.fillStyle='#d3c58e';ctx.fillRect(cx-size*.2,cy-size*.35,size*.4,3);ctx.restore();}return true;});
 window.rhineMissionThreeTargets={progress,briefing:simpleBrief};
})();
