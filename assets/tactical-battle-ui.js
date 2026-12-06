(function () {
    const status = document.querySelector('.command-status');
    const supplyToggle = document.createElement('button');
    supplyToggle.type = 'button';
    supplyToggle.className = 'action-btn supply-map-toggle';
    supplyToggle.textContent = '보급 지도';
    supplyToggle.setAttribute('aria-pressed', 'false');
    status.appendChild(supplyToggle);
    let supplyMapSession = null;
    const supplyMapVisible = () => supplyMapSession === gameSessionToken;
    supplyToggle.onclick = () => {
        supplyMapSession = supplyMapVisible() ? null : gameSessionToken;
        refreshSupplyToggle();
        render();
    };

    function refreshSupplyToggle() {
        supplyToggle.hidden = !playerFaction || gameMode === 'multiplayer';
        supplyToggle.setAttribute('aria-pressed', String(supplyMapVisible()));
        supplyToggle.textContent = supplyMapVisible() ? '보급 지도 끄기' : '보급 지도';
    }
    refreshSupplyToggle();
    const objectives = document.createElement('section');
    objectives.className = 'info-box tactical-objectives';
    objectives.hidden = true;
    status.before(objectives);

    const preview = document.createElement('section');
    preview.className = 'info-box tactical-preview';
    preview.hidden = true;
    document.getElementById('unitInfo').after(preview);

    function attackPreview(attacker, defender) {
        let damage = getNormalAttackDamage(attacker, defender);
        if (gameMode === 'campaign' && campaignMission === 3 && defender.type === 'landlord') {
            if (defender.landlordEmergencyGuardTurn === turnNum) damage = 0;
            else if (!defender.landlordEmergencyGuardUsed && damage >= defender.hp) damage = Math.max(0, defender.hp - 1);
        }
        const terrain = getTerrainDefinition(map[defender.y][defender.x].terrain);
        const defense = attacker.ignoresDefense ? 0 : Math.max(0, getDefenseBonus(defender)
            - getAirLandDefenseReduction(attacker, defender) - getFortificationBreachReduction(attacker, defender));
        return { damage, remaining: Math.max(0, defender.hp - damage), terrain: terrain.name, defense };
    }

    const number = value => Number(value.toFixed(1)).toLocaleString('ko-KR');
    let hoveredTarget = null;
    function refreshPreview() {
        const attacker = getUnitById(selectedUnitId);
        const targets = !gameOver && turn === 'player' && !actionMode && attacker?.owner === 'player' && canUnitAttack(attacker)
            ? validAttacks.map(id => getUnitById(id)).filter(target => target?.hp > 0 && !isUnitHiddenFromObserver(target, 'player') && canAttackTarget(attacker, target))
            : [];
        const supply = attacker?.owner === 'player' ? window.battleProgression.supplyRoute(attacker) : null;
        preview.hidden = !targets.length && !supply;
        preview.replaceChildren();
        if (supply) {
            const note = document.createElement('p');
            note.className = supply.connected ? 'supply-connected' : 'supply-cut';
            note.textContent = supply.mobile ? '보급 상태 · 차량 지원 중' : supply.connected ? '보급 상태 · 연결' :
                supply.cut ? '보급 상태 · 단절' : '보급 단절 · 연결된 보급 출발점 없음';
            preview.appendChild(note);
        }
        if (!targets.length) return;
        const title = document.createElement('h3');
        title.textContent = '일반 공격 예상 피해';
        const list = document.createElement('ul');
        for (const target of targets) {
            const forecast = attackPreview(attacker, target);
            const row = document.createElement('li');
            row.dataset.previewTarget = target.id;
            row.classList.toggle('is-targeted', hoveredTarget === target.id);
            const name = document.createElement('strong');
            name.textContent = `${getUnitDisplayName(target.type, target.owner)} · 피해 ${number(forecast.damage)}`;
            const detail = document.createElement('span');
            detail.textContent = `${forecast.terrain} · ${attacker.ignoresDefense ? '방어 무시' : `적용 방어 ${number(forecast.defense)}`} · ` +
                (forecast.remaining ? `남는 체력 ${number(forecast.remaining)}/${target.maxHp}` : '격파 예상');
            row.append(name, detail);
            list.appendChild(row);
        }
        preview.append(title, list);
    }

    function markHovered(id) {
        if (id === hoveredTarget) return;
        hoveredTarget = id;
        for (const row of preview.querySelectorAll('[data-preview-target]')) {
            row.classList.toggle('is-targeted', Number(row.dataset.previewTarget) === id);
        }
    }

    canvas.addEventListener('pointermove', event => {
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor((event.clientX - rect.left) * canvas.width / rect.width / CELL);
        const y = Math.floor((event.clientY - rect.top) * canvas.height / rect.height / CELL);
        const target = inBounds(x, y) ? getUnitAt(x, y) : null;
        markHovered(target && isValidAttack(target.id) ? target.id : null);
    });
    canvas.addEventListener('pointerleave', () => markHovered(null));

    function objectiveRows() {
        const hq = owner => units.find(u => u.owner === owner && u.type === 'hq' && u.hp > 0);
        if (campaignId === 'europe_total_war') {
            if (campaignMission === 3) {
                const enemy = window.rhineMissionThreeTargets.progress('enemy');
                const ally = window.rhineMissionThreeTargets.progress('player');
                return [['적 본부 파괴', `${enemy.hq}/2`], ['적 임시 기지 파괴', `${enemy.camp}/2`],
                    ['아군 본부 · 임시 기지 생존', `${2 - ally.hq}/2 · ${2 - ally.camp}/2`]];
            }
            const mission = rhineMission();
            const attacker = rhineOwner(mission.attacker);
            const defense = attacker === 'player' ? 'enemy' : 'player';
            const rows = [[`${defense === 'player' ? '아군' : '적'} 방어 본부`, hq(defense)]];
            if (mission.objective === 'hold') {
                const controlled = mission.points.filter(point => rhinePointControlled(point, attacker)).length;
                rows.push(['공격 측 교두보 확보', `${controlled}/${mission.points.length}`],
                    ['연속 유지', `${hq(attacker)?.rhineHeld || 0}/${mission.hold} 라운드`]);
            }
            return rows;
        }
        if (campaignId === 'middle_east_1973') return [['아군 본부', hq('player')], ['적 본부', hq('enemy')]];
        if (campaignId === 'soviet_afghan') {
            const rows = [['소련군 기지', hq(afghanOwner('nationalist'))]];
            if (campaignMission === 1) rows.push(['진입 거점 연속 유지', `${afghanProgress.held}/2 라운드`]);
            else if (campaignMission === 2) rows.push(['계곡 거점 확보', `${countAfghanValleyObjectives()}/2 이상`], ['연속 유지', `${afghanExtendedProgress.held}/3 라운드`]);
            else rows.push([campaignMission === 5 ? '철수 완료 부대' : '통과한 보급 차량', `${afghanExtendedProgress.escaped}/${campaignMission === 5 ? 5 : 3}`]);
            return rows;
        }

        const nationalOwner = campaignSide === 'nationalist' ? 'player' : 'enemy';
        const alive = units.filter(u => u.hp > 0);
        switch (campaignId) {
        case 'korean_war': return [[campaignMission === 4 ? '평양 사령부' : '방어 목표', alive.find(u => u.koreanObjective)]];
        case 'vietnam_war': return [[getVietnamWarObjectiveName(), alive.find(u => u.owner === nationalOwner && u.vietnamObjective)]];
        case 'new_order': return [[getNewOrderObjectiveName(), alive.find(u => u.owner === nationalOwner && u.newOrderObjective)]];
        case 'slovak_spring': return [[getSlovakObjectiveName(), alive.find(u => u.type === getSlovakObjectiveType())]];
        case 'chinese_civil_war': {
            const type = ['', 'armory', 'hq', 'landlord', 'airfield', 'hq'][campaignMission];
            return [[UNITS[type]?.name || '임무 목표', alive.find(u => u.type === type && u.owner === nationalOwner)]];
        }
        default: return [];
        }
    }

    function refreshObjectives() {
        objectives.hidden = gameMode !== 'campaign' || !playerFaction || !campaignMission || !map.length;
        if (objectives.hidden) return;
        const limit = getCampaignTurnLimit();
        const title = document.createElement('h3');
        title.textContent = '임무 진행도';
        const list = document.createElement('dl');
        const rows = [['경과', `${campaignTurnsElapsed}/${limit} 라운드`], ...objectiveRows()];
        for (const [label, value] of rows) {
            const term = document.createElement('dt');
            term.textContent = label;
            const detail = document.createElement('dd');
            detail.textContent = typeof value === 'string' ? value : value ? `${number(value.hp)}/${value.maxHp} HP` : '파괴됨';
            list.append(term, detail);
        }
        objectives.replaceChildren(title, list);
    }

    const paintGrid = drawGrid;
    drawGrid = function (context, ...args) {
        const result = paintGrid(context, ...args);
        if (!supplyMapVisible()) return result;
        const unit = getUnitById(selectedUnitId);
        const supply = unit?.owner === 'player' ? window.battleProgression.supplyRoute(unit) : null;
        if (!supply || (!supply.path.length && !supply.cut)) return result;
        context.save();
        context.lineCap = 'round';
        const path = supply.path;
        if (path.length) {
            context.beginPath();
            for (const [index, tile] of path.entries()) {
                const x = (tile.x + .5) * CELL;
                const y = (tile.y + .5) * CELL;
                if (!index) context.moveTo(x, y);
                else context.lineTo(x, y);
            }
            context.strokeStyle = '#302a20';
            context.lineWidth = 3.5;
            context.stroke();
            context.strokeStyle = '#d9c598';
            context.lineWidth = 1.5;
            context.stroke();
        }
        if (supply.cut) {
            const x = (supply.cut.x + .5) * CELL;
            const y = (supply.cut.y + .5) * CELL;
            context.beginPath();
            context.moveTo(x - 6, y - 6);
            context.lineTo(x + 6, y + 6);
            context.moveTo(x + 6, y - 6);
            context.lineTo(x - 6, y + 6);
            context.strokeStyle = '#d9c598';
            context.lineWidth = 2;
            context.stroke();
        }
        context.restore();
        return result;
    };

    const update = updateUI;
    updateUI = function (...args) {
        const result = update(...args);
        refreshSupplyToggle();
        refreshObjectives();
        refreshPreview();
        return result;
    };

    const victory = checkVictory;
    checkVictory = function (...args) {
        const result = victory(...args);
        if (result && gameMode === 'campaign') refreshObjectives();
        return result;
    };
})();
