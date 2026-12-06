# Çeviri paketi (ileride kullanılacak)

Kullanıcının kararı (22 Kasım 2026): **oyun bitene kadar yalnız Türkçe ve İngilizce tutulur; diller en son, yayın güncellemesinde eklenir. Bu kural bütün tavla oyunları için geçerlidir.**

Bu klasörde oyunun maç içi çekirdek metinlerinin (131 metin) yedi dildeki çevirisi hazır duruyor:

| Dosya | Dil |
|---|---|
| `ar.json` | Arapça |
| `de.json` | Almanca |
| `es.json` | İspanyolca |
| `fr.json` | Fransızca |
| `it.json` | İtalyanca |
| `pt.json` | Portekizce |
| `ru.json` | Rusça |

- `anahtarlar.json`: çevirilerin sırası (JSON'lardaki numaralar bu listeye karşılık gelir).
- `kur.js`: çevirileri `game/lang/<dil>.js` içine işler — `node tools/ceviri/kur.js de es`
- `geri.js`: işlenen çevirileri geri alır (yalnız Türkçe ve İngilizce kalsın) — `node tools/ceviri/geri.js de es`

İşlendikten sonra `node tools/i18n.js` çalıştırılır; EKSİK ve BOZUK sıfır olmalıdır.

Çevrilmeyi bekleyen: oyunun geri kalan ~790 metni (kurallar ekranı, dersler, anlatıcı sözleri, tahta ve avatar adları) ve sekiz dil daha (nl, pl, id, ja, ko, zh, hi, he). Menüler, çarşı ve ekonomi metinleri (kit) on beş dilde zaten çevrilidir.
