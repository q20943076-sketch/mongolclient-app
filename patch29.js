const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const miss = [];
function rep(a, b, tag) { if (s.includes(a)) { s = s.split(a).join(b); } else miss.push(tag); }

const MC_MODES = `  const MC_MODES = {
    m100:  { elo: 0,    skill: 0,  depth: 1,  noise: 350, mpv: 5, delayMin: 400,  delayMax: 1600, suboptimal: 0.75 },
    m400:  { elo: 0,    skill: 1,  depth: 2,  noise: 260, mpv: 5, delayMin: 500,  delayMax: 2200, suboptimal: 0.55 },
    m600:  { elo: 0,    skill: 2,  depth: 3,  noise: 190, mpv: 5, delayMin: 600,  delayMax: 2600, suboptimal: 0.42 },
    m900:  { elo: 0,    skill: 4,  depth: 4,  noise: 130, mpv: 4, delayMin: 700,  delayMax: 3000, suboptimal: 0.3 },
    m1200: { elo: 0,    skill: 6,  depth: 6,  noise: 90,  mpv: 4, delayMin: 800,  delayMax: 3400, suboptimal: 0.2 },
    m1600: { elo: 1600, skill: 9,  depth: 8,  noise: 55,  mpv: 3, delayMin: 900,  delayMax: 3800, suboptimal: 0.12 },
    m2000: { elo: 2000, skill: 12, depth: 11, noise: 30,  mpv: 3, delayMin: 1000, delayMax: 4200, suboptimal: 0.06 },
    m2400: { elo: 2400, skill: 15, depth: 13, noise: 12,  mpv: 3, delayMin: 1200, delayMax: 4600, suboptimal: 0.025 },
    m2800: { elo: 2800, skill: 18, depth: 16, noise: 5,   mpv: 3, delayMin: 1400, delayMax: 5000, suboptimal: 0.008 },
    m3200: { elo: 0,    skill: 20, depth: 20, noise: 0,   mpv: 3, delayMin: 1600, delayMax: 5200, suboptimal: 0 }
  };
`;
rep("  function applyModeStyle(resp) {", MC_MODES + "  function applyModeStyle(resp) {", 'mcmodes');

rep("    const mode = CONFIG.modes[CONFIG.mode];",
    "    const mode = MC_MODES[CONFIG.mode] || CONFIG.modes[CONFIG.mode] || MC_MODES.m1200;", 'mode-lookup');

rep("    const skill = skillMap[CONFIG.mode] != null ? skillMap[CONFIG.mode] : 9;",
    "    const skill = MC_MODES[CONFIG.mode] ? MC_MODES[CONFIG.mode].skill : (skillMap[CONFIG.mode] != null ? skillMap[CONFIG.mode] : 9);", 'skill-lookup');

rep("      if (deviate) { chosen = alts[Math.floor(Math.random() * Math.min(2, alts.length))]; wasTop = false; }",
"      if (deviate) {\n        const bestCp = (cands[0] && typeof cands[0].cp === 'number') ? cands[0].cp : 0;\n        const pool = alts.filter(c => (typeof c.cp !== 'number') || ((bestCp - c.cp) <= Math.max(30, mode.noise * 3)));\n        chosen = pool.length ? pool[Math.floor(Math.random() * pool.length)] : alts[Math.floor(Math.random() * alts.length)];\n        wasTop = false;\n      }", 'deviation');

rep("        if (!arr.length) { reject(new Error('stockfish: нет ходов')); return; }",
    "        if (!arr.length) { reject(new Error('партия окончена (нет ходов)')); return; }", 'nomoves');

rep("      w.postMessage('setoption name MultiPV value ' + CONFIG.candidateLimit);",
    "      w.postMessage('setoption name MultiPV value ' + Math.max(CONFIG.candidateLimit, (MC_MODES[CONFIG.mode] && MC_MODES[CONFIG.mode].mpv) || 0));", 'mpv');

if (miss.length) { console.error('NOT FOUND:\n' + miss.join('\n')); process.exit(1); }
fs.writeFileSync(F, s);
console.log('patch29 OK');
