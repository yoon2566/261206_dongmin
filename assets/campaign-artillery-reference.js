// Reference-style campaign artillery: shield, recoil housing, split trails and two crew.
(function(){
 const previous=drawPreciseFieldArtillery;
 drawPreciseFieldArtillery=function(ctx,cx,cy,size,facing,u){
  const kind=fieldArtilleryProfile(u);if(gameMode!=='campaign'||!kind)return previous(ctx,cx,cy,size,facing,u);
  const desert=['middle_east_1973','soviet_afghan'].includes(campaignId),east=getFactionKeyForOwner(u.owner)==='soviet';
  const base=desert?'#9d9468':east?'#788854':'#7d9166',light=desert?'#d7c99a':'#b7c69a',dark='#283f30',cloth=desert?'#a6a176':'#8b9a6c';
  ctx.save();ctx.translate(cx,cy);ctx.scale(size/30,size/30);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
  const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
  const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
  const p=(points,c)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.9;ctx.stroke();};
  const wheel=(x,y)=>{e(x,y,5,8,dark);e(x-.6,y-.5,3.8,6.6,base);e(x-1,y-1,2.6,4.6,light);e(x-1,y-1,1,2,base);l(x-3,y-4,x,y-2,light,.7);};
  const barrel=(x,y,length,width)=>{r(x-width/2-.5,y-length,width+1,length,dark);r(x-width/2,y-length,width,length,base);r(x-width/2+.5,y-length+1,.9,length-2,light);r(x-width/2-1,y-length-2,width+2,3,light);r(x-width/2-.4,y-length-1,width+.8,1.1,dark);};
  const crew=(x,y,k=1)=>{ctx.save();ctx.translate(x,y);ctx.scale(k,k);e(1,14,5,1.7,'#071c1855');r(-4,4,3.3,9,dark);r(.7,4,3.3,9,dark);r(-4,12,3.6,2,'#243a2b');r(.5,12,3.6,2,'#243a2b');p([[-4,-7],[4,-7],[6,5],[-5,5]],cloth);l(-3,-6,-6,1,cloth,3);l(3,-6,6,0,cloth,3);l(-6,1,-3,3,light,2);l(6,0,3,3,light,2);e(0,-10,3.3,4,'#c5b38a');e(0,-13,4.2,2.4,base);l(-3,-13,2,-14,light,.7);r(-4,4,8,1,dark);ctx.restore();};
  const shells=(x,y,n=3)=>{r(x-2,y+4,n*3.4+3,3,'#6d7650');for(let i=0;i<n;i++){r(x+i*3.4,y-3,1.7,7,'#c4b180');p([[x+i*3.4-.3,y-3],[x+i*3.4+.85,y-6],[x+i*3.4+2,y-3]],dark);}};
  const trail=(x,y)=>{l(0,7,x,y,dark,4.8);l(0,7,x,y,base,3.2);l(-.5,6,x-.5,y-1,light,.7);r(x-3,y-1,6,2.6,dark);};
  e(0,9,29,25,'#071e1855');
  const vehicle=['m270','bm27','dana','m109','2s1','su76','vulcan','shilka','zsu57','duster','vintage_aa','aa_truck'].includes(kind);
  if(vehicle){
   const truck=['bm27','dana','aa_truck'].includes(kind);
   if(truck){for(const x of [-13,13])for(const y of [-15,-5,12,21])wheel(x,y);}else{for(const x of [-15,10]){r(x,-23,5,49,dark);for(let y=-21;y<25;y+=3){r(x+.5,y,4,1,light);}for(let y=-17;y<24;y+=8)e(x+2.5,y,1.5,3,base);}}
   p([[-10,-25],[9,-25],[12,-19],[12,23],[-12,23],[-12,-19]],base);r(-8,-22,16,6,'#304f50');l(0,-22,0,-16,light,.8);r(-9,17,18,4,dark);
   if(['m270','bm27'].includes(kind)){
    r(-11,-7,22,26,dark);const n=kind==='m270'?6:8;for(let i=0;i<n;i++){const x=-9+i*18/(n-1);r(x,-6,1.9,24,base);l(x,-5,x,17,light,.6);e(x+.9,-7,1.1,1.2,dark);}l(-10,4,10,4,light,1);l(-10,14,10,14,light,1);r(-6,-12,12,4,base);
   }else{
    p([[-10,-9],[-7,-14],[7,-14],[11,-7],[10,12],[-9,12]],light);r(-7,-9,14,18,base);
    if(['vulcan','shilka','zsu57','duster','vintage_aa','aa_truck'].includes(kind)){r(-7,-4,14,12,dark);const n=kind==='vulcan'?6:kind==='shilka'?4:kind==='vintage_aa'?1:2;for(let i=0;i<n;i++)barrel((i-(n-1)/2)*(n>2?2:6),-5,kind==='zsu57'?25:19,n>2?1:2);if(kind==='shilka'){e(8,12,5,3,dark);e(8,11,4,2,light);}}
    else{barrel(0,-10,kind==='dana'?26:kind==='su76'?19:24,3.7);r(-4,-8,8,8,light);e(5,6,3.5,3,dark);e(5,5.5,2.5,2,base);if(kind==='su76'){r(-8,0,16,13,dark);shells(-5,8,3);}}
   }if(!['vulcan','shilka','zsu57','duster','vintage_aa','aa_truck'].includes(kind))crew(-23,12,.7);shells(18,17,2);
  }else if(kind==='mortar'){
   e(0,10,10,7,dark);e(0,9,8,5.5,base);l(-10,13,-2,-5,light,2);l(10,13,2,-5,light,2);barrel(0,10,29,4);e(0,-21,3,2,dark);crew(-18,13,.88);crew(18,13,.88);shells(12,-1,3);
  }else if(kind==='dshk'){
   trail(-15,24);trail(15,24);l(0,7,0,-11,light,3);r(-3,-10,6,17,base);barrel(0,-5,21,2);r(-10,-8,7,7,'#9e9464');for(let x=-10;x<-2;x+=2)r(x,-11,1,4,light);crew(-20,12,.85);crew(18,12,.85);shells(10,-2,3);
  }else{
   trail(-21,23);trail(21,23);if(kind==='d30'){l(0,8,0,-22,base,3);e(0,8,7,5,light);}l(-16,7,16,7,dark,3);
   p([[-11,-9],[10,-9],[13,-3],[11,10],[0,14],[-11,10],[-13,-3]],base);l(-10,-8,-8,8,light,1.2);l(10,-8,8,8,light,1.2);l(-7,-7,7,-7,light,1);
   wheel(-16,7);wheel(16,7);
   const aa=['bofors','heavy_aa'].includes(kind),short=kind==='infantry_gun';barrel(0,5,short?29:aa?42:43,aa?3:4);r(-2, -7,4,15,light);r(-3,4,6,7,dark);r(-2,5,4,4,base);
   ctx.strokeStyle=light;ctx.lineWidth=.9;ctx.beginPath();ctx.arc(-6,8,2.5,0,Math.PI*2);ctx.stroke();l(-8.5,8,-3.5,8,light,.7);l(-6,5.5,-6,10.5,light,.7);
   if(aa){l(-22,0,22,0,base,2);r(10,-16,9,2,light);l(12,-14,12,-9,dark,1);l(18,-14,18,-9,dark,1);}
   shells(16,-3,3);r(14,-13,11,2,light);l(16,-11,16,-7,dark,1);l(23,-11,23,-7,dark,1);
   crew(-23,14,.92);crew(23,14,.92);
  }
  ctx.restore();return true;
 };
})();
