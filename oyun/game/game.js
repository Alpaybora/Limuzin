'use strict';
// TERS TAVLA · oyunun kabuğa tanıtımı, tahta, zar ve hareket. Kurallar game/logic.js içindedir; kabuk (kit/shell.js) bu nesnedeki işlevleri çağırır.
// Görsel: tahta, kapılar (üçgen haneler) ve pullar kit/gorsel25.js ile kalınlık ve gölge kazanır. Pullar HTML öğesidir; yer değiştirirken kayar.
// Bir hamle tek adımdır ({ f, t }); zar atmak (-1), turu bitirmek (-2) ve sıradaki oyuna geçmek (-3) de birer adımdır.
// Giriş liginde bu adımları arayüz kendiliğinden atar; üst liglerde oyuncu "Zar at" ve "Hamlem bitti" düğmelerine basar.
(function () {
  const R = window.Rules, $ = Kit.$, esc = Kit.esc;
  const W = 754, H = 558, D = 52, PH = 232, PW = 54, X0 = 12, BAR = 30, TRAYX = 698, MIDX = 351, ROW2 = 314, BOT = 546;
  const gOf = (P, p) => (P ? 23 - p : p);   // açık pullar ekranda 0'dan 23'e, koyu pullar 23'ten 0'a yürür
  const FACES = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const pct = (v, of) => (v / of * 100) + '%';
  // Dik tahta: sahne uzunsa tahta köşegeninden çevrilir (x ile y yer değiştirir). Oyuncunun evi yine sağ altta kalır.
  let DIK = false;
  const BW = () => (DIK ? H : W), BH = () => (DIK ? W : H);
  const xy = (x, y) => (DIK ? [y, x] : [x, y]);
  function at(e, x, y) { const q = xy(x, y); e.style.left = pct(q[0], BW()); e.style.top = pct(q[1], BH()); }
  function box(e, x, y, w, h) { at(e, x, y); e.style.width = pct(DIK ? h : w, BW()); e.style.height = pct(DIK ? w : h, BH()); }
  const el = id => document.getElementById(id);
  let gb = null, stacks = [[], []], offs = [[], []], S = null;
  const els = [[], []];
  const ui = { sel: null, undo: [], hint: null, spin: null, autoKey: '', autoT: 0, aiT: 0, endKey: '' };

  // Seviye ve lig adları logic.js içinde Türkçe durur; arayüz dili açılışta belli olduğu için burada bir kez çevrilir.
  R.STAGES.forEach(s => { if (s) s.name = tx(s.name); });
  R.LIGS.forEach(l => { if (l) { l.name = tx(l.name); l.desc = tx(l.desc); } });
  const ligOf = G => (G.k && R.STAGES[G.k] ? R.STAGES[G.k].lig : 1);

  // ---------- Tahta görünümleri (çarşıda "Görünümler") ----------
  const V = {
    gul: { '--frame': '#4a2a3e', '--frame-hi': '#7a5270', '--frame-lo': '#24121e', '--field': '#245548', '--recess': '#1a3d34', '--pt-a': '#cf7f8e', '--pt-a-lo': '#7c3a49', '--pt-a-hi': '#f0bcc5', '--pt-b': '#dcd0b4', '--pt-b-lo': '#8f815c', '--pt-b-hi': '#f8f2e0', '--tx-wood': '.38', '--tx-felt': '.55', '--tx-velvet': '.22', '--tx-pearl': '0', '--tbl-a': '#4a2c3c', '--tbl-b': '#1a0d15', '--ui-acc': '#eba3b1' },
    ceviz: { '--frame': '#6b4424', '--frame-hi': '#9a6c41', '--frame-lo': '#2f1c0c', '--field': '#1f3d63', '--recess': '#142a47', '--pt-a': '#c9903f', '--pt-a-lo': '#7a531c', '--pt-a-hi': '#ecc27e', '--pt-b': '#e8dcc0', '--pt-b-lo': '#978a66', '--pt-b-hi': '#fbf5e3', '--tx-wood': '.6', '--tx-felt': '.5', '--tx-velvet': '.12', '--tx-pearl': '0', '--tbl-a': '#4a3220', '--tbl-b': '#170e07', '--ui-acc': '#e9b765' },
    bordo: { '--frame': '#322c2c', '--frame-hi': '#625858', '--frame-lo': '#121010', '--field': '#6a1f2c', '--recess': '#4a121c', '--pt-a': '#d7b46a', '--pt-a-lo': '#8a6a2a', '--pt-a-hi': '#f0d9a0', '--pt-b': '#efe6d6', '--pt-b-lo': '#9c917b', '--pt-b-hi': '#fffaf0', '--tx-wood': '.25', '--tx-felt': '.22', '--tx-velvet': '.62', '--tx-pearl': '0', '--tbl-a': '#3a2a2c', '--tbl-b': '#0f0a0b', '--ui-acc': '#e3c47e' },
    sedef: { '--frame': '#211c18', '--frame-hi': '#4c4138', '--frame-lo': '#080706', '--field': '#213a36', '--recess': '#142522', '--pt-a': '#9ec7c1', '--pt-a-lo': '#4d7a74', '--pt-a-hi': '#d5ece8', '--pt-b': '#f1ead9', '--pt-b-lo': '#a39a84', '--pt-b-hi': '#fffdf5', '--tx-wood': '.32', '--tx-felt': '.45', '--tx-velvet': '.2', '--tx-pearl': '.62', '--tbl-a': '#22302e', '--tbl-b': '#070b0a', '--ui-acc': '#a6dbd3' }
  };
  const SETS = {
    // Limuzin (7 Aralık 2026): varsayılan tahta, arka kabindeki ceviz balıksırtı tahtanın kendisi (game/giris-limuzin.js sahnesinden tools/tahta-ciz.py ile çekildi).
    lig: { name: tx('Limuzin'), desc: tx('Arka kabindeki ceviz balıksırtı tahta, krom orta menteşe ve iki toplama kutusu.'), price: 0, tier: 'foto', img: 'game/limuzin/tahta.webp', thumb: 'game/limuzin/tahta.webp', vars: { '--frame': V.ceviz['--frame'] }, swatch: '--frame',
      geo: { w: 1521, h: 934, cx: [86, 180, 274, 368, 463, 557, 792, 886, 980, 1075, 1169, 1263], pw: 94, top: 56, bot: 878, ph: 347, tray: [1374, 1496], tt: [29, 438], tb: [496, 905], os: 14, mid: 674 } },
    gul: { name: tx('Gül bahçesi'), desc: tx('Erik rengi çerçeve, çam yeşili keçe'), price: 20, vars: V.gul, swatch: '--frame' },
    ceviz: { name: tx('Ceviz'), desc: tx('Ceviz çerçeve, lacivert keçe'), price: 20, vars: V.ceviz, swatch: '--frame' },
    bordo: { name: tx('Bordo kadife'), desc: tx('Füme çerçeve, bordo keçe, altın kapılar'), price: 60, vars: V.bordo, swatch: '--frame' },
    sedef: { name: tx('Sedef kakma'), desc: tx('Abanoz çerçeve, sedef kapılar'), price: 60, vars: V.sedef, swatch: '--frame' }
  };
  // "Lig teması" seçiliyken tahta lige göre değişir (Limuzin: arka kabinin ceviz kaplaması esas): Basit ve Orta ceviz, Zor bordo, Usta sedef.
  const LTHEME = [null, V.ceviz, V.ceviz, V.bordo, V.sedef];

  // ---------- Aksesuarlar: pul, zar ve avatar (çekirdekteki tek "set" seçiminin dışında, oyunun kendi kaydında durur) ----------
  const PUL = {
    klasik: { name: tx('Fildişi ve kara mermer'), price: 0, c: [['#f4ecdd', '#b9a57c', '#c9b48a', '#4a3a22', 'mermer'], ['#1d1714', '#8c7a63', '#0b0806', '#efe4cf', 'mermer']] },   // Limuzin: kabindeki mermer pullara yakın fildişi ve abanoz
    ahsap: { name: tx('Şimşir ve ceviz'), price: 20, c: [['#e2b877', '#a97a3d', '#9a6a36', '#3a2410', 'ahsap'], ['#5a3418', '#b88a55', '#2c1608', '#f1dcbf', 'ahsap']] },
    mermer: { name: tx('Ak ve kara mermer'), price: 40, c: [['#f6f6f3', '#a3abbb', '#bcc2ce', '#1c2433', 'mermer'], ['#2b3140', '#8e9ab3', '#151923', '#eef1f7', 'mermer']] },
    sedef: { name: tx('Sedef ve zümrüt'), price: 60, c: [['#f7f0e6', '#b7a18a', '#c9b49c', '#2c2118', 'sedef'], ['#0e3a33', '#cfa945', '#07211d', '#f4ecd2', 'zumrut']] },
    altin: { name: tx('Altın ve gümüş'), price: 80, c: [['#e8bd4f', '#a67c1c', '#a87b17', '#4a3508', 'metal'], ['#8f97a6', '#e3e8f0', '#565d6b', '#161a22', 'metal']] }
  };
  const ZAR = {
    klasik: { name: tx('Fildişi zar'), price: 0, c: ['#fffdf6', '#efe3ca', '#3a2132', '#bca97f'] },
    kirmizi: { name: tx('Kırmızı zar'), price: 20, c: ['#d4382e', '#a81f17', '#ffffff', '#6e120d'] },
    gece: { name: tx('Gece zarı'), price: 40, c: ['#2a3f78', '#1b2a52', '#f2c230', '#0c1532'] },
    zumrut: { name: tx('Zümrüt zar'), price: 40, c: ['#1a7a64', '#0e5a4a', '#f4ecd2', '#06302a'] },
    altin: { name: tx('Altın zar'), price: 60, c: ['#f3cf6c', '#e0b040', '#3a2a08', '#a87b17'] }
  };
  const AV = {
    gul: { name: tx('Gül'), price: 0, bg: '#cf7f8e', d: '<circle cx="12" cy="12" r="7" fill="#fff" fill-opacity=".9"/><circle cx="12" cy="12" r="4.4" fill="#cf7f8e"/><circle cx="12" cy="12" r="2" fill="#fff"/>' },
    lale: { name: tx('Lale'), price: 0, bg: '#245548', d: '<path d="M12 4c2 2 4 4 4 7a4 4 0 0 1-8 0c0-3 2-5 4-7z" fill="#fff"/><path d="M12 15v5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' },
    hilal: { name: tx('Hilal'), price: 0, bg: '#1b2a52', d: '<path d="M15.5 4.5a8 8 0 1 0 0 15a6.4 6.4 0 1 1 0-15z" fill="#f2c230"/>' },
    yildiz: { name: tx('Yıldız'), price: 0, bg: '#6b4424', d: '<path d="M12 3.5l2.5 5.3 5.8.7-4.3 4 1.1 5.7-5.1-2.8-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z" fill="#f3cf6c"/>' },
    fincan: { name: tx('Fincan'), price: 15, bg: '#8a4654', d: '<path d="M6 8h10v4a5 5 0 0 1-10 0z" fill="#fff"/><path d="M16 9h1.6a2 2 0 0 1 0 4H16" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M5 19h12" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>' },
    zar: { name: tx('Zar'), price: 15, bg: '#1a7a64', d: '<rect x="5" y="5" width="14" height="14" rx="3.2" fill="#fff"/><g fill="#1a7a64"><circle cx="9" cy="9" r="1.5"/><circle cx="15" cy="9" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="9" cy="15" r="1.5"/><circle cx="15" cy="15" r="1.5"/></g>' },
    tac: { name: tx('Taç'), price: 30, bg: '#5c142c', d: '<path d="M4.5 17l-1-9 4.6 3.6L12 5.5l3.9 6.1L20.5 8l-1 9z" fill="#f3cf6c"/><path d="M5 19.5h14" stroke="#f3cf6c" stroke-width="1.8" stroke-linecap="round"/>' },
    nazar: { name: tx('Nazar'), price: 30, bg: '#e9eef5', d: '<circle cx="12" cy="12" r="8.5" fill="#1f4fa8"/><circle cx="12" cy="12" r="5.4" fill="#fff"/><circle cx="12" cy="12" r="3.2" fill="#63b6e6"/><circle cx="12" cy="12" r="1.5" fill="#10203f"/>' }
  };
  // ---------- Vitrin (game/vitrin.js): dünya salonları, lüks salonlar, ek pul, zar, avatar, bayraklar ----------
  const GV = window.GBV, LANG = (typeof I18N !== 'undefined' && I18N.lang) || 'tr';
  for (const id in GV.SETS) V[id] = GV.SETS[id].vars;
  // ---------- 3B tahta: İznik Sarayı (gerçek görsel; haneler görselin içinde çizili, oyun pulları görselin hanelerine oturur) ----------
  const IZ3 = { name: tx('✦ İznik Sarayı'), desc: tx('Bordo kadife, çini işlemeli 24 hane, lale motifli orta çubuk. Gerçek görselli 3B tahta.'), price: 250, tier: 'foto', img: 'game/img/tahta/iznik.webp', thumb: 'game/img/tahta/iznik_k.webp',
    vars: Object.assign({}, V.bordo), geo: { w: 1448, h: 1004, cx: [121, 222.5, 324.5, 426.8, 529.8, 633.8, 813.5, 916, 1017.5, 1119, 1223, 1326], pw: 102.6, top: 80, bot: 927, ph: 393, tray: [1389, 1418], tt: [104, 468], tb: [579, 911], os: 11, mid: 719 } };
  V.iznik3 = IZ3.vars;
  // Şablona göre üretilen görselli tahtalar (01_sablon/gulbaha_tahta_sablonu_temiz.png, 1620 x 1200): hepsinin geometrisi aynıdır.
  const TGEO = { w: 1620, h: 1200, cx: [0, 1, 2, 3, 4, 5].map(i => 56 + 112.833 * (i + .5)).concat([0, 1, 2, 3, 4, 5].map(i => 798 + 112.833 * (i + .5))), pw: 112.8, top: 56, bot: 1144, ph: 457, tray: [1483, 1564], tt: [76, 574], tb: [626, 1124], os: 14, mid: 765.5 };
  const F3 = (file, name, desc, ui) => ({ name: name, desc: desc, price: 250, tier: 'foto', img: 'game/img/tahta/' + file + '.webp', thumb: 'game/img/tahta/' + file + '_k.webp', vars: Object.assign({}, V.bordo, ui || {}), geo: TGEO });
  const MS3 = F3('misir', tx('✦ Antik Mısır'), tx('Bazalt ve altın çerçeve, lotus sütunları, kanatlı güneş kursu, lapis ve firuze haneler, lacivert kadife, bok böceği işlemeli orta çubuk. Gerçek görselli 3B tahta.'), { '--tbl-a': '#14203a', '--tbl-b': '#05080f', '--ui-acc': '#e8c060', '--frame': '#1a1408', '--frame-hi': '#c9a24a' });
  V.misir3 = MS3.vars;
  // ChatGPT'nin tek parça ürettiği Roma tahtası (1457 x 1079): haneleri görselden ölçüldü
  const RM3 = Object.assign(F3('roma', tx('✦ Roma İmparatorluğu'), tx('Carrara mermeri çerçeve, altın defne çelengi, kartal amblemli orta çubuk, porfir ve mermer haneler, imparator moru kadife. Gerçek görselli 3B tahta.'), { '--tbl-a': '#2a1428', '--tbl-b': '#0a0408', '--ui-acc': '#e8c060', '--frame': '#e9e2d4', '--frame-hi': '#c9a24a' }),
    { geo: { w: 1457, h: 1079, cx: [111, 209, 307, 405, 503, 601, 779, 877, 975, 1073, 1171, 1269], pw: 98, top: 68, bot: 1002, ph: 375, tray: [1332, 1395], tt: [96, 486], tb: [570, 974], os: 14, mid: 690 } });
  V.roma3 = RM3.vars;
  const YN3 = Object.assign(F3('yunan', tx('✦ Antik Yunan'), tx('Pişmiş toprak çerçeve, menderes bordür, baykuş amblemli siyah orta çubuk, siyah figürlü amfora ve palmet haneler, kum rengi keten. Gerçek görselli 3B tahta.'), { '--tbl-a': '#3a1e10', '--tbl-b': '#0e0705', '--ui-acc': '#e89a5a', '--frame': '#c8642e', '--frame-hi': '#e8a05a' }),
    { geo: { w: 1457, h: 1079, cx: [110, 210, 310, 411, 511, 610, 787, 886, 986, 1086, 1186, 1284], pw: 99, top: 70, bot: 1000, ph: 365, tray: [1342, 1405], tt: [96, 496], tb: [564, 964], os: 14, mid: 698 } });
  V.yunan3 = YN3.vars;
  const PR3 = Object.assign(F3('pers', tx('✦ Pers Sarayı'), tx('Hatem mozaik çerçeve, aslan ve güneş madalyonlu orta çubuk, firuze ve safran mineli haneler, koyu deniz yeşili kadife. Gerçek görselli 3B tahta.'), { '--tbl-a': '#0e2a2a', '--tbl-b': '#040c0c', '--ui-acc': '#f0b830', '--frame': '#c9a24a', '--frame-hi': '#f0d080' }),
    { geo: { w: 1457, h: 1079, cx: [113, 212, 311, 410, 511, 611, 787, 885, 985, 1083, 1182, 1282], pw: 99, top: 70, bot: 1000, ph: 372, tray: [1338, 1402], tt: [94, 492], tb: [562, 972], os: 14, mid: 698 } });
  V.pers3 = PR3.vars;
  const SL3 = Object.assign(F3('selcuklu', tx('✦ Selçuklu Yıldızı'), tx('Oyma ceviz çerçeve, firuze ve kobalt yıldız çinileri, yıldız rozetli orta çubuk, firuze çini ve fildişi alçı haneler, orman yeşili kadife. Gerçek görselli 3B tahta.'), { '--tbl-a': '#1e2a18', '--tbl-b': '#070b05', '--ui-acc': '#3ac8c0', '--frame': '#6a3a1c', '--frame-hi': '#c9a24a' }),
    { geo: { w: 1457, h: 1079, cx: [112, 211, 311, 410, 510, 609, 786, 884, 984, 1083, 1183, 1282], pw: 99, top: 72, bot: 998, ph: 368, tray: [1338, 1400], tt: [96, 492], tb: [562, 968], os: 14, mid: 697 } });
  V.selcuklu3 = SL3.vars;
  // ChatGPT'nin aynı yerleşimle ürettiği tahtalar (1457 x 1079): ortak geometri. Yeni tahta: G3('dosya', ad, açıklama, renkler, standart mı)
  const CGEO = { w: 1457, h: 1079, cx: [112, 211, 311, 410, 510, 610, 786, 885, 984, 1083, 1183, 1282], pw: 99, top: 70, bot: 1000, ph: 370, tray: [1338, 1402], tt: [96, 492], tb: [562, 968], os: 14, mid: 697 };
  const G3L = [];
  const G3 = (file, name, desc, ui, std, geo) => { const st = Object.assign(F3(file, name, desc, ui), { geo: geo || CGEO }); if (std) st.price = 150; SETS[file + '3'] = st; V[file + '3'] = st.vars;
    G3L.push({ id: file + '3', p: { id: 'tahta_' + file, name: name, desc: tx('Gerçek görselli 3B tahta.'), price: std ? '₺29,99' : '₺49,99', give: { set: [file + '3'] }, shelf: 'tas', owned: () => Kit.eco.owns(file + '3') } }); };
  {   // çarşıdaki sıra: lig teması, oyuncunun dilinin salonu, klasik tahtalar, lüks salonlar, öteki kültürler
    const base = Object.assign({}, SETS), mine = Object.keys(GV.SETS).filter(id => GV.SETS[id].lang === LANG), lux = Object.keys(GV.SETS).filter(id => GV.SETS[id].tier === 'luks'), rest = Object.keys(GV.SETS).filter(id => mine.indexOf(id) < 0 && lux.indexOf(id) < 0);
    Object.keys(SETS).forEach(k => delete SETS[k]);
    SETS.lig = base.lig; SETS.iznik3 = IZ3; SETS.misir3 = MS3; SETS.roma3 = RM3; SETS.yunan3 = YN3; SETS.pers3 = PR3; SETS.selcuklu3 = SL3; mine.forEach(id => { SETS[id] = GV.SETS[id]; SETS[id].desc = tx('Senin dilinin salonu.') + ' ' + SETS[id].desc; });
    ['gul', 'ceviz', 'bordo', 'sedef'].forEach(id => { SETS[id] = base[id]; }); lux.concat(rest).forEach(id => { SETS[id] = GV.SETS[id]; });
  }
  Object.assign(PUL, GV.PUL); Object.assign(ZAR, GV.ZAR); Object.assign(AV, GV.AV);

  // ---------- Yalnız pakette (kullanıcı, 20 Kasım 2026: "bazı tahtalar, zarlar sadece pakette olsun; listeden kaldır ama pakette görülebilsin") ----------
  // pk: öğenin satıldığı karışık paket. Tek tek satılmaz, çarşı listelerinde görünmez, hediye edilmez; paketin "İçindekiler" bölümünde görünür.
  // Alınınca "Sahip olduklarım"da ve rafların "Kullan" düğmesinde yer alır; oyuncu tek tek seçip kullanır.
  const PKS = (id, pk, name, desc, o, pat, patc) => { SETS[id] = { name: name, desc: desc, price: 50, pk: pk, pat: pat, patc: patc, vars: GV.vars(o), swatch: '--frame' }; V[id] = SETS[id].vars; };
  PKS('pk_nar', 'karma10', tx('Nar bahçesi'), tx('Bordo çerçeve, koyu yeşil keçe, nar kakmaları.'), { frame: '#4a1820', field: '#1f3a2c', a: '#c8323c', b: '#f1e6d0', tbl: ['#3a1418', '#0e0506'], acc: '#f08a8a', pf: 0.55, pc: 0.12 }, 'kakma', ['#c8323c', '#2e8a5a', '#f1e6d0', '#e0b04a']);
  PKS('pk_ege', 'karma10', tx('Ege mavisi'), tx('Badana beyazı çerçeve, deniz mavisi zemin, mavi çiniler.'), { frame: '#e8e2d4', field: '#145a7a', a: '#2a7fb8', b: '#f6f2e8', tbl: ['#22344f', '#0a111c'], acc: '#7fc2f0', tx: [0.1, 0.4, 0.15, 0], pf: 0.75, pc: 0.08 }, 'azulejo', ['#1d5fa0']);
  PKS('pk_kahve', 'karma10', tx('Kahve köşesi'), tx('Koyu ceviz çerçeve, oyma süs, kahve rengi zemin.'), { frame: '#3b2416', field: '#2a1a10', a: '#b07a3c', b: '#efe2c8', tbl: ['#2e1d12', '#0d0805'], acc: '#e2b77a', tx: [0.6, 0.4, 0.15, 0], pf: 0.42, pc: 0 }, 'oyma', ['#d9b07a']);
  PKS('pk_lavanta', 'karma20', tx('Lavanta tarlası'), tx('Mor çerçeve, sarmaşık ve lavanta dalları.'), { frame: '#3a2c4a', field: '#2d2440', a: '#9a7cc8', b: '#efe8f6', tbl: ['#2a2036', '#0c0912'], acc: '#c8b0f0', pf: 0.8, pc: 0 }, 'sarmasik', ['#6a8a5a', '#b9a0e0']);
  PKS('pk_gece', 'karma20', tx('Gece kakması'), tx('Gece mavisi çerçevede altın yıldız örgüsü.'), { frame: '#0f1626', field: '#14203a', a: '#c9a24a', b: '#e8ecf4', tbl: ['#141c30', '#05080f'], acc: '#e8c868', pf: 0.7, pc: 0.12 }, 'yildiz8', ['#c9a24a', '#e8ecf4']);
  PKS('pk_zeytin', 'karma20', tx('Zeytinlik'), tx('Taş çerçeve, zeytin dalları, zeytin yeşili zemin.'), { frame: '#5a5034', field: '#3a4428', a: '#8a9a4a', b: '#efe8d0', tbl: ['#3a3424', '#11100a'], acc: '#d9d08e', tx: [0.2, 0.45, 0.15, 0], pf: 0.5, pc: 0.12 }, 'zeytin', ['#8a9a5a', '#3a4424']);
  PKS('pk_kiraz', 'karma20', tx('Kiraz lakesi'), tx('Vişne lake çerçeve, kiraz çiçekleri, mürdüm zemin.'), { frame: '#2a0a10', field: '#1f1a2a', a: '#e88aa8', b: '#f4ecdc', tbl: ['#2a141c', '#0b0508'], acc: '#f3b7c6', tx: [0.12, 0.35, 0.2, 0], pf: 0.7, pc: 0.2 }, 'sakura', ['#f3b7c6', '#e8c065']);
  PKS('pk_bakir', 'karma20', tx('Bakır atölyesi'), tx('Dövme bakır çerçeve, meander bordür, petrol yeşili zemin.'), { frame: '#5a2e18', field: '#1d2a2a', a: '#c87a3c', b: '#efe2cc', tbl: ['#3a2014', '#0d0705'], acc: '#e8a26a', tx: [0.3, 0.4, 0.15, 0], pf: 0.65, pc: 0.1 }, 'meander', ['#d98a4a']);
  PKS('pk_firuze', 'karma20', tx('Firuze kubbe'), tx('Firuze çini çerçeve, laleler, koyu deniz yeşili zemin.'), { frame: '#1e4a54', field: '#123438', a: '#3ab0b0', b: '#f4eedc', tbl: ['#18343a', '#060f11'], acc: '#7ad8d8', pf: 0.6, pc: 0.14 }, 'lale', ['#f4eedc', '#c8423a', '#3ab0b0']);
  const PKP = (id, pk, name, c) => { PUL[id] = { name: name, price: 40, pk: pk, c: c }; };
  PKP('pk_nar', 'karma10', tx('Nar ve fildişi'), [['#f6efe2', '#c9b49a', '#cbb9a2', '#3a2a1a', 'sedef'], ['#9a1c2a', '#e88a96', '#4d0a12', '#ffe2e6', null]]);
  PKP('pk_ege', 'karma10', tx('Beyaz ve lacivert'), [['#f4f6f8', '#a8b4c4', '#c0c8d4', '#18243a', 'mermer'], ['#1a3a6a', '#7aa0d8', '#0c1c3a', '#e8f0fa', null]]);
  PKP('pk_fistik', 'karma10', tx('Fıstık ve ceviz'), [['#b8c46a', '#7a8a34', '#6a7a2a', '#2a3010', null], ['#4a2c18', '#a07a50', '#24140a', '#f0dcc0', 'ahsap']]);
  PKP('pk_lavanta', 'karma20', tx('Lavanta ve mor'), [['#ece4f6', '#b6a4d4', '#c4b4e0', '#2a2040', null], ['#5a3a8a', '#b49ae0', '#2a1a4a', '#f0e8ff', null]]);
  PKP('pk_gece', 'karma20', tx('Altın ve gece'), [['#e8c868', '#a8842a', '#a8842a', '#3a2a08', 'metal'], ['#14203a', '#5a6a8a', '#080e1c', '#e8ecf4', null]]);
  PKP('pk_zeytin', 'karma20', tx('Zeytin ve taş'), [['#c8c8a0', '#8a8a5a', '#8a8a64', '#2a2a14', 'mermer'], ['#3a4428', '#8a9a5a', '#1c2214', '#eef0d8', null]]);
  PKP('pk_kiraz', 'karma20', tx('Kiraz ve vişne'), [['#f8e4ea', '#e0a8b8', '#d8a8b4', '#4a1a28', null], ['#8a1a3a', '#e88aa8', '#4a0a1c', '#ffe4ec', null]]);
  PKP('pk_bakir', 'karma20', tx('Bakır ve petrol'), [['#d9894a', '#9a5a2a', '#8a4a1c', '#2a1408', 'metal'], ['#2a3a3a', '#7a9a9a', '#141e1e', '#e4f0f0', null]]);
  PKP('pk_firuze', 'karma20', tx('Firuze ve fildişi'), [['#4ac0c0', '#1e7a7a', '#1a6a6a', '#082a2a', 'sedef'], ['#f4eedc', '#c9b48a', '#c8b88e', '#2a2014', null]]);
  const PKZ = (id, pk, name, c) => { ZAR[id] = { name: name, price: 30, pk: pk, c: c }; };
  PKZ('pk_nar', 'karma10', tx('Nar zarı'), ['#c8323c', '#9a1c2a', '#f6efe2', '#5a0a12']);
  PKZ('pk_ege', 'karma10', tx('Ege zarı'), ['#2a6ab0', '#1a4a8a', '#ffffff', '#0c2a5a']);
  PKZ('pk_lavanta', 'karma20', tx('Lavanta zarı'), ['#9a7cc8', '#7a5ca8', '#ffffff', '#3a2a5a']);
  PKZ('pk_bakir', 'karma20', tx('Bakır zar'), ['#d9894a', '#b0662a', '#2a1408', '#6a3a14']);
  PKZ('pk_firuze', 'karma20', tx('Firuze zar'), ['#3ab0b0', '#1e8a8a', '#f4eedc', '#0a3a3a']);
  PKZ('pk_gece', 'karma20', tx('Gece zarı · altın benekli'), ['#1a2a4a', '#0f1a30', '#e8c868', '#050a18']);
  // Paket avatarları (yalnız Karışık paketlerde): altın çerçeveli madalyon görselleri. Kimlikler eski hâliyle kaldı, alanlar kaybetmesin.
  const PKA = (id, pk, name, file) => { AV[id] = { name: name, price: 20, pk: pk, bg: '#1d1f24', img: 'game/img/av/m/' + file + '.webp' }; };
  PKA('pk_nar', 'karma10', tx('Madalyon · Nar'), 'nar'); PKA('pk_marti', 'karma10', tx('Madalyon · Aslan'), 'aslan');
  PKA('pk_lavanta', 'karma20', tx('Madalyon · Lale'), 'lale'); PKA('pk_dolunay', 'karma20', tx('Madalyon · Hilal ve yıldız'), 'hilal_yildiz');
  PKA('pk_zeytin', 'karma20', tx('Madalyon · Kahve'), 'kahve'); PKA('pk_fener', 'karma20', tx('Madalyon · Tavus'), 'tavus');
  // ---------- VIP görünüm (kit/vip.js): yalnız Kulüp üyelerine; satılmaz, hediye edilmez. Üyelik bitince seçim varsayılana döner ----------
  const vipOn = () => !!(Kit.vip && Kit.vip.on());
  const vipEsya = () => !!(Kit.vip && (Kit.vip.gorunum ? Kit.vip.gorunum() : Kit.vip.on()));   // VIP görünüm öğeleri: üyelikle; yayın öncesi önizlemede (TUM_ESYA) herkese
  const VIPSET = { name: tx('✦ VIP salonu'), desc: tx('Siyah lake çerçevede altın rumi, zümrüt kadife, altın ve fildişi haneler, mum ışığı. Yalnız VIP üyelerine.'), price: 0, tier: 'vip', vip: true, scene: 'saray', mat: ['metal', 'sedef'], pat: 'rumi', patc: ['#d9b04c', '#fff1c4'], swatch: '--frame',
    vars: GV.vars({ frame: '#0d0b0a', field: '#0f2c24', a: '#dcb455', b: '#efe6d2', tbl: ['#1e170e', '#050403'], acc: '#f0cf6a', tx: [0.2, 0.3, 0.55, 0], pf: 0.9, pc: 0 }) };
  { const o = Object.assign({}, SETS); Object.keys(SETS).forEach(k => delete SETS[k]); SETS.lig = o.lig; SETS.vip = VIPSET; Object.assign(SETS, o); }   // çarşıda lig temasından hemen sonra
  V.vip = VIPSET.vars;
  PUL.vip = { name: tx('✦ VIP altın ve oniks'), price: 0, tier: 'vip', vip: true, c: [['#f0c95a', '#a67c1c', '#a87b17', '#4a3508', 'metal'], ['#16161a', '#d4ae52', '#050506', '#f4e3a8', 'mermer']] };
  ZAR.vip = { name: tx('✦ VIP zarı'), price: 0, tier: 'vip', vip: true, c: ['#34343c', '#141418', '#f3cf6c', '#000000'] };
  AV.vip = { name: tx('✦ VIP tacı'), price: 0, tier: 'vip', vip: true, bg: 'radial-gradient(circle at 35% 30%,#3a3024,#0a0806)', d: '<path d="M4.5 16l-1-8.5 4.6 3.4L12 5l3.9 5.9L20.5 7.5l-1 8.5z" fill="#f0c860"/><circle cx="12" cy="5" r="1.3" fill="#fff3c4"/><circle cx="3.5" cy="7.5" r="1" fill="#fff3c4"/><circle cx="20.5" cy="7.5" r="1" fill="#fff3c4"/><path d="M5 18.8h14" stroke="#f0c860" stroke-width="1.8" stroke-linecap="round"/>' };
  // ---------- 3B koleksiyon: yüklenen gerçek görseller (game/img). En üst basamak; c yalnız önizleme ve yedek renktir ----------
  const applySet0 = Kit.eco.applySet;
  const IMG = 'game/img/', GLB = 'game/glb/';
  // ---------- Avatarlar: anonim siluetler (bedava; kimliğini göstermek istemeyen için) ve özel karakter portreleri (satılık, gerçek görsel) ----------
  const SIL = (d) => '<g fill="#fff">' + d + '</g>';
  Object.assign(AV, {
    a_fes: { name: tx('Anonim · Fesli'), price: 0, bg: 'linear-gradient(150deg,#7a1f2e,#2a0a12)', d: SIL('<path d="M8.6 3.6h6.8l.9 4.4H7.7z" fill="#e2453f"/><path d="M15.4 3.6l1.6 1.2-.7 3.2z" fill="#111"/><ellipse cx="12" cy="10.6" rx="3.6" ry="3.9"/><path d="M4.5 21c.6-4.2 3.6-6.4 7.5-6.4s6.9 2.2 7.5 6.4z"/>') },
    a_kasket: { name: tx('Anonim · Kasketli'), price: 0, bg: 'linear-gradient(150deg,#3a4552,#11161c)', d: SIL('<path d="M7.2 8.4c.4-2.8 2.4-4.2 4.8-4.2s4.4 1.4 4.8 4.2l2.2.8-2.4.4H7.2z" fill="#b9c2cc"/><ellipse cx="12" cy="11.2" rx="3.6" ry="3.7"/><path d="M4.5 21c.6-4.2 3.6-6.4 7.5-6.4s6.9 2.2 7.5 6.4z"/>') },
    a_ortu: { name: tx('Anonim · Örtülü'), price: 0, bg: 'linear-gradient(150deg,#245548,#0b231c)', d: SIL('<path d="M12 3.4c-4 0-6.4 3.2-6.4 7 0 2.6 1 4.4 2.4 5.6-2.2 1-3.4 2.8-3.6 5h15.2c-.2-2.2-1.4-4-3.6-5 1.4-1.2 2.4-3 2.4-5.6 0-3.8-2.4-7-6.4-7z" fill="#cfe8dc"/><ellipse cx="12" cy="10.8" rx="2.9" ry="3.3"/>') },
    a_maske: { name: tx('Anonim · Maskeli'), price: 0, bg: 'linear-gradient(150deg,#4b2a6e,#170a26)', d: SIL('<path d="M3.5 9.5c2.6-1.6 5.6-1.6 8.5.2 2.9-1.8 5.9-1.8 8.5-.2-.3 3.6-2.6 5.6-5.2 5.6-1.6 0-2.6-.8-3.3-1.8-.7 1-1.7 1.8-3.3 1.8-2.6 0-4.9-2-5.2-5.6z" fill="#f2d48a"/><ellipse cx="8.3" cy="11.6" rx="1.6" ry="1.1" fill="#170a26"/><ellipse cx="15.7" cy="11.6" rx="1.6" ry="1.1" fill="#170a26"/><path d="M19.5 9.2c1.4-2.6 2.2-4.4 1.8-6.2" stroke="#e2453f" stroke-width="1.3" fill="none"/>') },
    a_sarik: { name: tx('Anonim · Sarıklı'), price: 0, bg: 'linear-gradient(150deg,#1d3f80,#0a1530)', d: SIL('<path d="M6.6 8.2c0-3 2.4-4.8 5.4-4.8s5.4 1.8 5.4 4.8c0 .8-.4 1.3-1 1.5H7.6c-.6-.2-1-.7-1-1.5z" fill="#f6f1e6"/><circle cx="12" cy="5.6" r=".9" fill="#e2453f"/><ellipse cx="12" cy="12" rx="3.4" ry="3.5"/><path d="M4.5 21c.6-4.2 3.6-6.4 7.5-6.4s6.9 2.2 7.5 6.4z"/>') },
    a_kukuleta: { name: tx('Anonim · Kukuletalı'), price: 0, bg: 'linear-gradient(150deg,#2a2a30,#08080a)', d: SIL('<path d="M12 3c-4.4 0-7 3.6-7 8 0 2.4.8 4 1.8 5.2-1.4 1.2-2.2 2.8-2.3 4.8h15c-.1-2-.9-3.6-2.3-4.8 1-1.2 1.8-2.8 1.8-5.2 0-4.4-2.6-8-7-8z" fill="#5a5a66"/><ellipse cx="12" cy="11.6" rx="3.2" ry="3.6" fill="#08080a"/><circle cx="10.7" cy="11.4" r=".55" fill="#9fe3ff"/><circle cx="13.3" cy="11.4" r=".55" fill="#9fe3ff"/>') }
  });
  const K3 = (id, name, free) => { AV[id] = { name: name, price: free ? 0 : 120, tier: 'foto', bg: '#2a1a12', img: IMG + 'av/' + id.slice(2) + '.webp' }; };
  K3('k_pasa', tx('✦ Paşa')); K3('k_sultan', tx('✦ Sultan hanım')); K3('k_beyefendi', tx('Genç beyefendi'), 1); K3('k_kizil', tx('✦ Kızıl saçlı hanım'));
  K3('k_usta', tx('✦ Kahveci usta')); K3('k_ortulu', tx('Mavi örtülü hanım'), 1); K3('k_kasketli', tx('Kasketli delikanlı'), 1); K3('k_nine', tx('Nine'), 1);
  // Modern 3B avatarlar (kullanıcının ChatGPT ile ürettiği 1024 px görseller, 256 px'e kırpıldı; game/img/av/x). Hepsi satılık; tek tek 120 inci ya da paketle.
  const MV = (file, name) => { AV['x_' + file] = { name: name, price: 120, tier: 'modern', bg: '#1a1a22', img: IMG + 'av/x/' + file + '.webp' }; };
  MV('oyuncu', tx('✦ E-sporcu kız')); MV('yayinci', tx('✦ Yayıncı')); MV('dj', tx('✦ DJ')); MV('kaykay', tx('✦ Kaykaycı')); MV('rapci', tx('✦ Rapçi'));
  MV('futbolcu', tx('✦ Futbolcu')); MV('basketbol', tx('✦ Basketbolcu')); MV('tenis', tx('✦ Tenisçi')); MV('boks', tx('✦ Boksör')); MV('yuzucu', tx('✦ Yüzücü'));
  MV('barista', tx('✦ Barista')); MV('sef', tx('✦ Şef')); MV('astronot', tx('✦ Astronot')); MV('bilim', tx('✦ Bilim insanı'));
  MV('pilot', tx('✦ Pilot')); MV('korsan', tx('✦ Korsan kaptan')); MV('elf', tx('✦ Elf okçu'));
  // 66 avatarlık paketten 49 yeni avatar (21 Kasım 2026), 10 tema
  MV("steampunk_mucit", tx("✦ Steampunk Mucit")); MV("buyucu", tx("✦ Göksel Büyücü")); MV("pusula_kasifi", tx("✦ Pusula Kâşifi")); MV("retro_havaci", tx("✦ Retro Havacı")); MV("veba_doktoru", tx("✦ Veba Doktoru")); MV("kul_hayaleti", tx("✦ Kül Hayaleti")); MV("porselen_kabus", tx("✦ Porselen Kâbus")); MV("bataklik_ruhu", tx("✦ Bataklık Ruhu")); MV("kul_krali", tx("✦ Kül Kralı")); MV("komik_sef", tx("✦ Kahkaha Atan Şef")); MV("komik_soytari", tx("✦ Muzip Soytarı")); MV("komik_lama", tx("✦ Havalı Lama")); MV("komik_robot", tx("✦ Neşeli Robot")); MV("komik_kurbaga", tx("✦ Kral Kurbağa")); MV("huzunlu_mucit", tx("✦ Ağlamaklı Mucit")); MV("yagmurda_huzunlu_kadin", tx("✦ Yağmurdaki Kadın")); MV("yalniz_bilge", tx("✦ Yalnız Bilge")); MV("kirik_kalpli_robot", tx("✦ Üzgün Robot")); MV("huzunlu_kurt", tx("✦ Hüzünlü Kurt")); MV("kizgin_punk", tx("✦ Öfkeli Punk Kadın")); MV("kizgin_ronin", tx("✦ Öfkeli Ronin")); MV("kizgin_siberpunk", tx("✦ Öfkeli Siberpunk Tamirci")); MV("kizgin_dovuscu", tx("✦ Öfkeli Dövüşçü")); MV("kizgin_kurbaga_kral", tx("✦ Öfkeli Kurbağa Kral")); MV("uzgun_punk", tx("✦ Hüzünlü Punk")); MV("uzgun_samuray", tx("✦ Yorgun Samuray")); MV("uzgun_siberpunk", tx("✦ Hüzünlü Siberpunk")); MV("uzgun_sampiyon", tx("✦ Yaralı Şampiyon")); MV("uzgun_kurbaga_kral", tx("✦ Üzgün Kurbağa Kral")); MV("gelecek_siber_orakul", tx("✦ Siber Orakül")); MV("gelecek_android", tx("✦ Neon Android")); MV("gelecek_uzay_kasifi", tx("✦ Uzay Kâşifi")); MV("gelecek_holografik_mimar", tx("✦ Holografik Mimar")); MV("gelecek_kuantum_pilotu", tx("✦ Kuantum Pilotu")); MV("mezopotamya_basrahibe", tx("✦ Mezopotamyalı Başrahibe")); MV("yunan_hopliti", tx("✦ Yunan Hopliti")); MV("misir_kralicesi", tx("✦ Mısır Kraliçesi")); MV("roma_filozofu", tx("✦ Roma Filozofu")); MV("kelt_druidi", tx("✦ Kelt Druidi")); MV("ortacag_ozan", tx("✦ Gezgin Ozan")); MV("ortacag_sifaci", tx("✦ Şifacı Kadın")); MV("ortacag_savasci", tx("✦ Zırhlı Savaşçı")); MV("ortacag_okcu", tx("✦ Kadın Okçu")); MV("ortacag_bilge", tx("✦ Yaşlı Bilge")); MV("neon_hacker", tx("✦ Neon Hacker")); MV("yapay_zeka_robotu", tx("✦ Yapay Zekâ Robotu")); MV("dijital_operator", tx("✦ Dijital Operatör")); MV("holografik_dj", tx("✦ Holografik DJ")); MV("sanal_evren_kasifi", tx("✦ Sanal Evren Kâşifi"));
  // Tintema koleksiyonu (kullanıcının yüklediği 48'lik paketten 47 avatar, 22 Kasım 2026): İznik renkleriyle çizilmiş özgün karakterler;
  // atölye ve çarşı halkı, dünya kültürlerinden esinlenen tasarımcılar, teknoloji karakterleri. 4'ü bedava. Görseller 256 px (game/img/av/t).
  // Paketteki 'kuresel_yonbul' alınmadı: kutsal sayılan bir başlık taşıyor, paketin kendi notu da hassas sembollerde uzman gözden geçirmesi istiyor.
  const TV = (file, name, price) => { AV['t_' + file] = { name: name, price: price == null ? 150 : price, tier: 'tintema', bg: '#1b1626', img: IMG + 'av/t/' + file + '.webp' }; };
  TV('ucgen', tx('Tintema'), 0); TV('cirak', tx('Çini çırağı'), 0); TV('cayci', tx('Çaycı'), 0); TV('kedi', tx('Çarşı kedisi'), 0);
  TV('ciniustasi', tx('Çini ustası'), 60); TV('bakirci', tx('Bakırcı'), 60); TV('hattat', tx('Hattat'), 60); TV('dokumaci', tx('Halı dokumacısı'), 60);
  TV('sedefkar', tx('Sedefkâr'), 60); TV('sahaf', tx('Sahaf'), 60); TV('camci', tx('Camcı'), 60); TV('dede', tx('Kahvehane dedesi'), 60);
  TV('gana_bronz', tx('Bronz ustası'), 90); TV('and_dokumaci', tx('And dokumacısı'), 90); TV('kuzey_cam', tx('Kuzeyli cam tasarımcısı'), 90); TV('hind_geometri', tx('Geometri sanatçısı'), 90);
  TV('afrika_bilge', tx('Boncuk ustası'), 90); TV('ipekyolu_sanatci', tx('İpek yolu sanatçısı'), 90); TV('nil_mucevher', tx('Nil mücevhercisi'), 90); TV('japon_seramik', tx('Seramik sanatçısı'), 90);
  TV('kutup_gezgin', tx('Kutup gezgini'), 90); TV('afrika_dijital', tx('Afro-fütürist tasarımcı'), 90); TV('meksika_muzisyen', tx('Meksikalı müzisyen'), 90); TV('kuzey_isik', tx('Kuzey ışığı'), 90);
  TV('okyanusya_cicek', tx('Okyanusya çiçeği'), 90); TV('basusta', tx('✦ Baş usta')); TV('nakkas', tx('✦ Nakkaş')); TV('pars', tx('✦ Pars bey'));
  TV('kaplan', tx('✦ Kaplan bey')); TV('incidalgici', tx('✦ İnci dalgıcı')); TV('sarraf', tx('✦ Sarraf')); TV('muneccim', tx('✦ Müneccim'));
  TV('mimar', tx('✦ Mimar')); TV('porselen', tx('✦ Porselen android')); TV('simurg', tx('✦ Simurg')); TV('seyyah', tx('✦ Seyyah'));
  TV('sultan', tx('✦ Sultan')); TV('neon_dj', tx('✦ Neon DJ')); TV('ar_tasarimci', tx('✦ Artırılmış gerçeklik tasarımcısı')); TV('porselen_robot', tx('✦ Porselen robot'));
  TV('kuantum_bilge', tx('✦ Kuantum bilgesi')); TV('uzay_gezgin', tx('✦ Uzay gezgini')); TV('eko_tasarimci', tx('✦ Eko tasarımcı')); TV('dijital_mimar', tx('✦ Dijital mimar'));
  TV('robotik_usta', tx('✦ Robotik ustası')); TV('sampiyon', tx('✦ Bilge nine'), 200); TV('usta_nisan', tx('✦ Üstat'), 200);
  // Madalyon avatarlar (v5 paketinden; altın çerçeveli düz çizim): inciyle tek tek
  const M3 = (id, file, name) => { AV[id] = { name: name, price: 25, bg: '#1d1f24', img: IMG + 'av/m/' + file + '.webp' }; };
  M3('m_aslan', 'aslan', tx('Madalyon · Aslan')); M3('m_gul', 'gul', tx('Madalyon · Gül')); M3('m_hilal', 'hilal_yildiz', tx('Madalyon · Hilal ve yıldız')); M3('m_kahve', 'kahve', tx('Madalyon · Kahve'));
  M3('m_lale', 'lale', tx('Madalyon · Lale')); M3('m_nar', 'nar', tx('Madalyon · Nar')); M3('m_tac', 'sultan_tac', tx('Madalyon · Taç')); M3('m_tavus', 'tavus', tx('Madalyon · Tavus'));
  // ---------- Anlatıcı sesleri: anonim olanlar bedava (cihazın konuşma motoru, ton ve hız ayarlı); karakter sesleri satılık, kendi sözleriyle konuşur ----------
  const L0 = { basla: tx('Maç başlıyor. Bol şans!'), cift: tx('Çift geldi!'), kirildin: tx('Pulun kırıldı: yolun uzadı.'), kirdin: tx('Kırdın: rakibin yolu uzadı.'), mars: tx('Mars!'), oyun_kazan: tx('Bu oyun senin.'), oyun_kaybet: tx('Bu oyunu rakip aldı.'), mac_kazan: tx('Tebrikler, maçı kazandın!'), mac_kaybet: tx('Maç bitti. Bir dahaki sefere.') };
  const SES = {
    // Anlatıcılar sadeleştirildi (kullanıcı, 20 Kasım 2026: "insan seslerini azaltalım, düzgün çalışan birkaç tane; standart ücretsiz, kalanlar ücretli").
    // Ton ve hız cihazlarda doğal duyulan aralıkta (ton 0,8-1,2; hız 0,85-1,15); uç değerler birçok telefonda bozuk ya da robot gibi çıkıyordu.
    an_sakin: { name: tx('Standart'), price: 0, v: { rate: 1.0, pitch: 1.0, g: 'f', vi: 0 }, L: L0 },
    s_pasa: { name: tx('✦ Paşa'), price: 60, tier: 'foto', av: 'k_pasa', v: { rate: 0.9, pitch: 0.82, g: 'm', vi: 0 }, L: { basla: tx('Buyurun bakalım, hünerinizi görelim.'), cift: tx('Çift geldi efendim.'), kapi: tx('İşte kale gibi bir kapı.'), mars: tx('Mars! Paşalara layık.'), kapili: tx('Kapılı mars! Tarihe geçer bu.'), oyun_kazan: tx('Aferin, bu oyun sizin.'), oyun_kaybet: tx('Olur böyle şeyler, toparlanırız.'), mac_kazan: tx('Tebrikler! Bu zafer size yakıştı.'), mac_kaybet: tx('Yenilgi de bir derstir evladım.') } },
    s_nine: { name: tx('✦ Nine'), price: 60, tier: 'foto', av: 'k_nine', v: { rate: 0.88, pitch: 1.12, g: 'f', vi: 1 }, L: { basla: tx('Hadi yavrum, Allah kolaylık versin.'), cift: tx('Çift gelmiş yavrum.'), kapi: tx('Ne güzel kapamışsın, aferin.'), mars: tx('Mars! Kuzum benim!'), kapili: tx('Kapılı mars! Gözüm aydın!'), oyun_kazan: tx('Aferin benim akıllı torunuma.'), oyun_kaybet: tx('Üzülme kuzum, bir dahakine.'), mac_kazan: tx('Aferin! Maçı kazandın yavrum.'), mac_kaybet: tx('Canın sağ olsun, yine oynarız.') } },
    s_kasketli: { name: tx('✦ Kasketli delikanlı'), price: 60, tier: 'foto', av: 'k_kasketli', v: { rate: 1.12, pitch: 1.05, g: 'm', vi: 1 }, L: { basla: tx('Hadi bakalım, göster kendini!'), cift: tx('Çift geldi koçum!'), kapi: tx('Kapıyı çaktın, efsane!'), mars: tx('Mars! Bitirdin onu!'), kapili: tx('Kapılı mars! Olay bu!'), oyun_kazan: tx('Bu oyun bizim, devam!'), oyun_kaybet: tx('Takma, ikinci yarı bizim.'), mac_kazan: tx('Şampiyon sensin!'), mac_kaybet: tx('Rövanş şart!') } },
  };
  // ---------- Ağız (14 Aralık 2026; söz havuzu ve tablo çekirdekte: kit/agiz.js) ----------
  // Kibar bedava, ötekiler incinle; tek maçlık hediye türü olarak da çıkar. Sözü olayı yaşayan taraf söyler (kazanan, kıran, çift atan).
  // Maçın ağzı maç başında G.agiz'e yazılır: oyunu başlatanın seçimi bütün maç boyunca geçerlidir. Yalnız Türkçe arayüzde konuşur.
  const AGI = window.AGIZ || { AGZ: { yok: { ad: 'Yok', en: 'None', price: 0 } }, SOZ: {}, OLAY: {}, SES: {} };
  const AGZ = {}; Object.keys(AGI.AGZ).forEach(id => { const a = AGI.AGZ[id]; AGZ[id] = { name: (a.price ? '✦ ' : '') + (LANG === 'tr' ? a.ad : a.en), price: a.price, d: a.d }; if (a.price) AGZ[id].tier = 'foto'; });
  const AGZ_SOZ = AGI.SOZ, AGZ_OLAY = AGI.OLAY, AGZ_SES = AGI.SES;
  const agzSec = (id, olay) => { const P = AGZ_SOZ[id] && AGZ_SOZ[id][olay]; if (!P) return ''; const son = (ui.agzSon = ui.agzSon || {}), k = id + olay;
    let i = Math.floor(Math.random() * P.length); if (P.length > 1 && i === son[k]) i = (i + 1) % P.length; son[k] = i; return P[i]; };
  function agzSoyle(id, olay, taraf, ek) {
    const line = agzSec(id, olay); if (!line) return false; const h = AGZ_SES[id] || [1, 1];
    Kit.voiceOpt = { rate: h[0], pitch: taraf ? h[1] * .92 : h[1] * 1.04, g: taraf ? 'm' : 'f', vi: taraf ? 1 : 0 };
    Kit.speak(line + (ek ? ' ' + ek : ''), 'now'); setTimeout(applyVoice, 6000); return true;
  }
  // ---------- Taş sesleri: pul konunca, toplanınca ve zar atılınca; kodla üretilir (dosya yok) ----------
  const TSK = {
    ahsap: { name: tx('Anonim · Klasik ahşap'), price: 0 },
    kece: { name: tx('Anonim · Yumuşak keçe'), price: 0 },
    mermer: { name: tx('✦ Mermer'), price: 40, tier: 'luks' },
    kristal: { name: tx('✦ Kristal'), price: 60, tier: 'luks' },
    altin: { name: tx('✦ Altın'), price: 60, tier: 'luks' },
    kiraathane: { name: tx('✦ Kıraathane'), price: 80, tier: 'luks' }
  };
  const P3 = (id, name, a, b, c) => { PUL[id] = { name: name, price: 200, tier: 'foto', img: [IMG + 'pul/' + a + '.webp', IMG + 'pul/' + b + '.webp'], c: c }; };
  P3('p3saray', tx('3B · Fildişi ve abanoz'), 'saray_light', 'saray_dark', [['#f1e6d0', '#d9b55a', '#b9a27a', '#2a1d0c', null], ['#171310', '#d9b55a', '#000000', '#f2d48a', null]]);
  P3('p3bahce', tx('3B · Gül kuvars ve garnet'), 'gece_bahcesi_light', 'gece_bahcesi_dark', [['#efc3cb', '#c9ccd4', '#b98892', '#4a1220', null], ['#6c0f1e', '#c9ccd4', '#2a0409', '#ffe0e6', null]]);
  P3('p3mermer', tx('3B · Ak ve kara mermer'), 'mermer_light', 'mermer_dark', [['#efefec', '#d9b55a', '#b8b8b4', '#1c2433', null], ['#1d1d1f', '#d9b55a', '#000000', '#f0f0f0', null]]);
  P3('p3kiraathane', tx('3B · Şimşir ve ceviz'), 'kiraathane_light', 'kiraathane_dark', [['#e3c38c', '#d9b55a', '#a8864e', '#3a2410', null], ['#5b331a', '#d9b55a', '#2c1608', '#f1dcbf', null]]);
  P3('p3sedef', tx('3B · Sedef ve abanoz'), 'sedef_light', 'sedef_dark', [['#efe9e4', '#d9b55a', '#c2b8ae', '#2c2118', null], ['#2a201b', '#d9b55a', '#0e0806', '#f4ecd2', null]]);
  P3('p3kehribar', tx('3B · Kehribar ve tunç'), 'kehribar_light', 'kehribar_dark', [['#e39a2c', '#d9b55a', '#8a520c', '#2a1404', null], ['#5f4a2c', '#d9b55a', '#2a2210', '#f3e6c4', null]]);
  P3('p3mucevher', tx('3B · Yakut ve safir'), 'mucevher_light', 'mucevher_dark', [['#a8172a', '#d9b55a', '#4d0716', '#ffe3ea', null], ['#1b3a9e', '#d9b55a', '#0a1a50', '#e6edff', null]]);
  P3('p3kristal', tx('3B · Kristal ve obsidyen'), 'kristal_light', 'kristal_dark', [['#e8eef3', '#c9ccd4', '#a9b6c2', '#163050', null], ['#0f0f12', '#c9ccd4', '#000000', '#e8eaee', null]]);

  // 30 renkli taş pul (kullanıcının ChatGPT ile ürettiği 512 px şeffaf görseller; daire maskesiyle temizlendi, 256 px). Zıt renkler 15 takıma eşlendi.
  // 3B modeller paket dosyalarında (yayın en çok 512 dosya taşır): 'game/glb/<paket>.json#<ad>'. Paket yalnız o modele bakılınca iner.
  const GLBP = {"s/ametist_mor_siyah_cerceve":"s1","s/bakir_tasi_bakir_cerceve":"s1","s/beyaz_mermer_altin_sirma":"s1","s/bordo_akik_sade":"s1","s/bronz_kahve_sade":"s1","s/buz_turkuaz_gumus_cerceve":"s1","s/dumanli_kuvars_sade":"s1","s/gece_mavisi_gumus_cerceve":"s1","s/gumus_gri_gumus_cerceve":"s1","s/kehribar_bakir_cerceve":"s1","s/kiremit_kirmizi_bakir_cerceve":"s2","s/koyu_erik_altin_sirma":"s2","s/kum_beji_sade":"s2","s/lapis_lazuli_sade":"s2","s/lavanta_sade":"s2","s/malakit_sade":"s2","s/mercan_pembe_fildisi_cerceve":"s2","s/nane_yesili_gumus_cerceve":"s2","s/obsidyen_siyah_altin_sirma":"s2","s/okyanus_turkuaz_sade":"s2","s/pembe_kuvars_sade":"s3","s/safir_mavi_altin_sirma":"s3","s/sedef_beyazi_altin_sirma":"s3","s/sitrin_altin_sade":"s3","s/siyah_mermer_gumus_cerceve":"s3","s/turkuaz_sade":"s3","s/yakut_kirmizi_altin_sirma":"s3","s/yesil_jade_fildisi_cerceve":"s3","s/yosun_yesili_bronz_cerceve":"s3","s/zumrut_yesili_sade":"s3","a/astronot":"a1","a/barista":"a1","a/basketbol":"a1","a/bataklik_ruhu":"a1","a/bilim":"a1","a/boks":"a1","a/buyucu":"a1","a/dijital_operator":"a1","a/dj":"a1","a/elf":"a1","a/futbolcu":"a1","a/gelecek_android":"a2","a/gelecek_holografik_mimar":"a2","a/gelecek_kuantum_pilotu":"a2","a/gelecek_siber_orakul":"a2","a/gelecek_uzay_kasifi":"a2","a/holografik_dj":"a2","a/huzunlu_kurt":"a2","a/huzunlu_mucit":"a2","a/kaykay":"a2","a/kelt_druidi":"a2","a/kirik_kalpli_robot":"a2","a/kizgin_dovuscu":"a3","a/kizgin_kurbaga_kral":"a3","a/kizgin_punk":"a3","a/kizgin_ronin":"a3","a/kizgin_siberpunk":"a3","a/komik_kurbaga":"a3","a/komik_lama":"a3","a/komik_robot":"a3","a/komik_sef":"a3","a/komik_soytari":"a3","a/korsan":"a3","a/kul_hayaleti":"a4","a/kul_krali":"a4","a/mezopotamya_basrahibe":"a4","a/misir_kralicesi":"a4","a/neon_hacker":"a4","a/ortacag_bilge":"a4","a/ortacag_okcu":"a4","a/ortacag_ozan":"a4","a/ortacag_savasci":"a4","a/ortacag_sifaci":"a4","a/oyuncu":"a4","a/pilot":"a5","a/porselen_kabus":"a5","a/pusula_kasifi":"a5","a/rapci":"a5","a/retro_havaci":"a5","a/roma_filozofu":"a5","a/sanal_evren_kasifi":"a5","a/sef":"a5","a/steampunk_mucit":"a5","a/tenis":"a5","a/uzgun_kurbaga_kral":"a5","a/uzgun_punk":"a6","a/uzgun_sampiyon":"a6","a/uzgun_samuray":"a6","a/uzgun_siberpunk":"a6","a/veba_doktoru":"a6","a/yagmurda_huzunlu_kadin":"a6","a/yalniz_bilge":"a6","a/yapay_zeka_robotu":"a6","a/yayinci":"a6","a/yunan_hopliti":"a6","a/yuzucu":"a6"};
  const glbYol = k => GLBP[k] ? GLB + GLBP[k] + '.json#' + k.split('/')[1] : null;
  const RC = {};   // doku adı → renk (avatarlı pullar aynı taşları kullanır); doku adı → 3B model
  const R3 = (id, name, a, b, c) => { PUL[id] = { name: name, price: 150, tier: 'renk', img: [IMG + 'pul/r/' + a + '.webp', IMG + 'pul/r/' + b + '.webp'], c: c, glb: [glbYol('s/' + a), glbYol('s/' + b)] }; RC[a] = c[0]; RC[b] = c[1]; };
  R3("r01", tx("Taş · Beyaz mermer ve obsidyen"), "beyaz_mermer_altin_sirma", "obsidyen_siyah_altin_sirma", [["#dbc5b6", "#d9b55a", "#786c64", "#1a1a1a", null], ["#1c1a14", "#d9b55a", "#0f0e0b", "#f4ecd8", null]]);
  R3("r02", tx("Taş · Sedef ve siyah mermer"), "sedef_beyazi_altin_sirma", "siyah_mermer_gumus_cerceve", [["#d3bdb0", "#d9b55a", "#746760", "#1a1a1a", null], ["#201e1d", "#d9b55a", "#11100f", "#f4ecd8", null]]);
  R3("r03", tx("Taş · Sitrin ve safir"), "sitrin_altin_sade", "safir_mavi_altin_sirma", [["#e48e0c", "#d9b55a", "#7d4e06", "#1a1a1a", null], ["#092988", "#d9b55a", "#04164a", "#f4ecd8", null]]);
  R3("r04", tx("Taş · Yakut ve zümrüt"), "yakut_kirmizi_altin_sirma", "zumrut_yesili_sade", [["#910611", "#d9b55a", "#4f0309", "#f4ecd8", null], ["#035f2e", "#d9b55a", "#013419", "#f4ecd8", null]]);
  R3("r05", tx("Taş · Turkuaz ve bordo akik"), "turkuaz_sade", "bordo_akik_sade", [["#1dbfca", "#d9b55a", "#0f696f", "#1a1a1a", null], ["#780e14", "#d9b55a", "#42070b", "#f4ecd8", null]]);
  R3("r06", tx("Taş · Pembe kuvars ve gece mavisi"), "pembe_kuvars_sade", "gece_mavisi_gumus_cerceve", [["#eda4ab", "#d9b55a", "#825a5e", "#1a1a1a", null], ["#101e42", "#d9b55a", "#081024", "#f4ecd8", null]]);
  R3("r07", tx("Taş · Yeşim ve koyu erik"), "yesil_jade_fildisi_cerceve", "koyu_erik_altin_sirma", [["#7ab36c", "#d9b55a", "#43623b", "#1a1a1a", null], ["#561935", "#d9b55a", "#2f0d1d", "#f4ecd8", null]]);
  R3("r08", tx("Taş · Kehribar ve lapis"), "kehribar_bakir_cerceve", "lapis_lazuli_sade", [["#ce6705", "#d9b55a", "#713802", "#f4ecd8", null], ["#072c9d", "#d9b55a", "#031856", "#f4ecd8", null]]);
  R3("r09", tx("Taş · Mercan ve okyanus"), "mercan_pembe_fildisi_cerceve", "okyanus_turkuaz_sade", [["#f46f57", "#d9b55a", "#863d2f", "#1a1a1a", null], ["#066b6d", "#d9b55a", "#033a3b", "#f4ecd8", null]]);
  R3("r10", tx("Taş · Kum ve bronz"), "kum_beji_sade", "bronz_kahve_sade", [["#edba7e", "#d9b55a", "#826645", "#1a1a1a", null], ["#7b411c", "#d9b55a", "#43230f", "#f4ecd8", null]]);
  R3("r11", tx("Taş · Lavanta ve yosun"), "lavanta_sade", "yosun_yesili_bronz_cerceve", [["#b497ce", "#d9b55a", "#635371", "#1a1a1a", null], ["#4d6019", "#d9b55a", "#2a340d", "#f4ecd8", null]]);
  R3("r12", tx("Taş · Nane ve ametist"), "nane_yesili_gumus_cerceve", "ametist_mor_siyah_cerceve", [["#94cb9d", "#d9b55a", "#516f56", "#1a1a1a", null], ["#7e3098", "#d9b55a", "#451a53", "#f4ecd8", null]]);
  R3("r13", tx("Taş · Gümüş ve bakır"), "gumus_gri_gumus_cerceve", "bakir_tasi_bakir_cerceve", [["#89888c", "#d9b55a", "#4b4a4d", "#f4ecd8", null], ["#b85620", "#d9b55a", "#652f11", "#f4ecd8", null]]);
  R3("r14", tx("Taş · Buz turkuazı ve kiremit"), "buz_turkuaz_gumus_cerceve", "kiremit_kirmizi_bakir_cerceve", [["#5bb6a4", "#d9b55a", "#32645a", "#1a1a1a", null], ["#b6391e", "#d9b55a", "#641f10", "#f4ecd8", null]]);
  R3("r15", tx("Taş · Dumanlı kuvars ve malakit"), "dumanli_kuvars_sade", "malakit_sade", [["#866553", "#d9b55a", "#49372d", "#f4ecd8", null], ["#026f3c", "#d9b55a", "#013d21", "#f4ecd8", null]]);
  // 6 seramik taş takımı (tavlalar c1 paketi): el sırlı seramik gövde, metal halka, ortada seramik taş. Üstten görünüş 256 px, 3B model pakette.
  const S3 = (id, name, a, b, c) => { PUL[id] = { name: name, price: 250, tier: 'seramik', img: [IMG + 'pul/seramik/' + a + '.webp', IMG + 'pul/seramik/' + b + '.webp'], c: c, glb: [GLB + 'c1.json#' + a, GLB + 'c1.json#' + b] }; RC[a] = c[0]; RC[b] = c[1]; };
  S3('sr01', tx('Seramik · İznik fildişi ve safir'), 'iznik_fildisi', 'safir_lacivert', [["#f4ecd8", "#d9a441", "#868277", "#1a1a1a", null], ["#2053b1", "#c9ccd4", "#122e61", "#f4ecd8", null]]);
  S3('sr02', tx('Seramik · Buz porseleni ve obsidyen'), 'buz_porselen', 'obsidyen_bakir', [["#bfd3d6", "#c9ccd4", "#697476", "#1a1a1a", null], ["#1b1b1d", "#c8845e", "#0f0f10", "#f4ecd8", null]]);
  S3('sr03', tx('Seramik · Opal bahçe ve deniz camgöbeği'), 'opal_bahce', 'deniz_camgobegi', [["#e9e4dc", "#e3cb8a", "#807d79", "#1a1a1a", null], ["#0f5a63", "#c9ccd4", "#083236", "#f4ecd8", null]]);
  S3('sr04', tx('Seramik · Gün batımı kehribarı ve erguvan'), 'gunbatimi_kehribar', 'erguvan_sedef', [["#d9923a", "#d9b55a", "#775020", "#1a1a1a", null], ["#6a3a8c", "#c9ccd4", "#3a204d", "#f4ecd8", null]]);
  S3('sr05', tx('Seramik · Mercan ve yeşim'), 'mercan_seramik', 'yesim_sir', [["#c84a38", "#d9b55a", "#6e291f", "#f4ecd8", null], ["#0c4430", "#d9b55a", "#07251a", "#f4ecd8", null]]);
  S3('sr06', tx('Seramik · Toprak ve gece mavisi'), 'toprak_karisimi', 'gece_mercani', [["#b9532f", "#c8845e", "#662e1a", "#f4ecd8", null], ["#2c3558", "#8a6238", "#181d30", "#f4ecd8", null]]);
  const Z3 = (id, name, key, c) => { ZAR[id] = { name: name, price: 150, tier: 'foto', img: IMG + 'zar/' + key + '_', c: c }; };
  Z3('z3altin', tx('3B · Altın ve yakut'), 'altin_yakut', ['#f3cf6c', '#d9a83a', '#9b1230', '#8a6410']);
  Z3('z3fildisi', tx('3B · Fildişi ve altın'), 'fildisi_altin', ['#fbf3e3', '#ecdcc0', '#c99a2e', '#b9a27a']);
  Z3('z3obsidyen', tx('3B · Obsidyen ve altın'), 'obsidyen_altin', ['#2a2a2e', '#0c0c0e', '#d9b55a', '#000000']);
  Z3('z3kristal', tx('3B · Kristal ve safir'), 'kristal', ['#eef4fa', '#c9d8e6', '#1b3a9e', '#8aa0b8']);
  Z3('z3sedef', tx('3B · Sedef ve oniks'), 'sedef', ['#f6f0f4', '#e3dbe3', '#111114', '#b8a8b8']);
  const BAY = {}; for (const k in GV.FLAGS) BAY[k] = { name: GV.FLAGS[k].name, price: 10, tier: 'bayrak' };
  // Bayrak avatarı: oyuncunun seçtiği bayrağı gösterir; kendi dilinin bayrağı bedavadır.
  AV.bayrak = { name: tx('Bayrağın'), price: 0, bg: '#ffffff', get d() { return GV.flagSVG(aks().bay.on, -6, 0, 36, 24); } };
  // Eski basit avatarlar kaldırıldı (kullanıcı, 20 Kasım 2026: "eski basit avatarları kaldır; ücretsizleri az ama kaliteli tut, 3-5 seçenek").
  // Bedava: 4 portre. Satılık: 4 portre (ileride modern 3B avatarlar). Yapay zekanın ve uzak rakibin simgeleri seçilemez, yalnız onlarda görünür.
  // Kaldırılanlardan parayla ya da inciyle alınmış olanların inci bedeli bir kez geri verilir (aks()).
  const SYSAV = {}, AV_IADE = {}; let FREEAV = [];
  ['fincan', 'zar', 'tac', 'yildiz'].forEach(id => { SYSAV[id] = AV[id]; });
  Object.keys(AV).forEach(id => { const it = AV[id]; if ((it.img && !/^m_/.test(id)) || it.vip) return; if (it.price > 0) AV_IADE[id] = it.price; delete AV[id]; });
  FREEAV = Object.keys(AV).filter(id => AV[id].price === 0 && !AV[id].vip);
  // ---------- Masa zemini: tahtanın dışında görülen zemin (kullanıcı, 21 Kasım 2026: "tahtanın dışında görülen zemin") ----------
  // Basit olanlar az ve bedava, yüksek kaliteliler inciyle, en iyileri VIP. Şimdilik kodla çizilir; zemin_*.png görselleri gelince
  // game/img/zemin/<id>.webp olarak img alanına eklenir ve kodla çizilenin yerine geçer.
  const ZG = (a, b, ek) => (ek ? ek + ',' : '') + 'radial-gradient(120% 90% at 50% 38%,' + a + ' 0%,' + b + ' 80%)';
  const ZEM = {
    kabin: { name: tx('Arka kabin'), price: 0, tier: 'basit', a: '#3a2416', b: '#0a0605', img: 'game/limuzin/zemin.webp' },   // Limuzin (7 Aralık 2026): varsayılan zemin, 3B sahnedeki kabin (tools/zemin-ciz.py)
    acik: { name: tx('Açık ekran'), price: 0, tier: 'basit', bg: '', a: '', b: '' },
    ceviz: { name: tx('Ceviz masa'), price: 0, tier: 'basit', a: '#5a3a24', b: '#1e120a', bg: ZG('#5a3a24', '#1e120a', 'repeating-linear-gradient(91deg,rgba(255,220,180,.05) 0 3px,rgba(0,0,0,.08) 3px 9px,rgba(255,220,180,.03) 9px 17px)') },
    cuha: { name: tx('Yeşil çuha'), price: 0, tier: 'basit', a: '#2f6b4c', b: '#0c2418', bg: ZG('#2f6b4c', '#0c2418', 'repeating-radial-gradient(circle at 30% 30%,rgba(255,255,255,.025) 0 1px,transparent 1px 3px)') },
    gece: { name: tx('Gece mavisi'), price: 40, tier: 'basit', a: '#2c3c66', b: '#0b1022', bg: ZG('#2c3c66', '#0b1022') },
    bordo: { name: tx('✦ Bordo kadife'), price: 80, tier: 'luks', fx: ['parilti'],  a: '#7a1f2e', b: '#22070d', bg: ZG('#7a1f2e', '#22070d', 'repeating-linear-gradient(135deg,rgba(255,255,255,.03) 0 2px,transparent 2px 6px)') },
    mermer: { name: tx('✦ Beyaz mermer'), price: 80, tier: 'luks', fx: ['parilti'],  a: '#8d8a86', b: '#2c2a28', bg: 'linear-gradient(115deg,transparent 40%,rgba(255,255,255,.12) 42%,transparent 46%),linear-gradient(35deg,transparent 60%,rgba(0,0,0,.18) 61%,transparent 64%),' + ZG('#a9a6a1', '#2c2a28') },
    cini: { name: tx('✦ Çini duvar'), price: 80, tier: 'luks', a: '#1f5c8a', b: '#0a1d2e', bg: 'radial-gradient(circle at 50% 50%,rgba(255,255,255,.10) 0 18%,transparent 19%) 0 0/48px 48px,radial-gradient(circle at 0 0,rgba(64,160,200,.25) 0 22%,transparent 23%) 0 0/48px 48px,' + ZG('#1f5c8a', '#0a1d2e') },
    kahve: { name: tx('✦ Kahvehane'), price: 80, tier: 'luks', fx: ['mum', 'duman'],  a: '#6b4526', b: '#170d06', bg: 'radial-gradient(40% 30% at 50% 20%,rgba(255,200,120,.22),transparent 70%),' + ZG('#6b4526', '#170d06', 'repeating-linear-gradient(0deg,rgba(0,0,0,.12) 0 2px,transparent 2px 26px)') },
    deniz: { name: tx('✦ Boğaz akşamı'), price: 80, tier: 'luks', fx: ['su'],  a: '#28607a', b: '#0d1a2a', bg: 'linear-gradient(180deg,rgba(255,160,90,.20) 0%,transparent 35%),' + ZG('#28607a', '#0d1a2a') },
    yildiz: { name: tx('✦ Yıldızlı gece'), price: 80, tier: 'luks', fx: ['yildiz'],  a: '#24264f', b: '#06071a', bg: 'radial-gradient(1px 1px at 20% 30%,#fff,transparent),radial-gradient(1px 1px at 70% 15%,#fff,transparent),radial-gradient(1.5px 1.5px at 45% 70%,#ffe9b0,transparent),radial-gradient(1px 1px at 85% 60%,#fff,transparent),radial-gradient(1px 1px at 10% 85%,#fff,transparent),' + ZG('#24264f', '#06071a') },
    damask: { name: tx('✦ Lacivert damask'), price: 80, tier: 'luks', fx: ['parilti'],  a: '#1c2a55', b: '#070c1e', bg: 'radial-gradient(ellipse 10px 16px at 50% 50%,rgba(220,180,90,.16) 60%,transparent 62%) 0 0/40px 56px,' + ZG('#1c2a55', '#070c1e') },
    zumrut: { name: tx('✦ Zümrüt ipek'), price: 80, tier: 'luks', fx: ['parilti'],  a: '#13664f', b: '#03201a', bg: 'linear-gradient(120deg,transparent 30%,rgba(255,255,255,.07) 50%,transparent 70%),' + ZG('#13664f', '#03201a') },
    v_saray: { name: tx('✦ VIP Saray salonu'), price: 0, vip: true, tier: 'vip', fx: ['mum', 'toz'],  a: '#5c1420', b: '#140306', bg: 'radial-gradient(circle at 50% 50%,rgba(232,184,90,.14) 0 14%,transparent 15%) 0 0/60px 60px,radial-gradient(60% 40% at 50% 0%,rgba(255,210,130,.25),transparent 70%),' + ZG('#5c1420', '#140306') },
    v_obsidyen: { name: tx('✦ VIP Obsidyen ve altın'), price: 0, vip: true, tier: 'vip', fx: ['parilti', 'toz'],  a: '#2a2622', b: '#000000', bg: 'linear-gradient(135deg,transparent 46%,rgba(232,184,90,.22) 49%,transparent 52%) 0 0/90px 90px,' + ZG('#2a2622', '#000') },
    v_zumrut: { name: tx('✦ VIP Zümrüt köşk'), price: 0, vip: true, tier: 'vip', fx: ['mum', 'toz'],  a: '#0f5a47', b: '#021510', bg: 'radial-gradient(circle at 50% 50%,transparent 30%,rgba(232,184,90,.14) 31% 33%,transparent 34%) 0 0/70px 70px,' + ZG('#0f5a47', '#021510') }
  };
  Object.assign(ZEM, GV.ZEM || {});   // dönem zeminleri (kit/donem.js, 17 Aralık 2026): Yılbaşı gibi süreli masa zeminleri
  // 15 Aralık 2026 (kullanıcı: "her tavsiyeni uygula"): imza tahtası arkakabin3 ile aynı kimlikte zar, pul ve masa (ChatGPT tasarımı); yeni oyuncunun varsayılanı, bedava.
  P3('p3arkakabin', tx('✦ Arka Kabin pulları'), 'arkakabin_light', 'arkakabin_dark', [['#e8dbc9', '#fffbe7', '#a2998c', '#1a1410', null], ['#030202', '#040202', '#010101', '#f4ecdd', null]]); PUL.p3arkakabin.price = 0;
  Z3('z3arkakabin', tx('✦ Arka Kabin zarı'), 'arkakabin', ['#050504', '#040403', '#bf964e', '#030302']); ZAR.z3arkakabin.price = 0;
  ZEM.arkakabin = { name: tx('✦ Arka Kabin masası'), price: 0, tier: 'luks', img: 'game/img/zemin/arkakabin.webp', a: '#412113', b: '#160b06', bg: ZG('#412113', '#160b06') };
  // 17 Aralık 2026 (kullanıcı: "pul kalitesi çok düşük. bu kalitesiz pulları oyunlardan çıkaralım. yerlerine yüksek kalite koyalım."): kodla çizilen
  // pul takımları (Fildişi ve şarap, ahşap, mermer, vitrin ve paket takımları) artık yüksek kaliteli taş görselleriyle çizilir: her taşa rengi en yakın
  // görselli taş verilir, iki taş birbirinden ayrı olur. Sahibi takımını kaybetmez; ücretliler satıştan kalkar (pk 'eski'). Bayraklı takım kodla kalır.
  (function pulYukselt() {
    const hx = h => { const n = parseInt(String(h).slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }, ok = c => Array.isArray(c) && /^#[0-9a-f]{6}/i.test(c[0]);
    const fark = (a, b) => { const r = (a[0] + b[0]) / 2, d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; return (2 + r / 256) * d[0] * d[0] + 4 * d[1] * d[1] + (3 - r / 256) * d[2] * d[2]; };
    const kay = []; Object.keys(PUL).forEach(id => { const T = PUL[id]; if (T.img && !T.ava && Array.isArray(T.c)) T.img.forEach((s, i) => { if (ok(T.c[i]) && !kay.some(k => k.s === s)) kay.push({ s: s, c: T.c[i], g: T.glb ? T.glb[i] : null, r: hx(T.c[i][0]) }); }); });
    if (kay.length < 2) return;
    Object.keys(PUL).forEach(id => { const T = PUL[id]; if (T.img || T.flag || T.ava || !Array.isArray(T.c) || !ok(T.c[0]) || !ok(T.c[1])) return;
      const sec = (c, yok) => { const r = hx(c[0]); return kay.filter(k => k.s !== yok).reduce((m, k) => (fark(r, k.r) < fark(r, m.r) ? k : m)); };
      const a = sec(T.c[0]), b = sec(T.c[1], a.s);
      T.img = [a.s, b.s]; T.c = [a.c, b.c]; if (a.g && b.g) T.glb = [a.g, b.g]; T.eski = 1;
      if (!T.pk && !T.vip && T.price > 0) T.pk = 'eski'; });
  })();
  const AKS = { pul: PUL, zar: ZAR, av: AV, bay: BAY, ses: SES, tsk: TSK, zem: ZEM, agz: AGZ }, DEF = { pul: 'p3arkakabin', zar: 'z3arkakabin', av: 'k_beyefendi', bay: GV.langFlag(LANG), ses: 'an_sakin', tsk: 'ahsap', zem: 'arkakabin', agz: 'yok' };
  BAY[DEF.bay].price = 0;
  function aks() {
    const r = Kit.eco.p.rec = Kit.eco.p.rec || {}, a = r.aks = r.aks || {};
    for (const k in DEF) { if (!a[k]) a[k] = { own: [DEF[k]], on: DEF[k] }; if (!AKS[k][a[k].on] || (AKS[k][a[k].on].vip && !vipEsya())) a[k].on = DEF[k]; }
    if (!a.ses.yeni) {   // kaldırılan anlatıcılar: inciyle alınmış olanların bedeli bir kez geri
      const GONE = { s_usta: 60, s_sultan: 60, s_beyefendi: 60 }; let n = 0;
      a.ses.own = a.ses.own.filter(id => { if (SES[id]) return true; n += GONE[id] || 0; return false; }); if (!a.ses.own.length) a.ses.own = [DEF.ses];
      a.ses.yeni = 1; if (n && !Kit.eco.p.full) { Kit.eco.p.inci += n; setTimeout(() => Kit.toast(tx('Bazı anlatıcılar kaldırıldı; aldıklarının bedeli {0} inci olarak geri verildi.', n), 5000), 2500); }
    }
    if (a.zem && a.zem.on === 'gece' && a.zem.own.indexOf('gece') < 0) a.zem.own.push('gece');   // Gece mavisi bedavayken seçmiş olan elinde kalır
    if (!a.av.yeni) {   // eski basit avatarlar: sahip olunanların inci bedeli bir kez geri
      let n = 0; a.av.own = a.av.own.filter(id => { if (AV[id]) return true; if (AV_IADE[id]) n += AV_IADE[id]; return false; });
      if (!a.av.own.length) a.av.own = [DEF.av];
      a.av.yeni = 1; if (n && !Kit.eco.p.full) { Kit.eco.p.inci += n; setTimeout(() => Kit.toast(tx('Eski avatarlar kaldırıldı; aldıklarının bedeli {0} inci olarak geri verildi.', n), 5000), 1500); }
    }
    return a;
  }
  // pdHas: süreli hediye paketindeki öğe (aşağıda "Süreli hediye paketi"). pdReal > 0 iken yalnız gerçek sahiplik sayılır (fiyat, "Sahipsin" yazısı).
  let pdReal = 0, pdHas = () => false;
  const owns = (k, id) => AKS[k][id].vip ? vipEsya() : Kit.eco.p.full || AKS[k][id].price === 0 || aks()[k].own.indexOf(id) >= 0 || (!pdReal && pdHas(k, id));
  const rec = () => (Kit.eco.p.rec = Kit.eco.p.rec || {});
  // Hediye denemesi: bir maçlığına seçilen zar, pul ya da tahta. Kayıt maçın zar tohumuna bağlıdır; maç bitince ya da başka maç başlayınca kendiliğinden düşer.
  const trial = () => { if (!Kit.eco.p || !S) return null; const t = rec().deneme; return t && S && S.G && S.G.seed === t.seed && !S.G.ders ? t : null; };
  // VIP masası üst kalite (kullanıcı, 21 Kasım 2026: "vip masalarındaki tavlalar pullar üst kalite olsun"): her VIP maçında en iyi görselli
  // lüks tahtalardan biri, oyuncunun pulu ve zarı 3B değilse 3B pul ve 3B zar gelir. Oyuncu maç içinde kendisi seçerse onunki geçerli.
  const VIPT = { set: ['siyahaltin3', 'artdeco3', 'venedik3', 'najeon3', 'kristal3', 'babur3'], pul: ['p3saray', 'p3sedef', 'p3mucevher', 'p3kristal', 'p3mermer', 'r01', 'r02', 'r04'], zar: ['z3altin', 'z3obsidyen', 'z3fildisi', 'z3kristal', 'z3sedef'], zem: ['v_saray', 'v_obsidyen', 'v_zumrut'] };
  const vipPick = (G, kind) => { const L = VIPT[kind].filter(id => kind === 'set' ? SETS[id] : AKS[kind][id]); return L.length ? L[(G.seed >>> 0) % L.length] : null; };
  const vipMasa = () => !!(S && S.G && S.G.vip && vipOn());
  const onOf = kind => {
    if (!Kit.eco.p) return DEF[kind]; const t = trial(); if (t && t.kind === kind && AKS[kind][t.id]) return t.id;
    const on = aks()[kind].on;
    if ((kind === 'pul' || kind === 'zar') && vipMasa() && !S.G['kendi_' + kind] && !(AKS[kind][on] && AKS[kind][on].img)) return vipPick(S.G, kind) || on;
    if (kind === 'zem' && vipMasa() && !S.G.kendi_zem && !(ZEM[on] && ZEM[on].vip)) return vipPick(S.G, 'zem') || on;
    return on;
  };
  const curSet = () => { if (S && S.G && S.G.vip && vipOn() && !S.G.kendiSet) return vipPick(S.G, 'set') || 'vip'; const t = trial(); if (t && t.kind === 'set' && SETS[t.id]) return t.id;
    const g = gunAcik && gunAcik(); return g ? g.id : Kit.eco.p ? Kit.eco.p.set : 'lig'; };   // günün bedava tahtası, oyuncu kendi tahtasını seçene kadar   // VIP masasında tahta VIP salonudur

  // ---------- Gerçek parayla satılan takımlar (örnek fiyatlar; mağaza açılırken belirlenir) ----------
  // give: ürünün açtığı tahta görünümleri (set) ve aksesuarlar. Çekirdeğin ödeme katmanı (deneme modu ya da mağaza) ürünü E.grant ile verir.
  const hasAll = g => { pdReal++; try { return (g.set || []).every(id => Kit.eco.owns(id)) && ['pul', 'zar', 'av', 'bay', 'ses', 'tsk', 'zem', 'agz'].every(k => (g[k] || []).every(id => owns(k, id))) && (!g.lux || luxOwn()); } finally { pdReal--; } };
  const plain = O => Object.keys(O).filter(id => !O[id].tier && !O[id].pk);   // yalnız pakette olanlar koleksiyona girmez
  const ofTier = (O, t) => Object.keys(O).filter(id => O[id].tier === t);
  // Koleksiyon paketi klasik görünümlerin hepsidir; dünya salonları, lüks salonlar ve bayraklar ayrı satılır.
  const ALL = () => ({ set: plain(SETS), pul: plain(PUL), zar: plain(ZAR), av: plain(AV) });
  const LUXALL = { set: ofTier(SETS, 'luks'), pul: ofTier(PUL, 'luks'), zar: ofTier(ZAR, 'luks'), av: ['k_sultan', 'k_kizil'], tsk: ofTier(TSK, 'luks'), lux: 1 };
  const BUNDLES = [
    { id: 'salon_saray', name: tx('Saray salonu'), desc: tx('Lüks: Saray tahtası, fildişi ve abanoz pullar, altın varak zar, Sultan hanım avatarı, usta işi görünüm.'), price: '₺59,99', give: { set: ['saray'], pul: ['saray'], zar: ['varak'], av: ['k_sultan'], lux: 1 } },
    { id: 'salon_bahce', name: tx('Gece bahçesi'), desc: tx('Lüks: Gece bahçesi tahtası, gül kuvars pullar, yıldızlı gece zarı, Kızıl saçlı hanım avatarı, usta işi görünüm.'), price: '₺59,99', give: { set: ['bahce'], pul: ['gulkuvars'], zar: ['yildizli'], av: ['k_kizil'], lux: 1 } },
    { id: 'salon_mermer', name: tx('Mermer ve altın'), desc: tx('Lüks: Mermer ve altın tahtası, kristal ve obsidyen pullar, kristal zar, usta işi görünüm.'), price: '₺59,99', give: { set: ['mermer'], pul: ['kristal'], zar: ['kristal'], lux: 1 } },
    { id: 'salon_hepsi', name: tx('Lüks salonlar koleksiyonu'), desc: tx('Üç lüks salonun hepsi, bütün lüks pullar, zarlar ve avatarlar.'), price: '₺129,99', give: LUXALL },
    { id: 'dunya', name: tx('Dünya salonları'), desc: tx('{0} kültürden {0} tahta: İznik, Kütüphane, Sakura, Talavera, Arabesk, Batik ve daha fazlası.', ofTier(SETS, 'dunya').length), price: '₺79,99', give: { set: ofTier(SETS, 'dunya') } },
    { id: 'bayrak', name: tx('Bayrak paketi'), desc: tx('{0} ülkenin bayrağı, bayraklı pullarda.', Object.keys(BAY).length), price: '₺19,99', give: { bay: Object.keys(BAY), pul: ['bayrak'] } },
    { id: 'koleksiyon', name: tx('Koleksiyon paketi'), desc: tx('Usta işi görünüm, bütün tahtalar, pullar, zarlar ve avatarlar. Tek seferlik.'), price: '₺99,99', give: 'all' },
    { id: 'saray', name: tx('Saray takımı'), desc: tx('Sedef kakma tahta, altın ve gümüş pullar, altın zar, Paşa avatarı.'), price: '₺59,99', give: { set: ['sedef'], pul: ['altin'], zar: ['altin'], av: ['k_pasa'] } },
    { id: 'kiraathane', name: tx('Kıraathane takımı'), desc: tx('Ceviz tahta, şimşir ve ceviz pullar, kırmızı zar, Kahveci usta avatarı.'), price: '₺29,99', give: { set: ['ceviz'], pul: ['ahsap'], zar: ['kirmizi'], av: ['k_usta'] } }];
  // ---------- Taş ve zar setleri: paket hâlinde satılır. Her pakette iki seçenek var: gerçek parayla ya da inciyle (tek tek almaktan %25 ucuz, sahip olunanlar düşülür) ----------
  const TAS = [
    { id: 'tas_seramik', kind: 'pul', top: 1, name: tx('✦ Seramik taşlar'), desc: tx('6 takım el sırlı seramik pul: altın, gümüş ve bakır halkalı, ortasında seramik taş. 3B olarak döndürüp incelersin.'), price: '₺49,99', give: { pul: ofTier(PUL, 'seramik') } },
    { id: 'tas_renkli', kind: 'pul', top: 1, name: tx('✦ Değerli taş pullar'), desc: tx('15 takım değerli taş pul: mermer, sedef, yakut, zümrüt, safir, kehribar, yeşim, ametist ve dahası.'), price: '₺39,99', give: { pul: ofTier(PUL, 'renk') } },
    { id: 'pul_avatar', kind: 'pul', top: 1, name: tx('✦ Avatarlı pullar'), desc: tx('66 modern avatar, gerçek 3B taş pulun üstünde. Kendi taşın ya da rakibinin taşı olarak seçersin; 3B olarak döndürüp incelersin.'), price: '₺59,99', get give() { return { pul: ofTier(PUL, 'avpul') }; } },
    { id: 'tas_3b', kind: 'pul', top: 1, name: tx('✦ 3B taşlar'), desc: tx('Gerçek görselli 8 takım: fildişi ve abanoz, gül kuvars ve garnet, yakut ve safir, kristal ve obsidyen, sedef, kehribar, mermer, şimşir.'), price: '₺59,99', give: { pul: ofTier(PUL, 'foto') } },
    { id: 'zar_3b', kind: 'zar', top: 1, name: tx('✦ 3B zarlar'), desc: tx('Gerçek görselli 5 zar: altın ve yakut, fildişi ve altın, obsidyen ve altın, kristal ve safir, sedef ve oniks.'), price: '₺39,99', give: { zar: ofTier(ZAR, 'foto') } },
    { id: 'zemin_canli', kind: 'zem', top: 1, name: tx('✦ Canlı zeminler'), desc: tx('Bütün lüks zeminler: ışık süzmesi, mum ışığı, yıldız parıltısı ve su yansımasıyla hareket eden masa zeminleri. Sonradan eklenenler de.'), price: '₺29,99', give: { zem: ofTier(ZEM, 'luks') } },
    { id: 'av_karakter', kind: 'av', top: 1, name: tx('✦ Karakterler'), desc: tx('4 özel portre avatar: Paşa, Sultan hanım, Kızıl saçlı hanım, Kahveci usta.'), price: '₺29,99', give: { av: ofTier(AV, 'foto').filter(id => AV[id].price > 0) } },
    { id: 'av_tintema', kind: 'av', top: 1, name: tx('✦ Tintema koleksiyonu'), desc: tx('Bütün Tintema avatarları: atölye ve çarşı halkı, dünya kültürlerinden esinlenen tasarımcılar, teknoloji karakterleri. Yeni eklenenler de.'), price: '₺59,99', get give() { return { av: ofTier(AV, 'tintema').filter(id => AV[id].price > 0) }; } },
    { id: 'av_tintema_dunya', kind: 'av', top: 1, name: tx('✦ Dünya kültürleri'), desc: tx('Dünyanın dört bir yanından esinlenen 13 tasarımcı ve zanaatkâr.'), price: '₺14,99', give: { av: ['t_gana_bronz', 't_and_dokumaci', 't_kuzey_cam', 't_hind_geometri', 't_afrika_bilge', 't_ipekyolu_sanatci', 't_nil_mucevher', 't_japon_seramik', 't_kutup_gezgin', 't_afrika_dijital', 't_meksika_muzisyen', 't_kuzey_isik', 't_okyanusya_cicek'] } },
    { id: 'av_tintema_teknoloji', kind: 'av', top: 1, name: tx('✦ Tintema teknoloji'), desc: tx('Neon DJ, Artırılmış gerçeklik tasarımcısı, Porselen robot, Kuantum bilgesi, Uzay gezgini, Eko tasarımcı, Dijital mimar, Robotik ustası.'), price: '₺14,99', give: { av: ['t_neon_dj', 't_ar_tasarimci', 't_porselen_robot', 't_kuantum_bilge', 't_uzay_gezgin', 't_eko_tasarimci', 't_dijital_mimar', 't_robotik_usta'] } },
    { id: 'av_modern', kind: 'av', top: 1, name: tx('✦ Modern avatarlar'), desc: tx('Bütün modern 3B avatarlar: 66 karakter, 14 tema. Yeni eklenenler de.'), price: '₺89,99', give: { av: ofTier(AV, 'modern') } },
    { id: 'av_muzik', kind: 'av', top: 1, name: tx('✦ Oyun ve müzik'), desc: tx('E-sporcu kız, Yayıncı, DJ, Kaykaycı, Rapçi.'), price: '₺14,99', give: { av: ['x_oyuncu', 'x_yayinci', 'x_dj', 'x_kaykay', 'x_rapci'] } },
    { id: 'av_spor', kind: 'av', top: 1, name: tx('✦ Sporcular'), desc: tx('Futbolcu, Basketbolcu, Tenisçi, Boksör, Yüzücü.'), price: '₺14,99', give: { av: ['x_futbolcu', 'x_basketbol', 'x_tenis', 'x_boks', 'x_yuzucu'] } },
    { id: 'av_siradisi', kind: 'av', top: 1, name: tx("✦ Fantastik ve sıra dışı"), desc: tx("Korsan kaptan, Elf okçu, Steampunk Mucit, Göksel Büyücü, Pusula Kâşifi, Retro Havacı."), price: '₺14,99', give: { av: ["x_korsan", "x_elf", "x_steampunk_mucit", "x_buyucu", "x_pusula_kasifi", "x_retro_havaci"] } },
    { id: 'av_korku', kind: 'av', top: 1, name: tx("✦ Korku"), desc: tx("Veba Doktoru, Kül Hayaleti, Porselen Kâbus, Bataklık Ruhu, Kül Kralı."), price: '₺14,99', give: { av: ["x_veba_doktoru", "x_kul_hayaleti", "x_porselen_kabus", "x_bataklik_ruhu", "x_kul_krali"] } },
    { id: 'av_komik', kind: 'av', top: 1, name: tx("✦ Komik"), desc: tx("Kahkaha Atan Şef, Muzip Soytarı, Havalı Lama, Neşeli Robot, Kral Kurbağa."), price: '₺14,99', give: { av: ["x_komik_sef", "x_komik_soytari", "x_komik_lama", "x_komik_robot", "x_komik_kurbaga"] } },
    { id: 'av_huzunlu', kind: 'av', top: 1, name: tx("✦ Hüzünlü fantastik"), desc: tx("Ağlamaklı Mucit, Yağmurdaki Kadın, Yalnız Bilge, Üzgün Robot, Hüzünlü Kurt."), price: '₺14,99', give: { av: ["x_huzunlu_mucit", "x_yagmurda_huzunlu_kadin", "x_yalniz_bilge", "x_kirik_kalpli_robot", "x_huzunlu_kurt"] } },
    { id: 'av_kizgin', kind: 'av', top: 1, name: tx("✦ Öfkeli"), desc: tx("Öfkeli Punk Kadın, Öfkeli Ronin, Öfkeli Siberpunk Tamirci, Öfkeli Dövüşçü, Öfkeli Kurbağa Kral."), price: '₺14,99', give: { av: ["x_kizgin_punk", "x_kizgin_ronin", "x_kizgin_siberpunk", "x_kizgin_dovuscu", "x_kizgin_kurbaga_kral"] } },
    { id: 'av_uzgun', kind: 'av', top: 1, name: tx("✦ Üzgün"), desc: tx("Hüzünlü Punk, Yorgun Samuray, Hüzünlü Siberpunk, Yaralı Şampiyon, Üzgün Kurbağa Kral."), price: '₺14,99', give: { av: ["x_uzgun_punk", "x_uzgun_samuray", "x_uzgun_siberpunk", "x_uzgun_sampiyon", "x_uzgun_kurbaga_kral"] } },
    { id: 'av_gelecek', kind: 'av', top: 1, name: tx("✦ Gelecek"), desc: tx("Siber Orakül, Neon Android, Uzay Kâşifi, Holografik Mimar, Kuantum Pilotu."), price: '₺14,99', give: { av: ["x_gelecek_siber_orakul", "x_gelecek_android", "x_gelecek_uzay_kasifi", "x_gelecek_holografik_mimar", "x_gelecek_kuantum_pilotu"] } },
    { id: 'av_antik', kind: 'av', top: 1, name: tx("✦ Antik dünya"), desc: tx("Mezopotamyalı Başrahibe, Yunan Hopliti, Mısır Kraliçesi, Roma Filozofu, Kelt Druidi."), price: '₺14,99', give: { av: ["x_mezopotamya_basrahibe", "x_yunan_hopliti", "x_misir_kralicesi", "x_roma_filozofu", "x_kelt_druidi"] } },
    { id: 'av_ortacag', kind: 'av', top: 1, name: tx("✦ Orta Çağ"), desc: tx("Gezgin Ozan, Şifacı Kadın, Zırhlı Savaşçı, Kadın Okçu, Yaşlı Bilge."), price: '₺14,99', give: { av: ["x_ortacag_ozan", "x_ortacag_sifaci", "x_ortacag_savasci", "x_ortacag_okcu", "x_ortacag_bilge"] } },
    { id: 'av_dijital', kind: 'av', top: 1, name: tx("✦ Dijital dünya"), desc: tx("Neon Hacker, Yapay Zekâ Robotu, Dijital Operatör, Holografik DJ, Sanal Evren Kâşifi."), price: '₺14,99', give: { av: ["x_neon_hacker", "x_yapay_zeka_robotu", "x_dijital_operator", "x_holografik_dj", "x_sanal_evren_kasifi"] } },
    { id: 'av_meslek', kind: 'av', top: 1, name: tx('✦ Modern meslekler'), desc: tx('Barista, Şef, Astronot, Bilim insanı, Pilot.'), price: '₺14,99', give: { av: ['x_barista', 'x_sef', 'x_astronot', 'x_bilim', 'x_pilot'] } },
    { id: 'ses_karakter', kind: 'ses', snd: 1, name: tx('✦ Karakter sesleri'), desc: tx('3 anlatıcı, her biri kendi sesi ve sözleriyle: Paşa, Nine, Kasketli delikanlı.'), price: '₺14,99', give: { ses: ofTier(SES, 'foto') } },
    { id: 'ses_tas', kind: 'tsk', snd: 1, name: tx('✦ Taş sesleri'), desc: tx('Mermer, kristal, altın ve kıraathane: pul konunca, toplanınca ve zar atılınca.'), price: '₺14,99', give: { tsk: ofTier(TSK, 'luks') } },
    { id: 'tas_dogal', kind: 'pul', name: tx('Doğal taşlar'), desc: tx('Ahşap, mermer, kehribar, yeşim ve oniks.'), price: '₺19,99', give: { pul: ['ahsap', 'mermer', 'kehribar', 'yesim', 'oniks'] } },
    { id: 'tas_degerli', kind: 'pul', name: tx('Değerli taşlar'), desc: tx('Yakut, sedef, altın, bakır, çini ve lake.'), price: '₺29,99', give: { pul: ['yakut', 'sedef', 'altin', 'bakir', 'cini', 'lake'] } },
    { id: 'tas_luks', kind: 'pul', name: tx('✦ Lüks taşlar'), desc: tx('Saray fildişi ve abanoz, gül kuvars ve lal, kristal ve obsidyen.'), price: '₺49,99', give: { pul: ofTier(PUL, 'luks') } },
    { id: 'tas_hepsi', kind: 'pul', name: tx('Bütün taşlar'), desc: tx('Çarşıdaki bütün pullar: 3B, lüks ve bayraklı pullar dahil. İleride eklenecek pullar da.'), price: '₺89,99', get give() { return { pul: Object.keys(PUL).filter(id => PUL[id].price > 0 && !PUL[id].pk && !PUL[id].ava) }; } }];
  TAS.forEach(t => { t.shelf = 'tas'; t.owned = () => hasAll(t.give); });
  G3('arkakabin', tx('✦ Arka Kabin'), tx('Siyah dikişli deri çerçeve, baklava kapitone, fırçalanmış altın şeritler; kehribar altın ve kömür haneler, antrasit süet. Gerçek görselli 3B tahta.'), { '--tbl-a': '#181515', '--tbl-b': '#090707', '--ui-acc': '#c7772d', '--frame': '#584534', '--frame-hi': '#84674e' });   // 15 Aralık 2026: imza tahtası (ChatGPT tasarımı, 3B-TAHTA-TASARIM-ISTEMLERI.md; haneler CGEO ile birebir)
  G3('lale', tx('✦ Lale Devri'), tx('Yaldızlı gül ağacı çerçeve, lale ve karanfil işlemeli fildişi ve kobalt haneler, lale amblemli orta çubuk, kırmızı kadife. Gerçek görselli 3B tahta.'), { '--tbl-a': '#3a0c10', '--tbl-b': '#0e0304', '--ui-acc': '#e8c060', '--frame': '#5a1a14', '--frame-hi': '#d9b04c' });
  G3('bizans', tx('✦ Bizans'), tx('Altın mozaik çerçeve, rozetli orta çubuk, altın mozaik ve porfir haneler, imparator moru kadife. Gerçek görselli 3B tahta.'), { '--tbl-a': '#2a0e24', '--tbl-b': '#0a0308', '--ui-acc': '#f0c040', '--frame': '#c9982f', '--frame-hi': '#f3d27a' });
  G3('viking', tx('Viking'), tx('Örgü oymalı koyu meşe çerçeve, demir köşelikler, huş ve kırmızı boyalı meşe haneler, kömür rengi keçe. Gerçek görselli 3B tahta.'), { '--tbl-a': '#2a1c12', '--tbl-b': '#0a0705', '--ui-acc': '#d9483a', '--frame': '#5a3a20', '--frame-hi': '#9a8a7a' }, true);
  G3('sovalye', tx('Şövalye'), tx('Kale taşı çerçeve, kalkanlı demir orta çubuk, kral mavisi ve altın haneler, koyu yeşil keçe. Gerçek görselli 3B tahta.'), { '--tbl-a': '#1c2418', '--tbl-b': '#070906', '--ui-acc': '#e8c040', '--frame': '#7a746a', '--frame-hi': '#c9a24a' }, true);
  G3('samuray', tx('✦ Samuray'), tx('Siyah urushi lake çerçeve, altın turnalar ve kiraz çiçekleri, vermilyon lake ve sedef haneler, çivit ipek. Gerçek görselli 3B tahta.'), {"--tbl-a": "#0c1028", "--tbl-b": "#03040c", "--ui-acc": "#e8c060", "--frame": "#141010", "--frame-hi": "#d9b04c"}, false, {"w": 1457, "h": 1080, "cx": [102, 204, 304, 406, 507, 610, 770, 872, 972, 1074, 1175, 1278], "pw": 100, "top": 52, "bot": 1022, "ph": 392, "tray": [1336, 1404], "tt": [80, 478], "tb": [562, 972], "os": 14, "mid": 690});
  G3('hanedan', tx('✦ Hanedan'), tx('Oyma kırmızı lake çerçeve, bulut motifleri, yeşim panelli orta çubuk, yeşim ve altın varak haneler, siyah lake zemin. Gerçek görselli 3B tahta.'), {"--tbl-a": "#2a0a08", "--tbl-b": "#0a0302", "--ui-acc": "#e8c040", "--frame": "#a82418", "--frame-hi": "#e8c040"}, false, {"w": 1457, "h": 1080, "cx": [105, 205, 306, 407, 508, 609, 788, 888, 988, 1090, 1186, 1286], "pw": 100, "top": 60, "bot": 1013, "ph": 398, "tray": [1342, 1408], "tt": [86, 482], "tb": [562, 972], "os": 14, "mid": 697});
  G3('maya', tx('✦ Maya ve Aztek'), tx('Yeşim taşı çerçeve, basamaklı meander ve altın çiviler, güneş diskli orta çubuk, yeşim ve pişmiş toprak tüylü haneler, obsidyen zemin. Gerçek görselli 3B tahta.'), {"--tbl-a": "#0c1a12", "--tbl-b": "#030705", "--ui-acc": "#e8b030", "--frame": "#2e6a40", "--frame-hi": "#d9a83c"}, false, {"w": 1457, "h": 1079, "cx": [114, 212, 312, 410, 508, 607, 784, 881, 979, 1078, 1177, 1276], "pw": 98, "top": 72, "bot": 998, "ph": 364, "tray": [1332, 1398], "tt": [90, 494], "tb": [566, 970], "os": 14, "mid": 696});
  G3('endulus', tx('✦ Endülüs'), tx('Oyma alçı ve zellige çini çerçeve, sekiz köşeli yıldızlı orta çubuk, mavi zellige ve fildişi arabesk haneler, zümrüt kadife. Gerçek görselli 3B tahta.'), {"--tbl-a": "#0a2414", "--tbl-b": "#030a06", "--ui-acc": "#e8c060", "--frame": "#e8dcc0", "--frame-hi": "#2a4ab0"}, false, {"w": 1457, "h": 1079, "cx": [114, 211, 310, 409, 508, 608, 784, 882, 981, 1080, 1180, 1280], "pw": 98, "top": 74, "bot": 996, "ph": 362, "tray": [1334, 1398], "tt": [90, 494], "tb": [562, 972], "os": 14, "mid": 694});
  // Renk tahtaları (genel adlarla; kulüp adı ve logosu kullanılmaz, lisanssız satış yasak)
  G3('sarikirmizi', tx('Sarı-Kırmızı Aslan'), tx('Bordo deri çerçeve, altın defne ve aslan başı amblemleri, sarı ve kırmızı işlemeli haneler, bordo kadife. Gerçek görselli 3B tahta.'), {"--tbl-a": "#3a0c0c", "--tbl-b": "#0e0303", "--ui-acc": "#f0b820", "--frame": "#7a1418", "--frame-hi": "#e8b830"}, true, {"w": 1620, "h": 1200, "cx": [126, 235, 346, 456, 567, 678, 874, 983, 1094, 1204, 1314, 1425], "pw": 109, "top": 82, "bot": 1108, "ph": 400, "tray": [1487, 1560], "tt": [100, 550], "tb": [630, 1080], "os": 14, "mid": 776});
  G3('lacivertsari', tx('Lacivert-Sarı Defne'), tx('Lacivert çerçeve, altın defne dalları, sarı ve lacivert haneler, lacivert kadife. Gerçek görselli 3B tahta.'), {"--tbl-a": "#0c1630", "--tbl-b": "#03060e", "--ui-acc": "#f0c820", "--frame": "#14204a", "--frame-hi": "#e8c040"}, true, {"w": 1620, "h": 1200, "cx": [156, 258, 362, 464, 568, 671, 895, 996, 1099, 1202, 1305, 1406], "pw": 102, "top": 105, "bot": 1092, "ph": 393, "tray": [1472, 1555], "tt": [135, 570], "tb": [635, 1060], "os": 14, "mid": 790});
  G3('siyahbeyaz', tx('Siyah-Beyaz Kartal'), tx('Gümüş ve siyah çerçeve, kartal figürleri, fildişi ve siyah mermer haneler, siyah keçe. Gerçek görselli 3B tahta.'), {"--tbl-a": "#1a1a1a", "--tbl-b": "#050505", "--ui-acc": "#e0e0e0", "--frame": "#2a2a2a", "--frame-hi": "#c0c0c0"}, true, {"w": 1620, "h": 1200, "cx": [171, 274, 379, 482, 586, 689, 905, 1008, 1112, 1214, 1318, 1420], "pw": 103, "top": 95, "bot": 1085, "ph": 390, "tray": [1480, 1558], "tt": [125, 555], "tb": [615, 1055], "os": 14, "mid": 797});
  G3('bordomavi', tx('Bordo-Mavi Dalga'), tx('Bordo çerçeve, mavi dalga işlemeleri, buz mavisi ve bordo haneler, bordo kadife. Gerçek görselli 3B tahta.'), {"--tbl-a": "#2a0a14", "--tbl-b": "#0a0306", "--ui-acc": "#7ad0f0", "--frame": "#6a1424", "--frame-hi": "#5ab8e0"}, true, {"w": 1620, "h": 1200, "cx": [158, 260, 364, 466, 570, 672, 897, 1000, 1102, 1204, 1308, 1410], "pw": 102, "top": 95, "bot": 1085, "ph": 390, "tray": [1472, 1555], "tt": [125, 560], "tb": [615, 1055], "os": 14, "mid": 790});
  // ChatGPT paket 1 ve ek tahtalar (her biri kendi ölçüsüyle)
  G3('fas', tx('Fas'), tx('Pirinç çivili sedir çerçeve, sekiz köşeli yıldızlı orta çubuk, safran ve kobalt sırlı çini haneler, kiremit rengi süet. Gerçek görselli 3B tahta.'), {"--tbl-a": "#3a1408", "--tbl-b": "#0e0502", "--ui-acc": "#f0b020", "--frame": "#8a3a1c", "--frame-hi": "#d9a040"}, true, {"w": 1620, "h": 1200, "pw": 109, "top": 66, "bot": 1112, "ph": 410, "tray": [1478, 1556], "tt": [92, 556], "tb": [618, 1088], "os": 14, "mid": 776, "cx": [129, 236, 346, 456, 566, 674, 875, 982, 1092, 1200, 1309, 1419]});
  G3('babur', tx('✦ Babür'), tx('Çiçek kakmalı beyaz mermer çerçeve, altın nilüferli orta çubuk, mermer ve kızıl kumtaşı haneler, koyu yeşil kadife. Gerçek görselli 3B tahta.'), {"--tbl-a": "#0a2414", "--tbl-b": "#030a06", "--ui-acc": "#e8c060", "--frame": "#efe6d6", "--frame-hi": "#c9a24a"}, false, {"w": 1620, "h": 1200, "pw": 109, "top": 82, "bot": 1106, "ph": 404, "tray": [1478, 1556], "tt": [92, 556], "tb": [618, 1088], "os": 14, "mid": 776, "cx": [130, 238, 348, 456, 565, 674, 874, 981, 1090, 1199, 1309, 1419]});
  G3('kente', tx('Kente'), tx('Dokuma desenli koyu ahşap çerçeve, oyma amblemli orta çubuk, altın, yeşil ve kırmızı çizgili dokuma haneler, koyu kahve keçe. Gerçek görselli 3B tahta.'), {"--tbl-a": "#2a160c", "--tbl-b": "#0a0503", "--ui-acc": "#f0b820", "--frame": "#5a3218", "--frame-hi": "#e8b030"}, true, {"w": 1620, "h": 1200, "pw": 109, "top": 82, "bot": 1106, "ph": 404, "tray": [1478, 1556], "tt": [92, 556], "tb": [618, 1088], "os": 14, "mid": 776, "cx": [130, 239, 349, 456, 566, 675, 873, 981, 1091, 1200, 1310, 1420]});
  G3('masai', tx('Boncuk İşi'), tx('Renkli cam boncuklu ahşap çerçeve, boncuk rozetli orta çubuk, kırmızı ve mavi boncuk mozaik haneler, aşı boyası süet. Gerçek görselli 3B tahta.'), {"--tbl-a": "#3a1e08", "--tbl-b": "#0e0702", "--ui-acc": "#f0c030", "--frame": "#5a2a14", "--frame-hi": "#d93a2a"}, true, {"w": 1457, "h": 1079, "cx": [116, 212, 310, 409, 508, 607, 784, 884, 983, 1081, 1179, 1277], "pw": 98, "top": 68, "bot": 1000, "ph": 372, "tray": [1334, 1400], "tt": [96, 492], "tb": [562, 968], "os": 14, "mid": 698});
  G3('kristal', tx('✦ Kristal Cam'), tx('Kesme kristal ve gümüş çerçeve, safir yıldızlı orta çubuk, kehribar ve safir kristal haneler, gece mavisi kadife. Gerçek görselli 3B tahta.'), {"--tbl-a": "#0c1430", "--tbl-b": "#03050e", "--ui-acc": "#f0a830", "--frame": "#c8d0e0", "--frame-hi": "#3a5ad0"}, false, {"w": 1620, "h": 1200, "pw": 109, "top": 76, "bot": 1102, "ph": 404, "tray": [1478, 1556], "tt": [92, 556], "tb": [618, 1088], "os": 14, "mid": 776, "cx": [132, 239, 347, 454, 564, 671, 876, 982, 1090, 1198, 1307, 1415]});
  G3('celik', tx('✦ İşlemeli Çelik'), tx('Kemerli taş çerçeve, kalkanlı perçinli orta çubuk, gümüş işlemeli çelik ve siyah haneler, siyah kadife. Gerçek görselli 3B tahta.'), {"--tbl-a": "#141414", "--tbl-b": "#040404", "--ui-acc": "#e8c060", "--frame": "#7a6a5a", "--frame-hi": "#c9c9d0"}, false, {"w": 1620, "h": 1200, "pw": 109, "top": 82, "bot": 1106, "ph": 404, "tray": [1478, 1556], "tt": [92, 556], "tb": [618, 1088], "os": 14, "mid": 776, "cx": [126, 234, 346, 456, 566, 678, 873, 982, 1093, 1203, 1314, 1424]});
  G3('oyma', tx('Oymalı Ahşap'), tx('Kelt düğümü oymalı ceviz çerçeve, demir köşelikler, akçaağaç ve kızıl boyalı haneler, kömür rengi keçe. Gerçek görselli 3B tahta.'), {"--tbl-a": "#1c1410", "--tbl-b": "#070504", "--ui-acc": "#d9483a", "--frame": "#5a3a20", "--frame-hi": "#a0a0a8"}, true, {"w": 1620, "h": 1200, "pw": 109, "top": 82, "bot": 1106, "ph": 404, "tray": [1478, 1556], "tt": [92, 556], "tb": [618, 1088], "os": 14, "mid": 776, "cx": [127, 236, 346, 456, 566, 676, 871, 980, 1090, 1200, 1309, 1419]});
  // 41 tahtalık paketten 35 yeni tahta (21 Kasım 2026; Hohloma ve Kelt sembolleri yüzünden alınmadı). Ölçüm: tools3/olc5.py
  G3('polinezya', tx("Polinezya"), tx("Oyma ahşap çerçeve, kaplumbağa amblemli orta çubuk, dalga desenli turkuaz ve kum rengi haneler, okyanus yeşili keçe. Gerçek görselli 3B tahta."), {"--tbl-a": "#311608", "--tbl-b": "#0e0602", "--ui-acc": "#d59146", "--frame": "#703214", "--frame-hi": "#ca6534"}, true, {"w": 1620, "h": 1200, "cx": [128, 238, 348, 459, 570, 678, 903, 1010, 1118, 1225, 1328, 1426], "pw": 108.0, "top": 60, "bot": 1075, "ph": 379, "tray": [1493, 1563], "tt": [72, 576], "tb": [624, 1063], "os": 14, "mid": 790});
  G3('arktik', tx("Arktik"), tx("Buz beyazı oyma çerçeve, kar kristali amblem, buz mavisi ve gümüş haneler, gece laciverdi keçe. Gerçek görselli 3B tahta."), {"--tbl-a": "#504b47", "--tbl-b": "#161514", "--ui-acc": "#6498b9", "--frame": "#b7aca2", "--frame-hi": "#ffffff"}, true, {"w": 1620, "h": 1200, "cx": [128, 238, 348, 458, 570, 680, 906, 1012, 1120, 1226, 1332, 1433], "pw": 109.0, "top": 56, "bot": 1067, "ph": 376, "tray": [1501, 1571], "tt": [68, 576], "tb": [624, 1055], "os": 14, "mid": 793});
  G3('inka', tx("İnka"), tx("Altın işlemeli kabartma çerçeve, güneş amblemli taş çubuk, kırmızı ve altın dokuma haneler, kahve keçe. Gerçek görselli 3B tahta."), {"--tbl-a": "#331b0d", "--tbl-b": "#0e0703", "--ui-acc": "#e49129", "--frame": "#763f1f", "--frame-hi": "#d47a46"}, true, {"w": 1620, "h": 1200, "cx": [126, 236, 347, 457, 568, 677, 903, 1010, 1116, 1226, 1329, 1430], "pw": 109.5, "top": 35, "bot": 1090, "ph": 391, "tray": [1498, 1568], "tt": [47, 576], "tb": [624, 1078], "os": 14, "mid": 790});
  G3('najeon', tx("✦ Sedef Lake"), tx("Siyah lake ve sedef kakma çerçeve, turna ve çam işlemeli orta çubuk, çiçekli sedef haneler, siyah kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#060403", "--tbl-b": "#010100", "--ui-acc": "#bc8d54", "--frame": "#0f0907", "--frame-hi": "#2c231f"}, false, {"w": 1620, "h": 1200, "cx": [139, 243, 349, 457, 566, 675, 916, 1019, 1120, 1225, 1327, 1431], "pw": 104.5, "top": 101, "bot": 1012, "ph": 348, "tray": [1496, 1566], "tt": [113, 576], "tb": [624, 1000], "os": 14, "mid": 796});
  G3('venedik', tx("✦ Venedik"), tx("Bordo ve altın varaklı barok çerçeve, kanatlı aslan madalyonu, altın ve yeşil mermer haneler, zümrüt kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#231408", "--tbl-b": "#0a0502", "--ui-acc": "#e9a62c", "--frame": "#502f14", "--frame-hi": "#976034"}, false, {"w": 1620, "h": 1200, "cx": [126, 235, 347, 457, 568, 679, 872, 979, 1090, 1200, 1311, 1422], "pw": 111.0, "top": 56, "bot": 1102, "ph": 428, "tray": [1491, 1561], "tt": [68, 576], "tb": [624, 1090], "os": 14, "mid": 776});
  G3('kilim', tx("Kilim"), tx("Kilim dokumalı çerçeve, ahşap orta çubuk, motifli kırmızı ve lacivert dokuma haneler, bordo keçe. Gerçek görselli 3B tahta."), {"--tbl-a": "#301512", "--tbl-b": "#0d0605", "--ui-acc": "#a3311a", "--frame": "#6e3029", "--frame-hi": "#c76257"}, true, {"w": 1620, "h": 1200, "cx": [128, 235, 344, 456, 568, 678, 878, 985, 1096, 1204, 1315, 1426], "pw": 110.5, "top": 65, "bot": 1086, "ph": 409, "tray": [1495, 1565], "tt": [77, 576], "tb": [624, 1074], "os": 14, "mid": 778});
  G3('col', tx("Çöl"), tx("Kum taşı oyma çerçeve, kum tepeli orta süs, altın ve lacivert çini haneler, kahve keçe. Gerçek görselli 3B tahta."), {"--tbl-a": "#503516", "--tbl-b": "#170f06", "--ui-acc": "#e49834", "--frame": "#b87932", "--frame-hi": "#ffd965"}, true, {"w": 1620, "h": 1200, "cx": [140, 244, 350, 457, 566, 674, 915, 1018, 1120, 1224, 1328, 1426], "pw": 104.0, "top": 74, "bot": 1031, "ph": 371, "tray": [1490, 1560], "tt": [86, 576], "tb": [624, 1019], "os": 14, "mid": 794});
  G3('bahce', tx("✦ Gül Bahçesi"), tx("Gül ve sarmaşık işli yeşil çerçeve, gül amblemli orta çubuk, pembe ve yeşil haneler, koyu yeşil kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#0c0e03", "--tbl-b": "#030400", "--ui-acc": "#be7e20", "--frame": "#1d2107", "--frame-hi": "#434a1f"}, false, {"w": 1620, "h": 1200, "cx": [140, 245, 352, 458, 566, 672, 915, 1017, 1120, 1224, 1328, 1431], "pw": 104.5, "top": 89, "bot": 1019, "ph": 360, "tray": [1496, 1566], "tt": [101, 576], "tb": [624, 1007], "os": 14, "mid": 794});
  G3('mercan', tx("✦ Mercan"), tx("Sedef ve mercan dallı çerçeve, istiridye amblemi, mercan ve turkuaz haneler, gece laciverdi kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#4a3d39", "--tbl-b": "#151110", "--ui-acc": "#e85026", "--frame": "#ab8d84", "--frame-hi": "#fffaea"}, false, {"w": 1620, "h": 1200, "cx": [144, 245, 354, 460, 568, 675, 918, 1020, 1122, 1227, 1328, 1431], "pw": 104.0, "top": 94, "bot": 1018, "ph": 359, "tray": [1495, 1565], "tt": [106, 576], "tb": [624, 1006], "os": 14, "mid": 796});
  G3('orman', tx("Orman"), tx("Yosunlu ağaç kabuğu çerçeve, meşe yapraklı orta çubuk, yaprak desenli yeşil ve turuncu haneler, koyu yeşil keçe. Gerçek görselli 3B tahta."), {"--tbl-a": "#2a1d0b", "--tbl-b": "#0c0803", "--ui-acc": "#cd792c", "--frame": "#604219", "--frame-hi": "#b07f3d"}, true, {"w": 1620, "h": 1200, "cx": [139, 244, 352, 460, 566, 674, 918, 1019, 1123, 1226, 1328, 1431], "pw": 104.5, "top": 117, "bot": 994, "ph": 337, "tray": [1496, 1566], "tt": [129, 576], "tb": [624, 982], "os": 14, "mid": 796});
  G3('gunbatimi', tx("Gün Batımı"), tx("İşlemeli bakır deri çerçeve, güneş amblemi, turuncu ve mor geçişli haneler, mürdüm kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#391b0c", "--tbl-b": "#100703", "--ui-acc": "#e75f06", "--frame": "#823e1c", "--frame-hi": "#e77942"}, true, {"w": 1620, "h": 1200, "cx": [140, 244, 352, 460, 568, 674, 918, 1019, 1122, 1225, 1328, 1432], "pw": 104.0, "top": 95, "bot": 1008, "ph": 347, "tray": [1496, 1566], "tt": [107, 576], "tb": [624, 996], "os": 14, "mid": 796});
  G3('kar', tx("Kar Kristali"), tx("Kırağı işli gümüş çerçeve, kar kristali amblem, buz mavisi ve beyaz haneler, gece laciverdi keçe. Gerçek görselli 3B tahta."), {"--tbl-a": "#404145", "--tbl-b": "#121213", "--ui-acc": "#5593bf", "--frame": "#94969f", "--frame-hi": "#ffffff"}, true, {"w": 1620, "h": 1200, "cx": [141, 244, 352, 460, 568, 675, 918, 1020, 1122, 1226, 1328, 1431], "pw": 103.5, "top": 108, "bot": 1003, "ph": 345, "tray": [1495, 1565], "tt": [120, 576], "tb": [624, 991], "os": 14, "mid": 796});
  G3('kiraz', tx("Kiraz Çiçeği"), tx("Kiraz çiçekli açık ahşap çerçeve, çiçekli orta çubuk, pembe ve fildişi haneler, lacivert keçe. Gerçek görselli 3B tahta."), {"--tbl-a": "#554436", "--tbl-b": "#18130f", "--ui-acc": "#c77250", "--frame": "#c29c7d", "--frame-hi": "#ffffe0"}, true, {"w": 1620, "h": 1200, "cx": [143, 246, 354, 460, 568, 675, 918, 1020, 1122, 1226, 1327, 1430], "pw": 103.5, "top": 95, "bot": 1015, "ph": 357, "tray": [1494, 1564], "tt": [107, 576], "tb": [624, 1003], "os": 14, "mid": 796});
  G3('rock', tx("Rock"), tx("Perçinli deri ve çelik çerçeve, şimşek amblemi, kırmızı ve fırçalanmış çelik haneler, siyah keçe. Gerçek görselli 3B tahta."), {"--tbl-a": "#0c0909", "--tbl-b": "#030202", "--ui-acc": "#b50503", "--frame": "#1c1615", "--frame-hi": "#423837"}, true, {"w": 1620, "h": 1200, "cx": [140, 244, 352, 457, 567, 674, 921, 1023, 1124, 1228, 1332, 1434], "pw": 104.0, "top": 99, "bot": 1015, "ph": 359, "tray": [1498, 1568], "tt": [111, 576], "tb": [624, 1003], "os": 14, "mid": 798});
  G3('arcade', tx("Arcade"), tx("Neon ışıklı çerçeve, piksel amblemli orta çubuk, pembe ve turkuaz neon haneler, mor zemin. Gerçek görselli 3B tahta."), {"--tbl-a": "#100d11", "--tbl-b": "#040305", "--ui-acc": "#2da0c2", "--frame": "#251f28", "--frame-hi": "#514655"}, true, {"w": 1620, "h": 1200, "cx": [140, 246, 353, 460, 567, 674, 918, 1022, 1126, 1228, 1331, 1434], "pw": 105.0, "top": 90, "bot": 1022, "ph": 362, "tray": [1499, 1569], "tt": [102, 576], "tb": [624, 1010], "os": 14, "mid": 796});
  G3('noir', tx("Noir"), tx("Krom ve siyah lake çerçeve, yelpaze amblemi, gümüş ve siyah çizgili haneler, siyah kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#0d0c0b", "--tbl-b": "#030303", "--ui-acc": "#897f79", "--frame": "#1e1c1a", "--frame-hi": "#45413e"}, true, {"w": 1620, "h": 1200, "cx": [141, 245, 352, 459, 568, 675, 916, 1021, 1122, 1226, 1329, 1434], "pw": 105.0, "top": 109, "bot": 1004, "ph": 333, "tray": [1499, 1569], "tt": [121, 576], "tb": [624, 992], "os": 14, "mid": 796});
  G3('vahsibati', tx("Vahşi Batı"), tx("Ahşap ve halat çerçeve, at nalı amblemi, yıldızlı kırmızı ve kum rengi deri haneler, kahve keçe. Gerçek görselli 3B tahta."), {"--tbl-a": "#332216", "--tbl-b": "#0e0906", "--ui-acc": "#d78441", "--frame": "#754f33", "--frame-hi": "#d39467"}, true, {"w": 1620, "h": 1200, "cx": [138, 247, 357, 466, 572, 681, 940, 1044, 1147, 1250, 1352, 1452], "pw": 105.0, "top": 73, "bot": 1064, "ph": 389, "tray": [1517, 1587], "tt": [85, 576], "tb": [624, 1052], "os": 14, "mid": 810});
  G3('korsan', tx("✦ Korsan"), tx("Halat ve pirinç çerçeve, pusula amblemli ahşap çubuk, altın ve fildişi haneler, deniz yeşili kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#20130b", "--tbl-b": "#090503", "--ui-acc": "#df9938", "--frame": "#4a2c1b", "--frame-hi": "#8c5c40"}, false, {"w": 1620, "h": 1200, "cx": [145, 250, 358, 465, 575, 685, 923, 1027, 1134, 1238, 1344, 1442], "pw": 106.5, "top": 150, "bot": 998, "ph": 323, "tray": [1508, 1578], "tt": [162, 576], "tb": [624, 986], "os": 14, "mid": 804});
  G3('steampunk', tx("✦ Steampunk"), tx("Dişli ve boru süslü pirinç çerçeve, pusula amblemi, altın ve kahve haneler, ceviz zemin. Gerçek görselli 3B tahta."), {"--tbl-a": "#1f1007", "--tbl-b": "#090402", "--ui-acc": "#d4903e", "--frame": "#482610", "--frame-hi": "#89522f"}, false, {"w": 1620, "h": 1200, "cx": [147, 254, 362, 468, 577, 684, 916, 1021, 1128, 1235, 1339, 1443], "pw": 107.0, "top": 106, "bot": 1016, "ph": 334, "tray": [1509, 1579], "tt": [118, 576], "tb": [624, 1004], "os": 14, "mid": 800});
  G3('ejderha', tx("✦ Ejderha"), tx("Pullu altın çerçeve, kehribar gözlü orta süs, ejder pulu desenli kırmızı ve altın haneler, siyah kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#170b04", "--tbl-b": "#060301", "--ui-acc": "#cc832f", "--frame": "#361a09", "--frame-hi": "#6c3e23"}, false, {"w": 1620, "h": 1200, "cx": [138, 248, 358, 468, 577, 686, 919, 1025, 1132, 1238, 1343, 1448], "pw": 108.0, "top": 80, "bot": 1016, "ph": 338, "tray": [1515, 1585], "tt": [92, 576], "tb": [624, 1004], "os": 14, "mid": 802});
  G3('buyucu', tx("✦ Büyücü"), tx("Yıldızlı deri cilt çerçeve, ametist amblemli orta çubuk, yıldızlı lacivert ve parşömen haneler, gece mavisi kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#160807", "--tbl-b": "#060202", "--ui-acc": "#d89f5b", "--frame": "#331310", "--frame-hi": "#67332e"}, false, {"w": 1620, "h": 1200, "cx": [142, 248, 357, 464, 573, 681, 940, 1048, 1155, 1264, 1372, 1477], "pw": 108.0, "top": 112, "bot": 1030, "ph": 348, "tray": [1544, 1614], "tt": [124, 576], "tb": [624, 1018], "os": 14, "mid": 810});
  G3('gotik', tx("✦ Gotik"), tx("Kemerli dökme demir çerçeve, yakut amblemi, kırmızı ve gümüş işlemeli haneler, bordo kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#0a0907", "--tbl-b": "#030202", "--ui-acc": "#a60304", "--frame": "#181411", "--frame-hi": "#3c3530"}, false, {"w": 1620, "h": 1200, "cx": [147, 255, 362, 469, 576, 685, 917, 1022, 1129, 1235, 1340, 1442], "pw": 107.0, "top": 130, "bot": 1006, "ph": 334, "tray": [1508, 1578], "tt": [142, 576], "tb": [624, 994], "os": 14, "mid": 801});
  G3('kahraman', tx("✦ Kahraman"), tx("Altın ve mavi zırh çerçeve, yıldız amblemi, kırmızı ve mavi haneler, lacivert kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#342312", "--tbl-b": "#0e0a05", "--ui-acc": "#a74a32", "--frame": "#77512a", "--frame-hi": "#d59859"}, false, {"w": 1620, "h": 1200, "cx": [146, 252, 360, 468, 576, 687, 914, 1022, 1127, 1234, 1340, 1444], "pw": 107.5, "top": 136, "bot": 988, "ph": 321, "tray": [1511, 1581], "tt": [148, 576], "tb": [624, 976], "os": 14, "mid": 800});
  G3('kahvehane', tx("Kahvehane"), tx("Ceviz oyma çerçeve, pirinç süslü orta çubuk, fildişi ve kahve haneler, yeşil keçe. Gerçek görselli 3B tahta."), {"--tbl-a": "#251209", "--tbl-b": "#0a0502", "--ui-acc": "#a25722", "--frame": "#542915", "--frame-hi": "#9d5737"}, true, {"w": 1620, "h": 1200, "cx": [143, 250, 359, 466, 575, 683, 920, 1024, 1132, 1238, 1344, 1448], "pw": 107.0, "top": 106, "bot": 1014, "ph": 340, "tray": [1514, 1584], "tt": [118, 576], "tb": [624, 1002], "os": 14, "mid": 802});
  G3('sinema', tx("✦ Sinema"), tx("Işıklı kadife sahne çerçevesi, klaket amblemi, altın ve bordo haneler, siyah kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#2c0f01", "--tbl-b": "#0c0400", "--ui-acc": "#c98833", "--frame": "#652403", "--frame-hi": "#b94e19"}, false, {"w": 1620, "h": 1200, "cx": [146, 251, 360, 468, 575, 684, 919, 1025, 1131, 1236, 1342, 1445], "pw": 106.0, "top": 93, "bot": 1019, "ph": 353, "tray": [1511, 1581], "tt": [105, 576], "tb": [624, 1007], "os": 14, "mid": 802});
  G3('galaktik', tx("✦ Galaktik"), tx("Krom ve neon çerçeve, enerji halkası amblemi, mor nebula ve gümüş haneler, uzay laciverdi zemin. Gerçek görselli 3B tahta."), {"--tbl-a": "#232526", "--tbl-b": "#0a0a0b", "--ui-acc": "#6524ad", "--frame": "#505558", "--frame-hi": "#979fa3"}, false, {"w": 1620, "h": 1200, "cx": [148, 258, 368, 478, 586, 692, 914, 1020, 1129, 1237, 1345, 1447], "pw": 108.0, "top": 116, "bot": 996, "ph": 322, "tray": [1514, 1584], "tt": [128, 576], "tb": [624, 984], "os": 14, "mid": 803});
  G3('siber', tx("Siber"), tx("Devre desenli neon çerçeve, altıgen amblem, pembe ve turkuaz neon haneler, siyah zemin. Gerçek görselli 3B tahta."), {"--tbl-a": "#100c14", "--tbl-b": "#040305", "--ui-acc": "#307daa", "--frame": "#261c2e", "--frame-hi": "#52425f"}, true, {"w": 1620, "h": 1200, "cx": [147, 254, 362, 470, 578, 687, 920, 1026, 1130, 1237, 1344, 1449], "pw": 107.0, "top": 88, "bot": 1040, "ph": 369, "tray": [1515, 1585], "tt": [100, 576], "tb": [624, 1028], "os": 14, "mid": 804});
  G3('hologram', tx("✦ Hologram"), tx("Işıyan cam çerçeve, enerji küresi amblemi, buz mavisi ve beyaz ışık haneler, gece mavisi zemin. Gerçek görselli 3B tahta."), {"--tbl-a": "#23323e", "--tbl-b": "#0a0e11", "--ui-acc": "#0e86cd", "--frame": "#50728f", "--frame-hi": "#97cdfc"}, false, {"w": 1620, "h": 1200, "cx": [148, 256, 364, 472, 582, 692, 916, 1023, 1130, 1237, 1344, 1449], "pw": 107.5, "top": 118, "bot": 999, "ph": 336, "tray": [1516, 1586], "tt": [130, 576], "tb": [624, 987], "os": 14, "mid": 804});
  G3('mars', tx("Mars"), tx("Paslı pas kızılı metal çerçeve, gezegen amblemi, kızıl ve kum rengi haneler, koyu kızıl zemin. Gerçek görselli 3B tahta."), {"--tbl-a": "#361308", "--tbl-b": "#0f0502", "--ui-acc": "#d44d08", "--frame": "#7c2d14", "--frame-hi": "#de5e34"}, true, {"w": 1620, "h": 1200, "cx": [145, 250, 359, 467, 576, 682, 922, 1026, 1133, 1238, 1343, 1445], "pw": 105.5, "top": 106, "bot": 1012, "ph": 340, "tray": [1510, 1580], "tt": [118, 576], "tb": [624, 1000], "os": 14, "mid": 802});
  G3('robot', tx("Robot"), tx("Perçinli çelik çerçeve, dişli amblemi, sarı-siyah ikaz çizgili ve gümüş haneler, grafit zemin. Gerçek görselli 3B tahta."), {"--tbl-a": "#312d2a", "--tbl-b": "#0e0c0c", "--ui-acc": "#f5b302", "--frame": "#716760", "--frame-hi": "#ccbbb0"}, true, {"w": 1620, "h": 1200, "cx": [145, 251, 360, 468, 578, 688, 923, 1028, 1137, 1245, 1352, 1455], "pw": 107, "top": 95, "bot": 1015, "ph": 350, "tray": [1521, 1591], "tt": [107, 576], "tb": [624, 1003], "os": 14, "mid": 806});
  G3('kuantum', tx("✦ Kuantum"), tx("Işık dalgalı krom çerçeve, atom amblemi, mor ve mavi enerji haneler, siyah zemin. Gerçek görselli 3B tahta."), {"--tbl-a": "#161721", "--tbl-b": "#060609", "--ui-acc": "#0a61b2", "--frame": "#33344c", "--frame-hi": "#67698f"}, false, {"w": 1620, "h": 1200, "cx": [146, 256, 364, 474, 582, 691, 914, 1024, 1130, 1239, 1347, 1453], "pw": 108.5, "top": 119, "bot": 990, "ph": 319, "tray": [1520, 1590], "tt": [131, 576], "tb": [624, 978], "os": 14, "mid": 802});
  G3('biyolum', tx("✦ Biyolüminesan"), tx("Işıyan deniz yosunlu çerçeve, deniz anası amblemi, mor ve turkuaz ışıltılı haneler, gece mavisi zemin. Gerçek görselli 3B tahta."), {"--tbl-a": "#0a1316", "--tbl-b": "#030506", "--ui-acc": "#1a7ab4", "--frame": "#182c34", "--frame-hi": "#3b5b68"}, false, {"w": 1620, "h": 1200, "cx": [146, 253, 362, 470, 580, 687, 918, 1025, 1130, 1239, 1346, 1452], "pw": 107.0, "top": 102, "bot": 1013, "ph": 345, "tray": [1518, 1588], "tt": [114, 576], "tb": [624, 1001], "os": 14, "mid": 802});
  G3('krom', tx("✦ Krom"), tx("Ayna krom çerçeve, krom amblem, petrol mavisi ve beyaz haneler, petrol mavisi kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#2f2e2f", "--tbl-b": "#0d0d0d", "--ui-acc": "#029daf", "--frame": "#6c6a6c", "--frame-hi": "#c4c0c3"}, false, {"w": 1620, "h": 1200, "cx": [147, 254, 362, 470, 579, 687, 921, 1026, 1130, 1238, 1342, 1446], "pw": 107.5, "top": 92, "bot": 1026, "ph": 358, "tray": [1513, 1583], "tt": [104, 576], "tb": [624, 1014], "os": 14, "mid": 804});
  G3('artdeco', tx("✦ Art Deco"), tx("Altın yelpaze süslü siyah çerçeve, yelpaze amblemi, fildişi ve siyah haneler, zümrüt kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#040301", "--tbl-b": "#010000", "--ui-acc": "#d8a14a", "--frame": "#0a0703", "--frame-hi": "#241f19"}, false, {"w": 1620, "h": 1200, "cx": [147, 252, 360, 468, 576, 686, 919, 1026, 1131, 1239, 1344, 1450], "pw": 107.5, "top": 99, "bot": 1019, "ph": 347, "tray": [1517, 1587], "tt": [111, 576], "tb": [624, 1007], "os": 14, "mid": 802});
  G3('siyahaltin', tx("✦ Siyah Altın"), tx("Siyah mermer ve altın çerçeve, altın gül amblemi, altın ve siyah mermer haneler, siyah kadife. Gerçek görselli 3B tahta."), {"--tbl-a": "#090705", "--tbl-b": "#020201", "--ui-acc": "#dd9627", "--frame": "#15100c", "--frame-hi": "#372f27"}, false, {"w": 1620, "h": 1200, "cx": [144, 252, 361, 469, 577, 687, 920, 1024, 1130, 1238, 1346, 1448], "pw": 108.0, "top": 92, "bot": 1022, "ph": 348, "tray": [1515, 1585], "tt": [104, 576], "tb": [624, 1010], "os": 14, "mid": 804});
  // Alt taban düzeltmesi (kullanıcı, 21 Kasım 2026: "bazı tahtalarda pullar alt kısımdaki yataydan daha yukarda duruyor; üstteki gibi kenara dayanmış olmalı").
  // İlk ölçüm alt sıranın tabanını bazı görsellerde yukarıda bulmuştu. Taban görselden yeniden ölçüldü (tools3/taban.py, hane → çerçeve geçişi) ve gözle denetlendi;
  // hanenin ucu yerinde kalır, hane boyu (ph) aradaki fark kadar uzar.
  // ---------- Hareketli tahtalar (kullanıcı, 22 Kasım 2026: "tahtaların bazıları hareketli olsun") ----------
  // Tahtanın üstünde, pulların altında ince bir canlı katman (#gbAmb). Görsel dosyası değişmez; katman kodla çizilir.
  // isilti: yavaşça süzülen ışık zerreleri · yildiz: göz kırpan yıldızlar · tarama: ekranı geçen ışık çizgisi · kivilcim: yükselen kıvılcımlar · kar: düşen kar.
  // "Canlı efektler" kapalıyken ya da cihazda "hareketi azalt" açıkken çizilmez. Oyunun kendi hızına dokunmaz: katman yalnız görseldir.
  const HAREKET = { biyolum3: 'isilti', mercan3: 'isilti', galaktik3: 'yildiz', kuantum3: 'yildiz', hologram3: 'tarama', siber3: 'tarama', robot3: 'tarama', sinema3: 'tarama', ejderha3: 'kivilcim', kar3: 'kar' };
  Object.keys(HAREKET).forEach(id => { if (SETS[id]) SETS[id].fx = HAREKET[id]; });

  const TABAN = {"lale3": 1022, "bizans3": 1020, "polinezya3": 1122, "arktik3": 1122, "inka3": 1123, "najeon3": 1100, "venedik3": 1117, "kilim3": 1106, "col3": 1080, "bahce3": 1092, "mercan3": 1095, "orman3": 1094, "gunbatimi3": 1097, "kar3": 1095, "kiraz3": 1093, "rock3": 1079, "arcade3": 1099, "noir3": 1085, "vahsibati3": 1109, "korsan3": 1026, "steampunk3": 1032, "ejderha3": 1034, "buyucu3": 1065, "gotik3": 1032, "kahraman3": 1040, "kahvehane3": 1028, "sinema3": 1044, "galaktik3": 1034, "siber3": 1040, "hologram3": 1061, "mars3": 1063, "robot3": 1043, "kuantum3": 1058, "biyolum3": 1037, "krom3": 1036, "artdeco3": 1068, "siyahaltin3": 1045};
  for (const id in TABAN) { const st = SETS[id]; if (!st || !st.geo) continue; const g = st.geo = Object.assign({}, st.geo); g.ph += TABAN[id] - g.bot; g.bot = TABAN[id]; }
  // Pullar çerçeveye değsin (kullanıcı, 19 Aralık 2026): tahtaların üst ve alt kenar ölçüleri bütün tavla oyunlarında aynı görseller için aynıdır, tek kaynakta durur
  // (çekirdek: aileler/tavla/varlik, game/vitrin.js, GBV.OLCU). Bir tahtanın ölçüsü orada düzeltilir, kurulumla bütün oyunlara gelir; burada tablo tutulmaz.
  GV.olcuUygula(SETS);
  // Hane ortası düzeltmesi (v21; kullanıcı, 23 Kasım 2026, Bizans ekran görüntüsüyle: "pullar tavla zemininde yerinde değil"). Bu dört tahtanın görseli ortak
  // ölçüye (CGEO) ya da kayık ölçüye oturmuyordu: pul üçgenin ortasında değil, yanında duruyordu (Bizans'ta sağ yarıda 12, Lale'de 14 birime kadar).
  // Değerler görselden ölçüldü: her hanenin üçgeni ayna simetrisiyle bulundu, üst ve alt sıra birbirini doğruladı (fark ≤ 4 birim). mid: iki yarı arasındaki çubuğun ortası.
  // 19 Aralık 2026: değerler tek kaynağa taşındı (çekirdek game/vitrin.js, GBV.OLCU.hane); yukarıdaki GV.olcuUygula(SETS) işler, on beş oyunun hepsi alır.
  const SLP = { id: 'tahta_selcuklu', name: tx('✦ Selçuklu Yıldızı'), desc: tx('Gerçek görselli 3B tahta.'), price: '₺49,99', give: { set: ['selcuklu3'] }, shelf: 'tas', owned: () => Kit.eco.owns('selcuklu3') };
  const PRP = { id: 'tahta_pers', name: tx('✦ Pers Sarayı'), desc: tx('Gerçek görselli 3B tahta.'), price: '₺49,99', give: { set: ['pers3'] }, shelf: 'tas', owned: () => Kit.eco.owns('pers3') };
  const YNP = { id: 'tahta_yunan', name: tx('✦ Antik Yunan'), desc: tx('Gerçek görselli 3B tahta.'), price: '₺49,99', give: { set: ['yunan3'] }, shelf: 'tas', owned: () => Kit.eco.owns('yunan3') };
  const RMP = { id: 'tahta_roma', name: tx('✦ Roma İmparatorluğu'), desc: tx('Gerçek görselli 3B tahta.'), price: '₺49,99', give: { set: ['roma3'] }, shelf: 'tas', owned: () => Kit.eco.owns('roma3') };
  const MSP = { id: 'tahta_misir', name: tx('✦ Antik Mısır'), desc: tx('Gerçek görselli 3B tahta.'), price: '₺49,99', give: { set: ['misir3'] }, shelf: 'tas', owned: () => Kit.eco.owns('misir3') };
  const IZP = { id: 'tahta_iznik', name: tx('✦ İznik Sarayı'), desc: tx('Gerçek görselli 3B tahta.'), price: '₺49,99', give: { set: ['iznik3'] }, shelf: 'tas', owned: () => Kit.eco.owns('iznik3') };
  // Karışık paketler: yalnız bu paketlerde olan tahta, pul, zar ve avatarlar (inciyle ya da gerçek parayla; sahip olunanlar inci fiyatından düşülür)
  const pkIds = (O, pk) => Object.keys(O).filter(id => O[id].pk === pk);
  const KARMA = [
    { id: 'karma10', name: tx('Karışık 10\'lu paket'), price: '₺24,99', give: { set: pkIds(SETS, 'karma10'), pul: pkIds(PUL, 'karma10'), zar: pkIds(ZAR, 'karma10'), av: pkIds(AV, 'karma10') } },
    { id: 'karma20', name: tx('Karışık 20\'li paket'), price: '₺44,99', give: { set: pkIds(SETS, 'karma20'), pul: pkIds(PUL, 'karma20'), zar: pkIds(ZAR, 'karma20'), av: pkIds(AV, 'karma20') } }];
  const KK = [['set', SETS], ['pul', PUL], ['zar', ZAR], ['av', AV]];
  const kOwn = (k, id) => (k === 'set' ? Kit.eco.owns(id) : owns(k, id));
  const kLeft = t => { pdReal++; try { return kLeft0(t); } finally { pdReal--; } };
  const kLeft0 = t => KK.reduce((l, [k, O]) => l.concat(t.give[k].filter(id => !kOwn(k, id)).map(id => [k, id])), []);
  const kInci = t => Math.max(5, Math.round(kLeft(t).reduce((s, [k, id]) => s + (k === 'set' ? SETS : AKS[k])[id].price, 0) * 0.75 / 5) * 5);
  KARMA.forEach(t => { t.shelf = 'tas'; t.owned = () => hasAll(t.give); const n = KK.reduce((s, [k]) => s + t.give[k].length, 0); t.n = n;
    t.desc = tx('{0} parça: {1} tahta, {2} pul, {3} zar, {4} avatar. Hepsi yalnız bu pakette.', n, t.give.set.length, t.give.pul.length, t.give.zar.length, t.give.av.length); });
  const tasLeft = t => { pdReal++; try { return t.give[t.kind].filter(id => AKS[t.kind][id] && !owns(t.kind, id)); } finally { pdReal--; } };
  const tasInci = t => { const L = AKS[t.kind], sum = tasLeft(t).reduce((a, id) => a + L[id].price, 0); return Math.max(5, Math.round(sum * 0.75 / 5) * 5); };
  // ---------- Usta işi görünüm: doku, akşam masası ve temalı arayüz satılır; oyunun temel görünümü herkese açıktır ----------
  const LUX_INCI = 40;
  const luxOwn = () => !!(Kit.eco.p.full || rec().lux);
  const luxOn = () => (luxOwn() && !rec().luxOff) || !!ui.luxTry || !!sceneOf() || (!!Kit.eco.p && !!trial() && trial().kind === 'lux');   // lüks salon kendi dokusu ve masasıyla gelir
  // Limuzin: görselli zeminin adresi tam yazılır; değişkendeki göreli adres game.css'e göre çözülüyordu (404).
  function applyZem() {   // seçili masa zemini oyun ekranının arkasına; "Açık ekran" seçilirse eski açık görünüm
    const z = ZEM[Kit.eco.p ? onOf('zem') : DEF.zem] || ZEM[DEF.zem], b = document.body, on = !!(z.bg || z.img);
    b.classList.toggle('zem', on);
    if (on) { b.style.setProperty('--zem-bg', z.img ? 'url(' + new URL(z.img, document.baseURI).href + ') center/cover no-repeat' : z.bg); b.style.setProperty('--m-tbl-a', z.a); b.style.setProperty('--m-tbl-b', z.b); }
    else ['--zem-bg', '--m-tbl-a', '--m-tbl-b'].forEach(v => b.style.removeProperty(v));
    zemFx(on ? z : null);
    return on;
  }
  // Hareketli zemin (kullanıcı, 21 Kasım 2026: "mağaza için 3D lüks gözüken tasarımlı ve animatif şeyler"): zeminin üstünde, arayüzün altında efekt katmanları.
  // Kodla çizilenler: parilti (ışık süzmesi), toz (altın tozu), mum (köşelerde titreyen mum ışığı), duman, yildiz (göz kırpan yıldızlar), su (yansıyan su ışığı).
  // Görselli katman: { t: 'img drift' | 'img flick' | 'img pan' | 'img pulse' | 'img spin', img: 'game/img/zemin/<ad>_fx1.webp' }; siyah zeminli görsel "screen" ile karışır.
  // Canlı efektler ayarı (rec.ambOff) ya da cihazın "hareketi azalt" ayarı açıksa katman çizilmez.
  const zemFxHTML = (fx, cls) => (fx || []).map(f => { const o = typeof f === 'string' ? { t: f } : f; return '<i class="zfx ' + o.t + (cls ? ' ' + cls : '') + '"' + (o.img ? ' style="background-image:url(' + o.img + ')"' : '') + '></i>'; }).join('');
  function zemFx(z) {
    let d = document.getElementById('zemFx'); if (!d) { d = document.createElement('div'); d.id = 'zemFx'; d.setAttribute('aria-hidden', 'true'); document.body.insertBefore(d, document.body.firstChild); }
    const on = !!(z && z.fx && !rec().ambOff && !Kit.calm()), key = on ? (z.name + '|' + JSON.stringify(z.fx)) : '';
    if (d.dataset.k === key) return; d.dataset.k = key; d.innerHTML = on ? zemFxHTML(z.fx) : ''; d.hidden = !on;
  }
  function applyLux() { const z = applyZem(), on = luxOn(); document.body.classList.toggle('lux', on); document.body.classList.toggle('masa', on || z); document.body.dataset.scene = sceneOf(); ambient(); }
  // ---------- Canlı efektler (lüks salonlar): mum ışığı, yapraklar ve ateş böcekleri, ışık süzmesi ----------
  const setFx = () => { const st = SETS[curSet()]; return st && st.fx ? st.fx : ''; };   // tahtanın kendi canlı katmanı
  const ambOn = () => (!!sceneOf() || !!setFx()) && !rec().ambOff && !Kit.calm() && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function ambient() {
    const box = el('gbAmb'); if (!box) return; const sc = ambOn() ? (sceneOf() || 'f:' + setFx()) : '';
    if (box.dataset.sc === sc) return; box.dataset.sc = sc;
    const rnd = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
    const spread = (n, cls, extra) => Array.from({ length: n }, () => '<i class="' + cls + '" style="left:' + rnd(2, 96) + '%;top:' + rnd(2, 94) + '%;animation-delay:-' + rnd(0, 9) + 's;animation-duration:' + extra + 's"></i>').join('');
    if (sc.slice(0, 2) === 'f:') {   // tahtanın kendi efekti
      const k = sc.slice(2);
      box.innerHTML = k === 'isilti' ? spread(14, 'zerre', rnd(7, 13))
        : k === 'yildiz' ? spread(18, 'yldz', rnd(2.4, 5))
        : k === 'tarama' ? '<i class="tarama"></i>'
        : k === 'kivilcim' ? Array.from({ length: 12 }, () => '<i class="kvlc" style="left:' + rnd(4, 94) + '%;animation-delay:-' + rnd(0, 7) + 's;animation-duration:' + rnd(5, 9) + 's"></i>').join('')
        : k === 'kar' ? Array.from({ length: 16 }, () => '<i class="kartn" style="left:' + rnd(1, 97) + '%;animation-delay:-' + rnd(0, 11) + 's;animation-duration:' + rnd(8, 14) + 's;--sx:' + rnd(-6, 6) + '%"></i>').join('') : '';
      return;
    }
    if (sc === 'saray') box.innerHTML = '<i class="mum m1"></i><i class="mum m2"></i><i class="parilti"></i>';
    else if (sc === 'bahce') box.innerHTML = '<i class="ay"></i>' + Array.from({ length: 9 }, () => '<i class="yprk" style="left:' + rnd(2, 96) + '%;animation-delay:-' + rnd(0, 14) + 's;animation-duration:' + rnd(11, 18) + 's;--r:' + rnd(-160, 160) + 'deg"></i>').join('')
      + Array.from({ length: 12 }, () => '<i class="bcek" style="left:' + rnd(4, 94) + '%;top:' + rnd(8, 90) + '%;animation-delay:-' + rnd(0, 6) + 's;animation-duration:' + rnd(4, 8) + 's"></i>').join('');
    else if (sc === 'mermer') box.innerHTML = '<i class="isik"></i>';
    else box.innerHTML = '';
  }
  // Tahtanın amblemi (orta çubuktaki figür: kartal, lale, yıldız…) zaman zaman kısaca parlar
  // (kullanıcı, 22 Kasım 2026: "tavlaların sembollerini de zaman zaman animatif yap").
  // 16-32 saniyede bir, yalnız oyun sürerken; "Canlı efektler" kapalıyken ya da cihazda "hareketi azalt" açıkken çizilmez.
  // Zar amblemin tam üstünde durduğu için (kullanıcı, 22 Kasım 2026: "ortadaki sembollerin üzerine zar geliyor") parlama
  // tek bir leke değil: ışık orta çubuğun bir ucundan öbürüne süzülür ve amblemin çevresinden genişleyen bir halka geçer.
  // Böylece zarın altında kalan nokta değil, bütün çubuk ve amblemin çevresi canlanır; zarın yerine dokunulmaz.
  function amblemParla() {
    const box = el('gbAmb'); if (!box || rec().ambOff || Kit.calm() || Kit.paused()) return;
    if (!S || !S.G || S.G.between || S.G.done || !gb) return;
    const w = GEO.pw * 1.7, serit = document.createElement('i');
    serit.className = 'amblemBar'; box.appendChild(serit);
    { const q = xy(GEO.mid - w / 2, 0); serit.style.left = pct(q[0], BW()); serit.style.top = pct(q[1], BH());
      serit.style.width = pct(DIK ? H : w, BW()); serit.style.height = pct(DIK ? w : H, BH()); }
    const halka = document.createElement('i'); halka.className = 'amblemHalka'; at(halka, GEO.mid, H / 2); box.appendChild(halka);
    setTimeout(() => { serit.remove(); halka.remove(); }, 2600);
  }
  function amblemKur() {
    clearTimeout(ui.ambT);
    const tik = () => { ui.ambT = setTimeout(() => { amblemParla(); tik(); }, 16000 + Math.random() * 16000); };
    tik();
  }
  // Sahneye özgü anlık efekt: tahtadaki bir noktada (tahta birimleriyle)
  function sceneFx(kind, x, y, delay) {
    const box = el('gbAmb'); if (!box || !ambOn()) return;
    const e = document.createElement('i'); e.className = 'fx ' + kind; at(e, x, y); if (delay) e.style.animationDelay = delay + 'ms';
    box.appendChild(e); setTimeout(() => e.remove(), 1600 + (delay || 0));
  }
  const LUXP = { id: 'masa', name: tx('Usta işi görünüm'), desc: tx('Ahşap damarlı çerçeve, keçe ve kadife zemin, sedef kakma, akşam masası ve tahtanın rengini alan ekran.'), price: '₺34,99', owned: luxOwn };
  BUNDLES.forEach(b => { b.owned = () => hasAll(b.give === 'all' ? ALL() : b.give) && (b.give !== 'all' || luxOwn()); });
  const sceneOf = () => { const st = SETS[curSet()]; return st && st.scene ? st.scene : ''; };
  const grant0 = Kit.eco.grant;
  Kit.eco.grant = function (prod) {
    if (prod.id === 'masa' || prod.give === 'all' || (prod.give && prod.give.lux)) { rec().lux = 1; delete rec().luxOff; ui.luxTry = false; setTimeout(applyLux); }
    if (prod.give) {
      const a = aks(), g = prod.give === 'all' ? ALL() : prod.give, E = Kit.eco;
      (g.set || []).forEach(id => { if (E.p.sets.indexOf(id) < 0) E.p.sets.push(id); });
      ['pul', 'zar', 'av', 'bay', 'ses', 'tsk', 'zem', 'agz'].forEach(k => (g[k] || []).forEach(id => { if (a[k].own.indexOf(id) < 0) a[k].own.push(id); }));
    }
    if (prod.ozHak) { ozRec().ozHak += prod.ozHak; }
    if (prod.tasHak) { rec().tasHak = (rec().tasHak || 0) + prod.tasHak; }
    grant0(prod);
  };
  // ---------- Kendi tahtan (kullanıcı, 20 Kasım 2026: "kişiye özel tahta yapalım, fiyatlandıralım, kısa sürede teslim edelim"; 1. aşama: sunucusuz tasarım ekranı) ----------
  // Oyuncu çerçeveyi, zemini, iki hane rengini, deseni ve orta çubuktaki yazıyı seçer. Tahta kodla çizilir; teslim anında, yazıyı oyun yazar (yapay zekâ değil, yazım hatası olmaz).
  // Bir kez alınır (400 inci ya da tahta_ozel); sonra istendiği kadar ücretsiz düzenlenir. Hediye edilmez, pakete ve koleksiyona girmez (pk: 'ozel').
  const ozHx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const ozMix = (a, b, t) => { const p = ozHx(a), q = ozHx(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const ozLum = h => { const c = ozHx(h); return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; };
  const OZ = {
    cer: { ceviz: [tx('Ceviz'), '#6b4424', 0.6], abanoz: [tx('Abanoz'), '#211c18', 0.32], maun: [tx('Maun'), '#6a2a1c', 0.5], akca: [tx('Akçaağaç'), '#c99a5e', 0.55], fume: [tx('Füme'), '#3a3434', 0.25],
      beyaz: [tx('Beyaz lake'), '#e9e2d4', 0.08], lacivert: [tx('Lacivert lake'), '#1b2a52', 0.12], bordo: [tx('Bordo lake'), '#5c142c', 0.15], siyah: [tx('Siyah lake'), '#141414', 0.1], zeytin: [tx('Zeytin'), '#4a5a2a', 0.4] },
    zem: { yesil: [tx('Yeşil keçe'), '#1f5a3a', 0.55, 0.15], lacivert: [tx('Lacivert keçe'), '#1f3d63', 0.5, 0.12], bordo: [tx('Bordo kadife'), '#6a1f2c', 0.22, 0.62], siyah: [tx('Siyah kadife'), '#17171b', 0.2, 0.6],
      cam: [tx('Çam yeşili kadife'), '#123a30', 0.2, 0.6], mor: [tx('Mor kadife'), '#3a1e4a', 0.2, 0.6], gece: [tx('Gece mavisi kadife'), '#0e1a33', 0.2, 0.55], krem: [tx('Krem keçe'), '#d9ccb0', 0.5, 0.08],
      kahve: [tx('Kahve süet'), '#4a2e1c', 0.6, 0.12], kiremit: [tx('Kiremit keçe'), '#9a4a2a', 0.55, 0.1] },
    hane: { altin: [tx('Altın'), '#d7b46a'], fildisi: [tx('Fildişi'), '#efe6d6'], beyaz: [tx('Beyaz'), '#f6f4ee'], gumus: [tx('Gümüş'), '#b8bec8'], bordo: [tx('Bordo'), '#8a1f34'], kirmizi: [tx('Kırmızı'), '#c8382e'],
      turuncu: [tx('Turuncu'), '#e08a2a'], sari: [tx('Sarı'), '#e8c040'], zumrut: [tx('Zümrüt'), '#1a7a64'], firuze: [tx('Firuze'), '#2aa0a0'], lacivert: [tx('Lacivert'), '#2a3f78'], mor: [tx('Mor'), '#6a3a8a'],
      pembe: [tx('Pembe'), '#d97a92'], siyah: [tx('Siyah'), '#22201e'] },
    desen: { yok: tx('Desensiz'), lale: tx('Lale'), rumi: tx('Rumi'), yildiz8: tx('Sekiz köşeli yıldız'), kakma: tx('Kakma'), meander: tx('Menderes'), oyma: tx('Oyma'), sakura: tx('Kiraz çiçeği'), azulejo: tx('Çini'), zeytin: tx('Zeytin dalı'), damar: tx('Mermer damarı') },
    yrenk: { altin: [tx('Altın'), '#e3c47e'], gumus: [tx('Gümüş'), '#d6dbe3'], fildisi: [tx('Fildişi'), '#f3ead6'], siyah: [tx('Siyah'), '#1a1a1a'] }
  };
  const OZ0 = { cer: 'ceviz', zem: 'yesil', a: 'altin', b: 'fildisi', desen: 'yok', yazi: '', yrenk: 'altin' };
  const ozClean = s => String(s || '').replace(/[^A-Za-zÇĞİÖŞÜçğıöşü0-9 .&'-]/g, '').replace(/\s+/g, ' ').replace(/^ /, '').slice(0, 12).toLocaleUpperCase('tr');
  function ozVars(c) {
    const f = OZ.cer[c.cer], z = OZ.zem[c.zem], A = OZ.hane[c.a][1], B = OZ.hane[c.b][1];
    const v = GV.vars({ frame: f[1], field: z[1], a: A, b: B, tbl: [ozMix(f[1], '#000000', 0.35), ozMix(f[1], '#000000', 0.82)], acc: ozLum(A) > 0.45 ? A : ozMix(A, '#ffffff', 0.45), tx: [f[2], z[2], z[3], 0], pf: c.desen === 'yok' ? 0 : 0.55, pc: c.desen === 'yok' ? 0 : 0.05 });
    return v;
  }

  // Tasarım hakkı (kullanıcı, 20 Kasım 2026: "tahta tasarlamayı sayı ile sınırla; ne kadar para verirse o kadar çok tasarlasın"):
  // her kayıt 1 hak harcar (yeni tahta ya da kayıtlı birinin değişikliği). Kaydedilen her tahta koleksiyonda kalır, aralarında geçiş ücretsiz.
  // Haklar: 1 hak 400 inci ya da tahta_ozel; 3 hak tahta_ozel3; 10 hak tahta_ozel10 (tüketilen ürünler). En çok OZMAX tahta saklanır.
  const OZMAX = 30, ozId = i => i ? 'ozel' + (i + 1) : 'ozel', OZINCI = 400;
  for (let i = 0; i < OZMAX; i++) SETS[ozId(i)] = { name: tx('✎ Kendi tahtan'), desc: tx('Rengini, desenini ve yazısını senin seçtiğin tahta.'), price: OZINCI, tier: 'ozel', pk: 'ozel', vars: {}, swatch: '--frame' };
  const ozRec = () => { const r = rec(); if (!r.ozList) { r.ozList = r.ozel ? [r.ozel] : []; delete r.ozel; } if (typeof r.ozHak !== 'number') r.ozHak = 0; return r; };
  const ozList = () => (Kit.eco.p ? ozRec().ozList : []);
  const ozHak = () => (Kit.eco.p ? ozRec().ozHak : 0);
  const ozFix = c => { c = Object.assign({}, OZ0, c || {}); for (const k of ['cer', 'zem', 'desen', 'yrenk']) if (!OZ[k][c[k]]) c[k] = OZ0[k]; if (!OZ.hane[c.a]) c.a = OZ0.a; if (!OZ.hane[c.b]) c.b = OZ0.b; return c; };
  function ozBuild1(i, c) {
    c = ozFix(c); const st = SETS[ozId(i)];
    st.vars = ozVars(c); V[ozId(i)] = st.vars; st.pat = c.desen === 'yok' ? null : c.desen;
    const A = OZ.hane[c.a][1], B = OZ.hane[c.b][1], FH = ozMix(OZ.cer[c.cer][1], '#ffffff', 0.5);
    st.patc = [ozLum(OZ.cer[c.cer][1]) > 0.55 ? ozMix(A, '#000000', 0.2) : FH, A, B, OZ.cer[c.cer][1]];
    st.yazi = ozClean(c.yazi); st.yrenk = OZ.yrenk[c.yrenk][1]; st.name = '✎ ' + (st.yazi || tx('Tahtam {0}', i + 1));
  }
  function ozBuild() { const L = ozList(); for (let i = 0; i < OZMAX; i++) ozBuild1(i, L[i]); }
  for (let i = 0; i < OZMAX; i++) ozBuild1(i, OZ0);
  // Taş hakkı (kullanıcı, 21 Kasım 2026: "tek tek taş seçimi ve satın alması"): gerçek parayla tek takım almak için tüketilen hak; her hak seçilen bir pul takımını açar.
  const TASHAK = [[1, '₺9,99'], [5, '₺34,99']].map(q => ({ id: 'tas_hak' + q[0], name: q[0] === 1 ? tx('Taş hakkı') : tx('{0} taş hakkı', q[0]), desc: tx('Çarşıdaki pul takımlarından istediğini açar; her hak bir takım.'), price: q[1], cons: true, tasHak: q[0], shelf: 'tas' }));
  const OZPS = [[1, '₺49,99'], [3, '₺99,99'], [10, '₺249,99']].map(q => ({ id: q[0] === 1 ? 'tahta_ozel' : 'tahta_ozel' + q[0], name: tx('✎ {0} tahta tasarımı', q[0]), desc: tx('Kendi tahtanı tasarlamak için {0} hak. Her kayıt 1 hak harcar; kaydettiğin her tahta senin kalır.', q[0]), price: q[1], cons: true, ozHak: q[0], shelf: 'tas', owned: () => false }));
  // Yazı: sol alanın ortadaki boş şeridine, keçeye işlenmiş gibi (orta çubukta oyuncu adları ve zar durduğu için oraya yazılmaz)
  function ozYazi(SET) {
    if (!SET || !SET.yazi) return '';
    const t = esc(SET.yazi), fs = Math.max(9, Math.min(22, (190 / Math.max(1, SET.yazi.length) - 3) / 0.68)).toFixed(1), col = SET.yrenk || '#e3c47e', sh = ozLum(col) > 0.5 ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.3)';
    const x = 120, y = H / 2, p = DIK ? [y, x] : [x, y];
    return '<g class="ozyazi" transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + (DIK ? 90 : 0) + ')" font-family="Figtree,system-ui,sans-serif" font-weight="700" font-size="' + fs + '" letter-spacing="3" text-anchor="middle" dominant-baseline="central" pointer-events="none" opacity=".88"><text x="1" y="1.4" fill="' + sh + '">' + t + '</text><text x="0" y="0" fill="' + col + '">' + t + '</text></g>';
  }
  // Tasarım ekranındaki önizleme (kendi küçük çizimi; oyundaki tahtayla aynı renkler)
  function ozPrev(c) {
    const v = ozVars(c), A = v['--pt-a'], B = v['--pt-b'], fr = v['--frame'], fd = v['--field'], pat = c.desen === 'yok' ? '' : GV.pattern(c.desen, 'ozPat', [ozMix(fr, '#ffffff', 0.5), A, B, fr]);
    let s = '<svg viewBox="0 0 300 200" aria-hidden="true"><defs>' + pat + '<radialGradient id="ozVel" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs>';
    s += '<rect width="300" height="200" rx="9" fill="' + fr + '"/>' + (pat ? '<rect width="300" height="200" rx="9" fill="url(#ozPat)" opacity=".6"/>' : '');
    const F = [8, 150];
    F.forEach(x => { s += '<rect x="' + x + '" y="8" width="126" height="184" fill="' + fd + '"/><rect x="' + x + '" y="8" width="126" height="184" fill="url(#ozVel)"/>'; });
    F.forEach((x0, h) => { for (let i = 0; i < 6; i++) { const x = x0 + i * 21, ca = (i + h) % 2 ? B : A, cb = (i + h) % 2 ? A : B; s += '<path d="M' + x + ' 8h21l-10.5 80z" fill="' + ca + '"/><path d="M' + x + ' 192h21l-10.5-80z" fill="' + cb + '"/>'; } });
    s += '<rect x="134" y="8" width="16" height="184" fill="' + ozMix(fr, '#000000', 0.25) + '"/>';
    [[278, 8], [278, 108]].forEach(q => { s += '<rect x="' + q[0] + '" y="' + q[1] + '" width="14" height="84" rx="3" fill="' + ozMix(fd, '#000000', 0.35) + '"/>'; });
    const y = ozClean(c.yazi);
    if (y) { const fs = Math.min(13, 112 / Math.max(1, y.length * 0.7)).toFixed(1), col = OZ.yrenk[c.yrenk][1];
      s += '<text x="71" y="100" font-family="Figtree,system-ui,sans-serif" font-weight="700" font-size="' + fs + '" letter-spacing="1.5" text-anchor="middle" dominant-baseline="central" fill="' + col + '">' + esc(y) + '</text>'; }
    return s + '</svg>';
  }
  let OZD = null, OZT = -1;   // tasarım ekranındaki kaydedilmemiş seçim ve hedef (-1: yeni tahta, yoksa kayıtlı tahtanın sırası)
  function ozCard() {
    const L = ozList(), h = ozHak(), last = L.length ? ozFix(L[L.length - 1]) : ozFix(OZ0);
    return '<div class="fld"><span>' + tx('✎ Kendi tahtanı yap') + '</span><div class="ozkart"><i class="ozmini">' + ozPrev(last) + '</i><div class="tx"><b>' + (L.length ? tx('{0} tahtan var', L.length) : tx('Kişiye özel tahta')) + '</b><small>'
      + (h ? tx('{0} tasarım hakkın var. Her kayıt 1 hak harcar.', h) : L.length ? tx('Yeni tahta ya da değişiklik için tasarım hakkı al.') : tx('Çerçeve, zemin, hane renkleri, desen ve tahtada adın. Hemen teslim.')) + '</small></div>'
      + '<button class="btn sm pri" data-act="oz-ac" type="button">' + (h ? tx('Tasarla') : L.length ? tx('Hak al') : tx('Tasarla')) + '</button></div></div>';
  }
  function ozShow(msg) {
    const c = OZD, h = ozHak(), L = ozList(), P = Kit.eco.cfg.products;
    const chip = (k, id, col, name, extra) => '<button type="button" class="ozc' + (c[k] === id ? ' on' : '') + '" data-act="oz" data-val="' + k + ':' + id + '" style="background:' + col + '" aria-label="' + esc(name) + '" aria-pressed="' + (c[k] === id) + '" title="' + esc(name) + '">' + (extra || '') + '</button>';
    const row = (title, k, list, colOf) => '<div class="ozsec"><span>' + title + ' <small>' + esc(k === 'a' || k === 'b' ? OZ.hane[c[k]][0] : (OZ[k][c[k]][0] || OZ[k][c[k]])) + '</small></span><div class="ozrow">' + Object.keys(list).map(id => chip(k, id, colOf(id), list[id][0] || list[id])).join('') + '</div></div>';
    const desen = '<div class="ozsec"><span>' + tx('Desen') + ' <small>' + esc(OZ.desen[c.desen]) + '</small></span><div class="ozrow">' + Object.keys(OZ.desen).map(id => {
      const fr = OZ.cer[c.cer][1], ins = id === 'yok' ? '<svg viewBox="0 0 30 30"><path d="M8 22L22 8" stroke="#fff" stroke-width="2" opacity=".7"/></svg>' : '<svg viewBox="0 0 30 30"><defs>' + GV.pattern(id, 'ozP-' + id, [ozMix(fr, '#ffffff', 0.55), OZ.hane[c.a][1], OZ.hane[c.b][1], fr]) + '</defs><rect width="30" height="30" fill="url(#ozP-' + id + ')"/></svg>';
      return chip('desen', id, fr, OZ.desen[id], ins); }).join('') + '</div></div>';
    // Kayıtlı tahtalar: birine dokununca onu düzenlersin (kaydetmek yine 1 hak), "Yeni" boş bir tahta açar
    const kayit = L.length ? '<div class="ozsec"><span>' + tx('Kayıtlı tahtaların') + ' <small>' + L.length + ' / ' + OZMAX + '</small></span><div class="ozrow ozlist">'
      + '<button type="button" class="ozt ozyeni' + (OZT < 0 ? ' on' : '') + '" data-act="oz-sec" data-val="-1" aria-pressed="' + (OZT < 0) + '">' + tx('+ Yeni') + '</button>'
      + L.map((x, i) => '<button type="button" class="ozt' + (OZT === i ? ' on' : '') + '" data-act="oz-sec" data-val="' + i + '" aria-pressed="' + (OZT === i) + '" title="' + esc(SETS[ozId(i)].name) + '">' + ozPrev(ozFix(x)) + '</button>').join('') + '</div></div>' : '';
    const hak = '<p class="ozhak">' + (h ? tx('Tasarım hakkın: {0}', '<b>' + h + '</b>') : tx('Tasarım hakkın yok. Dene, beğendiğinde hak alıp kaydet.')) + '</p>';
    const buy = '<div class="ozbuy">' + '<button class="btn" data-act="oz-inci" type="button">' + tx('1 hak') + '<span class="cost"><i class="inci"></i> ' + Kit.eco.ip(OZINCI) + '</span></button>'
      + OZPS.map(p => '<button class="btn' + (p.ozHak === 10 ? ' pri' : '') + '" data-act="oz-urun" data-val="' + P.indexOf(p) + '" type="button">' + tx('{0} hak', p.ozHak) + ' · ' + p.price + (p.ozHak === 10 ? '<small class="ozen">' + tx('en avantajlı') + '</small>' : '') + '</button>').join('') + '</div>';
    const full = OZT < 0 && L.length >= OZMAX;
    const save = h && !full ? '<button class="btn pri" data-act="oz-kaydet" type="button" data-focus>' + (OZT < 0 ? tx('Kaydet · 1 hak') : tx('Değişikliği kaydet · 1 hak')) + '</button>' : '';
    Kit.openDlg('<h2 id="dlgT">' + tx('✎ Kendi tahtanı yap') + '</h2>' + (msg ? '<p class="msg">' + msg + '</p>' : '') + hak + '<div class="ozprev" id="ozPrev">' + ozPrev(c) + '</div>' + kayit
      + row(tx('Çerçeve'), 'cer', OZ.cer, id => OZ.cer[id][1]) + row(tx('Zemin'), 'zem', OZ.zem, id => OZ.zem[id][1])
      + row(tx('1. hane rengi'), 'a', OZ.hane, id => OZ.hane[id][1]) + row(tx('2. hane rengi'), 'b', OZ.hane, id => OZ.hane[id][1]) + desen
      + '<div class="ozsec"><span>' + tx('Tahtadaki yazı') + ' <small>' + tx('en çok 12 harf; adın, takma adın ya da baş harflerin') + '</small></span><input class="ozin" id="ozYazi" type="text" maxlength="12" autocomplete="off" spellcheck="false" value="' + esc(ozClean(c.yazi)) + '" placeholder="' + esc(tx('Örn. AYŞE')) + '" aria-label="' + esc(tx('Tahtadaki yazı')) + '"></div>'
      + row(tx('Yazı rengi'), 'yrenk', OZ.yrenk, id => OZ.yrenk[id][1])
      + (full ? '<p class="msg">' + tx('En çok {0} tahta saklanır. Kayıtlı bir tahtayı seçip üstüne kaydedebilirsin.', OZMAX) + '</p>' : '')
      + '<p class="note">' + tx('Her kayıt 1 tasarım hakkı harcar: yeni tahta da, kayıtlı bir tahtadaki değişiklik de. Kaydettiğin her tahta senin kalır; aralarında ücretsiz geçersin.') + '</p>'
      + '<div class="foot">' + (h ? '' : buy) + '<button class="btn" data-act="oz-geri" type="button">' + tx('Çarşıya dön') + '</button>' + save + '</div>' + (h ? '<details class="ozdaha"><summary>' + tx('Daha çok hak al') + '</summary>' + buy + '</details>' : ''), 'ozel', { back: () => S.showShop() });
    const inp = Kit.$('#ozYazi');
    if (inp) inp.addEventListener('input', () => { const v = ozClean(inp.value); if (inp.value.toLocaleUpperCase('tr') !== v) { inp.value = v; } OZD.yazi = v; const pv = Kit.$('#ozPrev'); if (pv) pv.innerHTML = ozPrev(OZD); });
  }
  const ozKeep = () => { const inp = Kit.$('#ozYazi'); if (inp && OZD) OZD.yazi = ozClean(inp.value); };
  const ozRe = msg => { const sc = Kit.$('#sheet'), top = sc ? sc.scrollTop : 0; ozShow(msg); if (sc) sc.scrollTop = top; };
  // Kaydet: 1 hak harcar, tahtayı yeni yere ya da seçili kayıtlı tahtanın üstüne yazar ve kullanır
  function ozSave() {
    const r = ozRec(), L = r.ozList; if (r.ozHak < 1) return false;
    let i = OZT; if (i < 0) { if (L.length >= OZMAX) return false; i = L.length; }
    L[i] = Object.assign(ozFix(OZD), { yazi: ozClean(OZD.yazi) }); r.ozHak--;
    const id = ozId(i); if (Kit.eco.p.sets.indexOf(id) < 0) Kit.eco.p.sets.push(id);
    Kit.eco.save(); ozBuild(); Kit.eco.useSet(id); Kit.sfx('take'); if (S && S.G) { skin(S.G); S.render(); }
    Kit.closeDlg(); Kit.toast(r.ozHak ? tx('Tahtan kaydedildi. Kalan tasarım hakkın: {0}.', r.ozHak) : tx('Tahtan kaydedildi.'), 2800); return true;
  }
  Kit.on('oz-ac', () => { const L = ozList(); OZT = -1; OZD = ozFix(L.length ? L[L.length - 1] : OZ0); ozShow(); });
  Kit.on('oz', b => { const q = b.dataset.val.split(':'); ozKeep(); OZD[q[0]] = q[1]; ozRe(); });
  Kit.on('oz-sec', b => { ozKeep(); const i = +b.dataset.val; OZT = i; if (i >= 0) OZD = ozFix(ozList()[i]); ozRe(); });
  Kit.on('oz-geri', () => S.showShop());
  Kit.on('oz-kaydet', () => { ozKeep(); if (!ozSave()) ozRe(tx('Tasarım hakkın yok.')); });
  Kit.on('oz-inci', () => { ozKeep();
    if (!Kit.eco.spend(OZINCI)) { ozRe(tx('Bunun için {0} <i class="inci"></i> gerekiyor, sende {1} var.', Kit.eco.ip(OZINCI), Kit.eco.p.inci)); return; }
    ozRec().ozHak++; Kit.eco.save(); ozSave(); });
  Kit.on('oz-urun', b => { ozKeep(); const p = Kit.eco.cfg.products[+b.dataset.val], d = Object.assign({}, OZD), t = OZT;
    Kit.eco.purchase(p, ok => { OZD = d; OZT = t; if (ok) ozSave(); else ozRe(); }); });
  // 15 Aralık 2026 (kullanıcı: "her tavsiyeni uygula"): imza tahtası arkakabin3; bedava, çarşıda ilk sırada, yeni oyuncunun tahtası. Eski imza tahtası bedava ve çarşıda kalır.
  if (SETS.arkakabin3) { SETS.arkakabin3.price = 0; const o = Object.assign({}, SETS); Object.keys(SETS).forEach(k => delete SETS[k]); SETS.arkakabin3 = o.arkakabin3; Object.assign(SETS, o); }
  const CORE = Kit.eco.cfg.products, PRODUCTS = CORE.slice(0, 2).concat(Kit.ek.urunler(), [LUXP], BUNDLES, TAS, KARMA, [IZP, MSP, RMP, YNP, PRP, SLP].concat(G3L.filter(x => x.id !== 'arkakabin3').map(x => x.p), OZPS, TASHAK), CORE.slice(2));   // ortak ürünler (Kulüp, başlangıç paketi, sezon bileti, kumbara) kit/ek.js içinde

  // ---------- İfadeler: oyuncular birbirine belirli emojileri gönderir ----------
  const EMO0 = ['👍', '👏', '😄', '😮', '😅', '🙏', '🔥', '🌹'];
  const EMOS = () => Kit.ek.emos(EMO0);   // ifade paketi alındıysa sekiz ek ifade
  function emote(seat, i) {
    const chip = $('#chip' + seat); if (!chip || !EMOS()[i]) return;
    let b = chip.querySelector('.emo'); if (!b) { b = document.createElement('span'); b.className = 'emo'; b.setAttribute('aria-hidden', 'true'); chip.appendChild(b); }
    b.textContent = EMOS()[i]; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); Kit.sfx('take');
  }
  const emoteSoon = (seat, i, ms) => { const gen = Kit.gen; setTimeout(() => { if (gen === Kit.gen) emote(seat, i); }, ms); };
  function sendEmote(i) {
    const G = S.G, now = Date.now(); if (!G || now - (ui.emoAt || 0) < 1500) return;
    ui.emoAt = now; ui.emoOpen = false;
    const seat = G.mode === 'local' ? G.turn : S.me();
    emote(seat, i); S.render();
    if (G.mode === 'online' && Kit.net) Kit.net.send({ t: 'emote', e: i });
    else if (G.mode === 'ai' && Math.random() < 0.5) emoteSoon(1, i === 5 || i === 7 ? i : i === 3 || i === 4 ? 2 : 0, 900 + Math.random() * 700);   // yapay zeka bazen karşılık verir
  }
  // Yapay zekanın kendiliğinden tepkileri: çift zar ve oyun sonu
  function react(G, info) {
    if (G.mode !== 'ai') return;
    if (info.roll && info.dbl) { if (info.seat === 1 ? Math.random() < 0.35 : Math.random() < 0.25) emoteSoon(1, info.seat === 1 ? 2 : 3, 900); }
    else if (info.win != null) emoteSoon(1, info.win === 1 ? 6 : info.pts >= 2 ? 4 : 1, 700);
  }

  // Çarşıda isteyene ödüllü reklam: günde üç kez, her biri 2 inci
  // Reklamla bedava inci ortak çekirdekte (Kit.shell.bedavaInci, Kit.eco.cfg.adInci), 29 Kasım 2026.

  const avatarHTML = (id, cls) => { const A = AV[id] || SYSAV[id] || AV[DEF.av]; return A.img ? '<i class="av avimg ' + (cls || '') + '" style="background-image:url(' + A.img + ')"></i>' : '<i class="av ' + (cls || '') + '" style="background:' + A.bg + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + A.d + '</svg></i>'; };
  const AI_AV = { kolay: 'fincan', normal: 'zar', zor: 'tac' };
  // Puan kutusundaki seviye: oyuncu için açtığı en yüksek seviye, yapay zeka için oynadığı seviye; alıştırmada "Acemi"; yerel oyunda ve derste yazılmaz.
  function seviyeYazisi(G, k) {
    const p = G.players[k]; if (!p || G.mode === 'local' || G.ders != null) return '';
    if (p.type === 'human') return tx('Sv. {0}', Math.max(1, (Kit.eco.p && Kit.eco.p.kmax) || 1));
    return G.k ? tx('Sv. {0}', G.k) : tx('Acemi');
  }
  function avatarOf(G, k) {
    if (G.players[k].type === 'ai') return AI_AV[G.k ? R.STAGES[G.k].ai : R.TRAIN.ai] || 'zar';
    if (G.players[k].type === 'remote') return 'yildiz';
    return G.mode === 'local' && k === 1 ? (FREEAV.find(id => id !== aks().av.on && id !== 'k_beyefendi') || 'k_nine') : onOf('av');
  }
  // Seçili pul, zar ve tahta görünümünü tahtaya işler. Pulların malzemesi çizimin içinde olduğu için pullar yeniden çizilir.
  // Deneme tahtası: çekirdeğin seçili görünümü değişmeden, tahtanın değişkenleri bu maç için yazılır.
  function applyTrialSet() {
    const id = curSet(); if (id === Kit.eco.p.set) { applySet0.call(Kit.eco); return; }
    const st = document.documentElement.style; for (const k in SETS) for (const v in (SETS[k].vars || {})) st.removeProperty(v);
    for (const v in (SETS[id].vars || {})) st.setProperty(v, SETS[id].vars[v]);
    document.documentElement.setAttribute('data-set', id);
  }
  // ---------- Pul ve tahta zıtlığı (kullanıcı, 21 Kasım 2026: "pullarla tahta renkleri arasında zıtlık olmalı; ayırt edilebilmeliler") ----------
  // Her pul takımının rengi, o anki tahtanın alanı ve iki hane rengiyle karşılaştırılır (WCAG zıtlık oranı). Oran düşükse pula zıt renkte
  // bir kenar halkası eklenir: açık pula koyu, koyu pula açık halka. Görselli tahtaların tonları görselden ölçüldü (alan, hane A, hane B).
  const TON = {"iznik3":["#460002","#e8a04d","#ea870c"],"misir3":["#000b3a","#192774","#99bfa3"],"roma3":["#2d021f","#c0852d","#71100c"],"yunan3":["#d5ac7e","#0e0d0a","#2d1005"],"pers3":["#012728","#ad8e51","#c89328"],"selcuklu3":["#00250b","#197789","#ecc896"],"lale3":["#400107","#e9bc76","#3f1f31"],"bizans3":["#1a0116","#e1ac3c","#802827"],"viking3":["#1c1c1a","#e9b57b","#851c15"],"sovalye3":["#01230a","#0f2472","#e79917"],"samuray3":["#090e2d","#9f0f01","#c09a6b"],"hanedan3":["#020202","#83ae67","#e8ad28"],"maya3":["#0f1112","#1a4620","#ad3913"],"endulus3":["#00290b","#12277b","#e5c79e"],"sarikirmizi3":["#3e0108","#790507","#f1a004"],"lacivertsari3":["#06102b","#081d43","#f5b603"],"siyahbeyaz3":["#111111","#1a1a17","#e5daca"],"bordomavi3":["#38010b","#50020e","#62b4c8"],"fas3":["#932406","#7e574b","#7b5248"],"babur3":["#001c03","#bf745d","#b77058"],"kente3":["#270e05","#14270f","#16270e"],"masai3":["#ad4601","#3f0629","#410628"],"kristal3":["#152236","#c9761b","#1f3177"],"celik3":["#050709","#161d23","#bccadf"],"oyma3":["#181917","#f5c48c","#861c14"],"polinezya3":["#013132","#105b6f","#d79c52"],"arktik3":["#051931","#7cadca","#7a808b"],"inka3":["#31150d","#aa4723","#5a1a12"],"najeon3":["#040303","#c9b9b2","#606351"],"venedik3":["#011806","#c78629","#566233"],"kilim3":["#3b0306","#643734","#953923"],"col3":["#3c1b09","#f9bf64","#0f205e"],"bahce3":["#021802","#bf6650","#788306"],"mercan3":["#000e29","#ed6545","#11909d"],"orman3":["#071802","#4d5409","#96521f"],"gunbatimi3":["#2b0516","#b73903","#83294c"],"kar3":["#000a23","#aaacb6","#89bcdd"],"kiraz3":["#0e1d2e","#d9856c","#e1bb95"],"rock3":["#0b0b0b","#a60806","#8b8a88"],"arcade3":["#270226","#0abddc","#d90c7f"],"noir3":["#0e0e0e","#8b837d","#111111"],"vahsibati3":["#29140a","#7f3a11","#591d15"],"korsan3":["#011f13","#e3c7a6","#a96e26"],"steampunk3":["#32160b","#f3c073","#582d1d"],"ejderha3":["#111111","#af6d20","#6f0100"],"buyucu3":["#080e1f","#6b5344","#695348"],"gotik3":["#260002","#5e4541","#433b36"],"kahraman3":["#010c24","#790301","#1f7197"],"kahvehane3":["#0a1d0b","#edcc9d","#56230f"],"sinema3":["#090a09","#dfa44f","#734c20"],"galaktik3":["#03081b","#7e3bc7","#a6a2a3"],"siber3":["#171719","#500034","#004b5e"],"hologram3":["#031018","#003e76","#9aa6b6"],"mars3":["#300a02","#dfc6b0","#bf4812"],"robot3":["#29282a","#bfb7b4","#f6b603"],"kuantum3":["#07070a","#3d1572","#023361"],"biyolum3":["#010e18","#004651","#784ec3"],"krom3":["#01363b","#948f8f","#31767d"],"artdeco3":["#001b0a","#e7c78f","#181007"],"siyahaltin3":["#070707","#ca8625","#231c14"]};
  const kLum = h => { const m = /^#?([0-9a-f]{6})$/i.exec(String(h || '').trim()); if (!m) return null; const n = parseInt(m[1], 16), f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };
  const kOran = (a, b) => { const x = kLum(a), y = kLum(b); if (x == null || y == null) return 21; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  function tonlar() {
    const id = curSet(); if (TON[id]) return TON[id];
    const cs = getComputedStyle(gb || document.documentElement), g = n => cs.getPropertyValue(n).trim();
    return [g('--field'), g('--pt-a'), g('--pt-b')].filter(Boolean);
  }
  function kontrast(pc) {
    if (!gb) return; const T = tonlar(), KOYU = '#120b07', ACIK = '#fff3d6';
    pc.forEach((c, P) => {
      const en = Math.min.apply(null, T.map(t => kOran(c[0], t)).concat([21]));
      const halka = en < 2.6, renk = (kLum(c[0]) || 0) > 0.3 ? KOYU : ACIK;   // halka pulun kendi rengine zıttır: aynı renkli hanede pulu çevreler
      gb.classList.toggle('ring' + P, halka); gb.classList.toggle('ringx' + P, en < 1.7); gb.style.setProperty('--ring' + P, renk);
    });
  }
  // ---------- Tek taş (kullanıcı, 21 Kasım 2026: "tek tek taş seçimi ve satın alması"; seçilen: "ikisi birden") ----------
  // Her pul takımı iki taştan oluşur ('takım:0' açık, 'takım:1' koyu). Oyuncu kendi taşını ve rakibin taşını ayrı takımlardan seçebilir.
  // Avatarlı pullar (kullanıcı, 21 Kasım 2026: 102 gerçek 3B GLB paketi). 66 modern avatar, kendine yakışan taşın üstünde. Görsel GLB'den çizildi
  // (256 px, yukarıdan); 3B model inceleme penceresinde döner. Tek taştır: oyuncu kendi taşı ya da rakibin taşı olarak seçer, takımı yoktur.
  const AVPUL = [["astronot","beyaz_mermer_altin_sirma"],["barista","beyaz_mermer_altin_sirma"],["basketbol","pembe_kuvars_sade"],["bataklik_ruhu","pembe_kuvars_sade"],["bilim","sedef_beyazi_altin_sirma"],["boks","mercan_pembe_fildisi_cerceve"],["buyucu","kum_beji_sade"],["dijital_operator","kum_beji_sade"],["dj","lavanta_sade"],["elf","nane_yesili_gumus_cerceve"],["futbolcu","buz_turkuaz_gumus_cerceve"],["gelecek_android","buz_turkuaz_gumus_cerceve"],["gelecek_holografik_mimar","koyu_erik_altin_sirma"],["gelecek_kuantum_pilotu","sitrin_altin_sade"],["gelecek_siber_orakul","yosun_yesili_bronz_cerceve"],["gelecek_uzay_kasifi","beyaz_mermer_altin_sirma"],["holografik_dj","pembe_kuvars_sade"],["huzunlu_kurt","pembe_kuvars_sade"],["huzunlu_mucit","mercan_pembe_fildisi_cerceve"],["kaykay","bakir_tasi_bakir_cerceve"],["kelt_druidi","kum_beji_sade"],["kirik_kalpli_robot","kum_beji_sade"],["kizgin_dovuscu","nane_yesili_gumus_cerceve"],["kizgin_kurbaga_kral","nane_yesili_gumus_cerceve"],["kizgin_punk","buz_turkuaz_gumus_cerceve"],["kizgin_ronin","buz_turkuaz_gumus_cerceve"],["kizgin_siberpunk","sitrin_altin_sade"],["komik_kurbaga","yesil_jade_fildisi_cerceve"],["komik_lama","lapis_lazuli_sade"],["komik_robot","beyaz_mermer_altin_sirma"],["komik_sef","okyanus_turkuaz_sade"],["komik_soytari","sedef_beyazi_altin_sirma"],["korsan","mercan_pembe_fildisi_cerceve"],["kul_hayaleti","mercan_pembe_fildisi_cerceve"],["kul_krali","kum_beji_sade"],["mezopotamya_basrahibe","lavanta_sade"],["misir_kralicesi","kiremit_kirmizi_bakir_cerceve"],["neon_hacker","nane_yesili_gumus_cerceve"],["ortacag_bilge","buz_turkuaz_gumus_cerceve"],["ortacag_okcu","buz_turkuaz_gumus_cerceve"],["ortacag_ozan","yesil_jade_fildisi_cerceve"],["ortacag_savasci","yesil_jade_fildisi_cerceve"],["ortacag_sifaci","beyaz_mermer_altin_sirma"],["oyuncu","beyaz_mermer_altin_sirma"],["pilot","sedef_beyazi_altin_sirma"],["porselen_kabus","sedef_beyazi_altin_sirma"],["pusula_kasifi","mercan_pembe_fildisi_cerceve"],["rapci","mercan_pembe_fildisi_cerceve"],["retro_havaci","lavanta_sade"],["roma_filozofu","okyanus_turkuaz_sade"],["sanal_evren_kasifi","nane_yesili_gumus_cerceve"],["sef","koyu_erik_altin_sirma"],["steampunk_mucit","buz_turkuaz_gumus_cerceve"],["tenis","sitrin_altin_sade"],["uzgun_kurbaga_kral","yesil_jade_fildisi_cerceve"],["uzgun_punk","yesil_jade_fildisi_cerceve"],["uzgun_sampiyon","beyaz_mermer_altin_sirma"],["uzgun_samuray","pembe_kuvars_sade"],["uzgun_siberpunk","sedef_beyazi_altin_sirma"],["veba_doktoru","sedef_beyazi_altin_sirma"],["yagmurda_huzunlu_kadin","mercan_pembe_fildisi_cerceve"],["yalniz_bilge","kum_beji_sade"],["yapay_zeka_robotu","lavanta_sade"],["yayinci","lavanta_sade"],["yunan_hopliti","nane_yesili_gumus_cerceve"],["yuzucu","nane_yesili_gumus_cerceve"]];
  AVPUL.forEach(q => { const av = AV['x_' + q[0]], c = RC[q[1]]; if (!av || !c) return;
    PUL['ap_' + q[0]] = { name: av.name, price: 100, tier: 'avpul', ava: 1, img: [IMG + 'pul/av/' + q[0] + '.webp', IMG + 'pul/av/' + q[0] + '.webp'], c: [c, c], glb: [glbYol('a/' + q[0]), glbYol('a/' + q[0])] }; });
  // Bir taş, takımı sahip olunca ya da tek başına alınınca (takım fiyatının yaklaşık %60'ı, inciyle) oyuncunundur. Yalnız pakette olan (pk),
  // VIP ve bayraklı takımların taşı tek başına satılmaz. Takımı Kullan'a basınca iki taş da o takıma döner.
  // Hediye denemesi ya da VIP masası pul seçtiyse o maç takımın iki taşı kullanılır.
  const tasAd = (id, i) => { if (PUL[id].ava) return String(PUL[id].name).replace(/^✦ /, ''); const b = String(PUL[id].name).replace(/^(3B · |✦ |VIP )/, ''), q = b.split(' ve '); const n = q.length === 2 ? q[i] : b + ' · ' + (i ? tx('koyu') : tx('açık')); return n.charAt(0).toLocaleUpperCase(LANG) + n.slice(1); };
  const tasTekOk = id => !!PUL[id] && !PUL[id].flag && !PUL[id].pk && !PUL[id].vip;
  const tasFiyat = id => PUL[id].ava ? PUL[id].price : (PUL[id].price ? Math.max(10, Math.round(PUL[id].price * 0.6 / 5) * 5) : 0);
  const tasSahip = ref => { const q = ref.split(':'), id = q[0]; if (!PUL[id] || PUL[id].flag) return false; return owns('pul', id) || (aks().pul.tek || []).indexOf(ref) >= 0; };
  function tasOf(P) {
    if (!Kit.eco.p) return [DEF.pul, P];
    const a = aks().pul, on = onOf('pul'); if (on !== a.on) return [on, P];   // hediye denemesi ya da VIP masası
    const ref = P === 0 ? a.ben : a.o; if (ref && tasSahip(ref)) { const q = ref.split(':'); if (PUL[q[0]]) return [q[0], +q[1]]; }
    return [on, P];
  }
  const tasRef = P => tasOf(P).join(':');
  const tasPrev = ref => { const q = ref.split(':'), T = PUL[q[0]], i = +q[1], c = T.c[i]; return '<i class="prev tek">' + (T.img ? '<i class="pim" style="background-image:url(' + T.img[i] + ')"></i>' : '<b style="background:' + c[0] + ';box-shadow:0 2px 0 ' + c[2] + ',inset 0 0 0 1.5px ' + c[1] + '"></b>') + '</i>'; };
  const tasHak = () => (Kit.eco.p ? rec().tasHak || 0 : 0);
  // ---------- Rakibin zarı (Gulbaha v92'den, Ters Tavla v52; kullanıcı, 28 Kasım 2026: "rakibin zarını ayrı seçeyim") ----------
  // Kendi zarın Çarşı'da Kullan ile seçilir; rakibin zarı sahip olunan zarlardan ayrıca seçilir (aks().zar.o).
  // Seçilmezse rakip eskisi gibi bordo zarla atar; zarın rengi kimin attığını göstermeye devam eder.
  const zarO = () => { if (!Kit.eco.p) return null; const o = aks().zar.o; return o && ZAR[o] && owns('zar', o) ? o : null; };
  const zarOf = P => (P === 0 ? onOf('zar') : zarO());
  const zarBordo = () => '<i class="prev"><b class="dz" style="background:linear-gradient(145deg,#96324f,#6a1833);box-shadow:0 2px 0 #35081a;color:#fbe6ea"></b></i>';
  const zarKucuk = P => { const id = zarOf(P); return id ? zarPrev(id) : zarBordo(); };
  function zarKart() {   // Pul ve zar sekmesinde, taş kartının altında: iki zarın şu anki seçimi ve rakibin zarını seçme düğmesi
    return '<div class="fld"><span>' + tx('Rakibin zarı') + '</span><div class="shop"><div class="it fr tasik zarik"><span class="tasci">' + zarKucuk(0) + '<small>' + tx('Sen') + '</small></span><span class="tasci">' + zarKucuk(1) + '<small>' + tx('Rakip') + '</small></span>'
      + '<div class="tx"><b>' + tx('Rakibin zarını ayrı seç') + '</b><small>' + tx('Rakip, sahip olduğun zarlardan seçtiğinle atar.') + '</small></div>'
      + '<span class="frb"><button class="btn sm pri" data-act="zar-o-sec" type="button">' + tx('Rakibin zarı') + '</button></span></div></div></div>';
  }
  function showZarO() {
    const sec = zarO(), ids = Object.keys(ZAR).filter(id => owns('zar', id) && !(ZAR[id].vip && !vipEsya()));
    const kart = (id, prev, ad) => { const on = (id || null) === sec; return '<div class="it">' + prev + '<div class="tx"><b>' + esc(ad) + '</b></div>'
      + (on ? '<button class="btn sm" type="button" disabled>' + tx('Seçili') + '</button>' : '<button class="btn sm" data-act="zar-o" data-val="' + (id || '') + '" type="button">' + tx('Seç') + '</button>') + '</div>'; };
    Kit.openDlg('<h2 id="dlgT">' + tx('Rakibin zarını ayrı seç') + '</h2>'
      + '<div class="tasikili">' + zarKucuk(0) + '<span>' + tx('Sen') + '</span>' + zarKucuk(1) + '<span>' + tx('Rakip') + '</span></div>'
      + '<p class="note">' + tx('Rakip, sahip olduğun zarlardan seçtiğinle atar.') + '</p>'
      + '<div class="shop grid">' + kart(null, zarBordo(), tx('Bordo zar')) + ids.map(id => kart(id, zarPrev(id), ZAR[id].name)).join('') + '</div>'
      + '<div class="foot"><button class="btn pri" data-act="carsi" type="button" data-focus>' + tx('Çarşıya dön') + '</button></div>', 'zaro', { back: () => S.showShop() });
  }
  Kit.on('zar-o-sec', () => showZarO());
  Kit.on('zar-o', b => { const a = aks().zar, id = b.dataset.val; if (id && ZAR[id] && owns('zar', id)) a.o = id; else delete a.o; Kit.eco.save(); Kit.sfx('take'); skin(S.G); S.render(); showZarO(); });
  function tasKart() {   // Pul ve zar sekmesinin üstünde: iki taşın şu anki seçimi ve seçme düğmesi
    const P = Kit.eco.cfg.products, h = tasHak();
    return '<div class="fld"><span>' + tx('Taşını tek tek seç') + '</span><div class="shop"><div class="it fr tasik"><span class="tasci">' + tasPrev(tasRef(0)) + '<small>' + tx('Sen') + '</small></span><span class="tasci">' + tasPrev(tasRef(1)) + '<small>' + tx('Rakip') + '</small></span>'
      + '<div class="tx"><b>' + tx('Kendi taşını ve rakibin taşını ayrı seç') + '</b><small>' + tx('Taşlar tek tek de alınır. Taş hakkı bir takımın tamamını açar.') + (h ? ' ' + tx('Taş hakkın: {0}', h) : '') + '</small></div>'
      + '<span class="frb"><button class="btn sm pri" data-act="tas-sec" data-val="0" type="button">' + tx('Taşları seç') + '</button>'
      + TASHAK.map(p => '<button class="btn sm" data-act="urun" data-val="' + P.indexOf(p) + '" type="button">' + (p.tasHak === 1 ? tx('1 hak') : tx('{0} hak', p.tasHak)) + ' · ' + p.price + '</button>').join('') + '</span></div></div></div>';
  }
  function showTas(P, msg) {
    const a = aks(), sec = tasRef(P), diger = tasRef(1 - P), h = tasHak();
    const grup = ui.tasGrup || 'tas', refs = []; Object.keys(PUL).forEach(id => { if (PUL[id].flag || (PUL[id].vip && !vipEsya()) || (PUL[id].pk && !owns('pul', id)) || !PUL[id].ava !== (grup === 'tas')) return; (PUL[id].ava ? [0] : [0, 1]).forEach(i => refs.push(id + ':' + i)); });
    refs.sort((x, y) => (tasSahip(y) ? 1 : 0) - (tasSahip(x) ? 1 : 0));
    const dc = PUL[diger.split(':')[0]].c[+diger.split(':')[1]][0], benz = r => kOran(PUL[r.split(':')[0]].c[+r.split(':')[1]][0], dc) < 1.5;
    const kart = r => { const id = r.split(':')[0], own = tasSahip(r), on = r === sec, fiyat = tasFiyat(id);
      const btn = on ? '<button class="btn sm" type="button" disabled>' + tx('Seçili') + '</button>'
        : own ? '<button class="btn sm" data-act="tas-tek" data-val="' + P + ':' + r + '" type="button">' + tx('Seç') + '</button>'
        : !tasTekOk(id) ? '<button class="btn sm" type="button" disabled>' + tx('Pakette') + '</button>'
        : '<button class="btn sm" data-act="tas-tek" data-val="' + P + ':' + r + '" type="button">' + tx('Al') + '<span class="cost"><i class="inci"></i> ' + Kit.eco.ip(fiyat) + '</span></button>' + (h ? '<button class="btn sm pri" data-act="tas-hak" data-val="' + P + ':' + r + '" type="button">' + (PUL[id].ava ? tx('Hakla al') : tx('Takımı hakla al')) + '</button>' : '');
      return '<div class="it">' + tasPrev(r) + (PUL[id].glb ? '<button class="b3d" data-act="b3d" data-val="' + r + '" type="button" aria-label="' + tx('3B incele') + '">3B</button>' : '') + '<div class="tx"><b>' + esc(tasAd(id, +r.split(':')[1])) + '</b>' + (benz(r) ? '<small class="warn">' + tx('Öbür taşa çok benziyor') + '</small>' : '') + '</div>' + btn + '</div>'; };
    const uyar = kOran(PUL[sec.split(':')[0]].c[+sec.split(':')[1]][0], dc) < 1.5 ? '<p class="warn">' + tx('İki taş birbirine çok benziyor; oyunda karışabilir.') + '</p>' : '';
    Kit.openDlg('<h2 id="dlgT">' + tx('Taşını seç') + '</h2>' + Kit.seg('tas-yan', tx('Kimin taşı'), [['0', tx('Senin taşın')], ['1', tx('Rakibin taşı')]], String(P))
      + Kit.seg('tas-grup', tx('Tür'), [['tas', tx('Taşlar')], ['av', tx('Avatarlı pullar')]], grup)
      + '<div class="tasikili">' + tasPrev(tasRef(0)) + '<span>' + tx('Sen') + '</span>' + tasPrev(tasRef(1)) + '<span>' + tx('Rakip') + '</span></div>'
      + (msg ? '<p class="warn">' + msg + '</p>' : '') + uyar + '<p class="note">' + tx('Takımın tamamı Pullar rafında satılır; tek taş takım fiyatının yaklaşık %60\'ı.') + (h ? ' ' + tx('Taş hakkın: {0}', h) : '') + '</p>'
      + '<div class="shop grid">' + refs.map(kart).join('') + '</div>'
      + '<div class="foot"><button class="btn" data-act="tas-ikisi" type="button">' + tx('Takımın iki taşına dön') + '</button><button class="btn pri" data-act="carsi" type="button" data-focus>' + tx('Çarşıya dön') + '</button></div>', 'tas', { back: () => S.showShop() });
    ui.tasYan = P;
  }
  const tasUygula = (P, ref) => { const a = aks().pul; if (P === 0) a.ben = ref; else a.o = ref; endTry('pul'); if (S && S.G) S.G.kendi_pul = true; Kit.eco.save(); Kit.sfx('take'); skin(S.G); S.render(); };
  Kit.on('tas-sec', b => showTas(+b.dataset.val || 0));
  Kit.on('tas-yan', b => showTas(+b.dataset.val));
  // ---------- Oyun tekrarı (kullanıcı, 21 Kasım 2026: "maçını yeniden izleyip paylaşsın") ----------
  // Zar maçın tohumundan geldiği için bir oyun yalnız tohum, oyun başındaki zar sayacı, kurallar ve hamle listesiyle saklanır (birkaç KB).
  // Tekrar, aynı hamleler kurallar motoruna yeniden oynatılarak kurulur. Son 15 oyun cihazda tutulur. Paylaşma bağlantısı oyunu adresin
  // içinde taşır (#tekrar=...), sunucu gerekmez; açan kişi oyunu yalnız izler. Bağlantıdan gelen veri sıkı denetlenir.
  const TKY = 'tekrar', TKYMAX = 15;
  const tkyListe = () => { const l = Kit.store.get(TKY, []); return Array.isArray(l) ? l : []; };
  function tkyBas(G, r0) { G.kayit = { r0: r0, s: G.seed, g: G.game, sk: [G.players[0].score, G.players[1].score], st: G.open ? -1 : G.roller, m: [] }; }   // st: oyunu başlatan (önceki oyunun kazananı); -1 ise açılış zarı atıldı
  function tkyKaydet(G, m, info, r0) {
    if (G.ders != null) return;
    if (info.next) { tkyBas(G, r0); return; }
    const K = G.kayit; if (!K) return;
    K.m.push([m.f, m.t]);
    if (info.win != null && K.m.length) {
      const e = { t: Date.now(), k: G.k || 0, mod: G.mode === 'local' ? 'local' : 'ai', ad: [G.players[0].name, G.players[1].name], s: K.s, r0: K.r0, g: K.g, sk: K.sk,
        rule: { pass: G.rule.pass, head: G.rule.head, topla: G.rule.topla ? 1 : 0 }, st: K.st, m: K.m.slice(), w: info.win, p: info.pts };
      const l = tkyListe(); l.unshift(e); if (l.length > TKYMAX) l.length = TKYMAX; Kit.store.set(TKY, l); G.kayit = null;
    }
  }
  // Tekrar için oyunun başlangıcı: aynı tohum ve zar sayacıyla dizilir, aynı açılış zarı gelir.
  function tkyKur(e) {
    const G = R.create({ mode: e.mod === 'local' ? 'local' : 'ai', k: e.k, stage: e.k ? R.STAGES[e.k] : null });
    G.seed = e.s; G.rolls = e.r0; G.game = (e.g || 1) - 1; G.target = 999;
    Object.assign(G.rule, { pass: e.rule.pass, head: e.rule.head, topla: !!e.rule.topla });
    G.players[0].name = e.ad[0]; G.players[1].name = e.ad[1]; G.players[0].score = e.sk[0]; G.players[1].score = e.sk[1];
    R.setup(G, e.st >= 0 ? e.st : null); return G;
  }
  // Paylaşma kodu: hamleler iki harfe sıkıştırılır (f: -9..25, yani jokerler ve kırık pul dahil; t: 0..24), gerisi kısa JSON; base64url.
  const tkyHarf = n => String.fromCharCode(65 + n + 9);
  function tkyKod(e) {
    const o = { v: 1, k: e.k, d: e.mod === 'local' ? 1 : 0, a: e.ad, s: e.s, r: e.r0, g: e.g, c: e.sk, u: [e.rule.pass, e.rule.head, e.rule.topla ? 1 : 0], b: e.st >= 0 ? e.st : -1, w: e.w, p: e.p, t: e.t, m: e.m.map(x => tkyHarf(x[0]) + tkyHarf(x[1])).join('') };
    return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function tkyCoz(kod) {   // dışarıdan gelir: her alan denetlenir, bozuksa null
    try {
      if (typeof kod !== 'string' || kod.length > 20000) return null;
      const o = JSON.parse(decodeURIComponent(escape(atob(kod.replace(/-/g, '+').replace(/_/g, '/')))));
      const int = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
      if (!o || o.v !== 1 || !int(o.k, 0, 12) || !int(o.s, 0, 4294967295) || !int(o.r, 0, 1e7) || !int(o.g, 1, 999) || !Array.isArray(o.c) || !o.c.every(x => int(x, 0, 999))
        || !Array.isArray(o.u) || !int(o.u[0], 0, 2) || !int(o.u[1], 0, 2) || !int(o.u[2], 0, 1) || !int(o.w, 0, 1) || !int(o.p, 1, 3) || typeof o.m !== 'string' || o.m.length % 2 || o.m.length > 12000
        || !Array.isArray(o.a) || o.a.length !== 2 || !o.a.every(x => typeof x === 'string')) return null;
      const m = []; for (let i = 0; i < o.m.length; i += 2) { const f = o.m.charCodeAt(i) - 74, t = o.m.charCodeAt(i + 1) - 74; if (!int(f, -9, R.BAR) || f === 24 || (f < -3 && f > -7) || !int(t, 0, 24)) return null; m.push([f, t]); }
      const e = { t: int(o.t, 0, 9e15) ? o.t : 0, k: o.k, mod: o.d ? 'local' : 'ai', ad: o.a.map(x => x.slice(0, 24)), s: o.s, r0: o.r, g: o.g, sk: o.c.slice(0, 2), rule: { pass: o.u[0], head: o.u[1], topla: o.u[2] }, st: int(o.b, 0, 1) ? o.b : -1, m: m, w: o.w, p: o.p, dis: 1 };
      return tkyOyna(e, e.m.length) ? e : null;   // hamleler kurallara uymuyorsa kabul edilmez
    } catch (x) { return null; }
  }
  function tkyOyna(e, n) {   // ilk n hamleyi oynar; kurala uymayan hamlede null
    const G = tkyKur(e);
    for (let i = 0; i < n; i++) { const m = { f: e.m[i][0], t: e.m[i][1] }; if (m.f >= 0 && !R.legal(G, m)) return null; if (!R.play(G, m)) return null; }
    return G;
  }
  // Küçük tahta: 24 hane, pullar (görselli takımda görseliyle), zar ve skor
  function tkySVG(G) {
    const X = c => 16 + c * 34 + (c >= 6 ? 26 : 0), T = 14, B = 306, L = 118, TP = [tasOf(0), tasOf(1)], FC = TP.map(t => PUL[t[0]].c[t[1]]), IM = TP.map(t => PUL[t[0]].img ? PUL[t[0]].img[t[1]] : null);
    let h = '<rect x="2" y="2" width="496" height="316" rx="14" fill="#3b2418"/><rect x="12" y="10" width="208" height="300" rx="6" fill="#1f4a3f"/><rect x="246" y="10" width="208" height="300" rx="6" fill="#1f4a3f"/>'
      + '<rect x="462" y="10" width="30" height="300" rx="6" fill="#2a1810"/>';
    for (let c = 0; c < 12; c++) { const x = X(c), a = c % 2 ? '#d9b98a' : '#8e2f3c', b = c % 2 ? '#8e2f3c' : '#d9b98a';
      h += '<path d="M' + x + ' ' + T + 'L' + (x + 17) + ' ' + (T + L) + 'L' + (x + 34) + ' ' + T + 'Z" fill="' + a + '"/><path d="M' + x + ' ' + B + 'L' + (x + 17) + ' ' + (B - L) + 'L' + (x + 34) + ' ' + B + 'Z" fill="' + b + '"/>'; }
    const pul = (P, cx, cy) => IM[P] ? '<image href="' + IM[P] + '" x="' + (cx - 15) + '" y="' + (cy - 15) + '" width="30" height="30"/>' : '<circle cx="' + cx + '" cy="' + cy + '" r="14.5" fill="' + FC[P][0] + '" stroke="' + FC[P][1] + '" stroke-width="2"/>';
    for (const P of [0, 1]) for (let p = 0; p < 24; p++) {
      const n = G.pts[P][p]; if (!n) continue; const g = gOf(P, p), top = g < 12, col = top ? 11 - g : g - 12, cx = X(col) + 17;
      for (let i = 0; i < Math.min(n, 4); i++) { const cy = top ? T + 16 + i * 26 : B - 16 - i * 26; h += pul(P, cx, cy); }
      if (n > 4) { const cy = top ? T + 16 + 3 * 26 : B - 16 - 3 * 26; h += '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">' + n + '</text>'; }
    }
    for (const P of [0, 1]) { const n = G.bar ? G.bar[P] : 0; if (!n) continue; const cy = P ? 96 : 224;   // kırık pullar orta çubukta
      h += pul(P, 233, cy); if (n > 1) h += '<text x="233" y="' + (cy + 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">' + n + '</text>'; }
    [1, 0].forEach((P, i) => { const n = G.off[P]; if (n) h += '<text x="477" y="' + (i ? 290 : 40) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#f3d98a">' + n + '</text>'; });
    const D = G.dice; let z = '';
    if (D) z = D.kind === 'd' ? D.start + '-' + D.start + (D.tek ? '' : ' ↑' + D.v) : D.a + '-' + D.b;
    else if (G.open) z = G.open[0] + ' · ' + G.open[1];
    h += '<text x="233" y="166" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">' + esc(z) + '</text>';
    return '<svg viewBox="0 0 500 320" class="tkysvg" role="img" aria-label="' + tx('Oyun tekrarı') + '">' + h + '</svg>';
  }
  const tkyOzet = e => (e.w === 0 ? tx('{0} kazandı', esc(e.ad[0])) : tx('{0} kazandı', esc(e.ad[1]))) + ' · ' + (e.p === 3 ? tx('kapılı mars') : e.p === 2 ? tx('mars') : tx('1 puan')) + (e.k ? ' · ' + tx('Seviye {0}', e.k) : '');
  function showTky(e, i) {
    const n = e.m.length; i = Math.max(0, Math.min(n, i)); const G = tkyOyna(e, i); if (!G) { Kit.toast(tx('Bu tekrar açılamadı.'), 3000); return; }
    ui.tky = { e: e, i: i, hiz: (ui.tky && ui.tky.hiz) || 1, oyn: ui.tky ? ui.tky.oyn : false };
    const who = G.done || G.between ? tkyOzet(e) : G.dice ? tx('Sıra: {0}', esc(G.players[G.turn].name)) : tx('Sıra: {0} · zar atacak', esc(G.players[G.turn].name));
    const tarih = e.t ? new Date(e.t).toLocaleDateString(LANG) : '';
    Kit.openDlg('<h2 id="dlgT">' + tx('Oyun tekrarı') + '</h2><p class="note">' + esc(e.ad[0]) + ' ' + e.sk[0] + ' – ' + e.sk[1] + ' ' + esc(e.ad[1]) + (tarih ? ' · ' + tarih : '') + (e.rule.topla ? ' · ' + tx('Toplama kuralı') : '') + '</p>'
      + tkySVG(G) + '<p class="tkydur" aria-live="polite">' + who + '</p><input class="tkyrng" type="range" min="0" max="' + n + '" value="' + i + '" data-change="tky-git" aria-label="' + tx('Hamle') + '"><p class="note">' + tx('Hamle {0} / {1}', i, n) + '</p>'
      + '<div class="tkybtn"><button class="btn sm" data-act="tky-adim" data-val="-999999" type="button" aria-label="' + tx('Başa') + '">⏮</button><button class="btn sm" data-act="tky-adim" data-val="-1" type="button" aria-label="' + tx('Geri') + '">◀</button>'
      + '<button class="btn sm pri" data-act="tky-oyna" type="button">' + (ui.tky.oyn ? tx('Durdur') : tx('Oynat')) + '</button><button class="btn sm" data-act="tky-adim" data-val="1" type="button" aria-label="' + tx('İleri') + '">▶</button><button class="btn sm" data-act="tky-adim" data-val="999999" type="button" aria-label="' + tx('Sona') + '">⏭</button></div>'
      + Kit.seg('tky-hiz', tx('Hız'), [['1', '1×'], ['2', '2×'], ['4', '4×']], String(ui.tky.hiz))
      + '<div class="foot">' + (e.dis ? '' : '<button class="btn" data-act="tky-paylas" type="button">' + tx('Paylaş') + '</button>') + '<button class="btn" data-act="tky-liste" type="button">' + tx('Tekrarlar') + '</button><button class="btn pri" data-act="kapat" type="button" data-focus>' + tx('Kapat') + '</button></div>', 'tekrar');
    clearTimeout(ui.tkyT);
    if (ui.tky.oyn && i < n) ui.tkyT = setTimeout(() => { if (Kit.dlg.kind === 'tekrar' && ui.tky && ui.tky.e === e && ui.tky.oyn) tkyIleri(); }, (e.m[i][0] === -2 ? 250 : 750) / ui.tky.hiz);
    else if (i >= n) ui.tky.oyn = false;
  }
  function tkyIleri() { const t = ui.tky; showTky(t.e, t.i + 1); }
  function showTkyListe() {
    const l = tkyListe(); clearTimeout(ui.tkyT); if (ui.tky) ui.tky.oyn = false;
    Kit.openDlg('<h2 id="dlgT">' + tx('Oyun tekrarları') + '</h2><p class="note">' + tx('Son {0} oyunun bu cihazda saklanır. İzleyebilir, bağlantıyla paylaşabilirsin.', TKYMAX) + '</p>'
      + (l.length ? '<div class="shop">' + l.map((e, i) => '<div class="it"><div class="tx"><b>' + tkyOzet(e) + '</b><small>' + esc(e.ad[0]) + ' ' + e.sk[0] + ' – ' + e.sk[1] + ' ' + esc(e.ad[1]) + ' · ' + new Date(e.t).toLocaleString(LANG, { dateStyle: 'short', timeStyle: 'short' }) + '</small></div><button class="btn sm pri" data-act="tky-son" data-val="' + i + '" type="button">' + tx('İzle') + '</button></div>').join('') + '</div>'
        : '<p>' + tx('Henüz kayıtlı oyun yok. Seviyeli ya da iki kişilik bir oyunu bitirince burada görünür.') + '</p>')
      + '<div class="foot"><button class="btn pri" data-act="kapat" type="button" data-focus>' + tx('Kapat') + '</button></div>', 'tekrar-liste');
  }
  Kit.on('tky-liste', () => { Kit.olc && Kit.olc('tekrar_liste'); showTkyListe(); });
  Kit.on('tky-son', b => { const e = tkyListe()[+b.dataset.val || 0]; if (!e) { showTkyListe(); return; } ui.tky = null; Kit.olc && Kit.olc('tekrar_izle'); showTky(e, 0); });
  Kit.on('tky-adim', b => { const t = ui.tky; if (!t) return; t.oyn = false; showTky(t.e, t.i + (+b.dataset.val)); });
  Kit.on('tky-git', sel => { const t = ui.tky; if (!t) return; t.oyn = false; showTky(t.e, +sel.value); });
  Kit.on('tky-oyna', () => { const t = ui.tky; if (!t) return; t.oyn = !t.oyn; showTky(t.e, t.oyn && t.i >= t.e.m.length ? 0 : t.i); });
  Kit.on('tky-hiz', b => { const t = ui.tky; if (!t) return; t.hiz = +b.dataset.val; showTky(t.e, t.i); });
  Kit.on('tky-paylas', () => {
    const t = ui.tky; if (!t) return; Kit.olc && Kit.olc('tekrar_paylas');
    const taban = (window.GAMECFG && GAMECFG.WEB) || location.href.split('#')[0];
    Kit.share(tx('{0}: {1}. Tekrarını izle:', GAME.name, tkyOzet(t.e).replace(/<[^>]+>/g, '')) + '\n' + taban + '#tekrar=' + tkyKod(t.e));
  });
  // Paylaşılan bağlantıyla açılış: oyun kurulduktan sonra tekrar penceresi açılır (yalnız izlenir, kaydedilmez).
  function tkyAdres() {
    const h = location.hash || ''; if (h.indexOf('#tekrar=') !== 0) return;
    const e = tkyCoz(h.slice(8)); try { history.replaceState(null, '', location.href.split('#')[0]); } catch (x) {}
    if (!e) { Kit.toast(tx('Bu tekrar bağlantısı bozuk.'), 4000); return; }
    ui.tky = null; Kit.olc && Kit.olc('tekrar_baglanti'); showTky(e, 0);
  }
  setTimeout(tkyAdres, 1600);
  window.addEventListener('hashchange', tkyAdres);   // oyun açıkken bağlantıya tıklanırsa

  // ---------- İzleyici (kullanıcı, 21 Kasım 2026): sunucu gelince açılır ----------
  // Kurallar: 4. seviyeden itibaren herkes süren çevrimiçi maçları izler; VIP masasındaki maçları yalnız VIP üyeler izler. İzleyici emoji ve
  // hazır yorum gönderir (serbest yazı yok: denetim gerektirmez). Oyuncular izleyici sayısını ve tepkileri görür, istersen gizler.
  // Sunucu bu kuralları kendisi de uygulamalıdır (istemci denetimi atlatılabilir). Protokol: temel/gulbaha-gelistirme-rehberi.md 12.12.
  // Sunucu yokken (SERVER boş) hiçbir düğme görünmez; sahte izleyici ya da sahte yorum gösterilmez.
  const IZ = { seviye: 4, aralik: 2000 };
  const IZSOZ = () => [tx('Güzel hamle!'), tx('Bravo!'), tx('Ne çift!'), tx('İyi kırma!'), tx('Az kaldı!'), tx('Heyecanlı maç!')];
  const izAcik = () => !!(Kit.net && Kit.net.mac);   // çevrimiçi maç: sunucu bağlı ve MAC kapalı değil (çekirdek 17)
  const izHak = vip => Kit.eco.p && Kit.eco.p.kmax >= IZ.seviye && (!vip || vipOn());
  function izLobi(liste) {
    const l = Array.isArray(liste) ? liste : [];
    const kart = m => { const kilit = !izHak(!!m.vip);
      return '<div class="it"><div class="tx"><b>' + (m.vip ? '✦ VIP · ' : '') + esc(String(m.ad && m.ad[0] || '')) + ' – ' + esc(String(m.ad && m.ad[1] || '')) + '</b><small>' + tx('Skor {0}–{1} · hedef {2}', +m.skor[0] || 0, +m.skor[1] || 0, +m.hedef || 0) + (m.izleyici ? ' · 👁 ' + (+m.izleyici) : '') + '</small></div>'
        + (kilit ? '<button class="btn sm" type="button" disabled>' + (m.vip ? tx('Yalnız VIP') : tx('{0}. seviyede', IZ.seviye)) + '</button>' : '<button class="btn sm pri" data-act="iz-gir" data-val="' + esc(String(m.id)) + '" type="button">' + tx('İzle') + '</button>') + '</div>'; };
    Kit.openDlg('<h2 id="dlgT">' + tx('Maç izle') + '</h2><p class="note">' + tx('Süren çevrimiçi maçlar. VIP masalarını yalnız VIP üyeler izler. İzlerken emoji ve kısa tepki gönderebilirsin.') + '</p>'
      + (Kit.eco.p.kmax < IZ.seviye ? '<p class="warn">' + tx('Maç izlemek {0}. seviyede açılır.', IZ.seviye) + '</p>' : '')
      + (l.length ? '<div class="shop">' + l.slice(0, 30).map(kart).join('') + '</div>' : '<p>' + tx('Şu an izlenecek maç yok.') + '</p>')
      + '<div class="foot"><button class="btn" data-act="iz-yenile" type="button">' + tx('Yenile') + '</button><button class="btn pri" data-act="kapat" type="button" data-focus>' + tx('Kapat') + '</button></div>', 'izle-lobi');
  }
  function izGoster() {
    const z = ui.iz; if (!z || !z.G) return;
    const G = z.G, emo = EMOS().slice(0, 8);
    Kit.openDlg('<h2 id="dlgT">' + tx('Canlı izleme') + '</h2><p class="note">' + esc(G.players[0].name) + ' ' + G.players[0].score + ' – ' + G.players[1].score + ' ' + esc(G.players[1].name) + (z.n ? ' · 👁 ' + z.n : '') + (z.vip ? ' · ✦ VIP' : '') + '</p>'
      + tkySVG(G) + '<p class="tkydur" aria-live="polite">' + (z.bitti ? tx('Maç bitti.') : G.dice ? tx('Sıra: {0}', esc(G.players[G.turn].name)) : tx('Sıra: {0} · zar atacak', esc(G.players[G.turn].name))) + '</p>'
      + '<div class="izemo">' + emo.map((e, i) => '<button class="btn sm" data-act="iz-emo" data-val="' + i + '" type="button">' + e + '</button>').join('') + '</div>'
      + '<div class="izsoz">' + IZSOZ().map((t, i) => '<button class="btn sm" data-act="iz-soz" data-val="' + i + '" type="button">' + t + '</button>').join('') + '</div>'
      + '<ul class="izakis" aria-live="polite">' + (z.akis || []).slice(-5).map(a => '<li><b>' + esc(a.kim) + '</b> ' + a.x + '</li>').join('') + '</ul>'
      + '<div class="foot"><button class="btn pri" data-act="iz-cik" type="button" data-focus>' + tx('İzlemeyi bırak') + '</button></div>', 'izle', { back: () => izCik() });
  }
  function izCik() { if (ui.iz && Kit.net) Kit.net.send({ t: 'izle-ayril', id: ui.iz.id }); ui.iz = null; Kit.closeDlg(); }
  const izGonder = (x) => { const z = ui.iz, t = Date.now(); if (!z || z.bitti) return; if (t - (z.son || 0) < IZ.aralik) { Kit.toast(tx('Biraz bekle.'), 1200); return; } z.son = t; Kit.net.send(Object.assign({ t: 'izle-tepki', id: z.id }, x)); Kit.olc && Kit.olc('izle_tepki'); };
  Kit.on('iz-ac', () => { if (!izAcik()) return; Kit.olc && Kit.olc('izle_lobi'); Kit.net.open(() => Kit.net.send({ t: 'izle-liste' })); izLobi([]); });
  Kit.on('iz-yenile', () => Kit.net.open(() => Kit.net.send({ t: 'izle-liste' })));
  Kit.on('iz-gir', b => { Kit.net.open(() => Kit.net.send({ t: 'izle', id: b.dataset.val })); });
  Kit.on('iz-cik', () => izCik());
  Kit.on('iz-emo', b => izGonder({ e: +b.dataset.val }));
  Kit.on('iz-soz', b => izGonder({ s: +b.dataset.val }));
  if (Kit.net) {
    Kit.net.on('izle-liste', m => { if (Kit.dlg.kind === 'izle-lobi') izLobi(m && m.maclar); });
    Kit.net.on('izle-basla', m => {   // sunucu: { id, vip, G (maçın şu anki durumu, R.valid ile denetlenir), n }
      if (!m || !R.valid(m.G)) { Kit.toast(tx('Bu maç izlenemiyor.'), 2500); return; }
      if (m.vip && !vipOn()) { Kit.toast(tx('VIP masalarını yalnız VIP üyeler izler.'), 3000); return; }
      ui.iz = { id: m.id, vip: !!m.vip, G: m.G, n: +m.n || 0, akis: [] }; Kit.olc && Kit.olc('izle_basla', { vip: m.vip ? 1 : 0 }); izGoster();
    });
    Kit.net.on('izle-hamle', m => { const z = ui.iz; if (!z || !m || m.id !== z.id) return; if (m.G && R.valid(m.G)) z.G = m.G; else if (m.m && !R.play(z.G, { f: m.m.f, t: m.m.t })) return; if (Kit.dlg.kind === 'izle') izGoster(); });
    Kit.net.on('izle-tepki', m => {   // izleyicilere ve oyunculara: { id, kim, e | s }
      const x = m && (m.e != null && EMOS()[m.e] ? EMOS()[m.e] : m.s != null && IZSOZ()[m.s] ? esc(IZSOZ()[m.s]) : null); if (!x) return;
      const kim = String(m.kim || tx('İzleyici')).slice(0, 20), z = ui.iz;
      if (z && m.id === z.id) { (z.akis = z.akis || []).push({ kim: kim, x: x }); if (z.akis.length > 20) z.akis.shift(); if (Kit.dlg.kind === 'izle') izGoster(); return; }
      const G = S.G; if (G && G.mode === 'online' && Kit.settings.izGizle !== true) Kit.toast('👁 ' + esc(kim) + ': ' + x, 2200);   // oyuncuya: izleyici tepkisi
    });
    Kit.net.on('izle-sayi', m => { const G = S.G; if (ui.iz && m && m.id === ui.iz.id) ui.iz.n = +m.n || 0; else if (G && G.mode === 'online') { G.izleyici = +m.n || 0; S.render(); } });
    Kit.net.on('izle-bitti', m => { const z = ui.iz; if (z && m && m.id === z.id) { z.bitti = true; if (Kit.dlg.kind === 'izle') izGoster(); } });
  }
  // Yeni oyun penceresinde "Maç izle" düğmesi (yalnız sunucu varken) ve Profil'de izleyici tepkilerini gizleme ayarı
  const izDugme = () => izAcik() ? '<button class="btn" data-act="iz-ac" type="button">' + tx('Maç izle') + '</button>' : '';
  const izAyar = () => izAcik() ? '<div class="fld"><span id="izL">' + tx('İzleyici tepkileri') + '</span><div class="seg" role="group" aria-labelledby="izL"><button type="button" data-act="iz-gizle" aria-pressed="' + (Kit.settings.izGizle !== true) + '">' + (Kit.settings.izGizle !== true ? tx('Göster') : tx('Gizle')) + '</button></div></div>' : '';
  Kit.on('iz-gizle', () => { Kit.settings.izGizle = Kit.settings.izGizle !== true; Kit.saveSettings(); S.showProfile(); });

  // ---------- Toplama kuralı teklifi (kullanıcı, 21 Kasım 2026) ----------
  // Zor ve Usta'da maçın başında açılış zarını kazanan teklif eder: bütün pullar toplama bölgesindeyken çift merdiveni kalkar, atılan çift dört kez oynanır.
  // Reddedilirse maç iptal olur: giriş geri verilir, reddeden girişin %10'unu öder, teklif eden %10 alır (yapay zekanın kazancı yazılmaz).
  // Yapay zeka açılışı kazanırsa %40 olasılıkla teklif eder; oyuncunun teklifini %75 olasılıkla kabul eder. Karar maçın tohumundan gelir
  // (yeniden açınca değişmez). Ret ödülü günde en çok 3 kez: sonrasında yapay zeka kabul eder, iptal ödülüyle akçe biriktirilemez.
  const TK = { oran: 0.1, teklif: 0.4, kabul: 0.75, gunluk: 3 };
  const tkZar = (G, n) => (Math.imul((G.seed ^ Math.imul(n, 0x9e3779b1)) >>> 0, 2654435761) >>> 0) / 4294967296;
  const tkUygun = G => false && !!G && (G.mode === 'ai' || G.mode === 'local') && !!G.k && G.ders == null && !!R.STAGES[G.k] && R.STAGES[G.k].lig >= 3;
  const tkBekle = G => !!(G && G.teklif && G.teklif.st === 'bekle');
  const tkCeza = G => (G.mode === 'ai' && G.fee ? Math.max(1, Math.round(G.fee * TK.oran)) : 0);
  const tkKural = () => tx('Bütün pullar toplama bölgesine geçince çift merdiveni kalkar: attığın çifti yalnız dört kez oynarsın (örneğin 3-3 atınca dört kez 3). Kabul edilirse kural maçın sonuna kadar iki taraf için de geçerlidir.');
  function tkBasla(G) {
    if (!tkUygun(G)) return;
    if (!G.teklif) {
      if (G.game !== 1 || G.ply || G.won[0] + G.won[1]) return;
      const by = G.roller;
      if (G.mode === 'ai' && by === 1 && tkZar(G, 1) > TK.teklif) { G.teklif = { by: 1, st: 'yok' }; return; }
      G.teklif = { by: by, st: 'bekle', adim: G.mode === 'ai' && by === 1 ? 'cevap' : 'sor' };
    }
    if (!tkBekle(G)) return;
    const gen = Kit.gen; setTimeout(() => { if (gen === Kit.gen && S.G === G && tkBekle(G)) showTeklif(G); }, 2500);
  }
  function showTeklif(G) {
    const t = G.teklif, ai = G.mode === 'ai', by = G.players[t.by].name, ot = G.players[1 - t.by].name, pen = tkCeza(G), sor = t.adim === 'sor';
    const para = !ai ? tx('Teklif reddedilirse maç iptal olur.')
      : sor ? tx('Rakip kabul etmezse maç iptal olur: giriş ücretin geri gelir, üstüne +{0} <i class="akce"></i> alırsın.', fmtA(pen))
      : tx('Reddedersen maç iptal olur: giriş ücretin geri gelir, girişin %10\'unu ödersin: −{0} <i class="akce"></i>.', fmtA(pen));
    const baslik = sor ? (ai ? tx('Açılışı sen kazandın') : tx('Açılışı {0} kazandı', esc(by))) : (ai ? tx('Rakip toplama kuralını teklif ediyor') : tx('{0}, {1} toplama kuralını teklif ediyor', esc(ot), esc(by)));
    const soru = sor ? tx('Toplama kuralını teklif etmek ister misin?') : tx('Kabul ediyor musun?');
    Kit.openDlg('<p class="tstep">' + tx('Toplama kuralı') + '</p><h2 id="dlgT">' + baslik + '</h2><p>' + tkKural() + '</p><p class="note">' + para + '</p><p><b>' + soru + '</b></p>'
      + '<div class="foot">' + (sor ? '<button class="btn" data-act="tk-hayir" type="button">' + tx('Normal kuralla oyna') + '</button><button class="btn pri" data-act="tk-teklif" type="button" data-focus>' + tx('Teklif et') + '</button>'
        : '<button class="btn" data-act="tk-ret" type="button">' + tx('Reddet') + '</button><button class="btn pri" data-act="tk-kabul" type="button" data-focus>' + tx('Kabul et') + '</button>') + '</div>', 'teklif', { sticky: true });
  }
  const fmtA = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  function tkDevam(G, msg) { Kit.closeDlg(); if (msg) S.say(msg); S.render(); S.proceed(); }
  function tkKabul(G, msg) { Kit.olc && Kit.olc('teklif', { sonuc: 'kabul', k: G.k }); G.teklif.st = 'kabul'; G.rule.topla = true; Kit.sfx('take'); tkDevam(G, msg || tx('Toplama kuralı bu maçta geçerli: pullar evdeyken çift merdiveni yok.')); }
  function tkIptal(G, ret) {   // ret: reddeden taraf (0 oyuncu, 1 rakip)
    const t = G.teklif, E = Kit.eco, pen = tkCeza(G); t.st = 'ret'; Kit.olc && Kit.olc('teklif', { sonuc: 'ret', k: G.k, reddeden: ret });
    G.done = true; G.winner = null; G.iptal = 1; G.settled = true;
    let para = '';
    if (G.mode === 'ai' && G.fee && E.p) {
      E.p.akce += G.fee;
      if (ret === 0) { const d = Math.min(pen, E.p.akce); E.p.akce -= d; para = tx('Giriş ücretin geri geldi: +{0} <i class="akce"></i>. Teklifi reddettiğin için −{1} <i class="akce"></i>.', fmtA(G.fee), fmtA(d)); }
      else { E.p.akce += pen; const r = rec(), d = Kit.today(); if (!r.tk || r.tk.d !== d) r.tk = { d: d, n: 0 }; r.tk.n++; para = tx('Giriş ücretin geri geldi: +{0} <i class="akce"></i>. Teklif ettiğin için +{1} <i class="akce"></i>.', fmtA(G.fee), fmtA(pen)); }
      E.save(); E.paint();
    }
    Kit.sfx(ret === 0 && G.mode === 'ai' ? 'bad' : 'coins'); S.render();
    const kim = G.mode === 'ai' ? (ret === 0 ? tx('Teklifi reddettin.') : tx('Rakip teklifi kabul etmedi.')) : tx('{0} teklifi kabul etmedi.', esc(G.players[ret].name));
    Kit.openDlg('<h2 id="dlgT">' + tx('Maç iptal oldu') + '</h2><p>' + kim + ' ' + tx('Maç oynanmadı; istatistiğe ve seriye yazılmaz.') + '</p>' + (para ? '<p>' + para + '</p>' : '')
      + '<div class="foot"><button class="btn" data-act="kapat" type="button">' + tx('Kapat') + '</button><button class="btn pri" data-act="yine" type="button" data-focus>' + tx('Yeni maç') + '</button></div>', 'teklif-iptal');
  }
  Kit.on('tk-hayir', () => { const G = S.G; if (!tkBekle(G)) return; G.teklif.st = 'yok'; tkDevam(G); });
  Kit.on('tk-teklif', () => {
    const G = S.G; if (!tkBekle(G)) return;
    if (G.mode === 'local') { G.teklif.adim = 'cevap'; showTeklif(G); return; }
    const r = rec(), bol = r.tk && r.tk.d === Kit.today() && r.tk.n >= TK.gunluk;
    if (bol || tkZar(G, 2) < TK.kabul) tkKabul(G, tx('Rakip teklifini kabul etti. Toplama kuralı bu maçta geçerli.')); else tkIptal(G, 1);
  });
  Kit.on('tk-kabul', () => { const G = S.G; if (tkBekle(G)) tkKabul(G); });
  Kit.on('tk-ret', () => { const G = S.G; if (tkBekle(G)) tkIptal(G, G.mode === 'ai' ? 0 : 1 - G.teklif.by); });

  // 3B inceleme (kullanıcının gerçek 3B GLB paketi): three.js yalnız ilk açılışta yüklenir; çevrimdışı da çalışır (dosyalar oyunun içinde).
  function show3B(ref, geri) {
    const q = ref.split(':'), id = q[0], i = +q[1], T = PUL[id]; if (!T || !T.glb) return;
    const own = tasSahip(ref), sec = tasRef(ui.tasYan || 0) === ref;
    Kit.openDlg('<h2 id="dlgT">' + esc(tasAd(id, i)) + '</h2><div class="g3d" id="g3dH" role="img" aria-label="' + tx('3B pul, parmağınla döndür') + '"><span class="g3dy">' + tx('Yükleniyor') + '</span><span class="g3dh">' + tx('Gösterilemedi') + '</span></div>'
      + '<p class="note">' + tx('Parmağınla çevir. Gerçek 3B model; oyunda tahtaya yukarıdan bakarsın.') + '</p>'
      + '<div class="foot"><button class="btn" data-act="b3d-geri" type="button">' + tx('Geri') + '</button>'
      + (sec ? '<button class="btn" type="button" disabled>' + tx('Seçili') + '</button>' : '<button class="btn pri" data-act="tas-tek" data-val="' + (ui.tasYan || 0) + ':' + ref + '" type="button">' + (own ? tx('Seç') : tx('Al') + '<span class="cost"><i class="inci"></i> ' + Kit.eco.ip(tasFiyat(id)) + '</span>') + '</button>') + '</div>', 'b3d', { back: geri });
    ui.b3dGeri = geri;
    const v = ((document.querySelector('script[src*="game/game.js"]') || {}).src || '').split('v=')[1] || '1';
    import(new URL('kit/3b/goster.js?v=' + v, document.baseURI).href).then(m => { const h = el('g3dH'); if (h) m.ac(h, T.glb[i], Kit.calm()); }).catch(() => { const h = el('g3dH'); if (h) h.classList.add('hata'); });
  }
  Kit.on('b3d', b => show3B(b.dataset.val, () => showTas(ui.tasYan || 0)));
  Kit.on('b3d-geri', () => (ui.b3dGeri || (() => showTas(ui.tasYan || 0)))());
  Kit.on('tas-grup', b => { ui.tasGrup = b.dataset.val; showTas(ui.tasYan || 0); });
  Kit.on('tas-tek', b => {
    const v = b.dataset.val, P = +v.slice(0, 1), ref = v.slice(2), id = ref.split(':')[0];
    if (!tasSahip(ref)) {
      if (!tasTekOk(id)) return;
      const f = tasFiyat(id); if (!Kit.eco.spend(f)) { showTas(P, tx('Bunun için {0} <i class="inci"></i> gerekiyor, sende {1} var.', Kit.eco.ip(f), Kit.eco.p.inci)); return; }
      const a = aks().pul; (a.tek = a.tek || []).push(ref);
    }
    tasUygula(P, ref); showTas(P);
  });
  Kit.on('tas-hak', b => {
    const v = b.dataset.val, P = +v.slice(0, 1), ref = v.slice(2), id = ref.split(':')[0], r = rec();
    if (!tasTekOk(id) || !(r.tasHak > 0)) return; const a = aks();
    if (a.pul.own.indexOf(id) < 0) a.pul.own.push(id); r.tasHak--; tasUygula(P, ref); showTas(P, tx('{0} takımı açıldı. Kalan taş hakkın: {1}.', esc(PUL[id].name), r.tasHak));
  });
  Kit.on('tas-ikisi', () => { const a = aks().pul; delete a.ben; delete a.o; Kit.eco.save(); skin(S.G); S.render(); showTas(ui.tasYan || 0); });
  // Orta çubuktaki oyuncu adları (kullanıcı, 21 Kasım 2026: "yazılar yazıldığı zeminden karşıt renk olmalı"): çubuk (çerçeve) rengi açıksa koyu yazı,
  // koyuysa açık yazı. Sıradaki oyuncunun adı aynı zıtlıkta ama vurgulu. Görselli tahtada adlar zaten koyu bir hap içinde altın yazıyla.
  function vnRenk() {
    const f = (getComputedStyle(gb).getPropertyValue('--frame') || '').trim(); if (!/^#[0-9a-f]{6}$/i.test(f)) return;
    const acik = kOran(f, '#000000') > kOran(f, '#ffffff');
    gb.style.setProperty('--vn', acik ? '#1d140c' : '#fbf3e2'); gb.style.setProperty('--vn-on', acik ? '#6a0f14' : '#ffd66b');
    gb.style.setProperty('--vn-sh', acik ? '0 1px 0 rgba(255,255,255,.55)' : '0 1px 2px rgba(0,0,0,.8)');
  }
  function skin(G) {
    if (Kit.eco.p && SETS[Kit.eco.p.set] && SETS[Kit.eco.p.set].vip && !vipEsya()) { Kit.eco.p.set = 'lig'; Kit.eco.save(); }   // üyelik bitti: VIP tahtası bırakılır
    document.body.classList.toggle('vipmasa', !!(G && G.vip));
    const a = aks(), pon = onOf('pul'), zon = onOf('zar'), TP = [tasOf(0), tasOf(1)], pc = TP.map(t => PUL[t[0]].c[t[1]]), zc = ZAR[zon].c, root = document.documentElement.style;
    pc.forEach((c, P) => {
      ['face', 'edge', 'side', 'ink'].forEach((n, i) => gb.style.setProperty('--c' + P + '-' + n, c[i]));
      const T = PUL[TP[P][0]], im = T.img ? T.img[TP[P][1]] : null;   // her oyuncunun taşı ayrı takımdan gelebilir (tek taş seçimi)
      gb.classList.toggle('pimg' + P, !!im);
      const flag = T.flag && P === 0 && TP[0][1] === 0 ? '<defs><clipPath id="gbFlC"><circle cx="50" cy="46" r="31"/></clipPath><radialGradient id="gbFlG" cx="35%" cy="28%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient></defs><g clip-path="url(#gbFlC)">' + GV.flagSVG(a.bay.on, 12, 15, 76, 62) + '<circle cx="50" cy="46" r="31" fill="url(#gbFlG)"/></g><circle cx="50" cy="46" r="31" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>' : '';
      const html = (im ? '<img class="pimg" src="' + im + '" alt="" draggable="false">' : '<svg viewBox="0 0 100 100" aria-hidden="true">' + Depth.markup(Depth.disc(50, 46, 44, { ring: true, depth: 0.12, material: c[4] }), '') + flag + '</svg>') + '<span class="n"></span>';
      els[P].forEach(e => { const t = e.lastChild ? e.lastChild.textContent : ''; e.innerHTML = html; e.lastChild.textContent = t; });
    });
    root.setProperty('--p1', pc[0][0]); root.setProperty('--p2', pc[1][0]);
    kontrast(pc);
    ['hi', 'face', 'pip', 'side'].forEach((n, i) => gb.style.setProperty('--die-' + n, zc[i]));
    gb.classList.toggle('zar-kristal', ZAR[zon].cls === 'kristal');
    const zo = zarO(); gb.classList.toggle('zar1', !!zo); gb.classList.toggle('zar1-kristal', !!zo && ZAR[zo].cls === 'kristal');   // rakibin ayrı seçilmiş zarı
    if (zo) ['hi', 'face', 'pip', 'side'].forEach((n, i) => gb.style.setProperty('--die1-' + n, ZAR[zo].c[i])); gb.classList.toggle('pul-img', !!(PUL[TP[0][0]].img || PUL[TP[1][0]].img));
    if (ui.setKey !== curSet()) { ui.setKey = curSet(); applyTrialSet(); if (el('gbSvg') && el('gbSvg').firstChild) layout(); else fit(true); }
    if (G) { const auto = curSet() === 'lig', T = LTHEME[ligOf(G)]; for (const k in T) { if (auto) gb.style.setProperty(k, T[k]); else gb.style.removeProperty(k); } }
    // Masa ve arayüz rengi tahtanın temasını izler (lig teması ya da satın alınan görünüm).
    const cs = curSet(), cur = cs === 'lig' || !V[cs] ? LTHEME[G ? ligOf(G) : 1] || V.gul : V[cs];
    ['--tbl-a', '--tbl-b', '--ui-acc', '--frame', '--frame-hi'].forEach(k => root.setProperty('--m' + k.slice(1), cur[k]));
    applyLux(); vnRenk();
  }

  // ---------- Ses: çarpma ve alkış kodla üretilir (dosya yok) ----------
  let noise = null;
  function puff(a, t, dur, freq, q, vol, type) {
    if (!noise || noise.sampleRate !== a.sampleRate) { const n = Math.floor(a.sampleRate * 1.5); noise = a.createBuffer(1, n, a.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noise; f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t, Math.random() * 1.2, dur + 0.05);
  }
  Kit.SFX.thud = () => { const a = Kit.audio(); if (!a) return; Kit.tone(170, 38, 0.5, 'sine', 0.8); puff(a, a.currentTime, 0.24, 300, 0.7, 0.7, 'lowpass'); puff(a, a.currentTime, 0.09, 2400, 0.8, 0.3); };
  Kit.SFX.applause = () => { const a = Kit.audio(); if (!a) return; const dur = 3.6, t0 = a.currentTime + 0.12; for (let i = 0; i < dur * 26; i++) { const at = Math.random() * dur, env = Math.min(1, at / 0.4) * Math.min(1, (dur - at) / 1.2); puff(a, t0 + at, 0.05 + Math.random() * 0.07, 900 + Math.random() * 1900, 0.9 + Math.random() * 1.6, (0.04 + Math.random() * 0.1) * env + 0.0002); } };
  Kit.SFX.tak = () => { const a = Kit.audio(); if (!a) return; puff(a, a.currentTime, 0.045, 1500, 1.1, 0.42, 'bandpass'); puff(a, a.currentTime + 0.012, 0.03, 3600, 2.2, 0.12); };
  Kit.SFX.tik = () => { const a = Kit.audio(); if (!a) return; puff(a, a.currentTime, 0.03, 4200, 2.5, 0.22); Kit.tone(1320, 1150, 0.07, 'triangle', 0.35); };
  Kit.SFX.chime = () => { [784, 988, 1175].forEach((f, i) => setTimeout(() => Kit.tone(f, f * 1.01, 0.3, 'sine', 0.3), i * 75)); };
  Kit.SFX.dice = () => { const a = Kit.audio(); if (!a) return; for (let i = 0; i < 5; i++) puff(a, a.currentTime + i * 0.055, 0.03, 2600 + Math.random() * 1500, 2, 0.16); };
  // Taş sesi paketleri: seçili pakete göre pul konma (tak), toplama (tik) ve zar sesi.
  const T = Kit.tone, rr = (a, b) => a + Math.random() * (b - a);
  const SND = {
    ahsap: { tak: Kit.SFX.tak, tik: Kit.SFX.tik, dice: Kit.SFX.dice },
    kece: {
      tak: () => { const a = Kit.audio(); if (!a) return; puff(a, a.currentTime, 0.07, 520, 0.7, 0.4, 'lowpass'); },
      tik: () => { const a = Kit.audio(); if (!a) return; puff(a, a.currentTime, 0.05, 900, 0.8, 0.25, 'lowpass'); T(660, 620, 0.09, 'sine', 0.12); },
      dice: () => { const a = Kit.audio(); if (!a) return; for (let i = 0; i < 4; i++) puff(a, a.currentTime + i * 0.07, 0.05, 800, 0.8, 0.18, 'lowpass'); } },
    mermer: {
      tak: () => { const a = Kit.audio(); if (!a) return; puff(a, a.currentTime, 0.03, 3200, 3, 0.45); T(2400, 2250, 0.07, 'triangle', 0.16); },
      tik: () => { T(1800, 1760, 0.12, 'triangle', 0.2); T(2700, 2650, 0.1, 'triangle', 0.12, 0.05); },
      dice: () => { const a = Kit.audio(); if (!a) return; for (let i = 0; i < 5; i++) { puff(a, a.currentTime + i * 0.06, 0.025, rr(3000, 4200), 3, 0.2); } } },
    kristal: {
      tak: () => { const f = rr(2450, 2750); T(f, f, 0.32, 'sine', 0.2); T(f * 1.5, f * 1.5, 0.22, 'sine', 0.08, 0.004); const a = Kit.audio(); if (a) puff(a, a.currentTime, 0.02, 5200, 3, 0.12); },
      tik: () => { T(2093, 2093, 0.35, 'sine', 0.18); T(2637, 2637, 0.35, 'sine', 0.14, 0.07); T(3136, 3136, 0.4, 'sine', 0.1, 0.14); },
      dice: () => { for (let i = 0; i < 5; i++) { const f = rr(2600, 3600); T(f, f, 0.12, 'sine', 0.1, i * 0.06); } } },
    altin: {
      tak: () => { [880, 1392, 2214].forEach((f, i) => T(f, f * 0.995, 0.24 - i * 0.04, 'sine', 0.16 - i * 0.04)); const a = Kit.audio(); if (a) puff(a, a.currentTime, 0.02, 2200, 2, 0.18); },
      tik: () => { T(1320, 1315, 0.3, 'sine', 0.18); T(1868, 1860, 0.26, 'sine', 0.1, 0.06); },
      dice: () => { for (let i = 0; i < 5; i++) { const f = rr(1700, 2300); T(f, f * 0.99, 0.1, 'triangle', 0.1, i * 0.06); } } },
    kiraathane: {
      tak: () => { const a = Kit.audio(); if (!a) return; puff(a, a.currentTime, 0.09, 380, 0.7, 0.75, 'lowpass'); puff(a, a.currentTime + 0.005, 0.04, 1700, 1.2, 0.45); T(130, 70, 0.12, 'sine', 0.4); },
      tik: () => { const a = Kit.audio(); if (!a) return; puff(a, a.currentTime, 0.06, 1500, 1.2, 0.5); puff(a, a.currentTime + 0.09, 0.05, 1300, 1.2, 0.35); },
      dice: () => { const a = Kit.audio(); if (!a) return; for (let i = 0; i < 7; i++) puff(a, a.currentTime + i * 0.05 + rr(0, 0.02), 0.035, rr(1800, 2800), 2, 0.22); puff(a, a.currentTime + 0.38, 0.1, 300, 0.7, 0.5, 'lowpass'); } }
  };
  const sndPack = () => SND[onOf('tsk')] || SND.ahsap;
  Kit.SFX.tak = () => sndPack().tak(); Kit.SFX.tik = () => sndPack().tik(); Kit.SFX.dice = () => sndPack().dice();
  // Standart ses seti (çekirdek 14): ahşap paket yerine çekirdeğin kayıtlı sesleri çalar; çarşıdan alınan taş sesi paketi seçiliyse o paket çalar.
  Kit.sesOzel = ad => (ad === 'tak' || ad === 'tik' || ad === 'dice') && !!SND[onOf('tsk')] && onOf('tsk') !== 'ahsap';
  // Anlatıcı: seçili ses, olaya göre kendi sözünü söyler. Sık konuşmasın diye aynı türden iki söz arasında en az 4 saniye.
  const sesNow = () => SES[onOf('ses')] || SES.an_sakin;
  // Kayıtlı sözler (game/ses/liste.js, betikle üretilir): Türkçe arayüzde sözün kaydı varsa cihazın sesi yerine kayıt çalınır.
  const sesFiles = id => { const L = window.GB_SES && LANG === 'tr' ? window.GB_SES[id] : null, v = SES[id], f = {}; if (L && v) L.forEach(ev => { if (v.L[ev]) f[v.L[ev]] = 'game/ses/' + id + '/' + ev + '.mp3'; }); return f; };
  const applyVoice = () => { const id = SES[onOf('ses')] ? onOf('ses') : 'an_sakin'; Kit.voiceOpt = Object.assign({}, SES[id].v, { files: sesFiles(id) }); };
  // Anlatıcının söz havuzu (kullanıcı, 21 Kasım 2026: "seslendirme hala geliştirilmeli", "hep aynı şeyleri söylüyor"):
  // her olayın birkaç sözü var; son söylenenler tekrar edilmez. Çift atışta tavladaki adı (hep yek, dubara, dü se, dört cihar, dü beş, düşeş) söylenir,
  // oyun sonunda skor eklenir (öndesin, gerideyiz, eşit, maça kaç puan kaldı). Türkçe dışındaki dillerde anlatıcının tek sözlü, çevrilmiş listesi kullanılır.
  const SOZ = {"an_sakin":{"basla":["Maç başlıyor. Bol şans!","Tahta hazır, maç başlıyor.","Hedef {k} puan. Bol şans!","{L} masası kuruldu. Başlayalım.","Sakin ol, acele etme. Maç başlıyor.","{k} puanlık maç. İlk oyun başlıyor.","Yolculuk başlıyor. Keyfine bak.","Pullar yerinde, zarlar hazır."],"seri":["{s} maçtır kazanıyorsun. Seriyi sürdür!","Galibiyet serin {s} maç. Bakalım bu da gelecek mi?","Formdasın: üst üste {s} galibiyet."],"cift":["{D}! Dört hamle oynayacaksın.","Çift geldi: {d}. Yolun kısalıyor.","{D} geldi. İyi değerlendir.","Çift attın: {d}. Kapı kurmaya bak.","{D}. Dört hamle, iyi harca."],"rakip_cift":["Rakip {d} attı. Dört hamle oynayacak.","Rakibe çift geldi, dikkat.","Rakip {d} ile yolunu kısaltıyor.","Rakibe {d} geldi. Açıkta pul bırakma.","Rakip çift attı. Seni kırmaya bakabilir."],"zar_kucuk":["Küçük zar. Kısa ama işe yarar.","Az geldi; kapı kurmaya bak.","Küçük adım. Pullarını topla.","Zar cimri ama oyun uzun."],"zar_buyuk":["Büyük zar. Yolun kısalıyor.","Zar cömert davrandı.","Büyük adımlar. İyi harca.","Büyük zar. Kaçmak için fırsat."],"bekle":["Acele yok, düşün.","Açıkta pul bırakmamaya bak.","Zar seni bekliyor.","Kapı kurabilir misin, bir bak.","Sıra sende."],"mars":["Mars! İki puan.","Mars yaptın, harika.","Sen bitirdin, rakip tek pul toplayamadı. Mars!","İki puanlık mars, çok iyi."],"oyun_kazan":["Bu oyun senin.","Oyunu aldın, tebrikler.","Bir oyun daha senin hanene.","İlk sen topladın, oyun senin.","İyi oynadın, puan cebinde.","Bu eli kazandın.","Kazandın, böyle devam."],"oyun_kaybet":["Bu oyunu rakip aldı.","Olsun, sıradaki oyun senin olsun.","Rakip önce topladı.","Pes yok, devam.","Bu eli kaybettin. Maç sürüyor.","Zar bu sefer ondan yanaydı.","Kayıp küçük, maç uzun.","Bir sonraki oyunda telafi var."],"rakip_mars":["Rakip mars yaptı.","Mars yedik, toparlanma zamanı.","Mars oldu. Bir sonraki oyunda telafi var.","İki puan rakibe gitti. Sakin ol.","Mars ağır geldi ama maç bitmedi."],"onde":["Skor {a}-{b}, öndesin.","{a}-{b} öndesin, böyle devam.","Önde gidiyorsun: {a}-{b}.","Skor senden yana: {a}-{b}.","Öndesin, {a}-{b}. Rahatlama.","Fark açılıyor: {a}-{b}."],"geride":["Skor {a}-{b}. Daha çok oyun var.","{a}-{b} gerideyiz, toparlanırız.","Rakip önde, {b}-{a}. Sakin ol.","Skor {a}-{b}. Fark kapanabilir.","Gerideyiz ama maç uzun: {a}-{b}.","{a}-{b}. Bir oyunla dengelersin."],"esit":["Skor eşit: {a}-{b}.","Berabere, {a}-{b}. Her şey açık.","Kafa kafaya: {a}-{b}.","{a}-{b}, maç dengede.","Eşitlik sürüyor: {a}-{b}."],"son_puan":["Maça {k} puan kaldı!","Bir oyun daha alırsan maç senin.","Son düzlüktesin, {k} puan kaldı.","Maç kapıda: {k} puan.","Az kaldı, {k} puan daha."],"rakip_son":["Rakip maça {k} puan uzakta, dikkat.","Rakip bitirmeye yakın. Şimdi odaklan.","Rakibin {k} puanı kaldı. Her hamle önemli.","Maç rakibe yaklaştı, toparlan."],"mac_kazan":["Tebrikler, maçı kazandın!","Maç senin, harika oynadın.","Maçı kazandın. Ellerine sağlık.","Kazandın! Bu tahtaya yakıştın.","Zafer senin. Güzel maçtı.","Maçı aldın, tebrik ederim.","İşte bu! Maç senin.","Hak edilmiş bir galibiyet."],"mac_kaybet":["Maç bitti. Bir dahaki sefere.","Bu maçı rakip aldı. Tekrar dene.","Kaybettin ama çok şey gördün.","Olmadı bu sefer. Bir maç daha?","Rakip bu maçta daha şanslıydı.","Yenilgi de öğretir. Yeniden dene.","Bu sefer olmadı, rövanş seni bekliyor.","Maç bitti, ama sen bitmedin."],"kirildin":["Pulun kırıldı. Hemen gir.","Kırıldın: yolun uzadı.","Pulun başa döndü, toparlan.","Kırıldın. Giriş için zar bekleyelim."],"kirdin":["Kırdın! Rakibin yolu uzadı.","Güzel kırma.","Rakibin pulu başa döndü.","İsabet! Rakip ortada bekliyor."]},"s_pasa":{"basla":["Buyurun bakalım, hünerinizi görelim.","Tahta kuruldu, maç başlasın.","Hedef {k} puan. Göreyim sizi.","Zarlar hazır, Allah utandırmasın.","Acele işe şeytan karışır. Başlayalım.","{L} masası kuruldu, buyurun.","{k} puanlık maç. Ağır ağır oynayın.","Yolculuk başlıyor, keyfinize bakın."],"seri":["Tam {s} maçtır yenilmiyorsunuz.","{s} galibiyet üst üste. Paşalara yakışır.","Seriniz {s} maç, bozmayalım."],"cift":["{D} geldi. Dört hamle oynayacaksınız.","Çift geldi, {d}. Yolunuz kısalıyor.","{D}. Güzel harcayın.","{D} geldi. Kapı kurmaya bakın.","Çift, {d}. İsabet oldu."],"rakip_cift":["Hasım {d} attı. Dört hamle oynayacak.","Hasma çift geldi, aman dikkat.","Hasım {d} ile yolunu kısaltıyor.","Hasma {d} geldi. Pulunuzu açıkta bırakmayın."],"zar_kucuk":["Küçük zar, idare edelim.","Az geldi; kapınızı sağlamlaştırın.","Küçük adım, sabır.","Zar cimri çıktı, olsun."],"zar_buyuk":["Büyük zar. Yolunuz kısalıyor.","Zar cömert çıktı, pek güzel.","Büyük adımlar. İyi harcayın.","Büyük zar. Kaçmanın vakti."],"bekle":["Acele yok, düşünün.","Hangi pul, bir tartın.","Zar sizi bekliyor.","Sıra sizde.","Açıkta pul bırakmayın."],"mars":["Mars! Paşalara layık.","Mars, iki puan.","Siz bitirdiniz, hasım tek pul toplayamadı. Mars!","İki puanlık mars, aferin."],"oyun_kazan":["Aferin, bu oyun sizin.","Oyun sizindir.","Hünerinize sağlık, bir oyun daha.","Temiz iş, puan sizin.","Önce siz topladınız, oyun sizin.","Bu el sizin, devam."],"oyun_kaybet":["Olur böyle şeyler, devam edelim.","Bu oyun hasmın. Üzülmeyin, maç uzun.","Talih bu sefer hasımdan yana.","Sabır, sıradakini alırız.","Hasım önce topladı.","Bir el gitti, maç duruyor.","Telafisi sıradaki oyunda."],"rakip_mars":["Mars yedik. Toparlanalım.","Hasım mars yaptı, sabır.","İki puan gitti, gam yemeyin.","Mars ağır geldi, ama maç bitmedi."],"onde":["{a}-{b} öndesiniz, pek güzel.","Hesap sizden yana: {a}-{b}.","Öndesiniz: {a}-{b}.","{a}-{b}. Hasım geride kaldı.","Skor sizden yana, {a}-{b}."],"geride":["{a}-{b}, hasım önde. Daha vakit var.","Geri kaldık ama pes yok: {a}-{b}.","{a}-{b}. Sabırla döneriz.","Hasım önde, {b}-{a}. Telaş yok.","{a}-{b}, toparlanalım."],"esit":["Kafa kafayayız: {a}-{b}.","Denk gidiyoruz: {a}-{b}.","Terazi dengede: {a}-{b}.","{a}-{b}, kimse geri değil."],"son_puan":["Maça {k} puan kaldı.","Bir oyun daha, maç sizindir.","Zafer {k} puan uzakta.","Son düzlükteyiz."],"rakip_son":["Hasım maça yaklaştı, aman dikkat.","Hasım kapıya dayandı, uyanık olun.","Hasmın {k} puanı kaldı.","Şimdi tam dikkat zamanı."],"mac_kazan":["Tebrikler, maç sizin!","Zafer sizindir, ellerinize sağlık.","Paşalara yakışır bir maç!","Hasmı dize getirdiniz.","Bu maç tarihe geçer.","Saray sizinle gurur duyar.","Muzaffer oldunuz.","Ne güzel bir galibiyet."],"mac_kaybet":["Maç hasmın. Bir dahakine.","Bu sefer olmadı, yine deneriz.","Mağlubiyet de ustalığın parçasıdır.","Hasım bu sefer şanslıydı.","Rövanş hakkımız saklı.","Bugün hasmın günü, yarın bizim.","Gam yemeyin, yine oynarız.","Ders alınır, tekrar denenir."],"kirildin":["Pulunuz kırıldı. Hemen girin.","Kırıldınız: yolunuz uzadı.","Hasım vurdu, sabır.","Pulunuz başa döndü, toparlanalım."],"kirdin":["Kırdınız, hasmın yolu uzadı.","Pek güzel vurdunuz.","Hasmın pulu başa döndü.","İsabet! Hasım ortada bekliyor."]},"s_nine":{"basla":["Hadi yavrum, Allah kolaylık versin.","Gel bakalım kuzum, maç başlıyor.","Yavaş yavaş, acele etme yavrum.","Hedef {k} puan, sen yaparsın.","{L} masası kuruldu kuzum.","Hadi bakalım, ağır ağır oyna.","Arabaya bindik kuzum, maç başlıyor."],"seri":["Ay, {s} maçtır kazanıyorsun yavrum!","{s} galibiyet üst üste, nazar değmesin.","Seri gidiyorsun kuzum: {s} maç."],"cift":["Ay, {d} gelmiş! Dört hamle oynayacaksın.","Çift geldi kuzum, {d}. Yolun kısalıyor.","{D}! Ne güzel yavrum.","Ay, {d}! Kapını kur kuzum."],"rakip_cift":["O {d} attı kuzum, dört hamle oynayacak.","Ona çift geldi, dikkat yavrum.","O {d} ile yolunu kısaltıyor kuzum.","Ona {d} geldi. Pulunu açıkta bırakma yavrum."],"zar_kucuk":["Küçük geldi, olsun yavrum.","Az geldi kuzum, idare et.","Küçük adım, sabret yavrum."],"zar_buyuk":["Ay, büyük geldi! Yolun kısalıyor.","Büyük zar yavrum, ne güzel.","Çok yol gidiyorsun kuzum, aferin.","Büyük geldi, kaç bakalım yavrum."],"bekle":["Düşün yavrum, acele yok.","Hadi kuzum, sıra sende.","Zarlar seni bekliyor yavrum.","Uyuma kuzum, oyna bakalım.","Pulunu açıkta bırakma yavrum."],"mars":["Mars! Kuzum benim!","Mars yaptın, gözüm aydın!","Ay, mars! Aferin yavruma.","Sen bitirdin, o tek pul toplayamadı, mars!"],"oyun_kazan":["Aferin benim akıllı torunuma.","Oyunu aldın yavrum.","Ay ne güzel, bu oyun senin.","Bravo kuzum, kazandın.","Önce sen topladın, aferin yavrum."],"oyun_kaybet":["Olsun yavrum, canın sağ olsun.","Üzülme kuzum, sıradakini alırsın.","Bu sefer olmadı, bir dahakine.","Ay, o kazandı. Olsun.","Bir oyun gitti, maç duruyor yavrum."],"rakip_mars":["Mars oldu ama üzülme yavrum.","Olsun kuzum, toparlarsın.","Ay, mars yedin. Canın sağ olsun.","Kafana takma yavrum, devam."],"onde":["{a}-{b} öndesin kuzum.","Öndesin yavrum, {a}-{b}.","Aferin, {a}-{b} öndesin.","{a}-{b}, nazar değmesin.","Önde gidiyorsun yavrum: {a}-{b}."],"geride":["{a}-{b} gerideyiz, toparlarız yavrum.","Yetişirsin kuzum: {a}-{b}.","Olsun yavrum, {a}-{b}. Daha maç var.","{a}-{b}. Üzülme, dönersin.","Geride kaldık ama yetişiriz."],"esit":["Berabere gidiyorsunuz: {a}-{b}.","Ay, {a}-{b}. Kim kazanacak acaba?","Eşitsiniz yavrum: {a}-{b}."],"son_puan":["{k} puan kaldı yavrum, hadi!","Bir oyun daha, maç senin kuzum.","Az kaldı yavrum, {k} puan.","Hadi kuzum, bitir şu maçı."],"rakip_son":["O da bitirmek üzere, dikkat et yavrum.","Onun {k} puanı kaldı kuzum.","Dikkat yavrum, maç ona yaklaştı."],"mac_kazan":["Bravo yavrum, maçı aldın!","Aferin benim torunuma, kazandın!","Gözüm aydın kuzum, maç senin!","Ay, kazandın! Sevincimden ağlayacağım.","Benim akıllı torunum yine kazandı.","Ellerine sağlık yavrum, maç senin.","Bravo kuzum, gurur duydum.","Nazar değmesin, kazandın!"],"mac_kaybet":["Olsun yavrum, yine oynarız.","Üzülme kuzum, bir dahakine.","Canın sağ olsun yavrum.","Ay, olmadı. Olsun, sen yine en iyisin.","Kafana takma kuzum, rövanş var.","Bir dahakine sen kazanırsın yavrum.","Üzülme, çayını tazeleyeyim.","Olur böyle şeyler yavrum."],"kirildin":["Ay, pulun kırıldı! Hemen gir yavrum.","Kırıldın kuzum, yolun uzadı.","Üzülme yavrum, girersin.","Pulun başa döndü kuzum, olsun."],"kirdin":["Ay, kırdın! Onun yolu uzadı.","Aferin yavrum, güzel vurdun.","Onun pulu başa döndü kuzum.","Bravo, ortada bekliyor şimdi."]},"s_kasketli":{"basla":["Hadi bakalım, göster kendini!","Masa kuruldu, başlıyoruz!","Hedef {k} puan, hadi!","Zarlar ısındı, oyna bakalım.","{L} masası hazır, hadi!","{k} puanlık maç, bas gaza!","Kemerleri bağla koçum, başlıyoruz!"],"seri":["{s} maçtır yeniyorsun, durdurulamazsın!","Seri {s} maç, efsane gidiyorsun.","{s} galibiyet üst üste, helal!"],"cift":["Oha, {d} geldi! Dört hamle oynayacaksın.","{D}! Yol kısalıyor koçum.","Çift abi, {d}! Bas gaza.","Vay be, {d}! Kapıyı kur."],"rakip_cift":["Rakip {d} attı, dört hamle oynayacak!","Ona çift geldi, dikkat!","Rakip {d} ile yolunu kısaltıyor.","Ona {d} geldi. Pulunu açıkta bırakma koçum."],"zar_kucuk":["Küçük zar, olsun!","Az geldi, idare et koçum.","Küçük adım, sabır."],"zar_buyuk":["Büyük geldi, yol kısalıyor!","Zar coştu, süper!","Büyük zar, iyi harca.","Bas gaza koçum, kaç!"],"bekle":["Hadi koçum, oyna!","Sıra sende.","Uyuma, hadi!","Düşün ama çok değil.","Pulunu açıkta bırakma!"],"mars":["Mars! Helal!","Mars attın, helal!","Mars! Rakip şokta.","Sen bitirdin, o tek pul toplayamadı, mars!"],"oyun_kazan":["Bu oyun bizim, devam!","Aldık bu eli!","Temiz iş, devam!","Kazandık, yürü!","Önce biz topladık, helal!","Bu el cepte!"],"oyun_kaybet":["Takma kafana, rövanş var!","Bu sefer o aldı, sıradaki bizim.","Olur öyle, toparlanırız.","Bir el gitti, maç gitmedi.","Pes yok koçum!","Sıradaki el bizim!"],"rakip_mars":["Mars yedik, kafaya takma!","Of, mars. Rövanş geliyor.","Mars oldu, ama dönüş olacak.","İki puan gitti, toparlan."],"onde":["{a}-{b} öndeyiz, bırakma!","Öndeyiz: {a}-{b}.","{a}-{b}, fark açılıyor!","Skor bizden yana, {a}-{b}.","{a}-{b}, rakip arkada kaldı."],"geride":["{a}-{b} gerideyiz, döneriz!","Daha bitmedi: {a}-{b}.","{a}-{b}. Geri dönüş zamanı.","Geri kaldık ama pes yok.","{a}-{b}, şimdi bas gaza."],"esit":["Berabere: {a}-{b}. Gerilim tavan!","{a}-{b}, maç kızıştı!","Eşitlik var: {a}-{b}.","Kafa kafaya, {a}-{b}."],"son_puan":["{k} puan kaldı, bitir şu işi!","Bir oyun daha, maç bizim!","Az kaldı, {k} puan!","Son düzlük, hadi!"],"rakip_son":["Rakip bitirmek üzere, uyan!","Rakibin {k} puanı kaldı, dikkat!","Şimdi tam odak zamanı."],"mac_kazan":["Maç bizim, efsanesin!","Kazandın kardeşim, helal olsun!","İşte bu! Maç senin!","Şampiyon sensin!","Maç cepte, yürü!","Rakibi silip süpürdün.","Kral sensin koçum.","Efsane maç, helal!"],"mac_kaybet":["Olmadı bu sefer, rövanş!","Takma, bir maç daha atarız.","Bu sefer o aldı. Sıradaki bizim.","Kafaya takma koçum.","Rövanşta görüşürüz.","Olur öyle, tekrar dene.","Bir dahakine biz kazanırız.","Pes yok, yeni maç!"],"kirildin":["Pulun kırıldı, hemen gir!","Kırıldık, yol uzadı, toparlan!","Vurdular koçum, takma!","Başa döndük, gaza bas!"],"kirdin":["Kırdın, helal!","Vurdun koçum, süper!","Onun pulu başa döndü!","Ortada bekliyor, yürü!"]}};
  const KUYRUK = {"an_sakin":{"iyi":["Böyle devam.","Güzel gidiyor.","Çok iyi.","Aynen böyle."],"kotu":["Sakin ol.","Toparlanırsın.","Daha bitmedi.","Odaklan."],"notr":["Dikkatli oyna.","Hadi bakalım."]},"s_pasa":{"iyi":["Bravo.","Pek güzel.","Aferin.","Böyle devam edin."],"kotu":["Sabır.","Gam yemeyin.","Toparlanırız.","Telaş yok."],"notr":["Ağır olun.","Buyurun."]},"s_nine":{"iyi":["Ne güzel.","Nazar değmesin.","Aferin yavrum.","Gözüm aydın."],"kotu":["Üzülme yavrum.","Olsun kuzum.","Canın sağ olsun.","Sabret yavrum."],"notr":["Hadi kuzum.","Dikkat et yavrum."]},"s_kasketli":{"iyi":["Helal!","Yürü be!","Süper!","Devam koçum!"],"kotu":["Takma kafana.","Toparlanırız.","Pes yok.","Sakin koçum."],"notr":["Hadi bakalım.","Göster kendini."]}}, DUYGU = {"cift":"iyi","zar_buyuk":"iyi","mars":"iyi","oyun_kazan":"iyi","onde":"iyi","son_puan":"iyi","rakip_cift":"kotu","zar_kucuk":"notr","oyun_kaybet":"kotu","rakip_mars":"kotu","geride":"kotu","rakip_son":"kotu","basla":"notr","esit":"notr","bekle":"notr","kirildin":"kotu","kirdin":"iyi"};
  const ZARAD = ['', 'hep yek', 'dubara', 'dü se', 'dört cihar', 'dü beş', 'düşeş'];
  function sozSec(ev, args) {
    const id = SES[onOf('ses')] ? onOf('ses') : 'an_sakin', P = LANG === 'tr' && SOZ[id] && SOZ[id][ev];
    if (!P) { const l = sesNow().L[ev]; return l || ''; }
    const son = (ui.sozSon = ui.sozSon || {})[id + ev] = ui.sozSon[id + ev] || [], geri = Math.max(1, Math.min(6, P.length - 2));   // uzun listede son 6 söz beklemeye alınır
    const aday = P.map((_, i) => i).filter(i => son.slice(-geri).indexOf(i) < 0), k = aday[Math.floor(Math.random() * aday.length)];
    son.push(k); if (son.length > 8) son.shift();
    const a = args || {}, d = a.d || '';
    let line = P[k];
    const KY = KUYRUK[id] && DUYGU[ev] && KUYRUK[id][DUYGU[ev]];   // ara sıra anlatıcıya özgü kısa bir kuyruk: aynı söz farklı duyulur
    if (KY && Math.random() < 0.4) {
      const ks = (ui.kuySon = ui.kuySon || {})[id] = ui.kuySon[id] || [], low = line.toLocaleLowerCase('tr'), ilk = x => x.split(/[ ,.!]/)[0].toLocaleLowerCase('tr');
      const ad = KY.filter(x => ks.indexOf(x) < 0 && low.indexOf(ilk(x)) < 0);   // cümlede zaten geçen kelimeyle başlayan kuyruk eklenmez
      if (ad.length) { const q = ad[Math.floor(Math.random() * ad.length)]; ks.push(q); if (ks.length > 2) ks.shift(); line += ' ' + q; }
    }
    const Dd = d ? d.charAt(0).toLocaleUpperCase('tr') + d.slice(1) : '', v = x => (x != null ? x : '');
    return line.replace(/\{L\}/g, a.L || '').replace(/\{s\}/g, v(a.s)).replace(/\{n\}/g, v(a.n)).replace(/\{D\}/g, Dd).replace(/\{d\}/g, d).replace(/\{a\}/g, v(a.a)).replace(/\{b\}/g, v(a.b)).replace(/\{k\}/g, v(a.k));
  }
  // Maç başı: maçın ağzı yazılır ve hatırlatılır. Ağzı oyunu başlatan belirler (yapay zekâya karşı ve aynı cihazda iki kişi: bu cihazın sahibi;
  // çevrimiçi maçta odayı kuranın seçimi sunucudan G.agiz olarak gelir, gelmezse kendi seçimin kullanılır).
  function agzBas(G) {
    if (!G || G.ders != null || LANG !== 'tr') return;
    // İlk maç hediyesi (kullanıcı, 19 Aralık 2026: "kahvehane üslubu da ilk maçta açık olsun"; yalnız ilk maçta hediye): oyuncunun yapay zekâya karşı ilk
    // maçı kahvehane ağzıyla konuşur ve ses açılır; maç bitince kendi seçimine döner, hediye için açılan ses sonraki maçta eski haline gelir. Bir kez verilir;
    // kendi ağzını seçmiş oyuncuya verilmez.
    if (Kit.eco.p) {
      const ri = rec();
      if (!G.agiz && G.mode === 'ai' && !G.bos && !G.ply && G.game === 1 && AGZ.kahve && AGZ_SOZ.kahve && !ri.agzIlk && onOf('agz') === DEF.agz) {
        ri.agzIlk = 1; if (!Kit.settings.voice) { ri.agzSes = 1; Kit.settings.voice = true; Kit.saveSettings(); } G.agiz = 'kahve'; G.agizIlk = 1; Kit.eco.save();
      } else if (!G.agiz && ri.agzSes === 1) { ri.agzSes = 2; Kit.settings.voice = false; Kit.saveSettings(); Kit.eco.save(); }
    }
    if (!G.agiz) G.agiz = onOf('agz');
    if (G.ply || G.game !== 1 || G.agizHat) return; G.agizHat = 1;
    const ad = AGZ[G.agiz] ? AGZ[G.agiz].name.replace('✦ ', '') : '';
    const r = rec(); r.agzIp = r.agzIp || 0;
    setTimeout(() => {
      if (S.G !== G) return;
      if (G.agizIlk) Kit.toast(tx('İlk maç hediyesi: kahvehane ağzı. Beğenirsen Çarşı → Sesler.'), 4600);
      else if (G.agiz !== 'yok') Kit.toast(G.mode === 'local' ? tx('Bu maçın ağzı: {0}. Oyunu başlatan seçti.', ad) : tx('Bu maçın ağzı: {0}. Değiştirmek için Çarşı → Sesler.', ad), 3600);
      else if (r.agzIp < 3) { r.agzIp++; Kit.eco.save(); Kit.toast(tx('Yeni: ağız seç, kazanan laf atsın. Kibar ağız bedava: Çarşı → Sesler.'), 4200); }
    }, 1800);
  }
  const agzNow = () => (S && S.G && S.G.agiz) || onOf('agz');
  function anlat(ev, mood, args, ek) {
    if (!Kit.settings.voice && mood !== 'force') return;
    const ag = LANG === 'tr' && agzNow(), ao = AGZ_OLAY[ev];   // ağız seçiliyse olayı yaşayan taraf konuşur
    if (ag && ag !== 'yok' && AGZ_SOZ[ag] && ao) { const now = Date.now(); if (mood !== 'force' && now - (ui.talkAt || 0) < 4000) return; ui.talkAt = now; agzSoyle(ag, ao[0], ao[1], ek); return; }
    const line = sozSec(ev, args); if (!line) return; const now = Date.now();
    if (mood !== 'force' && now - (ui.talkAt || 0) < 4000) return;
    const ARA = { zar_kucuk: 40000, zar_buyuk: 40000, bekle: 60000, kirdin: 20000, kirildin: 20000, rakip_cift: 15000 }, at = (ui.evAt = ui.evAt || {});
    if (mood !== 'force' && ARA[ev] && now - (at[ev] || 0) < ARA[ev]) return; at[ev] = now; ui.talkAt = now;
    applyVoice(); Kit.speak(line + (ek ? ' ' + ek : ''), mood === 'force' ? 'now' : mood || 'now');
  }
  // Oyun sonu skor cümlesi: maç sürüyorsa öndesin / gerideyiz / eşit ya da maça kalan puan
  // Anlatıcıyı aç / kapat (kullanıcı, 21 Kasım 2026: "oyuncu kapatabilmeli"): oyun ekranında durum satırının sağında hoparlör düğmesi.
  const VOX_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
  const VOX_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
  function voxPaint() {
    const b = document.getElementById('gbVox'); if (!b) return; const on = !!(Kit.settings.voice && Kit.settings.sound);
    b.innerHTML = (on ? VOX_ON : VOX_OFF) + '<span>' + tx('Anlatıcı') + '</span>'; b.classList.toggle('off', !on); b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? tx('Anlatıcı açık; kapatmak için dokun') : tx('Anlatıcı kapalı; açmak için dokun')); b.title = on ? tx('Anlatıcıyı kapat') : tx('Anlatıcıyı aç');
  }
  // 3B tahta (v24, v25; kullanıcı, 23 Kasım 2026: "oyuncu kontrolünde tahtayı oyuncu bakış açısına göre 3B eğebilir miyiz",
  // sonra: "her ikisi için bir buton yapabilir miyiz, ama 3B formunu bozmayalım"). Tek düğme ("3B"), durum satırında:
  //  - dokun: 3B görünüm açılır/kapanır (Kit.settings.egimAcik);
  //  - basılı tut ve yukarı-aşağı sürükle: açı canlı değişir (EGIM_MIN..EGIM_MAX, Kit.settings.egim); klavyede düğme odaktayken ok tuşları;
  //  - eğik tahta boşalan yeri doldurmak için büyür (`scale`, eşit oranlı: 3B biçim bozulmaz), alt kenarı yerinde kalır, ekrandan taşmaz.
  // Tahta oyuncuya yakın alt kenarından geriye yatar. `rotate` ve `scale` özellikleri kullanılır, `transform` değil: tahtanın sallanma ve vurma
  // animasyonları transform'u kullanıyor, birbirini ezmesinler. Dokunma alanları tahtayla birlikte döner ve büyür. Yalnız görünüştür.
  // v31 (kullanıcı, 24 Kasım 2026: "tahtayı 24 derece yatık hale getirsin, 3B kaybolmasın, hatta daha belirgin olsun; yatık ekranda ve tam ekranda 3B kayboluyor"):
  // bakış uzaklığı tahtanın uzun kenarına değil yüksekliğine (eğilen kenara) bağlandı. Eskiden yatay ekranda uzaklık enden hesaplandığı için uzak kenar
  // neredeyse hiç küçülmüyor, tahta düz görünüyordu. Şimdi her yönde uzak kenar yakın kenarın yaklaşık %74'ü. 3B ilk açılışta açık; düğmeye dokununca 24°.
  const EGIM_MIN = 8, EGIM_MAX = 40, EGIM_ILK = 24, PERS = 1.9;
  const persOf = (w, h) => h * PERS;
  // v35 (kullanıcı, 24 Kasım 2026: "tahtayı biraz daha kalın mı yapsak, daha 3B olur"): tahta kalınlığı game/sahne3b.js TAHTA_K. Tahtanın alt kenarı bakış
  // noktasıyla (sahnenin altı) aynı yükseklikteyse ön yüz tam yandan görülüp kayboluyordu (dik ekranda); tahta en az boyunun %7'si kadar yukarıda durur.
  const KALKIS = 0.07;
  const egimAci = () => { let a = +(Kit.settings && Kit.settings.egim) || EGIM_ILK; if (a < EGIM_MIN) a = a === 1 ? 18 : a === 2 ? 32 : EGIM_ILK; return Math.min(EGIM_MAX, a); };   // v24 kaydı (1, 2) açıya çevrilir
  const egimAcik = () => !Kit.settings || (Kit.settings.egimAcik != null ? !!Kit.settings.egimAcik : (Kit.settings.egim == null || +Kit.settings.egim > 0));   // hiç seçilmediyse açık (v31)
  const EGIM_ICO = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 6h10l4 12H3z"/><path d="M12 6v12M5 12h14" stroke-width="1.2" opacity=".7"/></svg>';
  function egimOlcek(a) {   // eğik tahtanın, boşalan yeri dolduracak eşit büyütmesi
    const st = $('#stage'); if (!st || !gb || !a) return 1;
    const w = gb.offsetWidth, h = gb.offsetHeight, P = persOf(w, h), r = a * Math.PI / 180;
    const hp = h * Math.cos(r) * P / (P + h * Math.sin(r));   // eğikken görünen yükseklik (alt kenar yerinde)
    const alt = (st.clientHeight + h) / 2;                     // tahta sahnede ortalı: alt kenarın sahnenin üstünden uzaklığı
    return Math.max(1, Math.min(st.clientWidth / w, (alt - 6 - h * KALKIS) / hp, 1.6));
  }
  function egimKaydir(a, sc, k) {   // genişlik büyümeye izin vermezse eğik tahta sahnede dikey ortalanır (üstte tek başına boşluk kalmasın)
    const st = $('#stage'); if (!st || !gb || !a) return 0;
    const w = gb.offsetWidth, h = gb.offsetHeight, P = persOf(w, h), r = a * Math.PI / 180;
    const hk = h * (k || 1), hp = hk * Math.cos(r) * P / (P + hk * Math.sin(r)) * sc, H2 = st.clientHeight, alt = (H2 + h) / 2;
    return Math.min(-h * KALKIS, (H2 / 2) - (alt - hp / 2));   // eksi: yukarı. v35: en az KALKIS kadar yukarı, tahtanın ön kalınlığı görünsün
  }
  // Eğilen yönde uzatma (15 Aralık 2026; kullanıcı: "tam ekranda ekranı maksimum kullanabiliyor mu?", "eksikleri gider"): dik telefonda eğik tahta
  // enine sığdığı için boyun ancak %40-45'ini kullanıyordu. Tahta kendi düzleminde, eğilen yönde en çok %35 uzatılır; eğimle kısalan boy geri gelir.
  // Görünüşte aynı perspektife biraz daha dik bakmak gibidir; pullar ve zarlar daha az basık görünür. 3B katman (sahne3b.js) aynı ölçeği okur.
  const UZAT_MAX = 1.35;
  function egimUzat(a, sc) {
    const st = $('#stage'); if (!st || !gb || !a) return 1;
    const w = gb.offsetWidth, h = gb.offsetHeight, P = persOf(w, h), r = a * Math.PI / 180, sig = (st.clientHeight + h) / 2 - 6 - h * KALKIS;
    const hp = k => h * k * Math.cos(r) * P / (P + h * k * Math.sin(r)) * sc;
    if (hp(1) >= sig) return 1; if (hp(UZAT_MAX) <= sig) return UZAT_MAX;
    let lo = 1, hi = UZAT_MAX; for (let n = 0; n < 20; n++) { const m = (lo + hi) / 2; if (hp(m) <= sig) lo = m; else hi = m; }
    return lo;
  }
  function egimBoya(canli) {
    const acik = egimAcik(), a = egimAci(), st = $('#stage');
    if (gb) {
      if (st) st.style.perspective = Math.round(persOf(gb.offsetWidth, gb.offsetHeight)) + 'px';
      gb.style.setProperty('--egim', (acik ? a : 0) + 'deg'); const sc = acik ? egimOlcek(a) : 1, k = acik ? egimUzat(a, sc) : 1; gb.style.setProperty('--egimS', sc.toFixed(3)); gb.style.setProperty('--egimSY', (sc * k).toFixed(3)); gb.style.setProperty('--egimY', (acik ? egimKaydir(a, sc, k) : 0).toFixed(1) + 'px');
      gb.classList.toggle('egik', acik); gb.classList.toggle('egimcanli', !!canli);
    }
    s3Durum(acik);
    const b = el('gbEgim'); if (!b) return;
    b.innerHTML = EGIM_ICO + '<span>' + (acik ? a + '°' : tx('3B')) + '</span>'; b.setAttribute('aria-pressed', String(acik));
    b.setAttribute('aria-label', acik ? tx('3B görünüm açık, açı {0}°. Kapatmak için dokun; açıyı değiştirmek için basılı tutup yukarı ya da aşağı kaydır.', a) : tx('3B görünüm kapalı. Açmak için dokun.'));
    b.title = b.getAttribute('aria-label');
  }
  // Gerçek 3B (v27): 3B açıkken pullar, zarlar, tahta kalınlığı, ışık ve gölge Three.js ile çizilir (game/sahne3b.js). Tahta yüzeyi ve dokunma
  // DOM'da kalır; 3B katman CSS eğiminin birebir aynısıyla üstüne biner. WebGL yoksa ya da bağlam düşerse sessizce CSS 3B'ye dönülür (ui.s3yok).
  // v33 (kullanıcı, 24 Kasım 2026: "tavlalar ve pullar Gulbaha'daki 3D'ye hâlâ uzak"): Gulbaha'nın 3B'si gerçek görselli pul, zar ve tahtadır (render görseller).
  // Three.js silindir pul ve düz küp zar bu görsellerin yerine geçince sade kalıyordu. Artık pul ve zar Gulbaha'daki gibi DOM'daki gerçek görselleriyle
  // çizilir, 24° eğimle birlikte yatar; Three.js yalnız tahtanın kalınlığını ve ışığını çizer. false yapılırsa v27-v32'nin tam 3B katmanı döner.
  const S3_YALNIZ_TAHTA = true;
  let s3 = null, s3Yuk = false;
  // v43: 3B katmanda yükselen kısım: oyun alanının (haneler + toplama yeri) dışı ve orta çubuk; ekran yönünde, tahtanın kesri olarak.
  function s3Alan() {
    const G = GEO, xs = G.cx.slice().sort((a, b) => a - b), p2 = G.pw / 2;
    let x0 = xs[0] - p2, x1 = xs[11] + p2; if (G.tw) { x0 = Math.min(x0, G.tx); x1 = Math.max(x1, G.tx + G.tw); }
    const bar = [xs[5] + p2, xs[6] - p2], y0 = G.top, y1 = G.bot;
    if (!(x1 > x0 && y1 > y0)) return null;
    // Limuzin (7 Aralık 2026): kesirler kırpılmış (görünen) tahtaya göre. Limuzin tahtası 754x558'den geniş olduğu için üstte ve altta 47 birim
    // boşluk kalıyor (kirp); eski kesirler bütün alana göreydi, 3B çerçeve iki kat kalın çıkıp kenardaki pulları örtüyor, dokusunu boşluktan alıyordu.
    const K = G.kirp || [0, 0, 0, 0], VW = W - K[0] - K[2], VH = H - K[1] - K[3], fx = v => (v - K[0]) / VW, fy = v => (v - K[1]) / VH;
    const yb = bar[1] > bar[0] + 2 ? [fx(bar[0]), fx(bar[1])] : null;
    return DIK ? { l: fy(y0), r: 1 - fy(y1), t: fx(x0), b: 1 - fx(x1), bar: yb, yon: 'y' }
               : { l: fx(x0), r: 1 - fx(x1), t: fy(y0), b: 1 - fy(y1), bar: yb, yon: 'x' };
  }
  const pulBilgi = () => [0, 1].map(P => { const t = tasOf(P), T = PUL[t[0]], c = T.c[t[1]] || T.c[0]; return { img: T.img ? T.img[t[1]] : null, glb: T.glb ? T.glb[t[1]] : null, face: c[0], edge: c[1], side: c[2], kabin: t[0] === 'klasik' }; });   // kabin: Limuzin'in varsayılan takımı 3B katmanda kabindeki mermer pul olarak çizilir
  function s3Kapat() { if (s3) { s3.kapat(); s3 = null; } if (gb) gb.classList.remove('g3'); }
  function s3Durum(ac) {
    if (!ac || ui.s3yok) { s3Kapat(); return; }
    if (s3) { s3.yenile(); return; } if (s3Yuk) return; s3Yuk = true;
    const v = ((document.querySelector('script[src*="game/game.js"]') || {}).src || '').split('v=')[1] || '1';
    import(new URL('game/sahne3b.js?v=' + v, document.baseURI).href).then(m => {
      s3Yuk = false; if (!egimAcik() || s3) return;
      s3 = m.kur({ stage: $('#stage'), gb, pul: pulBilgi, zarKabin: () => zarOf(0) === 'klasik' && (!zarO() || zarO() === 'klasik'), alan: s3Alan, yalnizTahta: S3_YALNIZ_TAHTA, kayip: () => { ui.s3yok = true; s3Kapat(); } });
      if (!s3) { ui.s3yok = true; return; }
      if (!S3_YALNIZ_TAHTA) gb.classList.add('g3'); if (Kit.olc) Kit.olc('tahta_3b_gercek');
    }).catch(() => { s3Yuk = false; ui.s3yok = true; });
  }
  // Oyun adındaki T harfleri baş aşağı (v29; kullanıcı, 23 Kasım 2026: "Ters Tavla yazısındaki T'leri dikine ters çevir"). Açılış ekranında ve
  // üst şeritteki adda. Yalnız görünüş: ekran okuyucu aria-label'dan düz adı okur.
  const tersT = (s, parca) => (parca ? '<span aria-hidden="true">' + esc(String(s)) + '</span>' : esc(String(s)));   // Limuzin: ad düz yazılır (Ters Tavla'nın baş aşağı T'leri kaldırıldı)
  function egimYaz(a, acik) { if (a != null) Kit.settings.egim = Math.round(Math.max(EGIM_MIN, Math.min(EGIM_MAX, a))); if (acik != null) Kit.settings.egimAcik = !!acik; }
  // Görünüm araçları (kullanıcı, 26 Kasım 2026: "tavla ekranda daha büyük dursun"): Anlatıcı, Çevir, 3B ve Tam ekran düğmeleri bir kutuda toplanır.
  // Yatayda kutu görünmez, düğmeler eskisi gibi durur. Dikeyde kutu kapalıdır; tek bir araçlar düğmesiyle açılır, böylece durum yazısı tam satırı,
  // tahta da boşalan yeri alır.
  function aracKur() {
    const row = document.querySelector('.srow'), t = document.getElementById('tnum'); if (!row) return;
    let box = document.getElementById('gbArac');
    if (!box) {
      box = document.createElement('div'); box.id = 'gbArac'; box.className = 'araclar'; row.insertBefore(box, t);
      const b = document.createElement('button'); b.type = 'button'; b.id = 'gbAracB'; b.className = 'voxb aracb'; b.setAttribute('aria-expanded', 'false');
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="15" cy="7" r="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="17" r="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
      b.title = tx('Görünüm araçları'); b.setAttribute('aria-label', tx('Görünüm araçları'));
      row.insertBefore(b, t);
      const kapat = () => { document.body.classList.remove('aracacik'); b.setAttribute('aria-expanded', 'false'); };
      b.addEventListener('click', e => { e.stopPropagation(); const on = !document.body.classList.contains('aracacik'); document.body.classList.toggle('aracacik', on); b.setAttribute('aria-expanded', String(on)); });
      document.addEventListener('pointerdown', e => { if (document.body.classList.contains('aracacik') && !e.target.closest('#gbArac') && !e.target.closest('#gbAracB')) kapat(); }, true);
      window.addEventListener('resize', kapat);
    }
    row.querySelectorAll(':scope > .voxb:not(#gbAracB)').forEach(x => box.appendChild(x));
  }
  function egimBtn() {
    const row = document.querySelector('.srow'); if (!row) return; if (el('gbEgim')) { egimBoya(); return; }
    const b = document.createElement('button'); b.type = 'button'; b.id = 'gbEgim'; b.className = 'voxb fullb egimb'; row.insertBefore(b, row.firstChild);
    let bas = null;   // basılı tutma: {y, a, oynadi}
    b.addEventListener('pointerdown', e => { bas = { y: e.clientY, a: egimAci(), oynadi: false, id: e.pointerId, t: Date.now() }; try { b.setPointerCapture(e.pointerId); } catch (er) {} });
    b.addEventListener('pointermove', e => {
      if (!bas || e.pointerId !== bas.id) return; const dy = bas.y - e.clientY;
      if (!bas.oynadi && Math.abs(dy) < 4) return; bas.oynadi = true; e.preventDefault();
      egimYaz(bas.a + dy * 0.35, true); egimBoya(true);
    });
    const bitir = e => {   // v26: basılı tutup bırakmak (oynatmadan da olsa) 3B'yi kapatmaz; yalnız kısa dokunuş aç/kapa yapar
      if (!bas || (e && e.pointerId !== bas.id)) return; const o = bas.oynadi, uzun = Date.now() - bas.t >= 350; bas = null;
      if (o) { Kit.saveSettings(); egimBoya(); if (Kit.olc) Kit.olc('tahta_egim_ac'); }
      if (o || uzun || (e && e.type === 'pointercancel')) b.dataset.yut = String(Date.now());
    };
    b.addEventListener('pointerup', bitir); b.addEventListener('pointercancel', bitir);
    b.addEventListener('click', () => {
      const yut = +b.dataset.yut || 0; delete b.dataset.yut; if (Date.now() - yut < 250) return;   // sürüklemenin hemen ardından gelen tıklama sayılmaz
      const ac = !egimAcik(); egimYaz(ac ? EGIM_ILK : null, ac); Kit.saveSettings(); egimBoya(); if (Kit.olc) Kit.olc(ac ? 'tahta_3b_ac' : 'tahta_3b_kapa');   // açarken her zaman 24° (v31). v34: v31'de bu açıklama satırın ortasına girip kaydetmeyi ve yeniden çizmeyi yorum yapmıştı; düğme tahtayı düzeltmiyordu
      if (ac && !Kit.settings.egimIpucu) { Kit.settings.egimIpucu = 1; Kit.saveSettings(); if (S) { S.say(tx('Açıyı değiştirmek için 3B düğmesini basılı tutup yukarı ya da aşağı kaydır.'), ''); S.render(); } }
    });
    b.addEventListener('keydown', e => { if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault(); egimYaz(egimAci() + (e.key === 'ArrowUp' ? 2 : -2), true); Kit.saveSettings(); egimBoya(); });
    b.style.touchAction = 'none';
    egimBoya();
  }
  const AYNA_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3v18" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.2 2.2" fill="none"/><path d="M9.5 7 3.5 12l6 5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14.5 7l6 5-6 5z" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  function aynaPaint() {
    const b = el('gbAyna'); if (!b) return; const on = AYNA();
    b.innerHTML = AYNA_SVG + '<span>' + tx('Tahtayı çevir') + '</span>'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', tx('Tahtayı çevir: sol ve sağ yer değiştirir')); b.title = tx('Tahtayı çevir');
  }
  function aynaBtn() {   // durum satırında, 3B ve tam ekran düğmelerinin yanında
    if (el('gbAyna')) { aynaPaint(); return; }
    const row = document.querySelector('.srow'); if (!row) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'gbAyna'; b.className = 'voxb fullb aynab';
    const once = el('gbEgim'); if (once && once.parentNode === row) once.after(b); else row.insertBefore(b, row.firstChild);
    b.addEventListener('click', () => { Kit.settings.ayna = !AYNA(); Kit.saveSettings(); Kit.sfx('tap'); if (Kit.olc) Kit.olc(AYNA() ? 'tahta_ayna_ac' : 'tahta_ayna_kapa'); fit(true); aynaPaint(); });
    aynaPaint();
  }
  // Tam ekran düğmesi (Gulbaha ile aynı, 30 Kasım 2026): ortak çekirdeğin Kit.full'u (kit/ui.js). Tam ekranda üst şerit ve reklam kuşağı gizlenir,
  // uygulamada durum çubuğu da. Ters Tavla'nın kendi tam ekranı (v30-v36) bununla değişti; oyun Gulbaha'yı esas alır.
  const TAM_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function tamPaint() {
    const b = el('gbTam'); if (!b || !Kit.full) return; const on = Kit.full.on();
    b.innerHTML = TAM_SVG + '<span>' + (on ? tx('Tam ekrandan çık') : tx('Tam ekran')) + '</span>'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? tx('Tam ekrandan çık') : tx('Tam ekran')); b.title = on ? tx('Tam ekrandan çık') : tx('Tam ekran');
  }
  function tamBtn() {
    if (!Kit.full) return; if (el('gbTam')) { tamPaint(); return; }
    const row = document.querySelector('.srow'); if (!row) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'gbTam'; b.className = 'voxb fullb';
    const once = el('gbEgim'); if (once && once.parentNode === row) once.after(b); else row.insertBefore(b, row.firstChild);
    b.addEventListener('click', () => { Kit.full.toggle(); Kit.sfx('tap'); if (Kit.olc) Kit.olc('tam_ekran'); tamPaint(); });
    tamPaint();
  }
  window.addEventListener('kittam', () => { tamPaint(); fit(true); });
  function voxBtn() {
    if (document.getElementById('gbVox')) { voxPaint(); return; }
    const row = document.querySelector('.srow'), t = document.getElementById('tnum'); if (!row) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'gbVox'; b.className = 'voxb'; row.insertBefore(b, t);
    b.addEventListener('click', () => {
      const on = !(Kit.settings.voice && Kit.settings.sound); Kit.settings.voice = on; if (on) Kit.settings.sound = true; Kit.saveSettings();
      if (!on) { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} } else { applyVoice(); setTimeout(() => anlat('basla', 'force', { k: S && S.G ? S.G.target : 5 }), 150); }
      voxPaint(); Kit.toast(on ? tx('Anlatıcı açık.') : tx('Anlatıcı kapalı. Yeniden açmak için hoparlöre dokun.'), 2200);
    });
    voxPaint();
  }
  function bekleKur(G) {   // süresiz turda oyuncu 25 saniye bir şey yapmazsa anlatıcı nazikçe hatırlatır
    if (!G || G.mode !== 'ai' || G.ders != null || (G.k && R.STAGES[G.k].sure) || !S.myTurn()) return;
    const key = G.game + ':' + G.ply + ':' + G.rolls; if (ui.bekKey === key) return; ui.bekKey = key; clearTimeout(ui.bekT);
    ui.bekT = setTimeout(() => { if (ui.bekKey === key && S.G === G && S.myTurn() && !Kit.dlg.kind && !document.hidden) anlat('bekle'); }, 25000);
  }
  function toplamaSoz(G, P) {   // ilk pul çıkınca ve son iki-üç pulda
    const ins = G.players[P].type === 'human', kalan = 15 - G.off[P], key = G.game + ':' + P, tm = (ui.topG = ui.topG || {});
    if (G.off[P] === 1 && tm['t' + key] == null) { tm['t' + key] = 1; if (Math.random() < 0.75) anlat(ins ? 'toplama' : 'rakip_toplama'); return; }
    if (kalan > 0 && kalan <= 3 && tm['s' + key] == null && !R.over(G)) { tm['s' + key] = 1; if (Math.random() < 0.7) anlat(ins ? 'son_pullar' : 'rakip_son_pullar', null, { n: kalan }); }
  }
  function zarSoz(G, dbl) {   // küçük ya da büyük zar, ara sıra (yalnız oyuncunun atışında)
    if (dbl || G.mode !== 'ai' || !G.dice || G.dice.kind === 'd' || G.players[G.roller].type !== 'human') return;
    const t = G.dice.a + G.dice.b; if (t <= 4 && Math.random() < 0.3) anlat('zar_kucuk'); else if (t >= 11 && Math.random() < 0.35) anlat('zar_buyuk');
  }
  function ciftSoz(G) {   // oyuncunun ilk çifti her oyunda söylenir, sonrakiler yarı yarıya; rakibin çifti ara sıra
    if (G.mode !== 'ai' || !G.dice) return; const D = G.dice, v = D.kind === 'd' ? D.start : D.a, ins = G.players[G.roller].type === 'human';
    const key = G.game + ':' + G.roller; if (ins ? (ui.ciftG === key && Math.random() > 0.55) : Math.random() > 0.4) return;
    if (ins) ui.ciftG = key; anlat(ins ? 'cift' : 'rakip_cift', null, { d: ZARAD[v] || '' });
  }
  function skorSozu(G) {
    if (LANG !== 'tr' || R.over(G) || G.mode !== 'ai') return '';
    const a = G.players[0].score, b = G.players[1].score, t = G.target, ka = t - a, kb = t - b;
    if (ka <= 2 && ka < kb) return sozSec('son_puan', { k: ka });
    if (kb <= 2 && kb < ka) return sozSec('rakip_son', { k: kb });
    return sozSec(a > b ? 'onde' : a < b ? 'geride' : 'esit', { a: a, b: b });
  }
  // Maç kazanılınca çekirdeğin gösterisine tebrik, alkış ve tahtada darbe eklenir.
  Kit.eco.applySet = function () { applySet0.apply(this, arguments); if (gb && S && S.G) { skin(S.G); S.render(); } };
  // Oyuncunun kendi seçimi her zaman hemen uygulanır (kullanıcı, 20 Kasım 2026: "tahtaları seçiyorum ama oyuna uygulamıyor"):
  // o türde tek maçlık hediye denemesi varsa biter; VIP masasında da seçilen tahta o maçta görünür.
  const endTry = kind => { const t = trial(); if (t && t.kind === kind) { delete rec().deneme; Kit.eco.save(); } };
  const useSet1 = Kit.eco.useSet;
  Kit.eco.useSet = function (id) {
    const ok = useSet1.apply(this, arguments);
    if (ok && id !== 'vip') { endTry('set'); if (S && S.G) S.G.kendiSet = true; if (gb && S && S.G) { skin(S.G); S.render(); } }
    if (ok && id === 'vip' && S && S.G) S.G.kendiSet = false;
    return ok;
  };
  const finale = Kit.finale;
  Kit.finale = function (kind, text, say) {
    if (kind !== 'lose') { Kit.sfx('applause'); bang(true); text = text ? tx('Tebrikler!') + ' ' + text : tx('Tebrikler! Kazandın!'); }
    const ag = S && S.G && LANG === 'tr' ? agzNow() : 'yok';
    if (!say && ag !== 'yok' && AGZ_SOZ[ag] && (S.G.mode === 'ai' || S.G.mode === 'local') && Kit.settings.voice) {   // ağız: maçı kazanan laf atar
      const w = S.G.mode === 'ai' ? (kind === 'lose' ? 1 : 0) : (S.G.winner != null ? S.G.winner : 0);
      const line = agzSec(ag, 'mac'), h = AGZ_SES[ag] || [1, 1]; Kit.voiceOpt = { rate: h[0], pitch: w ? h[1] * .92 : h[1] * 1.04, g: w ? 'm' : 'f', vi: w ? 1 : 0 };
      finale(kind, text, line); setTimeout(applyVoice, 6000); return;
    }
    applyVoice(); if (!say && S && S.G && S.G.mode === 'ai') say = sozSec(kind === 'lose' ? 'mac_kaybet' : 'mac_kazan');
    finale(kind, text, say);
  };

  // ---------- Seviyeyle gelen yenilikler: [kısa etiket, açıklama] ----------
  // Kuralların kendisi logic.js içindedir (UNLOCK tablosu ve lig kum saatleri); burada yalnız oyuncuya anlatılır.
  const GIFT = 3;   // bir joker açıldığında çantaya konan hediye sayısı
  const YENI = {
    4: [tx('Orta lig'), tx('Yeni lig: zarı artık sen atarsın, oynanabilen pullar işaretlenmez ve süre başlar. Maçlar 5 puan.')],
    7: [tx('Zor lig'), tx('Yeni lig: kalan yol artık yazmaz, süre kısalır, Şoför Bey daha az hata yapar. Maçlar 7 puan.')],
    10: [tx('Usta lig'), tx('Son lig: pulun gideceği haneler gösterilmez; Şoför Bey en iyi hamlesini arar. Maçlar 9 puan.')]
  };
  // ---------- Jokerler: çantadaki stoktan düşer; stok çarşıdan inciyle ya da joker çantasıyla alınır ----------
  const JOK = {
    re: { f: R.JOKERS.re, lvl: R.UNLOCK.re, price: 2, name: tx('Yeniden at'), desc: tx('Hamle oynamadan önce iki zarı yeniden at.'),
      ic: '<path d="M5 12a7 7 0 0 1 12-5l2-2v6h-6l2.3-2.3A4.6 4.6 0 0 0 7.4 12M19 12a7 7 0 0 1-12 5l-2 2v-6h6l-2.3 2.3A4.6 4.6 0 0 0 16.6 12" fill="currentColor"/>' },
    pas: { f: R.JOKERS.pas, lvl: R.UNLOCK.pas, price: 3, name: tx('Pas'), desc: tx('Hamle oynamadan turu kapat: zarlar yanar, yolun kısalmaz.'),
      ic: '<path d="M5 6l7 6-7 6zM13 6l7 6-7 6z" fill="currentColor"/>' },
    kum: { f: R.JOKERS.kum, lvl: R.UNLOCK.kum, price: 2, name: tx('Kum ekle'), desc: tx('Kum saatine {0} tur ekle.', R.KUM_ADD),
      ic: '<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' }
  };
  const JIDS = Object.keys(JOK), jokIcon = id => '<svg viewBox="0 0 24 24" aria-hidden="true">' + JOK[id].ic + '</svg>';
  const bag = () => { const r = rec(); return (r.jok = r.jok || { re: 0, pas: 0, kum: 0 }); };
  // Bir jokerin açıldığı seviyeye ilk girişte çantaya hediye konur.
  function jokGift(G) {
    if (!G.k || G.mode !== 'ai' || G.ders != null) return;
    const r = rec(), seen = r.jokGift = r.jokGift || {}; let any = false;
    JIDS.forEach(id => { if (G.k >= JOK[id].lvl && !seen[id]) { seen[id] = 1; bag()[id] += GIFT; any = true; S.say((S.note ? S.note + ' ' : '') + tx('Çantana {0} tane {1} jokeri kondu.', GIFT, JOK[id].name)); } });
    if (any) Kit.eco.save();
  }
  function useJoker(id) {
    const G = S.G, J = JOK[id]; if (!G || !J || !S.myTurn() || ui.spin || !R.jokerOk(G, J.f)) return;
    if (Kit.olc && G.ders == null) Kit.olc('joker', { id: id, k: G.k || 0 });
    if (G.k) {   // seviyeli oyunda çantadan düşer; alıştırmada ve derslerde bedava
      const b = bag(); if (b[id] <= 0) { S.shopCat = 'inci'; S.showShop(tx('Çantanda {0} jokeri kalmadı. "İnci ve üyelik" sekmesinin sonundaki "Jokerler" rafından alabilirsin.', J.name)); return; }
      b[id]--; rec().jokUsed = (rec().jokUsed || 0) + 1; Kit.eco.save();
    }
    ui.jokOpen = false; Kit.sfx('good'); step(G, { f: J.f, t: 0 }, false);
  }
  Kit.on('jok-al', b => { const id = b.dataset.val, J = JOK[id]; if (!J) return;
    if (Kit.eco.spend(J.price)) { bag()[id]++; Kit.eco.save(); Kit.sfx('take'); S.showShop(); if (S.G) S.render(); }
    else S.showShop(tx('Bunun için {0} <i class="inci"></i> gerekiyor, sende {1} var.', J.price, Kit.eco.p.inci)); });
  const jokShelf = () => '<div class="fld"><span>' + tx('Jokerler') + '</span><div class="shop">' + JIDS.map(id => {
    const J = JOK[id], lk = Kit.eco.p.kmax < J.lvl;
    return '<div class="it"><i class="jokic">' + jokIcon(id) + '</i><div class="tx"><b>' + J.name + ' · ' + tx('çantada {0}', bag()[id]) + '</b><small>' + (lk ? tx('{0}. seviyede açılır.', J.lvl) : J.desc) + '</small></div>'
      + '<button class="btn sm" data-act="jok-al" data-val="' + id + '" type="button"' + (lk ? ' disabled' : '') + '>' + tx('Al') + '<span class="cost"><i class="inci"></i> ' + J.price + '</span></button></div>';
  }).join('') + '</div></div>';

  // Joker tepsisi (tahtanın altındaki şeritte): açık olmayan jokerin seviyesi, kullanılan, çantadaki sayı.
  function jokTray(G) {
    if (!ui.jokOpen || G.mode !== 'ai' || !G.rule.jok) return '';
    const me = 0, can = S.myTurn() && !ui.spin;
    return '<div class="joktray" role="group" aria-label="' + tx('Jokerler') + '">' + JIDS.map(id => {
      const J = JOK[id], open = G.rule.jok[id], used = G.jk[me][id], n = bag()[id];
      const sub = !open ? tx('Seviye {0}', J.lvl) : used ? tx('Kullanıldı') : !G.k ? tx('Bedava') : '×' + n;
      return '<button type="button" data-jok="' + id + '"' + (can && open && !used && R.jokerOk(G, J.f) ? '' : ' disabled') + ' title="' + J.desc + '">' + jokIcon(id) + '<b>' + J.name + '</b><small>' + sub + '</small></button>';
    }).join('') + '</div><p class="jokn">' + tx('Her joker oyun başına bir kez. Yeniden at ve Pas: zarı attıktan sonra, hamle oynamadan.') + '</p>';
  }
  // Kum saati ve kalan yol şeridi. Kör kum açıkken son on turda kalan tur yazmaz.
  function hudHTML(G) {
    const cl = R.capLeft(G); if (G.done) return '';
    if (cl === Infinity) return G.rule.pips ? '<div class="hud">' + '<span class="pp p0"><i></i>' + tx('Yol') + ' <b>' + R.pips(G, 0) + '</b></span><span class="fill"></span><span class="pp p1"><i></i>' + tx('Yol') + ' <b>' + R.pips(G, 1) + '</b></span></div>' : '';   // Limuzin: kum saati yok, yalnız kalan yol
    const gizli = G.rule.kor && cl <= 10, pp = k => (G.rule.pips ? '<span class="pp p' + k + '"><i></i>' + tx('Yol') + ' <b>' + R.pips(G, k) + '</b></span>' : '');
    return '<div class="hud">' + pp(0) + '<span class="fill"></span><span class="kum' + (cl <= 10 ? ' low' : '') + '" role="img" aria-label="' + tx('Kum saati') + ': ' + tx('Kalan tur') + ' ' + (gizli ? '?' : cl) + '">' + jokIcon('kum') + tx('Kalan tur') + ' <b>' + (gizli ? '?' : cl) + '</b></span><span class="fill"></span>' + pp(1) + '</div>';
  }

  // ---------- Tahta ----------
  const colX0 = col => X0 + col * PW + (col >= 6 ? BAR : 0);
  // Tahta geometrisi: kodla çizilen tahtada sabit; görselli tahtada (ör. İznik Sarayı) hane, toplama yeri ve orta çubuk görselin kendi yerlerine oturur.
  // cx: 12 sütunun ortası (soldan sağa), pw: hane genişliği, top/bot: üst ve alt sıranın taban çizgisi, ph: bir sıranın pul uzunluğu,
  // tx/tw: toplama yeri x ve genişliği, tt/tb: üst ve alt toplama yerinin [başı, sonu], os: toplanan pul aralığı, mid: orta çubuğun ortası.
  const GEO0 = { cx: Array.from({ length: 12 }, (_, k) => colX0(k) + PW / 2), pw: PW, top: 12, bot: BOT, ph: PH, tx: TRAYX, tw: 44, tt: [12, 12 + PH], tb: [ROW2, BOT], os: 14, mid: MIDX, kirp: [0, 0, 0, 0] };
  // Görselli tahtada dış çerçevenin ekrandan kırpılan payı (kullanıcı, 22 Kasım 2026: "tahtanın dış çerçevesi çok geniş, %50 daralt").
  // Görsel dosyası değişmez: tahta kutusu çerçevenin yarısı kadar büyütülür ve taşan kenar kesilir (game.css .gb.kirp). 0 yapılırsa eski görünüm döner.
  // v32 (kullanıcı, 24 Kasım 2026: "tahta bozulmuş … Gulbaha tahtalarını al, 24 derece gibi geliştirmeleri dahil et"): görselli tahtalar Gulbaha'daki gibi
  // tam çerçeveyle çizilir, kırpma yok (3B eğimde kesik çerçeve ve pah bozuk görünüyordu). Kırpma kodu duruyor; 0.5 yapılırsa v31 görünümü döner.
  const CERCEVE_KIRP = 0, KIRP_MAX = 0.02;   // eski: yarısı, ama tahtanın eninin/boyunun en çok %2'si
  // Toplama yeri düzeltmesi (22 Kasım 2026): bazı görselli tahtalarda katalogdaki toplama yeri görseldekinden kayık ölçülmüş, toplanan pullar kenara
  // yaslanıyordu. Değer, toplama yerinin görsel pikseliyle (1620 tabanında) yatay kaymasıdır; görsel ölçülerek ve tek tek bakılarak bulundu.
  const TEPSI = { kilim3: -8, hologram3: -13, kuantum3: -13, biyolum3: -12, galaktik3: -12, gotik3: -13, krom3: -10, kahraman3: -10, buyucu3: -17, korsan3: -9, ejderha3: -7, sinema3: -8, siber3: -12, robot3: -9, artdeco3: -9, siyahaltin3: -10 };
  let GEO = GEO0;
  // Tahtayı çevir (v30, Gulbaha v70'ten): sol-sağ aynalama; toplama yeri ve ev tarafı öbür yana geçer, dik ekranda alt-üst. Seçim Kit.settings.ayna.
  // Bütün yerleşim GEO'dan geldiği için (pul, dizi, zar, dokunma, toplama yeri, 3B katman) yalnız GEO aynalanır; görsel ve çizim kendi grubunda ters çevrilir.
  // Ters Tavla'ya özgü düzeltmeler (HANE_DUZ, TEPSI, CERCEVE_KIRP) aynalamadan önce uygulanır, onlar da aynalanır.
  // v33 (kullanıcı, 24 Kasım 2026: "tahtayı çeviri kaldır"): düğme kaldırıldı, tahta hiç aynalanmaz (eski kayıttaki ayna seçimi de yok sayılır).
  // Kod duruyor: AYNA_ACIK true yapılıp aynaBtn() çağrıları geri konursa özellik döner.
  const AYNA_ACIK = false;
  const AYNA = () => AYNA_ACIK && !!(Kit.settings && Kit.settings.ayna);
  function mirGeo(g) { const k = g.kirp || [0, 0, 0, 0]; return Object.assign({}, g, { cx: g.cx.map(x => W - x), tx: W - g.tx - g.tw, mid: W - g.mid, kirp: [k[2], k[1], k[0], k[3]], fl: true }); }
  function geoOf(id) { const g = geoOf0(id); return AYNA() ? mirGeo(g) : g; }
  function geoOf0(id) {
    const st = SETS[id]; if (!st || !st.geo) return GEO0;
    const g = st.geo, k = Math.min(W / g.w, H / g.h), ox = (W - g.w * k) / 2, oy = (H - g.h * k) / 2, X = v => ox + v * k, Y = v => oy + v * k;   // görsel oranı korunur, tahtanın ortasına oturur
    // kirp: [sol, üst, sağ, alt] tahta biriminde. Çerçeve kalınlığı: solda ilk hanenin kenarına, sağda toplama yerinin dışına, üstte ve altta taban çizgisine kadar.
    // Kırpma payı tahtanın ölçüsüyle de sınırlıdır (kullanıcı, 22 Kasım 2026: "siyah beyaz kartal tavlası bozuk, tam ekranda daha da bozuluyor"):
    // kalın ve işlemeli çerçevelerde yarısını kesmek köşe süslerini (kartal, amblem) ortadan ikiye bölüyordu. Bir kenardan en çok KIRP_MAX kadar kesilir.
    const c = CERCEVE_KIRP, kr = (v, boy) => Math.min(Math.max(0, v) * c, boy * KIRP_MAX) * k;
    const kirp = [ox + kr(g.cx[0] - g.pw / 2, g.w), oy + kr(g.top, g.h), ox + kr(g.w - g.tray[1], g.w), oy + kr(g.h - g.bot, g.h)];
    return { img: st.img, nm: st.name, ix: ox, iy: oy, iw: g.w * k, ih: g.h * k, cx: g.cx.map(X), pw: g.pw * k, top: Y(g.top), bot: Y(g.bot), ph: g.ph * k, tx: X(g.tray[0] + (TEPSI[id] || 0)), tw: (g.tray[1] - g.tray[0]) * k, tt: [Y(g.tt[0]), Y(g.tt[1])], tb: [Y(g.tb[0]), Y(g.tb[1])], os: g.os || 12, mid: X(g.mid), kirp: kirp };
  }
  const colX = col => GEO.cx[col] - GEO.pw / 2;
  // Pul dizilişi (v19; kullanıcı, 23 Kasım 2026: "pullar boşluk oldukça yukarı gitsin, boşluk yoksa üst üste ... olabilir"; önce: "arası açık", "üst üste binmiş").
  // Pullar hanede birbirine değerek sırayla dizilir (adım = görünen çap: PUL_DOLGU, 2.5B pul 88/100, görselli pullar 0,879) ve yer oldukça ortaya,
  // gerekirse ortayı geçip karşı yarıya doğru uzar. Sınır aynı sütundaki karşı hane: onun üçgeni hiç örtülmez, üstünde dizi varsa dizisi de.
  // İkisi birden sığmazsa kısa olan tam kalır, uzun olan kalan yere sıkışır (üst üste biner); ikisi de uzunsa sütun ikiye bölünür.
  // Pul boyu bütün tahtalarda aynı (v18'deki küçültme kaldırıldı). Hane dokunma alanı dizinin ucuna kadar uzar (hitKur).
  const PUL_DOLGU = 0.88, PUL_PAY = 6;
  // v22 (kullanıcı: "alt ve üst kenarlara sıfırlanmamış"): ilk pulun görünen kenarı hanenin tabanına (çerçeveye) değer. Eskiden kutu tabandan 4 birim
  // içeride başlıyordu, görünen disk de kutunun %88'i olduğu için arada 7 birim boşluk kalıyordu. BAS eksi: kutunun saydam payı çerçevenin üstüne taşar.
  const BAS = -D * (1 - PUL_DOLGU) / 2;
  const dogal = n => n ? BAS + (n - 1) * D * PUL_DOLGU + D : 0;   // pullar birbirine değince dizinin boyu
  function izin(n, m) {   // n pullu dizinin uzanabileceği boy; m: aynı sütundaki karşı hanenin pul sayısı
    const T = GEO.bot - GEO.top - PUL_PAY, a = dogal(n), b = Math.max(dogal(m), GEO.ph);
    return a + b <= T ? a : b <= T / 2 ? T - b : a <= T / 2 ? a : T / 2;
  }
  const adim = (n, m) => n > 1 ? Math.min(D * PUL_DOLGU, (izin(n, m) - BAS - D) / (n - 1)) : D;
  const uzanim = (n, m) => n ? BAS + (n - 1) * adim(n, m) + D : 0;   // dizinin tabandan ortaya doğru uzandığı yer
  const sayi = g => { let n = 0; for (const P of [0, 1]) { const st = stacks[P] && stacks[P][P ? 23 - g : g]; if (st) n += st.length; } return n; };
  function slot(g, i, n) {
    const top = g < 12, col = top ? 11 - g : g - 12, o = (top ? GV.OLCU.kenarUst : GV.OLCU.kenarAlt) + D / 2 + i * adim(n, sayi(23 - g));   // kenar payı tek kaynakta (GBV.OLCU): pulun görünen yüzü üstte ve altta çerçeveye değer
    return [GEO.cx[col], top ? GEO.top + o : GEO.bot - o];
  }
  function hitKur() {   // her sütun iki haneye bölünür: sınır, iki dizinin (ya da üçgenin) ucunun arasındaki boşluğun ortası
    if (!GEO) return; const Hs = GEO.bot - GEO.top;
    for (let c = 0; c < 12; c++) {
      const gt = 11 - c, gA = c + 12, nt = sayi(gt), nA = sayi(gA), rt = Math.max(uzanim(nt, nA), GEO.ph), rA = Math.max(uzanim(nA, nt), GEO.ph), ht = rt + Math.max(0, Hs - rt - rA) / 2;
      box(el('gbHit' + gt), colX(c), GEO.top, GEO.pw, ht); box(el('gbHit' + gA), colX(c), GEO.top + ht, GEO.pw, Hs - ht);
    }
  }
  // Tahtanın adı (kullanıcı, 21 Kasım 2026: "tahtanın herhangi bir yerine tahtanın ismini de yazabilirsin"): görselli tahtada alt çerçevenin
  // sol yarısında, koyu bir şeridin içinde küçük altın yazı. Dik ekranda tahta döndüğü için yazı da çerçeveyle birlikte döner.
  function tahtaAdi(G) {
    // 17 Aralık 2026: kirp alt kırpma payına görselin üst-alt boşluğunu (iy) da katıyor; görseli alandan geniş tahtada (Limuzin) şerit eksi çıkıp
    // levha 7 birimlik yazıyla oyun alanına kayıyordu. Yalnız gerçek kırpma payı düşülür.
    const nm = String(G.nm || '').replace(/^\s*[✦✎]\s*/, ''); if (!nm) return '';
    // 17 Aralık 2026 (kullanıcı: "tahtanın ismini dikey boşluğa daha küçük yazabiliriz"): yatık tahtada ad, orta çubuğa dik ve küçük yazılır; alt uca yakın durur
    // (zar ortada, kırık pullar ortadan dışa dizilir). Dik ekranda yan çerçevede kalır, o da küçüldü.
    const fh = G.iy + G.ih - G.bot - Math.max(0, G.kirp[3] - G.iy), bw = Math.abs(G.cx[6] - G.cx[5]) - G.pw;
    let fs = DIK ? Math.max(7, Math.min(fh * 0.38, G.pw * 0.27)) : Math.max(7, Math.min(bw * 0.34, 10)), wd = nm.length * fs * 0.56 + fs * 1.2;
    if (!DIK) { const yer = (G.bot - G.top) * 0.42; if (wd > yer) { fs *= yer / wd; wd = yer; } }
    const X = DIK ? (G.cx[0] + G.cx[5]) / 2 : (G.cx[5] + G.cx[6]) / 2, Y = DIK ? G.bot + fh / 2 : G.bot - wd / 2 - fs * 0.6;
    const t = '<rect x="' + (-wd / 2) + '" y="' + (-fs * 0.78) + '" width="' + wd + '" height="' + (fs * 1.56) + '" rx="' + (fs * 0.78) + '" fill="rgba(12,6,4,.62)" stroke="rgba(232,196,110,.55)" stroke-width="' + (fs * 0.07) + '"/>'
      + '<text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-size="' + fs + '" font-weight="700" letter-spacing="' + (fs * 0.06) + '" fill="#f1d58e">' + esc(nm) + '</text>';
    return '<g class="tadi" pointer-events="none" transform="' + (DIK ? 'translate(' + Y + ' ' + X + ') rotate(90)' : 'translate(' + X + ' ' + Y + ') rotate(-90)') + '">' + t + '</g>';
  }
  function boardSVG() {
    if (GEO.img) {   // görsel yüklenene kadar (ya da yüklenemezse) altta çizilmiş yedek tahta görünür; oyun hiç boş tahtada kalmaz
      const G = GEO, w = G.pw * 0.46, tri = (x, y0, y1) => '<path d="M' + (x - w) + ' ' + y0 + 'L' + x + ' ' + y1 + 'L' + (x + w) + ' ' + y0 + 'Z"/>';
      let a = '', b = '';
      G.cx.forEach((x0, i) => { const x = G.fl ? W - x0 : x0; const t1 = tri(x, G.top, G.top + G.ph), t2 = tri(x, G.bot, G.bot - G.ph); if (i % 2) { a += t1; b += t2; } else { b += t1; a += t2; } });   // aynalı grubun içinde: konum aynalamadan önceki
      const yedek = '<rect x="' + G.ix + '" y="' + G.iy + '" width="' + G.iw + '" height="' + G.ih + '" rx="10" fill="#4a2a18"/><rect x="' + (G.ix + G.iw * 0.03) + '" y="' + (G.top - 4) + '" width="' + (G.iw * 0.94) + '" height="' + (G.bot - G.top + 8) + '" fill="#6b4a2e"/><g fill="#e8d2a0">' + a + '</g><g fill="#8a2f22">' + b + '</g>';
      return '<svg class="plate-svg imgb" viewBox="0 0 ' + BW() + ' ' + BH() + '" aria-hidden="true"><g' + (DIK ? ' transform="matrix(0 1 1 0 0 0)"' : '') + '><g' + (G.fl ? ' transform="translate(' + W + ' 0) scale(-1 1)"' : '') + '>' + yedek + '<image href="' + G.img + '" xlink:href="' + G.img + '" x="' + G.ix + '" y="' + G.iy + '" width="' + G.iw + '" height="' + G.ih + '" preserveAspectRatio="none" onerror="this.remove()"/></g></g>' + tahtaAdi(G) + '</svg>';
    }
    const RC = (x, y, w, h) => (DIK ? Depth.rect(y, x, h, w) : Depth.rect(x, y, w, h));
    const rc = (cls, x, y, w, h) => (DIK ? '<rect class="' + cls + '" x="' + y + '" y="' + x + '" width="' + h + '" height="' + w + '"/>' : '<rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>');
    const tri = a => (DIK ? a.map(q => [q[1], q[0]]).reverse() : a);   // çevrilince köşe sırası ters döner; yön aynı kalsın diye geri çevrilir
    const r4 = (x, y, w, h, a) => (DIK ? '<rect x="' + y + '" y="' + x + '" width="' + h + '" height="' + w + '" ' + a + '/>' : '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" ' + a + '/>');
    const fields = [X0, X0 + 6 * PW + BAR];
    // Dokular kodla üretilir: ahşap damarı (çerçeve), keçe (zemin), kadife parıltısı, sedef kakma. Yoğunlukları temanın değişkenleridir.
    const gf = DIK ? '0.3 0.011' : '0.011 0.3';
    const SET = curSet() !== 'lig' ? SETS[curSet()] : null, sc = SET && SET.scene ? SET.scene : '';
    // Desen: satın alınan tahtanın deseni çerçeveye (ve hafifçe zemine) işlenir; usta işi görünümden bağımsızdır.
    let pat = '', patDef = '';
    if (SET && SET.pat) { patDef += GV.pattern(SET.pat, 'gbPat', SET.patc); pat += '<g class="patg" mask="url(#gbFrameM)"><rect class="tx-pat" x="0" y="0" width="' + BW() + '" height="' + BH() + '" fill="url(#gbPat)"/></g>' + fields.map(x => r4(x, 12, 324, H - 24, 'class="tx-patc" fill="url(#gbPat)"')).join(''); }
    let scn = '';
    if (sc === 'saray') {
      patDef += GV.pattern('lale', 'gbPat2', ['#fff1c4', '#e3b64e', '#e3b64e']);
      scn += fields.map(x => r4(x, 12, 324, H - 24, 'fill="url(#gbPat2)" opacity=".2"')).join('') + fields.map(x => r4(x + 3, 15, 318, H - 30, 'fill="none" stroke="#e3b64e" stroke-width="1.6" opacity=".9"')).join('');
    } else if (sc === 'bahce') {
      patDef += GV.pattern('gulgolge', 'gbPat2', ['#e58ea2']) + '<radialGradient id="gbMoon" cx="78%" cy="18%" r="60%"><stop offset="0" stop-color="#dfe8ff" stop-opacity=".38"/><stop offset=".5" stop-color="#9fb0e0" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>';
      scn += fields.map(x => r4(x, 12, 324, H - 24, 'fill="url(#gbPat2)" opacity=".16"')).join('') + '<rect x="0" y="0" width="' + BW() + '" height="' + BH() + '" fill="url(#gbMoon)" pointer-events="none"/>';
    } else if (sc === 'mermer') {
      patDef += '<filter id="gbMarW" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency=".007 .018" numOctaves="4" seed="21"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .36  0 0 0 0 .4  -3.2 0 0 0 1.25"/></filter>'
        + '<filter id="gbMarB" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency=".006 .014" numOctaves="4" seed="8"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -3.4 0 0 0 1.2"/></filter>';
      scn += fields.map(x => r4(x, 12, 324, H - 24, 'filter="url(#gbMarB)" opacity=".36"')).join('') + fields.map(x => r4(x + 2, 14, 320, H - 28, 'fill="none" stroke="#d4ac4c" stroke-width="2.4"')).join('');
      pat += '<g mask="url(#gbFrameM)"><rect x="0" y="0" width="' + BW() + '" height="' + BH() + '" rx="9" filter="url(#gbMarW)" opacity=".75"/></g>';
    }
    let defs = '<defs><filter id="gbWood" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="' + gf + '" numOctaves="3" seed="11"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.4 0 0 0 -1.05"/></filter>'
      + '<filter id="gbWood2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="' + gf + '" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .93  0 0 0 0 .8  2.2 0 0 0 -1.25"/></filter>'
      + '<filter id="gbFelt" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 0 0 0 -.62"/></filter>'
      + '<filter id="gbFelt2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="1" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.5 0 0 0 -.9"/></filter>'
      + '<radialGradient id="gbVel" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>'
      + '<linearGradient id="gbIri" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdf6ff"/><stop offset=".35" stop-color="#cfeee9"/><stop offset=".65" stop-color="#f5d7e6"/><stop offset="1" stop-color="#e6f0ff"/></linearGradient>'
      + '<pattern id="gbPearl" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M11 6.2 15.8 11 11 15.8 6.2 11Z" fill="url(#gbIri)"/><circle cx="0" cy="0" r="1.4" fill="url(#gbIri)" opacity=".7"/><circle cx="22" cy="0" r="1.4" fill="url(#gbIri)" opacity=".7"/><circle cx="0" cy="22" r="1.4" fill="url(#gbIri)" opacity=".7"/><circle cx="22" cy="22" r="1.4" fill="url(#gbIri)" opacity=".7"/></pattern>'
      + patDef + '<mask id="gbFrameM"><rect x="0" y="0" width="' + BW() + '" height="' + BH() + '" rx="9" fill="#fff"/>' + fields.map(x => r4(x, 12, 324, H - 24, 'fill="#000"')).join('') + r4(TRAYX, 12, 44, 232, 'fill="#000"') + r4(TRAYX, ROW2, 44, 232, 'fill="#000"') + '</mask></defs>';
    let tex = '';
    for (const x of fields) tex += r4(x, 12, 324, H - 24, 'class="tx-felt" filter="url(#gbFelt)"') + r4(x, 12, 324, H - 24, 'class="tx-felt2" filter="url(#gbFelt2)"') + r4(x, 12, 324, H - 24, 'class="tx-velvet" fill="url(#gbVel)"');
    const over = '<g class="texf" mask="url(#gbFrameM)" pointer-events="none"><rect class="tx-wood" x="0" y="0" width="' + BW() + '" height="' + BH() + '" rx="9" filter="url(#gbWood)"/><rect class="tx-wood2" x="0" y="0" width="' + BW() + '" height="' + BH() + '" rx="9" filter="url(#gbWood2)"/><rect class="tx-pearl" x="0" y="0" width="' + BW() + '" height="' + BH() + '" rx="9" fill="url(#gbPearl)"/></g>';
    let c = '';
    for (const x of fields) c += rc('f-field', x, 12, 324, H - 24);
    for (const y of [12, ROW2]) c += rc('f-recess', TRAYX, y, 44, 232);
    const base = Depth.piece(RC(0, 0, W, H), { unit: 260, depth: 0.08, round: 0.035, inset: 1, soft: 0.3, content: c });
    const PT = { unit: 54, depth: 0.13, round: 0.05, inset: 1, soft: 0.6 }, pts = [];
    const PTa = SET && SET.mat ? Object.assign({}, PT, { material: SET.mat[0] }) : PT, PTb = SET && SET.mat ? Object.assign({}, PT, { material: SET.mat[1] }) : PT;
    for (let k = 0; k < 12; k++) {
      const x = (GEO.fl ? W - GEO.cx[k] : GEO.cx[k]) - GEO.pw / 2;   // aynalı grubun içinde çizilir
      pts.push({ parts: Depth.piece(tri([[x + 3, 12], [x + 51, 12], [x + 27, 218]]), k % 2 ? PTb : PTa), cls: k % 2 ? 'pt-b' : 'pt-a' });
      pts.push({ parts: Depth.piece(tri([[x + 3, BOT], [x + 27, BOT - 206], [x + 51, BOT]]), k % 2 ? PTa : PTb), cls: k % 2 ? 'pt-a' : 'pt-b' });
    }
    const RL = { unit: 90, depth: 0.11, round: 0.05, inset: 1, soft: 0.5, material: 'ahsap' };
    const rails = [RC(1, 1, W - 2, 11), RC(1, H - 12, W - 2, 11), RC(1, 12, 11, H - 24), RC(X0 + 324, 12, BAR, H - 24), RC(TRAYX - 8, 12, 8, H - 24), RC(TRAYX + 44, 12, 11, H - 24), RC(TRAYX, 244, 44, ROW2 - 244)]
      .map(P => ({ parts: Depth.piece(P, RL), cls: 'brd' }));
    const mir = GEO.fl ? (DIK ? 'translate(0 ' + BH() + ') scale(1 -1)' : 'translate(' + BW() + ' 0) scale(-1 1)') : '';
    return '<svg class="plate-svg" viewBox="0 0 ' + BW() + ' ' + BH() + '" aria-hidden="true">' + defs + '<g' + (mir ? ' transform="' + mir + '"' : '') + '>' + Depth.markup(base, 'brd') + '<g class="tex">' + tex + '</g>' + scn + '<g class="pts">' + Depth.layers(pts) + '</g>' + Depth.layers(rails) + over + pat + '</g>' + ozYazi(SET) + '</svg>';
  }
  // Tahtanın sabit parçalarını o anki yöne göre yerleştirir: zemin, hane ve toplama dokunma alanları, zar, düğmeler, isimler.
  function layout() {
    GEO = geoOf(curSet()); gb.classList.toggle('imgb', !!GEO.img);
    { const K = GEO.kirp, q = DIK ? [K[1] / H, K[0] / W, K[3] / H, K[2] / W] : [K[0] / W, K[1] / H, K[2] / W, K[3] / H];   // dik tahtada x ile y yer değiştirir: görselin üstü solda, altı sağda kalır
      ['--cl', '--ct', '--cr', '--cb'].forEach((n, i) => gb.style.setProperty(n, q[i].toFixed(4))); gb.classList.toggle('kirp', K.some(v => v > 0.01)); }
    el('gbSvg').innerHTML = boardSVG();
    ui.zarK = '';
    for (const id of ['gbDice', 'gbBoom', 'gbRoll']) at(el(id), GEO.mid, H / 2);
    for (const id of ['gbTurn', 'gbDone']) { if (DIK) at(el(id), GEO.mid + 54, H / 2); else at(el(id), GEO.mid + 66, H / 2); }
    const n1 = el('gbName1'), n0 = el('gbName0');
    for (const e of [n0, n1]) { e.style.left = e.style.right = e.style.top = e.style.bottom = ''; e.style.removeProperty('--vn-fs'); }
    const nU = GEO.img ? GEO.kirp[1] + 7 : 24, nA = GEO.img ? GEO.kirp[3] + 7 : 24;   // isimler kırpılan çerçevenin hemen içinde başlar
    if (DIK) { n1.style.top = n0.style.top = pct(GEO.mid, W); n1.style.left = pct(nU, H); n0.style.right = pct(nA, H); }
    else if (GEO.img) {   // 17 Aralık 2026 (kullanıcı: "tahtanın ortasındaki yazılar kaymış. o yazıları oyuncuların önündeki yatay boşluklara alalım"): yatık görselli tahtada
      // adlar artık orta çubukta dik değil: her oyuncunun önündeki yatay çerçevenin ortasında, yatay yazılır (game.css .gb.imgb:not(.dik) .vname). Yazı boyu çerçevenin kalınlığına göre.
      const u0 = GEO.iy, a0 = GEO.iy + GEO.ih, fU = GEO.top - u0, fA = a0 - GEO.bot, yb = f => (Math.max(8, Math.min(15, (f - 6) * 0.75)) / W * 100).toFixed(2);   // yazı boyu, tahta eninin yüzdesi (--vn-fs)
      n1.style.left = n0.style.left = pct(GEO.mid, W); n1.style.top = pct(u0 + fU / 2, H); n0.style.top = pct(GEO.bot + fA / 2, H); n1.style.setProperty('--vn-fs', yb(fU)); n0.style.setProperty('--vn-fs', yb(fA));
    } else { n1.style.left = n0.style.left = pct(GEO.mid, W); n1.style.top = pct(nU, H); n0.style.bottom = pct(nA, H); }   // kodla çizilen tahtanın çerçevesi ince: adlar orta çubuğun uçlarında, dik
    hitKur();
    for (const P of [0, 1]) { const r = P === 0 ? GEO.tb : GEO.tt; box(el('gbTray' + P), GEO.tx, r[0], GEO.tw, r[1] - r[0]); }
  }
  // Sahneye hangi yön daha büyük sığıyorsa o seçilir; ekran dönünce ya da pencere boyu değişince yeniden kurulur.
  // v23 (kullanıcı, 23 Kasım 2026, ekran görüntüsü: tahta yok, yalnız pullar ve zemin): oyun açılırken oyun alanı gizli ya da henüz boyutsuzsa
  // (40 pikselden küçük) ilk fit(true) erken dönüyordu; sonraki fit() çağrıları yön değişmedi diye çizmiyordu. Tahta hiç çizilmemiş, GEO varsayılanda,
  // adlar yerinde değil kalıyordu. Artık tahta çizilmemişse ilk uygun boyutta çizilir.
  function fit(force) {
    const st = $('#stage'); if (!st || !gb) return;
    const jt = $('#extra .joktray'), jn = $('#extra .jokn'), w = st.clientWidth, h = st.clientHeight - (parseFloat(getComputedStyle(gb).getPropertyValue('--gbm')) || 22) + (jt ? jt.offsetHeight + 4 : 0) + (jn ? jn.offsetHeight + 16 : 0); if (w < 40 || h < 40) return;   // joker tepsisi açılınca tahta yön değiştirmesin diye tepsinin yüksekliği geri eklenir
    const K = geoOf(curSet()).kirp, vw = W - K[0] - K[2], vh = H - K[1] - K[3];   // çerçevesi kırpılmış tahtanın görünen ölçüsü
    const yatik = Math.min(w / vw, h / vh), dik = Math.min(w / vh, h / vw), zy = Kit.yon && Kit.yon.zorla(), d = zy ? zy === 'dik' : dik > yatik * (window.innerHeight > window.innerWidth ? 1.03 : 1.12);   // zy: oyuncunun seçtiği yön (Profil / Yeni oyun)   // yatık ekranda bilinen yatık tahta, dik olan belirgin biçimde büyük değilse korunur
    if (d === DIK && !force && el('gbSvg').firstChild) return;   // v23: tahta hiç çizilmediyse (açılışta alan 40 pikselden küçüktü) şimdi çiz
    DIK = d; gb.classList.toggle('dik', d); layout();
    egimBoya();
    if (S && S.G) S.render();
  }
  function rebuildStacks(G) {
    stacks = [[], []]; offs = [[], []];
    for (const P of [0, 1]) { let id = 0; for (let p = 0; p < 24; p++) { const a = []; for (let k = 0; k < G.pts[P][p]; k++) a.push(id++); stacks[P].push(a); } for (let k = 0; k < G.off[P]; k++) offs[P].push(id++);
      stacks[P][24] = []; const br = []; for (let k = 0; k < (G.bar ? G.bar[P] : 0); k++) br.push(id++); stacks[P][R.BAR] = br; }   // kırık pullar: stacks[P][25]
  }
  // Pencere ya da geçiş sahnesi açıkken bekler; oyun değiştiyse (Kit.gen) vazgeçer.
  function soon(fn, ms, slot) {
    const gen = Kit.gen, run = () => { if (gen !== Kit.gen) return; if (Kit.paused()) { ui[slot] = setTimeout(run, 350); return; } fn(); };
    clearTimeout(ui[slot]); ui[slot] = setTimeout(run, ms);
  }

  // ---------- Efektler ----------
  // Çift gelince (ve maç kazanılınca): çarpma sesi, ortada darbe halkası, zarlar masaya vurur, tahta sarsılır.
  function bang(big) {
    if (!big) Kit.sfx('thud'); Kit.buzz('big');
    if (Kit.calm() || !gb) return;
    for (const a of [['gbBoom', 'go', 650], ['gbDice', 'slam', 460], ['gb', big ? 'quake' : 'bump', big ? 560 : 380]]) {
      const e = el(a[0]); e.classList.remove(a[1]); void e.offsetWidth; e.classList.add(a[1]); setTimeout(() => e.classList.remove(a[1]), a[2]);
    }
  }
  function petals(colors) {
    const cv = el('gbFx'), r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), k = r.width / 700, c = cv.getContext('2d');
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ps = [], gen = Kit.gen, t0 = performance.now(); let last = t0;
    for (let i = 0; i < 90; i++) { const a = Math.random() * Math.PI * 2, v = (4 + Math.random() * 10) * k; ps.push({ x: r.width / 2, y: r.height * 0.44, vx: Math.cos(a) * v * 1.5, vy: Math.sin(a) * v - 4 * k, s: (5 + Math.random() * 7) * k, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, col: colors[i % colors.length] }); }
    const frame = now => {
      c.clearRect(0, 0, r.width, r.height); if (gen !== Kit.gen) return;
      const dt = Math.min(40, now - last) / 16.7, age = (now - t0) / 2600, al = age > 0.65 ? Math.max(0, 1 - (age - 0.65) / 0.35) : 1; last = now;
      if (al <= 0) return;
      for (const p of ps) { p.vy += 0.2 * k * dt; p.vx *= 0.986; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; c.save(); c.globalAlpha = al; c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; c.beginPath(); c.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 6.283); c.fill(); c.restore(); }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  // Yan yana en az üç kapı kurulunca ya da duvar uzayınca o haneler kısa bir ışıltıyla parlar.
  ui.wall = [0, 0];
  function wall(G, P, t) {
    const own = p => p >= 0 && p < 24 && G.pts[P][p] > 0;
    let a = t, b = t; while (own(a - 1) && a - 1 > 0) a--; while (own(b + 1)) b++;
    const n = b - a + 1; if (n < 3 || n <= ui.wall[P]) { ui.wall[P] = Math.max(ui.wall[P] > n ? ui.wall[P] : 0, 0); return; }
    ui.wall[P] = n;
    if (P === 0 && G.players[0].type === 'human' && n >= 4 && (ui.kapiG !== G.game || Math.random() < 0.3)) { ui.kapiG = G.game; anlat('kapi'); }
    if (sceneOf() === 'bahce' || sceneOf() === 'saray') setTimeout(() => { for (let p = a; p <= b; p++) { const st = stacks[P][p]; if (!st || !st.length) continue; const q = slot(gOf(P, p), st.length - 1, st.length); sceneFx(sceneOf() === 'bahce' ? 'gul' : 'kivilcim', q[0], q[1], (p - a) * 70); } }, 330);
    setTimeout(() => { for (let p = a; p <= b; p++) { const h = el('gbHit' + gOf(P, p)); h.classList.remove('glow'); void h.offsetWidth; h.style.animationDelay = ((p - a) * 55) + 'ms'; h.classList.add('glow'); setTimeout(() => h.classList.remove('glow'), 1300); } Kit.sfx('chime'); }, 330);
    if (n >= 5) setTimeout(() => S.say(tx('{0} kapı yan yana!', n)), 360);
    if (P === 1 && G.mode === 'ai' && G.players[0].type === 'human' && n >= 5 && Math.random() < 0.6) anlat('rakip_kapi');
  }
  const nudge = e => { e.classList.add('bad'); setTimeout(() => e.classList.remove('bad'), 320); };
  // Oyun sonu puanı: e = { pts, base (1, mars 2), tm: mars mı, cap: kum saatiyle mi bitti, yol: iki tarafın kalan yolu, w: kazanan }
  const ptsText = e => (e && e.tm ? tx('Mars · 2 puan') : tx('1 puan'));
  // v39: oyun sonunda kazananın aldığı puan (yazı ve ses). Sen: yapay zekaya karşı insan kazandıysa.
  const puanSen = (G, e) => G.players[e.w].type === 'human' && G.mode !== 'local';
  const puanYazi = (G, e) => (puanSen(G, e) ? tx('Bu oyunu kazandın') : G.players[e.w].name) + ' · ' + tx('Puan: +{0}', e.pts || 1) + (e.tm ? ' · ' + tx('mars') : '');
  const puanSozu = (G, e) => (puanSen(G, e) ? tx('Bu oyunu kazandın. {0} puan aldın.', e.pts || 1) : tx('{0} kazandı. {1} puan aldı.', G.players[e.w].name, e.pts || 1)) + (e.tm ? ' ' + tx('Mars!') : '');
  function puanSesi(G, e, gecik) {   // puan başına bir jeton sesi, sonra söz (Ses açıkken; anlatıcı kapalı olsa da)
    if (!Kit.settings.sound) return; const n = e.pts || 1;
    for (let i = 0; i < Math.min(3, n); i++) setTimeout(() => Kit.sfx('take'), 650 + i * 170);
    applyVoice(); setTimeout(() => Kit.speak(puanSozu(G, e) + (G.done && G.winner != null ? ' ' + tx('Maç {0} – {1} bitti.', G.players[0].score, G.players[1].score) : ''), 'now', true), gecik || 1100);
  }
  // Oyunun neden bittiği: kum saati (yollarla) ya da pullarını bitiren oyuncu.
  function whyText(G, e) {
    const W = G.players[e.w];
    return W.type === 'human' && G.mode !== 'local' ? tx('Pullarını ilk sen topladın') : tx('{0} pullarını ilk topladı', W.name);
  }

  // ---------- Adımlar ----------
  const snap = G => ({ g: JSON.stringify(G), s: JSON.stringify(stacks), o: JSON.stringify(offs) });
  // Adımı kurallara işler, pulları ve efektleri günceller.
  function apply(G, m) {
    const P = G.turn, r0 = G.rolls, info = R.play(G, m); if (!info) return null;
    tkyKaydet(G, m, info, r0);
    if (m.f >= 0) {
      if (info.hit) {   // kırılan pul orta çubuğa gider
        if (G.mode === 'ai' && G.ders == null && Math.random() < 0.6) { const ev = G.players[P].type === 'human' ? 'kirdin' : 'kirildin'; setTimeout(() => anlat(ev), 500); }
        else if (G.mode === 'local' && Kit.settings.voice && Kit.settings.sound && LANG === 'tr' && agzNow() !== 'yok' && Math.random() < 0.6) setTimeout(() => agzSoyle(agzNow(), 'kirdi', P), 500);   // iki kişilik oyunda kıran takılır
        const hid = stacks[1 - P][23 - m.t].pop();
        if (hid != null) { stacks[1 - P][R.BAR].push(hid); const he = els[1 - P][hid]; he.classList.add('moving'); setTimeout(() => he.classList.remove('moving'), 330); setTimeout(() => { Kit.sfx('thud'); Kit.buzz('tap'); }, 280); }
      }
      const id = stacks[P][m.f].pop(); (m.t === 24 ? offs[P] : stacks[P][m.t]).push(id);
      const e = els[P][id]; e.classList.add('moving'); setTimeout(() => e.classList.remove('moving'), 330);
      setTimeout(() => { e.classList.remove('land'); void e.offsetWidth; e.classList.add('land'); Kit.sfx(m.t === 24 ? 'tik' : 'tak');
        if (m.t < 24 && sceneOf() === 'mermer') { const st = stacks[P][m.t], q = slot(gOf(P, m.t), st.length - 1, st.length); sceneFx('halka', q[0], q[1]); } }, 300);
    }
    if (m.f < 0 || info.win != null) ui.undo = [];
    ui.sel = null; ui.hint = null;
    if (info.next) { rebuildStacks(G); ui.wall = [0, 0]; }
    if (info.roll && G.mode === 'ai' && G.dice) {   // zar istatistiği ve çift görevi
      const D = G.dice, hum = G.players[info.seat].type === 'human'; Kit.ek.zar(hum, D.kind === 'd' ? D.start : D.a, D.kind === 'd' ? D.start : D.b);
      if (hum && info.dbl && G.k) Kit.ek.olay('cift', 1);
    }
    if (info.roll) {   // zar kısa bir süre döner, sonra durur; çiftse masaya vurur
      const dbl = info.dbl, gen = Kit.gen; let n = 0;
      ui.spin = [1, 1]; Kit.sfx('dice'); const dz = el('gbDice'); dz.classList.remove('tumble', 'from0', 'from1'); void dz.offsetWidth; dz.classList.add('tumble', 'from' + G.roller);
      const tick = () => { if (gen !== Kit.gen) return; if (n++ < 6) { ui.spin = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]; paintDice(G); setTimeout(tick, 65); } else { ui.spin = null; ui.otur = true; el('gbDice').classList.remove('tumble'); zarSoz(G, dbl); if (dbl) { ciftSoz(G); bang(false); if (G.roller === 0 && G.players[0].type === 'human') anlat('cift'); } if (S) S.render(); } };
      tick();
    }
    react(G, info);
    return info;
  }
  function showYardim(G, msg) {
    const lig = ligOf(G), cur = G.yardim, opt = (id, ad, d) => {
      const Y = YARDIM[id], have = cur === id || (cur === 'tam' && id === 'hafif'), cost = cur === 'hafif' && id === 'tam' ? Y.inci - YARDIM.hafif.inci : Y.inci;
      return '<div class="it"><i class="prev yprev ' + id + '" aria-hidden="true"></i><div class="tx"><b>' + ad + '</b><small>' + d + '</small></div>'
        + (have ? '<button class="btn sm" type="button" disabled>' + tx('Açık') + '</button>' : '<button class="btn sm pri" data-act="yardim-al" data-val="' + id + '" type="button">' + tx('Aç') + '<span class="cost"><i class="inci"></i> ' + Kit.eco.ip(cost) + '</span></button>') + '</div>';
    };
    Kit.openDlg('<h2 id="dlgT">' + tx('Yapay zeka yardımı') + '</h2>' + (msg ? '<p class="warn">' + msg + '</p>' : '') + '<p>' + tx('Bu maç boyunca geçerli.') + '</p><div class="shop">'
      + opt('hafif', tx('Yardım'), tx('Pula dokununca gidebileceği haneler gösterilir, kalan hamlelerin hatırlatılır; oynayabileceğin hamle varken turu bitirmeden önce uyarılırsın.'))
      + (YARDIM.tam.lig.indexOf(lig) >= 0 ? opt('tam', tx('Tam yardım'), tx('Yardımın hepsi; ayrıca pul seçmeden oynanabilir bütün pullar ve gidebilecekleri haneler sürekli görünür.')) : '')
      + '</div><p class="note warnbox">' + tx('Yardımla kazanırsan ödül, yıldız ve seviye ilerlemesi verilmez, giriş ücreti geri ödenmez. Galibiyet istatistiğine "yardımlı galibiyet" olarak yazılır.') + '</p>'
      + '<div class="foot"><button class="btn pri" data-act="kapat" type="button" data-focus>' + tx('Kapat') + '</button></div>', 'yardim');
  }
  Kit.on('yardim-al', b => {
    const G = S.G, id = b.dataset.val, Y = YARDIM[id]; if (!G || !leveled(G) || !Y || Y.lig.indexOf(ligOf(G)) < 0 || G.yardim === id) return;
    const cost = G.yardim === 'hafif' && id === 'tam' ? Y.inci - YARDIM.hafif.inci : Y.inci;
    if (!Kit.eco.spend(cost)) { showYardim(G, tx('Bunun için {0} <i class="inci"></i> gerekiyor, sende {1} var.', Kit.eco.ip(cost), Kit.eco.p.inci)); return; }
    G.yardim = id; Kit.sfx('take'); Kit.closeDlg(); S.render(); Kit.toast(id === 'tam' ? tx('Tam yardım bu maç için açık.') : tx('Yardım bu maç için açık.'), 2600);
  });
  // Kalan zar rakibe geçince tahtanın üstünde açık yazı (kullanıcı, 20 Kasım 2026: "Kalan 2 hamleni rakip oynuyor" gibi açık bir yazı)
  let passT = 0;
  function passShow(text) { const e = el('gbPass'); if (!e) return; e.textContent = text; e.hidden = false; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); clearTimeout(passT); passT = setTimeout(passHide, 7000); }
  function passHide() { const e = el('gbPass'); if (e) e.hidden = true; clearTimeout(passT); }
  const passText = (G, from, n) => {
    const to = 1 - from, ai = G.players[to].type === 'ai', meAi = G.players[from].type === 'ai';
    if (ai) return n === 1 ? tx('Kalan 1 hamleni rakip oynuyor') : tx('Kalan {0} hamleni rakip oynuyor', n);
    if (meAi) return n === 1 ? tx('Rakibin kalan 1 hamlesi sende') : tx('Rakibin kalan {0} hamlesi sende', n);
    return tx('{0} için kalan {1} hamleyi {2} oynuyor', G.players[from].name, n, G.players[to].name);
  };
  // İnsan oyuncunun adımı (dokunuş, düğme ya da kendiliğinden atılan adım).
  function step(G, m, tapped) {
    if (G.mode === 'online' && (m.f === -1 || m.f === -3)) {   // çevrimiçi maçta zarı ve yeni oyunun açılış zarını sunucu atar; sonuç 'state' ile gelir (GAME.netMove)
      if (ui.netBek !== G.ply) { ui.netBek = G.ply; Kit.net.send({ t: 'move', m: { f: m.f, t: m.t } }); }
      return;
    }
    if (tkBekle(G)) { if (!Kit.dlg.kind) showTeklif(G); return; }   // teklif penceresi yanıtsız kapatıldıysa yeniden açılır
    if (G.ders != null && m.f >= 0) { const d = DERS[G.ders]; if (d.ok && !d.ok(m)) { ui.sel = null; Kit.sfx('bad'); S.say('', d.yanlis); S.render(); return; } }
    if (tapped && m.f >= 0 && G.mode !== 'online') { const s = snap(G); ui.undoNext = s; }
    const me = G.turn, info = apply(G, m); if (!info) return;
    if (ui.undoNext) { if (m.f >= 0 && info.win == null) ui.undo.push(ui.undoNext); ui.undoNext = null; }
    if (m.f >= 0) { Kit.sfx(m.t === 24 ? 'take' : 'place'); Kit.buzz('tap'); }
    let note = '';
    if (info.pass === 'handoff') { note = info.left ? tx('Kalan hamleleri rakip oynayacak.') : ''; if (info.left) { passShow(passText(G, me, info.left)); if (G.mode === 'ai' && Math.random() < 0.5) setTimeout(() => anlat('pas'), 900); } }
    else if (info.pass === 'turn' && G.players[me].type !== 'ai') passHide();
    else if (m.f === -2 && info.left && G.rule.pass === 0) note = tx('Oynanamayan zar yandı.');
    if (info.hit && m.f >= 0 && G.ders == null) note = tx('Rakibin bir pulunu kırdın: yolu uzadı.');
    if (info.joker === 're') note = tx('Zarları yeniden attın.');
    else if (info.joker === 'pas') note = tx('Pas geçtin: zarların yandı, yolun kısalmadı.');
    else if (info.joker === 'kum') note = tx('Kum saatine {0} tur eklendi.', info.add);
    if (info.win != null) note = '';
    S.say(note); S.moved();
    if (G.ders != null) {   // ders tamamlandıysa önce (varsa) rakibin yanıtı tahtada gösterilir, sonra sonuç penceresi açılır
      const d = DERS[G.ders];
      if ((m.f >= 0 || m.f <= -7) && d.bitti(G)) { const gen = Kit.gen; if (d.sonra) setTimeout(() => { if (gen === Kit.gen && S.G === G) { d.sonra(G); S.render(); } }, 700); setTimeout(() => { if (gen === Kit.gen) lessonDone(G); }, d.sonra ? 2100 : 650); }
      return;
    }
    if (info.win != null && !G.done) gameEnd(G);
  }
  // Maç içinde bir oyun bitti: kazanan söylenir, tebrik edilir, tahta temizlenip sıradaki oyun başlar.
  function gameEnd(G, quiet) {
    const b = G.between, human = G.players[b.w].type === 'human', ai = G.mode !== 'local';
    el('gbEndEyebrow').textContent = whyText(G, b);
    el('gbEndBig').textContent = human ? (ai ? tx('Tebrikler!') : tx('Tebrikler, {0}!', G.players[b.w].name)) : tx('{0} kazandı', G.players[b.w].name);
    // v39 (kullanıcı, 24 Kasım 2026: "oyun bitince kazananın kaç puan aldığını da söyle, hatta ses bile koyabilirsin"): kazananın aldığı puan
    // yazıyla ve sesle söylenir; puan kadar jeton sesi çalar. Ses açıkken anlatıcı kapalı olsa da söylenir (Ses kapalıyken susar).
    const n = b.pts || 1, puanSoz = puanSozu(G, b);
    el('gbEndSub').textContent = puanYazi(G, b);
    el('gbEndTally').textContent = G.players[0].name + ' ' + G.players[0].score + ' – ' + G.players[1].score + ' ' + G.players[1].name + ' · ' + tx('hedef {0} puan', G.target);
    const ov = el('gbEnd'), kind = b.tm ? 'mars' : '';
    el('gbEndStamp').textContent = kind === 'kapili' ? tx('KAPILI MARS!') : kind === 'mars' ? tx('MARS!') : ''; el('gbEndStamp').hidden = !kind;
    if (!quiet) {
      if (Kit.olc && G.ders == null && G.mode === 'ai') Kit.olc('oyun_bitti', { k: G.k || 0, kazanan: b.w === 0 ? 'sen' : 'rakip', neden: b.cap ? 'kum' : 'toplama', puan: b.pts || 1, tur: G.turn || 0 });   // v52: kum saati mi toplama mı
      const anlatici = Kit.settings.voice && !R.over(G) && G.mode !== 'local';
      if (anlatici) { for (let i = 0; i < Math.min(3, n); i++) setTimeout(() => Kit.sfx('take'), 650 + i * 170); ui.talkAt = 0; anlat(b.w === 0 ? (kind || 'oyun_kazan') : (b.pts >= 2 ? 'rakip_mars' : 'oyun_kaybet'), 'win', null, puanSoz + ' ' + skorSozu(G)); }
      else if (G.mode === 'local' && Kit.settings.voice && Kit.settings.sound && agzNow() !== 'yok' && LANG === 'tr') { setTimeout(() => agzSoyle(agzNow(), b.pts >= 2 ? 'mars' : 'kazandi', b.w), 300); puanSesi(G, b, 3800); }   // iki kişilik oyunda kazanan laf atar
      else puanSesi(G, b);
    }
    ov.dataset.kind = kind; ov.hidden = false; ov.classList.remove('pop'); void ov.offsetWidth; ov.classList.add('pop');
    if (quiet) return;
    if (kind) setTimeout(() => { if (!ov.hidden) { Kit.sfx('thud'); if (kind === 'kapili') bang(true); } }, 520);
    if (human) { Kit.sfx('win'); Kit.sfx('applause'); Kit.buzz('big'); if (!Kit.calm()) { petals(['#fbf4e6', '#f2b749', '#cf7f8e']); if (kind === 'kapili') setTimeout(() => petals(['#f2b749', '#ffe9a8', '#fbf4e6']), 700); } } else Kit.sfx('lose');
  }

  // Tek pulla birden çok zar: pulun, zarları art arda oynayarak varabildiği haneye dokunulunca adımlar sırayla oynanır (her adım kurala uygun bir hamledir).
  function zincir(G, f, t) {
    const yol = R.combo(G, f)[t]; if (!yol) return false;
    for (const m of yol) { if (S.G !== G || G.between || !S.myTurn() || !R.options(G).some(o => o.from === m.f && o.to === m.t)) break; step(G, m, true); }
    return true;
  }
  // Oynanmayan dokunuşun nedeni: oyuncu "müsait" gördüğü hamlenin neden olmadığını durum satırında okur. sel: seçili pulun hanesi (yoksa null),
  // p: dokunulan hane (toplama yeri için 24). Kural gereği olan her ret burada bir cümleyle açıklanır; yön sözcüğü kullanılmaz (dik tahta ters döner).
  function neden(G, sel, p) {
    const P = G.turn, D = G.dice, opts = R.options(G); if (!opts.length) return '';   // oynanacak hamle yoksa durum satırı zaten söyler
    const mine = p < 24 && G.pts[P][p] > 0; let w, pul = false;
    if (sel === R.BAR) { w = R.why(G, R.BAR, p); if (!w || (w.c !== 'kapi' && w.c !== 'bes')) w = { c: 'bar' }; }
    else if (sel !== null && sel !== p) { w = R.why(G, sel, p); if (w && mine && (w.c === 'uzak' || w.c === 'yon' || w.c === 'ara')) { w = R.why(G, p, null); pul = true; } }
    else if (mine) { w = R.why(G, p, null); pul = true; }
    else if (p === 24) return opts.some(m => m.to === 24) ? tx('Önce toplayacağın pula dokun.') : R.allHome(G, P) ? tx('Bu zarlarla toplanacak pul yok.') : tx('Pul toplamak için bütün pulların iç bölümde olmalı.');
    else return tx('Önce oynayacağın pula dokun.');
    if (!w) return '';
    const ve = a => a.join(tx(' ve ')), one = {   // aynı nedenli zarlar tek cümlede toplanır
      kapi: a => (a.length > 1 ? tx('{0} ile varacağı hanelerde rakibin kapısı var.', ve(a)) : tx('{0} ile varacağı hanede rakibin kapısı var.', a[0])),
      bes: a => (a.length > 1 ? tx('{0} ile varacağı hanelerde beşer pulun var; beşlik sınırı altıncıyı almaz.', ve(a)) : tx('{0} ile varacağı hanede beş pulun var; beşlik sınırı altıncıyı almaz.', a[0])),
      ev: () => tx('Pul toplamak için bütün pulların iç bölümde olmalı.'), geri: () => tx('Zar büyük gelince yalnız en gerideki pul toplanır.') };
    switch (w.c) {
      case 'bar': return tx('Önce kırık pulun girmeli: gireceği haneye dokun.');
      case 'yok': return tx('Önce oynayacağın pula dokun.');
      case 'kilit': return tx('Bu pul bu tur oynamaz: az önce o hanede kırma yaptın (vur-kaç yasağı).');
      case 'yon': return tx('Pullar geri gitmez, yalnız ileri yürür.');
      case 'uzak': return p === 24 ? tx('Bu pulu toplamaya zarın yetmiyor: {0} adım gerek, kalan zarın {1}.', w.n, remText(D)) : tx('O hane {0} adım ötede; kalan zarın {1}.', w.n, remText(D));
      case 'ara': return tx('O haneye zarlar art arda oynanarak varılır; ama aradaki durak kapalı.');
      case 'zorunlu': return tx('Bu hamle öteki zarı oynanamaz bırakıyor. Kural: oynanabilen bütün zarlar oynanır; başka bir hamleyle başla.');
      case 'buyuk': return tx('Zarlardan yalnız biri oynanabiliyor; kural gereği büyük olan ({0}) oynanır.', w.d);
    }
    const grup = {}, sira = []; (w.list || [w]).forEach(x => { if (!one[x.c]) return; if (!grup[x.c]) { grup[x.c] = []; sira.push(x.c); } grup[x.c].push(x.d); });
    const out = sira.map(c => one[c](grup[c]));
    return (pul && out.length ? tx('Bu pul oynayamıyor.') + ' ' : '') + out.join(' ');
  }
  function tap(g) {
    const G = S.G; if (!G || !S.myTurn() || ui.spin || !G.dice || G.between) return;
    const P = G.turn, p = gOf(P, g), opts = R.options(G), ders = G.ders != null;
    if (!ders && S.warn) S.warn = '';
    if (G.bar[P] > 0 && opts.length) ui.sel = R.BAR;
    if (ui.sel !== null) {
      if (opts.some(m => m.from === ui.sel && m.to === p)) { step(G, { f: ui.sel, t: p }, true); return; }
      if (!ders && zincir(G, ui.sel, p)) return;   // iki zarın toplamı kadar ötedeki haneye tek dokunuş
    }
    const to = {}; opts.forEach(m => { if (m.from === p) to[m.to] = 1; });
    const list = Object.keys(to).map(Number);
    if (!list.length) {
      const soz = ders ? '' : neden(G, ui.sel, p);
      ui.sel = null; if (soz) S.say('', soz); S.render();
      const st = stacks[P][p]; if (st && st.length) nudge(els[P][st[st.length - 1]]);
      if (soz || (st && st.length)) Kit.sfx('bad');
      return;
    }
    // Usta ligde pul hiçbir zaman kendiliğinden gitmez (kullanıcı, 21 Kasım 2026: "usta her şeyi kendi yapmalı"): pulu seçer, gideceği haneye kendisi dokunur.
    if (list.length === 1 && !(G.k && ligOf(G) === 4 && G.ders == null)) { step(G, { f: p, t: list[0] }, true); return; }
    ui.sel = ui.sel === p ? null : p; Kit.sfx('take'); S.render();
  }
  function tapTray(P) {
    const G = S.G; if (!G || !S.myTurn() || ui.spin || P !== G.turn || !G.dice || G.between) return;
    const ders = G.ders != null; if (!ders && S.warn) S.warn = '';
    if (ui.sel !== null) {
      if (R.options(G).some(m => m.from === ui.sel && m.to === 24)) { step(G, { f: ui.sel, t: 24 }, true); return; }
      if (!ders && zincir(G, ui.sel, 24)) return;
    }
    if (ders) return;
    const soz = neden(G, ui.sel, 24); if (soz) { S.say('', soz); Kit.sfx('bad'); } S.render();
  }
  function undo(G) {
    const s = ui.undo.pop(); if (!s) return;
    const o = JSON.parse(s.g); Object.keys(G).forEach(k => delete G[k]); Object.assign(G, o);
    stacks = JSON.parse(s.s); offs = JSON.parse(s.o); ui.sel = null; ui.hint = null;
  }
  // Kendiliğinden atılan adımlar: giriş liginde zar, oynanacak hamle kalmayınca tur sonu, oyunlar arası geçiş.
  function sync(G) {
    const key = G.ply + ':' + ui.undo.length + ':' + (ui.spin ? 1 : 0) + ':' + (G.between ? 'b' : '') + (G.done ? 'd' : '');
    if (key === ui.autoKey) return; ui.autoKey = key; clearTimeout(ui.autoT);
    if (ui.spin || G.done || !S.myTurn() || G.ders != null) return;   // derste zar ve tur kendiliğinden ilerlemez
    let m = null, ms = 0;
    if (G.between) { m = { f: -3, t: 0 }; ms = 4200; }
    else if (!G.dice) { if (G.rule.auto) { m = { f: -1, t: 0 }; ms = G.open ? 1900 : 700; } }
    else if (!R.options(G).length && (R.diceDone(G) || !(G.rule.manual && G.dice.kind === 'd'))) { m = { f: -2, t: 0 }; ms = ui.undo.length ? 1100 : R.diceDone(G) ? 500 : 1800; }
    if (m) soon(() => { if (S.G === G && key === ui.autoKey && S.myTurn() && R.legal(G, m)) step(G, m, false); }, ms, 'autoT');
  }

  // ---------- Çizim ----------
  function put(e, x, y, z) { at(e, x, y); e.style.zIndex = z; }
  function setCk(e, cls, text) { const mv = e.classList.contains('moving'); e.className = cls + (mv ? ' moving' : ''); const n = e.lastChild; if (n.textContent !== text) n.textContent = text; }
  function dieHTML(v, cls) {
    const z = ZAR[zarOf(/(^| )p1( |$)/.test(cls) ? 1 : 0)]; if (z && z.img) return '<span class="die dimg ' + cls + '" style="background-image:url(' + z.img + (v === 't' ? 'tumble' : v) + '.webp)"></span>';
    const on = FACES[v] || []; let h = '<span class="die ' + cls + '">'; for (let i = 0; i < 9; i++) h += on.indexOf(i) >= 0 ? '<i class="on"></i>' : '<i></i>'; return h + '</span>'; }
  // Zar tahtaya düşer (v18; kullanıcı, 23 Kasım 2026: "zarlar da tavlaya düşebilir, illa ortada olmak zorunda değil, arabaya entegre tavladaki gibi").
  // Atanın sağ yarısına (açık pul ekranın sağı, koyu pul solu), iki hane arasındaki orta şeride düşer; o yarıdaki en boş hane çifti seçilir.
  // Yer, zarı atan değişince bir kez hesaplanır, tur boyunca kımıldamaz. Açılış zarı ortada kalır. "Sıra sende" öbür yarının boş yerine.
  // Çevirme açısı yalnız görünüştür; zarın değerine dokunmaz (zar tohumlu nextDie ile atılır).
  function bosYer(G, sag) {
    const n = Array(24).fill(0); for (const P of [0, 1]) for (let p = 0; p < 24; p++) n[gOf(P, p)] += G.pts[P][p] || 0;
    const c0 = (sag !== !!GEO.fl) ? 6 : 0, yari = (GEO.bot - GEO.top) / 2; let best = null;   // aynalı tahtada ekranın sağı 0-5. sütunlar
    for (let c = c0; c < c0 + 5; c++) {
      const d = Math.max(uzanim(n[11 - c], n[c + 12]), uzanim(n[10 - c], n[c + 13]), uzanim(n[c + 12], n[11 - c]), uzanim(n[c + 13], n[10 - c])), k = Math.round(d / 8) * 10 + Math.abs(c + 0.5 - (c0 + 2.5));
      if (!best || k < best.k) best = { k, d, x: (GEO.cx[c] + GEO.cx[c + 1]) / 2 };
    }
    return best.d > yari - 22 ? null : best.x;   // yarının bütün orta şeridi doluysa ortaya düşer
  }
  function zarYer(G) {
    const sahip = ui.spin || G.dice ? G.roller : G.lastDice ? G.lastDice[2] : null, key = G.open || sahip == null ? 'orta' : G.game + ':' + sahip + ':' + (G.lastDice && !G.dice && !ui.spin ? 'e' : 'y');
    if (key !== ui.zarK && !(key.slice(-1) === 'e' && ui.zarK === key.slice(0, -1) + 'y')) {   // oynanmış zar, attığı yerde kalır
      ui.zarK = key; ui.zarR = 0;
      // v45 (kullanıcı, 25 Kasım 2026: "bazen zar veya Sıra sende yazısı ortadaki amblemin altında kalıyor"): zar ve yazı artık hiç orta çubuğa
      // düşmez (3B'de çubuk yükseltildiği için üstlerini örtüyordu). Açılış zarı sağ yarının, yazı sol yarının ortasına; atanın yarısı doluysa öbür
      // yarının boş yerine, ikisi de doluysa yarının ortasına.
      const xs = GEO.cx.slice().sort((a, b) => a - b), yariOrta = s => s ? (xs[8] + xs[9]) / 2 : (xs[2] + xs[3]) / 2;
      const yer = s => { const x = bosYer(G, s); if (x != null) return x; const y = bosYer(G, !s); return y != null ? y : yariOrta(s); };
      if (key === 'orta') { ui.zarX = yariOrta(true); ui.turX = yariOrta(false); ui.zarR = 0; }
      else { ui.zarX = yer(sahip === 0); ui.turX = yer(sahip !== 0); if (ui.turX === ui.zarX) ui.turX = yariOrta(sahip !== 0); ui.zarR = (G.rolls * 7 + G.game * 13) % 1000; }
    }
    // öğe yarının içinde kalsın: genişliği (tahta biriminde) orta çubuğa taşmayacak şekilde merkez kaydırılır (v45)
    const gbE = el('gbBoard') || document.querySelector('.gb'), bpx = W / Math.max(1, DIK ? gbE.offsetHeight : gbE.offsetWidth), xs2 = GEO.cx.slice().sort((a, b) => a - b), p2 = GEO.pw / 2;
    const icerde = (x, e) => { if (!e || !e.offsetWidth) return x; const w = (DIK ? e.offsetHeight : e.offsetWidth) * bpx / 2 + 4, sag = x > GEO.mid, a0 = sag ? xs2[6] - p2 : xs2[0] - p2, a1 = sag ? xs2[11] + p2 : xs2[5] + p2;
      return a1 - a0 < 2 * w ? (a0 + a1) / 2 : Math.min(a1 - w, Math.max(a0 + w, x)); };
    const zx = icerde(ui.zarX == null ? GEO.mid : ui.zarX, el('gbDice')), tx0 = ui.turX == null ? GEO.mid + (DIK ? 54 : 66) : ui.turX;
    at(el('gbDice'), zx, H / 2); for (const id of ['gbTurn', 'gbDone']) at(el(id), icerde(tx0, el(id)), H / 2);
    el('gbDice').querySelectorAll('.die').forEach((d, i) => d.style.setProperty('--r', ui.zarX == null ? '0deg' : ((((ui.zarR + i * 389) * 2654435761) >>> 0) % 25 - 12) + 'deg'));
  }
  // 3B zar (v19; kullanıcı, 23 Kasım 2026: "zar 3d olsun"). Renkli zarlar CSS ile altı yüzlü gerçek küp: atılan sayı üstte değil, oyuncuya bakan yüzde;
  // küp hafif eğik durur, yan yüzleri görünür. Atışta küp üç eksende döner (d3don), durunca sayıya yuvarlanarak oturur (d3otur). Yüz yerleşimi gerçek zar gibi:
  // karşılıklı yüzlerin toplamı 7. v20 (kullanıcı: "zarların her üç yüzü de görünüyor, hangi zarın oynanacağını karıştırır"): zar durunca yalnız sayılan yüzde nokta var,
  // yan ve üst yüzler düz; eğiklik de azaltıldı (yanlar ince bir kalınlık gibi görünür). Dönerken bütün yüzlerde nokta var. Görselli (foto) zarlar zaten 3B çekim olduğu için değişmez. Yalnız görünüştür: zar yine tohumlu nextDie ile atılır.
  const YUZ = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };   // o yüzü öne getiren dönüş [x, y]
  const pipHTML = k => { const on = FACES[k] || []; let h = ''; for (let i = 0; i < 9; i++) h += on.indexOf(i) >= 0 ? '<i class="on"></i>' : '<i></i>'; return h; };
  function die3HTML(v, cls) {
    const z = ZAR[zarOf(/(^| )p1( |$)/.test(cls) ? 1 : 0)]; if (z && z.img) return dieHTML(v, cls);
    const r = YUZ[v] || YUZ[1]; let h = '<span class="die d3 ' + cls + '" style="--fx:' + r[0] + 'deg;--fy:' + r[1] + 'deg"><span class="kup">';
    for (let k = 1; k <= 6; k++) h += '<span class="yz y' + k + (k === v ? ' cur' : '') + '">' + pipHTML(k) + '</span>';   // cur: sayılan yüz; ötekilerin noktaları durunca gizlenir
    return h + '</span></span>';
  }
  function paintDice(G) {
    const Dc = G.dice, dieHTML = die3HTML; let h = '', lad = '';
    if (ui.spin) { const c = 'p' + G.roller, z = ZAR[zarOf(G.roller)], img = !!(z && z.img); h = img ? dieHTML('t', c) + dieHTML('t', c) : dieHTML(1, c + ' don') + dieHTML(1, c + ' don'); }
    else if (!Dc) {
      if (G.open) h = dieHTML(G.open[0], 'p0') + dieHTML(G.open[1], 'p1');
      else if (G.lastDice) { const c = 'p' + G.lastDice[2] + ' used'; h = dieHTML(G.lastDice[0], c) + dieHTML(G.lastDice[1], c); }
    } else if (Dc.kind === 'n') { const c = 'p' + G.roller; h = dieHTML(Dc.a, c + (Dc.rem.indexOf(Dc.a) >= 0 ? '' : ' used')) + dieHTML(Dc.b, c + (Dc.rem.indexOf(Dc.b) >= 0 ? '' : ' used')); }
    else {
      const c = 'p' + G.roller + (R.diceDone(G) ? ' used' : ''); h = dieHTML(Dc.v, c) + dieHTML(Dc.v, c);
      for (let k = Dc.start; k <= (Dc.tek ? Dc.start : 6); k++) { const played = k < Dc.v ? 4 : k === Dc.v ? 4 - Dc.cnt : 0; let dots = ''; for (let i = 0; i < 4; i++) dots += i < played ? '<i class="f"></i>' : '<i></i>'; lad += '<span class="step ' + (played === 4 ? 'done' : k === Dc.v ? 'now' : '') + '">' + k + '<b>' + dots + '</b></span>'; }
    }
    { const dz = el('gbDice'); if (dz.dataset.h !== h) { dz.dataset.h = h; dz.innerHTML = ui.otur ? h.replace(/class="die d3 /g, 'class="die d3 otur ') : h; } ui.otur = false; }   // aynı zar yeniden çizilmez: dönüş ve oturma yarıda kesilmesin
    el('gbDice').style.visibility = G.done || G.between ? 'hidden' : ''; zarYer(G);
    $('#extra').innerHTML = hudHTML(G) + jokTray(G) + (ui.emoOpen ? '<div class="emotray" role="group" aria-label="' + tx('İfade') + '">' + EMOS().map((e, i) => '<button type="button" data-emo="' + i + '">' + e + '</button>').join('') + '</div>' : '')
      + (lad && !ui.spin && !G.between && !G.done ? '<div class="ladder">' + lad + '</div>' : '');
  }
  // ---------- Yapay zeka yardımı (kullanıcı, 21 Kasım 2026) ----------
  // Seviyeli maçta gidilecek haneler artık bedava gösterilmez. Basit ve Orta ligde maç başına inciyle yardım alınır:
  //  hafif (Basit ve Orta): pula dokununca gidebileceği haneler, kalan hamle hatırlatması, oynanabilir hamle varken "Hamlem bitti"de uyarı;
  //  tam (yalnız Basit): ayrıca pul seçmeden bütün oynanabilir pullar ve gidebilecekleri haneler sürekli görünür.
  // Yardımla kazanılan maçta ödül, yıldız, puan ve seviye ilerlemesi yok, giriş geri verilmez; istatistiğe "yardımlı galibiyet" yazılır.
  // Alıştırma, dersler ve iki kişilik oyun eskisi gibi (ligin kuralına göre) gösterir. Zor ve Usta'da yardım yok.
  const YARDIM = { hafif: { inci: 3, lig: [1, 2] }, tam: { inci: 6, lig: [1] } };
  const leveled = G => !!(G && G.k && G.mode === 'ai' && G.ders == null);
  const ghostsOn = G => leveled(G) ? !!G.yardim : G.rule.ghosts;
  const fullOn = G => leveled(G) && G.yardim === 'tam';
  const remText = D => { if (!D) return ''; if (D.kind === 'n') return D.rem.join(tx(' ve ')); if (D.tek) return D.v + ' × ' + D.cnt; const seq = [D.v + ' × ' + D.cnt]; for (let k = D.v + 1; k <= 6; k++) seq.push(k + ' × 4'); return seq.join(', '); };
  const showCan = (G, mine) => mine && !ui.spin && (G.rule.marks || fullOn(G));
  // Giriş liginin yardımları: kırılabilecek pullar ve bu turda kırılabilecek rakip pullar. Aynı durum için bir kez hesaplanır.
  function aids(G) {
    const key = G.game + '|' + G.turn + '|' + G.pts[0].join('.') + '|' + G.pts[1].join('.') + '|' + G.bar + '|' + G.dice.rem.join('');
    if (key !== ui.aidKey) { ui.aidKey = key; ui.risk = R.threats(G, G.turn); ui.prey = R.hitTargets(G); }
    return ui;
  }
  function render(G) {
    voxPaint(); bekleKur(G);
    const mine = S.myTurn() && !G.between && !!G.dice && !ui.spin, opts = mine ? R.options(G) : [], P = G.turn;
    if (mine && G.bar[P] > 0 && opts.length && ui.sel === null) ui.sel = R.BAR;   // kırık pul varken o seçilidir: gireceği haneye dokunmak yeter
    for (const Q of [0, 1]) {
      for (let p = 0; p < 24; p++) { const st = stacks[Q][p], g = gOf(Q, p), n = st.length; for (let i = 0; i < n; i++) { const e = els[Q][st[i]], xy = slot(g, i, n); put(e, xy[0], xy[1], i + 1); setCk(e, 'ck p' + Q, i === n - 1 && n >= 6 ? String(n) : ''); } }
      { // toplanan pullar toplama yerinin içinde kalır: görselli tahtada uçlar yuvarlak olduğu için pay genişliğe göre, aralık 15 pul sığacak kadar
        const tr = Q === 0 ? GEO.tb : GEO.tt, pay = GEO.img ? Math.max(10, GEO.tw * (Q === 0 ? 0.7 : 0.9)) : 10, son = GEO.img ? GEO.tw * 0.5 : 10, os = Math.min(GEO.os, (tr[1] - tr[0] - pay - son) / Math.max(1, R.ALL - 1));   // pay: istifin başladığı uç, son: karşı uç
        offs[Q].forEach((id, i) => { const e = els[Q][id]; put(e, GEO.tx + GEO.tw / 2, Q === 0 ? tr[1] - pay - i * os : tr[0] + pay + i * os, i + 1); setCk(e, 'ck off p' + Q, ''); }); }
      stacks[Q][R.BAR].forEach((id, i) => { const e = els[Q][id]; const bo = (DIK ? 102 : 78) + i * (DIK ? 20 : 26); put(e, GEO.mid, Q === 0 ? H / 2 + bo : H / 2 - bo, 30 + i); setCk(e, 'ck bar p' + Q, ''); });   // kırık pullar orta çubukta, zarın iki yanında: oyuncununki kendi evinin, rakibinki onun evinin tarafında (dik tahtada zar yatay durduğu için daha açıkta)
    }
    const gh = el('gbGhosts'); gh.innerHTML = ''; el('gbTray0').classList.remove('dest'); el('gbTray1').classList.remove('dest');
    const top = p => { const st = stacks[P][p]; return st && st.length ? els[P][st[st.length - 1]] : null; };
    hitKur();   // dizi boyu değiştikçe dokunma alanları da
    const ghost = (t, iki) => { if (t === 24) { el('gbTray' + P).classList.add('dest'); return; } const n = stacks[P][t].length, xy = slot(gOf(P, t), n, n + 1), e = document.createElement('div'); e.className = iki ? 'ghost iki' : 'ghost';   // iki: zarlar art arda oynanarak varılan hane
      at(e, xy[0], xy[1]); e.style.zIndex = 400; gh.appendChild(e); };
    if (mine) {
      if (G.rule.aids && opts.length) {   // klasik oyun: kırmızı kesik halka (tehlike) kırılabilecek kendi pulun; sarı kesik halka (fırsat) bu turda kırabileceğin rakip pul
        const a = aids(G);
        a.risk.forEach(p => { const st = stacks[P][p]; if (st.length) els[P][st[0]].classList.add('risk'); });
        a.prey.forEach(q => { const st = stacks[1 - P][q]; if (st.length) els[1 - P][st[0]].classList.add('prey'); });
      }
      if (showCan(G, mine)) { const seen = {}; opts.forEach(m => { if (!seen[m.from]) { seen[m.from] = 1; const e = top(m.from); if (e) e.classList.add('can'); } }); }
      if (ui.sel !== null) { const e = top(ui.sel); if (e) e.classList.add('sel'); if (ghostsOn(G)) { const seen = {}; opts.forEach(m => { if (m.from === ui.sel && !seen[m.to]) { seen[m.to] = 1; ghost(m.to); } }); if (G.ders == null) Object.keys(R.combo(G, ui.sel)).forEach(t => ghost(+t, 1)); } }
      else if (fullOn(G)) { const seen = {}; opts.forEach(m => { if (!seen[m.to]) { seen[m.to] = 1; ghost(m.to); } }); }   // tam yardım: bütün olası yerler
      if (ui.hint && ui.hint.f >= 0) { const e = top(ui.hint.f); if (e) e.classList.add('can'); if (ghostsOn(G)) ghost(ui.hint.t); }   // Usta ligde ipucu da gidilecek haneyi göstermez, yalnız pulu halkalar
    }
    for (let g = 0; g < 24; g++) { const a = G.pts[0][g], b = G.pts[1][23 - g]; el('gbHit' + g).setAttribute('aria-label', tx('Hane {0}', g + 1) + (a ? ', ' + a + ' ' + tx('açık pul') : b ? ', ' + b + ' ' + tx('koyu pul') : '')); }
    // İsimler orta birleşimde dikey yazar; puan kutularında avatar durur.
    const active = G.turn;
    for (const k of [0, 1]) {
      const pl = el('gbName' + k); pl.textContent = G.players[k].name; pl.classList.toggle('on', !G.done && !G.between && active === k);
      const nm = $('#chip' + k + ' .nm'); if (nm) nm.insertAdjacentHTML('afterbegin', avatarHTML(avatarOf(G, k), k === 0 && G.players[0].type === 'human' && vipOn() ? 'vipf' : ''));   // VIP üyeye altın çerçeve
      const sc = $('#chip' + k + ' .sc'); if (sc) sc.innerHTML = G.players[k].score + '<small>/' + G.target + '</small>';
      const ch = $('#chip' + k); if (ch && sc) { let lv = ch.querySelector('.lv'); if (!lv) { lv = document.createElement('span'); lv.className = 'lv'; ch.insertBefore(lv, sc); } lv.textContent = seviyeYazisi(G, k); }   // puan kutusunda seviye (Hapis/Gulbaha ile aynı, 29 Kasım 2026)
    }
    const tp = el('gbTurn'), tell = mine && G.rule.tell && opts.length > 0;
    if (tell) tp.textContent = G.mode === 'local' ? (P === 0 ? tx('Sıra açıkta') : tx('Sıra koyuda')) : tx('Sıra sende');
    if (tp.hidden === tell) tp.hidden = !tell;
    el('gbRoll').hidden = !(S.myTurn() && !G.dice && !G.between && !G.rule.auto && !ui.spin);
    el('gbDone').hidden = !(mine && G.rule.manual && G.dice.kind === 'd' && !R.diceDone(G));
    if (!G.between) el('gbEnd').hidden = true;
    paintDice(G);
    sync(G);
  }
  function status(G) {
    if (G.done) return tx('Maç bitti.');
    const nm = G.players, Dc = G.dice, P = G.turn, p = nm[P], local = G.mode === 'local';
    if (G.between) return esc(whyText(G, G.between)) + '. ' + tx('{0}: {1}.', esc(nm[G.between.w].name), ptsText(G.between)) + ' ' + tx('Sıradaki oyun başlıyor…');
    const open = G.open ? tx('Açılış zarı: {0} {1}, {2} {3}.', esc(nm[0].name), G.open[0], esc(nm[1].name), G.open[1]) + ' ' : '';
    const pass = Dc && (Dc.kind === 'd' ? G.rule.pass >= 1 : G.rule.pass >= 2), completing = !!Dc && G.turn !== G.roller;
    if (p.type !== 'human') {
      const who = p.type === 'ai' ? esc(p.name) : tx('Rakip');
      if (!Dc) return open + tx('Sıra: {0}.', who);
      if (ui.spin) return tx('Zar atılıyor…');
      if (completing) return tx('{0} kalan zarı oynuyor.', who);
      if (Dc.kind === 'd') { if (Dc.tek) return tx('{0} {1}-{1} attı: dört kez {1} oynuyor.', who, Dc.start); const seq = []; for (let k = Dc.start; k <= 6; k++) seq.push(k); return tx('{0} {1}-{1} attı. Sırayla {2} oynuyor.', who, Dc.start, seq.join(', ')); }
      return tx('{0} {1} ve {2} attı.', who, Dc.a, Dc.b);
    }
    const who = local ? tx('Sıra: {0}.', esc(p.name)) + ' ' : (G.rule.tell || !Dc ? tx('Sıra sende.') + ' ' : '');
    if (!Dc) return open + who + (G.rule.auto ? '' : tx('Zarı at.'));
    if (ui.spin) return tx('Zar atılıyor…');
    const kalan = leveled(G) && G.yardim && !R.diceDone(G) ? ' ' + tx('Kalan hamlen: {0}.', remText(Dc)) : '';
    if (ui.sel === R.BAR) return who + tx('Kırık pulun var: gireceği haneye dokun.') + kalan;
    if (ui.sel !== null) return who + (ghostsOn(G) ? tx('İşaretli hanelerden birine dokun.') : tx('Pulun gideceği haneye dokun.')) + kalan;
    const got = completing ? tx('Rakip oynayamadı, kalan zar sende.') + ' ' : '';
    const opts = R.options(G);
    if (Dc.kind === 'd' && G.rule.manual && !R.diceDone(G)) return who + (got || tx('{0}-{0} geldi.', Dc.start) + ' ') + tx('Şimdi {0} oynanıyor, {1} hamle kaldı. Bitirince "Hamlem bitti"ye bas.', Dc.v, Dc.cnt) + kalan;
    if (!opts.length) {
      if (R.diceDone(G)) return tx('Hamleler tamam.');
      const what = Dc.kind === 'd' ? tx('{0} oynanamıyor.', Dc.v) : tx('Kalan zar oynanamıyor.');
      return what + ' ' + (completing ? tx('Tur burada bitiyor.') : pass ? tx('Kalanı rakip oynayacak.') : tx('Sıra rakibe geçiyor.'));
    }
    if (Dc.kind === 'd') return who + (got || tx('{0}-{0} geldi.', Dc.start) + ' ') + tx('Şimdi {0} oynanıyor, {1} hamle kaldı.', Dc.v, Dc.cnt) + kalan;
    return who + got + (Dc.rem.length === 2 ? tx('Zarlar {0} ve {1}.', Dc.a, Dc.b) : tx('Kalan zar {0}.', Dc.rem[0])) + ' ' + tx('Oynamak istediğin pula dokun.');
  }

  // ---------- Yıldız ve kayıt ----------
  const starStr = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  const stars = () => { const r = rec(); return (r.stars = r.stars || {}); };
  const paintStars = () => { const st = stars(); R.STAGES.forEach((x, k) => { if (x) x.info = tx('{0} puan', x.target) + ' · ' + starStr(st[k] || 0) + (YENI[k] ? ' · ' + YENI[k][0] : ''); }); };

  // ---------- Çarşı: pul, zar ve avatar rafları ----------
  function shelf(kind, title, preview, grid, filt) {   // filt: rafa yalnız belli ürünleri alır (Tintema koleksiyonu kendi rafında durur)
    const a = aks()[kind], list = AKS[kind], rank = id => ({ vip: -1, seramik: 0, foto: 0, luks: 1 })[list[id].tier] ?? 2;   // 3B ve lüks olanlar rafın başında
    return '<div class="fld"><span>' + title + '</span><div class="shop' + (grid ? ' grid' : '') + '">' + Object.keys(list).filter(id => (!list[id].pk || owns(kind, id)) && !list[id].ava && (!filt || filt(id))).sort((x, y) => rank(x) - rank(y)).map(id => {   // yalnız pakette olan, alınmadıysa listede görünmez
      const it = list[id], own = owns(kind, id), on = a.on === id;
      return '<div class="it">' + preview(id) + '<div class="tx"><b>' + esc(it.name) + '</b></div>' + (on ? '<button class="btn sm" type="button" disabled>' + tx('Kullanılıyor') + '</button>'
        : !own && it.vip ? '<button class="btn sm vipb" data-act="vip" type="button">' + tx('✦ VIP') + '</button>'
        : '<button class="btn sm" data-act="aks" data-val="' + kind + ':' + id + '" type="button">' + (own ? tx('Kullan') : tx('Al') + '<span class="cost"><i class="inci"></i> ' + Kit.eco.ip(it.price) + '</span>') + '</button>') + '</div>';
    }).join('') + '</div></div>';
  }
  const zemPrev = id => { const z = ZEM[id]; return '<i class="prev zprev" style="background:' + (z.img ? 'url(' + z.img + ') center/cover' : z.bg || 'linear-gradient(#eef0ee,#dfe3df)') + '">' + (z.fx && !Kit.calm() ? zemFxHTML(z.fx, 'mini') : '') + (z.fx ? '<b class="zhar">' + tx('Canlı') + '</b>' : '') + '</i>'; };
  const pulPrev = id => PUL[id].img ? '<i class="prev">' + PUL[id].img.map(u => '<i class="pim" style="background-image:url(' + u + ')"></i>').join('') + '</i>' : '<i class="prev">' + PUL[id].c.map((c, i) => '<b style="background:' + c[0] + ';box-shadow:0 2px 0 ' + c[2] + ',inset 0 0 0 1.5px ' + c[1] + (i ? ';margin-left:-7px' : '') + '"></b>').join('') + '</i>';
  const zarPrev = id => { if (ZAR[id].img) return '<i class="prev">' + zarIcon(id, 0) + '</i>'; const c = ZAR[id].c; return '<i class="prev"><b class="dz" style="background:linear-gradient(145deg,' + c[0] + ',' + c[1] + ');box-shadow:0 2px 0 ' + c[3] + ';color:' + c[2] + '"></b></i>'; };
  function packCard(t) {
    const P = Kit.eco.cfg.products, own = t.owned(), left = tasLeft(t), ids = t.give[t.kind].filter(id => AKS[t.kind][id]);
    const prev = t.kind === 'zem' ? '<i class="prev avs zpk">' + ids.slice(0, 3).map(zemPrev).join('') + '</i>' : t.kind === 'ses' ? '<i class="prev avs">' + ['k_pasa', 'k_nine', 'k_usta'].map(id => avatarHTML(id, 'big')).join('') + '</i>' : t.kind === 'tsk' ? '<i class="prev sndprev">' + ICO_SND + '</i>' : t.kind === 'av' ? '<i class="prev avs">' + ids.slice(0, 3).map(id => avatarHTML(id, 'big')).join('') + '</i>' : t.kind === 'zar' ? '<i class="prev">' + ids.slice(0, 3).map((id, i) => zarIcon(id, i)).join('') + '</i>'
      : '<i class="prev tasprev">' + ids.slice(0, 4).map((id, i) => PUL[id].img ? '<i class="pim" style="background-image:url(' + PUL[id].img[i % 2] + ')"></i>' : '<b style="background:' + PUL[id].c[i % 2][0] + ';box-shadow:0 2px 0 ' + PUL[id].c[i % 2][2] + ',inset 0 0 0 1.5px ' + PUL[id].c[i % 2][1] + (i ? ';margin-left:-9px' : '') + '"></b>').join('') + '</i>';
    const unit = t.id === 'pul_avatar' ? tx('{0} avatarlı pul', ids.length) : { zem: tx('{0} zemin', ids.length), zar: tx('{0} zar', ids.length), av: tx('{0} avatar', ids.length), ses: tx('{0} ses', ids.length), tsk: tx('{0} ses', ids.length) }[t.kind] || tx('{0} takım', ids.length), info = own ? tx('Hepsi sende.') : unit + (left.length < ids.length ? ' · ' + tx('{0} tanesi sende', ids.length - left.length) : '');
    const btns = own ? '<button class="btn sm" type="button" disabled>' + tx('Sahipsin') + '</button>'
      : '<button class="btn sm" data-act="tas" data-val="' + t.id + '" type="button">' + tx('Al') + '<span class="cost"><i class="inci"></i> ' + Kit.eco.ip(tasInci(t)) + '</span></button>'
        + '<button class="btn sm pri" data-act="urun" data-val="' + P.indexOf(t) + '" type="button">' + t.price + '</button>';
    return '<div class="it fr">' + prev + '<div class="tx"><b>' + t.name + '</b><small>' + t.desc + ' ' + info + '</small></div><span class="frb">' + btns + '</span></div>';
  }
  const zarIcon = (id, i) => ZAR[id].img ? '<i class="zim" style="background-image:url(' + ZAR[id].img + (i % 2 ? 6 : 5) + '.webp)"></i>' : '<b class="dz" style="background:linear-gradient(145deg,' + ZAR[id].c[0] + ',' + ZAR[id].c[1] + ')"></b>';
  // Çarşının en üstü: 3B koleksiyon vitrini (Saray görseli) ve 3B paketler
  function vitrinShelf(part) {   // part: 'tahta' yalnız görselli tahtalar ve Saray salonu; yoksa eski hâli (paketlerle)
    const P = Kit.eco.cfg.products, sp = BUNDLES.find(b => b.id === 'salon_saray'), own = sp.owned();
    // Görselli 3B tahtalar: her biri büyük görselli bir vitrin kartı (inciyle ya da gerçek parayla)
    const ban = (id, prod, small) => { const st = SETS[id], has = Kit.eco.owns(id); return '<div class="vitrin" style="background-image:url(' + st.img + ')">' + (st.fx ? '<b class="zhar vhar">' + tx('Hareketli') + '</b>' : '') + '<div class="vt"><b>' + st.name + '</b><small>' + small + '</small></div>'
      + (has ? (Kit.eco.p.set === id ? '<button class="btn sm" type="button" disabled>' + tx('Kullanılıyor') + '</button>' : '<button class="btn sm pri" data-act="set" data-val="' + id + '" type="button">' + tx('Kullan') + '</button>')
        : '<span class="frb"><button class="btn sm" data-act="set" data-val="' + id + '" type="button">' + tx('Al') + '<span class="cost"><i class="inci"></i> ' + Kit.eco.ip(st.price) + '</span></button><button class="btn sm pri" data-act="urun" data-val="' + P.indexOf(prod) + '" type="button">' + prod.price + '</button></span>') + '</div>'; };
    // Bütün görselli tahtalar yana kaydırılan tek şeritte (en yenisi başta)
    const ALL3 = G3L.slice().reverse().map(x => [x.id, x.p, SETS[x.id].desc.replace(/ Gerçek görselli 3B tahta\.$/, '')])
      .concat([['selcuklu3', SLP, tx('Oyma ceviz, firuze ve kobalt yıldızlar, orman yeşili kadife.')], ['pers3', PRP, tx('Hatem mozaik, aslan ve güneş, firuze ve safran mine.')], ['yunan3', YNP, tx('Menderes bordür, siyah figürlü amforalar, baykuş amblemi.')],
        ['roma3', RMP, tx('Mermer ve altın defne, kartal amblemi, imparator moru kadife.')], ['misir3', MSP, tx('Lotus sütunları, kanatlı güneş kursu, lapis ve firuze haneler.')], ['iznik3', IZP, tx('Çini işlemeli 24 hane, bordo kadife. Gerçek görselli 3B tahta.')]]);
    const izb = '<p class="note vsay">' + tx('{0} gerçek görselli tahta · yana kaydır', ALL3.length) + '</p><div class="vscroll">' + ALL3.map(x => ban(x[0], x[1], x[2])).join('') + '</div>';
    return '<div class="fld"><span>' + tx('✦ 3B koleksiyon') + '</span>' + izb + '<div class="vitrin" style="background-image:url(' + IMG + 'vitrin/saray.webp)"><div class="vt"><b>' + tx('✦ Saray salonu') + '</b><small>' + tx('Abanoz ve altın rumi, çini köşeler, kobalt kadife, mum ışığı.') + '</small></div>'
      + (own ? '<button class="btn sm" type="button" disabled>' + tx('Sahipsin') + '</button>' : '<button class="btn sm pri" data-act="urun" data-val="' + P.indexOf(sp) + '" type="button">' + sp.price + '</button>') + '</div>'
      + (part === 'tahta' ? '' : '<div class="shop">' + TAS.filter(t => t.top).map(packCard).join('') + '</div>') + '</div>';
  }
  const topPacks = (kinds, title) => { const L = TAS.filter(t => t.top && kinds.indexOf(t.kind) >= 0); return L.length ? '<div class="fld"><span>' + title + (L.length > 3 ? ' <small class="kayd">' + tx('{0} paket · yana kaydır', L.length) + '</small>' : '') + '</span><div class="shop' + (L.length > 3 ? ' pscroll' : '') + '">' + L.map(packCard).join('') + '</div></div>' : ''; };
  // Karışık paket kartı: önizleme, iki fiyat ve açılır "İçindekiler" (paketteki her parça, sende olanlar işaretli)
  function karmaCard(t) {
    const P = Kit.eco.cfg.products, own = t.owned(), left = kLeft(t).length, g = t.give;
    const prev = '<i class="prev karmaprev">' + window.GAME.setPreview(g.set[0]) + pulPrev(g.pul[0]) + zarPrev(g.zar[0]) + avatarHTML(g.av[0], 'big') + '</i>';
    const row = (k, id, pv, name) => '<div class="it">' + pv + '<div class="tx"><b>' + esc(name) + '</b></div>' + (kOwn(k, id) ? '<span class="ok">✓</span>' : '') + '</div>';
    const ic = '<details class="icind"><summary>' + tx('İçindekiler ({0})', t.n) + '</summary><div class="shop">'
      + g.set.map(id => row('set', id, window.GAME.setPreview(id), SETS[id].name)).join('') + g.pul.map(id => row('pul', id, pulPrev(id), PUL[id].name)).join('')
      + g.zar.map(id => row('zar', id, zarPrev(id), ZAR[id].name)).join('') + g.av.map(id => row('av', id, avatarHTML(id, 'big'), AV[id].name)).join('') + '</div></details>';
    const btns = own ? '<button class="btn sm" type="button" disabled>' + tx('Sahipsin') + '</button>'
      : '<button class="btn sm" data-act="karma" data-val="' + t.id + '" type="button">' + tx('Al') + '<span class="cost"><i class="inci"></i> ' + Kit.eco.ip(kInci(t)) + '</span></button><button class="btn sm pri" data-act="urun" data-val="' + P.indexOf(t) + '" type="button">' + t.price + '</button>';
    return '<div class="it fr karma">' + prev + '<div class="tx"><b>' + t.name + '</b><small>' + t.desc + (own ? ' ' + tx('Hepsi sende.') : left < t.n ? ' ' + tx('{0} tanesi sende', t.n - left) : '') + '</small></div><span class="frb">' + btns + '</span>' + ic + '</div>';
  }
  const karmaShelf = () => '<div class="fld"><span>' + tx('Karışık paketler') + '</span><div class="shop">' + KARMA.map(karmaCard).join('') + '</div><p class="note">' + tx('Bu paketlerdeki tahta, pul, zar ve avatarlar tek tek satılmaz. Aldıktan sonra her birini ayrı ayrı seçip kullanabilirsin.') + '</p></div>';
  Kit.on('karma', b => {
    const t = KARMA.find(x => x.id === b.dataset.val); if (!t || t.owned()) return;
    const cost = kInci(t);
    if (!Kit.eco.spend(cost)) { S.showShop(tx('Bunun için {0} <i class="inci"></i> gerekiyor, sende {1} var.', Kit.eco.ip(cost), Kit.eco.p.inci)); return; }
    const a = aks(); kLeft(t).forEach(([k, id]) => { if (k === 'set') Kit.eco.p.sets.push(id); else a[k].own.push(id); });
    Kit.eco.save(); Kit.eco.paint(); Kit.sfx('take'); S.render(); S.showShop(tx('{0} eklendi. Parçaları Sahip olduklarım sekmesinden tek tek kullanabilirsin.', t.name));
  });
  function tasShelf() {
    return '<div class="fld"><span>' + tx('Taş setleri') + '</span><div class="shop">' + TAS.filter(t => !t.top && !t.snd).map(packCard).join('') + '</div><p class="note">' + tx('İnciyle alırken sende olan pullar fiyattan düşülür. Takımları aşağıda tek tek de alabilirsin.') + '</p></div>';
  }
  Kit.on('tas', b => {
    const t = TAS.find(x => x.id === b.dataset.val); if (!t || t.owned()) return;
    const cost = tasInci(t);
    if (!Kit.eco.spend(cost)) { S.showShop(tx('Bunun için {0} <i class="inci"></i> gerekiyor, sende {1} var.', Kit.eco.ip(cost), Kit.eco.p.inci)); return; }
    const a = aks(); tasLeft(t).forEach(id => a[t.kind].own.push(id));
    Kit.eco.save(); Kit.eco.paint(); Kit.sfx('take'); S.render(); S.showShop(tx('{0} eklendi.', t.name));
  });
  // ---------- Hediye denemesi (kullanıcı, 19 Kasım 2026): 1. seviyeden itibaren ara sıra, tek türden (yalnız zar, yalnız pul ya da yalnız tahta)
  // üç seçenek sunulur; oyuncu birini seçer ve o maç boyunca bedava kullanır. Maç bitince eskisine döner, sonuç ekranında satın alma önerilir.
  const TRY = {
    zar: { t: tx('Bu maç için bir zar seç'), d: tx('Aşağıdaki zarlardan birini bu maç boyunca bedava kullan. Maç bitince eski zarına dönersin; beğenirsen çarşıdan alabilirsin.') },
    pul: { t: tx('Bu maç için bir pul takımı seç'), d: tx('Aşağıdaki pullardan birini bu maç boyunca bedava kullan. Maç bitince eski pullarına dönersin; beğenirsen çarşıdan alabilirsin.') },
    ses: { t: tx('Bu maç için bir anlatıcı seç'), d: tx('Aşağıdaki anlatıcılardan biri bu maç boyunca bedava konuşsun. Maç bitince eski sesine dönersin; beğenirsen çarşıdan alabilirsin.') },
    agz: { t: tx('Bu maç için bir ağız seç'), d: tx('Bu maçta iki taraf da seçtiğin ağızla konuşur: kazanan laf atar, kırılan sitem eder. Maç bitince eski ağzına dönersin; beğenirsen çarşıdan alabilirsin.') },
    tsk: { t: tx('Bu maç için taş sesi seç'), d: tx('Aşağıdaki taş seslerinden birini bu maç boyunca bedava kullan. Maç bitince eski sesine dönersin; beğenirsen çarşıdan alabilirsin.') },
    set: { t: tx('Bu maç için bir tahta seç'), d: tx('Aşağıdaki tahtalardan birini bu maç boyunca bedava kullan. Maç bitince eski tahtana dönersin; beğenirsen çarşıdan alabilirsin.') },
    av: { t: tx('Bu maç için bir avatar seç'), d: tx('Aşağıdaki avatarlardan birini bu maç boyunca bedava kullan. Maç bitince eski avatarına dönersin; beğenirsen çarşıdan alabilirsin.') },
    lux: { t: tx('Bu maç için hediye: usta işi görünüm'), d: tx('Tahtaya ahşap, keçe ve kadife dokusu, ekrana akşam masası. Bu maç boyunca bedava; maç bitince temel görünüme dönersin, beğenirsen çarşıdan alabilirsin.') } };
  // Hediye türleri sırayla döner (kullanıcı, 20 Kasım 2026: "zaman zaman oyuncuya farklı alışverişlerin 1 oyunluk hediyesini vermek lazım"):
  // en uzun zamandır verilmemiş türlerden biri seçilir; avatar ve usta işi görünüm de sunulur.
  const premium = t => t === 'foto' || t === 'luks' || t === 'dunya' || t === 'modern' || t === 'renk' || t === 'seramik' || t === 'tintema';
  function tryPool(kind) {
    if (kind === 'lux') return luxOwn() ? [] : ['masa'];
    if (kind === 'set') return gunAcik() ? [] : Object.keys(SETS).filter(id => premium(SETS[id].tier) && !Kit.eco.owns(id));   // günün bedava tahtası açıkken tahta hediyesi sunulmaz
    return Object.keys(AKS[kind]).filter(id => premium(AKS[kind][id].tier) && !owns(kind, id));
  }
  const itemName = (kind, id) => kind === 'lux' ? tx('Usta işi görünüm') : kind === 'set' ? SETS[id].name : AKS[kind][id].name;
  const itemPrev = (kind, id) => kind === 'lux' ? '<i class="prev luxprev" aria-hidden="true"></i>' : kind === 'av' ? avatarHTML(id, 'big') : kind === 'ses' ? sesPrev(id) : kind === 'tsk' ? tskPrev(id) : kind === 'agz' ? agzPrev(id) : kind === 'set' ? window.GAME.setPreview(id) : kind === 'pul' ? pulPrev(id) : zarPrev(id);
  function maybeGift(G) {
    if (!G || G.mode !== 'ai' || !G.k || G.ders != null || G.ply || G.between || G.won[0] + G.won[1] || Kit.eco.p.full || ui.giftSeed === G.seed) return;
    ui.giftSeed = G.seed;
    const r = rec(), h = r.hd = r.hd || { n: 0, last: -99, day: '', dn: 0 }, games = Kit.eco.p.games || 0, today = Kit.today();
    if (h.day !== today) { h.day = today; h.dn = 0; }
    if (h.n && (h.dn >= 2 || games - h.last < 3 || Math.random() > 0.3)) return;   // ilk seviyeli maçta mutlaka, sonra en çok günde iki ve en az üç maç arayla
    const hk = h.k = h.k || {}, kinds = ['set', 'pul', 'zar', 'av', 'ses', 'lux', 'tsk'].concat(LANG === 'tr' ? ['agz'] : []).filter(k => tryPool(k).length >= (k === 'lux' ? 1 : 2)); if (!kinds.length) return;
    kinds.sort((a, b) => (hk[a] == null ? -1 : hk[a]) - (hk[b] == null ? -1 : hk[b]));   // en uzun zamandır verilmeyen öne
    const kind = kinds[Math.floor(Math.random() * Math.min(2, kinds.length))], pool = tryPool(kind).sort(() => Math.random() - 0.5).slice(0, 3);
    h.n++; h.dn++; h.last = games; hk[kind] = h.n; Kit.eco.save();
    const gen = Kit.gen; setTimeout(() => { if (gen === Kit.gen && S.G === G && !Kit.dlg.kind) showGift(kind, pool); }, 2700);
  }
  function showGift(kind, pool) {
    Kit.sfx('bonus');
    Kit.openDlg('<p class="tstep gifttag">' + tx('Hediye') + '</p><h2 id="dlgT">' + TRY[kind].t + '</h2><p>' + TRY[kind].d + '</p><div class="shop giftpick">'
      + pool.map(id => '<div class="it">' + itemPrev(kind, id) + '<div class="tx"><b>' + esc(itemName(kind, id)) + '</b></div><button class="btn sm pri" data-act="dene-sec" data-val="' + kind + ':' + id + '" type="button">' + tx('Seç') + '</button></div>').join('')
      + '</div><div class="foot"><button class="btn" data-act="kapat" type="button">' + tx('Şimdi değil') + '</button></div>', 'hediye-dene');
  }
  Kit.on('dene-sec', b => {
    const q = b.dataset.val.split(':'); if (!S.G) return;
    rec().deneme = { kind: q[0], id: q[1], seed: S.G.seed }; Kit.eco.save(); Kit.closeDlg(); Kit.sfx('take');
    if (q[0] === 'ses') { Kit.settings.voice = true; Kit.saveSettings(); applyVoice(); setTimeout(() => anlat('basla', 'force', { k: S.G ? S.G.target : 5 }), 300); }
    if (q[0] === 'agz') { S.G.agiz = q[1]; Kit.settings.voice = true; Kit.saveSettings(); setTimeout(() => agzSoyle(q[1], 'basla', 1), 300); }
    skin(S.G); S.render(); Kit.toast(tx('Bu maç için: {0}', esc(itemName(q[0], q[1]))), 2600);
  });
  // ---------- Günün tahtası (kullanıcı, 22 Kasım 2026: "her gün 1 tavla tanıtım amacıyla ücretsiz verilsin mağazadan;
  // oyun bitince almak ister misiniz diye soralım") ----------
  // Her gün çarşıda bir görselli tahta tanıtım için bedavadır: oyuncu açar, o gün boyunca onunla oynar, ertesi gün yerini yenisi alır.
  // Tahta günün tarihinden seçilir (sahip olunanlar havuza girmez) ve kayıtta gün + tahta + açık mı bilgisi durur. Satın alınan tahta
  // oyuncunun olur; bedava deneme hiçbir şeyi kalıcı vermez. Maç bitince "Beğendin mi?" önerisi çıkar.
  const gunHavuz = () => G3L.map(x => x.id).filter(id => SETS[id] && !Kit.eco.owns(id));
  function gunRec() {
    const r = rec(), today = Kit.today();
    if (r.gun && r.gun.day === today && SETS[r.gun.id]) return r.gun;
    const pool = gunHavuz(); if (!pool.length) return null;
    let h = 0; for (let i = 0; i < today.length; i++) h = (h * 31 + today.charCodeAt(i)) & 0x7fffffff;   // gün boyunca aynı tahta
    r.gun = { day: today, id: pool[h % pool.length], use: 0 }; Kit.eco.save(); return r.gun;
  }
  const gunOn = () => { const g = gunRec(); return g && !Kit.eco.owns(g.id) ? g : null; };   // alındıysa artık deneme değil
  const gunAcik = () => { const g = gunOn(); return g && g.use ? g : null; };
  function gunKart() {
    const g = gunOn(); if (!g || Kit.eco.p.full) return '';
    const st = SETS[g.id], P = Kit.eco.cfg.products, prod = (G3L.find(x => x.id === g.id) || {}).p, on = !!g.use;
    return '<div class="vitrin gunk" style="background-image:url(' + st.img + ')"><div class="vt"><b>' + tx('Günün tahtası: {0}', esc(st.name)) + '</b><small>'
      + (on ? tx('Bugün senin: istediğin kadar oyna. Yarın yerini yeni bir tahta alır.') : tx('Bugün bedava dene. Her gün başka bir tahta; yarın yerini yenisi alır.')) + '</small></div>'
      + '<span class="frb">' + (on ? '<button class="btn sm" data-act="gun-kapat" type="button">' + tx('Kaldır') + '</button>' : '<button class="btn sm" data-act="gun-ac" type="button">' + tx('Bugün bedava dene') + '</button>')
      + '<button class="btn sm pri" data-act="set" data-val="' + g.id + '" type="button">' + tx('Al') + '<span class="cost"><i class="inci"></i> ' + Kit.eco.ip(st.price) + '</span></button>'
      + (prod ? '<button class="btn sm" data-act="urun" data-val="' + P.indexOf(prod) + '" type="button">' + prod.price + '</button>' : '') + '</span></div>';
  }
  Kit.on('gun-ac', () => { const g = gunOn(); if (!g) return; g.use = 1; Kit.eco.save(); Kit.sfx('take'); if (S.G) { skin(S.G); S.render(); } S.showShop(tx('Günün tahtası bugün boyunca açık.')); });
  Kit.on('gun-kapat', () => { const g = gunOn(); if (!g) return; g.use = 0; Kit.eco.save(); if (S.G) { skin(S.G); S.render(); } S.showShop(); });

  // ---------- Teklif: maç sonunda ara sıra, ekranda tek bir öneri. Gerçek fiyat, sahte indirim ya da geri sayım yok ----------
  // ---------- Süreli hediye paketi (kullanıcı, 20 Kasım 2026: "her kullanıcıya bir paketi kısa süreliğine hediye edelim; 3 ya da 7 gün sonra ya satın alsın ya iptal etsin") ----------
  // İlk hediye 7 gün, sonrakiler en az 30 gün arayla 3 gün. Oyuncu kabul ederse paketin bütün parçaları o süre boyunca onundur.
  // Süre bitince parçalar geri alınır (seçiliyse eskisine döner) ve "Satın al" ya da "Vazgeç" sorulur. Ödeme kendiliğinden alınmaz, kart bilgisi istenmez.
  // Kalan süre her zaman gerçek tarihle yazar; geri sayım, "son şans" yazısı yok. Oyuncu istediği an iptal eder.
  const PD = { ilk: 7, sonra: 3, ara: 30, liste: ['karma20', 'tas_3b', 'zar_3b', 'av_karakter', 'karma10', 'ses_karakter'] };
  const DAY = 864e5;
  const pdProd = id => Kit.eco.cfg.products.find(p => p.id === id);
  const pdRec = () => rec().pd || null;
  const pdOn = () => { const d = pdRec(); return d && d.state === 'on' && Kit.now() < d.end ? d : null; };
  pdHas = (k, id) => { const d = pdOn(); if (!d) return false; const p = pdProd(d.id); return !!(p && p.give && (p.give[k] || []).indexOf(id) >= 0); };
  const ownsSet0 = Kit.eco.owns; Kit.eco.owns = id => ownsSet0(id) || (!pdReal && pdHas('set', id));
  const pdOnly = (k, id) => { if (!pdHas(k, id)) return false; pdReal++; try { return !(k === 'set' ? Kit.eco.owns(id) : owns(k, id)); } finally { pdReal--; } };
  const pdLeft = d => Math.max(1, Math.ceil((d.end - Kit.now()) / DAY));
  const pdName = d => { const p = pdProd(d.id); return p ? p.name : ''; };
  // Sıradaki hediye: oyuncuda olmayan ilk paket; ilk kez 7, sonra 30 günde bir 3 gün.
  function pdNext() {
    const d = pdRec(); if (pdOn()) return null;
    if (d && Kit.now() - (d.end || d.at || 0) < PD.ara * DAY) return null;
    const id = PD.liste.find(x => { const p = pdProd(x); return p && !p.owned() && !(d && (d.used || []).indexOf(x) >= 0); });
    return id ? { id: id, days: d ? PD.sonra : PD.ilk } : null;
  }
  // Seçili parçalar paketten geliyorsa ve gerçekten sahip değilse eskisine (varsayılana) döner.
  function pdRevert(p) {
    if (!p || !p.give) return; const a = aks(); pdReal++;
    try {
      for (const k in DEF) if (p.give[k] && p.give[k].indexOf(a[k].on) >= 0 && !owns(k, a[k].on)) a[k].on = DEF[k];
      if (p.give.set && p.give.set.indexOf(Kit.eco.p.set) >= 0 && !Kit.eco.owns(Kit.eco.p.set)) Kit.eco.p.set = 'lig';
    } finally { pdReal--; }
    Kit.eco.save();
  }
  // Süre doldu mu? Dolduysa parçalar geri alınır, satın alındıysa kaydedilir; bir kez sorulur.
  function pdTick(show) {
    const d = pdRec(); if (!d || d.state !== 'on') return;
    const p = pdProd(d.id);
    if (p && p.owned()) { d.state = 'alindi'; Kit.eco.save(); return; }
    if (Kit.now() < d.end) return;
    d.state = 'bitti'; d.ask = 1; pdRevert(p); if (S && S.G) { skin(S.G); S.render(); }
    if (show !== false) setTimeout(() => { if (!Kit.dlg.kind) pdEndDlg(); }, 600);
  }
  function pdItems(p) {
    const g = p.give || {}, n = (g.set || []).length + ['pul', 'zar', 'av', 'ses', 'tsk', 'bay'].reduce((s, k) => s + (g[k] || []).length, 0);
    return tx('{0} parça', n);
  }
  function pdEndDlg() {
    const d = pdRec(), p = d && pdProd(d.id); if (!p) return; d.ask = 0; Kit.eco.save();
    const P = Kit.eco.cfg.products;
    Kit.openDlg('<h2 id="dlgT">' + tx('Hediye süresi bitti') + '</h2><p>' + tx('{0} paketinin {1} günlük hediye süresi doldu. Parçalar geri alındı; seçtiklerin eski hâline döndü.', p.name, d.days) + '</p>'
      + '<p class="note">' + tx('Beğendiysen paketi satın alabilirsin. İstemezsen "Vazgeç" de, hiçbir ödeme alınmaz.') + '</p>'
      + '<div class="foot"><button class="btn" data-act="kapat" type="button">' + tx('Vazgeç') + '</button><button class="btn pri" data-act="urun" data-val="' + P.indexOf(p) + '" type="button" data-focus>' + tx('Satın al') + ' · ' + p.price + '</button></div>', 'pdbitti');
  }
  // Çarşının ve "Sahip olduklarım"ın en üstünde: süren hediye ya da sıradaki hediye teklifi
  function pdCard() {
    const d = pdOn(), P = Kit.eco.cfg.products;
    if (d) { const p = pdProd(d.id); return '<div class="pdkart"><b>🎁 ' + tx('Hediye paketin: {0}', p.name) + '</b><small>' + tx('{0} · {1} gün kaldı ({2} tarihine kadar). Bitince istersen satın alırsın, istemezsen geri alınır.', pdItems(p), pdLeft(d), new Date(d.end).toLocaleDateString(I18N.locale)) + '</small>'
      + '<span class="frb"><button class="btn sm" data-act="pd-iptal" type="button">' + tx('İptal et') + '</button><button class="btn sm pri" data-act="urun" data-val="' + P.indexOf(p) + '" type="button">' + tx('Satın al') + ' · ' + p.price + '</button></span></div>'; }
    const e = pdRec();
    if (e && e.state === 'bitti' && e.ask) { const p = pdProd(e.id); if (p && !p.owned()) return '<div class="pdkart"><b>🎁 ' + tx('Hediye süresi bitti: {0}', p.name) + '</b><small>' + tx('Parçalar geri alındı. Beğendiysen satın alabilirsin; istemezsen "Vazgeç" de, ödeme alınmaz.') + '</small>'
      + '<span class="frb"><button class="btn sm" data-act="pd-tamam" type="button">' + tx('Vazgeç') + '</button><button class="btn sm pri" data-act="urun" data-val="' + P.indexOf(p) + '" type="button">' + tx('Satın al') + ' · ' + p.price + '</button></span></div>'; }
    return '';
  }
  // Sonuç ekranında teklif (seviyeli maçtan sonra, oyuncu kabul ederse başlar)
  function pdOffer(G) {
    if (!G || !G.k || Kit.eco.p.full) return '';
    const n = pdNext(); if (!n) return '';
    const p = pdProd(n.id);
    return '<div class="pdkart"><b>🎁 ' + tx('Sana hediye: {0}, {1} gün', p.name, n.days) + '</b><small>' + tx('{0} · {1} gün boyunca bütün parçaları senin. Süre bitince istersen satın alırsın; istemezsen geri alınır, ödeme alınmaz.', pdItems(p), n.days) + '</small>'
      + '<span class="frb"><button class="btn sm" data-act="pd-red" data-val="' + n.id + '" type="button">' + tx('İstemiyorum') + '</button><button class="btn sm pri" data-act="pd-ac" data-val="' + n.id + ':' + n.days + '" type="button">' + tx('Hediyeyi aç') + '</button></span></div>';
  }
  Kit.on('pd-ac', b => {
    const [id, days] = b.dataset.val.split(':'), r = rec(), old = r.pd || {}, used = (old.used || []).concat([id]);
    r.pd = { id: id, days: +days, at: Kit.now(), end: Kit.now() + (+days) * DAY, state: 'on', used: used }; Kit.eco.save();
    Kit.sfx('coins'); Kit.buzz('big'); S.render(); S.showOwned(tx('{0} {1} gün boyunca senin. Parçaları buradan seçip kullanabilirsin.', pdProd(id).name, days));
  });
  Kit.on('pd-red', b => { const r = rec(), old = r.pd || {}; r.pd = { id: b.dataset.val, state: 'red', at: Kit.now(), end: Kit.now(), used: (old.used || []).concat([b.dataset.val]) }; Kit.eco.save(); b.closest('.pdkart').remove(); });
  Kit.on('pd-tamam', b => { const d = pdRec(); if (d) { d.ask = 0; Kit.eco.save(); } b.closest('.pdkart').remove(); });
  Kit.on('pd-iptal', () => { const d = pdRec(); if (!d) return; d.state = 'iptal'; d.end = Kit.now(); pdRevert(pdProd(d.id)); if (S.G) skin(S.G); S.render(); S.showShop(tx('Hediye paketi iptal edildi; parçalar geri alındı.')); });

  function offerPick(G) {
    const t = trial(); if (t) return { trial: t };
    const g = gunAcik(); if (g && curSet() === g.id) return { trial: { kind: 'set', id: g.id } };   // günün bedava tahtasıyla oynandı: beğendiyse alsın
    const r = rec(), o = r.of = r.of || { day: '', dn: 0, last: -99 }, games = Kit.eco.p.games || 0, today = Kit.today();
    if (o.day !== today) { o.day = today; o.dn = 0; }
    if (Kit.eco.p.full || games < 3 || o.dn >= 2 || games - o.last < 4 || Math.random() > 0.4) return null;
    const P = Kit.eco.cfg.products, list = ['zar_3b', 'tas_3b', 'av_karakter', 'salon_saray', 'masa', 'baslangic'].map(id => P.find(p => p.id === id)).filter(p => p && !(p.owned && p.owned()));
    if (!list.length) return null;
    o.dn++; o.last = games; Kit.eco.save();
    return { id: list[Math.floor(Math.random() * list.length)].id };
  }
  function offerHTML(G) {
    const of = G.offer; if (!of) return '';
    const P = Kit.eco.cfg.products;
    if (of.trial) {
      const k = of.trial.kind, id = of.trial.id;
      if (k === 'lux') return luxOwn() ? '' : '<div class="offer"><div class="it">' + itemPrev(k, id) + '<div class="tx"><b>' + tx('Beğendin mi?') + '</b><small>' + esc(itemName(k, id)) + '</small></div></div><div class="ob">'
        + '<button class="btn sm" data-act="lux" data-val="al" type="button">' + tx('Al') + '<span class="cost"><i class="inci"></i> ' + Kit.eco.ip(LUX_INCI) + '</span></button><button class="btn sm pri" data-act="urun" data-val="' + P.indexOf(LUXP) + '" type="button">' + LUXP.price + '</button></div></div>';
      const own = k === 'set' ? Kit.eco.owns(id) : owns(k, id); if (own) return '';
      const price = k === 'set' ? SETS[id].price : AKS[k][id].price;
      const pack = k === 'set' ? (G3L.find(x => x.id === id) || {}).p : TAS.find(t => t.top && t.give[t.kind].indexOf(id) >= 0 && !t.owned());   // tahtanın gerçek para karşılığı da sunulur
      return '<div class="offer"><div class="it">' + itemPrev(k, id) + '<div class="tx"><b>' + tx('Beğendin mi?') + '</b><small>' + esc(itemName(k, id)) + '</small></div></div><div class="ob">'
        + '<button class="btn sm" data-act="' + (k === 'set' ? 'set' : 'aks') + '" data-val="' + (k === 'set' ? id : k + ':' + id) + '" type="button">' + tx('Al') + '<span class="cost"><i class="inci"></i> ' + Kit.eco.ip(price) + '</span></button>'
        + (pack && P.indexOf(pack) >= 0 ? '<button class="btn sm pri" data-act="urun" data-val="' + P.indexOf(pack) + '" type="button">' + (k === 'set' ? pack.price : pack.name + ' · ' + pack.price) + '</button>' : '') + '</div></div>';
    }
    const p = P.find(x => x.id === of.id); if (!p || (p.owned && p.owned())) return '';
    const pic = p.id === 'av_karakter' ? '<i class="prev">' + avatarHTML('k_pasa', 'big') + avatarHTML('k_sultan', 'big') + '</i>' : p.id === 'zar_3b' ? '<i class="prev">' + zarIcon('z3altin', 0) + zarIcon('z3kristal', 1) + '</i>' : p.id === 'tas_3b' ? pulPrev('p3mucevher') : p.id === 'salon_saray' ? '<i class="prev ovit" style="background-image:url(' + IMG + 'vitrin/saray.webp)"></i>' : p.id === 'masa' ? '<i class="prev luxprev"></i>' : '<i class="prev"><i class="inci big"></i></i>';
    return '<div class="offer"><div class="it">' + pic + '<div class="tx"><b>' + p.name + '</b><small>' + p.desc + '</small></div></div><div class="ob"><button class="btn sm" data-act="carsi" type="button">' + tx('Çarşıda gör') + '</button><button class="btn sm pri" data-act="urun" data-val="' + P.indexOf(p) + '" type="button">' + p.price + '</button></div></div>';
  }
  // ---------- Çarşı: Sesler bölümü (anlatıcı ve taş sesi; her birinde Dinle) ----------
  const ICO_SND = '<svg viewBox="0 0 24 24" aria-hidden="true" width="26" height="26"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const playBtn = (kind, id) => '<button class="btn sm play" data-act="dinle" data-val="' + kind + ':' + id + '" type="button" aria-label="' + tx('Dinle') + '" title="' + tx('Dinle') + '"><svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16"><path d="M7 5l12 7-12 7z" fill="currentColor"/></svg></button>';
  const sesPrev = id => '<span class="sprev">' + (SES[id].av ? avatarHTML(SES[id].av, 'big') : '<i class="av big anon-v">' + ICO_SND + '</i>') + playBtn('ses', id) + '</span>';
  const tskPrev = id => '<span class="sprev"><i class="av big anon-v">' + ICO_SND + '</i>' + playBtn('tsk', id) + '</span>';
  const agzPrev = id => '<span class="sprev"><i class="av big anon-v agzv">' + (id === 'yok' ? ICO_SND : '<b>' + esc(AGZ[id].name.replace('✦ ', '').charAt(0)) + '</b>') + '</i>' + (id === 'yok' ? '' : playBtn('agz', id)) + '</span>';
  function sesShelf() {
    return '<div class="fld"><span>' + tx('Sesler') + '</span><div class="shop">' + TAS.filter(t => t.snd).map(packCard).join('') + '</div><p class="note">' + tx('Anlatıcı, maçın başında, çift gelince, kapı kurunca, mars ve oyun sonunda konuşur. Ayarlar\'dan "Seslendirme" kapatılabilir.') + '</p></div>'
      + shelf('ses', tx('Anlatıcı sesi'), sesPrev) + shelf('tsk', tx('Taş sesleri'), tskPrev)
      + (LANG === 'tr' ? shelf('agz', tx('Ağız'), agzPrev) + '<p class="note">' + tx('Ağız seçiliyken olayı yaşayan taraf konuşur: kazanan laf atar, kıran takılır, çift atan övünür. Maçın ağzını oyunu başlatan belirler.') + '</p>' : '');
  }
  Kit.on('dinle', b => {
    const q = b.dataset.val.split(':');
    if (q[0] === 'tsk') { const P = SND[q[1]]; if (!P) return; Kit.audio(); P.dice(); setTimeout(P.tak, 650); setTimeout(P.tak, 950); setTimeout(P.tik, 1350); return; }
    if (q[0] === 'agz') { const line = agzSec(q[1], 'kazandi'), h = AGZ_SES[q[1]] || [1, 1]; if (!line) return; Kit.voiceOpt = { rate: h[0], pitch: h[1] * .92, g: 'm', vi: 1 }; Kit.speak(line, 'now', true); setTimeout(applyVoice, 4000); return; }
    const v = SES[q[1]]; if (!v) return; Kit.voiceOpt = Object.assign({}, v.v, { files: sesFiles(q[1]) }); Kit.speak(v.L.mac_kazan, 'now', true); setTimeout(applyVoice, 4000);
  });
  function luxShelf() {
    const own = luxOwn(), on = luxOn();
    const btn = own ? '<button class="btn sm" data-act="lux" data-val="' + (on ? 'kapat' : 'ac') + '" type="button">' + (on ? tx('Kullanma') : tx('Kullan')) + '</button>'
      : (ui.luxTry ? '<button class="btn sm" data-act="lux" data-val="birak" type="button">' + tx('Denemeyi bitir') + '</button>' : '<button class="btn sm" data-act="lux" data-val="dene" type="button">' + tx('Dene') + '</button>')
        + '<button class="btn sm" data-act="lux" data-val="al" type="button">' + tx('Al') + '<span class="cost"><i class="inci"></i> ' + Kit.eco.ip(LUX_INCI) + '</span></button>';
    return '<div class="fld"><span>' + tx('Usta işi görünüm') + '</span><div class="shop"><div class="it fr"><i class="prev luxprev" aria-hidden="true"></i><div class="tx"><b>' + tx('Doku ve akşam masası') + '</b><small>'
      + (ui.luxTry ? tx('Şu an deniyorsun; uygulama kapanınca temel görünüme döner.') : tx('Temel görünüm bedavadır. Bu, tahtaya ahşap, keçe, kadife ve sedef dokusu, ekrana akşam masası ekler. Tam sürüm ve Koleksiyon paketinde de var.')) + '</small></div><span class="frb">' + btn + '</span></div></div></div>';
  }
  function zemFxShelf() {   // canlı zemin efektlerini aç / kapat (lüks salonlarla ortak ayar)
    if (!Object.keys(ZEM).some(id => ZEM[id].fx && owns('zem', id))) return '';
    const off = !!rec().ambOff;
    return '<div class="fld"><span>' + tx('Canlı efektler') + '</span><div class="shop"><div class="it"><div class="tx"><b>' + tx('Zeminde ışık, toz ve mum ışığı hareketleri') + '</b><small>' + tx('Eski telefonlarda pil için kapatabilirsin.') + '</small></div><button class="btn sm" data-act="amb" type="button">' + (off ? tx('Aç') : tx('Kapat')) + '</button></div></div></div>';
  }
  function ambShelf() {
    if (!ofTier(SETS, 'luks').some(id => Kit.eco.owns(id))) return '';
    const off = !!rec().ambOff;
    return '<div class="fld"><span>' + tx('Canlı efektler') + '</span><div class="shop"><div class="it"><div class="tx"><b>' + tx('Lüks salonlarda mum ışığı, yapraklar, ateş böcekleri') + '</b><small>' + tx('Eski telefonlarda pil için kapatabilirsin. Telefonun "hareketi azalt" ayarı açıksa kendiliğinden durur.') + '</small></div><button class="btn sm" data-act="amb" type="button">' + (off ? tx('Aç') : tx('Kullanma')) + '</button></div></div></div>';
  }
  Kit.on('amb', () => { const r = rec(); if (r.ambOff) delete r.ambOff; else r.ambOff = 1; Kit.eco.save(); el('gbAmb').dataset.sc = '-'; ambient(); applyZem(); S.showShop(); });
  Kit.on('lux', b => {
    const v = b.dataset.val, r = rec();
    if (v === 'al') { if (luxOwn()) return; if (!Kit.eco.spend(LUX_INCI)) { S.showShop(tx('Bunun için {0} <i class="inci"></i> gerekiyor, sende {1} var.', Kit.eco.ip(LUX_INCI), Kit.eco.p.inci)); return; } r.lux = 1; delete r.luxOff; ui.luxTry = false; Kit.sfx('take'); }
    else if (v === 'dene') ui.luxTry = true;
    else if (v === 'birak') ui.luxTry = false;
    else if (v === 'kapat') r.luxOff = 1;
    else if (v === 'ac') delete r.luxOff;
    Kit.eco.save(); Kit.eco.paint(); applyLux(); S.render(); S.showShop();
  });
  Kit.on('vip-giy', () => { if (!vipEsya()) return; const a = aks(); ['pul', 'zar', 'av'].forEach(k => { a[k].on = 'vip'; }); Kit.eco.useSet('vip'); Kit.eco.save(); Kit.sfx('take'); skin(S.G); S.render(); Kit.vip.show(); });
  Kit.on('aks', b => { const fromOwn = Kit.dlg.kind === 'sahip', fromVip = Kit.dlg.kind === 'vip';
    const q = b.dataset.val.split(':'), kind = q[0], id = q[1], a = aks(), it = AKS[kind][id];
    if (kind === 'pul' && it.ava) { if (!tasSahip(id + ':0')) return; tasUygula(0, id + ':0'); (fromOwn ? S.showOwned() : S.showShop()); return; }   // avatarlı pul tek taştır: kendi taşın olur
    if (!owns(kind, id)) { if (!Kit.eco.spend(it.price)) { S.showShop(tx('Bunun için {0} <i class="inci"></i> gerekiyor, sende {1} var.', Kit.eco.ip(it.price), Kit.eco.p.inci)); return; } a[kind].own.push(id); }
    a[kind].on = id; if (kind === 'pul') { delete a.pul.ben; delete a.pul.o; } endTry(kind); if (S && S.G) S.G['kendi_' + kind] = true; if (kind === 'agz' && S && S.G && S.G.mode !== 'online') { S.G.agiz = id; if (id !== 'yok') { Kit.settings.voice = true; Kit.saveSettings(); setTimeout(() => agzSoyle(id, 'basla', 1), 300); } }   // ağız maç içinde değişirse bu maça da geçer
    if (kind === 'ses') { Kit.settings.voice = true; Kit.saveSettings(); applyVoice(); }
    Kit.eco.save(); Kit.sfx('take'); skin(S.G); S.render(); (fromVip ? Kit.vip.show() : fromOwn ? S.showOwned() : S.showShop());
  });

  // Kurallar ve tanıtım için küçük resimler
  const miniDice = (a, b, cls) => '<span class="minid">' + dieHTML(a, cls || 'p0') + dieHTML(b, cls || 'p0') + '</span>';
  const miniCk = () => '<svg viewBox="0 0 220 100" aria-hidden="true" class="minick"><g class="mck p1" transform="translate(10 0)">' + Depth.markup(Depth.disc(50, 46, 40, { ring: true, depth: 0.12 }), '') + '</g><g class="mck p0" transform="translate(110 0)">' + Depth.markup(Depth.disc(50, 46, 40, { ring: true, depth: 0.12 }), '') + '</g></svg>';


  // ---------- Dersler: oyun, alıştırmadan önce dört kısa dersle öğretilir ----------
  // Her ders kurulu bir konum ve hazır zarla açılır, oyuncudan tek bir iş ister. Yanlış hamle oynanmaz, nedeni yazılır ve ders sürer; dersler geçilebilir.
  // setup(a, b, G): konumu kurar (a: oyuncunun, b: rakibin haneleri, herkes kendi yönünden: 0 ilk hane, 18-23 iç bölüm; G.bar kırık pullar) ve zarı döndürür.
  // ok(m): hamle derse uygun mu. bitti(G): ders tamamlandı mı. sonra(G): tamamlanınca tahtada gösterilen rakip yanıtı. joker: derste joker düğmesi açık.
  const nDice = (a, b) => (a === b ? { kind: 'd', start: a, v: a, cnt: 4, tek: 1, rem: [a, a, a, a] } : { kind: 'n', a: Math.max(a, b), b: Math.min(a, b), rem: [Math.max(a, b), Math.min(a, b)] });
  const DERS = [
    { ad: tx('Kapı kur'), metin: tx('Klasik tavlada bütün pullarını ilk toplayan kazanır. Pullar kendi iç bölümüne, yani son altı haneye yürür. İki ya da daha çok pulun durduğu hane kapıdır: rakip oraya giremez. Zarların 3 ve 1. 8. hanedeki bir pulu 3 ile, 6. hanedeki bir pulu 1 ile 5. haneye götürüp kapı kur.'), gorev: tx('Ders 1: 3 ve 1 ile 5. hanede kapı kur.'),
      setup: (a, b) => { a[0] = 2; a[11] = 5; a[16] = 3; a[18] = 5; b[0] = 2; b[11] = 5; b[16] = 3; b[18] = 5; return nDice(3, 1); }, ok: m => m.t === 19 && (m.f === 16 || m.f === 18),
      yanlis: tx('Bu hamle derse uymuyor. 8. hanedeki bir pulu 3 ile, 6. hanedeki bir pulu 1 ile 5. haneye götür.'), bitti: G => G.pts[0][19] >= 2,
      sonuc: tx('Kapı kurdun: 5. hane artık rakibe kapalı. Kendi iç bölümündeki kapılar rakibin kırık pulunun girişini de zorlaştırır.') },
    { ad: tx('Kırma'), metin: tx('Tek duran pul açıktadır: rakip üstüne gelirse onu kırar. Kırılan pul ortaya çıkar ve bütün yolu baştan yürür. Rakibin açıkta bir pulu var; zarların 5 ve 3. Pulunu 5 ile yürütüp rakibin pulunu kır.'), gorev: tx('Ders 2: 5 ile rakibin açık pulunu kır, sonra 3\'ü oyna.'),
      setup: (a, b) => { a[10] = 2; a[18] = 13; b[8] = 1; b[18] = 14; return nDice(5, 3); }, ok: m => S.G.bar[1] > 0 || m.t === 15,
      yanlis: tx('Önce 5 ile rakibin açık pulunu kır.'), bitti: G => G.bar[1] > 0 && !R.options(G).length,
      sonuc: tx('Kırdın: rakibin pulu ortaya çıktı. O pul senin iç bölümünden yeniden girmeden rakip başka pul oynatamaz. Sen de açıkta pul bırakmamaya bak.') },
    { ad: tx('Kırık pulu sok'), metin: tx('Pulun kırılırsa önce onu sokarsın: kırık pul rakibin iç bölümünden girer, girmeden başka pul oynamaz. Zarların 4 ve 2. 2 ile gireceğin hane rakibin kapısı; 4 ile gir, sonra 2\'yi oyna.'), gorev: tx('Ders 3: kırık pulu 4 ile sok, sonra 2\'yi oyna.'),
      setup: (a, b, G) => { G.bar[0] = 1; a[11] = 5; a[16] = 3; a[18] = 6; b[23] = 3; b[22] = 3; b[12] = 9; return nDice(4, 2); }, ok: m => (m.f === R.BAR ? m.t === 3 : S.G.bar[0] === 0),
      yanlis: tx('Önce kırık pulu 4 ile sok; 2 ile gireceğin hane kapalı.'), bitti: G => G.bar[0] === 0 && !R.options(G).length,
      sonuc: tx('Pulun girdi. Rakibin iç bölümü kapıyla dolarsa kırık pul bekler ve zarların yanar; o yüzden kırılmamak önemlidir.') },
    { ad: tx('Toplama'), metin: tx('On beş pulun hepsi iç bölümüne girince toplamaya başlarsın. Zar büyük gelirse en gerideki pul toplanır. Zarların 6 ve 4: 6 ile en gerideki pulunu topla, 4\'ü de oyna.'), gorev: tx('Ders 4: pul topla.'),
      setup: (a, b) => { a[19] = 3; a[21] = 4; a[23] = 8; b[5] = 15; return nDice(6, 4); }, ok: () => true,
      yanlis: tx('Bu hamle derse uymuyor.'), bitti: G => G.off[0] >= 1 && !R.options(G).length,
      sonuc: tx('Pullarını ilk toplayan oyunu kazanır: 1 puan. Rakip hiç pul toplayamadan bitirirsen mars olur, 2 puan. Maç, ligin puanına ilk ulaşanın. Şimdi Şoför Bey seni bekliyor.') }];
  function lessonGame(i) {
    const d = DERS[i]; if (!d) { lessonEnd(); return; }
    Kit.gen++; Kit.closeDlg(); clearTimeout(ui.autoT); clearTimeout(ui.aiT);
    const G = R.create({ mode: 'ai', k: 0, stage: null }), a = new Array(24).fill(0), b = new Array(24).fill(0);
    G.mode = 'ai'; G.k = 0; G.fee = 0; G.prize = 0; G.players.forEach(p => { p.name = tx(p.name); });
    G.ders = i; G.open = null; G.plan = null; G.roller = 0; G.turn = 0; G.tn = 6; G.bar = [0, 0]; G.pts = [a, b]; G.dice = d.setup(a, b, G);
    G.off = [0, 1].map(P => 15 - G.pts[P].reduce((x, y) => x + y, 0) - G.bar[P]);
    S.G = G; window.GAME.reset(G); S.say(''); S.render();
    rec().ders = i; Kit.eco.save(); if (Kit.olc) Kit.olc('ders_basla', { i: i + 1 });   // v52 ölçüm: derslerin nerede bırakıldığı
    Kit.openDlg('<p class="tstep">' + tx('Ders {0} / {1}', i + 1, DERS.length) + '</p><h2 id="dlgT">' + d.ad + '</h2><p>' + d.metin + '</p><div class="foot"><button class="btn" data-act="ders-bitti" type="button">' + tx('Dersleri geç') + '</button><button class="btn pri" data-act="kapat" type="button" data-focus>' + tx('Başla') + '</button></div>', 'ders');
  }
  function lessonDone(G) {
    const i = G.ders, last = i >= DERS.length - 1; if (S.G !== G) return;
    rec().ders = i + 1; Kit.eco.save(); Kit.sfx('good'); if (Kit.olc) Kit.olc('ders_tamam', { i: i + 1 });
    Kit.openDlg('<p class="tstep">' + tx('Ders {0} / {1}', i + 1, DERS.length) + '</p><h2 id="dlgT">' + tx('Doğru!') + '</h2><p>' + DERS[i].sonuc + '</p><div class="foot">' + (last ? '<button class="btn pri" data-act="ders-bitti" type="button" data-focus>' + (rec().askida ? tx('Maça dön') : tx('Alıştırmaya başla')) + '</button>'
      : '<button class="btn" data-act="ders-bitti" type="button">' + tx('Dersleri geç') + '</button><button class="btn pri" data-act="ders" data-val="' + (i + 1) + '" type="button" data-focus>' + tx('Sonraki ders') + '</button>') + '</div>', 'ders', { sticky: true });
  }
  // Dersler bitti ya da geçildi: bir daha kendiliğinden açılmaz, alıştırma oyunu başlar.
  function lessonEnd() {
    if (Kit.olc) Kit.olc('ders_cikis', { son: rec().ders || 0, ilk: rec().okul ? 0 : 1 });   // son: tamamlanan ders sayısı; ilk: ilk açılış dersleri mi
    rec().okul = 1;
    const back = rec().askida; delete rec().askida; Kit.eco.save();
    if (back) { Kit.gen++; Kit.closeDlg(); S.G = back; window.GAME.reset(back); S.say(tx('Eğitim bitti; maçın kaldığı yerden sürüyor.')); S.render(); S.proceed(); adSor(); return; }
    S.opts.train = true; S.startGame(); adSor();
  }
  // Gulbaha v81'den (Ters Tavla v83). Eğitimden sonra bir kez: oyuncu adını yazar; ad "Sen" yerine görünür. Boş bırakılırsa "Sen" kalır. Ad yalnız cihazda tutulur.
  function adSor(n) {
    const r = rec(); if (r.adSordu || Kit.adTemiz(r.myName)) return;
    n = n || 0;
    setTimeout(() => {
      if (n > 20 || Kit.adTemiz(r.myName)) return;
      if (Kit.dlg.kind || !S.G || S.G.ders != null) { adSor(n + 1); return; }   // başka pencere açıksa (hediye, teklif) kapanınca sorulur
      r.adSordu = 1; Kit.eco.save();
      Kit.openDlg('<h2 id="dlgT">' + tx('Eğitim bitti! Adın ne?') + '</h2><p>' + tx('Adını yaz; oyunda "Sen" yerine adın görünür. Sonra Yeni oyun penceresinden değiştirebilirsin.') + '</p>'
        + '<div class="fld"><label for="adSorInp">' + tx('Adın') + '</label><input class="adin" id="adSorInp" type="text" maxlength="16" autocomplete="off" spellcheck="false" placeholder="' + esc(tx('Sen')) + '" aria-label="' + esc(tx('Adın')) + '"></div>'
        + '<div class="foot"><button class="btn" data-act="ad-gec" type="button">' + tx('Şimdilik geç') + '</button><button class="btn pri" data-act="ad-kaydet" type="button">' + tx('Kaydet') + '</button></div>', 'adsor', { sticky: true });
      const inp = document.getElementById('adSorInp'); if (inp) { inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); adKaydet(); } }); setTimeout(() => inp.focus({ preventScroll: true }), 60); }
    }, n ? 1500 : 500);
  }
  function adKaydet() {
    const inp = document.getElementById('adSorInp'), v = Kit.adTemiz(inp ? inp.value : '');
    if (!v) { if (inp) { inp.focus(); } Kit.toast(tx('Adını yaz ya da Şimdilik geç düğmesine dokun.'), 2500); return; }
    rec().myName = v; Kit.eco.save(); Kit.closeDlg();
    const G = S.G; if (G && G.mode === 'ai' && G.players && G.players[0]) { G.players[0].name = v; S.render(); }
    Kit.toast(tx('Merhaba {0}! Adını Yeni oyun penceresinden değiştirebilirsin.', v), 3500);
  }
  Kit.on('ad-kaydet', adKaydet);
  Kit.on('ad-gec', () => { Kit.closeDlg(); Kit.toast(tx('Adını istediğin zaman Yeni oyun penceresinden yazabilirsin.'), 3500); });
  // Eğitim düğmesi: dersler baştan açılır. 1. seviyede süren maç bekletilir, dersler bitince ya da geçilince kaldığı yerden sürer.
  function lessonStart() {
    const G = S.G;
    if (G && G.k && G.ders == null && !R.over(G)) { clearTimeout(ui.autoT); clearTimeout(ui.aiT); rec().askida = JSON.parse(JSON.stringify(G)); }
    else delete rec().askida;
    Kit.eco.save(); lessonGame(0);
  }
  Kit.on('ders', b => lessonGame(+b.dataset.val));
  Kit.on('ders-bitti', lessonEnd);

  window.GAME = {
    name: 'LİMUZİN TAVLA',
    mark: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3.5" width="20" height="17" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M5 5.5l2 6 2-6zM10.5 5.5l2 6 2-6zM16 18.5l2-6 2 6zM5 18.5l2-6 2 6z" fill="currentColor"/><circle cx="18" cy="8" r="2.3" fill="currentColor"/></svg>',
    stages: R.STAGES, ligs: R.LIGS,
    newExtra: () => izDugme(),
    resultExtra: G => (tkyListe().length ? '<p><button class="btn" data-act="tky-son" data-val="0" type="button">' + tx('Son oyunun tekrarını izle') + '</button></p>' : ''),
    // Maç uzunluğu (kullanıcı, 21 Kasım 2026): Zor ve Usta'da tam maç ya da kısaları; giriş ve ödül orana göre (kit/shell.js boyOf).
    // Maç uzunluğu (kullanıcı, 21 Kasım 2026: Zor ve Usta'da kısa maç da olsun, oyuncu seçsin): tam maç ya da 3 puanlık kısa maç; giriş ve ödül orana göre (kit/shell.js boyOf).
    // Bu oyunda maç puanı küçük ama oyunlar uzun: Usta'da tam maç ortalama 9 oyun sürer.
    boylar(k) { const st = R.STAGES[k]; if (!st || st.lig < 3) return null; const t = st.target;
      return [['tam', t, 1, tx('{0} puan', t)], ['yarim', 3, 3 / t, tx('{0} puan', 3)]]; },
    // Çevrimdışı kapsam (kullanıcı, 28 Kasım 2026: "Gulbaha ile aynı"): herkese alıştırma ve Basit ligin 1. seviyesi; Kulüp (VIP) üyesine Basit ligin
    // bütün seviyeleri. Çevrimdışı seviyeli maçta giriş alınır, kazanç çevrimdışı kesede kalır, ilerleme yazılmaz (kit/shell.js).
    cevrimdisi: (k, uye) => !!R.STAGES[k] && R.STAGES[k].lig === 1 && (k === 1 || !!uye),
    cevrimdisiNot: tx('Çevrimdışıyken alıştırma ve Basit ligin 1. seviyesi oynanır. Kulüp üyeleri Basit ligin bütün seviyelerini oynar.'),
    trainDesc: tx('Alıştırma. Tek oyun, acemi Şoför Bey\'e karşı. Zar kendiliğinden atılır, oynanabilen pullar, kırılabilecek pulların ve kırabileceğin rakip pullar işaretlenir; ipucu bedava. Ücretsizdir; ilerleme ve ödül kazandırmaz. İlk açılışta dört kısa dersle başlar.'),
    sets: SETS,
    aks: AKS,   // kit/donem.js (dönem vitrini) çarşıdaki öğeleri döneme bağlar
    // Ekonomi: Çintemani'de ölçülen başlangıç sayıları. Bu oyunda puan küçük (maç başına en çok 30) olduğu için galibiyet ustalık puanı yükseltildi.
    eco: { openCost: [0, 0, 8, 12, 20, 25, 30, 45, 55, 65, 90, 110, 130], xpWin: 40, products: PRODUCTS },
    badges: [
      { id: 'mars', name: tx('Mars'), desc: tx('Bir oyunu marsla kazan: pullarını bitirdiğinde rakip hiç pul toplamamış olsun.'), test: (p, res) => !!res.G && res.G.mars[0] > 0 },
      { id: 'kirma', name: tx('Avcı'), desc: tx('Bir maçta rakibin {0} pulunu kır.', 5), test: (p, res) => !!res.G && res.G.kirma[0] >= 5 },
      { id: 'temiz', name: tx('Ezici üstünlük'), desc: tx('Rakip hedefin yarısına ulaşamadan maçı kazan.'), test: (p, res) => !!res.G && !!res.won && res.G.players[1].score * 2 < res.G.target }],
    ek: { ad: 'Limuzin Tavla', seviye: 4, gorevler: [{ id: 'cift', ad: tx('{0} kez çift at', 3), n: 3, akce: 40 }, { id: 'kirik', ad: tx('Rakibin {0} pulunu kır', 3), n: 3, akce: 40 }, { id: 'mars', ad: tx('Bir oyunu marsla kazan'), n: 1, inci: 2 }] },   // kit/ek.js ayarı: arkadaş listesinin açıldığı seviye, oyuna özel günlük görevler
    // Arkadaşa hediye (kit/ek.js): hediye edilebilen her şey, adı, inci bedeli ve önizlemesiyle
    // "Sahip olduklarım" sekmesi: oyuncunun sahip olduğu her şey, türüne göre; seçili olan "Kullanılıyor", ötekiler "Kullan"
    sahip: () => {
      pdTick(false);
      const a = aks(), grp = (title, ids, all, row) => ids.length ? '<div class="fld"><span>' + title + ' <small class="cnt">' + ids.length + ' / ' + all + '</small></span><div class="shop">' + ids.map(row).join('') + '</div></div>' : '';
      const use = (on, act, val) => on ? '<button class="btn sm" type="button" disabled>' + tx('Kullanılıyor') + '</button>' : '<button class="btn sm pri" data-act="' + act + '" data-val="' + val + '" type="button">' + tx('Kullan') + '</button>';
      const setIds = Object.keys(SETS).filter(id => Kit.eco.owns(id));
      let h = grp(tx('Tahtalar'), setIds, Object.keys(SETS).length, id => '<div class="it">' + window.GAME.setPreview(id) + '<div class="tx"><b>' + esc(SETS[id].name) + '</b>' + (pdOnly('set', id) ? '<small>' + tx('Hediye · {0} gün', pdLeft(pdOn())) + '</small>' : '') + '</div>' + use(Kit.eco.p.set === id, 'set', id) + '</div>');
      const kinds = [['pul', tx('Pullar'), pulPrev], ['zar', tx('Zarlar'), zarPrev], ['av', tx('Avatar'), id => avatarHTML(id, 'big')], ['ses', tx('Anlatıcı sesi'), sesPrev], ['tsk', tx('Taş sesleri'), tskPrev], ['agz', tx('Ağız'), agzPrev], ['bay', tx('Bayraklar'), GV.flagPrev], ['zem', tx('Masa zemini'), zemPrev]];
      let n = setIds.length;
      kinds.forEach(([k, title, prev]) => {
        const L = AKS[k], ids = Object.keys(L).filter(id => owns(k, id)); n += ids.length;
        h += grp(title, ids, Object.keys(L).length, id => '<div class="it">' + prev(id) + '<div class="tx"><b>' + esc(L[id].name) + '</b>' + (pdOnly(k, id) ? '<small>' + tx('Hediye · {0} gün', pdLeft(pdOn())) + '</small>' : L[id].tier === 'foto' ? '<small>' + tx('3B') + '</small>' : L[id].tier === 'luks' ? '<small>' + tx('Lüks') + '</small>' : L[id].vip ? '<small>' + tx('VIP') + '</small>' : '') + '</div>' + use(a[k].on === id, 'aks', k + ':' + id) + '</div>');
      });
      const emo = Kit.ek.ifadeSahip ? Kit.ek.ifadeSahip() : []; n += emo.length;
      if (emo.length) h += '<div class="fld"><span>' + tx('İfade paketleri') + ' <small class="cnt">' + emo.length + '</small></span><div class="shop">' + emo.map(pk => '<div class="it"><i class="ekemo" aria-hidden="true">' + pk.e.slice(0, 3).join('') + '</i><div class="tx"><b>' + pk.ad + '</b><small>' + pk.e.join(' ') + '</small></div><span class="ok">✓</span></div>').join('') + '</div></div>';
      // Üyelik, süren sezon bileti ve parayla alınan kalıcı ürünler (reklamsız oyun dahil)
      const E = Kit.eco, sub = Kit.ek.uye && Kit.ek.uye(), P = E.cfg.products.filter(p => !p.sub && !(p.inci && p.cons) && ((p.owned && p.owned()) || (p.permanent && E.p.full) || (p.noAds && (E.p.noAds || E.p.full))));
      const row = (b, small, end) => '<div class="it"><div class="tx"><b>' + b + '</b><small>' + small + '</small></div>' + (end || '<span class="ok">✓</span>') + '</div>';
      if (sub || P.length) h += '<div class="fld"><span>' + tx('Satın aldıkların') + '</span><div class="shop">'
        + (sub ? '<div class="it">' + avatarHTML('vip', 'big vipf') + '<div class="tx"><b>' + tx('Kulüp üyeliği (VIP)') + '</b><small>' + tx('Etkin · {0} gün kaldı', Kit.ek.kalan()) + '</small></div><button class="btn sm vipb" data-act="vip" type="button">' + tx('VIP Salon') + '</button></div>' : '')
        + P.map(p => row(p.name, p.cons ? tx('Bu sezon geçerli.') : (p.desc || ''))).join('') + '</div></div>';
      n += P.length + (sub ? 1 : 0);
      return pdCard() + (ozList().length ? ozCard() : '') + '<p class="note">' + tx('Toplam {0} parça. Seçtiğin her şey bütün maçlarda kullanılır; tek maçlık hediye denemeleri burada görünmez.', n) + '</p>' + h;
    },
    hediyeler: () => {
      const L = [], add = (k, g, list, prev) => Object.keys(list).forEach(id => { const it = list[id]; if (it.price > 0 && !it.pk) L.push({ k: k, id: id, g: g, name: it.name, price: it.price, prev: prev ? prev(id) : '' }); });
      add('set', tx('Tahtalar'), SETS, id => window.GAME.setPreview(id)); add('pul', tx('Pullar'), PUL, pulPrev); add('zar', tx('Zarlar'), ZAR, zarPrev);
      add('av', tx('Avatar'), AV, id => avatarHTML(id, 'big')); add('ses', tx('Anlatıcı sesi'), SES, null); add('tsk', tx('Taş sesleri'), TSK, null); add('bay', tx('Bayraklar'), BAY, GV.flagPrev);
      return L;
    },
    // VIP Salon'daki "VIP görünüm" rafı (kit/vip.js): tahta, pul, zar, avatar; hepsini birden giydiren düğme
    vipRaf: () => {
      const a = aks(), use = (on, act, val) => on ? '<button class="btn sm" type="button" disabled>' + tx('Kullanılıyor') + '</button>' : '<button class="btn sm pri" data-act="' + act + '" data-val="' + val + '" type="button">' + tx('Kullan') + '</button>';
      const all = Kit.eco.p.set === 'vip' && a.pul.on === 'vip' && a.zar.on === 'vip' && a.av.on === 'vip';
      return '<div class="shop"><div class="it">' + window.GAME.setPreview('vip') + '<div class="tx"><b>' + esc(VIPSET.name) + '</b><small>' + tx('VIP masalarında her zaman bu tahta.') + '</small></div>' + use(Kit.eco.p.set === 'vip', 'set', 'vip') + '</div>'
        + '<div class="it">' + pulPrev('vip') + '<div class="tx"><b>' + esc(PUL.vip.name) + '</b></div>' + use(a.pul.on === 'vip', 'aks', 'pul:vip') + '</div>'
        + '<div class="it">' + zarPrev('vip') + '<div class="tx"><b>' + esc(ZAR.vip.name) + '</b></div>' + use(a.zar.on === 'vip', 'aks', 'zar:vip') + '</div>'
        + '<div class="it">' + avatarHTML('vip', 'big vipf') + '<div class="tx"><b>' + esc(AV.vip.name) + '</b><small>' + tx('Avatarına altın çerçeve her zaman eklenir.') + '</small></div>' + use(a.av.on === 'vip', 'aks', 'av:vip') + '</div></div>'
        + (all ? '' : '<button class="btn vipbtn" data-act="vip-giy" type="button">' + tx('Hepsini birden kullan') + '</button>');
    },
    // Seslendirme betiği için: her anlatıcının kimliği, adı ve Türkçe sözleri (betik/sozler.json bundan üretilir)
    sozDene: (ev, args) => sozSec(ev, args),   // sınama kancası: anlatıcının bir sonraki sözü
    skorDene: G => skorSozu(G),
    sesSozleri: () => Object.keys(SES).map(id => ({ id: id, ad: SES[id].name, sozler: SES[id].L })),
    hediyeSahip: (k, id) => k === 'set' ? Kit.eco.owns(id) : owns(k, id),
    hediyeVer: (k, id) => { if (k === 'set') { if (Kit.eco.p.sets.indexOf(id) < 0) Kit.eco.p.sets.push(id); } else { const a = aks()[k]; if (a.own.indexOf(id) < 0) a.own.push(id); } Kit.eco.save(); if (S && S.G) { skin(S.G); S.render(); } },
    lessons: () => { if (!rec().okul) lessonGame(Math.min(DERS.length - 1, rec().ders || 0)); },   // kısa turdan sonra kabuk çağırır
    closeGap: 3,
    create: R.create, valid: R.valid, seat: R.seat, over: R.over,
    // Seviyeli maçın sonunda bir kez: yıldızlar. 1: maçı kazan; 2: rakip hedefin yarısına ulaşamadan kazan; 3: maçta en az bir kapılı mars yap. Her yeni yıldız 1 inci verir.
    assisted: G => leveled(G) && !!G.yardim,
    settle(G, res) {
      if (!G.k || G.mode !== 'ai') return;
      G.offer = offerPick(G);
      const yw = !!G.yardim && res.winner === 0;   // yardımlı galibiyet: görev, sezon ve yıldız saymaz
      Kit.ek.mac(res.winner === 0 && !yw); if (G.mars[0] > 0) Kit.ek.olay('mars', G.mars[0]); if (G.kirma[0] > 0) Kit.ek.olay('kirik', G.kirma[0]);   // görevler, kumbara, sezon puanı
      const st = stars(), r = rec(); r.mars = (r.mars || 0) + G.mars[0]; r.kirdi = (r.kirdi || 0) + G.kirma[0];
      G.stars = res.winner === 0 && !yw ? 1 + (G.players[1].score * 2 < G.target ? 1 : 0) + (G.players[1].score === 0 ? 1 : 0) : 0;
      G.starNew = Math.max(0, G.stars - (st[G.k] || 0));
      if (G.starNew) { st[G.k] = G.stars; Kit.eco.earn('inci', G.starNew); paintStars(); }
    },
    result(G) {
      const r = R.result(G), human = r.winner != null && G.players[r.winner].type === 'human';
      r.rows = [[tx('Kazanılan oyun'), G.won[0] + ' : ' + G.won[1]], [tx('Mars'), G.mars[0] + ' : ' + G.mars[1]], [tx('Kırılan pul'), G.kirma[0] + ' : ' + G.kirma[1]], [tx('Kırılan pul'), G.kirma[1] + ' : ' + G.kirma[0]], [tx('Son oyun'), (G.end ? esc(whyText(G, G.end)) + ' · ' + esc(puanYazi(G, G.end)) : ptsText(G.end))]];
      if (G.end && !G.puanDendi) { G.puanDendi = 1; puanSesi(G, G.end, 1400); }   // v39: maçı bitiren oyunun puanı da söylenir (bir kez)
      if (leveled(G) && G.yardim) r.rows.push([tx('Yapay zeka yardımı'), G.yardim === 'tam' ? tx('Tam yardım') : tx('Yardım')]);
      if (G.stars != null) {
        r.rows.push([tx('Yıldız'), '<b class="stars">' + starStr(G.stars) + '</b>' + (G.starNew ? ' +' + G.starNew + ' <i class="inci"></i>' : '')]);
        if (G.stars < 3) r.rows.push([tx('Üç yıldız için'), tx('rakip {0} puana ulaşamadan kazan; rakibe hiç puan vermeden kazan', Math.ceil(G.target / 2))]);
      }
      r.extra = pdOffer(G) || offerHTML(G);
      if (human) r.extra = (r.extra || '') + '<p class="note cheer">' + (G.mode === 'local' ? tx('Tebrikler, {0}!', esc(G.players[r.winner].name)) : tx('Tebrikler! Maçı {0} – {1} kazandın.', G.players[0].score, G.players[1].score)) + '</p>';
      return r;
    },
    stats: p => { const r = p.rec || {}; return [[tx('Mars'), r.mars || 0], [tx('Kırdığın pul'), r.kirdi || 0]]; },
    setPreview: id => {
      const st = SETS[id], v = id === 'lig' ? V.gul : st.vars, pid = 'pv-' + id;
      if (st && st.thumb) return '<i class="sw swb swimg" aria-hidden="true" style="background-image:url(' + st.thumb + ')"></i>';
      let t = ''; for (let k = 0; k < 4; k++) { const x = 6 + k * 8 + (k > 1 ? 4 : 0); t += '<path d="M' + x + ' 5h6l-3 9zM' + x + ' 25h6l-3-9z" fill="' + (k % 2 ? v['--pt-b'] : v['--pt-a']) + '"/>'; }
      const pat = st && st.pat ? GV.pattern(st.pat, pid, st.patc) : '';
      return '<i class="sw swb" aria-hidden="true"><svg viewBox="0 0 44 30"><defs>' + pat + '</defs><rect width="44" height="30" rx="4" fill="' + v['--frame'] + '"/>' + (pat ? '<rect width="44" height="30" rx="4" fill="url(#' + pid + ')" opacity="' + Math.max(0.5, +v['--pat-f'] || 0) + '"/>' : '') + '<rect x="4" y="3" width="17" height="24" fill="' + v['--field'] + '"/><rect x="23" y="3" width="17" height="24" fill="' + v['--field'] + '"/>' + t + (st && (st.tier === 'luks' || st.vip) ? '<path d="M38 2l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3z" fill="#f0c860"/>' : '') + '</svg></i>';
    },
    shopTop: () => { pdTick(false); return pdCard() + ozCard() + vitrinShelf(); },
    // Kategorili çarşı (kit/shell.js): her sekmenin içeriği. Tahtalar sekmesine çekirdek "Bütün tahtalar" ızgarasını, İnci ve üyelik sekmesine Mağaza'yı ekler.
    shopCat: cat => {
      pdTick(false);
      const bedava = Kit.shell.bedavaInci();
      if (cat === 'tahta') return gunKart() + ozCard() + vitrinShelf('tahta') + luxShelf() + ambShelf();
      if (cat === 'zemin') return '<p class="note">' + tx('Tahtanın çevresinde görünen masa zemini. Canlı olanlar yavaşça hareket eder.') + '</p>' + topPacks(['zem'], tx('Zemin paketleri')) + shelf('zem', tx('Bütün zeminler'), zemPrev, 1) + zemFxShelf();
      if (cat === 'pul') return tasKart() + zarKart() + topPacks(['pul', 'zar'], tx('✦ 3B paketler')) + tasShelf() + shelf('pul', tx('Pullar'), pulPrev, 1) + shelf('zar', tx('Zarlar'), zarPrev, 1) + shelf('bay', tx('Bayraklı pul için bayrak'), GV.flagPrev, 1);
      if (cat === 'av') return topPacks(['av'], tx('Avatar paketleri')) + shelf('av', tx('Tintema koleksiyonu'), id => avatarHTML(id, 'big'), 1, id => AV[id].tier === 'tintema')
        + shelf('av', tx('Bütün avatarlar'), id => avatarHTML(id, 'big'), 1, id => AV[id].tier !== 'tintema') + Kit.ek.raf();
      if (cat === 'ses') return sesShelf();
      if (cat === 'inci') return bedava;   // jokerler bu oyuna özgü tek raf: Gulbaha'nın rafları aynen durur, joker rafı "İnci ve üyelik" sekmesinin sonundadır
      return pdCard() + gunKart() + ozCard() + vitrinShelf('tahta') + karmaShelf() + bedava;   // Öne çıkan (Gulbaha ile aynı; kullanıcı, 22 Kasım 2026: "Gulbaha mağazanın aynısını kur")
    },
    shopExtra: () => shelf('zem', tx('Masa zemini · tahtanın çevresi'), zemPrev) + luxShelf() + ambShelf() + karmaShelf() + tasShelf() + sesShelf() + shelf('pul', tx('Pullar'), pulPrev) + shelf('zar', tx('Zarlar'), zarPrev) + shelf('av', tx('Avatar'), id => avatarHTML(id, 'big')) + shelf('bay', tx('Bayraklar'), GV.flagPrev) + Kit.ek.raf()
      + Kit.shell.bedavaInci()
      + '',   // joker rafı en sonda (eski tek sayfalık çarşı)
    profileExtra: () => '<p><button class="btn" data-act="sahip" type="button">' + tx('Sahip olduklarım') + '</button> <button class="btn" data-act="tky-liste" type="button">' + tx('Oyun tekrarları') + '</button></p>' + izAyar() + Kit.ek.profil(),

    mount(shell) {
      S = shell; Depth.install(); paintStars(); ozBuild(); voxBtn(); if (Kit.eco.p && /^ozel/.test(Kit.eco.p.set)) Kit.eco.applySet();
      $('#stage').innerHTML = '<div class="gb" id="gb"><div id="gbSvg"></div><div id="gbAmb" aria-hidden="true"></div><div id="gbPieces"></div><div id="gbGhosts"></div><div id="gbDice"></div><div id="gbTurn" hidden></div>'
        + '<div class="vname" id="gbName1"></div><div class="vname" id="gbName0"></div><div id="gbBoom"></div><div class="passban" id="gbPass" role="status" aria-live="polite" hidden></div>'
        + '<button type="button" class="cbtn" id="gbRoll" hidden>' + tx('Zar at') + '</button><button type="button" class="cbtn alt" id="gbDone" hidden>' + tx('Hamlem bitti') + '</button><div id="gbHits"></div>'
        + '<div class="gend" id="gbEnd" hidden><canvas id="gbFx"></canvas><div class="card"><p class="eyebrow" id="gbEndEyebrow"></p><p class="stamp" id="gbEndStamp" hidden></p><p class="big" id="gbEndBig"></p><p class="sub" id="gbEndSub"></p><p class="tally" id="gbEndTally"></p>'
        + '<button type="button" class="btn pri" id="gbNext">' + tx('Sıradaki oyun') + '</button><button type="button" class="lnk gbrep" id="gbRep">' + tx('Bu oyunun tekrarını izle') + '</button></div></div></div>';
      gb = el('gb'); gb.setAttribute('role', 'group'); gb.setAttribute('aria-label', tx('Oyun tahtası'));
      // v48 (kullanıcı, 26 Kasım 2026: "Oyunu kazandın yazısı tavlanın altında kalıyor"): 3B katman (#gb3d) tahtanın üstünde çizildiği için tahtanın
      // içindeki oyun sonu penceresini ve pas şeridini örtüyordu. İkisi sahneye (tahtanın kardeşi) taşınır, 3B katmanın üstünde durur; eğilmezler.
      for (const id of ['gbEnd', 'gbPass']) { const e = el(id); if (e) $('#stage').appendChild(e); }
      const hits = el('gbHits'), pieces = el('gbPieces');
      for (let g = 0; g < 24; g++) {
        const b = document.createElement('button'), top = g < 12, col = top ? 11 - g : g - 12;
        b.type = 'button'; b.className = 'hit'; b.id = 'gbHit' + g;
        b.addEventListener('click', () => tap(g)); hits.appendChild(b);
      }
      for (const P of [0, 1]) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'hit tray'; b.id = 'gbTray' + P; b.setAttribute('aria-label', tx('Toplama yeri'));
        b.addEventListener('click', () => tapTray(P)); hits.appendChild(b);
        for (let i = 0; i < 15; i++) { const e = document.createElement('div'); e.className = 'ck p' + P; pieces.appendChild(e); els[P].push(e); }
      }
      fit(true);
      applyLux();
      egimBtn(); setTimeout(() => { egimBtn(); tamBtn(); aracKur(); }, 50); tamBtn(); aracKur();   // "Tahtayı çevir" düğmesi v33'te kaldırıldı (aynaBtn)
      const markT = () => { const m = $('.mark span'); if (m && m.textContent === GAME.name) { m.setAttribute('aria-label', GAME.name); m.innerHTML = tersT(GAME.name); } }; markT(); setTimeout(markT, 0); setTimeout(markT, 400);   // tam ekran düğmesi kit/ui.js'te setTimeout ile kurulur; sıra karışmasın
      // Açılış sesi: 3B "Arka kabin" açılışının zaman çizelgesine (game/giris-limuzin.js) oturur. Kabin uğultusu ve yol sesi (0-9 sn), lambalar
      // yanar (0,3-1,4 sn: ince çan), tahtanın kilidi açılır (2,6 sn: tık), kapak kalkar (2,6-4,8 sn: hava sesi), pullar keçeye iner (4,8-6,7 sn:
      // tıklar), geniş plan akoru (7,0 sn). Dosya yok, Web Audio ile üretilir. Ses ayarı kapalıysa çalmaz.
      function girisSesi() {
        const a = Kit.audio(); if (!a || a.state === 'suspended') return null;
        const t0 = a.currentTime + 0.03, ana = a.createGain(); ana.gain.value = 1.3; ana.connect(a.destination);
        const gur = (() => { const n = a.sampleRate, b = a.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; })();
        const zarf = (g, t, v, at, dur) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
        const ton = (f0, f1, t, dur, type, v) => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t0 + t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + t + dur); zarf(g, t0 + t, v, 0.006, dur); o.connect(g); g.connect(ana); o.start(t0 + t); o.stop(t0 + t + dur + 0.05); };
        const hisir = (t, dur, f0, f1, q, v, at) => { const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = gur; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t0 + t); f.frequency.exponentialRampToValueAtTime(f1, t0 + t + dur); zarf(g, t0 + t, v, at || 0.01, dur); s.connect(f); f.connect(g); g.connect(ana); s.start(t0 + t, Math.random() * 0.5); s.stop(t0 + t + dur + 0.05); };
        hisir(0, 9, 90, 140, 0.5, 0.05, 1.6); ton(46, 52, 0, 9, 'sine', 0.05);   // kabin uğultusu, yol
        [0.3, 0.65, 1.0, 1.35].forEach((t, i) => ton(1568 * Math.pow(1.12, i), 0, t, 0.8, 'sine', 0.03));   // lambalar yanar
        ton(420, 210, 2.6, 0.06, 'triangle', 0.16); hisir(2.6, 0.05, 2600, 1600, 1.6, 0.12);   // kilit
        hisir(2.65, 2.1, 300, 1400, 0.7, 0.06, 0.9);   // kapak kalkar
        for (let k = 0; k < 14; k++) { const t = 4.9 + k * 0.13 + Math.random() * 0.04; ton(900 * (0.85 + 0.3 * Math.random()), 520, t, 0.05, 'triangle', 0.07); }   // pullar iner
        [196, 247, 294, 392, 494].forEach((f, i) => ton(f, 0, 7.0 + i * 0.04, 2.2, 'sine', 0.06));   // geniş plan
        return { sus: () => { try { ana.gain.cancelScheduledValues(a.currentTime); ana.gain.setValueAtTime(ana.gain.value, a.currentTime); ana.gain.linearRampToValueAtTime(0, a.currentTime + 0.25); setTimeout(() => ana.disconnect(), 400); } catch (e) {} } };
      }
      if (!document.getElementById('gbSplash')) {   // açılış (6 Aralık 2026): 3B "Arka kabin" sahnesi (game/giris-limuzin.js), 9,2 sn; dokununca geçilir; WebGL yoksa ya da "hareketi azalt"ta sabit simge
        const sp = document.createElement('div'); sp.id = 'gbSplash'; sp.className = 'limuzin'; sp.setAttribute('aria-hidden', 'true');
        sp.innerHTML = '<div class="sk"></div><div class="yz"><b aria-label="' + esc(GAME.name) + '">' + tersT(String(GAME.name).toLocaleUpperCase('tr'), 1) + '</b><small>' + tx('Arka kabinde klasik tavla') + '</small></div><p class="dev">' + tx('Geliştirici') + ' <b>Alpaybora</b></p>';
        document.body.appendChild(sp);
        const sk = sp.firstChild; let kapandi = false;
        const kapat = ms => { if (kapandi) return; kapandi = true; sp.classList.add('out'); setTimeout(() => sp.remove(), ms || 700); };
        const sabit = () => { sp.classList.add('sabit'); sk.innerHTML = '<img src="icon.svg" alt="">'; setTimeout(() => kapat(), Kit.calm() ? 300 : 1300); };
        if (Kit.calm()) sabit();
        else {
          const sv = ((document.querySelector('script[src*="game/game.js"]') || {}).src || '').split('v=')[1] || '1';
          import(new URL('game/giris-limuzin.js?v=' + sv, document.baseURI).href).then(m => {
            const a = m.oynat(sk, { sure: 9200, cikis: () => kapat(800) }), ses = girisSesi();
            a.son.then(() => kapat(50)); sp.addEventListener('pointerdown', () => { if (ses) ses.sus(); kapat(500); setTimeout(() => a.dur(), 520); });
          }).catch(() => sabit());
        }
      }
      window.addEventListener('kityon', () => fit(true));   // ekran yönü seçimi değişti
      if (window.ResizeObserver) new ResizeObserver(() => fit()).observe($('#stage')); else window.addEventListener('resize', () => fit());
      if (Kit.cfg.DEV_TOOLS) window.__adim = m => step(S.G, m, true);   // yalnız sınama: çevrimiçi maç denemesi (çekirdek araclar/cevrimici-sina.py) adımı buradan atar; mağaza sürümünde DEV_TOOLS kapalıdır
      el('gbRoll').addEventListener('click', () => { const G = S.G; if (G && S.myTurn() && !G.dice && !G.between && !ui.spin) step(G, { f: -1, t: 0 }, false); });
      el('gbDone').addEventListener('click', () => { const G = S.G; if (!(G && S.myTurn() && G.dice && !ui.spin && R.legal(G, { f: -2, t: 0 }))) return;
        if (leveled(G) && G.yardim && R.options(G).length && !(ui.doneAsk > Date.now())) { ui.doneAsk = Date.now() + 5000; passShow(tx('Daha oynayabileceğin hamle var: {0}. Yine de bitirmek için bir daha bas.', remText(G.dice))); Kit.sfx('tap'); return; }
        ui.doneAsk = 0; step(G, { f: -2, t: 0 }, false); });
      el('gbRep').addEventListener('click', () => { const e = tkyListe()[0]; if (!e) return; ui.tky = null; Kit.olc && Kit.olc('tekrar_izle'); showTky(e, 0); });
      el('gbNext').addEventListener('click', () => { const G = S.G; if (G && G.between && S.myTurn()) step(G, { f: -3, t: 0 }, false); });
      $('#extra').addEventListener('click', e => { const b = e.target.closest('[data-emo]'); if (b) sendEmote(+b.dataset.emo); const j = e.target.closest('[data-jok]'); if (j && !j.disabled) useJoker(j.dataset.jok); });
      if (Kit.net) Kit.net.on('emote', m => { const G = S.G; if (G && G.mode === 'online' && m && EMOS()[m.e]) emote(1 - G.me, m.e); });
      Kit.ek.baglan();
      setTimeout(() => { pdTick(); const d = pdRec(); if (d && d.ask && !Kit.dlg.kind) pdEndDlg(); }, 1500);   // süreli hediye bitti mi   // sohbet ve arama iletileri
      skin(null);
    },
    amblem: amblemParla,   // sınama için: parlamayı elle tetikler
    reset(G) { agzBas(G); ui.wall = [0, 0]; clearTimeout(ui.autoT); clearTimeout(ui.aiT); amblemKur(); ui.emoOpen = false; ui.sel = null; ui.undo = []; ui.hint = null; ui.spin = null; ui.autoKey = ''; rebuildStacks(G); skin(G); el('gbEnd').hidden = !G.between; if (G.between) gameEnd(G, true); if (!G.kayit && !G.ply && G.game === 1 && G.ders == null) tkyBas(G, 0); if (!G.t0) G.t0 = Date.now(); ui.jokOpen = false; if (G.k && G.mode === 'ai' && G.ders == null && !G.ply && G.game === 1 && YENI[G.k]) S.say((S.note ? S.note + ' ' : '') + YENI[G.k][1]); jokGift(G); tkBasla(G); if (!tkBekle(G)) maybeGift(G); if (G.mode === 'ai' && G.k && !G.ply && !(G.won[0] + G.won[1]) && ui.talkSeed !== G.seed) { ui.talkSeed = G.seed; setTimeout(() => { const sr = Kit.eco.p.streak || 0; anlat(sr >= 2 && Math.random() < 0.6 ? 'seri' : 'basla', 'win', { k: G.target, L: G.k ? R.STAGES[G.k].name : '', s: sr }); }, 2400); } },
    render(G) { render(G); },
    status(G) { return G.ders != null ? DERS[G.ders].gorev : status(G); },
    actions(G) {
      if (G.ders != null) return (DERS[G.ders].joker ? [{ id: 'joker', icon: 'hint', label: tx('Joker') }] : []).concat([{ id: 'ders-gec', label: tx('Dersleri geç') }]);
      const jok = G.mode === 'ai' && JIDS.some(id => G.rule.jok[id]) ? [{ id: 'joker', icon: 'hint', label: tx('Joker') }] : [];
      const mine = S.myTurn() && !G.between && !ui.spin, train = !G.k;
      const egitim = G.mode === 'ai' && G.k <= 1 ? [{ id: 'egitim', icon: 'learn', label: tx('Eğitim') }] : [];   // eğitim düğmesi yalnız alıştırmada ve 1. seviyede (kullanıcı, 19 Kasım 2026)
      const vk = Kit.vip ? Kit.vip.ipucuKalan(G) : 0;   // VIP: her seviyeli maçta 3 bedava ipucu
      const yr = leveled(G) && ligOf(G) <= 2 && !G.done ? [{ id: 'yardim', icon: 'hint', label: G.yardim ? (G.yardim === 'tam' ? tx('Tam') : tx('Yardım')) + ' ✓' : tx('Yardım') }] : [];
      return yr.concat([{ id: 'ipucu', icon: 'hint', label: tx('İpucu') + (vk ? ' ✦' + vk : ''), cost: train || vk ? 0 : R.LIGS[ligOf(G)].hint, disabled: !mine || !G.dice }, { id: 'geri', icon: 'undo', label: tx('Geri al'), disabled: !mine || !ui.undo.length }, ].concat(jok, [{ id: 'ifade', icon: 'emote', label: tx('İfade') }], egitim));
    },
    act(id, G) {
      if (id === 'ders-gec') { lessonEnd(); return; }
      if (id === 'joker') { ui.jokOpen = !ui.jokOpen; ui.emoOpen = false; S.render(); return; }
      if (id === 'egitim') { lessonStart(); return; }
      if (id === 'yardim') { showYardim(G); return; }
      if (id === 'ipucu') {
        const m = R.hint(G);
        if (!m) { S.say(tx('Şu an oynanabilecek bir pul yok.')); S.render(); return; }
        if (!G.k || (Kit.vip && Kit.vip.ipucu(G)) || S.pay(R.LIGS[ligOf(G)].hint)) { ui.sel = null; ui.hint = m; Kit.sfx('take'); S.say(!ghostsOn(G) ? tx('Halkalı pulu oynamak iyi bir hamle. Gideceği haneyi sen bul.') : m.t === 24 ? tx('Halkalı pulu toplamak iyi bir hamle.') : tx('Halkalı pulu işaretli haneye oynamak iyi bir hamle.')); S.render(); }
      } else if (id === 'geri') { undo(G); S.say(''); S.render(); }
      else if (id === 'ifade') { ui.emoOpen = !ui.emoOpen; ui.jokOpen = false; S.render(); }
    },
    // Rakibin turu: zar, pullar ve tur sonu tek çağrıda sırayla oynanır; sıra insana geçince kabuğa haber verilir.
    aiTurn(G, done) {
      if (G.ders != null) return;   // derslerde rakip kendiliğinden oynamaz
      if (tkBekle(G)) return;   // teklif yanıtlanınca tkDevam yeniden başlatır
      const mineNow = () => !R.over(G) && G.players[G.turn].type === 'ai';
      let note = '';
      const run = () => {
        if (S.G !== G) return;
        if (!mineNow()) { done({ sfx: 'none', note: note }); return; }
        if (ui.spin) { soon(run, 200, 'aiT'); return; }
        const m = R.aiMove(G), stuck = m.f === -2 && !R.diceDone(G), Dc = G.dice, was = G.turn, info = apply(G, m);
        if (!info) { done({ sfx: 'none' }); return; }
        if (m.f >= 0) Kit.sfx(m.t === 24 ? 'take' : 'opp');
        note = info.pass === 'handoff' ? tx('{0} oynayamadı; kalan zar sende.', esc(G.players[was].name)) : stuck && info.pass === 'turn' ? tx('{0} oynayamadı.', esc(G.players[was].name)) : '';
        if (info.pass === 'handoff' && info.left) passShow(passText(G, was, info.left)); else if (info.pass === 'turn' || info.roll) passHide();
        S.say(note); S.render();
        if (info.win != null && !G.done) gameEnd(G);
        if (!mineNow()) { done({ sfx: 'none', note: note }); return; }
        soon(run, info.roll ? 1000 : G.between ? 4200 : !G.dice ? 700 : !R.options(G).length ? (R.diceDone(G) ? 450 : 1500) : G.dice.kind === 'd' ? 330 : 520, 'aiT');
      };
      soon(run, G.between ? 4200 : !G.dice ? 700 : 600, 'aiT');
    },
    // Çevrimiçi maç: sunucunun bildirdiği adım tahtaya işlenir.
    // Çevrimiçi maç (sunucu hakem; çekirdek sunucu/mac.js, 19 Aralık 2026): zar m.z ile, yeni oyunun açılış zarı ve başlayan oyuncu m.z ve m.r ile
    // sunucudan gelir; istemcideki tohum gizlidir. Kural düzeyinde sunucu/oyunlar.js istemciUygula ile aynıdır (sunucu sınaması bütün maçı onunla oynatır).
    netMove(G, m, mine) {
      if (m.z && m.f !== -3) R.cheat = m.z.slice();
      const info = apply(G, m); R.cheat = null;
      if (m.f === -3 && m.r != null) { if (m.z) G.open = m.z.slice(); G.roller = m.r; G.turn = m.r; }
      if (info && info.win != null && !G.done) gameEnd(G); return { sfx: m.f >= 0 ? (mine ? 'place' : 'opp') : 'none', note: '' }; },
    // Süre doldu: zar atılmadıysa atılır; atıldıysa tur biter ve kalan zar kurala göre yanar ya da rakibe geçer.
    timeout(G) {
      if (G.between) { apply(G, { f: -3, t: 0 }); return ' '; }
      if (tkBekle(G)) { if (!Kit.dlg.kind) showTeklif(G); return ''; }
      if (!G.dice) { apply(G, { f: -1, t: 0 }); return tx('Süre doldu: zar atıldı.'); }
      apply(G, { f: -2, t: 0 });
      return tx('Süre doldu: tur bitti.');
    },
    // Anlık notlar (çekirdek 38, kit/ek.js; 16 Aralık 2026): oyunun kurallarından kısa bilgiler; rakip düşünürken bir anlığına çıkar.
    notlar: () => [
      tx("Klasik tavlada tek duran pul kırılabilir; iki pul haneyi kapatır."),
      tx("Kırılan pul orta çubuğa gider ve önce oradan girmek zorundadır."),
      tx("Rakip pul toplamadan bitirirsen mars olur."),
      tx("Riski tart: açık bıraktığın pul rakibin fırsatıdır.")],
    timerKey: G => G.rolls + ':' + G.turn + ':' + (G.dice ? (G.dice.kind === 'd' ? G.dice.v : 'n') : 'r') + (G.between ? 'b' : ''),
    back(G) { if (ui.sel !== null || ui.hint) { ui.sel = null; ui.hint = null; S.say(''); S.render(); return true; } return false; },
    share(G) { return tx('{0}\nPuan: {1} : {2} · Seviye {3}', GAME.name, G.players[0].score, G.players[1].score, G.k || '–'); },

    rules() {
      const li = s => '<li>' + s + '</li>';
      return '<ul class="rl">' + li(tx('Klasik tavla: <b>bütün pullarını ilk toplayan oyunu kazanır.</b> Rakibin Şoför Bey; arka kabinde, yıldızlı tavanın altında oynarsınız.'))
        + li(tx('Pulların rakibin iç bölümündeki köşeden başlar, tahtayı dolanır ve toplama gözünün yanındaki kendi iç bölümünden (son altı hane) toplanır. Rakip ters yöne yürür. Dizilim: başlangıç hanesinde 2, yolun ortasında 5, iç bölümüne iki hane kala 3, iç bölümünün ilk hanesinde 5 pul. Rakibinki bunun aynadaki görüntüsüdür. Dik ekranda tahta yan döner; yürüyüş aynıdır.'))
        + li(tx('Açılışta iki taraf birer zar atar; büyük atan başlar ve iki zarı yeniden atar. Maçın sonraki oyunlarını bir önceki oyunu kazanan başlatır.'))
        + li(tx('Her zar ayrı bir hamledir; aynı pulu iki zarla arka arkaya oynatabilirsin. Çift gelirse o sayı dört kez oynanır.'))
        + li(tx('Bir pulu oynatmak için pula, sonra gideceği haneye dokun; Usta lig dışında, gidecek tek yeri olan pul dokununca kendiliğinden gider. Aynı pulu iki zarla birden oynatmak için pula, sonra zarların toplamı kadar ötedeki haneye dokun. Oynanmayan bir hamleye dokunursan nedeni durum satırında yazar.'))
        + li(tx('İki ya da daha çok pulun durduğu hane kapıdır; rakip oraya giremez. Yan yana kapılar rakibin önünü keser.'))
        + li(tx('Tek duran pulun üstüne gelen rakip onu kırar. Kırılan pul ortaya çıkar ve rakibin iç bölümünden yeniden girer: zar 1 kenardaki ilk hane, zar 6 ortaya en yakın hanedir. O girmeden başka pul oynanmaz.'))
        + li(tx('Oynanabilen her zar oynanır. İki zar birden oynanamıyor, yalnız biri oynanabiliyorsa büyük olan oynanır; oynanamayan zar yanar.'))
        + li(tx('Bütün pulların iç bölümüne girince toplama başlar; kırık ya da iç bölümün dışında pulun varken toplayamazsın. Zar büyük gelirse yalnız en gerideki pul toplanır.'))
        + '</ul><h3>' + tx('Seviyeyle gelen yenilikler') + '</h3><ul class="rl">'
        + Object.keys(YENI).map(k => li('<b>' + tx('Seviye {0}', k) + ':</b> ' + YENI[k][1])).join('')
        + '</ul><h3>' + tx('Puan ve maç') + '</h3><ul class="rl">'
        + li(tx('Tek oyun 1 puandır. Pullarını bitirdiğinde rakip hâlâ hiç pul toplamamışsa mars olur: 2 puan.'))
        + li(tx('Maç, ligin puanına ilk ulaşanın olur: Basit ligde {0}, Orta ligde {1}, Zor ligde {2}, Usta ligde {3} puan. Her oyundan sonra pullar yeniden dizilir.', R.STAGES[1].target, R.STAGES[4].target, R.STAGES[7].target, R.STAGES[10].target))
        + li(tx('Her seviyede üç yıldız vardır: maçı kazan, rakip hedefin yarısına ulaşamadan kazan, rakibe hiç puan vermeden kazan. Her yeni yıldız 1 inci verir.'))
        + '</ul><h3>' + tx('Zar adları') + '</h3><ul class="rl">'
        + li(tx('Kahvehanede zarlar Farsça sayılarla okunur: yek 1, dü 2, se 3, cihar 4, penc 5, şeş 6. Büyük zar önce söylenir: 6-5 şeş beş, 4-2 cihar-ı dü. Çiftlerin kendi adı vardır: hep yek, dubara, dü se, dörtcihar, dü beş, dü şeş.'))
        + li(tx('Atılan zarın adı zarın yanında yazar; seviyeler de adlarını zarlardan alır.'))
        + '</ul><h3>' + tx('Liglere göre değişenler') + '</h3><ul class="rl">'
        + li(tx('<b>Basit:</b> zar kendiliğinden atılır, oynanabilen pullar işaretlenir. Kırılabilecek pulların kırmızı kesik halkayla (tehlike), bu turda kırabileceğin rakip pullar sarı kesik halkayla (fırsat) gösterilir; yalnız tek bir çiftle kırılabilen pul işaretlenmez. Tahtanın altında iki tarafın kalan yolu yazar; yolu kısa olan öndedir.'))
        + li(tx('<b>Orta:</b> zarı "Zar at" ile sen atarsın, pullar işaretlenmez; kalan yol yazar. Süre başlar.'))
        + li(tx('<b>Zor:</b> kalan yol yazmaz, süre kısalır, ipucu pahalanır, Şoför Bey daha az hata yapar.'))
        + li(tx('<b>Usta:</b> seçtiğin pulun gidebileceği haneler gösterilmez, süre kısalır, Şoför Bey en az hatayı yapar.'))
        + li(tx('Süreli seviyelerde süre her tur için ayrı işler. Süre dolarsa tur kapanır, kalan zar yanar.')) + '</ul>'
        + '<h3>' + tx('Adil zar') + '</h3><ul class="rl">' + li(tx('Zarlar her oyunun başında belirlenen bir tohumdan sırayla üretilir; skora, seviyeye ya da satın alımlara bakmaz. Kendi sayıların Profil\'deki "Zar istatistiği"nde durur. Şoför Bey\'in gücü yalnız hamle seçiminden gelir, zardan değil.')) + '</ul>'
        + (S && S.G && S.G.k && !R.over(S.G) ? '' : '<p><button class="btn" data-act="ders" data-val="0" type="button">' + tx('Dersleri baştan oyna') + '</button></p>');
    },
    tour: [
      [tx('Arka kabinde tavla'), miniCk(), tx('Klasik tavla: pullarını ilk toplayan kazanır. Rakip hiç pul toplayamadan bitirirsen mars, 2 puan. Rakibin Şoför Bey.')],
      [tx('Şeş beş!'), miniDice(6, 5), tx('Her zar bir hamledir ve oynanabiliyorsa oynamak zorundasın. Çift gelirse o sayıyı dört kez oynarsın. Oynayamadığın zar yanar.')],
      [tx('Kapı kur, açık bırakma'), miniDice(3, 1, 'p1'), tx('İki pulun durduğu hane kapıdır; rakip giremez. Tek duran pulun üstüne gelen rakip onu kırar; kırılan pul bütün yolu baştan yürür.')],
      [tx('Dört lig'), '<i class="akce big"></i><i class="inci big" style="width:26px;height:26px"></i>',
        tx('Önce dört kısa dersle başlarsın; seviyeli maça <i class="akce"></i> ile girilir, kazanan girişin {0} katını alır. Lig yükseldikçe maç uzar, Şoför Bey ustalaşır.', 2)]
    ]
  };
})();
