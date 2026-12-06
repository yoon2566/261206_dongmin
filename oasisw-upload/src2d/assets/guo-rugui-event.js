(function () {
    let dialog;
    let musicController;
    let musicApi;
    const track = '5rq5mLklAcqxTgm28TIwBq';

    function startMusic() {
        const attach = api => {
            if (!dialog.open) return;
            musicApi = api;
            const placeholder = document.createElement('div');
            dialog.querySelector('iframe').replaceWith(placeholder);
            api.createController(placeholder, {uri:'spotify:track:' + track,width:'100%',height:152}, controller => {
                musicController = controller;
                controller.addListener('ready', () => {
                    if (dialog.open) controller.play();
                    else controller.pause();
                });
            });
        };
        const api = musicApi || window.eventSpotifyApi || (typeof hangangSpotifyApi !== 'undefined' && hangangSpotifyApi) ||
            (typeof valleySpotifyApi !== 'undefined' && valleySpotifyApi);
        if (api) { attach(api); return; }
        const previous = window.onSpotifyIframeApiReady;
        window.onSpotifyIframeApiReady = api => {
            musicApi = api;
            if (typeof previous === 'function') previous(api);
            attach(api);
        };
        if (!document.querySelector('script[src="https://open.spotify.com/embed/iframe-api/v1"]')) {
            const script = document.createElement('script');
            script.src = 'https://open.spotify.com/embed/iframe-api/v1';
            script.async = true;
            document.head.appendChild(script);
        }
    }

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
                <details class="event-music-fold"><summary>♪ 의용군 행진곡 · Spotify</summary>
                <iframe title="의용군 행진곡 · 상하이 음악학원 합창단 · Spotify" width="100%" height="152" style="display:block;border:0;border-radius:8px" allow="autoplay; encrypted-media; fullscreen; picture-in-picture"></iframe>
                <p class="guo-event-context">의용군 행진곡 · 상하이 음악학원 합창단. Spotify 플레이어의 ▶ 버튼을 누르면 가창 버전이 재생됩니다.</p>
                </details>
                <details class="hangang-event-sources"><summary>사료와 음악 출처</summary>
                    <p>국공 내전 후반부의 사건을 캠페인 5번 임무에 삽입한 역사 연출입니다.</p>
                    <a href="https://jda.cq.gov.cn/web/article/1464361169940602880/web/content_1464361169940602880.html" target="_blank" rel="noopener">이빈시 기록관 자료</a> ·
                    <a href="https://open.spotify.com/track/${track}" target="_blank" rel="noopener">의용군 행진곡 · 합창 버전 · Spotify에서 열기</a>
                </details>
            </article>`;
            dialog.addEventListener('close', () => {
                musicController?.pause();
                dialog.querySelector('iframe').removeAttribute('src');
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
            dialog.querySelector('iframe').src = 'https://open.spotify.com/embed/track/' + track;
            if (window.superEventFlow) window.superEventFlow.startMusic(startMusic);
            else startMusic();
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
