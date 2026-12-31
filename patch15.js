const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const V = [
  { id: 'sf10', label: 'Stockfish 10.0.2 · asm.js', url: 'https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js', asset: 'sf10.js' },
  { id: 'sf16', label: 'Stockfish 16 NNUE (0.6 МБ)', url: 'https://cdn.jsdelivr.net/npm/stockfish@16.0.0/src/stockfish-nnue-16-single.js', wasm: true, wasmAsset: 'sf16.wasm' },
  { id: 'sf17lite', label: 'Stockfish 17.1 NNUE Lite (7 МБ)', url: 'https://unpkg.com/stockfish@17.1.0/src/stockfish-17.1-lite-single-03e3232.js', wasm: true, wasmAsset: 'sf17lite.wasm' },
  { id: 'sf19lite', label: 'Stockfish 19 NNUE Lite (1.9 МБ)', url: 'https://unpkg.com/stockfish@19.0.2/bin/stockfish-19-lite-single.js', wasm: true, wasmAsset: 'sf19lite.wasm' },
  { id: 'sf17asm', label: 'Stockfish 17.1 · asm.js (10 МБ)', url: 'https://unpkg.com/stockfish@17.1.0/src/stockfish-17.1-asm-341ff22.js', asset: 'sf17asm.js' },
  { id: 'sf19asm', label: 'Stockfish 19 · asm.js (3 МБ)', url: 'https://unpkg.com/stockfish@19.0.2/bin/stockfish-19-asm.js', asset: 'sf19asm.js' },
];
const lines = V.map(c => "    " + c.id + ": { url: '" + c.url + "', depth: 0" + (c.asset ? ", asset: '" + c.asset + "'" : '') + (c.wasmAsset ? ", wasmAsset: '" + c.wasmAsset + "', wasm: true" : '') + ' }').join(',\n');
if (!/const SF_VERSIONS = \{[\s\S]*?\n  \};/.test(s)) { console.error('SF_VERSIONS not found'); process.exit(1); }
s = s.replace(/const SF_VERSIONS = \{[\s\S]*?\n  \};/, '  const SF_VERSIONS = {\n' + lines + '\n  };');
const opts = V.map(c => '                  <option value="' + c.id + '">' + c.label + '</option>').join('\n');
if (!/<select id="engine">[\s\S]*?<\/select>/.test(s)) { console.error('select not found'); process.exit(1); }
s = s.replace(/<select id="engine">[\s\S]*?<\/select>/, '<select id="engine">\n' + opts + '\n                </select>');
const reW = /      if \(ver\.wasm\) \{[\s\S]*?\n      \}/;
if (!reW.test(s)) { console.error('wasm branch not found'); process.exit(1); }
const nb = [
"      if (ver.wasm) {",
"        let b64 = null;",
"        try {",
"          if (ver.wasmAsset && window.AndroidBridge && window.AndroidBridge.readAssetBase64) {",
"            b64 = window.AndroidBridge.readAssetBase64('sf/' + ver.wasmAsset);",
"            if (!b64 || b64.length < 100) b64 = null;",
"          }",
"        } catch (e) {}",
"        if (b64) {",
"          workerCode = 'var MC_W=' + JSON.stringify(b64) + ';var Module={wasmBinary:(function(){var b=atob(MC_W);var u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;})()};var StockfishOptions={wasmBinary:Module.wasmBinary};' + String.fromCharCode(10) + code;",
"        } else {",
"          const dir = ver.url.slice(0, ver.url.lastIndexOf('/') + 1);",
"          workerCode = ['var Module = { locateFile: function (f) { return ' + JSON.stringify(dir) + ' + f; } }', 'importScripts(' + JSON.stringify(ver.url) + ');'].join(String.fromCharCode(10));",
"        }",
"      }"
].join('\n');
s = s.replace(reW, nb);
fs.writeFileSync(F, s);
console.log('patch15 OK');
