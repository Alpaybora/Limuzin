# Limuzin Tavla · yayına hazırlık listesi

Tarih: 13 Aralık 2026 · Sürüm 1.0.0 (yapı 1) · Depo `Alpaybora/Limuzin` · Çekirdek 20

**Durum:** kod tarafı mağaza ayarında; ortak yayın denetimi (`npm run yayin`) temiz, tek bekleyen madde AdMob kimlikleri. Mağaza hesabı, imza, cihaz denemesi ve oyuncu denemeleri sahipte bekliyor; bunlar bitmeden uygulama incelemeye gönderilmez. Mağaza metinleri ve formlar: `docs/MAGAZA.md`. Ürünler: `docs/urunler.csv` (117 ürün).

## 1. Yol haritasındaki kapılar (dürüst durum)

| Kapı | Ölçü | Durum |
|---|---|---|
| Aşama 2 | Bütün testler geçer | Tamam (`npm test`: kural motoru + çeviri) |
| Aşama 3 | Kullanıcı en az 5 oyun oynar; kural hatası yok | **Kapandı** (kullanıcı, 19 Aralık 2026: "tamamlandı, sorun yok") |
| Aşama 4 | 3 yeni oyuncudan 3'ü eğitimi yardımsız bitirir | **Kapandı** (kullanıcı, 19 Aralık 2026: "tamamlandı, sorun yok") |
| Aşama 5 | Gerçek telefon ve tablette deneme, açık kritik hata yok | **Kapandı** (kullanıcı, 19 Aralık 2026: "tamamlandı, sorun yok") |
| Aşama 6 | Yayın listesi tam; inceleme onayı | Aşağıdaki liste |

## 2. Yayın listesi

| Madde | Durum |
|---|---|
| Mağaza ayarı: `DEV_TOOLS`, `DENEME_ALIM`, `TUM_ESYA`, `SINIRSIZ_INCI`, `STORE.test` kapalı | Tamam (`npm run yayin`) |
| Ürün kimlikleri `com.alpaybora.limuzin.<ad>` | Tamam (117 ürün; "Reklamsız oyun" listede, reklam çalışmadan görünmez) |
| Reklam kuşağı (12 Aralık 2026 kararı) | Kod hazır; **AdMob kimlikleri bekliyor** (`disiplin/REKLAM.md`, `node tools/reklam-kur.js`) |
| Mağaza metinleri TR + EN (ad: "Limuzin Tavla" / "Limuzin Tavla: Backgammon") | Tamam (`docs/MAGAZA.md`, uzunluklar denetimde) |
| Gizlilik adresi config.js ve mağaza metninde aynı | Tamam; sayfanın herkese açık paylaşıldığı sahipçe doğrulanmalı |
| Hak sahipliği (5.2.1); künye Alpaybora | Tamam (`TELIF.md`; açılışta "Geliştirici Alpaybora") |
| Ödüller Apple 3.2.2(vi) ile uyumlu | Tamam (çekirdek: başka uygulama karşılığı ödül kapalı) |
| Satın alma doğrulaması ve oyuncu sohbeti (çekirdek 17) | Kod hazır; `SERVER` boş kaldıkça kapalı (sunucu kurulumu: çekirdek `sunucu/KURULUM.md`) |
| Mikrofon açıklaması (iOS) ve izni (Android), sesli görüşme için | Tamam (çekirdek 20 denetliyor; mikrofon yalnız görüşmede istenir, ses kaydedilmez) |
| Kardeş oyunlar kataloğu | Yayın günü çekirdekte `gizli` kaldırılır |
| Android API 36, iOS en düşük 15.0, sürüm 1.0.0 (1) | Tamam |
| Simge, ekran görüntüleri, iPad görüntüleri, Play öne çıkan görseli | Sahipte doğrulanmalı (`magaza-gorselleri/`) |

## 3. Sahibin yapacakları (sırayla)

Anahtar, parola ve .p8 dosyası sohbete girmez; yalnız GitHub gizlisine yapıştırılır.

1. **Oyna:** en az 5 oyun; kural ve his üzerine karar.
2. **Üç yeni oyuncu:** eğitimi yardımsız bitirebiliyorlar mı.
3. **AdMob:** iOS ve Android uygulamalarını, kuşak ve ödüllü birimleri aç; `node tools/reklam-kur.js ...` (`disiplin/REKLAM.md`). Yayıncı: **pub-8301625235583389** (Alpay Bora Altıntaş hesabı); araç başka yayıncının kimliğini kabul etmez.
4. **Gizlilik sayfası:** destek e-postası yazılı ve sayfa herkese açık.
5. **Uygulama kayıtları:** App Store Connect ve Play Console, paket `com.alpaybora.limuzin`, SKU `limuzin`, birincil dil Türkçe.
6. **Uygulama içi ürünler:** `docs/urunler.csv`; üç Kulüp üyeliği tek abonelik grubunda.
7. **İmza gizlileri:** iOS `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`; Android `GB_KEYSTORE_BASE64`, `GB_KEYSTORE_PASSWORD`, `GB_KEY_ALIAS`, `GB_KEY_PASSWORD` (oyunun kendi yükleme anahtarı).
8. **Derleme:** iletisinde `[derle]` olan gönderim ya da Actions → Run workflow.
9. **Gerçek cihaz ve TestFlight / kapalı test:** satın alma (deneme hesabı), geri yükleme, reklam kuşağı ve rıza ekranı, eğitim, dikey ve yatay. Yeni kişisel Play hesabında 12 kişi, 14 gün kapalı test koşulu.
10. **Formlar ve gönderim:** `docs/MAGAZA.md`; incelemeye gönder.
- **14 Aralık 2026 · Ağız (çekirdek 31, `kit/agiz.js`):** çarşıda Sesler → Ağız: Kibar (bedava), Arkadaş, Ev, Kahvehane, Sokak (40 inci). Olayı yaşayan taraf konuşur (kazanan laf atar, kıran takılır, çift atan övünür); maçın ağzını oyunu başlatan belirler (`G.agiz`), maç başında hatırlatılır; tek maçlık hediye türü olarak da çıkar. Yalnız Türkçe arayüzde. Çevrimiçi maçta odayı kuranın seçimi sunucu değişikliği ister.
- **15 Aralık 2026 · Android sesi ve 3B el:** Android uygulamasında sesli anlatım ve ağız sözleri telefonun kendi seslendirme motoruyla okunuyor (`@capacitor-community/text-to-speech` 8.0.2, `config.js` içinde `KIT_SPEAK` köprüsü; WebView'de `speechSynthesis` yoktu, Android'de sesler hiç çalmıyordu). Çekirdek 36: Ayarlar → Diğer ayarlar → "Zar atışı: Klasik / 3B el" (varsayılan Klasik). Sınamalar ve yayın denetimi temiz; gerçek cihazda derleme ile görülmeli.

## İlk sürümde açılacak ürünler (16 Aralık 2026)
App Store Connect ve Play Console'da ilk yayında yalnız `docs/urunler-ilk.csv`'deki 13 ürün açılır (tam sürüm, reklamsız, başlangıç paketi, Kulüp 1/6/12 ay, sezon bileti, kumbara, iki inci paketi, koleksiyon ve iki karışık paket). Fiyatlar örnektir; mağazada sahip belirler. Öteki ürünler oyunda kendiliğinden gizli kalır ve sonraki güncellemelerde açılır. Liste çekirdekten yeniden üretilir: `node ../alpaybora-cekirdek/araclar/urunler-ilk.js .`
Gizlilik sayfası (`config.js` `YASAL.gizlilik`) herkese açık paylaşılmalı ve destek e-postası yazılmalı; ikisi de yayından önce sahipte.

## Çevrimiçi maç (19 Aralık 2026)

Kod hazır: maçı sunucu yürütür (çekirdek `sunucu/mac.js`, kural dosyası bu oyunun `logic.js`'i), zar sunucudan gelir. Sunucu kurulana kadar kapalıdır (`oyun/config.js`: `SERVER` boş, `MAC: false`); sunucu adresi girilince `MAC: true` yapılır. Maç sohbeti ürünleri (`sohbet_bronz`, `sohbet_gumus`, `sohbet_altin`) `docs/urunler.csv`'de; çevrimiçi maç açılınca mağazada açılır. Sınama: çekirdekte `cd sunucu && npm test` (her oyunda bütün maçlar), `python3 araclar/cevrimici-sina.py <oyun>` (gerçek sunucu, iki tarayıcı).
