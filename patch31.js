const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const miss = [];
function rep(a, b, tag) { if (s.includes(a)) { s = s.split(a).join(b); } else miss.push(tag); }

rep("      m2000: { elo: 2000, skill: 12, depth: 11 },", "      m2000: { elo: 2000, skill: 12, depth: 9, searchMs: 30000 },", 'd2000');
rep("      m2400: { elo: 2400, skill: 15, depth: 13 },", "      m2400: { elo: 2400, skill: 15, depth: 10, searchMs: 40000 },", 'd2400');
rep("      m2800: { elo: 2800, skill: 18, depth: 16 },", "      m2800: { elo: 2800, skill: 18, depth: 12, searchMs: 45000 },", 'd2800');
rep("      m3200: { elo: 0, skill: 20, depth: 20, full: true },", "      m3200: { elo: 0, skill: 20, depth: 13, searchMs: 45000, full: true },", 'd3200');
rep("      master: { elo: 2400, skill: 15, depth: 13 },", "      master: { elo: 2400, skill: 15, depth: 10, searchMs: 40000 },", 'dmaster');
rep("      grandmaster: { elo: 2800, skill: 18, depth: 16 }", "      grandmaster: { elo: 2800, skill: 18, depth: 12, searchMs: 45000 }", 'dgm');
rep("finish(); }, 20000)", "finish(); }, ((MODE_PARAMS[CONFIG.mode] || {}).searchMs || 20000))", 'search-timeout');

if (miss.length) { console.error('NOT FOUND:\n' + miss.join('\n')); process.exit(1); }
fs.writeFileSync(F, s);
console.log('patch31 OK');
