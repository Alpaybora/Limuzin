// Çeviri birleştirici: /home/claude/ceviri/<dil>.json (index -> metin) dosyalarını game/lang/<dil>.js içine işler.
// Anahtarlar /tmp/core.json sırasındadır; var olan çeviriler korunur, yeni gelenler eklenir.
const fs = require('fs'), root = '/home/claude/tt';
const keys = JSON.parse(fs.readFileSync('/tmp/core.json', 'utf8'));
const load = f => { let d = {}; try { new Function('addLang', fs.readFileSync(f, 'utf8'))((c, x) => { d = x; }); } catch (e) {} return d; };
const diller = process.argv.slice(2);
for (const L of diller) {
  const yeni = JSON.parse(fs.readFileSync('/home/claude/ceviri/' + L + '.json', 'utf8'));
  const p = root + '/game/lang/' + L + '.js', cur = load(p);
  let n = 0, hata = [];
  Object.keys(yeni).forEach(i => {
    const k = keys[+i], v = yeni[i];
    if (k === undefined) { hata.push('sıra yok: ' + i); return; }
    const ph = s => (String(s).match(/\{\d\}/g) || []).sort().join(',');
    if (ph(k) !== ph(v)) { hata.push('yer tutucu farkı [' + i + '] ' + k.slice(0, 40)); return; }
    cur[k] = v; n++;
  });
  const out = 'addLang("' + L + '", {\n' + Object.keys(cur).map(k => ' ' + JSON.stringify(k) + ': ' + JSON.stringify(cur[k])).join(',\n') + '\n});\n';
  fs.writeFileSync(p, out);
  console.log(L, 'eklendi', n, '· toplam', Object.keys(cur).length, hata.length ? '· SORUN: ' + hata.join(' | ') : '');
}
