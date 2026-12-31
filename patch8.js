const fs = require('fs');
const crypto = require('crypto');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function gen() {
  const b = crypto.randomBytes(8);
  let o = '';
  for (let i = 0; i < 8; i++) o += CH[b[i] % CH.length];
  return 'MGL-CNT-' + o;
}
const seen = new Set(); const all = [];
while (all.length < 100) { const k = gen(); if (!seen.has(k)) { seen.add(k); all.push(k); } }
const free = all.slice(0, 50), pro = all.slice(50);
const reBlock = /const FREE_KEYS = new Set\([\s\S]*?const planOf = \(k\) =>[^\n]*\n/;
if (!reBlock.test(s)) { console.error('keys block not found'); process.exit(1); }
const nb = [
"  const FREE_KEYS = new Set(" + JSON.stringify(free) + ");",
"  const PRO_KEYS = new Set(" + JSON.stringify(pro) + ");",
"  const VALID_KEYS = new Set([...FREE_KEYS, ...PRO_KEYS]);",
"  window.__mcProKeys = PRO_KEYS;",
"  const planOf = (k) => (PRO_KEYS.has(String(k || '').trim().toUpperCase()) ? 'pro' : 'free');",
""
].join('\n');
s = s.replace(reBlock, nb);
if (s.includes("lk.indexOf('MGL-PRO26') === 0")) {
  s = s.replace("plan = (lk.indexOf('MGL-PRO26') === 0) ? 'pro' : 'free';", "plan = (PRO_KEYS.has(lk)) ? 'pro' : 'free';");
}
if (s.includes("k.indexOf('MGL-PRO26') === 0")) {
  s = s.replace("return k.indexOf('MGL-PRO26') === 0;", "return !!(window.__mcProKeys && window.__mcProKeys.has(k));");
}
s = s.split("lic_ph: 'MGL-NY26-0001'").join("lic_ph: 'MGL-CNT-XXXXXXXX'");
fs.writeFileSync(F, s);
fs.writeFileSync('keys.txt', 'FREE 50:\n' + free.join('\n') + '\n\nPRO 50:\n' + pro.join('\n') + '\n');
console.log('=========== FREE 50 ===========');
console.log(free.join('\n'));
console.log('=========== PRO 50 ===========');
console.log(pro.join('\n'));
console.log('keys saved to ~/mc/keys.txt');
