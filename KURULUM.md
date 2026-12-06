# Limuzin Tavla Android uygulaması

Paket kimliği: `com.alpaybora.limuzin` (Google Play'e ilk yüklemeden sonra değiştirilemez). Sürüm 1.0.0 (versionCode 1).
Oyunun web dosyaları `oyun/` klasöründe (yayındaki Limuzin Tavla v6 ile aynı; kaynak Gulbaha şablonu v67). `npm run sync` onları `www/` içine kopyalar ve Android projesine aktarır.

## En kolay yol: GitHub'da bulutta derleme (bilgisayara kurulum gerekmez)

1. GitHub'da boş bir depo aç (örneğin `Aparialtech/limuzin`), bu klasörü içine gönder.
2. Depoda **Actions** sekmesi > **Android** > en son çalışma. 8-12 dakika sonra **Artifacts** altında `limuzin-apk` çıkar.
3. Zip'i telefona indir, içindeki `app-debug.apk` dosyasına dokun, "bilinmeyen kaynaklardan yükleme" iznini ver, kur.

Google Play için imzalı AAB: depoda Settings > Secrets and variables > Actions içine dört gizli ekle: `GB_KEYSTORE_BASE64` (anahtar dosyasının base64 hali), `GB_KEYSTORE_PASSWORD`, `GB_KEY_ALIAS` (`limuzin`), `GB_KEY_PASSWORD`. Anahtarın nasıl üretileceği aşağıda ("Yükleme anahtarı"). Sonraki her çalışmada `limuzin-aab` da çıkar; Play Console'a bu yüklenir.

## Android Studio ile

1. Node.js 22 ve Android Studio kur.
2. Bu klasörde: `npm install` ve `npm run sync`.
3. Android Studio'da `android/` klasörünü aç, Gradle eşitlemesi bitince yeşil ▶ ile telefona kur (USB hata ayıklama açık olmalı) ya da Build > Build App Bundle(s) / APK(s).
4. İmzalı AAB için `android/keystore.properties` dosyası yaz (depoya koyma):
   ```
   storeFile=/tam/yol/limuzin-yukleme.jks
   storePassword=...
   keyAlias=limuzin
   keyPassword=...
   ```

## Bu derlemede ne var, ne yok

- Test sürümüdür: `config.js` içinde `DENEME_ALIM: true` (satın almalar deneme olarak bedava çalışır), `STORE: null` (gerçek ödeme ve reklam bağlı değil).
- Geliştirme dönemi: `SINIRSIZ_INCI: true`. İnci harcanınca azalmaz, kesede ∞ yazar. Kayda oyuncunun gerçek incisi yazılır ve kayıt işaretlenir; ayar kapatılınca bu ayarla oynanmış kayıt açılışta sıfırlanır.
- AdMob uygulama kimliği şimdilik Google'ın **test kimliği** (`AndroidManifest.xml`). Kendi AdMob hesabın açılınca değiştirilmeli.
- Eklentiler: geri tuşu (App), internet durumu (Network), titreşim (Haptics), ekran görüntüsünü kaydet/paylaş (Filesystem, Share), mağaza puan penceresi (In-App Review; yalnız Play'den kurulan uygulamada görünür), günlük hediye hatırlatması (Local Notifications), mağaza sayfası (Browser), açılış ekranı, durum çubuğu; ödeme (cordova-plugin-purchase) ve reklam (AdMob) yüklü ama `STORE` dolana kadar devre dışı.
- İzinler: internet, ağ durumu, bildirim (Android 13+ izin penceresi yalnız oyuncu hatırlatmaya "Evet" deyince çıkar), titreşim, açılışta bildirimi yeniden kurma.

## Mağazaya çıkmadan önce

`config.js`: `DENEME_ALIM: false`, `SINIRSIZ_INCI: false` (ikisi de `true` kalırsa her şey bedava alınır), `STORE` (ürün ve reklam kimlikleri), `LISTING`, `WEB`. `AndroidManifest.xml`: gerçek AdMob uygulama kimliği. `android/app/build.gradle`: her yeni yüklemede `versionCode` bir artar. Gizlilik politikası, veri güvenliği formu, içerik derecelendirmesi Play Console'da doldurulur.

## Yükleme anahtarı (bu projede anahtar YOK; her uygulamanın anahtarı ayrıdır)

Gulbaha'nın anahtarı bu uygulamada kullanılmaz. Yeni anahtarı kendi bilgisayarında üret, parolayı sen belirle, dosyayı ve parolayı depoya koyma:

```
keytool -genkeypair -v -keystore limuzin-yukleme.jks -alias limuzin -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 limuzin-yukleme.jks > limuzin-yukleme.b64     # GB_KEYSTORE_BASE64 gizlisine bunun içeriği yazılır
```

Anahtar dosyası ve parolası kaybolursa uygulama güncellenemez (Play Uygulama İmzalama açıksa Google'dan yükleme anahtarı sıfırlaması istenir). İkisini de güvenli bir yerde sakla.

## Gulbaha projesinden farklar

- Kimlik: `com.alpaybora.limuzin`, ad "Limuzin Tavla" (`capacitor.config.json`, `android/app/build.gradle`, `strings.xml`, Java paketi `com/alpaybora/limuzin`).
- Simgeler ve açılış ekranı Limuzin Tavla simgesinden (kum saati) yeniden üretildi; bildirim simgesi `ic_stat_limuzin` (beyaz kum saati).
- `oyun/` klasörü Limuzin Tavla v5. Eklentiler, izinler ve imza düzeni Gulbaha ile aynı.
- Bu proje bu ortamda derlenmedi (Android SDK ve Google'ın Maven adresleri kapalı). `npm ci` ve `npx cap sync android` burada çalıştırıldı; ilk gerçek derleme GitHub Actions ya da Android Studio'da yapılacak.

## iOS (App Store / TestFlight) — 28 Kasım 2026

- Proje `ios/` (Capacitor 8.6.2, Swift Package Manager; Gulbaha v91'in iOS projesinden). Paket kimliği **`com.alpaybora.limuzin`**, görünen ad "Limuzin Tavla", simge ve açılış görseli Limuzin Tavla simgesinden.
- Bulut derlemesi: `.github/workflows/ios.yml` (`runs-on: xcode-27`). Apple gizlileri yokken yalnız imzasız derleme denetimi yapar ve `ipa` dalına `Limuzin-imzasiz.ipa` koyar; gizliler tanımlıyken arşivler ve TestFlight'a yükler.
- Sahibin yapacakları:
  1. App Store Connect'te `com.alpaybora.limuzin` paket kimliğiyle App ID ve uygulama kaydı.
  2. Depo gizlileri (Settings > Secrets and variables > Actions): `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`. **.p8 dosyası sohbete ya da depoya hiçbir zaman konmaz**, yalnız GitHub gizlisine yapıştırılır.
  3. Gerçek AdMob iOS uygulama kimliği (`ios/App/App/Info.plist` → `GADApplicationIdentifier`; şu an Google'ın test kimliği).
- Ödeme: `cordova-plugin-purchase` iOS'ta da aynı `KIT_BILLING` köprüsüyle çalışır; App Store Connect'te ürünler `com.alpaybora.limuzin.<ürün>` kimlikleriyle açılmalı (liste `oyun/config.js` STORE bloğunda).
