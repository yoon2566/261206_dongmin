(function () {
    const aliases = {
        aux_hu_light: 'wp_hu_capital',
        aux_ddr_rifle: 'eu_ddr_rifle',
        aux_ro_mountain: 'wp_ro_guard',
        af_mj_ambush_engineer: 'af_mj_engineer'
    };
    const removed = type => type === 'af_mj_at_rifle' || Object.hasOwn(aliases, type);
    const canonical = type => aliases[type] || type;
    for (const type of ['aux_hu_light','aux_ddr_rifle','aux_ro_mountain']) delete AUXILIARY_UNITS[type];
    const available = isUnitTypeAvailableToFaction;
    isUnitTypeAvailableToFaction = function (type, faction) {
        if (removed(type)) return false;
        if (type === 'eu_ddr_rifle' && ['headquarters','defense','multiplayer'].includes(gameMode)) return faction === 'soviet';
        return available(type, faction);
    };
    const buy = buyUnit;
    buyUnit = function (type, ...args) { if (!removed(type)) return buy.call(this, type, ...args); };
    const roster = getCampaignRoster;
    getCampaignRoster = function (...args) { return [...new Set(roster.apply(this, args).filter(type => type !== 'af_mj_at_rifle').map(canonical))]; };
    const spawn = spawnUnit;
    spawnUnit = function (type, ...args) {
        if (type === 'af_mj_at_rifle') return null;
        return spawn.call(this, canonical(type), ...args);
    };
    for (const type of ['af_mj_at_rifle', ...Object.keys(aliases)]) document.querySelectorAll('[data-unit-type="' + type + '"]').forEach(node => node.remove());
    if (!document.querySelector('[data-unit-type="eu_ddr_rifle"]')) {
        const button = document.createElement('button');
        button.className = 'buy-btn'; button.dataset.unitType = 'eu_ddr_rifle'; button.style.display = 'none';
        button.innerHTML = '<span class="unit-name">동독 소총병 사단</span><span class="cost">' + UNITS.eu_ddr_rifle.cost + 'G</span>';
        button.onclick = () => buyUnit('eu_ddr_rifle');
        (warsawBuyPanel.querySelector('.buy-category[data-category="infantry"]') || warsawBuyPanel).append(button);
    }
    UNITS.wp_ro_guard.atkNote += ' · 언덕 방어 +10';
    const defense = getTileDefenseBonus;
    getTileDefenseBonus = function (unit, x, y) {
        const value = defense(unit, x, y);
        return value + (unit?.type === 'wp_ro_guard' && map[y]?.[x] && /언덕/.test(getTerrainDefinition(map[y][x].terrain).name) ? 10 : 0);
    };
    // The obstacle feature was preparation data, not a playable mechanic. Keep it
    // under the existing engineer instead of advertising a second unit.
    if (AFGHAN_PREPARED_UNITS.af_mj_ambush_engineer) {
        AFGHAN_PREPARED_UNITS.af_mj_engineer = {
            ...AFGHAN_PREPARED_UNITS.af_mj_ambush_engineer,
            name: UNITS.af_mj_engineer.name,
            status: 'merged-prepared',
            role: '기존 산악공병대의 향후 도로 장애물 기능 · 별도 유닛 추가 없음'
        };
        delete AFGHAN_PREPARED_UNITS.af_mj_ambush_engineer;
    }
    for (let i = COALITION_EXPANSION_CANDIDATES.length - 1; i >= 0; i--) if (removed(COALITION_EXPANSION_CANDIDATES[i].id)) COALITION_EXPANSION_CANDIDATES.splice(i, 1);
    if (window.unitGalleryManifest) window.unitGalleryManifest = window.unitGalleryManifest.filter(item => !removed(item.type));
    const encyclopedia = isEncyclopediaFactionUnit;
    isEncyclopediaFactionUnit = function (type, ...args) { return !removed(type) && encyclopedia.call(this, type, ...args); };
    organizePurchaseButtons();
})();
