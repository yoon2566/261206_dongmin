// Field headquarters artwork for the two beta campaigns. HQ rules are unchanged.
(function(){
 const old=drawRestoredCampaignModel;
 drawRestoredCampaignModel=function(ctx,cx,cy,size,u){
  if(gameMode==='campaign'&&['middle_east_1973','europe_total_war'].includes(campaignId)&&u.type==='hq'){drawFieldCommandCamp(ctx,cx,cy,size,u);return true;}
  return old(ctx,cx,cy,size,u);
 };
})();
function drawFieldCommandCamp(ctx,cx,cy,size,u){
 const desert=campaignId==='middle_east_1973',west=getFactionKeyForOwner(u.owner)==='nato';
 const cloth=desert?(west?'#a9a07a':'#a59569'):(west?'#748268':'#7d865c'),light=desert?'#d8c99e':'#b5c3a0',shade=desert?'#7d7856':'#4e634b',ink='#2a3e2e',dirt=desert?'#a58f64':'#68745a',bag=desert?'#bca678':'#9da783';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/30,size/30);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const p=(points,color)=>{ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.7;ctx.stroke();};
 // Irregular bare-earth footprint; no concrete foundation or urban walls.
 e(1,9,32,24,'#0b201b44');p([[-31,11],[-24,-15],[-9,-22],[16,-19],[30,-5],[33,16],[22,27],[-9,29],[-30,20]],dirt);
 for(const [x,y]of [[-25,5],[-18,21],[9,24],[26,4],[-3,-19]]){l(x,y,x+3,y-1,light,.5);e(x+2,y+2,.6,.4,shade);}
 // Canvas roof and a distinct open entrance face.
 p([[-20,-4],[-3,-23],[18,-9],[13,15],[-23,9]],cloth);
 p([[-3,-23],[25,-8],[27,13],[13,15],[18,-9]],shade);
 p([[-20,-4],[-3,-23],[18,-9],[13,-2],[-3,-17]],light);
 p([[-20,-4],[13,-2],[13,15],[-23,9]],cloth);
 p([[-13,-2],[5,-1],[6,12],[-16,9]],'#243c2b');
 p([[-13,-2],[-6,-1],[-10,10],[-16,9]],light);p([[5,-1],[-1,-1],[1,11],[6,12]],shade);
 l(-3,-22,-3,-17,ink,.8);l(-20,-4,-23,9,light,.8);l(18,-9,13,15,light,.7);l(-3,-17,13,-2,shade,.7);
 for(const [x,y,a,b]of [[-20,-4,-29,5],[-3,-23,-14,-28],[25,-8,32,-1],[27,13,31,20],[-23,9,-28,18]]){l(x,y,a,b,light,.65);r(a-1,b,2,2,ink);}
 // Compact field map table, radio set and separate supply crates.
 p([[-10,14],[3,16],[1,22],[-13,20]],'#776d4b');p([[-8,15],[1,16],[-1,20],[-10,19]],'#c8c8a3');l(-7,16,-2,19,'#718b75',.7);l(-5,16,-6,19,'#ab6a4d',.6);
 r(16,11,9,7,ink);r(17,12,7,5,shade);r(18,13,3,2,'#93a894');e(23,14,.6,.6,light);l(23,12,28,-10,ink,.7);
 for(const [x,y]of [[15,20],[23,22]]){r(x,y,7,5,shade);r(x+.6,y+.6,5.8,3.8,'#a18f63');l(x+1,y+1,x+6,y+4,light,.6);}
 // Sandbag arcs leave a clear entry and exit rather than enclosing the camp.
 for(const [x,y]of [[-27,12],[-27,17],[-25,22],[-20,25],[-14,27],[10,27],[16,28],[22,29]]){e(x,y,4,2.3,shade);e(x-.4,y-.5,3.7,1.8,bag);l(x-2,y-.8,x+2,y-.8,light,.4);}
 // Tall but thin radio mast with its guy ropes; no giant building silhouette.
 l(23,-9,23,-31,ink,1.2);l(23,-28,17,-20,light,.6);l(23,-28,29,-20,light,.6);l(19,-25,27,-25,light,.9);l(23,-31,23,-34,light,.6);l(23,-27,31,-6,light,.5);
 const flag=west?'#aab9bf':'#9f6553';p([[23,-29],[31,-27],[28,-24],[23,-25]],flag);
 // Two small sentries give the tent a human scale.
 for(const [x,y]of [[-21,14],[7,21]]){e(x+.6,y+5,2.6,1.3,'#0d241a55');r(x-1.5,y+1,1.2,4,ink);r(x+.4,y+1,1.2,4,ink);r(x-2,y-4,4,6,shade);e(x,y-5.5,1.7,1.8,'#bba680');e(x-.2,y-6,2,1.3,cloth);l(x+2,y-3,x+3,y+3,ink,1);}
 ctx.restore();
}
