const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const P = [];
P.push([`                <button id="btn-autoanalyze" class="btn"><span class="toggle-dot"></span><span class="toggle-label">Auto-analyze: ON</span></button>
                <button id="btn-threats" class="btn"><span class="toggle-dot"></span><span class="toggle-label">Угрозы: OFF</span></button>`,
`                <button id="btn-autoanalyze" class="btn"><span class="toggle-dot"></span><span class="toggle-label">Auto-analyze: ON</span></button>`]);
P.push([`            <div id="status" class="status" data-i18n="ready">Готов</div>`,
`            <div class="group">
              <div class="group-title" data-i18n="grp_threats">Угрозы</div>
              <div class="toggle-row" style="margin-bottom:2px">
                <button id="btn-threats" class="btn"><span class="toggle-dot"></span><span class="toggle-label">Показывать угрозы: OFF</span></button>
              </div>
            </div>
            <div id="status" class="status" data-i18n="ready">Готов</div>`]);
P.push([`      threats: 'Угрозы',`, `      grp_threats: 'Угрозы', threats: 'Показывать угрозы',`]);
P.push([`      threats: 'Threats',`, `      grp_threats: 'Threats', threats: 'Show threats',`]);
const miss = [];
for (const [a, b] of P) {
  if (!s.includes(a)) { miss.push(a.slice(0, 60)); continue; }
  s = s.split(a).join(b);
}
if (miss.length) { console.error('NOT FOUND:\n' + miss.join('\n---\n')); process.exit(1); }
const reSkin = /  function applyBoardSkin\(src\) \{[\s\S]*?st\.textContent = css;\n  \}/;
if (!reSkin.test(s)) { console.error('applyBoardSkin not found'); process.exit(1); }
const NEWFN = `  let skinTouched = [];
  function applyBoardSkin(src) {
    const th = (src && src.boardTheme) || 'classic';
    const rad = Math.max(0, Math.min(40, Number((src && src.boardRadius) || 0)));
    let st = document.getElementById('mc-board-skin');
    if (!st) {
      st = document.createElement('style');
      st.id = 'mc-board-skin';
      (document.head || document.documentElement).appendChild(st);
    }
    let css = '';
    if (rad > 0) {
      css += 'wc-chess-board, chess-board, #board-single, #board-play-computer { border-radius:' + rad + 'px !important; overflow:hidden !important; }';
    }
    st.textContent = css;
    const pair = BOARD_THEMES[th];
    for (const el of skinTouched) { try { el.style.removeProperty('background-color'); } catch (e) {} }
    skinTouched = [];
    if (!pair) return;
    const root = findChessComBoard();
    if (!root) return;
    const paint = (scope) => {
      if (!scope || !scope.querySelectorAll) return;
      for (const el of scope.querySelectorAll('[data-square], [class*="square-"]')) {
        if (/\\bpiece\\b/.test(String(el.className || ''))) continue;
        const c = coordFromEl(el);
        if (!c) continue;
        const f = c.charCodeAt(0) - 96, r = Number(c[1]);
        if (f < 1 || f > 8 || r < 1 || r > 8) continue;
        const dark = ((f + r) % 2 === 0);
        el.style.setProperty('background-color', dark ? pair[1] : pair[0], 'important');
        skinTouched.push(el);
      }
    };
    paint(root);
    try { if (root.shadowRoot) paint(root.shadowRoot); } catch (e) {}
  }`;
s = s.replace(reSkin, NEWFN);
const GA = `    if (key !== S.geomKey) {
      S.geomKey = key;
      if (S.lastResult) renderArrows(S.lastResult.shown || S.lastResult.candidates, true);
    }`;
if (!s.includes(GA)) { console.error('geom anchor not found'); process.exit(1); }
s = s.split(GA).join(GA + `
    try { applyBoardSkin(STATE.draft || CONFIG); } catch (e) {}`);
fs.writeFileSync(F, s);
console.log('patch10 OK');
