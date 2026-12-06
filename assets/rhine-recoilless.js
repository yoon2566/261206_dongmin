// Reference-inspired game units, not claims of exact national equipment deployment.
(function(){
 const data={
  eu_nato_recoilless:{side:'nationalist',name:'미군 무반동총반',cost:145,hp:90,atk:30,move:2,description:'어깨 견착형 무반동총을 운용하는 1인 대표 모델. 차량 상대 공격125, 기타 지상30. 사거리1~2. 참고 사진의 현대 군복은 복제하지 않은 게임용 편성.'},
  eu_wp_recoilless:{side:'people',name:'소련군 무반동총반',cost:145,hp:90,atk:30,move:2,description:'삼각대형 무반동총과 사수·장전수 2인 모델. 차량 상대 공격125, 기타 지상30. 사거리1~2. 유럽 가상전쟁용 편성.'}
 };
 for(const [type,d]of Object.entries(data)){UNITS[type]={...d,category:'infantry',purchaseCategory:'infantry',range:2,minRange:1,visSize:21,sym:'RCL',atkNote:'차량125 / 기타 지상30 · 이동2 · 사거리1~2 · 항공·함선 공격 불가'};EXTENDED_ROSTERS.europe_total_war[d.side].push(type);}
 const available=isUnitTypeAvailableToFaction;
 isUnitTypeAvailableToFaction=function(type,faction){return data[type]?gameMode==='campaign'&&campaignId==='europe_total_war'&&faction===(data[type].side==='nationalist'?'nato':'soviet'):available(type,faction);};
 const attack=getEffectiveAtk;getEffectiveAtk=function(a,d){const value=attack(a,d);return data[a?.type]&&value>0&&d?.category==='tank'?value+95:value;};
 const target=canAttackTarget;canAttackTarget=function(a,d){if(data[a?.type]&&(!d||['air','naval'].includes(d.category)))return false;return target(a,d);};
 function install(){const panel=document.getElementById('purchase-panel-infantry');if(!panel)return;for(const [type,d]of Object.entries(data)){if(document.querySelector('[data-unit-type="'+type+'"]'))continue;const b=document.createElement('button');b.type='button';b.className='buy-btn campaign-only';b.dataset.unitType=type;b.style.display='none';b.innerHTML='<span class="unit-name">'+d.name+'</span><span class="cost">'+d.cost+'G</span>';b.onclick=()=>buyUnit(type);panel.appendChild(b);}}
 const organize=organizePurchaseButtons;organizePurchaseButtons=function(...args){install();return organize(...args);};install();
 unitModelRegistry.register('rhine-recoilless',400,function(ctx,cx,cy,size,u){if(!data[u.type])return false;drawRhineRecoilless(ctx,cx,cy,size,u,data[u.type].side==='nationalist');return true;});
 window.rhineRecoilless={data};
})();
function drawRhineRecoilless(ctx,cx,cy,size,u,west){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);if(u.id!==-999&&u.facing==='left')ctx.scale(-1,1);
 const ink='#25382d',base=west?'#4b5f48':'#7c8254',hi=west?'#a4b391':'#b8bb8c';
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const tube=(x,y,rearY,radius)=>{
  const paint=ctx.createLinearGradient(x-radius,0,x+radius,0);paint.addColorStop(0,'#26382d');paint.addColorStop(.3,base);paint.addColorStop(.52,'#94a185');paint.addColorStop(.7,base);paint.addColorStop(1,'#304532');
  ctx.beginPath();ctx.moveTo(x-radius*.65,rearY);ctx.lineTo(x+radius*.65,rearY);ctx.lineTo(x+radius,y);ctx.lineTo(x-radius,y);ctx.closePath();ctx.fillStyle=paint;ctx.fill();
  l(x-radius*.4,rearY+1,x-radius*.65,y-1,hi,.45);
  e(x,y,radius+.55,radius+.45,'#293b30');e(x,y,radius,radius-.1,'#7c8972');e(x,y,radius-.55,radius-.6,'#10251c');
  ctx.strokeStyle='#b3b99d';ctx.lineWidth=.4;ctx.beginPath();ctx.arc(x,y,radius-.2,Math.PI*1.05,Math.PI*1.7);ctx.stroke();
  // Narrow retaining collar behind the muzzle instead of a thick decorative rim.
  l(x-radius*.72,y-5,x+radius*.72,y-5,'#455c45',.8);
 };
 e(0,27,27,5,'#10221955');
 if(west){
  drawRhineDetailedFigure(ctx,2,1,1,'nato');
  // Frontal foreshortening: receiver recedes over the shoulder, muzzle faces the viewer.
  tube(8,-9,-23,3.5);
  l(5,-14,2,-15,ink,1.2);r(1,-18,2.5,4,base);e(2.25,-18,1.5,1.4,ink);e(2.25,-18,.8,.7,'#597c70');
  r(7,-6,2,5,'#314936');l(8,-5,8,-2,hi,.5);
  l(-5,-5,3,-5,base,4);l(10,-2,11,-6,base,4);e(3,-5,2,1.6,'#cdb28a');e(11,-5,1.8,1.6,'#cdb28a');
 }else{
  drawRhineDetailedFigure(ctx,14,-3,.77,'warsaw');drawRhineDetailedFigure(ctx,-5,5,.95,'warsaw');
  // Foreshortened barrel and symmetrical front tripod.
  for(const [x,y]of [[-18,28],[18,28],[3,18]]){l(0,1,x,y,ink,2.7);l(0,1,x,y,base,1.4);r(x-2,y,4,2,ink);}
  r(-1.5,-7,3,9,base);e(0,1,3,2,hi);tube(0,-8,-25,4.1);
  l(-3,-14,-7,-15,base,1.4);r(-8,-18,2.5,4,ink);e(-6.75,-18,1.6,1.5,hi);e(-6.75,-18,.9,.8,'#2e5046');
  ctx.strokeStyle=hi;ctx.lineWidth=.6;ctx.beginPath();ctx.arc(4,-2,2,0,Math.PI*2);ctx.stroke();l(2,-2,6,-2,base,.7);
  e(-5,-3,2,1.5,'#c8ad84');e(5,-3,2,1.5,'#c8ad84');r(16,5,5,12,'#8a8057');l(17,6,20,6,hi,.6);
 }
 ctx.restore();
}
