const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const a1 = "        if (b64) {\n          workerCode = [";
if (!s.includes(a1)) { console.error('A1 not found'); process.exit(1); }
if (s.includes('glueCode')) { console.log('уже применено'); process.exit(0); }
s = s.split(a1).join([
"        if (b64) {",
"          const dataUri = 'data:application/wasm;base64,' + b64;",
"          const reW = /\"([A-Za-z0-9][A-Za-z0-9._-]*\\.wasm)\"/;",
"          let glueCode = code;",
"          try { if (reW.test(glueCode)) glueCode = glueCode.replace(reW, JSON.stringify(dataUri)); } catch (e) {}",
"          workerCode = ["
].join('\n'));
const a2 = "            '    if (u.indexOf(\"blob:\") === 0 && MC_BLOBS[u]) {',\n            '      return Promise.resolve(new Response(new Blob([MC_WBYTES()], { type: \"application/wasm\" })));',\n            '    }',";
if (!s.includes(a2)) { console.error('A2 not found'); process.exit(1); }
s = s.split(a2).join([
"            '    if (u.indexOf(\"blob:\") === 0 && MC_BLOBS[u]) {',",
"            '      return Promise.resolve(new Response(new Blob([MC_WBYTES()], { type: \"application/wasm\" })));',",
"            '    }',",
"            '    if (u.indexOf(\"data:application/wasm\") === 0) {',",
"            '      var dp = u.split(\",\")[1]; var db = atob(dp); var da = new Uint8Array(db.length); for (var j = 0; j < db.length; j++) da[j] = db.charCodeAt(j); return Promise.resolve(new Response(new Blob([da.buffer], { type: \"application/wasm\" })));',",
"            '    }',"
].join('\n'));
const a3 = "            code\n          ].join(String.fromCharCode(10));";
if (!s.includes(a3)) { console.error('A3 not found'); process.exit(1); }
s = s.split(a3).join("            glueCode\n          ].join(String.fromCharCode(10));");
fs.writeFileSync(F, s);
console.log('patch22 OK');
