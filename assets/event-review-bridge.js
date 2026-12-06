if (new URLSearchParams(location.search).has('eventReview')) {
    window.eventReview = {
        show(id, side) {
            document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
            if (typeof closeNanjingBetrayalEvent === 'function') closeNanjingBetrayalEvent(true);
            const hangang = document.getElementById('hangangEventOverlay');
            if (hangang) { hangang.hidden = true; hangang.style.display = 'none'; }
            stopFactionMusic();
            stopVictoryMusic();
            gameMode = 'campaign';
            campaignSide = side;
            playerFaction = side === 'nationalist' ? 'nato' : 'soviet';
            campaignId = ({hangang:'korean_war',guo:'chinese_civil_war',prague:'slovak_spring',
                valley:'middle_east_1973',fulda:'europe_total_war',nanjing:'new_order',
                speer:'new_order',germany:'new_order'})[id];
            campaignMission = ({hangang:2,guo:5,prague:5,valley:3,fulda:1,nanjing:3,speer:5,germany:5})[id];
            initCampaignGame();
            if (id === 'guo') window.showGuoRuguiReview();
            if (id === 'fulda') window.fuldaTragedy.open();
            if (id === 'valley') openNightOfBridgesEvent();
            if (id === 'nanjing') showNanjingBetrayalNotice('베타 이벤트 확인');
            if (id === 'speer' || id === 'germany') window.showTnoFinaleReview(id === 'speer');
            if (id === 'hangang') {
                hangangEventStage = 'blast';
                hangang.style.display = '';
                showHangangSuperEvent();
            }
        },
        stop() {
            document.querySelectorAll('audio').forEach(audio => audio.pause());
            window.fuldaLacrimosa?.stop();
            if (typeof stopValleySpotify === 'function') stopValleySpotify();
            if (typeof stopHangangEventMusic === 'function') stopHangangEventMusic();
            if (typeof nanjingEventPlayer !== 'undefined') nanjingEventPlayer?.pause();
            // Clearing the Spotify frames also stops players without a controller.
            document.querySelectorAll('iframe[src*="open.spotify.com"]').forEach(frame => frame.removeAttribute('src'));
        }
    };
}
