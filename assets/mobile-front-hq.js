// 이동식 전선 본부: 라인·중동 캠페인의 본부(hq)만 한 턴에 한 칸 이동할 수 있다.
// 이동한 턴에는 생산과 보급 적재가 막힌다. 그 밖의 기본 이동력 0 유닛은 움직이지 못한다.
// 이 파일은 스크립트 목록의 맨 마지막에 불러온다.
(function(){
 const MOBILE_CAMPAIGNS=['europe_total_war','middle_east_1973'];
 function isMobileFrontHq(u){
  return !!u&&u.type==='hq'&&gameMode==='campaign'&&MOBILE_CAMPAIGNS.includes(campaignId);
 }
 function isFrontHqInTransit(u){
  return isMobileFrontHq(u)&&u.hp>0&&!!u.hasMoved&&u.frontHqMoveTurn===turnNum;
 }
 window.isMobileFrontHq=isMobileFrontHq;
 window.isFrontHqInTransit=isFrontHqInTransit;

 const reach=getReachableTiles;
 getReachableTiles=function(unit){
  if(unit&&UNITS[unit.type]?.move===0&&!isMobileFrontHq(unit))return [];
  if(!isMobileFrontHq(unit))return reach(unit);
  if(unit.hasMoved)return [];
  return reach(unit).filter(t=>!isBlockedForFrontHq(t.x,t.y));
 };
 // 본부는 다리 위(길을 막음)와 라인 점령 거점 칸(거점 판정을 흔듦)에는 올라가지 못한다.
 function isBlockedForFrontHq(x,y){
  if(map[y]?.[x]?.terrain===5)return true;
  try{
   if(campaignId==='europe_total_war'&&typeof rhineMission==='function'){
    const mission=rhineMission(),points=mission?.objective==='hold'?mission.points:null;
    if(Array.isArray(points)&&points.some(p=>(Array.isArray(p)?p[0]:p.x)===x&&(Array.isArray(p)?p[1]:p.y)===y))return true;
   }
  }catch(e){}
  return false;
 }
 window.isBlockedForFrontHq=isBlockedForFrontHq;

 const move=moveUnit;
 moveUnit=function(unit,x,y,...rest){
  const mobile=isMobileFrontHq(unit),fromX=unit?.x,fromY=unit?.y;
  const result=move(unit,x,y,...rest);
  if(mobile&&(unit.x!==fromX||unit.y!==fromY)){
   unit.frontHqMoveTurn=turnNum;
   addLog(getUnitDisplayName(unit.type,unit.owner)+' 이동: 이번 턴에는 생산과 보급 적재를 할 수 없습니다.','system');
   if(typeof updateUI==='function')updateUI();
  }
  return result;
 };

 const buy=buyUnit;
 buyUnit=function(type,...rest){
  if(turn==='player'&&units.some(u=>u.owner==='player'&&isFrontHqInTransit(u))){
   addLog('전선 본부가 이동 중이라 이번 턴에는 생산할 수 없습니다.','system');
   if(typeof updateUI==='function')updateUI();
   return;
  }
  return buy(type,...rest);
 };

 // 이동 중에는 지휘소 천막 대신 지휘 차량을 그린다.
 function drawFrontHqVehicle(ctx,cx,cy,size,u){
  const desert=campaignId==='middle_east_1973',west=getFactionKeyForOwner(u.owner)==='nato';
  const body=desert?(west?'#b3a67c':'#a8976a'):(west?'#6f7f63':'#76804f');
  const dark=desert?'#7c7350':'#465a44',lite=desert?'#dccfa4':'#aebd98',ink='#27352a';
  const s=size/24;
  ctx.save();ctx.translate(cx,cy);ctx.scale(s,s);ctx.lineJoin='round';
  ctx.fillStyle='#0000002e';ctx.beginPath();ctx.ellipse(1,3,15,19,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#2f332d';ctx.fillRect(-12.5,-15,4,30);ctx.fillRect(8.5,-15,4,30);
  ctx.fillStyle='#55584d';for(let i=-13;i<14;i+=4){ctx.fillRect(-12.5,i,4,1.2);ctx.fillRect(8.5,i,4,1.2);}
  ctx.fillStyle=body;ctx.strokeStyle=ink;ctx.lineWidth=1.3;
  ctx.beginPath();ctx.moveTo(-8,-17);ctx.lineTo(8,-17);ctx.lineTo(9.5,-11);ctx.lineTo(9.5,16);ctx.lineTo(-9.5,16);ctx.lineTo(-9.5,-11);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=dark;ctx.fillRect(-7,-15.5,14,3.4);
  ctx.fillStyle=lite;ctx.strokeStyle=ink;ctx.lineWidth=1;ctx.fillRect(-7,-6,14,19);ctx.strokeRect(-7,-6,14,19);
  ctx.fillStyle=dark;ctx.fillRect(-5,-3.5,10,5);ctx.fillRect(-5,4.5,10,5);
  ctx.fillStyle=ink;ctx.beginPath();ctx.arc(4.5,-9,1.6,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=ink;ctx.lineWidth=1;
  for(const [ax,ay,bx,by] of [[-6,12,-12,-20],[6,12,12,-21],[0,13,1,-23]]){ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();}
  ctx.fillStyle=west?'#2f4f8f':'#a53a30';ctx.fillRect(1,-23,5,3.2);
  ctx.restore();
 }
 if(typeof drawRestoredCampaignModel==='function'){
  const model=drawRestoredCampaignModel;
  drawRestoredCampaignModel=function(ctx,cx,cy,size,u){
   if(isFrontHqInTransit(u)){drawFrontHqVehicle(ctx,cx,cy,size,u);return true;}
   return model(ctx,cx,cy,size,u);
  };
 }
 // 본부가 이동한 턴에는 구매 버튼을 흐리게 잠근다(이 파일이 잠근 버튼만 다시 푼다).
 if(typeof updateUI==='function'){
  const baseUpdateUI=updateUI;
  updateUI=function(...args){
   const result=baseUpdateUI(...args);
   try{
    const lock=turn==='player'&&units.some(u=>u.owner==='player'&&isFrontHqInTransit(u));
    for(const b of document.querySelectorAll('.buy-btn')){
     if(lock){if(!b.disabled){b.disabled=true;b.dataset.frontHqLock='1';b.title='전선 본부 이동 중: 이번 턴 생산 불가';}}
     else if(b.dataset.frontHqLock){b.disabled=false;delete b.dataset.frontHqLock;b.title='';}
    }
   }catch(e){}
   return result;
  };
 }
 window.drawFrontHqVehicle=drawFrontHqVehicle;
})();
