const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const reNM = /throw new Error\('нет ход[^']*'\);/g;
let n = 0;
s = s.replace(reNM, () => {
  n++;
  return "{ try { const _se = document.getElementById('status'); if (_se) { _se.textContent = 'нет ходов — партия окончена?'; _se.className = 'status ok'; } } catch (e) {} return null; }";
});
console.log('no-moves fixes:', n);
if (s.includes('__mcUi9')) { console.log('ui9 already applied'); } else {
  const block = `

/* ---------- UI v9: свернуть в заголовок ---------- */
(function () {
  if (window.__mcUi9) return;
  window.__mcUi9 = true;
  const st = document.createElement('style');
  st.id = 'mongol-ui9';
  st.textContent = '#win.mc-min{height:auto !important;min-height:0 !important}#win.mc-min .w-body,#win.mc-min #savebar{display:none !important}#w-min{position:absolute;right:46px;top:50%;transform:translateY(-50%);width:30px;height:30px;border:none;background:transparent;color:var(--muted);font-size:20px;line-height:1;cursor:pointer;border-radius:8px}#w-min:hover{color:var(--text);background:var(--hover)}';
  (document.head || document.documentElement).appendChild(st);
  let mcMin = false;
  function headH() { const h = document.querySelector('#win .w-head'); return h ? h.offsetHeight : 48; }
  function toggleMin() {
    const w = document.getElementById('win');
    if (!w) return;
    const body = w.querySelector('.w-body');
    const bar = document.getElementById('savebar');
    const hh = headH();
    if (!mcMin) {
      const wh = w.offsetHeight;
      w.style.height = wh + 'px';
      if (body) body.style.overflow = 'hidden';
      const a = w.animate([{ height: wh + 'px' }, { height: hh + 'px' }], { duration: 230, easing: 'cubic-bezier(.4,0,.7,.2)', fill: 'forwards' });
      a.onfinish = () => {
        mcMin = true;
        w.classList.add('mc-min');
        if (body) body.style.display = 'none';
        if (bar) bar.style.display = 'none';
        w.style.height = '';
        try { a.cancel(); } catch (e) {}
      };
    } else {
      mcMin = false;
      w.classList.remove('mc-min');
      if (body) { body.style.display = ''; body.style.overflow = ''; }
      if (bar) bar.style.display = '';
      const wh = w.offsetHeight;
      const a = w.animate([{ height: hh + 'px' }, { height: wh + 'px' }], { duration: 230, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
      a.onfinish = () => { w.style.height = ''; try { a.cancel(); } catch (e) {} };
    }
  }
  function ensureBtn() {
    const w = document.getElementById('win');
    if (!w) return;
    const head = w.querySelector('.w-head');
    if (!head || document.getElementById('w-min')) return;
    const b = document.createElement('button');
    b.id = 'w-min';
    b.className = 'w-x';
    b.textContent = '–';
    b.title = 'Свернуть';
    const xc = document.getElementById('w-close');
    if (xc && xc.parentNode === head) head.insertBefore(b, xc); else head.appendChild(b);
    b.onclick = toggleMin;
  }
  setInterval(ensureBtn, 700);
  ensureBtn();
})();
`;
  const tail = s.lastIndexOf('})();');
  if (tail < 0) { console.error('tail not found'); process.exit(1); }
  s = s.slice(0, tail) + block + s.slice(tail);
}
fs.writeFileSync(F, s);
console.log('patch27 OK');
