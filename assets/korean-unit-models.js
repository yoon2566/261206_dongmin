function drawKoreanSkillEffect(ctx,cx,cy,s,u){
 const rally=u.type==='kr_legacy_special'&&u.koreanSkillTurn===turnNum,cover=u.type==='kr_legacy_armor'&&u.koreanCoverActive;
 const recon=u.type==='kr_recon'&&isReconRevealActive(u.owner);
 if(!rally&&!cover&&!recon)return;
 ctx.save();ctx.strokeStyle=cover?'#83cce7':recon?'#a8dfae':'#f6ce77';ctx.lineWidth=2;ctx.setLineDash(recon?[3,4]:[]);ctx.beginPath();ctx.arc(cx,cy,s+7,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle=ctx.strokeStyle;ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.fillText(cover?'엄호':recon?'정찰':'결속',cx,cy-s-10);ctx.restore();
}
// 정면 분대 삽화: 두 병사, 직사각형 상체, 얼굴, 두 팔과 대각선 소총.
// 한국전쟁과 베트남전의 전장·백과사전 공통 원화.
function drawCampaignIllustratedUnit(ctx,cx,cy,size,facing,type,category,side,era,mission=1){
 const north=side==='people',winter=era==='korea'&&type.startsWith('cp_'),vc=era==='vietnam'&&['militia','vc_guerrilla','vc_sapper'].includes(type),us=type.startsWith('kr_un_')||type==='us_aircav',rok=type.startsWith('rok_');
 const sailor=['deck_sailors','vn_boarding_raider'].includes(type)||(era==='vietnam'&&mission===3&&!north&&['logistics','recon','campaign_engineer'].includes(type));
 const medic=type.includes('medic'),engineer=type.includes('engineer')||type==='vc_sapper',recon=type.includes('recon'),at=type.includes('bazooka')||type.endsWith('_at')||type==='people_at',supply=type==='logistics';
 const olive=north?'#858568':us?'#7e8966':'#8a9672',hi=north?'#c2b995':'#c2c7a0',shade='#424f3c',cloth=vc?'#4d5548':winter?'#b5a98a':sailor?'#8299a1':rok?'#92946b':olive,edge='#2e4037',skin='#cbb58d',metal='#36483f',wood='#9b8558';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/27,size/27);
 // 도감식 삽화는 방향이 바뀌어도 얼굴과 장비가 뒤집히지 않는다.
 if(category!=='infantry'&&facing==='left')ctx.scale(-1,1);
 function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
 function line(x,y,a,b,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='butt';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();}
 function oval(x,y,a,b,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();}
 function poly(p,c,outline=true){ctx.fillStyle=c;ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();if(outline){ctx.strokeStyle=edge;ctx.lineWidth=.65;ctx.stroke();}}
 function cross(x,y,r){box(x-r,y-r,2*r,2*r,'#dedbc2');box(x-r*.7,y-r*.2,r*1.4,r*.4,'#a55449');box(x-r*.2,y-r*.7,r*.4,r*1.4,'#a55449');}
 function insignia(x,y){box(x-1.2,y-1.2,2.4,2.4,north?'#a15f4e':'#c4d1ca');if(!north)oval(x,y,.7,.7,'#54858d');}
 function person(x,y,k=1,weapon='rifle',cap='normal'){
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);oval(.8,23.5,8,2.2,'#071b1855');
  // 두 다리와 독립된 군화, 각반. 모서리가 곧은 상체.
  box(-5.4,9,4.3,13.8,shade);box(1.1,9,4.3,13.8,shade);box(-4.8,10,2.9,12.3,cloth);box(1.7,10,2.9,12.3,cloth);
  for(const x of [-3.6,3.6]){box(x-1.7,16.5,3.4,5.3,winter?'#a99f80':'#71816a');line(x,17,x,21,hi,.55);box(x-2.1,21,5,2.7,'#273c32');}
  box(-7,-12,14,23,edge);box(-6.2,-11.5,12.4,22,cloth);box(-5.7,-10.8,2.2,20,hi);box(4.4,-10.8,1.1,20,shade);
  box(-6.5,9,13,1.4,shade);line(0,-10,0,9,shade,.55);for(const y of [-6,-1,4])box(.5,y,.65,.65,'#d4cfaa');
  if(winter){for(let y=-8;y<9;y+=3)line(-5.2,y,5.2,y,'#958c70',.45);box(-6,-12,12,3,'#8a826b');}
  if(rok||type==='airborne'||recon){for(const [x,y] of [[-4,-7],[2,-5],[-3,0],[2,4]]){poly([[x,y],[x+2,y-1],[x+2.5,y+2],[x-.5,y+2]],'#687a50',false);line(x,y,x+2,y+1,'#a8a17b',.6);}}
  box(-5,-6,4,4.3,shade);box(1,-6,4,4.3,shade);box(-4.6,-5.6,3.2,3.5,cloth);box(1.4,-5.6,3.2,3.5,cloth);
  for(const x of [-4.5,4.5])line(x,-11,x*.65,8,'#c5bd94',1.4);box(-6,5,12,2,'#6b6246');box(-6,7,3,4.5,'#a89b72');box(3,7,3,4.5,'#a89b72');
  // 어깨·팔꿈치·손을 연결해 좌우 각각 한 팔씩만 그린다.
  poly([[-7,-10],[-10,0],[-7.7,2],[-4.5,-8]],cloth);poly([[-10,0],[-7.7,2],[-4.2,7],[-2,5]],cloth);
  poly([[7,-10],[10,0],[7.7,2],[4.5,-8]],cloth);poly([[10,0],[7.7,2],[5.5,7],[7.7,8]],cloth);
  line(-8,-7,-9,-1,hi,.9);line(8,-7,9,-1,hi,.9);
  box(-2,-16,4,4.5,skin);poly([[-4,-11],[0,-7],[4,-11]],'#b8bf9c');poly([[-3,-10],[0,-8],[3,-10],[0,-6]],shade);
  // 열린 얼굴과 눈·코·입. 헬멧 아래 얼굴이 가려지지 않게 한다.
  poly([[-4.4,-24],[-4.6,-18],[-3,-13.5],[0,-12],[3,-13.5],[4.6,-18],[4.4,-24]],skin);poly([[2.7,-23],[4.2,-23],[4,-18],[2,-14],[0,-13]],'#a18d69',false);
  line(-3,-20,-1.2,-20,'#3b4437',.65);line(1.2,-20,3,-20,'#3b4437',.65);line(.1,-19,.6,-17.4,'#9e8966',.65);line(-1.6,-15.5,1.6,-15.5,'#655e45',.6);
  if(winter){box(-5.2,-29,10.4,5,'#c7bd9a');box(-5.5,-25,2,7,'#aca17f');box(3.5,-25,2,7,'#aca17f');box(-4.6,-28.4,9.2,1.3,'#e1d7b7');insignia(0,-26);}
  else if(vc||cap==='field'||(north&&era==='korea')){box(-5.8,-28,11.6,4.7,cloth);box(-5.8,-27.5,11.6,1,hi);box(-6,-23.8,12,1.2,shade);insignia(0,-25.5);}
  else if(type==='airborne'){oval(0,-25.5,5.5,3.2,'#86634f');box(-5,-24,10,1.3,'#473e32');insignia(-2,-25);}
  else if(north){oval(0,-26,5.7,3.6,'#899679');line(-6.5,-23.4,6.5,-23.4,hi,1.5);line(-4,-27.8,3,-27.8,'#c2c8a3',.7);}
  else{oval(0,-25,5.6,4.4,olive);box(-5.7,-24,11.4,1.5,shade);line(-4,-28,2,-28,hi,.8);if(rok)line(-4,-27,3,-23,shade,.65);}
  if(sailor&&!north){box(-4.8,-9,3,12,'#bc9259');box(1.8,-9,3,12,'#bc9259');line(-4,-4,4,-4,'#ead3a0',.7);}
  if(rok){box(-7,-8,2.5,3,type==='rok_tiger'?'#c79c5b':type==='rok_whitehorse'?'#e1dfbd':'#6fa3ac');}
  else insignia(-5.6,-8);
  // 소총을 몸 앞에서 대각선으로 잡는다. 총구와 개머리판을 분리한다.
  if(weapon==='rifle'||weapon==='mg'||weapon==='smg'){
   const ak=north;line(-5,16,7,-14,wood,2.5);line(5,-10,12,-27,metal,1.9);line(11.5,-25.5,15,-33,'#b9c3a8',.85);poly([[-6.2,16],[-3.5,17],[-1,9],[-3,8]],wood);
   line(-1,5,6,-12,ak?wood:metal,2.4);box(-2,1,2.2,4,metal);if(ak)line(-.5,3,1,7,metal,1.4);
   if(weapon==='mg'){box(-3,2,4.5,4,'#9b8d54');line(7,-15,5,-19,metal,.8);line(7,-15,10,-17,metal,.8);}
   if(weapon==='smg'){oval(-.5,2,2.5,2.5,metal);oval(-.5,2,1.5,1.5,'#74806a');line(6,-13,8,-18,metal,2.5);}
  }else if(weapon==='rpg'||weapon==='bazooka'){
   line(-3,12,9,-19,'#536b4b',4);line(-3.8,10,8.2,-19,hi,.6);if(weapon==='rpg')poly([[7,-16],[11,-27],[12,-18],[10,-13]],'#a6ad78');else{line(7,-19,11,-18,'#b2bb99',1.6);line(-5,12,-1,13,metal,1.6);}
  }else if(weapon==='tool'){line(-4,15,7,-21,wood,1.8);poly([[5,-19],[9,-18],[11,-23],[9,-27],[6,-26]],'#9ba99b');box(-5,7,4,7,'#8c7855');}
  else if(weapon==='medic'){box(-5,4,10,10,'#d7d0ae');cross(0,9,3);cross(-5,-7,1.8);}
  else if(weapon==='shell'){line(0,8,4,-3,'#c9b780',3);poly([[2.5,-3],[5.5,-2],[5.5,-6],[4,-8]],'#6f8059');}
  else if(weapon==='radio'){box(4,1,6,11,'#56664b');line(8,1,10,-23,'#b4bfa4',.6);box(5,3,3,2,'#a7b591');line(-1,-3,6,3,metal,.8);}
  // 무기 위의 두 손: 손·팔이 추가로 생기지 않는다.
  oval(-3.2,5.5,1.8,2.1,skin);oval(6.7,6,1.8,2.1,skin);
  ctx.restore();
 }
 function wheel(x,y,r=4){oval(x,y,r,r,'#263a31');oval(x,y,r*.65,r*.65,'#7e8d72');oval(x,y,1,1,'#bec4a0');}
 function track(){poly([[-23,12],[13,12],[23,6],[24,15],[14,23],[-23,23],[-28,18]],'#263c32');for(let x=-20;x<16;x+=7)wheel(x,18,3.6);for(let x=-24;x<17;x+=3)line(x,22,x+1,22,'#bac09b',.7);}
 function hull(){poly([[-25,2],[12,2],[24,-5],[28,7],[16,15],[-26,15],[-29,9]],olive);poly([[-25,2],[-14,-7],[21,-7],[24,-5],[12,2]],hi);poly([[12,2],[24,-5],[28,7],[16,15]],'#647855');line(-25,3,11,3,'#d0cfaa',.8);}
 function cannon(x,y,endX=27,endY=-24,w=3){line(x,y,endX,endY,olive,w);line(x-.7,y-1,endX-.7,endY-1,hi,.7);line(endX-1,endY+1,endX+2,endY-1,metal,w+1);}
 function cargo(x,y,w=12,h=9){box(x,y,w,h,'#a79460');line(x,y+2,x+w,y+2,'#d2bd88',.7);line(x+2,y,x+2,y+h,'#6e6d49',.6);line(x+w-2,y,x+w-2,y+h,'#6e6d49',.6);}
 oval(0,23,29,5,'#071b1844');
 if(category==='infantry'){
  const weapon=medic?'medic':engineer?'tool':at?(era==='vietnam'&&north?'rpg':'bazooka'):supply?'shell':type==='cp_assault'?'smg':type==='us_aircav'||type==='kr_legacy_special'?'mg':'rifle';
  if(medic){person(-12,0,.83,'medic');person(13,4,.72,'medic');poly([[-5,11],[6,11],[12,18],[1,18]],'#c2b68b');line(-6,12,2,20,wood,1);line(5,10,13,18,wood,1);}
  else{person(-10,-1,1,weapon,recon?'field':'normal');person(14,5,.76,recon?'radio':at||supply?'shell':weapon==='mg'?'rifle':weapon,recon?'field':'normal');if(engineer||supply)cargo(-2,13,10,7);}
 }else if(category==='artillery'){
  const mortar=type.includes('mortar'),aa=type.includes('bofors')||type==='aa_gun';person(-23,3,.55,'shell');person(23,6,.5,'shell');
  if(mortar){oval(0,20,10,3,metal);poly([[-9,19],[0,15],[10,19],[2,22]],'#718568');line(-7,19,3,0,hi,1.7);line(8,19,3,0,hi,1.7);line(0,18,8,-13,olive,4);oval(8,-13,2,1.3,'#bbc3a4');oval(8,-13,1.2,.7,edge);}
  else{wheel(-11,16,6);wheel(9,13,5.5);line(-5,12,-16,23,olive,2.5);line(5,11,19,21,olive,2.5);poly([[-12,-2],[10,-2],[13,12],[-12,14]],olive);line(-10,-1,8,-1,hi,1);box(-3,3,8,9,shade);cannon(0,4,aa?12:29,aa?-27:-17,aa?2.6:4);if(aa){oval(-1,9,7,3,'#71805a');line(-18,19,19,19,olive,2);box(5,6,6,5,'#a49b6b');}}
  cargo(-12,21,8,5);
 }else if(category==='tank'){
  if(type==='ox_cart'){
   poly([[-19,6],[2,6],[11,13],[-11,13]],'#b29a68');poly([[-19,6],[-11,13],[-11,22],[-19,15]],'#7d6a46');poly([[-11,13],[11,13],[11,21],[-11,21]],wood);wheel(-12,21,5);wheel(11,20,4);for(let y=15;y<21;y+=2)line(-10,y,10,y,'#ceb883',.7);cargo(-13,1,16,10);line(8,13,23,7,wood,1.5);line(6,17,24,10,wood,1.5);oval(22,4,9,4.8,'#aa9169');oval(29,0,3,4,'#96815f');for(const x of [17,23,27])line(x,6,x,15,'#7a6749',1.7);line(29,-3,26,-7,'#d0c39e',1.2);line(30,-3,33,-7,'#d0c39e',1.2);line(19,0,25,0,wood,1.2);
  }else if(type==='us_supply_truck'||type==='kr_un_jeep'||type==='kp_motorcycle'){
   const jeep=type==='kr_un_jeep',bike=type==='kp_motorcycle';
   if(bike){wheel(-15,19,5);wheel(10,16,5);line(-15,18,10,15,metal,2);poly([[-17,8],[-7,4],[6,7],[10,14],[-6,15]],olive);wheel(23,20,4);poly([[8,10],[23,8],[27,15],[23,19],[10,19]],hi);person(0,6,.55,'rifle');line(9,6,14,2,metal,1.5);}
   else{for(const x of jeep?[-17,16]:[-19,2,19])wheel(x,19,jeep?5:5.5);poly([[-25,1],[12,1],[27,8],[23,18],[-25,18]],olive);poly([[-25,1],[-14,-5],[24,-5],[27,8],[12,8]],hi);box(11,-8,12,12,olive);poly([[11,-8],[18,-13],[29,-8],[23,-2],[11,-2]],hi);poly([[24,-2],[29,-8],[29,6],[24,9]],'#526c57');box(13,-6,8,5,'#56818a');line(17,-6,17,-1,'#c1c9b1',.7);line(26,8,26,15,metal,1.4);oval(25,9,1.2,1.3,'#e0d6aa');if(jeep){box(-19,2,17,6,'#435f49');person(-8,-1,.42,'rifle');oval(-22,12,4,4,metal);}else{poly([[-25,-6],[5,-6],[11,0],[11,11],[-25,11]],'#9ca17c');poly([[-25,-6],[-18,-12],[10,-12],[5,-6]],'#b9bc94');for(let x=-19;x<10;x+=7)line(x,-6,x,10,'#727d5b',.9);}}
  }else{
   const apc=type==='apc',su=type==='kp_su76',m8=type==='kr_legacy_armor',aa=['nva_vintage_aa','zsu57','m42a1','aa_vehicle','shilka','m163'].includes(type),is=type==='kp_is1',sherman=type==='kr_un_sherman',t34=type==='kp_t34';
   if(m8){for(const x of [-19,-3,15])wheel(x,18,5);hull();}else{track();hull();}
   if(apc){poly([[-22,-10],[12,-10],[19,-4],[13,7],[-23,7]],'#a1ac84');poly([[-22,-10],[-12,-15],[22,-15],[12,-10]],hi);poly([[12,-10],[22,-15],[25,-3],[13,7]],olive);oval(-1,-10,5,2,metal);person(0,-18,.3,'rifle');cannon(0,-11,16,-24,1.5);line(-19,0,7,0,'#c4c9a2',.8);}
   else if(su){poly([[-17,-5],[6,-5],[13,0],[7,9],[-17,9]],shade);poly([[-17,-5],[-9,-12],[14,-12],[6,-5]],hi);poly([[-15,-3],[5,-3],[8,1],[-14,5]],'#243b2e');person(-7,-8,.28,'shell');cannon(3,-4,32,-21,3);for(let x=-13;x<-5;x+=2)line(x,2,x+2,0,'#ccb77b',1);}
   else if(aa){poly([[-13,-7],[5,-7],[12,-2],[7,8],[-13,8]],shade);poly([[-13,-7],[-7,-12],[12,-12],[5,-7]],hi);oval(-1,-3,9,3,olive);person(-7,-9,.3,'shell');const twin=type==='zsu57'||type==='m42a1';cannon(0,-4,21,type==='zsu57'?-33:-27,2.7);if(twin)cannon(5,-3,26,type==='zsu57'?-32:-26,2.7);if(type==='nva_vintage_aa'){line(-20,8,-15,6,'#b2a17a',1);box(-24,12,5,3,'#89704a');line(-24,4,-17,5,'#4c4b37',1.4);line(-22,10,-19,8,'#baa17c',.7);}box(2,0,8,5,olive);}
   else{
    const tall=sherman?-15:is?-11:t34?-11:-10;
    if(t34){oval(-1,-3,15,9,olive);oval(-1,-10,11.5,3.5,hi);line(-13,-3,-8,2,hi,.8);}
    else if(is){oval(-1,-3,17,9,olive);oval(-1,-9,13,4,hi);poly([[9,-8],[18,-5],[14,1],[9,1]],'#6b7f57');}
    else{poly([[-13,tall],[5,tall],[13,-4],[7,6],[-12,6],[-16,-2]],olive);poly([[-13,tall],[-5,tall-5],[13,tall-4],[5,tall]],hi);poly([[5,tall],[13,tall-4],[17,-5],[7,6]],'#6b7f57');}
    oval(-5,tall-2,3.2,1.6,shade);oval(-5,tall-2,2.3,1.1,hi);if(m8){oval(-4,-7,7,3.5,metal);person(-6,-12,.26,'rifle');}
    box(-12,2,12,2,'#879273');cannon(8,-6,is?34:31,is?-25:sherman?-17:-21,is?4:3.3);if(t34){for(const x of [-22,-14]){box(x,5,6,6,'#6d8055');line(x,5,x+6,5,hi,.8);}}if(sherman){box(-9,-3,13,5,'#afb58c');line(-8,-3,3,-3,'#d7d7af',.8);}if(is){poly([[13,-4],[19,-7],[21,-1],[16,3]],hi);}
    insignia(-6,-2);
   }
   // 용접선·해치·측면 공구와 후방 엔진 덮개.
   for(const x of [-24,-18,10])line(x,10,x+2,9,'#c2b797',.7);
   for(const x of [-18,-15,-12])line(x,-1,x+3,-2,'#697b57',.7);
   line(-23,8,-11,8,'#354e3b',1);line(-23,7.5,-11,7.5,'#a9af86',.5);
   for(const x of [-20,-8,8])oval(x,13,.65,.65,'#b9bc98');
  }
 }else if(category==='air'){
  const heli=['uh1c','ah1g','cobra','hind'].includes(type),bomber=['b52','il28'].includes(type);
  if(heli){const huey=type==='uh1c';line(-9,4,-29,-6,olive,3);poly([[-29,-6],[-31,-14],[-25,-11],[-25,-4]],hi);line(-34,-7,-25,-10,metal,1);line(-31,-13,-28,-2,metal,.8);poly([[-12,-6],[6,-10],[18,-3],[20,5],[11,10],[-10,7]],olive);poly([[6,-10],[18,-3],[19,1],[8,-1]],'#75a0a2');line(13,-6,12,0,'#d5d8bc',.7);if(huey){box(-9,-4,12,9,shade);box(-7,-3,4,7,'#839377');box(-1,-3,3,7,'#839377');}line(-12,13,16,13,metal,1.7);line(-7,6,-7,13,metal,1.3);line(11,7,11,13,metal,1.3);line(0,-8,0,-16,metal,2);line(-28,-19,29,-11,'#c4ccb6',1.5);line(-24,-9,24,-21,'#6f877b',1.4);box(0,6,6,4,'#8b966c');line(8,6,20,9,metal,1.6);}
   else{poly([[-30,6],[-23,1],[2,-6],[25,-11],[31,-9],[25,-5],[7,0],[-13,10],[-24,12]],north?'#b5c2b8':'#a8b098');poly(bomber?[[-10,1],[-11,-23],[-4,-25],[5,-2],[0,1]]:[[-10,1],[-3,-18],[4,-18],[5,-2],[0,1]],olive);poly(bomber?[[-6,4],[15,21],[6,24],[-18,7]]:[[-6,4],[8,16],[0,18],[-18,7]],hi);poly([[-24,3],[-26,-9],[-22,-11],[-18,2]],olive);poly([[-23,8],[-29,15],[-22,15],[-14,8]],olive);poly([[16,-8],[23,-11],[26,-10],[21,-6]],'#4b727b');line(-25,5,25,-8,'#d3d8c0',.65);if(bomber){for(const [x,y] of [[-5,-10],[0,-12],[-3,11],[3,13]]){line(x,y,x+8,y-2,metal,2.8);line(x,y-1,x+7,y-3,'#c0c8b0',.6);}}else{line(-7,9,2,7,metal,2);line(-1,-9,6,-11,metal,2);}insignia(-3,10);}
 }else if(category==='naval'){
  const big=type==='river_battleship';
  poly([[-31,9],[10,9],[32,-1],[25,12],[9,21],[-25,21]],'#465f5e');poly([[-31,9],[-23,0],[24,0],[32,-1],[10,9]],'#a8b0a0');line(-28,10,10,10,'#cdd0bb',.8);box(-14,-8,18,12,'#839b94');poly([[-14,-8],[-7,-13],[11,-13],[4,-8]],'#c1c7b0');poly([[4,-8],[11,-13],[11,0],[4,4]],'#667e79');box(-11,-6,5,3,'#416c77');box(-3,-6,5,3,'#416c77');line(-2,-9,-2,-26,metal,1.3);line(-10,-21,7,-21,hi,.8);oval(16,0,5,2.5,olive);cannon(18,-1,29,-10,big?2.5:1.5);person(-20,-2,.26,'rifle');line(-25,23,10,23,'#b5d1c8',1);line(-29,20,-19,24,'#789c97',.8);
  if(big){oval(-21,4,4.5,2,olive);line(-22,3,-31,-3,metal,1.6);line(-20,2,-29,-4,metal,1.6);box(-11,-18,9,4,'#8fa79f');line(-9,-16,-2,-16,hi,.7);person(7,-2,.24,'rifle');}
 }
 ctx.restore();return true;
 function lightColor(){return hi;}
}
function drawKoreanUnitModel(ctx,cx,cy,s,facing,type){
 if(typeof campaignId!=='undefined'&&campaignId!=='korean_war')return drawKoreanUnitModelTopdown(ctx,cx,cy,s,facing,type);
 const artillery=['kr_mortar','cp_mortar','kr_howitzer','kr_un_howitzer','kp_su76'].includes(type),vehicle=['kr_un_jeep','kp_motorcycle','kr_legacy_armor','kp_t34','kp_is1','kr_un_sherman','kr_un_pershing'].includes(type);
 return drawCampaignIllustratedUnit(ctx,cx,cy,s,facing,type,artillery&&type!=='kp_su76'?'artillery':vehicle||type==='kp_su76'?'tank':'infantry',type.startsWith('kr_')?'nationalist':'people','korea');
}
// 이전 위쪽 시점은 호환용으로 보존한다.
function drawKoreanUnitModelTopdown(ctx,cx,cy,s,facing,type){
 const winter=type.startsWith('cp_'),north=type.startsWith('kp_')||winter,us=type.startsWith('kr_un_');
 const cloth=winter?'#aba18a':north?'#8b8764':us?'#788361':'#667b58',hi=winter?'#dfd1af':north?'#bbb38a':'#afbb89',shade='#354331',steel='#354446',wood='#886044';
 const angle=({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0;
 if(['kr_un_jeep','kp_motorcycle'].includes(type)){
  ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);drawKoreanUnitModelLegacy(ctx,0,0,s,'up',type);
  ctx.scale(s/22,s/22);ctx.strokeStyle='#d0c7a1';ctx.lineWidth=.6;
  for(const x of [-10,10]){ctx.beginPath();ctx.moveTo(x,-11);ctx.lineTo(x,15);ctx.stroke();}
  ctx.fillStyle='#ab9870';ctx.fillRect(type==='kr_un_jeep'?5:11,9,4,6);ctx.strokeStyle='#4e5037';ctx.strokeRect(type==='kr_un_jeep'?5:11,9,4,6);
  ctx.restore();return;
 }
 ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);ctx.scale(s/25,s/25);
 function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
 function line(x,y,a,b,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();}
 function oval(x,y,a,b,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();}
 function poly(p,c){ctx.fillStyle=c;ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.strokeStyle='#26342b';ctx.lineWidth=.7;ctx.stroke();}
 function star(x,y,c){const p=[];for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?1.2:3;p.push([x+Math.cos(a)*r,y+Math.sin(a)*r]);}poly(p,c);}
 function man(x,y,weapon='rifle',pose=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(pose);oval(1,5,7,11,'#0005');
  // 전진 자세: 직사각형 몸통, 굽힌 양팔, 보폭이 다른 두 다리.
  const coat=winter?'#aaa087':us?'#748064':north?'#93866a':'#5f7657',edge=winter?'#706b57':'#354334';
  line(-2.6,5,-4.3,11,edge,4);line(-4.3,10,-4.8,15,coat,3.2);box(-6.6,14,4.4,3,'#262b25');
  line(2.6,5,4.1,8,edge,4);line(4.1,8,5.1,12,coat,3.2);box(3.8,11,4.3,3,'#262b25');
  box(-5.8,-5,11.6,13,edge);box(-5,-5,10,12,coat);box(-4.5,-4,2,10,hi);box(3.6,-4,1.2,11,edge);
  line(0,-4,0,7,'#4c5340',.6);box(-5,6,10,1.5,'#4c4430');
  if(winter){for(let yy=-3;yy<6;yy+=2)line(-4,yy,4,yy,'#7d765f',.5);for(let xx=-2;xx<=2;xx+=2)line(xx,-4,xx,5,'#c2b498',.4);}
  // 소형 배낭 대신 국가별 배낭·모포·탄입대의 구성을 분리한다.
  if(north){box(-4,-1,8,6,'#726c4a');oval(0,5,5.3,1.7,'#a69974');line(-3,4,-3,6,edge,.8);line(3,4,3,6,edge,.8);}
  else{box(-4,-2,8,8,'#4d5e43');box(-3.4,-1.4,6.8,5.7,us?'#a19c76':'#8d936c');line(-3,-1,3,-1,'#c5bb91',.7);box(-2,2,4,2,'#787d58');}
  for(const xx of [-4.3,4.3])line(xx,-4,xx,6,'#bca77a',.9);
  box(-6,3,2.5,3.6,'#9b875d');box(4,3,2.5,3.6,'#9b875d');oval(-6,6,1.7,2.5,'#49583e');
  // 양팔은 무기를 받치는 앞쪽으로 굽히고, 손은 각각 한 개만 그린다.
  line(-5.4,-3,-7.2,-6,edge,3.8);line(-7.2,-6,1,-10,coat,3);
  line(5.4,-3,7.3,-6,edge,3.8);line(7.3,-6,6.8,-10,coat,3);
  const skin=winter?'#756e57':'#c5a47d';oval(1,-10,1.5,1.6,skin);oval(6.8,-10,1.5,1.6,skin);
  oval(0,-6,3,3,'#a18a67');
  if(winter){box(-4.8,-12,9.6,7,coat);oval(0,-11,4.8,3.2,'#d4c5a4');box(-5,-9,2.3,4,'#817b61');box(2.7,-9,2.3,4,'#817b61');line(-3,-12,3,-12,'#eee0be',.6);}
  else if(north){oval(0,-10,4.5,3.5,coat);box(-4,-8,8,1.6,edge);line(-3,-11,2,-12,hi,.8);}
  else{oval(0,-10,5.2,4.7,'#2e4033');oval(-.4,-10.7,4.5,3.7,coat);oval(-1.7,-12,2.1,1.1,'#a1af84');line(-4.7,-8,4.7,-8,'#899975',.8);if(!us)line(-3,-13,3,-8,'#354e3b',.5);}
  if(weapon==='bazooka'){line(7,7,7,-19,'#405b40',4);line(6,5,6,-18,'#adbb91',.7);oval(7,-19,2.6,1.5,'#bcc3a5');oval(7,-19,1.5,.9,'#17281e');box(3,-7,3,3,steel);}
  else if(weapon==='medic'){box(5,-1,5,7,'#d0c7a0');box(6,0,3,3,'#f0e8ca');line(6.5,1.5,8.5,1.5,'#a94f43',.8);line(7.5,.5,7.5,2.5,'#a94f43',.8);}
  else if(weapon==='engineer'){line(7,8,7,-16,wood,1.7);poly([[5,-16],[9,-16],[9,-20],[7,-22],[5,-20]],'#9ca596');box(-8,2,4,6,'#7e7253');}
  else if(weapon==='shell'){line(7,1,7,-9,'#b9ac74',2.2);oval(7,-10,1.4,2,'#455b43');}
  else {line(7,6,7,-9,wood,2.8);line(7,-8,7,-19,steel,1.8);line(6.4,-7,6.4,-16,'#aab4a8',.55);box(5,-8,4,2,steel);if(weapon==='smg'){oval(7,-3,2.8,2.7,steel);oval(7,-3,1.5,1.5,'#6e7b6f');}else if(north)line(7,-19,7,-23,'#bcc2b3',.7);}
  ctx.restore();
 }
 const gun=['kr_mortar','cp_mortar','kr_howitzer','kr_un_howitzer'].includes(type),tank=['kp_t34','kp_su76','kp_is1','kr_un_sherman','kr_un_pershing','kr_legacy_armor'].includes(type);
 if(gun){
  const mortar=type.endsWith('mortar');man(-17,7,'shell',-.12);man(17,7,'shell',.12);
  if(mortar){oval(0,13,7,4,shade);oval(0,12,5.5,2.5,'#7d8c70');line(-7,11,-2,-4,hi,1.8);line(7,11,2,-4,hi,1.8);line(-4,1,4,1,steel,1.2);line(0,12,0,-17,shade,5);line(-.8,10,-.8,-16,hi,1);oval(0,-17,2.8,1.7,'#bbc4ae');oval(0,-17,1.7,1,'#18271f');box(4,-6,3,3,'#939c84');}
  else{for(const x of [-11,11]){box(x-3,-5,6,13,'#26302a');line(x-1,-4,x-1,6,'#8c9680',1);line(x+1,-4,x+1,6,'#4e5b48',1);}line(-5,2,-14,21,cloth,3);line(5,2,14,21,cloth,3);poly([[-11,-9],[11,-9],[10,2],[3,3],[3,6],[-3,6],[-3,3],[-10,2]],cloth);line(-10,-8,10,-8,hi,1);box(-4,-5,8,12,shade);line(0,1,0,-29,cloth,5);line(-1,0,-1,-27,hi,1);oval(0,-29,2.5,1.2,steel);oval(6,4,3,3,'#a6af91');line(6,2,6,6,shade,.7);line(4,4,8,4,shade,.7);}
  box(-12,17,7,5,'#8b7950');for(let x=-11;x<-5;x+=2)line(x,18,x,21,'#d2b77d',1);box(5,17,7,5,'#6a7450');
 }else if(tank){
  const m8=type==='kr_legacy_armor',su=type==='kp_su76',t34=type==='kp_t34',is=type==='kp_is1',sherman=type==='kr_un_sherman',w=su?10:m8?11:is?16:sherman?14:t34?13:15,L=m8?24:su?25:is?26:sherman?22:t34?25:26;
  oval(2,4,w+6,L+3,'#0005');
  if(m8){for(const x of [-15,15])for(const y of [-15,1,16]){box(x-3,y-5,6,10,'#202923');line(x-1,y-4,x-1,y+4,'#78806b',1);}}
  else for(const side of [-1,1]){box(side*(w+2)-3,-L,6,L*2,'#242e27');for(let y=-L;y<L;y+=2.7){line(side*(w+2)-2.6,y,side*(w+2)+2.6,y,'#929483',.8);}for(let y=-L+4;y<L-2;y+=6)oval(side*(w+2),y,2.3,2.3,'#56634b');}
  poly([[-w+4,-L],[w-4,-L],[w,-L+7],[w,L-4],[w-4,L],[-w+4,L],[-w,L-4],[-w,-L+7]],cloth);
  poly([[-w+4,-L+1],[w-4,-L+1],[w-1,-L+9],[-w+1,-L+9]],hi);line(-w+1,-L+10,w-1,-L+10,shade,1);
  for(const x of [-w+1,w-1]){line(x,-L+6,x,L-3,hi,1);box(x-2,10,4,8,'#59694a');line(x,11,x,17,'#a7ae80',.6);}
  box(-8,L-10,16,7,shade);for(let y=L-9;y<L-4;y+=1.5)line(-7,y,7,y,'#9da486',.6);
  // 상부 엔진 데크와 차종별 외부 장비.
  for(const x of [-w+3,w-3])for(const y of [-L+10,3,L-4])oval(x,y,.6,.6,'#d0c8a3');
  if(t34){for(const x of [-w+2,w-2]){box(x-1.7,9,3.4,12,'#43523a');line(x-.8,10,x-.8,20,'#9f9f71',.8);line(x-2,12,x+2,12,shade,1);line(x-2,18,x+2,18,shade,1);}line(-9,20,9,20,'#827655',2);}
  if(is){poly([[-w+1,-L+9],[0,-L+2],[w-1,-L+9],[w-1,-L+15],[-w+1,-L+15]],'#7e8055');box(-8,L-14,16,4,'#293a2e');for(let x=-7;x<8;x+=2)line(x,L-13,x,L-11,'#9a9b72',.6);}
  if(sherman){for(const x of [-w+1,w-1]){box(x-2,-10,4,20,'#737c51');line(x,-9,x,9,'#bac294',1);}box(-8,15,16,5,'#847955');line(-7,17,7,17,'#c4b88c',1);}
  if(!north&&!m8&&!sherman){box(-9,13,18,9,'#2f4234');for(let x=-8;x<9;x+=2)line(x,14,x,20,'#8c9e73',.6);box(-12,7,5,6,'#a2976d');line(-11,8,-8,11,shade,.7);}
  oval(-5,-L+12,2.4,2,'#43523c');oval(5,-L+12,2.4,2,'#43523c');
  if(su){box(-9,-4,18,22,shade);box(-7,-2,14,18,'#202f26');line(-10,-5,-10,17,hi,2);line(10,-5,10,17,hi,2);line(-10,17,10,17,hi,2);box(2,4,5,7,'#6e7750');oval(4,5,2.7,2.5,'#99946b');for(let y=4;y<14;y+=3)box(-7,y,4,1.5,'#c7ae70');box(-7,-7,14,7,cloth);line(-7,-6,7,-6,hi,1);}
  else{oval(0,-1,m8?9:12,m8?10:13,shade);if(t34||is)oval(-.7,-2,is?11:10.5,is?12:11,cloth);else poly([[-10,-9],[-5,-14],[6,-13],[11,-7],[10,8],[5,12],[-7,10],[-11,3]],cloth);line(-8,-8,-8,3,hi,1.2);oval(4,2,3.5,3.6,shade);oval(4,1,2.7,2.8,hi);line(2,1,6,1,shade,.7);box(-8,7,6,3,'#596448');if(m8){oval(0,1,6,7,'#233629');oval(2,4,2.5,2.5,cloth);}if(sherman){box(-11,-13,22,6,'#9ca978');line(-10,-13,10,-13,'#d2d4a5',1.4);}line(7,5,7,-10,steel,1.4);box(5,-2,3,3,steel);star(-3,1,us||m8?'#e3e4c8':'#b8684c');}
  // 主砲を最後に描いて砲塔や車体に隠れないようにする。
  const end=m8?-30:sherman?-31:is?-40:su?-36:-38;box(-3,-10,6,6,shade);line(0,-8,0,end,cloth,m8?2.8:4.5);line(-.8,-11,-.8,end+1,hi,.8);box(m8?-1.7:-2.5,end-1,m8?3.4:5,3,steel);line(-w+2,17,-w-1,-9,'#b8bba0',.6);
  if(is||(!north&&!m8&&!sherman)){box(-3,end-1,6,4,steel);line(-2,end,2,end,'#adbaa5',.8);}
  // 얇은 용접선과 도장 벗겨짐을 가장자리에만 배치한다.
  for(const side of [-1,1])for(const y of [-12,7,18])line(side*(w-1),y,side*(w-2),y+1,'#d0c4a0',.6);
 }else if(type==='kr_medic'||type==='kp_engineer'){
  const med=type==='kr_medic';man(-14,4,med?'medic':'engineer');man(14,5,med?'medic':'engineer');
  if(med){box(-5,-15,10,31,'#beb58d');line(-7,-18,-7,19,wood,1.8);line(7,-18,7,19,wood,1.8);box(-4,-5,8,10,'#eee5c9');line(-2.5,0,2.5,0,'#a84e43',2);line(0,-2.5,0,2.5,'#a84e43',2);}
  else{for(const x of [-6,6])line(x,-17,x,18,steel,1.7);for(let y=-14;y<18;y+=4)line(-6,y,6,y,'#bea56b',2);box(-4,8,8,8,'#847452');line(-3,10,3,10,hi,.7);}
 }else{
  const at=['kr_at','kr_un_bazooka','cp_captured_at'].includes(type),smg=type==='cp_assault',recon=type==='kr_recon';
  const special=type==='kr_legacy_special';
  if(recon){man(-9,5,'rifle',-.25);man(11,-6,'rifle',.18);}
  else if(smg){man(-12,9,'smg',-.32);man(12,4,'smg',.3);man(0,-12,'smg',-.06);}
  else{man(-12,7,at?'bazooka':'rifle',-.12);man(12,special?0:8,at?'shell':'rifle',special?.25:.12);if(!at)man(0,special?-13:-11,'rifle');}
  if(recon){box(8,3,7,8,'#5c6346');line(13,4,13,-10,hi,.7);oval(-2,-18,2,2,steel);oval(2,-18,2,2,steel);}
  if(type==='kr_legacy_special'){box(-5,13,10,5,'#6c7450');line(3,14,3,-5,steel,2.2);oval(3,2,3,2,steel);}
 }
 ctx.restore();
}
// Ancillary legacy vehicle geometry retained for the jeep and sidecar chassis.
function drawKoreanUnitModelLegacy(ctx,cx,cy,s,facing,type){
 ctx.save();ctx.translate(cx,cy);ctx.scale(s/22,s/22);if(facing==='down')ctx.rotate(Math.PI);
 const south=type.startsWith('kr_'),base=south?'#65795b':'#7d815b',light=south?'#a4b48b':'#bab894',dark='#29362c';
 const un=type.startsWith('kr_un_');
 function poly(points,color){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.8;ctx.stroke();}
 function ellipse(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
 function line(x,y,xx,yy,color,w=1){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();}
 function soldier(x,y,at=false){
  ctx.save();ctx.translate(x,y);ellipse(1,4,6,10,'#0005');
  line(-2,3,-4,11,'#293128',3);line(2,3,5,9,'#293128',3);
  poly([[-5,-3],[5,-3],[4,6],[-4,6]],base);ctx.fillStyle='#a49165';ctx.fillRect(-4,0,8,1.6);ctx.fillRect(-4,2,2,3);ctx.fillRect(2,2,2,3);
  line(-4,-1,-7,-4,base,3);line(4,-1,7,-5,base,3);
  line(6,3,6,-16,at?'#6c7350':'#483529',at?4:2.7);line(6,-13,6,-20,'#2b302b',at?3:1.4);
  ellipse(0,-4,3.7,4.1,'#c9aa83');ellipse(0,-6,5,4,south?'#485e46':'#90926b');
  line(-3,-7,3,-7,light,.7);if(!south){ctx.fillStyle='#c86b51';ctx.fillRect(-.8,-7,1.6,1.6);}
  ctx.restore();
 }
 ellipse(1,4,21,21,'#0004');
 if(type==='kr_un_jeep'){
  for(const x of [-13,13])for(const y of [-12,13]){ctx.fillStyle='#202b23';ctx.fillRect(x-3,y-5,6,10);line(x,y-4,x,y+4,'#6d7863',1);}
  const olive=ctx.createLinearGradient(-11,0,11,0);olive.addColorStop(0,'#42583e');olive.addColorStop(.45,'#a0af7b');olive.addColorStop(1,'#63764d');
  poly([[-10,-23],[10,-23],[12,-15],[12,21],[-12,21],[-12,-15]],olive);
  ctx.fillStyle='#384b35';ctx.fillRect(-8,-23,16,4);for(let x=-6;x<=6;x+=3)line(x,-22,x,-19,'#b6c49b',1);
  ellipse(-9,-20,2,2,'#dfd7a7');ellipse(9,-20,2,2,'#dfd7a7');line(-13,-24,13,-24,'#68785a',2);
  ctx.fillStyle='#7c9463';ctx.fillRect(-9,-18,18,10);ctx.fillStyle='#e0e4ce';ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.fillText('★',0,-10);
  poly([[-10,-5],[10,-5],[10,17],[-10,17]],'#354933');line(-10,-5,10,-5,'#d0dac0',2);
  ctx.fillStyle='#afcfca66';ctx.fillRect(-9,-10,18,5);line(-10,-11,10,-11,'#45593f',1.5);line(0,-10,0,-5,'#849d77',1);
  for(const x of [-5,5]){ctx.fillStyle='#797a52';ctx.fillRect(x-3,-1,6,8);ellipse(x,2,3.1,3.5,'#c4a27a');ellipse(x,.5,3.6,2.6,'#4a6446');}
  ellipse(-5,-3,3,2.2,'#27372b');line(-7,-3,-3,-3,'#a2af8b',.6);
  ctx.fillStyle='#59714b';ctx.fillRect(-7,10,14,6);ctx.fillStyle='#a0ae7f';ctx.fillRect(3,10,4,5);line(5,11,5,14,'#344b35',.8);
  line(9,15,12,-12,'#adba9c',.9);ellipse(0,20,5.7,4,'#252f26');ellipse(0,20,3.5,2.5,'#798664');
  line(0,9,0,-17,'#2c3931',2.1);line(-2,7,2,7,'#5a6652',2);ctx.fillStyle='#847d4a';ctx.fillRect(-4,5,3,4);
  ctx.restore();return;
 }
 if(type.startsWith('cp_')){
  const assault=type==='cp_assault',mortar=type==='cp_mortar',bazooka=type==='cp_captured_at';
  const wool=assault?'#8b8e6a':'#a6a283',seam='#666d50',trim='#d4ceb0',metal='#374543';
  function winterSoldier(x,y,pose,weapon){
   ctx.save();ctx.translate(x,y);ctx.scale(.82,.82);ctx.rotate(pose);
   ellipse(1,7,8,13,'#17221e66');
   // 각반과 두꺼운 바지, 가죽 군화.
   line(-3,5,-5,14,seam,5);line(3,5,5,14,seam,5);
   line(-5,10,-5,15,'#b8b299',3);line(5,10,5,15,'#b8b299',3);
   for(const yy of [11,13,15]){line(-7,yy,-3,yy,'#7a8069',.6);line(3,yy,7,yy,'#7a8069',.6);}
   ellipse(-5,17,3,2.7,'#2b322b');ellipse(5,17,3,2.7,'#2b322b');line(-7,16,-4,16,'#747865',.6);
   // 이불 배낭과 끈, 솜옷에 입체 음영과 누빔 봉제.
   poly([[-7,-3],[-3,-5],[5,-4],[7,4],[5,8],[-6,8]],'#6c7657');
   ellipse(0,7,7,2.4,'#7b8160');line(-5,7,5,7,'#b5b393',.9);
   const coat=ctx.createLinearGradient(-6,0,6,0);coat.addColorStop(0,seam);coat.addColorStop(.4,trim);coat.addColorStop(.65,wool);coat.addColorStop(1,seam);
   poly([[-6,-5],[5,-5],[7,5],[4,10],[-5,9],[-7,3]],coat);
   for(const yy of [-2,1,4,7])line(-5,yy,5,yy,seam,.55);
   for(const xx of [-3,0,3])line(xx,-4,xx,8,'#d1c9a155',.55);
   line(0,-4,0,8,seam,.8);for(const yy of [-1,2,5])ellipse(.7,yy,.55,.55,'#3e473b');
   line(-4,-5,-3,6,'#595f44',1.3);line(4,-5,3,6,'#595f44',1.3);
   line(-6,4,6,4,'#514d35',2);for(const xx of [-4,-1,2]){poly([[xx,4],[xx+2.4,4],[xx+2.4,8],[xx,8]],'#b6a478');line(xx+.4,5,xx+2,5,'#ded0a2',.5);}
   ellipse(-7,7,2.1,3,'#58644d');line(-7,5,-6,3,'#b4ba96',.8);
   // 厚실한 목도리와 귀덮개 솜모자, 얼굴과 코·그림자.
   ellipse(0,-6,4.1,4.6,'#c2a180');ellipse(1,-5,2.8,3.4,'#d8b997');line(-2,-6,2,-6,'#635742',.65);line(0,-5,.7,-4,'#ae8968',.7);
   poly([[-5,-11],[-3,-13],[3,-13],[5,-10],[5,-4],[3,-3],[2,-8],[-2,-8],[-3,-3],[-5,-4]],wool);
   ellipse(0,-11,4.8,2.4,trim);line(-4,-10,4,-10,seam,.7);line(-4,-6,-3,-4,trim,.8);line(4,-6,3,-4,trim,.8);
   ctx.fillStyle='#ba5140';ctx.font='bold 3px sans-serif';ctx.textAlign='center';ctx.fillText('★',0,-9);
   poly([[-4,-3],[4,-3],[3,0],[-3,0]],'#78795d');line(-3,-2,3,-2,trim,.7);
   // 장갑과 무기: 소총은 목제 개머리판·총검, 돌격대는 드럼 탄창.
   line(-5,-1,-8,-4,wool,4);line(5,-1,8,-5,wool,4);ellipse(-8,-4,2,2,'#666d54');ellipse(8,-5,2,2,'#666d54');
   if(weapon==='rifle'){
    poly([[6,7],[9,7],[9,-5],[7,-7],[6,-5]],'#70543b');line(8,-4,8,-18,metal,2.3);line(7.3,-3,7.3,-14,'#bac2b0',.6);
    line(8,-18,8,-23,'#cbd1c0',.9);line(6,-14,10,-14,metal,.8);line(6,5,5,-10,'#a68c63',.7);
   }else if(weapon==='smg'){
    line(8,5,8,-13,metal,2.7);poly([[6,6],[9,6],[10,1],[7,0]],'#79583e');ellipse(8,-2,3.5,3.1,'#24302e');ellipse(8,-2,2.4,2,'#59645c');
    line(7,-10,7,-16,'#a5b5a9',.7);line(6,-12,10,-12,metal,1.5);
   }else if(weapon==='bazooka'){
    line(8,8,8,-21,'#34483c',5);line(6.7,6,6.7,-20,'#a8b294',.9);
    ellipse(8,-21,3.3,1.8,'#aeb9a1');ellipse(8,-21,2.2,1.2,'#15241d');
    ellipse(8,8,3.5,1.8,'#7a8c71');line(7,-3,4,-1,'#26382c',2);line(7,-10,3,-10,'#526951',1.5);
    poly([[4,-12],[6,-12],[6,-7],[4,-7]],'#9cab8c');line(10,-8,12,-8,'#b7c3aa',.7);
   }else{line(7,6,8,-4,'#887147',2);ellipse(8,-5,1.6,3.1,'#8f9980');}
   line(-5,8,-2,7,trim,.8);ctx.restore();
  }
  if(bazooka){
   winterSoldier(-11,3,-.08,'bazooka');winterSoldier(13,8,.1,'shell');
   poly([[-8,13],[1,13],[2,20],[-8,20]],'#776e4b');line(-7,14,0,14,'#b5ad82',.8);
   for(const x of [-5,-1]){line(x,15,x,19,'#b7b88a',2);ellipse(x,14.8,1.2,1.7,'#627453');}
   poly([[8,10],[14,10],[15,18],[9,18]],'#78815d');line(10,11,12,17,'#b4bba0',.9);
  }else if(mortar){
   winterSoldier(-16,5,-.15,'shell');winterSoldier(16,8,.15,'shell');
   // 独립한 포판, 조절 나사, 양각대와 탄약 상자.
   ellipse(0,14,9,5,'#293b35');ellipse(0,13,7,3.6,'#657565');line(-7,14,7,14,'#a6b3a1',1);
   line(-8,12,-3,-1,'#889a84',2);line(8,12,3,-1,'#889a84',2);line(-5,4,5,4,'#b6c3ac',1);
   const tube=ctx.createLinearGradient(-3,0,3,0);tube.addColorStop(0,'#24372f');tube.addColorStop(.4,'#8a9a80');tube.addColorStop(1,'#425947');
   line(0,12,0,-17,tube,5);ellipse(0,-17,3,2.1,'#b3beb0');ellipse(0,-17,1.9,1.3,'#15231e');
   ellipse(4,-1,2,2,'#556652');line(4,-3,4,1,'#a9b798',.8);line(2,-7,6,-7,'#a6b69f',1);line(5,-7,5,-3,'#6f826d',1);
   poly([[-10,14],[-3,14],[-3,21],[-10,21]],'#766d47');for(let xx=-9;xx<-3;xx+=2){line(xx,15,xx,19,'#c2b379',1.3);ellipse(xx,14.7,.8,1.4,'#788577');}
   ctx.fillStyle='#b4b896';ctx.fillRect(5,16,8,5);line(6,17,12,17,'#676e51',.7);line(8,16,8,21,'#727c60',.9);
  }else if(assault){
   winterSoldier(-13,8,-.22,'smg');winterSoldier(13,8,.22,'smg');winterSoldier(0,-8,0,'smg');
   poly([[-5,12],[4,12],[5,18],[-4,18]],'#6b7050');line(-3,13,3,13,'#c1b991',.7);
   for(let xx=-2;xx<=2;xx+=2){line(xx,14,xx,17,'#403e2a',1.2);ellipse(xx,13.8,.8,.7,'#c8b995');}
  }else{
   winterSoldier(-13,8,-.12,'rifle');winterSoldier(13,8,.12,'rifle');winterSoldier(0,-8,0,'rifle');
  }
  ctx.restore();return;
 }
 if(type==='kp_engineer'){
  soldier(-12,6);soldier(12,5);poly([[-5,-12],[5,-12],[5,16],[-5,16]],'#877552');
  for(let y=-9;y<17;y+=4)line(-5,y,5,y,'#c4b381',1);line(-8,-14,-8,18,'#585f4a',2);line(8,-14,8,18,'#585f4a',2);
  ctx.fillStyle='#b7b796';ctx.fillRect(-18,6,7,5);ctx.fillStyle='#394639';ctx.fillRect(-16,7,3,2);
  line(13,-9,18,4,'#c4a66e',2);line(15,-11,21,-8,'#707c6a',3);ctx.restore();return;
 }
 if(type==='kr_medic'){
  soldier(-14,4);soldier(14,4);poly([[-6,-14],[6,-14],[6,15],[-6,15]],'#adab84');line(-8,-18,-8,19,'#806745',2);line(8,-18,8,19,'#806745',2);ctx.fillStyle='#e1dfc5';ctx.fillRect(-5,-3,10,9);ctx.fillStyle='#af5146';ctx.fillRect(-3,0,6,2);ctx.fillRect(-1,-2,2,6);ctx.restore();return;
 }
 if(type==='kr_legacy_armor'){
  // M8 Greyhound: six wheels, sloping hull, open round turret and 37mm gun.
  ellipse(0,3,19,24,'#0004');
  for(const x of [-15,15])for(const y of [-14,3,16]){
   poly([[x-3,y-5],[x+3,y-5],[x+3,y+5],[x-3,y+5]],'#202b23');
   line(x-2,y-3,x+2,y-3,'#5b6954',.8);line(x-2,y+3,x+2,y+3,'#5b6954',.8);
  }
  poly([[-7,-24],[7,-24],[13,-14],[14,15],[10,23],[-10,23],[-14,15],[-13,-14]],'#72865c');
  poly([[-7,-23],[7,-23],[12,-13],[-12,-13]],'#a1b080');
  poly([[-13,-11],[-9,-6],[-9,16],[-13,17]],'#506e46');
  poly([[13,-11],[9,-6],[9,16],[13,17]],'#899e6c');
  line(-11,-8,11,-8,'#b9c39a',1);poly([[-7,-10],[-1,-10],[-1,-6],[-7,-6]],'#304938');poly([[2,-10],[8,-10],[8,-6],[2,-6]],'#304938');
  for(let y=14;y<=20;y+=2)line(-7,y,7,y,'#374f37',1);
  ellipse(0,3,9,10,'#b0b68a');ellipse(0,3,7,8,'#344b36');
  poly([[-7,0],[-4,-5],[4,-5],[8,0],[7,10],[-6,11]],'#82996a');
  ellipse(0,3,4.8,5.5,'#283d2e');ellipse(2,6,2.5,2.5,'#9aab7b');
  line(0,-3,0,-24,'#455e42',3.2);line(-.8,-4,-.8,-23,'#bcc4a5',.7);
  line(6,7,8,-7,'#263b2d',1.8);line(6,-5,10,-5,'#9cab89',1);line(-10,13,-12,24,'#b4bfa0',.7);
  for(const x of [-11,11])ellipse(x,-17,1.7,1.7,'#d3ce9d');
  poly([[0,14],[1,17],[4,17],[2,19],[3,22],[0,20],[-3,22],[-2,19],[-4,17],[-1,17]],'#d3d9bb');
  ctx.restore();return;
 }
 if(type==='kr_legacy_armor'){
  // 92식 구형 장갑차 콘셉트: 3축 바퀴·긴 보닛·작은 포탑, 황적색 도장.
  const ochre='#c58a42',pale='#edc177',rust='#a95032',edge='#713b29';
  for(const x of [-14,14])for(const y of [-13,6,16]){ctx.fillStyle='#1c211c';ctx.fillRect(x-3,y-4,6,8);line(x,y-3,x,y+3,'#8c7660',1);}
  poly([[-9,-22],[9,-22],[11,-10],[13,-5],[13,21],[-13,21],[-13,-5],[-11,-10]],ochre);
  poly([[-9,-21],[9,-21],[10,-10],[-10,-10]],pale);
  poly([[-12,-6],[12,-6],[10,1],[-10,1]],rust);
  poly([[-12,2],[-4,4],[-2,13],[-12,18]],rust);
  poly([[7,8],[12,5],[12,20],[4,20]],rust);
  line(0,-20,0,-11,'#b47a3b',1);line(-8,-20,8,-20,edge,1.3);
  ctx.fillStyle='#30372d';ctx.fillRect(-8,-5,6,3);ctx.fillRect(2,-5,6,3);
  ellipse(0,7,8,7,edge);poly([[-6,2],[4,1],[7,5],[6,12],[-5,13],[-7,8]],ochre);
  poly([[-5,3],[0,2],[0,7],[-6,8]],pale);ellipse(2,8,2.3,2.3,rust);
  line(0,3,0,-14,'#342e26',2.3);line(-1,2,-1,-10,'#acb09a',.6);
  for(const x of [-11,11]){ellipse(x,-12,1.7,1.7,'#ead29b');line(x,-10,x,18,edge,.7);}
  for(const y of [-17,-14,-11])line(4,y,8,y,edge,.6);
  for(const x of [-10,10])for(const y of [-3,3,15,19])ellipse(x,y,.7,.7,'#f0c987');
  line(-9,18,8,18,pale,1);ctx.restore();return;
 }
 if(type==='kr_legacy_special'||type==='kr_recon'){
  soldier(-12,6);soldier(0,-6);soldier(12,7);
  if(type==='kr_legacy_special'){poly([[-5,2],[5,2],[5,8],[-5,8]],'#414733');line(5,7,5,-17,'#34372c',3);line(-2,9,4,5,'#a79764',2);}
  else{ctx.fillStyle='#484e37';ctx.fillRect(11,7,7,8);line(16,7,16,-8,'#adbc9a',1);ellipse(0,-11,3,2,'#202b23');ellipse(5,-11,3,2,'#202b23');}
  ctx.restore();return;
 }
 if(type==='kr_rifle'||type==='kr_at'||type==='kp_rifle'||type==='kr_un_rifle'||type==='kr_un_bazooka'){
  soldier(-12,6,type==='kr_at'||type==='kr_un_bazooka');soldier(0,-6);soldier(12,7);
  if(un){ctx.fillStyle='#e8e6cd';ctx.font='bold 7px sans-serif';ctx.textAlign='center';ctx.fillText('US',0,17);}ctx.restore();return;
 }
 if(type==='kp_motorcycle'){
  for(const x of [-8,11]){ellipse(x,-12,3,5,'#171c1a');ellipse(x,13,3,5,'#171c1a');line(x,-15,x,16,'#9da18b',1);}
  line(-8,-10,-8,13,dark,4);poly([[-13,-7],[-3,-7],[-4,8],[-12,8]],base);ellipse(-8,-4,4,5,light);
  poly([[2,-10],[15,-10],[17,8],[13,13],[2,11]],base);ctx.fillStyle='#252b23';ctx.fillRect(4,-7,9,12);ellipse(8,-4,4,3,'#989971');
  line(-8,-12,-15,-9,'#c2c6b4',2);line(-8,-12,-1,-9,'#c2c6b4',2);line(2,-1,-4,2,dark,2);line(2,10,-5,10,dark,2);
  poly([[-12,-1],[-4,-1],[-4,6],[-12,6]],'#858768');ellipse(-8,-4,4,3,'#9a9c76');line(9,-6,9,-21,'#222e26',2);line(5,-12,13,-12,'#8b9479',2);
  ctx.restore();return;
 }
 if(type==='kr_mortar'||type==='kr_howitzer'||type==='kr_un_howitzer'){
  const mortar=type==='kr_mortar';
  soldier(-17,7);soldier(16,8);
  if(mortar){ellipse(0,9,7,5,'#3f4939');line(-6,9,0,-5,light,2);line(6,9,0,-5,light,2);line(0,9,0,-13,base,5);ellipse(0,-13,2.6,2.6,'#171c18');}
  else{for(const x of [-10,10]){ctx.fillStyle='#222920';ctx.fillRect(x-3,-3,6,12);line(x,-2,x,8,light,1);}line(-6,1,-14,19,base,3);line(6,1,14,19,base,3);poly([[-12,-8],[12,-8],[10,2],[-10,2]],base);line(0,0,0,-23,light,5);line(0,-19,0,-27,dark,3);ctx.fillStyle='#a1ac86';ctx.fillRect(-3,-10,6,8);}
  ctx.restore();return;
 }
 const jumbo=type==='kr_un_sherman';
 const heavy=type==='kp_is1'||type==='kr_un_pershing',sp=type==='kp_su76',w=sp?10:jumbo?15:heavy?15:13,len=jumbo?18:heavy?21:19;
 for(const sign of [-1,1]){
  ctx.fillStyle='#19201a';ctx.fillRect(sign*(w+2)-3,-len,6,len*2);
  for(let y=-len;y<len;y+=3){line(sign*(w+2)-2.5,y,sign*(w+2)+2.5,y,'#6e7266',1);}
  for(let y=-len+4;y<len-2;y+=6)ellipse(sign*(w+2),y,2.6,2.6,base);
 }
 const hull=ctx.createLinearGradient(-w,0,w,0);hull.addColorStop(0,'#414e38');hull.addColorStop(.4,light);hull.addColorStop(1,base);
 poly([[-w,-len+5],[-w+4,-len],[w-4,-len],[w,-len+5],[w,len],[-w,len]],hull);
 if(jumbo){
  poly([[-14,-12],[14,-12],[12,-4],[-12,-4]],'#a3ad7d');line(-13,-11,13,-11,'#d5d8a8',2);
  for(const sign of [-1,1]){ctx.fillStyle='#7c8a5b';ctx.fillRect(sign*14-2,-7,4,23);line(sign*14,-6,sign*14,15,'#b7c190',1);}
 }
 ctx.fillStyle='#28372c';ctx.fillRect(-w+3,len-8,w*2-6,6);for(let x=-w+4;x<w-3;x+=2)line(x,len-7,x,len-3,light,.7);
 if(sp){
  poly([[-10,-3],[10,-3],[10,16],[-10,16]],'#313a2b');poly([[-11,-5],[11,-5],[11,2],[-11,2]],base);
  line(-9,0,-9,15,light,2);line(9,0,9,15,light,2);line(-9,15,9,15,light,2);
  ctx.fillStyle='#9d8b59';for(let y=5;y<14;y+=3)ctx.fillRect(-7,y,4,1.5);ellipse(5,9,3,3,'#a2a080');line(1,2,1,-24,base,5);line(1,-20,1,-29,dark,3);
 }else{
  ellipse(0,-2,heavy?11:10,heavy?13:11,'#384530');
  if(jumbo){
   ellipse(0,-2,12,12,'#4e6041');ellipse(-1,-3,11,11,'#7c8c5b');line(-8,-9,-9,3,'#b3c18a',1.5);
   poly([[-10,-13],[10,-13],[10,-7],[-10,-7]],'#b1bc86');line(-9,-13,9,-13,'#d8dcad',1.5);
  }
  else if(un){poly([[-10,-8],[-5,-13],[6,-12],[11,-5],[10,8],[-7,10],[-11,3]],base);poly([[-9,-7],[-4,-12],[0,-10],[-6,1]],light);ctx.fillStyle='#48583d';ctx.fillRect(-7,8,15,4);}
  else ellipse(-1,-3,heavy?10:9,heavy?12:10,base);
  line(-7,-9,-5,3,light,1);ellipse(3,0,3.5,3.5,dark);ellipse(3,-.5,2.8,2.8,light);
  line(0,-8,0,jumbo?-24:heavy?-33:-30,jumbo?'#82935c':base,5);line(-1,-13,-1,jumbo?-22:heavy?-30:-27,light,1);line(0,jumbo?-22:heavy?-30:-27,0,jumbo?-27:heavy?-37:-34,dark,3);
  for(const sign of [-1,1]){ctx.fillStyle='#505d42';ctx.fillRect(sign*(w-2)-2,10,4,7);line(sign*(w-2),10,sign*(w-2),16,light,.7);}
  ctx.fillStyle=un?'#e8e6cd':'#b56c51';ctx.font='bold 7px sans-serif';ctx.textAlign='center';ctx.fillText('★',-3,4);
 }
 ctx.restore();
}

