// 신질서 입문 설명: 원작 세계관과 이 게임의 캠페인 구성을 구분한다.
let newOrderLoreShown=false,newOrderLoreFocus=null;
const newOrderLoreDialog=document.createElement('dialog');
newOrderLoreDialog.id='newOrderLoreDialog';newOrderLoreDialog.setAttribute('aria-labelledby','newOrderLoreTitle');
newOrderLoreDialog.innerHTML=`<article class="new-order-lore">
 <div class="new-order-lore-kicker">THE NEW ORDER · ALTERNATE HISTORY</div>
 <h2 id="newOrderLoreTitle">신질서 — 승전 뒤에도 끝나지 않은 전쟁</h2>
 <p class="new-order-lore-lead">만약 제2차 세계대전에서 독일과 일본이 승리했다면?</p>
 <p><strong>TNO(The New Order: Last Days of Europe)</strong>는 이 가정에서 출발하는 대체역사 세계관입니다. 1962년, 독일·일본·미국이 서로 경쟁하는 냉전 속에서 제국의 지배와 저항, 내부 권력 투쟁이 이어집니다.</p>
 <div class="new-order-lore-fronts">
  <section><span>01 · 02 · 05</span><h3>독일 내전</h3><p>이 게임에서는 독일의 후계 권력 투쟁을 내전으로 구성했습니다. 슈페어파 개혁군과 보어만파 진영이 사령부·철로·수도를 두고 싸웁니다. 괴링·SS 계열 병력도 보수 진영의 가상 편성으로 등장합니다.</p></section>
  <section><span>03 · 04</span><h3>중국·일본의 대아 대전</h3><p>일본의 대륙 지배에 맞서 중국군이 독립을 위한 공세에 나섭니다. 난징과 상하이에서 중국의 보병·노획 장비와 일본의 기갑·항공 전력이 맞붙습니다.</p></section>
 </div>
 <p class="new-order-lore-note">이 게임의 임무·진영 묶음·유닛은 TNO에서 영감을 받아 재구성한 가상 시나리오입니다. 원작의 모든 설정이나 실제 역사를 그대로 재현하지는 않습니다.</p>
 <a class="new-order-lore-source" href="https://steamcommunity.com/sharedfiles/filedetails/?id=2438003901" target="_blank" rel="noopener">원작 TNO 세계관 소개</a>
 <div class="new-order-lore-actions"><button type="button" id="newOrderLoreContinue">세계관 확인 · 임무 선택으로</button></div>
 </article>`;
document.body.appendChild(newOrderLoreDialog);
function showNewOrderLore(){
 if(newOrderLoreDialog.open)return;
 newOrderLoreShown=true;newOrderLoreFocus=document.activeElement;newOrderLoreDialog.showModal();document.getElementById('newOrderLoreContinue').focus();
}
function closeNewOrderLore(){newOrderLoreDialog.close();}
document.getElementById('newOrderLoreContinue').addEventListener('click',closeNewOrderLore);
newOrderLoreDialog.addEventListener('close',()=>{(newOrderLoreFocus&&newOrderLoreFocus!==document.body?newOrderLoreFocus:document.getElementById('campaignStartButton'))?.focus();});
const newOrderLoreSelectCampaign=selectCampaign;
selectCampaign=function(id){newOrderLoreSelectCampaign(id);if(id==='new_order')showNewOrderLore();};
const newOrderLoreSelectMission=selectCampaignMission;
selectCampaignMission=function(mission,id=campaignId||'chinese_civil_war'){
 newOrderLoreSelectMission(mission,id);if(id==='new_order'&&!newOrderLoreShown)showNewOrderLore();
};
const newOrderLoreCard=document.getElementById('newOrderCampaign');
newOrderLoreCard.setAttribute('role','button');newOrderLoreCard.setAttribute('tabindex','0');newOrderLoreCard.setAttribute('aria-label','신질서 캠페인·세계관 설명');
newOrderLoreCard.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();selectCampaign('new_order');}});
