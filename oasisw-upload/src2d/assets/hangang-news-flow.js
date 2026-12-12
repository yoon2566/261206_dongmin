(function () {
    let news, timer;
    // The news page is a separate file. Where it is missing (single-file build), skip it instead of leaving a dead overlay.
    let newsAvailable = false;
    try { fetch('hangang-bridge-news.html', {method: 'HEAD'}).then(r => { newsAvailable = r.ok; }, () => {}); } catch (_) {}
    const originalShow = showHangangSuperEvent;
    showHangangSuperEvent = function () {
        if (hangangEventStage !== 'blast' || gameOver || gameMode !== 'campaign' || campaignId !== 'korean_war' || campaignMission !== 2 || timer) return;
        if (!newsAvailable) return originalShow();
        news?.remove();
        news = document.createElement('div');
        news.id = 'hangangNewsOverlay';
        news.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#10201f;display:block';
        const frame = document.createElement('iframe');
        frame.title = '한강대교 폭파 뉴스';
        frame.src = 'hangang-bridge-news.html?event=1';
        frame.style.cssText = 'display:block;width:100%;height:100%;border:0';
        news.append(frame);
        document.body.append(news);
        const session = gameSessionToken;
        // Start the delay after the article loads, so it is visible for a full second.
        frame.addEventListener('load', () => {
            if (session !== gameSessionToken || !news?.isConnected) return;
            timer = setTimeout(() => {
                timer = null;
                if (session === gameSessionToken && news?.isConnected) originalShow();
            }, 1000);
        }, {once:true});
    };
    window.addEventListener('message', event => {
        if (event.origin !== location.origin || event.source !== news?.querySelector('iframe')?.contentWindow || event.data !== 'closeHangangNews' || hangangEventStage) return;
        news.remove();
        news = null;
        document.getElementById('btnEndTurn')?.focus();
    });
    const close = closeHangangEvent;
    closeHangangEvent = function (reset = false) {
        if (reset) {
            clearTimeout(timer); timer = null;
            news?.remove(); news = null;
        }
        return close(reset);
    };
})();
