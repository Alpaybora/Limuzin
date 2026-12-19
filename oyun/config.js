// Derleme ayarları. Mağaza sürümünden önce DEV_TOOLS false yapılır.
window.GAMECFG = {
  id: 'limuzin',             // kayıt anahtarlarının ön eki (ornek-ilerleme, ornek-oyun...). Her oyunda farklı olmalı; yayından sonra değiştirilmez.
  DEV_TOOLS: false,    // "Test: ..." kısayollarını gösterir (tüm seviyeleri aç, akçe ve inci ekle, ilerlemeyi sıfırla). Test grubu ve mağaza sürümünde false.
  DENEME_ALIM: false,  // mağaza bağlantısı yokken deneme satın alımı ve prototip reklamı. Test grubunda true; MAĞAZA SÜRÜMÜNDE MUTLAKA false (yoksa her şey bedava alınır).
  SINIRSIZ_INCI: false, // geliştirme dönemi: inci harcanınca azalmaz, kesede ∞ yazar (kit/economy.js). MAĞAZA SÜRÜMÜNDE MUTLAKA false; kapatılınca bu ayarla oynanmış kayıtlar sıfırlanır.
  TUM_ESYA: false,     // yayın öncesi önizleme (kullanıcı, 6 Aralık 2026): bütün eşyalar satın almadan kullanılır (kit/economy.js). MAĞAZA SÜRÜMÜNDE MUTLAKA false; kapatılınca bu ayarla oynanmış kayıtlar sıfırlanır.
  // Yasal bağlantılar (App Store 3.1.2 ve 5.1.1(i)): Profil'de ve üyelik satın alınan her yerde görünür.
  // gizlilik: Gizlilik politikası adresi. YAYINDAN ÖNCE DOLDURULMALI (App Store Connect'teki adresle aynı). Boşken bağlantı görünmez.
  // kosullar: boşsa Apple'ın standart kullanıcı sözleşmesi (EULA) açılır.
  YASAL: { gizlilik: 'https://claude.ai/artifact/D7o2oc7aeFuL8MVkcgpsyW', kosullar: '' },   // 6 Aralık 2026: Alpaybora Gizlilik ve Destek sayfası (herkese açık paylaşılmalı; kendi alan adına taşınırsa burası ve App Store Connect değişir)
  SERVER: '',
  MAC: false,         // çevrimiçi maç hazır (19 Aralık 2026; sunucu hakem: çekirdek sunucu/mac.js). SERVER girilince bu da true yapılır.
  LISTING: null,
  WEB: null,           // paylaşılan oyun tekrarı bağlantısının web adresi (uygulama paketinde sayfa adresi capacitor:// olduğu için): 'https://…/limuzin/'       // mağaza sayfası (Profil'deki "Mağazada puan ver"): { ios: 'https://apps.apple.com/app/id…?action=write-review', android: 'https://play.google.com/store/apps/details?id=…' }          // çevrimiçi sunucu adresi (wss://...). Boşsa çevrimiçi oyun görünmez.
  // Mağaza sürümü (v51, 28 Kasım 2026). Ürünler Play Console ve App Store Connect'te bu kimliklerle açılmalı; liste: oyunlar/ters-tavla-urunler.csv (proje belgesi).
  // 'reklamsiz' ürünü listede (12 Aralık 2026 kararı: reklam kuşağı kalır); reklam kimlikleri girilene kadar oyunda görünmez (Kit.reklamVar). Kimlikler: node tools/reklam-kur.js
  STORE: {
    test: false,
    products: {
      reklamsiz: 'com.alpaybora.limuzin.reklamsiz',
      tam: 'com.alpaybora.limuzin.tam',
      baslangic: 'com.alpaybora.limuzin.baslangic',
      kulup: 'com.alpaybora.limuzin.kulup',
      kulup6: 'com.alpaybora.limuzin.kulup6',
      kulup12: 'com.alpaybora.limuzin.kulup12',
      sohbet_bronz: 'com.alpaybora.limuzin.sohbet_bronz', sohbet_gumus: 'com.alpaybora.limuzin.sohbet_gumus', sohbet_altin: 'com.alpaybora.limuzin.sohbet_altin',   // maç sohbeti: üçü ayrı bir abonelik grubunda (Kulüp'ten ayrı); çevrimiçi maç açılınca satışa çıkar
      sezon: 'com.alpaybora.limuzin.sezon',
      kumbara: 'com.alpaybora.limuzin.kumbara',
      masa: 'com.alpaybora.limuzin.masa',
      salon_saray: 'com.alpaybora.limuzin.salon_saray',
      salon_bahce: 'com.alpaybora.limuzin.salon_bahce',
      salon_mermer: 'com.alpaybora.limuzin.salon_mermer',
      salon_hepsi: 'com.alpaybora.limuzin.salon_hepsi',
      dunya: 'com.alpaybora.limuzin.dunya',
      bayrak: 'com.alpaybora.limuzin.bayrak',
      koleksiyon: 'com.alpaybora.limuzin.koleksiyon',
      saray: 'com.alpaybora.limuzin.saray',
      kiraathane: 'com.alpaybora.limuzin.kiraathane',
      tas_seramik: 'com.alpaybora.limuzin.tas_seramik', tas_renkli: 'com.alpaybora.limuzin.tas_renkli',
      pul_avatar: 'com.alpaybora.limuzin.pul_avatar',
      tas_3b: 'com.alpaybora.limuzin.tas_3b',
      zar_3b: 'com.alpaybora.limuzin.zar_3b',
      zemin_canli: 'com.alpaybora.limuzin.zemin_canli',
      av_karakter: 'com.alpaybora.limuzin.av_karakter',
      av_tintema: 'com.alpaybora.limuzin.av_tintema',
      av_tintema_dunya: 'com.alpaybora.limuzin.av_tintema_dunya',
      av_tintema_teknoloji: 'com.alpaybora.limuzin.av_tintema_teknoloji',
      av_modern: 'com.alpaybora.limuzin.av_modern',
      av_muzik: 'com.alpaybora.limuzin.av_muzik',
      av_spor: 'com.alpaybora.limuzin.av_spor',
      av_siradisi: 'com.alpaybora.limuzin.av_siradisi',
      av_korku: 'com.alpaybora.limuzin.av_korku',
      av_komik: 'com.alpaybora.limuzin.av_komik',
      av_huzunlu: 'com.alpaybora.limuzin.av_huzunlu',
      av_kizgin: 'com.alpaybora.limuzin.av_kizgin',
      av_uzgun: 'com.alpaybora.limuzin.av_uzgun',
      av_gelecek: 'com.alpaybora.limuzin.av_gelecek',
      av_antik: 'com.alpaybora.limuzin.av_antik',
      av_ortacag: 'com.alpaybora.limuzin.av_ortacag',
      av_dijital: 'com.alpaybora.limuzin.av_dijital',
      av_meslek: 'com.alpaybora.limuzin.av_meslek',
      ses_karakter: 'com.alpaybora.limuzin.ses_karakter',
      ses_tas: 'com.alpaybora.limuzin.ses_tas',
      tas_dogal: 'com.alpaybora.limuzin.tas_dogal',
      tas_degerli: 'com.alpaybora.limuzin.tas_degerli',
      tas_luks: 'com.alpaybora.limuzin.tas_luks',
      tas_hepsi: 'com.alpaybora.limuzin.tas_hepsi',
      karma10: 'com.alpaybora.limuzin.karma10',
      karma20: 'com.alpaybora.limuzin.karma20',
      tahta_iznik: 'com.alpaybora.limuzin.tahta_iznik',
      tahta_misir: 'com.alpaybora.limuzin.tahta_misir',
      tahta_roma: 'com.alpaybora.limuzin.tahta_roma',
      tahta_yunan: 'com.alpaybora.limuzin.tahta_yunan',
      tahta_pers: 'com.alpaybora.limuzin.tahta_pers',
      tahta_selcuklu: 'com.alpaybora.limuzin.tahta_selcuklu',
      tahta_lale: 'com.alpaybora.limuzin.tahta_lale',
      tahta_bizans: 'com.alpaybora.limuzin.tahta_bizans',
      tahta_viking: 'com.alpaybora.limuzin.tahta_viking',
      tahta_sovalye: 'com.alpaybora.limuzin.tahta_sovalye',
      tahta_samuray: 'com.alpaybora.limuzin.tahta_samuray',
      tahta_hanedan: 'com.alpaybora.limuzin.tahta_hanedan',
      tahta_maya: 'com.alpaybora.limuzin.tahta_maya',
      tahta_endulus: 'com.alpaybora.limuzin.tahta_endulus',
      tahta_sarikirmizi: 'com.alpaybora.limuzin.tahta_sarikirmizi',
      tahta_lacivertsari: 'com.alpaybora.limuzin.tahta_lacivertsari',
      tahta_siyahbeyaz: 'com.alpaybora.limuzin.tahta_siyahbeyaz',
      tahta_bordomavi: 'com.alpaybora.limuzin.tahta_bordomavi',
      tahta_fas: 'com.alpaybora.limuzin.tahta_fas',
      tahta_babur: 'com.alpaybora.limuzin.tahta_babur',
      tahta_kente: 'com.alpaybora.limuzin.tahta_kente',
      tahta_masai: 'com.alpaybora.limuzin.tahta_masai',
      tahta_kristal: 'com.alpaybora.limuzin.tahta_kristal',
      tahta_celik: 'com.alpaybora.limuzin.tahta_celik',
      tahta_oyma: 'com.alpaybora.limuzin.tahta_oyma',
      tahta_polinezya: 'com.alpaybora.limuzin.tahta_polinezya',
      tahta_arktik: 'com.alpaybora.limuzin.tahta_arktik',
      tahta_inka: 'com.alpaybora.limuzin.tahta_inka',
      tahta_najeon: 'com.alpaybora.limuzin.tahta_najeon',
      tahta_venedik: 'com.alpaybora.limuzin.tahta_venedik',
      tahta_kilim: 'com.alpaybora.limuzin.tahta_kilim',
      tahta_col: 'com.alpaybora.limuzin.tahta_col',
      tahta_bahce: 'com.alpaybora.limuzin.tahta_bahce',
      tahta_mercan: 'com.alpaybora.limuzin.tahta_mercan',
      tahta_orman: 'com.alpaybora.limuzin.tahta_orman',
      tahta_gunbatimi: 'com.alpaybora.limuzin.tahta_gunbatimi',
      tahta_kar: 'com.alpaybora.limuzin.tahta_kar',
      tahta_kiraz: 'com.alpaybora.limuzin.tahta_kiraz',
      tahta_rock: 'com.alpaybora.limuzin.tahta_rock',
      tahta_arcade: 'com.alpaybora.limuzin.tahta_arcade',
      tahta_noir: 'com.alpaybora.limuzin.tahta_noir',
      tahta_vahsibati: 'com.alpaybora.limuzin.tahta_vahsibati',
      tahta_korsan: 'com.alpaybora.limuzin.tahta_korsan',
      tahta_steampunk: 'com.alpaybora.limuzin.tahta_steampunk',
      tahta_ejderha: 'com.alpaybora.limuzin.tahta_ejderha',
      tahta_buyucu: 'com.alpaybora.limuzin.tahta_buyucu',
      tahta_gotik: 'com.alpaybora.limuzin.tahta_gotik',
      tahta_kahraman: 'com.alpaybora.limuzin.tahta_kahraman',
      tahta_kahvehane: 'com.alpaybora.limuzin.tahta_kahvehane',
      tahta_sinema: 'com.alpaybora.limuzin.tahta_sinema',
      tahta_galaktik: 'com.alpaybora.limuzin.tahta_galaktik',
      tahta_siber: 'com.alpaybora.limuzin.tahta_siber',
      tahta_hologram: 'com.alpaybora.limuzin.tahta_hologram',
      tahta_mars: 'com.alpaybora.limuzin.tahta_mars',
      tahta_robot: 'com.alpaybora.limuzin.tahta_robot',
      tahta_kuantum: 'com.alpaybora.limuzin.tahta_kuantum',
      tahta_biyolum: 'com.alpaybora.limuzin.tahta_biyolum',
      tahta_krom: 'com.alpaybora.limuzin.tahta_krom',
      tahta_artdeco: 'com.alpaybora.limuzin.tahta_artdeco',
      tahta_siyahaltin: 'com.alpaybora.limuzin.tahta_siyahaltin',
      tahta_ozel: 'com.alpaybora.limuzin.tahta_ozel',
      tahta_ozel3: 'com.alpaybora.limuzin.tahta_ozel3',
      tahta_ozel10: 'com.alpaybora.limuzin.tahta_ozel10',
      tas_hak1: 'com.alpaybora.limuzin.tas_hak1',
      tas_hak5: 'com.alpaybora.limuzin.tas_hak5',
      inci60: 'com.alpaybora.limuzin.inci60',
      inci250: 'com.alpaybora.limuzin.inci250'
    },
    ads: null   // { ios: { banner: 'ca-app-pub-…/…', rewarded: 'ca-app-pub-…/…' }, android: { banner: …, rewarded: … } }; doldurmak için: node tools/reklam-kur.js (kimlikleri yazar, denetler)
  },
  // Sesli görüşme (WebRTC) için bağlantı sunucuları. Boşsa yalnız aynı ağdaki cihazlar bağlanabilir; yayında STUN ve TURN adresleri girilir:
  // RTC: { ice: [{ urls: 'stun:stun.ornek.com:3478' }, { urls: 'turn:turn.ornek.com:3478', username: '...', credential: '...' }] },
  RTC: { ice: [] },
  SAVE_VERSION: 1      // kayıtlı oyun biçimi; kurallar kayıtla uyumsuz değişirse artırılır, eski kayıt atılır
};
// Uygulama paketinde isteğe bağlı bağlantı noktaları (tanımlı değilse deneme modu çalışır):
//   window.KIT_SERVER  = 'wss://...'                         çevrimiçi sunucu adresi
//   window.KIT_BILLING = { purchase(urun), restore() }       App Store / Google Play ödeme eklentisi
//   window.KIT_ADS     = { rewarded() }                      ödüllü reklam ağı
//   window.KIT_SAVEIMG = (dataUrl, dosyaAdi, paylas) => Promise   ekran görüntüsünü galeriye kaydetme / paylaşma (kit/foto.js)
//   window.KIT_SPEAK   = (metin, dil, 'win' | 'lose') => {}  metin okuma eklentisi

// 14 Aralık 2026 · Android'de sesli anlatım (kullanıcı: "Fold 6'da çalmıyor bu sesler"; Gulbaha deneme APK'sıyla Fold 6'da doğrulandı: "çalıştı"). Android uygulama kabuğunda (WebView)
// tarayıcının konuşma motoru (speechSynthesis) yoktur; sözler telefonun kendi seslendirme motoruyla okunur
// (@capacitor-community/text-to-speech). iPhone ve tarayıcı eskisi gibi speechSynthesis kullanır.
(function () {
  const C = window.Capacitor;
  if (!C || !C.getPlatform || C.getPlatform() !== 'android') return;
  const TTS = () => C.Plugins && C.Plugins.TextToSpeech;
  const KAD = /female|kad[ıi]n|x-cfs|x-ama|x-efu|x-sfg|x-tpf|x-iol|x-tpc|#female/i, ERK = /\bmale|erkek|x-mfm|x-tmc|x-iom|x-tpd|x-iog|#male/i;
  let sesler = null;
  const sesSec = (dil, o) => {
    if (!sesler) return undefined;
    const L = sesler.map((v, i) => ({ v, i })).filter(x => (x.v.lang || '').replace('_', '-').toLowerCase().startsWith(dil.slice(0, 2).toLowerCase()));
    if (!L.length) return undefined;
    const yerel = L.filter(x => /local/i.test(x.v.voiceURI || x.v.name || '')), H = yerel.length ? yerel : L;
    const cins = x => KAD.test((x.v.voiceURI || '') + ' ' + (x.v.name || '')) ? 'f' : ERK.test((x.v.voiceURI || '') + ' ' + (x.v.name || '')) ? 'm' : '';
    const ayni = o.g ? H.filter(x => cins(x) === o.g) : [], S = ayni.length ? ayni : H;
    return S[(o.vi || 0) % S.length].i;
  };
  window.KIT_SPEAK = function (metin, dil, mood, o) {
    const T = TTS(); if (!T) return; o = o || {};
    const kaybet = mood === 'lose';
    const konus = () => T.speak({
      text: metin, lang: dil, voice: sesSec(dil, o), category: 'ambient', volume: 1,
      rate: Math.max(0.5, Math.min(2, (o.rate || 1.05) * (kaybet ? 0.92 : 1))),
      pitch: Math.max(0.5, Math.min(2, (o.pitch || 1.2) * (kaybet ? 0.85 : 1)))
    }).catch(() => {});
    if (sesler) { T.stop().catch(() => {}).then(konus); return; }
    T.getSupportedVoices().then(r => { sesler = (r && r.voices) || []; }).catch(() => { sesler = []; }).then(() => T.stop().catch(() => {})).then(konus);
  };
})();
