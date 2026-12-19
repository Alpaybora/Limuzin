#!/usr/bin/env node
// Limuzin Tavla · mağazada açılacak ürünlerin listesi: docs/urunler.csv üretir. Kullanım: node tools/urunler.js
// Kimlikler oyun/config.js STORE.products'tan okunur; ad, tür ve örnek fiyat aşağıdaki tablodan (ortak çarşı kataloğu; Ters Tavla ve Bräde listesiyle aynı,
// 12 Aralık 2026). config.js'te olup tabloda olmayan ya da tabloda olup config.js'te olmayan ürün varsa hata verir.
// Tür: T tek seferlik (tüketilmeyen), A abonelik, C tüketilen. Fiyat örnektir (TRY); oyunda mağazanın yerel fiyatı görünür.
'use strict';
const fs = require('fs'), path = require('path'), KOK = path.join(__dirname, '..');
const window = {}; new Function('window', fs.readFileSync(path.join(KOK, 'oyun/config.js'), 'utf8'))(window); const P = window.GAMECFG.STORE.products;
const GRUP = 'Üçü aynı abonelik grubunda: 1 ay, 6 ay, 12 ay';
const SGRUP = 'Maç sohbeti grubu (Kulüpten ayrı): Bronz < Gümüş < Altın, aylık; çevrimiçi maç açılınca satışa çıkar';
const T = `tam|T|Tam sürüm|Full version|199.99
reklamsiz|T|Reklamsız oyun|Ad-free game|49.99|Reklam kimliği girilene kadar oyunda görünmez; reklam çalışmadan konsolda incelemeye gönderilmez
baslangic|T|Başlangıç paketi|Starter pack|14.99
kulup|A|Kulüp üyeliği · 1 ay|Club membership · 1 month|49.99|${GRUP}
kulup6|A|Kulüp üyeliği · 6 ay|Club membership · 6 months|249.99|${GRUP}
kulup12|A|Kulüp üyeliği · 12 ay|Club membership · 12 months|449.99|${GRUP}
sohbet_bronz|A|Maç sohbeti · Bronz|Match chat · Bronze|29.99|${SGRUP}
sohbet_gumus|A|Maç sohbeti · Gümüş|Match chat · Silver|59.99|${SGRUP}
sohbet_altin|A|Maç sohbeti · Altın|Match chat · Gold|99.99|${SGRUP}
sezon|C|Sezon bileti|Season ticket|39.99
kumbara|C|Kumbara|Piggy bank|24.99
masa|T|Usta işi görünüm|Master craft look|34.99
salon_saray|T|Saray salonu|Palace hall|59.99
salon_bahce|T|Gece bahçesi|Night garden|59.99
salon_mermer|T|Mermer ve altın|Marble and gold|59.99
salon_hepsi|T|Lüks salonlar koleksiyonu|Luxury halls collection|129.99
dunya|T|Dünya salonları|World halls|79.99
bayrak|T|Bayrak paketi|Flag pack|19.99
koleksiyon|T|Koleksiyon paketi|Collection pack|99.99
saray|T|Saray takımı|Palace set|59.99
kiraathane|T|Kıraathane takımı|Coffeehouse set|29.99
tas_seramik|T|✦ Seramik taşlar|✦ Ceramic stones|49.99
tas_renkli|T|✦ Değerli taş pullar|✦ Precious stone checkers|39.99
pul_avatar|T|✦ Avatarlı pullar|✦ Avatar checkers|59.99
tas_3b|T|✦ 3B taşlar|✦ 3D checkers|59.99
zar_3b|T|✦ 3B zarlar|✦ 3D dice|39.99
zemin_canli|T|✦ Canlı zeminler|✦ Live table surfaces|29.99
av_karakter|T|✦ Karakterler|✦ Characters|29.99
av_tintema|T|✦ Tintema koleksiyonu|✦ Tintema collection|59.99
av_tintema_dunya|T|✦ Dünya kültürleri|✦ World cultures|14.99
av_tintema_teknoloji|T|✦ Tintema teknoloji|✦ Tintema technology|14.99
av_modern|T|✦ Modern avatarlar|✦ Modern avatars|89.99
av_muzik|T|✦ Oyun ve müzik|✦ Gaming and music|14.99
av_spor|T|✦ Sporcular|✦ Athletes|14.99
av_siradisi|T|✦ Fantastik ve sıra dışı|✦ Fantasy & extraordinary|14.99
av_korku|T|✦ Korku|✦ Horror|14.99
av_komik|T|✦ Komik|✦ Funny|14.99
av_huzunlu|T|✦ Hüzünlü fantastik|✦ Melancholy fantasy|14.99
av_kizgin|T|✦ Öfkeli|✦ Angry|14.99
av_uzgun|T|✦ Üzgün|✦ Sad|14.99
av_gelecek|T|✦ Gelecek|✦ Future|14.99
av_antik|T|✦ Antik dünya|✦ Ancient world|14.99
av_ortacag|T|✦ Orta Çağ|✦ Middle Ages|14.99
av_dijital|T|✦ Dijital dünya|✦ Digital world|14.99
av_meslek|T|✦ Modern meslekler|✦ Modern professions|14.99
ses_karakter|T|✦ Karakter sesleri|✦ Character voices|14.99
ses_tas|T|✦ Taş sesleri|✦ Checker sounds|14.99
tas_dogal|T|Doğal taşlar|Natural stones|19.99
tas_degerli|T|Değerli taşlar|Precious stones|29.99
tas_luks|T|✦ Lüks taşlar|✦ Luxury stones|49.99
tas_hepsi|T|Bütün taşlar|All stones|89.99
karma10|T|Karışık 10'lu paket|Mixed 10-piece pack|24.99
karma20|T|Karışık 20'li paket|Mixed 20-piece pack|44.99
tahta_iznik|T|✦ İznik Sarayı|✦ İznik Palace|49.99
tahta_misir|T|✦ Antik Mısır|✦ Ancient Egypt|49.99
tahta_roma|T|✦ Roma İmparatorluğu|✦ Roman Empire|49.99
tahta_yunan|T|✦ Antik Yunan|✦ Ancient Greece|49.99
tahta_pers|T|✦ Pers Sarayı|✦ Persian Palace|49.99
tahta_selcuklu|T|✦ Selçuklu Yıldızı|✦ Seljuk Star|49.99
tahta_lale|T|✦ Lale Devri|✦ Tulip Era|49.99
tahta_bizans|T|✦ Bizans|✦ Byzantium|49.99
tahta_viking|T|Viking|Viking|29.99
tahta_sovalye|T|Şövalye|Knight|29.99
tahta_samuray|T|✦ Samuray|✦ Samurai|49.99
tahta_hanedan|T|✦ Hanedan|✦ Dynasty|49.99
tahta_maya|T|✦ Maya ve Aztek|✦ Maya and Aztec|49.99
tahta_endulus|T|✦ Endülüs|✦ Andalusia|49.99
tahta_sarikirmizi|T|Sarı-Kırmızı Aslan|Yellow-Red Lion|29.99
tahta_lacivertsari|T|Lacivert-Sarı Defne|Navy-Yellow Laurel|29.99
tahta_siyahbeyaz|T|Siyah-Beyaz Kartal|Black-White Eagle|29.99
tahta_bordomavi|T|Bordo-Mavi Dalga|Claret-Blue Wave|29.99
tahta_fas|T|Fas|Morocco|29.99
tahta_babur|T|✦ Babür|✦ Mughal|49.99
tahta_kente|T|Kente|Kente|29.99
tahta_masai|T|Boncuk İşi|Beadwork|29.99
tahta_kristal|T|✦ Kristal Cam|✦ Cut Crystal|49.99
tahta_celik|T|✦ İşlemeli Çelik|✦ Engraved Steel|49.99
tahta_oyma|T|Oymalı Ahşap|Carved Wood|29.99
tahta_polinezya|T|Polinezya|Polynesia|29.99
tahta_arktik|T|Arktik|Arctic|29.99
tahta_inka|T|İnka|Inca|29.99
tahta_najeon|T|✦ Sedef Lake|✦ Lacquer and Pearl|49.99
tahta_venedik|T|✦ Venedik|✦ Venice|49.99
tahta_kilim|T|Kilim|Kilim|29.99
tahta_col|T|Çöl|Desert|29.99
tahta_bahce|T|✦ Gül Bahçesi|✦ Rose Garden|49.99
tahta_mercan|T|✦ Mercan|✦ Coral|49.99
tahta_orman|T|Orman|Forest|29.99
tahta_gunbatimi|T|Gün Batımı|Sunset|29.99
tahta_kar|T|Kar Kristali|Snow Crystal|29.99
tahta_kiraz|T|Kiraz Çiçeği|Cherry Blossom|29.99
tahta_rock|T|Rock|Rock|29.99
tahta_arcade|T|Arcade|Arcade|29.99
tahta_noir|T|Noir|Noir|29.99
tahta_vahsibati|T|Vahşi Batı|Wild West|29.99
tahta_korsan|T|✦ Korsan|✦ Pirate|49.99
tahta_steampunk|T|✦ Steampunk|✦ Steampunk|49.99
tahta_ejderha|T|✦ Ejderha|✦ Dragon|49.99
tahta_buyucu|T|✦ Büyücü|✦ Wizard|49.99
tahta_gotik|T|✦ Gotik|✦ Gothic|49.99
tahta_kahraman|T|✦ Kahraman|✦ Hero|49.99
tahta_kahvehane|T|Kahvehane|Coffeehouse|29.99
tahta_sinema|T|✦ Sinema|✦ Cinema|49.99
tahta_galaktik|T|✦ Galaktik|✦ Galactic|49.99
tahta_siber|T|Siber|Cyber|29.99
tahta_hologram|T|✦ Hologram|✦ Hologram|49.99
tahta_mars|T|Mars|Mars|29.99
tahta_robot|T|Robot|Robot|29.99
tahta_kuantum|T|✦ Kuantum|✦ Quantum|49.99
tahta_biyolum|T|✦ Biyolüminesan|✦ Bioluminescent|49.99
tahta_krom|T|✦ Krom|✦ Chrome|49.99
tahta_artdeco|T|✦ Art Deco|✦ Art Deco|49.99
tahta_siyahaltin|T|✦ Siyah Altın|✦ Black Gold|49.99
tahta_ozel|C|✎ 1 tahta tasarımı|✎ 1 board design|49.99
tahta_ozel3|C|✎ 3 tahta tasarımı|✎ 3 board designs|99.99
tahta_ozel10|C|✎ 10 tahta tasarımı|✎ 10 board designs|249.99
tas_hak1|C|Taş hakkı|Checker credit|9.99
tas_hak5|C|5 taş hakkı|5 checker credits|34.99
inci60|C|İnci kesesi|Pearl purse|29.99|60 inci verir
inci250|C|İnci sandığı|Chest of pearls|79.99|250 inci verir`.split('\n').map(s => s.split('|'));
const TUR = { T: 'Tek seferlik (tüketilmeyen)', A: 'Abonelik', C: 'Tüketilen' }, ad = new Set(T.map(r => r[0]));
const eksik = Object.keys(P).filter(k => !ad.has(k)), fazla = [...ad].filter(k => !(k in P));
if (eksik.length || fazla.length) { console.error('Tablo ile config.js uyuşmuyor. Tabloda yok:', eksik, '· config.js\'te yok:', fazla); process.exit(1); }
const csv = v => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
const satir = [['Ürün kimliği (mağaza)', 'Oyun içi kimlik', 'Tür', 'Türkçe ad', 'İngilizce ad', 'Örnek fiyat (TRY)', 'Not']].concat(T.map(r => [P[r[0]], r[0], TUR[r[1]], r[2], r[3], r[4], r[5] || '']));
fs.writeFileSync(path.join(KOK, 'docs/urunler.csv'), satir.map(r => r.map(csv).join(',')).join('\n') + '\n');
const say = t => T.filter(r => r[1] === t).length;
console.log(T.length + ' ürün: ' + say('T') + ' tek seferlik, ' + say('A') + ' abonelik, ' + say('C') + ' tüketilen → docs/urunler.csv');
