// Chinese campaign scenery only; terrain rules, objectives and infantry stay unchanged.
function chineseSceneTools(ctx){
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const poly=(points,c)=>{ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();};
 const oval=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 function house(x,y,w,h,color='#646c67'){
  r(x+3,y+8,w,h,'#172b2455');r(x,y+7,w,h,'#c3b899');r(x,y+h+3,w,4,'#8e866e');
  poly([[x-3,y+7],[x+w*.5,y-5],[x+w+3,y+7],[x+w*.5,y+17]],color);
  for(let i=1;i<13;i++){const t=i/13;line(x-2+t*(w/2+2),y+7-t*12,x+w*.5+t*w*.48,y+17-t*10,'#89918a',.45);}
  line(x+w*.5,y-5,x+w*.5,y+17,'#bdbaa5',.8);line(x-4,y+6,x+w*.5,y-6,'#374940',1.4);line(x+w*.5,y-6,x+w+4,y+6,'#374940',1.4);
  for(let xx=x+4;xx<x+w-3;xx+=8){r(xx,y+19,4,5,'#344a43');line(xx,y+21,xx+4,y+21,'#a4a38a',.5);}r(x+w*.5-3,y+h-2,6,9,'#624e3b');
 }
 return {r,line,poly,oval,house};
}
function drawChineseSceneStructure(ctx,cx,cy,size,u,west){
 if(u.type!=='landlord')return drawChineseArchitecturalStructure(ctx,cx,cy,size,u,west);
 return drawChineseCivilianLandlord(ctx,cx,cy,size);
 /* Retained legacy scenery below is bypassed by the scoped renderers. */
 ctx.save();ctx.translate(cx,cy);const k=u.type==='airfield'&&u.footprint?.length===4?CELL*.78:size;ctx.scale(k/38,k/38);
 const {r,line,poly,oval,house}=chineseSceneTools(ctx);if(u.type!=='landlord')oval(3,22,38,15,'#192e2355');
 if(u.type==='landlord'){
  // The escort objective is a civilian person, not an estate building.
  oval(0,30,17,5,'#17271f77');poly([[-10,2],[10,2],[15,29],[-14,29]],'#494a40');poly([[-7,4],[-2,6],[-1,27],[-10,26]],'#6c6c59');
  r(-8,29,6,5,'#262e2c');r(3,29,6,5,'#262e2c');oval(0,-9,8,10,'#c19e78');oval(-1,-18,8,4,'#363e37');r(-8,-18,15,5,'#434b40');
  line(-6,-9,-1,-9,'#383d35',.7);line(2,-9,7,-9,'#383d35',.7);line(-1,-9,2,-9,'#756c52',.6);line(0,-5,1,-2,'#8f7357',.7);
  for(let y=7;y<24;y+=5)oval(1,y,.7,.7,'#b8ae8c');poly([[-10,3],[-17,11],[-11,18],[-6,12]],'#53564a');oval(-10,16,3,2,'#c19e78');poly([[10,3],[15,13],[11,19],[6,13]],'#5b5e50');oval(11,18,3,2,'#c19e78');line(13,19,16,33,'#927953',1.5);
 }else if(u.type==='airfield'){
  r(-38,-37,76,74,'#96977b');r(-8,-35,21,70,'#75786e');line(-6,-35,-6,35,'#c2baa0',.5);line(11,-35,11,35,'#c2baa0',.5);
  for(let y=-28;y<29;y+=11)r(1,y,1,5,'#e6dec0');for(const y of [-32,28])for(let x=-4;x<=8;x+=3)r(x,y,1,4,'#e6dec0');
  r(-33,-26,22,29,'#6c786b');poly([[-35,-25],[-30,-32],[-16,-32],[-10,-25]],'#9b9f86');r(-31,-24,18,24,'#30473d');for(let x=-30;x<-13;x+=3)line(x,-24,x,0,'#697c6d',.6);
  r(-30,8,16,18,'#abb095');house(19,12,14,12);r(22,-23,7,24,'#b9af8d');r(18,-28,15,8,'#49716b');r(18,-28,15,2,'#d0c6a4');line(26,-29,26,-36,'#344d41',.7);
  line(19,-7,31,-7,'#bbad84',1);poly([[20,-11],[31,-7],[20,-4]],'#ab6349');for(let i=0;i<4;i++){r(-32+i*4,29,3,4,'#6e7756');line(-31+i*4,29,-31+i*4,33,'#b4ab85',.5);}line(15,4,35,4,'#c9bea0',1);
 }else if(u.type==='armory'){
  r(-35,-28,70,61,'#a7a081');house(-29,-26,53,26,'#596760');r(-23,5,36,17,'#51634e');for(let x=-21;x<13;x+=4)line(x,6,x,20,'#829078',.6);
  for(const [x,y]of [[-29,24],[-19,25],[19,9],[20,20]]){r(x,y,9,6,'#806f4b');line(x,y,x+9,y+6,'#c7b48b',.6);line(x+9,y,x,y+6,'#c7b48b',.6);}
  for(let i=0;i<10;i++){oval(-33+i*7,33,4,2.8,'#807b5e');oval(-34+i*7,32,3.5,2,'#c0b18a');}r(26,-13,5,13,'#5c6a50');oval(28.5,-13,2.5,1.5,'#a8af8c');
 }else{
  r(-36,-28,72,61,'#aaa385');house(-29,-26,58,25);house(-32,2,15,16);house(18,2,15,16);
  r(-15,5,30,25,'#bdb193');for(let x=-14;x<15;x+=7)line(x,6,x,29,'#9c957a',.5);for(let y=8;y<30;y+=7)line(-14,y,14,y,'#9c957a',.5);
  r(-9,10,18,8,'#5b6b52');poly([[-9,10],[0,7],[9,10],[0,13]],'#8e9a73');r(-5,19,10,4,'#74684c');
  for(const x of [-34,27]){r(x,22,7,13,'#bfb08c');r(x-1,21,9,3,'#5d695f');}line(-27,32,-9,32,'#9d8f71',2);line(9,32,27,32,'#9d8f71',2);
  line(30,0,30,-36,'#3a5044',.8);poly([[30,-36],[42,-33],[30,-29]],'#ad5948');if(west)r(30,-36,5,3,'#486b81');else oval(33,-33,1,1,'#d8bb79');
 }
 ctx.restore();return true;
}
function drawChineseArchitecturalStructure(ctx,cx,cy,size,u,west){
 ctx.save();ctx.translate(cx,cy);const k=u.type==='airfield'&&u.footprint?.length===4?CELL*.78:size;ctx.scale(k/42,k/42);
 const {r,line,poly,oval}=chineseSceneTools(ctx);
 function building(x,y,w,d,h,roof='#626f68',hangar=false){
  poly([[x+4,y+7],[x+w+8,y+7],[x+w+d+8,y-d+7],[x+d+4,y-d+7]],'#1c30294d');
  poly([[x,y-h],[x+w,y-h],[x+w,y],[x,y]],'#c0b593');poly([[x+w,y-h],[x+w+d,y-d-h],[x+w+d,y-d],[x+w,y]],'#8c907a');
  // Parallel eaves and ridge share the wall's (d,-d) depth projection.
  const ridge=x+w/2,ey=y-h-1,ry=ey-8;
  poly([[x-2,ey],[ridge,ry],[ridge+d,ry-d],[x+d-2,ey-d]],'#819087');
  poly([[ridge,ry],[x+w+2,ey],[x+w+d+2,ey-d],[ridge+d,ry-d]],roof);
  poly([[x,y-h],[ridge,ry],[x+w,y-h]],'#a6aa90');
  for(let i=1;i<14;i++){const t=i/14;line(x-2+t*(w/2+2),ey-t*8,x+d-2+t*(w/2+2),ey-d-t*8,'#a1ab9a',.4);line(ridge+t*(w/2+2),ry+t*8,ridge+d+t*(w/2+2),ry-d+t*8,'#414f48',.45);}
  line(ridge,ry,ridge+d,ry-d,'#bec1a7',1);line(x-2,ey,x+d-2,ey-d,'#475d50',.9);line(x+w+2,ey,x+w+d+2,ey-d,'#394d43',.9);
  if(hangar){r(x+3,y-h+3,w-6,h-4,'#344b42');for(let xx=x+5;xx<x+w-3;xx+=3)line(xx,y-h+4,xx,y-2,'#728578',.55);}
  else{for(let xx=x+4;xx<x+w-3;xx+=8){r(xx,y-h+4,4,5,'#354f47');line(xx,y-h+6,xx+4,y-h+6,'#b8b399',.45);}r(x+w/2-3,y-8,6,8,'#6a5640');}
  line(x,y,x+w,y,'#d2c3a0',.9);for(let yy=y-h+9;yy<y;yy+=4)line(x+1,yy,x+w-1,yy,'#a49e82',.3);
 }
 function crate(x,y){r(x,y,7,5,'#84734f');line(x,y,x+7,y+5,'#c9b78b',.6);line(x+7,y,x,y+5,'#c9b78b',.6);}
 poly([[-42,27],[26,38],[45,21],[38,-30],[-31,-37],[-45,-20]],'#1b31264d');
 if(u.type==='airfield'){
  r(-42,-39,84,78,'#999b80');r(-5,-37,22,74,'#666f69');line(-3,-37,-3,37,'#cec8ab',.6);line(15,-37,15,37,'#cec8ab',.6);
  for(let y=-29;y<30;y+=10)r(5,y,1,5,'#e1dac0');for(const y of [-35,30])for(let x=-1;x<15;x+=3)r(x,y,1,4,'#e1dac0');
  r(-39,-20,31,48,'#b0ad90');building(-37,-1,20,6,19,'#77867a',true);building(-37,24,20,6,18,'#77867a',true);
  r(24,-22,8,22,'#b3aa87');poly([[32,-22],[37,-27],[37,-5],[32,0]],'#838e78');r(21,-28,15,8,'#456c65');poly([[36,-28],[40,-32],[40,-24],[36,-20]],'#34534d');r(20,-30,17,2,'#d3c7a5');line(29,-31,29,-39,'#3c5446',.7);
  building(23,27,12,4,10);for(let y=29;y<36;y+=4)for(let x=-37;x<-15;x+=8)crate(x,y);line(23,6,38,6,'#7b775e',1);poly([[25,3],[37,6],[25,9]],'#ae6249');
  for(const x of [-40,40]){line(x,-36,x,36,'#726e55',.7);for(let y=-34;y<36;y+=7)line(x,y,x,y-3,'#beb28c',1);}for(const y of [-20,5]){r(-14,y,9,11,'#b4ae91');line(-14,y,-5,y,'#d5c6a2',.6);}for(const x of [23,31]){r(x,30,5,4,'#7e7755');line(x,30,x+5,34,'#c5b28a',.6);}
 }else if(u.type==='armory'){
  r(-39,-29,77,63,'#a09c7d');building(-34,-5,50,13,20,'#606e65',true);building(22,5,10,7,12,'#69796a');
  for(const [x,y]of [[-31,5],[-22,7],[-31,13],[13,19],[22,20],[-7,24]])crate(x,y);
  for(let i=0;i<10;i++){oval(-34+i*7,31,4,2.3,'#827a58');oval(-35+i*7,30,3.5,2,'#c6b58a');}
  for(const x of [27,33]){r(x,10,4,7,'#5d7158');oval(x+2,10,2,1.3,'#b1b892');}
  r(-8,2,18,8,'#637358');line(-8,2,10,2,'#c2b68e',.8);
  // Recessed loading bay, stacked ammunition boxes and a covered side store.
  r(-30,-20,42,14,'#263d34');for(let x=-28;x<11;x+=4)line(x,-19,x,-7,'#617667',.6);r(-33,-6,49,3,'#bdb08d');r(-30,-3,43,2,'#776e53');
  building(-32,23,16,7,10,'#757b66');crate(-29,15);crate(-21,15);crate(-26,9);crate(13,12);crate(21,13);r(-8,-19,6,4,'#b4a27b');line(-6,-17,-4,-17,'#615942',.7);
  for(const x of [-38,36]){r(x,-17,2,41,'#827d61');for(let y=-15;y<24;y+=6)line(x,y,x+2,y,'#bbb08b',.5);}
 }else{
  r(-39,-30,78,65,'#aea383');for(let x=-35;x<35;x+=8)for(let y=-26;y<32;y+=7){line(x,y,x+6,y,'#918d73',.35);}
  building(-28,-7,42,12,18);building(-34,20,14,8,13);building(21,20,12,8,13);
  r(-12,4,23,14,'#747e5c');poly([[-12,4],[-2,0],[11,4],[0,9]],'#9ca47a');line(0,9,0,18,'#52644b',.6);crate(-13,23);crate(4,25);
  for(const x of [-36,27]){r(x,27,8,10,'#c4b58e');r(x-1,26,10,3,'#637165');}line(-27,34,-10,34,'#87795a',2);line(9,34,27,34,'#87795a',2);
  line(30,-4,30,-38,'#405546',.8);poly([[30,-38],[42,-34],[30,-30]],'#aa5748');if(west)r(30,-38,5,3,'#466c80');else oval(33,-34,1,1,'#d2b575');
  for(const x of [-38,36]){r(x,-15,2,40,'#8e8d72');line(x,-15,x,25,'#c9ba95',.8);}r(-5,-20,10,4,'#555f4c');line(-3,-18,3,-18,'#c2b38c',.7);r(-4,-6,8,2,'#d4c19b');
  line(21,15,16,-6,'#394f43',.7);line(16,-6,10,-10,'#394f43',.6);oval(21,15,3,1.5,'#727954');for(let i=0;i<3;i++)line(-8,10+i*2,5,10+i*2,'#b1b695',.5);
 }
 ctx.restore();return true;
}
function drawChineseCivilianLandlord(ctx,cx,cy,size){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/32,size/32);const {r,line,poly,oval}=chineseSceneTools(ctx);
 oval(1,31,13,3,'#172b2266');
 // Separate shoes and trouser legs carry the weight below the long civilian gown.
 poly([[-6,16],[-1,16],[-2,29],[-7,29]],'#43463c');poly([[2,16],[7,16],[8,29],[3,29]],'#363e35');
 oval(-5,30,4,1.7,'#242e29');oval(6,30,4,1.7,'#242e29');line(-8,30,-2,30,'#7b7b60',.5);line(3,30,9,30,'#6e7057',.5);
 poly([[-6,-12],[-2,-14],[3,-14],[7,-11],[9,5],[8,24],[-9,24],[-8,4]],'#5d6251');poly([[-6,-11],[-2,-11],[-3,22],[-8,23]],'#81816a');poly([[3,-11],[7,-10],[8,23],[3,23]],'#414f42');
 line(-2,-11,-1,22,'#a09c7b',.6);line(1,7,3,23,'#78836b',.6);line(-7,16,-5,23,'#a0a082',.5);line(-8,24,8,24,'#b0a47c',.7);
 r(-2,-16,5,5,'#bd9b75');poly([[-4,-13],[0,-10],[2,-14],[5,-12],[3,-8],[-1,-9]],'#7f836a');
 for(let yy=-6;yy<12;yy+=4){line(-1,yy,2,yy,'#c3b590',.55);oval(2,yy,.55,.6,'#d1c5a1');}
 poly([[-6,-11],[-10,-6],[-12,5],[-8,8],[-6,-1]],'#6b715c');poly([[7,-10],[11,-5],[12,7],[8,8],[6,-1]],'#4b5847');
 oval(-9,8,2,3,'#c6a17b');oval(10,8,2,3,'#bd9873');line(-10,7,-8,10,'#876f54',.45);line(9,8,11,10,'#856d51',.45);
 // The right hand wraps a cane whose tip reaches the same ground plane as both shoes.
 line(11,8,13,30,'#9c8259',1.2);line(10,7,12,7,'#c1a377',1);oval(13,30,.8,.6,'#3d4334');
 oval(0,-23,5.3,7.2,'#c5a37d');poly([[2,-29],[5,-27],[5,-20],[2,-17]],'#ac8b67');oval(-5,-23,1,1.8,'#b99570');oval(5,-23,1,1.8,'#b99570');
 oval(0,-30,5.8,2.6,'#303e34');r(-5.7,-30,11.4,3,'#435344');line(-5,-27,5,-27,'#a5a080',.7);
 ctx.strokeStyle='#3b4637';ctx.lineWidth=.5;for(const xx of [-2.5,2.5]){ctx.beginPath();ctx.ellipse(xx,-23,1.8,1.4,0,0,Math.PI*2);ctx.stroke();}line(-.7,-23,.7,-23,'#3b4637',.5);line(0,-22,.5,-20,'#876e50',.5);line(-1.5,-18.8,1.6,-18.8,'#755d43',.5);line(-3.8,-21,-2.7,-20,'#9b7f5b',.4);
 ctx.restore();return true;
}
function drawChineseLandscapeTile(ctx,x,y,cell,terrain,grid){
 ctx.save();ctx.translate(x*cell,y*cell);ctx.scale(cell/64,cell/64);ctx.beginPath();ctx.rect(0,0,64,64);ctx.clip();const {r,line,poly,oval,house}=chineseSceneTools(ctx),seed=(x*37+y*71)%97;
 r(0,0,64,64,['#96956c','#687d50','#9e926e','#a69b80','#496f72','#496f72','#8b8b70','#9b9272','#a59b80'][terrain]||'#96956c');
 for(let i=0;i<16;i++){let a=(seed+i*19)%64,b=(seed*3+i*29)%64;line(a,b,a+2,b+1,'#d5c59a33',.6);}
 const neighbor=(dx,dy)=>grid?.[y+dy]?.[x+dx]?.terrain;
 if(terrain===5){drawChineseConnectedBridge(ctx,x,y,grid);ctx.restore();return;}
 if(terrain===0){
  // Earthen field bunds and small, irregular plots, rather than a uniform grass grid.
  const split=23+seed%17;r(2,3,split-3,24,seed%2?'#96996d':'#a3a27a');r(split+2,4,61-split,34,'#89946a');r(3,31,split-1,30,'#aaa07a');r(split+3,42,58-split,19,'#929569');
  line(split,0,split+2,64,'#c4b48b',1.4);line(0,29,split,29,'#c4b48b',1.2);line(split,40,64,40,'#b5aa81',1.2);
  for(let j=0;j<6;j++){line(4,6+j*3,split-4,5+j*3,'#c2b789',.6);line(split+5,8+j*4,61,7+j*4,'#b4b180',.6);line(4,35+j*4,split-3,34+j*4,'#8f8b63',.55);}if(seed%4===0){poly([[0,53],[64,48],[64,53],[0,59]],'#b5a17a');line(0,55,64,50,'#d0bb93',.6);}
 }
 if(terrain===1){for(let i=0;i<7;i++){const a=9+(seed+i*17)%47,b=10+(seed+i*23)%44;oval(a+3,b+4,10,7,'#233c2d66');line(a,b,a,b+10,'#6c6249',2);oval(a,b-2,10,9,'#3b6045');oval(a-3,b-5,7,5,'#69815a');}}
 if(terrain===2){poly([[-8,64],[4,29],[29,9],[43,15],[71,53],[71,64]],'#83896a');poly([[4,57],[14,31],[31,17],[44,24],[60,54]],'#a09b77');for(let i=0;i<5;i++){const yy=29+i*6;line(15-i*2,yy,36,yy-7,'#c6b58a',1);line(36,yy-7,49+i*2,yy+1,'#bbaa80',1);line(17-i*2,yy+2,36,yy-5,'#747e5d',.7);}for(let i=0;i<5;i++)oval((seed+i*13)%62,52+i*2,3,1.5,'#697858');}
 if(terrain===3){
  // Walled courtyards, grey tile roofs, narrow earth lanes and farm outbuildings.
  r(3,7,55,50,'#b7aa87');r(6,10,48,42,'#c0b18d');house(9,8,31,15,'#606e67');house(6,34,13,13,'#71776a');house(43,32,12,14,'#716f60');
  r(21,31,19,19,'#aaa17e');line(21,40,40,40,'#c7bb97',.5);line(30,31,30,49,'#c7bb97',.5);r(4,53,21,3,'#8f8b70');r(35,53,22,3,'#8f8b70');r(26,52,8,12,'#bbaa85');oval(37,35,2.4,2,'#676f55');oval(37,35,1.2,1,'#b6b496');
  if(seed%2){r(1,28,5,11,'#9b885e');for(let i=0;i<4;i++)line(1,29+i*2,6,29+i*2,'#c4ad7b',.6);}else{oval(59,47,4,3,'#778663');oval(58,44,3,3,'#8e9b70');}
 }
 if(terrain===4||terrain===5){for(let i=0;i<7;i++)line((seed+i*13)%45,5+i*9,20+(seed+i*13)%45,3+i*9,'#aac1b355',.7);if(terrain===4)for(const [dx,dy]of [[-1,0],[1,0],[0,-1],[0,1]])if(neighbor(dx,dy)!==undefined&&![4,5].includes(neighbor(dx,dy))){if(dx)r(dx<0?0:60,0,4,64,'#aaa17c');else r(0,dy<0?0:60,64,4,'#aaa17c');}}
 if(terrain===5){const horizontal=neighbor(-1,0)===5||neighbor(1,0)===5;ctx.save();if(horizontal){ctx.translate(64,0);ctx.rotate(Math.PI/2);}r(13,0,40,64,'#243f3c66');r(17,0,30,64,'#77796a');r(20,0,24,64,'#a39b7f');for(let j=0;j<64;j+=5){line(20,j,44,j,'#756e58',.7);line(21,j+1,43,j+1,'#c9bc99',.5);}for(const x of [15,48]){r(x,0,2,64,'#4c5b50');for(let j=0;j<64;j+=16){r(x-2,j,6,7,'#b9af91');r(x-1,j,3,2,'#e0d0ac');}line(x,0,x,64,'#d5c6a2',.7);}for(const y of [8,40]){line(16,y,48,y+16,'#778473',1);line(48,y,16,y+16,'#778473',1);}ctx.restore();}
 if(terrain===6){poly([[5,45],[10,15],[25,5],[52,12],[59,43],[45,57],[17,56]],'#676e5a');poly([[12,41],[16,18],[45,15],[52,41],[42,49],[20,49]],'#a09f83');r(20,20,26,25,'#828c75');r(24,29,18,5,'#2c453b');for(let i=0;i<8;i++)oval(8+i*7,51,4,2.5,'#c1b28c');}
 if(terrain===7){const horizontal=neighbor(-1,0)===7||neighbor(1,0)===7;ctx.save();if(!horizontal){ctx.translate(64,0);ctx.rotate(Math.PI/2);}const path=[[0,24],[17,24],[17,34],[43,34],[43,24],[64,24],[64,42],[37,42],[37,50],[11,50],[11,34],[0,34]];poly(path,'#4b4633');line(0,25,16,25,'#2b3025',2);line(18,35,42,35,'#2b3025',2);line(44,25,64,25,'#2b3025',2);for(let j=0;j<64;j+=5){const yy=j>15&&j<43?31:21;oval(j,yy,3.2,2,'#877956');oval(j-1,yy-1,2.8,1.7,'#c6b38a');line(j,yy+6,j,yy+13,'#8b7e5d',1.4);line(j+1,yy+6,j+1,yy+13,'#b0a07a',.4);}for(let j=20;j<39;j+=5)line(j,38,j,45,'#a18b62',2);ctx.restore();}
 if(terrain===8){/* 꺾이는 곳은 둥글게 도는 흙길 */const links=[neighbor(0,-1),neighbor(1,0),neighbor(0,1),neighbor(-1,0)].map(v=>[5,8].includes(v));if(!links.some(Boolean))links[0]=links[2]=true;r(0,0,64,64,'#a39b7e');const n=links.filter(Boolean).length,E=[[32,0],[64,32],[32,64],[0,32]],C=[[64,0],[64,64],[0,64],[0,0]],parts=[];const corner=i=>parts.push(()=>{const a0=[Math.PI/2,Math.PI,Math.PI*1.5,0][i];ctx.arc(C[i][0],C[i][1],32,a0,a0+Math.PI/2);}),straight=i=>parts.push(()=>{ctx.moveTo(E[i][0],E[i][1]);ctx.lineTo(32,32);});if(n===2&&!(links[0]&&links[2])&&!(links[1]&&links[3])){for(let i=0;i<4;i++)if(links[i]&&links[(i+1)%4])corner(i);}else if(n===3){const miss=links.indexOf(false),stem=(miss+2)%4;straight((miss+1)%4);straight((miss+3)%4);corner(stem);corner((stem+3)%4);}else for(let i=0;i<4;i++)if(links[i])straight(i);const stroke=(col,w,dash)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap=n===1?'round':'butt';ctx.setLineDash(dash||[]);for(const part of parts){ctx.beginPath();part();ctx.stroke();}ctx.setLineDash([]);ctx.lineCap='butt';if(!dash&&parts.length>1){ctx.fillStyle=col;ctx.beginPath();ctx.arc(32,32,w/2,0,Math.PI*2);ctx.fill();}};stroke('#c5b99a',30);stroke('#8b8a79',28);}
 line(0,64,64,64,'#273e3020',.6);line(64,0,64,64,'#273e3020',.6);ctx.restore();
}
function drawChineseConnectedBridge(ctx,x,y,grid){
 const {r,line}=chineseSceneTools(ctx),at=(dx,dy)=>grid?.[y+dy]?.[x+dx]?.terrain===5;
 let horizontal=at(-1,0)||at(1,0),vertical=at(0,-1)||at(0,1);
 // 이웃 다리가 없으면 물이 흐르는 방향을 가로지르게 놓는다(위·아래가 물이면 가로 다리).
 if(!horizontal&&!vertical){const water=(dx,dy)=>grid?.[y+dy]?.[x+dx]?.terrain===4;if((water(0,-1)||water(0,1))&&!(water(-1,0)||water(1,0)))horizontal=true;else vertical=true;}
 for(let j=0;j<7;j++)line(2,5+j*9,19,3+j*9,'#a4c1b344',.7);
 if(horizontal){r(0,17,64,32,'#4b5e53');r(0,20,64,24,'#b5aa87');for(let j=0;j<64;j+=5)line(j,20,j,44,'#847b60',.6);}
 if(vertical){r(17,0,32,64,'#4b5e53');r(20,0,24,64,'#b5aa87');for(let j=0;j<64;j+=5)line(20,j,44,j,'#847b60',.6);}
 if(horizontal&&vertical){r(20,20,24,24,'#b5aa87');for(let j=22;j<44;j+=5)line(20,j,44,j,'#847b60',.6);}
 function rail(a,b,c,d){line(a,b,c,d,'#d4c49f',1.1);for(let t=0;t<=1;t+=.25){const xx=a+(c-a)*t,yy=b+(d-b)*t;r(xx-1.5,yy-1.5,3,3,'#bdb08c');}}
 if(horizontal)for(const yy of [16,48]){if(vertical){rail(0,yy,16,yy);rail(48,yy,64,yy);}else rail(0,yy,64,yy);}
 if(vertical)for(const xx of [16,48]){if(horizontal){rail(xx,0,xx,16);rail(xx,48,xx,64);}else rail(xx,0,xx,64);}
}
(function(){
 // These tiles were objective-location markers, not waterways or bridges.
 const objectiveGround={campaign1_new_battlefield:[[7,9]],campaign2_new_battlefield:[[3,9],[4,9],[5,9]],campaign3_landlord_bridge:[[3,0]],campaign4_airfield:[[4,2],[5,2],[4,3],[5,3]]};
 if(typeof MAPS!=='undefined')for(const [key,cells]of Object.entries(objectiveGround))for(const [x,y]of cells)if(MAPS[key]?.data[y])MAPS[key].data[y][x]=0;
// 국공 내전 1~5임무 최종 전장(확장 크기 그대로). 목표물·배치 좌표는 그대로 두고 지형만 다시 그렸다.
// 기호: . 평야  T 숲  ^ 언덕  # 도시  ~ 강  = 교량  F 요새  X 참호  + 도로
const CHINESE_CAMPAIGN_LAYOUTS={
 // 제1임무 16×14: 북서 현성(縣城)과 황토 구릉, 요새선과 참호선, 무기고 교량 앞을 지나는 개울
 campaign1_new_battlefield:[
  '.#.T.^^..T..TT..',
  '.##.^^^.T....T..',
  '..#.^T^..T^...T.',
  '##.^^.^.F.T^^..T',
  '###.^^^.^^..^T..',
  '#T#..^.^.F.T^..^',
  '##TT..^T^T...T^.',
  'TFT.F.TF.TF..F..',
  '.T.##...T..T.T..',
  '.XXXXXX.XXXX.XX.',
  '....~~~=~~~...T.',
  '~~=~.T...T.~~=~~',
  '.T..#..^..#..T..',
  '..T.##...^...T..'
 ],
 // 제2임무 16×14: 모래톱을 사이에 둔 두 물줄기와 세 도하로, 남안 참호·요새선, 본부 교량 뒤 관개수로
 campaign2_new_battlefield:[
  '..#..T....T..^T.',
  '.##.....T..^....',
  '....^..T..~~~~~~',
  '~~=~~=~~=~..T...',
  '.T..T..T..TT..T.',
  '~~=~~=~~=~~..T..',
  'XXXFFFXXXX.~~~~~',
  'XX.FXF.XX...T..T',
  'FF.....FF.T..^..',
  'F.......F..T..T.',
  '~~~~=~~~..T....^',
  '.T....#.~~~~=~~~',
  '..^.#..T..#..T..',
  '.T...#...^...T..'
 ],
 // 제3임무 16×14: 운하가 흐르는 읍내와 지주 저택 다리, 동쪽에서 합류하는 강, 남쪽 숲
 campaign3_landlord_bridge:[
  '###.###.T..^^T..',
  '#.#~#F#..T.^T..T',
  '##.~##.#..T...T.',
  '.#.=.#...^..T...',
  'XX.~XXXX.XX..^..',
  '.T.~..X....~=~~~',
  'TT.~~~~=~~~...T.',
  'TTT~TT..TT.T.TT.',
  'TT.~TTT.TTT.TT.T',
  'T.T~.TTTT.TT.TTT',
  '.T.=.TT.TT.TT.T.',
  '^T.~T.T.^.T.T.^T',
  '.^.~.T.^.T.^.T..',
  '^..~.^...T..^..T'
 ],
 // 제4임무 16×19: 동서 활주로와 격납고, 남쪽 방어선과 운하 교량 두 곳, 남쪽 마을 도로
 campaign4_airfield:[
  '..T.......T...T.',
  '.++++++++++++...',
  '..#+..+##...T.^.',
  '..#+..+#..TT....',
  '.++++++++....##.',
  '.F..X+X..F..T...',
  'XXX.F+F.XXX..XX.',
  '..XXX+XX..XXXX..',
  'T....+..^.....T.',
  '~~~~~=~~..T.....',
  '..#..+..~~~~=~~~',
  '.##.T++++++++.T.',
  '...^.+.T....+...',
  'T.T..+...^..+.T.',
  '...##+..T...+..^',
  '.^...+.^....+..T',
  'T..T.+.....#+#..',
  '.T..#+#..T..+.T.',
  '^...#+#...^.+...'
 ],
 // 제5임무 21×19: 동쪽으로 넓어지는 양쯔강과 세 도하로, 남안 강변 요새, 난징 성곽 시가지와 동쪽 쯔진산
 campaign5_yangtze_crossing:[
  'T..+..T+...+.TT...#.T',
  '.#.+.^.+.^.+..T..T...',
  '...+++++++++++++...T.',
  '~~.+#..+..#+...T.~~~~',
  '~~~=~~~=~~~=~~~~~~~~~',
  '~~~=~~~=~~~=~~~~~~~~~',
  '~~~=~~~=~~~=~~~~~~~~~',
  'T.X+X~F+F~~+X~~~~~~~~',
  'T^X+X^F+F.X+X.T.T.^.T',
  '...+...+...+...^T..T.',
  '##.+.T.+.T.+.^^T..^.^',
  '#FF+..F+F..+^^T^.T...',
  '.FX+++#+#+++^T^^..T..',
  '....##F+F##.T^^T...^.',
  'TT..###+##...TT.T....',
  '...^.#.+....^...^..T.',
  'T.^.T.^+^.T.T.^.T.T.^',
  '.^.....+.....^.....^.',
  '^T...T^+.T..^T.T.T^T.'
 ]
};
if(typeof MAPS!=='undefined'){const legend={'.':0,'T':1,'^':2,'#':3,'~':4,'=':5,'F':6,'X':7,'+':8};for(const [key,rows]of Object.entries(CHINESE_CAMPAIGN_LAYOUTS))if(MAPS[key])MAPS[key].data=rows.map(row=>[...row].map(symbol=>legend[symbol]));}
// 이미 최종 크기로 그린 전장은 자동 확장 없이 그대로 쓴다.
if(typeof expandCampaignMapData==='function'){const expandChineseLayout=expandCampaignMapData;expandCampaignMapData=function(source,width,height,coreWidth,coreHeight){if(source?.length===height&&source.every(row=>row.length===width))return source.map(row=>row.slice());return expandChineseLayout(source,width,height,coreWidth,coreHeight);};}
 drawChineseCampaignStructure=function(ctx,cx,cy,size,u,west){return drawChineseSceneStructure(ctx,cx,cy,size,u,west);};
 if(typeof drawTerrain!=='function')return;const previousTerrain=drawTerrain;drawTerrain=function(ctx){if(gameMode!=='campaign'||campaignId!=='chinese_civil_war')return previousTerrain(ctx);for(let y=0;y<GRID_HEIGHT;y++)for(let x=0;x<GRID_WIDTH;x++)drawChineseLandscapeTile(ctx,x,y,CELL,map[y][x].terrain,map);};
})();
