(function () {
    let checkedSession = null;
    let pendingSession = null;
    let dialog;
    function show() {
        dialog?.remove();
        dialog = document.createElement('dialog');
        dialog.id = 'tnoSuccessorNightEvent';
        dialog.setAttribute('aria-label', '괴벨스의 귀환');
        dialog.style.cssText = 'width:min(1040px,96vw);height:94dvh;padding:0;border:1px solid #7c806b;background:#172320';
        const close = document.createElement('button');
        close.textContent = '닫기';
        close.style.cssText = 'position:absolute;right:12px;top:10px;z-index:1;padding:9px 16px;cursor:pointer;background:#344236;color:#eee;border:1px solid #899075';
        close.onclick = () => dialog.close();
        const frame = document.createElement('iframe');
        frame.title = '괴벨스의 귀환 · 후계자의 밤';
        frame.src = 'goebbels-return-news.html';
        frame.style.cssText = 'display:block;width:100%;height:100%;border:0';
        dialog.append(close, frame);
        document.body.append(dialog);
        dialog.showModal();
    }
    window.addEventListener('message', event => {
        if (event.origin === location.origin && event.source === dialog?.querySelector('iframe')?.contentWindow && event.data === 'closeSuccessorNight') dialog.close();
    });
    function check() {
        if (gameMode !== 'campaign' || campaignId !== 'new_order' || campaignMission !== 5 || turnNum !== 5 || turn !== 'player' || gameOver || checkedSession === gameSessionToken) return;
        checkedSession = gameSessionToken;
        if (Math.random() < 0.1) pendingSession = gameSessionToken;
    }
    function openPending() {
        if (pendingSession !== gameSessionToken || gameOver || window.superEventFlow?.paused()) return;
        pendingSession = null;
        show();
    }
    const update = updateUI;
    updateUI = function (...args) {
        const result = update.apply(this, args);
        check();
        queueMicrotask(openPending);
        return result;
    };
    const init = initCampaignGame;
    initCampaignGame = function (...args) {
        pendingSession = null;
        dialog?.close();
        return init.apply(this, args);
    };
})();

