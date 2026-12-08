// 손으로 그린 '원래' 혼합 지형. 범례: . 평야  T 숲  ^ 언덕  # 마을  + 도로
// 15×15: 중앙 교차로 마을, 북동 숲 능선과 촌락, 남서 언덕과 촌락, 서·남동 숲. 본부전·멀티 공용.
// 25×25: 방어전 전용. 중앙 장터 마을로 모이는 도로, 북동 대삼림, 남서 숲, 동쪽 낮은 능선.
const ORIGINAL_FIELD_LAYOUTS={
 15:[
  '.........TTT...',
  '..++.#...TTTT^.',
  '...+++....TT^^^',
  'T....++....#.^^',
  'TTT...+++..#.^.',
  'TTT.....+++#.^.',
  '.T.^..##+#.^^..',
  '..^^..#++++....',
  '....++++#.+..T.',
  '.++++..+..++.TT',
  '++^....+.T.+#..',
  '^^^.#+++...++..',
  '^^..#..^^T..+..',
  'TTT...^.TTT....',
  '.........TT....',
 ],
 25:[
  '.....TT..^^...+..TTTT....',
  '..+++TTT^^..^^+.TTTTTTT..',
  '....+##.#...^.+TTTTTTTTT.',
  '....++++.#....+.TTTTTT^^.',
  'T.....#+#....++#TTT.TT^^.',
  'TT...^.+++..#+...TT..T^..',
  'T..^^.^..+++.+........^^.',
  '....^^^^..T+.+....###.^..',
  '.....^^..TT+++..+++++#...',
  '^..#..^..TT++...+.^#+++++',
  '^^..#.....##+##.+^^^.##..',
  '.^^+++++..##+++++^^^^.TT.',
  '++++..#++++++##...^^^.TTT',
  '..#....^^.##+#.#...^^..TT',
  'TT....^^^...+.......^^...',
  'TTTT..^^^^.+++.TT....^.#.',
  'TTTTTT.....+.++TTT.......',
  '.TTTTT...+++..+.T#......^',
  'TTTTT...#+#...++++.....^^',
  'TTTT...#++....^^.+#...TT.',
  'TTT..^^.+##....^^+++.TTT.',
  'T....^^^+.......^..++++..',
  '...^..^^+..TTT..#..^TT...',
  '....^...+..TTTT.....^....',
  '........+................',
 ],
};
function buildOriginalFields(size){
 const legend={'.':0,T:1,'^':2,'#':3,'+':8},rows=ORIGINAL_FIELD_LAYOUTS[size]||ORIGINAL_FIELD_LAYOUTS[15];
 return rows.map(row=>[...row].map(ch=>legend[ch]));
}
MAPS.original.data=buildOriginalFields(15);
const originalFieldsInit=initGame;
initGame=function(){if(selectedMap==='original'&&['headquarters','defense','multiplayer'].includes(gameMode))MAPS.original.data=buildOriginalFields(gameMode==='defense'?DEFENSE_GRID_SIZE:HEADQUARTERS_GRID_SIZE);return originalFieldsInit();};

// 본부전(15×15)에서 initGame이 우선 사용하는 표. 각 맵 파일의 같은 손그림 배치를 가리킨다.
const headquartersBattlefields = {
    original: buildOriginalFields(15),
    mountain: buildMountainBattlefield(15),
    river_village: buildRiverVillageSkirmish(15),
};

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
