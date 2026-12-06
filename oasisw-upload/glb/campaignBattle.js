// 냉전 캠페인 전투 — PlayCanvas 전투 스크립트 (맵 41개 선택)
// 필요한 에셋: campaign_maps.json, map_<키>.glb 41개, unit_<종류>_<0|1>.glb 30개 (0=바르샤바, 1=NATO)
var CampaignBattle = pc.createScript('campaignBattle');

CampaignBattle.attributes.add('aiWarsaw', { type: 'boolean', default: true, title: '바르샤바 AI' });
CampaignBattle.attributes.add('startMap', { type: 'string', default: 'campaign1_new_battlefield', title: '시작 맵 키' });
CampaignBattle.attributes.add('showTitle', { type: 'boolean', default: true, title: '시작 화면 표시' });

var UB = {
    // 배치 순서(본부 → 후방 → 전방). 바르샤바는 하인드, NATO는 코브라
    ROSTER: ['hq', 'howitzer', 'mortargun', 'aa_vehicle', 'AIR', 'engineer', 'trench', 'recon', 'atgm', 'shock', 'light', 'medium', 'mbt', 'tank_destroyer', 'apc'],
    // 함상전(항모 갑판 등): 전차·포병 대신 보병·대전차·대공·헬기
    ROSTER_NAVAL: ['hq', 'AIR', 'aa_vehicle', 'atgm', 'recon', 'engineer', 'trench', 'shock', 'atgm', 'trench', 'shock', 'recon', 'engineer', 'shock', 'trench'],
    // 배치하기 좋은 칸(열린 땅·도로·갑판)과 피할 칸(건물·숲·험지)
    GOOD: { plain: 0, road: 0, plaza: 0, park: 0.3, runway: 0, apron: 0, airport: 0.2, paddy: 0.6, settle: 0.8, trench: 0.4, berm: 0.4, rubble: 0.6, deck: 0, deckWalk: 0, deckRunway: 0, hangarBay: 0.3, bridge: 1.5, plateau: 0.8 },
    BAD: 4,
    SCALE: 0.72,
    // 종류: 이름(NATO, 바르샤바), 분류, 이동력, 체력, 공격, 사거리
    ST: {
        hq: ['NATO 야전본부', '바르샤바 조약군 야전본부', 'structure', 0, 220, 0, 0],
        shock: ['제10충격보병사단', '제10충격보병사단', 'infantry', 2, 100, 32, 1],
        trench: ['제21방어보병사단', '제21방어보병사단', 'infantry', 2, 125, 24, 1],
        recon: ['제7정찰대대', '제7정찰대대', 'infantry', 3, 75, 20, 2],
        atgm: ['대전차 미사일 분대', '9M113 콩쿠르스 분대', 'infantry', 2, 75, 40, 2],
        engineer: ['제12전투공병대대', '제12전투공병대대', 'infantry', 2, 95, 26, 1],
        light: ['M41 워커 불독', 'PT-76', 'tank', 5, 95, 30, 1],
        medium: ['M60 Patton', 'T-55A', 'tank', 4, 125, 38, 1],
        mbt: ['M1 Abrams', 'T-72', 'tank', 4, 150, 48, 1],
        tank_destroyer: ['FV101 스콜피온 구축전차', 'ASU-85 구축전차', 'tank', 4, 105, 50, 2],
        apc: ['M113 병력수송장갑차', 'BTR-80 병력수송장갑차', 'tank', 5, 105, 20, 1],
        howitzer: ['곡사포', '곡사포', 'artillery', 2, 80, 46, 3],
        mortargun: ['박격포대', '박격포대', 'artillery', 2, 70, 34, 3],
        aa_vehicle: ['M35 대공트럭', '우랄 ZU-23-2 대공트럭', 'tank', 4, 90, 26, 2],
        cobra: ['AH-1S 코브라', 'AH-1S 코브라', 'air', 6, 110, 44, 2],
        hind: ['Mi-24D 하인드', 'Mi-24D 하인드', 'air', 6, 120, 44, 2]
    },
    SIDE: ['바르샤바 조약군', 'NATO'],
    HOVER: 0.62
};

CampaignBattle.prototype.initialize = function () {
    var app = this.app, self = this;
    this.units = []; this.turn = 1; this.side = 1; this.busy = false; this.sel = null; this.reach = null; this.over = false;
    this.time = 0; this.fx = [];
    // 기존 카메라·조명 끄기
    app.root.findComponents('camera').forEach(function (c) { c.enabled = false; });
    app.root.findComponents('light').forEach(function (l) { l.enabled = false; });
    this.setupScene();
    this.setupUI();
    this.setupTitle();
    this.setupInput();
    this.loadAssets(function () {
        var sel = self.ui.mapSel, cnt = {};
        self.MAPS.forEach(function (m) { cnt[m.name] = (cnt[m.name] || 0) + 1; });
        self.MAPS.forEach(function (m) { var mm = /제[0-9]+임무/.exec(m.desc || ''); m.label = m.name + (cnt[m.name] > 1 && mm ? ' (' + mm[0] + ')' : ''); });
        self.MAPS.forEach(function (m, i) { var o = document.createElement('option'); o.value = m.key; o.textContent = (i + 1) + '. ' + m.label + ' (' + m.W + '×' + m.H + ')'; sel.appendChild(o); });
        var start = self.MAPS.some(function (m) { return m.key === self.startMap; }) ? self.startMap : self.MAPS[0].key;
        sel.value = start; self.startMapKey(start);
        if (self.showTitle) self.openTitle(); else self.ui.panel.style.display = self.ui.log.style.display = '';
    });
};

// ───────── 시작 화면 (원본 홈 화면 구성) ─────────
CampaignBattle.prototype.setupTitle = function () {
    var self = this, css = document.createElement('style');
    css.textContent = '.ct{position:fixed;inset:0;z-index:20;display:none;align-items:flex-start;justify-content:center;overflow:auto;background:radial-gradient(ellipse at 50% 30%,#1b2a3399,#0b1116dd 75%);font-family:"Malgun Gothic",sans-serif;color:#e8e2cf}' +
        '.ct-in{width:min(640px,92vw);padding:26px 0 40px;text-align:center}.ct-kick{letter-spacing:.42em;font-size:12px;color:#c9a65a}' +
        '.ct h1{margin:14px 0 0;font-size:clamp(44px,9vw,74px);line-height:1;color:#f3e6c4;letter-spacing:.04em;text-shadow:0 3px 0 #8a6a2c,0 8px 24px #000}' +
        '.ct h2{margin:8px 0 0;font-size:clamp(20px,4vw,30px);letter-spacing:.42em;color:#d6a94c;font-weight:700}.ct p{color:#b8c0b8;line-height:1.7;margin:18px 0}' +
        '.ct-vs{display:flex;gap:14px;justify-content:center;align-items:center;margin:16px 0 22px;color:#6f7d80;font-size:13px}.ct-vs span{padding:9px 20px;border-radius:7px;font-weight:700;font-size:14px}' +
        '.ct-n{border:1px solid #6b6040;color:#e9c97a;background:#1d2420}.ct-w{border:1px solid #6b3530;color:#f0938a;background:#261a1a}' +
        '.ct button{font-family:inherit;cursor:pointer;border-radius:8px;transition:filter .15s}.ct button:hover{filter:brightness(1.12)}' +
        '.ct-main{width:100%;padding:16px;border:1px solid #f0d488;background:linear-gradient(#f2d488,#c9a24f);color:#2b2111;font-size:22px;font-weight:800;box-shadow:0 4px 18px #0007}.ct-main small{display:block;font-size:12px;font-weight:400;margin-top:4px;color:#4a3a1c}' +
        '.ct-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.ct-sec{padding:16px;border:1px solid #b99a55;background:linear-gradient(#8f7a4a,#6b5a34);color:#fff6dc;font-size:20px;font-weight:800}' +
        '.ct-hr{height:1px;background:#3a4a48;margin:14px 0}.ct-sub{padding:12px;border:1px solid #3e6a50;background:#1d3328;color:#dfe8d8;font-size:15px}' +
        '.ct-foot{margin-top:22px;font-size:11px;letter-spacing:.3em;color:#56625f}' +
        '.ct-list{display:none;text-align:left;margin-top:12px;max-height:46vh;overflow:auto;background:#0e1513e6;border:1px solid #3a4a48;border-radius:8px;padding:10px}' +
        '.ct-list h3{margin:10px 4px 6px;font-size:13px;color:#d6a94c}.ct-list button{display:inline-block;margin:3px;padding:7px 10px;border:1px solid #4a5a50;background:#1d2a25;color:#e8ecdc;font-size:13px}' +
        '.ct-help{display:none;text-align:left;margin-top:12px;background:#0e1513e6;border:1px solid #3a4a48;border-radius:8px;padding:12px 16px;line-height:1.75;font-size:14px;color:#cfd6cc}';
    document.head.appendChild(css);
    var t = document.createElement('div'); t.className = 'ct';
    t.innerHTML = '<div class="ct-in"><div class="ct-kick">TACTICAL COMMAND</div><h1>COLD WAR</h1><h2>IRON FRONT</h2>' +
        '<p>냉전의 두 강대 진영을 지휘하여 전선을 돌파하고 본부를 지키십시오.<br>기갑·보병·포병·항공 전력이 한 전장에서 충돌합니다.</p>' +
        '<div class="ct-vs"><span class="ct-n">◆ NATO 연합군</span>VS<span class="ct-w">★ 바르샤바 조약군</span></div>' +
        '<button class="ct-main" data-a="now">바로 시작<small>NATO · 본부전 · 시가지 · 3D</small></button>' +
        '<div class="ct-row"><button class="ct-sec" data-a="quick">빠른 전투</button><button class="ct-sec" data-a="camp">캠페인</button></div>' +
        '<div class="ct-list" id="ctList"></div><div class="ct-hr"></div>' +
        '<div class="ct-row"><button class="ct-sub" data-a="help">게임 방법</button><button class="ct-sub" data-a="resume">전투로 돌아가기</button></div>' +
        '<div class="ct-help" id="ctHelp"><b>목표</b> — 적 본부를 파괴하거나 적 부대를 모두 격파하면 승리합니다.<br>' +
        '<b>조작</b> — 아군 유닛 클릭 → 파란 칸으로 이동, 빨간 칸의 적을 클릭해 공격합니다. 한 턴에 유닛마다 이동 1번·공격 1번.<br>' +
        '<b>지형</b> — 칸마다 방어 보너스와 이동 비용이 다릅니다. 강·바다·절벽은 지나갈 수 없고, 헬기는 지형을 무시합니다.<br>' +
        '<b>상성</b> — 대전차·구축전차는 전차에 강하고, 대공트럭은 헬기에 강합니다. 공격받은 유닛은 사거리 안이면 반격합니다.<br>' +
        '<b>카메라</b> — 드래그 회전 · 우클릭 드래그 이동 · 휠 확대 · Space 턴 종료</div>' +
        '<div class="ct-foot">SINGLE PLAYER · TURN BASED STRATEGY · 3D</div></div>';
    document.body.appendChild(t); this.ui.title = t;
    t.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        var a = b.getAttribute('data-a'), k = b.getAttribute('data-k');
        if (k) return self.enterBattle(k);
        if (a === 'now') self.enterBattle(self.MAPS.some(function (m) { return m.key === 'urban'; }) ? 'urban' : self.MAPS[0].key);
        else if (a === 'quick') { var land = self.MAPS.filter(function (m) { return !m.naval; }); self.enterBattle(land[Math.floor(Math.random() * land.length)].key); }
        else if (a === 'camp') { var l = t.querySelector('#ctList'); l.style.display = l.style.display === 'block' ? 'none' : 'block'; t.querySelector('#ctHelp').style.display = 'none'; }
        else if (a === 'help') { var h = t.querySelector('#ctHelp'); h.style.display = h.style.display === 'block' ? 'none' : 'block'; t.querySelector('#ctList').style.display = 'none'; }
        else if (a === 'resume') self.closeTitle();
    });
};

CampaignBattle.prototype.openTitle = function () {
    var self = this, l = this.ui.title.querySelector('#ctList');
    if (!l.childNodes.length) {
        var groups = {}, order = [];
        this.MAPS.forEach(function (m, i) { var g = m.themeLabel || '기타'; if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push('<button data-k="' + m.key + '">' + (i + 1) + '. ' + m.label + '</button>'); });
        l.innerHTML = order.map(function (g) { return '<h3>' + g + '</h3>' + groups[g].join(''); }).join('');
    }
    this.deselect(); this.titleOn = true; this.ui.title.style.display = 'flex';
    this.ui.panel.style.display = 'none'; this.ui.log.style.display = 'none'; this.ui.layer.style.display = 'none';
    this.ui.title.querySelector('[data-a="resume"]').style.visibility = this.started ? 'visible' : 'hidden';
};

CampaignBattle.prototype.closeTitle = function () {
    this.titleOn = false; this.ui.title.style.display = 'none';
    this.ui.panel.style.display = ''; this.ui.log.style.display = ''; this.ui.layer.style.display = '';
};

CampaignBattle.prototype.enterBattle = function (key) {
    if (this.busy) return;
    this.closeTitle(); this.started = true; this.startMapKey(key);
};

// 맵 열기: 이전 맵·유닛 정리 → 맵 GLB 불러오기 → 자동 배치
CampaignBattle.prototype.startMapKey = function (key) {
    var self = this;
    if (this.busy) return;
    var M = this.MAPS.filter(function (m) { return m.key === key; })[0]; if (!M) return;
    this.deselect();
    this.units.forEach(function (u) { u.root.destroy(); u.bar.remove(); });
    this.units = []; this.fx = []; this.turn = 1; this.side = 1; this.over = false; this.ui.win.style.display = 'none';
    if (this.mapEnt) { this.mapEnt.destroy(); this.mapEnt = null; }
    this.M = M; this.ui.mapSel.value = key; this.ui.log.innerHTML = ''; this.ui.desc.textContent = (M.themeLabel || '') + (M.desc ? ' · ' + M.desc : '');
    this.log(M.name + ' 불러오는 중…'); this.busy = true;
    var n = 'map_' + key + '.glb', a = this.findAsset(n);
    var go = function () {
        self.busy = false;
        if (a && a.resource) {
            self.mapEnt = self.instantiate(n); self.mapEnt.name = 'Map_' + key; self.app.root.addChild(self.mapEnt);
        } else console.error('campaignBattle: asset not found ' + n);
        var o = self.orbit, size = Math.max(M.W, M.H) * M.step[0];
        o.target.set(self.wx((M.W - 1) / 2), M.baseY, self.wz((M.H - 1) / 2 + 0.6)); o.dist = size * 1.6; o.yaw = 0; o.pitch = 52; o.goal = null;
        self.deploy();
        self.log(M.name + ' — 전투 시작. NATO 차례입니다. 아군 유닛을 클릭하세요.'); self.refreshUI();
    };
    if (!a) { go(); return; }
    this.assetMap[n] = a;
    if (a.loaded) go(); else { a.ready(go); this.app.assets.load(a); }
};

// ───────── 장면 ─────────
CampaignBattle.prototype.setupScene = function () {
    var app = this.app;
    app.scene.ambientLight = new pc.Color(0.52, 0.53, 0.5);
    var cam = new pc.Entity('BattleCamera');
    cam.addComponent('camera', { clearColor: new pc.Color(0.69, 0.72, 0.71), fov: 40, nearClip: 0.1, farClip: 250 });
    try { cam.camera.toneMapping = pc.TONEMAP_ACES; cam.camera.gammaCorrection = pc.GAMMA_SRGB; } catch (e) { }
    app.root.addChild(cam); this.cam = cam;
    this.orbit = { yaw: 0, pitch: 52, dist: 21, target: new pc.Vec3(0, 0, 1.5) };
    var sun = new pc.Entity('BattleSun');
    sun.addComponent('light', { type: 'directional', color: new pc.Color(1, 0.96, 0.88), intensity: 1.7, castShadows: true, shadowDistance: 45, shadowResolution: 2048, shadowBias: 0.3, normalOffsetBias: 0.05 });
    sun.setEulerAngles(50, 35, 0); app.root.addChild(sun);
    var fill = new pc.Entity('BattleFill');
    fill.addComponent('light', { type: 'directional', color: new pc.Color(0.6, 0.68, 0.8), intensity: 0.45, castShadows: false });
    fill.setEulerAngles(40, 215, 0); app.root.addChild(fill);
    this.mat = {
        move: this.makeMat(new pc.Color(0.35, 0.75, 1), 0.45),
        atk: this.makeMat(new pc.Color(1, 0.3, 0.25), 0.55),
        ring0: this.makeMat(new pc.Color(0.9, 0.25, 0.2), 0.5),
        ring1: this.makeMat(new pc.Color(0.25, 0.5, 1), 0.5),
        sel: this.makeMat(new pc.Color(1, 0.86, 0.3), 0.9),
        tracer: this.makeMat(new pc.Color(1, 0.85, 0.4), 1, true),
        flash: this.makeMat(new pc.Color(1, 0.6, 0.2), 0.85, true)
    };
    this.marks = new pc.Entity('Marks'); app.root.addChild(this.marks);
};

CampaignBattle.prototype.makeMat = function (c, op, emis) {
    var m = new pc.StandardMaterial();
    m.diffuse = c; m.emissive = emis ? c : new pc.Color(c.r * 0.5, c.g * 0.5, c.b * 0.5);
    m.opacity = op; m.blendType = op < 1 ? pc.BLEND_NORMAL : pc.BLEND_NONE; m.depthWrite = op >= 1; m.useLighting = !emis;
    m.update(); return m;
};

CampaignBattle.prototype.findAsset = function (name) {
    var a = this.app.assets.find(name, 'container');
    if (!a) a = this.app.assets.find(name.replace(/\.glb$/, ''), 'template');
    if (!a) a = this.app.assets.find(name);
    return a;
};

CampaignBattle.prototype.loadAssets = function (done) {
    var self = this, names = [];
    UB.ROSTER.forEach(function (t) { [0, 1].forEach(function (s) { names.push('unit_' + self.typeFor(t, s) + '_' + s + '.glb'); }); });
    var left = names.length + 1; this.assetMap = {};
    var ja = this.app.assets.find('campaign_maps.json', 'json') || this.app.assets.find('campaign_maps.json');
    if (!ja) { console.error('campaignBattle: asset not found campaign_maps.json'); this.MAPS = []; left--; }
    else { ja.ready(function () { var r = ja.resource; if (typeof r === 'string') r = JSON.parse(r); self.MAPS = r.maps || r; if (--left === 0) done(); }); this.app.assets.load(ja); }
    names.forEach(function (n) {
        var a = self.findAsset(n);
        if (!a) { console.error('campaignBattle: asset not found ' + n); if (--left === 0) done(); return; }
        self.assetMap[n] = a;
        a.ready(function () { if (--left === 0) done(); });
        self.app.assets.load(a);
    });
};

CampaignBattle.prototype.instantiate = function (n) {
    var a = this.assetMap[n]; if (!a || !a.resource) return new pc.Entity(n + '_missing');
    var e = a.type === 'template' ? a.resource.instantiate() : a.resource.instantiateRenderEntity({ castShadows: true, receiveShadows: true });
    return e;
};

CampaignBattle.prototype.typeFor = function (t, side) { return t === 'AIR' ? (side === 1 ? 'cobra' : 'hind') : t; };

// 자동 배치: NATO는 아래쪽(큰 z), 바르샤바는 위쪽(작은 z)부터 통과 가능한 칸에 채운다
CampaignBattle.prototype.deploy = function () {
    var self = this, M = this.M, list = [], taken = {};
    [1, 0].forEach(function (side) {
        var cells = [];
        for (var z = 0; z < M.H; z++) for (var x = 0; x < M.W; x++) cells.push([x, z]);
        var cx = (M.W - 1) / 2;
        cells.sort(function (a, b) {
            var da = side === 1 ? (M.H - 1 - a[1]) : a[1], db = side === 1 ? (M.H - 1 - b[1]) : b[1];
            return (da - db) * 10 + (Math.abs(a[0] - cx) - Math.abs(b[0] - cx)) * 0.5;
        });
        var pen = function (c) { var k = self.tile(c[0], c[1])[6]; return UB.GOOD[k] !== undefined ? UB.GOOD[k] : UB.BAD; };
        var depth = function (c) { return side === 1 ? (M.H - 1 - c[1]) : c[1]; };
        var land = cells.filter(function (c) { return self.pass(c[0], c[1]); });
        land.sort(function (a, b) { return (depth(a) + pen(a) * 1.6) - (depth(b) + pen(b) * 1.6) || Math.abs(a[0] - cx) - Math.abs(b[0] - cx); });
        (M.naval ? UB.ROSTER_NAVAL : UB.ROSTER).forEach(function (r) {
            var t = self.typeFor(r, side), air = UB.ST[t][2] === 'air';
            var pool = air ? cells : land, c = null;
            for (var i = 0; i < pool.length; i++) { var k = pool[i][0] + ',' + pool[i][1]; if (!taken[k]) { c = pool[i]; taken[k] = 1; break; } }
            if (c) list.push([t, side, c[0], c[1]]);
        });
    });
    this.spawnAll(list);
};

CampaignBattle.prototype.spawnAll = function (list) {
    var self = this;
    list.forEach(function (d) {
        var st = UB.ST[d[0]];
        var u = { t: d[0], n: d[1], x: d[2], z: d[3], kind: st[2], mp: st[3], hp: st[4], maxhp: st[4], atk: st[5], rng: st[6], air: st[2] === 'air', moved: false, acted: false, name: st[d[1] === 1 ? 0 : 1] };
        u.root = new pc.Entity('U_' + d[0] + '_' + d[1]);
        u.yawE = new pc.Entity('yaw'); u.root.addChild(u.yawE);
        u.model = self.instantiate('unit_' + d[0] + '_' + d[1] + '.glb'); u.yawE.addChild(u.model);
        u.yawE.setLocalScale(UB.SCALE, UB.SCALE, UB.SCALE);
        if (u.air) u.model.setLocalPosition(0, UB.HOVER, 0);
        u.rotor = u.model.findByName('rotor'); u.tail = u.model.findByName('tail'); u.turret = u.model.findByName('turret');
        u.ring = new pc.Entity('ring'); u.ring.addComponent('render', { type: 'cylinder', material: d[1] === 1 ? self.mat.ring1 : self.mat.ring0, castShadows: false });
        u.ring.setLocalScale(0.62, 0.01, 0.62); u.ring.setLocalPosition(0, 0.02, 0); u.root.addChild(u.ring);
        u.yaw = d[1] === 1 ? 0 : 180; u.yawE.setLocalEulerAngles(0, u.yaw, 0);
        u.root.setPosition(self.wx(u.x), self.th(u.x, u.z), self.wz(u.z));
        self.app.root.addChild(u.root);
        u.bar = document.createElement('div'); u.bar.className = 'ub-bar ' + (d[1] === 1 ? 'n' : 'w'); u.bar.innerHTML = '<i></i>';
        self.ui.layer.appendChild(u.bar);
        self.units.push(u);
    });
};

// 맵 데이터: tiles[z][x] = [지형id, 통과(1/0), 방어, 이동비용, 높이, 이름]
CampaignBattle.prototype.wx = function (x) { return this.M.origin[0] + x * this.M.step[0]; };
CampaignBattle.prototype.wz = function (z) { return this.M.origin[1] + z * this.M.step[1]; };
CampaignBattle.prototype.tile = function (x, z) { return this.M.tiles[z][x]; };
CampaignBattle.prototype.th = function (x, z) { return this.inB(x, z) ? this.tile(x, z)[4] : 0; };
CampaignBattle.prototype.pass = function (x, z) { return this.tile(x, z)[1] === 1; };
CampaignBattle.prototype.terr = function (x, z) { var t = this.tile(x, z); return { name: t[5], def: t[2], mc: t[1] ? t[3] : 99 }; };
CampaignBattle.prototype.unitAt = function (x, z) { for (var i = 0; i < this.units.length; i++) { var u = this.units[i]; if (u.hp > 0 && u.x === x && u.z === z) return u; } return null; };
CampaignBattle.prototype.inB = function (x, z) { return this.M && x >= 0 && z >= 0 && x < this.M.W && z < this.M.H; };

// ───────── 규칙 ─────────
CampaignBattle.prototype.calcReach = function (u) {
    var self = this, dist = {}, prev = {}, open = [[0, u.x, u.z]], key = function (x, z) { return x + ',' + z; };
    dist[key(u.x, u.z)] = 0;
    while (open.length) {
        open.sort(function (a, b) { return a[0] - b[0]; });
        var c = open.shift(), d = c[0];
        if (d > dist[key(c[1], c[2])]) continue;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) {
            var nx = c[1] + o[0], nz = c[2] + o[1]; if (!self.inB(nx, nz)) return;
            var occ = self.unitAt(nx, nz); if (occ && occ.n !== u.n && !u.air) return;
            var nd = d + (u.air ? 1 : self.terr(nx, nz).mc); if (nd > u.mp) return;
            var k = key(nx, nz); if (dist[k] === undefined || nd < dist[k]) { dist[k] = nd; prev[k] = key(c[1], c[2]); open.push([nd, nx, nz]); }
        });
    }
    delete dist[key(u.x, u.z)];
    Object.keys(dist).forEach(function (k) { var p = k.split(',').map(Number); if (self.unitAt(p[0], p[1])) delete dist[k]; });
    return { dist: dist, prev: prev };
};

CampaignBattle.prototype.canHit = function (a, b) {
    if (a.atk <= 0 || b.hp <= 0 || a.n === b.n) return false;
    var d = Math.abs(a.x - b.x) + Math.abs(a.z - b.z);
    if (d > a.rng) return false;
    if (b.air && !(a.air || a.t === 'aa_vehicle' || a.kind === 'infantry')) return false;
    return true;
};

CampaignBattle.prototype.damage = function (a, b) {
    var m = 1;
    if (b.air && a.t === 'aa_vehicle') m = 1.9;
    else if (b.air && a.kind === 'infantry') m = 0.45;
    if (b.kind === 'tank' && (a.t === 'atgm' || a.t === 'tank_destroyer')) m *= 1.45;
    if (b.kind === 'infantry' && a.kind === 'artillery') m *= 1.25;
    var def = b.air ? 0 : this.terr(b.x, b.z).def;
    return Math.max(1, Math.round(a.atk * m * (1 - def / 100) * (0.85 + Math.random() * 0.3)));
};

// ───────── 입력 ─────────
CampaignBattle.prototype.setupInput = function () {
    var self = this, app = this.app, m = app.mouse;
    if (!m) return;
    m.disableContextMenu();
    var down = null, drag = false;
    m.on(pc.EVENT_MOUSEDOWN, function (e) { down = { x: e.x, y: e.y, b: e.button }; drag = false; });
    m.on(pc.EVENT_MOUSEMOVE, function (e) {
        if (!down) { self.hoverTile(e.x, e.y); return; }
        if (Math.abs(e.x - down.x) + Math.abs(e.y - down.y) > 5) drag = true;
        if (!drag) return;
        if (down.b === pc.MOUSEBUTTON_LEFT && !e.event.shiftKey) { self.orbit.yaw -= e.dx * 0.3; self.orbit.pitch = pc.math.clamp(self.orbit.pitch + e.dy * 0.25, 18, 85); }
        else self.pan(e.dx, e.dy);
    });
    m.on(pc.EVENT_MOUSEUP, function (e) {
        if (down && !drag && e.button === pc.MOUSEBUTTON_LEFT) self.click(e.x, e.y);
        down = null;
    });
    m.on(pc.EVENT_MOUSEWHEEL, function (e) { self.orbit.dist = pc.math.clamp(self.orbit.dist * (e.wheelDelta > 0 ? 0.9 : 1.1), 5, 40); e.event.preventDefault(); });
    if (app.keyboard) app.keyboard.on(pc.EVENT_KEYDOWN, function (e) { if (e.key === pc.KEY_ESCAPE) self.deselect(); if (e.key === pc.KEY_SPACE) self.endTurn(); });
};

CampaignBattle.prototype.pan = function (dx, dy) {
    var o = this.orbit, s = o.dist * 0.0016, y = o.yaw * pc.math.DEG_TO_RAD;
    var rx = Math.cos(y), rz = -Math.sin(y), fx = -Math.sin(y), fz = -Math.cos(y);
    var M = this.M, hx = M ? M.W * M.step[0] / 2 + 2 : 9, hz = M ? M.H * M.step[1] / 2 + 2 : 9;
    o.target.x = pc.math.clamp(o.target.x - (dx * rx - dy * fx) * s, -hx, hx);
    o.target.z = pc.math.clamp(o.target.z - (dx * rz - dy * fz) * s, -hz, hz);
};

CampaignBattle.prototype.pickTile = function (sx, sy) {
    var c = this.cam.camera, a = c.screenToWorld(sx, sy, c.nearClip), b = c.screenToWorld(sx, sy, c.farClip);
    if (Math.abs(b.y - a.y) < 1e-6) return null;
    if (!this.M) return null; var y0 = this.M.baseY || 0, t = (y0 - a.y) / (b.y - a.y); if (t < 0) return null;
    var M = this.M, x = Math.round((a.x + (b.x - a.x) * t - M.origin[0]) / M.step[0]), z = Math.round((a.z + (b.z - a.z) * t - M.origin[1]) / M.step[1]);
    return this.inB(x, z) ? [x, z] : null;
};

CampaignBattle.prototype.hoverTile = function (sx, sy) {
    var p = this.pickTile(sx, sy), el = this.ui.tile;
    if (!p) { el.textContent = '지형: -'; return; }
    var T = this.terr(p[0], p[1]); el.textContent = '지형: ' + T.name + (T.mc >= 99 ? ' (통과 불가)' : ' (방어 +' + T.def + '%, 이동비용 ' + T.mc + ')');
};

CampaignBattle.prototype.click = function (sx, sy) {
    if (this.busy || this.over || this.titleOn) return;
    var p = this.pickTile(sx, sy); if (!p) return;
    var u = this.unitAt(p[0], p[1]), s = this.sel;
    if (u && u.n === this.side && !(this.side === 0 && this.aiWarsaw)) { this.select(u); return; }
    if (!s) { if (u) this.showInfo(u); return; }
    if (u && u.n !== s.n) { if (!s.acted && this.canHit(s, u)) this.doAttack(s, u); else this.log('사거리 밖이거나 공격할 수 없는 대상입니다.'); return; }
    var k = p[0] + ',' + p[1];
    if (!s.moved && this.reach && this.reach.dist[k] !== undefined) this.doMove(s, p[0], p[1]);
};

// ───────── 행동 ─────────
CampaignBattle.prototype.select = function (u) {
    this.deselect(); this.sel = u; u.ring.render.material = this.mat.sel;
    this.reach = u.moved ? null : this.calcReach(u);
    this.drawMarks(); this.showInfo(u);
};

CampaignBattle.prototype.deselect = function () {
    if (this.sel) this.sel.ring.render.material = this.sel.n === 1 ? this.mat.ring1 : this.mat.ring0;
    this.sel = null; this.reach = null; this.clearMarks();
};

CampaignBattle.prototype.clearMarks = function () { var c = this.marks.children.slice(); c.forEach(function (e) { e.destroy(); }); };

CampaignBattle.prototype.mark = function (x, z, mat) {
    var e = new pc.Entity(); e.addComponent('render', { type: 'plane', material: mat, castShadows: false, receiveShadows: false });
    e.setLocalScale(0.92, 1, 0.92); e.setPosition(this.wx(x), this.th(x, z) + 0.05, this.wz(z)); this.marks.addChild(e);
};

CampaignBattle.prototype.drawMarks = function () {
    var self = this, s = this.sel; this.clearMarks(); if (!s) return;
    if (this.reach) Object.keys(this.reach.dist).forEach(function (k) { var p = k.split(',').map(Number); self.mark(p[0], p[1], self.mat.move); });
    if (!s.acted) this.units.forEach(function (e) { if (self.canHit(s, e)) self.mark(e.x, e.z, self.mat.atk); });
};

CampaignBattle.prototype.doMove = function (u, x, z) {
    var self = this, path = [], k = x + ',' + z, start = u.x + ',' + u.z;
    while (k && k !== start) { path.unshift(k.split(',').map(Number)); k = this.reach.prev[k]; }
    this.busy = true; this.clearMarks();
    return this.walk(u, path).then(function () {
        u.moved = true; self.busy = false;
        if (self.sel === u) { self.reach = null; self.drawMarks(); self.showInfo(u); }
        self.refreshUI();
    });
};

CampaignBattle.prototype.walk = function (u, path) {
    var self = this;
    return new Promise(function (res) { u.path = path.slice(); u.onArrive = res; if (!path.length) res(); });
};

CampaignBattle.prototype.face = function (u, tx, tz) {
    var dx = tx - u.root.getPosition().x, dz = tz - u.root.getPosition().z;
    if (Math.abs(dx) + Math.abs(dz) < 1e-4) return;
    u.yawTarget = Math.atan2(-dx, -dz) * pc.math.RAD_TO_DEG;
};

CampaignBattle.prototype.doAttack = function (a, b) {
    var self = this; this.busy = true; this.clearMarks();
    return this.shoot(a, b).then(function () {
        var dmg = self.damage(a, b); b.hp -= dmg; a.acted = true; a.moved = true;
        self.log(a.name + ' → ' + b.name + ' 피해 ' + dmg + (b.hp <= 0 ? ' (격파)' : ''));
        if (b.hp <= 0) return self.kill(b);
        if (self.canHit(b, a)) {
            return self.shoot(b, a).then(function () {
                var c = Math.round(self.damage(b, a) * 0.55); a.hp -= c;
                self.log('  반격: ' + b.name + ' → ' + a.name + ' 피해 ' + c + (a.hp <= 0 ? ' (격파)' : ''));
                if (a.hp <= 0) return self.kill(a);
            });
        }
    }).then(function () {
        self.busy = false; if (self.sel === a) { if (a.hp > 0) { self.drawMarks(); self.showInfo(a); } else self.deselect(); }
        self.checkWin(); self.refreshUI();
    });
};

CampaignBattle.prototype.shoot = function (a, b) {
    var self = this;
    var pb = b.root.getPosition(), pa = a.root.getPosition();
    this.face(a, pb.x, pb.z);
    return this.wait(0.35).then(function () {
        if (a.turret) {
            var wy = Math.atan2(-(pb.x - pa.x), -(pb.z - pa.z)) * pc.math.RAD_TO_DEG;
            a.turret.setLocalEulerAngles(0, wy - a.yaw, 0);
        }
        var from = new pc.Vec3(pa.x, pa.y + (a.air ? UB.HOVER : 0) + 0.25, pa.z), to = new pc.Vec3(pb.x, pb.y + (b.air ? UB.HOVER : 0) + 0.2, pb.z);
        var arc = a.kind === 'artillery' ? 2.2 : 0;
        var tr = new pc.Entity(); tr.addComponent('render', { type: 'sphere', material: self.mat.tracer, castShadows: false });
        tr.setLocalScale(0.07, 0.07, 0.07); self.app.root.addChild(tr);
        a.recoil = 1;
        return new Promise(function (res) {
            self.fx.push({ e: tr, t: 0, dur: arc ? 0.8 : 0.28, from: from, to: to, arc: arc, done: function () { tr.destroy(); self.flash(to); res(); } });
        });
    });
};

CampaignBattle.prototype.flash = function (p) {
    var f = new pc.Entity(); f.addComponent('render', { type: 'sphere', material: this.mat.flash, castShadows: false });
    f.setPosition(p); f.setLocalScale(0.1, 0.1, 0.1); this.app.root.addChild(f);
    this.fx.push({ e: f, t: 0, dur: 0.35, boom: true, done: function () { f.destroy(); } });
};

CampaignBattle.prototype.kill = function (u) {
    var self = this; u.dying = 0;
    return this.wait(0.6).then(function () { u.root.enabled = false; u.bar.style.display = 'none'; if (self.sel === u) self.deselect(); });
};

CampaignBattle.prototype.wait = function (s) { var self = this; return new Promise(function (r) { self.fx.push({ t: 0, dur: s, done: r }); }); };

CampaignBattle.prototype.checkWin = function () {
    if (this.over) return;
    var hq0 = this.units.some(function (u) { return u.t === 'hq' && u.n === 0 && u.hp > 0; });
    var hq1 = this.units.some(function (u) { return u.t === 'hq' && u.n === 1 && u.hp > 0; });
    var any0 = this.units.some(function (u) { return u.n === 0 && u.hp > 0 && u.t !== 'hq'; });
    var any1 = this.units.some(function (u) { return u.n === 1 && u.hp > 0 && u.t !== 'hq'; });
    var w = (!hq0 || !any0) ? 1 : (!hq1 || !any1) ? 0 : -1;
    if (w < 0) return;
    this.over = true; this.ui.win.style.display = 'flex';
    this.ui.win.querySelector('b').textContent = UB.SIDE[w] + ' 승리!';
};

CampaignBattle.prototype.endTurn = function () {
    if (this.busy || this.over || this.titleOn) return;
    this.deselect();
    this.units.forEach(function (u) { u.moved = false; u.acted = false; });
    this.side = 1 - this.side; if (this.side === 1) this.turn++;
    this.log('— ' + this.turn + '턴 ' + UB.SIDE[this.side] + ' 차례 —'); this.refreshUI();
    if (this.side === 0 && this.aiWarsaw) this.runAI();
};

// ───────── AI (바르샤바) ─────────
CampaignBattle.prototype.runAI = function () {
    var self = this, mine = this.units.filter(function (u) { return u.n === 0 && u.hp > 0 && u.t !== 'hq'; });
    this.busy = true;
    var foes = function () { return self.units.filter(function (u) { return u.n === 1 && u.hp > 0; }); };
    var step = function (i) {
        if (self.over || i >= mine.length) { self.busy = false; if (!self.over) self.endTurn(); return; }
        var u = mine[i]; if (u.hp <= 0) return step(i + 1);
        var tgt = function () { var best = null; foes().forEach(function (f) { if (self.canHit(u, f) && (!best || f.hp < best.hp)) best = f; }); return best; };
        var t = tgt(), p = Promise.resolve();
        if (!t && u.mp > 0) {
            var R = self.calcReach(u), bestK = null, bestD = 1e9;
            var fs = foes(); var hq = fs.filter(function (f) { return f.t === 'hq'; })[0];
            Object.keys(R.dist).forEach(function (k) {
                var q = k.split(',').map(Number), d = 1e9;
                fs.forEach(function (f) { var dd = Math.abs(f.x - q[0]) + Math.abs(f.z - q[1]); if (dd < d) d = dd; });
                if (hq) d += 0.15 * (Math.abs(hq.x - q[0]) + Math.abs(hq.z - q[1]));
                d -= self.terr(q[0], q[1]).def / 100;
                if (d < bestD) { bestD = d; bestK = k; }
            });
            if (bestK) {
                var path = [], k = bestK, st = u.x + ',' + u.z;
                while (k && k !== st) { path.unshift(k.split(',').map(Number)); k = R.prev[k]; }
                self.focusOn(u);
                p = self.walk(u, path).then(function () { u.moved = true; });
            }
        }
        p.then(function () { var t2 = tgt(); if (t2) { self.busy = true; return self.doAttack(u, t2).then(function () { self.busy = true; }); } })
            .then(function () { return self.wait(0.15); })
            .then(function () { step(i + 1); });
    };
    this.wait(0.6).then(function () { step(0); });
};

CampaignBattle.prototype.focusOn = function (u) { var p = u.root.getPosition(); this.orbit.goal = new pc.Vec3(p.x, 0, p.z); };

// ───────── UI ─────────
CampaignBattle.prototype.setupUI = function () {
    var self = this, css = document.createElement('style');
    css.textContent = '.ub{position:fixed;font:14px "Malgun Gothic",sans-serif;color:#e8ecdc;z-index:10}' +
        '.ub-panel{left:12px;top:12px;width:290px;background:#141d1be8;border:1px solid #4d6152;border-radius:8px;padding:12px 14px;box-shadow:0 4px 18px #0006}' +
        '.ub-panel h1{font-size:17px;margin:0 0 6px;color:#e8c77a}.ub-panel .box{margin-top:8px;padding:7px 9px;border-radius:6px;background:#0d1412;border:1px solid #33443a;line-height:1.55}' +
        '.ub-panel button{background:#24332c;color:#e8ecdc;border:1px solid #5d7262;border-radius:5px;padding:6px 12px;margin:8px 6px 0 0;cursor:pointer;font:inherit}.ub-panel button:hover{background:#2f4439}' +
        '.ub-log{left:12px;bottom:12px;width:360px;max-height:150px;overflow:auto;background:#0d1412d9;border:1px solid #33443a;border-radius:6px;padding:6px 9px;font-size:12px;line-height:1.5}' +
        '.ub-layer{position:fixed;inset:0;pointer-events:none;z-index:5;overflow:hidden}.ub-bar{position:absolute;width:34px;height:5px;background:#000a;border:1px solid #000;transform:translate(-50%,-50%)}' +
        '.ub-bar i{display:block;height:100%;width:100%}.ub-bar.n i{background:#58a6ff}.ub-bar.w i{background:#ff6b5b}' +
        '.ub-win{inset:0;display:none;align-items:center;justify-content:center;background:#0009;flex-direction:column}.ub-win b{font-size:40px;color:#ffe9a0}.ub-win button{margin-top:14px;padding:8px 18px;font:inherit;cursor:pointer}';
    document.head.appendChild(css);
    var layer = document.createElement('div'); layer.className = 'ub-layer'; document.body.appendChild(layer);
    var p = document.createElement('div'); p.className = 'ub ub-panel';
    p.innerHTML = '<h1>냉전 캠페인 — 하나원픽 3D</h1><select id="ubMap" style="width:100%;margin:2px 0 6px;padding:4px;background:#0d1412;color:#e8ecdc;border:1px solid #4d6152;border-radius:5px;font:inherit"></select><div id="ubDesc" style="font-size:12px;color:#b9c4b0;margin-bottom:6px"></div><div id="ubTurn"></div><div class="box" id="ubSel">유닛을 클릭하세요</div><div class="box" id="ubTile">지형: -</div>' +
        '<button id="ubEnd">턴 종료 (Space)</button><button id="ubMenu">메뉴</button><label style="font-size:12px"><input type="checkbox" id="ubAI"> 바르샤바 AI</label>' +
        '<div style="font-size:12px;color:#9fb0a0;margin-top:6px">좌클릭 선택·이동·공격 · 드래그 회전 · 우클릭 드래그 이동 · 휠 확대</div>';
    document.body.appendChild(p);
    var lg = document.createElement('div'); lg.className = 'ub ub-log'; document.body.appendChild(lg);
    var win = document.createElement('div'); win.className = 'ub ub-win'; win.innerHTML = '<b></b><button>다시 시작</button>'; document.body.appendChild(win);
    win.querySelector('button').onclick = function () { self.startMapKey(self.M.key); };
    this.ui = { mapSel: p.querySelector('#ubMap'), desc: p.querySelector('#ubDesc'), layer: layer, panel: p, turn: p.querySelector('#ubTurn'), sel: p.querySelector('#ubSel'), tile: p.querySelector('#ubTile'), log: lg, win: win };
    p.querySelector('#ubEnd').onclick = function () { self.endTurn(); };
    p.querySelector('#ubMenu').onclick = function () { if (!self.busy) self.openTitle(); };
    this.ui.mapSel.onchange = function () { if (self.busy) { self.ui.mapSel.value = self.M.key; return; } self.startMapKey(self.ui.mapSel.value); };
    var ai = p.querySelector('#ubAI'); ai.checked = this.aiWarsaw; ai.onchange = function () { self.aiWarsaw = ai.checked; };
};

CampaignBattle.prototype.log = function (s) { var d = document.createElement('div'); d.textContent = s; this.ui.log.appendChild(d); this.ui.log.scrollTop = 1e6; };

CampaignBattle.prototype.refreshUI = function () {
    var c = function (n) { return this.units.filter(function (u) { return u.n === n && u.hp > 0; }).length; }.bind(this);
    this.ui.turn.innerHTML = '<b>' + this.turn + '턴</b> · <span style="color:' + (this.side ? '#7fb6ff' : '#ff8a7a') + '">' + UB.SIDE[this.side] + '</span> 차례<br><span style="font-size:12px">NATO ' + c(1) + '기 · 바르샤바 ' + c(0) + '기</span>';
};

CampaignBattle.prototype.showInfo = function (u) {
    var st = UB.ST[u.t], T = this.terr(u.x, u.z);
    this.ui.sel.innerHTML = '<b style="color:' + (u.n ? '#7fb6ff' : '#ff8a7a') + '">' + u.name + '</b> (' + UB.SIDE[u.n] + ')<br>체력 ' + Math.max(0, u.hp) + '/' + u.maxhp +
        ' · 공격 ' + u.atk + ' · 사거리 ' + u.rng + ' · 이동 ' + u.mp + '<br>위치 지형: ' + T.name + (u.air ? ' (공중)' : ' +' + T.def + '%') +
        '<br><span style="font-size:12px;color:#c9b98a">' + (u.moved ? '이동 완료' : '이동 가능') + ' · ' + (u.acted ? '공격 완료' : '공격 가능') + '</span>';
};

// ───────── 매 프레임 ─────────
CampaignBattle.prototype.update = function (dt) {
    var self = this; this.time += dt;
    // 카메라
    var o = this.orbit;
    if (this.titleOn) o.yaw += dt * 5;
    if (o.goal) { o.target.lerp(o.target, o.goal, Math.min(1, dt * 3)); if (o.target.distance(o.goal) < 0.05) o.goal = null; }
    var yr = o.yaw * pc.math.DEG_TO_RAD, pr = o.pitch * pc.math.DEG_TO_RAD;
    this.cam.setPosition(o.target.x + o.dist * Math.cos(pr) * Math.sin(yr), o.target.y + o.dist * Math.sin(pr), o.target.z + o.dist * Math.cos(pr) * Math.cos(yr));
    this.cam.lookAt(o.target);
    // 효과
    for (var i = this.fx.length - 1; i >= 0; i--) {
        var f = this.fx[i]; f.t += dt; var k = Math.min(1, f.t / f.dur);
        if (f.from) { var p = new pc.Vec3().lerp(f.from, f.to, k); p.y += f.arc * 4 * k * (1 - k); f.e.setPosition(p); }
        if (f.boom) { var s = 0.1 + k * 0.55; f.e.setLocalScale(s, s, s); }
        if (k >= 1) { this.fx.splice(i, 1); f.done && f.done(); }
    }
    // 유닛
    this.units.forEach(function (u) {
        if (!u.root.enabled) return;
        var pos = u.root.getPosition();
        if (u.path && u.path.length) {
            var n = u.path[0], tx = self.wx(n[0]), tz = self.wz(n[1]);
            self.face(u, tx, tz);
            var dx = tx - pos.x, dz = tz - pos.z, d = Math.sqrt(dx * dx + dz * dz), sp = (u.air ? 3 : u.kind === 'infantry' ? 1.6 : u.kind === 'artillery' ? 1.4 : 2.6) * dt;
            var ty = self.th(n[0], n[1]);
            if (d <= sp) { u.root.setPosition(tx, ty, tz); u.x = n[0]; u.z = n[1]; u.path.shift(); if (!u.path.length && u.onArrive) { var cb = u.onArrive; u.onArrive = null; cb(); } }
            else u.root.setPosition(pos.x + dx / d * sp, pos.y + (ty - pos.y) * Math.min(1, sp / d), pos.z + dz / d * sp);
        }
        if (u.yawTarget !== undefined) {
            var diff = ((u.yawTarget - u.yaw + 540) % 360) - 180, step = 360 * dt;
            if (Math.abs(diff) <= step) { u.yaw = u.yawTarget; u.yawTarget = undefined; } else u.yaw += Math.sign(diff) * step;
            u.yawE.setLocalEulerAngles(0, u.yaw, 0);
        }
        if (u.air) u.model.setLocalPosition(0, UB.HOVER + Math.sin(self.time * 2 + u.x) * 0.03, 0);
        if (u.rotor) u.rotor.rotateLocal(0, 1400 * dt, 0);
        if (u.tail) u.tail.rotateLocal(1400 * dt, 0, 0);
        if (u.recoil) { u.recoil = Math.max(0, u.recoil - dt * 4); var r = u.recoil * 0.04; u.model.setLocalPosition(0, u.air ? u.model.getLocalPosition().y : 0, r); }
        if (u.dying !== undefined) { u.dying += dt; u.model.setLocalEulerAngles(u.dying * 40, 0, u.dying * 25); u.model.setLocalPosition(0, -u.dying * 0.3, 0); }
        // 체력 막대
        var sp2 = self.cam.camera.worldToScreen(new pc.Vec3(pos.x, pos.y + (u.air ? UB.HOVER : 0) + 0.75, pos.z));
        u.bar.style.left = sp2.x + 'px'; u.bar.style.top = sp2.y + 'px';
        u.bar.firstChild.style.width = Math.max(0, u.hp / u.maxhp * 100) + '%';
        u.bar.style.opacity = (u.n === self.side && (u.moved && u.acted)) ? 0.45 : 1;
    });
};
