(function () {
    const aliases = {aux_pl_2s1:'gvozdika', aux_pl_skot:'wp_pl_mech'};
    const obsolete = type => Object.hasOwn(aliases, type);
    for (const type of Object.keys(aliases)) delete AUXILIARY_UNITS[type];
    const available = isUnitTypeAvailableToFaction;
    isUnitTypeAvailableToFaction = function (type, ...args) { return !obsolete(type) && available.call(this, type, ...args); };
    const buy = buyUnit;
    buyUnit = function (type, ...args) { if (!obsolete(type)) return buy.call(this, type, ...args); };
    const roster = getCampaignRoster;
    getCampaignRoster = function (...args) { return [...new Set(roster.apply(this, args).map(type => aliases[type] || type))]; };
    const spawn = spawnUnit;
    spawnUnit = function (type, ...args) { return spawn.call(this, aliases[type] || type, ...args); };
    for (const type of Object.keys(aliases)) document.querySelectorAll('[data-unit-type="' + type + '"]').forEach(node => node.remove());
    for (let i=COALITION_EXPANSION_CANDIDATES.length-1;i>=0;i--) if (obsolete(COALITION_EXPANSION_CANDIDATES[i].id)) COALITION_EXPANSION_CANDIDATES.splice(i,1);
    if (window.unitGalleryManifest) window.unitGalleryManifest = window.unitGalleryManifest.filter(item => !obsolete(item.type));
    const encyclopedia = isEncyclopediaFactionUnit;
    isEncyclopediaFactionUnit = function (type, ...args) { return !obsolete(type) && encyclopedia.call(this, type, ...args); };
    // Keep the shared transport identity so embarkation, AI and save data still work.
    // Its generic purchase identity is replaced by the faction's named carrier.
    UNITS.apc.name = '병력수송장갑차';
    FACTION_UNIT_NAMES.nato.apc = 'M113 병력수송장갑차';
    FACTION_UNIT_NAMES.soviet.apc = 'BTR-80 병력수송장갑차';
    UNITS.apc.description = '진영별 M113·BTR-80 병력수송장갑차 · 보병·포병 3개 수송';
    organizePurchaseButtons();
})();
