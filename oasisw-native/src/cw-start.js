/*
 * Cold War: Iron Front — last game script.
 *
 * All rule scripts are loaded at this point. This script connects them to the OasisW battlefield
 * view (cw-view.js): every repaint of the battlefield becomes a pass that updates the scene's
 * ground texture, the unit entities and the effect layer.
 */
(function () {
    'use strict';
    var V = window.CWView;
    if (!V || window.CW_ENABLED === false) return;

    // Every game script file counts itself when it has run to its end. If one is missing (a failed
    // download), the game is not complete: the loading layer of cw-boot.js then offers to load again
    // instead of showing a game that breaks later.
    var total = window.CW_TOTAL | 0, loaded = window.CW_LOADED | 0;
    var incomplete = total > 0 && loaded < total;
    if (incomplete) {
        window.CW_LOAD_FAILED = { loaded: loaded, total: total, canStart: false };
        console.error('[cw-native] only ' + loaded + ' of ' + total + ' game script files ran');
    }

    try {
        // Each unit painted on the battlefield becomes its own entity.
        var paintUnit = drawUnit;
        drawUnit = function (context, unit) {
            if (context === ctx && unit && V.capturing()) return V.captureUnit(unit, paintUnit, this);
            return paintUnit.apply(this, arguments);
        };

        // The selection marker is an entity animated by the engine instead of a repainted circle.
        var paintSelection = drawSelectedHighlight;
        drawSelectedHighlight = function (context) {
            if (context !== ctx || !V.capturing() || !V.attached) return paintSelection.apply(this, arguments);
            if (!selectedUnitId) return;
            var unit = getUnitById(selectedUnitId);
            if (!unit) return;
            var big = unit.type === 'airfield' && unit.footprint && unit.footprint.length === 4;
            V.setSelection({
                key: unit.id,
                cx: unit.x * CELL + (big ? CELL : CELL / 2),
                cy: unit.y * CELL + (big ? CELL : CELL / 2),
                r: big ? CELL * 0.9 : UNITS[unit.type].visSize + 5
            });
        };

        // Every battle (new, loaded or restarted) sets up its field here.
        var setUpField = configureBattlefieldSize;
        configureBattlefieldSize = function () {
            V.newBattle();
            return setUpField.apply(this, arguments);
        };

        var paintBattlefield = render;
        render = function () {
            V.beginPass();
            V.setSelection(null);
            try { return paintBattlefield.apply(this, arguments); }
            finally { V.endPass(); }
        };

        // The original repaints the battlefield 20 times a second while a unit is selected, only to make
        // the selection circle pulse. The circle is an entity now and pulses by itself, so a slow repaint
        // is enough; the quick one stays for what is still painted from the clock.
        if (typeof animateSelection === 'function' && typeof lastSelectionPaint === 'number') {
            var paintedFromClock = function (unit) { return unit.type === 'armory' && unit.hp > 0 && unit.demolitionCharge; };
            animateSelection = function () {
                var now = Date.now(), blast = now < (window.hangangBlastActiveUntil || 0);
                if (!document.hidden && !gameOver && (selectedUnitId || blast)) {
                    var gap = (blast || !V.attached || units.some(paintedFromClock)) ? 50 : 250;
                    if (now - lastSelectionPaint >= gap && (blast || !document.querySelector('dialog[open], .overlay.show'))) {
                        lastSelectionPaint = now;
                        render();
                    }
                }
                animFrame = requestAnimationFrame(animateSelection);
            };
        }

        // Sharing works with the game address only (see cw-boot.js: no single-file version in this build).
        if (typeof downloadStandaloneGame === 'function' && typeof setGameShareStatus === 'function') {
            downloadStandaloneGame = async function () {
                setGameShareStatus('이 판에서는 게임 주소 복사나 QR 코드를 이용하세요.', true);
                return false;
            };
            var say = setGameShareStatus;
            setGameShareStatus = function (text, isError) {
                return say.call(this, String(text).replace(' 또는 HTML 파일 저장', ''), isError);
            };
        }

        V.gameReady({
            cell: CELL,
            state: function () {
                return { gridW: GRID_WIDTH, gridH: GRID_HEIGHT, units: units, selectedUnitId: selectedUnitId, gameOver: gameOver, mode: gameMode, campaign: campaignId, mission: campaignMission };
            }
        });

        try { render(); } catch (e) { console.error('[cw-native] first battlefield pass failed', e); }
    } catch (e) {
        console.error('[cw-native] the game scripts could not be connected to the battlefield', e);
        if (!window.CW_LOAD_FAILED) window.CW_LOAD_FAILED = { loaded: loaded, total: total, canStart: false };
        return;
    }

    if (incomplete) { window.CW_LOAD_FAILED.canStart = true; return; }
    window.CW_GAME_READY = true;
    console.log('[cw-native] game scripts ready (' + ((window.CW_BUILD && window.CW_BUILD.scriptFiles) || []).length + ' files)');
})();
