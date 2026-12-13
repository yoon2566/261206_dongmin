/*
 * Cold War: Iron Front — OasisW boot script.
 *
 * Runs before every game script. It prepares the OasisW launch page for the game:
 *   1. decides whether this scene is the game scene (other scenes of the project stay untouched),
 *   2. maps the game's image paths ("assets/name.svg") to the project's uploaded assets,
 *   3. adds the game's stylesheets and UI markup (menus, side panel, dialogs) to the page,
 *   4. keeps the OasisW canvas as the battlefield layer under that UI.
 * The battlefield itself is drawn by OasisW entities, see cw-view.js.
 */
(function () {
    'use strict';
    var B = window.CW_BUILD;
    if (!B || window.__cwBooted) return;

    // ---- 1. scene gate -------------------------------------------------------------------
    var cfg = window.CW_NATIVE_CONFIG || {};
    var m = (location.pathname || '').match(/\/launch\/[0-9a-f-]{36}\/([0-9a-f-]{36})/i);
    var sceneId = m ? m[1].toLowerCase() : null;
    var on = sceneId ? (cfg.scenes || []).indexOf(sceneId) >= 0 : cfg.defaultEnabled === true;
    if (window.CW_FORCE === true) on = true;
    if (/[?&]cwnative=1\b/.test(location.search)) on = true;
    if (/[?&]cwnative=0\b/.test(location.search)) on = false;
    window.CW_ENABLED = on;
    if (!on) { console.log('[cw-native] not the game scene; game scripts stay inactive'); return; }
    window.__cwBooted = true;

    // ---- 2. resource paths -> uploaded asset urls ------------------------------------------
    var RES = window.CW_RESMAP || {};
    var has = Object.prototype.hasOwnProperty;
    function resolve(v) {
        if (typeof v !== 'string' || v.length > 400) return v;
        var k = v.split('?')[0].replace(/^\.\//, '');
        return has.call(RES, k) ? RES[k] : v;
    }
    function resolveCss(text) {
        return String(text).replace(/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/g, function (all, q, value) {
            if (/^(data:|https?:|\/\/|#|blob:)/i.test(value)) return all;
            var r = resolve(value);
            return r === value ? all : 'url("' + r + '")';
        });
    }
    function resolveMarkup(html) {
        return String(html)
            .replace(/\b(src|href)=(['"])(assets\/[^'"]+)\2/g, function (all, attr, q, value) {
                var r = resolve(value);
                return r === value ? all : attr + '=' + q + r + q;
            })
            .replace(/url\((['"]?)(assets\/[^)'"?]+)(?:\?[^)'" ]*)?\1\)/g, function (all, q, value) {
                var r = resolve(value);
                return r === value ? all : 'url(' + q + r + q + ')';
            });
    }
    window.CWResolve = resolve;

    // Elements created later by game scripts: set through properties, setAttribute or innerHTML.
    [[HTMLImageElement.prototype, 'src'], [HTMLLinkElement.prototype, 'href']].forEach(function (pair) {
        var d = Object.getOwnPropertyDescriptor(pair[0], pair[1]);
        if (d && d.set) {
            Object.defineProperty(pair[0], pair[1], {
                configurable: true, enumerable: d.enumerable, get: d.get,
                set: function (v) { d.set.call(this, resolve(v)); }
            });
        }
    });
    var nativeSetAttribute = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (k, v) {
        return nativeSetAttribute.call(this, k, /^(src|href)$/i.test(k) ? resolve(v) : v);
    };
    // Markup written as text: fix the paths before the browser starts loading them.
    var dInner = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    if (dInner && dInner.set) {
        Object.defineProperty(Element.prototype, 'innerHTML', {
            configurable: true, enumerable: dInner.enumerable, get: dInner.get,
            set: function (v) { dInner.set.call(this, typeof v === 'string' && v.indexOf('assets/') >= 0 ? resolveMarkup(v) : v); }
        });
    }
    var nativeInsertHTML = Element.prototype.insertAdjacentHTML;
    Element.prototype.insertAdjacentHTML = function (where, html) {
        return nativeInsertHTML.call(this, where, typeof html === 'string' && html.indexOf('assets/') >= 0 ? resolveMarkup(html) : html);
    };
    function fixNode(n) {
        if (n.nodeType !== 1) return;
        var tag = n.tagName;
        if (tag === 'STYLE') {
            var t = n.textContent;
            if (t && t.indexOf('assets/') >= 0) { var r = resolveCss(t); if (r !== t) n.textContent = r; }
            return;
        }
        if (tag === 'IMG' || tag === 'LINK' || tag === 'SOURCE') {
            var a = tag === 'LINK' ? 'href' : 'src';
            var v = n.getAttribute(a);
            if (v && resolve(v) !== v) nativeSetAttribute.call(n, a, resolve(v));
        }
        var st = n.getAttribute && n.getAttribute('style');
        if (st && st.indexOf('assets/') >= 0) { var rs = resolveCss(st); if (rs !== st) nativeSetAttribute.call(n, 'style', rs); }
        if (n.querySelectorAll) {
            var kids = n.querySelectorAll('img[src],link[href],style,[style*="assets/"]');
            for (var i = 0; i < kids.length; i++) fixNode(kids[i]);
        }
    }
    new MutationObserver(function (records) {
        for (var i = 0; i < records.length; i++) {
            var rec = records[i];
            if (rec.type === 'attributes') fixNode(rec.target);
            else for (var j = 0; j < rec.addedNodes.length; j++) fixNode(rec.addedNodes[j]);
        }
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'href'] });

    // ---- 3. host page: the OasisW canvas becomes the battlefield layer -----------------------
    var app = null;
    try { app = (pc.AppBase && pc.AppBase.getApplication && pc.AppBase.getApplication()) || null; } catch (e) { }
    var pcCanvas = (app && app.graphicsDevice && app.graphicsDevice.canvas) || document.querySelector('canvas');
    var host = pcCanvas;
    while (host && host.parentElement && host.parentElement !== document.body) host = host.parentElement;
    if (host) host.setAttribute('data-cw-host', '1');
    if (pcCanvas) pcCanvas.setAttribute('data-cw-engine-canvas', '1');

    function addStyle(name, text) {
        var el = document.createElement('style');
        el.setAttribute('data-cw', name);
        el.textContent = text;
        document.head.appendChild(el);
        return el;
    }
    // Game stylesheets, in their original cascade order.
    (B.css || []).forEach(function (part) { addStyle(part.name, resolveCss(part.text)); });
    // Host layer rules come last. The engine canvas sits above the page's normal flow (the game area
    // background) and below every positioned UI element; it is clipped to the visible battlefield.
    addStyle('cw-host',
        'html{overflow:auto}' +
        '[data-cw-host]{position:fixed!important;left:0;top:0;width:100vw;height:100vh;margin:0;padding:0;' +
        'pointer-events:none;background:transparent!important;clip-path:inset(100%)}' +
        '[data-cw-host] *{pointer-events:none}' +
        '[data-cw-host] .launch-page{background:transparent!important}' +
        'canvas[data-cw-engine-canvas]{cursor:default}' +
        '#gameCanvas{opacity:0}');

    // ---- 4. game UI markup -----------------------------------------------------------------
    var attrs = B.bodyAttrs || {};
    if (attrs['class']) String(attrs['class']).split(/\s+/).forEach(function (c) { if (c) document.body.classList.add(c); });
    document.body.insertAdjacentHTML('beforeend', resolveMarkup(B.markup || ''));
    window.PORTABLE_PAGES = B.pages || {};
    // This build has no single-file version to hand out: the share dialog offers the game address and the QR code.
    (function () {
        var q = function (s) { return document.querySelector(s); };
        var save = q('button.share-action[onclick="downloadStandaloneGame()"]'); if (save) save.remove();
        var note = q('#gameShareOverlay .share-note'); if (note) note.remove();
        var hint = q('.play-share-btn small'); if (hint) hint.textContent = '링크·QR로 친구에게 보내기';
        var how = q('button.share-action[onclick="shareGameNative()"] span'); if (how) how.textContent = '기기의 공유 메뉴로 게임 주소를 바로 전송합니다.';
        var intro = q('#gameShareOverlay .detail'); if (intro) intro.textContent = '게임 주소를 카카오톡·디스코드·이메일 등으로 보내세요.';
    })();

    // Libraries the original page loaded from a CDN (multiplayer). The game checks for them at use time.
    (B.externalScripts || []).forEach(function (url) {
        var s = document.createElement('script');
        s.async = true;
        s.src = url;
        s.onerror = function () { console.warn('[cw-native] optional library not loaded: ' + url); };
        document.head.appendChild(s);
    });

    // ---- 5. pages of the original site ---------------------------------------------------------
    // The game asks whether its news pages exist next to it. They are not part of this build, so the
    // answer is "no" (the game then skips them) unless the page text is carried in the build data.
    var nativeFetch = window.fetch;
    window.fetch = function (input) {
        try {
            var url = typeof input === 'string' ? input : (input && input.url) || '';
            if (/^[^:\/?#]+\.html(?:[?#]|$)/i.test(url)) {
                var page = (B.pages || {})[url.split(/[?#]/)[0]];
                return Promise.resolve(new Response(page || '', { status: page ? 200 : 404, headers: { 'content-type': 'text/html' } }));
            }
        } catch (e) { }
        return nativeFetch.apply(this, arguments);
    };
    // A page shown inside the game (the photo credits list) is drawn as part of this document, not as a frame.
    function showPage(frame, html) {
        var holder = frame.tagName === 'IFRAME' ? frame.__cwPage : frame;
        if (holder === frame && !holder.shadowRoot) {
            holder.style.overflow = 'auto';
            holder.setAttribute('role', 'document');
            holder.attachShadow({ mode: 'open' });
        }
        if (!holder) {
            holder = document.createElement('div');
            holder.style.cssText = frame.style.cssText + ';overflow:auto';
            holder.setAttribute('role', 'document');
            if (frame.title) holder.setAttribute('aria-label', frame.title);
            holder.attachShadow({ mode: 'open' });
            frame.__cwPage = holder;
            frame.style.display = 'none';
            if (frame.parentNode) frame.parentNode.insertBefore(holder, frame);
        }
        var doc = new DOMParser().parseFromString(String(html), 'text/html');
        var css = Array.prototype.map.call(doc.querySelectorAll('style'), function (s) { return s.textContent; }).join('\n')
            .replace(/(^|[},\s])(?:html|:root)(?=[\s,{])/g, '$1:host')
            .replace(/(^|[},\s])body(?=[\s,{.:#\[])/g, '$1.cw-page-body');
        holder.shadowRoot.innerHTML = '<style>:host{display:block}' + resolveCss(css) + '</style><div class="cw-page-body">' + resolveMarkup(doc.body.innerHTML) + '</div>';
    }
    var srcdoc = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'srcdoc');
    if (srcdoc && srcdoc.set) {
        Object.defineProperty(HTMLIFrameElement.prototype, 'srcdoc', {
            configurable: true, enumerable: srcdoc.enumerable, get: srcdoc.get,
            set: function (html) { showPage(this, html); }
        });
    }

    // ---- 6. loading layer: shown until the last game script has run -------------------------------
    addStyle('cw-loading',
        '#cwLoading{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;' +
        'background:radial-gradient(circle at 50% 35%,#1b2a2c 0,#0b1114 70%);color:#e9dfc0;font-family:"Malgun Gothic","Apple SD Gothic Neo",sans-serif;transition:opacity .35s}' +
        '#cwLoading.done{opacity:0;pointer-events:none}' +
        '#cwLoading .box{width:min(420px,78vw);text-align:center}' +
        '#cwLoading .t1{font-size:34px;font-weight:800;letter-spacing:.14em;color:#f3e3b0}' +
        '#cwLoading .t2{font-size:15px;letter-spacing:.5em;color:#c8a45a;margin:4px 0 26px}' +
        '#cwLoading .bar{height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}' +
        '#cwLoading .bar i{display:block;height:100%;width:4%;background:linear-gradient(90deg,#b9933f,#f3e3b0);transition:width .25s}' +
        '#cwLoading .msg{margin-top:14px;font-size:13px;line-height:1.6;color:#aeb8ae}' +
        '#cwLoading .row{display:flex;gap:10px;justify-content:center;margin-top:16px}' +
        '#cwLoading button{font:700 13px "Malgun Gothic","Apple SD Gothic Neo",sans-serif;padding:9px 18px;border-radius:4px;border:1px solid #c8a45a;background:#c8a45a;color:#1b1708;cursor:pointer}' +
        '#cwLoading button.ghost{background:transparent;color:#e9dfc0;border-color:rgba(233,223,192,.45)}');
    var loading = document.createElement('div');
    loading.id = 'cwLoading';
    loading.innerHTML = '<div class="box"><div class="t1">COLD WAR</div><div class="t2">IRON FRONT</div><div class="bar"><i></i></div><div class="msg">전장을 준비하는 중…</div></div>';
    document.body.appendChild(loading);
    var bar = loading.querySelector('i'), msg = loading.querySelector('.msg'), loadStart = Date.now();
    var RETRY_KEY = 'cwNativeRetried', buttons = null;
    function store(op, value) {
        try { return op === 'get' ? sessionStorage.getItem(RETRY_KEY) : op === 'set' ? sessionStorage.setItem(RETRY_KEY, value) : sessionStorage.removeItem(RETRY_KEY); }
        catch (e) { return op === 'get' ? '1' : null; }
    }
    function offer(canStart) {
        if (buttons) return;
        buttons = document.createElement('div');
        buttons.className = 'row';
        var again = document.createElement('button');
        again.type = 'button'; again.textContent = '다시 불러오기';
        again.onclick = function () { location.reload(); };
        buttons.appendChild(again);
        if (canStart) {
            var go = document.createElement('button');
            go.type = 'button'; go.className = 'ghost'; go.textContent = '그대로 시작';
            go.onclick = function () { window.CW_GAME_READY = true; };
            buttons.appendChild(go);
        }
        loading.querySelector('.box').appendChild(buttons);
    }
    var loadTimer = setInterval(function () {
        if (window.CW_GAME_READY) {
            clearInterval(loadTimer);
            store('remove');
            bar.style.width = '100%';
            loading.classList.add('done');
            setTimeout(function () { loading.remove(); }, 450);
            return;
        }
        // The last game script found that some game files did not run (see cw-start.js).
        var failed = window.CW_LOAD_FAILED;
        if (failed) {
            if (!store('get')) {            // once per visit: load the page again by itself
                store('set', '1');
                clearInterval(loadTimer);
                msg.textContent = '게임 파일을 다시 불러옵니다…';
                setTimeout(function () { location.reload(); }, 700);
                return;
            }
            msg.textContent = '게임 파일 일부를 불러오지 못했습니다 (' + failed.loaded + ' / ' + failed.total + '). 인터넷 연결을 확인하고 다시 불러와 주세요.';
            offer(failed.canStart === true);
            return;
        }
        var total = window.CW_TOTAL || 0, done = window.CW_LOADED || 0;
        if (total) { bar.style.width = Math.max(4, Math.round(done / total * 100)) + '%'; msg.textContent = '전장을 준비하는 중… ' + done + ' / ' + total; }
        if (Date.now() - loadStart > 60000) { msg.textContent = '불러오는 데 시간이 걸리고 있습니다. 조금 더 기다리거나 다시 불러와 주세요.'; offer(false); }
    }, 120);

    window.CWBoot = { sceneId: sceneId, host: host, engineCanvas: pcCanvas, startedAt: Date.now(), showPage: showPage };
    console.log('[cw-native] boot ok: css ' + (B.css || []).length + ', markup ' + (B.markup || '').length + ' chars, resources ' + Object.keys(RES).length);
})();
