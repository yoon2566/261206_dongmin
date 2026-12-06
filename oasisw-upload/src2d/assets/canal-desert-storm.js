// The round counter also restores storm timing when a saved battle is loaded.
(function () {
    const firstRound = 4;
    const lastRound = 6;
    const inMission = () => gameMode === 'campaign' && campaignId === 'middle_east_1973' && campaignMission === 4;
    const active = () => inMission() && turnNum >= firstRound && turnNum <= lastRound;

    const hidden = isUnitHiddenFromObserver;
    isUnitHiddenFromObserver = function (unit, owner) {
        if (!active() || !unit || unit.owner === owner) return hidden(unit, owner);
        return !units.some(observer => observer.hp > 0 && observer.owner === owner && !observer.transportId &&
            Math.max(Math.abs(observer.x - unit.x), Math.abs(observer.y - unit.y)) <= 1);
    };

    const sweep = performReconSweep;
    performReconSweep = function (...args) {
        return active() ? false : sweep(...args);
    };

    const reveal = isReconRevealActive;
    isReconRevealActive = function (...args) {
        return !active() && reveal(...args);
    };

    const moveRange = getEffectiveMoveRange;
    getEffectiveMoveRange = function (unit) {
        const normal = moveRange(unit);
        return active() && normal > 0 ? Math.max(1, Math.floor(normal / 3)) : normal;
    };

    const terrain = drawTerrain;
    drawTerrain = function (context, ...args) {
        const result = terrain(context, ...args);
        if (!active()) return result;

        // Amber haze and low, broad dust bands leave the grid and allied units readable.
        context.save();
        const dust = context.createLinearGradient(0, 0, SIZE_WIDTH * .72, SIZE_HEIGHT);
        dust.addColorStop(0, '#47362985');
        dust.addColorStop(.42, '#b8804e75');
        dust.addColorStop(.76, '#dfad7190');
        dust.addColorStop(1, '#805b3866');
        context.fillStyle = dust;
        context.fillRect(0, 0, SIZE_WIDTH, SIZE_HEIGHT);
        context.fillStyle = '#f2c28b20';
        for (let band = 0; band < 5; band++) {
            const y = (band + .45) * SIZE_HEIGHT / 5;
            context.beginPath();
            context.moveTo(0, y);
            context.bezierCurveTo(SIZE_WIDTH * .32, y - CELL * 2, SIZE_WIDTH * .68, y + CELL, SIZE_WIDTH, y - CELL);
            context.lineTo(SIZE_WIDTH, y - CELL * .45);
            context.bezierCurveTo(SIZE_WIDTH * .68, y + CELL * 1.5, SIZE_WIDTH * .32, y - CELL * 1.25, 0, y + CELL * .5);
            context.closePath();
            context.fill();
        }
        context.restore();
        return result;
    };

    const status = document.createElement('p');
    status.className = 'desert-storm-status';
    status.hidden = true;
    document.querySelector('.command-status').after(status);

    const update = updateUI;
    updateUI = function (...args) {
        const result = update(...args);
        status.hidden = !inMission();
        if (inMission()) {
            status.textContent = active()
                ? `사막의 폭풍 · ${lastRound - turnNum + 1}라운드 남음 · 인접 1칸만 탐지 · 정찰 불가 · 이동력 ⅓ (최소 1)`
                : turnNum < firstRound ? `사막의 폭풍 예보 · ${firstRound}~${lastRound}라운드` : '사막의 폭풍 종료 · 시야와 이동력 회복';
        }
        if (active()) {
            const button = document.querySelector('#unitInfo button[onclick^="useReconSweep("]');
            if (button) {
                button.disabled = true;
                button.textContent = '사막의 폭풍 · 정찰 불가';
            }
        }
        return result;
    };
})();
