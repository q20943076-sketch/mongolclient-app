const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const a = "            '  return new __mcRequest(input, init);',\n            '},',";
const b = "            '  return new __mcRequest(input, init);',\n            '};',";
if (!s.includes(a)) { console.error('anchor not found'); process.exit(1); }
s = s.split(a).join(b);
fs.writeFileSync(F, s);
console.log('patch18 OK');
