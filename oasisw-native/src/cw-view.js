/*
 * Cold War: Iron Front — OasisW battlefield view.
 *
 * The game rules keep describing the battlefield with their original 2D painting calls
 * (terrain painters, one painter per unit type, markers, effects). This script turns that
 * description into an OasisW scene:
 *
 *   Ground entity   : terrain, zones, grid, move/attack tiles  (everything painted before the units)
 *   Unit entities   : one entity per unit with its own sprite texture; the engine moves and tweens them
 *   Overlay entity  : markers and effects painted after the units or between frames
 *   Selection ring  : an entity animated by the engine
 *   BattleCamera    : orthographic camera that follows the scroll position / size of the game area
 *
 * "ctx" in the game scripts is the routing context created here; it forwards each painting call to
 * the texture surface that is current (ground, one unit, or overlay) and keeps a running signature
 * of the calls so a texture is uploaded to the GPU only when its picture really changed.
 */
(function () {
    'use strict';
    if (window.CW_ENABLED === false || window.CWView) return;

    var V = window.CWView = { version: 2 };
    var CELL = 60;                              // logical pixels per grid cell (the game's CELL)
    var proto = CanvasRenderingContext2D.prototype;
    var nativeGetContext = HTMLCanvasElement.prototype.getContext;
    var stats = V.stats = { passes: 0, groundUploads: 0, unitUploads: 0, overlayUploads: 0, sprites: 0, lastPassMs: 0, errors: 0 };

    // ------------------------------------------------------------------------------------------
    // 1. Content versions: lets the signature notice when a cached offscreen canvas was repainted.
    // ------------------------------------------------------------------------------------------
    ['fill', 'stroke', 'fillRect', 'strokeRect', 'clearRect', 'fillText', 'strokeText', 'drawImage', 'putImageData'].forEach(function (name) {
        var orig = proto[name];
        if (typeof orig !== 'function') return;
        proto[name] = function () {
            this.__cwv = (this.__cwv | 0) + 1;
            return orig.apply(this, arguments);
        };
    });
    HTMLCanvasElement.prototype.getContext = function (type) {
        var c = nativeGetContext.apply(this, arguments);
        if (c && type === '2d' && !this.__cw2d) { try { this.__cw2d = c; } catch (e) { } }
        return c;
    };

    // ------------------------------------------------------------------------------------------
    // 2. Signatures of painting calls
    // ------------------------------------------------------------------------------------------
    var SEED = 0x2f0b1d;
    var H = SEED;                               // signature of the surface that is current
    var strHashes = new Map(), objIds = new WeakMap(), objSeq = 0;
    function hashStr(s) {
        var h = strHashes.get(s);
        if (h === undefined) {
            h = 5381;
            for (var i = 0, n = s.length; i < n; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) | 0;
            if (strHashes.size > 20000) strHashes.clear();
            strHashes.set(s, h);
        }
        return h;
    }
    function mixObj(h, o) {
        var id = objIds.get(o);
        if (id === undefined) {
            // Pictures are tracked by identity + content version. Gradients, paths and the like are
            // rebuilt on every paint, so only the calls that built them count.
            id = (o instanceof HTMLCanvasElement || o instanceof HTMLImageElement ||
                (window.ImageBitmap && o instanceof window.ImageBitmap)) ? ++objSeq : 0;
            objIds.set(o, id);
        }
        h = (Math.imul(h, 31) + id) | 0;
        if (id) {
            var c2 = o.__cw2d;
            if (c2) h = (Math.imul(h, 31) + (c2.__cwv | 0)) | 0;
            else if (o.naturalWidth !== undefined) h = (Math.imul(h, 31) + (o.complete ? o.naturalWidth : 0)) | 0;
            h = (Math.imul(h, 31) + (o.width | 0)) | 0;
        }
        return h;
    }
    function mix(h, a) {
        switch (typeof a) {
            case 'number': return (Math.imul(h, 31) + ((a * 64) | 0)) | 0;
            case 'string': return (Math.imul(h, 31) + hashStr(a)) | 0;
            case 'boolean': return (Math.imul(h, 31) + (a ? 7 : 3)) | 0;
            case 'undefined': return (Math.imul(h, 31) + 1) | 0;
            case 'object':
                if (a === null) return (Math.imul(h, 31) + 2) | 0;
                if (Array.isArray(a)) {
                    for (var i = 0; i < a.length; i++) h = mix(h, a[i]);
                    return (Math.imul(h, 31) + 11) | 0;
                }
                return mixObj(h, a);
        }
        return h;
    }

    // ------------------------------------------------------------------------------------------
    // 3. The routing context ("ctx" of the game scripts)
    // ------------------------------------------------------------------------------------------
    var cur = null;                             // raw 2D context of the current surface
    var R = {};
    var seq = 0;
    Object.getOwnPropertyNames(proto).forEach(function (name) {
        if (name === 'constructor' || name === 'canvas' || name === '__cwv') return;
        var d = Object.getOwnPropertyDescriptor(proto, name);
        if (!d) return;
        var idx = ++seq;
        if (typeof d.value === 'function') {
            R[name] = function () {
                var h = (Math.imul(H, 31) + idx) | 0;
                for (var i = 0, n = arguments.length; i < n; i++) h = mix(h, arguments[i]);
                H = h;
                return cur[name].apply(cur, arguments);
            };
        } else if (d.get) {
            Object.defineProperty(R, name, {
                enumerable: true, configurable: true,
                get: function () { return cur[name]; },
                set: function (v) { H = mix((Math.imul(H, 31) + idx) | 0, v); cur[name] = v; }
            });
        }
    });
    Object.defineProperty(R, 'canvas', { enumerable: true, configurable: true, get: function () { return V.canvas; } });
    V.context = R;

    // ------------------------------------------------------------------------------------------
    // 4. Surfaces (2D canvases that become textures)
    // ------------------------------------------------------------------------------------------
    var ratio = 1, logicalW = 300, logicalH = 150;
    var ground = null, overlay = null, curLayer = null;
    var sprites = new Map();
    var STATE_PROPS = ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset',
        'globalAlpha', 'globalCompositeOperation', 'font', 'textAlign', 'textBaseline', 'direction',
        'shadowBlur', 'shadowColor', 'shadowOffsetX', 'shadowOffsetY', 'imageSmoothingEnabled', 'filter'];

    function newSurface(name, w, h, transparent) {
        var c = document.createElement('canvas');
        c.width = Math.max(1, w); c.height = Math.max(1, h);
        return {
            name: name, canvas: c, ctx: nativeGetContext.call(c, '2d'), transparent: transparent,
            hash: SEED, shown: null, texture: null, material: null, entity: null, gpuW: 0, gpuH: 0
        };
    }
    function carryState(from, to) {
        // The game treats ctx as one drawing state; keep it continuous across surfaces.
        for (var i = 0; i < STATE_PROPS.length; i++) {
            var p = STATE_PROPS[i], v = from[p];
            if (to[p] !== v) to[p] = v;
        }
        var d = from.getLineDash();
        if (d.length || to.getLineDash().length) to.setLineDash(d);
    }
    function switchTo(layer, carry) {
        if (curLayer === layer) return;
        if (curLayer) curLayer.hash = H;
        if (carry && curLayer) carryState(curLayer.ctx, layer.ctx);
        curLayer = layer; cur = layer.ctx; H = layer.hash;
    }
    function clearSurface(layer) {
        var x = layer.ctx;
        x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, layer.canvas.width, layer.canvas.height); x.restore();
    }

    function computeRatio(w, h) {
        var device = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
        var areaLimit = Math.sqrt(12000000 / Math.max(1, w * h));
        return Math.max(1, Math.min(device, areaLimit));
    }
    function resizeBattlefield() {
        var r = computeRatio(logicalW, logicalH);
        var pw = Math.max(1, Math.round(logicalW * r)), ph = Math.max(1, Math.round(logicalH * r));
        if (ground && ground.canvas.width === pw && ground.canvas.height === ph && r === ratio) return;
        var ratioChanged = r !== ratio;
        ratio = r;
        if (V.canvas) V.canvas.__pixelRatio = ratio;
        var wasGround = curLayer === ground, wasOverlay = curLayer === overlay;
        if (!ground) { ground = newSurface('ground', pw, ph, false); overlay = newSurface('overlay', pw, ph, true); }
        else {
            ground.canvas.width = pw; ground.canvas.height = ph;
            overlay.canvas.width = pw; overlay.canvas.height = ph;
        }
        ground.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        overlay.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ground.hash = SEED; ground.shown = null; overlay.hash = SEED; overlay.shown = null;
        if (!curLayer || wasGround || wasOverlay) { curLayer = null; switchTo(inPass ? ground : overlay, false); }
        // A different battlefield: old unit entities do not belong to it.
        dropAllSprites();
        if (ratioChanged) ring.dirty = true;
        layoutDirty = true;
    }

    // The canvas element of the original page stays in the layout as an invisible stand-in: it gives
    // the battlefield its place and size in the page and receives the pointer events.
    V.createBattlefieldContext = function (canvas) {
        V.canvas = canvas;
        logicalW = canvas.width; logicalH = canvas.height;
        function apply() {
            canvas.style.width = logicalW + 'px';
            canvas.style.height = logicalH + 'px';
            resizeBattlefield();
        }
        Object.defineProperty(canvas, 'width', { configurable: true, get: function () { return logicalW; }, set: function (v) { logicalW = Number(v) || 0; apply(); } });
        Object.defineProperty(canvas, 'height', { configurable: true, get: function () { return logicalH; }, set: function (v) { logicalH = Number(v) || 0; apply(); } });
        canvas.getContext = function () { return R; };     // painters that ask the canvas for its context get the routing context too
        apply();
        return R;
    };

    // ------------------------------------------------------------------------------------------
    // 5. Render passes
    // ------------------------------------------------------------------------------------------
    var inPass = false, depth = 0, passNo = 0, drawIndex = 0, seen = null, passStart = 0, realUnits = null, snapAll = true, capturing = false;
    // A new battle reuses unit numbers: entities must not glide in from where another unit stood.
    V.newBattle = function () { snapAll = true; };
    V.capturing = function () { return inPass; };

    V.beginPass = function () {
        depth++;
        if (inPass) return;
        inPass = true; passNo++; drawIndex = 0; seen = Object.create(null);
        realUnits = null;
        if (game && game.state) { try { realUnits = new Set(game.state().units); } catch (e) { realUnits = null; } }
        passStart = performance.now();
        if (!ground) resizeBattlefield();
        // Effects painted since the last pass are over: the original repaints the whole picture.
        if (curLayer) curLayer.hash = H;
        if (overlay.hash !== SEED) clearSurface(overlay);
        overlay.hash = SEED;
        var from = curLayer;
        curLayer = null;
        ground.hash = SEED;
        if (from && from !== ground) carryState(from.ctx, ground.ctx);
        curLayer = ground; cur = ground.ctx; H = SEED;
    };

    V.captureUnit = function (unit, painter, self) {
        if (capturing) return painter.call(self, R, unit);   // a painter that paints another unit: same sprite
        var big = !!(unit.footprint && unit.footprint.length === 4);
        var cells = big ? 3 : 2.2;
        var px = Math.max(2, Math.round(cells * CELL * ratio));
        var key = (unit.id === undefined || unit.id === null) ? ('anon' + drawIndex) : String(unit.id);
        // A decoy is a copy of a unit painted on another tile: it gets an entity of its own, tied to that tile.
        if ((realUnits && !realUnits.has(unit)) || seen[key]) key = 'decoy ' + key + ' @' + unit.x + ',' + unit.y;
        if (seen[key]) key = key + ' #' + drawIndex;
        seen[key] = 1;
        var sp = sprites.get(key);
        if (sp && sp.canvas.width !== px) { dropSprite(sp); sprites.delete(key); sp = null; }
        if (!sp) {
            sp = newSurface('unit-' + key, px, px, true);
            sp.key = key; sp.isNew = true; sp.pos = null; sp.tween = null;
            sprites.set(key, sp);
        }
        var x = sp.ctx;
        var cx = unit.x * CELL + (big ? CELL : CELL / 2), cy = unit.y * CELL + (big ? CELL : CELL / 2);
        var half = cells * CELL / 2;
        if (x.reset) x.reset(); else { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, px, px); }
        var prev = curLayer;
        if (prev) { prev.hash = H; carryState(prev.ctx, x); }
        x.setTransform(ratio, 0, 0, ratio, (half - cx) * ratio, (half - cy) * ratio);
        curLayer = sp; cur = x; H = mix(mix(SEED, x.globalAlpha), x.filter);
        capturing = true;
        try {
            return painter.call(self, R, unit);
        } finally {
            capturing = false;
            sp.hash = H;
            sp.pass = passNo; sp.order = drawIndex++; sp.cells = cells;
            sp.wx = cx / CELL; sp.wz = cy / CELL;
            // Whatever follows a unit belongs above the units.
            carryState(x, overlay.ctx);
            curLayer = overlay; cur = overlay.ctx; H = overlay.hash;
        }
    };

    V.endPass = function () {
        if (depth > 0) depth--;
        if (depth > 0 || !inPass) return;
        inPass = false;
        if (curLayer) curLayer.hash = H;
        if (curLayer !== overlay) { carryState(curLayer.ctx, overlay.ctx); curLayer = overlay; cur = overlay.ctx; H = overlay.hash; }
        sprites.forEach(function (sp, key) {
            if (sp.pass !== passNo) { dropSprite(sp); sprites.delete(key); }
        });
        stats.passes++;
        stats.lastPassMs = performance.now() - passStart;
        stats.sprites = sprites.size;
        if (app) syncScene();
    };

    // ------------------------------------------------------------------------------------------
    // 6. OasisW scene objects
    // ------------------------------------------------------------------------------------------
    var app = null, device = null, battlefield = null, cameraEntity = null, groundEntity = null, overlayEntity = null,
        unitsRoot = null, quadMesh = null, layoutDirty = true, game = null;
    var ring = { dirty: true, entity: null, pulse: null, surface: null, pulseSurface: null, radius: -1, unitKey: null, visible: false };
    var ringColor = new Float32Array(3);

    function ensureTexture(layer) {
        var c = layer.canvas;
        if (layer.texture && (layer.gpuW !== c.width || layer.gpuH !== c.height)) { layer.texture.destroy(); layer.texture = null; }
        if (!layer.texture) {
            layer.texture = new pc.Texture(device, {
                name: 'cw-' + layer.name, width: c.width, height: c.height, format: pc.PIXELFORMAT_RGBA8,
                mipmaps: false, minFilter: pc.FILTER_LINEAR, magFilter: pc.FILTER_LINEAR,
                addressU: pc.ADDRESS_CLAMP_TO_EDGE, addressV: pc.ADDRESS_CLAMP_TO_EDGE,
                flipY: false, premultiplyAlpha: true
            });
            layer.texture.setSource(c);
            layer.gpuW = c.width; layer.gpuH = c.height;
            if (layer.material) {
                layer.material.emissiveMap = layer.texture;
                if (layer.transparent) layer.material.opacityMap = layer.texture;
                layer.material.update();
            }
            return true;
        }
        return false;
    }
    function makeMaterial(layer) {
        var m = new pc.StandardMaterial();
        m.name = 'cw-' + layer.name;
        m.useLighting = false; m.useFog = false; m.useSkybox = false;
        if ('useTonemap' in m) m.useTonemap = false;
        m.diffuse = new pc.Color(0, 0, 0);
        m.emissive = new pc.Color(1, 1, 1);
        m.emissiveMap = layer.texture;
        if (layer.transparent) {
            m.opacityMap = layer.texture;
            m.opacityMapChannel = 'a';
            m.blendType = pc.BLEND_NORMAL;
            // Canvas pixels are premultiplied; blend them as such so soft edges stay clean when scaled.
            if (pc.BlendState) {
                m.blendState = new pc.BlendState(true, pc.BLENDEQUATION_ADD, pc.BLENDMODE_ONE, pc.BLENDMODE_ONE_MINUS_SRC_ALPHA,
                    pc.BLENDEQUATION_ADD, pc.BLENDMODE_ZERO, pc.BLENDMODE_ONE);
            }
            m.depthWrite = false;
        }
        m.cull = pc.CULLFACE_NONE;
        m.update();
        layer.material = m;
        return m;
    }
    function makeQuadEntity(name, layer, parent) {
        ensureTexture(layer);
        if (!layer.material) makeMaterial(layer);
        var e = new pc.Entity(name);
        var mi = new pc.MeshInstance(quadMesh, layer.material, e);
        e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: false });
        parent.addChild(e);
        layer.entity = e;
        return e;
    }
    function dropSprite(sp) {
        if (sp.entity) { sp.entity.destroy(); sp.entity = null; }
        if (sp.material) { sp.material.destroy(); sp.material = null; }
        if (sp.texture) { sp.texture.destroy(); sp.texture = null; }
    }
    function dropAllSprites() {
        sprites.forEach(dropSprite);
        sprites.clear();
    }
    function upload(layer) {
        if (!ensureTexture(layer)) layer.texture.upload();
        layer.shown = layer.hash;
    }

    V.attach = function (application, battlefieldEntity, camEntity) {
        app = application; device = app.graphicsDevice; battlefield = battlefieldEntity;
        quadMesh = new pc.Mesh(device);
        quadMesh.setPositions([-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5]);
        quadMesh.setNormals([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]);
        quadMesh.setUvs(0, [0, 0, 1, 0, 1, 1, 0, 1]);
        quadMesh.setIndices([0, 2, 1, 0, 3, 2]);
        quadMesh.update();

        cameraEntity = camEntity || app.root.findByName('BattleCamera');
        if (!cameraEntity) {
            cameraEntity = new pc.Entity('BattleCamera');
            cameraEntity.addComponent('camera', {});
            app.root.addChild(cameraEntity);
        }
        var cam = cameraEntity.camera;
        cam.projection = pc.PROJECTION_ORTHOGRAPHIC;
        cam.clearColor = new pc.Color(26 / 255, 26 / 255, 46 / 255, 1);
        cam.nearClip = 0.1; cam.farClip = 500;
        cam.frustumCulling = false;
        // The textures hold display (sRGB) colours. The material decodes them and the camera encodes them
        // again, so the picture on screen equals the picture in the texture and blending stays in display space.
        if (pc.GAMMA_SRGB !== undefined) cam.gammaCorrection = pc.GAMMA_SRGB;
        if (pc.TONEMAP_NONE !== undefined) cam.toneMapping = pc.TONEMAP_NONE; else if (pc.TONEMAP_LINEAR !== undefined) cam.toneMapping = pc.TONEMAP_LINEAR;
        cameraEntity.setLocalEulerAngles(-90, 0, 0);

        function child(name) {
            var e = battlefield.findByName(name);
            if (!e) { e = new pc.Entity(name); battlefield.addChild(e); }
            return e;
        }
        unitsRoot = child('Units');
        var groundHolder = child('Ground'), overlayHolder = child('Effects');
        if (!ground) resizeBattlefield();
        groundEntity = makeQuadEntity('GroundSurface', ground, groundHolder);
        overlayEntity = makeQuadEntity('EffectSurface', overlay, overlayHolder);
        overlayEntity.enabled = false;
        ring.holder = child('Selection');
        layoutDirty = true;
        V.attached = true;
        if (game) { try { window.render(); } catch (e) { stats.errors++; console.error('[cw-native] render after attach failed', e); } }
        else syncScene();
        console.log('[cw-native] battlefield view attached');
    };

    V.gameReady = function (g) {
        game = g;
        if (g.cell) CELL = g.cell;
    };

    function syncScene() {
        if (!app || !ground) return;
        var gw = logicalW / CELL, gh = logicalH / CELL;
        if (layoutDirty) {
            groundEntity.setLocalScale(gw, 1, gh); groundEntity.setLocalPosition(gw / 2, 0, gh / 2);
            overlayEntity.setLocalScale(gw, 1, gh); overlayEntity.setLocalPosition(gw / 2, 0.6, gh / 2);
            layoutDirty = false;
        }
        if (ground.hash !== ground.shown) { upload(ground); stats.groundUploads++; }
        var now = performance.now();
        sprites.forEach(function (sp) {
            var y = 0.1 + sp.order * 0.0005;
            if (!sp.entity) {
                makeQuadEntity('Unit ' + sp.key, sp, unitsRoot);
                sp.shown = sp.hash; stats.unitUploads++;
            } else if (sp.hash !== sp.shown) { upload(sp); stats.unitUploads++; }
            sp.entity.setLocalScale(sp.cells, 1, sp.cells);
            if (!sp.pos) { sp.pos = { x: sp.wx, z: sp.wz }; sp.tween = null; }
            else if (sp.pos.tx !== sp.wx || sp.pos.tz !== sp.wz) {
                var dx = sp.wx - sp.pos.x, dz = sp.wz - sp.pos.z, dist = Math.sqrt(dx * dx + dz * dz);
                if (dist > 0.01 && V.tweenMoves !== false && !snapAll) sp.tween = { fx: sp.pos.x, fz: sp.pos.z, t0: now, dur: Math.min(0.42, 0.14 + dist * 0.035) * 1000 };
                else { sp.pos.x = sp.wx; sp.pos.z = sp.wz; sp.tween = null; }
            }
            sp.pos.tx = sp.wx; sp.pos.tz = sp.wz; sp.y = y;
            if (!sp.tween) sp.entity.setLocalPosition(sp.pos.x, y, sp.pos.z);
        });
        snapAll = false;
        syncOverlay();
        syncRing();
    }
    function syncOverlay() {
        if (curLayer === overlay) overlay.hash = H;
        var used = overlay.hash !== SEED;
        if (overlay.hash !== overlay.shown) {
            if (used) { upload(overlay); stats.overlayUploads++; } else overlay.shown = overlay.hash;
        }
        if (overlayEntity.enabled !== used) overlayEntity.enabled = used;
    }

    // ---- selection ring: drawn once, animated by the engine ------------------------------------
    V.setSelection = function (sel) { ring.next = sel; ring.changed = true; };
    function paintRing(surface, radius, dashed) {
        var x = surface.ctx, size = surface.canvas.width;
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, size, size);
        x.setTransform(ratio, 0, 0, ratio, size / 2, size / 2);
        x.beginPath();
        if (dashed) { x.strokeStyle = '#ffd700'; x.lineWidth = 3; x.setLineDash([5, 3]); x.arc(0, 0, radius, 0, Math.PI * 2); }
        else { x.strokeStyle = 'rgb(255,215,0)'; x.lineWidth = 1.5; x.setLineDash([]); x.arc(0, 0, radius + 4, 0, Math.PI * 2); }
        x.stroke();
        surface.hash = (surface.hash + 1) | 0;
    }
    function syncRing() {
        if (!app || !ring.holder) return;
        var sel = ring.next;
        if (!sel) { if (ring.entity) { ring.entity.enabled = false; ring.pulse.enabled = false; } ring.visible = false; return; }
        var size = Math.max(2, Math.round(3 * CELL * ratio));
        if (!ring.surface || ring.surface.canvas.width !== size) {
            if (ring.surface) { dropSprite(ring.surface); dropSprite(ring.pulseSurface); }
            ring.surface = newSurface('selection-ring', size, size, true);
            ring.pulseSurface = newSurface('selection-pulse', size, size, true);
            ring.entity = null; ring.pulse = null; ring.radius = -1;
        }
        if (ring.radius !== sel.r || ring.dirty) {
            paintRing(ring.surface, sel.r, true); paintRing(ring.pulseSurface, sel.r, false);
            ring.radius = sel.r; ring.dirty = false;
            if (ring.entity) { upload(ring.surface); upload(ring.pulseSurface); }
        }
        if (!ring.entity) {
            ring.entity = makeQuadEntity('SelectionRing', ring.surface, ring.holder);
            ring.pulse = makeQuadEntity('SelectionPulse', ring.pulseSurface, ring.holder);
            ring.entity.setLocalScale(3, 1, 3); ring.pulse.setLocalScale(3, 1, 3);
        }
        ring.entity.enabled = true; ring.pulse.enabled = true; ring.visible = true;
        ring.x = sel.cx / CELL; ring.z = sel.cy / CELL; ring.followKey = sel.key;
    }

    // ---- per frame: camera follows the page layout; tweens; engine-side animation ---------------
    var lastClip = '', lastRect = '';
    function hideView() {
        if (cameraEntity && cameraEntity.enabled) cameraEntity.enabled = false;
        lastRect = '';
        setClip('inset(100%)');
    }
    function setClip(v) {
        if (v === lastClip) return;
        lastClip = v;
        var host = window.CWBoot && window.CWBoot.host;
        if (host) host.style.clipPath = v;
    }
    V.update = function (dt) {
        if (!app || !V.canvas || !ground) return;
        // effects painted between passes
        if (!inPass) syncOverlay();

        var now = performance.now();
        sprites.forEach(function (sp) {
            if (!sp.tween || !sp.entity) return;
            var k = (now - sp.tween.t0) / sp.tween.dur;
            if (k >= 1) { sp.pos.x = sp.pos.tx; sp.pos.z = sp.pos.tz; sp.tween = null; }
            else { k = 1 - (1 - k) * (1 - k) * (1 - k); sp.pos.x = sp.tween.fx + (sp.pos.tx - sp.tween.fx) * k; sp.pos.z = sp.tween.fz + (sp.pos.tz - sp.tween.fz) * k; }
            sp.entity.setLocalPosition(sp.pos.x, sp.y, sp.pos.z);
        });
        if (ring.visible && ring.entity) {
            var rx = ring.x, rz = ring.z, follow = ring.followKey !== undefined && sprites.get(String(ring.followKey));
            if (follow && follow.pos) { rx += follow.pos.x - follow.wx; rz += follow.pos.z - follow.wz; }
            ring.entity.setLocalPosition(rx, 0.8, rz);
            ring.pulse.setLocalPosition(rx, 0.81, rz);
            var pulse = Math.sin(Date.now() / 300) * 0.3 + 0.7;
            var pmi = ring.pulse.render && ring.pulse.render.meshInstances[0];
            if (pmi) {
                // premultiplied picture: fade colour and coverage together
                ringColor[0] = ringColor[1] = ringColor[2] = pulse;
                pmi.setParameter('material_emissive', ringColor);
                pmi.setParameter('material_opacity', pulse);
            }
        }

        // Where is the battlefield on the page right now?
        var engineCanvas = device.canvas;
        var er = engineCanvas.getBoundingClientRect();
        var rc = V.canvas.getBoundingClientRect();
        if (!(rc.width > 1 && rc.height > 1 && er.width > 1 && er.height > 1)) { hideView(); return; }
        var area = V.canvas.closest('.game-area');
        var l = rc.left, t = rc.top, r = rc.right, b = rc.bottom;
        if (area) {
            var ra = area.getBoundingClientRect();
            var al = ra.left + area.clientLeft, at = ra.top + area.clientTop;
            l = Math.max(l, al); t = Math.max(t, at);
            r = Math.min(r, al + area.clientWidth); b = Math.min(b, at + area.clientHeight);
        }
        l = Math.max(l, er.left); t = Math.max(t, er.top); r = Math.min(r, er.right); b = Math.min(b, er.bottom);
        if (r - l < 1 || b - t < 1) { hideView(); return; }
        if (!cameraEntity.enabled) cameraEntity.enabled = true;
        var gw = logicalW / CELL, gh = logicalH / CELL;
        var x0 = (l - rc.left) / rc.width * gw, x1 = (r - rc.left) / rc.width * gw;
        var z0 = (t - rc.top) / rc.height * gh, z1 = (b - rc.top) / rc.height * gh;
        var dw = device.width, dh = device.height;
        var key = l + ',' + t + ',' + r + ',' + b + ',' + er.width + ',' + er.height + ',' + dw + ',' + dh + ',' + x0 + ',' + z0 + ',' + x1 + ',' + z1;
        if (key !== lastRect) {
            lastRect = key;
            var cam = cameraEntity.camera;
            // The engine turns the camera rectangle into whole pixels by rounding down, so the rectangle is
            // given as whole pixels plus a quarter: 28.99999 must not become 28 and move the picture by a pixel.
            var sx = dw / er.width, sy = dh / er.height;
            var pl = Math.round((l - er.left) * sx), pr = Math.round((r - er.left) * sx);
            var pt = Math.round((t - er.top) * sy), pb = Math.round((b - er.top) * sy);
            if (pr - pl < 1 || pb - pt < 1) { hideView(); lastRect = ''; return; }
            var vx = (pl + 0.25) / dw, vy = (dh - pb + 0.25) / dh, vw = (pr - pl + 0.25) / dw, vh = (pb - pt + 0.25) / dh;
            cam.rect = new pc.Vec4(vx, vy, vw, vh);
            cam.scissorRect = new pc.Vec4(vx, vy, vw, vh);
            // ...and the camera looks at exactly the part of the battlefield that those pixels cover.
            x0 = (er.left + pl / sx - rc.left) / rc.width * gw; x1 = (er.left + pr / sx - rc.left) / rc.width * gw;
            z0 = (er.top + pt / sy - rc.top) / rc.height * gh; z1 = (er.top + pb / sy - rc.top) / rc.height * gh;
            cam.orthoHeight = (z1 - z0) / 2;
            cameraEntity.setLocalPosition((x0 + x1) / 2, 100, (z0 + z1) / 2);
            setClip('inset(' + (t - er.top) + 'px ' + (er.right - r) + 'px ' + (er.bottom - b) + 'px ' + (l - er.left) + 'px)');
        }
    };

    V.debug = function () {
        return {
            attached: !!V.attached, ratio: ratio, logical: [logicalW, logicalH], sprites: sprites.size, stats: stats,
            overlayUsed: overlay ? overlay.hash !== SEED : false, clip: lastClip, ring: ring.visible
        };
    };

    // ------------------------------------------------------------------------------------------
    // 7. OasisW script component: put it on the "Battlefield" entity of the scene.
    // ------------------------------------------------------------------------------------------
    if (typeof pc !== 'undefined' && pc.createScript) {
        var BattleView = pc.createScript('cwBattleView');
        BattleView.prototype.initialize = function () {
            V.attach(this.app, this.entity, this.app.root.findByName('BattleCamera'));
        };
        BattleView.prototype.update = function (dt) {
            V.update(dt);
        };
    }
})();
