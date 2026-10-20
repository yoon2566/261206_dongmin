// 독일 내전 임무 1·2·5: 진영별 두 가지 전술. 아시아 전선은 제외한다.
const TNO_FACTION_SKILLS={
 nationalist:[{id:'speer_mobile',name:'기동 공세',cost:90,cooldown:4,description:'이번 자기 턴 지상 전투부대 공격 +20% · 이동 +1'},
 {id:'speer_supply',name:'군수 개혁',cost:0,cooldown:5,description:'부상 지상 전투부대 최대 4개 +40HP · 보급 +100G'}],
 people:[{id:'bormann_hold',name:'방어선 고착',cost:80,cooldown:4,description:'다음 자기 턴 시작까지 지상 전투부대 일반 공격 피해 -25%'},
 {id:'bormann_reserve',name:'예비대 동원',cost:0,cooldown:5,description:'부상 보병 최대 4개 +25HP · 보급 +160G'}]
};
let tnoFactionSkillState={player:{ready:{},mobile:false,hold:false},enemy:{ready:{},mobile:false,hold:false}};
function isTnoGermanSkillBattle(){return gameMode==='campaign'&&campaignId==='new_order'&&[1,2,5].includes(campaignMission);}
function getTnoSkills(owner){return TNO_FACTION_SKILLS[owner==='player'?campaignSide:(campaignSide==='nationalist'?'people':'nationalist')]||[];}
function isTnoSkillGroundUnit(u){return !!u&&u.hp>0&&!u.transportId&&['infantry','tank','artillery'].includes(u.category);}
function canUseTnoFactionSkill(id,owner='player'){
 const skill=getTnoSkills(owner).find(s=>s.id===id);
 return !!skill&&isTnoGermanSkillBattle()&&!gameOver&&turn===owner&&gold[owner]>=skill.cost&&turnNum>=(tnoFactionSkillState[owner].ready[id]||1);
}
function useTnoFactionSkill(id,owner='player'){
 if(!canUseTnoFactionSkill(id,owner))return false;
 const skill=getTnoSkills(owner).find(s=>s.id===id),state=tnoFactionSkillState[owner];
 gold[owner]-=skill.cost;state.ready[id]=turnNum+skill.cooldown;
 const ground=units.filter(u=>u.owner===owner&&isTnoSkillGroundUnit(u));
 if(id==='speer_mobile')state.mobile=true;
 if(id==='bormann_hold')state.hold=true;
 if(id==='speer_supply'||id==='bormann_reserve'){
  gold[owner]+=id==='speer_supply'?100:160;
  for(const u of ground.filter(u=>u.hp<u.maxHp&&(id==='speer_supply'||u.category==='infantry')).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp||a.id-b.id).slice(0,4))u.hp=Math.min(u.maxHp,u.hp+(id==='speer_supply'?40:25));
 }
 addLog(`${owner==='enemy'?'적 ':''}${getCampaignSideName(owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist')} · ${skill.name} 발동` ,owner);
 render();updateUI();return true;
}
const tnoSkillsOriginalInit=initCampaignGame;
initCampaignGame=function(){tnoFactionSkillState={player:{ready:{},mobile:false,hold:false},enemy:{ready:{},mobile:false,hold:false}};return tnoSkillsOriginalInit();};
const tnoSkillsOriginalReset=resetTurnState;
resetTurnState=function(){if(tnoFactionSkillState[turn]){tnoFactionSkillState[turn].mobile=false;tnoFactionSkillState[turn].hold=false;}return tnoSkillsOriginalReset();};
const tnoSkillsOriginalAtk=getEffectiveAtk;
getEffectiveAtk=function(a,d){const value=tnoSkillsOriginalAtk(a,d);return isTnoGermanSkillBattle()&&isTnoSkillGroundUnit(a)&&turn===a.owner&&value>0&&tnoFactionSkillState[a.owner].mobile?Math.round(value*1.2):value;};
const tnoSkillsOriginalMove=getEffectiveMoveRange;
getEffectiveMoveRange=function(u){return tnoSkillsOriginalMove(u)+(isTnoGermanSkillBattle()&&isTnoSkillGroundUnit(u)&&turn===u.owner&&tnoFactionSkillState[u.owner].mobile?1:0);};
const tnoSkillsOriginalDamage=getNormalAttackDamage;
getNormalAttackDamage=function(a,d){const value=tnoSkillsOriginalDamage(a,d);return isTnoGermanSkillBattle()&&isTnoSkillGroundUnit(d)&&tnoFactionSkillState[d.owner].hold&&value>0?Math.max(1,Math.round(value*.75)):value;};
const tnoSkillsOriginalAI=executeAI;
executeAI=function(){
 if(isTnoGermanSkillBattle()&&!gameOver&&turn==='enemy'){
  const friendly=units.filter(u=>u.owner==='enemy'&&isTnoSkillGroundUnit(u)),opponents=units.filter(u=>u.owner==='player'&&u.hp>0);
  const fighting=friendly.some(u=>opponents.some(t=>Math.abs(t.x-u.x)+Math.abs(t.y-u.y)<=5));
  for(const skill of getTnoSkills('enemy'))if((skill.id.endsWith('supply')||skill.id.endsWith('reserve')?friendly.some(u=>u.hp<u.maxHp-20)||gold.enemy<150:fighting))useTnoFactionSkill(skill.id,'enemy');
 }
 return tnoSkillsOriginalAI();
};
const tnoFactionSkillsPanel=document.createElement('section');tnoFactionSkillsPanel.id='tnoFactionSkillsPanel';tnoFactionSkillsPanel.hidden=true;
document.getElementById('unitInfo').before(tnoFactionSkillsPanel);
const tnoSkillsOriginalUI=updateUI;
updateUI=function(){
 tnoSkillsOriginalUI();tnoFactionSkillsPanel.hidden=!isTnoGermanSkillBattle();if(tnoFactionSkillsPanel.hidden)return;
 tnoFactionSkillsPanel.innerHTML=`<h3>${campaignSide==='nationalist'?'슈페어 개혁파':'보어만 보수파'} · 진영 스킬</h3>`+getTnoSkills('player').map(skill=>{
  const wait=Math.max(0,(tnoFactionSkillState.player.ready[skill.id]||1)-turnNum);
  return `<div class="tno-faction-skill"><button type="button" onclick="useTnoFactionSkill('${skill.id}')" ${canUseTnoFactionSkill(skill.id)?'':'disabled'}>${skill.name} · ${wait?`${wait}턴 대기`:skill.cost?`${skill.cost}G`:'무료'}</button><p>${skill.description} · 재사용 ${skill.cooldown}턴</p></div>`;
 }).join('')+`<div class="tno-skill-state">${tnoFactionSkillState.player.mobile?'기동 공세 발동 중 ':''}${tnoFactionSkillState.player.hold?'방어선 고착 발동 중':''}</div>`;
};

// Shared by battle and campaign archive. Rough field equipment, without emissive
// trim: plates, seams, rivets, canvas packs and service-worn painted steel.
function drawTnoFieldModel(ctx,cx,cy,size,facing,type,kind,side='nationalist'){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const dark='#27312b',steel='#626b58',light='#b0b298',cloth='#7b846b',wood='#887151';
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const poly=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.9;ctx.stroke();};
 const rivets=(x,y,w,h)=>{for(const xx of [x+1,x+w-1])for(let yy=y+2;yy<y+h;yy+=5)oval(xx,yy,.6,.6,light);};
 const wear=(x,y,w,h)=>{for(let i=0;i<9;i++){const a=x+((i*7)%Math.max(1,w)),b=y+((i*11)%Math.max(1,h));line(a,b,a+1.8,b+.6,'#b5b29a',.45);}};
 oval(1,6,26,26,'#0005');
 if(kind==='infantry'){
  const student=type==='tno_studentenbund',guard=type==='tno_bormann_guard',para=type==='tno_fallschirmjager',storm=type==='tno_ss_sturmgruppe',engineer=type==='engineer',support=type==='logistics',rocket=type==='atgm';
  function man(x,y,k,second){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
   const coat=student?'#918a70':storm?'#53604e':guard?'#626c5c':cloth;
   rect(-6,7,5,15,'#4d5849');rect(1,7,5,15,'#4d5849');line(-4,10,-4,19,'#8b947d',.7);line(3,10,3,19,'#8b947d',.7);rect(-7,20,6,5,dark);rect(1,20,6,5,dark);
   if(para||!student){rect(-8,-8,16,17,'#484f3e');line(-7,-7,-7,7,'#b0aa87',.9);line(7,-7,7,7,'#b0aa87',.9);}
   rect(-8,-10,16,guard?26:21,dark);rect(-7,-9,14,guard?24:19,coat);rect(-6,-8,2,18,'#a0a68d');line(0,-7,0,10,'#b5b49a',.6);
   for(const a of [-5,2]){rect(a,-4,4,5,'#929880');line(a,-3,a+4,-3,'#505f49',.6);}rect(-8,7,16,2,'#554b36');rect(-1,7,3,2,'#b6aa7b');
   for(const a of [-7,3]){rect(a,10,4,6,'#74785d');line(a+1,11,a+3,11,'#b3ad87',.6);}
   line(-8,-7,-11,1,dark,4);line(-11,1,-7,6,dark,3.5);line(-8,-7,-11,1,coat,2.7);line(-11,1,-7,6,coat,2.5);
   line(8,-7,11,1,dark,4);line(11,1,8,6,dark,3.5);line(8,-7,11,1,coat,2.7);line(11,1,8,6,coat,2.5);
   oval(0,-15,4.5,5.5,'#c3aa87');line(-2,-15,-.5,-15,dark,.6);line(1,-15,2.5,-15,dark,.6);line(-1,-11,1,-11,'#7c6650',.6);
   if(student){rect(-5,-23,10,6,'#6f7560');line(-6,-18,6,-18,dark,2);rect(-11,9,8,9,'#655c45');line(-10,10,-5,10,'#b9ac86',1);}
   else{oval(0,-21,6.4,4.7,dark);oval(-.6,-21.6,5.5,3.7,para?'#818b6f':coat);line(-6,-18,6,-18,'#a5ae94',.8);line(-4,-17,-3,-12,'#6e7c65',.7);line(4,-17,3,-12,'#6e7c65',.7);}
   line(-4,-9,4,7,'#b7aa83',1.4);if(para){line(-5,-9,-3,7,'#c1b18a',1.2);line(5,-9,3,7,'#c1b18a',1.2);rect(-1,1,3,2,'#c5b78c');}
   if(engineer){line(-8,13,10,-19,wood,2);rect(7,-24,7,7,steel);rect(-12,10,9,8,'#6e7355');}
   else if(support){rect(3,9,12,10,'#8d8a67');line(4,11,13,11,light,.8);rect(8,10,2,7,'#c6bfa0');rect(5,12,8,2,'#c6bfa0');}
   else if(rocket){line(9,10,9,-28,dark,4);line(8,-24,8,-9,steel,2);oval(9,-28,3,2,dark);rect(3,-2,4,5,steel);}
   else{line(-5,11,10,-23,dark,storm||(!student&&second)?3:2);line(-5,11,-2,3,wood,3);line(3,-8,8,-18,'#9b815a',2);if(storm||(!student&&second)){rect(1,-1,4,7,dark);line(10,-23,12,-29,dark,1.4);}else line(10,-23,12,-28,'#84927c',1);}
   oval(-7,6,1.5,1.8,'#cbb08a');oval(8,6,1.5,1.8,'#cbb08a');ctx.restore();
  }
  man(-11,3,.9,false);man(12,8,.76,true);
  if(guard){for(let i=0;i<4;i++){rect(-19+i*10,23,9,4,'#9a9370');line(-18+i*10,24,-12+i*10,24,'#c2b992',.6);}}
 }else if(kind==='vehicle'||kind==='artillery'){
  const recon=type==='tno_luchs_recon',leo=type==='tno_leopard_proto',superheavy=type==='tno_ordenspanzer',heavy=superheavy||type==='tno_goring_panzer',transport=['bmp2','apc','bmp1_guards'].includes(type),artillery=kind==='artillery',rocket=type==='bm27';
  const w=recon?12:heavy?18:15,l=recon?23:heavy?26:24;
  if(recon){for(const x of [-w,w])for(const y of [-17,-7,5,15]){rect(x-4,y,7,7,'#222c27');line(x-3,y+1,x+2,y+1,'#65725f',.7);}}
  else for(const x of [-w,w]){rect(x-4,-l,8,l*2,'#252f29');for(let y=-l+1;y<l;y+=3){rect(x-3,y,6,1,'#8b927b');rect(x-2,y+1,4,1,'#4b5949');}for(let y=-l+5;y<l;y+=9)oval(x,y,2.5,3,'#5a6750');}
  poly([[-w+2,-l+3],[-w+7,-l],[w-7,-l],[w-2,-l+3],[w-2,l],[-w+2,l]],heavy?'#636754':leo?'#7c8261':'#69775e');
  rect(-w+4,-l+5,3,l*2-8,'#93997b');rect(-10,l-10,20,8,'#344b37');for(let y=l-9;y<l-2;y+=2)line(-9,y,9,y,'#929a7d',.7);
  if(transport){rect(-10,-10,20,22,steel);for(const x of [-7,2]){rect(x,-5,5,7,'#929c7a');line(x,-4,x+5,-4,light,.7);}rect(-7,-16,14,5,'#849071');line(3,-9,3,-28,dark,3);}
  else if(rocket){rect(-11,-17,22,32,dark);for(const x of [-8,-3,2,7])for(const y of [-13,-5,3]){rect(x,y,3,6,steel);rect(x,y,3,1,'#b0b394');}for(const x of [-20,20])line(x,20,x/2,14,steel,2);}
  else{
   const t=superheavy?14:heavy?13:recon?8:11;
   poly([[-t,-11],[-t+4,-15],[t-3,-14],[t,-8],[t,10],[-t+2,12]],superheavy?'#535c4e':leo?'#8b9271':steel);
   poly([[-t+1,-10],[-t+4,-13],[-t+6,-10],[-t+3,9]],'#a2a68b');rivets(-t,-10,t*2,20);
   const length=superheavy?44:recon?27:artillery?44:leo?39:37,barrel=superheavy?6.5:heavy?5:artillery?5:3.8;
   line(0,-9,0,-length,dark,barrel+1.5);line(-.8,-10,-.8,-length,steel,barrel);line(-1.3,-12,-1.3,-length+2,light,.65);rect(-barrel/2-1,-length-2,barrel+2,3,dark);
   if(superheavy){rect(-7,-17,14,9,'#7f8a6d');line(-5,-16,5,-16,'#c4c5a5',1);rect(-5,-46,10,5,'#26372d');rect(-4,-45,2,3,'#a6ad8e');rect(2,-45,2,3,'#a6ad8e');}
   oval(6,1,3.8,4.1,dark);oval(5.5,.5,2.8,3,'#929e7b');line(7,-1,8,-18,dark,1.2);rect(5,-3,4,4,'#52674b');
   if(recon){line(-7,5,-9,24,dark,.8);rect(-11,6,4,8,'#8d8865');}
   if(superheavy){rect(-15,-12,5,26,'#7c8067');rect(10,-12,5,26,'#7c8067');rivets(-15,-12,30,26);}
   if(artillery){rect(-11,5,7,9,'#7d7654');line(-10,7,-5,7,light,.7);}
   wear(-t,-10,t*2,20);
  }
  for(const x of [-w+4,w-7]){rect(x,l-7,4,6,'#827456');line(x+1,l-6,x+3,l-6,'#b8ab85',.7);}rect(-6,-l+2,12,2,'#b0ad88');rivets(-w+3,-l+4,w*2-6,l*2-8);wear(-w+3,-l+2,w*2-6,l*2-5);
 }else{
  const wing=type==='tno_speer_ho229',ar=type==='tno_speer_ar234',interceptor=type==='tno_bormann_me262',bomber=type==='tno_bormann_me264';
  if(wing){poly([[0,-23],[7,-10],[29,12],[28,18],[7,10],[0,17],[-7,10],[-28,18],[-29,12],[-7,-10]],'#707967');poly([[0,-20],[5,-9],[3,8],[-3,8],[-5,-9]],'#9ba28b');for(const x of [-6,6]){oval(x,-1,2.5,7,dark);line(x,-5,x,4,'#8d9880',.8);}for(const x of [-22,-15,15,22])line(x,6,x,12,'#3e4e40',.7);}
  else{
   const span=bomber?33:ar?25:24;
   poly([[0,-29],[4,-21],[5,-8],[span,-1],[span,5],[5,3],[4,19],[13,23],[13,27],[0,23],[-13,27],[-13,23],[-4,19],[-5,3],[-span,5],[-span,-1],[-5,-8],[-4,-21]],'#7c8471');
   rect(-2,-20,4,39,'#a4aa92');for(const x of bomber?[-23,-11,11,23]:[-12,12]){
    oval(x,2,3.5,bomber?8:11,dark);rect(x-2,-7,4,17,'#9b9e86');oval(x,-7,2.8,2.3,'#2c3d32');line(x-2,6,x+2,6,'#c0bda4',.7);
    if(bomber){line(x-6,-9,x+6,-9,'#b5b7a2',1);line(x,-14,x,-4,'#b5b7a2',1);oval(x,-9,1.5,1.5,dark);}
   }
   for(const x of [-18,18]){line(x,0,x,4,dark,.7);line(x>0?7:-7,3,x,3,'#b0b49b',.6);}line(0,18,0,27,steel,2);
   if(bomber){oval(0,8,3.5,3.5,steel);line(0,8,0,-2,dark,1);rect(-3,-28,6,7,'#52675e');}
   if(interceptor)for(const x of [-2,2])line(x,-25,x,-31,dark,.8);
   if(ar){rect(-3,-27,6,13,'#46635c');for(let y=-25;y<-15;y+=4)line(-3,y,3,y,'#c2c5ad',.7);}
  }
  oval(0,wing?-8:-16,3.2,wing?6:7,'#334b44');line(-1.5,wing?-11:-20,1.5,wing?-8:-15,'#c2c6ae',.8);
  for(const x of [-17,17]){line(x-3,1,x+3,1,'#d0d0b8',1.4);line(x,-2,x,4,'#d0d0b8',1.4);}
  for(let y=-17;y<20;y+=5){line(-3,y,3,y,'#626f5b',.55);oval(-2.8,y,.45,.45,light);oval(2.8,y,.45,.45,light);}wear(-5,-18,10,36);
 }
 ctx.restore();
}
drawTnoGermanInfantryDetailed=function(ctx,cx,cy,s,facing,type){drawTnoFieldModel(ctx,cx,cy,s,facing,type,'infantry');};
drawTnoGermanInfantry=function(ctx,cx,cy,s,facing,type,side){drawTnoFieldModel(ctx,cx,cy,s,facing,type,'infantry',side);};
drawTnoGermanVehicleDetailed=function(ctx,cx,cy,s,facing,type){drawTnoFieldModel(ctx,cx,cy,s,facing,type,'vehicle');};
drawTnoGermanVehicle=function(ctx,cx,cy,s,facing,type,side){drawTnoFieldModel(ctx,cx,cy,s,facing,type,'vehicle',side);};
drawTnoGermanArtillery=function(ctx,cx,cy,s,facing,type,side){drawTnoFieldModel(ctx,cx,cy,s,facing,type,'artillery',side);};
drawTnoGermanAircraft=function(ctx,cx,cy,s,facing,type){drawTnoFieldModel(ctx,cx,cy,s,facing,type,'air');};
for(const [type,note]of Object.entries({
 tno_studentenbund:'가벼운 야전모·천 가방·소총을 갖춘 민병. 저렴한 비용과 빠른 이동으로 빈 전선을 메웁니다.',
 tno_reform_panzergrenadier:'철모·탄약 주머니·소총과 기관총을 갖춘 장갑척탄병. 기갑과 함께 이동하는 균형형 보병입니다.',
 tno_bormann_guard:'긴 야전 군복·무거운 군장·모래주머니가 특징인 거점 방어 보병. 높은 체력 대신 이동이 느립니다.',
 tno_fallschirmjager:'낮은 철모·낙하산 배낭·가슴의 낙하산 끈을 갖춘 정예 기동보병입니다.',
 tno_ss_sturmgruppe:'짙은 회녹색 야전복·기관총·탄약 주머니를 갖춘 고화력 돌격단. 정면 화력을 집중하는 보병입니다.',
 tno_leopard_proto:'낮고 작은 포탑·긴 포신·얇은 외부 적재함을 가진 시제 기동전차. 장갑보다 기동을 중시합니다.',
 tno_luchs_recon:'8개 바퀴·작은 포탑·긴 무전 안테나가 특징인 고속 장갑정찰차입니다.',
 tno_goring_panzer:'넓은 궤도·두꺼운 용접 철판·대형 포탑과 장포신을 가진 중돌파 전차입니다.',
 tno_ordenspanzer:'거대한 각형 전투실·측면 장갑판·차체 밖으로 길게 뻗는 굵은 주포와 대형 포구가 특징인 느린 초중장갑 전차. TNO 가상 편제입니다.',
 tno_speer_ho229:'전익 형상을 유지하되 철판 이음새·보강선·흡입구를 드러낸 시험기 느낌의 제공전투기입니다.',
 tno_speer_ar234:'좁은 동체·유리창 틀·두 개의 외장 제트 엔진을 갖춘 전술폭격기입니다.',
 tno_bormann_me262:'후퇴익·쌍발 엔진·기수 기관포가 드러나는 중무장 요격전투기입니다.',
 tno_bormann_me264:'넓은 날개·네 개의 프로펠러 엔진·방어 포탑을 가진 장거리 중폭격기입니다.'
})){if(UNITS[type])UNITS[type].description=note;}
