// Guided missile impacts use the same two-own-turn engine recovery as direct fire.
(()=>{
 let effect=null,frame=0;
 window.missileDirectionalImpact=function(a,d,aspect,damage){
  if(aspect==='rear'&&d.hp>0){d.engineDamagedTurns=2;d.engineDamageWaitForTurn=turn!==d.owner;d.engineDamageLastTick=turnNum+':'+turn;d.redeployAvailable=false;addLog('후방 미사일 명중 · 엔진 파괴 · 자기 턴 2회 이동 불가 (사격 가능)',a.owner);}
  effect={a:{x:a.x,y:a.y},d:{x:d.x,y:d.y},aspect,damage,start:performance.now()};
  if(!frame)frame=requestAnimationFrame(tick);
 };
 function tick(){frame=0;if(!effect)return;render();if(performance.now()-effect.start<1800)frame=requestAnimationFrame(tick);else{effect=null;render();}}
 const base=render;render=function(...args){const result=base(...args);if(!effect)return result;
  const e=effect,t=(performance.now()-e.start)/1000,x=(e.d.x+.5)*CELL,y=(e.d.y+.5)*CELL,ax=(e.a.x+.5)*CELL,ay=(e.a.y+.5)*CELL;
  ctx.save();if(t<.35){const u=t/.35;ctx.strokeStyle='#e8d6a2';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ax+(x-ax)*Math.max(0,u-.15),ay+(y-ay)*Math.max(0,u-.15));ctx.lineTo(ax+(x-ax)*u,ay+(y-ay)*u);ctx.stroke();}else{
   const age=t-.35;ctx.fillStyle='rgba(224,190,112,'+Math.max(0,1-age*4)+')';ctx.beginPath();ctx.arc(x,y,4+age*22,0,Math.PI*2);ctx.fill();
   if(e.aspect==='rear'){for(let i=0;i<6;i++){const v=(age*.65+i*.16)%1;ctx.fillStyle='rgba(32,34,30,'+(1-v)*.7+')';ctx.beginPath();ctx.arc(x+Math.sin(i+v*3)*CELL*.13,y-v*CELL*.8,3+v*CELL*.18,0,Math.PI*2);ctx.fill();}}
   ctx.font='bold 13px "Malgun Gothic"';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#18251d';ctx.fillStyle='#f0d5a2';const label=e.aspect==='rear'?'엔진 파괴':e.aspect==='side'?'-'+e.damage+' · 측면 ×1.5':'-'+e.damage;ctx.strokeText(label,x,y-CELL*.5-Math.min(12,age*12));ctx.fillText(label,x,y-CELL*.5-Math.min(12,age*12));
  }ctx.restore();return result;
 };
})();
