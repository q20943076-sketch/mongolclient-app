const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const reps = [
[`  const VALID_KEYS = new Set(
    Array.from({ length: 100 }, (_, i) => 'MGL-NY26-' + String(i + 1).padStart(4, '0'))
  );
`,
`  const FREE_KEYS = new Set(Array.from({ length: 100 }, (_, i) => 'MGL-NY26-' + String(i + 1).padStart(4, '0')));
  const PRO_KEYS = new Set(Array.from({ length: 50 }, (_, i) => 'MGL-PRO26-' + String(i + 1).padStart(4, '0')));
  const VALID_KEYS = new Set([...FREE_KEYS, ...PRO_KEYS]);
  const planOf = (k) => (String(k || '').indexOf('MGL-PRO26') === 0 ? 'pro' : 'free');
`],
[`if (VALID_KEYS.has(k)) S.license = k;`,
 `if (VALID_KEYS.has(k)) { S.license = k; S.plan = planOf(k); }`],
[`S.license = k; saveLicense(k); updateLicenseUI();`,
 `S.license = k; S.plan = planOf(k); saveLicense(k); updateLicenseUI();`],
[`S.license = null; saveLicense(null); updateLicenseUI();`,
 `S.license = null; S.plan = 'free'; saveLicense(null); updateLicenseUI();`],
[`clockMs: 180000, license: null,`,
 `clockMs: 180000, license: null, plan: 'free',`],
[`nav_game: 'Партия', nav_api: 'API',`,
 `nav_game: 'Партия', nav_api: 'Движок',`],
[`nav_game: 'Game', nav_api: 'API',`,
 `nav_game: 'Game', nav_api: 'Engine',`],
[`sec_api: 'Нейросеть',`,
 `sec_api: 'Движок',`],
[`sec_api: 'Neural Network',`,
 `sec_api: 'Engine',`],
[`acct_connect_btn: 'Подключить',`,
 `acct_connect_btn: 'Подключить',
      gate_title: 'Free план',
      gate_text: 'Раздел «Аккаунты» доступен только на Pro-плане. Напиши @vityamongol, чтобы улучшить план.',
      gate_cta: '@vityamongol',
      gate_sub: 'Напиши мне, чтобы улучшить план',`],
[`acct_connect_btn: 'Connect',`,
 `acct_connect_btn: 'Connect',
      gate_title: 'Free plan',
      gate_text: 'The Accounts section is available on the Pro plan only. Message @vityamongol to upgrade.',
      gate_cta: '@vityamongol',
      gate_sub: 'Message me to upgrade',`],
[`<option value="api" data-i18n="eng_api">Нейросеть (API)</option>`,
 `<option value="sf10">Stockfish 10 · база</option>`],
[`<option value="stockfish" data-i18n="eng_sf">Stockfish (локально)</option>`,
 `<option value="sf10max">Stockfish 10 · макс. сила</option>
                  <option value="sf16">Stockfish 16 NNUE · эксп.</option>`],
[`eng.onchange = e => { if (STATE.draft) { STATE.draft.engine = e.target.value; markDirty(); } };`,
 `eng.onchange = e => { if (STATE.draft) { STATE.draft.sfVersion = e.target.value; markDirty(); } };`],
[`set('engine', d.engine);`,
 `set('engine', d.sfVersion || 'sf10');`],
[`'model', 'engine', 'mode',`,
 `'model', 'engine', 'sfVersion', 'mode',`],
[`    engine: 'api',`,
 `    engine: 'stockfish',
    sfVersion: 'sf10',`],
[`if (!['api', 'stockfish'].includes(CONFIG.engine)) CONFIG.engine = 'api';`,
 `CONFIG.engine = 'stockfish';
      if (!SF_VERSIONS[CONFIG.sfVersion]) CONFIG.sfVersion = 'sf10';`],
[`  const WIN = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;`,
 `  const SF_VERSIONS = {
    sf10: { url: 'https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js', depth: 0 },
    sf10max: { url: 'https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js', depth: 4 },
    sf16: { url: 'https://cdn.jsdelivr.net/npm/stockfish@16.0.0/src/stockfish-nnue-16-single.js', depth: 0, exp: true }
  };
  const WIN = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;`],
[`      const code = await rawGet(CONFIG.stockfishUrl);`,
 `      const ver = SF_VERSIONS[CONFIG.sfVersion] || SF_VERSIONS.sf10;
      let code = null;
      for (const u of [ver.url, CONFIG.stockfishUrl]) {
        try { code = await rawGet(u); break; } catch (e) {}
      }
      if (!code) throw new Error('не удалось загрузить движок');`],
[`    const depth = Math.max(2, Math.min(18, m.depth));`,
 `    const ver = SF_VERSIONS[CONFIG.sfVersion] || SF_VERSIONS.sf10;
    const depth = Math.max(2, Math.min(18, m.depth + (ver.depth || 0)));`],
[`    persist();
    applyTheme();`,
 `    persist();
    try { if (sf) { sf.terminate(); } } catch (e) {}
    sf = null; sfReady = null;
    applyTheme();`],
[`    sfReady.catch(() => { sfReady = null; sf = null; });`,
 `    sfReady.catch(() => { sfReady = null; sf = null; try { CONFIG.sfVersion = 'sf10'; } catch (e) {} });`],
[`  function renderAccounts() {`,
 `  function planGate() {
    const sec = document.getElementById('sec-accounts');
    if (!sec) return;
    let g = document.getElementById('acct-gate');
    if (!g) {
      g = document.createElement('div');
      g.id = 'acct-gate';
      g.innerHTML = '<div class="gate-card"><div class="gate-title"></div><div class="gate-text"></div><div class="gate-cta">@vityamongol</div><div class="gate-sub"></div></div>';
      sec.appendChild(g);
    }
    const T = { 'gate-title': 'gate_title', 'gate-text': 'gate_text', 'gate-sub': 'gate_sub' };
    for (const cls in T) { const el = g.querySelector('.' + cls); if (el) el.textContent = t(T[cls]); }
    g.hidden = S.plan === 'pro';
  }
  function renderAccounts() {`],
[`    const hero = $('acct-current'), list = $('acct-list'), cnt = $('acct-count');`,
 `    const hero = $('acct-current'), list = $('acct-list'), cnt = $('acct-count');
    planGate();`],
];
const miss = [];
for (const [a, b] of reps) {
  if (!s.includes(a)) { miss.push(a.slice(0, 60)); continue; }
  s = s.split(a).join(b);
}
if (miss.length) { console.error('NOT FOUND:\n' + miss.join('\n---\n')); process.exit(1); }
fs.writeFileSync(F, s);
console.log('patch OK, pairs:', reps.length);
