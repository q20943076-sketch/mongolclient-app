const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const reqLines = [
"            'var __mcRequest = self.Request;',",
"            'self.Request = function (input, init) {',",
"            '  try {',",
"            '    var u = (typeof input === \"string\") ? input : \"\";',",
"            '    if (u.indexOf(\".wasm\") >= 0) {',",
"            '      return new __mcRequest(URL.createObjectURL(new Blob([MC_WBYTES()], { type: \"application/wasm\" })), init);',",
"            '    }',",
"            '  } catch (e) {}',",
"            '  return new __mcRequest(input, init);',",
"            '},',"
].join('\n');
const aR = "            'var Module = { wasmBinary: MC_WBYTES() };',";
if (!s.includes(aR)) { console.error('module line not found'); process.exit(1); }
s = s.replace(aR, reqLines + '\n' + aR);
const aH = "  function applyBoardSkin(src) {";
if (!s.includes(aH)) { console.error('skin fn not found'); process.exit(1); }
s = s.replace(aH, `  function mcCoordColor(pair) {
    const lum = (h) => {
      const x = String(h).replace('#', '');
      if (x.length !== 6) return 128;
      const n = parseInt(x, 16);
      return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
    };
    if (lum(pair[1]) < 70) return (lum(pair[0]) > 70) ? pair[0] : '#9a9a9a';
    return pair[1];
  }
` + aH);
const aC = "    st.textContent = css;";
if (!s.includes(aC)) { console.error('css anchor not found'); process.exit(1); }
s = s.replace(aC, "    const pairNow = BOARD_THEMES[th];\n    if (pairNow) {\n      css += 'wc-chess-board [class*=\"coord\"], wc-chess-board .coordinates { color:' + mcCoordColor(pairNow) + ' !important; opacity:0.9; }';\n    }\n" + aC);
fs.writeFileSync(F, s);
console.log('patch17 OK');
