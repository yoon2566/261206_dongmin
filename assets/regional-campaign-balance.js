// 체코·국공 내전 한정 밸런스. 다른 캠페인/일반전의 유닛 원본 수치는 유지한다.
const REGIONAL_CAMPAIGN_BALANCE={
 chinese_civil_war:{1:[400,400,65,65],2:[400,450,75,75],3:[350,400,75,75],4:[650,650,90,90],5:[750,750,100,100]},
 slovak_spring:{1:[550,600,85,85],2:[650,600,90,90],3:[700,650,95,95],4:[850,800,105,105],5:[1050,1000,120,120]}
};

let regionalBalanceRound=null;
function getRegionalCampaignEconomy(mission=campaignMission){
 const entry=REGIONAL_CAMPAIGN_BALANCE[campaignId]?.[mission];if(!entry)return null;
 return campaignSide==='people'?[entry[1],entry[0],entry[3],entry[2]]:[...entry];
}
const regionalSlovakEconomy=getSlovakMissionEconomy;
getSlovakMissionEconomy=function(mission=campaignMission){return campaignId==='slovak_spring'?getRegionalCampaignEconomy(mission)||regionalSlovakEconomy(mission):regionalSlovakEconomy(mission);};
const regionalTurnLimit=getCampaignTurnLimit;
getCampaignTurnLimit=function(mission=campaignMission){if(campaignId==='chinese_civil_war')return ({1:12,2:12,3:8,4:16,5:18})[mission]||regionalTurnLimit(mission);return regionalTurnLimit(mission);};
const regionalSpawn=spawnUnit;
spawnUnit=function(type,owner,x,y,overrides={}){
 const u=regionalSpawn(type,owner,x,y,overrides);
 if(gameMode==='campaign'&&campaignId==='slovak_spring'&&type==='soviet_t62_guards'){
  if(overrides.hp===undefined){u.hp=360;u.maxHp=360;}
  if(overrides.atk===undefined)u.atk=160;
  if(overrides.moveRange===undefined)u.moveRange=3;
 }
 return u;
};
const regionalCost=getUnitPurchaseCost;
getUnitPurchaseCost=function(type,owner='player'){return gameMode==='campaign'&&campaignId==='slovak_spring'&&type==='soviet_t62_guards'?450:regionalCost(type,owner);};
const regionalConfusionLimit=getWarsawConfusionTurnLimit;
getWarsawConfusionTurnLimit=function(unit){return gameMode==='campaign'&&campaignId==='slovak_spring'?2:regionalConfusionLimit(unit);};
const regionalConfusionMultiplier=getWarsawConfusionMultiplier;
getWarsawConfusionMultiplier=function(unit){return gameMode==='campaign'&&campaignId==='slovak_spring'?.9:regionalConfusionMultiplier(unit);};
const regionalMovement=getEffectiveMoveRange;
getEffectiveMoveRange=function(unit){const normal=regionalMovement(unit);return gameMode==='campaign'&&campaignId==='slovak_spring'&&campaignMission===3&&turnNum>=4&&turnNum<=5&&isSlovakWarsawUnit(unit)&&!unit.trapImmobilized&&!unit.tankDestroyerEntrenched?normal+1:normal;};
const regionalInitCampaign=initCampaignGame;
initCampaignGame=function(){
 regionalBalanceRound=null;regionalInitCampaign();
 const economy=getRegionalCampaignEconomy();if(gameMode!=='campaign'||!economy||gameOver)return;
 if(campaignId==='chinese_civil_war'){
  const originalPlayer=campaignMission===1?400:campaignMission===5?500:300,originalEnemy=campaignMission===5?500:300;
  gold.player+=economy[0]-originalPlayer;gold.enemy+=economy[1]-originalEnemy;
  if(campaignMission===1){const armory=units.find(u=>u.type==='armory');if(armory){armory.hp=CHINESE_ARMORY_HP;armory.maxHp=CHINESE_ARMORY_HP;}}
 }
 regionalBalanceRound={session:gameSessionToken,lastTurn:turnNum};
 addLog('밸런스 보급: '+getCampaignSideName(campaignSide)+' '+economy[0]+'G / 상대 '+economy[1]+'G · 매턴 +'+economy[2]+'G / +'+economy[3]+'G','system');
 if(campaignId==='chinese_civil_war'&&campaignMission===1)addLog('무기고 HP '+CHINESE_ARMORY_HP+' · '+getCampaignTurnLimit()+'턴 공방 · 경찰의 폭약 해체와 파괴공작대의 설치를 활용하세요.','system');
 if(campaignId==='slovak_spring')addLog('조약군 지휘 혼선: 양측 모두 2턴 / 공격 -10% · 프라하 도로 혼란은 3턴 후 해소 · T-62 450G / HP360 / 공격160 / 이동3','system');
 render();updateUI();
};
const regionalResetTurn=resetTurnState;
resetTurnState=function(){
 regionalResetTurn();if(gameMode!=='campaign'||campaignId!=='chinese_civil_war'||turn!=='player'||gameOver||regionalBalanceRound?.session!==gameSessionToken||turnNum<=regionalBalanceRound.lastTurn)return;
 regionalBalanceRound.lastTurn=turnNum;
 const economy=getRegionalCampaignEconomy(),oldEnemy=campaignMission===1?0:50;
 gold.player+=economy[2]-50;gold.enemy+=economy[3]-oldEnemy;
};
// 기존 스킬 선택 구조 유지. 가격에 비해 저효율인 민병 증원은 3개, 무료 기갑은 5턴 대기.
if(typeof CAMPAIGN_STRATEGIES!=='undefined'){
 const mobilize=CAMPAIGN_STRATEGIES.chinese_civil_war.people.find(s=>s.id==='people_mobilize');if(mobilize)mobilize.count=3;
 const armor=CAMPAIGN_STRATEGIES.slovak_spring.people.find(s=>s.id==='warsaw_armor');if(armor)armor.cooldown=5;
}
const regionalBrief=document.createElement('div');regionalBrief.className='info-box';regionalBrief.hidden=true;document.getElementById('unitInfo').before(regionalBrief);
const regionalUpdate=updateUI;
updateUI=function(){
 // 구매 카드에도 이번 캠페인의 실제 T-62 수치를 표시. 렌더가 끝나면 원본 복구.
 const target=gameMode==='campaign'&&campaignId==='slovak_spring',saved=target?{...UNITS.soviet_t62_guards}:null;
 if(target)Object.assign(UNITS.soviet_t62_guards,{cost:450,hp:360,atk:160,move:3,atkNote:'체코 캠페인 조정 · 450G / HP360 / 공격160 / 이동3'});
 try{regionalUpdate();}finally{if(saved)Object.assign(UNITS.soviet_t62_guards,saved);}
 const economy=getRegionalCampaignEconomy();regionalBrief.hidden=gameMode!=='campaign'||!economy;if(regionalBrief.hidden)return;
 regionalBrief.innerHTML='<h3>전선 보급·목표</h3><p style="font-size:12px;line-height:1.6">제'+campaignMission+'임무 · '+getCampaignTurnLimit()+'턴<br>아군 매턴 +'+economy[2]+'G · 상대 +'+economy[3]+'G'+(campaignId==='chinese_civil_war'&&campaignMission===1?'<br>무기고 HP '+CHINESE_ARMORY_HP+' · 폭약 해체 가능':'')+(campaignId==='slovak_spring'?'<br>조약군 지휘 혼선 2턴 · 공격 -10%':'')+'</p>';
};
const regionalSelectMission=selectCampaignMission;
selectCampaignMission=function(mission,id=campaignId||'chinese_civil_war'){
 regionalSelectMission(mission,id);const entry=REGIONAL_CAMPAIGN_BALANCE[id]?.[mission];if(!entry)return;
 const status=document.getElementById('campaignStatus');

 status.textContent+=(id==='slovak_spring'?' · 개혁군 / 조약군':' · 국민정부군 / 인민군')+' 시작 '+entry[0]+'/'+entry[1]+'G · 매턴 '+entry[2]+'/'+entry[3]+'G';
};
// 실제 선택창과 같은 임무별 스킬 목록을 읽고 메뉴 상태를 즉시 복원한다.
function regionalSkillNames(side,mission){
 const previous={gameMode,campaignSide,campaignMission};
 try{
  gameMode='campaign';campaignSide=side;campaignMission=mission;
  return getCampaignStrategies().map(skill=>skill.name);
 }finally{
  ({gameMode,campaignSide,campaignMission}=previous);
 }
}
const regionalFactionMenu=openCampaignFactionSelect;
openCampaignFactionSelect=function(){
 regionalFactionMenu();if(!REGIONAL_CAMPAIGN_BALANCE[campaignId])return;
 const limit=getCampaignTurnLimit(selectedCampaignMission);
 for(const id of ['campaignNationalistDesc','campaignPeopleDesc']){
  const el=document.getElementById(id);el.innerHTML=el.innerHTML.replace(/\d+턴 (방어|안에|동안|보호)/g,limit+'턴 $1');

  if(campaignId==='chinese_civil_war'&&selectedCampaignMission>=4){
   const side=id==='campaignNationalistDesc'?'nationalist':'people';
   const names=regionalSkillNames(side,selectedCampaignMission);
   el.innerHTML=el.innerHTML.replace(/선택 스킬: [^<]+/,'선택 스킬: '+names.join(' / '));
  }
 }
 const entry=REGIONAL_CAMPAIGN_BALANCE[campaignId][selectedCampaignMission];
 document.getElementById('campaignFactionDetail').textContent='밸런스 조정 · '+limit+'턴 공방 · '+(campaignId==='slovak_spring'?'개혁군 / 조약군':'국민정부군 / 인민군')+' 시작 '+entry[0]+'/'+entry[1]+'G · 매턴 '+entry[2]+'/'+entry[3]+'G'+(campaignId==='chinese_civil_war'&&selectedCampaignMission===1?' · 무기고 HP '+CHINESE_ARMORY_HP:'');
};

function isChineseCivilWarInfantryModel(unit){return gameMode==='campaign'&&campaignId==='chinese_civil_war'&&unit?.category==='infantry';}
function isCzechCampaignFieldModel(unit){return gameMode==='campaign'&&campaignId==='slovak_spring'&&!!unit&&['infantry','tank'].includes(unit.category)&&unit.type!=='zsu57';}
function getCzechCampaignModelDescription(type,side){
 const names={shock:'체코 방어보병 · 철모·소총·탄약 군장',trench:'슬로바키아 방어보병 · 긴 군복·모래주머니',recon:'국경 정찰병 · 쌍안경·무전기·가벼운 군장',mountain:'타트라 산악보병 · 배낭·밧줄·산악 장비',czech_at_infantry:'무반동포 대전차반 · 굵은 발사관·포미·탄약 상자',engineer:'공병 · 삽·공구함·교량 작업 장비',spetsnaz:'소련 정찰파견대 · 경량 군장·휴대 무전기',atgm:'말류트카 대전차반 · 지상 발사대·유도 장치',logistics:'슈코다 군수지원대 · 보급 가방·의무 상자',czech_t55_command:'연방 지휘 T-55 · 둥근 포탑·장포신·쌍안테나',soviet_t62_guards:'T-62 근위대 · 넓은 포탑·두꺼운 포방패·긴 주포',polish_motor_rifle:'폴란드 Star 660 · 6륜 트럭·차량에 탑승한 보병',soviet_motor_rifle:'소련 BMP-1 · 낮은 경사 차체·작은 포탑·후방 병력실',to55:'TO-55 · 주포 옆의 별도 화염방사관'};
 if(type==='apc')return side==='nationalist'?'체코 OT-64 · 8륜 차체·병력실 해치·소형 포탑':'BTR-60PB · 8륜 차체·작은 포탑·후방 엔진 덮개';
 if(type==='light')return side==='nationalist'?'슬로바키아 OT-62 · 궤도형 병력실·상부 기관총':'PT-76 · 낮은 수륙 차체·주포·후방 추진기';
 if(type==='medium')return side==='nationalist'?'연방 T-55 · 둥근 포탑·긴 주포·외부 연료통':'T-55A · 둥근 포탑·저상 차체·외부 군장';
 return names[type]||'전역별 군복·군장과 장비 형상을 반영한 부대';
}
function drawCzechCampaignFieldModel(ctx,cx,cy,size,facing,type,side){
 const reform=side==='nationalist',inf=UNITS[type]?.category==='infantry',slovak=['trench','mountain','medium','light'].includes(type)&&reform;
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const ink='#293b31',base=reform?(slovak?'#8b8964':'#7b8971'):'#71815a',light='#b8c19a';
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const poly=(p,c)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.8;ctx.stroke();};
 const flag=(x,y)=>{rect(x,y,7,4,'#d6d9be');rect(x,y+2,7,2,'#a56b58');if(reform)poly([[x,y],[x+3,y+2],[x,y+4]],'#496c80');else if(type!=='polish_motor_rifle')rect(x,y,7,4,'#9c6552');};
 oval(1,6,25,27,'#061b174f');
 if(inf){
  const recon=['recon','spetsnaz'].includes(type),mountain=type==='mountain',engineer=type==='engineer',at=type==='czech_at_infantry'||type==='atgm',supply=type==='logistics',trench=type==='trench';
  function man(x,y,k,second){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
   rect(-6,8,5,14,'#53634e');rect(1,8,5,14,'#53634e');line(-4,11,-4,20,light,.6);line(3,11,3,20,light,.6);rect(-7,20,6,4,ink);rect(1,20,6,4,ink);
   if(mountain){rect(-10,-9,20,19,'#566b4d');rect(-9,-7,3,15,'#aaa57c');rect(6,-7,3,15,'#aaa57c');}
   rect(-8,-10,16,trench?26:21,ink);rect(-7,-9,14,trench?24:19,base);rect(-6,-8,2,16,light);line(0,-7,0,7,'#b8c19e',.6);
   for(const x of [-5,1]){rect(x,-4,4,5,'#a4ae8b');line(x,-3,x+4,-3,ink,.6);}line(-5,-9,4,7,'#b8b18b',1.2);rect(-8,7,16,2,'#685c3e');rect(-1,7,3,2,'#c4b980');
   line(-8,-7,-11,1,ink,4);line(-11,1,-7,5,ink,3.7);line(-8,-7,-11,1,base,2.8);line(-11,1,-7,5,base,2.5);line(8,-7,11,1,ink,4);line(11,1,8,5,ink,3.7);line(8,-7,11,1,base,2.8);line(11,1,8,5,base,2.5);
   oval(0,-15,4.5,5.4,'#c8ae88');line(-2,-15,-.5,-15,ink,.6);line(1,-15,2.5,-15,ink,.6);oval(0,-21,6.5,4.7,ink);oval(-.6,-21.7,5.5,3.7,reform?'#78886b':'#62774f');line(-6,-18,6,-18,light,.7);line(-4,-17,-3,-12,'#8c9d79',.65);line(4,-17,3,-12,'#8c9d79',.65);
   if(reform)flag(-9,-6);else rect(-9,-6,3,4,'#9b6955');
   if(engineer){line(-8,14,10,-22,'#987c50',2);rect(7,-27,7,8,'#566d55');rect(-12,10,10,8,'#77815a');line(-11,12,-3,12,light,.7);}
   else if(recon&&!second){rect(-5,-5,10,4,ink);oval(-3,-3,2,2,'#8eaaa0');oval(3,-3,2,2,'#8eaaa0');rect(7,9,7,10,'#4b6748');line(12,10,13,-9,ink,.7);}
   else if(supply){rect(3,10,12,9,'#a4aa83');rect(8,11,2,6,'#d0d4b2');rect(5,13,8,2,'#d0d4b2');rect(-13,10,7,10,'#73855f');}
   else if(at&&!second){line(9,11,9,-28,ink,type==='czech_at_infantry'?5:3);line(8,-24,8,5,'#9ba87b',2);oval(9,-28,3.5,2.5,ink);rect(7,8,6,4,'#6c8058');}
   else{line(-5,11,10,-25,ink,2);line(-5,11,-2,4,'#97754c',3);line(3,-8,8,-18,'#a48b59',2.4);line(10,-25,13,-30,'#a9b59b',1);}
   oval(-7,5,1.5,1.8,'#cbb08a');oval(8,5,1.5,1.8,'#cbb08a');rect(-7,10,4,6,'#747d59');rect(3,10,4,6,'#747d59');
   if(mountain){for(let r=2;r<5;r++){ctx.beginPath();ctx.ellipse(-12,12,r,r+1,0,0,Math.PI*2);ctx.strokeStyle='#b7ae7e';ctx.lineWidth=.6;ctx.stroke();}}ctx.restore();
  }man(-11,3,.9,false);man(12,8,.76,true);
  if(trench)for(let i=0;i<4;i++){rect(-19+i*10,23,9,4,'#a3a17b');line(-18+i*10,24,-12+i*10,24,'#c6c69f',.7);}
  if(type==='atgm'){rect(-8,15,16,5,'#6c8057');line(0,16,0,25,ink,2);line(0,16,-9,24,ink,1.5);line(0,16,9,24,ink,1.5);}
 }else{
  const truck=type==='polish_motor_rifle',bmp=type==='soviet_motor_rifle',wheeled=type==='apc',transport=bmp||wheeled||(reform&&type==='light'),pt=!reform&&type==='light',t62=type==='soviet_t62_guards',command=type==='czech_t55_command';
  const w=t62?17:15,l=truck?26:24;
  if(truck||wheeled){for(const x of [-w,w])for(const y of truck?[-18,7,19]:[-20,-9,4,16]){rect(x-3,y,6,8,ink);line(x-2,y+1,x+2,y+1,'#859577',.7);}}
  else for(const x of [-w,w]){rect(x-4,-l,8,l*2,ink);for(let y=-l+1;y<l;y+=3){rect(x-3,y,6,1,'#96a17f');rect(x-2,y+1,4,1,'#53694b');}}
  poly([[-w+2,-l+5],[-w+7,-l],[w-7,-l],[w-2,-l+5],[w-2,l],[-w+2,l]],base);rect(-w+4,-l+4,3,l*2-8,'#a3af87');
  if(truck){rect(-12,-25,24,16,'#8d9872');rect(-10,-23,8,6,'#36564d');rect(2,-23,8,6,'#36564d');rect(-11,-7,22,30,'#3a553e');for(const x of [-10,7]){rect(x,-5,3,26,'#8b9971');for(const y of [-1,7,15]){oval(x<0?x+4:x-2,y,2.7,3,'#bfa780');oval(x<0?x+4:x-2,y-1,3,2,'#74845c');}}}
  else if(transport){rect(-10,0,20,19,'#526c4b');for(const x of [-8,1]){rect(x,2,7,10,'#8e9d74');line(x+1,3,x+6,3,light,.7);}rect(-9,18,18,4,'#a2ac83');oval(3,-9,6,6,'#354f36');oval(2.5,-9.5,5,5,'#95a77b');line(3,-12,3,bmp?-30:-25,ink,bmp?3.3:1.7);rect(-8,-20,7,7,'#52694d');line(-7,-19,-2,-19,light,.7);}
  else{rect(-10,14,20,8,'#395239');for(let y=15;y<22;y+=2)line(-9,y,9,y,'#8d9f72',.7);oval(0,-2,t62?13:12,t62?14:12,ink);oval(-.6,-3,t62?12:11,t62?13:11,'#8f9e70');oval(-4,-7,6,6,'#b0bb8d');
   line(0,-12,0,t62?-42:pt?-35:-40,ink,t62?5.5:4.6);line(-.8,-13,-.8,t62?-40:pt?-33:-38,'#abb68a',1.8);rect(-3,t62?-43:pt?-36:-41,6,3,ink);oval(6,1,3.8,4,ink);oval(5.5,.5,2.8,3,'#a5b783');line(7,-1,8,-17,ink,1.3);
   for(const x of [-11,11]){line(x,10,x,22,'#647e4e',3.6);line(x-.7,11,x-.7,21,light,.7);}if(command){for(const x of [-10,9])line(x,6,x<0?-12:12,27,ink,.8);rect(-5,5,10,4,'#536f50');}
   if(type==='to55')line(5,-12,5,-29,'#a9b580',2);if(pt){rect(-11,-22,22,3,'#aab68c');for(const x of [-7,7]){oval(x,24,3,2,ink);line(x-2,24,x+2,24,light,.8);}}
  }
  flag(-5,10);for(const x of [-w+4,w-5])for(const y of [-18,14,22])oval(x,y,.65,.65,light);
 }ctx.restore();
}
function getChineseCivilWarModelDescription(type){return ({
 police:'정돈된 야전모·허리띠·장총을 갖춘 국민정부 경비 보병.',national_assault:'철모·기관단총·탄약 주머니를 갖춘 국민정부 돌격보병.',campaign_engineer:'국민정부 군복에 삽·공구함·교량 작업 장비를 휴대한 공병.',marine:'올리브색 군복·철모·기관총과 탄약통을 갖춘 해병대.',militia:'회청색 군복·천 모자·장총·작은 군장을 갖춘 인민군 기본 보병.',protester:'작업복·천 모자·어깨 가방으로 표현한 민간 동원대.',people_saboteur:'폭약 상자·전선 뭉치·소총을 갖춘 파괴공작대.',people_elite:'회녹색 군복·원반 탄창 기관총·충실한 탄약 군장을 갖춘 정예보병.',people_engineer:'회청색 군복에 삽·공구함·도하 작업 장비를 갖춘 인민군 공병.',people_at:'길쭉한 초기형 대전차 발사관과 예비탄 상자를 나눠 운반하는 대전차반.',suicide_militia:'회청색 군복과 큰 폭약 가방으로 구분하는 특수 민병.',mountain:'등산 배낭·밧줄·장총을 갖춘 산악보병.',logistics:'보급 가방·물통·의무 표시 상자를 운반하는 군수지원대.'})[type]||'해당 진영 군복과 소총·야전 군장을 갖춘 보병.';}
function drawChineseCivilWarInfantry(ctx,cx,cy,size,facing,type,side){
 const national=side==='nationalist',police=type==='police',civilian=type==='protester',engineer=['campaign_engineer','people_engineer'].includes(type),elite=type==='people_elite',assault=type==='national_assault',marine=type==='marine',antitank=type==='people_at',sapper=type==='people_saboteur',demolition=type==='suicide_militia',mountain=type==='mountain',supply=type==='logistics';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const ink='#2c3c36',base=national?(marine?'#6d7956':'#a39b74'):(elite?'#7c8b76':civilian?'#89877a':'#7f9391'),trim=national?'#d2c29a':'#b6c6b7',leather=national?'#84704c':'#6c7560';
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 function man(x,y,k,second){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  oval(0,24,10,2.8,'#071a1760');box(-6,8,5,14,'#546860');box(1,8,5,14,'#546860');line(-4,11,-4,20,trim,.65);line(3,11,3,20,trim,.65);box(-7,20,6,4,ink);box(1,20,6,4,ink);
  if(mountain){box(-10,-9,20,20,'#566f5b');box(-9,-8,3,17,'#a5ac87');box(6,-8,3,17,'#a5ac87');oval(0,-11,7,3,'#a0a17a');}
  box(-8,-10,16,21,ink);box(-7,-9,14,19,base);box(-6,-8,2,16,trim);line(0,-7,0,7,trim,.65);
  for(const x of [-5,1]){box(x,-4,4,5,national?'#b5af85':'#a2b19b');line(x,-3,x+4,-3,ink,.6);}for(let y=-4;y<7;y+=3)oval(0,y,.55,.55,'#d6ceae');
  box(-8,7,16,2,leather);box(-1,7,3,2,'#c4b88b');line(-5,-9,4,7,'#c7bd98',1.3);
  for(const x of [-7,3]){box(x,10,4,5,leather);line(x+1,11,x+3,11,trim,.6);}
  line(-8,-7,-11,1,ink,4.2);line(-11,1,-7,5,ink,3.8);line(-8,-7,-11,1,base,2.9);line(-11,1,-7,5,base,2.5);line(8,-7,11,1,ink,4.2);line(11,1,8,5,ink,3.8);line(8,-7,11,1,base,2.9);line(11,1,8,5,base,2.5);
  oval(0,-15,4.5,5.4,'#c7ad88');line(-2,-15,-.5,-15,ink,.65);line(1,-15,2.5,-15,ink,.65);line(-1,-11,1,-11,'#897356',.6);
  const helmet=national&&!police&&!supply&&!civilian;
  if(helmet){oval(0,-21,6.3,4.5,ink);oval(-.5,-21.7,5.4,3.5,'#7c8b64');line(-6,-18,6,-18,trim,.7);line(-4,-17,-3,-12,'#8c9a76',.7);line(4,-17,3,-12,'#8c9a76',.7);}
  else{box(-5,-23,10,6,base);line(-4,-22,4,-22,trim,.7);line(-6,-18,6,-18,ink,1.5);box(-1,-21,2,2,national?'#426783':'#a46550');if(national)oval(0,-20, .6,.6,'#e0e5cc');}
  if(national){box(-9,-6,3,4,'#d4d3b4');box(-9,-6,3,2,'#48697f');oval(-7.5,-5,.6,.6,'#edf0d9');}
  if(engineer){line(-8,14,10,-21,'#9c8054',2.2);box(7,-26,7,8,'#566e5a');line(8,-24,12,-24,trim,.7);box(-12,10,10,8,'#6d7f5b');line(-11,12,-3,12,trim,.8);}
  else if(supply){box(4,9,12,10,'#a0a482');box(9,10,2,7,'#d6d7b6');box(6,12,8,2,'#d6d7b6');box(-13,9,7,10,'#76876b');oval(-10,8,2,1,'#bac4a2');}
  else if(antitank&&!second){line(9,11,9,-28,ink,4);line(8,-25,8,6,'#8d9b74',2);oval(9,-28,3.1,2,ink);oval(9,-28,1.8,1,'#657861');line(9,-6,4,-6,ink,1);}
  else if(!civilian){line(-5,12,10,-24,ink,elite||marine?3:assault?2.6:2);line(-5,12,-2,4,'#9d794e',3);line(3,-8,8,-18,'#ac8959',2.4);if(elite){oval(4,-10,4,2,'#46594a');line(11,-25,8,-31,ink,1);line(11,-25,14,-31,ink,1);}else if(assault||marine)box(2,-2,3,7,ink);else line(10,-24,13,-30,'#a7b19a',1);}
  oval(-7,5,1.6,1.8,'#ccb38e');oval(8,5,1.6,1.8,'#ccb38e');
  if(civilian){box(-13,9,9,10,'#8c7e5e');line(-5,-8,-10,9,'#b5ad84',1.3);}
  if(sapper||demolition){box(-14,10,11,8,'#927b54');for(const x of [-12,-9,-6])line(x,11,x,17,'#c8b484',.7);if(sapper){oval(12,13,4,4,ink);oval(12,13,2.7,2.7,'#99a183');}}
  if(antitank&&second){box(3,9,11,9,'#7a845e');for(const x of [5,9]){line(x,10,x,17,'#c7c4a0',2);oval(x,9,1.3,2,'#5a7054');}}
  if(mountain){for(let r=2;r<=4;r++) {ctx.beginPath();ctx.ellipse(-12,12,r,r+1,0,0,Math.PI*2);ctx.strokeStyle='#b6ae7e';ctx.lineWidth=.6;ctx.stroke();}}
  ctx.restore();
 }
 oval(0,5,25,25,'#071d1640');man(-11,3,.9,false);man(12,8,.76,true);
 ctx.restore();
}
