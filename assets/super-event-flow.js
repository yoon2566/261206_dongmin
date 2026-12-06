(function () {
    const selector = '#tnoCampaignNews,#tnoSuccessorNightEvent,#hangangNewsOverlay,#hangangEventOverlay,#guoRuguiEvent,#nightOfBridgesEvent,#fuldaTragedyEvent,#pragueWestResponse,#tnoFinaleEvent,.hangang-event-backdrop';
    let session = null;
    let prepared = false;
    let visible = false;
    let background = [];
    let generation = 0;
    let fadeStarted = 0;
    let deferred = [];

    function openEvents() {
        return [...document.querySelectorAll(selector)].filter(node =>
            !node.hidden && (node.tagName === 'DIALOG' ? node.open : getComputedStyle(node).display !== 'none'));
    }
    function paused() { return prepared || openEvents().length > 0; }

    function fade(source, target, done) {
        const start = performance.now();
        const volume = source.getVolume();
        const token = generation;
        function step(now) {
            if (token !== generation) return;
            const progress = Math.min(1, (now - start) / 260);
            try { source.setVolume(volume + (target - volume) * progress); } catch (_) { return; }
            if (progress < 1) setTimeout(() => step(performance.now()), 16);
            else done?.();
        }
        step(performance.now());
    }
    function sources() {
        const result = [];
        for (const audio of document.querySelectorAll('#localBattleAudio,#slovakArchiveAudio')) {
            if (audio.paused || audio.ended) continue;
            result.push({
                volume:audio.volume, getVolume:()=>audio.volume, setVolume:value=>{audio.volume=value;},
                pause:()=>audio.pause(), resume:()=>audio.play().catch(()=>{})
            });
        }
        const players = [natoBattlePlayer,sovietBattlePlayer,campaignBattlePlayer,slovakBattlePlayer,
            typeof chineseMusicPlayer === 'undefined' ? null : chineseMusicPlayer];
        for (const player of players) {
            try {
                if (player?.getPlayerState?.() !== 1) continue;
                result.push({
                    volume:player.getVolume(), getVolume:()=>player.getVolume(),
                    setVolume:value=>player.setVolume(value), pause:()=>player.pauseVideo(),
                    resume:()=>player.playVideo()
                });
            } catch (_) {}
        }
        return result;
    }
    function prepare() {
        if (prepared && session === gameSessionToken) return;
        generation++;
        prepared = true;
        session = gameSessionToken;
        fadeStarted = performance.now();
        background = sources();
        for (const source of background) fade(source, 0, () => source.pause());
    }
    function resume() {
        if (!prepared) return;
        const valid = session === gameSessionToken && !gameOver;
        generation++;
        prepared = false;
        for (const source of background) {
            try {
                if (valid) {
                    source.setVolume(0);
                    source.resume();
                    fade(source, source.volume);
                } else source.setVolume(source.volume);
            } catch (_) {}
        }
        background = [];
        const work = deferred;
        deferred = [];
        for (const task of work) {
            if (valid && task.session === gameSessionToken) task.run();
        }
    }
    function sync() {
        const open = openEvents().length > 0;
        if (open && !prepared) prepare();
        if (!open && visible) resume();
        visible = open;
    }
    window.superEventFlow = {
        paused, prepare,
        startMusic(start) {
            prepare();
            const token = generation;
            const remaining = background.length ? Math.max(0, 270 - (performance.now() - fadeStarted)) : 0;
            if (!remaining) { start(); return; }
            setTimeout(() => {
                if (token === generation && session === gameSessionToken && openEvents().length) start();
            }, remaining);
        },
        run(run, taskSession) {
            if (taskSession !== gameSessionToken) return;
            if (paused()) deferred.push({run,session:taskSession});
            else run();
        }
    };
    new MutationObserver(sync).observe(document.body, {
        subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','style']
    });
    const init = initCampaignGame;
    initCampaignGame = function (...args) {
        generation++;
        prepared = false;
        visible = false;
        background.forEach(source => { try { source.setVolume(source.volume); } catch (_) {} });
        background = [];
        deferred = [];
        return init(...args);
    };
    for (const name of ['endTurn','buyUnit','moveUnit','attackUnit']) {
        const original = window[name];
        if (typeof original !== 'function') continue;
        window[name] = function (...args) {
            if (paused()) return;
            return original.apply(this,args);
        };
    }
})();



