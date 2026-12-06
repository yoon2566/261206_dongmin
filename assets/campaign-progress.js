// 캠페인 진행 기록
// 1) 임무를 성공하면 임무 버튼에 ✅ 표시를 남긴다 (브라우저에 저장).
// 2) "캠페인 초기화"는 지금 고른 캠페인의 기록만 지운다.
// 3) 캠페인 전투가 시작되면 화면을 아군 부대 쪽으로 옮긴다.
const CAMPAIGN_CLEARS_KEY='cold-war-campaign-clears';
const CAMPAIGN_NAMES={chinese_civil_war:'국공 내전',korean_war:'한국전쟁',vietnam_war:'베트남 전쟁',slovak_spring:'체코슬로바키아의 봄',middle_east_1973:'1973년 중동 전쟁',soviet_afghan:'소련–아프가니스탄 전쟁',new_order:'신질서',europe_total_war:'라인 강을 넘어라'};

function loadCampaignClears(){
 try{const v=JSON.parse(localStorage.getItem(CAMPAIGN_CLEARS_KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return {};}
}
function saveCampaignClears(clears){try{localStorage.setItem(CAMPAIGN_CLEARS_KEY,JSON.stringify(clears));}catch{}}
function isCampaignMissionCleared(id,mission){return (loadCampaignClears()[id]||[]).includes(Number(mission));}
function markCampaignMissionCleared(id,mission){
 mission=Number(mission);if(!CAMPAIGN_NAMES[id]||!(mission>=1&&mission<=5))return;
 const clears=loadCampaignClears(),list=clears[id]||[];
 if(!list.includes(mission)){list.push(mission);list.sort((a,b)=>a-b);clears[id]=list;saveCampaignClears(clears);}
 refreshCampaignClearMarks();
}
function refreshCampaignClearMarks(){
 const clears=loadCampaignClears();
 for(const el of document.querySelectorAll('.campaign-mission[data-campaign-id][data-campaign-mission]')){
  const done=(clears[el.dataset.campaignId]||[]).includes(Number(el.dataset.campaignMission));
  el.classList.toggle('campaign-cleared',done);
  let badge=el.querySelector('.campaign-clear-badge');
  if(done&&!badge){badge=document.createElement('span');badge.className='campaign-clear-badge';badge.textContent='✅';badge.title='임무 성공 기록';el.appendChild(badge);}
  if(!done&&badge)badge.remove();
 }
}

// 임무 결과 화면이 뜰 때 "성공"이면 기록한다. 캠페인마다 승패 판정 코드가 달라서, 결과 화면 문구로 판단한다.
new MutationObserver(()=>{
 const overlay=document.getElementById('victoryOverlay');
 if(!overlay.classList.contains('show')||gameMode!=='campaign'||!campaignId)return;
 const text=document.getElementById('victoryText').textContent||'';
 if(text.includes('성공')&&!text.includes('실패'))markCampaignMissionCleared(campaignId,campaignMission);
}).observe(document.getElementById('victoryOverlay'),{attributes:true,attributeFilter:['class']});

// 캠페인 목록이 열릴 때마다 ✅ 표시를 새로 그린다.
new MutationObserver(refreshCampaignClearMarks).observe(document.getElementById('campaignOverlay'),{attributes:true,attributeFilter:['class']});

// 초기화: 원래는 모든 화면에서 국공 내전 기록만 지웠다. 이제 지금 고른 캠페인의 기록을 지운다.
const originalResetCampaignProgress=resetCampaignProgress;
resetCampaignProgress=function(){
 const id=campaignId,status=document.getElementById('campaignStatus');
 if(!CAMPAIGN_NAMES[id]){if(status)status.textContent='초기화할 캠페인의 임무를 먼저 고르세요.';return;}
 const name=CAMPAIGN_NAMES[id];
 const extra=id==='chinese_civil_war'?'\n(국공 내전 임무 사이의 연계 보너스도 함께 초기화됩니다.)':'';
 if(!window.confirm(`「${name}」의 임무 성공 기록(✅)을 초기화하시겠습니까?${extra}\n다른 캠페인 기록은 그대로 남습니다.`))return;
 const clears=loadCampaignClears();delete clears[id];saveCampaignClears(clears);
 if(id==='chinese_civil_war'){
  // 기존 국공 내전 초기화는 자체 확인 창을 띄우므로, 이미 확인받은 뒤에는 건너뛴다.
  const realConfirm=window.confirm;window.confirm=()=>true;
  try{originalResetCampaignProgress();}finally{window.confirm=realConfirm;}
 }
 refreshCampaignClearMarks();
 if(status)status.textContent=`「${name}」 기록 초기화 완료`+(id==='chinese_civil_war'?' · 연계 보너스 초기화 · 제1임무부터 시작':'');
};

// 캠페인 전투 시작 시 아군 부대가 모인 곳을 화면 가운데로 옮긴다.
// 원래는 제4·5임무(배치 구역)와 베트남 제3임무만 화면을 옮겼다. 그 경우는 원래 방식을 그대로 쓴다.
const originalFocusCampaignPlayerDeployment=focusCampaignPlayerDeployment;
focusCampaignPlayerDeployment=function(behavior='auto'){
 const special=gameMode==='campaign'&&([4,5].includes(campaignMission)||(campaignId==='vietnam_war'&&campaignMission===3));
 if(special||gameMode!=='campaign')return originalFocusCampaignPlayerDeployment(behavior);
 const mine=units.filter(u=>u.owner==='player'&&u.hp>0&&!u.transportId);if(!mine.length)return;
 const field=mine.filter(u=>u.type!=='hq'),group=field.length?field:mine;
 const x=Math.round(group.reduce((s,u)=>s+u.x,0)/group.length),y=Math.round(group.reduce((s,u)=>s+u.y,0)/group.length);
 focusBattlefieldOnTile(x,y,behavior);
};

const campaignProgressStyle=document.createElement('style');
campaignProgressStyle.textContent=`.campaign-mission.campaign-cleared{position:relative;border-color:#7fbf6a!important;box-shadow:inset 0 0 0 1px rgba(127,191,106,.45)}
.campaign-clear-badge{position:absolute;top:-7px;right:-6px;font-size:13px;line-height:1;filter:drop-shadow(0 1px 1px rgba(0,0,0,.6));pointer-events:none}`;
document.head.appendChild(campaignProgressStyle);
refreshCampaignClearMarks();
