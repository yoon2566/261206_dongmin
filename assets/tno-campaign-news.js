(function () {
    let dialog, timer;
    const editions = {
        3: ['last-food-ship-news.html', '마지막 식량선'],
        4: ['morita-guangdong-news.html', '모리타의 광둥, 번영을 나누다']
    };
    function show(edition) {
        dialog?.remove();
        dialog = document.createElement('dialog');
        dialog.id = 'tnoCampaignNews';
        dialog.setAttribute('aria-label', edition[1]);
        dialog.style.cssText = 'width:min(650px,96vw);height:94dvh;padding:0;border:1px solid #817d63;background:#172821';
        const frame = document.createElement('iframe');
        frame.title = edition[1];
        frame.src = edition[0] + '?campaignNews=1';
        frame.style.cssText = 'display:block;width:100%;height:100%;border:0';
        dialog.append(frame);
        document.body.append(dialog);
        dialog.showModal();
    }
    window.addEventListener('message', event => {
        if (event.origin === location.origin && event.source === dialog?.querySelector('iframe')?.contentWindow && event.data === 'closeTnoCampaignNews') dialog.close();
    });
    const init = initCampaignGame;
    initCampaignGame = function (...args) {
        clearTimeout(timer);
        dialog?.close();
        const result = init.apply(this, args);
        const edition = gameMode === 'campaign' && campaignId === 'new_order' && editions[campaignMission];
        const session = gameSessionToken;
        if (edition) timer = setTimeout(() => {
            if (session === gameSessionToken && !gameOver) show(edition);
        }, 0);
        return result;
    };
})();
