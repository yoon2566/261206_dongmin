// Restore the preserved top-down Korean armor models. Statistics and rosters are unchanged.
(function(){
 const previous=drawKoreanUnitModel;
 const types=new Set(['kp_t34','kp_is1','kp_su76','kr_un_sherman','kr_un_pershing','kr_legacy_armor']);
 drawKoreanUnitModel=function(ctx,cx,cy,size,facing,type){if(!types.has(type))return previous(ctx,cx,cy,size,facing,type);return drawKoreanUnitModelTopdown(ctx,cx,cy,size,facing,type);};
})();
function drawKoreanArmorRemodel(ctx,cx,cy,size,facing,type){
 const north=type.startsWith('kp_'),t34=type==='kp_t34',is=type==='kp_is1',su=type==='kp_su76',sherman=type==='kr_un_sherman',pershing=type==='kr_un_pershing',m8=type==='kr_legacy_armor';
 const base=north?'#78825b':'#74835a',hi=north?'#b2b58a':'#aeba8c',edge='#26372b',steel='#35433b';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const oval=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const poly=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=.8;ctx.stroke();};
 const hatch=(x,y,a=3)=>{oval(x,y,a+1,a+1,edge);oval(x,y,a,a,base);line(x-a+1,y,x+a-1,y,hi,.7);};
 const grille=(x,y,w,h)=>{rect(x,y,w,h,edge);for(let a=y+1;a<y+h;a+=2)line(x+1,a,x+w-1,a,hi,.55);};
 const gun=(x,y,len,w)=>{rect(x-w/2,y-len,w,len,edge);rect(x-w/2+.5,y-len+1,w-1,len-2,base);rect(x-w/2-.5,y-len-1,w+1,2,steel);};
 const star=(x,y,r,c)=>{const pts=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?r*.42:r;pts.push([x+Math.cos(a)*k,y+Math.sin(a)*k]);}poly(pts,c);};
 oval(2,4,m8?18:22,27,'#0b160e66');
 const width=m8?11:sherman?14:is?15:pershing?15:t34?14:11,length=m8?24:27;
 if(m8){for(const x of [-16,11])for(const y of [-20,-1,15]){rect(x,y,5,10,edge);for(let n=1;n<9;n+=2)line(x,y+n,x+5,y+n,'#6b745e',.6);}}
 else for(const x of [-width-4,width-1]){rect(x,-length,5,length*2,edge);rect(x+.7,-length+1,3.6,length*2-2,'#49543f');for(let y=-length+2;y<length;y+=3)line(x,y,x+5,y+.3,hi,.65);for(let i=0;i<(pershing||su?6:5);i++){const y=-19+i*(pershing||su?7.5:9.5);oval(x+2.5,y,1.8,2.8,edge);oval(x+2.5,y,1.1,1.8,base);}}
 poly([[-width+4,-length],[width-4,-length],[width,-length+9],[width,length-3],[width-3,length],[-width+3,length],[-width,length-3],[-width,-length+9]],base);
 poly([[-width+4,-length+1],[width-4,-length+1],[width-1,-length+10],[-width+1,-length+10]],hi);
 line(-width+1,-length+11,width-1,-length+11,edge,.9);
 if(m8){grille(-8,13,16,9);rect(-8,-17,6,6,steel);rect(2,-17,6,6,steel);line(-8,-14,-2,-14,hi);line(2,-14,8,-14,hi);poly([[-8,-6],[-4,-11],[5,-11],[9,-5],[7,6],[-5,8],[-9,1]],hi);oval(0,-1,5,5,edge);oval(0,-1,3.5,3.5,base);gun(0,-8,21,2.3);rect(7,-10,1.5,12,edge);star(0,16,3,'#d2d2b8');}
 else if(su){
  grille(1,-16,8,10);hatch(-5,-15,2.4);poly([[-10,-3],[9,-3],[10,24],[-10,24]],hi);rect(-8,-1,16,23,edge);rect(-6,2,12,18,'#596345');rect(-3,7,6,10,steel);rect(-7,15,3,6,'#b0a577');rect(4,15,3,6,'#b0a577');for(let y=2;y<14;y+=4){rect(-8,y,2,2,'#aa9a6a');rect(6,y,2,2,'#aa9a6a');}rect(-4,-7,8,9,base);gun(0,-5,31,3.2);line(-10,0,-10,24,hi);line(10,0,10,24,hi);
 }else{
  grille(-width+3,16,width*2-6,8);hatch(-6,-17,2.4);if(!t34)hatch(6,-17,2.4);
  if(t34){for(const x of [-width+1,width-1]){rect(x-1.5,8,3,14,'#556447');line(x-.5,9,x-.5,21,hi,.7);}poly([[-12,-7],[-8,-14],[6,-15],[12,-9],[12,3],[7,11],[-7,11],[-12,5]],edge);poly([[-11,-8],[-7,-13],[6,-14],[11,-8],[11,3],[6,9],[-7,9],[-11,4]],hi);rect(-7,8,14,4,base);gun(0,-9,29,3.3);hatch(-6,-3,3);hatch(6,-3,3);}
  else if(is){oval(0,-2,13,13,edge);oval(0,-3,12,12,hi);poly([[-10,-10],[-6,-15],[7,-15],[11,-10],[8,-5],[-7,-5]],base);rect(-5,-16,10,9,steel);gun(0,-12,29,3.8);hatch(-6,1,3.3);hatch(6,-3,2.5);rect(6,-18,1.5,13,edge);}
  else if(sherman){poly([[-11,-9],[-7,-16],[6,-16],[12,-9],[12,4],[7,11],[-7,12],[-12,4]],edge);oval(0,-4,11,13,hi);rect(-6,-17,12,8,base);gun(0,-13,23,3.6);hatch(-5,-1,3.3);hatch(5,-6,2.6);rect(6,-20,1.6,14,edge);for(const x of [-width+1,width-1]){rect(x-1.5,-13,3,27,base);line(x,-12,x,13,hi);}rect(-10,13,20,2,edge);star(0,11,3,'#d8dac3');}
  else{poly([[-13,-7],[-8,-15],[8,-15],[13,-9],[14,2],[8,12],[-8,12],[-13,4]],edge);poly([[-12,-8],[-7,-14],[8,-14],[12,-8],[12,2],[7,10],[-8,10],[-12,3]],hi);rect(-6,-17,12,10,base);gun(0,-13,31,3.8);rect(-3,-45,6,4,steel);hatch(-6,-2,3);hatch(6,-5,3);rect(7,-20,1.7,14,edge);rect(-10,10,20,4,base);star(0,16,3,'#d9dcc6');}
  for(const x of [-width+1,width-1]){line(x,-10,x,12,hi,.7);rect(x-1,10,2,3,steel);}line(9,5,12,24,edge,.6);
 }
 for(const x of [-width+1,width-4]){rect(x,-length+4,3,2,'#d8d1a5');rect(x,length-2,3,2,'#965a3e');}
 for(const y of [-9,0,10]){rect(-width-2,y,2,5,base);line(-width-2,y,-width,y,hi,.6);}
 ctx.restore();
}
