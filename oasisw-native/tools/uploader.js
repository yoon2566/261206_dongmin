/*
 * Uploads the native build into the OasisW project through the same asset API the editor uses.
 * Runs inside a logged-in hana.oasisw.ai page. Files come from a file input (packs made by tools/pack.cjs).
 *
 *   __cwUp.collect(); await __cwUp.unpack(); await __cwUp.loadPlan()   // after each file selection
 *   await __cwUp.init()                 // folders IronFront/Scripts, IronFront/Images
 *   await __cwUp.uploadImages()         // images -> asset ids
 *   await __cwUp.uploadScripts([only])  // scripts (the image map script is generated from the ids)
 *   await __cwUp.removeSuperseded()     // script assets of an earlier upload that are no longer in the plan
 *   await __cwUp.setOrder()             // project setting: scripts loading order
 */
(function () {
    var m = location.pathname.match(/[0-9a-f]{8}-[0-9a-f-]{27}/);
    var pid = (m && m[0]) || window.__cwPid;
    var api = '/api/projects/' + pid;
    var S = window.__cwUp = window.__cwUp || {};
    S.pid = pid; S.errors = []; S.done = 0; S.total = 0; S.phase = 'idle';
    S.files = S.files || new Map();
    S.ids = S.ids || {};            // asset name -> id
    S.folders = S.folders || {};
    var ROOT = 'IronFront', SCRIPTS = 'Scripts', IMAGES = 'Images';

    function json(method, body) { return { method: method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }; }
    async function call(url, opts) {
        for (var attempt = 0; ; attempt++) {
            var r = null, err = null;
            try { r = await fetch(url, opts); } catch (e) { err = e; }
            if (r && r.ok) return r;
            var retry = !r || r.status >= 500 || r.status === 429;
            if (!retry || attempt >= 4) {
                var body = r ? (await r.text()).slice(0, 160) : String(err);
                throw new Error((opts && opts.method || 'GET') + ' ' + url.slice(-48) + ' -> ' + (r ? r.status : 'network') + ' ' + body);
            }
            await new Promise(function (res) { setTimeout(res, 700 * (attempt + 1)); });
        }
    }
    function mime(name) {
        var e = name.split('.').pop().toLowerCase();
        return { svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', js: 'text/javascript' }[e] || 'application/octet-stream';
    }
    S.ensureInput = function () {
        var i = document.getElementById('cwUpInput');
        if (!i) {
            i = document.createElement('input');
            i.type = 'file'; i.multiple = true; i.id = 'cwUpInput';
            i.setAttribute('aria-label', 'cw native build files');
            i.style.cssText = 'position:fixed;left:8px;top:8px;z-index:2147483647;background:#fff;color:#000;padding:4px';
            document.body.appendChild(i);
        }
        return i;
    };
    S.collect = function () {
        var i = S.ensureInput();
        for (var k = 0; k < i.files.length; k++) S.files.set(i.files[k].name, i.files[k]);
        return S.files.size;
    };
    // container files made by tools/pack.cjs
    S.unpack = async function () {
        var n = 0, packs = Array.from(S.files.values()).filter(function (f) { return /\.pack$/.test(f.name); });
        for (var p = 0; p < packs.length; p++) {
            var buf = await packs[p].arrayBuffer();
            var hl = new DataView(buf).getUint32(0, true);
            var idx = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
            idx.forEach(function (e) { S.files.set(e.name, new File([buf.slice(4 + hl + e.offset, 4 + hl + e.offset + e.size)], e.name)); n++; });
            S.files.delete(packs[p].name);
        }
        return n;
    };
    S.loadPlan = async function () {
        var f = S.files.get('upload-plan.json');
        if (!f) throw new Error('upload-plan.json not selected');
        S.plan = JSON.parse(await f.text());
        return { resources: S.plan.resources.length, scripts: S.plan.scripts.length };
    };
    S.refresh = async function () {
        S.assets = (await (await call(api + '/assets')).json()).assets;
        return S.assets.length;
    };
    function findIn(folderPath, name, type) {
        var key = JSON.stringify(folderPath);
        return S.assets.find(function (a) { return a.name === name && a.type === type && JSON.stringify(a.path || []) === key; });
    }
    async function ensureFolder(name, path) {
        var f = findIn(path, name, 'folder');
        if (!f) {
            f = (await (await call(api + '/assets', json('POST', { name: name, type: 'folder', path: path, preload: true }))).json()).asset;
            S.assets.push(f);
        }
        return f.id;
    }
    S.init = async function () {
        await S.refresh();
        var root = await ensureFolder(ROOT, []);
        S.folders = { root: root, scripts: await ensureFolder(SCRIPTS, [root]), images: await ensureFolder(IMAGES, [root]) };
        // ids of what is already there (a later run only replaces file contents)
        S.assets.forEach(function (a) {
            var p = JSON.stringify(a.path || []);
            if ((a.type === 'script' && p === JSON.stringify([root, S.folders.scripts])) || (a.type === 'binary' && p === JSON.stringify([root, S.folders.images]))) S.ids[a.name] = a.id;
        });
        return S.folders;
    };
    async function putAsset(name, type, path, preload, body, contentType) {
        var a = findIn(path, name, type);
        if (!a) {
            a = (await (await call(api + '/assets', json('POST', { name: name, type: type, path: path, preload: preload }))).json()).asset;
            S.assets.push(a);
        }
        await call(api + '/assets/' + a.id + '/file', { method: 'PUT', headers: { 'content-type': contentType }, body: body });
        S.ids[name] = a.id;
        return a.id;
    }
    async function pool(items, size, job) {
        var queue = items.slice();
        async function worker() {
            for (;;) {
                var item = queue.shift();
                if (item === undefined) return;
                try { await job(item); } catch (e) { S.errors.push(String(e.message || e)); }
                S.done++;
            }
        }
        var ws = [];
        for (var i = 0; i < size; i++) ws.push(worker());
        await Promise.all(ws);
    }
    S.uploadImages = async function (concurrency) {
        var path = [S.folders.root, S.folders.images];
        S.phase = 'images'; S.done = 0; S.total = S.plan.resources.length;
        await pool(S.plan.resources, concurrency || 6, async function (item) {
            var f = S.files.get(item.name);
            if (!f) throw new Error('file not selected: ' + item.name);
            await putAsset(item.name, 'binary', path, false, f, mime(item.name));
        });
        S.phase = 'images done';
        return { done: S.done, errors: S.errors.length };
    };
    S.resmapText = function () {
        var lines = S.plan.resources.map(function (r) {
            if (!S.ids[r.name]) throw new Error('no asset id for ' + r.name);
            return '  ' + JSON.stringify(r.path) + ': ' + JSON.stringify(api + '/assets/' + S.ids[r.name] + '/file');
        });
        return '/* image path -> uploaded project asset (generated at upload time) */\nwindow.CW_RESMAP = {\n' + lines.join(',\n') + '\n};\n' +
            '/* scenes of this project in which the game runs */\nwindow.CW_NATIVE_CONFIG = ' + JSON.stringify(S.config || { scenes: [], defaultEnabled: false }) + ';\n';
    };
    S.uploadScripts = async function (only, concurrency) {
        var path = [S.folders.root, S.folders.scripts];
        var names = S.plan.scripts.filter(function (n) { return !only || only.indexOf(n) >= 0; });
        S.phase = 'scripts'; S.done = 0; S.total = names.length;
        await pool(names, concurrency || 6, async function (name) {
            var text;
            if (S.overrides && S.overrides[name] !== undefined) text = S.overrides[name];
            else if (name === S.plan.resmap) text = S.resmapText();
            else { var f = S.files.get(name); if (!f) throw new Error('file not selected: ' + name); text = await f.text(); }
            var id = await putAsset(name, 'script', path, true, new Blob([text], { type: 'text/javascript' }), 'text/javascript');
            // script components defined in the file, as the editor records them
            var defs = {}, re = /pc\.createScript\(\s*['"]([A-Za-z_$][\w$]*)['"]/g, mm;
            while ((mm = re.exec(text))) defs[mm[1]] = { attributesOrder: [], attributes: {} };
            await call(api + '/assets/' + id, json('PATCH', { data: { scripts: defs, loading: false } }));
        });
        S.phase = 'scripts done';
        return { done: S.done, errors: S.errors.length };
    };
    // Script assets in IronFront/Scripts that an earlier upload created and the current plan no longer contains.
    S.superseded = function () {
        var key = JSON.stringify([S.folders.root, S.folders.scripts]);
        return S.assets.filter(function (a) { return a.type === 'script' && JSON.stringify(a.path || []) === key && /^cw\d+-[\w-]+\.js$/.test(a.name) && S.plan.scripts.indexOf(a.name) < 0; });
    };
    S.removeSuperseded = async function () {
        var list = S.superseded();
        S.phase = 'cleanup'; S.done = 0; S.total = list.length;
        await pool(list, 6, async function (a) {
            await call(api + '/assets/' + a.id, { method: 'DELETE' });
            delete S.ids[a.name];
            S.assets.splice(S.assets.indexOf(a), 1);
        });
        S.phase = 'cleanup done';
        return { removed: S.done, errors: S.errors.length };
    };
    S.setOrder = async function () {
        var ids = S.plan.scripts.map(function (n) { return S.ids[n]; });
        if (ids.some(function (x) { return !x; })) throw new Error('missing script ids');
        var r = await (await call(api + '/settings', json('PATCH', { scriptsOrder: ids }))).json();
        return (r.settings && r.settings.scriptsOrder || []).length;
    };
    S.status = function () { return { phase: S.phase, done: S.done, total: S.total, files: S.files.size, ids: Object.keys(S.ids).length, errors: S.errors.slice(0, 5) }; };
})();
