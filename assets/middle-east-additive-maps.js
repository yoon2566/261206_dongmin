// Original Middle East maps with additive scenery and connected approaches.
(function(){
 const changes={};
 for(let mission=1;mission<=5;mission++){
  const original=extendedMap('middle_east_1973',mission);
  if(mission===4){
   const revised=MAPS.middle_east_1973_4.data;
   const changed=revised.reduce((sum,row,y)=>sum+row.filter((tile,x)=>tile!==original[y][x]).length,0);
   changes[mission]={changed,total:529};
   continue;
  }
  const g=original.map(r=>r.slice());
  const add=(x,y,t)=>{if(g[y]?.[x]===0)g[y][x]=t;};
  const road=(x1,y1,x2,y2)=>{for(let y=Math.min(y1,y2);y<=Math.max(y1,y2);y++)for(let x=Math.min(x1,x2);x<=Math.max(x1,x2);x++)if(g[y][x]!==4&&g[y][x]!==5)g[y][x]=8;};
  // Preserve all original water, bridges, starting zones and main routes.
  road(11,0,11,2);road(11,20,11,22);
  if(mission===1){for(const y of [10,12])for(const x of [3,4,6,7,8,14,15,16,18,19])add(x,y,2);for(const [x,y]of [[3,6],[4,6],[18,16],[19,16]])add(x,y,3);}
  if(mission===2){for(const [x,y]of [[7,7],[8,7],[7,8],[15,14],[15,15],[16,15]])add(x,y,2);for(const [x,y]of [[8,9],[9,9],[13,13],[14,13]])add(x,y,3);road(5,8,11,8);road(11,14,17,14);}
  if(mission===3){
   road(5,7,17,7);road(5,15,17,15);
   for(const [x,y]of [[9,8],[10,8],[12,14],[13,14]])add(x,y,3);
   // Three columns of rocky foothills and sparse scrub on either valley edge.
   for(let y=0;y<23;y++)for(const x of [0,1,2,20,21,22]){
    const inner=x===2||x===20;
    add(x,y,inner?(y%5===0?1:0):((y+x)%5===0?1:2));
   }
  }
  if(mission===5){for(const y of [8,11,14])road(5,y,17,y);road(8,8,8,14);road(14,8,14,14);for(const [x,y]of [[6,7],[7,7],[15,15],[16,15],[7,9],[15,13]])add(x,y,3);}
  let changed=0;for(let y=0;y<23;y++)for(let x=0;x<23;x++)if(g[y][x]!==original[y][x])changed++;
  changes[mission]={changed,total:529};MAPS['middle_east_1973_'+mission].data=g;
 }
 const previous=drawExtendedTerrainTile;drawExtendedTerrainTile=function(ctx,x,y,c,t,tiles){const row=Math.round(y/c);if(gameMode!=='campaign'||campaignId!=='middle_east_1973'||campaignMission!==1||t!==2||![10,12].includes(row))return previous(ctx,x,y,c,t,tiles);ctx.save();ctx.translate(x,y);ctx.scale(c/64,c/64);ctx.fillStyle='#b6a175';ctx.fillRect(0,0,64,64);ctx.fillStyle='#cfbe92';ctx.fillRect(0,13,64,25);ctx.fillStyle='#94835f';ctx.fillRect(0,row===10?42:5,64,10);ctx.strokeStyle='#e1cda0';ctx.lineWidth=.8;for(const yy of [18,27,35]){ctx.beginPath();ctx.moveTo(0,yy);ctx.bezierCurveTo(20,yy-2,44,yy+2,64,yy);ctx.stroke();}ctx.restore();};
 window.middleEastAdditiveMaps={changes};
})();
