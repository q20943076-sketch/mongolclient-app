const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const re = /    const pair = BOARD_THEMES\[th\];[\s\S]*?try \{ if \(root\.shadowRoot\) paint\(root\.shadowRoot\); \} catch \(e\) \{\}/;
if (!re.test(s)) { console.error('skin block not found'); process.exit(1); }
const nb = `    const pair = BOARD_THEMES[th];
    for (const el of skinTouched) { try {
      el.style.removeProperty('background-image');
      el.style.removeProperty('background-size');
      el.style.removeProperty('background-position');
      el.style.removeProperty('background-color');
    } catch (e) {} }
    skinTouched = [];
    if (!pair) return;
    const root = findChessComBoard();
    if (!root) return;
    skinTouched.push(root);
    root.style.setProperty('background-image', 'repeating-conic-gradient(' + pair[1] + ' 0% 25%, ' + pair[0] + ' 0% 50%)', 'important');
    root.style.setProperty('background-size', '25% 25%', 'important');
    root.style.setProperty('background-position', '0 0', 'important');
    root.style.setProperty('background-color', pair[1], 'important');`;
s = s.replace(re, nb);
fs.writeFileSync(F, s);
console.log('patch14 OK');
