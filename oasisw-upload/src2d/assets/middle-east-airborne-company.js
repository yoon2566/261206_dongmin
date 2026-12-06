// Front-facing 1973 Israeli airborne infantry; no contemporary body armour.
function drawMiddleEastAirborneCompany(ctx,cx,cy,size,u){
 if(u.type!=='me_il_paratrooper')return false;
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);
 const ink='#26382b',base='#73805a',hi='#bcc49a',canvas='#9d9571',shade='#4e6041';
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const e=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const l=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.5;ctx.stroke();};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;};
 e(0,24,27,6,'#10221855');
 function trooper(x,y,k,leader){
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  // The pack is behind the body; straps and canvas pouches remain visible in front.
  p([[-10,-10],[-7,-15],[6,-15],[10,-10],[10,8],[-10,8]],g(-10,0,10,0,[shade,canvas,shade]));
  drawMiddleEastDetailedFigure(ctx,0,0,1,'israel','gunner');
  for(const sign of [-1,1]){
   l(sign*5,-10,sign*4,5,ink,2.8);l(sign*5,-10,sign*4,5,canvas,1.8);l(sign*4.6,-9,sign*3.6,4,hi,.45);
  }
  r(-6,6,12,2,canvas);r(-1,6,2,2,ink);r(-.6,6.4,1.2,1.1,hi);
  // Small period helmet net; no helmet rails, goggles or electronic attachments.
  for(const x of [-4,-1,2])l(x,-24,x+2,-20,'#adb58e',.4);
  for(const y of [-23,-21])l(-5,y,5,y+1,'#526b46',.45);
  // A subtle boot colour distinguishes airborne kit without drawing a parade beret.
  for(const x of [-7,3]){r(x,20,5,3,'#634c37');l(x+.5,20.5,x+4,20.5,'#968166',.5);}
  if(leader){
   // Compact Uzi profile held across the chest: receiver, magazine and wire stock.
   ctx.save();ctx.translate(0,-1);ctx.rotate(-.2);
   r(-10,-2,18,3.4,ink);r(-9,-1.6,15,2.2,'#54624d');l(-16,-.5,-10,-.5,ink,1.6);r(-3,1,2.8,7,ink);
   l(7,0,12,4,ink,1);l(12,4,7,5,ink,1);l(7,5,7,1,ink,1);r(-9,-3,2,1,hi);ctx.restore();
   r(8,3,4,8,shade);l(10,3,10,-11,ink,.55);
  }else{
   // Long FAL-type silhouette, wooden handguard, straight magazine and sling.
   ctx.save();ctx.rotate(.25);p([[-2,13],[2,12],[2,4],[-1,2],[-3,4]],'#806d48');r(-1.6,-11,3.2,15,ink);r(-1.5,-14,3,7,'#9d895e');
   r(-.8,-27,1.6,13,'#435441');r(-1,-28,2,1,ink);r(1,-3,2.5,6,ink);l(-2,-13,-5,9,canvas,.6);l(-1,-10,-1,2,hi,.45);ctx.restore();
  }
  e(-5,2,2,1.7,'#ceb68f');e(5,2,2,1.7,'#d8c09b');
  ctx.restore();
 }
 // Two full figures face the viewer; battle facing never rotates the portrait.
 trooper(12,-2,.86,false);trooper(-9,5,1.04,true);
 ctx.restore();return true;
}
(function(){
 if(typeof UNITS==='undefined')return;
 Object.assign(UNITS.me_il_paratrooper,{name:'이스라엘 공수보병 중대',description:'1973년 시기 군장과 Uzi·FAL 계열 무장을 참고한 정면 2인 공수보병 모델. 지상 기동부대이며 별도 공중 투하 기능은 없습니다.'});
 unitModelRegistry.register('middle-east-airborne',410,function(ctx,cx,cy,size,u){return gameMode==='campaign'&&campaignId==='middle_east_1973'&&drawMiddleEastAirborneCompany(ctx,cx,cy,size,u);});
})();
