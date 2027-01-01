const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const a1 = "        if (b64) {\n          workerCode = [";
if (!s.includes(a1)) { console.error('A1 not found'); process.exit(1); }
s = s.split(a1).join([
"        if (b64) {",
"          const dataUri = 'data:application/wasm;base64,' + b64;",
"          const reW = /\"([A-Za-z0-9][A-Za-z0-9._-]*\\.wasm)\"/;",
"          let glueCode = code;",
"          try { if (reW.test(glueCode)) glueCode = glueCode.replace(reW, JSON.stringify(dataUri)); } catch (e) {}",
"          workerCode = ["
].join('\n'));
const a2 = "            '  return MC_BYTES;',\n            '},',";
if (!s.includes(a2)) { console.error('A2 not found'); process.exit(1); }
s = s.split(a2).join([
"            '  return MC_BYTES;',",
"            '},',",
"            'function MC_FROM_DATA(u) {',",
"            '  var b = atob(u.split(\",\")[1]);',",
"            '  var a = new Uint8Array(b.length);',",
"            '  for (var j = 0; j < b.length; j++) a[j] = b.charCodeAt(j);',",
"            '  return a.buffer;',",
"            '},',"
].join('\n'));
const a3 = "            '      return Promise.resolve(new Response(new Blob([MC_WBYTES()], { type: \"application/wasm\" })));',\n            '    }',\n            '  } catch (e) {}',";
if (!s.includes(a3)) { console.error('A3 not found'); process.exit(1); }
s = s.split(a3).join([
"            '      return Promise.resolve(new Response(new Blob([MC_WBYTES()], { type: \"application/wasm\" })));',",
"            '    }',",
"            '    if (u.indexOf(\"data:application/wasm\") === 0) {',",
"            '      return Promise.resolve(new Response(new Blob([MC_FROM_DATA(u)], { type: \"application/wasm\" })));',",
"            '    }',",
"            '  } catch (e) {}',"
].join('\n'));
const a4 = "            code\n          ].join(String.fromCharCode(10));";
if (!s.includes(a4)) { console.error('A4 not found'); process.exit(1); }
s = s.split(a4).join("            glueCode\n          ].join(String.fromCharCode(10));");
fs.writeFileSync(F, s);
console.log('patch21 OK');
