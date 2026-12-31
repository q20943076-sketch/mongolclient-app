const fs = require('fs');
let p = fs.readFileSync('patch9.js', 'utf8');
const bad = "`    set('c-accent', d.custom.accent);`";
const good = "`set('c-accent', d.custom.accent);`";
if (!p.includes(bad)) { console.log('уже исправлен'); }
else { p = p.split(bad).join(good); fs.writeFileSync('patch9.js', p); console.log('anchor fixed'); }
