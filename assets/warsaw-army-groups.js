// Cold War skirmish additions. Stats and named formations are game abstractions.
const WARSAW_ADDED_UNITS={
 wp_su_d30:{name:'소련 D-30 122mm 곡사포대',country:'ussr',category:'artillery',cost:185,hp:85,atk:90,move:1,range:5,minRange:2,model:'d30',role:'장거리 견인포 · 사거리2~5 · 느린 이동',sym:'D30'},
 wp_pl_mech:{name:'폴란드 기계화보병',country:'poland',category:'infantry',cost:135,hp:155,atk:65,move:4,range:2,role:'기동 보병 · 거점 확보',sym:'PL'},
 wp_ro_guard:{name:'루마니아 근위대',country:'romania',category:'infantry',cost:150,hp:185,atk:65,move:3,range:2,role:'고체력 근위 보병',sym:'RO'},
 wp_hu_capital:{name:'헝가리 수도 방위대',country:'hungary',category:'infantry',cost:125,hp:155,atk:58,move:2,range:2,role:'저속 방어 보병',sym:'HU'},
 wp_su_t55:{name:'소련 T-55A',country:'ussr',category:'tank',cost:200,hp:225,atk:95,move:3,range:2,model:'t55',role:'저가 주력전차',sym:'T55'},
 wp_su_t62:{name:'소련 T-62',country:'ussr',category:'tank',cost:255,hp:270,atk:120,move:3,range:2,model:'t62',role:'중거리 화력 전차',sym:'T62'},
 wp_su_t64:{name:'소련 T-64B',country:'ussr',category:'tank',cost:355,hp:315,atk:145,move:3,range:3,model:'t64',role:'소형 차체 · 장거리 화력',sym:'T64'},
 wp_su_t72:{name:'소련 T-72A',country:'ussr',category:'tank',cost:340,hp:335,atk:135,move:4,range:2,model:'t72',role:'균형형 주력전차',sym:'T72'},
 wp_su_t80:{name:'소련 T-80B',country:'ussr',category:'tank',cost:420,hp:360,atk:155,move:5,range:3,model:'t80',role:'고가 고속 돌파전차',sym:'T80'},
 wp_ddr_t55:{name:'동독 T-55AM',country:'east_germany',category:'tank',cost:285,hp:300,atk:115,move:3,range:2,model:'t55am',role:'추가 포탑 장갑',sym:'DDR'},
 wp_pl_t72:{name:'폴란드 T-72M1',country:'poland',category:'tank',cost:325,hp:320,atk:130,move:4,range:2,model:'t72m',role:'기동·체력 균형형',sym:'PL72'},
 wp_cs_t55:{name:'체코슬로바키아 T-55AM2',country:'czechoslovakia',category:'tank',cost:310,hp:305,atk:125,move:3,range:3,model:'t55am2',role:'장갑 개량 · 장거리 지원',sym:'AM2'},
 wp_ro_tr85:{name:'루마니아 TR-85',country:'romania',category:'tank',cost:300,hp:325,atk:115,move:3,range:2,model:'tr85',role:'긴 차체 · 높은 생존력',sym:'TR85'}
};
for(const [type,d] of Object.entries(WARSAW_ADDED_UNITS)){
 UNITS[type]={...d,minRange:d.minRange||1,visSize:d.category==='tank'||d.category==='artillery'?24:17,atkNote:d.role,description:d.name+' · '+d.role+' · 냉전 본부전·방어전용 게임 편성'};
 COALITION_EXPANSION_CANDIDATES.push({id:type,country:d.country,coalition:'soviet',name:d.name,category:d.category,role:d.role,status:'available'});
}
const warsawAvailable=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,faction){return WARSAW_ADDED_UNITS[type]?['headquarters','defense','multiplayer'].includes(gameMode)&&faction==='soviet':warsawAvailable(type,faction);};
const warsawBuy=buyUnit;
buyUnit=function(type){if(WARSAW_ADDED_UNITS[type]&&!isUnitTypeAvailableToFaction(type,playerFaction))return;return warsawBuy(type);};
const warsawAI=chooseAIProduction;
chooseAIProduction=function(){
 if(!['headquarters','defense','multiplayer'].includes(gameMode)||getFactionKeyForOwner('enemy')!=='soviet')return warsawAI();
 const force=getEnemyUnits().filter(u=>u.category!=='structure'),extra=force.filter(u=>WARSAW_ADDED_UNITS[u.type]);
 if(extra.length>=Math.max(1,Math.ceil((force.length-extra.length)/2)))return warsawAI();
 const types=Object.keys(WARSAW_ADDED_UNITS),start=turnNum%types.length;
 return [...types.slice(start),...types.slice(0,start)].find(t=>gold.enemy>=getUnitPurchaseCost(t,'enemy')&&!extra.some(u=>u.type===t))||warsawAI();
};
const warsawBuyPanel=document.querySelector('.buy-section');
for(const [type,d] of Object.entries(WARSAW_ADDED_UNITS)){
 const b=document.createElement('button');b.type='button';b.className='buy-btn soviet-only';b.dataset.unitType=type;b.style.display='none';
 b.innerHTML='<span><span class="unit-name">'+d.name+'</span><span class="tag">'+d.role+'</span></span><span class="cost">'+d.cost+'G</span>';
 b.addEventListener('click',()=>buyUnit(type));(warsawBuyPanel.querySelector('.buy-category[data-category="'+d.category+'"]')||warsawBuyPanel).appendChild(b);
}
// Mixed force contains every foreign formation; national force contains the selected home country.
let purchaseArmyGroup='general',purchaseArmyFaction='';
function getPurchaseArmyGroup(type){
 const home=playerFaction==='soviet'?'ussr':'usa';
 const addition=WARSAW_ADDED_UNITS[type]||(typeof NATO_COALITION_UNITS!=='undefined'?NATO_COALITION_UNITS[type]:null);
 const country=addition?.country||UNITS[type]?.country;
 if(country)return country===home?'national':'general';
 // Shared units are reskinned for their current faction; foreign equipment stays in the mixed force.
 if(playerFaction==='nato'&&['tank_destroyer','rok_sf'].includes(type))return 'general';
 if(['polish_motor_rifle','czech_t55_command','czech_at_infantry'].includes(type))return 'general';
 const name=getUnitDisplayName(type,'player')||UNITS[type]?.name||'';
 const foreign=playerFaction==='soviet'?/폴란드|루마니아|헝가리|체코|동독|중국|중공|북한|유고|불가리아/:/서독|독일|영국|프랑스|대한민국|국군|한국|캐나다|이탈리아|벨기에|네덜란드/;
 return foreign.test(name)?'general':'national';
}
const armyTabs=document.createElement('div');armyTabs.className='buy-tabs army-tabs';armyTabs.setAttribute('role','tablist');armyTabs.setAttribute('aria-label','군대 편성');
for(const [id,label] of [['general','다목적'],['national','자국 군대']]){const b=document.createElement('button');b.type='button';b.className='buy-tab';b.textContent=label;b.dataset.army=id;b.setAttribute('role','tab');b.addEventListener('click',()=>{purchaseArmyGroup=id;selectedPurchaseCategory='infantry';updateUI();});armyTabs.appendChild(b);}
warsawBuyPanel.prepend(armyTabs);
const armyTabStyle=document.createElement('style');armyTabStyle.textContent='.army-tabs{grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:9px}.army-tabs[hidden]{display:none!important}.army-tabs .buy-tab[aria-selected=true]{background:#4c5b39;color:#f0e3ad}';document.head.appendChild(armyTabStyle);
const armyOrganize=organizePurchaseButtons;
organizePurchaseButtons=function(){
 const active=['headquarters','defense','multiplayer'].includes(gameMode)&&['nato','soviet'].includes(playerFaction);
 armyTabs.hidden=!active;
 if(purchaseArmyFaction!==playerFaction){purchaseArmyFaction=playerFaction;purchaseArmyGroup='general';}
 for(const b of warsawBuyPanel.querySelectorAll('.buy-btn'))if(UNITS[b.dataset.unitType]){
  const type=b.dataset.unitType,available=isUnitTypeAvailableToFaction(type,playerFaction);
  if(active&&type!=='dux')b.style.display=available&&getPurchaseArmyGroup(type)===purchaseArmyGroup?'':'none';
 }
 armyOrganize();
 for(const b of armyTabs.children){b.setAttribute('aria-selected',String(b.dataset.army===purchaseArmyGroup));b.style.borderColor=b.dataset.army===purchaseArmyGroup?'#b9c68f':'';}
};
// Render in the shared drawUnit branch, retaining selection, health and visibility overlays.
function drawWarsawAddedUnit(ctx,cx,cy,size,facing,type){
 const d=WARSAW_ADDED_UNITS[type],model=d.model;ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);if(facing==='down')ctx.rotate(Math.PI);
 const base=d.country==='romania'?'#78815a':d.country==='poland'?'#627c58':'#71865b',light='#b0bd8d',dark='#293e2c';
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
 const poly=(p,c)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.7;ctx.stroke();};
 function flag(x,y){const colors={bulgaria:['#dedcc5','#6d8665','#a96050'],poland:['#dddcc2','#a95d50'],romania:['#456b8b','#c8b569','#aa6050'],hungary:['#ad6656','#dad9ba','#66825c'],east_germany:['#252f29','#a75a49','#c5ad67'],czechoslovakia:['#dddcc2','#ad6451'],ussr:['#a9614d']}[d.country];colors.forEach((c,i)=>rect(x,y+i*3/colors.length,6,3/colors.length,c));if(d.country==='czechoslovakia')poly([[x,y],[x+3,y+1.5],[x,y+3]],'#486c85');}
 oval(0,5,23,25,'#0005');
 if(d.category==='tank'){
  const length=model==='tr85'?27:23,modern=['t64','t72','t80','t72m'].includes(model),wheels=modern||model==='tr85'?6:5;
  for(const x of [-19,14]){rect(x,-length,5,length*2,dark);for(let y=-length+2;y<length;y+=3)line(x,y,x+5,y,'#889475',.65);for(let i=0;i<wheels;i++)oval(x+2.5,-length+4+i*(length*2-8)/(wheels-1),2,model==='t64'?2:2.8,'#536a47');}
  poly([[-12,-length],[12,-length],[15,-length+7],[15,length-4],[11,length],[-11,length],[-15,length-4],[-15,-length+7]],base);
  poly([[-11,-length+1],[11,-length+1],[12,-12],[-12,-12]],light);
  for(let y=length-11;y<length-2;y+=2)line(-8,y,8,y,dark,.9);
  oval(0,-1,modern?11:10,modern?10:9,dark);oval(-.5,-2,modern?10:9,modern?9:8,base);
  poly([[-8,-6],[-3,-11],[6,-9],[10,-3],[7,5],[-7,5]],light);
  if(['t55am','t55am2'].includes(model)){poly([[-11,-7],[-7,-12],[-3,-9],[-6,-2],[-11,0]],'#56734c');poly([[11,-7],[7,-12],[3,-9],[6,-2],[11,0]],'#56734c');}
  if(model==='t80')for(const x of [-12,9])for(let y=-9;y<13;y+=5)rect(x,y,3,4,'#586e49');
  rect(-2,-9,4,7,dark);line(0,-8,0,model==='t62'?-35:-37,base,modern?4.3:3.3);line(-.7,-10,-.7,-34,light,.7);rect(-2,-27,4,3,'#7e9769');
  oval(5,1,3,3,dark);oval(5,.5,2.2,2.2,light);oval(-5,3,2.5,2.5,dark);line(5,-1,6,-12,dark,1.4);line(6,-10,9,-10,light,1);
  if(model==='t55am2'){rect(-12,-4,4,4,dark);rect(-11,-3,2,2,'#86aaa2');}if(model==='t64')rect(-10,0,4,7,'#687d54');
  rect(-11,length-6,4,4,'#8d8964');rect(7,length-6,4,4,'#8d8964');flag(-3,length-11);line(10,9,12,length+3,light,.6);
 }else{
  for(const [x,y] of [[-12,6],[12,6],[0,-9]]){ctx.save();ctx.translate(x,y);line(-2,5,-4,14,dark,3);line(2,5,4,14,dark,3);rect(-5,-4,10,12,base);rect(-4,-3,2,6,light);rect(-4,3,3,3,'#a5ad7c');rect(1,3,3,3,'#a5ad7c');line(-5,-1,-7,4,base,3);line(5,-1,7,-4,base,3);oval(0,-7,3,4,'#c1b68d');oval(0,-10,4.6,3.3,dark);oval(-.5,-10.5,4,2.7,base);line(-4,-9,4,-9,light,.7);line(7,6,7,-18,dark,x===12?2.8:2);rect(5,1,3,5,'#89764d');line(7,-8,10,-8,dark,1);flag(-3,0);ctx.restore();}
  if(type==='wp_pl_mech'){rect(-7,15,14,6,base);line(-6,16,6,16,light,1);}if(type==='wp_hu_capital'){rect(-8,17,16,4,'#a4aa7a');line(-9,17,9,17,light,1);}
 }
 ctx.restore();
}
organizePurchaseButtons();



