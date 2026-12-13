#!/usr/bin/env node
'use strict';
// Splits cold-war-tank-game.html into ordered classic script files + data for loading inside a host page.
// Usage: node build-native.cjs [--src <dir>] [--out <dir>] [--resprefix <prefix>]
// Never modifies anything under --src; writes only into --out (wiped and recreated each run).

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const HERE = __dirname;
const NATIVE_SRC = path.join(HERE, 'src');

// ---------- args ----------
function parseArgs(argv) {
    const opts = { src: path.resolve(HERE, '..'), out: path.join(HERE, 'dist'), resprefix: '../dist/res/' };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        const take = () => { if (i + 1 >= argv.length) fail('Missing value for ' + a); return argv[++i]; };
        if (a === '--src') opts.src = path.resolve(take());
        else if (a === '--out') opts.out = path.resolve(take());
        else if (a === '--resprefix') opts.resprefix = take();
        else fail('Unknown argument: ' + a);
    }
    return opts;
}

function fail(msg) {
    console.error('\nBUILD FAILED: ' + msg);
    process.exit(1);
}
function check(cond, msg) { if (!cond) fail(msg); }

const sha1 = buf => crypto.createHash('sha1').update(buf).digest('hex');
const asciiJson = v => JSON.stringify(v).replace(/[<\u007f-￿]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
const pad3 = n => String(n).padStart(3, '0');
const lineOf = (text, offset) => { let n = 1; for (let i = 0; i < offset; i++) if (text.charCodeAt(i) === 10) n++; return n; };

function readUtf8Strict(file) {
    const buf = fs.readFileSync(file);
    let text = buf.toString('utf8');
    const notes = [];
    if (text.charCodeAt(0) === 0xFEFF) { text = text.slice(1); notes.push('BOM stripped'); }
    if (!Buffer.from(text, 'utf8').equals(buf.subarray(notes.length ? 3 : 0))) notes.push('invalid UTF-8 (lossy decode)');
    return { text, notes };
}

function parseAttrs(s) {
    const attrs = {};
    const re = /([^\s=\/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
    let m;
    while ((m = re.exec(s))) attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
    return attrs;
}

// ---------- main ----------
const opts = parseArgs(process.argv.slice(2));
const SRC = opts.src;
const OUT = opts.out;
const ASSETS = path.join(SRC, 'assets');
const HTML_FILE = path.join(SRC, 'cold-war-tank-game.html');
check(fs.existsSync(HTML_FILE), 'Source html not found: ' + HTML_FILE);
check(fs.existsSync(ASSETS), 'assets dir not found: ' + ASSETS);
{
    // --out is wiped: refuse the source dir, any ancestor of it, and its assets dir.
    const rel = path.relative(OUT, SRC);
    const outContainsSrc = rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
    check(!outContainsSrc && path.resolve(OUT) !== path.resolve(ASSETS), 'Refusing to wipe --out ' + OUT);
}

const anomalies = [];
const warnings = [];
const htmlBuf = fs.readFileSync(HTML_FILE);
const htmlRead = readUtf8Strict(HTML_FILE);
const html = htmlRead.text;
htmlRead.notes.forEach(n => anomalies.push('html: ' + n));

// ---------- structure ----------
const count = re => (html.match(re) || []).length;
check(count(/<head\b[^>]*>/gi) === 1 && count(/<\/head>/gi) === 1, 'Expected exactly one <head> and </head>');
check(count(/<body\b[^>]*>/gi) === 1 && count(/<\/body>/gi) === 1, 'Expected exactly one <body> and </body>');
check(count(/<\/html>/gi) === 1, 'Expected exactly one </html>');
if (count(/<!--/g)) anomalies.push('html contains ' + count(/<!--/g) + ' comment(s) <!-- (scripts inside comments would be mis-parsed)');

const headOpen = html.search(/<head\b[^>]*>/i);
const headClose = html.search(/<\/head>/i);
const bodyMatch = /<body\b([^>]*)>/i.exec(html);
const bodyOpenEnd = bodyMatch.index + bodyMatch[0].length;
const bodyClose = html.search(/<\/body>/i);
const htmlClose = html.search(/<\/html>/i);
check(headOpen < headClose && headClose < bodyMatch.index && bodyOpenEnd <= bodyClose && bodyClose < htmlClose, 'Unexpected order of head/body tags');
const between = html.slice(headClose + 7, bodyMatch.index);
if (between.trim()) anomalies.push('non-whitespace content between </head> and <body>');
const afterBody = html.slice(bodyClose + 7, htmlClose);
if (afterBody.trim()) anomalies.push('non-whitespace content between </body> and </html>: ' + afterBody.trim().length + ' chars');
const afterHtml = html.slice(htmlClose + 7);
if (afterHtml.trim()) anomalies.push('non-whitespace content after </html>');
else if (afterHtml.length > 1) anomalies.push('after </html>: ' + afterHtml.length + ' whitespace chars (' + (afterHtml.split('\n').length - 1) + ' newlines) - ignored');
const bodyAttrs = parseAttrs(bodyMatch[1]);

// ---------- scripts (sequential scan, like the HTML tokenizer) ----------
const scripts = [];
{
    const openRe = /<script\b([^>]*)>/gi;
    let m;
    while ((m = openRe.exec(html))) {
        const contentStart = m.index + m[0].length;
        const closeIdx = html.toLowerCase().indexOf('</script', contentStart);
        check(closeIdx >= 0, 'Unclosed <script> at line ' + lineOf(html, m.index));
        const closeEnd = html.indexOf('>', closeIdx) + 1;
        const attrs = parseAttrs(m[1]);
        const extra = Object.keys(attrs).filter(k => k !== 'src');
        if (extra.length) anomalies.push('script at line ' + lineOf(html, m.index) + ' has attributes: ' + extra.join(','));
        scripts.push({
            start: m.index, end: closeEnd, contentStart, contentEnd: closeIdx,
            line: lineOf(html, m.index), inHead: m.index < headClose, attrs,
            text: html.slice(contentStart, closeIdx)
        });
        openRe.lastIndex = closeEnd;
    }
}
check(scripts.length === count(/<script\b/gi), 'Some "<script" occurrences are inside other scripts: tags=' + count(/<script\b/gi) + ' elements=' + scripts.length);
check(scripts.length === count(/<\/script>/gi), '</script> count mismatch');
const headScripts = scripts.filter(s => s.inHead);
if (headScripts.length) anomalies.push(headScripts.length + ' script(s) in <head>');

// ---------- css ----------
function rewriteCssUrls(css) {
    return css.replace(/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/g, (all, q, value) => {
        if (/^(data:|https?:|\/\/|#)/i.test(value)) return all;
        return 'url(' + q + path.posix.normalize('assets/' + value.split('?')[0]) + q + ')';
    });
}
const css = [];
{
    const headHtml = html.slice(headOpen, headClose);
    const re = /<style\b[^>]*>([\s\S]*?)<\/style>|<link\b([^>]*)>/gi;
    let m, inlineN = 0;
    while ((m = re.exec(headHtml))) {
        if (m[1] !== undefined) { css.push({ name: 'inline-' + (++inlineN), text: m[1] }); continue; }
        const a = parseAttrs(m[2]);
        if ((a.rel || '').toLowerCase() !== 'stylesheet') continue;
        const href = a.href || '';
        const lm = /^assets\/([^/?#]+\.css)(?:\?.*)?$/.exec(href);
        check(lm, 'Unexpected stylesheet href: ' + href);
        const file = path.join(ASSETS, lm[1]);
        check(fs.existsSync(file), 'Stylesheet missing: ' + file);
        const r = readUtf8Strict(file);
        r.notes.forEach(n => anomalies.push('assets/' + lm[1] + ': ' + n));
        css.push({ name: 'assets/' + lm[1], text: rewriteCssUrls(r.text) });
    }
}
const bodyStyles = (html.slice(bodyOpenEnd, bodyClose).match(/<style\b/gi) || []).length;
check(css.filter(c => c.name.startsWith('inline-')).length + bodyStyles === count(/<style\b/gi), '<style> count mismatch (style outside head/body?)');
if (bodyStyles) anomalies.push(bodyStyles + ' <style> element(s) inside <body> (kept in markup)');
const linkTotal = (html.match(/<link\b[^>]*rel=["']?stylesheet/gi) || []).length;
check(css.filter(c => c.name.startsWith('assets/')).length === linkTotal, 'Stylesheet <link> outside <head>? head links != total links (' + linkTotal + ')');

// ---------- markup ----------
let markup = '';
{
    let pos = bodyOpenEnd;
    for (const s of scripts) {
        if (s.start < bodyOpenEnd) continue;
        check(s.end <= bodyClose, 'script crosses </body>');
        markup += html.slice(pos, s.start);
        pos = s.end;
    }
    markup += html.slice(pos, bodyClose);
    check(!/<script\b/i.test(markup), 'markup still contains <script');
}

// ---------- plan script files ----------
const patches = require(path.join(NATIVE_SRC, 'patches.cjs'));
check(Array.isArray(patches), 'patches.cjs must export an array');

const entries = []; // { file, source, text, notes }
const externalScripts = [];
const inlineOriginals = []; // { k, text, line }
function addEntry(suffix, source, text, notes) {
    const file = 'cw' + pad3(entries.length) + '-' + suffix;
    entries.push({ file, source, text, notes: notes || [] });
    return entries[entries.length - 1];
}
function srcFile(name) {
    const file = path.join(NATIVE_SRC, name);
    if (fs.existsSync(file)) { const r = readUtf8Strict(file); return { text: r.text, notes: r.notes, placeholder: false }; }
    warnings.push('src/' + name + ' is missing - wrote placeholder into dist only');
    return { text: '/* placeholder: src/' + name + ' was missing at build time */\n', notes: ['placeholder'], placeholder: true };
}

addEntry('data.js', 'generated', null);    // filled later
addEntry('resmap.js', 'generated', null);  // filled later
for (const [suffix, name] of [['boot.js', 'cw-boot.js'], ['view.js', 'cw-view.js']]) {
    const s = srcFile(name);
    addEntry(suffix, 'src/' + name + (s.placeholder ? ' (placeholder)' : ''), s.text, s.notes);
}
let inlineK = 0, localN = 0;
for (const s of scripts) {
    if (s.attrs.src === undefined) {
        inlineK++;
        inlineOriginals.push({ k: inlineK, text: s.text, line: lineOf(html, s.contentStart) });
        addEntry('inline-' + inlineK + '.js', 'inline:' + inlineK, s.text).original = s.text;
        continue;
    }
    check(!s.text.trim(), 'External script with inline content at line ' + s.line);
    const src = s.attrs.src;
    if (/^(https?:)?\/\//i.test(src)) { externalScripts.push(src); continue; }
    const lm = /^assets\/([^/?#]+\.js)(?:\?.*)?$/.exec(src);
    check(lm, 'Unexpected script src at line ' + s.line + ': ' + src);
    const file = path.join(ASSETS, lm[1]);
    check(fs.existsSync(file), 'Script file missing: ' + file);
    const r = readUtf8Strict(file);
    localN++;
    addEntry(lm[1], 'assets/' + lm[1], r.text, r.notes.map(n => 'assets/' + lm[1] + ': ' + n)).original = r.text;
}
{
    const s = srcFile('cw-start.js');
    addEntry('start.js', 'src/cw-start.js' + (s.placeholder ? ' (placeholder)' : ''), s.text, s.notes);
}
for (const e of entries) e.notes.forEach(n => anomalies.push(e.file + ': ' + n));

// ---------- patches ----------
const patchesApplied = [];
for (const [i, p] of patches.entries()) {
    const label = 'patch #' + (i + 1) + ' (' + p.target + ')';
    const entry = entries.find(e => e.source === p.target);
    check(entry, label + ': target not found');
    const expected = p.count === undefined ? 1 : p.count;
    let n = 0, out;
    if (typeof p.find === 'string') {
        n = entry.text.split(p.find).length - 1;
        if (n === expected) out = entry.text.split(p.find).join(typeof p.replace === 'function' ? p.replace(p.find) : p.replace);
    } else if (p.find instanceof RegExp) {
        const flags = p.find.flags.includes('g') ? p.find.flags : p.find.flags + 'g';
        const re = new RegExp(p.find.source, flags);
        n = (entry.text.match(re) || []).length;
        if (n === expected) out = entry.text.replace(re, p.replace);
    } else fail(label + ': find must be string or RegExp');
    check(n === expected, label + ': expected ' + expected + ' match(es), found ' + n + ' - ' + (p.description || ''));
    entry.text = out;
    entry.patched = true;
    patchesApplied.push({ target: p.target, file: entry.file, description: p.description || '', replacements: n });
}

// ---------- resources ----------
const imageTypes = new Set(['.svg', '.png', '.jpg', '.jpeg', '.webp']);
const assetNames = fs.readdirSync(ASSETS).sort();
const assetFiles = assetNames.filter(n => fs.statSync(path.join(ASSETS, n)).isFile());
const assetTexts = assetFiles.filter(n => /\.(js|css)$/.test(n)).map(n => fs.readFileSync(path.join(ASSETS, n), 'utf8'));
const referencedText = html + assetTexts.join('\n');
const resources = [];
for (const name of assetFiles) {
    const ext = path.extname(name).toLowerCase();
    if (!imageTypes.has(ext)) continue;
    if (ext !== '.svg' && !referencedText.includes(name)) continue;
    resources.push(name);
}
// Missing references (report only)
const missing = new Set();
{
    const scanTexts = [html, ...assetTexts, ...css.map(c => c.text)];
    const re = /assets\/[A-Za-z0-9_\-./]+\.(?:svg|png|jpe?g|webp)/g;
    for (const t of scanTexts) for (const m of t.match(re) || []) {
        const rel = path.posix.normalize(m);
        if (!fs.existsSync(path.join(SRC, ...rel.split('/')))) missing.add(rel);
    }
    for (const c of css) {
        const ure = /url\(\s*(['"]?)(assets\/[^)'"\s]+)\1\s*\)/g;
        let m;
        while ((m = ure.exec(c.text))) {
            const rel = m[2].split('?')[0];
            if (!fs.existsSync(path.join(SRC, ...rel.split('/')))) missing.add(rel + ' (css ' + c.name + ')');
        }
    }
}

// ---------- write ----------
fs.rmSync(OUT, { recursive: true, force: true });
const SCRIPTS_DIR = path.join(OUT, 'scripts');
const RES_DIR = path.join(OUT, 'res');
fs.mkdirSync(SCRIPTS_DIR, { recursive: true });
fs.mkdirSync(RES_DIR, { recursive: true });

const resJson = [];
let resBytes = 0;
const resmap = {};
for (const name of resources) {
    const buf = fs.readFileSync(path.join(ASSETS, name));
    fs.writeFileSync(path.join(RES_DIR, name), buf);
    resJson.push({ path: 'assets/' + name, file: 'res/' + name, bytes: buf.length, sha1: sha1(buf) });
    resmap['assets/' + name] = opts.resprefix + name;
    resBytes += buf.length;
}
fs.writeFileSync(path.join(OUT, 'resources.json'), JSON.stringify(resJson, null, 1) + '\n');

const builtAt = new Date().toISOString();
const pages = {};
for (const name of ['news-sources.html']) {
    const file = path.join(SRC, name);
    if (fs.existsSync(file)) pages[name] = readUtf8Strict(file).text;
    else warnings.push(name + ' not found - pages entry omitted');
}
const scriptFiles = entries.map(e => e.file);
entries[0].text = 'window.CW_BUILD = ' + asciiJson({
    version: 1, builtAt, sourceHtmlSha1: sha1(htmlBuf), css, bodyAttrs, markup, pages, externalScripts, scriptFiles
}) + ';\n';
entries[1].text = 'window.CW_RESMAP = {\n' + Object.keys(resmap).map(k => '  ' + asciiJson(k) + ': ' + asciiJson(resmap[k])).join(',\n') + '\n};\n';

// Scripts of the game run only in the game scene: in any other scene of the project the first statement stops them.
const GATE = 'if(!window.CW_ENABLED)throw new Error("cw-native: inactive in this scene");';
const readEmitted = file => { const s = fs.readFileSync(path.join(SCRIPTS_DIR, file), 'utf8'); return s.startsWith(GATE) ? s.slice(GATE.length) : s; };
const manifestScripts = [];
let scriptBytes = 0;
for (const [i, e] of entries.entries()) {
    check(e.text.charCodeAt(0) !== 0xFEFF, e.file + ' would start with a BOM');
    const buf = Buffer.from((e.original !== undefined ? GATE : '') + e.text, 'utf8');
    fs.writeFileSync(path.join(SCRIPTS_DIR, e.file), buf);
    scriptBytes += buf.length;
    manifestScripts.push({ order: i, file: e.file, source: e.source, bytes: buf.length, sha1: sha1(buf), ...(e.patched ? { patched: true } : {}) });
}
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({
    builtAt, sourceHtml: 'cold-war-tank-game.html', sourceHtmlSha1: sha1(htmlBuf),
    scripts: manifestScripts,
    resources: { count: resJson.length, bytes: resBytes },
    externalScripts, patchesApplied
}, null, 1) + '\n');

// ---------- self-checks ----------
const errors = [];
// 1) copies identical to originals except patched ones
for (const e of entries) {
    if (e.original === undefined) continue;
    const written = readEmitted(e.file);
    if (!e.patched && written !== e.original) errors.push(e.file + ': differs from original but has no patch');
}
// 2) inline diff region == patched region
for (const io of inlineOriginals) {
    const e = entries.find(x => x.source === 'inline:' + io.k);
    const a = io.text, b = readEmitted(e.file);
    if (a === b) continue;
    let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
    let s = 0; while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
    const from = io.line + lineOf(a, p) - 1, to = io.line + lineOf(a, a.length - s) - 1;
    e.diffInfo = 'html lines ' + from + '-' + to + ' changed (' + (a.length - p - s) + ' chars -> ' + (b.length - p - s) + ' chars)';
}
{
    const e1 = entries.find(x => x.source === 'inline:1');
    const t = readEmitted(e1.file);
    const want = "const canvas = document.getElementById('gameCanvas');\nconst ctx = window.CWView.createBattlefieldContext(canvas);\nconst HEADQUARTERS_GRID_SIZE = 15;";
    if (!t.includes(want)) errors.push(e1.file + ': replacement lines not immediately followed by HEADQUARTERS_GRID_SIZE');
    if (/getContext\('2d'\);\s*\/\/[^\n]*\n\(function \(\) \{\n    const proto = HTMLCanvasElement/.test(t)) errors.push(e1.file + ': old DPR block still present');
    // original with exactly html lines 1311-1334 swapped must equal emitted
    const orig = inlineOriginals[0];
    const lines = orig.text.split('\n');
    const i0 = 1311 - orig.line, i1 = 1334 - orig.line;
    const rebuilt = [...lines.slice(0, i0), "const canvas = document.getElementById('gameCanvas');", 'const ctx = window.CWView.createBattlefieldContext(canvas);', ...lines.slice(i1 + 1)].join('\n');
    if (rebuilt !== t) errors.push(e1.file + ': emitted text != original with html lines 1311-1334 replaced');
}
// 3) data file is ASCII and has no </script
{
    const d = fs.readFileSync(path.join(SCRIPTS_DIR, entries[0].file));
    if (d.some(x => x > 0x7e && x !== 0x0a)) errors.push(entries[0].file + ': not pure ASCII');
    if (d.toString('latin1').toLowerCase().includes('</script')) errors.push(entries[0].file + ': contains </script');
}
// 4) node --check
const syntaxFailures = [];
for (const e of entries) {
    const r = spawnSync(process.execPath, ['--check', path.join(SCRIPTS_DIR, e.file)], { encoding: 'utf8' });
    if (r.status !== 0) {
        const msg = (r.stderr || '').split('\n').find(l => /Error/.test(l)) || ('exit ' + r.status);
        syntaxFailures.push(e.file + ' [' + e.source + ']: ' + msg.trim());
    }
}

// ---------- summary ----------
const inlineCount = scripts.filter(s => s.attrs.src === undefined).length;
const kb = n => (n / 1024).toFixed(1) + ' KB';
const mb = n => (n / 1048576).toFixed(2) + ' MB';
const L = [];
L.push('=== build-native summary ===');
L.push('src: ' + SRC);
L.push('out: ' + OUT);
L.push('html: ' + html.split('\n').length + ' lines, sha1 ' + sha1(htmlBuf).slice(0, 12));
L.push('<script> elements: ' + scripts.length + ' (inline ' + inlineCount + ', local ' + localN + ', remote ' + externalScripts.length + '); in <head>: ' + headScripts.length);
L.push('emitted script files: ' + entries.length + ', total ' + kb(scriptBytes));
L.push('css parts: ' + css.length + ' (' + css.map(c => c.name).join(', ') + '), ' + kb(css.reduce((n, c) => n + Buffer.byteLength(c.text), 0)));
L.push('markup: ' + kb(Buffer.byteLength(markup)) + '; bodyAttrs: ' + JSON.stringify(bodyAttrs));
L.push('pages: ' + (Object.keys(pages).join(', ') || '(none)'));
L.push('externalScripts: ' + (externalScripts.join(', ') || '(none)'));
L.push('resources: ' + resJson.length + ' files, ' + mb(resBytes) + ' (svg ' + resources.filter(n => n.endsWith('.svg')).length + ', raster ' + resources.filter(n => !n.endsWith('.svg')).length + '); resprefix ' + opts.resprefix);
L.push('missing image references: ' + (missing.size ? missing.size + '\n  - ' + [...missing].sort().join('\n  - ') : 'none'));
L.push('patches applied: ' + patchesApplied.map(p => p.file + ' x' + p.replacements).join(', '));
for (const e of entries) if (e.diffInfo) L.push('  diff ' + e.file + ': ' + e.diffInfo);
L.push('node --check: ' + (entries.length - syntaxFailures.length) + '/' + entries.length + ' ok' + (syntaxFailures.length ? '\n  FAIL ' + syntaxFailures.join('\n  FAIL ') : ''));
L.push('first files: ' + scriptFiles.slice(0, 3).join(', '));
L.push('last files: ' + scriptFiles.slice(-3).join(', '));
if (anomalies.length) L.push('html/source notes:\n  - ' + anomalies.join('\n  - '));
if (warnings.length) L.push('WARNINGS:\n  - ' + warnings.join('\n  - '));
if (errors.length) L.push('SELF-CHECK ERRORS:\n  - ' + errors.join('\n  - '));
console.log(L.join('\n'));
if (errors.length) process.exit(1);
