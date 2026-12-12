(function () {
    const key = 'coldWar.sovietFinalMissionLossStreak.v1';
    let streak = 0;
    try { streak = Math.max(0, Number(localStorage.getItem(key)) || 0); } catch (_) {}
    let panel;
    const communistKey = 'coldWar.natoFinalMissionLossStreak.v2';
    let communistStreak = 0;
    try { communistStreak = Number(localStorage.getItem(communistKey)) || 0; } catch (_) {}
    let newsIndex = 0;
    const westernEditions = [
        ['soviet-civil-war-news.html', '소련 내전 진입'],
        ['nato-victory-news.html', 'NATO의 승리'],
        ['eastern-europe-news.html', '동유럽 자유화']
    ];
    const communistEditions = [
        ['east-german-unification-news.html', '동독 주도의 독일 통일'],
        ['western-europe-civil-war-news.html', '서유럽 공산 내전'],
        ['warsaw-pact-victory-news.html', '바르샤바 조약국의 승리']
    ];
    let editions = westernEditions;
    // The news pages are separate files. Where they are missing (single-file build), skip them instead of opening an empty dialog.
    let newsAvailable = false;
    try { fetch('soviet-civil-war-news.html', {method: 'HEAD'}).then(r => { newsAvailable = r.ok; }, () => {}); } catch (_) {}
    function show(communist = false) {
        if (!newsAvailable) return;
        editions = communist ? communistEditions : westernEditions;
        newsIndex = 0;
        panel?.remove();
        panel = document.createElement('dialog');
        panel.id = 'sovietCivilWarNews';
        panel.style.cssText = 'padding:0;border:0;background:#142424;width:min(560px,96vw);height:min(900px,94dvh);max-height:94dvh';
        const frame = document.createElement('iframe');
        frame.title = editions[0][1] + ' · 세계 뉴스';
        frame.src = editions[0][0] + '?event=1';
        frame.style.cssText = 'border:0;width:100%;height:100%;display:block';
        panel.append(frame);
        document.body.append(panel);
        panel.showModal();
    }
    window.addEventListener('message', event => {
        if (event.origin !== location.origin || event.source !== panel?.querySelector('iframe')?.contentWindow || event.data !== 'closeSovietNews') return;
        newsIndex++;
        if (newsIndex >= editions.length) { panel.close(); return; }
        const frame = panel.querySelector('iframe');
        frame.title = editions[newsIndex][1] + ' · 세계 뉴스';
        frame.src = editions[newsIndex][0] + '?event=1';
    });
    const check = checkVictory;
    checkVictory = function (...args) {
        const wasOver = gameOver;
        const result = check.apply(this, args);
        if (!wasOver && gameOver && gameMode === 'campaign' && campaignId === 'europe_total_war' && campaignMission === 5) {
            const alive = owner => units.some(u => u.owner === owner && u.type === 'hq' && u.hp > 0);
            const sovietOwner = campaignSide === 'people' ? 'player' : 'enemy';
            const natoOwner = sovietOwner === 'player' ? 'enemy' : 'player';
            communistStreak = alive(sovietOwner) && !alive(natoOwner) ? communistStreak + 1 : 0;
            const communistTrigger = communistStreak >= 2;
            if (communistTrigger) communistStreak = 0;
            try { localStorage.setItem(communistKey, String(communistStreak)); } catch (_) {}
            streak = !alive(sovietOwner) && alive(natoOwner) ? streak + 1 : 0;
            const trigger = streak >= 2;
            if (trigger) streak = 0;
            try { localStorage.setItem(key, String(streak)); } catch (_) {}
            if (trigger) show();
            else if (communistTrigger) show(true);
        }
        return result;
    };
    if (new URLSearchParams(location.search).has('eventReview')) window.showSovietCivilWarNews = show;
})();



