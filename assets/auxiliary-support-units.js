// Foreign auxiliary forces. Counts target roughly half the home roster, not a second full army.
const AUXILIARY_UNITS={
 aux_uk_ferret:{name:'영국 페럿 정찰차',country:'uk',coalition:'nato',category:'tank',cost:95,hp:90,atk:28,move:6,range:2,model:'ferret',recon:true,role:'경장갑 정찰 · 빠른 기동',sym:'FERRET'},
 aux_uk_l118:{name:'영국 L118 경량포',country:'uk',coalition:'nato',category:'artillery',cost:155,hp:70,atk:70,move:2,range:4,minRange:2,model:'gun',role:'저가 지원포병 · 최소 사거리2',sym:'L118'},
 aux_ddr_rifle:{name:'동독 차량화소총 지원분대',country:'east_germany',coalition:'soviet',category:'infantry',cost:85,hp:115,atk:48,move:3,range:2,model:'rifle',role:'저가 보병 · 전선 보충',sym:'NVA'},
 aux_pl_at:{name:'폴란드 대전차 지원반',country:'poland',coalition:'soviet',category:'infantry',cost:120,hp:95,atk:32,move:2,range:2,model:'at',antiTank:40,role:'전차 상대 공격 +40 · 낮은 체력',sym:'PLAT'},
 aux_hu_light:{name:'헝가리 경보병 지원분대',country:'hungary',coalition:'soviet',category:'infantry',cost:75,hp:95,atk:42,move:4,range:2,model:'rifle',role:'저가 기동 보병 · 낮은 체력',sym:'HU'},
 aux_ro_mountain:{name:'루마니아 산악보병 지원대',country:'romania',coalition:'soviet',category:'infantry',cost:115,hp:125,atk:52,move:3,range:2,model:'rifle',hillDefense:10,role:'언덕 방어 +10 · 길목 엄호',sym:'MTN'},
 aux_pl_skot:{name:'폴란드 SKOT 지원장갑차',country:'poland',coalition:'soviet',category:'tank',cost:145,hp:160,atk:48,move:4,range:2,model:'skot',role:'8륜 지원장갑차 · 경화력',sym:'SKOT'},
 aux_cs_ot62:{name:'체코슬로바키아 OT-62 TOPAS',country:'czechoslovakia',coalition:'soviet',category:'tank',cost:140,hp:175,atk:35,move:3,range:2,model:'ot62',role:'궤도형 지원장갑차 · 저가 방어',sym:'OT62'},
 aux_hu_fug:{name:'헝가리 D-442 FUG 정찰차',country:'hungary',coalition:'soviet',category:'tank',cost:100,hp:100,atk:25,move:6,range:2,model:'fug',recon:true,role:'4륜 정찰 · 낮은 화력',sym:'FUG'},
 aux_pl_2s1:{name:'폴란드 2S1 고지크',country:'poland',coalition:'soviet',category:'artillery',cost:210,hp:125,atk:88,move:3,range:4,minRange:2,model:'2s1',role:'기동 지원포병 · 최소 사거리2',sym:'2S1'},
 aux_cs_dana:{name:'체코슬로바키아 vz.77 DANA',country:'czechoslovakia',coalition:'soviet',category:'artillery',cost:270,hp:120,atk:105,move:3,range:5,minRange:2,model:'dana',role:'차륜형 장거리 지원포 · 최소 사거리2',sym:'DANA'}
};
for(const [type,d] of Object.entries(AUXILIARY_UNITS)){
 UNITS[type]={...d,minRange:d.minRange||1,visSize:d.category==='infantry'?16:22,atkNote:d.role,description:d.name+' · '+d.role+' · 외국군 보조 편성. 능력치·편제는 게임용 각색.'};
 COALITION_EXPANSION_CANDIDATES.push({id:type,country:d.country,coalition:d.coalition,name:d.name,category:d.category,role:d.role,status:'available'});
 const b=document.createElement('button');b.type='button';b.className='buy-btn';b.dataset.unitType=type;b.style.display='none';b.innerHTML='<span><span class="unit-name">'+d.name+'</span><span class="tag">'+d.role+'</span></span><span class="cost">'+d.cost+'G</span>';b.addEventListener('click',()=>buyUnit(type));(warsawBuyPanel.querySelector('.buy-category[data-category="'+d.category+'"]')||warsawBuyPanel).appendChild(b);
}
const auxiliaryAvailable=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,faction){return AUXILIARY_UNITS[type]?['headquarters','defense','multiplayer'].includes(gameMode)&&AUXILIARY_UNITS[type].coalition===faction:auxiliaryAvailable(type,faction);};
const auxiliaryBuy=buyUnit;
buyUnit=function(type){if(AUXILIARY_UNITS[type]&&!isUnitTypeAvailableToFaction(type,playerFaction))return;return auxiliaryBuy(type);};
const auxiliaryRecon=isReconUnit;
isReconUnit=function(u){return !!AUXILIARY_UNITS[u?.type]?.recon||auxiliaryRecon(u);};
const auxiliaryLight=isLightArmoredTarget;
isLightArmoredTarget=function(u){return AUXILIARY_UNITS[u?.type]?.category==='tank'||auxiliaryLight(u);};
const auxiliaryAtk=getEffectiveAtk;
getEffectiveAtk=function(a,d){const value=auxiliaryAtk(a,d);return value>0?value+(d.category==='tank'?(AUXILIARY_UNITS[a.type]?.antiTank||0):0):value;};
const auxiliaryDefense=getTileDefenseBonus;
getTileDefenseBonus=function(u,x,y){const value=auxiliaryDefense(u,x,y);return value+(AUXILIARY_UNITS[u?.type]?.hillDefense&&map[y]?.[x]&&/언덕/.test(getTerrainDefinition(map[y][x].terrain).name)?AUXILIARY_UNITS[u.type].hillDefense:0);};
const auxiliaryAI=chooseAIProduction;
chooseAIProduction=function(){
 if(!['headquarters','defense','multiplayer'].includes(gameMode))return auxiliaryAI();
 const faction=getFactionKeyForOwner('enemy'),force=getEnemyUnits().filter(u=>u.category!=='structure');
 const foreign=force.filter(u=>AUXILIARY_UNITS[u.type]||getAuxiliaryForeignCountry(u.type,faction));
 // Entire foreign contingent stays at or below approximately one third of fielded troops.
 if(foreign.length>=Math.floor(force.length/3)||turnNum%3!==0)return auxiliaryAI();
 const types=Object.keys(AUXILIARY_UNITS).filter(t=>AUXILIARY_UNITS[t].coalition===faction),offset=turnNum%types.length;
 return [...types.slice(offset),...types.slice(0,offset)].find(t=>gold.enemy>=getUnitPurchaseCost(t,'enemy')&&!foreign.some(u=>u.type===t))||auxiliaryAI();
};
function getAuxiliaryForeignCountry(type,faction){const d=WARSAW_ADDED_UNITS[type]||(typeof NATO_COALITION_UNITS!=='undefined'?NATO_COALITION_UNITS[type]:null);return d&&d.country!==(faction==='soviet'?'ussr':'usa');}
function drawAuxiliaryUnit(ctx,cx,cy,size,facing,type){
 const d=AUXILIARY_UNITS[type];ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);if(facing==='down')ctx.rotate(Math.PI);
 const base=d.country==='uk'?'#788464':'#72885b',light='#b2bd92',dark='#2c4130';
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
 const poly=(p,c)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.7;ctx.stroke();};
 const flag=(x,y)=>{const stripes={poland:['#dedec2','#ac6152'],hungary:['#ae6354','#d8d8bd','#63845b'],romania:['#416e8c','#c6b669','#aa6151'],czechoslovakia:['#d9dcc1','#ad6253'],east_germany:['#253b30','#ac6050','#c2ac65'],uk:['#496b83','#d6dac3','#b26659']}[d.country];stripes.forEach((c,i)=>rect(x,y+i,6,1,c));};
 oval(0,5,22,24,'#0005');
 if(d.category==='infantry'){
  for(const [x,y] of [[-11,6],[11,6],[0,-8]]){ctx.save();ctx.translate(x,y);line(-2,6,-4,14,dark,3);line(2,6,4,14,dark,3);rect(-5,-4,10,12,base);rect(-4,-3,2,7,light);rect(-4,2,3,4,'#a1aa78');rect(1,2,3,4,'#a1aa78');line(-5,-1,-7,4,base,3);line(5,-1,7,-5,base,3);oval(0,-7,3.1,3.6,'#c1b48c');oval(0,-10,4.5,d.country==='east_germany'?2.6:3.5,dark);oval(-.4,-10.5,3.9,2.5,base);line(-4,-8,4,-8,light,.7);line(7,5,7,d.model==='at'?-22:-17,dark,d.model==='at'?4:2.3);rect(5,1,3,5,'#8e774d');flag(-3,-1);ctx.restore();}
 }else if(d.model==='gun'){
  for(const x of [-14,14]){oval(x,4,4,9,dark);oval(x,4,2.5,5,light);}line(-9,7,-17,23,base,4);line(9,7,17,23,base,4);poly([[-12,-7],[-9,-14],[10,-14],[13,-7],[10,4],[-10,4]],base);line(0,0,0,-34,dark,4);line(-.6,-2,-.6,-33,light,1);oval(5,-5,3,3,light);line(-8,12,8,12,light,1);
 }else{
  const tracked=['ot62','2s1'].includes(d.model),small=['ferret','fug'].includes(d.model),length=small?18:25,w=small?11:14;
  if(tracked){for(const x of [-18,13]){rect(x,-length,5,length*2,dark);for(let y=-length+2;y<length;y+=3)line(x,y,x+5,y,'#9aa780',.6);}}
  else{const ys=small?[-10,11]:[-17,-6,7,19];for(const x of [-w-2,w+2])for(const y of ys){rect(x-3,y-4,6,8,dark);line(x-2,y-2,x+2,y-2,'#849774',.7);}}
  poly([[-w+5,-length],[w-5,-length],[w,-length+8],[w,length-4],[w-4,length],[-w+4,length],[-w,length-4],[-w,-length+8]],base);poly([[-w+5,-length+1],[w-5,-length+1],[w-1,-length+9],[-w+1,-length+9]],light);
  if(d.model==='dana'){rect(-10,-21,8,9,dark);rect(2,-21,8,9,dark);poly([[-12,-5],[-7,-12],[9,-12],[13,-4],[10,9],[-10,9]],light);rect(-3,-32,6,28,base);line(-1,-31,-1,-6,light,1);rect(-4,-34,8,3,dark);}
  else if(d.model==='2s1'){oval(0,0,10,9,dark);oval(-.5,-1,9,8,light);line(0,-7,0,-34,base,4);line(-.6,-9,-.6,-33,light,.7);}
  else{oval(0,small?-1:-6,small?6:7,small?6:7,dark);oval(-.5,small?-2:-7,small?5:6,small?5:6,light);line(0,small?-4:-9,0,small?-21:-24,dark,2);for(let y=8;y<length-3;y+=3)line(-7,y,7,y,dark,.8);}
  rect(-w+2,-length+9,5,3,'#35574c');rect(w-7,-length+9,5,3,'#35574c');flag(-3,length-8);line(w-3,4,w-1,length+4,light,.6);
 }
 ctx.restore();
}
organizePurchaseButtons();
