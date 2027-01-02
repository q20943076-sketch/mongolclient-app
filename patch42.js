const fs=require('fs');
const F='app/src/main/assets/mongol.user.js';
let s=fs.readFileSync(F,'utf8');
const miss=[];
function rep(a,b,t){ if(s.includes(a)){s=s.split(a).join(b);} else miss.push(t); }

const OLD = `      const cs = getComputedStyle(w);
      if (cs.transform && cs.transform !== 'none') {
        const r0 = w.getBoundingClientRect();
        w.style.left = r0.left + 'px'; w.style.top = r0.top + 'px';
        w.style.right = 'auto'; w.style.bottom = 'auto'; w.style.margin = '0'; w.style.transform = 'none';
      }`;

const NEW = `      // Снимаем CSS-центрирование без чтения rect под transform:
      // если элемент центрирован translate(-50%,-50%), просто фиксируем центр экрана.
      const cs = getComputedStyle(w);
      if (cs.transform && cs.transform !== 'none') {
        const rw = w.offsetWidth || 320, rh = w.offsetHeight || 420;
        const cx = Math.max(8, (window.innerWidth - rw) / 2);
        const cy = Math.max(8, (window.innerHeight - rh) / 2);
        w.style.left = cx + 'px'; w.style.top = cy + 'px';
        w.style.right = 'auto'; w.style.bottom = 'auto'; w.style.margin = '0'; w.style.transform = 'none';
      }`;

rep(OLD, NEW, 'normalize-no-rect');
if (miss.length) { console.error('NOT FOUND: ' + miss.join(', ')); process.exit(1); }
fs.writeFileSync(F, s);
console.log('patch42 OK');
