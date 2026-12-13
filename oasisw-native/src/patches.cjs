'use strict';
// Patches applied by build-native.cjs to the emitted copies in dist/scripts only (never to the repo sources).
// Each entry: { target: 'inline:k' | 'assets/NAME.js', description, find: string | RegExp, replace: string | function, count }
// The build fails if the target is missing or the number of replacements differs from `count` (default 1).

module.exports = [
    {
        target: 'inline:1',
        description: 'Battlefield canvas: replace getContext(2d) + devicePixelRatio IIFE (html lines 1311-1334) with CWView.createBattlefieldContext',
        // Anchored on both ends: starts at `const canvas = ...`, ends at the IIFE close `})();` that is
        // immediately followed by `const HEADQUARTERS_GRID_SIZE = 15;`.
        find: /const canvas = document\.getElementById\('gameCanvas'\);(\r?\n)const ctx = canvas\.getContext\('2d'\);\r?\n\/\/[^\r\n]*\r?\n\(function \(\) \{\r?\n    const proto = HTMLCanvasElement\.prototype;\r?\n[\s\S]*?\r?\n    applyResolution\(\);\r?\n\}\)\(\);(?=\r?\nconst HEADQUARTERS_GRID_SIZE = 15;)/,
        replace(match, eol) {
            const lines = match.split(/\r?\n/).length;
            if (lines !== 24) throw new Error('inline:1 canvas block has ' + lines + ' lines, expected 24 (html 1311-1334); block shape changed');
            if (!match.includes('function applyResolution()') || !match.includes('devicePixelRatio')) throw new Error('inline:1 canvas block no longer contains the devicePixelRatio IIFE');
            return "const canvas = document.getElementById('gameCanvas');" + eol +
                'const ctx = window.CWView.createBattlefieldContext(canvas);';
        },
        count: 1
    },
    {
        target: 'assets/news-sources-menu.js',
        description: 'Photo credits list: the page is drawn inside the dialog itself, not in a frame element',
        find: "const frame = document.createElement('iframe');",
        replace: "const frame = document.createElement('div');",
        count: 1
    },
    {
        target: 'assets/news-sources-menu.js',
        description: 'Photo credits list: show the page text carried in the build data',
        find: "if (inline) frame.srcdoc = inline; else frame.src = 'news-sources.html';",
        replace: "window.CWBoot.showPage(frame, inline || '');",
        count: 1
    }
];
