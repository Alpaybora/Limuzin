# Limuzin · tanıtım planı

12 Aralık 2026. Kullanıcının isteği: her oyunun ekran görüntüleri, giriş animasyonu ve tanıtım yazısı ötekilerden ayrı olsun; oyunlar "sadece tavla" değil zekâ, strateji, yönetim ve liderlik oyunu olarak anlatılsın; amaç oyuncuyu indirmeye ikna etmek.

## Kimlik: Arka kabin

Soğukkanlı karar: risk almak ya da almamak, baskı altında sakin kalmak. Oyuncuya "lüks bir kabinde büyük kararlar" denir.

Mağaza yazıları (TR + EN) bu açıyla yeniden yazıldı: `docs/MAGAZA.md`. Bilişsel fayda iddiası yok; yalnız oyunun gerçekten yaptırdığı kararlar anlatılır.

## Tanıtım görselleri

**Henüz yok.** Bu depoda ham ekran görüntüsü yok, bu yüzden öteki oyunlar gibi tanıtım karesi üretilemedi. Önce aşağıdaki çekim planıyla 3-4 kare çekilir (`magaza-gorselleri/`), sonra Ters Tavla'nın `tools/tanitim-gorsel.py` betiği bu oyunun "Arka kabin" temasına uyarlanır (gece mavisi, deri, şampanya altını; ad üstte, ince ve geniş aralıklı).

## Giriş animasyonu

3B sahne zaten oyuna özel. Sahnenin sonundaki ad kartı altı oyunda aynıydı (aynı yazı, aynı altın, aynı yer); artık bu oyunun kendi kartı var: Arka kabin: ad ekranın üstünde, şampanya renginde ince ve geniş aralıklı, iki ince çizgi arasında; harf aralığı kapanarak gelir. Kod: `oyun/game/game.css` sonundaki "Kimlik kartı" bölümü. Zamanlama değişmedi.

Gömülü tek yazı tipi Figtree'dir; kartlardaki öteki yazı tipleri iOS'ta sistemde bulunur, Android'de sistem yazısına düşer. Renk, yerleşim ve giriş hareketi her iki sistemde de oyuna özeldir. **Gerçek cihazda görülerek denenmedi** (bu ortamda tarayıcı yok).

## ChatGPT istemleri

### Google Play öne çıkan görseli

Kodla çizilmiş sürüm hazır (12 Aralık 2026): `magaza-gorselleri/tanitim/play/one-cikan_{tr,en}.png`, `python3 tools/one-cikan-gorsel.py`. Aşağıdaki istemle ChatGPT'den kahraman görsel gelirse onun yerine konabilir.

```
Dosya adı: limuzin_one_cikan_1024x500.png
Ölçü: 1024 × 500 px, saydamlık yok
Ne: Gece şehirde ilerleyen bir limuzinin arka kabini; deri koltukların arasındaki ceviz sehpada açık bir tavla tahtası, kehribar zarlar. Camdan şehir ışıkları bulanık akıyor, şampanya kadehi ışığı yakalıyor.
Stil: sinematik, gerçekçi ışık, sığ alan derinliği; sol üçte bir sade kalsın (ad yazısı kodla eklenecek).
Renkler: gece mavisi, siyah deri, ceviz, şampanya altını, kehribar.
Öteki Alpaybora tavlalarına benzemesin: bu oyunun kimliği "Arka kabin".
Yapılmayacak: yazı, logo, insan yüzü, el, gerçek marka, bayrak, devlet ya da din simgesi.
```

### Yeni ekran görüntüleri (çekim planı)

Kabindeki 3B sahne açıkken (kehribar zarlar görünür) çekilmeli. Anlar: açılış, oyun ortası zar atışı, eğitimin ilk adımı, maç sonu. iPhone 1290 × 2796 ve Play 1080 × 1920 için 3-4 kare yeter; sonra tanıtım betiği bu depoya da uyarlanır.

Çekim mağaza ayarlarıyla yapılır (kesede gerçek bakiye, eşyalar kilitli). Yeni kareler `magaza-gorselleri/` altına aynı adlarla konunca `python3 tools/tanitim-gorsel.py` tanıtım setini yeniden üretir.
