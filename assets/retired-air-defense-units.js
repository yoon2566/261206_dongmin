(function () {
    const retired = new Set(['aa_vehicle', 'nva_vintage_aa']);
    const roster = getCampaignRoster;
    getCampaignRoster = function (...args) { return roster.apply(this, args).filter(type => !retired.has(type)); };
    const available = isUnitTypeAvailableToFaction;
    isUnitTypeAvailableToFaction = function (type, ...args) { return !retired.has(type) && available.call(this, type, ...args); };
    const buy = buyUnit;
    buyUnit = function (type, ...args) { if (!retired.has(type)) return buy.call(this, type, ...args); };
    const spawn = spawnUnit;
    spawnUnit = function (type, ...args) { if (retired.has(type)) return null; return spawn.call(this, type, ...args); };
    for (const type of retired) document.querySelectorAll('[data-unit-type="' + type + '"]').forEach(node => node.remove());
    if (window.unitGalleryManifest) window.unitGalleryManifest = window.unitGalleryManifest.filter(item => !retired.has(item.type));
    const encyclopedia = isEncyclopediaFactionUnit;
    isEncyclopediaFactionUnit = function (type, ...args) { return !retired.has(type) && encyclopedia.call(this, type, ...args); };
})();
