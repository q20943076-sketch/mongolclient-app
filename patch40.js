const fs=require('fs');
const F='app/src/main/assets/mongol.user.js';
let s=fs.readFileSync(F,'utf8');
const miss=[];const done=[];
function rep(a,b,t){ if(s.includes(a)){s=s.split(a).join(b);done.push(t);} else miss.push(t); }

/* 1. mcCoordColor: два цвета по теме */
rep("  function mcCoordColor(pair) {",
`  function mcCoordColor(pair, th) {
    const COORDC = { nut: ['#b58 863','#f0d9b5'] };
    const MAP = { nut: ['#b58863', '#f0d9b5'], lagoon: ['#6f8a96', '#dee3e6'], graphite: ['#5d646e', '#c9ced6'], purple: ['#7c55a0', '#e8ddf5'], bw: ['#9a9a9a', '#6a6a6a'], amoled: ['#8a8a8a', '#787878'] };
    if (MAP[th]) return MAP[th];`, 'mcCoordColor-head');

/* 2. paintCoords: цвет по клетке */
rep("    const paintCoords = (scope) => {",
`    const ccPair = (typeof mcCoordColor === 'function') ? mcCoordColor(pair, th) : null;
    const br = root.getBoundingClientRect();
    const cw = br.width / 8 || 1, ch = br.height / 8 || 1;
    const pickCoord = (el) => {
      try {
        const r = el.getBoundingClientRect();
        let col = Math.floor((r.left + r.width / 2 - br.left) / cw);
        let row = Math.floor((r.top + r.height / 2 - br.top) / ch);
        col = Math.max(0, Math.min(7, col));
        row = Math.max(0, Math.min(7, row));
        const onDark = ((col + row) % 2) === 1;
        if (Array.isArray(ccPair) && ccPair.length === 2) return onDark ? ccPair[1] : ccPair[0];
      } catch (e) {}
      return (typeof ccPair === 'string') ? ccPair : cc;
    };
    const paintCoords = (scope) => {`, 'paintCoords-head');

rep("          el.style.setProperty('color', cc, 'important');",
    "          const cc2 = pickCoord(el);\n          el.style.setProperty('color', cc2, 'important');", 'color');
rep("          el.style.setProperty('fill', cc, 'important');",
    "          el.style.setProperty('fill', cc2, 'important');", 'fill');

/* 3. toggleWin: анимация открытия + сброс mc-min */
const OLD_TAIL = "    w.hidden = false;\n  }";
const NEW_TAIL = `    w.hidden = false;
    try {
      w.classList.remove('mc-min');
      const body = w.querySelector('.w-body'); if (body) { body.style.display = ''; body.style.overflow = ''; }
      const bar = document.getElementById('savebar'); if (bar) bar.style.display = '';
      const cs = getComputedStyle(w);
      if (cs.transform && cs.transform !== 'none') {
        const r0 = w.getBoundingClientRect();
        w.style.left = r0.left + 'px'; w.style.top = r0.top + 'px';
        w.style.right = 'auto'; w.style.bottom = 'auto'; w.style.margin = '0'; w.style.transform = 'none';
      }
      const l = $('launcher');
      let dx = 0, dy = 0;
      if (l) { const lr = l.getBoundingClientRect(), wr = w.getBoundingClientRect(); dx = (lr.left + lr.width / 2) - (wr.left + wr.width / 2); dy = (lr.top + lr.height / 2) - (wr.top + wr.height / 2); }
      if (w.animate && isFinite(dx) && isFinite(dy)) {
        w.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(0.05)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.9,.25,1)' });
      }
    } catch (e) {}
  }
  window.__mcToggle = toggleWin;`;
rep(OLD_TAIL, NEW_TAIL, 'toggleWin-tail');

if (miss.length) { console.error('NOT FOUND: ' + miss.join(', ')); process.exit(1); }
fs.writeFileSync(F, s);
console.log('patch40 OK: ' + done.join(' | '));
