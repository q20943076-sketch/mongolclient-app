const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const a = "        w.addEventListener('message', on);\n        w.postMessage('uci');";
if (!s.includes(a)) { console.error('anchor not found'); process.exit(1); }
const b = [
"        w.onerror = (ev) => {",
"          try { clearTimeout(to); } catch (e) {}",
"          const msg = (ev && (ev.message || (ev.error && ev.error.message))) || 'unknown worker error';",
"          rej(new Error('worker error: ' + msg));",
"        };",
"        w.addEventListener('message', on);",
"        w.postMessage('uci');"
].join('\n');
s = s.split(a).join(b);
fs.writeFileSync(F, s);
console.log('patch11 OK');
