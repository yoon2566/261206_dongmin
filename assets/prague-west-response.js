(function () {
    // 창을 닫지 않고 다른 임무·화면으로 넘어가면 남은 창이 턴 종료를 막으므로 먼저 치운다.
    const closeStale = () => document.getElementById('pragueWestResponse')?.remove();
    if (typeof resetToFactionSelect === 'function') {
        const reset = resetToFactionSelect;
        resetToFactionSelect = function (...args) { closeStale(); return reset(...args); };
    }
    const init = initCampaignGame;
    initCampaignGame = function (...args) {
        closeStale();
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
            <form class="hangang-event-actions" method="dialog"><button type="submit" autofocus></button></form>
            <details class="hangang-event-sources"><summary>사진과 기록 출처</summary>
                <a href="https://commons.wikimedia.org/wiki/File:1968_tank_ho%C5%99%C3%ADc%C3%AD_na_Vinohradsk%C3%A9.jpg" target="_blank" rel="noopener">프라하 비노흐라츠카 거리 · 1968년 8월 25일 · Pueblo</a> ·
                <a href="https://research.un.org/en/docs/sc/quick/meetings/1968" target="_blank" rel="noopener">유엔 안보리 기록</a> ·
                <a href="https://history.state.gov/historicaldocuments/frus1964-68v14/d289" target="_blank" rel="noopener">미국 외교 기록</a>
            </details>
        </article>`;
        const frame = dialog.querySelector('.hangang-event-frame');
        dialog.prepend(dialog.querySelector('#pragueWestTitle'));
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
        dialog.addEventListener('close', () => dialog.remove(), {once:true});
        return result;
    };
})();
