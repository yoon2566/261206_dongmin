// Chinese Civil War equipment layer. Infantry deliberately stays on its existing renderer.
function chineseEquipmentPen(ctx,west){
 const c={ink:'#293b31',base:west?'#7f8867':'#7e875b',hi:west?'#c2c8a4':'#b8c18e',shade:west?'#53664b':'#526442',metal:'#929f87',rubber:'#29352e'};
 const r=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,color,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();};
 const e=(x,y,a,b,color)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();};
 const p=(pts,color,stroke=c.ink)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.65;ctx.stroke();}};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((color,i)=>v.addColorStop(i/(colors.length-1),color));return v;};
 const hatch=(x,y,a=3)=>{e(x,y,a+.7,a+.7,c.ink);e(x-.3,y-.4,a,a,g(x-a,0,x+a,0,[c.hi,c.base,c.shade]));l(x-a+1,y,x+a-1,y,c.shade,.55);};
 const crate=(x,y,w=6,h=5)=>{r(x,y,w,h,c.ink);r(x+.6,y+.6,w-1.2,h-1.2,'#8d8056');l(x+1,y+1,x+w-1,y+h-1,'#c2b58b',.5);l(x+w-1,y+1,x+1,y+h-1,'#6d6348',.5);};
 const roundel=(x,y,k=2)=>{
  if(west){e(x,y,k,k,'#476f8c');for(let i=0;i<12;i++){const a=i*Math.PI/6;l(x+Math.cos(a)*k*.35,y+Math.sin(a)*k*.35,x+Math.cos(a)*k*.78,y+Math.sin(a)*k*.78,'#e6e3ca',.4);}e(x,y,k*.35,k*.35,'#e6e3ca');}
  else{ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rad=k*(i%2?.43:1),xx=x+Math.cos(a)*rad,yy=y+Math.sin(a)*rad;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.closePath();ctx.fillStyle='#ad5b48';ctx.fill();ctx.strokeStyle='#cfb876';ctx.lineWidth=.25;ctx.stroke();}
 };
 return {c,r,l,e,p,g,hatch,crate,roundel};
}
function drawChineseTrackedVehicle(ctx,cx,cy,size,u,west){
 const type=u.type,small=type==='t38',chi=type==='chi_ha',bmp=type==='bmp1_guards',bridge=type==='mtu12',recovery=type==='m32cev';
 const aa=['m42a1','zsu57'].includes(type),light=['m41a3','light','t38'].includes(type);
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/(small?25:29),size/(small?25:29));ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing]||0);
 const {c,r,l,e,p,g,hatch,crate,roundel}=chineseEquipmentPen(ctx,west),w=small?12:chi?15:18,len=small?23:chi?28:32;
 e(2,7,w+8,len+2,'#10271d55');
 // Continuous steel tracks with individual shoes, recessed road wheels and sprockets.
 for(const sign of [-1,1]){const x=sign*w;r(x-3.2,-len,6.4,len*2,c.ink);r(x-2.5,-len+1,5,len*2-2,c.shade);
  for(let y=-len+1;y<len;y+=2.7){l(x-2.7,y,x+2.7,y,c.metal,.55);l(x-2,y+1,x+2,y+1,'#3f5140',.45);}
  const count=small?4:chi?6:5;for(let i=0;i<count;i++){const y=-len+6+i*(len*2-12)/(count-1);e(x,y,2.1,3.2,c.ink);e(x-.3,y-.4,1.55,2.6,c.base);e(x,y,.6,1,c.hi);}
 }
 p([[-w+3,-len+5],[-w+7,-len],[w-7,-len],[w-3,-len+5],[w-3,len-2],[-w+3,len-2]],g(-w,0,w,0,[c.shade,c.base,c.hi,c.base,c.shade]));
 p([[-w+4,-len+6],[-w+7,-len+1],[w-7,-len+1],[w-4,-len+6],[w-6,-len+15],[-w+6,-len+15]],c.hi);
 for(const sign of [-1,1]){l(sign*(w-4),-len+7,sign*(w-4),len-4,c.shade,.9);for(const y of [-len+10,0,len-6])e(sign*(w-5),y,.6,.6,c.hi);}
 const engineY=bmp?-24:len-15;r(-w+7,engineY,(w-7)*2,10,c.shade);for(let y=engineY+1;y<engineY+10;y+=1.8)l(-w+8,y,w-8,y,c.hi,.5);
 for(const x of [-w+7,w-7]){e(x,-len+5,1.5,1.4,c.ink);e(x-.3,-len+4.6,.8,.8,'#d1caa0');}
 if(bridge){
  // Twin folded bridge decks completely replace the tank gun silhouette.
  for(const x of [-11,2]){p([[x,-35],[x+9,-35],[x+10,34],[x,34]],c.ink);r(x+.7,-33,7.6,65,c.metal);for(let y=-31;y<32;y+=4){r(x+1,y,7,1.4,c.shade);l(x+1,y,x+8,y,c.hi,.45);}l(x+1,-34,x+1,33,c.hi,.7);}
  for(const y of [-15,9]){r(-12,y,24,3,c.shade);l(-11,y+.5,11,y+.5,c.hi,.7);}r(-3,-6,6,12,c.ink);r(-2,-5,4,10,c.base);
 }else if(recovery){
  // M32-style recovery superstructure, open hatch, A-frame and winch cable.
  p([[-11,-10],[-6,-17],[8,-15],[12,-7],[11,12],[-11,12]],c.base);hatch(0,-4,5);e(0,-4,3.5,3.5,c.ink);
  for(const sign of [-1,1]){l(sign*12,15,sign*3,-30,c.ink,3.5);l(sign*12,15,sign*3,-30,c.metal,1.8);l(sign*11,13,sign*2,-28,c.hi,.55);}
  l(-3,-30,3,-30,c.ink,2);e(0,-29,2,2,c.shade);l(0,-29,0,19,c.ink,.6);r(-5,17,10,5,c.shade);for(let x=-4;x<5;x+=1.6)l(x,17,x,22,c.metal,.5);crate(-10,8);crate(5,9);
 }else if(bmp){
  for(const x of [-9,3])for(const y of [7,18]){r(x,y,7,8,c.shade);r(x+.6,y+.6,5.8,6.8,c.base);l(x+1,y+1,x+6,y+1,c.hi,.65);}
  e(4,-8,8,8,c.ink);e(3.5,-8.4,7,7,g(-4,0,11,0,[c.hi,c.base,c.shade]));l(4,-11,4,-30,c.ink,3);l(3.5,-12,3.5,-29,c.hi,1);
  r(5,-18,8,2.2,c.ink);r(6,-17.6,6,1.4,c.metal);hatch(-7,-9,2.6);l(0,25,0,30,c.ink,.7);
 }else if(aa){
  p([[-12,-12],[-8,-17],[9,-17],[13,-10],[12,13],[-12,13]],c.hi);p([[-9,-10],[-6,-13],[7,-13],[10,-8],[9,10],[-9,10]],c.ink);
  r(-3,-4,6,12,c.base);for(const x of [-5,5]){const length=type==='zsu57'?39:29;r(x-1.2,-18,2.4,15,c.shade);l(x,-length,x,-16,c.ink,2.2);l(x-.4,-length+.8,x-.4,-17,c.metal,.7);r(x-1.6,-length-1,3.2,2,c.ink);}
  for(const x of [-10,7]){r(x,3,3,7,'#8f8055');for(let y=4;y<9;y+=1.5)l(x+.5,y,x+2.5,y,'#c4b785',.5);}hatch(-5,5,2.3);hatch(5,6,2.3);
  ctx.beginPath();ctx.arc(9,-20,3,0,Math.PI*2);ctx.strokeStyle=c.metal;ctx.lineWidth=.6;ctx.stroke();
 }else{
  const offset=small?4:chi?2:0,t34=type==='kp_t34';
  if(small){p([[offset-6,-11],[offset-3,-15],[offset+5,-13],[offset+7,-5],[offset+4,0],[offset-5,-1]],c.base);l(offset,-10,offset,-25,c.ink,1.7);hatch(-5,-8,2);}
  else if(chi){
   p([[-7,-13],[-2,-18],[8,-15],[12,-7],[8,3],[-6,3],[-10,-5]],c.shade);p([[-6,-12],[-2,-16],[7,-14],[9,-7],[6,-2],[-6,-2]],c.base);hatch(1,-8,4);
   l(3,-13,3,-31,c.ink,2.2);l(2.5,-14,2.5,-30,c.hi,.7);l(-9,2,10,2,c.hi,.7);for(const [x,y]of [[-7,-7],[8,-8],[-5,0],[6,0]])e(x,y,.55,.55,c.metal);
   l(-9,-13,10,-13,c.ink,.65);l(-10,-13,-10,-2,c.metal,.7);l(-10,-2,8,4,c.metal,.7);
  }else{
   const round=!west&&!t34&&type!=='light';
   if(round){e(0,-5,13,12,c.ink);e(-.3,-5.5,12,11,g(-12,-14,10,7,[c.hi,c.base,c.shade]));l(-9,-9,-6,-13,c.hi,.6);}
   else{p([[-12,-11],[-7,-19],[6,-18],[13,-9],[11,10],[6,15],[-9,13],[-13,4]],c.shade);p([[-10,-10],[-6,-17],[5,-16],[11,-8],[8,8],[-8,9],[-11,2]],g(-12,0,12,0,[c.shade,c.hi,c.base,c.shade]));}
   const gun=type==='light'?29:light?34:38;r(-2.3,-gun,4.6,gun-9,c.ink);r(-1.6,-gun+1,3.2,gun-11,c.base);l(-1.2,-gun+2,-1.2,-12,c.hi,.7);r(-3,-20,6,4,c.shade);
   if(west){r(-3.4,-gun-1,6.8,3,c.shade);l(-3,-gun,3,-gun,c.metal,.6);}
   hatch(-6,-4,3);hatch(6,-7,2.5);l(7,-11,7,-22,c.ink,1.4);l(9,8,12,29,c.ink,.6);
   for(const [x,y]of [[-9,5],[7,6]]){r(x,y,3,6,c.shade);l(x+.4,y+.5,x+2.6,y+.5,c.hi,.55);}
  }
  if(small){e(0,len-1,3,2,c.ink);l(-3,len-1,3,len-1,c.metal,.65);}
 }
 if(!bridge){for(const [x,y]of [[-w+6,len-8],[w-11,len-9]])crate(x,y,5,5);l(-w+6,len-1,w-6,len-1,c.ink,1.2);l(-w+7,len-1.5,w-7,len-1.5,c.hi,.5);}
 roundel(-w+7,-8,2);ctx.restore();
}
function drawChineseScoutCar(ctx,cx,cy,size,u,west){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/27,size/27);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing]||0);
 const {c,r,l,e,p,g,crate,roundel}=chineseEquipmentPen(ctx,west);e(2,8,23,30,'#10271d55');
 for(const x of [-18,13])for(const y of [-18,17]){r(x,y-6,5,12,c.ink);for(let yy=y-5;yy<y+6;yy+=2)l(x+.5,yy,x+4.5,yy,c.shade,.7);}
 p([[-13,-22],[-9,-29],[9,-29],[13,-22],[14,26],[-14,26]],g(-14,0,14,0,[c.shade,c.base,c.hi,c.base,c.shade]));
 r(-9,-25,18,14,c.base);for(const x of [-7,2]){r(x,-22,5,8,c.shade);l(x+1,-21,x+4,-21,c.hi,.6);}r(-11,-12,22,4,c.ink);for(const x of [-10,1]){r(x,-11,9,3,'#45665e');l(x,-11,x+8,-11,c.metal,.5);}
 r(-10,-6,20,26,c.ink);r(-8,-4,16,22,'#46563e');for(const x of [-8,3])for(const y of [-1,10]){r(x,y,5,7,'#8c8565');l(x+.5,y+.5,x+4.5,y+.5,c.hi,.55);}
 for(const x of [-13,13]){l(x,-8,x,22,c.metal,1);l(x,0,x/2,0,c.shade,.7);}l(-12,22,12,22,c.hi,.8);
 l(0,8,0,-4,c.base,2);l(0,-4,0,-24,c.ink,1.6);r(-2,-6,4,6,c.shade);r(3,-2,5,4,'#9c8b5b');
 l(-11,-31,11,-31,c.ink,5);l(-10,-31,10,-31,c.base,3);e(-11,-31,1,2,c.metal);e(11,-31,1,2,c.metal);crate(-5,20,10,5);roundel(8,-18,2);ctx.restore();
}
function drawChineseSupplyEquipment(ctx,cx,cy,size,u,west){
 if(u.type==='supply_helicopter'&&typeof drawFieldSupplyVehicle==='function'){drawFieldSupplyVehicle(ctx,cx,cy,size,u);return;}
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/28,size/28);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing]||0);
 const {c,r,l,e,p,g,crate,roundel}=chineseEquipmentPen(ctx,west);e(2,8,22,31,'#10271d55');
 for(const x of [-18,13])for(const y of [-20,10,22]){r(x,y-5,5,10,c.ink);for(let yy=y-4;yy<y+5;yy+=2)l(x+.5,yy,x+4.5,yy,c.shade,.65);}
 p([[-12,-27],[-8,-31],[8,-31],[12,-27],[12,-6],[-12,-6]],g(-12,0,12,0,[c.shade,c.base,c.hi,c.shade]));r(-10,-27,20,6,'#3d625f');l(0,-27,0,-21,c.metal,.8);r(-9,-18,18,8,c.base);for(let x=-7;x<9;x+=3)l(x,-16,x,-10,c.hi,.6);
 r(-14,-5,28,34,c.ink);r(-12,-3,24,30,'#77794f');for(const y of [-1,12])for(const x of [-10,1])crate(x,y,9,10);for(const y of [-3,10,26]){l(-13,y,13,y,c.hi,.9);r(-14,y,2,3,c.shade);r(12,y,2,3,c.shade);}l(-12,-2,-12,27,c.metal,.6);l(12,-2,12,27,c.metal,.6);
 if(u.type==='supply_armored'){r(-14,-20,3,13,c.base);r(11,-20,3,13,c.base);e(0,-14,5,4,c.ink);e(-.3,-14.4,4,3,c.base);l(0,-15,0,-34,c.ink,1.6);}
 for(const x of [-9,8]){r(x,-31,3,2,'#d7d0a4');r(x,29,3,2,'#ab5843');}roundel(-7,-14,2);ctx.restore();
}
function drawChineseCombatAircraft(ctx,cx,cy,size,u,west){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/29,size/29);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing]||0);
 const {c,r,l,e,p,g,roundel}=chineseEquipmentPen(ctx,west),sabre=u.type==='f86f';
 e(3,9,32,31,'#10271d44');const metal=west?'#b6c0b1':'#a7b6ac',dark='#415d54';
 const wing=sabre?[[-4,-10],[-31,6],[-29,14],[-4,6],[4,6],[29,14],[31,6],[4,-10]]:[[-4,-8],[-28,9],[-26,16],[-4,7],[4,7],[26,16],[28,9],[4,-8]];
 p(wing,g(-30,0,30,0,[dark,metal,'#d6ddca',metal,dark]));
 p([[0,-35],[-3,-30],[-5,-13],[-5,18],[-2,30],[0,33],[2,30],[5,18],[5,-13],[3,-30]],g(-5,0,5,0,[dark,metal,'#e2e4d0',metal,dark]));
 e(0,-30,2.7,1.8,c.ink);e(0,-30,1.8,1,'#5d746a');p([[-2.5,-25],[-3,-18],[-1.5,-8],[1.5,-8],[3,-18],[2.5,-25]],'#35656a');l(-1.2,-23,-1.2,-12,'#bdd2c5',.7);
 p([[-2,17],[-13,25],[-12,30],[0,24],[12,30],[13,25],[2,17]],metal);l(0,10,0,29,dark,1.2);l(-.7,12,-.7,27,'#d2dbc7',.6);e(0,30,2,1.4,c.ink);
 for(const sign of [-1,1]){l(sign*7,-1,sign*26,10,'#6d8a7d',.6);l(sign*7,3,sign*25,13,'#d8ddc7',.5);roundel(sign*18,8,3.2);l(sign*10,8,sign*10,20,c.ink,1.5);l(sign*9.6,9,sign*9.6,19,'#c7d3bd',.7);l(sign*12,17,sign*8,17,dark,.6);}
 for(const x of [-2,2])l(x,-29,x,-26,dark,.7);ctx.restore();
}
function drawChineseCampaignStructure(ctx,cx,cy,size,u,west){
 const airfield=u.type==='airfield',large=airfield&&u.footprint?.length===4;
 ctx.save();ctx.translate(cx,cy);ctx.scale((large?CELL*.78:size)/32,(large?CELL*.78:size)/32);
 const {c,r,l,e,p,g,crate,roundel}=chineseEquipmentPen(ctx,west);
 function roof(x,y,w,h,color='#616c65'){
  r(x+3,y+5,w,h,'#203b2c55');r(x,y+7,w,h-3,'#b8ad8b');p([[x-2,y+8],[x+w/2,y-2],[x+w+2,y+8],[x+w/2,y+17]],color);l(x+w/2,y-2,x+w/2,y+17,'#9ba18b',.8);
  for(let i=1;i<6;i++)l(x+2+i*w/7,y+8,x+w/2+(i-3)*w/9,y+15,'#7c8977',.45);
  for(let xx=x+4;xx<x+w-3;xx+=7){r(xx,y+19,3,5,'#3d574d');l(xx,y+18,xx+3,y+18,'#d2c8a6',.55);}r(x+w/2-2,y+h,4,7,'#495d46');
 }
 e(2,18,36,18,'#12291d55');
 if(airfield){
  r(-35,-32,70,64,'#7e8b69');r(-6,-31,15,61,'#626c64');for(let y=-27;y<30;y+=9)l(1,y,1,y+4,'#d4cfa7',1);for(const y of [-29,26])for(const x of [-3,0,3,6])l(x,y,x,y+3,'#d4cfa7',.5);
  p([[-33,-19],[-29,-25],[-14,-25],[-10,-19],[-10,2],[-33,2]],c.shade);p([[-33,-19],[-29,-25],[-14,-25],[-10,-19]],'#929b80');r(-30,-17,17,19,'#394b3d');for(let x=-29;x<-13;x+=4)l(x,-16,x,0,'#71816a',.5);
  roof(14,7,17,15);r(20,-20,6,19,'#a8a582');r(17,-24,12,7,'#3b5b53');l(23,-26,23,-34,c.ink,.7);l(14,18,31,18,c.hi,.7);
  for(const [x,y]of [[-31,12],[-20,13],[-30,23]])crate(x,y,8,5);l(18,-28,10,-28,c.ink,.6);p([[10,-29],[5,-26],[11,-26]],'#a75f44');
 }else if(u.type==='armory'){
  r(-31,-23,62,52,'#8c8c6d');roof(-24,-20,43,23);r(-18,4,29,14,'#56654a');for(let x=-16;x<11;x+=5)l(x,5,x,16,'#798668',.6);
  for(const [x,y]of [[-27,18],[-16,20],[15,10],[18,19]])crate(x,y,8,6);for(const x of [17,24]){e(x,-9,3.1,2,c.ink);r(x-3,-9,6,9,c.base);e(x,-9,3,1.4,c.hi);e(x,0,3,1.4,c.shade);}
  for(let i=0;i<7;i++){e(-27+i*8,30,5,2.8,'#8a8260');e(-28+i*8,29,4.5,2.2,'#b8ab82');}
 }else{
  // A courtyard compound gives the headquarters/estate a clear civilian Chinese setting.
  const estate=u.type==='landlord';r(-33,-25,66,54,estate?'#9f9473':'#929478');
  roof(-26,-24,52,24,estate?'#666c62':'#5d7162');roof(-30,2,14,17);roof(17,2,14,17);
  r(-16,3,32,23,'#a8a080');l(-14,14,14,14,'#c4b893',.65);l(0,3,0,25,'#c4b893',.65);
  for(const x of [-32,24]){r(x,18,8,13,'#b9ac87');r(x,18,8,3,'#6d7460');}r(-24,27,18,3,'#b2a47e');r(6,27,18,3,'#b2a47e');
  if(!estate){r(-9,10,17,7,'#55694b');for(const [x,y]of [[-13,18],[9,18]])crate(x,y,7,5);l(27,-6,27,-35,c.ink,.8);p([[27,-34],[37,-31],[27,-28]],west?'#a45746':'#a25946');if(west){r(27,-34,4,2.5,'#466e82');}else{e(29,-31,1,1,'#d6c28c');}}
  else{r(-5,8,10,12,'#9b7a52');r(-4,9,8,10,'#c0a27a');e(-21,12,3.5,3,'#7e8a5e');}
 }
 ctx.restore();
}
function drawChineseRewardModel(ctx,cx,cy,size,u,side){
 const model=u.type==='ccw_captured_m4'?'kr_un_sherman':
  u.type==='medium'&&side==='nationalist'&&[4,5].includes(campaignMission)?'kr_un_pershing':null;
 if(!model)return false;
 const facing=u.id===-999?'up':u.facing||(u.owner==='player'?'down':'up');
 drawKoreanUnitModel(ctx,cx,cy,size,facing,model);
 // 공용 차체의 흰 별 대신 국공 내전에서 쓰는 각 진영의 표식을 그린다.
 const pen=chineseEquipmentPen(ctx,side==='nationalist');
 ctx.save();ctx.translate(cx,cy);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 ctx.scale(size/25,size/25);
 pen.e(-3,1,4.4,4.4,pen.c.ink);
 pen.roundel(-3,1,4.1);
 ctx.restore();
 return true;
}
function drawChineseCampaignEquipment(ctx,cx,cy,size,u,side){
 if(!u||u.category==='infantry')return false;
 if(drawChineseRewardModel(ctx,cx,cy,size,u,side))return true;
 const west=side==='nationalist',definition=typeof UNITS!=='undefined'?UNITS[u.type]:null;
 if(definition?.purchaseCategory==='supply'){drawChineseSupplyEquipment(ctx,cx,cy,size,u,west);return true;}
 if(u.category==='structure'){drawChineseCampaignStructure(ctx,cx,cy,size,u,west);return true;}
 if(u.category==='air'){if(['f86f','j5'].includes(u.type)){drawChineseCombatAircraft(ctx,cx,cy,size,u,west);return true;}return false;}
 if(u.category==='artillery'){
  if(u.type==='howitzer'&&typeof drawTowedHowitzer==='function'){drawTowedHowitzer(ctx,cx,cy,size,u.id===-999?'up':u.facing);return true;}
  if(u.type==='mortargun'&&typeof drawInfantrySupportGun==='function'){drawInfantrySupportGun(ctx,cx,cy,size,u.id===-999?'up':u.facing);return true;}
  if(typeof drawPreciseFieldArtillery==='function')return drawPreciseFieldArtillery(ctx,cx,cy,size,u.id===-999?'up':u.facing,u);
 }
 if(u.category==='tank'){if(u.type==='m3_scout')drawChineseScoutCar(ctx,cx,cy,size,u,west);else drawChineseTrackedVehicle(ctx,cx,cy,size,u,west);return true;}
 return false;
}
(function(){
 function draw(ctx,cx,cy,size,u){if(gameMode!=='campaign'||campaignId!=='chinese_civil_war'||u?.category==='infantry')return false;return drawChineseCampaignEquipment(ctx,cx,cy,size,u,getCampaignSideForOwner(u.owner));}
 if(typeof unitModelRegistry!=='undefined')unitModelRegistry.register('chinese-campaign-equipment',540,draw);
 else if(typeof drawRestoredCampaignModel==='function'){const previous=drawRestoredCampaignModel;drawRestoredCampaignModel=function(...args){return draw(...args)||previous(...args);};}
})();
