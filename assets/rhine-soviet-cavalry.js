// Fictional mounted formation for the Rhine campaign, not a historical 1980s roster.
(function(){
 const type='eu_wp_cavalry';
 UNITS[type]={name:'소련 기병 사단',category:'infantry',purchaseCategory:'infantry',cost:160,hp:120,atk:50,move:5,range:1,minRange:1,visSize:24,sym:'CAV',description:'말을 탄 소총 기병의 가상 편성. 빠른 지상 기동과 측면 접근에 적합하지만 전차 상대 공격은20으로 제한됩니다. 1980년대 소련군 실전 편성을 재현한 유닛은 아닙니다.',atkNote:'일반 지상50 / 차량20 · 이동5 · 사거리1 · 항공·함선 공격 불가'};
 EXTENDED_ROSTERS.europe_total_war.people.push(type);
 const available=isUnitTypeAvailableToFaction;isUnitTypeAvailableToFaction=function(t,f){return t===type?gameMode==='campaign'&&campaignId==='europe_total_war'&&f==='soviet':available(t,f);};
 const attack=getEffectiveAtk;getEffectiveAtk=function(a,d){if(a?.type!==type)return attack(a,d);return attack({...a,atk:d?.category==='tank'?20:50},d);};
 const target=canAttackTarget;canAttackTarget=function(a,d){if(a?.type===type&&(!d||['air','naval'].includes(d.category)))return false;return target(a,d);};
 function install(){const panel=document.getElementById('purchase-panel-infantry');if(!panel||document.querySelector('[data-unit-type="'+type+'"]'))return;const b=document.createElement('button');b.type='button';b.className='buy-btn campaign-only';b.dataset.unitType=type;b.style.display='none';b.innerHTML='<span class="unit-name">소련 기병 사단</span><span class="cost">160G</span>';b.onclick=()=>buyUnit(type);panel.appendChild(b);}
 const organize=organizePurchaseButtons;organizePurchaseButtons=function(...args){install();return organize(...args);};install();
 unitModelRegistry.register('rhine-soviet-cavalry',400,function(ctx,cx,cy,size,u){if(u.type!==type)return false;drawRhineCavalry(ctx,cx,cy,size,u);return true;});
})();
function drawRhineCavalry(ctx,cx,cy,size,u){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/27,size/27);if(u.id!==-999&&u.facing==='left')ctx.scale(-1,1);
 const ink='#29372b',base='#71523a',hi='#b29468';
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.7;ctx.stroke();};
 const coat=ctx.createLinearGradient(0,-5,0,16);coat.addColorStop(0,'#a2835b');coat.addColorStop(.45,base);coat.addColorStop(1,'#493d2b');
 e(0,30,29,5,'#11251a55');
 // Frontal horse: paired legs, broad chest, central head and upright ears.
 for(const [x,far]of [[-6,true],[3,true],[-10,false],[7,false]]){
  p([[x,10],[x+4,10],[x+3,23],[x+3,31],[x-1,31],[x-1,23]],far?'#51432f':coat);
  l(x+1,15,x+1,27,hi,.6);r(x-2,29,7,3,'#28332a');
 }
 e(0,10,14,14,coat);e(-4,7,5,9,'#a2835b');
 // Saddle and blanket are visible on either side of the chest.
 for(const sign of [-1,1]){r(sign<0?-17:11,0,6,10,'#646c48');l(sign<0?-16:12,1,sign<0?-12:16,1,'#b3b58a',.65);}
 // Rider faces the viewer, seated above the horse's shoulders.
 ctx.save();ctx.beginPath();ctx.rect(-15,-45,30,39);ctx.clip();drawRhineDetailedFigure(ctx,0,-20,.88,'warsaw');ctx.restore();
 for(const sign of [-1,1]){
  p([[sign*5,-8],[sign*11,-6],[sign*15,4],[sign*14,15],[sign*10,15],[sign*10,4],[sign*5,0]],'#747c54');
  r(sign<0?-15:10,13,5,8,'#293b2d');l(sign<0?-14:11,14,sign<0?-14:11,19,'#899775',.65);
 }
 // Neck overlaps the seated rider naturally; face and muzzle remain symmetrical.
 p([[-9,10],[-8,-7],[-5,-17],[5,-17],[8,-7],[9,10]],coat);
 p([[-7,-13],[-8,-25],[-5,-28],[-3,-18],[3,-18],[5,-28],[8,-25],[7,-13],[9,-5],[7,5],[4,9],[-4,9],[-7,5],[-9,-5]],coat);
 p([[-6,-23],[-5,-26],[-4,-19]],'#403a2a');p([[6,-23],[5,-26],[4,-19]],'#403a2a');
 p([[-3,-19],[0,-23],[3,-19],[2,-9],[-2,-9]],'#393a2a');
 e(-5,-9,1.1,1.2,'#13271e');e(5,-9,1.1,1.2,'#13271e');
 l(-6,-11,-3,-12,hi,.65);l(3,-12,6,-11,hi,.65);
 e(0,5,6.5,4.5,'#9b805b');e(-3,5,1.3,1,'#293426');e(3,5,1.3,1,'#293426');l(-3,8,3,8,'#554730',.7);
 // Bridle straps, bit rings and reins lead to both hands.
 l(-6,-14,-6,4,'#b5a178',1);l(6,-14,6,4,'#b5a178',1);l(-6,1,6,1,'#bba67d',1);
 for(const sign of [-1,1]){e(sign*7,3,1.5,1.5,'#b7b58d');l(sign*7,3,sign*8,-9,'#baaa80',.8);e(sign*8,-9,1.8,1.4,'#c7ac84');l(sign*5,-15,sign*8,-9,'#7f885e',3);}
 ctx.restore();
}
