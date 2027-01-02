const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const miss = [], done = [];
function rep(a, b, tag) { if (s.includes(a)) { s = s.split(a).join(b); done.push(tag); } else miss.push(tag); }

const reC = /const collectMap = \(\) => \{[\s\S]*?\n    \};/;
if (!reC.test(s)) { console.error('collectMap не найден'); process.exit(1); }
s = s.replace(reC, `const collectMap = () => {
      const map = new Map();
      const pieces = new Map();
      const scan = (scope) => {
        if (!scope || !scope.querySelectorAll) return;
        for (const el of scope.querySelectorAll('[data-square], [class*="square-"]')) {
          const c = coordFromEl(el);
          if (!c) continue;
          if (pieceFromEl(el)) { if (!pieces.has(c)) pieces.set(c, el); }
          else if (!map.has(c)) map.set(c, el);
        }
      };
      scan(root);
      try { if (root.shadowRoot) scan(root.shadowRoot); } catch (e) {}
      for (const key of Array.from(pieces.keys())) {
        try {
          const cs = getComputedStyle(pieces.get(key));
          if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.55) pieces.delete(key);
        } catch (e) {}
      }
      return { map: map, pieces: pieces };
    };`);
done.push('collectMap');

rep('const map = collectMap(); const grid = {};', 'const cm = collectMap(); const grid = {};', 'getPlacement-map');
rep('for (const [sq, el] of map) { const p = pieceFromEl(el); if (p) grid[sq] = p; }',
    "for (const [sq, el] of cm.pieces) { const p = pieceFromEl(el); if (p) grid[sq] = p; }\n        let _wk = 0, _bk = 0, _wp = 0, _bp = 0;\n        for (const pv of Object.values(grid)) { if (pv === 'K') _wk++; if (pv === 'k') _bk++; if (pv === 'P') _wp++; if (pv === 'p') _bp++; }\n        if (_wk !== 1 || _bk !== 1 || _wp > 8 || _bp > 8) return null;", 'getPlacement-sanity');

rep("        const map = collectMap();\n        const mover = detectLastMover(root, map, pieceFromEl);",
    "        const cm = collectMap();\n        const mover = detectLastMover(root, cm.pieces, pieceFromEl);", 'getSideHint');

rep("        const map = collectMap();\n        const fromEl = map.get(uci.slice(0, 2)), toEl = map.get(uci.slice(2, 4));",
    "        const cm = collectMap();\n        const fromEl = cm.pieces.get(uci.slice(0, 2)) || cm.map.get(uci.slice(0, 2)), toEl = cm.pieces.get(uci.slice(2, 4)) || cm.map.get(uci.slice(2, 4));", 'autoMove');

if (miss.length) { console.error('NOT FOUND:\n' + miss.join('\n')); process.exit(1); }
fs.writeFileSync(F, s);
console.log('patch36 OK: ' + done.join(' | '));
