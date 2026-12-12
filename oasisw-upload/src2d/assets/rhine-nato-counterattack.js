// Europe mission 4: NATO air power against a Soviet armored defense.
(function () {
    const campaign = 'europe_total_war';
    const mission = 4;
    const mapId = `${campaign}_${mission}`;
    const active = () => isExtendedCampaign() && campaignId === campaign && campaignMission === mission;

    const deployments = {
        nationalist: [
            { type: 'f4_phantom', x: 10, y: 19 },
            { type: 'b52', x: 12, y: 20 },
            { type: 'cobra', x: 14, y: 19 },
        ],
        people: [
            { type: 'mbt', x: 8, y: 3, hp: 370 },
            { type: 'shilka', x: 11, y: 3, hp: 220 },
            { type: 'bm27', x: 14, y: 3, hp: 185 },
        ],
    };

    const terrain = Array.from({ length: 23 }, () => Array(23).fill(0));
    function fill(x1, y1, x2, y2, tile) {
        for (let y = y1; y <= y2; y++) terrain[y].fill(tile, x1, x2 + 1);
    }

    // Contiguous forests and ridges frame two road corridors and the river valley.
    fill(0, 3, 3, 8, 1);
    fill(2, 5, 5, 7, 1);
    fill(18, 2, 22, 7, 1);
    fill(17, 5, 20, 9, 2);
    fill(0, 13, 4, 17, 2);
    fill(18, 14, 22, 19, 1);
    fill(2, 18, 6, 22, 1);
    fill(8, 7, 11, 8, 2);
    fill(10, 13, 13, 15, 3);
    fill(11, 15, 15, 16, 3);
    fill(9, 1, 13, 4, 6);
    fill(7, 4, 9, 4, 7);
    fill(13, 4, 15, 4, 7);

    fill(6, 2, 17, 2, 8);
    fill(6, 2, 6, 18, 8);
    fill(16, 2, 16, 18, 8);
    fill(6, 17, 16, 17, 8);
    fill(9, 18, 13, 22, 8);
    fill(14, 18, 16, 20, 8);
    fill(0, 10, 22, 11, 4);
    for (const x of [6, 16]) fill(x, 10, x, 11, 5);

    MAPS[mapId] = { ...MAPS[mapId], data: terrain };

    const roster = getCampaignRoster;
    getCampaignRoster = function (side = campaignSide, selectedMission = campaignMission) {
        if (campaignId === campaign && selectedMission === mission && deployments[side]) {
            return deployments[side].map(unit => unit.type);
        }
        return roster(side, selectedMission);
    };

    const available = isUnitTypeAvailableToFaction;
    isUnitTypeAvailableToFaction = function (type, faction) {
        if (!active()) return available(type, faction);
        const side = faction === 'nato' ? 'nationalist' : 'people';
        return getCampaignRoster(side).includes(type);
    };

    const purchase = buyUnit;
    buyUnit = function (type, ...args) {
        if (active() && !getCampaignRoster().includes(type)) return;
        return purchase(type, ...args);
    };

    const setup = setupExtendedCampaignForces;
    setupExtendedCampaignForces = function (...args) {
        if (!active()) return setup(...args);
        selectedMap = mapId;
        const nato = rhineOwner('nationalist');
        const soviet = rhineOwner('people');
        gold = { [nato]: 650, [soviet]: 550 };
        spawnUnit('hq', nato, 11, 21, { hp: 650, maxHp: 650, purchaseCost: 0 });
        spawnUnit('hq', soviet, 11, 1, { hp: 650, maxHp: 650, purchaseCost: 0 });
        for (const [side, formation] of Object.entries(deployments)) {
            const facing = side === 'nationalist' ? 'up' : 'down';
            for (const { type, x, y, hp } of formation) {
                spawnUnit(type, rhineOwner(side), x, y, {
                    facing,
                    purchaseCost: 0,
                    ...(hp ? { hp, maxHp: hp } : {}),
                });
            }
        }
    };

    const strategies = getCampaignStrategies;
    getCampaignStrategies = function (owner = 'player') {
        const choices = strategies(owner);
        if (!active() || owner !== rhineOwner('nationalist')) return choices;
        return choices.map(skill => {
            if (skill.id === 'rhine_joint_fire') {
                return { ...skill, name: '집중 공습', image: 'assets/skill-nato-close-air-model.svg', imageSize: 'detailed', kind: 'extended_air', description: '현재 턴 공격 항공기 공격력 +20%' };
            }
            if (skill.id === 'rhine_field_repair') {
                return { ...skill, name: '공군 예비 예산', image: 'assets/skill-nato-airland-model.svg', imageSize: 'detailed', kind: 'funds', amount: 180, description: '항공기 증원 자금 180G 확보' };
            }
            return skill;
        });
    };

    const brief = rhineBrief;
    rhineBrief = function (selectedMission = selectedCampaignMission) {
        if (selectedMission !== mission) return brief(selectedMission);
        return 'NATO 공군이 24라운드 안에 소련 본부를 파괴하세요. 소련은 T-72·쉴카·우라간으로 본부를 방어합니다.';
    };

    const draw = drawTerrain;
    drawTerrain = function (ctx, ...args) {
        const result = draw(ctx, ...args);
        if (!active()) return result;

        // Runway markings are drawn over the apron while preserving road movement.
        ctx.save();
        ctx.strokeStyle = '#c8c9ac';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (const x of [9.2, 13.8]) {
            ctx.moveTo(x * CELL, 18.15 * CELL);
            ctx.lineTo(x * CELL, 22.85 * CELL);
        }
        ctx.stroke();
        ctx.fillStyle = '#dedbc3';
        for (const y of [18.45, 19.55, 20.65, 21.75, 22.5]) {
            ctx.fillRect(11.45 * CELL, y * CELL, .1 * CELL, .32 * CELL);
        }
        for (const x of [10, 10.3, 10.6, 12.3, 12.6, 12.9]) {
            ctx.fillRect(x * CELL, 22.65 * CELL, .15 * CELL, .19 * CELL);
        }
        ctx.restore();
        return result;
    };
})();
