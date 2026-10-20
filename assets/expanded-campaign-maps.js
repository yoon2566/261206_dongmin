// 원래 전장 좌표는 유지하며 동쪽 6열·남쪽 4행을 확장한다.
function getExpandedCampaignDimensions(id,mission){
 const wide=id==='new_order'?[3,4,5].includes(mission):id==='chinese_civil_war'?mission===5:mission===5;
 const tall=wide||(id==='chinese_civil_war'&&mission===4)||(id==='slovak_spring'&&[4,5].includes(mission));
 return {coreWidth:wide?15:10,coreHeight:tall?15:10,width:(wide?15:10)+6,height:(tall?15:10)+4};
}
function expandCampaignMapData(source,width,height,coreWidth,coreHeight){
 const core=Array.from({length:coreHeight},(_,y)=>Array.from({length:coreWidth},(_,x)=>source[y%source.length][x%source[y%source.length].length]));
 return Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>{
  if(y<coreHeight&&x<coreWidth)return core[y][x];
  if(y<coreHeight){
   const row=core[y],edge=row[coreWidth-1],water=row.filter(t=>t===4).length;
   if(edge===4||edge===5&&water>0||water>=coreWidth*.4)return 4;
   if(edge===8)return 8;
   if(y<3||y>=coreHeight-3)return (x+y)%5===0?1:0;
   if((x+y)%5===0)return 2;
   return (x*3+y)%4===0?1:0;
  }
  const column=core.map(row=>row[Math.min(x,coreWidth-1)]),edge=column[coreHeight-1];
  if(x<coreWidth&&(edge===4||edge===5&&column.some(t=>t===4)))return 4;
  if(x<coreWidth&&edge===8)return 8;
  return (x+y)%6===0?2:(x*2+y)%4===0?1:0;
 }));
}
function isExpandedCampaign(){return gameMode==='campaign'&&['chinese_civil_war','slovak_spring','new_order'].includes(campaignId);}
const expandedDeployment=configureCampaignDeploymentZones;
configureCampaignDeploymentZones=function(){
 expandedDeployment();if(!isExpandedCampaign())return;
 const dims=getExpandedCampaignDimensions(campaignId,campaignMission);
 for(const owner of ['player','enemy']){
  const zone=DEPLOY_ZONE[owner];
  // 旧 맵의 가장자리에 붙어 있던 배치 구역만 새 가장자리까지 늘린다.
  if(zone.x2===dims.coreWidth-1)zone.x2=GRID_WIDTH-1;
  if(zone.y2===dims.coreHeight-1)zone.y2=GRID_HEIGHT-1;
 }
};
const expandedCampaignUI=updateUI;
updateUI=function(){expandedCampaignUI();if(isExpandedCampaign())document.getElementById('modeDisplay').textContent+=' · 전장 '+GRID_WIDTH+'×'+GRID_HEIGHT;};
const expandedCampaignSelect=selectCampaignMission;
selectCampaignMission=function(mission,id=campaignId||'chinese_civil_war'){
 expandedCampaignSelect(mission,id);if(!['chinese_civil_war','slovak_spring','new_order'].includes(id))return;
 const dims=getExpandedCampaignDimensions(id,mission),status=document.getElementById('campaignStatus');
 status.textContent=status.textContent.replace(/\d+×\d+/g,dims.width+'×'+dims.height)+' · 확장 전장 '+dims.width+'×'+dims.height;
};
