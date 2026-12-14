# Limuzin Tavla · App Store ve Google Play gönderim paketi (6 Aralık 2026; 12 Aralık 2026'da güncellendi)

Paket kimliği `com.alpaybora.limuzin` (Android ve iOS), sürüm 1.0 (yapı 1; Android 1.0.0, versionCode 1), iPhone ve iPad, en düşük iOS 15.0, Android API 24-36. Geliştirici: Alpay Bora Altıntaş.

Limuzin Tavla **klasik tavladır**: bütün pullarını ilk toplayan kazanır, rakip hiç pul toplayamadıysa mars (2 puan). Kum saati, joker ve katlama küpü bu oyunda kapalıdır (`oyun/game/logic.js`). 12 Aralık 2026'ya kadar bu dosyadaki mağaza metinleri yanlışlıkla Ters Tavla'yı anlatıyordu; aşağıdaki metinler klasik tavlaya göre yeniden yazıldı.

## 1. Gönderimden önce sende kalan işler

| # | İş | Nerede |
|---|---|---|
| 1 | Gizlilik ve destek sayfası **herkese açık** paylaşılmış olmalı (Ters Tavla ile aynı sayfa: `YASAL.gizlilik`) | claude.ai'deki "Alpaybora Gizlilik ve Destek" sayfası → Paylaş |
| 2 | App ID ve uygulama kaydı (`com.alpaybora.limuzin`, SKU `limuzin`, birincil dil Türkçe) | App Store Connect; Google Play Console (Bölüm 6) |
| 3 | Satmak istediğin uygulama içi ürünleri aç (kimlikler `oyun/config.js` STORE bloğunda). Açılmayan ürün oyunda kendiliğinden gizlenir (çekirdek 2). Üç Kulüp üyeliği tek abonelik grubunda | App Store Connect → Uygulama İçi Satın Almalar |
| 4 | Depo gizlileri: `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (.p8 yalnız GitHub gizlisine yapıştırılır) | GitHub → Limuzin → Settings → Secrets → Actions |
| 5 | Derleme: Actions → iOS → Run workflow (ya da iletisinde `[derle]` olan bir gönderim). Gizliler tanımlıysa TestFlight'a yüklenir | GitHub |
| 6 | TestFlight'ta bir tur oyna: satın alma (deneme hesabı), geri yükleme, eğitim, dikey ve yatay | iPhone ve iPad |
| 7 | Aşağıdaki metinleri, görselleri ve formları doldur, incelemeye gönder | App Store Connect |

## 2. Mağaza metinleri

### Türkçe
- **Ad (30):** Limuzin: Soğukkanlı Strateji
- **Alt başlık (30):** Soğukkanlı kararların tavlası
- **Tanıtım metni (170):** Büyük kararlar sessiz bir kabinde verilir. Bilgin hiçbir zaman tam değildir; yine de karar vermek zorundasın. Şoför Bey karşında: riski tart, doğru anda vur.
- **Kısa açıklama (Google Play, 80):** Klasik tavla, sessiz bir kabinde: eksik bilgiyle doğru kararı ver, riski tart.
- **Anahtar sözcükler (100):** strateji,zeka oyunu,karar,risk,tavla,klasik tavla,backgammon,mars,masa oyunu,çevrimdışı
- **Açıklama:**

> Zar şansı getirir. Kararı sen verirsin.
>
> Gerçek hayattaki kararlar gibi, tavlada da bilgin hiçbir zaman tam değildir. Sıradaki zarı bilemezsin; yine de şimdi karar vermek zorundasın. Klasik tavla, eksik bilgiyle doğru kararı verme sanatıdır: olasılığı tartarsın, riski yönetirsin, fırsat gelince tereddüt etmezsin.
>
> Limuzin Tavla, bildiğin klasik tavlayı lüks bir limuzinin 3B arka kabinine taşır. Okuma lambaları yanar, şehrin ışıkları camdan akar, karşında Şoför Bey oturur. Kurallar tanıdıktır: bütün pullarını ilk toplayan kazanır; rakibin hiç pul toplayamadan bitirirsen mars, 2 puan.
>
> KARARIN ÜÇ ANI
> • Kır ya da bekle: her saldırı açıkta bir pul bırakır.
> • Kapını kur: kapadığın her hane rakibin yolunu uzatır.
> • Yarışa geç: önde olduğunu gördüğün an oyunu sadeleştir.
>
> SOĞUKKANLILIK
> Kötü bir zar bir sonucu kötü yapar, kararı değil. Usta oyuncu sonuca değil, karara bakar: doğru hamleyi yaptıysa kaybettiği eli dert etmez, şanslı bir eli de kendi ustalığı sanmaz.
>
> KABİNDE NE VAR
> • Önce öğren: ilk açılışta kısa tanıtım ve adım adım dersler.
> • Dört lig: 3, 5, 7 ve 9 puanlık maçlar. Şoför Bey lig lig daha az hata yapar.
> • Aynı telefonda iki kişilik oyun.
> • İpucu ve geri alma.
> • 3B arka kabin; dünyanın dört bir yanından tahtalar, pullar, zarlar ve avatarlar.
> • Günlük hediye, görevler ve sezon yolu.
> • İnternet olmadan da oynanır. Hesap açmak gerekmez; ilerlemen cihazında saklanır.
>
> Kulüp üyeliği isteğe bağlı, otomatik yenilenen bir aboneliktir (1, 6 ya da 12 ay). Süre bitmeden en az 24 saat önce App Store hesap ayarlarından iptal edilmezse yenilenir.
> Gizlilik politikası: https://claude.ai/artifact/D7o2oc7aeFuL8MVkcgpsyW · Kullanım koşulları: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/

### English
- **Name (30):** Limuzin: Cool-Headed Strategy
- **Subtitle (30):** Cool heads win the game
- **Promotional text (170):** Big decisions are made in a quiet cabin. You never have full information, yet you must decide. The Chauffeur sits across from you: weigh the risk, strike on time.
- **Short description (Google Play, 80):** Classic backgammon in a quiet cabin: decide well on incomplete information.
- **Keywords (100):** strategy,brain game,decision,risk,backgammon,classic,gammon,board game,offline
- **Description:**

> The dice bring luck. You make the call.
>
> As with real-life decisions, your information in backgammon is never complete. You can't know the next roll, yet you have to decide now. Classic backgammon is the art of making the right call on incomplete information: you weigh the odds, manage the risk and don't hesitate when the chance comes.
>
> Limuzin Tavla brings the classic game you know into the 3D back cabin of a luxury limousine. Reading lights glow, city lights stream past the windows, and the Chauffeur sits across from you. The rules are familiar: the first to bear off all checkers wins; finish before your opponent bears off any for a gammon, 2 points.
>
> THREE MOMENTS OF DECISION
> • Hit or wait: every attack leaves a checker exposed.
> • Build your points: every point you close makes your rival's road longer.
> • Race: the moment you see you're ahead, keep it simple.
>
> A COOL HEAD
> A bad roll makes a bad outcome, not a bad decision. A master judges the decision, not the result: having made the right move, they don't mourn the lost game, and they never mistake a lucky one for skill.
>
> WHAT'S IN THE CABIN
> • Learn first: a short introduction and step-by-step lessons on first launch.
> • Four leagues: 3, 5, 7 and 9 point matches. The Chauffeur makes fewer mistakes league by league.
> • Two players on one device.
> • Hints and undo.
> • A 3D back cabin; boards, checkers, dice and avatars from around the world.
> • Daily gift, missions and a season path.
> • Plays offline. No account needed; your progress stays on your device.
>
> Club membership is an optional auto-renewing subscription (1, 6 or 12 months). It renews unless cancelled in your App Store account settings at least 24 hours before the period ends.
> Privacy Policy: https://claude.ai/artifact/D7o2oc7aeFuL8MVkcgpsyW · Terms of Use: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/

Not: Google Play'de abonelik cümlesi "Google Play hesap ayarlarından" ("in your Google Play account settings") diye yazılır. Metinler anadili konuşan biri tarafından okunmadı.

## 3. Bilgiler ve formlar

| Alan | Değer |
|---|---|
| Kategori | Oyunlar → Masa Oyunu (ikincil: Strateji) |
| Telif | 2026 Alpay Bora Altıntaş |
| Gizlilik politikası adresi | `oyun/config.js` → `YASAL.gizlilik` ile aynı |
| Destek adresi | Aynı sayfa (`#destek`; İngilizcesi `#support`) |
| Yaş derecelendirmesi | Bütün sorulara "Yok". Kumar ya da benzetimli kumar yok (zar oyun aracıdır, para ödülü yok). Sınırsız web erişimi yok. Kullanıcı içeriği ya da sohbet yok (sunucu bağlı değil). Sonuç: en düşük yaş sınıfı |
| Uygulama gizliliği (etiket) | **Reklam kuşağı var (AdMob).** Toplanan: cihaz kimliği (reklam kimliği) ve reklam verisi, Google'a üçüncü taraf reklam için; kimliğe bağlı değil; izleme: evet (iOS'ta izin sorulur). Hesap yok, ilerleme cihazda, ölçüm aracı yok. `PrivacyInfo.xcprivacy` buna göre. Yayından önce: "Reklam kuşağı: yayından önce" bölümü |
| Şifreleme | `ITSAppUsesNonExemptEncryption = false` (Info.plist'te var) |
| Ekran görüntüleri iPhone 6,9" (1290 × 2796) | **Hazır (14 Aralık 2026):** tanıtım seti `magaza-gorselleri/tanitim/ios/{tr,en}_1-3.jpg`; Google Play telefon `tanitim/play/{tr,en}_1-3.jpg` (1080 × 1920). Ham kareler kaynak olarak `magaza-gorselleri/` |
| Ekran görüntüleri iPad 13" (2064 × 2752) | **Henüz yok** (uygulama iPad'i desteklediği için zorunlu) |

## 4. İnceleme notu (App Review Information → Notes)

```
Limuzin Tavla is classic backgammon set in the back cabin of a limousine: hitting, entering from the bar and bearing off follow the standard rules; the first player to bear off all checkers wins, and a gammon scores 2 points. There is no doubling cube in this version. The game starts with an interactive tutorial. No account or login is needed; all progress is stored on the device.
In-app purchases: cosmetic boards, checkers, dice and avatars, pearl packs, and an optional auto-renewing Club membership (1, 6 or 12 months). Purchases can be restored from the Bazaar. Products that are not yet available in the store are hidden in the app.
The "Discover" tab lists our other games. It gives no reward for downloading or opening them.
This version has no ads, no analytics and no online play.
```

## 5. Bilinen sınırlar (1.0)

- Dil: arayüz 48 dilde; çarşının bazı yeni metinleri (sekme adları, seramik ve kültür tahtalarının adları, ülke adları) Türkçe ve İngilizce dışındaki dillerde İngilizce görünür. Kalan çeviri 1.1'de.
- Reklam kuşağı ilk sürümde açıktır (12 Aralık 2026). AdMob, `config.js` `ads` gerçek kimliklerle dolunca başlar; o zamana kadar kuşak görünmez ve izleme izni penceresi açılmaz. `Info.plist`'teki `GADApplicationIdentifier` Google'ın deneme kimliğidir; reklam açılırken gerçek kimlik yazılır.
- Çevrimiçi oyun, arkadaşla sohbet ve sesli görüşme sunucu gelince açılır; bu sürümde görünmez.

## 6. Google Play gönderimi (12 Aralık 2026 kararı: App Store ile birlikte)

Paket `com.alpaybora.limuzin`, sürüm 1.0.0 (versionCode 1), Android API 24-36 (`android/variables.gradle`). Derleme akışı `.github/workflows/android.yml`: her gönderimde deneme APK; imza gizlileri tanımlıysa yayın AAB'si. Ayrıntılı kurulum: `KURULUM.md`.

### Sahibin adımları

| # | İş | Nerede |
|---|---|---|
| 1 | Uygulamayı oluştur: ad "Limuzin Tavla", varsayılan dil Türkçe, tür Oyun, Ücretsiz (uygulama içi ürünlü). Paket adı ilk AAB yüklenince `com.alpaybora.limuzin` olarak kilitlenir | Play Console → Uygulama oluştur |
| 2 | Yükleme anahtarını kendi bilgisayarında üret (`KURULUM.md`), Play Uygulama İmzalama'yı açık bırak. Gizliler: `GB_KEYSTORE_BASE64`, `GB_KEYSTORE_PASSWORD`, `GB_KEY_ALIAS`, `GB_KEY_PASSWORD` (Limuzin Tavla'ın kendi anahtarı; başka oyununki kullanılmaz). Anahtar ve parola sohbete yazılmaz | Kendi bilgisayarın; GitHub → Settings → Secrets → Actions |
| 3 | Derleme: Actions → Android → Run workflow (ya da iletisinde `[derle]` olan bir gönderim). Çıkan AAB'yi indir | GitHub |
| 4 | Uygulama içi ürünler: `oyun/config.js` STORE bloğundaki kimlikler. `kulup`, `kulup6`, `kulup12` abonelik olarak (tek abonelik, 1 / 6 / 12 aylık temel planlar ya da üç ayrı abonelik). Play, ürünleri ilk AAB yüklendikten sonra açtırır. Açılmayan ürün oyunda kendiliğinden gizlenir | Play Console → Para kazanma → Ürünler |
| 5 | Kapalı test: AAB'yi kapalı test kanalına yükle, bir tur oyna (satın alma, geri yükleme, eğitim, dikey ve yatay). Hesabın yeni kişisel geliştirici hesabı koşuluna tabiyse üretime çıkmadan önce kapalı testte en az 12 test kullanıcısı 14 gün kalmalıdır | Play Console → Test → Kapalı test; Android telefon |
| 6 | Aşağıdaki mağaza girişini ve formları doldur, üretime gönder | Play Console |

### Mağaza girişi

| Alan | Değer |
|---|---|
| Uygulama adı (30) | TR "Limuzin Tavla", EN "Limuzin Tavla: Backgammon" (Bölüm 2) |
| Kısa açıklama (80) | Bölüm 2 |
| Tam açıklama (4000) | Bölüm 2'deki açıklama; abonelik cümlesinde "App Store hesap ayarlarından" yerine "Google Play hesap ayarlarından", Kullanım koşulları satırı çıkarılır |
| Simge 512 × 512 | `oyun/icon-512.png` |
| Öne çıkan görsel 1024 × 500 | **Kodla çizildi (12 Aralık 2026):** `magaza-gorselleri/tanitim/play/one-cikan_tr.png`, `one-cikan_en.png` (1024 × 500, saydamlıksız; `python3 tools/one-cikan-gorsel.py`). ChatGPT'den kahraman görsel gelirse yerine konabilir |
| Telefon ekran görüntüleri (2-8 adet) | **Henüz yok** (Bölüm 3). Play'de uzun kenar kısa kenarın iki katını geçemez; App Store'un 1290 × 2796 kareleri olduğu gibi yüklenemez, örneğin 1080 × 1920 ya da 1290 × 2580 gerekir |
| Kategori | Oyun → Masa Oyunu |
| İletişim | Destek e-postası; web sitesi alanına gizlilik ve destek sayfası (`YASAL.gizlilik`) |

### Formlar (Uygulama içeriği)

| Form | Cevap |
|---|---|
| Gizlilik politikası | `oyun/config.js` → `YASAL.gizlilik` ile aynı adres |
| Reklamlar | **Evet**, uygulamada alt reklam kuşağı var (AdMob) |
| Uygulama erişimi | Bütün işlevler kısıtlamasız (hesap ya da giriş yok) |
| İçerik derecelendirmesi (IARC) | Kategori: Oyun. Şiddet, cinsellik, küfür, uyuşturucu yok. Kumar: hayır (zar oyun aracıdır, gerçek para ya da ödül yok). Kullanıcılar arası etkileşim ve konum paylaşımı yok (sunucu bağlı değil). Dijital satın alma: evet |
| Hedef kitle | Önerim: 13 yaş ve üstü (oyun çocuklara yönelik tasarlanmadı; uygulama içi satın alma var). 13 yaş altı seçilirse Aileler politikası devreye girer |
| Veri güvenliği | Toplanan ve paylaşılan: **Cihaz veya diğer kimlikler** (reklam kimliği), Google AdMob'a, amaç **Reklam veya pazarlama**; aktarımda şifreli. Satın almaları Google Play yönetir; ilerleme yalnız cihazda, hesap yok |
| Reklam kimliği beyanı | Reklam kimliği izni pakette kalır (AdMob ekler). Play'deki reklam kimliği beyanında **"Evet"**, amaç "Reklam veya pazarlama" (12 Aralık 2026, ilk sürüm reklam kuşağıyla çıkar) |
| Haber, devlet, finans, sağlık uygulaması | Hayır |

## 7. Ortak kararlar (12 Aralık 2026)

Kullanıcı, bütün tavla oyunları için önerilen kararları onayladı ("Önerileri işle", 12 Aralık 2026). Ayrıntı: claude.ai'deki "Tavla oyunları · ortak kararlar" belgesi.

| Karar | Seçilen | Bu oyunda |
|---|---|---|
| Diller | (a) 48 dille çık; oyuna özgü metinler Türkçe ve İngilizce dışında İngilizce görünsün, çeviriler ilk güncellemede | Arayüz 48 dilde; oyunun kendi metinleri Türkçe ve İngilizce, öteki dillerde İngilizce (Bölüm 5) |
| Fiyatlar | Bütün tavla oyunlarında tek fiyat listesi: Gulbaha ve Ters Tavla'daki örnek fiyatlar (Tam sürüm 199,99 TL, Başlangıç paketi 14,99 TL vb.) | Ürün kimlikleri `oyun/config.js` STORE bloğunda; fiyatlar mağazada bu listeye göre girilir |
| Reklam ve ölçüm | İlk sürüm alt reklam kuşağıyla, ölçümsüz (kullanıcı, 12 Aralık 2026: "reklam barı kalsın. reklamsız olmaz") | `ads` gerçek AdMob kimlikleriyle doldurulur; Firebase yok; gizlilik formlarında reklam kimliği beyan edilir |
| Platform | App Store ve Google Play birlikte | Google Play: aşağıdaki bölüm |
| Mağaza adı biçimi | "Ad: Ne olduğu" (aramada "tavla" ve "backgammon" geçsin) | Bölüm 2'deki adlar |
| Yayın sırası | Tek tek: önce Ters Tavla; sonra Hapis ve Limuzin Tavla; insan denemeleri bitince Jacquet, Trictrac ve Viking Tavlası | İkinci sırada, Hapis ile birlikte |

## Reklam kuşağı: yayından önce (12 Aralık 2026)

Kullanıcı kararı: "reklam barı kalsın. reklamsız olmaz". İlk sürüm alttaki reklam kuşağıyla çıkar. Kod hazır (`oyun/kit/native.js`): alt kuşak, iOS izleme izni (ATT, `Info.plist` `NSUserTrackingUsageDescription` var), Avrupa rıza ekranı (Google UMP), gizlilik seçenekleri düğmesi, SKAdNetwork listesi. VIP üyeye ve "Reklamsız oyun" alana kuşak görünmez. Android reklam kimliği izni pakette kalır.

Sahibin yapacakları (kuşak bunlar olmadan görünmez):
1. **AdMob kimlikleri:** AdMob'da bu oyun için iOS ve Android uygulaması ve birer kuşak (banner) birimi açılır. Birim kimlikleri `oyun/config.js` içindeki `ads` alanına, uygulama kimlikleri `ios/App/App/Info.plist` `GADApplicationIdentifier` ve `AndroidManifest.xml` `com.google.android.gms.ads.APPLICATION_ID` satırına yazılır. Şu an ikisi de Google'ın deneme kimliğidir; bunlarla yayına çıkılmaz. Bu kimlikler gizli anahtar değildir, depoya yazılabilir.
2. **Rıza mesajları:** AdMob, Gizlilik ve mesajlar: Avrupa (GDPR) rıza mesajı ve iOS izleme izni açıklama mesajı yayımlanır. Yayımlanmazsa rıza ekranı açılmaz ve Avrupa'da reklam gelmez.
3. **app-ads.txt:** geliştirici sitesinin köküne (`https://<site>/app-ads.txt`) şu satır konur: `google.com, pub-8301625235583389, DIRECT, f08c47fec0942fa0` (AdMob yayıncısı pub-8301625235583389, Alpay Bora Altıntaş hesabı; bütün Alpaybora oyunlarında aynı). Mağaza kaydındaki web sitesi aynı alan adı olmalıdır.
4. **Reklam içeriği:** AdMob'da en yüksek reklam içerik derecesi (ör. "T", genç) seçilir; kumar, bahis ve kumarhane kategorileri engellenir (tavla oyununda kumar çağrışımı Apple incelemesine takılabilir).
5. **Hedef kitle:** 13 yaş altı hedef kitleye konmaz; konursa Google Aile politikası ve sertifikalı reklam ağı gerekir.
6. **Formlar:** App Store gizlilik etiketi (Tanımlayıcılar: Cihaz kimliği; Kullanım verisi: Reklam verisi; amaç Üçüncü taraf reklam; izleme: evet; kimliğe bağlı değil). Play: "Reklam içerir: Evet", reklam kimliği beyanı "Evet", veri güvenliği (Cihaz veya diğer kimlikler, toplanır ve paylaşılır, amaç reklam). Yaş derecesi değişmez; reklamların içeriği 4. maddedeki ayarla sınırlanır.

## Satın alma doğrulaması ve oyuncu sohbeti (çekirdek 17, 12 Aralık 2026)
Kullanıcı: "ödeme yapıp oyuniçi satın almaya mesajlaşma uygulamasınıda kuralım. google play ve app store için uyumlu hale getirelim." Kod hazır, gerçek cihazda ve gerçek hesapla sınanmadı. `SERVER` boş kaldıkça oyun bugünkü gibi çalışır: sohbet kapalı, ürün makbuz doğrulamasız verilir. Sunucu açılınca aşağıdaki formlar güncellenir. Reklamla ilgili beyanlar ayrıdır, bu bölüm yalnız satın alma ve sohbet içindir.

**Senin yapacakların (sırayla):**
1. Sunucunun nerede çalışacağına karar ver ve `alpaybora-cekirdek/sunucu`'yu kur (`sunucu/KURULUM.md`).
2. App Store Connect: Users and Access > Integrations > In-App Purchase anahtarı (.p8, Key ID, Issuer ID); Apple Root CA G3 sertifikası; uygulamanın Apple ID numarası. Sunucuya girilir.
3. Google Cloud hizmet hesabı (JSON) ve Play Console'da bu hesaba "finansal verileri görüntüleme" ve "siparişleri ve abonelikleri yönetme" izinleri. Sunucuya girilir.
4. Ürünleri iki konsolda aç: liste `docs/urunler.csv` (kimlikler `oyun/config.js` STORE.products ile aynı; üç kulüp üyeliği tek abonelik grubunda). "Reklamsız oyun" (`reklamsiz`) AdMob kimlikleri `config.js`'e girilince listeye eklenir; reklam çalışmadan konsolda açılmaz.
5. Kullanım koşulları (EULA) adresi: `YASAL.kosullar` boş. Abonelik satan uygulamada App Store bunu ister (Apple'ın standart EULA'sı da seçilebilir).
6. Gizlilik politikasına ekle: oyuncu kimliği, oyuncu adı, sohbet iletileri, satın alma kayıtları sunucuda tutulur; şikayet edilen iletiler inceleme için saklanır; hesap oyun içinden silinir.
7. Formlar (aşağıda), sonra `config.js`'te `SERVER: 'wss://<adres>/ag'`. `MAC: false` kalır (çevrimiçi maç ayrı iş).
8. Her gün şikayetlere bak (`/yonetim/sikayetler`). Apple ve Google kullanıcı içeriği olan uygulamada şikayetlere yanıt verilmesini ister.
9. Deneme alımı (Apple sandbox, Play lisanslı test hesabı) gerçek hesapla yapılır; her deneme senin onayınla.

**App Store Connect:**
- Yaş derecelendirmesi: "Messaging and Chat" ve "User-Generated Content" sorularına Evet. Çıkacak dereceyi Apple belirler.
- App Privacy (sohbet ve satın alma için): User ID, Purchase History, Other User Content (sohbet iletileri) → App Functionality, kimliğe bağlı. Bu veriler izleme için kullanılmaz.
- İnceleme notuna: sohbet yalnız karşılıklı arkadaşlar arasında; her iletide şikayet ve engelleme; küfür süzgeci; iletişim bilgisi paylaşılamaz; 13 yaş altına kapalı; şikayetler her gün incelenir; iletişim için destek adresi.

**Google Play Console:**
- IARC anketi: "Users can interact or exchange content" Evet; "Digital purchases" Evet.
- Data safety: User IDs, Purchase history, Other in-app messages → toplanır, App functionality; aktarımda şifreli; kullanıcı silme isteyebilir (oyun içinden).
- Hedef kitle 13+ kalır; sohbet 13 yaş altına zaten kapalı.
