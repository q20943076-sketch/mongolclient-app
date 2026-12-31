const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const reW = /          workerCode = 'var MC_W='[\s\S]*?String\.fromCharCode\(10\) \+ code;/;
if (!reW.test(s)) { console.error('wasm workerCode not found'); process.exit(1); }
const L = [];
L.push("          workerCode = [");
L.push("            'var MC_W=' + JSON.stringify(b64) + ';',");
L.push("            'var MC_BYTES = null;',");
L.push("            'function MC_WBYTES() {',");
L.push("            '  if (!MC_BYTES) {',");
L.push("            '    var b = atob(MC_W);',");
L.push("            '    var u = new Uint8Array(b.length);',");
L.push("            '    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);',");
L.push("            '    MC_BYTES = u.buffer;',");
L.push("            '  }',");
L.push("            '  return MC_BYTES;',");
L.push("            '}',");
L.push("            'var __mcFetch = self.fetch;',");
L.push("            'self.fetch = function (input, init) {',");
L.push("            '  try {',");
L.push("            '    var u = (typeof input === \"string\") ? input : ((input && input.url) || \"\");',");
L.push("            '    if (u.indexOf(\".wasm\") >= 0) {',");
L.push("            '      return Promise.resolve(new Response(new Blob([MC_WBYTES()], { type: \"application/wasm\" })));',");
L.push("            '    }',");
L.push("            '  } catch (e) {}',");
L.push("            '  return __mcFetch(input, init);',");
L.push("            '};',");
L.push("            'var Module = { wasmBinary: MC_WBYTES() };',");
L.push("            'var StockfishOptions = { wasmBinary: MC_WBYTES() };',");
L.push("            code");
L.push("          ].join(String.fromCharCode(10));");
s = s.replace(reW, L.join('\n'));
const aB = `    skinTouched.push(root);
    root.style.setProperty('background-image', 'repeating-conic-gradient(' + pair[1] + ' 0% 25%, ' + pair[0] + ' 0% 50%)', 'important');
    root.style.setProperty('background-size', '25% 25%', 'important');
    root.style.setProperty('background-position', '0 0', 'important');
    root.style.setProperty('background-color', pair[1], 'important');`;
if (!s.includes(aB)) { console.error('board block not found'); process.exit(1); }
const nB = `    skinTouched.push(root);
    if (!applyBoardSkin.cache) applyBoardSkin.cache = {};
    const ckey = th + '|' + pair[0] + '|' + pair[1];
    if (!applyBoardSkin.cache[ckey]) {
      const cv = document.createElement('canvas');
      cv.width = 512; cv.height = 512;
      const ctx = cv.getContext('2d');
      for (let f = 0; f < 8; f++) {
        for (let r = 0; r < 8; r++) {
          ctx.fillStyle = ((f + r) % 2 === 1) ? pair[1] : pair[0];
          ctx.fillRect(f * 64, r * 64, 64, 64);
        }
      }
      applyBoardSkin.cache[ckey] = cv.toDataURL('image/png');
    }
    root.style.setProperty('background-image', 'url(' + applyBoardSkin.cache[ckey] + ')', 'important');
    root.style.setProperty('background-size', '100% 100%', 'important');
    root.style.setProperty('background-position', '0 0', 'important');`;
s = s.split(aB).join(nB);
fs.writeFileSync(F, s);
console.log('patch16 OK');
