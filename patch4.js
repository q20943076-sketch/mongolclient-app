const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const log = [];
const V = [
  { id: 'sf10', label: 'Stockfish 10.0.2 · asm.js', url: 'https://cdn.jsdelivr.net/npm/stockfish@10.0.2/src/stockfish.js', wasm: false, depth: 0 },
  { id: 'sf16', label: 'Stockfish 16 NNUE (0.6 МБ)', url: 'https://cdn.jsdelivr.net/npm/stockfish@16.0.0/src/stockfish-nnue-16-single.js', wasm: true, depth: 0 },
  { id: 'sf17lite', label: 'Stockfish 17.1 NNUE Lite (7 МБ)', url: 'https://unpkg.com/stockfish@17.1.0/src/stockfish-17.1-lite-single-03e3232.js', wasm: true, depth: 0 },
  { id: 'sf19lite', label: 'Stockfish 19 NNUE Lite (1.9 МБ)', url: 'https://unpkg.com/stockfish@19.0.2/bin/stockfish-19-lite-single.js', wasm: true, depth: 0 },
  { id: 'sf19asm', label: 'Stockfish 19 · asm.js (3 МБ)', url: 'https://unpkg.com/stockfish@19.0.2/bin/stockfish-19-asm.js', wasm: false, depth: 0 },
  { id: 'sf19full', label: 'Stockfish 19 NNUE Full (99 МБ)', url: 'https://unpkg.com/stockfish@19.0.2/bin/stockfish-19-single.js', wasm: true, depth: 0 },
];
const lines = V.map(c => "    " + c.id + ": { url: '" + c.url + "', depth: " + c.depth + (c.wasm ? ', wasm: true' : '') + ' }').join(',\n');
if (/const SF_VERSIONS = \{[\s\S]*?\n  \};/.test(s)) {
  s = s.replace(/const SF_VERSIONS = \{[\s\S]*?\n  \};/, '  const SF_VERSIONS = {\n' + lines + '\n  };');
  log.push('SF_VERSIONS');
} else { console.error('SF_VERSIONS not found'); process.exit(1); }
const opts = V.map(c => '                  <option value="' + c.id + '">' + c.label + '</option>').join('\n');
if (/<select id="engine">[\s\S]*?<\/select>/.test(s)) {
  s = s.replace(/<select id="engine">[\s\S]*?<\/select>/, '<select id="engine">\n' + opts + '\n                </select>');
  log.push('select');
} else { console.error('select not found'); process.exit(1); }
if (!s.includes('locateFile')) {
  const a = "      const blob = new Blob([code], { type: 'application/javascript' });";
  if (!s.includes(a)) { console.error('blob anchor not found'); process.exit(1); }
  const b = [
    "      let workerCode = code;",
    "      if (ver.wasm) {",
    "        const dir = ver.url.slice(0, ver.url.lastIndexOf('/') + 1);",
    "        workerCode = ['var Module = { locateFile: function (f) { return ' + JSON.stringify(dir) + ' + f; } }', 'importScripts(' + JSON.stringify(ver.url) + ');'].join(String.fromCharCode(10));",
    "      }",
    "      const blob = new Blob([workerCode], { type: 'application/javascript' });"
  ].join('\n');
  s = s.split(a).join(b);
  log.push('locateFile');
} else { log.push('locateFile already'); }
if (s.includes("stockfish init timeout')), 20000)")) { s = s.replace("stockfish init timeout')), 20000)", "stockfish init timeout')), 45000)"); log.push('init 45s'); }
if (s.includes("finish(); }, 12000)")) { s = s.replace("finish(); }, 12000)", "finish(); }, 20000)"); log.push('search 20s'); }
fs.writeFileSync(F, s);
console.log('OK: ' + log.join(' | '));
