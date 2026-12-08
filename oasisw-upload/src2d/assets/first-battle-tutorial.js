// 첫 전투 튜토리얼: 실제 본부전(NATO · 원래 전장)에서 직접 해 보며 조작을 배운다.
// - 홈 화면 '튜토리얼' 버튼, 처음 방문자가 '바로 시작'을 누르면 한 번만 튜토리얼을 권한다.
// - 각 단계는 지도 칸이나 패널 버튼을 강조하고, 실제 행동(선택·이동·구매·공격·점령·턴 종료)을 감지해 넘어간다.
// - 튜토리얼 전투에서만: 첫 적 차례는 적이 기다리고, 공격 연습용 적 보병 1기가 나타난다.
// - 튜토리얼이 꺼져 있으면 executeAI 래퍼의 불리언 검사 하나 외에는 아무것도 실행하지 않는다.
(function () {
    'use strict';
    const STORE_KEY = 'cold-war-first-battle-tutorial';
    const SKILL_KEY = 'cold-war-skill-set-nato';
    const state = { active:false, session:null, step:0, timer:null, data:{}, revealedKey:null, lastText:'' };

    function readRecord() { try { return localStorage.getItem(STORE_KEY); } catch (_) { return null; } }
    function writeRecord(value) { try { localStorage.setItem(STORE_KEY, value); } catch (_) {} }
    function isTutorialBattle() { return state.active && state.session === gameSessionToken; }
    const unitName = u => (u ? getUnitDisplayName(u.type, u.owner) : '');
    // 받침에 맞춰 을/를 고르기 (한글이 아니면 숫자·영문 끝소리를 대략 따른다).
    function objectJosa(word) {
        const ch = String(word || '').trim().slice(-1), code = ch.charCodeAt(0);
        let batchim;
        if (code >= 0xac00 && code <= 0xd7a3) batchim = (code - 0xac00) % 28 !== 0;
        else if (/[0-9]/.test(ch)) batchim = '013678'.includes(ch);
        else batchim = /[lmnkptbLMNKPTB]/.test(ch);
        return word + (batchim ? '을' : '를');
    }
    const unitObj = u => objectJosa(unitName(u));
    const byId = id => (id ? units.find(u => u.id === id && u.hp > 0) : null);
    const firstPlayer = type => units.find(u => u.owner === 'player' && u.type === type && u.hp > 0);
    const sideLayout = () => {
        const canvasRect = document.getElementById('gameCanvas').getBoundingClientRect();
        const panel = document.querySelector('.side-panel');
        return panel && panel.getBoundingClientRect().left >= canvasRect.right - 4 ? '오른쪽' : '아래쪽';
    };

    // ── 적 첫 차례 대기: 튜토리얼 전투일 때만 ─────────────────────────
    const tutorialPrevAI = executeAI;
    executeAI = function (...args) {
        if (state.active && state.session === gameSessionToken) {
            addLog('튜토리얼: 적군이 이번 차례에는 진형을 정비하며 기다립니다.', 'enemy');
            return;
        }
        return tutorialPrevAI.apply(this, args);
    };

    // ── 스타일 ───────────────────────────────────────────────────
    const style = document.createElement('style');
    style.textContent = `
.ft-spot{position:fixed;z-index:9000;pointer-events:none;border:3px solid #f5e3a8;border-radius:8px;box-shadow:0 0 0 200vmax rgba(4,8,6,.58),0 0 18px 4px rgba(240,215,140,.85);animation:ftPulse 1.4s ease-in-out infinite}
.ft-spot.ft-dim-only{border:0;animation:none;box-shadow:0 0 0 200vmax rgba(4,8,6,.58)}
.ft-ring{position:fixed;z-index:9001;pointer-events:none;border:2px dashed #f0d78c;border-radius:8px;box-shadow:0 0 12px rgba(240,215,140,.6)}
@keyframes ftPulse{50%{box-shadow:0 0 0 200vmax rgba(4,8,6,.58),0 0 28px 8px rgba(240,215,140,1)}}
.ft-bubble{position:fixed;z-index:9002;box-sizing:border-box;width:min(370px,calc(100vw - 20px));padding:14px 16px 12px;color:#efe8cf;background:linear-gradient(180deg,#22352a,#16241c);border:1px solid #c9a24c;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.6);font:inherit;font-size:15px;line-height:1.6}
.ft-bubble .ft-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;font-size:12px;letter-spacing:.04em;color:#c9a24c;font-weight:700}
.ft-bubble h3{margin:0 0 6px;font-size:17px;color:#f5e3a8}
.ft-bubble p{margin:0}
.ft-bubble ul{margin:6px 0 0;padding-left:18px}
.ft-bubble li{margin:2px 0}
.ft-bubble .ft-hint{margin-top:6px;font-size:13px;color:#b7c7ad}
.ft-bubble .ft-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:10px}
.ft-btn{font:inherit;font-size:14px;font-weight:700;padding:7px 14px;border-radius:6px;cursor:pointer;border:1px solid #6e8763;background:#24372b;color:#e8e2c8}
.ft-btn:hover{filter:brightness(1.15)}
.ft-btn.ft-primary{color:#1d1a12;background:linear-gradient(180deg,#f0d78c,#c9a24c);border-color:#f5e3a8}
.ft-skip{font:inherit;font-size:12px;padding:3px 9px;border-radius:5px;cursor:pointer;border:1px solid #6e8763;background:transparent;color:#cfd8c3}
.ft-progress{height:4px;margin:2px 0 8px;background:#33493a;border-radius:2px;overflow:hidden}
.ft-progress i{display:block;height:100%;background:#c9a24c}
dialog.ft-dialog{margin:auto;max-width:min(440px,calc(100vw - 24px));padding:22px 22px 18px;color:#efe8cf;background:linear-gradient(180deg,#22352a,#16241c);border:1px solid #c9a24c;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.7);font:inherit;text-align:center}
dialog.ft-dialog::backdrop{background:rgba(4,8,6,.7)}
dialog.ft-dialog h2{margin:0 0 8px;color:#f5e3a8;font-size:22px}
dialog.ft-dialog p{margin:0 0 14px;line-height:1.7;font-size:15px}
dialog.ft-dialog .ft-actions{display:grid;gap:8px}
@media (max-width:700px){.ft-bubble{font-size:14px;padding:12px 13px 10px}.ft-bubble h3{font-size:16px}}
@media (prefers-reduced-motion:reduce){.ft-spot{animation:none}}`;
    document.head.appendChild(style);

    // ── 화면 요소 ─────────────────────────────────────────────────
    let spot = null, ring = null, bubble = null;
    function ensureLayer() {
        if (spot) return;
        spot = document.createElement('div'); spot.className = 'ft-spot'; spot.setAttribute('aria-hidden', 'true');
        ring = document.createElement('div'); ring.className = 'ft-ring'; ring.setAttribute('aria-hidden', 'true');
        bubble = document.createElement('div'); bubble.className = 'ft-bubble';
        bubble.setAttribute('role', 'dialog'); bubble.setAttribute('aria-live', 'polite'); bubble.setAttribute('aria-label', '튜토리얼 안내');
        document.body.append(spot, ring, bubble);
    }
    function removeLayer() { spot?.remove(); ring?.remove(); bubble?.remove(); spot = ring = bubble = null; }

    // 대상: {cell:[x,y]} 또는 {el:Element}
    function targetRect(t) {
        if (!t) return null;
        if (t.cell) {
            const canvasEl = document.getElementById('gameCanvas');
            const r = canvasEl.getBoundingClientRect();
            const sx = r.width / canvasEl.width, sy = r.height / canvasEl.height;
            return clipToScrollers(canvasEl, { left:r.left + t.cell[0] * CELL * sx, top:r.top + t.cell[1] * CELL * sy, width:CELL * sx, height:CELL * sy });
        }
        if (t.el && t.el.isConnected && t.el.offsetParent !== null) {
            const r = t.el.getBoundingClientRect();
            return clipToScrollers(t.el, { left:r.left, top:r.top, width:r.width, height:r.height });
        }
        return null;
    }
    function scrollers(el) {
        const list = [];
        for (let node = el.parentElement; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
            const cs = getComputedStyle(node);
            const sx = /(auto|scroll)/.test(cs.overflowX) && node.scrollWidth > node.clientWidth + 1;
            const sy = /(auto|scroll)/.test(cs.overflowY) && node.scrollHeight > node.clientHeight + 1;
            if (sx || sy) list.push(node);
        }
        return list;
    }
    function clipToScrollers(el, rect) {
        let l = rect.left, t = rect.top, r = rect.left + rect.width, b = rect.top + rect.height;
        for (const node of scrollers(el)) {
            const p = node.getBoundingClientRect();
            l = Math.max(l, p.left); t = Math.max(t, p.top);
            r = Math.min(r, p.left + node.clientWidth); b = Math.min(b, p.top + node.clientHeight);
        }
        if (r - l < 4 || b - t < 4) return null;
        return { left:l, top:t, width:r - l, height:b - t };
    }
    function rawRect(t) {
        if (t.cell) {
            const canvasEl = document.getElementById('gameCanvas');
            const r = canvasEl.getBoundingClientRect();
            const sx = r.width / canvasEl.width, sy = r.height / canvasEl.height;
            return { left:r.left + t.cell[0] * CELL * sx, top:r.top + t.cell[1] * CELL * sy, width:CELL * sx, height:CELL * sy };
        }
        return t.el.getBoundingClientRect();
    }
    // 강조 대상이 보이도록 안쪽 스크롤 영역부터 바깥(창)까지 맞춘다.
    function reveal(t, includeWindow) {
        if (!t) return;
        const el = t.cell ? document.getElementById('gameCanvas') : t.el;
        if (!el || !el.isConnected || el.offsetParent === null) return;
        for (const node of scrollers(el)) {
            const r = rawRect(t), p = node.getBoundingClientRect(), m = 30;
            const visW = node.clientWidth, visH = node.clientHeight;
            if (r.left < p.left + m || r.left + r.width > p.left + visW - m) node.scrollLeft += (r.left + r.width / 2) - (p.left + visW / 2);
            if (r.top < p.top + m || r.top + r.height > p.top + visH - m) node.scrollTop += (r.top + r.height / 2) - (p.top + visH / 2);
        }
        if (!includeWindow) return;
        const r = rawRect(t), vh = window.innerHeight, narrow = window.innerWidth <= 700;
        const top = narrow ? 70 : 40, bottom = narrow ? vh * 0.55 : vh - 40;
        if (r.top < top || r.top + r.height > bottom) {
            window.scrollBy({ top:(r.top + r.height / 2) - (narrow ? vh * 0.3 : vh * 0.45), left:0, behavior:'instant' });
        }
    }

    function placeBox(box, rect) {
        if (!rect) { box.style.display = 'none'; return; }
        box.style.display = 'block';
        const pad = 4;
        box.style.left = (rect.left - pad) + 'px'; box.style.top = (rect.top - pad) + 'px';
        box.style.width = (rect.width + pad * 2) + 'px'; box.style.height = (rect.height + pad * 2) + 'px';
    }
    function placeBubble(rect, isCell, avoid) {
        const vw = document.documentElement.clientWidth, vh = window.innerHeight;
        const w = bubble.offsetWidth, h = bubble.offsetHeight, edge = 10;
        // 지도 칸은 주변 칸(이동·공격 대상)을 가리지 않도록 조금 떨어뜨려 옆에 둔다.
        const gap = isCell && rect ? Math.max(14, rect.width * 1.5) : 14;
        let left, top;
        if (!rect) { left = (vw - w) / 2; top = Math.max(edge, (vh - h) / 2); }
        else if (vw <= 700) {
            // 휴대폰: 강조 대상의 반대편(위/아래)에 붙인다.
            left = (vw - w) / 2;
            const center = rect.top + rect.height / 2;
            top = center < vh / 2 ? vh - h - edge : edge;
            if (top < rect.top + rect.height && top + h > rect.top) top = rect.top > h + edge * 2 ? edge : vh - h - edge;
            const hits = (t, r) => r && t < r.top + r.height && t + h > r.top;
            const other = top === edge ? vh - h - edge : edge;
            if (hits(top, avoid) && !hits(other, avoid) && !hits(other, rect)) top = other;
        } else {
            const space = {
                below:vh - (rect.top + rect.height) - gap, above:rect.top - gap,
                left:rect.left - gap, right:vw - (rect.left + rect.width) - gap
            };
            const order = isCell ? ['right', 'left', 'below', 'above'] : ['left', 'below', 'above', 'right'];
            const spotFor = side => {
                if (side === 'below' || side === 'above') {
                    const l = rect.left + rect.width / 2 - w / 2;
                    return [l, side === 'below' ? rect.top + rect.height + gap : rect.top - gap - h];
                }
                return [side === 'left' ? rect.left - gap - w : rect.left + rect.width + gap, rect.top + rect.height / 2 - h / 2];
            };
            const clampPos = ([l, t]) => [Math.min(Math.max(edge, l), vw - w - edge), Math.min(Math.max(edge, t), vh - h - edge)];
            const overlaps = ([l, t], r) => r && l < r.left + r.width && l + w > r.left && t < r.top + r.height && t + h > r.top;
            const fits = s => (s === 'below' || s === 'above') ? space[s] >= h + edge : space[s] >= w + edge;
            // 보조 강조(점선)도 가리지 않는 자리를 먼저 찾는다.
            const side = order.find(s => fits(s) && !overlaps(clampPos(spotFor(s)), avoid)) || order.find(fits) || 'below';
            [left, top] = spotFor(side);
        }
        left = Math.min(Math.max(edge, left), vw - w - edge);
        top = Math.min(Math.max(edge, top), vh - h - edge);
        bubble.style.left = left + 'px'; bubble.style.top = top + 'px';
    }

    // ── 단계 정의 ────────────────────────────────────────────────
    const hint = text => `<p class="ft-hint">${text}</p>`;
    const STEPS = [
        {
            title:'우리 본부',
            target:() => { const hq = units.find(u => u.owner === 'player' && u.type === 'hq' && u.hp > 0); return hq && { cell:[hq.x, hq.y] }; },
            text:() => '<p>반짝이는 곳이 <b>우리 본부</b>예요. 본부가 부서지면 지게 되니 잘 지켜야 해요.</p>',
            next:true
        },
        {
            title:'적 본부',
            target:() => { const hq = units.find(u => u.owner === 'enemy' && u.type === 'hq' && u.hp > 0); return hq && { cell:[hq.x, hq.y] }; },
            text:() => {
                const hq = units.find(u => u.owner === 'enemy' && u.type === 'hq' && u.hp > 0);
                let fog = false;
                try { fog = !!hq && isUnitHiddenFromObserver(hq, 'player'); } catch (_) {}
                return '<p>지도 오른쪽 아래 끝(반짝이는 칸)에 <b>적 본부</b>가 있어요. 적 본부를 먼저 부수면 우리가 이겨요.</p>' +
                    (fog ? hint('지금은 전장의 안개에 가려 안 보여요. 우리 부대가 가까이 가면 보여요.') : '');
            },
            next:true
        },
        {
            title:'부대 고르기',
            enter:d => { const u = firstPlayer('light') || firstPlayer('medium') || firstPlayer('mbt'); d.mover = u?.id; d.from = u ? [u.x, u.y] : null; },
            target:d => { const u = byId(d.mover); return u && { cell:[u.x, u.y] }; },
            text:d => `<p>반짝이는 <b>${unitObj(byId(d.mover))}</b> 눌러 고르세요.</p>` + hint('고른 부대가 갈 수 있는 칸이 노랗게 표시돼요.'),
            done:d => { const u = byId(d.mover); return !u || selectedUnitId === u.id; }
        },
        {
            title:'이동하기',
            enter:d => { const u = byId(d.mover); if (!d.from && u) d.from = [u.x, u.y]; },
            target:d => {
                const u = byId(d.mover);
                if (!u || selectedUnitId !== u.id || !validMoves.length) return u && { cell:[u.x, u.y] };
                const best = validMoves.slice().sort((a, b) => (b.x + b.y) - (a.x + a.y))[Math.min(2, validMoves.length - 1)];
                return { cell:[best.x, best.y] };
            },
            text:d => {
                const u = byId(d.mover);
                if (u && selectedUnitId !== u.id) return `<p>먼저 <b>${unitObj(u)}</b> 다시 눌러 고르세요.</p>`;
                return '<p><b>노랗게 표시된 칸</b>을 누르면 그 칸으로 움직여요. 반짝이는 칸이나 다른 노란 칸을 눌러 보세요.</p>' + hint('부대마다 한 턴에 움직일 수 있는 거리가 정해져 있어요.');
            },
            done:d => { const u = byId(d.mover); return !u || !d.from || u.x !== d.from[0] || u.y !== d.from[1]; }
        },
        {
            title:'부대 사기',
            enter:d => {
                d.count = units.filter(u => u.owner === 'player' && u.category !== 'structure').length;
                document.getElementById('purchase-tab-infantry')?.click();
            },
            target:() => {
                const b = document.querySelector('#purchase-panel-infantry button.buy-btn[onclick="buyUnit(\'shock\')"]');
                return b && { el:b };
            },
            text:() => {
                const cost = typeof getUnitPurchaseCost === 'function' ? getUnitPurchaseCost('shock', 'player') : 68;
                return `<p>상점에서 <b>${getUnitDisplayName('shock', 'player')}</b>(${cost}G)을 눌러 보병을 사 보세요.</p>` +
                    hint('자금(G)으로 부대를 사면 우리 본부 근처 빈칸에 바로 배치돼요.');
            },
            done:d => units.filter(u => u.owner === 'player' && u.category !== 'structure').length > d.count
        },
        {
            title:'공격할 부대 고르기',
            enter:d => { spawnPracticeTarget(d); },
            target:d => { const u = byId(d.attacker); return u && { cell:[u.x, u.y] }; },
            ring:d => { const t = byId(d.target); return t && { cell:[t.x, t.y] }; },
            text:d => {
                const a = byId(d.attacker);
                if (!a) return '<p>공격 연습을 준비하지 못했어요. 다음으로 넘어가요.</p>';
                return `<p>새 보병이 본부 옆에 나왔어요. 그리고 <b>연습용 적 보병</b>이 나타났어요!</p><p>바로 옆의 <b>${unitObj(a)}</b> 눌러 고르세요.</p>`;
            },
            next:d => !byId(d.attacker) || !byId(d.target),
            done:d => { const a = byId(d.attacker); return a && selectedUnitId === a.id; }
        },
        {
            title:'공격하기',
            target:d => { const t = byId(d.target); return t && { cell:[t.x, t.y] }; },
            ring:() => { const p = document.querySelector('.tactical-preview'); return p && !p.hidden && { el:p }; },
            text:d => {
                const a = byId(d.attacker), t = byId(d.target);
                if (a && selectedUnitId !== a.id) return `<p>먼저 <b>${unitObj(a)}</b> 다시 눌러 고르세요.</p>`;
                let forecast = '';
                try { const dmg = Math.round(getNormalAttackDamage(a, t)); forecast = `피해 ${dmg}` + (dmg >= t.hp ? ' · 격파 예상' : ` · 남는 체력 ${Math.max(0, t.hp - dmg)}`); } catch (_) {}
                return `<p>적이 <b>사거리</b>(공격이 닿는 거리, 이 부대는 ${a?.range || 1}칸) 안에 있으면 <b>빨간 점선 원</b>이 그려져요. 그 적을 눌러 공격하세요.</p>` +
                    hint(`${sideLayout()} 패널의 ‘일반 공격 예상 피해’에서 결과를 미리 볼 수 있어요${forecast ? ` (${forecast})` : ''}.`);
            },
            done:d => { const a = byId(d.attacker); return !byId(d.target) || (a && (a.hasAttacked || (a.attacksUsed || 0) > (d.used || 0))); },
            enter:d => { d.used = byId(d.attacker)?.attacksUsed || 0; }
        },
        {
            title:'거점 고르기',
            enter:d => {
                const recon = firstPlayer('recon');
                d.capturer = recon && !recon.hasMoved ? recon.id : units.find(u => u.owner === 'player' && u.hp > 0 && !u.hasMoved && ['infantry', 'tank'].includes(u.category))?.id;
                d.point = nearestPoint(byId(d.capturer));
            },
            target:d => { const u = byId(d.capturer); return u && { cell:[u.x, u.y] }; },
            ring:d => d.point && { cell:[d.point.x, d.point.y] },
            text:d => {
                const u = byId(d.capturer);
                if (!u) return '<p>지금은 움직일 수 있는 부대가 없어요. 거점은 다음 턴에 점령해도 돼요.</p>';
                return `<p>지도 위 <b>+${STRONGPOINT_BONUS}G</b> 표시가 있는 칸이 <b>거점</b>이에요. 빠른 <b>${unitObj(u)}</b> 눌러 고르세요.</p>`;
            },
            next:d => !byId(d.capturer),
            done:d => strongpoints.some(p => p.owner === 'player') || (byId(d.capturer) && selectedUnitId === d.capturer)
        },
        {
            title:'거점 점령하기',
            target:d => {
                const u = byId(d.capturer);
                if (u && selectedUnitId === u.id && validMoves.length) {
                    const reach = strongpoints.filter(p => p.owner !== 'player' && validMoves.some(m => m.x === p.x && m.y === p.y))
                        .sort((a, b) => Math.abs(a.x - u.x) + Math.abs(a.y - u.y) - Math.abs(b.x - u.x) - Math.abs(b.y - u.y))[0];
                    if (reach) d.point = reach;
                }
                return d.point && { cell:[d.point.x, d.point.y] };
            },
            text:d => {
                const u = byId(d.capturer);
                if (u && u.hasMoved && !strongpoints.some(p => p.owner === 'player')) return '<p>이번에는 거점에 닿지 못했어요. 괜찮아요, 다음 턴에 다시 올라가면 돼요.</p>';
                if (u && selectedUnitId !== u.id) return `<p>먼저 <b>${unitObj(u)}</b> 다시 눌러 고르세요.</p>`;
                return `<p>반짝이는 <b>거점</b> 칸으로 옮기면 점령돼요. 거점 하나마다 매 턴 자금을 <b>${STRONGPOINT_BONUS}G</b> 더 받아요.</p>`;
            },
            next:d => { const u = byId(d.capturer); return !u || u.hasMoved; },
            done:() => strongpoints.some(p => p.owner === 'player')
        },
        {
            title:'턴 끝내기',
            enter:d => { d.goldBefore = gold.player; d.turnBefore = turnNum; d.points = strongpoints.filter(p => p.owner === 'player').length; },
            target:() => ({ el:document.getElementById('btnEndTurn') }),
            text:d => turn === 'enemy'
                ? '<p><b>적의 차례</b>예요. 적이 움직이는 동안 잠깐 기다려요.</p>' + hint('튜토리얼에서는 첫 차례만 적이 기다려 줘요.')
                : (d.points ? '<p>거점을 점령했어요! ' : '<p>') + '할 일을 다 했으면 <b>‘턴 종료’</b>를 눌러요. 그러면 적의 차례가 돼요.</p>' + hint('다른 부대도 움직이고 싶다면 먼저 움직여도 괜찮아요.'),
            done:d => turn === 'player' && turnNum > d.turnBefore
        },
        {
            title:'자금이 들어왔어요',
            target:() => ({ el:document.getElementById('goldDisplay')?.closest('div') || document.getElementById('goldDisplay') }),
            text:d => {
                const prev = STEPS_DATA_LOOKUP('턴 끝내기');
                const gain = prev ? gold.player - prev.goldBefore : 0;
                const points = strongpoints.filter(p => p.owner === 'player').length;
                return `<p>새 턴이 되면 자금이 들어와요${gain > 0 ? ` (이번에 <b>+${gain}G</b>)` : ''}. 기본 ${BASE_INCOME}G에 거점 ${points}곳 × ${STRONGPOINT_BONUS}G가 더해져요.</p>` +
                    hint('모은 자금으로 부대를 더 사서 전선을 넓혀요.');
            },
            next:true
        },
        {
            title:'이제 직접 지휘해요',
            target:() => null,
            text:() => {
                const skill = typeof skillSetName === 'function' ? skillSetName(selectedStrategicSkill) : '전략 스킬';
                return '<ul>' +
                    '<li><b>목표</b>: 적 본부(오른쪽 아래)를 부수면 이겨요.</li>' +
                    `<li><b>전략 스킬</b>: ‘${skill} 사용’ 버튼으로 특별 지원을 불러요. 쓰고 나면 몇 턴 기다려야 해요.</li>` +
                    '<li><b>보급</b>: 본부에서 너무 멀어지면 보급이 끊겨 약해져요. ‘보급 지도’로 확인해요.</li>' +
                    '<li><b>지형</b>: 숲·언덕·도시에 있으면 덜 다쳐요. 숲과 언덕은 지나가기 느려요.</li>' +
                    '</ul>';
            },
            next:true, nextLabel:'튜토리얼 마치기'
        }
    ];
    const stepData = [];
    function STEPS_DATA_LOOKUP(title) { const i = STEPS.findIndex(s => s.title === title); return stepData[i]; }

    function nearestPoint(u) {
        if (!u) return strongpoints[0] || null;
        return strongpoints.filter(p => p.owner !== 'player')
            .sort((a, b) => Math.abs(a.x - u.x) + Math.abs(a.y - u.y) - Math.abs(b.x - u.x) - Math.abs(b.y - u.y))[0] || null;
    }
    function freeAdjacent(u) {
        const dirs = [[1, 0], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1]];
        for (const [dx, dy] of dirs) {
            const x = u.x + dx, y = u.y + dy;
            if (!inBounds(x, y) || getUnitAt(x, y)) continue;
            const terrain = map[y]?.[x]?.terrain;
            if (terrain === undefined || !TERRAIN[terrain]?.passable) continue;
            if (Math.abs(dx) + Math.abs(dy) > (u.range || 1)) continue;
            return { x, y };
        }
        return null;
    }
    // 공격 연습용 적 보병: 아직 공격하지 않은 아군 지상 부대 옆에 한 번에 격파되는 체력으로 나타난다.
    function spawnPracticeTarget(d) {
        if (byId(d.target)) return;
        const preferred = ['medium', 'mbt', 'light', 'shock'];
        const candidates = units.filter(u => u.owner === 'player' && u.hp > 0 && !u.hasAttacked && !(u.attacksUsed > 0) &&
            ['tank', 'infantry'].includes(u.category) && u.atk > 0 && u.id !== d.skipId)
            .sort((a, b) => (preferred.indexOf(a.type) + 1 || 9) - (preferred.indexOf(b.type) + 1 || 9));
        for (const attacker of candidates) {
            const tile = freeAdjacent(attacker);
            if (!tile) continue;
            const target = spawnUnit('shock', 'enemy', tile.x, tile.y, { purchaseCost:0 });
            if (!target) continue;
            target.tutorialPracticeTarget = true;
            try {
                const dmg = Math.floor(getNormalAttackDamage(attacker, target));
                if (dmg > 0) target.hp = Math.max(1, Math.min(target.maxHp, dmg));
            } catch (_) {}
            d.attacker = attacker.id; d.target = target.id;
            addLog('튜토리얼: 공격 연습용 적 보병이 나타났습니다.', 'system');
            render(); updateUI();
            return;
        }
    }

    // ── 진행 ────────────────────────────────────────────────────
    function renderStep(forceReveal) {
        if (!state.active || !bubble) return;
        const step = STEPS[state.step], d = stepData[state.step];
        const showNext = typeof step.next === 'function' ? step.next(d) : !!step.next;
        const html = step.text(d);
        const key = state.step + '|' + html + '|' + showNext;
        if (key !== state.lastText) {
            state.lastText = key;
            const n = state.step + 1, total = STEPS.length;
            bubble.innerHTML = `<div class="ft-head"><span>튜토리얼 ${n}/${total}</span><button type="button" class="ft-skip" data-ft="skip" title="Esc로도 건너뛸 수 있어요">건너뛰기 ✕</button></div>` +
                `<div class="ft-progress" aria-hidden="true"><i style="width:${Math.round(n / total * 100)}%"></i></div>` +
                `<h3>${step.title}</h3>${html}` +
                (showNext ? `<div class="ft-actions"><button type="button" class="ft-btn ft-primary" data-ft="next">${step.nextLabel || '다음'}</button></div>` : '');
        }
        const t = step.target(d);
        const tKey = state.step + ':' + JSON.stringify(t ? (t.cell || t.el?.id || t.el?.className) : null);
        if (forceReveal || tKey !== state.revealedKey) {
            state.revealedKey = tKey;
            // 보조 강조(패널 등)를 먼저 맞추고, 주 강조 대상이 반드시 보이도록 마지막에 맞춘다.
            const r = step.ring?.(d);
            if (r && !r.cell) reveal(r, false);
            if (t) reveal(t, true);
        }
        position();
    }
    function position() {
        if (!state.active || !bubble) return;
        const step = STEPS[state.step], d = stepData[state.step];
        const t = step.target(d), rect = targetRect(t);
        if (t && rect) { spot.classList.remove('ft-dim-only'); placeBox(spot, rect); }
        else { spot.classList.add('ft-dim-only'); placeBox(spot, { left:-20, top:-20, width:0, height:0 }); }
        const r = step.ring?.(d), ringRect = r ? targetRect(r) : null;
        placeBox(ring, ringRect);
        placeBubble(rect, !!t?.cell, ringRect);
    }
    function goTo(index) {
        if (index >= STEPS.length) { finish(); return; }
        state.step = index; state.lastText = ''; state.revealedKey = null;
        stepData[index] = stepData[index] || {};
        // 다음 단계에서 쓰는 정보는 앞 단계 데이터에서 이어받는다.
        const prev = stepData[index - 1];
        if (prev) for (const k of ['mover', 'from', 'attacker', 'target', 'capturer', 'point']) if (prev[k] !== undefined && stepData[index][k] === undefined) stepData[index][k] = prev[k];
        STEPS[index].enter?.(stepData[index]);
        renderStep(true);
    }
    function tick() {
        if (!state.active) return;
        if (state.session !== gameSessionToken || gameOver || document.getElementById('homeOverlay')?.classList.contains('show')) { stop(); return; }
        const step = STEPS[state.step];
        if (step.done && step.done(stepData[state.step])) { goTo(state.step + 1); return; }
        renderStep(false);
    }
    function onBubbleClick(e) {
        const action = e.target.closest('[data-ft]')?.dataset.ft;
        if (action === 'skip') skip();
        else if (action === 'next') goTo(state.step + 1);
    }
    function onKey(e) { if (e.key === 'Escape' && state.active) { e.preventDefault(); skip(); } }
    let rafPending = false;
    function onScroll() { if (rafPending) return; rafPending = true; requestAnimationFrame(() => { rafPending = false; position(); }); }

    function begin() {
        ensureLayer();
        state.active = true; state.session = gameSessionToken; stepData.length = 0;
        bubble.addEventListener('click', onBubbleClick);
        document.addEventListener('keydown', onKey, true);
        window.addEventListener('scroll', onScroll, true);
        window.addEventListener('resize', onScroll);
        state.timer = setInterval(tick, 200);
        addLog('튜토리얼 시작: 안내에 따라 직접 해 보세요. Esc 또는 ‘건너뛰기’로 언제든 끝낼 수 있습니다.', 'system');
        goTo(0);
    }
    function stop() {
        state.active = false; state.session = null;
        clearInterval(state.timer); state.timer = null;
        document.removeEventListener('keydown', onKey, true);
        window.removeEventListener('scroll', onScroll, true);
        window.removeEventListener('resize', onScroll);
        removeLayer();
    }
    function skip() {
        if (!state.active) return;
        writeRecord('skipped');
        stop();
        addLog('튜토리얼을 건너뛰었습니다. 이제 평소처럼 자유롭게 지휘하세요.', 'system');
        updateUI();
    }
    function finish() {
        writeRecord('completed');
        stop();
        addLog('튜토리얼 완료! 이제 적도 정상적으로 움직입니다.', 'system');
        updateUI();
        openCompletion();
    }

    // 튜토리얼 전투 시작: 바로 시작과 같은 경로(AI · 본부전 · NATO · 자국 군대 · 원래 전장), 스킬은 첫 번째로 고정.
    function startFirstBattleTutorial() {
        if (state.active) stop();
        document.querySelectorAll('dialog.ft-dialog[open]').forEach(dlg => dlg.close());
        if (playerFaction || units.length) resetToFactionSelect();
        let savedSkill = null;
        try { savedSkill = localStorage.getItem(SKILL_KEY); } catch (_) {}
        try {
            startAIFromPlayType();
            selectGameMode('headquarters');
            selectFaction('nato');
            if (typeof selectBattleArmy === 'function') selectBattleArmy('national');
            const skills = typeof getQuickStartSkillIds === 'function' ? getQuickStartSkillIds('nato') : ['intervention'];
            selectStrategicSkill(skills[0]);
            selectMap('original');
        } finally {
            // 튜토리얼이 '마지막으로 고른 스킬' 기록을 바꾸지 않도록 되돌린다.
            try { if (savedSkill === null) localStorage.removeItem(SKILL_KEY); else localStorage.setItem(SKILL_KEY, savedSkill); } catch (_) {}
            if (typeof refreshQuickStartLabel === 'function') refreshQuickStartLabel();
        }
        if (gameMode !== 'headquarters' || gameOver || !units.length) return;
        begin();
    }

    // ── 대화 상자 ────────────────────────────────────────────────
    function makeDialog(id, title, text, buttons) {
        let dlg = document.getElementById(id);
        if (!dlg) {
            dlg = document.createElement('dialog');
            dlg.id = id; dlg.className = 'ft-dialog';
            dlg.setAttribute('aria-labelledby', id + 'Title');
            document.body.appendChild(dlg);
        }
        dlg.innerHTML = `<h2 id="${id}Title">${title}</h2><p>${text}</p><div class="ft-actions"></div>`;
        const box = dlg.querySelector('.ft-actions');
        buttons.forEach(([label, fn, primary]) => {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'ft-btn' + (primary ? ' ft-primary' : ''); b.textContent = label;
            b.onclick = () => { dlg.close(); fn(); };
            box.appendChild(b);
        });
        return dlg;
    }
    function openCompletion() {
        const dlg = makeDialog('firstBattleTutorialDone', '튜토리얼 완료!',
            '부대 고르기·이동·구매·공격·거점 점령·턴 종료를 모두 해 봤어요.<br>이제 적 본부를 부수러 가 볼까요?', [
                ['본부전 시작', () => { resetToFactionSelect(); quickStartBattle(); }, true],
                ['이 전장에서 계속하기', () => {}],
                ['튜토리얼 다시 하기', startFirstBattleTutorial],
                ['홈으로', () => resetToFactionSelect()]
            ]);
        dlg.showModal();
        dlg.querySelector('button')?.focus();
    }
    function offerTutorial() {
        const dlg = makeDialog('firstBattleTutorialOffer', '처음이신가요?',
            '튜토리얼부터 할까요? 실제 전투에서 3분 정도 조작을 따라 해 볼 수 있어요.', [
                ['튜토리얼 하기', () => { writeRecord('offered'); startFirstBattleTutorial(); }, true],
                ['바로 시작', () => { writeRecord('declined'); quickStartBattle(); }]
            ]);
        dlg.showModal();
        dlg.querySelector('button')?.focus();
    }

    // 처음 방문자가 '바로 시작'을 누르면 한 번만 튜토리얼을 권한다.
    document.addEventListener('click', e => {
        if (!e.target.closest?.('#quickStartButton') || readRecord()) return;
        e.preventDefault(); e.stopImmediatePropagation();
        offerTutorial();
    }, true);

    window.startFirstBattleTutorial = startFirstBattleTutorial;
    window.firstBattleTutorial = { start:startFirstBattleTutorial, skip, isActive:isTutorialBattle, step:() => state.active ? state.step + 1 : 0, total:STEPS.length };
})();
