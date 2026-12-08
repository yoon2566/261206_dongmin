// 본부전·방어전 공통 규칙: 공병 도로 건설, 교량 폭파·복구, 숲속 보병 은신.
// 캠페인과 온라인 대전, 첫 전투 튜토리얼에는 적용하지 않는다(기존 임무 규칙·동기화 보호).
// 새 상태는 기존 저장 대상에만 둔다: 지형 배열(map 칸의 terrain·demolishedBridge), 유닛 객체 필드.
(function () {
    const ROAD_COST = 15;
    const BRIDGE_BUILD_COST = 40;
    const DEMOLITION_COOLDOWN = 3;
    const ROAD_TERRAINS = new Set([0, 1, 2]); // 평야·숲·언덕
    const FOREST = 1;
    const FIELD_ENGINEER_TYPES = new Set(['engineer', 'formation_us_engineer', 'formation_nato_engineer', 'formation_warsaw_engineer']);

    function enabled() {
        if (!['headquarters', 'defense'].includes(gameMode)) return false;
        if (typeof isMultiplayerGame === 'function' && isMultiplayerGame()) return false;
        try { if (window.firstBattleTutorial?.isActive?.()) return false; } catch (_) {}
        return true;
    }
    const alive = u => !!u && u.hp > 0 && !u.transportId;
    const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

    function isFieldEngineer(unit) {
        if (!alive(unit)) return false;
        if (FIELD_ENGINEER_TYPES.has(unit.type)) return true;
        const def = UNITS[unit.type];
        return !!def && unit.category === 'infantry' && /공병/.test(def.name || '');
    }
    const fieldActive = unit => enabled() && isFieldEngineer(unit);
    const ready = unit => !gameOver && unit.owner === turn && !unit.hasMoved && (unit.attacksUsed || 0) === 0;
    const wreckAt = (x, y) => typeof getWreckAt === 'function' && !!getWreckAt(x, y);

    // ── 안전장치: 양 본부·배치 구역을 잇는 마지막 지상 통로가 되는 교량은 폭파할 수 없다.
    function keyPoints() {
        const points = units.filter(u => u.hp > 0 && u.type === 'hq').map(u => ({x: u.x, y: u.y}));
        for (const zone of [DEPLOY_ZONE.player, DEPLOY_ZONE.enemy]) {
            let found = null;
            for (let y = zone.y1; y <= zone.y2 && !found; y++)
                for (let x = zone.x1; x <= zone.x2 && !found; x++)
                    if (inBounds(x, y) && getTerrainDefinition(map[y][x].terrain).passable !== false) found = {x, y};
            if (found) points.push(found);
        }
        return points;
    }
    function componentCount(points) {
        const label = Array.from({length: GRID_HEIGHT}, () => Array(GRID_WIDTH).fill(-1));
        let next = 0;
        const passable = (x, y) => getTerrainDefinition(map[y][x].terrain).passable !== false;
        for (const p of points) {
            if (label[p.y][p.x] !== -1 || !passable(p.x, p.y)) continue;
            const queue = [p]; label[p.y][p.x] = next;
            while (queue.length) {
                const c = queue.shift();
                for (const [dx, dy] of MOVE_DIRS) {
                    const nx = c.x + dx, ny = c.y + dy;
                    if (inBounds(nx, ny) && label[ny][nx] === -1 && passable(nx, ny)) { label[ny][nx] = next; queue.push({x: nx, y: ny}); }
                }
            }
            next++;
        }
        return new Set(points.map(p => label[p.y][p.x])).size;
    }
    function isCrossingSafeToDemolish(x, y) {
        const points = keyPoints();
        if (points.length < 2) return true;
        const before = componentCount(points);
        const original = map[y][x].terrain;
        map[y][x].terrain = 4;
        let after;
        try { after = componentCount(points); } finally { map[y][x].terrain = original; }
        return after <= before;
    }

    // ── 교량 폭파·설치: 캠페인 함수(demolishCampaignBridge, constructPeopleBridge)를 그대로 쓰고 조건만 넓힌다.
    const baseIsBridgeEngineer = isCampaignBridgeEngineer;
    isCampaignBridgeEngineer = function (unit) { return baseIsBridgeEngineer(unit) || fieldActive(unit); };
    const baseIsPeopleBridgeEngineer = isPeopleBridgeEngineer;
    isPeopleBridgeEngineer = function (unit) { return baseIsPeopleBridgeEngineer(unit) || fieldActive(unit); };

    function adjacentBridges(unit) {
        return ADJ_DIRS.map(([dx, dy]) => ({x: unit.x + dx, y: unit.y + dy}))
            .filter(t => inBounds(t.x, t.y) && map[t.y][t.x].terrain === 5 && !getUnitAt(t.x, t.y) && !wreckAt(t.x, t.y));
    }
    const baseBridgeTargets = getCampaignBridgeTargets;
    getCampaignBridgeTargets = function (unit) {
        if (!fieldActive(unit) || baseIsBridgeEngineer(unit)) return baseBridgeTargets.apply(this, arguments);
        if (turnNum < (unit.fieldBridgeDemolitionReady || 0)) return [];
        return adjacentBridges(unit).filter(t => isCrossingSafeToDemolish(t.x, t.y));
    };
    const baseDemolish = demolishCampaignBridge;
    demolishCampaignBridge = function (unit, x, y, byAI = false) {
        if (!fieldActive(unit) || baseIsBridgeEngineer(unit)) return baseDemolish.apply(this, arguments);
        if (!getCampaignBridgeTargets(unit).some(t => t.x === x && t.y === y)) {
            addLog('이 교량은 지금 폭파할 수 없습니다. (재사용 대기 또는 마지막 남은 통로)', 'system');
            if (!byAI) clearSelection();
            return false;
        }
        unit.fieldBridgeDemolitionReady = turnNum + DEMOLITION_COOLDOWN;
        const ok = baseDemolish.call(this, unit, x, y, byAI);
        if (ok) map[y][x].demolishedBridge = true;
        else unit.fieldBridgeDemolitionReady = 0;
        render(); updateUI();
        return ok;
    };
    const baseAIDemolition = performAIBridgeDemolition;
    performAIBridgeDemolition = function (unit) {
        if (fieldActive(unit) && !baseIsBridgeEngineer(unit)) return false; // AI는 교량을 끊지 않는다.
        return baseAIDemolition.apply(this, arguments);
    };

    const basePeopleTargets = getPeopleBridgeConstructionTargets;
    getPeopleBridgeConstructionTargets = function (unit) {
        const list = basePeopleTargets.apply(this, arguments);
        if (!fieldActive(unit) || baseIsPeopleBridgeEngineer(unit)) return list;
        return list.filter(t => !wreckAt(t.x, t.y));
    };
    const baseStartBuild = startPeopleBridgeConstruction;
    startPeopleBridgeConstruction = function (unitId) {
        const unit = getUnitById(unitId);
        if (fieldActive(unit) && !baseIsPeopleBridgeEngineer(unit) && actionMode !== 'peopleBridgeConstruction' && gold[unit.owner] < BRIDGE_BUILD_COST) {
            addLog(`교량 설치에는 ${BRIDGE_BUILD_COST}G가 필요합니다.`, 'system');
            return;
        }
        return baseStartBuild.apply(this, arguments);
    };
    const baseBuild = constructPeopleBridge;
    constructPeopleBridge = function (unit, x, y, byAI = false) {
        if (!fieldActive(unit) || baseIsPeopleBridgeEngineer(unit)) return baseBuild.apply(this, arguments);
        if (gold[unit.owner] < BRIDGE_BUILD_COST || !getPeopleBridgeConstructionTargets(unit).some(t => t.x === x && t.y === y)) {
            if (!byAI) { addLog(`교량을 설치할 수 없습니다. (인접한 빈 강 칸 · ${BRIDGE_BUILD_COST}G 필요)`, 'system'); clearSelection(); }
            return false;
        }
        const repaired = !!map[y][x].demolishedBridge;
        const ok = baseBuild.call(this, unit, x, y, byAI);
        if (ok) {
            gold[unit.owner] -= BRIDGE_BUILD_COST;
            delete map[y][x].demolishedBridge;
            addLog(`${repaired ? '파괴된 교량 복구' : '새 교량 가설'} · 공병 작업비 ${BRIDGE_BUILD_COST}G`, unit.owner);
            render(); updateUI();
        }
        return ok;
    };

    // AI 공병: 끊긴 교량이 있으면 인접 시 복구, 6칸 안이면 그쪽으로 이동한다.
    function demolishedCells() {
        const cells = [];
        for (let y = 0; y < GRID_HEIGHT; y++)
            for (let x = 0; x < GRID_WIDTH; x++)
                if (map[y][x].demolishedBridge && map[y][x].terrain === 4) cells.push({x, y});
        return cells;
    }
    const baseAIBuild = performAIPeopleBridgeConstruction;
    performAIPeopleBridgeConstruction = function (unit) {
        if (!fieldActive(unit) || baseIsPeopleBridgeEngineer(unit)) return baseAIBuild.apply(this, arguments);
        if (unit.owner !== 'enemy' || unit.hasMoved || (unit.attacksUsed || 0) > 0 || gold.enemy < BRIDGE_BUILD_COST) return false;
        const broken = demolishedCells();
        if (!broken.length) return false;
        const target = getPeopleBridgeConstructionTargets(unit).find(t => broken.some(b => b.x === t.x && b.y === t.y));
        if (target) return constructPeopleBridge(unit, target.x, target.y, true);
        const near = p => Math.min(...broken.map(b => dist(p, b)));
        const here = near(unit);
        if (here > 6) return false;
        const tiles = getReachableTiles(unit).filter(p => near(p) < here).sort((a, b) => near(a) - near(b));
        if (!tiles.length) return false;
        const fromX = unit.x, fromY = unit.y;
        unit.x = tiles[0].x; unit.y = tiles[0].y;
        updateUnitFacingAfterMove(unit, fromX, fromY, unit.x, unit.y);
        unit.hasMoved = true;
        captureStrongpoints(unit);
        return true;
    };
    // 다른 AI 선행 처리(건물 층 이동 등)가 공병 행동을 먼저 써 버리지 않도록 가장 먼저 복구를 시도한다.
    const baseExecuteAI = executeAI;
    executeAI = function () {
        if (enabled() && turn === 'enemy' && !gameOver && demolishedCells().length) {
            for (const unit of getEnemyUnits().filter(u => isFieldEngineer(u))) {
                try { performAIPeopleBridgeConstruction(unit); } catch (_) {}
            }
        }
        return baseExecuteAI.apply(this, arguments);
    };

    // ── 도로 건설: 자기 칸 또는 인접 8칸의 평야·숲·언덕을 도로(지형 8)로 바꾼다.
    function getFieldRoadTargets(unit) {
        if (!fieldActive(unit)) return [];
        return [[0, 0], ...ADJ_DIRS].map(([dx, dy]) => ({x: unit.x + dx, y: unit.y + dy})).filter(t => {
            if (!inBounds(t.x, t.y) || !ROAD_TERRAINS.has(map[t.y][t.x].terrain)) return false;
            if (getTerrainDefinition(map[t.y][t.x].terrain).passable === false) return false;
            const occupant = getUnitAt(t.x, t.y);
            return !occupant || occupant.owner === unit.owner;
        });
    }
    function canBuildFieldRoad(unit) {
        return fieldActive(unit) && ready(unit) && gold[unit.owner] >= ROAD_COST && getFieldRoadTargets(unit).length > 0;
    }
    function startFieldRoadBuild(unitId) {
        const unit = getUnitById(unitId);
        if (!unit || unit.owner !== 'player' || turn !== 'player') return;
        if (actionMode === 'fieldRoadBuild') { clearSelection(); return; }
        if (!canBuildFieldRoad(unit)) {
            addLog(gold.player < ROAD_COST ? `도로 건설에는 ${ROAD_COST}G가 필요합니다.` : '주변에 도로를 놓을 평야·숲·언덕이 없습니다.', 'system');
            return;
        }
        selectedUnitId = unit.id;
        actionMode = 'fieldRoadBuild';
        validTrenchTiles = getFieldRoadTargets(unit);
        validMoves = []; validAttacks = [];
        addLog('도로를 놓을 칸을 선택하세요. (자기 칸 또는 주변 1칸 · 평야·숲·언덕)', 'system');
        render(); updateUI();
    }
    function buildFieldRoad(unit, x, y, byAI = false) {
        if (!canBuildFieldRoad(unit) || !getFieldRoadTargets(unit).some(t => t.x === x && t.y === y)) return false;
        const before = getTerrainDefinition(map[y][x].terrain).name;
        map[y][x].terrain = 8;
        gold[unit.owner] -= ROAD_COST;
        unit.hasMoved = true;
        consumeAttack(unit, true);
        addLog(`${unit.owner === 'enemy' ? '적 ' : ''}${getUnitDisplayName(unit.type, unit.owner)}이(가) (${x},${y}) ${before}에 도로를 건설했습니다! 이동 비용 1 · ${ROAD_COST}G`, unit.owner);
        if (!byAI) clearSelection(); else { render(); updateUI(); }
        return true;
    }
    window.startFieldRoadBuild = startFieldRoadBuild;
    window.fieldEngineerRules = {getFieldRoadTargets, buildFieldRoad, isCrossingSafeToDemolish, isFieldEngineer, enabled};

    canvas.addEventListener('click', event => {
        if (actionMode !== 'fieldRoadBuild') return;
        event.stopImmediatePropagation();
        if (gameOver || turn !== 'player') return;
        const rect = canvas.getBoundingClientRect();
        const gx = Math.floor((event.clientX - rect.left) * (canvas.width / rect.width) / CELL);
        const gy = Math.floor((event.clientY - rect.top) * (canvas.height / rect.height) / CELL);
        const unit = getUnitById(selectedUnitId);
        if (unit && validTrenchTiles.some(t => t.x === gx && t.y === gy)) buildFieldRoad(unit, gx, gy);
        else { addLog('도로 건설을 취소했습니다.', 'system'); clearSelection(); }
    }, true);

    // ── 숲속 은신: 숲 칸의 보병은 적이 1칸(정찰 부대는 2칸) 안에 와야 보인다. 공격하면 그 턴 노출.
    function isForestConcealed(unit) {
        return enabled() && alive(unit) && unit.category === 'infantry' && map[unit.y]?.[unit.x]?.terrain === FOREST &&
            !((unit.forestExposedUntil ?? -1) >= turnNum);
    }
    function forestDetected(unit, observerOwner) {
        if (isReconRevealActive(observerOwner)) return true;
        if ((unit.borderRevealUntil?.[observerOwner] ?? -1) >= turnNum) return true;
        return units.some(v => alive(v) && v.owner === observerOwner && dist(v, unit) <= (isReconUnit(v) ? 2 : 1));
    }
    const baseHidden = isUnitHiddenFromObserver;
    isUnitHiddenFromObserver = function (unit, observerOwner) {
        const hidden = baseHidden.apply(this, arguments);
        if (hidden || !unit || unit.owner === observerOwner || !isForestConcealed(unit)) return hidden;
        return !forestDetected(unit, observerOwner);
    };
    const baseAttack = attackUnit;
    attackUnit = function (attacker) {
        const used = attacker?.attacksUsed || 0;
        const result = baseAttack.apply(this, arguments);
        // 플레이어 공격은 같은 라운드의 적 턴까지, 적 공격은 다음 플레이어 턴까지 드러난다.
        if (enabled() && attacker && attacker.category === 'infantry' && (attacker.attacksUsed || 0) > used)
            attacker.forestExposedUntil = attacker.owner === 'player' ? turnNum : turnNum + 1;
        return result;
    };
    window.isForestConcealedUnit = isForestConcealed;

    // ── 안내: 유닛 설명, 전투 시작 로그, 선택 패널.
    const ENGINEER_NOTE = '본부전·방어전: 도로 건설·교량 폭파/복구';
    for (const type of Object.keys(UNITS)) {
        const def = UNITS[type];
        if (!def || def.category !== 'infantry' || !(FIELD_ENGINEER_TYPES.has(type) || /공병/.test(def.name || ''))) continue;
        if (['campaign_engineer', 'people_engineer', 'kp_engineer', 'vc_sapper', 'af_mj_engineer', 'af_mj_ambush_engineer'].includes(type)) continue;
        if (def.atkNote && !def.atkNote.includes('도로 건설')) def.atkNote += ' · ' + ENGINEER_NOTE;
        if (def.description && !def.description.includes('도로 건설')) def.description += ' · ' + ENGINEER_NOTE;
    }

    const baseInit = initGame;
    initGame = function () {
        const result = baseInit.apply(this, arguments);
        if (enabled()) {
            addLog(`공병 작전: 공병은 도로 건설(${ROAD_COST}G)·교량 폭파(${DEMOLITION_COOLDOWN}턴 재사용)·교량 설치/복구(${BRIDGE_BUILD_COST}G)를 할 수 있습니다. 본부 사이 마지막 남은 통로의 교량은 폭파되지 않습니다.`, 'system');
            addLog('숲속 은신: 숲 칸의 보병은 적이 1칸(정찰 부대 2칸) 안에 와야 보입니다. 공격하면 그 턴 노출되며, 정찰 탐지로 드러납니다. 양 진영 공통.', 'system');
        }
        return result;
    };

    const baseUpdate = updateUI;
    updateUI = function () {
        const result = baseUpdate.apply(this, arguments);
        try { decorateSelectedUnit(); } catch (_) {}
        return result;
    };
    function decorateSelectedUnit() {
        if (!enabled()) return;
        const unit = getUnitById(selectedUnitId);
        const info = document.getElementById('unitInfo');
        if (!unit || !info || unit.owner !== 'player') return;
        const panel = info.querySelector('.unit-quick-actions') || info;
        if (unit.category === 'infantry' && map[unit.y]?.[unit.x]?.terrain === FOREST) {
            const hint = document.createElement('div');
            hint.className = 'forest-stealth-hint';
            hint.style.cssText = 'font-size:11px;color:#9fd69a;margin-top:4px;';
            hint.textContent = isForestConcealed(unit) ? '숲속 은신 중 · 적 1칸(정찰 2칸) 밖에서는 보이지 않음 · 공격 시 노출' : '숲 칸 · 공격으로 이번 턴 노출됨';
            panel.appendChild(hint);
        }
        if (!isFieldEngineer(unit)) return;
        for (const button of info.querySelectorAll('button')) {
            const handler = button.getAttribute('onclick') || '';
            if (handler.startsWith('startCampaignBridgeDemolition(') && actionMode !== 'campaignBridgeDemolition') {
                const wait = Math.max(0, (unit.fieldBridgeDemolitionReady || 0) - turnNum);
                if (wait > 0) { button.textContent = `교량 폭파 재사용까지 ${wait}턴`; button.disabled = true; }
                else if (getCampaignBridgeTargets(unit).length === 0 && adjacentBridges(unit).length > 0) { button.textContent = '교량 폭파 불가 (마지막 남은 통로)'; button.disabled = true; }
                else button.textContent += ` · 재사용 ${DEMOLITION_COOLDOWN}턴`;
            }
            if (handler.startsWith('startPeopleBridgeConstruction(') && actionMode !== 'peopleBridgeConstruction') {
                button.textContent += ` · ${BRIDGE_BUILD_COST}G`;
                if (gold.player < BRIDGE_BUILD_COST) { button.textContent += ' (자금 부족)'; button.disabled = true; }
            }
        }
        const road = document.createElement('button');
        road.className = 'unit-action-btn' + (actionMode === 'fieldRoadBuild' ? ' active' : '');
        road.setAttribute('onclick', `startFieldRoadBuild(${unit.id})`);
        const count = getFieldRoadTargets(unit).length;
        road.textContent = actionMode === 'fieldRoadBuild' ? '도로 놓을 칸 선택 중… (취소)'
            : count === 0 ? '도로 건설 (주변에 대상 없음)'
            : gold.player < ROAD_COST ? `도로 건설 · ${ROAD_COST}G (자금 부족)`
            : `도로 건설 · ${ROAD_COST}G (${count}칸 가능)`;
        road.disabled = actionMode !== 'fieldRoadBuild' && !(canBuildFieldRoad(unit) && turn === 'player');
        panel.appendChild(road);
    }
})();
