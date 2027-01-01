const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const miss = [];
function rep(a, b, tag) { if (s.includes(a)) { s = s.split(a).join(b); } else miss.push(tag); }

const a1 = "    const ver = SF_VERSIONS[CONFIG.sfVersion] || SF_VERSIONS.sf10;\n    const depth = Math.max(2, Math.min(18, m.depth + (ver.depth || 0)));";
const b1 = [
"    const ver = SF_VERSIONS[CONFIG.sfVersion] || SF_VERSIONS.sf10;",
"    const MODE_PARAMS = {",
"      m100: { elo: 0, skill: 0, depth: 1 },",
"      m400: { elo: 0, skill: 1, depth: 2 },",
"      m600: { elo: 0, skill: 2, depth: 3 },",
"      m900: { elo: 0, skill: 4, depth: 5 },",
"      m1200: { elo: 0, skill: 6, depth: 6 },",
"      m1600: { elo: 1600, skill: 9, depth: 8 },",
"      m2000: { elo: 2000, skill: 12, depth: 11 },",
"      m2400: { elo: 2400, skill: 15, depth: 13 },",
"      m2800: { elo: 2800, skill: 18, depth: 16 },",
"      m3200: { elo: 0, skill: 20, depth: 20, full: true },",
"      beginner: { elo: 0, skill: 1, depth: 2 },",
"      casual: { elo: 0, skill: 3, depth: 3 },",
"      intermediate: { elo: 0, skill: 5, depth: 5 },",
"      strong: { elo: 0, skill: 10, depth: 9 },",
"      master: { elo: 2400, skill: 15, depth: 13 },",
"      grandmaster: { elo: 2800, skill: 18, depth: 16 }",
"    };",
"    const mp = MODE_PARAMS[CONFIG.mode] || MODE_PARAMS.m1200;",
"    const depth = Math.max(1, Math.min(20, mp.depth + (ver.depth || 0)));",
"    const W = (typeof w !== 'undefined' && w) ? w : (typeof sf !== 'undefined' && sf ? sf : null);",
"    try {",
"      if (W) {",
"        W.postMessage('setoption name Skill Level value ' + mp.skill);",
"        if (mp.elo >= 1320 && !mp.full) {",
"          W.postMessage('setoption name UCI_LimitStrength value true');",
"          W.postMessage('setoption name UCI_Elo value ' + mp.elo);",
"        } else {",
"          W.postMessage('setoption name UCI_LimitStrength value false');",
"        }",
"      }",
"    } catch (e) {}"
].join('\n');
rep(a1, b1, 'depth/elo');

const opts = [
'                <select id="mode">',
'                  <option value="m100" data-i18n="mo_100">Новичок (100)</option>',
'                  <option value="m400" data-i18n="mo_400">Начинающий (400)</option>',
'                  <option value="m600" data-i18n="mo_600">Начинающий (600)</option>',
'                  <option value="m900" data-i18n="mo_900">Средний (900)</option>',
'                  <option value="m1200" data-i18n="mo_1200">Средний II (1200)</option>',
'                  <option value="m1600" data-i18n="mo_1600">Продвинутый (1600)</option>',
'                  <option value="m2000" data-i18n="mo_2000">Эксперт (2000)</option>',
'                  <option value="m2400" data-i18n="mo_2400">Мастер (2400)</option>',
'                  <option value="m2800" data-i18n="mo_2800">Гроссмейстер (2800)</option>',
'                  <option value="m3200" data-i18n="mo_3200">Максимально (3200)</option>',
'                </select>'
].join('\n');
if (/<select id="mode">[\s\S]*?<\/select>/.test(s)) { s = s.replace(/<select id="mode">[\s\S]*?<\/select>/, opts); } else miss.push('mode-select');

rep("      gate_title: 'Free план',", "      mo_100: 'Новичок (100)', mo_400: 'Начинающий (400)', mo_600: 'Начинающий (600)', mo_900: 'Средний (900)', mo_1200: 'Средний II (1200)', mo_1600: 'Продвинутый (1600)', mo_2000: 'Эксперт (2000)', mo_2400: 'Мастер (2400)', mo_2800: 'Гроссмейстер (2800)', mo_3200: 'Максимально (3200)',\n      gate_title: 'Free план',", 'i18n-ru');
rep("      gate_title: 'Free plan',", "      mo_100: 'Novice (100)', mo_400: 'Beginner (400)', mo_600: 'Beginner (600)', mo_900: 'Intermediate (900)', mo_1200: 'Intermediate II (1200)', mo_1600: 'Advanced (1600)', mo_2000: 'Expert (2000)', mo_2400: 'Master (2400)', mo_2800: 'Grandmaster (2800)', mo_3200: 'Maximum (3200)',\n      gate_title: 'Free plan',", 'i18n-en');
rep("const lock = (o.value === 'master' || o.value === 'grandmaster');", "const lock = (o.value === 'm2400' || o.value === 'm2800' || o.value === 'm3200');", 'pro-lock');
rep("    set('mode', d.mode);", "    set('mode', ['m100','m400','m600','m900','m1200','m1600','m2000','m2400','m2800','m3200'].indexOf(d.mode) >= 0 ? d.mode : 'm1200');", 'fill-mode');

if (miss.length) { console.error('NOT FOUND:\n' + miss.join('\n')); process.exit(1); }
fs.writeFileSync(F, s);
console.log('patch27 OK');
