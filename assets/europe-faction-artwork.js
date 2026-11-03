// Europe-only art direction: rugged Warsaw equipment and practical NATO field kit.
(function(){
 const previous=drawRestoredCampaignModel;
 const active=()=>gameMode==='campaign'&&campaignId==='europe_total_war';
 const colors={west:{'#71866c':'#687f68','#bec8a5':'#b4c4a6','#607754':'#627b65','#acb893':'#b1c3a9','#819383':'#788e87'},east:{'#7d8e6c':'#7b8258','#bec8a5':'#b4b98c','#7b8358':'#7c8054','#acb893':'#b3b98a','#819383':'#81886b'}};
 function pen(ctx,west){return new Proxy(ctx,{get(t,k){const v=t[k];return typeof v==='function'?v.bind(t):v;},set(t,k,v){t[k]=['fillStyle','strokeStyle'].includes(k)?colors[west?'west':'east'][v]||v:v;return true;}});}
 drawRestoredCampaignModel=function(ctx,cx,cy,size,u){
  if(!active())return previous(ctx,cx,cy,size,u);
  const west=getFactionKeyForOwner(u.owner)==='nato',paint=pen(ctx,west);let result=previous(paint,cx,cy,size,u);
  if(!result&&u.category==='tank'&&UNITS[u.type]?.purchaseCategory!=='supply'&&typeof drawExtendedEquipment==='function')result=drawExtendedEquipment(paint,cx,cy,size,u);
  if(!result)return result;
  ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);
  if(u.type!=='hq')ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing]||0);
  const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
  const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
  const dark='#263c2f',light=west?'#b9c8ad':'#bdc294',green=west?'#647e62':'#7c8254';
  if(u.category==='infantry'){
   for(const [x,y,k]of [[-11,3,.9],[12,8,.76]]){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    if(west){r(-6,-9,12,13,'#435e49');for(const x of [-5,1]){r(x,-7,4,5,'#819779');r(x,0,4,4,'#819779');l(x,-6,x+4,-6,light,.5);}r(-7,-10,2,18,'#a5b296');r(5,-10,2,18,'#a5b296');r(-4,12,3,3,'#425643');r(1,12,3,3,'#425643');if(u.type==='recon'){r(6,-6,5,12,'#405e49');r(7,-4,3,4,'#9cab8b');l(9,-7,10,-28,dark,.6);}}
    else{r(-7,-9,14,13,'#788050');r(-7,-8,14,2,'#b7bb8a');for(const x of [-8,3]){r(x,5,6,8,'#8e9061');l(x+.7,7,x+5,7,'#c5c294',.7);}r(-6,12,12,4,'#675e40');l(-4,12,-4,16,light,.7);l(4,12,4,16,light,.7);l(-7,-7,6,7,'#b9b18a',1.4);r(-10,9,3,7,'#5d6d45');}
    ctx.restore();
   }
  }else if(u.type==='hq'){
   if(west){r(10,17,11,6,'#425e48');r(11,18,9,4,'#9cab91');l(12,19,17,21,'#4e7390',.6);r(-21,18,5,7,'#536f57');l(-20,20,-17,20,light,.6);l(19,15,19,-12,dark,.65);}
   else{for(const x of [-22,-16,-10]){r(x,21,5,5,'#7c704e');l(x+.5,21,x+4.5,25,'#c0ad7c',.6);}r(12,17,9,7,'#73784c');r(13,18,7,1,light);l(20,17,23,-14,dark,.9);l(16,-9,27,-9,light,.8);}
  }else if(u.category==='tank'){
   const aa=typeof isExtendedAA==='function'&&isExtendedAA(u),transport=['apc','bmp1_guards','bmp2','m113'].includes(u.type);
   if(west){
    for(const [x,y,w,h]of [[-12,-15,5,8],[7,8,6,9],[-8,16,7,5]]){r(x,y,w,h,'#465f4b');l(x+.6,y+.8,x+w-1,y+.8,'#98b294',.5);}
    for(const x of [-12,9]){r(x,6,3,13,'#526b54');l(x+1,7,x+1,18,light,.5);}r(-8,20,16,3,'#3b5342');for(let x=-7;x<8;x+=3)l(x,20,x,23,'#a2b796',.6);
    if(!aa){r(7,-8,4,5,'#2a4340');r(7.7,-7.4,2.6,1.6,'#93b4b3');l(-9,0,-12,19,dark,.6);}if(transport){r(-8,3,7,10,'#718a6b');r(1,3,7,10,'#718a6b');l(-7,5,-2,5,light,.6);l(2,5,7,5,light,.6);}
   }else{
    if(!aa){for(const x of [-10,10]){r(x-2,14,4,11,'#5c6b42');e(x,14,2,1.2,'#a1ac7a');l(x-1.2,15,x-1.2,23,light,.5);}r(-12,25,24,3,'#6f6043');l(-11,25.5,11,25.5,'#aa9a68',.6);for(const x of [-7,7])l(x,24,x,29,dark,1.4);}
    if(u.type==='mbt')for(let i=0;i<5;i++){r(-10+i*4,-13,3.5,4,'#515f3c');l(-9.5+i*4,-12.5,-7+i*4,-12.5,light,.6);}
    if(transport){for(let y=1;y<=12;y+=5)r(-10,y,20,2,'#687443');l(0,2,0,15,'#afbc8c',.6);}for(const [x,y]of [[-12,-18],[12,10],[-10,19],[8,-10]]){l(x,y,x+2,y+1,'#b2b68a',.65);l(x,y+1,x+1,y+1,'#3c4a32',.6);}
   }
  }else if(u.category==='artillery'){
   const mobile=['m109','gvozdika','m270','bm27'].includes(u.type);
   if(mobile){r(-9,17,7,5,west?'#506e53':'#7a784e');l(-8,18,-3,21,light,.6);r(7,17,3,5,green);}
   else{r(west?-23:17,20,7,5,west?'#788467':'#8e8055');l(west?-22:18,21,west?-17:23,24,light,.6);}
  }else if(u.category==='air'){
   const heli=['cobra','hind'].includes(u.type);
   if(west){if(heli){r(-5,2,3,7,'#425e49');r(2,2,3,7,'#425e49');}l(-3,-12,-3,-6,'#b6cbbd',.6);l(3,3,3,9,'#405e4e',.7);}
   else{for(const [x,y]of heli?[[-5,2],[3,6]]:[[-12,2],[7,3]]){r(x,y,5,2,'#586b4d');l(x,y,x+4,y,'#bbc494',.6);}l(-4,-8,-4,-3,'#ccd1a3',.6);}
  }
  ctx.restore();return true;
 };
 window.europeFactionArtwork={active};
})();
