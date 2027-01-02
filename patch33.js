const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const miss = [];
function rep(a, b, tag) { if (s.includes(a)) { s = s.split(a).join(b); } else miss.push(tag); }

rep("    return await new Promise((resolve, reject) => {",
    "    return await new Promise((resolve, reject) => {\n      try { w.postMessage('stop'); } catch (e) {}",
    'stop-before-search');

rep("        if (!arr.length) { reject(new Error('партия окончена (нет ходов)')); return; }",
    "        if (!arr.length) { reject(new Error('нет ходов · fen=' + String(fen).slice(0, 70))); return; }",
    'fen-diag');

if (miss.length) { console.error('NOT FOUND:\n' + miss.join('\n')); process.exit(1); }
fs.writeFileSync(F, s);
console.log('patch33 OK');
