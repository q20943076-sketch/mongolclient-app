const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const oldFetch = [
"            'var __mcFetch = self.fetch;',",
"            'self.fetch = function (input, init) {',",
"            '  try {',",
"            '    var u = (typeof input === \"string\") ? input : ((input && input.url) || String(input || \"\"));',",
"            '    if (u.indexOf(\".wasm\") >= 0) {',",
"            '      return Promise.resolve(new Response(new Blob([MC_WBYTES()], { type: \"application/wasm\" })));',",
"            '    }',",
"            '    if (u && u.indexOf(\"://\") < 0 && u.indexOf(\"blob:\") !== 0 && u.indexOf(\"data:\") !== 0) {',",
"            '      return __mcFetch(new URL(u, MC_DIR).href, init);',",
"            '    }',",
"            '  } catch (e) {}',",
"            '  return __mcFetch(input, init);',",
"            '};',"
].join('\n');
if (!s.includes(oldFetch)) { console.error('fetch block not found'); process.exit(1); }
const newFetch = [
"            'var MC_BLOBS = {};',",
"            'var __mcFetch = self.fetch;',",
"            'self.fetch = function (input, init) {',",
"            '  var u = \"\";',",
"            '  try {',",
"            '    u = (typeof input === \"string\") ? input : ((input && input.url) || String(input || \"\"));',",
"            '    if (u.indexOf(\".wasm\") >= 0) {',",
"            '      return Promise.resolve(new Response(new Blob([MC_WBYTES()], { type: \"application/wasm\" })));',",
"            '    }',",
"            '    if (u.indexOf(\"blob:\") === 0 && MC_BLOBS[u]) {',",
"            '      return Promise.resolve(new Response(new Blob([MC_WBYTES()], { type: \"application/wasm\" })));',",
"            '    }',",
"            '  } catch (e) {}',",
"            '  var p = __mcFetch(input, init);',",
"            '  try {',",
"            '    var uu = u;',",
"            '    p = p.catch(function (e) { throw new Error(\"fetch failed [\" + uu + \"]: \" + e); });',",
"            '  } catch (e) {}',",
"            '  return p;',",
"            '};',"
].join('\n');
s = s.split(oldFetch).join(newFetch);
const aR = [
"            '    if (u.indexOf(\".wasm\") >= 0) {',",
"            '      return new __mcRequest(URL.createObjectURL(new Blob([MC_WBYTES()], { type: \"application/wasm\" })), init);',"
].join('\n');
if (!s.includes(aR)) { console.error('request block not found'); process.exit(1); }
const nR = [
"            '    if (u.indexOf(\".wasm\") >= 0) {',",
"            '      var bu = URL.createObjectURL(new Blob([MC_WBYTES()], { type: \"application/wasm\" }));',",
"            '      MC_BLOBS[bu] = 1;',",
"            '      return new __mcRequest(bu, init);',"
].join('\n');
s = s.split(aR).join(nR);
fs.writeFileSync(F, s);
console.log('patch20 OK');
