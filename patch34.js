const fs = require('fs');
const F = 'app/src/main/assets/mongol.user.js';
let s = fs.readFileSync(F, 'utf8');
const miss = [], done = [];
function rep(a, b, tag, opt) {
  if (s.includes(b)) { done.push(tag + '(уже)'); return; }
  if (s.includes(a)) { s = s.split(a).join(b); done.push(tag); }
  else if (opt) done.push(tag + '(пропущен)');
  else miss.push(tag);
}
if (s.includes("if (!w.hidden) {\n      if (w.animate) {")) done.push('toggleWin(уже)');
else {
  const re = /  function toggleWin\(\) \{[\s\S]*?\n  \}/;
  if (re.test(s)) { s = s.replace(re, `  function toggleWin() {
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
  }`); done.push('toggleWin'); } else miss.push('toggleWin');
}
rep("} catch (e) { w.hidden = true; return; }", "} catch (e) { if (prev) return prev.call(l, ev); w.hidden = true; return; }", 'ui11', true);
rep("    return await new Promise((resolve, reject) => {",
    "    return await new Promise((resolve, reject) => {\n      try { w.postMessage('stop'); } catch (e) {}", 'stop', true);
const mW = s.match(/\n(\s*)const w = new \(WIN\.Worker \|\| Worker\)\(url\);/);
if (mW) {
  const i = mW[1];
  s = s.replace(mW[0], mW[0] + i + "try {\n" + i + "  window.__sfMsgCount = 0;\n" + i + "  window.__sfLastMsg = '';\n" + i + "  w.addEventListener('message', (evm) => { window.__sfMsgCount++; const dm = (typeof evm.data === 'string') ? evm.data : ''; if (dm) window.__sfLastMsg = dm.slice(0, 140); });\n" + i + "} catch (e) {}");
  done.push('counter');
} else miss.push('counter');
rep("        if (!arr.length) { reject(new Error('нет ходов · fen=' + String(fen).slice(0, 70))); return; }",
    "        if (!arr.length) { reject(new Error('нет ходов · msg=' + (window.__sfMsgCount || 0) + ' · last=' + String(window.__sfLastMsg || '') + ' · fen=' + String(fen).slice(0, 50))); return; }", 'diag', true);
rep("      m1600: { elo: 1600, skill: 9, depth: 8 },", "      m1600: { elo: 1600, skill: 9, depth: 8, movetime: 900 },", 'mt1600');
rep("      m2000: { elo: 2000, skill: 12, depth: 9, searchMs: 30000 },", "      m2000: { elo: 2000, skill: 12, depth: 9, searchMs: 30000, movetime: 1300 },", 'mt2000');
rep("      m2400: { elo: 2400, skill: 15, depth: 10, searchMs: 40000 },", "      m2400: { elo: 2400, skill: 15, depth: 10, searchMs: 40000, movetime: 2000 },", 'mt2400');
rep("      m2800: { elo: 2800, skill: 18, depth: 12, searchMs: 45000 },", "      m2800: { elo: 2800, skill: 18, depth: 12, searchMs: 45000, movetime: 2800 },", 'mt2800');
rep("      m3200: { elo: 0, skill: 20, depth: 13, searchMs: 45000, full: true },", "      m3200: { elo: 0, skill: 20, depth: 13, searchMs: 45000, movetime: 4000, full: true },", 'mt3200');
rep("      master: { elo: 2400, skill: 15, depth: 10, searchMs: 40000 },", "      master: { elo: 2400, skill: 15, depth: 10, searchMs: 40000, movetime: 2000 },", 'mtm');
rep("      grandmaster: { elo: 2800, skill: 18, depth: 12, searchMs: 45000 }", "      grandmaster: { elo: 2800, skill: 18, depth: 12, searchMs: 45000, movetime: 2800 }", 'mtg');
let goDone = false;
for (const va of ["w.postMessage('go depth ' + depth);", "w.postMessage('go depth '+depth);"]) {
  if (s.includes(va)) { s = s.split(va).join("w.postMessage((MODE_PARAMS[CONFIG.mode] && MODE_PARAMS[CONFIG.mode].movetime) ? ('go movetime ' + MODE_PARAMS[CONFIG.mode].movetime) : ('go depth ' + depth));"); goDone = true; break; }
}
if (goDone) done.push('go-movetime'); else { const g = s.match(/postMessage\('go[^;]*;/); console.log('GO LINE: ' + (g ? g[0] : 'нет')); miss.push('go'); }
if (miss.length) { console.error('NOT FOUND:\n' + miss.join('\n')); process.exit(1); }
fs.writeFileSync(F, s);
console.log('patch34 OK: ' + done.join(' | '));
