/*
 * Joins consecutive game scripts of dist/scripts into fewer script files (dist/bundled) without changing
 * what they do. The game's files are classic scripts that share one global scope and were written to be
 * loaded one by one, so two files may only share a script when nothing can tell the difference:
 *
 *   A file starts a new script ("starter") when
 *     - it declares a top-level name that an earlier file probes for existence (typeof X, window.X,
 *       'X' in window, or any use inside try{}), or assigns to before it exists;
 *     - it declares a top-level function whose name an earlier file already declared or assigned
 *       (a redefinition must take effect at its original position, not at the start of the script);
 *     - the script would get larger than the size limit.
 *
 * Usage: node tools/bundle.cjs [--max-kb 450]
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const acorn = require('acorn'), walk = require('acorn-walk');
// CW_DIST=<folder> works on another output folder (a trial build next to the current one).
const root = path.join(__dirname, '..'), dist = path.join(root, process.env.CW_DIST || 'dist'), out = path.join(dist, 'bundled');
const args = process.argv.slice(2);
const maxBytes = (Number(args[args.indexOf('--max-kb') + 1]) || 450) * 1024;
const GATE = 'if(!window.CW_ENABLED)throw new Error("cw-native: inactive in this scene");';
const manifest = JSON.parse(fs.readFileSync(path.join(dist, 'manifest.json'), 'utf8'));
const all = manifest.scripts.map(s => s.file);
const HEAD = all.slice(0, 4), TAIL = all.slice(-1), GAME = all.slice(4, -1);
const read = f => fs.readFileSync(path.join(dist, 'scripts', f), 'utf8');
const strip = s => (s.startsWith(GATE) ? s.slice(GATE.length) : s);

function patternNames(p, add) {
    if (!p) return;
    if (p.type === 'Identifier') add(p.name);
    else if (p.type === 'ObjectPattern') p.properties.forEach(q => patternNames(q.value || q.argument, add));
    else if (p.type === 'ArrayPattern') p.elements.forEach(e => patternNames(e, add));
    else if (p.type === 'AssignmentPattern') patternNames(p.left, add);
    else if (p.type === 'RestElement') patternNames(p.argument, add);
}
const files = GAME.map(f => {
    const src = strip(read(f));
    const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script' });
    const fn = new Set(), lex = new Set(), vars = new Set(), probes = new Set(), assigned = new Set(), dynamic = [];
    for (const n of ast.body) {
        if (n.type === 'FunctionDeclaration') fn.add(n.id.name);
        else if (n.type === 'ClassDeclaration') lex.add(n.id.name);
        else if (n.type === 'VariableDeclaration') n.declarations.forEach(d => patternNames(d.id, x => (n.kind === 'var' ? vars : lex).add(x)));
    }
    walk.ancestor(ast, {
        UnaryExpression(n) { if (n.operator === 'typeof' && n.argument.type === 'Identifier') probes.add(n.argument.name); },
        MemberExpression(n) {
            if (n.object.type !== 'Identifier' || !/^(window|globalThis|self)$/.test(n.object.name)) return;
            if (!n.computed && n.property.type === 'Identifier') probes.add(n.property.name);
            else if (n.computed && n.property.type === 'Literal') probes.add(String(n.property.value));
            else if (n.computed) dynamic.push(src.slice(n.start, Math.min(n.end, n.start + 60)));
        },
        BinaryExpression(n) { if (n.operator === 'in' && n.left.type === 'Literal') probes.add(String(n.left.value)); },
        AssignmentExpression(n) { patternNames(n.left, x => assigned.add(x)); },
        UpdateExpression(n) { if (n.argument.type === 'Identifier') assigned.add(n.argument.name); },
        Identifier(n, anc) { for (let i = anc.length - 2; i >= 0; i--) if (anc[i].type === 'TryStatement' && anc[i + 1] === anc[i].block) { probes.add(n.name); break; } },
        CallExpression(n) { if (n.callee.type === 'Identifier' && /^(eval|Function)$/.test(n.callee.name)) dynamic.push('call ' + n.callee.name); },
        NewExpression(n) { if (n.callee.type === 'Identifier' && n.callee.name === 'Function') dynamic.push('new Function'); }
    });
    return { f, src, fn, lex, vars, probes, assigned, dynamic };
});

// names probed or assigned so far, and names declared so far
const probedBefore = new Set(), assignedBefore = new Set(), fnBefore = new Set(), varBefore = new Set();
const bundles = [];
let cur = null;
const reasons = [];
for (const x of files) {
    const why = [];
    for (const n of [...x.fn, ...x.lex, ...x.vars]) if (probedBefore.has(n)) { why.push('probed earlier: ' + n); break; }
    for (const n of [...x.fn, ...x.vars]) if (assignedBefore.has(n) && !fnBefore.has(n) && !varBefore.has(n)) { why.push('assigned earlier: ' + n); break; }
    for (const n of x.fn) if (fnBefore.has(n) || varBefore.has(n) || assignedBefore.has(n)) { why.push('redefines: ' + n); break; }
    const size = Buffer.byteLength(x.src);
    if (cur && !why.length && cur.bytes + size > maxBytes) why.push('size');
    if (!cur || why.length) { cur = { files: [], bytes: 0, why: why.join('; ') || 'first' }; bundles.push(cur); }
    cur.files.push(x); cur.bytes += size;
    x.probes.forEach(n => probedBefore.add(n));
    x.assigned.forEach(n => assignedBefore.add(n));
    x.fn.forEach(n => fnBefore.add(n));
    x.vars.forEach(n => varBefore.add(n));
    if (x.dynamic.length) reasons.push(x.f + ': dynamic global access -> ' + [...new Set(x.dynamic)].slice(0, 4).join(' | '));
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const topic = f => f.replace(/^cw\d+-/, '').replace(/\.js$/, '').replace(/^inline-1$/, 'core-rules').replace(/^inline-(\d)$/, 'core-rules-$1');
const scripts = [];
const emit = (file, text, sources) => {
    const buf = Buffer.from(text, 'utf8');
    fs.writeFileSync(path.join(out, file), buf);
    scripts.push({ order: scripts.length, file, bytes: buf.length, sha1: crypto.createHash('sha1').update(buf).digest('hex'), sources });
};
const headNames = ['cw00-data.js', 'cw01-resmap.js', 'cw02-boot.js', 'cw03-view.js'];
HEAD.forEach((f, i) => emit(headNames[i], read(f), [f]));
const total = bundles.length;
bundles.forEach((b, i) => {
    const name = 'cw' + String(10 + i).padStart(2, '0') + '-' + topic(b.files[0].f) + '.js';
    let text = GATE + '\n';
    for (const x of b.files) text += '/* ==== ' + x.f.replace(/^cw\d+-/, '') + ' ==== */\n' + x.src + '\n;\n';
    text += 'window.CW_LOADED=(window.CW_LOADED|0)+1;window.CW_TOTAL=' + total + ';\n';
    acorn.parse(text, { ecmaVersion: 'latest', sourceType: 'script' });    // must still be one valid script
    emit(name, text, b.files.map(x => x.f));
});
emit('cw99-start.js', read(TAIL[0]), TAIL);
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({ builtAt: new Date().toISOString(), from: manifest.builtAt, scripts }, null, 1) + '\n');
// names for the equivalence check (tools/digest in the harness)
const names = { fn: [...new Set(files.flatMap(x => [...x.fn]))], lex: [...new Set(files.flatMap(x => [...x.lex]))], vars: [...new Set(files.flatMap(x => [...x.vars]))] };
fs.writeFileSync(path.join(dist, 'global-names.json'), JSON.stringify(names));

console.log('game files: ' + files.length + ' -> scripts: ' + bundles.length + ' (+' + (HEAD.length + 1) + ' fixed) ; limit ' + Math.round(maxBytes / 1024) + ' KB');
bundles.forEach((b, i) => console.log('  ' + String(10 + i) + '  ' + String(b.files.length).padStart(3) + ' files ' + String(Math.round(b.bytes / 1024)).padStart(5) + ' KB  ' + topic(b.files[0].f) + '   [' + b.why + ']'));
if (reasons.length) { console.log('review (dynamic global access):'); reasons.forEach(r => console.log('  ' + r)); }
console.log('global names: fn ' + names.fn.length + ', lexical ' + names.lex.length + ', var ' + names.vars.length);
