// Çekirdek çevirileri dil dosyalarından geri alır (yalnız Türkçe ve İngilizce kalsın). Çeviriler /home/claude/ceviri altında durur.
const fs = require('fs'), root = '/home/claude/tt';
const keys = new Set(JSON.parse(fs.readFileSync('/tmp/core.json', 'utf8')));
for (const L of process.argv.slice(2)) {
  const p = root + '/game/lang/' + L + '.js';
  let d = {}; new Function('addLang', fs.readFileSync(p, 'utf8'))((c, x) => { d = x; });
  const kal = {}; Object.keys(d).forEach(k => { if (!keys.has(k)) kal[k] = d[k]; });
  fs.writeFileSync(p, 'addLang("' + L + '", {\n' + Object.keys(kal).map(k => ' ' + JSON.stringify(k) + ': ' + JSON.stringify(kal[k])).join(',\n') + '\n});\n');
  console.log(L, 'kalan anahtar', Object.keys(kal).length);
}
