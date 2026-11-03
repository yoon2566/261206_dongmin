// Infantry-only campaign art. Reuses the Chinese Civil War two-soldier model.
(function(){
 const previous=drawRestoredCampaignModel;
 function profile(u){
  const text=u.type+' '+(UNITS[u.type]?.name||''),east=getFactionKeyForOwner(u.owner)==='soviet',afghan=campaignId==='soviet_afghan',irregular=afghan&&/^af_mj/.test(u.type)||campaignId==='vietnam_war'&&/vc_|유격|민족해방/.test(text);
  const desert=afghan||campaignId==='middle_east_1973',role=/engineer|공병|sapper|파괴공작/.test(text)?'engineer':/medic|의무|위생/.test(text)?'medic':/stinger|스팅어|대공/.test(text)?'aa':/at_rifle|대전차 소총/.test(text)?'at_rifle':/rpg|bazooka|at_|_at\b|대전차|바주카/.test(text)?'at':/sniper|저격|recon|정찰/.test(text)?'sniper':/grenadier|AGS|유탄/.test(text)?'grenadier':/machine|기관총|heavy|중장|elite|정예/.test(text)?'machinegun':/mountain|산악/.test(text)?'mountain':'rifle';
  return {role,east,irregular,turban:afghan&&irregular,base:irregular?'#9b9474':desert?(east?'#999066':'#90966b'):campaignId==='korean_war'?(east?'#8a896a':'#7b8e64'):campaignId==='vietnam_war'?(east?'#819267':'#748963'):east?'#7d8e6c':'#71866c',trim:desert?'#d3c39a':'#bec8a5'};
 }
 drawRestoredCampaignModel=function(ctx,cx,cy,size,u){
  if(gameMode!=='campaign'||u.category!=='infantry'||campaignId==='chinese_civil_war'||typeof drawChineseCivilWarInfantry!=='function')return previous(ctx,cx,cy,size,u);
  const a=profile(u),role={engineer:'people_engineer',at:'people_at',aa:'people_at',machinegun:'people_elite',mountain:'mountain'}[a.role]||'rifle';
  const palette={'#7f9391':a.base,'#7c8b76':a.base,'#b6c6b7':a.trim,'#546860':a.irregular?'#716b52':a.base,'#6c7560':'#766744','#a46550':a.base,'#a2b19b':a.base};
  const pen=new Proxy(ctx,{get(t,k){const v=t[k];return typeof v==='function'?v.bind(t):v;},set(t,k,v){t[k]=k==='fillStyle'?(palette[v]||v):v;return true;}});
  const facing=u.id===-999?'up':u.facing||(u.owner==='player'?'down':'up');
  drawChineseCivilWarInfantry(pen,cx,cy,size,facing,role,'people');
  ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
  const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const l=(x,y,b,c,color,w=1)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(b,c);ctx.stroke();};
  const e=(x,y,rx,ry,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
  for(const [x,y,k] of [[-11,3,.9],[12,8,.76]]){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
   if(a.turban){e(0,-21,6,4.6,'#c2b58e');for(let i=0;i<3;i++)l(-5,-23+i*2,5,-22+i*2,'#827a5c',.65);r(-4,-18,2,5,'#a99d76');}
   else if(!a.irregular){e(0,-21,6.4,4.5,'#2e4231');e(-.5,-21.8,5.4,3.5,a.base);l(-5,-23,2,-24,a.trim,.7);l(-6,-18,6,-18,a.trim,.7);}
   if(a.role==='medic'){r(-13,8,10,9,'#b7b996');r(-9,9,2,7,'#974f43');r(-11,11,6,2,'#974f43');r(-10,-6,3,6,'#d1d1b7');r(-10,-4,3,2,'#974f43');}
   if(a.role==='sniper'){l(-5,12,13,-30,'#243b2e',2);l(5,-16,10,-16,'#c1c8a7',1.4);r(6,-17,5,2,'#273f32');l(7,-15,7,-12,'#263d2f',1);r(-12,10,6,6,'#64775b');l(-10,11,-6,11,a.trim,.6);}
   if(a.role==='at_rifle'){l(-6,12,15,-32,'#253b2d',2.6);l(9,-20,16,-24,'#263e30',1);l(9,-20,10,-29,'#263e30',1);r(-10,9,6,8,'#8e7d53');}
   if(a.role==='grenadier'){r(-3,4,12,7,'#334a34');e(3,9,4,3,'#77825c');l(2,4,5,-18,'#2b4030',3);l(3,8,-5,19,'#9aa97e',1.2);l(3,8,12,18,'#9aa97e',1.2);}
   if(a.role==='machinegun'){for(let i=0;i<5;i++)r(-11+i*1.6,10,1,4,'#c3b17c');}
   if(a.role==='aa'){r(7,-17,4,5,'#304b36');l(7,-16,4,-13,a.trim,.8);e(9,-28,2,1,'#293f32');}
   if(!a.irregular){r(-7,-9,2,14,a.trim);r(5,-9,2,14,a.trim);}
   ctx.restore();
  }ctx.restore();return true;
 };
 window.campaignInfantryRemodel={profile};
})();
