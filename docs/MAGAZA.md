# Limuzin Tavla · App Store gönderim paketi (6 Aralık 2026)

Paket kimliği `com.alpaybora.limuzin`, sürüm 1.0 (yapı 1), iPhone ve iPad, en düşük iOS 15.0. Geliştirici: Alpay Bora Altıntaş.

## 1. Gönderimden önce sende kalan işler

| # | İş | Nerede |
|---|---|---|
| 1 | Gizlilik sayfasına destek e-postasını yaz, sayfayı **herkese açık** paylaş | claude.ai'deki "Alpaybora Gizlilik ve Destek" sayfası → Paylaş |
| 2 | App ID ve uygulama kaydı (`com.alpaybora.limuzin`, SKU `limuzin`, birincil dil Türkçe) | App Store Connect |
| 3 | Satmak istediğin uygulama içi ürünleri aç (kimlikler `oyun/config.js` STORE bloğunda). Açılmayan ürün oyunda kendiliğinden gizlenir (çekirdek 2). Üç Kulüp üyeliği tek abonelik grubunda | App Store Connect → Uygulama İçi Satın Almalar |
| 4 | Depo gizlileri: `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (.p8 yalnız GitHub gizlisine yapıştırılır) | GitHub → Limuzin → Settings → Secrets → Actions |
| 5 | Derleme: Actions → iOS → Run workflow (ya da iletisinde `[derle]` olan bir gönderim). Gizliler tanımlıysa TestFlight'a yüklenir | GitHub |
| 6 | TestFlight'ta bir tur oyna: satın alma (deneme hesabı), geri yükleme, eğitim, dikey ve yatay | iPhone ve iPad |
| 7 | Aşağıdaki metinleri, görselleri ve formları doldur, incelemeye gönder | App Store Connect |

## 2. Mağaza metinleri

### Türkçe
- **Ad:** Limuzin Tavla
- **Alt başlık (30):** Bitiren kaybeder
- **Tanıtım metni (170):** Bildiğin tavla, tek farkla: bütün pullarını ilk toplayan kaybeder. Kum saati dolmadan rakibini öne geçirmeye zorla.
- **Anahtar sözcükler (100):** tavla,backgammon,ters,zar,pul,strateji,masa oyunu,klasik,kum saati,çevrimdışı,türk tavlası
- **Açıklama:**

> Limuzin Tavla, tavlayı tersine çevirir: pullar aynı dizilir, aynı yürür, aynı toplanır; ama bütün pullarını ilk toplayan oyunu kaybeder.
>
> Bu tek kural her şeyi değiştirir. Öne geçmek değil geride kalmak önemlidir. Kırılmak bazen işine yarar, kapı yapmak bazen tuzaktır. İki taraf da yavaş kalmaya çalıştığı için her oyunda bir kum saati vardır: tur sınırı dolunca kalan yolu uzun olan kazanır.
>
> • Önce öğren: ilk açılışta kısa tanıtım ve adım adım dersler.
> • Dört lig, artan zorlukta yapay zekâ rakipler.
> • Aynı telefonda iki kişilik oyun.
> • Jokerler, ipucu ve geri alma.
> • Dünyanın dört bir yanından tahtalar, pullar, zarlar ve avatarlar; 3B görünüm.
> • Günlük hediye, görevler ve sezon yolu.
> • İnternet olmadan da alıştırma.
>
> Hesap açmak gerekmez; ilerlemen cihazında saklanır.
>
> Kulüp üyeliği isteğe bağlı, otomatik yenilenen bir aboneliktir (1, 6 ya da 12 ay). Süre bitmeden en az 24 saat önce App Store hesap ayarlarından iptal edilmezse yenilenir.
> Gizlilik politikası: [gizlilik sayfasının adresi] · Kullanım koşulları: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/

### English
- **Name:** Limuzin Tavla: Reverse Backgammon (30 harf, sınırda)
- **Subtitle (30):** Finish first and you lose
- **Promotional text (170):** The backgammon you know, with one twist: whoever bears off all their checkers first loses. Push your rival ahead before the hourglass runs out.
- **Keywords (100):** backgammon,reverse,tavla,dice,board game,strategy,classic,hourglass,offline,checkers,two player
- **Description:**

> Limuzin Tavla turns backgammon upside down: the checkers are set up the same, move the same and bear off the same, but whoever bears off all their checkers first loses.
>
> That one rule changes everything. Falling behind matters more than racing ahead. Being hit can help you, and a closed point can be a trap. Since both sides try to stay slow, every game has an hourglass: when the turn limit is reached, the player with the longer way left wins.
>
> • Learn first: a short introduction and step-by-step lessons on first launch.
> • Four leagues of AI opponents that get stronger as you climb.
> • Two players on one device.
> • Jokers, hints and undo.
> • Boards, checkers, dice and avatars from around the world, with a 3D view.
> • Daily gift, missions and a season path.
> • Practice offline.
>
> No account needed; your progress stays on your device.
>
> Club membership is an optional auto-renewing subscription (1, 6 or 12 months). It renews unless cancelled in your App Store account settings at least 24 hours before the period ends.
> Privacy Policy: [privacy page address] · Terms of Use: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/

## 3. Bilgiler ve formlar

| Alan | Değer |
|---|---|
| Kategori | Oyunlar → Masa Oyunu (ikincil: Strateji) |
| Telif | 2026 Alpay Bora Altıntaş |
| Gizlilik politikası adresi | `oyun/config.js` → `YASAL.gizlilik` ile aynı |
| Destek adresi | Aynı sayfa (`#destek`; İngilizcesi `#support`) |
| Yaş derecelendirmesi | Bütün sorulara "Yok". Kumar ya da benzetimli kumar yok (zar oyun aracıdır, para ödülü yok). Sınırsız web erişimi yok. Kullanıcı içeriği ya da sohbet yok (sunucu bağlı değil). Sonuç: en düşük yaş sınıfı |
| Uygulama gizliliği (etiket) | **Veri toplanmıyor.** Reklam ve analiz aracı çalışmıyor, hesap yok, ilerleme cihazda. `PrivacyInfo.xcprivacy`: izleme yok, toplanan veri türü yok |
| Şifreleme | `ITSAppUsesNonExemptEncryption = false` (Info.plist'te var) |
| Ekran görüntüleri iPhone 6,9" (1290 × 2796) | `magaza-gorselleri/tr_*.png`, `en_*.png` (5'er adet) |
| Ekran görüntüleri iPad 13" (2064 × 2752) | `magaza-gorselleri/ipad/tr_*.png`, `en_*.png` (5'er adet) |

## 4. İnceleme notu (App Review Information → Notes)

```
Limuzin Tavla is "reverse backgammon": the first player to bear off all checkers loses. An hourglass turn limit decides long games. The game starts with an interactive tutorial. No account or login is needed; all progress is stored on the device.
In-app purchases: cosmetic boards, checkers, dice and avatars, pearl packs, and an optional auto-renewing Club membership (1, 6 or 12 months). Purchases can be restored from the Bazaar. Products that are not yet available in the store are hidden in the app.
The "Discover" tab lists our other games. It gives no reward for downloading or opening them.
This version has no ads, no analytics and no online play.
```

## 5. Bilinen sınırlar (1.0)

- Dil: arayüz 48 dilde; çarşının bazı yeni metinleri (sekme adları, seramik ve kültür tahtalarının adları, ülke adları) Türkçe ve İngilizce dışındaki dillerde İngilizce görünür. Kalan çeviri 1.1'de.
- AdMob eklentisi pakette ama reklam kimliği girilmediği için hiç başlatılmaz; izleme izni penceresi açılmaz. `Info.plist`'teki `GADApplicationIdentifier` Google'ın deneme kimliğidir; reklam açılırken gerçek kimlik yazılır.
- Çevrimiçi oyun, arkadaşla sohbet ve sesli görüşme sunucu gelince açılır; bu sürümde görünmez.
