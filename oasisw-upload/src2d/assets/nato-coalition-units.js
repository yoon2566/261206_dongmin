// 냉전 연합군 편성: 본부전·방어전·멀티플레이의 NATO 전용.
// 능력치는 역사적 성능 수치가 아닌 게임 밸런스 값이다.
const NATO_COALITION_UNITS = {
 nato_de_rifle:{name:'서독 연방군 소총분대',country:'west_germany',category:'infantry',cost:90,hp:125,atk:55,move:3,range:2,minRange:1,visSize:16,sym:'DE',atkNote:'일반 보병 · G3 소총·분대 기관총',description:'서독 일반 보병. 가격과 체력의 균형이 좋아 전차 호위와 거점 확보에 쓰기 좋습니다. 특수전 보너스는 없습니다.'},
 nato_de_m48:{name:'서독 M48A2 패튼',country:'west_germany',category:'tank',cost:235,hp:270,atk:105,move:3,range:2,minRange:1,visSize:23,sym:'M48',model:'m48',atkNote:'저렴한 방어 전차 · 높은 체력',description:'둥근 주조 포탑을 갖춘 서독 운용 M48 계열 전차. 비교적 저렴한 가격으로 접근로를 막는 역할을 맡습니다.'},
 nato_de_leopard1:{name:'서독 레오파르트 1',country:'west_germany',category:'tank',cost:280,hp:245,atk:125,move:5,range:2,minRange:1,visSize:23,sym:'LEO1',model:'leopard1',atkNote:'기동 주력전차 · 이동5 · 장갑보다 속도',description:'냉전 서독의 레오파르트 1. 게임에서는 기동력을 살려 측면으로 돌아가고 포병·보급선을 압박하는 전차입니다.'},
 nato_de_leopard2:{name:'서독 레오파르트 2A4',country:'west_germany',category:'tank',cost:410,hp:380,atk:160,move:4,range:3,minRange:1,visSize:26,sym:'LEO2',model:'leopard2',atkNote:'후기 냉전 주력전차 · 사거리3 · 고가',description:'각진 포탑과 긴 주포를 갖춘 레오파르트 2A4. 높은 가격 대신 화력·체력·기동력이 균형 잡힌 주력 전차입니다.'},
 nato_fr_special:{name:'프랑스 제1해병공수연대 특수전조',country:'france',category:'infantry',cost:185,hp:145,atk:85,move:4,range:2,minRange:1,visSize:16,sym:'RPIMa',atkNote:'특수전 보병 · 숲 추가 방어 +12',description:'프랑스 제1해병공수연대(1er RPIMa)를 모티브로 한 특수전 보병. 숲에서 추가 방어 +12를 받아 우회로와 숲속 접근로를 지키는 데 유리합니다.'},
 nato_fr_amx13:{name:'프랑스 AMX-13',country:'france',category:'tank',cost:145,hp:145,atk:75,move:5,range:2,minRange:1,visSize:20,sym:'AMX13',model:'amx13',atkNote:'경전차 · 이동5 · 낮은 체력',description:'작은 차체와 요동 포탑 형태를 살린 프랑스 경전차. 싸고 빠르지만 체력이 낮아 주력 전차와 정면으로 싸우기 어렵습니다.'},
 nato_fr_amx30:{name:'프랑스 AMX-30B',country:'france',category:'tank',cost:260,hp:225,atk:125,move:4,range:2,minRange:1,visSize:23,sym:'AMX30',model:'amx30',atkNote:'기동 화력 전차 · 얇은 장갑',description:'프랑스 냉전 기갑 전력을 모티브로 한 기동 전차. 같은 가격대에서 화력과 이동을 확보하는 대신 체력을 낮게 설정했습니다.'},
 nato_fr_amx30b2:{name:'프랑스 AMX-30B2',country:'france',category:'tank',cost:340,hp:290,atk:145,move:4,range:3,minRange:1,visSize:24,sym:'AMX B2',model:'amx30b2',atkNote:'개량 화력 전차 · 사거리3',description:'AMX-30의 개량형. 확대 모델에 조준 장치·추가 수납함을 표현했습니다. 게임에서는 사거리와 화력이 늘지만 중장갑 전차보다 체력이 낮습니다.'},
 nato_uk_sas:{name:'영국 SAS 특수전조',country:'uk',category:'infantry',cost:180,hp:135,atk:80,move:5,range:2,minRange:1,visSize:16,sym:'SAS',atkNote:'특수전 정찰 · 지형 이동비용1 · 정찰 탐지',description:'영국 SAS를 모티브로 한 특수전 정찰 보병. 통과 가능한 지형의 이동비용이 1이며 기존 정찰 탐지·정찰 행동을 사용할 수 있습니다. 체력이 낮아 정면전보다 탐색과 우회에 적합합니다.'},
 nato_uk_centurion:{name:'영국 센추리온',country:'uk',category:'tank',cost:225,hp:260,atk:100,move:3,range:2,minRange:1,visSize:23,sym:'CENT',model:'centurion',atkNote:'초기 냉전 전차 · 균형형',description:'영국 초기 냉전 전차를 모티브로 한 편성. 중간 가격대의 체력과 화력으로 보병과 함께 전선을 유지합니다.'},
 nato_uk_chieftain:{name:'영국 치프틴',country:'uk',category:'tank',cost:330,hp:365,atk:145,move:2,range:3,minRange:1,visSize:25,sym:'CHIEF',model:'chieftain',atkNote:'방어 주력전차 · 높은 체력 · 이동2',description:'낮고 길쭉한 포탑, 긴 주포를 갖춘 영국 전차. 게임에서는 높은 체력과 사거리로 길목을 지키며, 낮은 이동력 때문에 배치 위치가 중요합니다.'},
 nato_uk_challenger:{name:'영국 챌린저 1',country:'uk',category:'tank',cost:430,hp:420,atk:160,move:3,range:3,minRange:1,visSize:27,sym:'CHAL1',model:'challenger',atkNote:'후기 냉전 중장갑 전차 · 고체력·고가',description:'큰 차체와 각진 포탑을 표현한 영국 후기 냉전 전차. 가장 비싸지만 체력이 높아 최전선에서 공격을 받아내는 역할을 맡습니다.'}
};
Object.assign(UNITS,NATO_COALITION_UNITS);
for(const [type,data] of Object.entries(NATO_COALITION_UNITS)){
 FACTION_UNIT_NAMES.nato[type]=data.name;
 if(typeof getUnitPassiveTraits==='function')data.atkNote+=' · '+getUnitPassiveTraits(type).join(' · ');
 const planned=COALITION_EXPANSION_CANDIDATES.find(item=>item.id===type);
 if(planned)Object.assign(planned,{name:data.name,status:'available'});
 else COALITION_EXPANSION_CANDIDATES.push({id:type,country:data.country,coalition:'nato',name:data.name,category:data.category,role:data.atkNote,status:'available'});
}
function isNatoCoalitionMode(){return ['headquarters','defense','multiplayer'].includes(gameMode);}
const coalitionUnitAvailability=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,faction){
 return NATO_COALITION_UNITS[type]?isNatoCoalitionMode()&&faction==='nato':coalitionUnitAvailability(type,faction);
};
// 구매 함수 자체도 제한: 숨겨진 버튼이나 콘솔 호출로 다른 진영이 살 수 없다.
const coalitionBuyUnit=buyUnit;
buyUnit=function(type){if(NATO_COALITION_UNITS[type]&&!isUnitTypeAvailableToFaction(type,playerFaction))return;return coalitionBuyUnit(type);};
const coalitionRecon=isReconUnit;
isReconUnit=function(unit){return unit?.type==='nato_uk_sas'||coalitionRecon(unit);};
const coalitionDefense=getTileDefenseBonus;
getTileDefenseBonus=function(unit,x,y){
 const defense=coalitionDefense(unit,x,y);
 return defense+(unit?.type==='nato_fr_special'&&map[y]?.[x]&&getTerrainDefinition(map[y][x].terrain).name.includes('숲')?12:0);
};
const coalitionLightArmor=isLightArmoredTarget;
isLightArmoredTarget=function(unit){return unit?.type==='nato_fr_amx13'||coalitionLightArmor(unit);};
// 기존 병과와 섞어서 생산. 신규 부대만 계속 사거나 무료로 증원하지 않는다.
const coalitionAIProduction=chooseAIProduction;
chooseAIProduction=function(){
 if(!isNatoCoalitionMode()||getFactionKeyForOwner('enemy')!=='nato')return coalitionAIProduction();
 const force=getEnemyUnits().filter(u=>u.category!=='structure'),additions=force.filter(u=>NATO_COALITION_UNITS[u.type]);
 if(additions.length>=Math.max(1,Math.ceil((force.length-additions.length)/2)))return coalitionAIProduction();
 const types=Object.keys(NATO_COALITION_UNITS),start=turnNum%types.length;
 const candidate=[...types.slice(start),...types.slice(0,start)].find(type=>gold.enemy>=getUnitPurchaseCost(type,'enemy')&&!additions.some(u=>u.type===type));
 return candidate||coalitionAIProduction();
};
const coalitionBuyPanel=document.querySelector('.buy-section');
if(coalitionBuyPanel)for(const [type,data] of Object.entries(NATO_COALITION_UNITS)){
 const button=document.createElement('button');button.type='button';button.className='buy-btn nato-only';button.dataset.unitType=type;button.style.display='none';
 const title=document.createElement('span'),name=document.createElement('span'),tag=document.createElement('span'),cost=document.createElement('span');
 name.className='unit-name';name.textContent=data.name;tag.className='tag';tag.textContent=data.atkNote.split(' · ')[0];cost.className='cost';cost.textContent=data.cost+'G';title.appendChild(name);title.appendChild(tag);button.appendChild(title);button.appendChild(cost);
 button.addEventListener('click',()=>buyUnit(type));
 (coalitionBuyPanel.querySelector('.buy-category[data-category="'+data.category+'"]')||coalitionBuyPanel).appendChild(button);
}
organizePurchaseButtons();

// 체력 바와 선택 표시는 기존 drawUnit 공통 처리로 유지한다.
function drawNatoCoalitionUnit(ctx,cx,cy,size,facing,type){
 const def=NATO_COALITION_UNITS[type],model=def.model,country=def.country;
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);if(facing==='down')ctx.rotate(Math.PI);
 const colors=country==='west_germany'?['#52694d','#91a583','#293c31']:country==='uk'?['#62694a','#a9ac81','#353c2c']:['#677452','#abb98b','#344332'];
 const [olive,light,dark]=colors;
 const line=(x,y,xx,yy,color,width=1)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();};
 const oval=(x,y,rx,ry,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
 const shape=(points,color)=>{ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.65;ctx.stroke();};
 function flag(x,y){if(country==='usa'){rect(x,y,5,3,'#e4dfc8');for(let i=0;i<3;i++)rect(x,y+i,5,.5,'#b4524a');rect(x,y,2,1.7,'#34577c');}else if(country==='west_germany'){rect(x,y,5,1,'#1b211f');rect(x,y+1,5,1,'#a83e35');rect(x,y+2,5,1,'#d8b15b');}else if(country==='france'){rect(x,y,1.7,3,'#45678a');rect(x+1.7,y,1.7,3,'#dfdfc7');rect(x+3.4,y,1.7,3,'#b4524a');}else{rect(x,y,5,3,'#2d4e73');line(x,y,x+5,y+3,'#dddfd0',.7);line(x+5,y,x,y+3,'#dddfd0',.7);rect(x+2,y,.9,3,'#b55651');rect(x,y+1,5,.9,'#b55651');}}
 oval(1,5,23,22,'#0005');
 if(def.category==='tank'){
  const small=model==='amx13',boxy=['leopard2','challenger'].includes(model),long=['chieftain','challenger'].includes(model),w=small?11:boxy?17:15,l=small?19:long?23:21;
  for(const x of [-w,w]){rect(x-3.7,-l,7.4,l*2,'#1b2623');for(let y=-l+1;y<l;y+=3.6){rect(x-3,y,6,1.4,'#7e8979');line(x-3,y+.7,x+3,y+.7,'#a2aa8d',.45);}for(let y=-l+5;y<l;y+=7)oval(x,y,2.7,2.7,'#53624e');}
  const hull=ctx.createLinearGradient(-w,-l,w,l);hull.addColorStop(0,light);hull.addColorStop(.4,olive);hull.addColorStop(1,dark);
  shape([[-w+2,-l+4],[-w+6,-l],[w-6,-l],[w-2,-l+4],[w-2,l],[-w+2,l]],hull);
  rect(-w+3,l-11,(w-3)*2,9,dark);for(let y=l-10;y<l-2;y+=1.8)line(-w+4,y,w-4,y,'#8b967b',.6);
  for(const x of [-w+2,w-3]){rect(x,-l+4,2,l*2-6,olive);line(x,-l+5,x,l-2,light,.65);}
  // 국가와 차종에 따라 포탑 실루엣을 다르게 표현한다.
  if(boxy){shape([[-12,-11],[10,-11],[13,-5],[13,9],[-12,9]],hull);shape([[-12,-11],[-3,-11],[-4,4],[-12,7]],light);rect(-10,9,19,4,dark);for(const x of [-9,-5,-1,3,7])line(x,9,x,13,'#86967a',.6);}
  else if(small){shape([[-7,-8],[7,-8],[9,3],[6,11],[-6,11],[-9,3]],olive);shape([[-6,-11],[6,-11],[7,1],[-7,1]],light);line(-7,0,7,0,dark,1.4);rect(-6,9,12,4,dark);}
  else if(['m48','amx30','amx30b2'].includes(model)){oval(0,-1,11.5,12,olive);oval(-2,-3,9,10,light);shape([[0,-12],[9,-8],[11,3],[6,10],[0,10]],olive);}
  else{shape([[-11,7],[-12,-3],[-6,-12],[4,-14],[11,-6],[10,8],[2,12]],hull);shape([[-11,-3],[-6,-12],[-1,-11],[-3,5]],light);}
  rect(-3,-15,6,9,dark);line(0,-9,0,-33,olive,small?3:4.7);line(-.8,-14,-.8,-31,light,.8);line(0,-30,0,-35,dark,small?2:3.3);
  if(['chieftain','challenger'].includes(model)){rect(-2,-24,4,5,'#87947a');line(-1,-31,-1,-15,light,.65);}
  if(model==='amx13'){rect(-3,-36,6,2,dark);line(-3,-35,3,-35,light,.5);}
  oval(5,1,3.4,3.4,dark);oval(5,.6,2.5,2.5,light);line(5,-1.5,5,2,olive,.8);oval(-5,3,2.5,2.5,dark);oval(-5,2.6,1.8,1.8,olive);
  line(5,-1,5,-12,'#26352e',1.25);rect(4,-9,2,3,dark);line(10,6,11,20,'#b7c2ac',.6);
  for(const x of [-9,9]){rect(x-2,12,4,5,'#807a5b');line(x-1,13,x-1,16,'#bbb08a',.6);oval(x,-l+3,1.2,1.2,'#ead8a3');}
  if(['leopard1','amx30b2'].includes(model)){rect(-12,-2,3,5,dark);rect(-11.5,-1.4,2,2,'#94b5b3');}
  if(long||boxy)for(const x of [-w+2,w-6])for(let y=1;y<l-2;y+=5){rect(x,y,4,4,olive);line(x,y,x+4,y,light,.5);}
  flag(-5,14);for(const x of [-8,8])for(const y of [-15,10])oval(x,y,.55,.55,'#d6d9b4');
 }else{
  function soldier(x,y,gun){ctx.save();ctx.translate(x,y);oval(1,6,7,11,'#0006');
   line(-2,6,-4,13,dark,3);line(2,6,4,13,dark,3);rect(-5,12,3.8,2.4,'#202d27');rect(2,12,3.8,2.4,'#202d27');
   // 보병 몸통은 직사각형. 팔과 손은 좌우 한 개씩만 그린다.
   rect(-5,-4,10,12,olive);rect(-4,-3,2,8,light);rect(-4,2,3,3,'#919377');rect(1,2,3,3,'#919377');line(-5,5,5,5,dark,1.4);
   if(country!=='west_germany'){rect(-1,-3,2,5,dark);rect(-4,-1,2,1,'#c4b990');rect(2,0,2,1,'#3b5240');}
   line(-5,-2,-7,3,olive,3);line(5,-2,7,-5,olive,3);oval(-7,3,1.1,1.5,'#c9b18b');oval(7,-5,1.1,1.5,'#c9b18b');
   oval(0,-7,3.2,3.7,'#c9b18b');line(-2,-6,2,-6,'#5a573f',.6);
   if(country==='west_germany'){oval(0,-9,4.2,3.3,dark);oval(-.6,-9.5,3.5,2.8,olive);line(-4,-8,4,-8,light,.8);}
   else{oval(-.5,-10,4.3,2,country==='uk'?'#afaa86':'#6f3442');rect(-3,-9,6,.8,dark);oval(1.5,-10,.65,.65,'#ded1a2');}
   const mg=gun==='mg';line(7,5,7,mg?-20:-16,'#253b32',mg?2.8:2.2);rect(5.5,1,3,5,'#766341');line(7,-7,9,-7,dark,1.4);line(8,-7,8,-3,dark,1.4);if(mg){rect(3,-4,4,3,'#8d9670');line(7,-17,3,-13,'#384b3c',.8);}line(6.5,-11,6.5,-16,'#bbc4ac',.6);
   flag(-4,0);ctx.restore();}
  soldier(-12,6,'rifle');soldier(12,6,'mg');soldier(0,-8,'rifle');
 }
 ctx.restore();
}
