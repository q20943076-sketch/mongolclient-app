const fs = require('fs');
const log = [];
const K = 'app/src/main/java/com/mongol/client/MainActivity.kt';
let k = fs.readFileSync(K, 'utf8');
if (!k.includes('readAssetText')) {
  const a = '        private fun deliver(id: String, status: Int, body: String) {';
  if (!k.includes(a)) { console.error('deliver anchor not found'); process.exit(1); }
  const ins = [
"        @JavascriptInterface",
"        fun readAssetText(path: String): String {",
"            return try {",
"                assets.open(path).bufferedReader(Charsets.UTF_8).use { it.readText() }",
"            } catch (e: Exception) { \"\" }",
"        }",
"",
"        @JavascriptInterface",
"        fun readAssetBase64(path: String): String {",
"            return try {",
"                val b = assets.open(path).readBytes()",
"                android.util.Base64.encodeToString(b, android.util.Base64.NO_WRAP)",
"            } catch (e: Exception) { \"\" }",
"        }",
"",
a
  ].join('\n');
  k = k.split(a).join(ins);
  log.push('kotlin');
}
fs.writeFileSync(K, k);

const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const V = [
  { id:'sf10', label:'Stockfish 10.0.2 · asm.js', url:'https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js', wasm:false, asset:'sf10.js' },
  { id:'sf16', label:'Stockfish 16 NNUE (0.6 МБ)', url:'https://cdn.jsdelivr.net/npm/stockfish@16.0.0/src/stockfish-nnue-16-single.js', wasm:true, asset:'sf16.js', wasmAsset:'sf16.wasm' },
  { id:'sf17lite', label:'Stockfish 17.1 NNUE Lite (7 МБ)', url:'https://unpkg.com/stockfish@17.1.0/src/stockfish-17.1-lite-single-03e3232.js', wasm:true, asset:'sf17lite.js', wasmAsset:'sf17lite.wasm' },
  { id:'sf19lite', label:'Stockfish 19 NNUE Lite (1.9 МБ)', url:'https://unpkg.com/stockfish@19.0.2/bin/stockfish-19-lite-single.js', wasm:true, asset:'sf19lite.js', wasmAsset:'sf19lite.wasm' },
  { id:'sf19asm', label:'Stockfish 19 · asm.js (3 МБ)', url:'https://unpkg.com/stockfish@19.0.2/bin/stockfish-19-asm.js', wasm:false, asset:'sf19asm.js' },
  { id:'sf19full', label:'Stockfish 19 NNUE Full (99 МБ, из сети)', url:'https://unpkg.com/stockfish@19.0.2/bin/stockfish-19-single.js', wasm:true },
];
const lines = V.map(c => "    " + c.id + ": { url: '" + c.url + "', depth: 0" + (c.wasm ? ', wasm: true' : '') + (c.asset ? ", asset: '" + c.asset + "'" : '') + (c.wasmAsset ? ", wasmAsset: '" + c.wasmAsset + "'" : '') + ' }').join(',\n');
if (/const SF_VERSIONS = \{[\s\S]*?\n  \};/.test(s)) { s = s.replace(/const SF_VERSIONS = \{[\s\S]*?\n  \};/, '  const SF_VERSIONS = {\n' + lines + '\n  };'); log.push('versions'); }
else { console.error('SF_VERSIONS not found'); process.exit(1); }
const opts = V.map(c => '                  <option value="' + c.id + '">' + c.label + '</option>').join('\n');
if (/<select id="engine">[\s\S]*?<\/select>/.test(s)) { s = s.replace(/<select id="engine">[\s\S]*?<\/select>/, '<select id="engine">\n' + opts + '\n                </select>'); log.push('select'); }
else { console.error('select not found'); process.exit(1); }
const reCore = /      const ver = SF_VERSIONS\[CONFIG\.sfVersion\][\s\S]*?const blob = new Blob\(\[workerCode\], \{ type: 'application\/javascript' \}\);/;
if (!reCore.test(s)) { console.error('loadStockfish core not found'); process.exit(1); }
const core = [
"      const ver = SF_VERSIONS[CONFIG.sfVersion] || SF_VERSIONS.sf10;",
"      let code = null;",
"      try {",
"        if (ver.asset && window.AndroidBridge && window.AndroidBridge.readAssetText) {",
"          const t = window.AndroidBridge.readAssetText('sf/' + ver.asset);",
"          if (t && t.length > 100) code = t;",
"        }",
"      } catch (e) {}",
"      if (!code) {",
"        for (const u of [ver.url, CONFIG.stockfishUrl]) {",
"          try { code = await rawGet(u); break; } catch (e) {}",
"        }",
"      }",
"      if (!code) throw new Error('не удалось загрузить движок');",
"      let workerCode = code;",
"      if (ver.wasm) {",
"        let wasmUrl = null;",
"        try {",
"          if (ver.wasmAsset && window.AndroidBridge && window.AndroidBridge.readAssetBase64) {",
"            const b64 = window.AndroidBridge.readAssetBase64('sf/' + ver.wasmAsset);",
"            if (b64) {",
"              const bin = atob(b64);",
"              const u8 = new Uint8Array(bin.length);",
"              for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);",
"              wasmUrl = URL.createObjectURL(new Blob([u8], { type: 'application/wasm' }));",
"            }",
"          }",
"        } catch (e) {}",
"        if (wasmUrl) {",
"          workerCode = 'var Module = { locateFile: function (f) { return ' + JSON.stringify(wasmUrl) + '; } };' + String.fromCharCode(10) + code;",
"        } else {",
"          const dir = ver.url.slice(0, ver.url.lastIndexOf('/') + 1);",
"          workerCode = ['var Module = { locateFile: function (f) { return ' + JSON.stringify(dir) + ' + f; } }', 'importScripts(' + JSON.stringify(ver.url) + ');'].join(String.fromCharCode(10));",
"        }",
"      }",
"      const blob = new Blob([workerCode], { type: 'application/javascript' });"
].join('\n');
s = s.replace(reCore, core);
log.push('loader');
if (!s.includes('o.disabled ?')) {
  s = s.replace("        it.textContent = o.textContent;", "        it.textContent = o.textContent + (o.disabled ? '  ·  PRO' : '');\n        if (o.disabled) it.className += ' locked';");
  s = s.replace("        it.onclick = (ev) => {", "        it.onclick = (ev) => { if (o.disabled) { ev.stopPropagation(); return; }");
  s = s.replace("    rebuild();\n  }\n\n  function addTestGroup()", "    sel.__mcRebuild = rebuild;\n    rebuild();\n  }\n\n  function addTestGroup()");
  log.push('ui3lock');
}
fs.writeFileSync(F, s);
console.log('OK: ' + log.join(' | '));
