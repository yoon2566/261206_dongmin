// Reference-led Chinese Civil War figures. Research: CHINESE_INFANTRY_MODEL_NOTES.md.
// Models change appearance only. Later mission equipment remains the game's fiction.
function chineseInfantryProfile(type,side,mission=1){
 const national=side==='nationalist',late=mission>=4;
 const role=({police:'guard',national_assault:'assault',campaign_engineer:'engineer',people_engineer:'engineer',marine:'marine',militia:'rifle',people_elite:'machinegun',people_at:'antitank',people_saboteur:'sapper',suicide_militia:'demolition',protester:'civilian',logistics:'supply',mountain:'mountain',recon:'scout',trench:'defense'})[type]||'rifle';
 return {national,late,role,
  cloth:role==='civilian'?'#797a70':national?(role==='marine'?'#788263':'#9b9470'):(late?'#7f8964':'#7b8a87'),
  light:role==='civilian'?'#b5af94':national?'#d2c399':late?'#bdc49a':'#b6c2b4',
  shade:national?'#686846':late?'#535f44':'#4f6461',
  web:national?'#8d7955':'#a49a71',wood:'#8a6946'};
}
function drawChineseDetailedFigure(ctx,x,y,k,a,role,variant=0){
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 const ink='#293a32',skin='#cbb08a',hi=a.light,base=a.cloth,dark=a.shade;
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const p=(pts,c,stroke=ink)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.45;ctx.stroke();}};
 const g=(x,y,a,b,colors)=>{const v=ctx.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;};
 const tool=['engineer','sapper','supply','mountain','ammunition'].includes(role),civilian=role==='civilian',tube=role==='antitank';
 e(1,25,11,2.7,'#10251c55');
 // Canvas pack and rolled bedding are behind the shoulder silhouette.
 if(tool||(!a.national&&!civilian)){
  p([[-9,-9],[-7,-14],[6,-14],[10,-9],[9,8],[-9,8]],dark);
  if(!a.national||role==='mountain'){r(-10,-15,20,5,g(0,-15,0,-10,[hi,a.web,dark]));for(const x of [-6,5]){l(x,-15,x,-10,ink,.9);l(x+.4,-15,x+.4,-10,hi,.45);}}
 }
 // Loose trousers, knees, wrapped puttees and cloth shoes / service boots.
 for(const [x,shift]of [[-6,-1],[1,2]]){
  p([[x,4],[x+5,4],[x+5+shift,13],[x+4+shift,21],[x+shift,21],[x-1,12]],g(x,0,x+6,0,[dark,base,hi,base]));
  l(x+1,7,x+2+shift,13,hi,.55);l(x,12,x+3,13,dark,.65);
  if(!a.national||variant===1){r(x+shift,14,4,7,a.web);for(let yy=15;yy<21;yy+=1.6)l(x+shift,yy,x+shift+4,yy-.6,dark,.45);}
  p([[x+shift-1,20],[x+shift+4,20],[x+shift+5,24],[x+shift-3,24],[x+shift-3,22]],a.national?'#3e4030':'#343d34');
  l(x+shift-1,23,x+shift+3,23,a.national?'#8c8466':'#999c82',.45);
 }
 // Cotton tunic with an upright collar, seams, individual pocket flaps and buttons.
 p([[-6,-11],[-3,-13],[3,-13],[7,-10],[8,5],[5,8],[-6,7],[-8,3]],g(-8,0,8,0,[dark,base,hi,base,dark]));
 p([[-3,-13],[0,-9],[-3,-7],[-5,-11]],hi);p([[3,-13],[0,-9],[2,-7],[5,-11]],base);
 l(0,-8,0,5,hi,.45);for(const yy of [-6,-2,2])e(.2,yy,.4,.4,'#c9c29f');
 for(const x of [-5,2]){p([[x,-6],[x+3,-6],[x+3,-1],[x,-1]],base);l(x,-5,x+3,-5,hi,.55);e(x+1.5,-4,.25,.25,hi);}
 if(variant===1&&!a.late&&!civilian){for(let yy=-3;yy<6;yy+=3)l(-6,yy,6,yy,dark,.45);for(const xx of [-4,3])l(xx,-9,xx,6,hi,.35);}
 // Elbows bend inward around the held weapon or tools.
 for(const sign of [-1,1]){
  p([[sign*6,-10],[sign*9,-7],[sign*11,0],[sign*6,5],[sign*3,2],[sign*7,-1],[sign*5,-6]],g(-10,0,10,0,[dark,base,hi,base]));
  l(sign*9,-1,sign*6,2,hi,.6);l(sign*8,-5,sign*7,-2,dark,.55);
 }
 // Belts, rectangular ammunition pouches, cloth bandolier and suspended canteen.
 r(-7,5,14,2,a.national?'#68583b':'#706b4b');r(-1,5,2.4,2,'#b8ae85');r(-.6,5.4,1.5,1,'#625f44');
 if(!civilian){
  l(-5,-10,4,5,ink,2.1);l(-5,-10,4,5,a.web,1.3);
  e(-9,8,2.1,3.1,dark);l(-9.5,6,-9.5,9,hi,.5);
 }
 // Face: cheek volumes, nose, separate ears, eyes and mouth.
 r(-1.7,-14,3.4,3,'#aa8d67');e(-4.5,-18,.9,1.5,'#af926c');e(4.5,-18,.9,1.5,skin);
 p([[-3.7,-22],[3,-22],[4.5,-18],[3.1,-14],[0,-12.8],[-3.3,-14],[-4.5,-18]],g(-5,0,5,0,['#a08460',skin,'#e1c89e','#b49a73']));
 l(-2.8,-18.5,-.9,-18.5,ink,.55);l(1,-18.5,2.7,-18.5,ink,.55);l(.3,-18,.8,-15.7,'#a4865e',.45);l(-1,-14.8,1.5,-14.8,'#876d50',.45);
 // Soft field caps predominate; some regular troops retain captured/imported helmets.
 const helmet=a.helmet??(a.national&&['assault','marine','defense'].includes(role)||!a.national&&a.late&&role==='machinegun'&&variant===1);
 if(civilian){p([[-5,-23],[-3,-26],[3,-25],[6,-22],[5,-21],[-6,-21]],'#71684e');l(-6,-21,6,-21,'#b0a17e',.6);}
 else if(helmet){
  p([[-6.8,-20],[-6,-24],[-2,-26],[3,-26],[6,-23],[7,-19],[3,-18],[-5,-18]],g(-6,-26,7,-18,[hi,a.national?'#7d845d':'#74815e',dark]));
  l(-6,-20,5,-20,hi,.55);l(-4,-18,-3,-14,'#827758',.6);l(4,-18,3,-14,'#827758',.6);
 }else{
  p([[-5.8,-20],[-5.2,-25],[-2,-26],[4,-25],[6,-21],[4,-19],[-4,-19]],g(-6,-25,6,-19,[dark,base,hi,base]));
  p([[-6,-20],[6,-20],[7,-18.7],[1,-18],[-6,-19]],dark);l(-4.5,-24,3.5,-24,hi,.5);
  if(a.insignia){e(0,-21.8,1.1,1.1,a.insignia);}
  else if(a.national){e(0,-21.8,1.3,1.3,'#48647c');e(0,-21.8,.6,.6,'#e2e1cb');for(const xx of [-2,2])e(xx,-20,.35,.35,'#b9b296');}
  else{ctx.beginPath();for(let i=0;i<10;i++){const z=-Math.PI/2+i*Math.PI/5,rad=i%2?.55:1.2;const xx=Math.cos(z)*rad,yy=-21.6+Math.sin(z)*rad;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.closePath();ctx.fillStyle='#a76149';ctx.fill();}
 }
 if(a.national&&!civilian){r(-8,-8,2.6,3.2,'#d7d2b4');r(-8,-8,2.6,1.3,a.insignia||'#47657b');e(-6.7,-7.4,.4,.4,'#ece9d2');}
 // Long wood-stock rifles are the baseline; modern rails/scopes are absent.
 function rifle(short=false){ctx.save();ctx.translate(1,1);ctx.rotate(.34);
  p([[-2,13],[1.7,13],[2.3,4],[1.2,1],[-2,2]],a.wood);r(-1.7,-11,3.4,14,ink);r(-1.5,-17,3,10,a.wood);l(-.8,-17,-.8,-7,'#c0a075',.55);
  r(-.7,short?-23:-28,1.4,short?7:12,'#3c4b3d');r(-1,short?-23:-28,2,1,ink);if(!short)l(1,-21,1,-31,'#b1b5a0',.7);
  l(-1,-13,-4,10,a.web,.6);l(1,-8,3,-6,steelColor(),.7);
  if(role==='sniper'){r(1.8,-17,1.8,8,ink);l(0,-15,2,-15,steelColor(),.55);r(1.5,-18,2.5,1.5,'#54766b');}ctx.restore();}
 function steelColor(){return '#9aa48b';}
 if(role==='assault'){
  ctx.save();ctx.rotate(.28);r(-2,-18,4,20,ink);r(-1.4,-16,2.8,9,a.wood);r(-.8,-24,1.6,7,ink);r(1,0,2.7,8,ink);p([[-2,2],[1,3],[1,12],[-3,13]],a.wood);r(-3,-12,1.5,5,a.wood);l(-1,-16,-1,-7,'#bf9e71',.5);ctx.restore();
 }else if(role==='machinegun'){
  ctx.save();ctx.rotate(.32);r(-2,-21,4,28,ink);l(0,-32,0,-20,ink,1.8);l(-.45,-30,-.45,-21,'#93a18a',.5);
  p([[-2,6],[2,6],[2,13],[-3,14]],a.wood);e(0,-11,5.5,2.5,dark);e(-.4,-11.6,4.7,1.8,'#8a9676');
  l(0,-25,-6,-17,ink,1);l(0,-25,6,-17,ink,1);l(-2,-9,2,-9,hi,.4);ctx.restore();
 }else if(tube){
  ctx.save();ctx.translate(8,-5);ctx.rotate(.08);r(-2.5,-24,5,36,ink);r(-1.8,-23,3.6,34,g(-2,0,2,0,[hi,dark,base]));e(0,-24,3.3,1.8,ink);e(0,-24,2,1,shadeColor());r(-2.6,-5,5.2,2,steelColor());r(-4,-3,2.5,4,ink);l(-2,-12,-5,-9,steelColor(),.7);ctx.restore();
 }else if(!civilian&&!['engineer','sapper','supply','demolition','ammunition','scout'].includes(role))rifle(role==='mountain');
 if(role==='engineer'){
  l(-8,13,9,-22,'#a88c5f',1.8);p([[6,-25],[12,-24],[12,-17],[8,-15],[5,-18]],'#667867');l(7,-23,11,-22,hi,.65);
  r(-14,9,9,7,dark);r(-13,10,7,5,base);r(-11,8,3,1,ink);l(-12,11,-6,11,hi,.6);
 }else if(role==='sapper'||role==='demolition'){
  r(-7,6,16,10,ink);r(-6,7,14,8,'#8b7955');for(const xx of [-3,4]){l(xx,7,xx,15,'#c9b78b',.9);}r(-1,5,5,2,'#665b41');
  if(role==='sapper'){ctx.beginPath();ctx.arc(12,9,3.7,0,Math.PI*2);ctx.strokeStyle='#3a4c3b';ctx.lineWidth=1.3;ctx.stroke();}
 }else if(role==='supply'){
  r(-13,8,9,9,dark);r(-12,9,7,7,a.web);r(4,8,11,9,'#a4ad89');l(5,9,14,9,hi,.6);r(8,9,2,6,'#dedac0');r(6,11,6,2,'#dedac0');
  if(a.medic){r(-9,-7,4,3,'#dddbbf');r(-7.5,-7,.9,3,'#a95c52');r(-8.5,-6,3,1,'#a95c52');}
 }else if(role==='ammunition'){
  p([[3,7],[13,7],[15,15],[3,16]],dark);r(4,8,8,6,a.web);for(const xx of [5,9]){r(xx,7,1.8,7,'#b7aa7b');p([[xx,7],[xx+.9,4],[xx+1.8,7]],'#7e8c72');}
 }else if(civilian){l(-5,-8,-10,10,a.web,1.3);r(-14,8,9,10,'#938367');l(-13,9,-6,9,hi,.55);}
 else if(role==='mountain'){for(const rad of [2.4,3.3,4.1]){ctx.beginPath();ctx.ellipse(-11,11,rad,rad+1,0,0,Math.PI*2);ctx.strokeStyle='#b6aa7c';ctx.lineWidth=.55;ctx.stroke();}}
 else if(role==='scout'){
  r(-7,-9,5,3,ink);r(1,-9,5,3,ink);l(-2,-8,1,-8,hi,.8);e(-4.5,-9.2,1.2,.8,'#54766b');e(3.5,-9.2,1.2,.8,'#54766b');
  l(-10,-8,-12,18,ink,1.7);r(-14,12,3,8,a.wood);l(-10,-5,-6,9,a.web,.8);
 }
 function shadeColor(){return '#50614b';}
 e(-5,3,1.9,1.6,skin);e(5,3,1.9,1.6,'#d7bd95');l(-5.8,3,-4,3,'#987e58',.4);
 ctx.restore();
}
function drawChineseCivilWarDetailedInfantry(ctx,cx,cy,size,u,side,mission=1,profile){
 const a=profile||chineseInfantryProfile(u.type,side,mission),role=a.role;
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);
 // Portraits stay upright; mirror left-facing formations without turning faces upside down.
 if(u.facing==='left'&&u.id!==-999)ctx.scale(-1,1);
 if(role==='scout'||role==='demolition')drawChineseDetailedFigure(ctx,0,5,1.12,a,role,0);
 else if(role==='assault'){
  drawChineseDetailedFigure(ctx,12,-3,.72,a,'rifle',1);drawChineseDetailedFigure(ctx,-12,0,.79,a,'rifle',0);drawChineseDetailedFigure(ctx,0,8,1.04,a,role,0);
 }else{
  const support=role==='antitank'||role==='machinegun',second=support?'ammunition':role==='sapper'?'rifle':role;
  drawChineseDetailedFigure(ctx,12,-2,.83,a,second,1);drawChineseDetailedFigure(ctx,-10,5,1.02,a,role,0);
 }
 ctx.restore();return true;
}
(function(){
 const active=()=>typeof gameMode!=='undefined'&&gameMode==='campaign'&&campaignId==='chinese_civil_war';
 function draw(ctx,cx,cy,size,u){if(!active()||u.category!=='infantry')return false;return drawChineseCivilWarDetailedInfantry(ctx,cx,cy,size,u,getCampaignSideForOwner(u.owner),campaignMission);}
 if(typeof unitModelRegistry!=='undefined')unitModelRegistry.register('chinese-civil-war-infantry',530,draw);
 else if(typeof drawRestoredCampaignModel==='function'){const previous=drawRestoredCampaignModel;drawRestoredCampaignModel=function(...args){return draw(...args)||previous(...args);};}
 // Direct Chinese model callers and archive descriptions use the same artwork.
 if(typeof drawChineseCivilWarInfantry==='function'){
  const previous=drawChineseCivilWarInfantry;
  drawChineseCivilWarInfantry=function(ctx,cx,cy,size,facing,type,side){if(!active())return previous(...arguments);return drawChineseCivilWarDetailedInfantry(ctx,cx,cy,size,{type,category:'infantry',facing},side,campaignMission);};
 }
 if(typeof getChineseCivilWarModelDescription==='function'){
  const previous=getChineseCivilWarModelDescription;
  getChineseCivilWarModelDescription=function(type){if(!active())return previous(type);const a=chineseInfantryProfile(type,campaignSide,campaignMission),roles={guard:'장총과 경비 군장',assault:'기관단총과 목제 개머리판 소총',engineer:'삽·공구 가방',machinegun:'원반 탄창 기관총과 탄약수',antitank:'초기형 대전차 발사관과 탄약수',sapper:'공작 상자·전선 뭉치',demolition:'폭약 상자를 운반하는 게임용 특수 편성',supply:'보급·의무 가방',civilian:'사복·어깨 가방',mountain:'등짐·로프·장총',marine:'철모·야전 군장·장총',rifle:'장총·탄띠·천 모자',scout:'소형 쌍안경·장총'};return (a.national?'국민정부군 · 카키색 군복·모자/철모·가죽 장구류':'인민군 · '+(a.late?'회녹색':'회청색')+' 군복·천 모자·각반·담요')+' · '+(roles[a.role]||'소총과 야전 군장')+' · 기록 사진을 참고한 게임용 모델';};
 }
})();
