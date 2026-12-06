'use strict';
// LİMUZİN TAVLA · seviye ölçümü. Orta güçte bir vekil oyuncu (rakiple aynı değerlendirme, sekiz turda bir dalgın oynar)
// seviyenin rakibiyle maç yapar.
//   node tools/sim.js <maç sayısı> [seviye]      seviye verilmezse 1-12 ve alıştırma (0) ölçülür
//   node tools/sim.js <maç sayısı> x <slip> <force> <hedef> [lig]      deneme: seviye tablosu dışında bir rakip
//   Ortam değişkenleri (yalnız deneme için): HEDEF (maç hedefi; 1 = tek oyun), MC (aday,benzetim), SLIP, FORCE (seviyenin rakibini değiştirir), CAP (bütün seviyelere zorlanan kum saati; 0 = sınırsız), WILD, PSLIP ve PFORCE (vekilin ayarları), CUBE_N
const R = require('../game/logic.js');
const N = +process.argv[2] || 40, only = process.argv[3] != null && process.argv[3] !== 'x' ? +process.argv[3] : null;
if (process.env.WILD) R.WILD = +process.env.WILD;
if (process.env.CAP != null) R.CAPX = +process.env.CAP;
R.CUBE_N = +process.env.CUBE_N || 60;   // ölçüm hızlı olsun diye oyundaki 120 yerine 60 benzetim
const PROXY = { slip: process.env.PSLIP != null ? +process.env.PSLIP : 0.125, force: process.env.PFORCE != null ? +process.env.PFORCE : 0.3 };
function check(G) {
  for (const P of [0, 1]) {
    let n = G.off[P] + G.bar[P]; for (let p = 0; p < 24; p++) { n += G.pts[P][p]; if (G.pts[P][p] < 0) throw new Error('eksi pul'); }
    if (n !== R.ALL) throw new Error('pul sayısı bozuldu: ' + n);
    if (G.bar[P] < 0) throw new Error('eksi kırık');
  }
  const c = G.cube.v; if (c < 1 || c > 64 || (c & (c - 1))) throw new Error('küp bozuk: ' + c);
  if (!G.rule.cube && c !== 1) throw new Error('küpsüz ligde küp oynadı');
  if (!G.vk && G.lk) throw new Error('yasak yokken vur-kaç kilidi');
  if (G.cap && G.tn > G.cap) throw new Error('kum saati aşıldı: ' + G.tn);
  if (G.max5) for (const P of [0, 1]) for (let p = 0; p < 24; p++) if (G.pts[P][p] > 5 && p !== 11 && p !== 18) throw new Error('beşlik sınırı aşıldı');
  for (let p = 0; p < 24; p++) if (G.pts[0][p] && G.pts[1][23 - p]) throw new Error('iki renk aynı hanede');
}
function match(k, custom) {
  const G = R.create({ mode: 'ai', k, stage: custom || (k ? R.STAGES[k] : null) });
  if (process.env.HEDEF) G.target = +process.env.HEDEF;   // deneme: tek oyunluk ölçüm için HEDEF=1
  if (!custom && process.env.MC != null) G.mc = process.env.MC ? process.env.MC.split(',').map(Number) : null;
  if (!custom && process.env.SLIP != null) G.slip = +process.env.SLIP;
  if (!custom && process.env.FORCE != null) G.force = +process.env.FORCE;
  let steps = 0, rolls = 0, tmax = 0, lost = 0, cubeSum = 0, cubeMax = 1, locks = 0, gap = 0, natural0 = 0;
  while (!R.over(G)) {
    if (++steps > 400000) throw new Error('maç bitmiyor');
    const t0 = process.hrtime.bigint();
    const m = R.aiMove(G, Math.random, G.turn === 0 ? PROXY : null);
    if (G.turn === 1) { const ms = Number(process.hrtime.bigint() - t0) / 1e6; if (ms > tmax) tmax = ms; }
    if (!R.legal(G, m)) throw new Error('geçersiz adım ' + JSON.stringify(m));
    const lk0 = G.lk, u = R.play(G, m); if (!u) throw new Error('adım uygulanamadı ' + JSON.stringify(m)); if (u.roll) rolls++; if (u.left) lost += u.left;
    if (G.lk && !lk0) locks++;
    if (u.win != null) {
      cubeSum += u.cube; if (u.cube > cubeMax) cubeMax = u.cube;
      const e = G.between || G.end; if (u.base) gap += Math.abs(e.yol[0] - e.yol[1]);
      if (u.base && !u.cap && u.win === 0) natural0++;
      if (u.base && G.off[u.win] !== R.ALL) throw new Error('pullar bitmeden oyun bitti');
      if (u.cap && G.tn !== G.cap) throw new Error('kum saati yanlış turda doldu');
    }
    if (!G.between && !G.done) check(G);
  }
  return { won: G.winner === 0, games: G.game, rolls, sc: [G.players[0].score, G.players[1].score], kum: G.kum[0] + G.kum[1], tm: G.mars[0] + G.mars[1], alti: G.alti[0] + G.alti[1],
    kirma: G.kirma[0] + G.kirma[1], kirma0: G.kirma[0], cifte: G.cifte[0] + G.cifte[1], cifte0: G.cifte[0], lost, tmax, locks, gap, natural0,
    kup40: G.kup4[0], katla: G.katla[0] + G.katla[1], katla1: G.katla[1], birak: G.birak[0] + G.birak[1], cubeSum, cubeMax };
}
function run(label, k, custom) {
  let w = 0, g = 0, r = 0, ku = 0, tm = 0, ki = 0, k0 = 0, ci = 0, c0 = 0, lo = 0, s2 = 0, s3 = 0, tmax = 0, ka = 0, k1 = 0, bi = 0, cs = 0, cm = 1, s6 = 0, al = 0, lk = 0, gp = 0, n0 = 0;
  const T = custom ? custom.target : k ? R.STAGES[k].target : 1, A = custom || (k ? R.STAGES[k] : R.TRAIN);
  for (let i = 0; i < N; i++) { const x = match(k, custom); if (x.won) { w++; if (x.sc[1] * 2 < T) s2++; if (!x.sc[1]) s3++; if (x.kup40) s6++; if (x.natural0) n0++; } g += x.games; r += x.rolls; ku += x.kum; tm += x.tm; ki += x.kirma; k0 += x.kirma0; ci += x.cifte; if (x.cifte0) c0++; lo += x.lost; tmax = Math.max(tmax, x.tmax); ka += x.katla; k1 += x.katla1; bi += x.birak; cs += x.cubeSum; cm = Math.max(cm, x.cubeMax); al += x.alti; lk += x.locks; gp += x.gap; }
  const pc = (a, b) => Math.round(a / b * 100);
  console.log([label, A.slip, A.force, T, pc(w, N), (g / N).toFixed(1), Math.round(r / N), Math.round(r / g), pc(ku, g), pc(tm, g), Math.round(gp / g), (ki / g).toFixed(1), pc(k0, ki || 1), (ci / g).toFixed(2), pc(c0, N), pc(al, g), (lo / g).toFixed(1), (lk / g).toFixed(1), w ? pc(s2, w) : '-', w ? pc(s3, w) : '-', w ? pc(n0, w) : '-', Math.round(tmax), (ka / g).toFixed(2), ka ? pc(k1, ka) : '-', ka ? pc(bi, ka) : '-', (cs / g).toFixed(2), cm, w ? pc(s6, w) : '-'].join(' | '));
}
console.log('seviye | slip | force | hedef | vekil kazanma % | oyun/maç | atış/maç | atış/oyun | kum saatiyle biten oyun % | mars (oyun %) | oyun sonu yol farkı | kırma/oyun | kırmaların vekile ait olanı % | çifte kırma/oyun | vekil çifte kırma yaptı (maç %) | altı kapı (oyun %) | yanan zar/oyun | vur-kaç kilidi/oyun | kazanılan maçlarda: rakip yarının altında % | rakip hiç puan alamadı % | vekil en az bir oyunu rakip pullarını bitirince kazandı % | rakibin en uzun düşünmesi ms | katlama/oyun | katlamaların rakibe ait olanı % | bırakılan katlama % | oyun sonu ortalama küp | en yüksek küp | kazanılan maçlarda: vekil küp 4+ bir oyun kazandı %');
if (process.argv[3] === 'x') {
  const lig = +process.argv[7] || 1;
  const c = { name: 'x', lig: lig, fee: 0, ai: 'zor', sure: 0, slip: +process.argv[4], force: +process.argv[5], target: +process.argv[6] || 3, mc: process.env.MC ? process.env.MC.split(',').map(Number) : null };   // MC=aday,benzetim
  run('x', 1, c);
} else for (const k of only != null ? [only] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) run(k, k, null);
