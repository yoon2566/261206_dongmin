// 베트남의 임무별 스킬 및 진영 특성. 장비·정치 명칭은 게임 효과로 각색했다.
const vietnamPhaseStrategies=getCampaignStrategies;
getCampaignStrategies=function(owner='player'){
 const skills=vietnamPhaseStrategies(owner);if(gameMode!=='campaign'||campaignId!=='vietnam_war')return skills;
 const side=owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist';
 return skills.map(skill=>{
  const item={...skill};
  if(side==='nationalist'){
   if(skill.id==='allied_fire')Object.assign(item,campaignMission<=2?{name:'정부군 화력 강화',kind:'attack',amount:15,cooldown:4,image:'assets/skill-vn-government-fire-v2.svg'}:{name:'미합중국의 강력한 지원',kind:'resupply',amount:200,healing:25,cooldown:4,image:'assets/skill-us-eagle-model.svg'});
   else Object.assign(item,campaignMission===3?{name:'전함 무기고 오픈',kind:'infantryattack',amount:25,weaponName:'함내 무기고 개방',cooldown:4,image:'assets/skill-vn-ship-armory-v2.svg'}:campaignMission<=2?{name:'프랑스제 무기 재활용',kind:'infantryattack',amount:20,weaponName:'프랑스제 소총·기관단총 재보급',cooldown:4,image:'assets/skill-vn-french-arms-v2.svg'}:{name:'야전 의무 지원',kind:'heal',amount:40,cooldown:4,image:'assets/skill-vn-field-hospital-model.svg',imageSize:'detailed'});
  }else{
   if(skill.id==='jungle_reinforce'){
    if(campaignMission<=2)Object.assign(item,{name:'소련의 중화기 지원',kind:'infantryattack',amount:20,weaponName:'DShK 중기관총',cooldown:4,image:'assets/skill-vn-dshk-support-v2-model.svg'});
    else if(campaignMission===3)Object.assign(item,{name:'기습 공격',kind:'summon',category:'infantry',unitType:'vn_boarding_raider',count:2,cooldown:4,image:'assets/skill-vn-ambush-v2-model.svg'});
    else Object.assign(item,{name:'미 제국주의 타도',kind:'infantryattack',amount:25,weaponName:'보병 공세',cooldown:4,image:'assets/skill-vietnam-offensive.svg'});
   }else{
    if(campaignMission<=3)Object.assign(item,{name:'지주 타도',kind:'funds',amount:100,cooldown:4,image:'assets/skill-vn-land-reform-v2.svg'});
    else Object.assign(item,{name:"소비에트 연방의 '농기구' 지원",kind:'equipment',amount:15,healing:20,cooldown:4,image:'assets/skill-soviet-equipment.svg'});
   }
  }
  if(campaignMission<=3&&item.image?.startsWith('assets/skill-vn-'))item.imageSize='detailed';
  return item;
 });
};
UNITS.vn_boarding_raider={name:'북베트남 함상 기습조',category:'infantry',cost:95,hp:105,atk:65,move:4,range:2,minRange:1,visSize:16,sym:'RAID',atkNote:'통킹만 전용 · 기습 공격 스킬로 2개 증원 · 기관단총·폭약 · 참호 숙련: 방어 +10'};
VIETNAM_WAR_ROSTERS[3].people.push('vn_boarding_raider');VIETNAM_WAR_UNIT_NAMES.people.vn_boarding_raider=UNITS.vn_boarding_raider.name;
const vietnamPhaseAvailable=isUnitTypeAvailableToFaction;
isUnitTypeAvailableToFaction=function(type,faction){if(type==='vn_boarding_raider')return gameMode==='campaign'&&campaignId==='vietnam_war'&&campaignMission===3&&getCampaignRoster().includes(type);return vietnamPhaseAvailable(type,faction);};
const vietnamPhaseReinforcement=getStrategyReinforcementType;
getStrategyReinforcementType=function(skill,owner){if(skill.unitType){const side=owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist';return getCampaignRoster(side).includes(skill.unitType)?skill.unitType:null;}return vietnamPhaseReinforcement(skill,owner);};
const vietnamPhaseDescription=strategyDescription;
strategyDescription=function(skill,owner='player'){
 if(skill.kind==='infantryattack'&&skill.weaponName)return skill.weaponName+' 지원 · 이번 턴 보병 공격 +'+skill.amount;
 if(skill.kind==='equipment')return 'AKM·RPK·RPG-7 장비 지원 · 이번 턴 보병 공격 +15 / 전차 상대 추가 +15 · 부상 보병 최대 4개 +20HP';
 return vietnamPhaseDescription(skill,owner);
};
const vietnamPhaseCanUse=canUseCampaignStrategy;
canUseCampaignStrategy=function(id,owner='player'){
 const skill=getCampaignStrategies(owner).find(s=>s.id===id);
 if(skill?.kind==='equipment'&&!getStrategyLivingUnits(owner).some(u=>u.category==='infantry'))return false;
 return vietnamPhaseCanUse(id,owner);
};
const vietnamPhaseUse=useCampaignStrategy;
useCampaignStrategy=function(id,owner='player',ai=false){
 const skill=getCampaignStrategies(owner).find(s=>s.id===id);
 const used=vietnamPhaseUse(id,owner,ai);
 if(used&&skill?.kind==='equipment'){for(const u of getStrategyLivingUnits(owner).filter(u=>u.category==='infantry'&&u.hp<u.maxHp).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp||a.id-b.id).slice(0,4))u.hp=Math.min(u.maxHp,u.hp+skill.healing);render();updateUI();}
 return used;
};
function isVietnamGovernmentOwner(owner){return gameMode==='campaign'&&campaignId==='vietnam_war'&&(owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist')==='nationalist';}
const vietnamPhaseAttack=getEffectiveAtk;
getEffectiveAtk=function(a,d){
 let value=vietnamPhaseAttack(a,d);if(value<=0)return value;
 if(gameMode==='campaign'&&campaignId==='vietnam_war'&&a.category==='infantry'){const equipment=getActiveCampaignStrategyBonus(a.owner,'equipment');value+=equipment+(d.category==='tank'?equipment:0);}
 if(campaignMission<=2&&isVietnamGovernmentOwner(a.owner))value=Math.max(1,Math.round(value*.85));
 return value;
};
let vietnamBribeLastTurn={player:0,enemy:0};
const vietnamPhaseInit=initCampaignGame;
initCampaignGame=function(){vietnamBribeLastTurn={player:0,enemy:0};return vietnamPhaseInit();};
const vietnamPhaseReset=resetTurnState;
resetTurnState=function(){
 vietnamPhaseReset();if(gameOver||campaignMission<3||turnNum<2||!isVietnamGovernmentOwner(turn)||vietnamBribeLastTurn[turn]===turnNum)return;
 vietnamBribeLastTurn[turn]=turnNum;const lost=Math.min(15,gold[turn]);gold[turn]-=lost;addLog('뇌물·보급 누수: '+lost+'G 손실',turn);
};
const vietnamPhaseBrief=document.createElement('div');vietnamPhaseBrief.className='info-box vietnam-phase-traits';vietnamPhaseBrief.hidden=true;document.getElementById('unitInfo').before(vietnamPhaseBrief);
const vietnamPhaseUI=updateUI;
updateUI=function(){
 vietnamPhaseUI();vietnamPhaseBrief.hidden=gameMode!=='campaign'||campaignId!=='vietnam_war';if(vietnamPhaseBrief.hidden)return;
 const government=isVietnamGovernmentOwner('player');
 vietnamPhaseBrief.innerHTML='<h3>진영 특성</h3><p>'+(government?(campaignMission<=2?'지엠 정부의 무능함 · 공격 -15%':'뇌물 · 2턴부터 매턴 보급 15G 손실'):(campaignMission<=3?'지주 타도 · 스킬 선택 시 100G 지원':'소비에트 장비 지원 · AKM·RPK·RPG-7'))+'</p><small>역사적 소재를 바탕으로 조정한 게임용 특성입니다. 스킬은 선택한 하나만 사용할 수 있습니다.</small>';
};
const vietnamRaiderBuy=document.querySelector('.buy-section');if(vietnamRaiderBuy){const b=document.createElement('button');b.className='buy-btn campaign-only';b.dataset.unitType='vn_boarding_raider';b.style.display='none';b.setAttribute('onclick',"buyUnit('vn_boarding_raider')");b.innerHTML='<span class="unit-name">북베트남 함상 기습조</span><span class="cost">95G</span>';(vietnamRaiderBuy.querySelector('.buy-category[data-category="infantry"]')||vietnamRaiderBuy).appendChild(b);organizePurchaseButtons();}
function drawVietnamBoardingRaider(context,cx,cy,size,facing){
 drawVietnamInfantry(context,cx,cy,size,facing,'people_engineer','people');
 context.save();context.fillStyle='#575840';context.fillRect(cx-size*.28,cy+size*.35,size*.56,size*.32);context.strokeStyle='#c9b180';context.lineWidth=1;context.strokeRect(cx-size*.28,cy+size*.35,size*.56,size*.32);
 context.fillStyle='#d8cfa7';context.font='bold 7px sans-serif';context.textAlign='center';context.fillText('기습',cx,cy-size-4);context.restore();
}

// 베트남전 전체 편성의 공통 원화. 전장과 캠페인 백과사전이 같은 함수를 쓴다.
function drawVietnamCampaignModel(ctx,cx,cy,size,facing,unit,side){
 const category=unit.category||UNITS[unit.type]?.category;
 if(!['infantry','tank','artillery','air','naval'].includes(category))return false;
 return drawCampaignIllustratedUnit(ctx,cx,cy,size,facing,unit.type,category,side,'vietnam',campaignMission);
}
function drawVietnamCampaignModelTopdown(ctx,cx,cy,size,facing,unit,side){
 const type=unit.type,category=unit.category||UNITS[type]?.category;
 if(!['infantry','tank','artillery','air','naval'].includes(category))return false;
 const north=side==='people',vc=['militia','vc_guerrilla','vc_sapper'].includes(type),rok=type.startsWith('rok_'),sailor=['deck_sailors','vn_boarding_raider'].includes(type)||(!north&&campaignMission===3&&['logistics','campaign_engineer','recon'].includes(type)),med=type==='vietnam_medic',engineer=type.includes('engineer')||type==='vc_sapper',recon=type==='recon';
 const olive=north?'#78835b':'#637b51',light=north?'#b3b58a':'#a8b383',dark='#283d30',metal='#374c49',wood='#977347',cloth=vc?'#424d40':sailor?'#677f87':rok?'#6d7951':olive;
 ctx.save();ctx.translate(cx,cy);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);ctx.scale(size/(category==='infantry'?21:27),size/(category==='infantry'?21:27));
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
 function line(x,y,a,b,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();}
 function oval(x,y,a,b,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();}
 function shape(p,c){ctx.fillStyle=c;ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.strokeStyle='#23372d';ctx.lineWidth=.7;ctx.stroke();}
 function cross(x,y,r){rect(x-r,y-r,r*2,r*2,'#e8e2c9');rect(x-r*.65,y-r*.2,r*1.3,r*.4,'#b14e42');rect(x-r*.2,y-r*.65,r*.4,r*1.3,'#b14e42');}
 function marking(x,y){if(north){rect(x-2,y-1.5,4,3,'#b75d46');line(x,y-1,x,y+1,'#dfc481',.7);}else{ctx.fillStyle='#e3e5ca';ctx.font='bold 7px sans-serif';ctx.textAlign='center';ctx.fillText('★',x,y+2);}}
 function man(x,y,weapon='rifle',angle=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);oval(1,4,6,10,'#0005');
  line(-2.3,4,-3.8,11,dark,3.6);line(2.3,4,4.4,8,dark,3.6);rect(-5,10,3.5,3,'#252c24');rect(3,7,3.5,3,'#252c24');
  rect(-5,-5,10,12,dark);rect(-4.5,-5,9,11,cloth);line(-4,-4,-4,5,light,.7);rect(-4.5,4,9,1.2,'#594d35');
  if(rok||type==='airborne'||recon){for(const [xx,yy] of [[-3,-3],[1,-1],[-2,2],[2,4]]){rect(xx,yy,2,2,'#374e36');line(xx,yy,xx+1.5,yy+.5,'#a19b65',.7);}}
  if(vc){line(-3,-4,3,4,'#aaa17c',1.2);rect(-1,-2,2,4,'#b0a17b');}
  else{rect(-3,-2,6,7,'#4d603f');rect(-2.5,-1.5,5,4.5,north?'#90916a':'#8e9165');line(-3,-2,3,-2,'#c1bc8f',.7);line(-3.5,-4,-3.5,5,'#b3a16d',.8);line(3.5,-4,3.5,5,'#b3a16d',.8);}
  if(sailor&&!north){rect(-4,-3,2.4,6,'#b1804b');rect(1.6,-3,2.4,6,'#b1804b');line(-3,0,3,0,'#e2c59a',.6);}
  line(-5,-3,-6.5,-6,cloth,3);line(-6.5,-6,1,-9,cloth,2.7);line(5,-3,7,-6,cloth,3);line(7,-6,7,-10,cloth,2.7);oval(1,-9,1.4,1.5,'#bc9870');oval(7,-10,1.4,1.5,'#bc9870');
  oval(0,-6,2.6,2.5,'#a78f68');
  if(vc){if(type==='vc_sapper')rect(-4,-10,8,3,'#343e35');else{oval(0,-9,4.5,3.1,'#675e44');line(-3,-10,3,-10,'#b3aa7f',.6);}line(-2,-5,2,-5,'#b9aa84',1);}
  else if(north){oval(0,-10,5,3.8,'#657250');oval(-.5,-11,3.6,2.2,'#a2aa7b');line(-4.5,-8,4.5,-8,'#c2c6a0',.7);}
  else{oval(0,-10,4.7,4,'#354e39');oval(-.5,-11,3.8,2.7,olive);line(-3,-12,2,-8,'#aab98b',.6);if(type==='airborne')oval(0,-10,4.5,3.7,'#7d5143');}
  if(rok){rect(-5,-3,2,2,type==='rok_tiger'?'#c3924d':type==='rok_whitehorse'?'#d8d4b8':'#6f9a9e');}
  if(weapon==='medic'){cross(7,2,3);cross(0,-10,1.8);}
  else if(weapon==='tool'){line(7,7,7,-16,wood,1.6);shape([[5,-16],[9,-16],[9,-20],[7,-22],[5,-20]],'#9daba0');rect(-8,3,4,6,'#947b54');}
  else if(weapon==='rpg'){line(7,7,7,-16,metal,3);shape([[5,-15],[7,-22],[9,-15],[8,-11],[6,-11]],'#9ba56f');line(6,-11,6,-4,light,.6);}
  else if(weapon==='shell'){line(7,1,7,-10,'#c1b27a',2);oval(7,-11,1.5,2,'#697947');}
  else{const ak=north,mg=weapon==='mg';line(7,6,7,-9,ak?wood:metal,mg?3:2.5);line(7,-8,7,-20,metal,mg?2.1:1.5);line(6.4,-7,6.4,-18,'#adb6a3',.5);if(ak){line(6,-3,3,0,metal,2);line(3,0,3,3,metal,1.6);}else{rect(4,-6,3,2,'#253a32');line(6,-2,4,2,metal,1.5);}if(mg){rect(3,-1,4,4,'#a59756');line(5,-14,2,-18,metal,1);line(9,-14,12,-18,metal,1);}}
  ctx.restore();
 }
 function wheels(xs,ys){for(const x of xs)for(const y of ys){rect(x-2.8,y-4.5,5.6,9,'#202d26');line(x-1,y-3,x-1,y+3,'#8c927b',.7);}}
 function tracks(w=14,L=22){for(const side of [-1,1]){rect(side*w-3,-L,6,L*2,'#26342d');for(let y=-L;y<L;y+=2.5)line(side*w-2.6,y,side*w+2.6,y,'#92947e',.8);}}
 function gun(x,y,end,width=3){line(x,y,x,end,olive,width);line(x-.6,y-2,x-.6,end+1,light,.7);rect(x-width*.55,end-1,width*1.1,2.5,metal);}
 if(category==='infantry'){
  if(type==='logistics'){
   man(-12,5,'shell',-.12);man(12,5,'shell',.12);rect(-5,-8,10,24,wood);for(let y=-6;y<16;y+=5)line(-5,y,5,y,'#c5ac77',.8);rect(-4,-5,8,8,'#727f51');if(campaignMission===3&&!north)cross(0,6,4);
  }else if(med){man(-12,5,'medic');man(12,5,'medic');rect(-4,-16,8,32,'#b2ad84');line(-6,-18,-6,19,wood,1.5);line(6,-18,6,19,wood,1.5);cross(0,-1,3.6);}
  else if(engineer){man(-11,5,'tool',-.1);man(11,5,'tool',.1);rect(-4,6,8,9,'#9b8558');line(-4,8,4,8,'#dfc791',.7);if(north){for(let x=-3;x<=3;x+=2){line(x,12,x,17,'#6a5535',1);shape([[x-1,13],[x,10],[x+1,13]],'#b7a478');}}else{line(-4,-6,4,-6,metal,1.5);oval(0,-6,2,2,'#9da994');}}
  else{const at=type==='people_at',assault=type==='us_aircav'||type==='vn_boarding_raider';man(-11,7,at?'rpg':assault?'mg':'rifle',-.15);man(11,recon?-6:8,at?'shell':'rifle',recon?.25:.15);if(!at&&!recon)man(0,-11,'rifle');if(recon){rect(8,3,7,8,'#59694a');line(13,4,13,-14,'#acbc97',.6);oval(-2,-17,2,2,metal);oval(2,-17,2,2,metal);}if(type==='vc_sapper'||type==='vn_boarding_raider')rect(-4,14,8,4,'#9b8b5d');}
 }else if(category==='artillery'){
  const mortar=type==='mortargun',aa=type==='nva_bofors'||type==='aa_gun';
  ctx.save();ctx.scale(.77,.77);man(-23,9,'shell',-.1);man(23,9,'shell',.1);ctx.restore();
  if(mortar){oval(0,13,7,4,metal);oval(0,12,5.5,2.5,'#8b987b');line(-7,11,-2,-4,light,1.5);line(7,11,2,-4,light,1.5);gun(0,11,-18,4);oval(0,-18,2.5,1.5,'#243c2c');}
  else if(aa){wheels([-12,12],[-5,10]);for(const side of [-1,1]){line(0,4,side*21,4,olive,2);line(side*21,2,side*21,6,light,2);}line(0,-5,0,20,olive,2);oval(0,3,10,10,metal);oval(0,3,8,8,olive);rect(-9,-4,18,8,olive);rect(-8,-3,5,6,'#b1b18b');rect(4,-2,5,7,'#4c6243');gun(0,0,-31,3.5);rect(-2,-12,4,7,metal);for(let y=-15;y<-5;y+=2)line(-3,y,3,y,light,.5);rect(5,4,5,7,'#314d3a');}
  else{wheels([-12,12],[0]);line(-5,2,-15,22,olive,3);line(5,2,15,22,olive,3);shape([[-12,-9],[12,-9],[10,2],[4,2],[4,6],[-4,6],[-4,2],[-10,2]],olive);line(-10,-8,10,-8,light,.9);rect(-4,-6,8,10,metal);gun(0,1,-31,5);oval(7,5,3,3,'#9ca88b');line(5,5,9,5,metal,.7);}
  rect(-13,17,8,6,wood);for(let x=-12;x<-5;x+=2)line(x,18,x,22,'#d2bd82',1);rect(6,17,7,5,'#73804f');
 }else if(category==='tank'){
  if(type==='ox_cart'){
   oval(0,-12,6,10,'#a58a61');oval(0,-22,3.6,4,'#8a7350');line(-3,-24,-7,-26,'#d9c8a2',1.4);line(3,-24,7,-26,'#d9c8a2',1.4);for(const x of [-5,5]){line(x,-16,x*1.6,-9,'#6c593e',2);line(x,-7,x*1.5,-2,'#6c593e',2);line(x,-10,x,17,wood,1.6);}line(-7,-13,7,-13,'#6a4b2c',2);rect(-10,2,20,22,wood);for(let y=4;y<24;y+=3)line(-10,y,10,y,'#cfb078',.8);wheels([-13,13],[13]);rect(-8,5,16,13,'#63754b');line(-7,5,7,18,'#cdbb86',.7);line(7,5,-7,18,'#cdbb86',.7);if(unit.cargo?.length){gun(0,14,-4,3);rect(-5,13,10,3,metal);}
  }else if(type==='us_supply_truck'){
   wheels([-13,13],[-14,9,18]);shape([[-9,-26],[9,-26],[11,-18],[11,25],[-11,25],[-11,-18]],olive);rect(-9,-24,18,10,'#7c8e61');rect(-10,-13,20,10,'#9aa783');rect(-8,-11,7,5,'#284c4d');rect(1,-11,7,5,'#284c4d');rect(-11,0,22,24,'#465b3e');rect(-10,1,20,22,'#939879');for(let y=3;y<24;y+=6)line(-10,y,10,y,'#c5c2a0',.8);line(0,1,0,23,'#697550',1);oval(-9,-22,1.7,1.5,'#ddd5a7');oval(9,-22,1.7,1.5,'#ddd5a7');marking(0,-17);
  }else{
   const apc=type==='apc',old=type==='nva_vintage_aa',aa=old||['zsu57','m42a1','aa_vehicle','m163','shilka'].includes(type);tracks(old?13:15,23);
   shape([[-10,-24],[10,-24],[13,-18],[13,22],[-13,22],[-13,-18]],old?'#737254':olive);line(-12,-17,12,-17,light,1);rect(-9,13,18,7,metal);for(let y=14;y<20;y+=2)line(-8,y,8,y,light,.6);
   if(apc){rect(-11,-12,22,31,'#82926b');rect(-9,1,18,17,'#a0ab82');line(-8,3,8,3,dark,.8);line(-8,16,8,16,dark,.8);oval(-5,-7,4,4,dark);oval(-5,-7,2.8,2.8,light);oval(5,-10,4,4,dark);gun(5,-9,-27,1.6);rect(2,-9,3,3,'#9c945d');marking(0,8);}
   else if(aa){rect(-10,-6,20,18,old?'#524f3b':dark);line(-10,-6,-10,12,light,1);line(10,-6,10,12,light,1);oval(0,2,8,8,olive);const twin=type==='zsu57'||type==='m42a1';for(const x of twin?[-3,3]:[0])gun(x,-2,type==='zsu57'?-36:-30,twin?2.8:4);rect(-8,3,5,6,'#344a36');rect(4,3,5,6,'#344a36');if(old){line(-11,-17,-6,-10,'#b3a17e',1);line(12,9,6,14,'#3c4030',1.8);rect(-10,17,5,4,'#a18a61');}else{rect(-7,10,14,3,'#87966e');}marking(0,18);}
   else{oval(0,-2,11,13,dark);shape([[-8,-12],[7,-12],[11,-4],[8,10],[-7,10],[-11,1]],olive);oval(4,1,3,3,light);rect(-8,8,6,3,'#838768');gun(0,-8,-39,4);marking(-3,1);}
   for(const x of [-12,12])for(const y of [-12,3,19])line(x,y,x-1,y+1,'#d1bf92',.6);
  }
 }else if(category==='air'){
  const heli=['uh1c','ah1g','cobra','hind'].includes(type),bomber=type==='b52'||type==='il28';
  if(heli){const huey=type==='uh1c';line(0,4,0,27,olive,huey?4:2.5);shape([[-2,22],[-8,25],[8,25],[2,22]],olive);oval(0,-5,huey?8:4.5,16,olive);shape([[-4,-14],[0,-21],[4,-14],[3,-7],[-3,-7]],'#7babb0');line(0,-19,0,-8,'#c5d1b3',.7);if(huey){rect(-7,-4,14,11,'#2f4335');rect(-5,-3,4,9,'#596e4c');rect(1,-3,4,9,'#596e4c');}for(const x of [-11,11]){line(x,-6,x,15,metal,1.4);line(x,-6,x*.5,-4,light,.8);line(x,12,x*.5,8,light,.8);rect(x-3,0,6,7,'#5b6947');for(let yy=1;yy<6;yy+=2)line(x-2,yy,x+2,yy,'#b5b295',.5);}oval(0,-1,3,3,metal);line(-28,-5,28,3,'#5f7267',2);line(-27,-5,26,3,'#bec2ac',.6);line(0,25,8,25,metal,1.3);line(7,21,7,29,light,.8);}
  else{const silver=north?'#b6c4bc':'#929c86',span=bomber?29:24;
   shape([[0,-30],[3,-17],[5,-8],[span,9],[span,14],[5,7],[4,21],[12,26],[11,29],[0,25],[-11,29],[-12,26],[-4,21],[-5,7],[-span,14],[-span,9],[-5,-8],[-3,-17]],silver);
   line(0,-27,0,24,'#dce0cb',1);shape([[-2,-21],[0,-25],[2,-21],[2,-11],[-2,-11]],'#34565e');line(-2,-15,2,-15,'#a4bdba',.7);
   if(bomber){for(const x of [-21,-12,12,21]){rect(x-2,7,4,9,metal);line(x-1,7,x-1,15,'#b1b8a4',.7);}rect(-3,0,6,19,'#77816c');}
   else{for(const x of [-7,7]){rect(x-2,-4,4,18,olive);line(x,-3,x,12,'#c5c8b2',.6);line(x*2,3,x*2,14,'#e1dfc8',1.4);}rect(-4,18,8,5,metal);}
   for(const x of [-span*.65,span*.65]){oval(x,8,2.4,2.4,north?'#b14e42':'#d6dfd0');if(!north)line(x-4,8,x+4,8,'#354c61',1.6);}
  }
 }else if(category==='naval'){
  const big=type==='river_battleship';shape([[0,-31],[big?14:10,-14],[big?14:10,23],[7,29],[-7,29],[big?-14:-10,23],[big?-14:-10,-14]],'#384e50');shape([[0,-26],[10,-11],[10,21],[-10,21],[-10,-11]],'#89948a');for(const x of [-11,11])line(x,-10,x,22,'#c2c6b6',.7);rect(-6,-5,12,14,'#c1c5ac');rect(-5,-4,4,3,'#416473');rect(1,-4,4,3,'#416473');line(0,1,0,-16,metal,1.5);line(-7,-10,7,-10,light,.8);oval(0,-17,5,5,olive);gun(0,-18,-29,big?2.5:1.5);oval(0,18,4,4,olive);gun(0,17,8,1.4);if(big){rect(-8,9,16,4,'#566b5b');for(const x of [-9,9]){oval(x,7,1.8,1.8,'#a1ad86');line(x,8,x,11,'#485d42',2);}}line(-6,27,-12,31,'#a8c4bd',1);line(6,27,12,31,'#a8c4bd',1);
 }
 ctx.restore();return true;
}



