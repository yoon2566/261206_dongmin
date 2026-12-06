// Dedicated 15×15 layouts for headquarters battles.
const headquartersBattlefields = (() => {
    const size = 15;
    const empty = () => Array.from({length: size}, () => Array(size).fill(0));
    function fill(grid, x1, y1, x2, y2, tile) {
        for (let y = y1; y <= y2; y++) grid[y].fill(tile, x1, x2 + 1);
    }
    function paired(grid, x1, y1, x2, y2, tile) {
        fill(grid, x1, y1, x2, y2, tile);
        fill(grid, 14 - x2, 14 - y2, 14 - x1, 14 - y1, tile);
    }

    const fields = empty();
    paired(fields, 0, 4, 3, 6, 1);
    paired(fields, 9, 3, 12, 5, 2);
    paired(fields, 5, 5, 6, 6, 3);
    paired(fields, 1, 2, 7, 2, 8);
    paired(fields, 7, 2, 7, 7, 8);
    fill(fields, 3, 7, 11, 7, 8);

    const mountain = empty();
    paired(mountain, 0, 3, 3, 5, 1);
    paired(mountain, 8, 2, 12, 5, 2);
    paired(mountain, 0, 6, 14, 8, 2);
    for (const [left, right] of [[0, 2], [5, 6], [8, 9], [12, 14]]) {
        fill(mountain, left, 7, right, 7, 11);
    }
    for (const x of [3, 4, 7, 10, 11]) fill(mountain, x, 5, x, 9, 8);
    paired(mountain, 3, 5, 11, 5, 8);
    paired(mountain, 1, 2, 7, 2, 8);
    paired(mountain, 7, 2, 7, 5, 8);

    const village = empty();
    paired(village, 0, 4, 2, 6, 1);
    paired(village, 5, 4, 7, 6, 3);
    paired(village, 11, 4, 13, 5, 3);
    paired(village, 1, 2, 10, 2, 8);
    for (const x of [4, 10]) fill(village, x, 2, x, 12, 8);
    // Carry the bend around the middle capture point, with crossings on both flanks.
    const banks = [6, 6, 6, 6, 6, 5, 4, 5, 5, 6, 7, 7, 7, 7, 7];
    banks.forEach((y, x) => fill(village, x, y, x, y + 1, x === 4 || x === 10 ? 5 : 4));
    fill(village, 5, 7, 8, 7, 3);
    return {original: fields, mountain, river_village: village};
})();

(function () {
    const types = {
        nato: {id: 'river_m551', base: 'airborne_tank', name: 'M551 셰리든 수륙전차'},
        soviet: {id: 'river_pt76', base: 'light', name: 'PT-76 수륙전차'},
    };
    const ids = new Set(Object.values(types).map(t => t.id));
    for (const {id, base, name} of Object.values(types)) {
        UNITS[id] = {...UNITS[base], name, hp: 150, atk: 75, move: 4, range: 2, minRange: 1,
            description: '강변 마을 초기 배치 전용. 강을 이동 비용 1로 통과합니다.'};
    }

    window.headquartersRiverArmor = {
        deploy() {
            if (gameMode !== 'headquarters' || selectedMap !== 'river_village') return;
            for (const [owner, x, y, facing] of [['player', 3, 2, 'down'], ['enemy', 11, 12, 'up']]) {
                const {id} = types[getFactionKeyForOwner(owner)];
                spawnUnit(id, owner, x, y, {purchaseCost: 0, facing});
            }
            addLog('강변 마을: 양 진영에 수륙양용 전차 1개씩 배치했습니다. 강을 직접 건널 수 있습니다.', 'system');
        },
        canFord(unit) {
            return gameMode === 'headquarters' && selectedMap === 'river_village' && ids.has(unit.type);
        },
    };

    const available = isUnitTypeAvailableToFaction;
    isUnitTypeAvailableToFaction = function (type, ...args) {
        return !ids.has(type) && available(type, ...args);
    };
    unitModelRegistry.register('headquarters-river-armor', 790, function (context, x, y, size, unit) {
        if (!ids.has(unit.type)) return false;
        const facing = unit.id === -999 ? 'up' : unit.facing;
        if (unit.type === 'river_m551') drawAirborneTank(context, x, y, size, getUnitModelPalette(unit), facing);
        else drawPT76(context, x, y, size, facing);
        return true;
    });
})();
