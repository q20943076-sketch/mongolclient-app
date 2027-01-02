const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const miss = [], done = [];
function rep(a, b, tag) { if (s.includes(a)) { s = s.split(a).join(b); done.push(tag); } else miss.push(tag); }

// 1) toggleWin: единый анимированный путь + экспозиция для ui13
{
  const re = /  function toggleWin\(\) \{[\s\S]*?\n  \}/;
  if (!re.test(s)) { console.error('toggleWin не найден'); process.exit(1); }
  const nb = `  function toggleWin() {
    const w = $('win');
    if (!w) return;
    if (!w.hidden) {
      try {
        const l = $('launcher');
        let dx = 0, dy = 0;
        if (l) { const lr = l.getBoundingClientRect(), wr = w.getBoundingClientRect(); dx = (lr.left + lr.width / 2) - (wr.left + wr.width / 2); dy = (lr.top + lr.height / 2) - (wr.top + wr.height / 2); }
        if (w.animate && isFinite(dx) && isFinite(dy)) {
          const a = w.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(0.05)', opacity: 0.2 }], { duration: 200, easing: 'cubic-bezier(.4,0,.8,.4)' });
          a.onfinish = () => { try { w.hidden = true; } catch (e) {} };
          setTimeout(() => { try { w.hidden = true; } catch (e) {} }, 420);
          return;
        }
      } catch (e) {}
      w.hidden = true;
      return;
    }
    w.hidden = false;
  }
  window.__mcToggle = toggleWin;`;
  s = s.replace(re, nb);
  done.push('toggleWin+expose');
}

// 2) координаты: палитра по темам
rep("    const coordOnLight = (th === 'amoled') ? '#5f5f5f' : pair[1];",
    "    const COORDC = { nut: ['#b58863', '#f0d9b5'], lagoon: ['#6f8a96', '#dee3e6'], graphite: ['#5d646e', '#c9ced6'], purple: ['#7c55a0', '#e8ddf5'], bw: ['#9a9a9a', '#6a6a6a'], amoled: ['#8a8a8a', '#787878'] };\n    const ccPair = COORDC[th] || [pair[1], pair[0]];\n    const coordOnLight = ccPair[0];", 'coordLight');
rep("    const coordOnDark = (th === 'amoled') ? '#9a9a9a' : pair[0];",
    "    const coordOnDark = ccPair[1];", 'coordDark');

if (miss.length) { console.error('NOT FOUND:\n' + miss.join('\n')); process.exit(1); }
fs.writeFileSync(F, s);
console.log('patch37 part1 OK: ' + done.join(' | '));
