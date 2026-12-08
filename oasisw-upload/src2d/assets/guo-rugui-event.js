(function () {
    let dialog;
    function showEvent() {
        if (!dialog) {
            dialog = document.createElement('dialog');
            dialog.id = 'guoRuguiEvent';
            dialog.setAttribute('aria-labelledby', 'guoRuguiTitle');
            dialog.innerHTML = `<article class="hangang-event-frame">
                <h2 id="guoRuguiTitle" class="hangang-event-title">궈루구이의 배신</h2>
                <div class="hangang-event-photo">
                    <img src="assets/guo-rugui-portrait.png" alt="군복 차림의 궈루구이">
                </div>
                <p class="guo-event-context">국민당군의 작전 정보를 공산당에 전달해 온 궈루구이. 1949년 12월, 그는 쓰촨성 이빈에서 제72군을 이끌고 국민당군에서 이탈했다.</p>
                <form method="dialog" class="hangang-event-actions">
                    <button type="submit" autofocus></button>
                </form>
                <details class="hangang-event-sources"><summary>사료 출처</summary>
                    <p>국공 내전 후반부의 사건을 캠페인 5번 임무에 삽입한 역사 연출입니다.</p>
                    <a href="https://jda.cq.gov.cn/web/article/1464361169940602880/web/content_1464361169940602880.html" target="_blank" rel="noopener">이빈시 기록관 자료</a>
                </details>
            </article>`;
            dialog.addEventListener('close', () => {
                updateUI();
            });
            document.body.appendChild(dialog);
        }
        if (!dialog.open) {
            dialog.querySelector('button').textContent = campaignSide === 'nationalist'
                ? '가능성이 없다'
                : '독재 정권에 분열이다';
            if (window.superEventFlow) window.superEventFlow.prepare(); else stopFactionMusic();
            dialog.showModal();
        }
    }

    if (new URLSearchParams(location.search).has('eventReview')) window.showGuoRuguiReview = showEvent;

    const reset = resetTurnState;
    resetTurnState = function (...args) {
        const result = reset(...args);
        if (gameMode !== 'campaign' || campaignId !== 'chinese_civil_war' || campaignMission !== 5 ||
            turn !== 'player' || turnNum < 4 || gameOver) return result;

        const headquarters = units.find(unit => unit.type === 'hq' && unit.hp > 0 && getCampaignSideForOwner(unit.owner) === 'nationalist');
        if (!headquarters || headquarters.guoRuguiEventSeen) return result;
        headquarters.guoRuguiEventSeen = true;
        showEvent();
        return result;
    };

    const end = endTurn;
    endTurn = function (...args) {
        if (!dialog?.open) return end(...args);
    };
})();
