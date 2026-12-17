'use strict';
// LİMUZİN TAVLA · kural sınaması (klasik tavla, Gulbaha şablonu sözleşmesiyle). Elle kurulan durumlar: dizilim, kahvehane açılışı, karşılıklı yön,
// kırma, kapı, giriş, çift, zorunlu hamle, toplama, klasik kazanma (ilk bitiren kazanır), mars, kazananın başlaması, kapalı eklentiler,
// şablon sözleşmesi, combo/why, yapay zekâ ve 1.000 rastgele oyun.
//   node tools/test.js
const R = require('../game/logic.js');
{ // 17 Aralık 2026 (kullanıcı: "bu kalitesiz pulları oyunlardan çıkaralım. yerlerine yüksek kalite koyalım"): kodla çizilen pul takımı kalmamalı
  const fs = require('fs'), src = fs.readFileSync(__dirname + '/../game/game.js', 'utf8'), a = src.indexOf('(function pulYukselt()'), b = src.indexOf('})();', a);
  const ok = (c, m) => { if (!c) { console.error('✗ pul: ' + m); process.exit(1); } };
  ok(a > 0 && b > a, 'pulYukselt bulunamadı');
  const PUL = { gorsel: { price: 200, img: ['a.webp', 'b.webp'], c: [['#f1e6d0'], ['#171310']], glb: ['ga', 'gb'] }, renk: { price: 150, img: ['c.webp', 'd.webp'], c: [['#910611'], ['#035f2e']] },
    klasik: { price: 0, c: [['#fbf4e6'], ['#6d1a36']] }, ucretli: { price: 40, c: [['#f6f6f3'], ['#2b3140']] }, paket: { price: 40, pk: 'karma10', c: [['#9a1c2a'], ['#f6efe2']] }, bayrak: { price: 10, flag: 1, c: [['#ff0000'], ['#ffffff']] } };
  new Function('PUL', src.slice(a, b + 5))(PUL);
  ok(PUL.klasik.img && PUL.klasik.img[0] === 'a.webp' && PUL.klasik.img[1] === 'c.webp', 'klasik görsele eşlenmedi');
  ok(PUL.ucretli.img && PUL.ucretli.img[0] !== PUL.ucretli.img[1] && PUL.ucretli.pk === 'eski', 'ücretli takım satıştan kalkmadı ya da iki taş aynı');
  ok(PUL.klasik.pk === undefined && PUL.paket.pk === 'karma10' && PUL.paket.img, 'bedava ya da paket takımı bozuldu');
  ok(!PUL.bayrak.img && PUL.gorsel.img[0] === 'a.webp', 'bayrak ya da görselli takım değişti');
  console.log('✓ pul: kodla çizilen takımlar görselli taşlarla çiziliyor');
}
// Tahta yazısı (17 Aralık 2026, kullanıcı: "bazı tahtalarda yazılar kaymış ya da okunmayacak halde"): 3B görünümde oyuncu adları tahta dokusuna
// çizilir. Ad, ekrandaki şeridin tam ortasına düşmeli (şeridin translate kaydırması sayılır) ve şeridin koyu zemini de taşınmalı.
{
  const eq = (a, b, msg) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(msg + ': ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)); };
  const fs = require('fs'), path = require('path'), s = fs.readFileSync(path.join(__dirname, '../game/sahne3b.js'), 'utf8');
  const k1 = s.match(/  function kaydirma\(cs\) \{[\s\S]*?\n  \}\n/), k2 = s.match(/  function adlar\(\) \{[\s\S]*?\n  \}\n/);
  if (!k1 || !k2) throw new Error('sahne3b.js: kaydirma/adlar bulunamadı');
  const M = class { constructor(t) { const n = String(t).match(/-?[\d.]+/g).map(Number); this.m41 = n[4]; this.m42 = n[5]; } };
  const el = (l, t, w, h, tr) => ({ textContent: 'Sen', offsetLeft: l, offsetTop: t, offsetWidth: w, offsetHeight: h, tr });
  const gs = e => ({ transform: e.tr, fontWeight: '700', fontSize: '12px', fontFamily: 'Figtree', color: 'rgb(245, 210, 122)', writingMode: 'horizontal-tb', backgroundColor: 'rgba(20, 8, 8, 0.62)' });
  const adlar = new Function('gb', 'getComputedStyle', 'window', k1[0] + k2[0] + 'return adlar();');
  const els = [el(300, 10, 80, 20, 'matrix(1, 0, 0, 1, -40, -10)'), el(20, 200, 80, 20, 'matrix(1, 0, 0, 1, 0, -10)'), el(50, 60, 80, 20, 'none')];
  const r = adlar({ querySelectorAll: () => els }, gs, { DOMMatrixReadOnly: M });
  eq(r.map(a => [a[1] + a[3] / 2, a[2] + a[4] / 2]), [[300, 10], [60, 200], [90, 70]], 'ad şeridi 3B dokuda kaymadan, ekrandaki yerinin ortasına çizilir');
  eq(r.every(a => /rgba/.test(a[8])), true, 'ad şeridinin zemini dokuya taşınır');
  const r2 = adlar({ querySelectorAll: () => els.slice(0, 1) }, gs, {});
  eq([r2[0][1], r2[0][2]], [300, 10], 'DOMMatrix yoksa çizim yine çalışır (eski WebView)');
  console.log('✓ tahta yazısı: 3B ad şeritleri yerinde');
}

const eq = (a, b, msg) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(msg + ': ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)); };
const blank = k => { const G = R.create(k ? { mode: 'ai', k: k, stage: R.STAGES[k] } : { mode: 'local', k: 0, stage: null }); G.pts[0].fill(0); G.pts[1].fill(0); G.bar = [0, 0]; G.off = [0, 0]; G.open = null; G.tn = 1; G.target = 99; return G; };
const rollAs = (G, P, a, b) => { G.roller = G.turn = P; G.dice = null; R.cheat = [a, b]; return R.play(G, { f: -1, t: 0 }); };
const ft = G => R.moves(G).map(m => m.f + '>' + m.t).sort();
const pass = { f: -2, t: 0 };
const count = (G, P) => G.pts[P].reduce((a, b) => a + b, 0) + G.bar[P] + G.off[P];

// 1) Dizilim ve açılış: 24. hanede 2, 13. hanede 5, 8. hanede 3, 6. hanede 5 pul; büyük atan başlar ve iki zarı yeniden atar
let G = R.create({ mode: 'local', k: 0, stage: null });
for (const P of [0, 1]) eq([G.pts[P][0], G.pts[P][11], G.pts[P][16], G.pts[P][18], count(G, P)], [2, 5, 3, 5, 15], 'başlangıç dizilimi');
eq([R.pips(G, 0), R.pips(G, 1), R.valid(G), R.contact(G)], [167, 167, true, true], 'kalan yol 167');
for (let p = 0; p < 24; p++) if (G.pts[0][p] && G.pts[1][23 - p]) throw new Error('iki renk aynı hanede');
eq([G.open[0] !== G.open[1], G.roller, R.moves(G)], [true, G.open[0] > G.open[1] ? 0 : 1, [{ f: -1, t: 0 }]], 'açılış zarı: çift olmaz, büyük atan başlar');
const r0 = G.rolls;
let info = R.play(G, { f: -1, t: 0 });
eq([info.roll, G.rolls, G.open, G.dice.rem.length >= 2], [true, r0 + 2, null, true], 'başlayan oyuncu iki zarı yeniden atar');
let dbl = 0; for (let i = 0; i < 600; i++) { const g = R.create({ mode: 'local', k: 0, stage: null }); R.play(g, { f: -1, t: 0 }); if (g.dice.kind === 'd') dbl++; }
eq(dbl > 60 && dbl < 150, true, 'ilk atışta çift gelebilir (altıda bir dolayında): ' + dbl);
// 2) Karşılıklı yön ve kırma: bir oyuncunun p hanesi rakibin 23 - p hanesidir
G = blank(); G.pts[0][0] = 1; G.pts[0][1] = 1; G.pts[0][2] = 1; G.pts[1][20] = 1; G.pts[1][10] = 2;
rollAs(G, 0, 3, 1);
eq([[G.dice.a, G.dice.b], G.dice.rem, G.dice.kind], [[3, 1], [3, 1], 'n'], 'iki zar büyükten küçüğe dizilir');
eq(ft(G), ['0>1', '0>3', '1>2', '1>4', '2>3', '2>5'], 'üç pul iki zarla');
info = R.play(G, { f: 0, t: 3 });
eq([info.hit, info.die, G.bar[1], G.pts[1][20], G.pts[0][3], G.kirma[0]], [true, 3, 1, 0, 1, 1], 'rakibin 20. hanesindeki pul bizim 3. hanemizde kırılır');
eq(ft(G), ['1>2', '2>3', '3>4'], 'kalan zar 1');
R.play(G, { f: 1, t: 2 });
eq(R.moves(G), [pass], 'iki zar da oynandı, tur kapanır');
R.play(G, pass);
eq([G.turn, G.roller, G.dice, G.lastDice], [1, 1, null, [3, 1, 0]], 'sıra rakibe geçer');
// 3) Giriş: kırık pul önce girer; zar 1 → 0. hane, zar 6 → 5. hane
rollAs(G, 1, 4, 2);
eq(ft(G), ['25>1', '25>3'], 'kırık pul rakibin iç bölümünden girer');
R.play(G, { f: R.BAR, t: 3 });
eq(ft(G), ['10>12', '3>5'], 'girdikten sonra öteki pullar da oynar');
// 4) Kapı: iki pullu haneye girilmez; giriş hanesi kapalıysa kırık pul bekler, zarlar yanar. Tek pulun üstüne girilirse kırılır
G = blank(); G.bar[0] = 1; G.pts[0][20] = 2; G.pts[1][21] = 2; G.pts[1][19] = 1;
rollAs(G, 0, 3, 3);
eq([G.dice.rem, R.moves(G)], [[3, 3, 3, 3], [pass]], 'giriş hanesi kapı: çift de oynanamaz');
info = R.play(G, pass);
eq([info.left, info.pass, G.turn], [4, 'turn', 1], 'oynanamayan dört hamle yanar');
rollAs(G, 0, 5, 3);
eq(ft(G), ['25>4'], '3 kapalı, 5 ile girilir');
info = R.play(G, { f: R.BAR, t: 4 });
eq([info.hit, G.bar[1], ft(G)], [true, 1, ['20>23', '4>7']], 'girerken kırma');
// 5) Çift: aynı sayı dört kez oynanır
G = blank(); G.pts[0][0] = 1; G.pts[0][1] = 1; G.pts[0][2] = 1; G.pts[1][0] = 3;
info = rollAs(G, 0, 5, 5);
eq([info.dbl, G.dice.rem, G.cift[0]], [true, [5, 5, 5, 5], 1], 'çift');
for (const m of [[0, 5], [5, 10], [10, 15], [15, 20]]) R.play(G, { f: m[0], t: m[1] });
eq([R.moves(G), G.pts[0][20]], [[pass], 1], 'dört hamle, beşinci yok');
info = R.play(G, pass);
eq([info.left, G.turn], [0, 1], 'sıra geçer');
// 6) Zorunlu hamle: yalnız bir zar oynanabiliyorsa büyük olan; ikisi birden oynanabiliyorsa ikisi de
G = blank(); G.pts[0][0] = 1; G.off[0] = 14; G.pts[1][14] = 2; G.pts[1][20] = 1;
rollAs(G, 0, 6, 3);
eq(ft(G), ['0>6'], '9. hane kapı: iki zar birden oynanamaz, büyük zar oynanır');
R.play(G, { f: 0, t: 6 });
eq(R.moves(G), [pass], '3 oynanamıyor');
eq(R.play(G, pass).left, 1, 'bir zar yandı');
G = blank(); G.pts[0][0] = 1; G.off[0] = 14; G.pts[1][17] = 2; G.pts[1][20] = 1;
rollAs(G, 0, 6, 3);
eq(ft(G), ['0>3'], '6. hane kapı: önce 3 oynanır ki 6 da oynanabilsin');
info = R.play(G, { f: 0, t: 3 });
eq([info.hit, ft(G)], [true, ['3>9']], 'sonra 6');
// 7) Toplama: dışarıda pul varken toplanamaz; büyük zarla yalnız en gerideki pul toplanır
G = blank(); G.pts[0][17] = 1; G.pts[0][23] = 2; G.off[0] = 12; G.pts[1][20] = 3;
rollAs(G, 0, 2, 1);
eq(R.moves(G).some(m => m.t === R.OFF), false, 'dışarıda pul varken toplanamaz');
R.play(G, { f: 17, t: 18 });
eq(ft(G), ['18>20'], 'zar büyük: 23. haneden toplanamaz, gerideki pul yürür');
G = blank(); G.pts[0][20] = 1; G.pts[0][22] = 1; G.pts[0][23] = 1; G.off[0] = 12; G.pts[1][20] = 3;
rollAs(G, 0, 6, 5);
eq(ft(G), ['20>24'], 'büyük zarla en gerideki pul');
R.play(G, { f: 20, t: R.OFF }); R.play(G, { f: 22, t: R.OFF });
eq([G.off[0], R.moves(G)], [14, [pass]], 'iki zarla iki pul toplandı');
// 8) Klasik kural: pullarını ilk bitiren kazanır. Tek oyun 1 puan; rakip hiç toplamadıysa mars, 2 puan. Sıradaki oyunu kazanan başlatır, açılış zarı atılmaz
G = blank(); G.pts[0][23] = 1; G.off[0] = 14; G.pts[1][20] = 2; G.off[1] = 13;
rollAs(G, 0, 2, 1); info = R.play(G, { f: 23, t: R.OFF });
eq([info.win, info.pts, info.base, G.players[0].score, G.mars[0]], [0, 1, 1, 1, 0], 'son pulunu toplayan kazanır, 1 puan');
eq([G.between && G.between.w, G.turn], [0, 0], 'oyun arası: kazanan sıradaki oyunu başlatır');
info = R.play(G, { f: -3, t: 0 });
eq([info.next, G.open, G.roller, G.off, R.moves(G)], [true, null, 0, [0, 0], [{ f: -1, t: 0 }]], 'yeni oyunda kazanan doğrudan zar atar');
G = blank(); G.pts[0][23] = 1; G.off[0] = 14; G.pts[1][3] = 15;
rollAs(G, 0, 2, 1); info = R.play(G, { f: 23, t: R.OFF });
eq([info.win, info.pts, info.base, G.mars[0]], [0, 2, 2, 1], 'rakip hiç pul toplamadı: mars 2 puan');
G = blank(); G.pts[1][23] = 1; G.off[1] = 14; G.pts[0][10] = 15;
rollAs(G, 1, 3, 1); info = R.play(G, { f: 23, t: R.OFF });
eq([info.win, info.pts], [1, 2], 'rakip de mars yapar');
// 8b) Eklentiler kapalı: kum saati yok, joker yok, beşlik sınırı yok, vur-kaç yasağı yok, küp yok; hiçbir seviyede
for (let k = 0; k <= 12; k++) {
  const g = R.create(k ? { mode: 'ai', k: k, stage: R.STAGES[k] } : { mode: 'ai', k: 0, stage: null });
  const J = g.rule.jok;
  eq([g.cap, g.cap0, g.max5, g.vk, g.rule.cube, g.rule.kor, J.re || J.pas || J.kum], [0, 0, false, false, false, false, false], 'eklentiler kapalı, seviye ' + k);
  for (const f of [-7, -8, -9]) eq(R.legal(g, { f: f, t: 0 }), false, 'joker yok');
}
eq(R.STAGES.slice(1).map(s => s.target).join(), '3,3,3,5,5,5,7,7,7,9,9,9', 'maç hedefleri: Basit 3, Orta 5, Zor 7, Usta 9');
// 8c) Değerlendirme klasik oyuna bakar: önde olmak iyi, açık pul kötü, kırmak iyi, bitirmek en iyisi
G = blank(); G.pts[0][20] = 15; G.pts[1][2] = 15; eq(R.evaluate(G, 0) > R.evaluate(G, 1), true, 'yolu kısa olan önde');
G = blank(); G.pts[0][23] = 0; G.off[0] = 15; G.pts[1][3] = 15; eq(R.evaluate(G, 0) > 1e5, true, 'bitiren kazanır');
{ const a = blank(); a.pts[0][11] = 2; a.pts[0][18] = 13; a.pts[1][2] = 2; a.pts[1][15] = 13;
  const b = blank(); b.pts[0][11] = 1; b.pts[0][12] = 1; b.pts[0][18] = 13; b.pts[1][2] = 2; b.pts[1][15] = 13;
  eq(R.evaluate(a, 0) > R.evaluate(b, 0), true, 'kapı, açık iki puldan iyidir'); }
{ const a = blank(); a.pts[0][18] = 14; a.pts[0][5] = 1; a.pts[1][10] = 14; a.bar[1] = 1;
  const b = blank(); b.pts[0][18] = 14; b.pts[0][5] = 1; b.pts[1][10] = 14; b.pts[1][23 - 5 + 0] = 0; b.pts[1][4] = 1;
  eq(R.evaluate(a, 0) > R.evaluate(b, 0), true, 'rakibin kırık pulu iyidir'); }
// 8d) Rakip gücü: en güçlü seviye, rastgele oynayan oyuncuyu açık ara yener
{ let w = 0; const N = 60;
  for (let i = 0; i < N; i++) { const g = R.create({ mode: 'ai', k: 12, stage: R.STAGES[12] }); g.target = 1; g.mc = null;
    for (let j = 0; j < 20000 && !R.over(g); j++) { let m; if (g.turn === 0) { const ms = R.moves(g); m = ms[Math.floor(Math.random() * ms.length)]; } else m = R.aiMove(g); R.play(g, m); }
    if (g.winner === 1) w++; }
  eq(w >= N * 0.8, true, 'yapay zekâ rastgele oyuncuyu yener: ' + w + '/' + N); }
// 12c) Şablon sözleşmesi: zar biçimi, bardan giriş kodu, arayüzün kullandığı yardımcılar
G = blank(); G.pts[0][5] = 15; G.pts[1][5] = 15;
info = rollAs(G, 0, 4, 4);
eq([G.dice.kind, G.dice.start, G.dice.v, G.dice.cnt, G.dice.tek, G.dice.rem, info.dbl, info.seat], ['d', 4, 4, 4, 1, [4, 4, 4, 4], true, 0], 'çift: şablonun { kind: d } biçimi, merdiven yok (tek = 1)');
info = R.play(G, { f: 5, t: 9 });
eq([G.dice.cnt, G.dice.rem, G.dice.v, info.die, R.diceDone(G)], [3, [4, 4, 4], 4, 4, false], 'çiftte cnt kalan hamleyle birlikte azalır, sayı değişmez');
eq([R.reach(G, 5), R.reach(G, 9), R.canPass(G, R.options(G).length), R.canPass(G, 0)], [[9], [13], false, true], 'reach ve canPass: hamle varken tur kapatılamaz');
for (let i = 0; i < 3; i++) R.play(G, { f: 5, t: 9 });
eq([R.diceDone(G), R.moves(G)], [true, [pass]], 'dört hamle oynandı: tur bitir adımıyla kapanır');
info = R.play(G, pass);
eq([info.pass, info.left, G.lastDice, G.dice, G.turn], ['turn', 0, [4, 4, 0], null, 1], 'çiftin son zar kaydı [sayı, sayı, atan]');
G = blank(); G.bar[0] = 1; G.pts[0][20] = 14; G.pts[1][5] = 15; rollAs(G, 0, 6, 2);
eq([R.BAR, ft(G), R.reach(G, R.BAR).sort(), R.allHome(G, 0)], [25, ['25>1', '25>5'], [1, 5], false], 'kırık pul f = 25 ile girer; kırık varken toplama bölgesi tamam sayılmaz');
const bm = R.bestMove(G, 2); eq([bm.from, typeof bm.to, typeof bm.die, R.legal(G, { f: bm.from, t: bm.to })], [25, 'number', 'number', true], 'bestMove kurala uygun bir seçenek döndürür');
G = blank(); G.pts[0][20] = 15; G.pts[1][5] = 15; eq([R.allHome(G, 0), R.allHome(G, 1)], [true, false], 'allHome');
G = R.create({ mode: 'ai', k: 4, stage: R.STAGES[4] });
eq([G.target, G.rule.manual, G.rule.pass, G.rule.head, G.kapili, G.headOut, G.look, R.STAGES[4].target, R.LIGS[2].name], [5, false, 0, 0, [0, 0], 0, 2, 5, 'Orta'], 'şablonun lig ve seviye alanları; hedef seviyede durur');
G = blank(); G.target = 1; G.pts[0][23] = 1; G.off[0] = 14; G.pts[1][20] = 14; G.off[1] = 1; rollAs(G, 0, 2, 1); info = R.play(G, { f: 23, t: R.OFF });
eq([G.done, G.winner, G.endPts, info.win, info.pts, R.result(G).winner], [true, 0, 1, 0, 1, 0], 'maç sonu: endPts ve result');
// 13) Benzetim: başlangıç konumunda kazanma şansı yarı yarıya dolayında; yolu çok kısa olan kazanır
let t0 = Date.now(); G = R.create({ mode: 'local', k: 0, stage: null }); G.roller = 0;
let sm = R.sample(R.lite(G), 400);
eq(sm.w > 160 && sm.w < 290, true, 'başlangıçta atış sırası kendisinde olan 400 benzetimin ' + sm.w + ' tanesini kazandı');
G = blank(); G.pts[0][22] = 4; G.off[0] = 11; G.pts[1][2] = 15; G.roller = 0; sm = R.sample(R.lite(G), 100);
eq(sm.w > 95, true, 'önde olan taraf benzetimde kazanır: ' + sm.w);
console.log('400 benzetim ' + (Date.now() - t0) + ' ms');
// 14) Yapay zeka planı geçerli adımlardan oluşur; kayıttan dönen oyun da geçerlidir
for (const k of [1, 5, 8, 12]) {
  G = R.create({ mode: 'ai', k: k, stage: R.STAGES[k] });
  for (let i = 0; i < 40000 && !R.over(G); i++) { const m = R.aiMove(G); if (!R.legal(G, m)) throw new Error('geçersiz adım ' + JSON.stringify(m)); if (!R.play(G, m)) throw new Error('adım uygulanamadı'); if (i === 60) { G = JSON.parse(JSON.stringify(G)); if (!R.valid(G)) throw new Error('kayıt geçersiz'); } }
  if (!R.over(G)) throw new Error('maç bitmedi');
}
// 15) Benzetimli seçim (planTurnMC; şu an hiçbir seviyede açık değil): gerçek zara ve konuma dokunmaz; oyunu bitiren planı seçer
eq(R.STAGES.map(st => (st && st.mc ? 1 : 0)).join(''), '0000000000000', 'benzetimli seçim hiçbir seviyede açık değil (ölçümde rakibi zayıflattı)');
G = R.create({ mode: 'ai', k: 12, stage: R.STAGES[12] });
while (!G.dice || G.open) R.play(G, R.aiMove(G, Math.random, { slip: 0, force: 0.3 }));
{ const r0 = G.rolls, k0 = JSON.stringify([G.pts, G.bar, G.off, G.tn, G.dice]), pl = R.planTurnMC(G, Math.random, G.force, 3, 10);
  eq(G.rolls, r0, 'benzetim oyunun zar sayacını ilerletmez'); eq(JSON.stringify([G.pts, G.bar, G.off, G.tn, G.dice]), k0, 'benzetim konumu değiştirmez');
  eq(pl.length > 0 && R.legal(G, pl[0]), true, 'benzetimli plan geçerli adımla başlar'); }
G = blank(); G.pts[0][22] = 1; G.pts[0][23] = 1; G.off[0] = 13; G.pts[1][18] = 4; G.off[1] = 11; G.roller = G.turn = 0; G.dice = { kind: 'n', a: 2, b: 1, rem: [2, 1] };
{ const pl = R.planTurnMC(G, Math.random, 0.45, 4, 8); eq([pl[0].f, pl[0].t, pl[1].f, pl[1].t].join(), [22, 24, 23, 24].join(), 'iki pulu da toplayıp oyunu kazanır'); }
// 16) Tek pulla art arda zar (combo) ve oynanmayan hamlenin nedeni (why): arayüz bunlarla "toplam kadar ötedeki haneye dokunma"yı ve ret açıklamasını yapar
{ const dz = (a, b) => (a === b ? { kind: 'd', start: a, v: a, cnt: 4, tek: 1, rem: [a, a, a, a] } : { kind: 'n', a: a, b: b, rem: [a, b] });
  const kur = f => { const g = blank(); g.roller = g.turn = 0; f(g); return g; };
  G = kur(g => { g.pts[0][0] = 2; g.pts[0][11] = 13; g.pts[1][0] = 15; g.dice = dz(6, 4); });
  eq(R.combo(G, 0)[10], [{ f: 0, t: 6 }, { f: 6, t: 10 }], 'iki zar art arda: 0 → 10');
  eq(R.why(G, 0, 10), null, 'toplam kadar ötedeki hane oynanabilir'); eq(R.why(G, 0, 7).c, 'uzak', 'zarların götürmediği hane'); eq(R.why(G, 11, 5).c, 'yon', 'geriye gidilmez');
  eq(R.why(G, 3, null).c, 'yok', 'pulu olmayan hane');
  // her adımı gerçekten oynanabilir: yol sırayla uygulanır
  { const H = JSON.parse(JSON.stringify(G)); for (const m of R.combo(H, 0)[10]) { eq(R.legal(H, m), true, 'yolun adımı kurala uygun'); R.play(H, m); } eq(H.pts[0][10], 1, 'pul toplam kadar ilerledi'); }
  // ara duraklardan biri kapalıysa öteki sıra seçilir; ikisi de kapalıysa yol yoktur
  G = kur(g => { g.pts[0][0] = 2; g.pts[0][11] = 13; g.pts[1][23 - 6] = 2; g.pts[1][0] = 13; g.dice = dz(6, 4); });
  eq(R.combo(G, 0)[10], [{ f: 0, t: 4 }, { f: 4, t: 10 }], 'kapalı durağın çevresinden dolaşır');
  G = kur(g => { g.pts[0][0] = 2; g.pts[0][11] = 13; g.pts[1][23 - 6] = 2; g.pts[1][23 - 4] = 2; g.pts[1][0] = 11; g.dice = dz(6, 4); });
  eq(R.combo(G, 0)[10], undefined, 'iki durak da kapalı: yol yok'); eq(R.why(G, 0, 10).c, 'ara', 'neden: aradaki durak kapalı'); eq(R.why(G, 0, null).c, 'kapi', 'neden: rakibin kapısı');
  eq(R.why(G, 0, null).list.length, 2, 'iki zar için de neden');
  // arada kırma yapmayan yol yeğlenir
  G = kur(g => { g.pts[0][0] = 2; g.pts[0][11] = 13; g.pts[1][23 - 6] = 1; g.pts[1][0] = 14; g.dice = dz(6, 4); });
  eq(R.combo(G, 0)[10], [{ f: 0, t: 4 }, { f: 4, t: 10 }], 'arada kırma yapmayan sıra');
  // çift zar: 2, 3, 4 kat
  G = kur(g => { g.pts[0][0] = 2; g.pts[0][11] = 13; g.pts[1][0] = 15; g.dice = dz(3, 3); });
  eq(Object.keys(R.combo(G, 0)).map(Number).sort((a, b) => a - b), [6, 9, 12], 'çift zarda 2, 3 ve 4 kat'); eq(R.combo(G, 0)[12].length, 4, 'dört adım');
  // kırık pul: girip yürür; iki kırık pul varken yürüyemez
  G = kur(g => { g.bar[0] = 1; g.pts[0][11] = 14; g.pts[1][0] = 15; g.dice = dz(5, 2); });
  eq(R.combo(G, R.BAR)[6].length, 2, 'kırık pul girip yürür'); eq(R.combo(G, R.BAR)[6][0].f, R.BAR, 'ilk adım giriş'); eq(R.combo(G, R.BAR)[6][1].t, 6, 'ikinci adım yürüyüş');
  eq(R.why(G, 11, null).c, 'bar', 'önce kırık pul girer');
  G = kur(g => { g.bar[0] = 2; g.pts[0][11] = 13; g.pts[1][0] = 15; g.dice = dz(5, 2); }); eq(Object.keys(R.combo(G, R.BAR)).length, 0, 'iki kırık pul: önce ikisi de girer');
  // toplama: yürüyüp toplar; içeride değilken neden 'ev'; büyük zarda en gerideki
  G = kur(g => { g.pts[0][19] = 1; g.pts[0][22] = 3; g.off[0] = 11; g.pts[1][0] = 15; g.dice = dz(3, 2); });
  eq(R.combo(G, 19)[24], [{ f: 19, t: 22 }, { f: 22, t: 24 }], 'yürüyüp toplar');
  G = kur(g => { g.pts[0][10] = 1; g.pts[0][22] = 14; g.pts[1][0] = 15; g.dice = dz(6, 2); }); eq(R.why(G, 22, 24).c, 'ev', 'hepsi içeride değilken toplanmaz');
  G = kur(g => { g.pts[0][19] = 1; g.pts[0][22] = 14; g.pts[1][23 - 21] = 2; g.pts[1][0] = 13; g.dice = dz(6, 2); }); eq(R.why(G, 22, 24), null, 'büyük zar önce en gerideki pulu toplar, sonra 2 ile bu pul toplanır');
  G = kur(g => { g.pts[0][19] = 1; g.pts[0][22] = 14; g.pts[1][23 - 21] = 2; g.pts[1][0] = 13; g.dice = dz(6, 5); }); eq(R.why(G, 22, null).c, 'geri', 'büyük zarla yalnız en gerideki toplanır');
  // zorunlu hamle: tek başına olur ama öteki zarı yakar; yalnız biri oynanabiliyorsa büyük zar
  G = kur(g => { g.pts[0][0] = 1; g.pts[0][3] = 1; g.off[0] = 13; g.pts[1][23 - 5] = 2; g.pts[1][23 - 8] = 2; g.pts[1][23 - 6] = 2; g.pts[1][0] = 9; g.dice = dz(5, 3); });
  // 0: 3 ile 3'e gider, 5 ile 5 kapalı. 3: 3 ile 6 kapalı, 5 ile 8 kapalı. Büyük zar (5) hiçbir pula oynanamadığından küçük zar serbesttir
  eq(R.why(G, 0, 3), null, 'büyük zar hiç oynanamıyorsa küçük oynanır');
  G = kur(g => { g.pts[0][0] = 1; g.pts[0][10] = 1; g.off[0] = 13; g.pts[1][23 - 8] = 2; g.pts[1][23 - 13] = 2; g.pts[1][23 - 15] = 2; g.pts[1][23 - 5] = 2; g.pts[1][0] = 7; g.dice = dz(5, 3); });
  // 0: 3 → 3 (sonra 5 → 8 kapalı), 5 → 5 kapalı. 10: 3 → 13 kapalı, 5 → 15 kapalı. Yalnız 0'dan 3 oynanır: tek hamle, serbest
  eq(R.options(G).map(m => m.from + '>' + m.to).join(), '0>3', 'tek oynanabilir hamle');
  G = kur(g => { g.pts[0][0] = 1; g.pts[0][10] = 1; g.off[0] = 13; g.pts[1][23 - 8] = 2; g.pts[1][23 - 13] = 2; g.pts[1][23 - 18] = 2; g.pts[1][0] = 9; g.dice = dz(5, 3); });
  // 0: 3 → 3, 5 → 5. 10: 3 → 13 kapalı, 5 → 15. 0'dan 5 oynanırsa (5'te) 3 → 8 kapalı ve 10'dan 3 kapalı: 3 yanar. Oysa 0 → 3, sonra 10 → 15 ile iki zar da oynanır.
  eq(R.why(G, 0, 5).c, 'zorunlu', 'öteki zarı yakan hamle: neden zorunlu hamle kuralı'); eq(R.why(G, 0, 3), null, 'iki zarı da oynatan hamle serbest');
  G = kur(g => { g.pts[0][0] = 1; g.off[0] = 14; g.pts[1][23 - 8] = 2; g.pts[1][0] = 13; g.dice = dz(5, 3); });
  // tek pul: 3 ile 3'e, 5 ile 5'e gider; hangisi oynanırsa oynansın öteki 8'de kapalı: yalnız biri oynanır, büyük olan zorunlu
  eq(R.options(G).map(m => m.from + '>' + m.to).join(), '0>5', 'yalnız biri oynanabiliyorsa büyük zar'); eq(R.why(G, 0, 3).c, 'buyuk', 'neden: büyük zar oynanır'); eq(R.why(G, 0, 3).d, 5, 'büyük zar 5');
  // beşlik sınırı ve vur-kaç kilidi
  G = kur(g => { g.max5 = true; g.pts[0][0] = 1; g.pts[0][3] = 5; g.pts[0][5] = 5; g.pts[0][20] = 4; g.pts[1][0] = 15; g.dice = dz(5, 3); });
  eq(R.why(G, 0, null).c, 'bes', 'neden: beşlik sınırı');
  G = kur(g => { g.vk = true; g.lk = 1 << 2; g.pts[0][20] = 1; g.pts[0][5] = 14; g.pts[1][0] = 15; g.dice = dz(2, 1); }); G.dice.rem = [1];
  eq(R.locked(G, 20), true, 'kilitli pul'); eq(R.why(G, 20, null).c, 'kilit', 'neden: vur-kaç kilidi');
}
// 17) 1.000 rastgele oyun: her adım kurala uygun, pul sayısı korunur, iki renk aynı hanede durmaz, her oyun biter, puan tutarlı
{ const t1 = Date.now(); let games = 0, mars = 0;
  for (let i = 0; i < 1000; i++) {
    const g = R.create({ mode: 'local', k: 0, stage: null }); g.target = 1;
    let n = 0;
    while (!R.over(g)) {
      if (++n > 5000) throw new Error('oyun bitmiyor');
      const ms = R.moves(g), m = ms[Math.floor(Math.random() * ms.length)];
      if (!R.legal(g, m)) throw new Error('geçersiz'); const u = R.play(g, m); if (!u) throw new Error('uygulanamadı');
      for (const P of [0, 1]) { if (count(g, P) !== 15) throw new Error('pul sayısı bozuldu'); }
      for (let p = 0; p < 24; p++) if (g.pts[0][p] && g.pts[1][23 - p]) throw new Error('iki renk aynı hanede');
      if (u.win != null) { games++; if (g.off[u.win] !== 15) throw new Error('bitirmeden kazandı'); if (u.pts === 2) { mars++; if (g.off[1 - u.win]) throw new Error('yanlış mars'); } else if (!g.off[1 - u.win]) throw new Error('mars sayılmadı'); }
    }
  }
  eq(games, 1000, 'bin oyun bitti'); console.log('1000 rastgele oyun ' + (Date.now() - t1) + ' ms, mars ' + mars); }
console.log('Kural sınaması temiz.');
