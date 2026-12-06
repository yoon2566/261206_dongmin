(function () {
    let shownSession = null;
    let dialog;

    function show(speerWon) {
        dialog?.close();
        dialog?.remove();
        if (window.superEventFlow) window.superEventFlow.prepare(); else stopFactionMusic();
        stopVictoryMusic();
        dialog = document.createElement('dialog');
        dialog.id = 'tnoFinaleEvent';
        dialog.setAttribute('aria-labelledby', 'tnoFinaleTitle');
        dialog.innerHTML = '<article class="hangang-event-frame"><h2 id="tnoFinaleTitle" class="hangang-event-title"></h2><div class="hangang-event-photo"><img><blockquote class="hangang-event-quote"><span></span><cite></cite></blockquote></div><details class="tno-finale-music"></details><form method="dialog" class="hangang-event-actions"><button type="submit">계속</button></form></article>';
        dialog.querySelector('h2').textContent = speerWon ? '슈페어의 승리' : '독일의 존망';
        dialog.querySelector('button[type="submit"]').textContent = speerWon
            ? '제 4제국의 부활' : '제 2 바이마르 공화국이 되겠군';
        const image = dialog.querySelector('img');
        image.src = speerWon ? 'assets/tno-speer-victory.png' : 'assets/tno-germany-fate.png';
        image.alt = speerWon ? '사용자 제공 슈페어 승리 이벤트 사진' : '사용자 제공 마다가스카라 이벤트 사진';
        dialog.querySelector('blockquote span').innerHTML = speerWon
            ? '히틀러의 독재는<br>현대 기술 시대 최초의 독재였다.'
            : '상황이 굉장히 심각하다…<br>모든 곳에서 우리를 더 이상 따르지 않는 것 같다…<br>국가수상부는 돌더미 잔해가 되었다.';
        dialog.querySelector('cite').textContent = speerWon
            ? '— 알베르트 슈페어 · 뉘른베르크 최후진술 번역'
            : '— 마르틴 보어만, 그의 마지막 전보에서 · 제공 이미지 문구';
        {
            const music = speerWon ? window.tnoFinaleMusic : window.tnoMadagascarMusic;
            const song = speerWon ? '에리카 · Erika' : '우리는 아직 마다가스카라에 있다 · Wir lagen vor Madagaskar';
            const panel = dialog.querySelector('.tno-finale-music');
            const info = document.createElement('summary');
            info.textContent = '♪ ' + song;
            panel.appendChild(info);
            if (music.preview) {
                const audio = document.createElement('audio');
                audio.hidden = true;
                audio.style.display = 'none';
                audio.preload = 'auto';
                audio.src = music.preview;
                panel.appendChild(audio);
            }
            const player = document.createElement('iframe');
            player.title = song + ' · Spotify';
            player.src = 'https://open.spotify.com/embed/track/' + music.track;
            player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
            player.height = '152';
            panel.appendChild(player);
            const link = document.createElement('a');
            link.href = 'https://open.spotify.com/track/' + music.track;
            link.target = '_blank';
            link.rel = 'noopener';
            link.textContent = '전체 곡 · Spotify에서 열기';
            panel.appendChild(link);
        }
        dialog.addEventListener('close', () => {
            dialog.querySelector('audio')?.pause();
            dialog.querySelector('iframe')?.removeAttribute('src');
        }, {once:true});
        document.body.appendChild(dialog);
        dialog.showModal();
        const start = () => dialog.querySelector('audio')?.play().catch(() => {});
        if (window.superEventFlow) window.superEventFlow.startMusic(start);
        else start();
    }

    if (new URLSearchParams(location.search).has('eventReview')) window.showTnoFinaleReview = show;

    const check = checkVictory;
    checkVictory = function (...args) {
        const wasOver = gameOver;
        const result = check(...args);
        if (!wasOver && gameOver && gameMode === 'campaign' && campaignId === 'new_order' &&
            campaignMission === 5 && shownSession !== gameSessionToken) {
            shownSession = gameSessionToken;
            const reformOwner = campaignSide === 'nationalist' ? 'player' : 'enemy';
            const speerWon = units.some(unit => unit.hp > 0 && unit.type === 'hq' &&
                unit.owner === reformOwner && unit.newOrderObjective);
            show(speerWon);
        }
        return result;
    };
    const init = initCampaignGame;
    initCampaignGame = function (...args) {
        dialog?.close();
        return init(...args);
    };
})();
