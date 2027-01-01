const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('__mcUi8')) { console.log('already applied'); process.exit(0); }
const block = `

/* ---------- UI v8: открытие/закрытие окна из иконки (linux-style) ---------- */
(function () {
  if (window.__mcUi8) return;
  window.__mcUi8 = true;
  const winEl = () => document.getElementById('win');
  const launch = () => document.getElementById('launcher');
  function centers() {
    const w = winEl(), l = launch();
    if (!w || !l) return null;
    const lr = l.getBoundingClientRect();
    const wr = w.getBoundingClientRect();
    return { dx: (lr.left + lr.width / 2) - (wr.left + wr.width / 2), dy: (lr.top + lr.height / 2) - (wr.top + wr.height / 2) };
  }
  function playIn() {
    const w = winEl();
    if (!w || w.hidden) return;
    const c = centers();
    if (!c) return;
    try {
      w.animate([
        { transform: 'translate(' + c.dx + 'px,' + c.dy + 'px) scale(0.05)', opacity: 0.25 },
        { transform: 'none', opacity: 1 }
      ], { duration: 260, easing: 'cubic-bezier(.2,.9,.25,1)', composite: 'add' });
    } catch (e) {}
  }
  let closing = false;
  function playOut(done) {
    const w = winEl();
    if (!w || w.hidden) { done(); return; }
    const c = centers();
    if (!c || !w.animate) { done(); return; }
    try {
      closing = true;
      const a = w.animate([
        { transform: 'none', opacity: 1 },
        { transform: 'translate(' + c.dx + 'px,' + c.dy + 'px) scale(0.05)', opacity: 0.2 }
      ], { duration: 200, easing: 'cubic-bezier(.4,0,.8,.4)', composite: 'add' });
      a.onfinish = () => { closing = false; done(); };
      a.oncancel = () => { closing = false; };
      setTimeout(() => { if (closing) { closing = false; done(); } }, 420);
    } catch (e) { closing = false; done(); }
  }
  function hookClose(id) {
    const el = document.getElementById(id);
    if (!el || el.__mcAnimHook) return;
    el.__mcAnimHook = true;
    const prev = el.onclick;
    el.onclick = function (ev) {
      const w = winEl();
      if (!w || w.hidden) { if (prev) prev.call(el, ev); return; }
      playOut(() => { if (prev) { try { prev.call(el, ev); } catch (e) {} } else { w.hidden = true; } });
    };
  }
  const mo = new MutationObserver(() => {
    const w = winEl();
    if (w && !w.hidden && !closing) playIn();
  });
  function tick() {
    const w = winEl();
    if (w && !mo.__observing) { mo.observe(w, { attributes: true, attributeFilter: ['hidden'] }); mo.__observing = true; }
    hookClose('w-close');
    hookClose('bar-close');
  }
  setInterval(tick, 700);
  tick();
})();
`;
const tail = s.lastIndexOf('})();');
if (tail < 0) { console.error('tail not found'); process.exit(1); }
s = s.slice(0, tail) + block + s.slice(tail);
fs.writeFileSync(F, s);
console.log('patch25 OK');
