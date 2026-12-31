const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const BT = String.fromCharCode(96);
const P = [];
P.push([`      gate_title: 'Free план',`, `      nav_ui: 'Интерфейс', sec_ui: 'Интерфейс',
      grp_tempo: 'Темп', tempo: 'Темп игры', t_attack: 'Атака', t_balance: 'Баланс', t_defense: 'Защита',
      threats: 'Угрозы',
      grp_board: 'Доска', board_theme: 'Тема доски', board_radius: 'Скругление доски, px',
      bt_classic: 'Классика', bt_nut: 'Орех', bt_lagoon: 'Лагуна', bt_graphite: 'Графит', bt_purple: 'Фиолетовый', bt_bw: 'Чёрно-белый', bt_amoled: 'Чёрно-белый (Amoled)',
      gate_title: 'Free план',`]);
P.push([`      gate_title: 'Free plan',`, `      nav_ui: 'Interface', sec_ui: 'Interface',
      grp_tempo: 'Tempo', tempo: 'Play tempo', t_attack: 'Attack', t_balance: 'Balance', t_defense: 'Defense',
      threats: 'Threats',
      grp_board: 'Board', board_theme: 'Board theme', board_radius: 'Board rounding, px',
      bt_classic: 'Classic', bt_nut: 'Walnut', bt_lagoon: 'Lagoon', bt_graphite: 'Graphite', bt_purple: 'Purple', bt_bw: 'Black & white', bt_amoled: 'Black & white (Amoled)',
      gate_title: 'Free plan',`]);
P.push([`    autoMove: false, autoAnalyze: true,`, `    autoMove: false, autoAnalyze: true,
    tempo: 'balance', showThreats: false, boardTheme: 'classic', boardRadius: 0,`]);
P.push([`'lang', 'prompt', 'autoMove', 'autoAnalyze']`, `'lang', 'prompt', 'autoMove', 'autoAnalyze', 'tempo', 'showThreats', 'boardTheme', 'boardRadius']`]);
P.push([`clockMs: 180000, license: null, plan: 'free',`, `clockMs: 180000, license: null, plan: 'free', threat: null,`]);
P.push(['  const HTML = ' + BT, `  const ICON_UI = ${BT}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.2 0-1.1.9-2 2-2h2.3A4.7 4.7 0 0 0 21 9.8C21 6 17 3 12 3z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/></svg>${BT};
  const HTML = ${BT}`]);
P.push([`        <button class="nav" data-sec="accounts">\${ICON_USERS}<span data-i18n="nav_accounts">Аккаунты</span></button>`,
`        <button class="nav" data-sec="accounts">\${ICON_USERS}<span data-i18n="nav_accounts">Аккаунты</span></button>
        <button class="nav" data-sec="ui">\${ICON_UI}<span data-i18n="nav_ui">Интерфейс</span></button>`]);
P.push([`            <div class="group">
              <div class="group-title" data-i18n="grp_automation">Автоматизация</div>`,
`            <div class="group">
              <div class="group-title" data-i18n="grp_tempo">Темп</div>
              <div class="fld"><span data-i18n="tempo">Темп игры</span>
                <select id="tempo">
                  <option value="attack" data-i18n="t_attack">Атака</option>
                  <option value="balance" data-i18n="t_balance">Баланс</option>
                  <option value="defense" data-i18n="t_defense">Защита</option>
                </select>
              </div>
            </div>
            <div class="group">
              <div class="group-title" data-i18n="grp_automation">Автоматизация</div>`]);
P.push([`                <button id="btn-autoanalyze" class="btn"><span class="toggle-dot"></span><span class="toggle-label">Auto-analyze: ON</span></button>`,
`                <button id="btn-autoanalyze" class="btn"><span class="toggle-dot"></span><span class="toggle-label">Auto-analyze: ON</span></button>
                <button id="btn-threats" class="btn"><span class="toggle-dot"></span><span class="toggle-label">Угрозы: OFF</span></button>`]);
P.push([`          <section id="sec-settings" class="sec">`,
`          <section id="sec-ui" class="sec">
            <h3 data-i18n="sec_ui">Интерфейс</h3>
            <div class="group">
              <div class="group-title" data-i18n="grp_board">Доска</div>
              <div class="fld"><span data-i18n="board_theme">Тема доски</span>
                <select id="board-theme">
                  <option value="classic" data-i18n="bt_classic">Классика</option>
                  <option value="nut" data-i18n="bt_nut">Орех</option>
                  <option value="lagoon" data-i18n="bt_lagoon">Лагуна</option>
                  <option value="graphite" data-i18n="bt_graphite">Графит</option>
                  <option value="purple" data-i18n="bt_purple">Фиолетовый</option>
                  <option value="bw" data-i18n="bt_bw">Чёрно-белый</option>
                  <option value="amoled" data-i18n="bt_amoled">Чёрно-белый (Amoled)</option>
                </select>
              </div>
              <div class="fld"><span><span data-i18n="board_radius">Скругление доски, px</span> <b id="board-radius-val">0</b></span>
                <input id="board-radius" type="range" min="0" max="32" step="1" value="0">
              </div>
            </div>
          </section>

          <section id="sec-settings" class="sec">`]);
P.push([`  /* ---------- Хранилище ---------- */`,
`  const BOARD_THEMES = {
    classic: null,
    nut: ['#f0d9b5', '#b58863'],
    lagoon: ['#dee3e6', '#8ca2ad'],
    graphite: ['#c9ced6', '#6e7681'],
    purple: ['#e8ddf5', '#8c62b0'],
    bw: ['#ffffff', '#bdbdbd'],
    amoled: ['#161616', '#000000']
  };
  function applyBoardSkin(src) {
    let st = document.getElementById('mc-board-skin');
    if (!st) {
      st = document.createElement('style');
      st.id = 'mc-board-skin';
      (document.head || document.documentElement).appendChild(st);
    }
    const th = (src && src.boardTheme) || 'classic';
    const rad = Math.max(0, Math.min(40, Number((src && src.boardRadius) || 0)));
    let css = '';
    const pair = BOARD_THEMES[th];
    if (pair) {
      for (let f = 1; f <= 8; f++) {
        for (let r = 1; r <= 8; r++) {
          const dark = ((f + r) % 2 === 0);
          const col = dark ? pair[1] : pair[0];
          const sq = String.fromCharCode(96 + f) + r;
          css += '.square-' + f + r + ',[data-square="' + sq + '"]{background-color:' + col + ' !important;}';
        }
      }
    }
    if (rad > 0) {
      css += 'wc-chess-board, chess-board, #board-single, #board-play-computer { border-radius:' + rad + 'px !important; overflow:hidden !important; }';
    }
    st.textContent = css;
  }

  /* ---------- Хранилище ---------- */`]);
P.push([`      host.style.setProperty('--ring', hexMix(c.accent, c.bg, 0.35));
    }
  }`,
`      host.style.setProperty('--ring', hexMix(c.accent, c.bg, 0.35));
    }
    try { applyBoardSkin(src); } catch (e) {}
  }`]);
P.push([`    set('c-accent', d.custom.accent);`,
`    set('c-accent', d.custom.accent);
    set('tempo', d.tempo || 'balance');
    set('board-theme', d.boardTheme || 'classic');
    set('board-radius', d.boardRadius || 0);
    const brv = $('board-radius-val'); if (brv) brv.textContent = String(d.boardRadius || 0);`]);
P.push([`    if (r) r.classList.toggle('on', d.style === 'rage');
  }`,
`    if (r) r.classList.toggle('on', d.style === 'rage');
    const thb = $('btn-threats');
    if (thb) {
      const lab = thb.querySelector('.toggle-label');
      if (lab) lab.textContent = t('threats') + ': ' + (d.showThreats ? 'ON' : 'OFF');
      thb.classList.toggle('on', !!d.showThreats);
    }
  }`]);
P.push([`    const mode = $('mode');
    if (mode) mode.onchange = e => { if (STATE.draft) { STATE.draft.mode = e.target.value; markDirty(); } };`,
`    const mode = $('mode');
    if (mode) mode.onchange = e => { if (STATE.draft) { STATE.draft.mode = e.target.value; markDirty(); } };
    const tempo = $('tempo');
    if (tempo) tempo.onchange = e => { if (STATE.draft) { STATE.draft.tempo = e.target.value; markDirty(); } };
    const bth = $('board-theme');
    if (bth) bth.onchange = e => { if (STATE.draft) { STATE.draft.boardTheme = e.target.value; markDirty(); applyTheme(); } };
    const brad = $('board-radius');
    if (brad) brad.oninput = e => {
      if (!STATE.draft) return;
      STATE.draft.boardRadius = Number(e.target.value) || 0;
      markDirty(); applyTheme();
      const bv = $('board-radius-val'); if (bv) bv.textContent = String(STATE.draft.boardRadius);
    };
    const thb = $('btn-threats');
    if (thb) thb.onclick = () => { if (!STATE.draft) return; STATE.draft.showThreats = !STATE.draft.showThreats; markDirty(); syncToggles(); };`]);
P.push([`      style: CONFIG.style, history: (S.history.join(' ') || '—'),`,
`      style: CONFIG.style, tempo: CONFIG.tempo || 'balance', history: (S.history.join(' ') || '—'),`]);
P.push([`      S.lastResult = result;
      S.lastFail = null;`,
`      S.lastResult = result;
      S.lastFail = null;
      S.threat = null;
      if (CONFIG.showThreats) { setTimeout(() => { try { computeThreat(fenAtStart, result); } catch (e) {} }, 400); }`]);
P.push([`    });
  }
  function updateGeometry() {`,
`    });
    try { drawThreatOnSvg(svg, g, fenNow); } catch (e) {}
  }
  function updateGeometry() {`]);
P.push([`  function updateGeometry() {`,
`  let threatSeq = 0;
  async function computeThreat(fen, result) {
    if (!CONFIG.showThreats || S.analyzing) return;
    if (!result || !result.move) return;
    const myColor = S.adapter ? S.adapter.getEngineColor() : 'white';
    if (sideFromFen(fen) !== myColor) return;
    const seq = ++threatSeq;
    try {
      const C = ChessCtor(); if (!C) return;
      const c = new C(fen);
      const mv = c.move({ from: result.move.slice(0, 2), to: result.move.slice(2, 4), promotion: result.move[4] || 'q' });
      if (!mv) return;
      const f2 = c.fen();
      let r = null;
      try { r = await callAPI(f2); } catch (e) { return; }
      if (seq !== threatSeq || S.fen !== fen || !r || !r.move) return;
      S.threat = { fen: fen, move: r.move };
      const R = S.lastResult;
      if (R && R.fen === fen) renderArrows(R.shown || R.candidates, true);
    } catch (e) {}
  }
  function drawThreatOnSvg(svg, g, fen) {
    if (!CONFIG.showThreats) return;
    const th = S.threat;
    if (!th || th.fen !== fen || !th.move) return;
    const m = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/.exec(th.move);
    if (!m) return;
    const from = sqToLocal(m[1], g), to = sqToLocal(m[2], g);
    const host = $('noir-root');
    const cs = host ? getComputedStyle(host) : null;
    const color = (cs && cs.getPropertyValue('--arrow3').trim()) || '#7d818a';
    const cell = g.cell;
    const el = svgEl('g');
    el.append(
      svgEl('path', { d: 'M ' + from.x + ' ' + from.y + ' L ' + to.x + ' ' + to.y, fill: 'none', stroke: color, 'stroke-width': cell * 0.075, 'stroke-linecap': 'round', 'stroke-dasharray': (cell * 0.16).toFixed(1) + ' ' + (cell * 0.12).toFixed(1), opacity: '0.9' }),
      svgEl('circle', { cx: from.x, cy: from.y, r: cell * 0.10, fill: color, opacity: '0.9' })
    );
    svg.appendChild(el);
  }
  function updateGeometry() {`]);
const miss = [];
for (const [a, b] of P) {
  if (!s.includes(a)) { miss.push(a.slice(0, 70)); continue; }
  s = s.split(a).join(b);
}
if (miss.length) { console.error('NOT FOUND:\n' + miss.join('\n---\n')); process.exit(1); }
fs.writeFileSync(F, s);
console.log('patch9 OK, pairs:', P.length);
