(function () {
    const track = '2nD7oywcHRgkCjSPDV2Dka';
    const apiUrl = 'https://open.spotify.com/embed/iframe-api/v1';
    let spotifyApi;
    let apiRequest;

    function loadSpotify() {
        spotifyApi ||= window.eventSpotifyApi || (typeof hangangSpotifyApi !== 'undefined' && hangangSpotifyApi) ||
            (typeof valleySpotifyApi !== 'undefined' && valleySpotifyApi);
        if (spotifyApi) return Promise.resolve(spotifyApi);
        if (apiRequest) return apiRequest;
        apiRequest = new Promise((resolve, reject) => {
            const previous = window.onSpotifyIframeApiReady;
            const ready = api => {
                window.clearTimeout(timeout);
                if (window.onSpotifyIframeApiReady === ready) window.onSpotifyIframeApiReady = previous;
                spotifyApi = api;
                resolve(api);
                if (typeof previous === 'function') previous(api);
            };
            const timeout = window.setTimeout(() => {
                if (window.onSpotifyIframeApiReady === ready) window.onSpotifyIframeApiReady = previous;
                reject(new Error('Spotify connection timed out'));
            }, 7000);
            window.onSpotifyIframeApiReady = ready;
            if (document.querySelector('script[src="' + apiUrl + '"]')) return;
            const script = document.createElement('script');
            script.src = apiUrl;
            script.async = true;
            script.addEventListener('error', () => {
                window.clearTimeout(timeout);
                if (window.onSpotifyIframeApiReady === ready) window.onSpotifyIframeApiReady = previous;
                script.remove();
                reject(new Error('Spotify API unavailable'));
            }, {once:true});
            document.head.appendChild(script);
        }).catch(error => {
            apiRequest = null;
            throw error;
        });
        return apiRequest;
    }

    function connectMusic(dialog) {
        const container = dialog.querySelector('.prague-spotify');
        const controls = dialog.querySelector('.prague-music-controls');
        const play = controls.querySelector('button');
        const status = dialog.querySelector('.prague-music-status');
        let controller;
        let ready = false;
        let closed = false;
        let fallbackActive = false;
        let playbackTimeout;
        const fallback = () => {
            if (closed || ready || fallbackActive) return;
            fallbackActive = true;
            controller?.destroy();
            controller = null;
            const iframe = document.createElement('iframe');
            iframe.title = '카렐 크릴 · 동생아, 문을 닫아라 · Spotify';
            iframe.src = 'https://open.spotify.com/embed/track/' + track;
            iframe.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
            iframe.width = '100%';
            iframe.height = '152';
            container.replaceChildren(iframe);
            status.textContent = '플레이어의 ▶ 버튼을 누르세요. 소리가 나지 않으면 아래 링크에서 들을 수 있습니다.';
        };
        const readyTimeout = window.setTimeout(fallback, 10000);
        play.addEventListener('click', () => {
            if (!controller || !ready) return;
            status.textContent = '재생 요청 중…';
            window.clearTimeout(playbackTimeout);
            playbackTimeout = window.setTimeout(() => {
                status.textContent = '재생이 시작되지 않았습니다. 플레이어의 ▶ 버튼이나 아래 링크를 이용하세요.';
            }, 3500);
            controller.play();
        });
        dialog.addEventListener('close', () => {
            closed = true;
            window.clearTimeout(readyTimeout);
            window.clearTimeout(playbackTimeout);
            controller?.destroy();
            dialog.remove();
        }, {once:true});
        loadSpotify().then(api => {
            if (closed || fallbackActive) return;
            api.createController(container.firstElementChild, {uri:'spotify:track:' + track, width:'100%', height:152}, player => {
                if (closed || fallbackActive) {
                    player.destroy();
                    return;
                }
                controller = player;
                player.addListener('ready', () => {
                    if (closed || fallbackActive) return;
                    ready = true;
                    window.clearTimeout(readyTimeout);
                    controls.hidden = false;
                    status.textContent = '재생 버튼을 눌러 방송 음악을 들을 수 있습니다.';
                    player.play();
                });
                player.addListener('playback_update', ({data}) => {
                    if (!data.isPaused && !data.isBuffering) {
                        window.clearTimeout(playbackTimeout);
                        status.textContent = '재생 중 · 카렐 크릴';
                    }
                });
            });
        }).catch(fallback);
    }
    const init = initCampaignGame;
    initCampaignGame = function (...args) {
        const sessionBefore = gameSessionToken;
        const result = init(...args);
        if (gameSessionToken === sessionBefore || gameMode !== 'campaign' ||
            campaignId !== 'slovak_spring' || campaignMission !== 5) return result;

        const dialog = document.createElement('dialog');
        dialog.id = 'pragueWestResponse';
        dialog.setAttribute('aria-labelledby', 'pragueWestTitle');
        dialog.innerHTML = `<article class="hangang-event-frame">
            <h2 id="pragueWestTitle" class="hangang-event-title">동생아, 문을 열어라</h2>
            <div class="hangang-event-photo"><img src="assets/prague-vinohradska-1968.jpg" width="1097" height="704" alt="1968년 8월 프라하 비노흐라츠카 거리에서 불타는 소련군 전차"></div>
            <p class="prague-side-text"></p>
            <details class="event-music-fold"><summary>♪ 동생아, 문을 닫아라 · Spotify</summary>
            <div class="prague-spotify"><div></div></div>
            <div class="prague-music-controls" hidden><button type="button">▶ Spotify 재생</button></div>
            <p class="prague-music-status" role="status">Spotify 연결 중…</p>
            <div class="prague-music-links">
                <a class="prague-track-link" href="https://open.spotify.com/track/${track}" target="_blank" rel="noopener noreferrer">Spotify에서 곡 열기</a>
                <a class="prague-track-link" href="https://www.youtube.com/watch?v=K3ItYNeDvpQ" target="_blank" rel="noopener noreferrer">YouTube에서 곡 열기</a>
            </div>
            </details>
            <form class="hangang-event-actions" method="dialog"><button type="submit" autofocus></button></form>
            <details class="hangang-event-sources"><summary>사진과 기록 출처</summary>
                <a href="https://commons.wikimedia.org/wiki/File:1968_tank_ho%C5%99%C3%ADc%C3%AD_na_Vinohradsk%C3%A9.jpg" target="_blank" rel="noopener">프라하 비노흐라츠카 거리 · 1968년 8월 25일 · Pueblo</a> ·
                <a href="https://research.un.org/en/docs/sc/quick/meetings/1968" target="_blank" rel="noopener">유엔 안보리 기록</a> ·
                <a href="https://history.state.gov/historicaldocuments/frus1964-68v14/d289" target="_blank" rel="noopener">미국 외교 기록</a>
            </details>
        </article>`;
        const frame = dialog.querySelector('.hangang-event-frame');
        dialog.prepend(dialog.querySelector('#pragueWestTitle'));
        frame.insertBefore(dialog.querySelector('form'), dialog.querySelector('.event-music-fold'));
        frame.insertBefore(dialog.querySelector('.hangang-event-sources'), dialog.querySelector('.event-music-fold'));
        const reformers = campaignSide === 'nationalist';
        if (reformers) {
            const quote = document.createElement('blockquote');
            quote.className = 'hangang-event-quote';
            quote.appendChild(document.createTextNode('“아무리 닭의 모가지를 배틀지라도 새벽이 온다는 것을 잊어서는 안 됩니다!”'));
            const author = document.createElement('cite');
            author.textContent = '— 김영삼, 당시 신민당 총재 · 1979년 의원직 제명 후';
            quote.appendChild(author);
            dialog.querySelector('.hangang-event-photo').appendChild(quote);
            dialog.querySelector('.prague-side-text').remove();
        } else {
            dialog.querySelector('.prague-side-text').textContent =
                '프라하 시내에 진입했다. 중앙방송국을 확보하고 통신을 통제하라.';
        }
        dialog.querySelector('button[type="submit"]').textContent = reformers
            ? '우리 힘으로 방송을 지킨다' : '작전을 계속한다';
        document.body.appendChild(dialog);
        dialog.showModal();
        if (window.superEventFlow) window.superEventFlow.startMusic(() => connectMusic(dialog));
        else connectMusic(dialog);
        return result;
    };
})();
