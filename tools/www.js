// Oyunun web dosyalarını www/ içine kopyalar (testler, araçlar ve kaynak görseller hariç).
const fs = require('fs'), path = require('path');
const SRC = process.env.GB_SRC || path.join(__dirname, '..', 'oyun'), DST = path.join(__dirname, '..', 'www');
const SKIP = new Set(['tools', 'tests', 'node_modules', '.git']);
// Dil kaynakları yayına girmez: hepsi kit/diller.js ve game/diller.js içinde (tavlalar/kur.py üretir).
const SKIP_YOL = new Set([path.join(SRC, 'kit', 'lang'), path.join(SRC, 'game', 'lang')]);
fs.rmSync(DST, { recursive: true, force: true });
(function kopya(a, b) {
  fs.mkdirSync(b, { recursive: true });
  for (const f of fs.readdirSync(a)) { if (SKIP.has(f) || f.startsWith('.')) continue; const s = path.join(a, f), d = path.join(b, f); if (SKIP_YOL.has(s)) continue; if (fs.statSync(s).isDirectory()) kopya(s, d); else fs.copyFileSync(s, d); }
})(SRC, DST);
console.log('www hazır:', DST);
