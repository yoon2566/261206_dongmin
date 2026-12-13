window.cwDigest = async function () {
    const names = await fetch('../dist/global-names.json', { cache: 'no-store' }).then(r => r.json());
    function h(s) { let x = 5381; for (let i = 0; i < s.length; i++) x = (Math.imul(x, 33) ^ s.charCodeAt(i)) | 0; return x; }
    function dig(v, depth) {
        const t = typeof v;
        if (t === 'function') return 'f' + h(Function.prototype.toString.call(v));
        if (t !== 'object' || v === null) return t + ':' + String(v).slice(0, 80);
        if (depth > 3) return 'o';
        if (Array.isArray(v)) return 'a' + v.length + '[' + v.slice(0, 50).map(x => dig(x, depth + 1)).join(',') + ']';
        if (v instanceof Node) return 'node:' + v.nodeName + '#' + (v.id || '');
        if (v instanceof Map || v instanceof Set) return 'ms' + v.size;
        let keys; try { keys = Object.keys(v); } catch (e) { return 'o?'; }
        return 'o' + keys.length + '{' + keys.slice(0, 60).map(k => { let val; try { val = v[k]; } catch (e) { return k + ':!'; } return k + ':' + dig(val, depth + 1); }).join(',') + '}';
    }
    const out = {};
    for (const n of [...names.fn, ...names.lex]) {
        let v; try { v = (0, eval)(n); } catch (e) { out[n] = 'ERR ' + e.name; continue; }
        out[n] = h(dig(v, 0));
    }
    return out;
};
