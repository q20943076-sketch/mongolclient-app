const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const reps = [
[`    sf16: { url: 'https://cdn.jsdelivr.net/npm/stockfish@16.0.0/src/stockfish-nnue-16-single.js', depth: 0, exp: true }`,
 `    sf16: { url: 'https://cdn.jsdelivr.net/npm/stockfish@16.0.0/src/stockfish-nnue-16-single.js', depth: 0, exp: true, wasm: true }`],
[`      const blob = new Blob([code], { type: 'application/javascript' });`,
 `      let workerCode = code;
      if (ver.wasm) {
        const dir = ver.url.slice(0, ver.url.lastIndexOf('/') + 1);
        workerCode = ['var Module = { locateFile: function (f) { return ' + JSON.stringify(dir) + ' + f; } }', 'importScripts(' + JSON.stringify(ver.url) + ');'].join(String.fromCharCode(10));
      }
      const blob = new Blob([workerCode], { type: 'application/javascript' });`],
[`        const to = setTimeout(() => rej(new Error('stockfish init timeout')), 20000);`,
 `        const to = setTimeout(() => rej(new Error('stockfish init timeout')), 45000);`],
[`      const to = setTimeout(() => { try { w.postMessage('stop'); } catch (e) {} finish(); }, 12000);`,
 `      const to = setTimeout(() => { try { w.postMessage('stop'); } catch (e) {} finish(); }, 20000);`],
];
const miss = [];
for (const [a, b] of reps) {
  if (!s.includes(a)) { miss.push(a.slice(0, 60)); continue; }
  s = s.split(a).join(b);
}
if (miss.length) { console.error('NOT FOUND:\n' + miss.join('\n---\n')); process.exit(1); }
fs.writeFileSync(F, s);
console.log('patch2 OK, pairs:', reps.length);
