(function () {
    const palettes = {
        korean_war: [['#788469','#b3bc9a','#4b604d'], ['#7c8580','#b8c3b1','#4e625d']],
        vietnam_war: [['#68805a','#a9b68c','#3e5d42'], ['#666e60','#a5ac97','#414f45']],
        slovak_spring: [['#82907a','#b7c4a7','#536958'], ['#777f59','#afb78d','#4c5c42']],
        new_order: [['#727d72','#aebbb1','#485952'], ['#85836a','#bbb69a','#555e49']],
        soviet_afghan: [['#8c825d','#c2b68d','#5e6046'], ['#8f795c','#c7b092','#635440']],
    };
    const roles = [
        [/medic|logistics/, 'supply'],
        [/engineer/, 'engineer'],
        [/sapper|saboteur/, 'sapper'],
        [/recon|guide/, 'scout'],
        [/sniper/, 'sniper'],
        [/bazooka|rpg|stinger|atgm|(?:^|_)at(?:_|$)/, 'antitank'],
        [/machinegun|elite|grenadiers/, 'machinegun'],
        [/mountain/, 'mountain'],
        [/trench|militia|guard/, 'defense'],
        [/marine|bluedragon|sailors/, 'marine'],
        [/assault|airborne|aircav|fallschirm|spetsnaz|raider|sturm/, 'assault'],
    ];
    const mounted = new Set(['kr_un_jeep', 'kp_motorcycle']);

    unitModelRegistry.register('campaign-infantry-shared-style', 800, function (ctx, x, y, size, unit) {
        const palette = palettes[campaignId];
        if (gameMode !== 'campaign' || !palette || unit.category !== 'infantry' || mounted.has(unit.type)) return false;
        // 베타판은 국공 내전 보병 모듈을 불러오지 않는다. 그때는 각 유닛의 원래 모델을 쓴다.
        if (typeof chineseInfantryProfile !== 'function' || typeof drawChineseCivilWarDetailedInfantry !== 'function') return false;

        const side = getCampaignSideForOwner(unit.owner);
        const national = side === 'nationalist';
        const base = chineseInfantryProfile(unit.type, side, campaignMission);
        const role = roles.find(([pattern]) => pattern.test(unit.type))?.[1] || base.role;
        const winter = unit.type.startsWith('cp_');
        const [cloth, light, shade] = winter ? ['#85866f','#c3c6ad','#59604e'] : palette[national ? 0 : 1];
        const helmet = !winter && !['civilian','scout','sapper'].includes(role) &&
            !(campaignId === 'soviet_afghan' && !national) && !(campaignId === 'vietnam_war' && !national && role === 'rifle');
        const profile = {...base, role, cloth, light, shade, helmet,
            medic: unit.type.includes('medic'), insignia: national ? '#b0ad91' : '#a16c59'};
        return drawChineseCivilWarDetailedInfantry(ctx, x, y, size, unit, side, campaignMission, profile);
    });
})();
