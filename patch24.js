const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const log = [];
const a1 = "document.getElementById('sec-ui');";
if (s.includes(a1)) { s = s.split(a1).join("null; // diag removed"); log.push('diag-off'); } else log.push('diag-already-off');
const a2 = "      el.style.removeProperty('background-color');";
if (s.includes(a2)) { s = s.split(a2).join(a2 + "\n      el.style.removeProperty('color');\n      el.style.removeProperty('fill');"); log.push('clear-ext'); } else { console.error('clear anchor not found'); process.exit(1); }
const a3 = "    root.style.setProperty('background-position', '0 0', 'important');";
if (!s.includes(a3)) { console.error('bg anchor not found'); process.exit(1); }
const ins = a3 + `
    const cc = mcCoordColor(pair);
    const paintCoords = (scope) => {
      if (!scope || !scope.querySelectorAll) return;
      for (const el of scope.querySelectorAll('*')) {
        if (String(el.className || '').indexOf('piece') >= 0) continue;
        const t = (el.textContent || '').trim();
        if (t.length === 1 && ((t >= 'a' && t <= 'h') || (t >= '1' && t <= '8'))) {
          el.style.setProperty('color', cc, 'important');
          el.style.setProperty('fill', cc, 'important');
          skinTouched.push(el);
        }
      }
    };
    paintCoords(root);
    try { if (root.shadowRoot) paintCoords(root.shadowRoot); } catch (e) {}`;
s = s.split(a3).join(ins);
log.push('coords');
fs.writeFileSync(F, s);
console.log('patch24 OK: ' + log.join(' | '));
