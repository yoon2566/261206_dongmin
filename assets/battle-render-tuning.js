// Static beta terrain is cached; overlays, units, explosions and objectives still render live.
(function(){
 const previous=drawTerrain;let canvasCache=null,cacheContext=null,lastKey='',lastMap=null,builds=0,hits=0;
 drawTerrain=function(context){
  if(!(gameMode==='campaign'&&['middle_east_1973','europe_total_war'].includes(campaignId))||map.length!==GRID_HEIGHT)return previous(context);
  const ratio=(typeof canvas!=='undefined'&&canvas.__pixelRatio)||1;const key=ratio+':'+campaignId+':'+campaignMission+':'+GRID_WIDTH+':'+GRID_HEIGHT+':'+CELL+':'+map.map(row=>row.map(t=>t.terrain).join(',')).join(';')+':'+!!map[12]?.[12]?.fuldaTragedy?.destroyed;
  if(!canvasCache){canvasCache=document.createElement('canvas');cacheContext=canvasCache.getContext('2d');}if(!cacheContext)return previous(context);
  if(lastMap!==map||key!==lastKey){canvasCache.width=Math.round(GRID_WIDTH*CELL*ratio);canvasCache.height=Math.round(GRID_HEIGHT*CELL*ratio);cacheContext.setTransform(ratio,0,0,ratio,0,0);cacheContext.clearRect(0,0,GRID_WIDTH*CELL,GRID_HEIGHT*CELL);previous(cacheContext);lastKey=key;lastMap=map;builds++;}else hits++;
  context.drawImage(canvasCache,0,0,GRID_WIDTH*CELL,GRID_HEIGHT*CELL);
 };
 window.battleRenderTuning={stats:()=>({terrainBuilds:builds,terrainCacheHits:hits}),invalidate:()=>{lastKey='';lastMap=null;}};
})();
