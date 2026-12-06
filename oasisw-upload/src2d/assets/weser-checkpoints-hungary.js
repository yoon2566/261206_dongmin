// Weser bridge approaches: two guard posts and an initial Hungarian BMP formation.
(function(){
 const active=()=>gameMode==='campaign'&&campaignId==='europe_total_war'&&campaignMission===2;
 UNITS.eu_hu_mechanized={name:'헝가리 기계화보병 여단',category:'tank',purchaseCategory:'tank',cost:220,hp:185,atk:65,move:4,range:2,minRange:1,visSize:23,sym:'HU-BMP',description:'BMP 계열 장갑차를 대표 모델로 쓰는 헝가리 기계화보병 여단. 베저강 임무의 바르샤바 측 초기 배치 전용. 사진의 낮은 경사 차체·소형 포탑을 참고했습니다.',atkNote:'공격65 · 이동4 · 사거리1~2 · 초기 배치 전용'};
 UNITS.eu_weser_post={name:'도로 경계 초소',category:'structure',cost:0,hp:160,atk:0,move:0,visSize:20,sym:'POST',eventOnly:true,description:'베저강 교량 남쪽 도로의 경계 초소. 공격 기능이 없는 초기 방어 시설.'};
 const available=isUnitTypeAvailableToFaction;isUnitTypeAvailableToFaction=function(t,f){if(['eu_hu_mechanized','eu_weser_post'].includes(t))return false;return available(t,f);};
 const setup=setupExtendedCampaignForces;setupExtendedCampaignForces=function(...args){const result=setup(...args);if(!active())return result;
  const west=rhineOwner('nationalist'),east=rhineOwner('people');
  for(const [type,owner,x,y]of [['eu_weser_post',west,5,13],['eu_weser_post',west,17,13],['eu_hu_mechanized',east,11,5]]){
   if(getUnitAt(x,y))throw new Error('Weser starting tile occupied: '+x+','+y);
   if(type==='eu_weser_post')map[y][x].terrain=8;
   spawnUnit(type,owner,x,y,{purchaseCost:0,facing:owner===west?'up':'down'});
  }return result;
 };
 unitModelRegistry.register('weser-post-hungarian-bmp',500,drawWeserPostOrHungarianBMP);
})();
function drawWeserPostOrHungarianBMP(ctx,cx,cy,size,u){
 if(!['eu_hu_mechanized','eu_weser_post'].includes(u.type))return false;
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/27,size/27);
 const ink='#273b2e',base='#78815b',hi='#bcc59b',shade='#495f3e';
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.7;ctx.stroke();};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;};
 e(1,22,31,8,'#10251b55');
 if(u.type==='eu_hu_mechanized'){
  // Top-down model matching the supplied game's vehicle perspective and detail density.
  ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing]||0);
  // Continuous tracks with road wheels; this remains a tracked BMP, not an eight-wheeler.
  for(const x of [-19,13]){
   r(x,-27,6,55,ink);
   for(let y=-26;y<28;y+=2.6){l(x+.3,y,x+5.7,y,'#a1ad8b',.65);l(x+.5,y+1,x+5.5,y+1,'#4c6041',.5);}
   for(let y=-22;y<25;y+=8){e(x+3,y,2.1,3.3,shade);e(x+3,y,1.4,2.4,base);e(x+3,y,.55,.9,hi);}
  }
  p([[-13,-27],[-8,-32],[8,-32],[13,-27],[15,24],[11,29],[-12,29],[-15,24]],g(-15,0,15,0,[shade,base,hi,base,shade]));
  p([[-13,-26],[-8,-31],[8,-31],[13,-26],[10,-12],[-11,-12]],'#9eac80');
  l(-12,-25,-9,-13,hi,.7);l(12,-25,9,-13,hi,.7);l(-8,-30,8,-30,'#d0d5ad',.7);
  // Driver periscopes and ribbed engine deck beside the turret.
  r(-9,-23,6,5,shade);r(-8.5,-22.5,5,1.5,'#29483e');l(-8,-23,-4,-23,hi,.5);
  for(let y=-23;y<-12;y+=2){r(3,y,8,1.1,shade);l(3.5,y,10.5,y,hi,.4);}
  for(const x of [-12,12]){e(x,-26,1.8,1.8,ink);e(x,-26,1.1,1.1,'#d1d1a7');}
  // Small turret with faceted armour, hatch, mantlet and forward cannon.
  e(-1,-3,9.5,8,shade);
  p([[-10,-6],[-6,-13],[4,-13],[9,-6],[7,6],[-7,7]],g(-10,0,9,0,[shade,hi,base,shade]));
  p([[-8,-5],[-5,-11],[3,-11],[7,-5],[5,3],[-6,4]],base);l(-7,-5,-5,-10,hi,.65);
  r(-3,-16,5,10,shade);r(-1.8,-35,2.8,23,g(-2,0,1,0,[shade,hi,base]));r(-2.4,-37,4,2,ink);l(-1,-34,-1,-17,'#c9d0a6',.5);
  l(3,-11,3,-32,ink,.9);l(3,-12,3,-31,hi,.4);r(1,-30,4,1,shade);
  // Visible missile on the rail: pointed nose, slim body and four stabilizer fins.
  p([[3,-36],[1.4,-32],[1.4,-21],[4.6,-21],[4.6,-32]],g(1.4,0,4.6,0,[shade,'#c5c9a0',base]));
  p([[3,-36],[1.8,-33],[4.2,-33]],'#b8b694');
  p([[1.4,-25],[-.3,-20],[1.4,-21]],shade);p([[4.6,-25],[6.3,-20],[4.6,-21]],shade);
  l(3,-24,3,-20,hi,.7);r(1.2,-22,3.6,1,'#364a33');l(2,-31,2,-25,'#e0dfb8',.45);
  e(-2,-4,3.3,2.9,ink);e(-2.3,-4.3,2.5,2.1,base);l(-4,-5,0,-5,hi,.5);r(3,0,3,1.3,'#29443b');
  // Two rear roof hatches and small side firing ports.
  for(const x of [-10,2]){p([[x,11],[x+8,11],[x+8,21],[x,21]],shade);r(x+1,12,6,8,'#9aa77e');l(x+2,13,x+6,13,hi,.6);r(x+3,11,2,1,ink);}
  r(-10,24,20,3,shade);for(let x=-9;x<10;x+=2)l(x,24,x,27,hi,.6);
  for(const x of [-13,12])for(const y of [-5,5,15]){r(x,y,1.5,3,shade);l(x,y,x+1.5,y,hi,.5);}
  // Tools, tow cable, small Hungarian marking and thin aerial.
  l(-12,1,-12,24,'#c3b58b',1);r(-13,19,3,5,'#a69a72');l(12,6,12,23,hi,.7);
  ctx.strokeStyle=ink;ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(-11,27);ctx.quadraticCurveTo(0,32,11,27);ctx.stroke();
  l(10,6,16,34,ink,.65);l(10,6,16,34,'#a4b58c',.25);
  for(const [y,c]of [[6,'#a45246'],[7.2,'#e0dec5'],[8.4,'#5b8257']])r(-11,y,5,1.2,c);
  e(12,22,1.2,1.2,'#aa5b45');e(-12,22,1.2,1.2,'#aa5b45');
 }else{
  // Top-down road checkpoint: compact shelter, open fighting bay and striped barrier.
  p([[-25,-24],[15,-24],[24,-13],[24,25],[-24,25]],'#677254');
  // Small guard shelter has an angled canvas roof, a doorway and exterior steps.
  r(-17,-22,23,23,ink);r(-16,-21,21,21,'#74836a');
  p([[-18,-23],[6,-23],[9,-12],[6,0],[-18,0]],g(-18,0,9,0,['#405a41','#a7b593','#6f8663','#415b42']));
  l(-6,-22,-6,-1,hi,1);for(const x of [-15,3])l(x,-21,x,-2,'#bcc7a4',.45);
  r(-12,0,9,3,'#1b3428');r(-11,3,7,2,'#b1a47c');r(-12,5,9,2,'#7f8764');
  for(const [x,y,a,b]of [[-17,-22,-23,-25],[6,-22,13,-25],[7,-1,13,5]]){l(x,y,a,b,'#c8c7a2',.55);r(a-1,b-1,2,2,ink);}
  // Short sandbag walls leave a visible path from road to guard shelter.
  for(const [x,y]of [[-23,-15],[-23,-8],[-23,-1],[-23,6],[-20,21],[-13,23],[-6,23],[10,23],[17,20],[20,13]]){
   e(x,y,4.8,2.8,shade);e(x-.3,y-.5,4.2,2.1,'#a7aa7d');l(x-2,y-.9,x+2,y-.9,'#d0c9a0',.5);
  }
  // Raised barrier across the road-side entrance, mounted on a square post.
  r(15,-21,5,5,shade);r(16,-20,3,3,'#d1cba6');
  ctx.save();ctx.translate(17.5,-18.5);ctx.rotate(.28);r(-1,0,2,25,'#d4cfb1');for(let y=2;y<25;y+=5)r(-1,y,2,2.5,'#a75f50');ctx.restore();
  r(13,8,9,4,'#455b41');r(14,8.5,7,2,'#8c9971');
  // Watchman and radio operator in the open, with separate helmet and rifle silhouettes.
  for(const [x,y]of [[7,11],[9,-8]]){
   e(x+1,y+4,3.5,2,'#10251b55');r(x-2,y,1.6,5,ink);r(x+.5,y,1.6,5,ink);
   r(x-3,y-6,6,7,g(x-3,0,x+3,0,[shade,hi,base]));e(x,y-8,2.2,2.4,'#c0a580');e(x,y-9.3,2.7,2,base);
   l(x-1.8,y-10,x+1.8,y-10,hi,.5);l(x+3,y-6,x+4,y+3,ink,1);l(x-3,y-4,x-5,y,base,1.5);
  }
  r(-14,12,7,5,shade);l(-13,13,-8,16,'#c1b387',.6);r(-5,15,5,5,shade);e(-2.5,15,2.5,1.4,hi);
  // Antenna is thin so it does not obscure the roof or guards.
  l(5,-18,12,-32,ink,.65);l(8,-27,14,-27,'#b9c5a3',.5);

 }
 ctx.restore();return true;
}
