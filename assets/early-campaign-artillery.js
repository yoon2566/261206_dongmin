function drawEarlyDetailedArtillery(ctx,cx,cy,size,facing,u){
 const kind=fieldArtilleryProfile(u);if(!kind)return false;
 const east=getFactionKeyForOwner(u.owner)==='soviet',desert=typeof campaignId!=='undefined'&&gameMode==='campaign'&&campaignId==='middle_east_1973';
 const base=desert?'#a79c73':east?'#7a8558':'#748768',hi=desert?'#d9cba0':'#b8c49a',ink='#25372c',metal='#4b5c4d';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const e=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const p=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.7;ctx.stroke();};
 const wheel=(x,y)=>{r(x-2.6,y-5,5.2,10,ink);r(x-1.8,y-4,3.6,8,metal);l(x,y-3,x,y+3,hi,.8);};
 const barrel=(y,len,w=3)=>{r(-w/2,y-len,w,len,ink);r(-w/2+.4,y-len+1,w-.8,len-2,base);l(-w/2+.5,y-len+1,-w/2+.5,y-1,hi,.6);r(-w/2-.6,y-len-1,w+1.2,2,ink);};
 const trail=(x,y)=>{l(0,7,x,y,ink,4);l(0,7,x,y,base,2.5);r(x-3,y-1,6,3,metal);};
 const hatch=(x,y)=>{e(x,y,3.5,3.5,ink);e(x,y,2.8,2.8,base);l(x-2,y,x+2,y,hi,.7);};
 const tracks=()=>{for(const x of [-17,12]){r(x,-26,5,52,ink);for(let y=-24;y<26;y+=3)l(x,y,x+5,y,hi,.6);for(let y=-19;y<24;y+=8)e(x+2.5,y,1.6,2.5,base);}};
 const crew=(x,y)=>{e(x+1,y+2,4,6,'#12231b55');r(x-3,y-3,6,10,base);l(x-3,y-1,x-5,y+3,ink,1.7);l(x+3,y-1,x+5,y+3,ink,1.7);e(x,y-4,3.3,3,hi);e(x,y-5,2.8,2.4,base);};
 e(2,7,24,25,'#0b1c1455');
 if(['m270','bm27','dana','m109','2s1','su76','vulcan','shilka','zsu57','duster','vintage_aa','aa_truck'].includes(kind)){
  const truck=kind==='bm27'||kind==='dana'||kind==='aa_truck';if(truck)for(const x of [-18,13])for(const y of [-22,-12,9,20])wheel(x+2,y);else tracks();
  r(-12,-27,24,53,ink);r(-11,-26,22,51,base);r(-9,-24,18,6,'#36565b');l(0,-24,0,-18,hi,.8);
  if(['vulcan','shilka','zsu57','duster','vintage_aa','aa_truck'].includes(kind)){
   const open=['zsu57','duster','vintage_aa','aa_truck'].includes(kind);p([[-11,-8],[9,-8],[12,-2],[11,13],[-10,13]],hi);if(open)r(-8,-4,16,14,ink);else{hatch(-5,4);hatch(5,5);}
   const count=kind==='vulcan'?6:kind==='shilka'?4:kind==='vintage_aa'?1:2;
   for(let i=0;i<count;i++){ctx.save();ctx.translate((i-(count-1)/2)*(count===6?1.5:count===4?3:5),0);barrel(-2,kind==='zsu57'?32:24,count===6?1:count===4?1.5:2.5);ctx.restore();}
   if(kind==='shilka'){e(7,15,5,4,metal);e(7,14,4,3,hi);l(7,11,7,6,ink);}
   if(kind==='vintage_aa'){for(const y of [1,8,18])r(-11,y,3,2,'#8c6e45');}
  }else if(kind==='m270'){r(-13,-9,26,32,ink);r(-12,-8,24,29,hi);for(const x of [-10,2]){r(x,-6,9,25,base);for(let y=-5;y<19;y+=4)l(x,y,x+9,y,hi,.6);for(let col=0;col<3;col++)for(let row=0;row<2;row++)e(x+1.7+col*2.8,-7+row*2,1,1,ink);}}
  else if(kind==='bm27'){r(-13,-7,26,31,metal);for(let i=0;i<6;i++){r(-11+i*4,-5,2.5,27,base);l(-10+i*4,-5,-10+i*4,21,hi,.6);}for(let row=0;row<3;row++){const n=row===0?4:6;for(let i=0;i<n;i++)e(-(n-1)*2+i*4,-10+row*3,1.5,1.3,ink);}r(-15,24,4,5,base);r(11,24,4,5,base);}
  else if(kind==='su76'){r(-10,-2,20,26,hi);r(-8,0,16,22,ink);r(-5,4,10,14,metal);r(-3,8,6,9,base);r(-7,-7,14,8,base);barrel(-5,28,3);crew(-6,17);}
  else{const high=kind==='m109',w=kind==='dana'?13:high?12:10;p([[-w,-9],[-w+4,-14],[w-2,-14],[w,-7],[w,12],[w-4,16],[-w,13]],hi);barrel(-11,high?28:kind==='dana'?32:26,high?4:3.2);r(-3,-12,6,9,base);hatch(-5,0);hatch(5,5);r(7,-12,1.5,10,ink);for(let y=17;y<23;y+=2)l(-8,y,8,y,metal,.7);}
 }else if(kind==='mortar'){
  e(0,13,9,7,ink);e(0,13,7.5,5.5,base);l(-9,13,-2,-3,hi,2);l(9,13,2,-3,hi,2);l(-6,4,6,4,ink,2);r(-2.6,-19,5.2,29,ink);r(-1.7,-18,3.4,27,base);e(0,-19,3,2,hi);e(0,-19,1.8,1.1,ink);crew(-16,12);crew(16,12);
 }else if(kind==='dshk'){
  trail(-15,23);trail(15,23);l(0,7,0,-13,base,3);r(-3,-7,6,18,base);barrel(-5,22,2);r(-13,-5,8,7,'#8e855b');for(let x=-12;x<-4;x+=2)r(x,-7,1,4,'#c6b67a');crew(10,12);
 }else{
  const aa=['bofors','heavy_aa'].includes(kind);wheel(-15,4);wheel(15,4);l(-15,4,15,4,metal,3);
  if(kind==='d30'){e(0,5,6,6,metal);trail(-20,24);trail(20,24);l(0,5,0,-20,base,3);r(-3,-22,6,4,metal);}
  else if(aa){for(const [x,y]of [[-23,7],[23,7],[0,-21],[0,26]]){l(0,7,x,y,base,3);r(x-2,y-1,4,3,metal);}if(kind==='bofors'){wheel(-14,-13);wheel(14,-13);r(-6,-7,12,15,base);r(-2,-11,4,5,hi);}else{e(0,4,9,8,base);r(-11,-6,22,4,hi);}}
  else{trail(-17,26);trail(17,26);p([[-11,-8],[10,-8],[12,0],[-12,0]],hi);}
  r(-4,-6,8,15,base);if(['howitzer','infantry_gun','d30'].includes(kind)){r(-5,-15,2,13,metal);r(3,-15,2,13,metal);l(-5,-15,-5,-3,hi,.6);l(4,-15,4,-3,hi,.6);e(8,7,3,3,metal);l(6,7,10,7,hi,.7);l(8,5,8,9,hi,.7);r(-12,22,7,4,'#8b7a54');}barrel(-4,kind==='bofors'?24:kind==='infantry_gun'?19:kind==='heavy_aa'?34:30,kind==='bofors'?2.4:kind==='infantry_gun'?3:4);
  if(kind==='d30'){r(-3,-10,6,8,metal);l(-6,-7,-6,-24,hi,1.2);}if(aa){e(10,-9,3.6,3.6,metal);e(10,-9,2.4,2.4,hi);r(8,7,5,4,base);}crew(-19,16);crew(18,17);
 }
 ctx.restore();return true;
}

// Original field-model family for historical campaigns up to and including Afghanistan.
(function(){
 const campaigns=new Set(['chinese_civil_war','korean_war','vietnam_war','slovak_spring','soviet_afghan']);
 const previous=drawPreciseFieldArtillery;
 drawPreciseFieldArtillery=function(ctx,cx,cy,size,facing,u){
  const kind=fieldArtilleryProfile(u);if(gameMode!=='campaign'||!campaigns.has(campaignId)||!kind)return previous(ctx,cx,cy,size,facing,u);
  if(['howitzer','infantry_gun','mortar','d30'].includes(kind)){drawEarlyCampaignFieldCrew(ctx,cx,cy,size,facing,u,kind);return true;}
  // Mortars retain the tube/baseplate, D-30 its three trails, rocket launchers their own tube blocks.
  // DShK keeps the separately requested raised-barrel gunner model.
  if(kind==='dshk'&&typeof drawDShKReferenceTeam==='function'){drawDShKReferenceTeam(ctx,cx,cy,size,facing,u);return true;}
  return drawEarlyDetailedArtillery(ctx,cx,cy,size,facing,u);
 };
 window.earlyCampaignArtillery={campaigns:[...campaigns]};
})();

// Newly modeled in the original campaign's overhead scale: no upright presentation card.
function drawEarlyCampaignFieldCrew(ctx,cx,cy,size,facing,u,kind){
 const east=getFactionKeyForOwner(u.owner)==='soviet',sand=campaignId==='soviet_afghan';
 const base=sand?'#9e966e':east?'#7f8c62':'#788b68',light=sand?'#d0c399':'#bcc7a3',dark='#2c4231',steel='#536b50';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const poly=(points,color)=>{ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.8;ctx.stroke();};
 function crew(x,y,load){e(x+.8,y+8,5,7,'#10261d33');r(x-3,y+4,2.5,8,dark);r(x+.5,y+4,2.5,8,dark);r(x-3.5,y+11,3,2,dark);r(x+.5,y+11,3,2,dark);poly([[x-4,y-4],[x+4,y-4],[x+4,y+5],[x-4,y+5]],base);l(x-3,y-3,x-2,y+3,light,.7);l(x+3,y-3,x+2,y+3,light,.7);r(x-3,y+3,6,1,'#766648');l(x-4,y-2,x+(load?1:-6),y+1,base,2.8);l(x+4,y-2,x+(load?7:2),y+1,base,2.8);e(x+(load?1:-6),y+1,1.1,1.2,'#c6b08b');e(x+(load?7:2),y+1,1.1,1.2,'#c6b08b');e(x,y-6,3,3.5,'#c1aa83');e(x-.3,y-7,3.8,2.8,base);l(x-2.8,y-8,x+1,y-9,light,.6);}
 function wheel(x){r(x-3,0,6,13,dark);r(x-2.5,.5,5,12,steel);for(let y=1;y<13;y+=2)l(x-2.5,y,x+2.5,y,'#99a589',.6);e(x,6,1.7,4,light);e(x,6,1,2.4,base);}
 e(0,9,24,20,'#0c241c26');
 if(kind==='mortar'){
  e(0,13,9,6,dark);e(0,12,7.5,4.6,base);l(-6,12,6,12,light,.7);l(-10,14,-2,-2,dark,2.5);l(10,14,2,-2,dark,2.5);l(-9,13,-1,-2,light,.8);l(9,13,1,-2,light,.8);r(-2.8,-18,5.6,28,dark);r(-1.9,-17,3.8,26,base);l(-1.2,-16,-1.2,8,light,.7);e(0,-18,3.1,2,light);e(0,-18,1.9,1.1,'#152d21');l(-4,-5,-4,-11,light,.8);l(-4,-11,0,-11,light,.8);
 }else{
  const trails=kind==='d30'?[[-18,23],[18,23],[0,-23]]:[[-15,23],[15,23]];
  for(const [x,y]of trails){l(0,7,x,y,dark,3.8);l(0,7,x,y,base,2.5);l(-.5,6,x-.5,y-1,light,.6);r(x-2.5,y-1,5,2.3,steel);}
  if(kind==='d30'){e(0,7,7,6,dark);e(0,6,5.8,4.8,base);l(-4,6,4,6,light,.6);}
  wheel(-13);wheel(13);l(-13,6,13,6,steel,2.5);
  poly([[-10,-5],[-8,-11],[8,-11],[10,-5],[8,2],[-8,2]],base);poly([[-9,-6],[-7,-10],[0,-10],[0,-1],[-8,1]],light);l(-7,-8,-6,-2,'#d5d9b6',.6);
  for(const x of [-6,6])for(const y of [-7,-3])e(x,y,.55,.55,light);
  const top=kind==='infantry_gun'?-23:kind==='d30'?-35:-31;r(-2.7,top,5.4,-top+4,dark);r(-1.8,top+.7,3.6,-top+2.5,base);l(-1.1,top+1,-1.1,3,light,.8);r(-3.5,top-1,7,2,steel);e(0,top-1,2.4,1.3,dark);
  r(-4,-5,8,14,steel);r(-3,-4,6,12,base);l(-3.1,-12,-3.1,0,light,.8);l(3.2,-12,3.2,0,dark,1);r(-2,-4,4,4,light);
  ctx.strokeStyle=light;ctx.lineWidth=.8;ctx.beginPath();ctx.arc(7,7,2.5,0,Math.PI*2);ctx.stroke();l(4.5,7,9.5,7,light,.6);l(7,4.5,7,9.5,light,.6);r(-8,-5,2.4,4,dark);r(-7.7,-4.8,1.8,.9,'#8aa7a0');
 }
 r(8,18,10,6,dark);r(8.7,18.7,8.6,4.6,'#92825c');l(9,20,17,20,'#c8b68b',.6);for(const x of [11,14,17]){r(x,18.5,1,4,'#ccb581');e(x+.5,18.5,.7,1.1,steel);}crew(-20,8,false);crew(20,7,true);ctx.restore();
}
