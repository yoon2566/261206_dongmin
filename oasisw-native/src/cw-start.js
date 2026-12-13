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

    V.gameReady({
        cell: CELL,
        state: function () {
            return { gridW: GRID_WIDTH, gridH: GRID_HEIGHT, units: units, selectedUnitId: selectedUnitId, gameOver: gameOver, mode: gameMode, campaign: campaignId, mission: campaignMission };
        }
    });

    try { render(); } catch (e) { console.error('[cw-native] first battlefield pass failed', e); }
    window.CW_GAME_READY = true;
    console.log('[cw-native] game scripts ready (' + ((window.CW_BUILD && window.CW_BUILD.scriptFiles) || []).length + ' files)');
})();
