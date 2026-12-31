const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const log = [];
const a1 = "    g.hidden = S.plan === 'pro';";
const b1 = [
"    let plan = S.plan;",
"    try {",
"      const lk = String(localStorage.getItem('mongolclient_license') || '').trim().toUpperCase();",
"      plan = (lk.indexOf('MGL-PRO26') === 0) ? 'pro' : 'free';",
"    } catch (e) {}",
"    g.hidden = plan === 'pro';"
].join('\n');
if (s.includes(a1)) { s = s.split(a1).join(b1); log.push('planGate fresh'); }
else if (s.includes("plan = (lk.indexOf")) { log.push('planGate already fresh'); }
else { console.error('planGate anchor not found'); process.exit(1); }
const a2 = "      st.className = 'status' + (ok ? ' ok' : '');\n    }\n  }";
const b2 = "      st.className = 'status' + (ok ? ' ok' : '');\n    }\n    try { planGate(); } catch (e) {}\n  }";
if (s.includes(a2)) { s = s.split(a2).join(b2); log.push('updateLicenseUI hook'); }
else { console.error('updateLicenseUI anchor not found'); process.exit(1); }
const a3 = "    if (name === 'accounts') refreshProfiles(false);";
const b3 = "    if (name === 'accounts') { try { planGate(); } catch (e) {} try { renderAccounts(); } catch (e) {} refreshProfiles(false); }";
if (s.includes(a3)) { s = s.split(a3).join(b3); log.push('showSection hook'); }
else if (s.includes("if (name === 'accounts') { try { planGate()")) { log.push('showSection already'); }
else { console.error('showSection anchor not found'); process.exit(1); }
fs.writeFileSync(F, s);
console.log('OK: ' + log.join(' | '));
