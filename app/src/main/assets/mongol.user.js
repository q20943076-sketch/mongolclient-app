// ==UserScript==
// @name         MongolClient — Chess.com (mobile)
// @namespace    mongolclient
// @version      1.1
// @description  Chess.com overlay: авто-анализ, eval-bar, стрелки, авто-ход, темы, ключи, Stockfish, аккаунты
// @match        https://www.chess.com/*
// @grant        GM_xmlhttpRequest
// @connect      mugen-ai.api-gate.cc
// @connect      cdn.jsdelivr.net
// @connect      api.chess.com
// @connect      *
// @run-at       document-idle
// ==/UserScript==
(function () {
  'use strict';

    const FREE_KEYS = new Set(["MGL-CNT-KQ77KW8M","MGL-CNT-YHYKTJUX","MGL-CNT-J27ZHH9Q","MGL-CNT-7UR8XSDE","MGL-CNT-5RUV8C37","MGL-CNT-DHJHK6LT","MGL-CNT-FMBXF55L","MGL-CNT-DMV94Q6A","MGL-CNT-Z5A2DNML","MGL-CNT-CC4W6LCC","MGL-CNT-2ECZQTHV","MGL-CNT-3Q7GHYB9","MGL-CNT-6QCYP7K9","MGL-CNT-6YT6WMY6","MGL-CNT-PQGGJS3F","MGL-CNT-V8LU7JF5","MGL-CNT-XV8YTJRZ","MGL-CNT-TX6RLT68","MGL-CNT-ZRMP7XPG","MGL-CNT-9RCXDG9G","MGL-CNT-38XSNH3D","MGL-CNT-VXZFLQ73","MGL-CNT-3LYZC4QQ","MGL-CNT-RAEYALQB","MGL-CNT-3SGX5PVH","MGL-CNT-HMJ543AD","MGL-CNT-478GPQY4","MGL-CNT-2DU2DTZH","MGL-CNT-CKKT233A","MGL-CNT-T22YE7TV","MGL-CNT-KKJ5FVRM","MGL-CNT-FX77AU9G","MGL-CNT-GRDLJUYR","MGL-CNT-NAV2396Q","MGL-CNT-XLV8F5QU","MGL-CNT-2QQEKLJS","MGL-CNT-XG45RPAK","MGL-CNT-VVJXQW86","MGL-CNT-Q3KXGZLV","MGL-CNT-FFK9Z6XF","MGL-CNT-8DQPFD49","MGL-CNT-XTETTMTH","MGL-CNT-D9QQX8BM","MGL-CNT-HA7LUQ8R","MGL-CNT-D7VF8WP2","MGL-CNT-EHW864PG","MGL-CNT-RYSADA9W","MGL-CNT-QXFBGWTL","MGL-CNT-W89F788T","MGL-CNT-RHHD7FQX"]);
  const PRO_KEYS = new Set(["MGL-CNT-5HDQSDQL","MGL-CNT-EZQXP5YZ","MGL-CNT-GLCBSGW3","MGL-CNT-VJ6DE2LS","MGL-CNT-WCBGGGGE","MGL-CNT-5WSP2Z9P","MGL-CNT-R5P7CEMR","MGL-CNT-6AQP3K9C","MGL-CNT-5UT8VJTU","MGL-CNT-NBU9UH3Y","MGL-CNT-5JYF4WVZ","MGL-CNT-FXZ7W46N","MGL-CNT-ZVK9L33E","MGL-CNT-CWK2PQX8","MGL-CNT-9XCFVCSQ","MGL-CNT-FV8J4SWY","MGL-CNT-LNY4S3V9","MGL-CNT-D37A24UB","MGL-CNT-VVNWGSDP","MGL-CNT-43RRFXJ6","MGL-CNT-9T2JJ2YP","MGL-CNT-UPDG7WLZ","MGL-CNT-HKVDYKAC","MGL-CNT-67A7XW4W","MGL-CNT-CT92LXAW","MGL-CNT-FNCQT3SV","MGL-CNT-5R9T5STC","MGL-CNT-AWDLK9TU","MGL-CNT-JNAYJJS8","MGL-CNT-DGLXE4LW","MGL-CNT-DM2MM6H4","MGL-CNT-QP8CV74C","MGL-CNT-5SE5BZK9","MGL-CNT-HYLMVNK6","MGL-CNT-BW8P2AMH","MGL-CNT-TM28EXUR","MGL-CNT-MHMA7NEH","MGL-CNT-L7MA393C","MGL-CNT-7M5SEET3","MGL-CNT-LTAPL4LJ","MGL-CNT-6PC9T9DY","MGL-CNT-Y6J883Y4","MGL-CNT-DM7P498D","MGL-CNT-N3QFPKLT","MGL-CNT-5GPAV8BT","MGL-CNT-BLMA2A4P","MGL-CNT-LH275HHC","MGL-CNT-4TZAPWZL","MGL-CNT-GDG87JDN","MGL-CNT-2K44KBLY"]);
  const VALID_KEYS = new Set([...FREE_KEYS, ...PRO_KEYS]);
  window.__mcProKeys = PRO_KEYS;
  const planOf = (k) => (PRO_KEYS.has(String(k || '').trim().toUpperCase()) ? 'pro' : 'free');

  const I18N = {
    ru: {
      nav_game: 'Партия', nav_api: 'Движок', nav_settings: 'Настройка',
      sec_game: 'Партия', sec_api: 'Движок', sec_settings: 'Настройка',
      grp_style: 'Стиль и сила', grp_automation: 'Автоматизация', grp_connection: 'Подключение',
      grp_prompt: 'Промт', grp_interface: 'Интерфейс', grp_colors: 'Свои цвета', grp_access: 'Доступ',
      style: 'Стиль игры', style_legit: 'Legit', style_rage: 'Rage',
      mode: 'Режим отыгровки', m_novice: 'Новичок 300+', m_medium: 'Средний 800+',
      m_strong: 'Сильный 1350+', m_master: 'Мастер 1900+', m_grandmaster: 'Гроссмейстер 2300+',
      auto_move: 'Auto-move', auto_analyze: 'Auto-analyze', analyze: 'Analyze', test_api: 'Test API',
      api_url: 'API URL', api_key: 'API Key', model: 'Model', prompt: 'Промт запроса',
      prompt_hint: 'Плейсхолдеры: {fen} {side} {mode} {elo} {noise} {suboptimal} {style} {history} {clock} {legal}',
      language: 'Язык', theme: 'Тема', th_mono: 'Монохром (ч/б)', th_newyear: 'Новогодняя', th_noir: 'Noir', th_custom: 'Своя',
      colors: 'Свои цвета', c_bg: 'Фон', c_panel: 'Панель', c_border: 'Рамка', c_text: 'Текст', c_accent: 'Акцент',
      save: 'Сохранить', close: 'Закрыть', saved: 'Сохранено', unsaved: 'Есть несохранённые изменения',
      lic_title: 'Ключ доступа', lic_ph: 'MGL-CNT-XXXXXXXX', lic_btn: 'Активировать', lic_change: 'Сменить ключ',
      lic_wait: 'Введите ключ доступа', lic_ok: 'Ключ активирован: ', lic_bad: 'Неверный ключ',
      ready: 'Готов', hint: 'Твой ход — 1 стрелка, ход соперника — 3 вероятных ответа.',
      show_key: 'Показать ключ', hide_key: 'Скрыть ключ',
      engine: 'Движок', eng_api: 'Нейросеть (API)', eng_sf: 'Stockfish (локально)',
      eng_note: 'Stockfish считается в браузере, API-ключ не используется.',
      nav_accounts: 'Аккаунты', sec_accounts: 'Аккаунты', acct_current: 'Текущий аккаунт', acct_multi: 'Мультиаккаунты',
      acct_connect: '+ Подключить аккаунт', acct_switch: 'Переключить', acct_remove: 'Отключить',
      acct_empty: 'Пока нет подключённых аккаунтов', acct_no_current: 'Аккаунт не определён — войди на chess.com',
      acct_loading: 'Загружаю профиль…', acct_err: 'Ошибка данных', acct_auth_fail: 'Вход не выполнен — проверь пароль',
      acct_bad_name: 'Некорректный логин chess.com', acct_dup: 'Аккаунт уже подключён', acct_dup_current: 'Это текущий аккаунт',
      acct_checking: 'Проверяю профиль…', acct_add_err: 'Не удалось подключить', acct_added: 'Аккаунт подключён',
      acct_switching: 'Переключаюсь на', acct_removed: 'Аккаунт отключён', acct_modal_title: 'Подключить аккаунт',
      acct_login_lbl: 'Логин Chess.com', acct_pass_lbl: 'Пароль',
      acct_note: 'Пароль необязателен и нужен только для автовхода. Хранится локально в браузере открытым текстом.',
      acct_connect_btn: 'Подключить',
      nav_ui: 'Интерфейс', sec_ui: 'Интерфейс',
      grp_tempo: 'Темп', tempo: 'Темп игры', t_attack: 'Атака', t_balance: 'Баланс', t_defense: 'Защита',
      grp_threats: 'Угрозы', threats: 'Показывать угрозы',
      grp_board: 'Доска', board_theme: 'Тема доски', board_radius: 'Скругление доски, px',
      bt_classic: 'Классика', bt_nut: 'Орех', bt_lagoon: 'Лагуна', bt_graphite: 'Графит', bt_purple: 'Фиолетовый', bt_bw: 'Чёрно-белый', bt_amoled: 'Чёрно-белый (Amoled)',
      mo_100: 'Новичок (100)', mo_400: 'Начинающий (400)', mo_600: 'Начинающий (600)', mo_900: 'Средний (900)', mo_1200: 'Средний II (1200)', mo_1600: 'Продвинутый (1600)', mo_2000: 'Эксперт (2000)', mo_2400: 'Мастер (2400)', mo_2800: 'Гроссмейстер (2800)', mo_3200: 'Максимально (3200)',
      gate_title: 'Free план',
      gate_text: 'Раздел «Аккаунты» доступен только на Pro-плане. Напиши @vityamongol, чтобы улучшить план.',
      gate_cta: '@vityamongol',
      gate_sub: 'Напиши мне, чтобы улучшить план',
    },
    en: {
      nav_game: 'Game', nav_api: 'Engine', nav_settings: 'Settings',
      sec_game: 'Game', sec_api: 'Engine', sec_settings: 'Settings',
      grp_style: 'Style & strength', grp_automation: 'Automation', grp_connection: 'Connection',
      grp_prompt: 'Prompt', grp_interface: 'Interface', grp_colors: 'Custom colors', grp_access: 'Access',
      style: 'Play style', style_legit: 'Legit', style_rage: 'Rage',
      mode: 'Strength mode', m_novice: 'Novice 300+', m_medium: 'Medium 800+',
      m_strong: 'Strong 1350+', m_master: 'Master 1900+', m_grandmaster: 'Grandmaster 2300+',
      auto_move: 'Auto-move', auto_analyze: 'Auto-analyze', analyze: 'Analyze', test_api: 'Test API',
      api_url: 'API URL', api_key: 'API Key', model: 'Model', prompt: 'Request prompt',
      prompt_hint: 'Placeholders: {fen} {side} {mode} {elo} {noise} {suboptimal} {style} {history} {clock} {legal}',
      language: 'Language', theme: 'Theme', th_mono: 'Monochrome (B/W)', th_newyear: 'New Year', th_noir: 'Noir', th_custom: 'Custom',
      colors: 'Custom colors', c_bg: 'Background', c_panel: 'Panel', c_border: 'Border', c_text: 'Text', c_accent: 'Accent',
      save: 'Save', close: 'Close', saved: 'Saved', unsaved: 'Unsaved changes',
      lic_title: 'Access key', lic_ph: 'MGL-CNT-XXXXXXXX', lic_btn: 'Activate', lic_change: 'Change key',
      lic_wait: 'Enter access key', lic_ok: 'Key activated: ', lic_bad: 'Invalid key',
      ready: 'Ready', hint: 'Your move — 1 arrow, opponent move — 3 probable replies.',
      show_key: 'Show key', hide_key: 'Hide key',
      engine: 'Engine', eng_api: 'Neural network (API)', eng_sf: 'Stockfish (local)',
      eng_note: 'Stockfish runs in your browser, API key is not used.',
      nav_accounts: 'Accounts', sec_accounts: 'Accounts', acct_current: 'Current account', acct_multi: 'Multi-accounts',
      acct_connect: '+ Connect account', acct_switch: 'Switch', acct_remove: 'Disconnect',
      acct_empty: 'No connected accounts yet', acct_no_current: 'Account not detected — sign in on chess.com',
      acct_loading: 'Loading profile…', acct_err: 'Data error', acct_auth_fail: 'Sign-in failed — check password',
      acct_bad_name: 'Invalid chess.com login', acct_dup: 'Account already connected', acct_dup_current: 'This is the current account',
      acct_checking: 'Checking profile…', acct_add_err: 'Failed to connect', acct_added: 'Account connected',
      acct_switching: 'Switching to', acct_removed: 'Account disconnected', acct_modal_title: 'Connect account',
      acct_login_lbl: 'Chess.com login', acct_pass_lbl: 'Password',
      acct_note: 'Password is optional and only used for auto sign-in. Stored locally in your browser as plain text.',
      acct_connect_btn: 'Connect',
      nav_ui: 'Interface', sec_ui: 'Interface',
      grp_tempo: 'Tempo', tempo: 'Play tempo', t_attack: 'Attack', t_balance: 'Balance', t_defense: 'Defense',
      grp_threats: 'Threats', threats: 'Show threats',
      grp_board: 'Board', board_theme: 'Board theme', board_radius: 'Board rounding, px',
      bt_classic: 'Classic', bt_nut: 'Walnut', bt_lagoon: 'Lagoon', bt_graphite: 'Graphite', bt_purple: 'Purple', bt_bw: 'Black & white', bt_amoled: 'Black & white (Amoled)',
      mo_100: 'Novice (100)', mo_400: 'Beginner (400)', mo_600: 'Beginner (600)', mo_900: 'Intermediate (900)', mo_1200: 'Intermediate II (1200)', mo_1600: 'Advanced (1600)', mo_2000: 'Expert (2000)', mo_2400: 'Master (2400)', mo_2800: 'Grandmaster (2800)', mo_3200: 'Maximum (3200)',
      gate_title: 'Free plan',
      gate_text: 'The Accounts section is available on the Pro plan only. Message @vityamongol to upgrade.',
      gate_cta: '@vityamongol',
      gate_sub: 'Message me to upgrade',
    }
  };

  const DEFAULT_PROMPT = [
    'FEN: {fen}',
    'Ход сейчас: {side} — верни лучший ход ИМЕННО за эту сторону.',
    'Режим: {mode} (сила ~{elo} Elo, шум оценки ±{noise} cp, доля неоптимальных {suboptimal})',
    'Стиль: {style}',
    'История (UCI): {history}',
    'Часы, мс: {clock}',
    'Легальные ходы: {legal}',
    'Верни JSON: {"move":"e2e4","eval_cp":35,"candidates":[{"move":"e2e4","prob":0.47},{"move":"d2d4","prob":0.28},{"move":"g1f3","prob":0.15}],"delay_ms":800}',
    'move — UCI, только из списка легальных. eval_cp — оценка позиции для белых в сантипешках. candidates — 3 лучших хода. delay_ms — 100..2500.'
  ].join('\n');

  const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
  [hidden]{display:none!important}
  #noir-root{
    --bg:#0b0c0e;--panel:#121317;--panel-2:#17191e;--input:#0d0f12;--border:#23262d;--border-2:#2e323b;
    --text:#f2f3f5;--muted:#8b909a;--accent:#ffffff;--good:#ffffff;--bad:#6b6f77;--mid:#d0d2d6;
    --arrow1:#ffffff;--arrow2:#b9bcc2;--arrow3:#7d818a;
    --btn:#181b20;--btn-border:#2b2f37;--hover:rgba(255,255,255,.06);--ring:rgba(255,255,255,.18);
    color:var(--text);font-family:'Inter',ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
    font-size:13px;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility
  }
  #noir-root[data-theme="newyear"]{
    --bg:#04120b;--panel:#071f13;--panel-2:#0a2919;--input:#04120b;--border:#1b4229;--border-2:#27593a;
    --text:#eafff2;--muted:#8bbfa2;--accent:#f5c451;--good:#33d17a;--bad:#ff4d4d;--mid:#dfe6ee;
    --arrow1:#f5c451;--arrow2:#33d17a;--arrow3:#ff6b6b;--btn:#0a2a19;--btn-border:#27593a;
    --hover:rgba(255,255,255,.07);--ring:rgba(245,196,81,.35)
  }
  #noir-root[data-theme="noir"]{
    --bg:#0b0d10;--panel:#12151a;--panel-2:#171b22;--input:#0e1116;--border:#232a33;--border-2:#2f3a46;
    --text:#e6e9ee;--muted:#8b95a5;--accent:#5ad1ff;--good:#33d17a;--bad:#ff4d4d;--mid:#dfe6ee;
    --arrow1:#5ad1ff;--arrow2:#f5c451;--arrow3:#b58cff;--btn:#1b2129;--btn-border:#2f3a46;
    --hover:rgba(255,255,255,.06);--ring:rgba(90,209,255,.3)
  }
  #noir-root *{box-sizing:border-box}
  #noir-root button,#noir-root input,#noir-root select,#noir-root textarea{font-family:inherit}
  #noir-root ::selection{background:var(--accent);color:var(--bg)}

  /* снег для новогодней темы */
  #snow{position:fixed;inset:0;pointer-events:none;z-index:9996;display:none}
  #noir-root[data-theme="newyear"] #snow{
    display:block;
    background-image:
      radial-gradient(2px 2px at 12% 10%, rgba(255,255,255,.85), transparent),
      radial-gradient(2px 2px at 32% 40%, rgba(255,255,255,.7), transparent),
      radial-gradient(3px 3px at 55% 15%, rgba(255,255,255,.8), transparent),
      radial-gradient(2px 2px at 72% 65%, rgba(255,255,255,.75), transparent),
      radial-gradient(2px 2px at 88% 25%, rgba(255,255,255,.7), transparent);
    background-size:260px 260px,300px 300px,340px 340px,280px 280px,240px 240px;
    animation:snow-fall 14s linear infinite;
  }
  @keyframes snow-fall{from{background-position:0 0,0 0,0 0,0 0,0 0}to{background-position:0 420px,0 360px,0 520px,0 300px,0 460px}}

  /* доска */
  #board-overlay{position:fixed;z-index:9997;pointer-events:none;overflow:visible}
  #arrows{display:block;width:100%;height:100%;overflow:visible}
  #eval-bar{position:fixed;display:none;width:14px;z-index:9998;pointer-events:none}
  #eval-track{position:relative;flex:1;background:var(--bg);border:1px solid var(--border);border-radius:7px;overflow:hidden}
  #eval-fill{position:absolute;left:0;bottom:0;width:100%;height:50%;background:var(--mid);transition:height .4s ease,background .4s ease}
  #eval-num{position:absolute;left:20px;top:50%;transform:translateY(-50%);font-size:11px;font-weight:600;padding:3px 7px;background:var(--panel);border:1px solid var(--border);border-radius:7px;white-space:nowrap;letter-spacing:0}

  /* иконка запуска: по центру экрана */
  #launcher{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:54px;height:54px;border-radius:50%;z-index:10001;
    background:radial-gradient(circle at 30% 25%, #1a1c20, #000 70%);border:1px solid rgba(255,255,255,.22);
    display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;
    box-shadow:0 10px 30px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.08);transition:transform .18s ease, border-color .18s ease}
  #launcher:hover{transform:translate(-50%,-50%) scale(1.05);border-color:rgba(255,255,255,.45)}
  #launcher .pawn{width:28px;height:28px;display:block}
  #launcher.dragging,#win.dragging{cursor:grabbing}
  #win.dragging .w-head{cursor:grabbing}

  /* окно */
  #win{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:10000;
    width:min(920px,96vw);height:min(640px,92vh);display:flex;flex-direction:column;
    background:var(--panel);border:1px solid var(--border);border-radius:16px;overflow:hidden;
    box-shadow:0 0 0 1px rgba(0,0,0,.6), 0 30px 80px rgba(0,0,0,.65), 0 8px 24px rgba(0,0,0,.45);
    animation:win-in .2s cubic-bezier(.2,.8,.2,1)}
  @keyframes win-in{from{opacity:0;transform:translate(-50%,-49%) scale(.985)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}
  .w-head{position:relative;display:flex;align-items:center;justify-content:center;height:56px;flex:0 0 56px;
    padding:0 56px;border-bottom:1px solid var(--border);background:var(--panel);
    cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
  .w-title{font-weight:700;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--text);white-space:nowrap}
  #w-close{position:absolute;right:12px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:9px;
    background:transparent;border:1px solid transparent;color:var(--muted);font-size:22px;line-height:1;cursor:pointer;
    display:flex;align-items:center;justify-content:center;transition:background .16s ease,color .16s ease,border-color .16s ease;touch-action:manipulation}
  #w-close:hover{background:var(--hover);color:var(--text);border-color:var(--border)}
  #w-close:active{transform:translateY(-50%) scale(.95)}
  .w-body{flex:1;display:flex;min-height:0;overflow:hidden}

  /* сайдбар */
  .sidebar{width:212px;flex:0 0 212px;min-height:0;border-right:1px solid var(--border);padding:14px 10px;
    display:flex;flex-direction:column;gap:4px;overflow-y:auto;overflow-x:hidden;background:var(--panel)}
  .nav{position:relative;display:flex;align-items:center;gap:10px;width:100%;height:42px;flex:0 0 42px;
    text-align:left;background:transparent;border:1px solid transparent;color:var(--muted);
    padding:0 12px;border-radius:10px;font-size:13px;font-weight:600;line-height:1;white-space:nowrap;
    cursor:pointer;touch-action:manipulation;transition:background .16s ease,color .16s ease,border-color .16s ease}
  .nav svg{width:18px;height:18px;flex:0 0 18px;opacity:.7;transition:opacity .16s ease}
  .nav span{overflow:hidden;text-overflow:ellipsis}
  .nav:hover{color:var(--text);background:var(--hover)}
  .nav.active{color:var(--text);background:var(--panel-2);border-color:var(--border)}
  .nav.active svg{opacity:1;color:var(--accent)}
  .nav.active::before{content:'';position:absolute;left:-1px;top:10px;bottom:10px;width:3px;border-radius:0 3px 3px 0;background:var(--accent)}

  /* контент */
  .main{flex:1;min-width:0;min-height:0;overflow-y:auto;overflow-x:hidden;padding:22px 26px 26px}
  .sec{display:none}
  .sec.active{display:block;animation:sec-in .22s cubic-bezier(.2,.8,.2,1)}
  @keyframes sec-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
  .sec h3{margin:0 0 16px;font-size:15px;font-weight:700;letter-spacing:0;color:var(--text);text-transform:none}
  .group{border:1px solid var(--border);background:var(--panel-2);border-radius:12px;padding:14px 14px 6px;margin-bottom:14px}
  .group-title{margin:0 0 6px;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
  .fld{display:flex;flex-direction:column;gap:6px;margin:0 0 12px;color:var(--muted);font-size:11.5px;font-weight:500;letter-spacing:0;text-transform:none}
  .fld>span{line-height:1.3}
  .fld input,.fld select,.fld textarea{background:var(--input);border:1px solid var(--border);color:var(--text);
    border-radius:9px;padding:0 12px;height:40px;font-size:13px;font-weight:500;outline:none;width:100%;
    transition:border-color .16s ease, box-shadow .16s ease, background .16s ease}
  .fld select{appearance:none;-webkit-appearance:none;padding-right:34px;cursor:pointer;
    background-image:linear-gradient(45deg,transparent 50%,var(--muted) 50%),linear-gradient(135deg,var(--muted) 50%,transparent 50%);
    background-position:calc(100% - 17px) 17px, calc(100% - 12px) 17px;background-size:5px 5px,5px 5px;background-repeat:no-repeat}
  .fld input:hover,.fld select:hover,.fld textarea:hover{border-color:var(--border-2)}
  .fld input:focus,.fld select:focus,.fld textarea:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--ring)}
  .fld textarea{height:auto;min-height:210px;padding:12px 14px;resize:vertical;line-height:1.55;
    font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;font-weight:400;
    overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--border-2) transparent}
  .fld textarea::-webkit-scrollbar{width:10px}
  .fld textarea::-webkit-scrollbar-thumb{background:var(--border-2);border-radius:10px;border:3px solid var(--input)}
  .row{display:flex;gap:10px}.row>*{flex:1;min-width:0}
  .input-wrap{position:relative;display:flex;align-items:center}
  .input-wrap input{padding-right:44px}
  .input-wrap .icon-btn{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:32px;height:32px;border-radius:8px;
    background:transparent;border:none;color:var(--muted);cursor:pointer;display:flex;align-items:center;justify-content:center;
    transition:background .16s ease,color .16s ease;touch-action:manipulation}
  .input-wrap .icon-btn:hover{background:var(--hover);color:var(--text)}
  .input-wrap .icon-btn.on{color:var(--accent)}
  .input-wrap .icon-btn svg{width:17px;height:17px}

  /* кнопки */
  .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 14px;
    background:var(--btn);border:1px solid var(--btn-border);color:var(--text);border-radius:9px;
    font-size:12.5px;font-weight:600;line-height:1;cursor:pointer;white-space:nowrap;
    transition:background .16s ease,border-color .16s ease,color .16s ease,transform .12s ease;touch-action:manipulation}
  .btn:hover{border-color:var(--border-2);background:var(--panel-2)}
  .btn:active{transform:scale(.985)}
  .btn:disabled{opacity:.45;cursor:not-allowed;transform:none}
  .btn.primary{background:var(--accent);border-color:var(--accent);color:var(--bg);font-weight:700}
  .btn.primary:hover{filter:brightness(.92);background:var(--accent)}
  .btn.on{border-color:var(--accent);color:var(--accent)}
  .seg{display:flex;gap:8px;background:var(--input);border:1px solid var(--border);border-radius:11px;padding:4px}
  .seg .btn{flex:1;height:34px;background:transparent;border-color:transparent;color:var(--muted)}
  .seg .btn:hover{color:var(--text);background:var(--hover)}
  .seg .btn.on{background:var(--panel-2);border-color:var(--border);color:var(--text)}
  .toggle-row{display:flex;gap:10px;margin-bottom:12px}
  .toggle-row .btn{flex:1}
  .toggle-row .btn.on{background:var(--panel);border-color:var(--accent)}
  .toggle-dot{width:8px;height:8px;border-radius:50%;background:var(--muted);flex:0 0 8px;transition:background .16s ease, box-shadow .16s ease}
  .btn.on .toggle-dot{background:var(--accent);box-shadow:0 0 0 3px var(--ring)}

  /* статус-сообщения */
  .status{display:block;margin-top:4px;padding:10px 12px;border-radius:10px;font-size:12px;font-weight:500;line-height:1.5;
    color:var(--muted);background:var(--input);border:1px solid var(--border);word-break:break-word;
    transition:background .2s ease,border-color .2s ease,color .2s ease;animation:msg-in .2s ease}
  @keyframes msg-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
  .status:empty{display:none}
  .status.ok{border-color:rgba(51,209,122,.35);background:rgba(51,209,122,.08);color:#8ef0b6}
  .status.err{border-color:rgba(255,77,77,.35);background:rgba(255,77,77,.08);color:#ff9b9b}
  .status.warn{border-color:rgba(245,196,81,.35);background:rgba(245,196,81,.08);color:#f5d58a}
  .hint{margin-top:10px;font-size:11.5px;font-weight:400;line-height:1.5;color:var(--muted);opacity:.85}

  /* цвета */
  .color-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:10px}
  .color-item{display:flex;align-items:center;gap:10px;height:46px;background:var(--input);border:1px solid var(--border);
    border-radius:10px;padding:0 10px 0 12px;cursor:pointer;transition:border-color .16s ease,background .16s ease}
  .color-item:hover{border-color:var(--border-2);background:var(--panel-2)}
  .color-item span{font-size:12px;font-weight:500;color:var(--muted);flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .color-item input[type=color]{width:28px;height:28px;flex:0 0 28px;padding:0;border:1px solid var(--border-2);
    border-radius:8px;background:none;cursor:pointer;-webkit-appearance:none;appearance:none;overflow:hidden}
  .color-item input[type=color]::-webkit-color-swatch-wrapper{padding:0}
  .color-item input[type=color]::-webkit-color-swatch{border:none;border-radius:7px}
  .color-item input[type=color]::-moz-color-swatch{border:none;border-radius:7px}

  /* ключ */
  #lock-box{max-width:380px;margin:9vh auto 0}
  #lock-box h3{text-align:center;margin-bottom:18px}
  #lock-box .status{margin-top:12px;text-align:center}

  /* плашки сохранения внутри окна */
  #savebar{flex:0 0 auto;display:flex;justify-content:flex-end;align-items:center;gap:8px;
    padding:12px 16px;border-top:1px solid var(--border);background:var(--panel);
    animation:bar-in .2s cubic-bezier(.2,.8,.2,1)}
  @keyframes bar-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
  #bar-close,#bar-save{height:38px;padding:0 16px;border-radius:10px;font-size:12.5px;font-weight:700;line-height:1;
    cursor:pointer;touch-action:manipulation;transition:filter .16s ease,transform .12s ease}
  #bar-close{background:var(--accent);border:1px solid var(--accent);color:var(--panel)}
  #bar-save{background:var(--btn);border:1px solid var(--btn-border);color:var(--accent)}
  #bar-close:hover,#bar-save:hover{filter:brightness(1.08)}
  #bar-close:active,#bar-save:active{transform:scale(.97)}

  #toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%) translateY(16px);background:var(--panel-2);
    border:1px solid var(--border);color:var(--text);padding:11px 16px;border-radius:11px;font-size:12.5px;font-weight:500;
    max-width:min(90vw,520px);opacity:0;pointer-events:none;transition:opacity .22s ease,transform .22s ease;z-index:10002;
    box-shadow:0 14px 40px rgba(0,0,0,.5)}
  #toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
  #toast.err{border-color:rgba(255,77,77,.5);color:#ffb3b3}

  @media(max-width:680px){
    #win{left:0;top:0;transform:none;width:100vw;height:100vh;border-radius:0;border-left:none;border-right:none;border-top:none;animation:none}
    .w-head{height:52px;flex-basis:52px}
    .sidebar{width:148px;flex-basis:148px;padding:10px 8px}
    .nav{height:40px;flex-basis:40px;padding:0 10px;gap:8px}
    .main{padding:16px 14px 20px}
    .color-grid{grid-template-columns:1fr}
    #eval-num{font-size:11px}
    .acct-grid{grid-template-columns:1fr}
  }
  /* аккаунты (AMOLED) */
  #sec-accounts{--ac:#0e1014;--al:#1d222b;--ab:#59c8ff;--abd:#1d3345;color:#fff}
  .acct-wrap{display:flex;flex-direction:column;gap:14px}
  .acct-hero,.acct-card{background:var(--ac);border:1px solid var(--al);border-radius:14px;padding:13px;animation:acctIn .22s ease}
  .acct-hero{padding:16px;border-radius:16px;position:relative;overflow:hidden}
  .acct-hero:after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 90% at 100% 0,rgba(89,200,255,.12),transparent 60%)}
  .acct-card{display:flex;flex-direction:column;gap:10px;transition:border-color .16s ease,transform .16s ease}
  .acct-card:hover{border-color:#2a3442;transform:translateY(-1px)}
  .acct-top{display:flex;align-items:center;gap:14px}
  .acct-ava{position:relative;width:56px;height:56px;flex:0 0 56px;border-radius:50%;overflow:hidden;background:linear-gradient(135deg,#16202a,#0c1116);border:1px solid #24303c;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px;color:var(--ab)}
  .acct-ava.sm{width:40px;height:40px;flex:0 0 40px;font-size:15px}
  .acct-ava img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .25s ease}
  .acct-ava img.ok{opacity:1}
  .acct-ident{min-width:0;flex:1}
  .acct-name{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .acct-badge{font-size:9.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--ab);background:rgba(89,200,255,.1);border:1px solid var(--abd);padding:3px 8px;border-radius:999px;white-space:nowrap}
  .acct-sub{margin-top:3px;font-size:11px;color:#7d8590}
  .acct-elos{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}
  .acct-card .acct-elos{margin-top:0;gap:8px}
  .acct-elo{background:#08090c;border:1px solid var(--al);border-radius:11px;padding:10px 12px;min-width:0}
  .acct-card .acct-elo{padding:8px 9px}
  .acct-elo b{display:block;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#7d8590}
  .acct-elo i{display:block;font-style:normal;margin-top:2px;font-size:18px;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}
  .acct-card .acct-elo i{font-size:15px}
  .acct-elo i.na{color:#4b525b}
  .acct-elo i.skel{color:transparent;border-radius:6px;background:linear-gradient(90deg,#111419 25%,#1b2028 37%,#111419 63%);background-size:400% 100%;animation:acctSh 1.2s ease infinite}
  @keyframes acctSh{from{background-position:100% 0}to{background-position:0 0}}
  @keyframes acctIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  .acct-head{display:flex;align-items:center;justify-content:space-between}
  .acct-head .group-title{margin:0}
  .acct-count{font-size:11px;font-weight:700;color:var(--ab);background:rgba(89,200,255,.1);border:1px solid var(--abd);border-radius:999px;padding:2px 9px}
  .acct-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
  .acct-acts{display:flex;gap:8px}
  .acct-btn{height:34px;padding:0 12px;border-radius:9px;border:1px solid #232a35;background:#0c0f14;color:#dfe4ea;font-size:12px;font-weight:700;cursor:pointer;touch-action:manipulation}
  .acct-btn:hover{border-color:#33404f;background:#12161d}
  .acct-btn.pri{flex:1;background:var(--ab);border-color:var(--ab);color:#02131f}
  .acct-btn.del{flex:0 0 34px;padding:0;color:#7d8590;font-size:14px}
  .acct-btn.del:hover{color:#ff6b6b;border-color:rgba(255,107,107,.45)}
  .acct-btn[disabled]{opacity:.5;cursor:not-allowed}
  .acct-add{height:46px;width:100%;border-radius:12px;border:1px dashed #2a3340;background:#08090c;color:var(--ab);font-size:13px;font-weight:700;cursor:pointer;touch-action:manipulation}
  .acct-add:hover{border-color:var(--ab);background:#0c1218}
  .acct-empty{padding:20px;border:1px dashed #232a34;border-radius:12px;color:#7d8590;font-size:12px;text-align:center}
  .acct-err{margin-top:2px;font-size:11px;color:#ff8f8f;overflow-wrap:anywhere;line-height:1.4}
  .acct-load{display:flex;align-items:center;gap:8px;font-size:11px;color:#7d8590}
  .acct-load:before{content:'';width:12px;height:12px;border-radius:50%;border:2px solid #22303c;border-top-color:var(--ab);animation:acctSpin .8s linear infinite}
  @keyframes acctSpin{to{transform:rotate(360deg)}}
  #acct-modal{position:fixed;inset:0;z-index:10010;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.62);backdrop-filter:blur(6px);padding:16px}
  .acct-modal{width:min(400px,100%);background:#08090c;border:1px solid #1d222b;border-radius:16px;padding:16px;box-shadow:0 30px 80px rgba(0,0,0,.75);color:#fff}
  .acct-modal-head{display:flex;align-items:center;justify-content:space-between;font-size:14px;font-weight:700;margin-bottom:12px}
  .acct-modal-head button{background:none;border:none;color:#7d8590;font-size:22px;line-height:1;cursor:pointer;padding:0 4px}
  .acct-modal .fld{color:#7d8590}
  .acct-modal .fld input{background:#0c0f14;border-color:#1d222b;color:#fff}
  .acct-note{margin-top:6px;font-size:11px;line-height:1.45;color:#6f7782}
  `;

  const PAWN_SVG = `<svg class="pawn" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="32" cy="17" r="10" fill="#fff"/>
    <path d="M22 54c0-13 5-20 10-20s10 7 10 20z" fill="#fff"/>
    <rect x="17" y="53" width="30" height="7" rx="3.5" fill="#fff"/>
  </svg>`;

  const ICON_GAME = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="7" r="3.2"/><path d="M8.2 20c0-4.2 1.7-6.4 3.8-6.4s3.8 2.2 3.8 6.4"/><path d="M6.5 20h11"/></svg>`;
  const ICON_API = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 7l-5 5 5 5"/><path d="M16 7l5 5-5 5"/></svg>`;
  const ICON_SET = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.9 19.3a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.7 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15z"/></svg>`;
  const ICON_EYE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`;
  const ICON_USERS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c0-3.2 2.4-5.2 5.5-5.2s5.5 2 5.5 5.2"/><path d="M16 5.2a3 3 0 0 1 0 5.6"/><path d="M17.5 13.9c1.8.6 3 2.2 3 4.6"/></svg>`;

  const ICON_UI = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.2 0-1.1.9-2 2-2h2.3A4.7 4.7 0 0 0 21 9.8C21 6 17 3 12 3z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/></svg>`;
  const HTML = `
  <div id="snow" aria-hidden="true"></div>
  <div id="board-overlay" hidden><svg id="arrows" xmlns="http://www.w3.org/2000/svg"></svg></div>
  <div id="eval-bar"><div id="eval-track"><div id="eval-fill"></div></div><span id="eval-num">+0</span></div>

  <button id="launcher" aria-label="Mongol Client">${PAWN_SVG}</button>

  <div id="win" hidden>
    <div class="w-head"><div class="w-title">Mongol Client</div><button id="w-close" aria-label="Закрыть">×</button></div>
    <div class="w-body">
      <div class="sidebar" id="sidebar" hidden>
        <button class="nav active" data-sec="game">${ICON_GAME}<span data-i18n="nav_game">Партия</span></button>
        <button class="nav" data-sec="api">${ICON_API}<span data-i18n="nav_api">API</span></button>
        <button class="nav" data-sec="accounts">${ICON_USERS}<span data-i18n="nav_accounts">Аккаунты</span></button>
        <button class="nav" data-sec="ui">${ICON_UI}<span data-i18n="nav_ui">Интерфейс</span></button>
        <button class="nav" data-sec="settings">${ICON_SET}<span data-i18n="nav_settings">Настройка</span></button>
      </div>
      <div class="main">
        <div id="lock-box">
          <h3 data-i18n="lic_title">Ключ доступа</h3>
          <div class="fld"><input id="lic-key" type="text" data-i18n-ph="lic_ph" placeholder="MGL-NY26-0001" autocomplete="off"></div>
          <div class="row"><button id="btn-lic" class="btn primary" data-i18n="lic_btn">Активировать</button></div>
          <div id="lic-status" class="status" data-i18n="lic_wait">Введите ключ доступа</div>
        </div>

        <div id="app-content" hidden>
          <section id="sec-game" class="sec active">
            <h3 data-i18n="sec_game">Партия</h3>
            <div class="group">
              <div class="group-title" data-i18n="grp_style">Стиль и сила</div>
              <div class="fld"><span data-i18n="style">Стиль игры</span>
                <div class="seg">
                  <button id="st-legit" class="btn" data-i18n="style_legit">Legit</button>
                  <button id="st-rage" class="btn" data-i18n="style_rage">Rage</button>
                </div>
              </div>
              <div class="fld"><span data-i18n="mode">Режим отыгровки</span>
                                <select id="mode">
                  <option value="m100" data-i18n="mo_100">Новичок (100)</option>
                  <option value="m400" data-i18n="mo_400">Начинающий (400)</option>
                  <option value="m600" data-i18n="mo_600">Начинающий (600)</option>
                  <option value="m900" data-i18n="mo_900">Средний (900)</option>
                  <option value="m1200" data-i18n="mo_1200">Средний II (1200)</option>
                  <option value="m1600" data-i18n="mo_1600">Продвинутый (1600)</option>
                  <option value="m2000" data-i18n="mo_2000">Эксперт (2000)</option>
                  <option value="m2400" data-i18n="mo_2400">Мастер (2400)</option>
                  <option value="m2800" data-i18n="mo_2800">Гроссмейстер (2800)</option>
                  <option value="m3200" data-i18n="mo_3200">Максимально (3200)</option>
                </select>
              </div>
            </div>
            <div class="group">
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
              <div class="group-title" data-i18n="grp_automation">Автоматизация</div>
              <div class="toggle-row">
                <button id="btn-automove" class="btn"><span class="toggle-dot"></span><span class="toggle-label">Auto-move: OFF</span></button>
                <button id="btn-autoanalyze" class="btn"><span class="toggle-dot"></span><span class="toggle-label">Auto-analyze: ON</span></button>
              </div>
              <div class="row" style="margin-bottom:12px">
                <button id="btn-analyze" class="btn primary" data-i18n="analyze">Analyze</button>
              </div>
            </div>
            <div class="group">
              <div class="group-title" data-i18n="grp_threats">Угрозы</div>
              <div class="toggle-row" style="margin-bottom:2px">
                <button id="btn-threats" class="btn"><span class="toggle-dot"></span><span class="toggle-label">Показывать угрозы: OFF</span></button>
              </div>
            </div>
            <div id="status" class="status" data-i18n="ready">Готов</div>
            <div class="hint" data-i18n="hint">Твой ход — 1 стрелка, ход соперника — 3 вероятных ответа.</div>
          </section>

          <section id="sec-api" class="sec">
            <h3 data-i18n="sec_api">Нейросеть</h3>
            <div class="group">
              <div class="group-title" data-i18n="grp_connection">Подключение</div>
              <div class="fld"><span data-i18n="engine">Движок</span>
                <select id="engine">
                  <option value="sf10">Stockfish 10.0.2 · asm.js</option>
                  <option value="sf16">Stockfish 16 NNUE (0.6 МБ)</option>
                  <option value="sf17lite">Stockfish 17.1 NNUE Lite (7 МБ)</option>
                  <option value="sf19lite">Stockfish 19 NNUE Lite (1.9 МБ)</option>
                  <option value="sf17asm">Stockfish 17.1 · asm.js (10 МБ)</option>
                  <option value="sf19asm">Stockfish 19 · asm.js (3 МБ)</option>
                </select>
              </div>
              <div class="fld"><span data-i18n="api_url">API URL</span><input id="api-url" type="url" autocomplete="off"></div>
              <div class="fld"><span data-i18n="api_key">API Key</span>
                <div class="input-wrap">
                  <input id="api-key" type="password" autocomplete="off">
                  <button id="toggle-key" class="icon-btn" type="button" aria-label="Показать ключ">${ICON_EYE}</button>
                </div>
              </div>
              <div class="fld"><span data-i18n="model">Model</span><input id="api-model" type="text" autocomplete="off"></div>
              <div class="hint" data-i18n="eng_note" style="margin:0 0 12px"></div>
            </div>
            <div class="group">
              <div class="group-title" data-i18n="grp_prompt">Промт</div>
              <div class="fld"><span data-i18n="prompt">Промт запроса</span>
                <textarea id="prompt" spellcheck="false"></textarea>
              </div>
              <div class="hint" data-i18n="prompt_hint" style="margin:0 0 12px"></div>
              <div class="row" style="margin-bottom:12px">
                <button id="btn-test" class="btn" data-i18n="test_api">Test API</button>
              </div>
            </div>
            <div id="api-status" class="status"></div>
          </section>

          <section id="sec-accounts" class="sec">
            <h3 data-i18n="sec_accounts">Аккаунты</h3>
            <div class="acct-wrap">
              <div id="acct-current"></div>
              <div class="acct-head"><div class="group-title" data-i18n="acct_multi">Мультиаккаунты</div><span id="acct-count" class="acct-count">0</span></div>
              <div id="acct-list" class="acct-grid"></div>
              <button id="acct-add" class="acct-add" data-i18n="acct_connect">+ Подключить аккаунт</button>
            </div>
          </section>

          <section id="sec-ui" class="sec">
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

          <section id="sec-settings" class="sec">
            <h3 data-i18n="sec_settings">Настройка</h3>
            <div class="group">
              <div class="group-title" data-i18n="grp_interface">Интерфейс</div>
              <div class="row">
                <div class="fld"><span data-i18n="language">Язык</span>
                  <select id="lang"><option value="ru">Русский</option><option value="en">English</option></select>
                </div>
                <div class="fld"><span data-i18n="theme">Тема</span>
                  <select id="theme">
                    <option value="mono" data-i18n="th_mono">Монохром (ч/б)</option>
                    <option value="newyear" data-i18n="th_newyear">Новогодняя</option>
                    <option value="noir" data-i18n="th_noir">Noir</option>
                    <option value="custom" data-i18n="th_custom">Своя</option>
                  </select>
                </div>
              </div>
            </div>
            <div class="group">
              <div class="group-title" data-i18n="grp_colors">Свои цвета</div>
              <div class="color-grid">
                <label class="color-item"><span data-i18n="c_bg">Фон</span><input id="c-bg" type="color"></label>
                <label class="color-item"><span data-i18n="c_panel">Панель</span><input id="c-panel" type="color"></label>
                <label class="color-item"><span data-i18n="c_border">Рамка</span><input id="c-border" type="color"></label>
                <label class="color-item"><span data-i18n="c_text">Текст</span><input id="c-text" type="color"></label>
                <label class="color-item"><span data-i18n="c_accent">Акцент</span><input id="c-accent" type="color"></label>
              </div>
            </div>
            <div class="group">
              <div class="group-title" data-i18n="grp_access">Доступ</div>
              <div class="row" style="margin-bottom:12px">
                <button id="btn-lic-clear" class="btn" data-i18n="lic_change">Сменить ключ</button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
    <div id="savebar" hidden>
      <button id="bar-close" data-i18n="close">Закрыть</button>
      <button id="bar-save" data-i18n="save">Сохранить</button>
    </div>
  </div>
  <div id="acct-modal" hidden>
    <div class="acct-modal">
      <div class="acct-modal-head"><span data-i18n="acct_modal_title">Подключить аккаунт</span><button id="acct-modal-close" aria-label="Закрыть">×</button></div>
      <div class="fld"><span data-i18n="acct_login_lbl">Логин Chess.com</span><input id="acct-new-login" type="text" autocomplete="off"></div>
      <div class="fld"><span data-i18n="acct_pass_lbl">Пароль</span><input id="acct-new-pass" type="password" autocomplete="off"></div>
      <div class="acct-note" data-i18n="acct_note"></div>
      <div id="acct-modal-status" class="status"></div>
      <div class="row" style="margin-top:10px">
        <button id="acct-modal-cancel" class="btn" data-i18n="close">Закрыть</button>
        <button id="acct-modal-add" class="btn primary" data-i18n="acct_connect_btn">Подключить</button>
      </div>
    </div>
  </div>
  <div id="toast"></div>`;

  const CONFIG = {
    apiUrl: 'https://mugen-ai.api-gate.cc/v1',
    apiKey: 'sk-mugen-583c045494842de36083493537f8ffd40be9afb1c8e78c772440f4a29a73a860',
    model: 'deepseek-v4.1-flash',
    engine: 'stockfish',
    sfVersion: 'sf10',
    mode: 'strong', style: 'legit',
    theme: 'mono', lang: 'ru',
    custom: { bg: '#0b0c0e', panel: '#121317', border: '#23262d', text: '#f2f3f5', accent: '#ffffff' },
    prompt: DEFAULT_PROMPT,
    autoMove: false, autoAnalyze: true,
    tempo: 'balance', showThreats: false, boardTheme: 'classic', boardRadius: 0,
    initialClockMs: 180000,
    chessjsUrl: 'https://cdn.jsdelivr.net/npm/chess.js@0.12.1/chess.min.js',
    stockfishUrl: 'https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js',
    candidateLimit: 3,
    pollMs: 400,
    requestTimeoutMs: 12000,
    analyzeWatchdogMs: 15000,
    uiGuardMs: 800,
    failBackoffMs: 10000,
    modes: {
      novice:      { elo: 300,  noise: 80, suboptimal: 0.40,  delayMin: 900, delayMax: 2500, depth: 3  },
      medium:      { elo: 800,  noise: 50, suboptimal: 0.22,  delayMin: 700, delayMax: 2000, depth: 4  },
      strong:      { elo: 1350, noise: 20, suboptimal: 0.12,  delayMin: 500, delayMax: 1600, depth: 6  },
      master:      { elo: 1900, noise: 10, suboptimal: 0.05,  delayMin: 400, delayMax: 1200, depth: 9  },
      grandmaster: { elo: 2300, noise: 5,  suboptimal: 0.015, delayMin: 300, delayMax: 900,  depth: 14 },
    },
    legit: { deviationChance: 0.15, lowClockFactor: 1.3, minDelay: 250 },
    rage:  { delayMin: 100, delayMax: 400 },
  };

            const SF_VERSIONS = {
    sf10: { url: 'https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js', depth: 0, asset: 'sf10.js' },
    sf16: { url: 'https://cdn.jsdelivr.net/npm/stockfish@16.0.0/src/stockfish-nnue-16-single.js', depth: 0, wasmAsset: 'sf16.wasm', wasm: true },
    sf17lite: { url: 'https://unpkg.com/stockfish@17.1.0/src/stockfish-17.1-lite-single-03e3232.js', depth: 0, wasmAsset: 'sf17lite.wasm', wasm: true },
    sf19lite: { url: 'https://unpkg.com/stockfish@19.0.2/bin/stockfish-19-lite-single.js', depth: 0, wasmAsset: 'sf19lite.wasm', wasm: true },
    sf17asm: { url: 'https://unpkg.com/stockfish@17.1.0/src/stockfish-17.1-asm-341ff22.js', depth: 0, asset: 'sf17asm.js' },
    sf19asm: { url: 'https://unpkg.com/stockfish@19.0.2/bin/stockfish-19-asm.js', depth: 0, asset: 'sf19asm.js' }
  };
  const WIN = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;
  const $ = id => document.getElementById(id);
  const FILE = 'abcdefgh';
  const POS_KEY = 'mongolclient_ui_v4';
  const CFG_KEY = 'mongolclient_cfg_v1';
  const LIC_KEY = 'mongolclient_license';
  const ACCTS_KEY = 'mongolclient_accounts';
  const CREDS_KEY = 'mongolclient_creds';
  const PENDING_KEY = 'mongolclient_pending_account';
  const PROF_KEY = 'mongolclient_profiles';
  let acctName = null;
  const ACCT = { busy: {}, err: {} };

  const S = {
    fen: '', placement: '', side: 'white', history: [], chess: null,
    analyzing: false, analyzeStarted: 0, pendingAnalyze: false,
    lastTop1: false, autoMovedFor: '', lastResult: null, lastFail: null,
    geom: null, geomKey: '', clockMs: 180000, license: null, plan: 'free', threat: null,
    adapter: null, rootRef: null, observer: null, arrowTimer: null,
  };
  let watchTimer = null, analyzeTimer = null, sf = null, toastTimer = null;

  const STATE = { draft: null, dirty: false };
  const EDIT_KEYS = ['apiUrl', 'apiKey', 'model', 'engine', 'sfVersion', 'mode', 'style', 'theme', 'lang', 'prompt', 'autoMove', 'autoAnalyze', 'tempo', 'showThreats', 'boardTheme', 'boardRadius'];

  const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const raf = cb => (WIN.requestAnimationFrame ? WIN.requestAnimationFrame(cb) : setTimeout(cb, 16));
  const sideFromFen = f => (f.split(' ')[1] === 'b' ? 'black' : 'white');
  const placementOf = f => f.split(' ')[0];
  const flipSide = s => (s === 'white' ? 'black' : 'white');
  const cut = (s, n = 160) => String(s == null ? '' : s).replace(/\s+/g, ' ').slice(0, n);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function toast(msg, kind = '') {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg; el.className = 'show ' + kind;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = ''; }, 4000);
  }
  function setStatus(t, kind) {
    const el = $('status'); if (!el) return;
    el.textContent = t;
    el.className = 'status' + (kind ? ' ' + kind : '');
  }
  function setApiStatus(t, kind) {
    const el = $('api-status'); if (!el) return;
    el.textContent = t;
    el.className = 'status' + (kind ? ' ' + kind : '');
  }
  function svgEl(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = () => rej(new Error('load fail'));
      document.head.appendChild(s);
    });
  }
  const ChessCtor = () => WIN.Chess || window.Chess || null;

  /* ---------- Локализация ---------- */
  function lang() { return (STATE.draft && STATE.draft.lang) || CONFIG.lang; }
  function t(key) {
    const L = I18N[lang()] || I18N.ru;
    return L[key] || I18N.ru[key] || key;
  }
  function applyLang() {
    const root = $('noir-root'); if (!root) return;
    root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.getAttribute('data-i18n')); });
    root.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.getAttribute('data-i18n-ph')); });
    const tk = $('toggle-key');
    if (tk) tk.setAttribute('aria-label', tk.classList.contains('on') ? t('hide_key') : t('show_key'));
    syncToggles();
    updateLicenseUI();
    renderAccounts();
  }

  /* ---------- Тема ---------- */
  function hexMix(a, b, w) {
    const p = h => {
      const s = String(h || '').replace('#', '');
      if (s.length !== 6) return null;
      return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
    };
    const A = p(a), B = p(b);
    if (!A || !B) return b;
    const c = A.map((v, i) => Math.round(v * w + B[i] * (1 - w)));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }
  function applyTheme() {
    const host = $('noir-root'); if (!host) return;
    const src = STATE.draft || CONFIG;
    host.setAttribute('data-theme', src.theme);
    const vars = ['--bg', '--panel', '--panel-2', '--input', '--border', '--border-2', '--text', '--muted',
      '--accent', '--good', '--bad', '--mid', '--arrow1', '--arrow2', '--arrow3', '--btn', '--btn-border', '--hover', '--ring'];
    vars.forEach(v => host.style.removeProperty(v));
    if (src.theme === 'custom') {
      const c = src.custom;
      const muted = hexMix(c.text, c.bg, 0.58);
      const panel2 = hexMix(c.panel, c.text, 0.05);
      const btn = hexMix(c.panel, c.text, 0.08);
      const border2 = hexMix(c.border, c.text, 0.12);
      host.style.setProperty('--bg', c.bg);
      host.style.setProperty('--panel', c.panel);
      host.style.setProperty('--panel-2', panel2);
      host.style.setProperty('--input', c.bg);
      host.style.setProperty('--border', c.border);
      host.style.setProperty('--border-2', border2);
      host.style.setProperty('--text', c.text);
      host.style.setProperty('--muted', muted);
      host.style.setProperty('--accent', c.accent);
      host.style.setProperty('--good', c.accent);
      host.style.setProperty('--bad', muted);
      host.style.setProperty('--mid', c.text);
      host.style.setProperty('--arrow1', c.accent);
      host.style.setProperty('--arrow2', c.border);
      host.style.setProperty('--arrow3', muted);
      host.style.setProperty('--btn', btn);
      host.style.setProperty('--btn-border', c.border);
      host.style.setProperty('--hover', hexMix(c.panel, c.text, 0.10));
      host.style.setProperty('--ring', hexMix(c.accent, c.bg, 0.35));
    }
    try { applyBoardSkin(src); } catch (e) {}
  }

  const BOARD_THEMES = {
    classic: null,
    nut: ['#f0d9b5', '#b58863'],
    lagoon: ['#dee3e6', '#8ca2ad'],
    graphite: ['#c9ced6', '#6e7681'],
    purple: ['#e8ddf5', '#8c62b0'],
    bw: ['#ffffff', '#bdbdbd'],
    amoled: ['#161616', '#000000']
  };
  let skinTouched = [];
  function mcCoordColor(pair, th) {
    const MAP = { nut: ['#b58863', '#f0d9b5'], lagoon: ['#6f8a96', '#dee3e6'], graphite: ['#5d646e', '#c9ced6'], purple: ['#7c55a0', '#e8ddf5'], bw: ['#9a9a9a', '#6a6a6a'], amoled: ['#8a8a8a', '#787878'] };
    if (MAP[th]) return MAP[th];
    const lum = (h) => {
      const x = String(h).replace('#', '');
      if (x.length !== 6) return 128;
      const n = parseInt(x, 16);
      return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
    };
    if (lum(pair[1]) < 70) return (lum(pair[0]) > 70) ? pair[0] : '#9a9a9a';
    return pair[1];
  }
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
    const pairNow = BOARD_THEMES[th];
    if (pairNow) {
      css += 'wc-chess-board [class*="coord"], wc-chess-board .coordinates { color:' + mcCoordColor(pairNow) + ' !important; opacity:0.9; }';
    }
    st.textContent = css;
    const pair = BOARD_THEMES[th];
    for (const el of skinTouched) { try {
      el.style.removeProperty('background-image');
      el.style.removeProperty('background-size');
      el.style.removeProperty('background-position');
      el.style.removeProperty('background-color');
      el.style.removeProperty('color');
      el.style.removeProperty('fill');
    } catch (e) {} }
    skinTouched = [];
    if (!pair) return;
    const root = findChessComBoard();
    if (!root) return;
    skinTouched.push(root);
    if (!applyBoardSkin.cache) applyBoardSkin.cache = {};
    const ckey = th + '|' + pair[0] + '|' + pair[1];
    if (!applyBoardSkin.cache[ckey]) {
      const cv = document.createElement('canvas');
      cv.width = 512; cv.height = 512;
      const ctx = cv.getContext('2d');
      for (let f = 0; f < 8; f++) {
        for (let r = 0; r < 8; r++) {
          ctx.fillStyle = ((f + r) % 2 === 1) ? pair[1] : pair[0];
          ctx.fillRect(f * 64, r * 64, 64, 64);
        }
      }
      applyBoardSkin.cache[ckey] = cv.toDataURL('image/png');
    }
    root.style.setProperty('background-image', 'url(' + applyBoardSkin.cache[ckey] + ')', 'important');
    root.style.setProperty('background-size', '100% 100%', 'important');
    root.style.setProperty('background-position', '0 0', 'important');
    const ccPair = (typeof mcCoordColor === 'function') ? mcCoordColor(pair, th) : null;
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
    const paintCoords = (scope) => {
      if (!scope || !scope.querySelectorAll) return;
      for (const el of scope.querySelectorAll('*')) {
        if (String(el.className || '').indexOf('piece') >= 0) continue;
        const t = (el.textContent || '').trim();
        if (t.length === 1 && ((t >= 'a' && t <= 'h') || (t >= '1' && t <= '8'))) {
          const cc2 = pickCoord(el);
          el.style.setProperty('color', cc2, 'important');
          el.style.setProperty('fill', cc2, 'important');
          skinTouched.push(el);
        }
      }
    };
    paintCoords(root);
    try { if (root.shadowRoot) paintCoords(root.shadowRoot); } catch (e) {}
  }

  /* ---------- Хранилище ---------- */
  function cfgKey() { return acctName ? CFG_KEY + ':' + acctName : CFG_KEY; }
  function snapshot() {
    const o = {};
    EDIT_KEYS.forEach(k => { o[k] = CONFIG[k]; });
    o.custom = { ...CONFIG.custom };
    return o;
  }
  function persist() {
    const o = {};
    EDIT_KEYS.forEach(k => { o[k] = CONFIG[k]; });
    o.custom = { ...CONFIG.custom };
    try { localStorage.setItem(cfgKey(), JSON.stringify(o)); } catch (e) {}
  }
  function loadStored() {
    try {
      const o = JSON.parse(localStorage.getItem(cfgKey()) || 'null');
      if (!o || typeof o !== 'object') return;
      EDIT_KEYS.forEach(k => { if (o[k] !== undefined) CONFIG[k] = o[k]; });
      if (o.custom && typeof o.custom === 'object') CONFIG.custom = { ...CONFIG.custom, ...o.custom };
      if (!CONFIG.modes[CONFIG.mode]) CONFIG.mode = 'strong';
      if (!I18N[CONFIG.lang]) CONFIG.lang = 'ru';
      if (!['mono', 'newyear', 'noir', 'custom'].includes(CONFIG.theme)) CONFIG.theme = 'mono';
      CONFIG.engine = 'stockfish';
      if (!SF_VERSIONS[CONFIG.sfVersion]) CONFIG.sfVersion = 'sf10';
    } catch (e) {}
  }

  /* ---------- Ключ ---------- */
  const normKey = k => String(k || '').trim().toUpperCase();
  function loadLicense() {
    try { const k = normKey(localStorage.getItem(LIC_KEY)); if (VALID_KEYS.has(k)) { S.license = k; S.plan = planOf(k); } } catch (e) {}
  }
  function saveLicense(k) { try { if (k) localStorage.setItem(LIC_KEY, k); else localStorage.removeItem(LIC_KEY); } catch (e) {} }
  function updateLicenseUI() {
    const lock = $('lock-box'), app = $('app-content'), side = $('sidebar');
    if (!lock || !app || !side) return;
    const ok = !!S.license;
    lock.hidden = ok; app.hidden = !ok; side.hidden = !ok;
    const st = $('lic-status');
    if (st) {
      st.textContent = ok ? t('lic_ok') + S.license : t('lic_wait');
      st.className = 'status' + (ok ? ' ok' : '');
    }
    try { planGate(); } catch (e) {}
  }
  function tryActivateKey() {
    const inp = $('lic-key'); if (!inp) return;
    const k = normKey(inp.value);
    if (VALID_KEYS.has(k)) {
      S.license = k; S.plan = planOf(k); saveLicense(k); updateLicenseUI();
      toast(t('saved')); inp.value = '';
    } else {
      const st = $('lic-status'); if (st) { st.textContent = t('lic_bad'); st.className = 'status err'; }
      toast(t('lic_bad'), 'err');
    }
  }
  function clearLicense() {
    S.license = null; S.plan = 'free'; saveLicense(null); updateLicenseUI();
    toast(t('lic_wait'));
  }

  /* ---------- Черновик настроек ---------- */
  function loadDraft() {
    STATE.draft = { custom: { ...CONFIG.custom } };
    EDIT_KEYS.forEach(k => { STATE.draft[k] = CONFIG[k]; });
    fillInputs();
    markClean();
    applyTheme();
    applyLang();
  }
  function fillInputs() {
    const d = STATE.draft; if (!d) return;
    const set = (id, v) => { const el = $(id); if (el) el.value = v == null ? '' : v; };
    set('api-url', d.apiUrl); set('api-key', d.apiKey); set('api-model', d.model);
    set('engine', d.sfVersion || 'sf10');
    set('mode', ['m100','m400','m600','m900','m1200','m1600','m2000','m2400','m2800','m3200'].indexOf(d.mode) >= 0 ? d.mode : 'm1200'); set('theme', d.theme); set('lang', d.lang); set('prompt', d.prompt);
    set('c-bg', d.custom.bg); set('c-panel', d.custom.panel);
    set('c-border', d.custom.border); set('c-text', d.custom.text);     set('c-accent', d.custom.accent);
    set('tempo', d.tempo || 'balance');
    set('board-theme', d.boardTheme || 'classic');
    set('board-radius', d.boardRadius || 0);
    const brv = $('board-radius-val'); if (brv) brv.textContent = String(d.boardRadius || 0);
    syncToggles();
  }
  function markDirty() {
    if (!STATE.draft) return;
    STATE.dirty = true;
    const bar = $('savebar'); if (bar) bar.hidden = false;
  }
  function markClean() {
    STATE.dirty = false;
    const bar = $('savebar'); if (bar) bar.hidden = true;
  }
  function commitDraft() {
    if (!STATE.draft) return;
    EDIT_KEYS.forEach(k => { CONFIG[k] = STATE.draft[k]; });
    CONFIG.custom = { ...STATE.draft.custom };
    persist();
    try { if (sf) { sf.terminate(); } } catch (e) {}
    sf = null; sfReady = null;
    applyTheme();
    applyLang();
    syncToggles();
    markClean();
    toast(t('saved'));
    if (S.fen && CONFIG.autoAnalyze && S.license) scheduleAnalyze();
  }
  function discardDraft() {
    loadDraft();
    toast(t('close'));
  }

  /* ---------- Монтирование UI ---------- */
  function mountUI() {
    if (document.getElementById('noir-root')) return;
    if (!document.getElementById('mongol-style')) {
      const st = document.createElement('style');
      st.id = 'mongol-style';
      st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    }
    const host = document.createElement('div');
    host.id = 'noir-root';
    host.innerHTML = HTML;
    (document.documentElement || document.body).appendChild(host);
    bindUI();
    initDrag();
    applySavedPositions();
    applyTheme();
    applyLang();
    updateLicenseUI();
    syncToggles();
  }

  /* ---------- Перетаскивание ---------- */
  function loadPositions() {
    try { return JSON.parse(localStorage.getItem(POS_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function savePositions() {
    const data = loadPositions();
    const launcher = $('launcher'), win = $('win');
    if (launcher && launcher.style.left) data.launcher = { left: launcher.style.left, top: launcher.style.top };
    if (win && win.style.left) data.win = { left: win.style.left, top: win.style.top };
    try { localStorage.setItem(POS_KEY, JSON.stringify(data)); } catch (e) {}
  }
  function applySavedPositions() {
    const d = loadPositions();
    const launcher = $('launcher'), win = $('win');
    if (launcher && d.launcher) { launcher.style.left = d.launcher.left; launcher.style.top = d.launcher.top; launcher.style.right = 'auto'; launcher.style.bottom = 'auto'; launcher.style.transform = 'none'; }
    if (win && d.win) { win.style.left = d.win.left; win.style.top = d.win.top; win.style.transform = 'none'; }
    clampFixed(launcher); clampFixed(win);
  }
  function clampFixed(el) {
    if (!el || !el.style.left || el.hidden) return;
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    const x = Math.min(Math.max(0, r.left), Math.max(0, window.innerWidth - r.width));
    const y = Math.min(Math.max(0, r.top), Math.max(0, window.innerHeight - Math.min(r.height, 60)));
    el.style.left = x + 'px'; el.style.top = y + 'px';
  }
  function makeDraggable(el, handle, opts = {}) {
    let dragging = false, moved = false, sx = 0, sy = 0, bx = 0, by = 0;
    const point = e => (e.touches && e.touches[0]) ? e.touches[0] : e;
    const onDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      if (opts.skip && opts.skip(e.target)) return;
      const r = el.getBoundingClientRect();
      dragging = true; moved = false;
      sx = point(e).clientX; sy = point(e).clientY;
      bx = r.left; by = r.top;
      el.style.left = r.left + 'px'; el.style.top = r.top + 'px';
      el.style.right = 'auto'; el.style.bottom = 'auto';
      if (opts.resetTransform) el.style.transform = 'none';
      el.classList.add('dragging');
      e.preventDefault();
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = point(e).clientX - sx, dy = point(e).clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true;
      const r = el.getBoundingClientRect();
      const nx = Math.min(Math.max(0, bx + dx), Math.max(0, window.innerWidth - r.width));
      const ny = Math.min(Math.max(0, by + dy), Math.max(0, window.innerHeight - 48));
      el.style.left = nx + 'px'; el.style.top = ny + 'px';
      e.preventDefault();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false; el.classList.remove('dragging');
      if (moved) savePositions();
      else if (opts.onTap) opts.onTap();
    };
    handle.addEventListener('pointerdown', onDown);
    handle.addEventListener('pointermove', onMove, { passive: false });
    handle.addEventListener('pointerup', onUp);
    handle.addEventListener('pointercancel', onUp);
  }
  function initDrag() {
    const launcher = $('launcher'), win = $('win');
    const head = win && win.querySelector('.w-head');
    if (!launcher || !win || !head) return;
    makeDraggable(launcher, launcher, { onTap: toggleWin, resetTransform: true });
    makeDraggable(win, head, { resetTransform: true, skip: t => !!(t && t.closest && t.closest('button')) });
  }
  function toggleWin() {
    const w = $('win');
    if (!w) return;
    if (!w.hidden) {
      if (w.animate) {
        try {
          const l = $('launcher');
          let dx = 0, dy = 0;
          if (l) { const lr = l.getBoundingClientRect(), wr = w.getBoundingClientRect(); dx = (lr.left + lr.width / 2) - (wr.left + wr.width / 2); dy = (lr.top + lr.height / 2) - (wr.top + wr.height / 2); }
          const a = w.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(0.05)', opacity: 0.2 }], { duration: 200, easing: 'cubic-bezier(.4,0,.8,.4)' });
          a.onfinish = () => { try { w.hidden = true; } catch (e) {} };
          setTimeout(() => { try { w.hidden = true; } catch (e) {} }, 420);
          return;
        } catch (e) {}
      }
      w.hidden = true;
      return;
    }
    w.hidden = false;
    try {
      w.classList.remove('mc-min');
      const body = w.querySelector('.w-body'); if (body) { body.style.display = ''; body.style.overflow = ''; }
      const bar = document.getElementById('savebar'); if (bar) bar.style.display = '';
      // Снимаем CSS-центрирование без чтения rect под transform:
      // если элемент центрирован translate(-50%,-50%), просто фиксируем центр экрана.
      const cs = getComputedStyle(w);
      if (cs.transform && cs.transform !== 'none') {
        const rw = w.offsetWidth || 320, rh = w.offsetHeight || 420;
        const cx = Math.max(8, (window.innerWidth - rw) / 2);
        const cy = Math.max(8, (window.innerHeight - rh) / 2);
        w.style.left = cx + 'px'; w.style.top = cy + 'px';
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
  window.__mcToggle = toggleWin;

  /* ---------- Парсинг доски ---------- */
  function pieceFromClassList(cl) {
    for (const c of cl) {
      let m = /^piece-(w|b)([pnbrqk])$/.exec(c);
      if (m) return (m[1] === 'w' ? m[2].toUpperCase() : m[2]);
      m = /^(w|b)([pnbrqk])$/.exec(c);
      if (m) return (m[1] === 'w' ? m[2].toUpperCase() : m[2]);
    }
    return null;
  }
  function coordFromEl(el) {
    const ds = el.getAttribute && el.getAttribute('data-square');
    if (ds && /^[a-h][1-8]$/.test(ds)) return ds;
    for (const c of el.classList) {
      let m = /^square-([a-h][1-8])$/.exec(c);
      if (m) return m[1];
      m = /^square-([1-8])([1-8])$/.exec(c);
      if (m) return String.fromCharCode(96 + (+m[1])) + m[2];
    }
    return null;
  }
  function findChessComBoard() {
    const sels = ['wc-chess-board', 'chess-board', '#board-single', '#board-play-computer', '.board'];
    const seen = new Set();
    let best = null, bestArea = 0;
    for (const s of sels) {
      for (const el of document.querySelectorAll(s)) {
        if (seen.has(el)) continue;
        seen.add(el);
        const r = el.getBoundingClientRect();
        if (r.width < 40 || r.height < 40) continue;
        if (!el.querySelector('[class*="square-"], [data-square]')) continue;
        const area = r.width * r.height;
        if (area > bestArea) { best = el; bestArea = area; }
      }
    }
    return best;
  }
  function placementGrid(placement) {
    const rows = String(placement || '').split('/');
    const grid = {};
    for (let r = 0; r < 8 && r < rows.length; r++) {
      let file = 0;
      for (const ch of rows[r]) {
        if (/\d/.test(ch)) file += +ch;
        else { if (file < 8) grid[FILE[file] + (8 - r)] = ch; file++; }
      }
    }
    return grid;
  }
  function castlingFromPlacement(placement) {
    const g = placementGrid(placement);
    let s = '';
    if (g.e1 === 'K') { if (g.h1 === 'R') s += 'K'; if (g.a1 === 'R') s += 'Q'; }
    if (g.e8 === 'k') { if (g.h8 === 'r') s += 'k'; if (g.a8 === 'r') s += 'q'; }
    return s || '-';
  }
  function buildFen(placement, side) {
    return `${placement} ${side === 'black' ? 'b' : 'w'} ${castlingFromPlacement(placement)} - 0 1`;
  }

  /* ---------- Сторона хода ---------- */
  function detectClockSide(boardRect, bottomColor) {
    let el = document.querySelector('.clock-player-turn, [class*="clock-player-turn"]');
    if (!el) {
      for (const c of document.querySelectorAll('.clock-component')) {
        if (/\bactive\b|player-turn/.test(String(c.className || ''))) { el = c; break; }
      }
    }
    if (!el) return null;
    let node = el, depth = 0;
    while (node && depth < 5) {
      const tokens = String(node.className || '').split(/\s+/);
      if (tokens.some(x => /black/i.test(x))) return 'black';
      if (tokens.some(x => /white/i.test(x))) return 'white';
      node = node.parentElement; depth++;
    }
    const r = el.getBoundingClientRect();
    if (!r.height || !boardRect) return null;
    const cy = r.top + r.height / 2;
    const mid = boardRect.top + boardRect.height / 2;
    return cy < mid ? flipSide(bottomColor) : bottomColor;
  }
  function detectLastMover(root, map, pieceFromEl) {
    const hs = root.querySelectorAll('.highlight, [class*="highlight"], [class*="last-move"]');
    for (const el of hs) {
      const c = coordFromEl(el);
      if (!c) continue;
      let p = pieceFromEl(el);
      if (!p) { const sqEl = map.get(c); if (sqEl) p = pieceFromEl(sqEl); }
      if (p) return p === p.toUpperCase() ? 'white' : 'black';
    }
    return null;
  }

  function makeChessComAdapter(root) {
    const collectMap = () => {
      const map = new Map();
      const pieces = new Map();
      const scan = (scope) => {
        if (!scope || !scope.querySelectorAll) return;
        for (const el of scope.querySelectorAll('[data-square], [class*="square-"]')) {
          const c = coordFromEl(el);
          if (!c) continue;
          if (pieceFromEl(el)) { if (!pieces.has(c)) pieces.set(c, el); }
          else if (!map.has(c)) map.set(c, el);
        }
      };
      scan(root);
      try { if (root.shadowRoot) scan(root.shadowRoot); } catch (e) {}
      for (const key of Array.from(pieces.keys())) {
        try {
          const cs = getComputedStyle(pieces.get(key));
          if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.55) pieces.delete(key);
        } catch (e) {}
      }
      return { map: map, pieces: pieces };
    };
    const pieceFromEl = (el) => {
      let p = pieceFromClassList(el.classList);
      if (p) return p;
      const ch = el.querySelector('[class*="piece"]');
      if (ch) return pieceFromClassList(ch.classList);
      return null;
    };
    const orient = () => (root.classList.contains('flipped') || root.closest('.flipped')) ? 'black' : 'white';

    const self = {
      getOrientation: orient,
      getBoardRect: () => root.getBoundingClientRect(),
      getEngineColor: () => orient(),
      getPlacement() {
        const cm = collectMap(); const grid = {};
        for (const [sq, el] of cm.pieces) { const p = pieceFromEl(el); if (p) grid[sq] = p; }
        let _wk = 0, _bk = 0, _wp = 0, _bp = 0;
        for (const pv of Object.values(grid)) { if (pv === 'K') _wk++; if (pv === 'k') _bk++; if (pv === 'P') _wp++; if (pv === 'p') _bp++; }
        if (_wk !== 1 || _bk !== 1 || _wp > 8 || _bp > 8) return null;
        const rows = [];
        for (let r = 8; r >= 1; r--) {
          let row = '', empty = 0;
          for (let f = 0; f < 8; f++) {
            const p = grid[FILE[f] + r];
            if (p) { if (empty) { row += empty; empty = 0; } row += p; } else empty++;
          }
          if (empty) row += empty;
          rows.push(row);
        }
        return rows.join('/');
      },
      getSideHint() {
        const rect = root.getBoundingClientRect();
        const clock = detectClockSide(rect, orient());
        if (clock) return clock;
        const cm = collectMap();
        const mover = detectLastMover(root, cm.pieces, pieceFromEl);
        if (mover) return flipSide(mover);
        return null;
      },
      async autoMove(uci) {
        const cm = collectMap();
        const fromEl = cm.pieces.get(uci.slice(0, 2)) || cm.map.get(uci.slice(0, 2)), toEl = cm.pieces.get(uci.slice(2, 4)) || cm.map.get(uci.slice(2, 4));
        if (!fromEl || !toEl) return false;
        const before = self.getPlacement();
        for (const kind of ['pointer', 'mouse', 'touch']) {
          try { await fireClicks(fromEl, toEl, kind); } catch (e) { continue; }
          await sleep(150);
          if (self.getPlacement() !== before) {
            if (uci[4]) await handlePromotion(uci[4]);
            return true;
          }
        }
        return false;
      },
    };
    return self;
  }

  async function fireClicks(a, b, kind) {
    const go = (el) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (kind === 'touch') {
        const touch = new Touch({ identifier: Date.now(), target: el, clientX: cx, clientY: cy, pageX: cx, pageY: cy });
        el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [touch], targetTouches: [touch], changedTouches: [touch] }));
        el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], targetTouches: [], changedTouches: [touch] }));
        return;
      }
      const base = { bubbles: true, cancelable: true, clientX: cx, clientY: cy, button: 0 };
      if (kind === 'pointer') {
        const opt = { ...base, pointerId: 1, pointerType: 'mouse', isPrimary: true };
        el.dispatchEvent(new PointerEvent('pointerdown', opt));
        el.dispatchEvent(new PointerEvent('pointerup', opt));
      } else {
        el.dispatchEvent(new MouseEvent('mousedown', base));
        el.dispatchEvent(new MouseEvent('mouseup', base));
        el.dispatchEvent(new MouseEvent('click', base));
      }
    };
    go(a); await sleep(40); go(b);
  }
  async function handlePromotion(piece) {
    const c = document.querySelector(`.promotion-${piece}`)
      || [...document.querySelectorAll('[class*="promotion"]')].find(e => String(e.className).includes(piece));
    if (c) c.click();
  }

  /* ---------- История ---------- */
  function syncGame(fen) {
    const C = ChessCtor(); if (!C) return;
    const place = placementOf(fen);
    if (!S.chess) { S.chess = new C(fen); return; }
    if (placementOf(S.chess.fen()) === place) return;
    const c = new C(S.chess.fen());
    for (const m of c.moves({ verbose: true })) {
      const t2 = new C(c.fen()); t2.move(m);
      if (placementOf(t2.fen()) === place) {
        S.chess.move(m);
        S.history.push(m.from + m.to + (m.promotion || ''));
        return;
      }
    }
    S.chess = new C(fen); S.history = [];
  }
  function readClockMs() {
    for (const el of document.querySelectorAll('.clock-time-monospace, [class*="clock"] [class*="time"]')) {
      const m = /(\d+):(\d{2})/.exec(el.textContent || '');
      if (m) { const ms = (+m[1] * 60 + +m[2]) * 1000; if (ms > 0 && ms <= 600000) return ms; }
    }
    return CONFIG.initialClockMs;
  }

  /* ---------- Транспорт ---------- */
  function rawPost(url, headers, body, timeoutMs) {
    const payload = JSON.stringify(body);
    const tmo = timeoutMs || CONFIG.requestTimeoutMs;
    if (typeof GM_xmlhttpRequest === 'function') {
      return new Promise((resolve, reject) => {
        GM_xmlhttpRequest({
          method: 'POST', url, headers, data: payload, timeout: tmo,
          onload: r => {
            const txt = String(r.responseText || '');
            if (r.status < 200 || r.status >= 300) return reject(new Error('HTTP ' + r.status + ' ' + cut(txt, 200)));
            resolve(txt);
          },
          onerror: () => reject(new Error('network error (URL/connect)')),
          ontimeout: () => reject(new Error('timeout ' + tmo + 'ms')),
        });
      });
    }
    const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), tmo) : null;
    return fetch(url, { method: 'POST', headers, body: payload, signal: ctrl ? ctrl.signal : undefined })
      .then(async r => {
        const txt = await r.text();
        if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + cut(txt, 200));
        return txt;
      })
      .catch(e => { throw (e && e.name === 'AbortError') ? new Error('timeout ' + tmo + 'ms') : e; })
      .finally(() => { if (timer) clearTimeout(timer); });
  }
  function rawGet(url) {
    if (typeof GM_xmlhttpRequest === 'function') {
      return new Promise((res, rej) => {
        GM_xmlhttpRequest({
          method: 'GET', url, timeout: 30000,
          onload: r => (r.status >= 200 && r.status < 300) ? res(String(r.responseText || '')) : rej(new Error('HTTP ' + r.status)),
          onerror: () => rej(new Error('network error')),
          ontimeout: () => rej(new Error('timeout 30000ms')),
        });
      });
    }
    return fetch(url).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); });
  }
  async function postJson(url, headers, body, timeoutMs) {
    const txt = await rawPost(url, headers, body, timeoutMs);
    try { return JSON.parse(txt); }
    catch (e) { throw new Error('не JSON: ' + cut(txt, 160)); }
  }
  function authHeaders() {
    return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + (CONFIG.apiKey || '') };
  }
  function chatUrls() {
    const base = String(CONFIG.apiUrl || '').replace(/\/+$/, '');
    if (/\/chat\/completions$/.test(base)) return [base];
    return [base + '/chat/completions'];
  }

  /* ---------- Разбор ответа ---------- */
  function extractJson(text) {
    if (!text) return null;
    let tt = String(text).trim();
    tt = tt.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
    try { return JSON.parse(tt); } catch (e) {}
    const i = tt.indexOf('{'), j = tt.lastIndexOf('}');
    if (i >= 0 && j > i) { try { return JSON.parse(tt.slice(i, j + 1)); } catch (e) {} }
    return null;
  }
  function toUci(mv, fen) {
    if (!mv) return null;
    const raw = String(mv).trim();
    const low = raw.toLowerCase().replace(/[^a-h1-8qrbn]/g, '');
    if (/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(low)) return low;
    const C = ChessCtor();
    if (C) { try { const c = new C(fen); const m = c.move(raw); if (m) return m.from + m.to + (m.promotion || ''); } catch (e) {} }
    return null;
  }
  function legalMovesUci(fen) {
    const C = ChessCtor(); if (!C) return [];
    try { return new C(fen).moves({ verbose: true }).map(m => m.from + m.to + (m.promotion || '')); }
    catch (e) { return []; }
  }
  function normalize(raw, fen) {
    const move = toUci(raw && raw.move, fen);
    let cands = Array.isArray(raw && raw.candidates) ? raw.candidates : [];
    cands = cands.map(c => ({ move: toUci(c && c.move, fen), prob: typeof c.prob === 'number' ? c.prob : 0 }))
                 .filter(c => c.move);
    if (!move && !cands.length) throw new Error('нет валидного хода в ответе');
    const evalCp = typeof raw.eval_cp === 'number' ? raw.eval_cp : parseFloat(raw.eval_cp);
    return {
      move: move || cands[0].move,
      eval_cp: Number.isFinite(evalCp) ? evalCp : 0,
      candidates: cands,
      delay_ms: typeof raw.delay_ms === 'number' ? raw.delay_ms : 700,
    };
  }
  function buildMessages(fen) {
    const m = CONFIG.modes[CONFIG.mode];
    const legal = legalMovesUci(fen);
    const map = {
      fen, side: sideFromFen(fen), mode: CONFIG.mode,
      elo: m.elo, noise: m.noise, suboptimal: m.suboptimal,
      style: CONFIG.style, tempo: CONFIG.tempo || 'balance', history: (S.history.join(' ') || '—'),
      clock: S.clockMs, legal: legal.join(', '),
    };
    let user = String(CONFIG.prompt || '');
    for (const k in map) user = user.split('{' + k + '}').join(String(map[k]));
    if (!user.trim()) user = 'FEN: ' + fen + '\nSide: ' + map.side + '\nLegal: ' + map.legal;
    return [{ role: 'system', content: 'Ты шахматный движок. Отвечай строго одним JSON-объектом без markdown и пояснений.' }, { role: 'user', content: user }];
  }
  async function callOpenAI(fen) {
    let lastErr = null;
    for (const url of chatUrls()) {
      try {
        const resp = await postJson(url, authHeaders(), {
          model: CONFIG.model, temperature: 0.2, messages: buildMessages(fen),
        });
        const content = resp && resp.choices && resp.choices[0] && resp.choices[0].message && resp.choices[0].message.content;
        const parsed = extractJson(content);
        if (!parsed) throw new Error('модель вернула не JSON: ' + cut(content, 120));
        return normalize(parsed, fen);
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error('OpenAI-ветка не сработала');
  }
  async function callCustom(fen) {
    const resp = await postJson(CONFIG.apiUrl, authHeaders(), {
      model: CONFIG.model, fen, side: sideFromFen(fen),
      mode: CONFIG.mode, style: CONFIG.style,
      history: S.history.slice(), clock_ms: S.clockMs,
    });
    if (!resp || typeof resp !== 'object' || !resp.move) throw new Error('не по контракту');
    return normalize(resp, fen);
  }
  async function callAPI(fen) {
    if (CONFIG.engine === 'stockfish') return callStockfish(fen);
    if (!CONFIG.apiUrl) throw new Error('API URL не задан');
    const looksOpenAI = /\/v1\/?$/.test(CONFIG.apiUrl) || /\/chat\/completions$/.test(CONFIG.apiUrl);
    const order = looksOpenAI ? [['openai', callOpenAI], ['custom', callCustom]] : [['custom', callCustom], ['openai', callOpenAI]];
    const errs = [];
    for (const [name, fn] of order) {
      try { return await fn(fen); }
      catch (e) { errs.push(name + ': ' + cut(e && e.message || e, 140)); }
    }
    throw new Error(errs.join(' | '));
  }
  async function testAPI() {
    if (CONFIG.engine === 'stockfish') {
      setApiStatus('STOCKFISH… загрузка движка');
      try {
        await loadStockfish();
        const r = await callStockfish('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
        setApiStatus('STOCKFISH OK · ' + r.move + ' · ' + Math.round(r.eval_cp) + 'cp', 'ok');
        toast('Stockfish OK');
      } catch (e) {
        setApiStatus('STOCKFISH FAIL · ' + cut(e && e.message || e, 160), 'err');
        toast('Stockfish FAIL', 'err');
      }
      return;
    }
    const urls = chatUrls();
    setApiStatus('TEST… ' + urls[0]);
    const errs = [];
    for (const url of urls) {
      try {
        const txt = await rawPost(url, authHeaders(), {
          model: CONFIG.model, max_tokens: 8, temperature: 0,
          messages: [{ role: 'user', content: 'ping' }],
        }, 20000);
        setApiStatus('TEST OK ' + url + ' · ' + cut(txt, 160), 'ok');
        toast('API OK');
        return;
      } catch (e) {
        const msg = cut(e && e.message || e, 180);
        errs.push(url + ' → ' + msg);
        setApiStatus('TEST FAIL ' + url + ' → ' + msg, 'err');
      }
    }
    toast('API TEST FAIL: ' + cut(errs[0] || '', 120), 'err');
  }

  /* ---------- Stockfish (локальный движок) ---------- */
  let sfReady = null;
  function initStockfish() {}

  function loadStockfish() {
    if (sf && sfReady) return sfReady;
    sfReady = (async () => {
      const ver = SF_VERSIONS[CONFIG.sfVersion] || SF_VERSIONS.sf10;
      let code = null;
      try {
        if (ver.asset && window.AndroidBridge && window.AndroidBridge.readAssetText) {
          const t = window.AndroidBridge.readAssetText('sf/' + ver.asset);
          if (t && t.length > 100) code = t;
        }
      } catch (e) {}
      if (!code) {
        for (const u of [ver.url, CONFIG.stockfishUrl]) {
          try { code = await rawGet(u); break; } catch (e) {}
        }
      }
      if (!code) throw new Error('не удалось загрузить движок');
      let workerCode = code;
      if (ver.wasm) {
        let b64 = null;
        try {
          if (ver.wasmAsset && window.AndroidBridge && window.AndroidBridge.readAssetBase64) {
            b64 = window.AndroidBridge.readAssetBase64('sf/' + ver.wasmAsset);
            if (!b64 || b64.length < 100) b64 = null;
          }
        } catch (e) {}
        const dir = ver.url.slice(0, ver.url.lastIndexOf('/') + 1);
        if (b64) {
          const dataUri = 'data:application/wasm;base64,' + b64;
          const reW = /"([A-Za-z0-9][A-Za-z0-9._-]*\.wasm)"/;
          let glueCode = code;
          try { if (reW.test(glueCode)) glueCode = glueCode.replace(reW, JSON.stringify(dataUri)); } catch (e) {}
          workerCode = [
            'var MC_DIR = ' + JSON.stringify(dir) + ';',
            'var MC_W=' + JSON.stringify(b64) + ';',
            'var MC_BYTES = null;',
            'function MC_WBYTES() {',
            '  if (!MC_BYTES) {',
            '    var b = atob(MC_W);',
            '    var u = new Uint8Array(b.length);',
            '    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);',
            '    MC_BYTES = u.buffer;',
            '  }',
            '  return MC_BYTES;',
            '}',
            'var MC_BLOBS = {};',
            'var __mcFetch = self.fetch;',
            'self.fetch = function (input, init) {',
            '  var u = "";',
            '  try {',
            '    u = (typeof input === "string") ? input : ((input && input.url) || String(input || ""));',
            '    if (u.indexOf(".wasm") >= 0 || u.indexOf("blob:") === 0 || u.indexOf("data:application/wasm") === 0 || u.indexOf("https://www.chess.com") === 0) {',
            '      return Promise.resolve(new Response(new Blob([MC_WBYTES()], { type: "application/wasm" })));',
            '    }',
            '    if (u.indexOf("blob:") === 0 && MC_BLOBS[u]) {',
            '      return Promise.resolve(new Response(new Blob([MC_WBYTES()], { type: "application/wasm" })));',
            '    }',
            '    if (u.indexOf("data:application/wasm") === 0) {',
            '      var dp = u.split(",")[1]; var db = atob(dp); var da = new Uint8Array(db.length); for (var j = 0; j < db.length; j++) da[j] = db.charCodeAt(j); return Promise.resolve(new Response(new Blob([da.buffer], { type: "application/wasm" })));',
            '    }',
            '  } catch (e) {}',
            '  var p = __mcFetch(input, init);',
            '  try {',
            '    var uu = u;',
            '    p = p.catch(function (e) { throw new Error("fetch failed [" + uu + "]: " + e); });',
            '  } catch (e) {}',
            '  return p;',
            '};',
            'var __mcRequest = self.Request;',
            'self.Request = function (input, init) {',
            '  try {',
            '    var u = (typeof input === "string") ? input : "";',
            '    if (u.indexOf(".wasm") >= 0 || u.indexOf("blob:") === 0 || u.indexOf("data:application/wasm") === 0 || u.indexOf("https://www.chess.com") === 0) {',
            '      var bu = URL.createObjectURL(new Blob([MC_WBYTES()], { type: "application/wasm" }));',
            '      MC_BLOBS[bu] = 1;',
            '      return new __mcRequest(bu, init);',
            '    }',
            '    if (u && u.indexOf("://") < 0) {',
            '      return new __mcRequest(new URL(u, MC_DIR).href, init);',
            '    }',
            '  } catch (e) {}',
            '  return new __mcRequest(input, init);',
            '};',
            'var Module = { wasmBinary: MC_WBYTES() };',
            'var StockfishOptions = { wasmBinary: MC_WBYTES() };',
            glueCode
          ].join(String.fromCharCode(10));
        } else {
          workerCode = ['var Module = { locateFile: function (f) { return ' + JSON.stringify(dir) + ' + f; } }', 'importScripts(' + JSON.stringify(ver.url) + ');'].join(String.fromCharCode(10));
        }
      }
      const blob = new Blob([workerCode], { type: 'application/javascript' });
      const url = URL.createObjectURL(blob);
      const w = new (WIN.Worker || Worker)(url);      try {
        window.__sfMsgCount = 0;
        window.__sfLastMsg = '';
        w.addEventListener('message', (evm) => { window.__sfMsgCount++; const dm = (typeof evm.data === 'string') ? evm.data : ''; if (dm) window.__sfLastMsg = dm.slice(0, 140); });
      } catch (e) {}
      await new Promise((res, rej) => {
        const to = setTimeout(() => rej(new Error('stockfish init timeout')), 45000);
        const on = e => {
          const l = typeof e.data === 'string' ? e.data : '';
          if (l.indexOf('uciok') >= 0) { clearTimeout(to); w.removeEventListener('message', on); res(); }
        };
        w.onerror = (ev) => {
          try { clearTimeout(to); } catch (e) {}
          const msg = (ev && (ev.message || (ev.error && ev.error.message))) || 'unknown worker error';
          rej(new Error('worker error: ' + msg));
        };
        w.addEventListener('message', on);
        w.postMessage('uci');
      });
      sf = w;
      return w;
    })();
    sfReady.catch(() => { sfReady = null; sf = null; try { CONFIG.sfVersion = 'sf10'; } catch (e) {} });
    return sfReady;
  }

  async function callStockfish(fen) {
    const w = await loadStockfish();
    const m = CONFIG.modes[CONFIG.mode];
    const ver = SF_VERSIONS[CONFIG.sfVersion] || SF_VERSIONS.sf10;
    const MODE_PARAMS = {
      m100: { elo: 0, skill: 0, depth: 1 },
      m400: { elo: 0, skill: 1, depth: 2 },
      m600: { elo: 0, skill: 2, depth: 3 },
      m900: { elo: 0, skill: 4, depth: 5 },
      m1200: { elo: 0, skill: 6, depth: 6 },
      m1600: { elo: 1600, skill: 9, depth: 8, movetime: 900 },
      m2000: { elo: 2000, skill: 12, depth: 9, searchMs: 30000, movetime: 1300 },
      m2400: { elo: 2400, skill: 15, depth: 10, searchMs: 40000, movetime: 2000 },
      m2800: { elo: 2800, skill: 18, depth: 12, searchMs: 45000, movetime: 2800 },
      m3200: { elo: 0, skill: 20, depth: 13, searchMs: 45000, movetime: 4000, full: true },
      beginner: { elo: 0, skill: 1, depth: 2 },
      casual: { elo: 0, skill: 3, depth: 3 },
      intermediate: { elo: 0, skill: 5, depth: 5 },
      strong: { elo: 0, skill: 10, depth: 9 },
      master: { elo: 2400, skill: 15, depth: 10, searchMs: 40000, movetime: 2000 },
      grandmaster: { elo: 2800, skill: 18, depth: 12, searchMs: 45000, movetime: 2800 }
    };
    const mp = MODE_PARAMS[CONFIG.mode] || MODE_PARAMS.m1200;
    const depth = Math.max(1, Math.min(20, mp.depth + (ver.depth || 0)));
    const W = (typeof w !== 'undefined' && w) ? w : (typeof sf !== 'undefined' && sf ? sf : null);
    try {
      if (W) {
        W.postMessage('setoption name Skill Level value ' + mp.skill);
        if (mp.elo >= 1320 && !mp.full) {
          W.postMessage('setoption name UCI_LimitStrength value true');
          W.postMessage('setoption name UCI_Elo value ' + mp.elo);
        } else {
          W.postMessage('setoption name UCI_LimitStrength value false');
        }
      }
    } catch (e) {}
    const skillMap = { novice: 0, medium: 4, strong: 9, master: 14, grandmaster: 20 };
    const skill = MC_MODES[CONFIG.mode] ? MC_MODES[CONFIG.mode].skill : (skillMap[CONFIG.mode] != null ? skillMap[CONFIG.mode] : 9);
    const side = sideFromFen(fen);

    return await new Promise((resolve, reject) => {
      try { w.postMessage('stop'); } catch (e) {}
      const lines = new Map();
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        w.removeEventListener('message', on);
        clearTimeout(to);
        let arr = [...lines.values()].filter(x => x.move);
        if (!arr.length) { reject(new Error('нет ходов · msg=' + (window.__sfMsgCount || 0) + ' · last=' + String(window.__sfLastMsg || '') + ' · fen=' + String(fen).slice(0, 50))); return; }
        arr.sort((a, b) => b.cp - a.cp);
        arr = arr.slice(0, CONFIG.candidateLimit);
        const mx = arr[0].cp;
        const ex = arr.map(x => Math.exp((x.cp - mx) / 80));
        const sum = ex.reduce((a, b) => a + b, 0) || 1;
        const cands = arr.map((x, i) => ({ move: x.move, prob: ex[i] / sum }));
        resolve({ move: arr[0].move, eval_cp: arr[0].cp, candidates: cands, delay_ms: 300 });
      };
      const to = setTimeout(() => { try { w.postMessage('stop'); } catch (e) {} finish(); }, ((MODE_PARAMS[CONFIG.mode] || {}).searchMs || 20000));
      const on = e => {
        const line = typeof e.data === 'string' ? e.data : (e.data && e.data.data) || '';
        if (line.indexOf('info') === 0 && line.indexOf(' pv ') > 0) {
          const mp = /multipv (\d+)/.exec(line);
          const cpM = /score cp (-?\d+)/.exec(line);
          const mateM = /score mate (-?\d+)/.exec(line);
          const pvM = / pv ([a-h][1-8][a-h][1-8][qrbn]?)/.exec(line);
          if (pvM && (cpM || mateM)) {
            const idx = mp ? +mp[1] : 1;
            let cp = cpM ? +cpM[1] : (+mateM[1] > 0 ? 1 : -1) * 10000;
            if (side === 'black') cp = -cp;
            const dM = /depth (\d+)/.exec(line);
            const prev = lines.get(idx);
            if (!prev || (dM && +dM[1] >= prev.depth)) lines.set(idx, { cp, move: pvM[1], depth: dM ? +dM[1] : 0 });
          }
        } else if (line.indexOf('bestmove') === 0) {
          finish();
        }
      };
      w.addEventListener('message', on);
      w.postMessage('setoption name MultiPV value ' + Math.max(CONFIG.candidateLimit, (MC_MODES[CONFIG.mode] && MC_MODES[CONFIG.mode].mpv) || 0));
      w.postMessage('setoption name Skill Level value ' + skill);
      w.postMessage('position fen ' + fen);
      w.postMessage((MODE_PARAMS[CONFIG.mode] && MODE_PARAMS[CONFIG.mode].movetime) ? ('go movetime ' + MODE_PARAMS[CONFIG.mode].movetime) : ('go depth ' + depth));
    });
  }

  async function localFallback(fen) {
    try { return await callStockfish(fen); } catch (e) {}
    const C = ChessCtor();
    if (C) {
      const c = new C(fen); const moves = c.moves({ verbose: true });
      if (moves.length) {
        const scored = moves.map(mv => ({ mv, s: (mv.captured ? 3 : 0) + (mv.promotion ? 2 : 0) + (mv.san.includes('#') ? 50 : 0) + Math.random() * 0.4 }))
          .sort((a, b) => b.s - a.s);
        const cands = scored.slice(0, 3).map((x, i) => ({ move: x.mv.from + x.mv.to + (x.mv.promotion || ''), prob: [0.55, 0.3, 0.15][i] || 0.05 }));
        return { move: cands[0].move, eval_cp: 0, candidates: cands, delay_ms: 500 };
      }
    }
    throw new Error('fallback unavailable');
  }

  /* ---------- Режимы/стили ---------- */
  function computeProbs(cands) {
    const cps = cands.map(c => (typeof c.eval_cp === 'number' ? c.eval_cp : (typeof c.cp === 'number' ? c.cp : null)));
    if (cps.every(v => v !== null)) {
      const mx = Math.max(...cps); const ex = cps.map(v => Math.exp((v - mx) / 100));
      const sum = ex.reduce((a, b) => a + b, 0) || 1;
      return ex.map(v => v / sum);
    }
    const pr = cands.map(c => Math.max(0, c.prob ?? 0));
    const sum = pr.reduce((a, b) => a + b, 0);
    return sum > 0 ? pr.map(p => p / sum) : cands.map(() => 1 / Math.max(1, cands.length));
  }
  const MC_MODES = {
    m100:  { elo: 0,    skill: 0,  depth: 1,  noise: 350, mpv: 5, delayMin: 400,  delayMax: 1600, suboptimal: 0.75 },
    m400:  { elo: 0,    skill: 1,  depth: 2,  noise: 260, mpv: 5, delayMin: 500,  delayMax: 2200, suboptimal: 0.55 },
    m600:  { elo: 0,    skill: 2,  depth: 3,  noise: 190, mpv: 5, delayMin: 600,  delayMax: 2600, suboptimal: 0.42 },
    m900:  { elo: 0,    skill: 4,  depth: 4,  noise: 130, mpv: 4, delayMin: 700,  delayMax: 3000, suboptimal: 0.3 },
    m1200: { elo: 0,    skill: 6,  depth: 6,  noise: 90,  mpv: 4, delayMin: 800,  delayMax: 3400, suboptimal: 0.2 },
    m1600: { elo: 1600, skill: 9,  depth: 8,  noise: 55,  mpv: 3, delayMin: 900,  delayMax: 3800, suboptimal: 0.12 },
    m2000: { elo: 2000, skill: 12, depth: 11, noise: 30,  mpv: 3, delayMin: 1000, delayMax: 4200, suboptimal: 0.06 },
    m2400: { elo: 2400, skill: 15, depth: 13, noise: 12,  mpv: 3, delayMin: 1200, delayMax: 4600, suboptimal: 0.025 },
    m2800: { elo: 2800, skill: 18, depth: 16, noise: 5,   mpv: 3, delayMin: 1400, delayMax: 5000, suboptimal: 0.008 },
    m3200: { elo: 0,    skill: 20, depth: 20, noise: 0,   mpv: 3, delayMin: 1600, delayMax: 5200, suboptimal: 0 }
  };
  function applyModeStyle(resp) {
    const mode = MC_MODES[CONFIG.mode] || CONFIG.modes[CONFIG.mode] || MC_MODES.m1200;
    let cands = Array.isArray(resp.candidates) ? resp.candidates.slice() : [];
    if (!cands.length && resp.move) cands = [{ move: resp.move, prob: 1 }];
    const bestMove = resp.move || (cands[0] && cands[0].move);
    cands.sort((a, b) => (b.prob ?? 0) - (a.prob ?? 0));
    const bi = cands.findIndex(c => c.move === bestMove);
    if (bi > 0) cands.unshift(cands.splice(bi, 1)[0]);
    const probs = computeProbs(cands);
    cands = cands.map((c, i) => ({ ...c, prob: probs[i] ?? c.prob ?? 0 }));

    const rawEval = typeof resp.eval_cp === 'number' ? resp.eval_cp : 0;
    let evalCp, chosen = cands[0], wasTop = true, delay;

    if (CONFIG.style === 'rage') {
      delay = randInt(CONFIG.rage.delayMin, CONFIG.rage.delayMax);
      evalCp = rawEval;
    } else {
      evalCp = rawEval + randInt(-mode.noise, mode.noise);
      delay = randInt(mode.delayMin, mode.delayMax);
      if (S.clockMs < CONFIG.initialClockMs * 0.3) delay = Math.round(delay * CONFIG.legit.lowClockFactor);
      delay = Math.max(CONFIG.legit.minDelay, delay);

      const alts = cands.filter(c => c !== cands[0]);
      let deviate = false;
      if (alts.length) {
        if (rawEval > 200 && S.lastTop1) deviate = true;
        if (Math.random() < CONFIG.legit.deviationChance) deviate = true;
        if (Math.random() < mode.suboptimal) deviate = true;
      }
      if (deviate) {
        const bestCp = (cands[0] && typeof cands[0].cp === 'number') ? cands[0].cp : 0;
        const pool = alts.filter(c => (typeof c.cp !== 'number') || ((bestCp - c.cp) <= Math.max(30, mode.noise * 3)));
        chosen = pool.length ? pool[Math.floor(Math.random() * pool.length)] : alts[Math.floor(Math.random() * alts.length)];
        wasTop = false;
      }
    }
    S.lastTop1 = wasTop;
    return {
      move: chosen.move, eval_cp: evalCp, raw_eval_cp: rawEval,
      candidates: cands.slice(0, CONFIG.candidateLimit),
      delay_ms: delay, wasTop,
    };
  }
  function viewForTurn(result) {
    const myColor = S.adapter ? S.adapter.getEngineColor() : 'white';
    const isMine = sideFromFen(result.fen) === myColor;
    if (!isMine) return result.candidates.slice(0, CONFIG.candidateLimit);
    const hit = result.candidates.find(c => c.move === result.move);
    return [hit || { move: result.move, prob: 1 }];
  }

  /* ---------- Рендер ---------- */
  function renderEval(cp) {
    const share = 100 / (1 + Math.exp(-cp / 400));
    const col = cp > 500 ? 'var(--good)' : (cp < -500 ? 'var(--bad)' : 'var(--mid)');
    const fill = $('eval-fill');
    if (fill) { fill.style.height = share.toFixed(1) + '%'; fill.style.background = col; }
    const num = $('eval-num');
    if (num) { num.textContent = (cp > 0 ? '+' : '') + Math.round(cp); num.style.color = col; }
  }
  function computeGeom() {
    if (!S.adapter) return null;
    const rect = S.adapter.getBoardRect();
    if (!rect || rect.width < 40 || rect.height < 40) return null;
    const cell = Math.min(rect.width, rect.height) / 8;
    return {
      left: rect.left, top: rect.top, W: rect.width, H: rect.height, cell,
      ox: (rect.width - cell * 8) / 2, oy: (rect.height - cell * 8) / 2,
      flipped: S.adapter.getOrientation() === 'black',
    };
  }
  function positionOverlay(g) {
    const overlay = $('board-overlay'), evBar = $('eval-bar'), svg = $('arrows');
    if (!overlay || !evBar || !svg) return;
    if (!g) { overlay.hidden = true; evBar.style.display = 'none'; return; }
    overlay.hidden = false;
    Object.assign(overlay.style, { left: g.left + 'px', top: g.top + 'px', width: g.W + 'px', height: g.H + 'px' });
    svg.setAttribute('viewBox', `0 0 ${g.W} ${g.H}`);
    svg.setAttribute('width', g.W); svg.setAttribute('height', g.H);
    evBar.style.display = 'flex';
    evBar.style.left = (g.left > 26 ? g.left - 20 : g.left + g.W + 6) + 'px';
    evBar.style.top = g.top + 'px'; evBar.style.height = g.H + 'px';
  }
  function sqToLocal(sq, g) {
    const f = sq.charCodeAt(0) - 97, r = +sq[1] - 1;
    const col = g.flipped ? 7 - f : f, row = g.flipped ? r : 7 - r;
    return { x: g.ox + (col + 0.5) * g.cell, y: g.oy + (row + 0.5) * g.cell };
  }
  function renderArrows(cands, instant) {
    const svg = $('arrows'); if (!svg) return;
    svg.innerHTML = '';
    const g = computeGeom(); if (!g) return;
    S.geom = g; positionOverlay(g);
    if (!cands || !cands.length) return;

    const defs = svgEl('defs');
    svg.appendChild(defs);

    const { cell } = g;
    const host = $('noir-root');
    const cs = host ? getComputedStyle(host) : null;
    const v = n => (cs && cs.getPropertyValue(n).trim()) || '';
    const palette = [v('--arrow1') || '#fff', v('--arrow2') || '#bbb', v('--arrow3') || '#777'];
    const mobile = (WIN.matchMedia && WIN.matchMedia('(pointer:coarse)').matches) || WIN.innerWidth < 640;
    const shaftW = cell * (mobile ? 0.095 : 0.085);
    const headLen = cell * 0.34;
    const headHalf = cell * 0.175;
    const bg = v('--bg') || '#000';
    const fs = mobile ? 13 : 11.5;

    const myColor = S.adapter ? S.adapter.getEngineColor() : 'white';
    const fenNow = (S.lastResult && S.lastResult.fen) || S.fen;
    const isMine = !fenNow || sideFromFen(fenNow) === myColor;
    const showLabels = !isMine;

    cands.slice(0, CONFIG.candidateLimit).forEach((c, i) => {
      const m = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/.exec(c.move || '');
      if (!m) return;
      const from = sqToLocal(m[1], g), to = sqToLocal(m[2], g);
      const dx = to.x - from.x, dy = to.y - from.y, len = Math.hypot(dx, dy);
      if (len < 1) return;
      const ux = dx / len, uy = dy / len, px = -uy, py = ux;
      const start = { x: from.x + ux * cell * 0.17, y: from.y + uy * cell * 0.17 };
      const tip = { x: to.x - ux * cell * 0.05, y: to.y - uy * cell * 0.05 };
      const base = { x: tip.x - ux * headLen, y: tip.y - uy * headLen };
      const notch = { x: base.x + ux * headLen * 0.18, y: base.y + uy * headLen * 0.18 };
      const lw = { x: base.x + px * headHalf, y: base.y + py * headHalf };
      const rw = { x: base.x - px * headHalf, y: base.y - py * headHalf };
      const color = palette[i % palette.length];

      const gid = 'mc-arrow-grad-' + i;
      const grad = svgEl('linearGradient', {
        id: gid, gradientUnits: 'userSpaceOnUse', x1: from.x, y1: from.y, x2: to.x, y2: to.y,
      });
      grad.append(
        svgEl('stop', { offset: '0%', 'stop-color': color, 'stop-opacity': '0.32' }),
        svgEl('stop', { offset: '55%', 'stop-color': color, 'stop-opacity': '0.78' }),
        svgEl('stop', { offset: '100%', 'stop-color': color, 'stop-opacity': '0.98' })
      );
      defs.appendChild(grad);

      const f2 = n => n.toFixed(2);
      const c1 = { x: tip.x - ux * headLen * 0.45 + px * headHalf * 0.8, y: tip.y - uy * headLen * 0.45 + py * headHalf * 0.8 };
      const c2 = { x: tip.x - ux * headLen * 0.45 - px * headHalf * 0.8, y: tip.y - uy * headLen * 0.45 - py * headHalf * 0.8 };
      const headPath = [
        'M', f2(tip.x), f2(tip.y),
        'Q', f2(c1.x), f2(c1.y), f2(lw.x), f2(lw.y),
        'Q', f2(notch.x), f2(notch.y), f2(rw.x), f2(rw.y),
        'Q', f2(c2.x), f2(c2.y), f2(tip.x), f2(tip.y),
        'Z',
      ].join(' ');

      const group = svgEl('g');
      group.style.filter = 'drop-shadow(0 2px 5px rgba(0,0,0,.45))';

      group.append(
        svgEl('path', {
          d: `M ${f2(start.x)} ${f2(start.y)} L ${f2(notch.x)} ${f2(notch.y)}`,
          fill: 'none', stroke: `url(#${gid})`, 'stroke-width': shaftW, 'stroke-linecap': 'round',
        }),
        svgEl('path', {
          d: headPath, fill: `url(#${gid})`, stroke: color,
          'stroke-width': Math.max(1, cell * 0.018), 'stroke-linejoin': 'round', 'stroke-opacity': '0.85',
        })
      );

      if (showLabels) {
        const label = svgEl('text', {
          x: (from.x + to.x) / 2 + px * cell * 0.34,
          y: (from.y + to.y) / 2 + py * cell * 0.34,
          'text-anchor': 'middle', 'dominant-baseline': 'middle',
          'font-size': fs, 'font-weight': 600, fill: color,
          stroke: bg, 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round',
        });
        label.textContent = Math.round((c.prob ?? 0) * 100) + '%';
        group.appendChild(label);
      }

      if (!instant) group.style.opacity = '0';
      svg.appendChild(group);
      if (!instant) raf(() => { group.style.transition = 'opacity .28s ease'; group.style.opacity = '1'; });
    });
    try { drawThreatOnSvg(svg, g, fenNow); } catch (e) {}
  }
  let threatSeq = 0;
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
  function updateGeometry() {
    const g = computeGeom();
    if (!g) { S.geom = null; positionOverlay(null); S.geomKey = ''; return; }
    S.geom = g; positionOverlay(g);
    const key = [g.left, g.top, g.W, g.H].map(x => Math.round(x)).join(',');
    if (key !== S.geomKey) {
      S.geomKey = key;
      if (S.lastResult) renderArrows(S.lastResult.shown || S.lastResult.candidates, true);
    }
    try { applyBoardSkin(STATE.draft || CONFIG); } catch (e) {}
  }

  /* ---------- Привязка к доске ---------- */
  function ensureAdapter() {
    const root = findChessComBoard();
    if (!root) return false;
        if (S.adapter && S.rootRef === root) return true;
    S.rootRef = root;
    S.adapter = makeChessComAdapter(root);
    try {
      if (S.observer) S.observer.disconnect();
      S.observer = new MutationObserver(() => {
        clearTimeout(watchTimer);
        watchTimer = setTimeout(() => {
          if (refreshFromBoard() && CONFIG.autoAnalyze) scheduleAnalyze();
          updateGeometry();
        }, 120);
      });
      S.observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'data-square'] });
    } catch (e) { S.observer = null; }
    return true;
  }

  /* ---------- Основной цикл ---------- */
  function refreshFromBoard() {
    if (!S.adapter) return false;
    const placement = S.adapter.getPlacement();
    if (!placement || placement === S.placement) return false;

    const prevSide = S.side;
    let side = S.adapter.getSideHint();
    if (!side) side = (S.placement && prevSide) ? flipSide(prevSide) : 'white';

    S.placement = placement;
    S.side = side;
    S.fen = buildFen(placement, side);
    S.clockMs = readClockMs();
    syncGame(S.fen);

    const myColor = S.adapter.getEngineColor();
    setStatus((side === 'white' ? 'Ход белых' : 'Ход чёрных') + ' · ' + (side === myColor ? 'твой ход' : 'ход соперника'), 'info');
    return true;
  }
  function pollBoard() {
    if (!ensureAdapter()) return;
    if (refreshFromBoard()) { if (CONFIG.autoAnalyze) scheduleAnalyze(); }
  }
  function scheduleAnalyze() {
    clearTimeout(analyzeTimer);
    analyzeTimer = setTimeout(() => analyze(false), 160);
  }

  async function analyze(force = false) {
    if (!S.license) { toast(t('lic_wait'), 'err'); return; }
    ensureAdapter();
    if (!S.adapter) return;
    if (force) refreshFromBoard();

    if (S.analyzing) { S.pendingAnalyze = true; return; }
    const fenAtStart = S.fen;
    if (!fenAtStart) { toast('Позиция не найдена', 'err'); return; }
    if (!force && S.lastResult && S.lastResult.fen === fenAtStart) return;
    if (!force && S.lastFail && S.lastFail.fen === fenAtStart && Date.now() - S.lastFail.at < CONFIG.failBackoffMs) return;

    S.analyzing = true;
    S.analyzeStarted = Date.now();
    S.clockMs = readClockMs();
    const myColor = S.adapter.getEngineColor();
    setStatus('Анализ… · ' + (S.side === 'white' ? 'белые' : 'чёрные') + ' · ' + (S.side === myColor ? 'твой ход' : 'ход соперника'), 'info');

    let usedFallback = false, apiErrText = '';
    try {
      let resp = null;
      try { resp = await callAPI(fenAtStart); }
      catch (err) {
        apiErrText = cut(err && err.message || err, 200);
        usedFallback = true;
        toast('API: ' + apiErrText, 'err');
        try { resp = await localFallback(fenAtStart); }
        catch (e2) {
          S.lastFail = { fen: fenAtStart, at: Date.now() };
          setStatus('API FAIL · ' + apiErrText + ' · fallback: ' + cut(e2 && e2.message || e2, 80), 'err');
          return;
        }
      }
      if (S.fen !== fenAtStart) return;

      const result = applyModeStyle(resp);
      result.fen = fenAtStart;
      result.shown = viewForTurn(result);
      S.lastResult = result;
      S.lastFail = null;
      S.threat = null;
      if (CONFIG.showThreats) { setTimeout(() => { try { computeThreat(fenAtStart, result); } catch (e) {} }, 400); }

      renderEval(result.eval_cp);
      clearTimeout(S.arrowTimer);
      S.arrowTimer = setTimeout(() => { if (S.fen === fenAtStart) renderArrows(result.shown, false); }, 300);

      if (CONFIG.autoMove && S.side === myColor && result.move && S.autoMovedFor !== fenAtStart) {
        S.autoMovedFor = fenAtStart;
        setTimeout(async () => {
          if (S.fen !== fenAtStart) return;
          setStatus('Ход: ' + result.move, 'info');
          await S.adapter.autoMove(result.move);
        }, Math.max(60, result.delay_ms || 600));
      }

      setStatus((usedFallback ? 'FALLBACK · ' + apiErrText + ' · ' : '') +
        'eval ' + (result.eval_cp > 0 ? '+' : '') + Math.round(result.eval_cp) + 'cp · ' + result.move + (result.wasTop ? '' : ' (dev)'),
        usedFallback ? 'warn' : 'ok');
      if (usedFallback) S.lastFail = { fen: fenAtStart, at: Date.now() };
    } finally {
      S.analyzing = false;
      if (S.pendingAnalyze) { S.pendingAnalyze = false; scheduleAnalyze(); }
    }
  }

  /* ---------- UI ---------- */
  function syncToggles() {
    const d = STATE.draft || CONFIG;
    const mv = $('btn-automove'), an = $('btn-autoanalyze');
    if (mv) {
      const lab = mv.querySelector('.toggle-label');
      if (lab) lab.textContent = t('auto_move') + ': ' + (d.autoMove ? 'ON' : 'OFF');
      mv.classList.toggle('on', !!d.autoMove);
    }
    if (an) {
      const lab = an.querySelector('.toggle-label');
      if (lab) lab.textContent = t('auto_analyze') + ': ' + (d.autoAnalyze ? 'ON' : 'OFF');
      an.classList.toggle('on', !!d.autoAnalyze);
    }
    const l = $('st-legit'), r = $('st-rage');
    if (l) l.classList.toggle('on', d.style === 'legit');
    if (r) r.classList.toggle('on', d.style === 'rage');
    const thb = $('btn-threats');
    if (thb) {
      const lab = thb.querySelector('.toggle-label');
      if (lab) lab.textContent = t('threats') + ': ' + (d.showThreats ? 'ON' : 'OFF');
      thb.classList.toggle('on', !!d.showThreats);
    }
  }
  function showSection(name) {
    const root = $('noir-root'); if (!root) return;
    root.querySelectorAll('.nav').forEach(b => b.classList.toggle('active', b.getAttribute('data-sec') === name));
    root.querySelectorAll('.sec').forEach(s => s.classList.toggle('active', s.id === 'sec-' + name));
    if (name === 'accounts') { try { planGate(); } catch (e) {} try { renderAccounts(); } catch (e) {} refreshProfiles(false); }
  }
  function bindUI() {
    const root = $('noir-root'); if (!root) return;

    root.querySelectorAll('.nav').forEach(b => {
      b.onclick = () => showSection(b.getAttribute('data-sec'));
    });
    const wc = $('w-close'); if (wc) wc.onclick = () => { const w = $('win'); if (w) w.hidden = true; };

    const bindText = (id, key) => {
      const el = $(id); if (!el) return;
      el.oninput = e => { if (STATE.draft) { STATE.draft[key] = e.target.value.trim(); markDirty(); } };
    };
    bindText('api-url', 'apiUrl');
    bindText('api-key', 'apiKey');
    bindText('api-model', 'model');
    const pr = $('prompt');
    if (pr) pr.oninput = e => { if (STATE.draft) { STATE.draft.prompt = e.target.value; markDirty(); } };

    const tk = $('toggle-key');
    if (tk) tk.onclick = () => {
      const k = $('api-key'); if (!k) return;
      const show = k.type === 'password';
      k.type = show ? 'text' : 'password';
      tk.classList.toggle('on', show);
      tk.setAttribute('aria-label', show ? t('hide_key') : t('show_key'));
    };

    const eng = $('engine');
    if (eng) eng.onchange = e => { if (STATE.draft) { STATE.draft.sfVersion = e.target.value; markDirty(); } };

    const mode = $('mode');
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
    if (thb) thb.onclick = () => { if (!STATE.draft) return; STATE.draft.showThreats = !STATE.draft.showThreats; markDirty(); syncToggles(); };

    const theme = $('theme');
    if (theme) theme.onchange = e => {
      if (!STATE.draft) return;
      STATE.draft.theme = e.target.value; markDirty(); applyTheme();
    };
    const langSel = $('lang');
    if (langSel) langSel.onchange = e => {
      if (!STATE.draft) return;
      STATE.draft.lang = e.target.value; markDirty(); applyLang();
    };

    const bindColor = (id, key) => {
      const el = $(id); if (!el) return;
      el.oninput = e => {
        if (!STATE.draft) return;
        STATE.draft.custom[key] = e.target.value;
        if (STATE.draft.theme !== 'custom') { STATE.draft.theme = 'custom'; const th = $('theme'); if (th) th.value = 'custom'; }
        markDirty(); applyTheme();
      };
    };
    bindColor('c-bg', 'bg'); bindColor('c-panel', 'panel'); bindColor('c-border', 'border');
    bindColor('c-text', 'text'); bindColor('c-accent', 'accent');

    const stLegit = $('st-legit'); if (stLegit) stLegit.onclick = () => { if (STATE.draft) { STATE.draft.style = 'legit'; markDirty(); syncToggles(); } };
    const stRage = $('st-rage'); if (stRage) stRage.onclick = () => { if (STATE.draft) { STATE.draft.style = 'rage'; markDirty(); syncToggles(); } };

    const mv = $('btn-automove');
    if (mv) mv.onclick = () => {
      if (!STATE.draft) return;
      STATE.draft.autoMove = !STATE.draft.autoMove; markDirty(); syncToggles();
    };
    const an = $('btn-autoanalyze');
    if (an) an.onclick = () => {
      if (!STATE.draft) return;
      STATE.draft.autoAnalyze = !STATE.draft.autoAnalyze; markDirty(); syncToggles();
    };

    const ba = $('btn-analyze'); if (ba) ba.onclick = () => analyze(true);
    const bt = $('btn-test'); if (bt) bt.onclick = () => testAPI();
    const lic = $('btn-lic'); if (lic) lic.onclick = tryActivateKey;
    const licc = $('btn-lic-clear'); if (licc) licc.onclick = clearLicense;
    const licInp = $('lic-key'); if (licInp) licInp.addEventListener('keydown', e => { if (e.key === 'Enter') tryActivateKey(); });

    const bc = $('bar-close'); if (bc) bc.onclick = discardDraft;
    const bs = $('bar-save'); if (bs) bs.onclick = commitDraft;

    const acctAdd = $('acct-add'); if (acctAdd) acctAdd.onclick = openConnectModal;
    const acctMClose = $('acct-modal-close'); if (acctMClose) acctMClose.onclick = closeConnectModal;
    const acctMCancel = $('acct-modal-cancel'); if (acctMCancel) acctMCancel.onclick = closeConnectModal;
    const acctMAdd = $('acct-modal-add'); if (acctMAdd) acctMAdd.onclick = addAccountFromModal;
    const acctModal = $('acct-modal'); if (acctModal) acctModal.onclick = e => { if (e.target === acctModal) closeConnectModal(); };
    const acctLogin = $('acct-new-login'); if (acctLogin) acctLogin.addEventListener('keydown', e => { if (e.key === 'Enter') addAccountFromModal(); });
    const acctPass = $('acct-new-pass'); if (acctPass) acctPass.addEventListener('keydown', e => { if (e.key === 'Enter') addAccountFromModal(); });

    showSection('game');
  }

  /* ---------- Мультиаккаунт ---------- */
  function getCurrentUser() {
    try {
      for (const s of ['.user-username-component', '#navbar-username', '[data-username]', '.profile-username', '.user-username', '.username']) {
        for (const el of document.querySelectorAll(s)) {
          const raw = (el.getAttribute('data-username') || el.getAttribute('data-user-username') || el.textContent || '').trim();
          const u = raw.replace(/^@/, '');
          if (/^[A-Za-z0-9_.-]{2,30}$/.test(u)) return u.toLowerCase();
        }
      }
      const m = /\/member\/([^\/?#]+)/.exec(location.pathname);
      if (m) return decodeURIComponent(m[1]).toLowerCase();
    } catch (e) {}
    return null;
  }
  function loadAccounts() { try { return JSON.parse(localStorage.getItem(ACCTS_KEY) || '[]') || []; } catch (e) { return []; } }
  function saveAccounts(a) { try { localStorage.setItem(ACCTS_KEY, JSON.stringify(a)); } catch (e) {} }
  function touchAccount(name) { if (!name) return; const a = loadAccounts(); const hit = a.find(x => x.name === name); if (hit) hit.last = Date.now(); else a.push({ name, last: Date.now() }); saveAccounts(a); }
  function loadCreds() { try { return JSON.parse(localStorage.getItem(CREDS_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveCreds(o) { try { localStorage.setItem(CREDS_KEY, JSON.stringify(o)); } catch (e) {} }
  function loadProfiles() { try { return JSON.parse(localStorage.getItem(PROF_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveProfiles(p) { try { localStorage.setItem(PROF_KEY, JSON.stringify(p)); } catch (e) {} }
  function cacheProfile(name, prof) { const p = loadProfiles(); p[String(name).toLowerCase()] = prof; saveProfiles(p); }

  function fetchJson(url) {
    return new Promise((res, rej) => {
      const done = (status, txt) => {
        if (status >= 200 && status < 300) { try { res(JSON.parse(txt)); } catch (e) { rej(new Error('bad json')); } }
        else { const e = new Error('HTTP ' + status); e.code = status; rej(e); }
      };
      if (typeof GM_xmlhttpRequest === 'function') {
        GM_xmlhttpRequest({ method: 'GET', url, timeout: 15000, onload: r => done(r.status, String(r.responseText || '')), onerror: () => rej(new Error('network error')), ontimeout: () => rej(new Error('timeout')) });
        return;
      }
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tm = ctrl ? setTimeout(() => ctrl.abort(), 15000) : null;
      fetch(url, { signal: ctrl ? ctrl.signal : undefined }).then(async r => done(r.status, await r.text())).catch(e => rej(new Error(e && e.name === 'AbortError' ? 'timeout' : 'network error'))).finally(() => { if (tm) clearTimeout(tm); });
    });
  }
  async function fetchChessProfile(name) {
    const u = encodeURIComponent(String(name).toLowerCase());
    const base = 'https://api.chess.com/pub/player/' + u;
    const errs = []; let p = null, s = null;
    try { p = await fetchJson(base); } catch (e) { errs.push('player: ' + (e.message || e)); }
    try { s = await fetchJson(base + '/stats'); } catch (e) { errs.push('stats: ' + (e.message || e)); }
    if (!p && !s) throw new Error(errs.join(' | '));
    const r = o => (o && o.last && typeof o.last.rating === 'number') ? o.last.rating : null;
    return {
      name: (p && p.username) || name,
      avatar: (p && /^https:\/\//.test(p.avatar || '') ? p.avatar : ''),
      url: (p && p.url) || ('https://www.chess.com/member/' + u),
      title: (p && p.title) || '',
      blitz: r(s && s.chess_blitz), rapid: r(s && s.chess_rapid), bullet: r(s && s.chess_bullet),
      err: errs.join(' | '), fetchedAt: Date.now(),
    };
  }
  async function ensureProfile(name, force) {
    const key = String(name || '').toLowerCase(); if (!key) return;
    const cached = loadProfiles()[key];
    const fresh = cached && cached.fetchedAt && (Date.now() - cached.fetchedAt < 300000);
    if (!force && fresh) return;
    if (ACCT.busy[key]) return;
    ACCT.busy[key] = true; ACCT.err[key] = '';
    renderAccounts();
    try { const prof = await fetchChessProfile(name); cacheProfile(key, prof); }
    catch (e) { ACCT.err[key] = String(e && e.message || e); }
    finally { ACCT.busy[key] = false; renderAccounts(); }
  }
  function refreshProfiles(force) {
    const seen = new Set();
    if (acctName) { seen.add(acctName); ensureProfile(acctName, force); }
    loadAccounts().forEach(a => { if (!seen.has(a.name)) { seen.add(a.name); ensureProfile(a.name, force); } });
  }
  function acctCard(name, isCur) {
    const key = String(name).toLowerCase();
    const prof = loadProfiles()[key] || null;
    const busy = !!ACCT.busy[key];
    const err = ACCT.err[key] || (prof && prof.err) || (prof && prof.authError ? t('acct_auth_fail') : '') || '';
    const loading = busy && !prof;
    const elo = (label, val) => `<div class="acct-elo"><b>${label}</b><i class="${loading ? 'skel' : (val == null ? 'na' : '')}">${loading ? '0000' : (val == null ? '—' : esc(val))}</i></div>`;
    const ava = prof && prof.avatar ? `<img referrerpolicy="no-referrer" alt="" src="${esc(prof.avatar)}">` : '';
    const card = document.createElement('div');
    card.className = isCur ? 'acct-hero' : 'acct-card';
    card.innerHTML = `
      <div class="acct-top">
        <div class="acct-ava${isCur ? '' : ' sm'}">${esc(String(name || '?').charAt(0).toUpperCase())}${ava}</div>
        <div class="acct-ident">
          <div class="acct-name"><span>${esc((prof && prof.name) || name)}</span>${isCur ? `<span class="acct-badge">${esc(t('acct_current'))}</span>` : ''}</div>
          ${isCur ? `<div class="acct-sub">${prof && prof.title ? esc(prof.title) + ' · ' : ''}chess.com</div>` : ''}
        </div>
      </div>
      <div class="acct-elos">${elo('Elo Blitz', prof ? prof.blitz : null)}${elo('Elo Rapid', prof ? prof.rapid : null)}${elo('Elo Bullet', prof ? prof.bullet : null)}</div>
      ${loading ? `<div class="acct-load">${esc(t('acct_loading'))}</div>` : ''}
      ${err ? `<div class="acct-err">${esc(t('acct_err'))}: ${esc(err)}</div>` : ''}`;
    const img = card.querySelector('img');
    if (img) { if (img.complete) img.classList.add('ok'); else img.onload = () => img.classList.add('ok'); }
    if (!isCur) {
      const acts = document.createElement('div'); acts.className = 'acct-acts';
      acts.innerHTML = `<button class="acct-btn pri"${busy ? ' disabled' : ''}>${esc(t('acct_switch'))}</button><button class="acct-btn del" title="${esc(t('acct_remove'))}">✕</button>`;
      acts.children[0].onclick = () => switchAccount(name);
      acts.children[1].onclick = () => removeAccount(name);
      card.appendChild(acts);
    }
    return card;
  }
  function planGate() {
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
    let plan = S.plan;
    try {
      const lk = String(localStorage.getItem('mongolclient_license') || '').trim().toUpperCase();
      plan = (PRO_KEYS.has(lk)) ? 'pro' : 'free';
    } catch (e) {}
    g.hidden = plan === 'pro';
  }
  function renderAccounts() {
    const hero = $('acct-current'), list = $('acct-list'), cnt = $('acct-count');
    planGate();
    if (!hero || !list) return;
    hero.innerHTML = ''; list.innerHTML = '';
    const cur = acctName;
    if (cur) hero.appendChild(acctCard(cur, true));
    else { const e = document.createElement('div'); e.className = 'acct-empty'; e.textContent = t('acct_no_current'); hero.appendChild(e); }
    const others = loadAccounts().filter(a => a.name !== cur).sort((a, b) => (b.last || 0) - (a.last || 0));
    if (cnt) cnt.textContent = String(others.length);
    if (!others.length) { const e = document.createElement('div'); e.className = 'acct-empty'; e.textContent = t('acct_empty'); list.appendChild(e); }
    else others.forEach(a => list.appendChild(acctCard(a.name, false)));
  }
  function openConnectModal() {
    const m = $('acct-modal'); if (!m) return;
    m.hidden = false;
    const l = $('acct-new-login'), p = $('acct-new-pass'), st = $('acct-modal-status');
    if (l) l.value = ''; if (p) p.value = '';
    if (st) { st.textContent = ''; st.className = 'status'; }
    if (l) setTimeout(() => { try { l.focus(); } catch (e) {} }, 60);
  }
  function closeConnectModal() { const m = $('acct-modal'); if (m) m.hidden = true; }
  async function addAccountFromModal() {
    const l = $('acct-new-login'), p = $('acct-new-pass'), st = $('acct-modal-status'), btn = $('acct-modal-add');
    const setSt = (txt, kind) => { if (st) { st.textContent = txt; st.className = 'status' + (kind ? ' ' + kind : ''); } };
    const name = (l && l.value || '').trim().toLowerCase();
    const pass = p ? p.value : '';
    if (!/^[a-z0-9_.-]{2,30}$/.test(name)) { setSt(t('acct_bad_name'), 'err'); return; }
    if (name === acctName) { setSt(t('acct_dup_current'), 'err'); return; }
    if (loadAccounts().some(a => a.name === name)) { setSt(t('acct_dup'), 'err'); return; }
    if (btn) btn.disabled = true;
    setSt(t('acct_checking'), 'info');
    try {
      const prof = await fetchChessProfile(name);
      cacheProfile(name, prof);
      const accs = loadAccounts();
      if (!accs.some(a => a.name === name)) accs.push({ name, last: Date.now() });
      saveAccounts(accs);
      if (pass) { const c = loadCreds(); c[name] = { login: name, pass }; saveCreds(c); const pr = loadProfiles(); if (pr[name]) { pr[name].authError = false; saveProfiles(pr); } }
      ACCT.err[name] = '';
      closeConnectModal(); renderAccounts(); refreshProfiles(false); toast(t('acct_added'));
    } catch (e) { setSt(t('acct_add_err') + ': ' + String(e && e.message || e), 'err'); }
    finally { if (btn) btn.disabled = false; }
  }
  function switchAccount(name) {
    if (!name || name === acctName) return;
    try { localStorage.setItem(PENDING_KEY, name); } catch (e) {}
    toast(t('acct_switching') + ' ' + name);
    setTimeout(() => { const a = document.querySelector('a[href*="/logout"]'); if (a) { a.click(); return; } location.href = 'https://www.chess.com/logout'; }, 200);
  }
  function removeAccount(name) {
    const key = String(name).toLowerCase();
    saveAccounts(loadAccounts().filter(a => a.name !== key));
    const pr = loadProfiles(); delete pr[key]; saveProfiles(pr);
    const cr = loadCreds(); delete cr[key]; saveCreds(cr);
    renderAccounts(); toast(t('acct_removed'));
  }
  function maybeAutoLogin() {
    if (!/\/login/i.test(location.pathname)) return;
    let pending = null; try { pending = localStorage.getItem(PENDING_KEY); } catch (e) {}
    if (!pending) return;
    const key = String(pending).toLowerCase();
    const c = loadCreds()[key]; if (!c) return;
    const tryFill = (attempt) => {
      const u = document.querySelector('#username, input[name="username"], input[autocomplete="username"]');
      const p = document.querySelector('#password, input[name="password"], input[autocomplete="current-password"]');
      if (!u || !p) { if (attempt < 25) setTimeout(() => tryFill(attempt + 1), 400); return; }
      u.value = c.login; u.dispatchEvent(new Event('input', { bubbles: true }));
      p.value = c.pass; p.dispatchEvent(new Event('input', { bubbles: true }));
      const btn = document.querySelector('#login, button[type="submit"], .login-btn');
      if (btn) btn.click();
      try { localStorage.removeItem(PENDING_KEY); } catch (e) {}
      setTimeout(() => {
        if (!/\/login/i.test(location.pathname)) return;
        const pr = loadProfiles();
        pr[key] = Object.assign({ name: key }, pr[key] || {}, { authError: true, fetchedAt: 0 });
        saveProfiles(pr);
      }, 8000);
    };
    tryFill(0);
  }

  /* ---------- Старт ---------- */
  async function init() {
    acctName = getCurrentUser();
    touchAccount(acctName);
    maybeAutoLogin();
    loadStored();
    loadLicense();
    STATE.draft = { custom: { ...CONFIG.custom } };
    EDIT_KEYS.forEach(k => { STATE.draft[k] = CONFIG[k]; });
    mountUI();
    fillInputs();
    applyTheme();
    applyLang();
    updateLicenseUI();
    try { await loadScript(CONFIG.chessjsUrl); } catch (e) {}
    initStockfish();
    refreshProfiles(false);

    setInterval(() => { if (!document.getElementById('noir-root')) { mountUI(); fillInputs(); applyTheme(); applyLang(); updateLicenseUI(); } }, CONFIG.uiGuardMs);

    setInterval(() => {
      if (!ensureAdapter()) return;
      pollBoard();
      updateGeometry();
      if (S.analyzing && Date.now() - S.analyzeStarted > CONFIG.analyzeWatchdogMs) {
        S.analyzing = false;
        S.pendingAnalyze = true;
      }
    }, CONFIG.pollMs);

    setInterval(() => {
      if (!S.license || !CONFIG.autoAnalyze || !S.fen || S.analyzing) return;
      if (S.lastResult && S.lastResult.fen === S.fen) return;
      if (S.lastFail && S.lastFail.fen === S.fen && Date.now() - S.lastFail.at < CONFIG.failBackoffMs) return;
      scheduleAnalyze();
    }, 1500);

    const onResize = () => { updateGeometry(); clampFixed($('launcher')); clampFixed($('win')); };
    WIN.addEventListener('resize', onResize);
    WIN.addEventListener('orientationchange', () => setTimeout(onResize, 250));
    WIN.addEventListener('scroll', () => raf(updateGeometry), { passive: true });

    if (ensureAdapter()) { refreshFromBoard(); if (CONFIG.autoAnalyze && S.license) scheduleAnalyze(); }
    updateGeometry();
  }
  init();
  try { window.__mc = { testAPI: testAPI, commitDraft: commitDraft, toast: toast, analyze: analyze }; } catch (e) {}
})();
/* ---------- Mobile compact patch (v2.4.1) ---------- */
(function () {
  if (document.getElementById('mongol-mobile')) return;
  const css = `
  /* глушим font boosting / системное масштабирование текста */
  #noir-root, #noir-root * { -webkit-text-size-adjust:none !important; text-size-adjust:none !important; }

  @media (max-width: 680px) {
    /* окно на весь экран */
    #win { width:100vw; height:100vh; height:100dvh; border-radius:0; animation:none; }
    .w-head { height:46px; flex-basis:46px; padding:0 46px; }
    .w-title { font-size:11px; letter-spacing:.1em; }
    #w-close { width:30px; height:30px; font-size:19px; right:8px; }

    /* лаунчер уходит ПОД окно (окно фуллскрин его закрывает) */
    #launcher { z-index:9999; width:46px; height:46px; }

    /* сайдбар -> горизонтальные табы под шапкой */
    .w-body { flex-direction:column; }
    .sidebar { width:100%; flex:0 0 auto; flex-direction:row; height:44px; padding:4px 6px; gap:4px;
               border-right:none; border-bottom:1px solid var(--border); overflow-x:auto; }
    .nav { flex:1 1 0; height:36px; min-width:0; padding:0 4px; gap:5px; justify-content:center; font-size:10.5px; }
    .nav svg { width:14px; height:14px; flex:0 0 14px; }
    .nav.active::before { left:8px; right:8px; top:auto; bottom:-4px; width:auto; height:2px; border-radius:2px; }

    /* компактный контент */
    .main { padding:10px 12px 16px; overscroll-behavior:contain; -webkit-tap-highlight-color:transparent; }
    .sec h3 { font-size:14px; margin:0 0 10px; }
    .group { padding:10px 10px 2px; border-radius:10px; margin-bottom:10px; }
    .group-title { font-size:10px; margin:0 0 4px; }
    .fld { gap:4px; margin-bottom:10px; font-size:10.5px; }
    .fld > span { white-space:normal; }
    .fld input, .fld select { height:36px; font-size:12.5px; padding:0 10px; }
    .fld select { background-position:calc(100% - 15px) 15px, calc(100% - 10px) 15px; }
    .fld textarea { min-height:110px; padding:8px 10px; font-size:11.5px; line-height:1.5; }
    .row { gap:8px; }
    .btn { height:36px; padding:0 12px; font-size:12px; border-radius:8px; }
    .seg { padding:3px; border-radius:9px; }
    .seg .btn { height:30px; font-size:11.5px; }
    .toggle-row { flex-wrap:wrap; gap:8px; margin-bottom:10px; }
    .toggle-row .btn { flex:1 1 calc(50% - 4px); min-width:0; }
    .status { padding:8px 10px; font-size:11.5px; }
    .hint { font-size:10.5px; margin-top:8px; }
    .color-grid { gap:8px; margin-bottom:6px; }
    .color-item { height:38px; }
    #lock-box { margin-top:5vh; max-width:none; }
    #savebar { padding:10px 12px; }
    #bar-close, #bar-save { height:36px; padding:0 14px; font-size:12px; }
    #toast { bottom:18px; font-size:12px; max-width:92vw; }

    /* аккаунты компактнее */
    .acct-elos { gap:6px; margin-top:10px; }
    .acct-elo { padding:7px 8px; border-radius:9px; }
    .acct-elo b { font-size:9px; }
    .acct-elo i { font-size:14px; }
    .acct-ava { width:44px; height:44px; flex-basis:44px; font-size:16px; }
    .acct-ava.sm { width:34px; height:34px; flex-basis:34px; font-size:13px; }
    .acct-name { font-size:13px; }
    .acct-modal { padding:14px; border-radius:12px; }
  }
  `;
  const st = document.createElement('style');
  st.id = 'mongol-mobile';
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
})();

/* ---------- UI v2: тема-аккаунты, гейт Free, версии движка ---------- */
(function () {
  if (document.getElementById('mongol-ui2')) return;
  const css = `
  #sec-api .fld:has(#api-url),
  #sec-api .fld:has(#api-key),
  #sec-api .fld:has(#api-model),
  #sec-api .fld:has(#prompt),
  #sec-api .group:has(#prompt),
  #api-status { display:none !important; }

  #sec-accounts { position:relative; --ac:var(--panel-2); --al:var(--border); --ab:var(--accent); --abd:var(--border-2); color:var(--text); }
  .acct-hero, .acct-card { background:var(--ac); border-color:var(--al); }
  .acct-hero:after { background:radial-gradient(120% 90% at 100% 0, var(--hover), transparent 60%); }
  .acct-ava { background:linear-gradient(135deg, var(--panel-2), var(--input)); border-color:var(--border); color:var(--accent); }
  .acct-badge { color:var(--accent); background:var(--hover); border-color:var(--abd); }
  .acct-sub { color:var(--muted); }
  .acct-elo { background:var(--input); border-color:var(--al); }
  .acct-elo b { color:var(--muted); }
  .acct-elo i { color:var(--text); }
  .acct-elo i.na { color:var(--muted); }
  .acct-elo i.skel { color:transparent; background:linear-gradient(90deg, var(--input) 25%, var(--border) 37%, var(--input) 63%); }
  .acct-count { color:var(--accent); background:var(--hover); border-color:var(--abd); }
  .acct-btn { border-color:var(--border); background:var(--input); color:var(--text); }
  .acct-btn:hover { border-color:var(--border-2); background:var(--panel-2); }
  .acct-btn.pri { background:var(--accent); border-color:var(--accent); color:var(--bg); }
  .acct-btn.del { color:var(--muted); }
  .acct-btn.del:hover { color:var(--bad); border-color:var(--bad); }
  .acct-add { border:1px dashed var(--border-2); background:var(--input); color:var(--accent); }
  .acct-add:hover { border-color:var(--accent); background:var(--panel-2); }
  .acct-empty { border-color:var(--border); color:var(--muted); }
  .acct-err { color:var(--bad); }
  .acct-load { color:var(--muted); }
  .acct-load:before { border-color:var(--border); border-top-color:var(--accent); }
  #acct-modal { background:rgba(0,0,0,.55); }
  .acct-modal { background:var(--panel); border-color:var(--border); color:var(--text); }
  .acct-modal-head button { color:var(--muted); }
  .acct-modal .fld { color:var(--muted); }
  .acct-modal .fld input { background:var(--input); border-color:var(--border); color:var(--text); }
  .acct-note { color:var(--muted); }

  #acct-gate { position:absolute; inset:0; z-index:6; display:flex; align-items:center; justify-content:center; padding:12px;
    background:rgba(127,127,127,.08); backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px); border-radius:12px; }
  #acct-gate .gate-card { max-width:340px; width:100%; text-align:center; border:1px solid var(--border);
    background:var(--panel-2); border-radius:14px; padding:18px 16px; box-shadow:0 18px 50px rgba(0,0,0,.45); }
  #acct-gate .gate-title { font-size:11px; font-weight:800; letter-spacing:.14em; text-transform:uppercase; color:var(--muted); margin-bottom:10px; }
  #acct-gate .gate-text { font-size:12.5px; line-height:1.55; color:var(--text); margin-bottom:14px; }
  #acct-gate .gate-cta { display:inline-block; font-size:14px; font-weight:800; color:var(--accent);
    border:1px solid var(--accent); border-radius:999px; padding:8px 18px; margin-bottom:8px; }
  #acct-gate .gate-sub { font-size:11px; color:var(--muted); }
  `;
  const st = document.createElement('style');
  st.id = 'mongol-ui2';
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
})();

/* ---------- UI v3: плавающее окно, свои селекты, тест движка ---------- */
(function () {
  if (window.__mcUi3) return;
  window.__mcUi3 = true;

  try {
    const raw = localStorage.getItem('mongolclient_ui_v4');
    if (raw) { const p = JSON.parse(raw); if (p && p.win) { delete p.win; localStorage.setItem('mongolclient_ui_v4', JSON.stringify(p)); } }
  } catch (e) {}

  const css = `
  #win, .w-head, .sidebar, .main, #savebar { background: var(--panel) !important; }
  @media (max-width: 680px) {
    #win {
      width: min(94vw, 520px); height: min(76vh, 560px); height: min(76dvh, 560px);
      left: 50%; top: 50%; transform: translate(-50%, -50%);
      border-radius: 14px; border: 1px solid var(--border);
    }
    .hint { display: none !important; }
  }
  .mc-sel { position: relative; }
  .mc-sel-btn { display:flex; align-items:center; justify-content:space-between; gap:8px; width:100%; height:36px;
    padding:0 10px; background:var(--input); border:1px solid var(--border); border-radius:9px; color:var(--text);
    font-size:12.5px; font-weight:500; cursor:pointer; text-align:left; }
  .mc-sel-btn:hover { border-color: var(--border-2); }
  .mc-sel-label { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .mc-sel-arrow { width:7px; height:7px; flex:0 0 7px; border-right:2px solid var(--muted); border-bottom:2px solid var(--muted); transform: rotate(45deg) translateY(-2px); }
  .mc-sel-list { position:absolute; left:0; right:0; top:calc(100% + 4px); z-index:40; background:var(--panel-2);
    border:1px solid var(--border-2); border-radius:10px; box-shadow:0 12px 30px rgba(0,0,0,.55);
    max-height:220px; overflow-y:auto; padding:4px; display:flex; flex-direction:column; gap:2px; }
  .mc-sel-list[hidden] { display:none !important; }
  .mc-sel-item { width:100%; text-align:left; background:transparent; border:1px solid transparent; color:var(--text);
    font-size:12.5px; padding:9px 10px; border-radius:8px; cursor:pointer; }
  .mc-sel-item:hover { background: var(--hover); }
  .mc-sel-item.on { background: var(--panel); border-color: var(--accent); color: var(--accent); font-weight:700; }
  #mc-test-group .status { margin-top: 8px; }
  `;
  const st = document.createElement('style');
  st.id = 'mongol-ui3';
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  function closeLists() {
    document.querySelectorAll('.mc-sel-list').forEach(l => { l.hidden = true; });
  }
  document.addEventListener('click', closeLists);

  function enhance(sel) {
    if (sel.dataset.mcEnhanced) return;
    sel.dataset.mcEnhanced = '1';
    const wrap = document.createElement('div');
    wrap.className = 'mc-sel';
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'mc-sel-btn';
    const lab = document.createElement('span'); lab.className = 'mc-sel-label';
    const arr = document.createElement('i'); arr.className = 'mc-sel-arrow';
    btn.append(lab, arr);
    const list = document.createElement('div'); list.className = 'mc-sel-list'; list.hidden = true;
    const sync = () => { const o = sel.options[sel.selectedIndex]; lab.textContent = o ? o.textContent : ''; };
    const rebuild = () => {
      list.innerHTML = '';
      Array.from(sel.options).forEach((o, i) => {
        const it = document.createElement('button');
        it.type = 'button';
        it.className = 'mc-sel-item' + (i === sel.selectedIndex ? ' on' : '');
        it.textContent = o.textContent + (o.disabled ? '  ·  PRO' : '');
        if (o.disabled) it.className += ' locked';
        it.onclick = (ev) => { if (o.disabled) { ev.stopPropagation(); return; }
          ev.stopPropagation();
          sel.selectedIndex = i;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          sync(); list.hidden = true;
        };
        list.appendChild(it);
      });
      sync();
    };
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const willOpen = list.hidden;
      closeLists();
      if (willOpen) rebuild();
      list.hidden = !willOpen;
    };
    sel.style.display = 'none';
    sel.parentNode.insertBefore(wrap, sel);
    wrap.append(btn, list);
    sel.addEventListener('change', sync);
    new MutationObserver(() => { rebuild(); }).observe(sel, { childList: true, subtree: true, characterData: true });
    sel.__mcRebuild = rebuild;
    rebuild();
  }

  function addTestGroup() {
    if (document.getElementById('mc-test-group')) return;
    const sec = document.getElementById('sec-api');
    if (!sec) return;
    const g = document.createElement('div');
    g.className = 'group';
    g.id = 'mc-test-group';
    g.innerHTML = '<div class="group-title">Проверка движка</div>' +
      '<div class="row" style="margin-bottom:10px"><button id="mc-btn-test" class="btn primary" type="button">Проверить движок</button></div>' +
      '<div id="mc-test-status" class="status">Выбери версию и нажми «Проверить движок»</div>';
    const first = sec.querySelector('.group');
    if (first && first.nextSibling) sec.insertBefore(g, first.nextSibling); else sec.appendChild(g);
    const btn = g.querySelector('#mc-btn-test');
    btn.onclick = () => {
      const sel = document.getElementById('engine');
      const out = document.getElementById('mc-test-status');
      const name = sel && sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent : 'engine';
      out.className = 'status';
      out.textContent = 'Тест: ' + name + ' … (загрузка и запуск, до 45 сек)';
      try { if (window.__mc && window.__mc.commitDraft) window.__mc.commitDraft(); } catch (e) {}
      try { if (window.__mc && window.__mc.testAPI) window.__mc.testAPI(); } catch (e) { out.textContent = 'ошибка запуска: ' + e; out.className = 'status err'; return; }
      const t0 = Date.now();
      const iv = setInterval(() => {
        const src = document.getElementById('api-status');
        if (!src) { clearInterval(iv); return; }
        const cls = String(src.className || '');
        const txt = String(src.textContent || '');
        if (txt) {
          out.textContent = name + ' → ' + txt;
          out.className = 'status' + (cls.indexOf('ok') >= 0 ? ' ok' : (cls.indexOf('err') >= 0 ? ' err' : ''));
        }
        if (cls.indexOf('ok') >= 0 || cls.indexOf('err') >= 0 || Date.now() - t0 > 70000) clearInterval(iv);
      }, 250);
    };
  }

  function tick() {
    const root = document.getElementById('noir-root');
    if (!root) return;
    root.querySelectorAll('select').forEach(enhance);
    addTestGroup();
  }
  setInterval(tick, 900);
  tick();
})();

/* ---------- UI v4: Free/Pro ограничения режимов ---------- */
(function () {
  if (window.__mcUi4) return;
  window.__mcUi4 = true;
  const st = document.createElement('style');
  st.id = 'mongol-ui4';
  st.textContent = '.mc-sel-item.locked{opacity:.45;cursor:not-allowed}.mc-sel-item.locked:hover{background:transparent}';
  (document.head || document.documentElement).appendChild(st);
  function isPro() {
    try {
      const k = String(localStorage.getItem('mongolclient_license') || '').trim().toUpperCase();
      return !!(window.__mcProKeys && window.__mcProKeys.has(k));
    } catch (e) { return false; }
  }
  function refreshPlan() {
    const sel = document.getElementById('mode');
    if (!sel) return;
    const pro = isPro();
    let changed = false, blocked = false;
    Array.from(sel.options).forEach(o => {
      const lock = (o.value === 'm2400' || o.value === 'm2800' || o.value === 'm3200');
      const want = lock && !pro;
      if (o.disabled !== want) { o.disabled = want; changed = true; }
      if (want && o.selected) blocked = true;
    });
    if (blocked) {
      const s2 = Array.from(sel.options).find(o => o.value === 'strong');
      if (s2) { sel.value = 'strong'; sel.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
    }
    if (changed && typeof sel.__mcRebuild === 'function') sel.__mcRebuild();
  }
  setInterval(refreshPlan, 1000);
  refreshPlan();
})();

/* ---------- UI v5: стили ползунка и мелочи ---------- */
(function () {
  if (document.getElementById('mongol-ui5')) return;
  const st = document.createElement('style');
  st.id = 'mongol-ui5';
  st.textContent = '#board-radius{height:28px;padding:0;accent-color:var(--accent)} #board-radius-val{color:var(--accent);font-weight:700}';
  (document.head || document.documentElement).appendChild(st);
})();

/* ---------- UI v5: стили ползунка и мелочи ---------- */
(function () {
  if (document.getElementById('mongol-ui5')) return;
  const st = document.createElement('style');
  st.id = 'mongol-ui5';
  st.textContent = '#board-radius{height:28px;padding:0;accent-color:var(--accent)} #board-radius-val{color:var(--accent);font-weight:700}';
  (document.head || document.documentElement).appendChild(st);
})();

/* ---------- UI v6: диагностика доски ---------- */
(function () {
  if (window.__mcUi6) return;
  window.__mcUi6 = true;
  function tick() {
    const sec = null; // diag removed
    if (!sec || document.getElementById('mc-diag-btn')) return;
    const g = document.createElement('div');
    g.className = 'group';
    g.innerHTML = '<div class="group-title">Диагностика</div>' +
      '<div class="row" style="margin-bottom:10px"><button id="mc-diag-btn" class="btn" type="button">Диагностика доски</button></div>' +
      '<pre id="mc-diag-out" style="white-space:pre-wrap;word-break:break-word;font-size:10px;color:var(--muted);margin:0 0 10px"></pre>';
    sec.appendChild(g);
    const btn = g.querySelector('#mc-diag-btn');
    btn.onclick = () => {
      const out = g.querySelector('#mc-diag-out');
      const L = [];
      try {
        const cands = Array.from(document.querySelectorAll('wc-chess-board, chess-board, #board-single, #board-play-computer, .board'));
        L.push('cands=' + cands.length);
        cands.slice(0, 4).forEach((c, i) => {
          const r = c.getBoundingClientRect();
          L.push(i + ': ' + c.tagName.toLowerCase() + ' cls=' + String(c.className || '').slice(0, 40) + ' shadow=' + (c.shadowRoot ? 'open' : 'null') + ' sq=' + c.querySelectorAll('[data-square],[class*="square-"]').length + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
        });
        const all = Array.from(document.querySelectorAll('[data-square], [class*="square-"]'));
        L.push('allsq=' + all.length);
        all.slice(0, 6).forEach(e => {
          const cs = getComputedStyle(e);
          L.push('· ' + String(e.className || '').slice(0, 56) + ' [' + (e.getAttribute('data-square') || '') + '] bg=' + cs.backgroundColor + ' img=' + String(cs.backgroundImage).slice(0, 36));
        });
        const root = cands[0];
        if (root) { const rc = getComputedStyle(root); L.push('rootbg=' + rc.backgroundColor + ' img=' + String(rc.backgroundImage).slice(0, 60)); }
      } catch (e) { L.push('ERR ' + e); }
      out.textContent = L.join('\n');
    };
  }
  setInterval(tick, 800);
  tick();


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
})();

/* ---------- UI v10: версия в настройках ---------- */
(function () {
  if (window.__mcUi10) return;
  window.__mcUi10 = true;
  const MC_VER = '1.1';
  const st = document.createElement('style');
  st.id = 'mongol-ui10';
  st.textContent = '#mc-version{margin:16px 0 10px;text-align:center;color:var(--muted);font-size:11px;opacity:.85;user-select:none}';
  (document.head || document.documentElement).appendChild(st);
  function tick() {
    const sec = document.getElementById('sec-settings');
    if (!sec || document.getElementById('mc-version')) return;
    const d = document.createElement('div');
    d.id = 'mc-version';
    const lang = (document.getElementById('lang') || {}).value || 'ru';
    d.textContent = (lang === 'en' ? 'Current version – v' : 'Текущая версия – v') + MC_VER;
    sec.appendChild(d);
  }
  setInterval(tick, 900);
  tick();
})();

/* ---------- UI v11: закрытие по тапу на иконку ---------- */
(function () {
  if (window.__mcUi11) return;
  window.__mcUi11 = true;
  function hookLaunch() {
    const l = document.getElementById('launcher');
    const w = document.getElementById('win');
    if (!l || !w || l.__mcHook) return;
    l.__mcHook = true;
    const prev = l.onclick;
    l.onclick = function (ev) {
      if (!w.hidden) {
        try {
          const lr = l.getBoundingClientRect(), wr = w.getBoundingClientRect();
          const dx = (lr.left + lr.width / 2) - (wr.left + wr.width / 2);
          const dy = (lr.top + lr.height / 2) - (wr.top + wr.height / 2);
          const a = w.animate([
            { transform: 'none', opacity: 1 },
            { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(0.05)', opacity: 0.2 }
          ], { duration: 200, easing: 'cubic-bezier(.4,0,.8,.4)', composite: 'add' });
          a.onfinish = () => { w.hidden = true; };
          setTimeout(() => { try { if (!w.hidden) w.hidden = true; } catch (e) {} }, 400);
          return;
        } catch (e) { if (prev) return prev.call(l, ev); w.hidden = true; return; }
      }
      if (prev) return prev.call(l, ev);
    };
  }
  setInterval(hookLaunch, 700);
  hookLaunch();
})();
