// Photo-reference crews: early TOW on tripod, 9M14 Malyutka on suitcase rail.
function drawMiddleEastAntitankTeamSide(ctx,cx,cy,size,u){
 if(!['me_il_at_team','me_eg_sagger'].includes(u.type))return false;
 const israel=u.type==='me_il_at_team',nation=israel?'israel':'egypt',ink='#26382e',base=israel?'#717a53':'#8e9159',hi=israel?'#bac297':'#c7c58c',shade='#4a5738';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/27,size/27);if(u.id!==-999&&u.facing==='right')ctx.scale(-1,1);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const e=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const l=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.6;ctx.stroke();};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;};
 function kneel(x,y,k){
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  // Clip the standing lower body and replace it with one planted knee and boot.
  ctx.save();ctx.beginPath();ctx.rect(-18,-34,36,43);ctx.clip();drawMiddleEastDetailedFigure(ctx,0,0,1,nation,'gunner');ctx.restore();
  p([[-5,5],[3,6],[5,14],[-3,17],[-11,16],[-12,12],[-5,11]],g(-12,0,5,0,[shade,base,hi]));
  p([[3,5],[8,6],[10,14],[17,15],[18,19],[6,20],[3,16]],g(2,0,16,0,[hi,base,shade]));
  p([[-12,13],[-7,13],[-7,17],[-17,18],[-18,15]],ink);r(11,17,9,3,ink);l(-8,14,-3,13,hi,.7);l(6,11,8,16,hi,.6);
  ctx.restore();
 }
 e(0,22,34,8,'#0b20194d');
 kneel(-13,0,.8);kneel(19,8,1);
 if(israel){
  // Three splayed legs, central traverse and launcher cradle.
  for(const [x,y]of [[-25,26],[27,29],[7,13]]){l(3,6,x,y,ink,4);l(3,6,x,y,base,2.5);l(2,6,x-1,y,hi,.55);e(x,y,3,1.2,ink);}
  r(-1,1,8,13,shade);r(0,2,6,10,base);e(3,6,5,2,hi);r(-4,-6,12,8,ink);
  // Long thick launch tube with an open circular muzzle, bands and rear fitting.
  p([[-31,-10],[10,-10],[13,-7],[12,-1],[-31,-1]],g(0,-11,0,0,[hi,base,shade,ink]));
  e(-31,-5.5,2.3,5,ink);e(-31.3,-5.5,1.3,3.6,'#53644b');e(-31.5,-5.5,.8,2.9,'#1c2b22');
  for(const x of [-12,5]){r(x,-11,2,11,shade);l(x,-10,x,-2,hi,.7);}r(11,-8,4,6,shade);
  // Period optical telescope and tracking housing, no modern thermal head.
  r(-1,-18,13,8,shade);r(0,-17,11,6,g(0,-17,0,-11,[hi,base,shade]));e(-1,-14,2,4,ink);e(-1.4,-14,1.2,2.8,'#617f72');
  for(let x=2;x<12;x+=2)l(x,-17,x,-14,hi,.45);r(11,-16,5,4,ink);r(15,-15,2,2,'#9ca98b');
  l(9,0,17,5,ink,2);e(16,4,2.2,1.7,'#c4aa80');l(19,0,14,-10,base,3);e(14,-10,1.8,1.5,'#d2b991');
  r(-18,21,13,6,shade);r(-17,22,11,4,base);l(-16,23,-7,23,hi,.6);r(-13,20,4,1,ink);
 }else{
  // Ground-level launch case, lid seam, clasps and exposed inclined guide rail.
  p([[-29,10],[-7,8],[0,14],[-2,24],[-28,24],[-32,20]],g(0,9,0,24,[hi,base,shade]));
  l(-29,12,-6,11,hi,.7);l(-29,19,-3,18,shade,.8);for(const x of [-24,-10]){r(x,17,2,4,ink);r(x+.5,17.4,1,2,hi);}r(-20,9,7,2,ink);
  l(-27,8,-3,3,ink,2.5);l(-26,7,-4,2,hi,1);l(-23,9,-21,1,steelColor(),.9);
  // Pointed missile body and four swept cruciform fins, as in the supplied photo.
  p([[-34,-4],[-23,-9],[-4,-7],[5,-4],[4,1],[-23,0]],g(0,-9,0,1,[hi,base,shade]));
  p([[-12,-8],[-9,-17],[-2,-16],[-3,-7]],hi);p([[-12,0],[-7,9],[0,8],[-3,0]],base);
  p([[-6,-7],[6,-12],[10,-10],[4,-3]],shade);p([[-6,0],[7,4],[10,1],[4,-3]],base);
  e(5,-2.5,1.8,3,ink);for(const x of [-20,-13,-4])l(x,-7,x,0,shade,.6);l(-23,-8,-11,-7,hi,.5);
  // Operator's remote controller and the loose guidance cable.
  p([[9,13],[19,12],[22,16],[20,23],[9,22]],shade);r(11,14,8,6,base);r(13,15,4,2,ink);l(16,14,16,10,ink,1.4);e(16,10,1,1,hi);
  ctx.beginPath();ctx.moveTo(9,20);ctx.bezierCurveTo(3,31,-11,27,-17,23);ctx.strokeStyle='#353e2d';ctx.lineWidth=.7;ctx.stroke();e(18,12,2,1.6,'#c8ae84');
 }
 function steelColor(){return '#748267';}
 ctx.restore();return true;
}
function drawMiddleEastAntitankTeam(ctx,cx,cy,size,u){
 if(!['me_il_at_team','me_eg_sagger'].includes(u.type))return false;
 const israel=u.type==='me_il_at_team',nation=israel?'israel':'egypt',ink='#25372b',base=israel?'#738058':'#92945e',hi='#c4c998',shade='#4e5b3b';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/27,size/27);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.65;ctx.stroke();};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;};
 function crew(x,y,k){
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  ctx.save();ctx.beginPath();ctx.rect(-18,-34,36,43);ctx.clip();drawMiddleEastDetailedFigure(ctx,0,0,1,nation,'gunner');ctx.restore();
  p([[-6,5],[1,6],[3,14],[-5,17],[-14,16],[-14,11],[-7,11]],g(-14,0,3,0,[shade,base,hi]));
  p([[2,6],[8,5],[10,14],[15,16],[15,20],[4,20],[1,14]],g(1,0,15,0,[hi,base,shade]));
  r(-17,14,8,3,ink);r(8,18,10,3,ink);l(-9,12,-4,13,hi,.65);l(5,10,8,16,hi,.6);ctx.restore();
 }
 e(0,24,34,7,'#0d211a55');
 crew(-20,3,.88);crew(20,5,.95);
 if(israel){
  // Looking directly into the launch tube; the foreshortened housing is behind it.
  for(const [x,y]of [[-21,27],[21,27],[0,15]]){l(0,3,x,y,ink,4);l(-.5,3,x-.5,y,base,2.5);l(-1,4,x-1,y,hi,.55);e(x,y,3,1.2,ink);}
  r(-4,-2,8,15,shade);r(-3,-1,6,12,g(-3,0,3,0,[hi,base,shade]));e(0,4,6,2,hi);
  p([[-6,-13],[5,-13],[8,-3],[8,5],[-8,5],[-8,-3]],g(-8,0,8,0,[shade,hi,base,shade]));
  e(0,3,9,9,ink);e(-.3,2.5,8.2,8.2,hi);e(0,3,6.8,6.8,shade);e(0,3,5.6,5.6,'#192b22');e(-.7,2,4.6,4.6,'#2d4231');
  ctx.beginPath();ctx.arc(0,3,7.6,-2.9,-.7);ctx.strokeStyle='#d0d5ad';ctx.lineWidth=.7;ctx.stroke();
  // Separate optical tracker to the gunner's left, with visible objective glass.
  p([[6,-15],[12,-15],[15,-8],[14,-2],[6,-2]],shade);e(10,-4,4.3,4.8,ink);e(10,-4,3.4,3.8,base);e(10,-4,2.5,2.9,'#3d665c');l(8,-6,10,-7,'#b6cabb',.65);
  r(-6,-17,11,5,g(-6,0,5,0,[shade,base,hi]));for(let x=-4;x<5;x+=2)l(x,-16,x,-13,hi,.4);
  l(17,-1,12,1,base,3);e(12,1,2,1.6,'#ceb58c');l(-16,1,-9,5,base,3);e(-9,5,2,1.6,'#ccb087');
  r(-15,22,11,6,shade);r(-14,23,9,4,base);l(-13,24,-6,24,hi,.6);r(-11,21,3,1,ink);
 }else{
  // Suitcase launcher and cruciform fins seen from the missile nose.
  p([[-14,10],[11,10],[16,17],[13,27],[-14,27],[-17,20]],g(0,10,0,27,[hi,base,shade]));
  l(-13,14,12,14,hi,.7);l(-14,21,13,21,shade,.8);for(const x of [-10,8]){r(x,19,2,4,ink);r(x+.5,19.4,1,2,hi);}r(-4,9,7,2,ink);
  l(-5,9,-3,-12,ink,2);l(5,9,3,-12,ink,2);
  p([[-4,-18],[4,-18],[6,0],[3,8],[-3,8],[-6,0]],g(-6,0,6,0,[shade,hi,base,shade]));
  p([[-3,-12],[-12,-15],[-14,-9],[-4,-2]],base);p([[3,-12],[12,-15],[14,-9],[4,-2]],hi);
  p([[-4,-5],[-14,3],[-12,7],[-2,3]],shade);p([[4,-5],[14,3],[12,7],[2,3]],base);
  // The rounded conical nose points toward the viewer, not sideways.
  e(0,2,5.2,5.4,shade);e(-.3,1.6,4.1,4.6,g(-4,0,4,0,[hi,base,shade]));e(-.5,4,1.1,1.2,hi);
  r(14,14,10,8,shade);r(15,15,8,5,base);r(17,16,4,2,ink);l(20,15,20,10,ink,1.2);e(20,10,1,1,hi);e(19,11,2,1.5,'#cdb48a');
  ctx.beginPath();ctx.moveTo(15,21);ctx.bezierCurveTo(8,32,-15,30,-12,24);ctx.strokeStyle='#34402b';ctx.lineWidth=.7;ctx.stroke();
 }
 ctx.restore();return true;
}
(function(){
 if(typeof UNITS==='undefined')return;
 Object.assign(UNITS.me_il_at_team,{name:'이스라엘 TOW 대전차 사수조',description:'1973년 전쟁 시기 초기형 TOW를 모티브로 한 삼각대·광학조준기·2인 사수조. 차량 상대 공격 +85. 수치는 게임용입니다.'});
 UNITS.me_eg_sagger={name:'이집트 말륫카 대전차 사수조',category:'infantry',cost:115,hp:95,atk:25,move:2,range:3,minRange:2,visSize:20,sym:'AT3',description:'9M14 말륫카(AT-3 새거)를 지상 발사대와 유선 조종기로 운용하는 2인조. 차량 상대 공격 +85. 수치는 게임용입니다.',atkNote:'보병25 / 차량110 · 사거리2~3'};
 const roster=getCampaignRoster;getCampaignRoster=function(side=campaignSide,m=campaignMission){const result=roster(side,m);return gameMode==='campaign'&&campaignId==='middle_east_1973'&&side==='people'&&m!==3?[...new Set([...result,'me_eg_sagger'])]:result;};
 const available=isUnitTypeAvailableToFaction;isUnitTypeAvailableToFaction=function(t,f){return t==='me_eg_sagger'?gameMode==='campaign'&&campaignId==='middle_east_1973'&&campaignMission!==3&&f==='soviet':available(t,f);};
 const attack=getEffectiveAtk;getEffectiveAtk=function(a,d){const v=attack(a,d);return v>0&&a.type==='me_eg_sagger'&&d.category==='tank'?v+85:v;};
 function install(){const panel=document.getElementById('purchase-panel-infantry');if(!panel||document.querySelector('[data-unit-type="me_eg_sagger"]'))return;const b=document.createElement('button');b.type='button';b.className='buy-btn campaign-only';b.dataset.unitType='me_eg_sagger';b.style.display='none';b.innerHTML='<span class="unit-name">이집트 말륫카 대전차 사수조</span><span class="cost">115G</span>';b.onclick=()=>buyUnit('me_eg_sagger');panel.appendChild(b);}
 const organize=organizePurchaseButtons;organizePurchaseButtons=function(...args){install();return organize(...args);};install();
 unitModelRegistry.register('middle-east-antitank',400,function(ctx,cx,cy,size,u){return gameMode==='campaign'&&campaignId==='middle_east_1973'&&drawMiddleEastAntitankTeam(ctx,cx,cy,size,u);});
})();
