// HQ, defense and campaign infantry all share the vehicles' overhead perspective.
(()=>{
 function draw(ctx,x,y,size,u){
  if(!['headquarters','defense','campaign'].includes(gameMode)||!u||u.category!=='infantry'||/cavalry|horse/.test(u.type)||['kr_un_jeep','kp_motorcycle'].includes(u.type))return false;
  const campaign=gameMode==='campaign',campaignSideKey=campaign&&typeof getCampaignSideForOwner==='function'?getCampaignSideForOwner(u.owner):null,westernSide=campaignSideKey==='nationalist';
  const name=UNITS[u.type]?.name||'',type=u.type,identity=type+' '+name;
  const country=UNITS[type]?.country||({eu_nato_police:'west_germany',eu_nato_citizen:'west_germany',eu_ddr_rifle:'east_germany'})[type]||(campaign&&campaignId!=='europe_total_war'?'campaign_'+campaignId+'_'+(westernSide?'west':'east'):getFactionKeyForOwner(u.owner)==='nato'?'usa':'ussr');
  const band=type.startsWith('band_'),guard=['wp_ro_guard','wp_hu_capital'].includes(type),m60=type==='inf_us_m60_team',ags=type==='inf_su_ags17',airborne=/airborne|공수/.test(identity),special=/spetsnaz|특전|특수전|마리네예거/.test(identity),sniper=type==='inf_su_svd';
  const role=band?'band':/recon|scout|정찰|시시/.test(identity)?'recon':/engineer|공병/.test(identity)?'engineer':/medic|의무|군의|치료/.test(identity)?'medic':/logistics|군수|보급/.test(identity)?'supply':sniper?'sniper':/ags17|유탄/.test(identity)?'grenade':/machine|기관총|mg_team|mag_team|m60_team/.test(identity)?'mg':/mortar|박격/.test(identity)?'mortar':/flame|화염/.test(identity)?'flame':/recoilless|무반동|대전차/.test(identity)?'at':'rifle';
  const inTrench=Number.isInteger(u.x)&&Number.isInteger(u.y)&&!!getFieldTrenchAt(u.x,u.y);
  const shock=type==='shock',trenchCrew=type==='trench',mountain=/mountain|alpini|산악/.test(identity),italian=mountain&&(UNITS[type]?.country==='italy'||/alpini|이탈리아/.test(identity));
  const french=UNITS[type]?.country==='france',british=UNITS[type]?.country==='uk',sas=type==='nato_uk_sas';
  const nato=campaign&&campaignId!=='europe_total_war'?(westernSide&&!['slovak_spring','soviet_afghan'].includes(campaignId)):getFactionKeyForOwner(u.owner)==='nato';
  const uniformProfiles={
   usa:['#718060','#a0ac85','#40583d','woodland'],ussr:['#918660','#b6ad81','#626442','solid'],
   uk:['#747952','#a9aa7b','#3e523d','dpm'],france:['#77816a','#aab196','#4c624b','solid'],
   west_germany:['#747e62','#a8af91','#4d6047','solid'],east_germany:['#8b8668','#b7b193','#606247','rain'],
   poland:['#78806a','#a7af93','#4e624a','puma'],romania:['#85805c','#b2aa7b','#586242','leaf'],
   hungary:['#7b7c5c','#acac84','#535c42','solid'],italy:['#687f78','#9eb0a0','#425e57','solid'],
   belgium:['#7e8962','#b5b18b','#4c6547','jigsaw'],sweden:['#59765c','#93a386','#36543d','solid'],
   norway:['#7e885f','#b0b28d','#496044','splinter'],finland:['#83947b','#bec7a3','#486952','leaf'],
   bulgaria:['#99916c','#c1b68e','#69704c','splinter'],
   campaign_chinese_civil_war_west:['#8a8f6a','#b9bd97','#5c6247','solid'],campaign_chinese_civil_war_east:['#7f8a86','#b1bbb3','#55625e','solid'],
   campaign_korean_war_west:['#788469','#b3bc9a','#4b604d','solid'],campaign_korean_war_east:['#7c8580','#b8c3b1','#4e625d','solid'],
   campaign_vietnam_war_west:['#68805a','#a9b68c','#3e5d42','solid'],campaign_vietnam_war_east:['#666e60','#a5ac97','#414f45','solid'],
   campaign_slovak_spring_west:['#82907a','#b7c4a7','#536958','solid'],campaign_slovak_spring_east:['#777f59','#afb78d','#4c5c42','solid'],
   campaign_soviet_afghan_west:['#8c825d','#c2b68d','#5e6046','solid'],campaign_soviet_afghan_east:['#8f795c','#c7b092','#635440','solid'],
   campaign_middle_east_1973_west:['#76805c','#a9b08a','#4a5a40','solid'],campaign_middle_east_1973_east:['#a3966c','#cbbf95','#73694a','solid']
  };
  if(campaign&&type.startsWith('cp_'))uniformProfiles[country]=['#85866f','#c3c6ad','#59604e','solid'];
  if(type==='kr_student')uniformProfiles[country]=['#2e323b','#5b616d','#16191f','solid'];
  if(type==='kr_police')uniformProfiles[country]=['#2f3e58','#627593','#1a2437','solid'];
  const profile=uniformProfiles[country]||uniformProfiles[nato?'usa':'ussr'];
  const ink='#24372c',cloth=sas?'#343e43':band?(country==='uk'?'#a34f42':country==='usa'?'#41576b':country==='east_germany'?'#81877b':'#78805a'):profile[0],light=sas?'#758078':profile[1],dark=sas?'#1e2c30':profile[2],metal='#34473e',skin='#bda580';

  ctx.save();ctx.translate(x,y);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.facing]??0);
  function ellipse(a,b,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(a,b,rx,ry,0,0,Math.PI*2);ctx.fill();}
  function rect(a,b,w,h,c){ctx.fillStyle=c;ctx.fillRect(a,b,w,h);}
  function line(a,b,c,d,color,w){ctx.strokeStyle=color;ctx.lineWidth=w||1;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();}
  function nationalPatch(){
   if(country.startsWith('campaign_'))return;
   const px=-6,py=-2.6,w=2.8,h=1.9;
   const red='#aa5149',white='#dedcc5',blue='#496680',gold='#c0aa63',green='#597b53';
   ctx.save();ctx.beginPath();ctx.rect(px,py,w,h);ctx.clip();
   const fill=c=>rect(px,py,w,h,c);
   const horizontal=colors=>colors.forEach((c,k)=>rect(px,py+h*k/colors.length,w,h/colors.length,c));
   const vertical=colors=>colors.forEach((c,k)=>rect(px+w*k/colors.length,py,w/colors.length,h,c));
   if(country==='usa'){
    fill(white);for(let k=0;k<7;k++)rect(px,py+k*h/7,w,h/14,red);
    rect(px,py,w*.45,h*.56,blue);for(let k=0;k<4;k++)rect(px+.18+(k%2)*.45,py+.15+Math.floor(k/2)*.35,.15,.12,white);
   }else if(country==='uk'){
    fill(blue);line(px,py,px+w,py+h,white,.42);line(px+w,py,px,py+h,white,.42);
    line(px,py,px+w,py+h,red,.15);line(px+w,py,px,py+h,red,.15);
    rect(px,py+h*.35,w,h*.3,white);rect(px+w*.37,py,w*.26,h,white);
    rect(px,py+h*.42,w,h*.16,red);rect(px+w*.44,py,w*.12,h,red);
   }else if(country==='france')vertical([blue,white,red]);
   else if(country==='italy')vertical([green,white,red]);
   else if(country==='romania')vertical([blue,gold,red]);
   else if(country==='belgium')vertical(['#26302b',gold,red]);
   else if(country==='poland')horizontal([white,red]);
   else if(country==='hungary')horizontal([red,white,green]);
   else if(country==='bulgaria')horizontal([white,green,red]);
   else if(['west_germany','east_germany'].includes(country)){
    horizontal(['#26302b',red,gold]);if(country==='east_germany')ellipse(px+w*.5,py+h*.5,.35,.47,gold);
   }else if(country==='ussr'){
    fill(red);line(px+.45,py+.35,px+.95,py+.85,gold,.22);line(px+.4,py+.6,px+.9,py+.45,gold,.2);ellipse(px+.8,py+.3,.15,.15,gold);
   }else if(['sweden','norway','finland'].includes(country)){
    fill(country==='sweden'?blue:country==='norway'?red:white);
    const cross=country==='sweden'?gold:country==='finland'?blue:white;
    rect(px+w*.28,py,w*.19,h,cross);rect(px,py+h*.36,w,h*.26,cross);
    if(country==='norway'){rect(px+w*.33,py,w*.09,h,blue);rect(px,py+h*.43,w,h*.12,blue);}
   }
   ctx.restore();ctx.strokeStyle='#334638';ctx.lineWidth=.25;ctx.strokeRect(px,py,w,h);
  }
  function drawBandFormation(){
   const dress=({usa:{coat:'#354e65',hi:'#71899a',shade:'#203847',pants:'#516b80',trim:'#c3b076',stripe:'#cfb678',cap:'#344c61'},uk:{coat:'#a34f43',hi:'#ce8970',shade:'#693e39',pants:'#28363c',trim:'#d0c5a1',stripe:'#ad574a',cap:'#1e292b'},ussr:{coat:'#788060',hi:'#afb38c',shade:'#4c5d44',pants:'#35434c',trim:'#c4b16f',stripe:'#a05a48',cap:'#798462'},east_germany:{coat:'#7e8981',hi:'#b4bdb0',shade:'#4d6057',pants:'#65766c',trim:'#c6c9b4',stripe:'#b0b5a0',cap:'#8d988c'}})[country]||{coat:cloth,hi:light,shade:dark,pants:dark,trim:light,stripe:light,cap:cloth};
   const dug=Number.isInteger(u.x)&&Number.isInteger(u.y)&&!!getFieldTrenchAt(u.x,u.y);
   if(dug){ellipse(0,4,25,17,'#6b593b');ellipse(0,4,23,14,'#252d21');ctx.save();ctx.beginPath();ctx.rect(-27,-44,54,52);ctx.clip();}
   function musician(px,py,trumpet){
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.translate(px,py);ellipse(0,5,8,13,'#081a1655');
    for(const side of [-1,1]){const step=dug?0:side*(trumpet?-1:1);
     line(side*2.2,4,side*3.3,9+step,dress.pants,3.7);line(side*3.3,9+step,side*3.4,13+step,dress.pants,3);
     line(side*3.8,5,side*4.3,12+step,dress.stripe,.55);ellipse(side*3.4,14+step,1.8,2.6,'#1d2c2b');line(side*3.4-1,13+step,side*3.4+1,13+step,'#758078',.5);
    }
    ellipse(0,0,5.6,7.2,'#22372f');const fabric=ctx.createLinearGradient(-5,0,5,0);fabric.addColorStop(0,dress.shade);fabric.addColorStop(.45,dress.coat);fabric.addColorStop(.7,dress.coat);fabric.addColorStop(1,dress.shade);ellipse(0,0,4.9,6.4,fabric);
    line(0,-3.7,0,5,dress.shade,.5);line(-3.3,4.7,3.3,4.7,dress.trim,.85);line(-3,5.5,3,5.5,dress.shade,.5);
    for(const side of [-1,1]){line(side*3,-3.8,side*5,-3,dress.trim,1.1);line(side*4.9,-2.5,side*6.9,-7.3,dress.coat,3.1);
     const handX=trumpet?side*2:side*4.7,handY=trumpet?-15:-12;
     line(side*6.9,-7.3,handX,handY,dress.coat,2.7);line(handX-.8,handY+1.3,handX+.8,handY+1.3,dress.trim,.65);ellipse(handX,handY,1.2,1.15,skin);
    }
    // Hip-mounted pistol is visibly separate from the instrument and the belt.
    rect(4.2,2.4,2.3,4.5,'#25342e');rect(4.4,1.2,1.8,2.1,'#34483f');line(4.7,1.5,5.8,1.5,'#96a093',.5);
    if(!trumpet){line(-3.3,-3.5,-4.7,-15,dress.trim,.6);line(3.3,-3.5,4.7,-15,dress.trim,.6);}
    ellipse(0,-6.6,4.4,4.6,'#25362e');
    if(country==='uk'){
     ellipse(0,-8,4.4,6.7,'#1b2829');ellipse(-.8,-8.5,3.6,5.8,'#293536');for(let k=0;k<3;k++)line(-2+k*2,-11.5,-2+k*2,-5,'#3c4440',.3);line(-3,-3,3,-3,dress.trim,.55);
    }else{
     ellipse(0,-6.8,4.7,4.2,dress.shade);ellipse(-.5,-7.3,4.2,3.5,dress.cap);line(-3.8,-5.2,3.8,-5.2,country==='ussr'?'#a15c4e':dress.trim,.85);
     ellipse(0,-10.1,3.5,1.3,'#1c2b29');line(-2.8,-10.1,2.8,-10.1,'#687a6d',.4);ellipse(0,-7.8,.55,.65,dress.trim);
    }
    if(trumpet){
     // Mouthpiece, connected twin tubes, valves and flared bell all point forward.
     line(0,-10.2,0,-12.4,'#d3be7c',.75);line(-.65,-12.2,-.65,-21.7,'#b99b51',1.05);line(.65,-13,.65,-21.7,'#e1cc87',.75);
     ctx.strokeStyle='#c4aa62';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(-.65,-13);ctx.bezierCurveTo(-3,-13,-3,-19,-.65,-19);ctx.stroke();
     for(let k=0;k<3;k++){const vy=-14.3-k*1.4;line(-1.8,vy,1.8,vy,'#dcca8b',.65);ellipse(1.9,vy,.5,.35,'#e5d49b');}
     ctx.fillStyle='#c6aa60';ctx.beginPath();ctx.moveTo(-.8,-20.5);ctx.lineTo(-2.5,-23);ctx.lineTo(2.5,-23);ctx.lineTo(.8,-20.5);ctx.closePath();ctx.fill();ellipse(0,-23,2.6,1.15,'#e0ca83');ellipse(0,-23,1.8,.6,'#67562e');
     ellipse(-2,-15,1.05,.85,skin);ellipse(2,-15.4,1,.85,skin);
    }else{
     // Drum hangs ahead of the body. Both hands hold actual drumsticks.

     rect(-5.3,-18.7,10.6,4.9,country==='uk'?'#8d4c42':'#536576');ellipse(0,-14,5.3,1.7,dress.trim);ellipse(0,-18.7,5.7,2.8,dress.trim);ellipse(0,-18.9,4.9,2.1,'#d8d4b9');
     for(const rx of [-3.5,0,3.5])line(rx,-16.8,rx,-13.5,'#bdc1aa',.4);
     line(-4.7,-12,-.5,-20.5,'#c6a776',.7);line(4.7,-12,.7,-19.5,'#dfc497',.7);ellipse(-.5,-20.5,.4,.4,'#e3d0a2');ellipse(.7,-19.5,.4,.4,'#e3d0a2');
    }
    nationalPatch();ctx.restore();
   }
   musician(-9,-4,false);musician(10,14,true);
   if(dug){ctx.restore();for(let k=-2;k<=2;k++){ellipse(k*9,11+Math.abs(k)*.6,5.5,3.4,'#a38b5d');line(k*9-3,11+Math.abs(k)*.6,k*9+3,11+Math.abs(k)*.6,'#c1aa75',.7);}}
  }
  if(band){drawBandFormation();ctx.restore();return true;}
  function slungRifle(){
   ctx.save();ctx.translate(3.4,1);ctx.rotate(.22);
   // Stock omitted by art direction; receiver and muzzle stay above the shoulder.
   rect(-1,-4.5,2,8,metal);rect(-1.3,-10.5,2.6,6,nato?'#394c40':'#8b774d');
   line(0,-10.5,0,-17,metal,1.05);rect(-.9,-18,1.8,1.4,ink);
   rect(-.5,-14,1.5,1.1,metal);rect(1,-2,2.5,1.5,metal);
   if(nato){line(-1,-5,1.5,-5,light,.5);rect(-1.6,-3.8,.7,2.1,metal);}
   else line(2.7,-1,3.5,2.5,metal,1.3);
   ctx.restore();
  }
  function aimedWeapon(machineGun,slung=false){
   ctx.save();ctx.translate(slung?3.6:2.5,slung?6:-10);ctx.rotate(slung?.16:machineGun?-.035:-.07);
   // No buttstock: the visible weapon starts at the receiver, held between both hands.
   const steel='#293b35',edge='#85968b';
   if(machineGun&&!nato){
    // Reference silhouette: ribbed receiver, long barrel, gas tube and ammunition box.
    rect(-1.9,-6.5,3.8,8,ink);rect(-1.4,-6,2.8,7,'#4b5550');
    for(let k=-5.5;k<0;k+=1.2)line(-1.4,k,1.4,k,'#7f8980',.45);
    line(0,-6.5,0,-25,ink,1.35);line(-.35,-7,-.35,-24,'#8b958a',.4);
    line(1,-7,1,-18,metal,.85);rect(-.9,-26,1.8,1.5,ink);
    rect(-1,-22,2,.7,'#90998b');rect(1.4,-.5,1.2,2.6,ink);
    line(1.5,-5,3,-7,metal,.8);line(3,-7,3,-9,metal,.8);
    rect(-6,-3.7,3.8,5,'#686b48');line(-5.3,-2.8,-5.3,.6,'#97946a',.5);
    for(let k=0;k<4;k++)line(-3.8+k*.65,-4,-3.8+k*.65,-1.9,'#ad9560',.6);
    if(slung){line(-1,-17,-1.8,-7,metal,.8);line(1,-17,1.8,-7,metal,.8);}
    else{line(-.7,-17,-4.5,-11,metal,.9);line(.7,-17,4.5,-11,metal,.9);}
   }else if(machineGun){
    // M60 silhouette: broad top cover, perforated fore-end, gas tube and forward bipod.
    rect(-2.1,-6.5,4.2,8.2,ink);rect(-1.7,-6.2,3.4,7.5,steel);
    rect(-1.4,-6,2.8,4.7,'#65766b');line(-1.5,-5.7,1.2,-5.7,edge,.6);
    line(-1.4,-2.5,1.4,-2.5,'#a5b09a',.5);rect(1.4,-.8,1.1,3,steel);
    rect(-1.4,-13.7,2.8,7.5,'#48594d');line(-.9,-13.2,-.9,-6.5,edge,.5);
    for(let h=-12.6;h<-7;h+=1.6){ellipse(-.65,h,.4,.52,ink);ellipse(.65,h,.4,.52,ink);}
    line(0,-14,0,-23.5,steel,1.4);line(-.35,-14,-.35,-23,edge,.4);
    line(1,-12,1,-20,steel,.8);rect(-1.2,-22.9,2.4,1,steel);rect(-.9,-25,1.8,2,ink);
    if(slung){line(-.8,-16.8,-1.8,-8,steel,1);line(.8,-16.8,1.8,-8,steel,1);}else{line(-.8,-16.8,-5.2,-12.6,steel,1);line(.8,-16.8,5.2,-12.6,steel,1);}
    line(-5.3,-12.5,-3.8,-12.5,edge,.6);line(3.8,-12.5,5.3,-12.5,edge,.6);
    line(1.8,-5.3,3.3,-7.7,steel,.9);line(3.3,-7.7,3.3,-10,steel,.9);line(3.3,-10,1.8,-10,steel,.9);
    rect(-7.5,-4.8,4.5,5.2,'#5b6448');rect(-7,-4.3,3.5,1,'#a0a277');
    for(let i=0;i<5;i++){const bx=-5.5+i*.8,by=-4.3-Math.sin(i*.55)*1.2;line(bx,by,bx,by+2.4,'#b29b60',.65);}
   }else{
    rect(-1.4,-4.7,2.8,6.2,steel);rect(-.9,-10.8,1.8,6.1,nato?'#3d5045':'#8a774c');
    line(-.5,-10.5,-.5,-5,edge,.45);line(0,-11,0,-19.5,steel,1.15);
    rect(-1,-21,2,1.5,ink);rect(-.7,-16.7,1.4,.7,steel);rect(1,-2.6,2.7,1.3,steel);
    if(!nato)line(3.2,-1.9,3.8,1.5,steel,1.1);
   }
   ctx.restore();
  }
  function nationalWeapon(){
   ctx.save();ctx.translate(2.5,-10);ctx.rotate(-.07);
   const steel='#243830',edge='#8b9985';
   if(french){
    rect(-1.5,-7.5,3,9,steel);rect(-1.2,-12,2.4,5,'#46574a');
    line(0,-12,0,-19,steel,1.05);rect(-.8,-20,1.6,1.4,steel);
    line(-1.6,-6,-1.6,-12.5,edge,.75);line(1.6,-6,1.6,-12.5,steel,.75);line(-1.6,-12.5,1.6,-12.5,edge,.8);
    rect(1,-.8,2.3,2,steel);line(-2,-8,-3.6,-4,steel,.65);line(2,-8,3.6,-4,steel,.65);
   }else if(!sas){
    // L85-style compact bullpup for British field infantry, separate from SAS MP5.
    rect(-1.4,-6.5,2.8,8,steel);rect(-1.2,-11,2.4,4.5,'#65734b');
    line(0,-11,0,-19,steel,1.05);rect(-.8,-20,1.6,1.4,steel);rect(1,-.5,2.3,2.4,steel);
    rect(-1,-8.5,2,4.5,'#1d302a');line(-.6,-8,-.6,-4.5,edge,.4);
   }else{
    // Compact MP5 and suppressor retain the established SAS counter-terror outfit.
    rect(-1.2,-5,2.4,7,steel);rect(-1.5,-9,3,4,'#3a4745');
    line(0,-9,0,-13,steel,1);rect(-1,-19,2,6,'#253532');line(-.6,-18.5,-.6,-13.5,edge,.35);
    line(1,-1.7,3,1.8,steel,1.6);rect(-.8,-7,1.6,.8,edge);
   }
   ctx.restore();
  }
  function sniperWeapon(){
   ctx.save();ctx.translate(2.5,-10);ctx.rotate(-.07);
   const steel='#263b35',edge='#8a9783';
   if(nato){
    // M21-inspired straight fore-end and compact box magazine; no buttstock.
    rect(-1.5,-8,3,9,'#665e41');rect(-1.1,-5.4,2.2,6.8,steel);
    line(-1,-8,1,-8,'#9b9365',.6);line(0,-8,0,-23,steel,1.05);
    line(-.3,-9,-.3,-22,edge,.35);rect(-.8,-24.3,1.6,1.6,steel);
    rect(1,-1.5,2.4,2.2,steel);line(1.2,-1,3,-1,edge,.4);
    rect(-1.05,-8.5,2.1,6.5,'#182b27');rect(-1.35,-9.1,2.7,1.5,steel);
    line(-.65,-8,-.65,-3,edge,.4);rect(-1.25,-3.5,2.5,1.2,steel);
   }else{
    // SVD-inspired long barrel, vented wooden handguard and curved magazine.
    rect(-1.4,-12.5,2.8,8,'#886c43');line(-1,-12.2,-1,-5,'#b49b69',.5);
    for(let k=-11.5;k<-5;k+=1.6)line(-.7,k,.7,k,steel,.65);
    rect(-1.1,-4.7,2.2,6,steel);line(0,-12.5,0,-28,steel,1);
    line(-.3,-13,-.3,-26,edge,.35);rect(-.75,-29.3,1.5,2,steel);rect(-1.1,-25,2.2,.7,steel);
    ctx.strokeStyle=steel;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(1.2,-1.5);ctx.quadraticCurveTo(4,-.3,3.7,3);ctx.stroke();
    rect(-2.7,-8,1.8,6,'#182b27');rect(-3,-8.5,2.4,1.4,steel);line(-2.3,-7.5,-2.3,-2.5,edge,.4);
    line(-1.4,-3.5,-.3,-3.5,steel,.8);
   }
   ctx.restore();
  }
  function soldier(a,b,observer,step,cover=false,slungMachine=false,equipment=null){
   ctx.save();ctx.translate(a,b);ellipse(1,4,8.5,12,'#091c1555');
   // Rear overhead walking pose: separated thighs, knees and staggered boots.
   for(const side of [-1,1]){
    const forward=side*step,hip=side*2.1,knee=side*3.5,ankle=side*3.8+forward*.25;
    line(hip,4,knee,8+forward,dark,4.2);line(hip+.3,4.7,knee+.3,8+forward,cloth,2.9);
    line(knee,8+forward,ankle,12+forward,cloth,3.2);
    line(knee-.9,8+forward,knee+.9,8+forward,light,.65);
    ellipse(ankle,13+forward,1.9,2.8,ink);line(ankle-.8,12+forward,ankle+.8,12+forward,'#70816b',.6);
   }
   ellipse(0,.3,5.7,7.2,ink);
   const fabric=ctx.createLinearGradient(-5,0,5,0);fabric.addColorStop(0,dark);fabric.addColorStop(.35,cloth);fabric.addColorStop(.7,cloth);fabric.addColorStop(1,dark);
   ellipse(0,.3,4.9,6.4,fabric);ellipse(-4,-2.5,1.6,2.8,cloth);ellipse(4,-2.5,1.6,2.8,cloth);
   // Country-specific cloth pattern is clipped to the blouse and trouser legs.
   if(!sas&&!guard&&!band&&profile[3]!=='solid'){
    ctx.save();ctx.beginPath();ctx.ellipse(0,.3,4.9,6.4,0,0,Math.PI*2);ctx.rect(-5,6,3.5,6);ctx.rect(1.5,6,3.5,6);ctx.clip();
    const pattern=profile[3];
    if(pattern==='rain'){
     for(let k=0;k<30;k++){const px=-5+(k*7%19)*.55,py=-6+(k*11%31)*.6;line(px,py,px,py+1.7,'#615b43',.32);}
    }else if(pattern==='splinter'){
     for(let k=0;k<9;k++){const px=-6+(k*7%13),py=-6+(k*5%17);ctx.fillStyle=k%2?'#5d7352':'#887658';ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+3.5,py+.3);ctx.lineTo(px+1,py+3);ctx.lineTo(px-1,py+1);ctx.fill();}
    }else{
     const colors=pattern==='woodland'?['#344e37','#8f7f54','#263c2c']:pattern==='dpm'?['#354b32','#947a4e','#273b2b']:pattern==='jigsaw'?['#566c42','#9d8159','#a5a276']:pattern==='puma'?['#4c624d','#707b59']:['#456747','#adae7d','#627c54'];
     for(let k=0;k<14;k++){const px=-5+(k*7%19)*.55,py=-6+(k*11%31)*.6;ellipse(px,py,pattern==='puma'?.65:1.9,pattern==='dpm'?.6:1.05,colors[k%colors.length]);if(pattern==='dpm')line(px,py,px+2.4,py-.8,colors[k%colors.length],.8);}
    }
    ctx.restore();
   }
   // Relaxed arms follow the body; binocular users lift both hands forward.
   if(cover){
    line(-4.8,-3,-6,-7,cloth,3.2);line(-6,-7,1,-13,cloth,2.7);
    line(4.8,-3,6,-6,cloth,3.2);line(6,-6,3,-9,cloth,2.7);
    ellipse(1,-13,1.4,1.25,skin);ellipse(3,-9,1.4,1.25,skin);line(-5.7,-6,-4,-7.5,light,.55);line(5.7,-5.5,4.6,-6.4,light,.55);
   }else if(equipment==='agsGun'){
    line(-4.8,-2,-6,2,cloth,3);line(-6,2,-3.5,4,cloth,2.5);line(4.8,-2,6,2,cloth,3);line(6,2,3.5,4,cloth,2.5);ellipse(-3.5,4,1.2,1.1,skin);ellipse(3.5,4,1.2,1.1,skin);
   }else if(equipment==='crew'){
    line(-4.7,-3,-5,-.5,cloth,3);line(-5,-.5,1,1,cloth,2.5);
    line(4.7,-3,7,0,cloth,3);line(7,0,6,-2,cloth,2.5);
    ellipse(6,-2,1.2,1.1,skin);ellipse(1,1,1.2,1.1,skin);
   }else if(equipment==='ammo'||equipment==='supply'){
    line(-4.7,-2,-6,2,cloth,3);line(-6,2,-3,5,cloth,2.5);line(4.7,-2,6,2,cloth,3);line(6,2,3,5,cloth,2.5);
    ellipse(-3,5,1.2,1.2,skin);ellipse(3,5,1.2,1.2,skin);
   }else if(observer){
    line(-4.7,-3,-6.5,-7,cloth,3.2);line(-6.5,-7,-2,-10,cloth,2.6);
    line(4.7,-3,6.5,-7,cloth,3.2);line(6.5,-7,2,-10,cloth,2.6);
    ellipse(-2,-10,1.3,1.1,skin);ellipse(2,-10,1.3,1.1,skin);
   }else for(const side of [-1,1]){
    const swing=side*step*.65;
    line(side*4.8,-3,side*6.7,.5+swing,cloth,3.1);
    line(side*6.7,.5+swing,side*6.6,4+swing,cloth,2.5);
    ellipse(side*6.6,4.5+swing,1.25,1.5,skin);
    line(side*5.2,-2.5,side*6.6,.5+swing,light,.6);
   }
   rect(-4.4,3.5,8.8,1.2,dark);
   ellipse(0,1.5,3.7,4.9,dark);rect(-3,-1,6,6.5,cloth);
   line(-2.8,-.5,2.8,-.5,light,.8);line(-2.6,4.2,2.6,4.2,light,.6);
   if(!guard&&!band){rect(-4.9,2.5,2.3,2.8,light);rect(2.6,2.5,2.3,2.8,light);}
   line(-3.8,-3.5,-1.3,5,nato?'#8b9775':'#a09b72',.9);line(3.8,-3.5,1.3,5,nato?'#8b9775':'#a09b72',.9);
   line(-3.6,-3.7,-1.7,-2.5,dark,.55);line(3.6,-3.7,1.7,-2.5,dark,.55);
   line(-4.7,-1.5,-5.5,.2,dark,.55);line(4.7,-1.5,5.5,.2,dark,.55);
   
   if(shock){
    // Round NATO grenade / ribbed Warsaw grenade, secured to the belt.
    for(const gx of [-4.6,4.6]){
     ellipse(gx,3.3,1.45,1.9,ink);ellipse(gx,3.3,1.1,1.5,nato?'#839362':'#6d8050');
     rect(gx-.5,1.3,1,1,metal);line(gx+.7,1.4,gx+1,3.7,'#b1b79a',.55);
     if(!nato){for(let gy=2.5;gy<4.5;gy+=.7)line(gx-.8,gy,gx+.8,gy,dark,.4);line(gx,2,gx,4.7,dark,.4);}
    }
    if(!cover){
     ellipse(6.6,5.2,1.6,2,ink);ellipse(6.6,5.2,1.2,1.6,nato?'#94a06a':'#778a53');
     rect(6.1,3.2,1,1,metal);line(7.3,3.6,7.8,5.6,'#c2c5a6',.65);
     ctx.strokeStyle='#aab49c';ctx.lineWidth=.45;ctx.beginPath();ctx.ellipse(6.2,3,.7,.6,0,0,Math.PI*2);ctx.stroke();
     ellipse(6.2,4.1,.75,.7,skin);
    }
   }
   if(mountain){
    // Packed rucksack: rounded canvas body, flap, rolled blanket and tension straps.
    ellipse(0,2,5.5,6.7,ink);ellipse(0,2,4.9,6,nato?'#969a70':'#a39768');
    rect(-4.1,-1.8,8.2,7,nato?'#9b9e73':'#a3986a');
    ellipse(0,-1.5,4.4,1.9,nato?'#b4b58a':'#bdb184');
    line(-3,-1.4,3,-1.4,light,.6);line(-3.6,4.5,3.6,4.5,dark,.65);
    ellipse(-4.2,2.5,1.4,2.6,dark);ellipse(4.2,2.5,1.4,2.6,dark);
    ctx.lineCap='round';line(-4.5,6.3,4.5,6.3,ink,4);line(-4.2,6.3,4.2,6.3,nato?'#c1b48b':'#bbab7f',3);ctx.lineCap='butt';
    for(const sx of [-2,2]){line(sx,-1.7,sx,6.7,'#b0ad83',.85);rect(sx-.6,2.7,1.2,1.2,ink);rect(sx-.35,2.9,.7,.6,'#a7ad99');}
    // Coiled climbing rope, kept to one side so the rifle remains readable.
    for(let k=0;k<4;k++){ctx.strokeStyle=k%2?'#a69a6d':'#c0b18a';ctx.lineWidth=.55;ctx.beginPath();ctx.ellipse(-5.1,1+k*.75,1.25,2,0,0,Math.PI*2);ctx.stroke();}line(-5.2,3,-5.5,6,'#a69a6d',.65);
    line(6.2,5,6.2,-2,'#75664a',.85);rect(5,-4,2.4,2.7,'#859288');line(5.2,-3.7,7.2,-3.7,'#bcc2ad',.45);
   }
   if(airborne){
    ellipse(0,1.3,4.1,5.3,ink);rect(-3.5,-2.4,7,7.6,'#929473');
    for(const sx of [-2.3,2.3]){line(sx,-3.5,-sx,5.7,'#c0b68e',.95);rect(sx-.6,2,1.2,1.2,metal);}
    line(-3,5.5,3,5.5,light,.8);
   }
   // Visible sling crosses the pack; the rifle lies on the back, not in the hands.
   if(!cover&&!band&&!['crew','ammo','supply','flame','agsGun','tripod'].includes(equipment)&&role!=='engineer'){line(-3.8,4.8,4.5,-6.5,'#303f2d',1.5);if(slungMachine)aimedWeapon(true,true);else slungRifle();}
   ellipse(0,-5.7,4.6,5,ink);
   const helmet=ctx.createRadialGradient(-1.3,-7.5,.5,0,-6,4.8);helmet.addColorStop(0,light);helmet.addColorStop(.6,cloth);helmet.addColorStop(1,dark);
   ellipse(0,-6.1,4,4.3,helmet);line(-3,-8,-1.4,-9.5,light,.55);ellipse(0,-2.3,2.4,.6,dark);
   line(-3.5,-6.7,3.5,-6.7,dark,.55);line(0,-10,0,-2.4,dark,.55);
   if(airborne||special||guard||band){
    const cap=band?(country==='uk'?'#1c2928':cloth):guard?cloth:country==='usa'?'#864b43':country==='bulgaria'?'#596d85':country==='ussr'?'#557f91':'#586b4e';
    ellipse(0,-6.2,4.5,4.3,ink);ellipse(-.6,-6.6,4.1,3.6,cap);line(-3.6,-4.5,3,-4.5,band||guard?'#c5b479':dark,.7);
    if(guard||band){ellipse(0,-9.3,4.7,1.5,cap);rect(-2.7,-3.8,5.4,1.5,ink);ellipse(0,-7.8,.6,.7,'#cfc296');}
    else ellipse(2,-8,.6,.7,'#c5bf92');
    if(band&&country==='uk'){ellipse(0,-7.8,4.5,6.4,'#1c2928');line(-2,-12,-2,-4,'#3a4037',.7);}
   }
   if(country==='east_germany'&&!band&&!guard){ellipse(0,-5.5,5.1,2,cloth);line(-4,-5,4,-5,light,.55);}
   if(type==='eu_nato_police'){ellipse(0,-6.8,4.5,3.8,'#536d56');line(-3.5,-5,3.5,-5,'#bbbd8d',.6);}
   if(type==='eu_nato_citizen'){ellipse(0,-6.5,4.4,3.8,'#8b8264');line(-3,-5,3,-5,'#b6ac84',.7);}
   // 학도대 교모(검은 모자·흰 모표)와 경찰 정모(남색·금색 띠·모표)
   if(type==='kr_student'){ellipse(0,-6.2,4.5,4.3,ink);ellipse(-.4,-6.6,4.1,3.7,'#23262d');ellipse(0,-9.4,4.2,1.3,'#111318');ellipse(0,-8,.7,.7,'#e8e4d2');line(-3.4,-4.6,3.4,-4.6,'#d9d5c3',.5);}
   if(type==='kr_police'){ellipse(0,-6.2,4.7,4.4,ink);ellipse(-.4,-6.6,4.3,3.8,'#2b3a54');ellipse(0,-9.5,4.6,1.4,'#141c2b');line(-3.7,-4.7,3.7,-4.7,'#c9b56e',.9);ellipse(0,-8,.8,.8,'#d8c57c');}
   if(italian){
    // Alpini felt hat, broad asymmetric brim and distinctive black feather.
    ellipse(0,-5.9,5.5,3.8,ink);ellipse(-.3,-6.3,5,3.3,'#7c8980');
    ellipse(.1,-7,3.6,3.6,'#63766c');line(-3,-5.4,3,-5.4,'#354b41',1);
    line(-3,-7,-5.2,-14,'#1d2927',1.8);line(-5.2,-14,-5.3,-17,'#1d2927',.9);
    line(-4.6,-11,-6,-13,'#34413c',.65);line(-4.7,-12.5,-3.8,-14.5,'#34413c',.55);
    ellipse(-3.1,-7.1,1.2,1.25,'#d2d1b6');ellipse(.7,-8.3,.65,.8,'#a3aa95');

   }
   if(french){ellipse(0,-6.4,4.7,4,'#382d29');ellipse(-.7,-6.8,4.3,3.5,'#80594b');line(-4,-5.2,3.3,-5.2,'#b18a68',.55);ellipse(2,-8.1,.6,.6,'#c2b484');}
   if(sas){ellipse(0,-6.3,4.5,4.8,'#243136');ellipse(-1.7,-9,1.25,1,'#111f23');ellipse(1.7,-9,1.25,1,'#111f23');line(-2.5,-9.4,-1.3,-9.4,'#7c9290',.45);line(1,-9.4,2.2,-9.4,'#7c9290',.45);ellipse(0,-10.4,1.3,1.2,'#19272a');ellipse(2.9,-7.2,1.1,1.5,'#59655d');}
   if(type==='kr_recon'||(campaign&&role==='recon')){
    // 캠페인 정찰대: 위장복·무전기 없이 쌍안경과 탄띠만
    line(-3.4,-2.6,3.4,-2.6,'#5d5a3f',.8);rect(-1.6,-1.6,3.2,2,ink);ellipse(-.8,-.6,.75,.75,'#8fa19a');ellipse(.8,-.6,.75,.75,'#8fa19a');
    for(const gx of [-3,-1.5,1.5,3])rect(gx-.55,4.6,1.1,1.5,'#6f6a49');
   }else if(role==='recon'){
    // Layered grass and mesh retain a readable head, arms and weapon silhouette.
    for(const side of [-1,1]){
     for(let k=0;k<4;k++)line(side*(4.2+k*.38),-3+k*1.3,side*(5.6+k*.3),-.8+k*1.3,k%2?dark:light,.7);
    }
    for(let k=0;k<18;k++){
     const a=k*2.39996,px=Math.cos(a)*(4.2+(k%3)*.4),py=-1+Math.sin(a)*5.3;
     const grass=['#536443','#78825a','#a09b69','#3f563d'][k%4];
     line(px,py,px+Math.cos(a)*2.3,py+2.5,grass,.65);
     line(px,py+1,px+Math.cos(a)*1.6,py+3.6,grass,.4);
    }
    for(let k=0;k<7;k++){const px=-3+k;line(px,-8.5,px+.8,-10.4+(k%3)*.5,k%2?dark:light,.5);}
    line(-2.7,-8.8,1.5,-9.4,dark,.75);line(-2.5,-5.2,2.4,-6,light,.6);
    rect(-4,1.3,2.5,4.7,'#35483a');rect(-3.6,1.8,1.7,1.4,'#707c61');
    line(-3.2,1.4,-4.4,-8.4,ink,.55);ellipse(-3.2,4.5,.3,.3,'#b8b993');
    line(2.5,1.5,2.5,4.2,dark,.6);line(2,2.5,3,2.5,light,.5);
   }
   if(type==='spetsnaz'){
    ellipse(0,-6.4,4.7,4.9,'#293b3d');ellipse(-.5,-6.9,4,4.1,'#677876');
    rect(-3.5,-9.2,7,1.7,'#1c2e30');line(-2.9,-8.9,2.9,-8.9,'#849c97',.5);
    line(-2,-5,2,-4,'#394e4c',.8);line(-4,-2,4,2,'#3f514a',1.2);
   }
   if(cover&&role!=='engineer'){if(french||british)nationalWeapon();else if(type==='kr_recon'||(campaign&&role==='recon')){
    // 캠페인 정찰대 소총은 전역·진영의 시대에 맞춘다. 조준경 없음.
    const kinds={chinese_civil_war:['bolt','bolt'],korean_war:['carbine','bolt'],vietnam_war:['m16','ak'],slovak_spring:['vz58','ak'],soviet_afghan:['ak','bolt'],middle_east_1973:['fal','ak']};
    const kind=type==='kr_recon'?'carbine':(kinds[campaignId]||['m16','ak'])[campaignId==='europe_total_war'?(nato?0:1):(westernSide?0:1)],steel='#2b3a35',wood=kind==='vz58'?'#a07a4a':'#7d5b37';
    ctx.save();ctx.translate(2.5,-10);ctx.rotate(-.07);
    if(kind==='carbine'){
     rect(-1.5,-6.4,3,8.6,ink);rect(-1.1,-6,2.2,8,wood);line(-.5,-5.5,-.5,1.5,'#a37a4c',.5);rect(-.9,-3.6,1.8,2.6,steel);rect(.9,-2.8,1.5,1.3,steel);
     line(0,-6,0,-12.5,steel,1);rect(-.7,-13.2,1.4,1,ink);line(-1.1,-8.2,1.1,-8.2,steel,.7);
    }else if(kind==='bolt'){
     rect(-1.5,-11.4,3,13.6,ink);rect(-1.1,-11,2.2,13,wood);line(-.5,-10.5,-.5,1.5,'#a37a4c',.5);rect(-.8,-3.4,1.6,2.4,steel);line(.8,-2.4,2.6,-1.6,steel,.9);ellipse(2.7,-1.5,.55,.55,steel);
     line(0,-11,0,-21.5,steel,1);line(-1.1,-8,1.1,-8,steel,.7);line(-1.1,-11,1.1,-11,steel,.7);rect(-.6,-22.3,1.2,1,ink);
    }else if(kind==='m16'){
     rect(-1.6,-12.4,3.2,14.6,ink);rect(-1.2,-5,2.4,7,'#1e2a28');rect(-1.3,-12,2.6,7,'#33413d');for(let k=-11;k<-5.5;k+=1.4)line(-1.3,k,1.3,k,'#1e2a28',.45);
     rect(-.5,-5.6,1,3.4,'#4a5b55');rect(1.1,-2.8,1.5,2.8,'#1e2a28');line(0,-12,0,-17,steel,1);rect(-.7,-17.8,1.4,1.2,ink);
    }else if(kind==='fal'){
     rect(-1.6,-12.4,3.2,14.6,ink);rect(-1.2,-5,2.4,7,steel);rect(-1.3,-12,2.6,7,'#6d5236');line(-.6,-11.5,-.6,-5.5,'#93744d',.5);
     rect(1.1,-3.2,1.7,3.4,steel);line(0,-12,0,-19.5,steel,1);rect(-.7,-20.3,1.4,1.2,ink);rect(-.5,-13,1,.9,steel);
    }else{
     rect(-1.6,-10.9,3.2,13.1,ink);rect(-1.2,-5,2.4,7,steel);rect(-1.3,-10.5,2.6,5.5,wood);line(-.6,-10,-.6,-5.5,'#b48a57',.5);
     line(0,-10.5,0,-16.5,steel,1);line(.8,-10.5,.8,-14,steel,.6);rect(-.7,-17.2,1.4,1,ink);
     ctx.strokeStyle=steel;ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(1.2,-2.2);ctx.quadraticCurveTo(3.6,-1.4,3.5,1.6);ctx.stroke();
    }
    ctx.restore();
   }else if(role==='recon'||role==='sniper')sniperWeapon();else aimedWeapon(cover==='m60');}
   if(observer){
    // Compact binoculars held ahead of the face, with two separate optical barrels.
    line(-2,-10,-1.5,-11.6,skin,1.8);line(2,-10,1.5,-11.6,skin,1.8);
    rect(-2.7,-13.5,2.1,3.2,ink);rect(.6,-13.5,2.1,3.2,ink);
    rect(-2.3,-13.1,1.3,2.3,metal);rect(1,-13.1,1.3,2.3,metal);
    line(-1.2,-11.8,1.2,-11.8,'#7b8974',1);
    ellipse(-1.65,-13.4,.9,.55,'#172d2c');ellipse(1.65,-13.4,.9,.55,'#172d2c');
    line(-2.1,-13.6,-1.3,-13.6,'#9eb8a8',.35);line(1.2,-13.6,2,-13.6,'#9eb8a8',.35);
    line(-2,-10,-3.4,-6,dark,.45);line(2,-10,3.4,-6,dark,.45);
   }
   if(equipment==='ammo'||equipment==='supply'){
    rect(-4.6,3.6,9.2,5.3,ink);rect(-4,4,8,4.3,equipment==='ammo'?'#77805a':'#a0966e');line(-4,4.7,4,4.7,light,.65);
    line(-1.8,3.9,-1.8,2.7,metal,.75);line(-1.8,2.7,1.8,2.7,metal,.75);line(1.8,2.7,1.8,3.9,metal,.75);
    for(const bx of [-2.7,2.7])rect(bx,5,.65,2.7,dark);
    if(equipment==='ammo')for(let k=0;k<4;k++)line(-1.8+k,5.6,-1.8+k,7.3,'#c1ad6b',.45);
   }
   if(role==='supply'){rect(-4,-2,8,7.5,'#8a8563');line(-2.8,-2,-2.8,5.5,light,.8);line(2.8,-2,2.8,5.5,light,.8);rect(-2,0,4,2,'#b4ac7d');}
   if(equipment==='agsGun'){
    // Detached AGS receiver is carried across both hands, not dragged on its mount.
    rect(-4.7,2.8,9.4,4.5,ink);rect(-4,3.3,8,3.4,'#667650');line(-3.5,3.7,3.5,3.7,'#a2af8b',.65);
    rect(-9,3.8,4.5,2.3,metal);ellipse(-9,4.9,1,1.3,ink);rect(4.2,4,2,1.2,metal);
    line(-2.2,7,-2.2,8.7,ink,.8);line(2.2,7,2.2,8.7,ink,.8);
    ellipse(-3.5,3.4,1.1,.8,skin);ellipse(3.5,3.4,1.1,.8,skin);
   }
   if(equipment==='tripod'){
    // Three folded legs, hinge and carrying strap held beside the body.
    line(6.2,-9,6.2,8,ink,3.4);for(let k=0;k<3;k++)line(5.3+k*.9,-8+k*.4,5.1+k*1.1,8,'#829077',.7);
    ellipse(6.2,-9,1.8,1.5,'#9ca98e');rect(4.7,-4,3.1,1.2,dark);rect(4.5,5.7,3.5,1.2,dark);
    line(5.2,-6,3,2,'#b2ad83',.7);ellipse(6.4,4.6,1.2,1.1,skin);
   }
   if(role==='engineer'||band){
    // Small holstered sidearm on the hip; no rifle carried by engineers.
    rect(-6,2.2,2.3,4.1,'#37453a');rect(-5.8,1.1,1.8,2.1,metal);line(-5.5,1.5,-4.3,1.5,'#8c9b8d',.45);line(-5.2,3.2,-5.2,5.8,'#777b59',.5);
   }
   if(role==='engineer'){
    line(7.5,7,7.5,-9,'#8b7953',1.3);rect(5.1,-12,4.8,4,'#a9b4b2');line(5.6,-11.4,9.4,-11.4,'#dbe0d7',.7);
    if(a<0){rect(-7.4,1.1,1.6,3.6,ink);rect(-7.1,1.4,1,2.5,'#7a8c80');line(-6.3,4,-5.4,5.3,metal,1.2);ellipse(-6.6,4.7,1,1,skin);}
   }
   if(role==='medic'){
    rect(-3.3,-1,6.6,7,'#b5b59b');line(-2.5,-.5,2.5,-.5,light,.65);rect(-.6,.4,1.2,3.8,'#eee9ce');rect(-1.9,1.6,3.8,1.2,'#eee9ce');
    rect(-6.8,-2.3,2,2.9,'#d6d6b7');rect(-6.2,-1.8,.7,1.9,'#a35c4d');
    if(a>0){rect(5,3,3.5,3.2,'#d4d1aa');line(5.3,4.5,8.1,4.5,'#9c7154',.55);}
   }
   // 대전차 특공대: 발사관 대신 수류탄 묶음 자루와 손에 든 수류탄
   if(type==='kr_at'){
    rect(3.6,-.6,5.2,6.4,ink);rect(4.1,-.1,4.2,5.4,'#8c8660');line(4.1,1.6,8.3,1.6,'#5f5b40',.6);line(-3.6,-3.2,6,1,'#5f5b40',1);
    for(const gx of [-3,-.9,1.2]){ellipse(gx,5.9,1,1.35,ink);ellipse(gx,5.8,.7,1.05,'#4c5a3c');rect(gx-.3,4.2,.6,.7,'#b9b08a');}
    // 파인애플형 수류탄: 격자 홈, 신관, 안전 손잡이, 안전핀 고리
    // 치켜든 팔: 어깨 견장, 접힌 팔꿈치의 군복 소매, 소매 끝단(손은 수류탄 위에 따로 그린다)
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    ellipse(-4.9,-2.9,2.5,2.1,ink);ellipse(-4.9,-2.9,1.9,1.5,cloth);
    ctx.strokeStyle=ink;ctx.lineWidth=4.2;ctx.beginPath();ctx.moveTo(-5,-3);ctx.lineTo(-7.6,-5.6);ctx.lineTo(-7.2,-8.9);ctx.stroke();
    ctx.strokeStyle=cloth;ctx.lineWidth=2.9;ctx.beginPath();ctx.moveTo(-5,-3);ctx.lineTo(-7.6,-5.6);ctx.lineTo(-7.2,-8.9);ctx.stroke();
    line(-5.6,-2.9,-7.9,-5.2,light,.7);line(-8.3,-6,-7.9,-8.6,light,.6);line(-6.7,-5.4,-6.4,-8.4,dark,.7);
    line(-8.7,-8.7,-5.7,-8.9,dark,1.1);
    ctx.restore();
    ellipse(-7.4,-12,2.9,3.6,ink);ellipse(-7.4,-12,2.3,3,'#55663f');ellipse(-8,-12.8,1.1,1.6,'#74875a');
    for(const gy of [-13.6,-12,-10.4])line(-9.6,gy,-5.2,gy,'#2c3823',.5);for(const gx of [-8.5,-7.4,-6.3])line(gx,-14.8,gx,-9.2,'#2c3823',.5);
    rect(-8.2,-16.4,1.6,1.6,ink);rect(-7.9,-16.1,1,1.1,'#c8bd8f');line(-6.6,-15.8,-4.9,-11.2,'#c8bd8f',.8);
    ctx.strokeStyle='#d9cf9f';ctx.lineWidth=.5;ctx.beginPath();ctx.arc(-9.5,-16.2,1.1,0,Math.PI*2);ctx.stroke();
    // 수류탄 밑동을 움켜쥔 손: 손등과 감아쥔 손가락 네 개, 엄지
    ellipse(-7.3,-9.6,2.7,1.9,ink);ellipse(-7.3,-9.6,2.1,1.35,skin);
    for(const fx of [-8.7,-7.8,-6.9,-6])line(fx,-10.9,fx,-9.5,'#8e7a58',.45);
    line(-9.4,-10.6,-5.3,-10.6,ink,.5);ellipse(-5.2,-9.9,.9,1.2,ink);ellipse(-5.2,-9.9,.55,.85,skin);
   }else if(role==='at'){
    const atKind=({kr_un_bazooka:'bazooka',cp_captured_at:'bazooka',af_mj_rpg:'rpg',aux_pl_at:'rpg',czech_at_infantry:'recoilless',me_il_at_team:'law',people_at:'satchel',af_su_at_team:'tripod'})[type]||'tube';
    if(atKind==='bazooka'){
     // M20 3.5인치 바주카: 가늘고 긴 관, 나팔형 포구, 나무 어깨받이
     rect(-7.3,-20,2.8,24.5,ink);rect(-6.9,-19.6,2,23.7,type==='cp_captured_at'?'#56604a':'#66734f');line(-6.3,-19,-6.3,3.5,'#93a078',.4);
     ellipse(-5.9,-20,2.1,1.1,ink);ellipse(-5.9,4.3,2,1,ink);rect(-9,-4.5,1.9,3.4,'#7d5b37');rect(-7.3,-8.3,2.8,.8,'#2b3a35');rect(-4.6,-8,1.3,2.2,metal);
     if(a>0){rect(-1.1,-.5,2.2,6.5,ink);rect(-.7,-.1,1.4,5.7,'#4a553f');ellipse(0,-.6,.9,1.3,'#4a553f');line(-1.4,5.6,1.4,5.6,'#2b3a35',.8);}
    }else if(atKind==='rpg'){
     // RPG-7: 가는 관, 나무 방열 덮개, 뒤 나팔, 앞에 굵은 탄두
     rect(-7,-12.5,2.2,16,ink);rect(-6.7,-12.2,1.6,15.4,'#4b5347');rect(-7.3,-6.5,2.8,5.2,'#8a5f38');line(-6.6,-6.2,-6.6,-1.6,'#b48a57',.45);
     ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(-6.9,3);ctx.lineTo(-4.9,3);ctx.lineTo(-3.9,6.4);ctx.lineTo(-7.9,6.4);ctx.closePath();ctx.fill();
     ellipse(-5.9,-15.6,2.1,3.7,ink);ellipse(-5.9,-15.6,1.5,3.1,'#5d6a49');ellipse(-6.3,-16.4,.6,1.8,'#8b9870');line(-5.9,-18.8,-5.9,-21,ink,1);rect(-4.6,-5,1.2,2.4,metal);
     if(a>0){rect(-3.4,.4,6.8,5.8,ink);rect(-2.9,.9,5.8,4.8,'#7c7755');for(const wx of [-1.6,1.6]){ellipse(wx,-.6,1.2,2.2,ink);ellipse(wx,-.6,.8,1.7,'#5d6a49');}}
    }else if(atKind==='recoilless'){
     // 체코 82mm 무반동포: 굵고 긴 포신, 뒤 분사구, 앞 두 다리
     rect(-8.6,-19,5,22.5,ink);rect(-8,-18.5,3.8,21.5,'#6f7a59');line(-7.2,-18,-7.2,2.5,'#9aa57f',.5);ellipse(-6.1,-19,2.5,1.2,ink);ellipse(-6.1,-19,1.5,.7,'#1c2622');
     ellipse(-6.1,4.4,3.3,1.7,ink);ellipse(-6.1,4.4,2.1,1,'#3a4638');rect(-8.8,-12,5.4,.9,'#aab08a');rect(-8.8,-3.5,5.4,.9,'#aab08a');rect(-3.6,-9,1.6,2.6,metal);
     line(-7.6,-15,-10.4,-11.5,metal,.9);line(-4.6,-15,-1.8,-11.5,metal,.9);
     if(a>0){rect(-1.5,-.8,3,7.2,ink);rect(-1,-.3,2,6.2,'#b59a55');ellipse(0,-.9,1.1,1.7,'#59664a');}
    }else if(atKind==='law'){
     // M72 LAW: 짧은 일회용 발사관, 양끝 검은 마개
     rect(-7.7,-13.5,3.4,15,ink);rect(-7.2,-13,2.4,14,'#6d7650');rect(-7.7,-13.5,3.4,1.5,'#1f2925');rect(-7.7,0,3.4,1.5,'#1f2925');rect(-7.4,-7.5,2.8,.8,'#a9ae88');rect(-4.5,-9.5,1.1,2,metal);
     if(a>0){for(const tx of [-1.6,1.6]){rect(tx-1.1,-.6,2.2,7.2,ink);rect(tx-.7,-.2,1.4,6.4,'#6d7650');rect(tx-1.1,-.6,2.2,1,'#1f2925');}}
    }else if(atKind==='satchel'){
     // 폭약 자루와 방망이 수류탄 묶음
     rect(-8.6,-3.4,5.6,6.2,ink);rect(-8.1,-2.9,4.6,5.2,'#a59468');line(-8.1,-.3,-3.5,-.3,'#5c4f33',.6);line(-5.8,-2.9,-5.8,2.3,'#5c4f33',.6);line(-5.8,-3.4,-4.6,-5.6,'#d8cfa6',.5);
     line(4.6,-2.5,6.2,-8,skin,1.5);for(const sx of [5.3,6.3,7.3]){line(sx,-8,sx,-3.5,'#9a7445',.9);rect(sx-.75,-11.6,1.5,3.8,ink);rect(sx-.45,-11.3,.9,3.2,'#4f5a44');}line(4.7,-9.4,7.9,-9.4,'#d8cfa6',.5);
    }else if(atKind==='tube'){
     rect(-7.8,-17,3.8,19,ink);rect(-7.3,-16.5,2.8,18,'#74805b');ellipse(-5.9,-17,1.9,1,ink);rect(-8.4,-11,5,.9,'#acb18c');rect(-8,-5,2,2,metal);
     if(a>0){rect(-1,1,2,5,'#a3a478');line(0,1,0,6,light,.45);}
    }
   }
   if(role==='flame'){
    for(const tx of [-2.3,2.3]){ellipse(tx,1.3,2.2,5.4,ink);ellipse(tx,1.1,1.65,4.8,'#7b8056');ellipse(tx,-3.5,1.5,.8,'#b0b58a');line(tx,-3.5,tx,5,light,.45);}
    rect(-4,1,8,1,dark);line(3.5,3,7.8,4,metal,1.4);line(7.8,4,8.7,-2,metal,1.4);line(8.7,-2,7,-13,metal,1.4);rect(6.2,-15,1.8,2,ink);ellipse(7,-14,.8,.5,'#a5935e');
   }
   if(band){
    for(const sy of [-2,2])line(-4,sy,4,sy,'#baac76',.65);
    if(equipment==='trumpet'){line(-2,-4,-3,-10,'#c0a965',1.4);line(-3,-10,2,-12,'#e0ce8b',1.3);ellipse(2,-12,2.8,1.7,'#c2a65d');ellipse(2,-12,1.8,1,'#5b5538');for(let k=0;k<3;k++)rect(-2+k,-8,.5,1.5,'#e3d391');}
    else{ellipse(0,5,5.5,3,ink);ellipse(0,4.7,5,2.5,'#d0c8a0');line(-4,5,4,5,'#a25143',1.1);line(-4,-2,3,6,'#c6b37b',.7);line(4,-2,-3,6,'#c6b37b',.7);}
   }
   nationalPatch();
   ctx.restore();
  }
  if(inTrench){
   // Draw the excavation below the soldiers, then occlude hips/legs with the near wall.
   ellipse(0,4,25,17,'#6b593b');ellipse(0,4,23,14,'#302c20');ellipse(0,6,21,10,'#171f17');
   for(const side of [-1,1]){line(side*23,-3,side*22,13,'#9b8253',2);line(side*20,-1,side*19,11,'#605339',1);}
   ctx.save();ctx.beginPath();ctx.rect(-27,-42,54,49);ctx.clip();ctx.translate(0,3);ctx.scale(.94,.94);
  }
  const crew=ags||role==='mortar'||type==='atgm'||type==='af_su_at_team',carryTeam=role==='mg';
  if(ags){
   soldier(-12,0,false,inTrench?0:1.1,false,false,'agsGun');
   soldier(12,3,false,inTrench?0:-1.1,false,false,'ammo');
   soldier(0,inTrench?-13:17,false,inTrench?0:1.4,false,false,'tripod');
  }else if(band){
   soldier(-7,-3,false,inTrench?0:1.2,false,false,'drum');
   soldier(9,13,false,inTrench?0:-1.2,false,false,'trumpet');
  }else{
   soldier(-10,2,role==='recon',inTrench?0:1.3,role!=='engineer'&&!crew&&!carryTeam&&(trenchCrew&&inTrench?'m60':shock||mountain||french||british||sniper||airborne||special||guard),carryTeam||trenchCrew&&!inTrench,crew?'crew':role==='flame'?'flame':role==='supply'?'supply':null);
   soldier(10,6,false,inTrench?0:-1.3,!crew&&!carryTeam&&(trenchCrew||role==='recon'),false,crew||carryTeam?'ammo':role==='supply'?'supply':role==='flame'?'flame':null);
  }
  if(inTrench){
   ctx.restore();
   // This wall is painted AFTER the bodies, so the legs actually disappear below ground.
   ctx.fillStyle='#6d593b';ctx.beginPath();ctx.moveTo(-25,8);ctx.quadraticCurveTo(0,16,25,8);ctx.lineTo(23,14);ctx.quadraticCurveTo(0,23,-23,14);ctx.closePath();ctx.fill();
   line(-22,9,22,9,'#382f22',2);
   for(let i=-2;i<=2;i++){ellipse(i*9,11+Math.abs(i)*.6,5.5,3.4,'#a38b5d');line(i*9-3,11+Math.abs(i)*.6,i*9+3,11+Math.abs(i)*.6,'#c1aa75',.7);}
  }
  if(role==='mortar'){
   ellipse(0,6,5.5,3.5,ink);ellipse(0,6,4.6,2.8,dark);line(0,5,0,-14,metal,3.3);ellipse(0,-14,1.9,1.1,ink);line(0,-4,-6,8,metal,1.1);line(0,-4,6,8,metal,1.1);
  }else if(type==='af_su_at_team'){
   // SPG-9형 삼각대 무반동포: 길고 가는 포신, 뒤 분사구
   line(0,-2,-7,9,metal,1.5);line(0,-2,7,9,metal,1.5);line(0,-2,0,10,metal,1.5);rect(-2,-24,4,27,ink);rect(-1.5,-23.5,3,26,'#69704f');line(-.7,-23,-.7,2,'#98a07b',.45);ellipse(0,-24,2,1,ink);ellipse(0,3.6,3,1.5,ink);ellipse(0,3.6,1.8,.8,'#333d33');rect(2,-9,2.2,3,metal);
  }else if(type==='atgm'){
   line(0,-3,-6,10,metal,1.5);line(0,-3,6,10,metal,1.5);line(0,-3,0,9,metal,1.5);rect(-2.5,-18,5,16,ink);rect(-1.9,-17.5,3.8,15,'#7a815a');ellipse(0,-18,2.5,1.2,ink);rect(3,-7,2.5,3,metal);
  }
  ctx.restore();return true;
 }
 unitModelRegistry.register('headquarters-overhead-infantry',975,draw);
 globalThis.drawHeadquartersOverheadInfantry=draw;
})();


