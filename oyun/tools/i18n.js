'use strict';
// YOTÉ · çeviri denetimi. Oyunun Türkçe kaynak metinlerini (game.js içindeki tx('…') çağrıları, logic.js içindeki ad ve açıklamalar) toplar;
// game/lang/en.js içinde eksik ya da kullanılmayan anahtarları ve bozuk yer tutucuları listeler. Kullanım: node tools/i18n.js [--keys]
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'game', 'game.js'), 'utf8'), keys = new Set();
const re = /tx\('((?:[^'\\]|\\.)*)'/g; let m;
while ((m = re.exec(src))) keys.add(m[1].replace(/\\n/g, '\n').replace(/\\'/g, "'"));
const re2 = /tx\("((?:[^"\\]|\\.)*)"/g; while ((m = re2.exec(src))) keys.add(JSON.parse('"' + m[1] + '"'));   // çift tırnaklı tx("…") (3B tahta kataloğu)
const R = require(path.join(root, 'game', 'logic.js'));
R.STAGES.forEach(s => { if (s) keys.add(s.name); }); R.LIGS.forEach(l => { if (l) { keys.add(l.name); keys.add(l.desc); } });
['Sen', 'Rakip', '1. Oyuncu', '2. Oyuncu'].forEach(k => keys.add(k));
if (process.argv[2] === '--keys') { console.log(JSON.stringify([...keys], null, 1)); process.exit(0); }
let bad = 0;
// Çekirdeğin ortak sözlüğünde bulunan anahtarlar (Sen, Usta gibi) oyunun sözlüğünde aranmaz.
// Oyunun sözlüğünde olup oyunun öteki dosyalarında (game/*.js: kurallar, vitrin, dönem, dersler) ya da ortak çekirdekte (kit/*.js) geçen metinler de kullanılıyor sayılır:
// adları çalışma anında tx() ile çevrilir; çekirdek sözlüğünde çevirisi olmayan çekirdek metinleri oyunun sözlüğünden çevrilir.
const disSrc = fs.readdirSync(path.join(root, 'game')).filter(f => f.endsWith('.js') && f !== 'diller.js').map(f => path.join(root, 'game', f)).concat([path.join(root, 'config.js')]).concat(fs.readdirSync(path.join(root, 'kit')).filter(f => f.endsWith('.js') && f !== 'diller.js').map(f => path.join(root, 'kit', f)))
  .filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n');
const disarida = k => disSrc.includes(k) || disSrc.includes(JSON.stringify(k).slice(1, -1)) || disSrc.includes(k.replace(/'/g, "\\'"));
const kitEn = (() => { let d = {}; new Function('addLang', fs.readFileSync(path.join(root, 'kit', 'lang', 'en.js'), 'utf8'))((c, x) => { Object.assign(d, x); }); return d; })();
for (const f of fs.readdirSync(path.join(root, 'game', 'lang'))) {
  const dict = {}; const addLang = (code, d) => { Object.assign(dict, d); };   // birden çok blok birleşir
  new Function('addLang', fs.readFileSync(path.join(root, 'game', 'lang', f), 'utf8'))(addLang);
  const full = f === 'en.js', miss = [...keys].filter(k => !(k in dict) && !(k in kitEn)), extra = Object.keys(dict).filter(k => !keys.has(k) && !disarida(k)), broken = [];
  for (const k in dict) { const a = (k.match(/\{\d\}/g) || []).sort().join(), b = (dict[k].match(/\{\d\}/g) || []).sort().join(); if (a !== b) broken.push(k); }
  if (full && miss.length) { bad++; console.log(f, 'EKSİK', miss.length); miss.forEach(k => console.log('   ', JSON.stringify(k))); }
  if (extra.length) { bad++; console.log(f, 'KULLANILMAYAN', extra.length); extra.forEach(k => console.log('   ', JSON.stringify(k))); }
  if (broken.length) { bad++; console.log(f, 'BOZUK YER TUTUCU', broken); }
  if (!full) console.log(f, 'çevrili', Object.keys(dict).length, '/', keys.size, '(kalanı İngilizceye düşer)');
}
console.log(bad ? 'Sorun var.' : 'Çeviri denetimi temiz: ' + keys.size + ' anahtar.');
