// Mission 2 starting formations. Ownership follows faction, not human selection.
(function(){
 const data={
 eu_nato_police:{name:'서독 경찰 대대',category:'infantry',cost:60,hp:105,atk:35,move:3,range:2,minRange:1,visSize:18,sym:'POL',description:'베저강 시가지의 경찰 방어대. 참호와 교차로를 지킵니다.'},
 eu_nato_citizen:{name:'시민 방위 여단',category:'infantry',cost:45,hp:95,atk:30,move:3,range:1,minRange:1,visSize:18,sym:'CIV',description:'현지 시민으로 편성한 방위 여단. 참호를 활용해 후방을 방어합니다.'},
 eu_nato_flak88:{name:'88mm Flak 대공포 진지',category:'artillery',cost:170,hp:150,atk:45,move:0,range:3,minRange:1,visSize:22,sym:'88',description:'고정식 대공포 진지. 이동할 수 없으며 지상·항공 표적을 공격합니다.',atkNote:'지상45 / 항공180 / 사거리1~3 / 고정 진지'},
 eu_ddr_rifle:{name:'동독 소총병 사단',category:'infantry',cost:80,hp:125,atk:45,move:3,range:2,minRange:1,visSize:18,sym:'DDR',description:'베저강 공세에 투입된 동독 소총병 사단.'}
 };
 Object.assign(UNITS,data);
 const active=()=>gameMode==='campaign'&&campaignId==='europe_total_war'&&campaignMission===2;
 const setup=setupExtendedCampaignForces;setupExtendedCampaignForces=function(...args){const result=setup(...args);if(!active())return result;
 const west=campaignSide==='nationalist'?'player':'enemy',east=west==='player'?'enemy':'player';
 const add=(type,owner,x,y)=>{if(!getUnitAt(x,y))spawnUnit(type,owner,x,y,{purchaseCost:0,facing:owner===west?'up':'down'});};
 for(const x of [3,4,6,7])add('eu_nato_police',west,x,12);
 for(const x of [15,16,18,19])add('eu_nato_citizen',west,x,12);
 add('eu_nato_flak88',west,11,15);
 for(const x of [3,4,6,7,15,16,18,19])if(!fieldTrenches.some(t=>t.x===x&&t.y===12))fieldTrenches.push({x,y:12,builtBy:west,weserRiverbank:true});
 for(const x of [4,7,15,18])add('eu_ddr_rifle',east,x,5);
 return result;};
 const aa=isAntiAirVehicle;isAntiAirVehicle=function(u){return u?.type==='eu_nato_flak88'||aa(u);};
 const attack=getEffectiveAtk;getEffectiveAtk=function(a,d){if(a?.type==='eu_nato_flak88'&&d?.category==='air')return attack({...a,type:'aa_gun'},d);return attack(a,d);};
 const move=getEffectiveMoveRange;getEffectiveMoveRange=function(u){return u?.type==='eu_nato_flak88'?0:move(u);};
 const draw=drawRestoredCampaignModel;drawRestoredCampaignModel=function(ctx,cx,cy,size,u){if(!data[u.type])return draw(ctx,cx,cy,size,u);ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const ellipse=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.fillStyle=c;ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
 const line=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const poly=(points,c)=>{ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();};
 function soldier(x,y,scale,kind){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 const police=kind==='police',ddr=kind==='ddr',civil=kind==='civil',ink='#24332c',cloth=police?'#365848':ddr?'#828478':civil?(x>0?'#637568':'#8a7962'):'#68715d',lit=police?'#708976':ddr?'#adae98':civil?'#b4aa8a':'#9ba384';
 const gradient=(x1,y1,x2,y2,colors)=>{const g=ctx.createLinearGradient(x1,y1,x2,y2);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;};
 const shape=(points,fill,stroke=ink,width=.5)=>{poly(points,fill);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}};
 const leg=ddr?'#73796a':police?'#3b5544':'#5b6653';
 ellipse(1,24,11,2.7,'#071b1766');
 // Individually shaped trouser legs, knee folds, heel and toe caps.
 for(const [offset,shift]of [[-5,-1],[2,1]]){shape([[offset-1,4],[offset+4,4],[offset+4+shift,14],[offset+3+shift,21],[offset-1+shift,21],[offset-1,14]],gradient(offset,0,offset+5,0,[ink,leg,lit,leg]));line(offset+1,8,offset+1+shift,18,lit,.55);line(offset,13,offset+3,14,'#344638',.65);shape([[offset-1+shift,19],[offset+4+shift,19],[offset+4+shift,23],[offset-2+shift,24],[offset-3+shift,23]],'#26342c');line(offset-1+shift,22,offset+3+shift,22,'#788274',.6);}
 // Tailored tunic and collar, shaded side panels and stitched pockets.
 shape([[-6,-11],[-3,-13],[3,-13],[7,-10],[8,5],[5,8],[-6,7],[-8,4]],gradient(-8,0,8,0,[ink,cloth,lit,cloth,ink]));
 shape([[-4,-12],[0,-8],[-3,-5],[-6,-10]],lit);shape([[3,-12],[0,-8],[2,-5],[5,-10]],cloth);line(0,-7,0,5,'#bac0a0',.5);
 for(const px of [-5,2]){shape([[px,-6],[px+3,-6],[px+3,-2],[px,-2]],cloth);line(px,-5,px+3,-5,lit,.6);ellipse(px+1.5,-4.5,.35,.35,'#c1c2a3');}
 for(const yy of [-6,-2,2])ellipse(0,yy,.45,.45,'#c2bf9b');
 // Bent sleeves, cuffs and hands hold the rifle across the body.
 for(const sign of [-1,1]){shape([[sign*6,-10],[sign*9,-7],[sign*11,0],[sign*6,5],[sign*3,2],[sign*7,-1],[sign*5,-6]],gradient(-10,0,10,0,[cloth,lit,cloth]));line(sign*9,-1,sign*6,2,lit,.65);line(sign*8,-4,sign*7,-2,'#304237',.65);ellipse(sign*5,3,2.1,1.8,'#d0b692');line(sign*5-1,3,sign*5+1,3,'#92785c',.5);}
 // Neck, ears, cheek shadow and face; all headgear is faction specific.
 rect(-2,-14,4,3,'#b49b76');ellipse(-4.6,-18,1,1.7,'#b39a74');ellipse(4.6,-18,1,1.7,'#c9b18a');
 shape([[-4,-22],[3,-22],[4.7,-18],[3.4,-14],[0,-12.7],[-3.4,-14],[-4.7,-18]],gradient(-5,0,5,0,['#9b805f','#d4bd98','#e0caa5','#b49a73']));
 line(-2.9,-18.8,-.8,-18.8,ink,.65);line(1,-18.8,2.8,-18.8,ink,.65);line(.3,-18,.9,-15.8,'#a48863',.55);line(-1,-14.6,1.8,-14.6,'#876c52',.5);
 if(police){shape([[-7,-23],[-4,-26],[1,-27],[6,-25],[7,-22],[3,-21],[-5,-21]],gradient(-6,-26,6,-21,['#182f25','#557259','#274736']));line(-5,-21.8,5,-21.8,'#101e19',1);ellipse(-3,-23,1,1.25,'#c7c29d');ellipse(-3,-23,.5,.7,'#344e3d');shape([[-4,-11],[0,-8],[3,-11],[0,-7]],'#b5bda2');shape([[0,-8],[1,-6],[1,0],[-1,-1],[-1,-6]],'#20382b');rect(-7,-10,2,1,'#c2c0a1');rect(5,-10,2,1,'#c2c0a1');}
 else if(ddr||kind==='crew'){shape([[-7,-20],[-6,-24],[-3,-26],[3,-26],[6,-24],[7,-19],[3,-18],[-5,-18]],gradient(-6,-25,7,-18,['#a4aa8c','#79836b','#4b5d48']));line(-6,-20,5,-20,'#b4bba0',.65);line(-4,-18,-3,-14,'#827658',.65);line(4,-18,3,-14,'#827658',.65);}
 else if(x>0){shape([[-6,-22],[-4,-25],[3,-25],[6,-22],[5,-20],[-6,-20]],'#5b6d55');line(-7,-20,7,-20,'#a7aa81',1);}
 else{shape([[-5,-23],[-3,-25],[4,-24],[6,-21],[-6,-21]],'#77674e');line(-6,-21,7,-21,'#b5a27b',.8);}
 // Belt, buckles, load-bearing straps, canvas pouches and canteen.
 rect(-7,5,14,2,police?'#242f28':'#655e46');rect(-1,5,2.5,2,'#b5b293');rect(-.5,5.5,1.5,1,'#555c47');
 if(!police){line(-5,-10,3,5,'#3a4837',2.2);line(-5.3,-10,2.7,5,'#b0ac87',1);for(const px of [-6,2]){shape([[px,1],[px+4,1],[px+4,8],[px,8]],'#697052');line(px+.5,2,px+3.5,2,'#b6b28d',.65);line(px+2,3,px+2,7,'#414b37',.4);}ellipse(-8,8,2,3,'#536148');line(-8,6,-8,9,'#9fa782',.5);}
 else{shape([[5,4],[8,4],[8,10],[5,9]],'#26372b');line(6,5,7,6,'#71816c',.5);}
 if(civil){rect(-9,-6,3.4,4.5,'#d3bc75');line(-8.4,-5.5,-8.4,-2,'#f0dd9f',.5);shape([[-9,7],[-4,7],[-4,13],[-10,12]],'#6f7052');line(-9,8,-5,8,'#b4af83',.6);}
 if(ddr){rect(-8,-9,2.4,.75,'#292a25');rect(-8,-8.25,2.4,.75,'#945345');rect(-8,-7.5,2.4,.75,'#bda363');}
 // Recognizable straight rifle: stock, receiver, magazine, front sight and sling.
 if(kind!=='crew'){ctx.save();ctx.translate(1,0);ctx.rotate(.38);shape([[-2,12],[1,12],[2,4],[1,1],[-2,1]],police?'#334439':'#866c4a');rect(-1.8,-11,3.6,13,'#28372e');rect(-1,-23,2,13,'#3d4b3d');rect(-.45,-29,.9,7,'#b1b7a0');rect(-1,-29,2,1,'#2b382e');rect(1,-2,2.5,5,'#28382e');line(-1,-12,-4,9,'#aaa283',.65);line(-1,-10,-1,1,'#8c9b80',.55);ctx.restore();}
 ctx.restore();}
 if(u.type==='eu_nato_flak88'){
 ellipse(0,17,27,11,'#14291f88');
 for(const [x,y]of [[-18,18],[17,18]]){rect(x,-1,3,20,'#66705b');ellipse(x+1,y,4,2,'#8a9279');}rect(-23,5,47,4,'#596651');rect(-3,-6,6,28,'#77816a');ellipse(0,8,9,5,'#45523e');ellipse(0,7,7,4,'#8a9377');
 for(const x of [-11,10]){ellipse(x,9,3,8,'#29352b');ellipse(x,9,1.7,6,'#747d63');}
 poly([[-8,4],[-5,-10],[5,-10],[8,4]],'#67765c');line(-5,-8,-3,2,'#a0ad8a',1);
 ctx.save();ctx.translate(0,-5);ctx.rotate(-.27);const steel=ctx.createLinearGradient(-4,0,4,0);steel.addColorStop(0,'#344734');steel.addColorStop(.3,'#b4bd91');steel.addColorStop(.65,'#7e8e68');steel.addColorStop(1,'#394f39');rect(-4,-22,8,26,steel);rect(-2,-23,4,25,'#9ca98a');rect(-1.6,-47,3.2,27,steel);for(let y=-19;y<1;y+=4){line(-5,y,-3,y,'#c1c7a0',.55);line(3,y,5,y,'#344b35',.6);}line(-6,-3,6,-3,'#344a35',1);line(-1,-46,-1,-23,'#c3c9a5',.6);rect(-2,-48,4,2,'#3b4a38');for(const x of [-6,4]){rect(x,-20,2,21,'#727f65');line(x,-18,x,-1,'#b3b99c',.6);}ctx.restore();
 ellipse(9,1,4,4,'#b8bf9e');ellipse(9,1,2.8,2.8,'#384833');line(5,1,13,1,'#aab692',.7);line(9,-3,9,5,'#aab692',.7);
 soldier(-19,8,.55,'crew');soldier(18,8,.57,'crew');soldier(9,20,.52,'crew');
 }else{const kind=u.type==='eu_nato_police'?'police':u.type==='eu_ddr_rifle'?'ddr':'civil';soldier(10,-1,.63,kind);soldier(-11,2,.72,kind);soldier(0,9,.92,kind);}
 ctx.restore();return true;};

 const trenches=drawFieldTrenches;drawFieldTrenches=function(ctx){trenches(ctx);if(!active())return;ctx.save();for(const t of fieldTrenches.filter(t=>t.weserRiverbank)){const x=t.x*CELL,y=t.y*CELL,k=CELL/60;ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 const soil=ctx.createLinearGradient(0,15,0,46);soil.addColorStop(0,'#9c8863');soil.addColorStop(.3,'#665037');soil.addColorStop(.7,'#30291f');soil.addColorStop(1,'#827052');ctx.fillStyle=soil;ctx.beginPath();ctx.moveTo(0,19);ctx.lineTo(18,19);ctx.lineTo(24,25);ctx.lineTo(38,25);ctx.lineTo(44,19);ctx.lineTo(60,19);ctx.lineTo(60,43);ctx.lineTo(42,43);ctx.lineTo(36,37);ctx.lineTo(24,37);ctx.lineTo(18,43);ctx.lineTo(0,43);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#251f19';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(0,30);ctx.lineTo(18,30);ctx.lineTo(25,34);ctx.lineTo(36,34);ctx.lineTo(44,30);ctx.lineTo(60,30);ctx.stroke();
 for(let i=0;i<6;i++){const bx=i*10,by=i===2||i===3?20:14;ctx.fillStyle=i%2?'#a69a70':'#8e835e';ctx.fillRect(bx+.5,by,9,5);ctx.strokeStyle='#c2b48b';ctx.lineWidth=.6;ctx.strokeRect(bx+1,by+.5,8,4);ctx.fillStyle='#736448';ctx.fillRect(bx+1,40,8,3);ctx.strokeStyle='#66563e';ctx.beginPath();ctx.moveTo(bx+4,25);ctx.lineTo(bx+4,36);ctx.stroke();}
 for(let row=0;row<2;row++)for(let n=0;n<7;n++){const bx=n*10-(row?5:0),by=11+row*4;ctx.beginPath();ctx.ellipse(bx+5,by+2,5,2.6,0,0,Math.PI*2);const bag=ctx.createLinearGradient(0,by,0,by+5);bag.addColorStop(0,'#d0c295');bag.addColorStop(.5,'#a3956e');bag.addColorStop(1,'#655c42');ctx.fillStyle=bag;ctx.fill();ctx.strokeStyle='#514b36';ctx.lineWidth=.5;ctx.stroke();ctx.beginPath();ctx.moveTo(bx+2,by+1);ctx.lineTo(bx+7,by+1);ctx.strokeStyle='#e1d2a6';ctx.stroke();}
 for(let n=0;n<12;n++){const bx=n*5;ctx.fillStyle=n%2?'#4c402d':'#8e7e5b';ctx.fillRect(bx,44+(n%3),3,1);}
 ctx.strokeStyle='#a99f7a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,7);ctx.lineTo(60,7);ctx.stroke();for(const bx of [8,29,50]){ctx.strokeStyle='#5a5946';ctx.beginPath();ctx.moveTo(bx,3);ctx.lineTo(bx,12);ctx.moveTo(bx-3,5);ctx.lineTo(bx+3,9);ctx.stroke();}ctx.restore();}ctx.restore();};
 window.weserInitialForces={data,active};
})();
