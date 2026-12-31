const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const V = [
  { id: 'sf10', label: 'Stockfish 10.0.2 · asm.js', url: 'https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js', asset: 'sf10.js' },
  { id: 'sf17asm', label: 'Stockfish 17.1 · asm.js (10 МБ)', url: 'https://unpkg.com/stockfish@17.1.0/src/stockfish-17.1-asm-341ff22.js', asset: 'sf17asm.js' },
  { id: 'sf19asm', label: 'Stockfish 19 · asm.js (3 МБ)', url: 'https://unpkg.com/stockfish@19.0.2/bin/stockfish-19-asm.js', asset: 'sf19asm.js' },
];
const lines = V.map(c => "    " + c.id + ": { url: '" + c.url + "', depth: 0, asset: '" + c.asset + "' }").join(',\n');
if (!/const SF_VERSIONS = \{[\s\S]*?\n  \};/.test(s)) { console.error('SF_VERSIONS not found'); process.exit(1); }
s = s.replace(/const SF_VERSIONS = \{[\s\S]*?\n  \};/, '  const SF_VERSIONS = {\n' + lines + '\n  };');
const opts = V.map(c => '                  <option value="' + c.id + '">' + c.label + '</option>').join('\n');
if (!/<select id="engine">[\s\S]*?<\/select>/.test(s)) { console.error('select not found'); process.exit(1); }
s = s.replace(/<select id="engine">[\s\S]*?<\/select>/, '<select id="engine">\n' + opts + '\n                </select>');
const a1 = "    for (const el of skinTouched) { try { el.style.removeProperty('background-color'); } catch (e) {} }";
if (!s.includes(a1)) { console.error('clear anchor'); process.exit(1); }
s = s.replace(a1, "    for (const el of skinTouched) { try { el.style.removeProperty('background-color'); el.style.removeProperty('background-image'); } catch (e) {} }");
const a2 = "        el.style.setProperty('background-color', dark ? pair[1] : pair[0], 'important');";
if (!s.includes(a2)) { console.error('set anchor'); process.exit(1); }
s = s.replace(a2, a2 + "\n        el.style.setProperty('background-image', 'none', 'important');");
const a3 = "    paint(root);\n    try { if (root.shadowRoot) paint(root.shadowRoot); } catch (e) {}";
if (!s.includes(a3)) { console.error('paint anchor'); process.exit(1); }
s = s.replace(a3, "    paint(root);\n    paint(document);\n    try { if (root.shadowRoot) paint(root.shadowRoot); } catch (e) {}");
fs.writeFileSync(F, s);
console.log('patch12 OK');
