const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const a = "            '    if (u.indexOf(\".wasm\") >= 0) {',";
if (!s.includes(a)) { console.error('anchor not found'); process.exit(1); }
const b = "            '    if (u.indexOf(\".wasm\") >= 0 || u.indexOf(\"blob:\") === 0 || u.indexOf(\"data:application/wasm\") === 0 || u.indexOf(\"https://www.chess.com\") === 0) {',";
s = s.split(a).join(b);
fs.writeFileSync(F, s);
console.log('patch23 OK');
