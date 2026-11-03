// Vietnam field / encyclopedia models share the same native top-down renderer.
function drawVietnamCompleteModel(ctx,cx,cy,size,facing,u,side){
 const cat=u.category||UNITS[u.type]?.category,t=u.type,north=side==='people',vc=/vc_|militia|protester/.test(t),rok=t.startsWith('rok_'),med=t==='vietnam_medic',eng=/engineer|sapper/.test(t),recon=t==='recon',supply=t==='logistics',sailor=campaignMission===3&&!north;
 if(fieldArtilleryProfile(u))return drawPreciseFieldArtillery(ctx,cx,cy,size,facing,u);
 if(cat==='air')return drawPreciseAirUnit(ctx,cx,cy,size,facing,u);
 if(UNITS[t]?.purchaseCategory==='supply')return false;
 const base=north?'#7b855a':'#718459',hi=north?'#bcc198':'#b7c397',dark='#25392c',cloth=sailor?'#7d999b':vc?'#3f5041':rok?'#738158':base;
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/(cat==='infantry'?23:26),size/(cat==='infantry'?23:26));ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.7;ctx.stroke();};
 const cross=(x,y)=>{r(x-3,y-3,6,6,'#e8e4cf');r(x-2,y-.7,4,1.4,'#a85246');r(x-.7,y-2,1.4,4,'#a85246');};
 const crate=(x,y)=>{r(x,y,8,7,'#92815a');l(x,y,x+8,y+7,'#cdb98a',.7);l(x+4,y,x+4,y+7,dark,.6);};
 const wheel=(x,y)=>{r(x-2.5,y-4.5,5,9,dark);l(x-1,y-3,x-1,y+3,'#8e9a7b',.7);};
 function man(x,y,kind,angle=0){ctx.save();ctx.translate(x,y);ctx.rotate(angle);e(1,5,6,9,'#11291d55');l(-2,5,-4,12,dark,3);l(2,5,4,10,dark,3);r(-5,11,3,2.5,'#182a20');r(3,9,3,2.5,'#182a20');r(-5,-5,10,12,dark);r(-4.4,-4.5,8.8,11,cloth);r(-3,-3,6,6,vc?'#766e4e':'#8c9265');l(-4,-4,-4,5,hi,.7);l(4,-4,4,5,hi,.7);if(rok||recon){for(const [a,b]of [[-3,-2],[1,1],[-2,4]])r(a,b,2,2,'#374d35');}
 if(sailor){r(-4,-3,2.5,6,'#a7834f');r(1.5,-3,2.5,6,'#a7834f');}if(vc)l(-4,-4,4,5,'#b2ab82',1.2);
 l(-5,-3,-7,-7,cloth,3);l(-7,-7,0,-10,cloth,2.5);l(5,-3,7,-7,cloth,3);l(7,-7,7,-12,cloth,2.5);e(0,-10,1.4,1.4,'#bdab86');e(7,-12,1.4,1.4,'#bdab86');
 if(vc){e(0,-9,4.6,3.8,'#746e4e');e(0,-10,3,2.5,'#a0a27b');}else{e(0,-9,4.7,4.1,base);e(-.5,-10,3.7,2.7,hi);l(-4,-7,4,-7,base);}
 if(kind==='medic'){cross(0,-9);cross(7,2);}
 else if(kind==='tool'){l(7,5,7,-18,'#a18a60',1.5);p([[5,-18],[9,-18],[9,-22],[7,-24],[5,-22]],'#98a68d');r(-8,2,4,6,'#8d7b54');}
 else if(kind==='rpg'){l(7,7,7,-17,dark,3);p([[5,-17],[7,-24],[9,-17],[8,-12],[6,-12]],'#9b9e68');r(4,-8,3,2,dark);}
 else if(kind==='radio'){r(3,1,6,8,'#526b47');l(8,2,8,-14,hi,.7);l(7,7,7,-18,dark,1.8);}
 else {const mg=kind==='mg';l(7,7,7,-9,north?'#97805a':dark,mg?3:2);l(7,-8,7,-21,dark,mg?2:1.4);l(6.4,-8,6.4,-19,'#b1bca2',.5);if(north){l(6,-4,3,0,dark,1.6);l(3,0,3,3,dark,1.4);}else r(4,-5,3,2,dark);if(mg){r(3,-1,4,4,'#ad9b64');l(7,-17,3,-21,dark,.8);l(7,-17,11,-21,dark,.8);}}
 ctx.restore();}
 e(2,7,22,23,'#11281b44');
 if(cat==='infantry'){
 const at=/people_at/.test(t),kind=med?'medic':eng?'tool':at?'rpg':t==='us_aircav'||t==='vn_boarding_raider'?'mg':'rifle';
 man(-12,6,kind,-.13);man(12,recon?-4:7,recon?'radio':med?'medic':eng?'tool':'rifle',recon?.15:.1);
 if(med){r(-4,-16,8,31,'#b9b892');for(const x of [-6,6])l(x,-19,x,19,'#9d8158',1.5);cross(0,0);}
 else if(supply){crate(-4,-11);crate(-4,-3);crate(-4,5);if(sailor)cross(0,1);}
 else if(eng){crate(-4,10);if(north){for(let a=-3;a<=3;a+=2)p([[a-1,1],[a,-4],[a+1,1]],'#bba475');}else{e(0,-9,3,3,'#a3ac95');l(-4,-9,4,-9,dark);}}
 else if(recon){e(-2,-17,2,2,dark);e(2,-17,2,2,dark);l(-1,-17,1,-17,hi);}
 else{man(0,-13,kind,0);if(t==='vc_sapper')crate(-4,13);}
 }else if(cat==='tank'){
 if(t==='ox_cart'){e(0,-14,6,10,'#967d58');e(0,-24,3.5,4,'#a18a65');l(-3,-26,-7,-28,hi,1.5);l(3,-26,7,-28,hi,1.5);r(-10,1,20,23,'#9a8459');for(let y=3;y<24;y+=4)l(-10,y,10,y,'#c3ac78');for(const x of [-7,7])l(x,-14,x,24,dark,1.6);wheel(-13,13);wheel(13,13);crate(-8,4);crate(1,4);crate(-3,13);}
 else if(t==='us_supply_truck'){for(const x of [-15,15])for(const y of [-21,7,18])wheel(x,y);r(-12,-26,24,52,dark);r(-11,-25,22,18,base);r(-8,-22,16,5,'#426366');r(-11,-5,22,29,'#829065');for(const y of [-2,9])for(const x of [-9,1])crate(x,y);for(const y of [-4,7,22])l(-12,y,12,y,hi);}
 else{
 const apc=t==='apc',m67=t==='m67',lightTank=['light','m41a3'].includes(t),w=lightTank?12:15;if(apc&&north){for(const x of [-w-2,w+2])for(const y of [-20,-8,7,19])wheel(x,y);}else for(const x of [-w-3,w-2]){r(x,-25,5,51,dark);for(let y=-23;y<26;y+=3)l(x,y,x+5,y,hi,.6);for(let y=-18;y<23;y+=8)e(x+2.5,y,1.6,2.5,base);}
 p([[-w+3,-26],[w-3,-26],[w,-17],[w,23],[-w,23],[-w,-17]],base);p([[-w+3,-25],[w-3,-25],[w-1,-16],[-w+1,-16]],hi);for(let x=-8;x<10;x+=3)l(x,16,x,22,dark,.7);
 if(apc){r(-12,-5,24,17,hi);r(-10,-3,20,13,base);for(const x of [-7,2]){r(x,-1,5,8,'#8e9b76');l(x,3,x+5,3,dark);}e(-5,-12,5,5,dark);e(-5,-12,3.5,3.5,base);l(-5,-12,-5,-28,dark,1.8);r(5,-15,6,4,'#374f45');}
 else{e(0,-1,lightTank?9:12,lightTank?8:11,dark);e(0,-2,lightTank?8:11,lightTank?7:10,hi);e(-6,0,3,3,base);e(6,-4,3,3,base);l(0,-8,0,m67?-29:-39,dark,m67?5:3.5);l(-.7,-10,-.7,m67?-28:-38,base,m67?3:1.8);if(m67){r(-3,-30,6,3,dark);for(const x of [-w+2,w-2]){r(x-1.5,10,3,11,'#697c4b');l(x,11,x,20,hi,.7);}}else r(-2,-40,4,2,dark);}
 for(const x of [-w+2,w-4]){r(x,-22,3,2,'#dcd1a0');r(x,23,3,2,'#9d6347');}
 }
 }else if(cat==='structure'){r(-20,-20,40,42,dark);r(-18,-18,36,38,base);r(-15,-15,30,11,hi);for(const x of [-11,5])r(x,-12,6,5,'#385b60');r(-7,3,14,17,'#3e5340');for(let y=-9;y<22;y+=7){e(-23,y,4,2.5,'#aa9d75');e(23,y,4,2.5,'#aa9d75');}l(16,-12,18,-30,dark,.8);if(sailor){r(-21,-18,42,8,'#8a9b94');for(const x of [-16,-5,6])r(x,-17,7,5,'#3e656d');}}
 else{ctx.restore();return false;}
 ctx.restore();return true;
}
const vietnamOriginalTopdown=drawVietnamCampaignModelTopdown;
drawVietnamCampaignModelTopdown=function(ctx,cx,cy,size,facing,u,side){return drawVietnamCompleteModel(ctx,cx,cy,size,facing,u,side)||vietnamOriginalTopdown(ctx,cx,cy,size,facing,u,side);};
const vietnamModelNames=getUnitDisplayName;getUnitDisplayName=function(type,owner){if(gameMode==='campaign'&&campaignId==='vietnam_war'&&type==='apc')return getFactionKeyForOwner(owner)==='nato'?'M113 병력수송장갑차':'BTR 병력수송장갑차';return vietnamModelNames(type,owner);};
