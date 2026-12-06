# Limuzin Tavla

Arka kabin ortamında, 3B lüks **klasik tavla**. Kırma, bardan giriş ve toplama klasik kurallarla; bütün pullarını ilk toplayan kazanır, rakip hiç pul toplayamadıysa mars (2 puan). Rakip: Şoför Bey.

Oyun Gulbaha şablonunun ortak çekirdeği (`oyun/kit/`) üstüne kurulmuştur; kurallar `oyun/game/logic.js` içinde, oyuna özgüdür.

- **Uygulama kimliği:** `com.alpaybora.limuzin`
- **Sürüm:** v1 (6 Aralık 2026; Ters Tavla deposundan türetildi)
- **Diller:** Türkçe ve İngilizce. Menü ve çarşı metinleri (ortak çekirdek) on beş dilde çevrilidir; oyunun kendi metinleri yayın güncellemesinde çevrilecektir (bkz. `tools/ceviri/OKU.md`).

## Klasörler

| Klasör | İçerik |
|---|---|
| `oyun/` | Oyunun kendisi (tek sayfalık web uygulaması). Tarayıcıda doğrudan çalışır. |
| `oyun/kit/` | Ortak çekirdek: ekonomi, çarşı, profil, VIP, 3B görüntüleyici, çeviri |
| `oyun/game/` | Limuzin Tavla'ya özgü: kurallar (`logic.js`), arayüz (`game.js`), görseller |
| `oyun/tools/` | Kural sınaması (`test.js`), seviye ölçümü (`sim.js`), çeviri denetimi (`i18n.js`) |
| `android/` | Capacitor 8 Android projesi |
| `tools/ceviri/` | İleride eklenecek dillerin hazır çevirileri ve araçları |
| `.github/workflows/android.yml` | Her gönderimde bulutta APK üretir |

## Tarayıcıda çalıştırma

```bash
cd oyun && python3 -m http.server 8765
# tarayıcıda: http://localhost:8765
```

## Sınamalar

```bash
cd oyun
node tools/test.js    # kural sınaması
node tools/i18n.js    # çeviri denetimi (EKSİK ve BOZUK sıfır olmalı)
node tools/sim.js 200 7   # 7. seviyede 200 maç benzetimi
```

## Android

Kurulum, imzalama ve mağazaya çıkarken yapılacaklar `KURULUM.md` içinde anlatılmıştır.

Bu depoya gönderim yapınca GitHub Actions kendiliğinden bir **deneme APK**'sı üretir: Actions > son çalışma > Artifacts > `limuzin-apk`. Yayın için AAB yalnız imza gizlileri (`GB_KEYSTORE_BASE64`, `GB_KEYSTORE_PASSWORD`, `GB_KEY_ALIAS`, `GB_KEY_PASSWORD`) tanımlıysa üretilir.

**Yükleme anahtarı depoda yoktur ve hiçbir zaman konmaz.** Anahtarı kendi bilgisayarında üretip Google Play'e öyle yüklemelisin; `.gitignore` `*.jks`, `*.keystore` ve `keystore.properties` dosyalarını dışarıda tutar.

## Mağazaya çıkmadan önce

`oyun/config.js` içinde:

- `DEV_TOOLS: false`
- `DENEME_ALIM: false` — yoksa satın almalar bedava çalışır
- `SINIRSIZ_INCI: false` — yoksa inci tükenmez

Ayrıntılar `KURULUM.md` dosyasındadır.
