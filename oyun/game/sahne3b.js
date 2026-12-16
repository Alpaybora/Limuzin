// Gerçek 3B katman (v27; kullanıcı, 23 Kasım 2026: "3B yapalım" — 2. yol, Three.js, aşamalı; bu, 1. aşama).
// Tahta yüzeyi ve dokunma bugünkü DOM'da kalır (tahta görseli, haneler, hayaletler, toplama yeri); bu katman onun ÜSTÜNE, birebir aynı
// perspektifle çizer: pullar gerçek silindir pul (üst yüzde takımın disk görseli ya da renkleri), zarlar gerçek küp, tahtanın kalınlığı,
// ışık, gölge, parlama. Kamera CSS'teki 3B eğimin (rotate:x, scale, translate, #stage perspektifi) aynısı olduğu için 3B nesneler DOM'daki
// dokunma alanlarının tam üstüne düşer: dokunma değişmeden çalışır. Konumlar her karede DOM'dan okunur (pulun yürüme geçişi dahil),
// oyun mantığına hiç dokunulmaz. WebGL açılamazsa kur() null döner, oyun CSS 3B'de kalır.
import * as THREE from '../kit/3b/three.module.min.js';
import { RoomEnvironment } from '../kit/3b/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from '../kit/3b/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../kit/3b/addons/libs/meshopt_decoder.module.js';
import { RoundedBoxGeometry } from './3b/RoundedBoxGeometry.js';   // Limuzin kabin takımı (aşağıda kabinKur) için

// Gerçek 3B pul modelleri (v29; kullanıcı: "kalan işleri de tamamla" — paketteki 96 model). Takımın modeli varsa (PUL[id].glb: renkli taşlar ve
// avatarlı pullar) silindir yerine o model çizilir; model inene kadar, ya da inmezse, silindir kalır. Paket dosyası bir kez iner (çarşıdaki
// 3B inceleme penceresiyle aynı adres, tarayıcı önbelleği ortak). Model yarıçapı 1 olacak biçimde ortalanıp ölçeklenir, yüzü +z'ye bakar.
const yukleyici = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), paketler = {}, modeller = {};
function modelYukle(url) {
  if (modeller[url]) return modeller[url];
  const i = url.indexOf('#'), p = i < 0 ? url : url.slice(0, i), ad = i < 0 ? null : url.slice(i + 1);
  const pk = ad ? (paketler[p] || (paketler[p] = fetch(p).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { delete paketler[p]; throw e; }))) : null;
  const gltf = ad ? pk.then(b => { if (!b[ad]) throw new Error('yok ' + ad); return yukleyici.parseAsync(JSON.stringify(b[ad]), ''); }) : yukleyici.loadAsync(url);
  return (modeller[url] = gltf.then(g => {
    const kok = g.scene; kok.updateMatrixWorld(true);
    const kutu = new THREE.Box3().setFromObject(kok), boy = kutu.getSize(new THREE.Vector3()), mer = kutu.getCenter(new THREE.Vector3());
    const r = Math.max(boy.x, boy.y) / 2 || 1, ic = new THREE.Group(), sar = new THREE.Group(); kok.position.sub(mer); ic.add(kok); ic.scale.setScalar(1 / r); sar.add(ic);   // iç grup birim yarıçapa indirir; dış grup sahnede pulun boyuna büyür
    sar.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    return { g: sar, yari: boy.z / 2 / r };   // yari: kalınlığın yarısı (yarıçap biriminde)
  }).catch(() => null));
}

// v31: pul ve tahta daha kalın, gölge daha koyu (kullanıcı: "her durumda 3B daha fazla olmalı").
const DOLGU = 0.88;            // görünen disk / pul kutusu (2.5B ve görselli pullar)
const KALIN = 0.6;   // v41: 0.42 → 0.5; v46: 0.6            // pul kalınlığı / yarıçap
// v38 (kullanıcı, 24 Kasım 2026: "pulların 3B modellerini Gulbaha'dan al", v37'de "pullar hâlâ düz"): modeller zaten Gulbaha'nınkiyle bire bir aynı; ama 24° eğik
// tahtada neredeyse tepeden görüldükleri için ince bir jeton gibi duruyorlardı (Gulbaha'nın 3B incele penceresi pulu 35° yandan, yakından gösterir).
// Kalınlık iki katına çıkarılır; ışık daha yandan gelir, yüzde parlaklık geçişi ve yanda gölge oluşur.
const MODEL_KAL = 2.1;   // v46: 1.8 → 2.1
const TAHTA_K = 0.09;          // tahta kalınlığı / tahta eni (v35: 0.05 → 0.09, kullanıcı: "tahtayı biraz daha kalın yapsak")

export function kur(o) {
  const { stage, gb } = o;
  let R;
  try {
    const t = document.createElement('canvas'); const gl = t.getContext('webgl2') || t.getContext('webgl');
    if (!gl) return null;
    R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (e) { return null; }
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.0;   // v47: ACES renkleri soldurup kaydırıyordu (kullanıcı: "24° açı verince renk bozuluyor", tahta solgun)
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const cv = R.domElement; cv.id = 'gb3d'; cv.setAttribute('aria-hidden', 'true');
  stage.appendChild(cv);

  const scene = new THREE.Scene();
  let KB = null; const kabin = () => KB || (KB = kabinKur(R, matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 600));   // ilk kabin takımında pişirilir
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  const cam = new THREE.PerspectiveCamera(30, 1, 1, 20000);
  const grup = new THREE.Group(); scene.add(grup);
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x2a1a10, 0.45));
  const isik = new THREE.DirectionalLight(0xffffff, 1.35); isik.castShadow = true; isik.shadow.mapSize.set(1024, 1024); isik.shadow.bias = -0.0004; isik.shadow.normalBias = 0.6;
  grup.add(isik); grup.add(isik.target);

  // Tahtanın kalınlığı: üst yüzü görünmez (yüzey DOM'dan geliyor), yan ve alt yüzler ahşap. Gölge alan yüzey: yalnız gölgeyi çizer.
  const ahsap = new THREE.MeshStandardMaterial({ color: 0x3b2414, roughness: 0.55, metalness: 0.05 });
  const gizli = new THREE.MeshBasicMaterial({ visible: false });
  const blok = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [ahsap, ahsap, ahsap, ahsap, gizli, ahsap]); grup.add(blok);
  // v41 (kullanıcı, 25 Kasım 2026: "tavlaların iç derinliğini de biraz arttıralım"): dış çerçeve oyun alanından yükseltilir; alan çukurda kalır.
  // Dört çıta: üst yüzü tahtanın kendi çerçeve şeridi (görselin aynı bölgesi), iç duvarı aynı şeridin koyusu, dış yüzü yan desen. Gölge alana düşer.
  // Ölçü: çerçeve eni kısa kenarın CERC_EN'i, yükseklik tahta eninin CERC_YUK'u. Doku inene kadar gizli.
  // v43 (kullanıcı, 25 Kasım 2026, Sedef Lake ekran görüntüsünde iki oyun alanını ve orta çubuğu işaretleyerek: "pullar tahtaya tam oturmalı,
  // siyahla belirlediğim alanlar yüksekte kalmalı, pullar 3D özelliğini kaybetmemeli"): yükselen kısım artık tahtanın gerçek çerçevesi: oyun alanının
  // (hanelerin) dışında kalan her şey ve orta çubuk. Sınırlar oyunun GEO'sundan gelir (o.alan(): ekran yönünde kesirler), her tahtada kendi çerçevesine oturur.
  // Toplama yeri oyun alanıyla birlikte çukurda kalır. Kırık pul orta çubuğun üstünde durur. Ad şeritleri (.vname) ve tahta adı çıtanın dokusuna çizilir.
  const CERC_YUK = 0.028;   // v46 (kullanıcı, 25 Kasım 2026: "iç derinliği biraz daha derinleştir, pullar tam otursun, pulların 3 boyutluluğunu da arttır"): 0.016 → 0.028
  const cerc = [0, 1, 2, 3, 4].map(() => { const m = new THREE.Mesh(blok.geometry, [gizli, gizli, gizli, gizli, gizli, gizli]); m.visible = false; m.castShadow = true; m.receiveShadow = true; grup.add(m); return m; });   // alt, üst, sağ, sol, orta çubuk
  let cercH = 0;   // çıta yüksekliği (dünya birimi); kırık pul bunun üstünde
  const cercM = [];
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.45 })); golge.receiveShadow = true; grup.add(golge);

  // ---- v37 (kullanıcı, 24 Kasım 2026: "tavla yan yattığında kenarlar hep kahverengi kalıyor, onu tavla motifiyle desteklemek gerek"):
  // tahtanın dört yan yüzü kendi çerçevesinin deseniyle kaplanır. Tahta (görselli ya da kodla çizilen) ekranda göründüğü yönde bir tuvale çizilir;
  // her kenardan çerçevenin dış şeridi alınır, en dış satırı yüzeye bitişik olacak şekilde yan yüze sarılır (kenar pervazı gibi). Doku inene kadar ahşap.
  const kenarM = [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: 0xe6e6e6, roughness: 0.5, metalness: 0.08 }));
  let kenarK = '', tabanK = '', taban = null;
  const alanOf = () => { try { return o.alan ? o.alan() : null; } catch (e) { return null; } };
  function adlar() {   // ad şeritleri: metin, konum, yazı biçimi (çıta dokusuna çizilir)
    return [...gb.querySelectorAll('.vname')].filter(e => e.textContent && e.offsetWidth).map(e => { const cs = getComputedStyle(e); return [e.textContent, e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight, cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily, cs.color, cs.writingMode]; });
  }
  function kenarKur() {
    const sv = gb.querySelector('#gbSvg svg'); if (!sv) return;
    const im = sv.querySelector('image'), vb = (sv.getAttribute('viewBox') || '0 0 754 558').trim().split(/\s+/).map(Number);
    const A = alanOf(), ad = adlar();
    const tk = (im ? im.getAttribute('href') : 'svg') + '|' + sv.innerHTML.length + '|' + vb.join(',');
    const k = tk + '|' + JSON.stringify(A) + '|' + JSON.stringify(ad) + '|' + gb.offsetWidth;
    if (k === kenarK) return; kenarK = k;
    const cwT = 1024, chT = Math.round(cwT * vb[3] / vb[2]);
    const bitti = base => {
      if (kenarK !== k || !acik) return;
      let cw = cwT, ch = chT, c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d'); x.drawImage(base, 0, 0, cw, ch);
      const gw = gb.offsetWidth || 1, gh = gb.offsetHeight || 1;
      ad.forEach(([t, l, tp, w, h, font, col, wm]) => {   // ad şeritleri
        x.save(); x.font = font.replace(/([\d.]+)px/, (m, n) => (n * cw / gw).toFixed(1) + 'px'); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.translate((l + w / 2) * cw / gw, (tp + h / 2) * ch / gh); if (/vertical/.test(wm)) x.rotate(Math.PI / 2);
        { const tw = x.measureText(t).width, fh = parseFloat(x.font.match(/([\d.]+)px/)[1]) || 12; x.fillStyle = 'rgba(14,8,4,.72)'; x.beginPath(); x.roundRect(-tw / 2 - fh * .45, -fh * .68, tw + fh * .9, fh * 1.36, fh * .68); x.fill(); x.fillStyle = '#f3e7cf'; }   // Limuzin: ad, menteşeli çubuğun üstünde okunsun diye koyu levhada
        x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowOffsetY = -1; x.fillText(t, 0, 0); x.restore();
      });
      // Limuzin (7 Aralık 2026): doku, kırpılmış (görünen) tahtadan alınır. Görsel alandan genişse üstte ve altta boşluk kalır; eski kod yan yüzü ve
      // çerçeveyi bu boşluktan (kara) kesiyordu. Kesirler (o.alan) de görünen tahtaya göre.
      { const kv = n => parseFloat(gb.style.getPropertyValue(n)) || 0, x0 = Math.round(kv('--cl') * cw), y0 = Math.round(kv('--ct') * ch), kw = Math.max(8, cw - x0 - Math.round(kv('--cr') * cw)), kh = Math.max(8, ch - y0 - Math.round(kv('--cb') * ch));
        if (x0 || y0 || kw !== cw || kh !== ch) { const c2 = document.createElement('canvas'); c2.width = kw; c2.height = kh; c2.getContext('2d').drawImage(c, x0, y0, kw, kh, 0, 0, kw, kh); c = c2; cw = kw; ch = kh; } }
      const s = Math.round(Math.min(cw, ch) * 0.012), S = 96;   // yan yüz: çerçevenin en dış %1,2'si (tahta adı levhası ters görünmesin)
      const serit = (w, h, f) => { const d = document.createElement('canvas'); d.width = Math.max(1, w); d.height = Math.max(1, h); f(d.getContext('2d')); const t = new THREE.CanvasTexture(d); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
      const dik1 = (y0) => q => { q.translate(0, S); q.scale(1, -1); q.drawImage(c, 0, y0, cw, s, 0, 0, cw, S); };   // dış satır yüzeye bitişik
      const yat1 = (x0) => q => { q.translate(S, 0); q.scale(-1, 1); q.drawImage(c, x0, 0, s, ch, 0, 0, S, ch); };
      // Limuzin (7 Aralık 2026): orta çubuk (krom menteşe) çerçevenin dış satırına kadar uzandığı için yan yüzde aşağı sarkan bir boru gibi görünüyordu.
      // Yan yüz şeridinde çubuğun düştüğü bölüm, hemen yanındaki çerçeve parçasıyla örtülür.
      const barOrt = (f, yat) => q => { f(q); if (!A || !A.bar || (A.yon === 'x') === yat) return; q.setTransform(1, 0, 0, 1, 0, 0);
        const n = yat ? ch : cw, b0 = Math.round(A.bar[0] * n) - 3, b1 = Math.round(A.bar[1] * n) + 3, g = b1 - b0, k0 = Math.max(0, b0 - g);
        if (yat) q.drawImage(q.canvas, 0, k0, S, g, 0, b0, S, g); else q.drawImage(q.canvas, k0, 0, g, S, b0, 0, g, S); };
      const yeni = [serit(S, ch, barOrt(yat1(cw - s), true)), serit(S, ch, barOrt(yat1(0), true)), serit(cw, S, barOrt(dik1(0), false)), serit(cw, S, barOrt(dik1(ch - s), false))];   // +x sağ, -x sol, +y uzak, -y ön
      kenarM.forEach((m, i) => { if (m.map) m.map.dispose(); m.map = yeni[i]; m.color.set(0xe6e6e6); m.needsUpdate = true; });
      blok.material = [kenarM[0], kenarM[1], kenarM[2], kenarM[3], gizli, ahsap];
      cercM.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); cercM.length = 0;
      if (!A) { cerc.forEach(m => { m.visible = false; }); gb.classList.remove('g3cerc'); imza = ''; iste(); return; }
      const px = (f, n) => Math.max(1, Math.round(f * n)), L = px(A.l, cw), R = px(A.r, cw), T = px(A.t, ch), B = px(A.b, ch);
      const parca = (sx, sy, sw, sh) => serit(sw, sh, q => q.drawImage(c, sx, sy, sw, sh, 0, 0, sw, sh));
      const bolge = [[0, ch - B, cw, B], [0, 0, cw, T], [cw - R, T, R, ch - T - B], [0, T, L, ch - T - B]];
      if (A.bar) bolge.push(A.yon === 'x' ? [px(A.bar[0], cw), T, Math.max(1, px(A.bar[1] - A.bar[0], cw)), ch - T - B] : [L, px(A.bar[0], ch), cw - L - R, Math.max(1, px(A.bar[1] - A.bar[0], ch))]);
      const ustD = bolge.map(b => parca(...b));
      const yuz = ustD.map(t => new THREE.MeshBasicMaterial({ map: t, toneMapped: false }))   /* v47: çerçevenin üstü ışıksız: renkler tahta görseliyle bire bir (eskiden ışık ve ortam yansıması soldururdu) */, duvar = ustD.map(t => new THREE.MeshStandardMaterial({ map: t, color: 0x5a5a5a, roughness: 0.7 }));
      cercM.push(...yuz, ...duvar);
      // yüz sırası: +x, -x, +y, -y, +z (üst), -z
      cerc[0].material = [duvar[0], duvar[0], duvar[0], kenarM[3], yuz[0], gizli];   // alt: iç duvar +y, dış -y
      cerc[1].material = [duvar[1], duvar[1], kenarM[2], duvar[1], yuz[1], gizli];   // üst: iç -y, dış +y
      cerc[2].material = [kenarM[0], duvar[2], duvar[2], duvar[2], yuz[2], gizli];   // sağ: iç -x, dış +x
      cerc[3].material = [duvar[3], kenarM[1], duvar[3], duvar[3], yuz[3], gizli];   // sol: iç +x, dış -x
      if (A.bar) cerc[4].material = [duvar[4], duvar[4], duvar[4], duvar[4], yuz[4], gizli];
      cerc.forEach((m, i) => { m.visible = i < 4 || !!A.bar; });
      gb.classList.add('g3cerc'); imza = ''; iste();
    };
    // taban: tahtanın görünen hali (görselli tahtada görsel + SVG'deki yazılar). Görsel SVG'nin içine gömülüp tek resim olarak çizilir.
    if (tabanK === tk && taban) { bitti(taban); return; }
    const cl = sv.cloneNode(true); cl.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); cl.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink'); cl.setAttribute('width', vb[2]); cl.setAttribute('height', vb[3]);
    const ciz = () => { const img = new Image(); img.onload = () => { tabanK = tk; taban = img; bitti(img); }; img.onerror = () => {}; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(cl)); };
    const ci = cl.querySelector('image');
    if (!ci) { ciz(); return; }
    fetch(ci.getAttribute('href')).then(r => r.blob()).then(b => new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); }))
      .then(u => { ci.setAttribute('href', u); ci.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', u); ci.removeAttribute('onerror'); ciz(); }).catch(() => {});
  }

  // ---- pullar ----
  const silindir = new THREE.CylinderGeometry(1, 1, 1, 48, 1); silindir.rotateX(Math.PI / 2);   // ekseni +z (tahtadan yukarı)
  const halkaG = new THREE.TorusGeometry(1, 0.07, 10, 48);
  const dokular = {}, malz = {};
  const tl = new THREE.TextureLoader();
  function renkDoku(c) {   // renkli (çizimli) takım: üst yüz kendi renkleriyle
    const k = 'r:' + c.face + c.edge; if (dokular[k]) return dokular[k];
    const s = 256, cn = document.createElement('canvas'); cn.width = cn.height = s; const x = cn.getContext('2d');
    const g = x.createRadialGradient(s * 0.38, s * 0.32, s * 0.05, s / 2, s / 2, s / 2); g.addColorStop(0, c.face); g.addColorStop(1, c.edge);
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    x.lineWidth = s * 0.035; x.strokeStyle = c.edge; x.beginPath(); x.arc(s / 2, s / 2, s * 0.36, 0, 7); x.stroke();
    x.lineWidth = s * 0.012; x.strokeStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(s / 2, s / 2, s * 0.33, 0, 7); x.stroke();
    const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return (dokular[k] = t);
  }
  function resimDoku(url) {   // görselli takım: disk görseli kutunun %88'i; disk üst yüzü tam kaplasın diye yakınlaştırılır
    const k = 'i:' + url; if (dokular[k]) return dokular[k];
    const t = tl.load(url, () => iste()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    t.repeat.set(DOLGU, DOLGU); t.offset.set((1 - DOLGU) / 2, (1 - DOLGU) / 2); return (dokular[k] = t);
  }
  // v41: pulun yan yüzü için görselin dış halkası (yarıçapın %80-%97'si) açılıp şerit yapılır; böylece yan, pulun kendi taşı/rengi olur.
  function yanDoku(url, m) {
    const k = 'y:' + url; if (dokular[k]) { m.map = dokular[k]; m.color.set(0xffffff); return; }
    const im = new Image();
    im.onload = () => {
      try {
        const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.drawImage(im, 0, 0, n, n);
        const d = x.getImageData(0, 0, n, n).data, W = 256, H = 32, o2 = document.createElement('canvas'); o2.width = W; o2.height = H;
        const y = o2.getContext('2d'), od = y.createImageData(W, H), R = n / 2 * DOLGU;
        for (let i = 0; i < W; i++) { const a = i / W * Math.PI * 2;
          for (let j = 0; j < H; j++) { const r = R * (0.97 - 0.17 * Math.abs(j / (H - 1) - 0.5) * 2), px = Math.round(n / 2 + Math.cos(a) * r), py = Math.round(n / 2 + Math.sin(a) * r), s = (Math.min(n - 1, Math.max(0, py)) * n + Math.min(n - 1, Math.max(0, px))) * 4, t = (j * W + i) * 4;
            od.data[t] = d[s] * 0.82; od.data[t + 1] = d[s + 1] * 0.82; od.data[t + 2] = d[s + 2] * 0.82; od.data[t + 3] = 255; } }
        y.putImageData(od, 0, 0);
        const t = new THREE.CanvasTexture(o2); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; dokular[k] = t;
        m.map = t; m.color.set(0xffffff); m.needsUpdate = true; imza = ''; iste();
      } catch (e) {}
    };
    im.src = url;
  }
  function pulMalz(P) {
    const b = o.pul()[P] || {}, k = P + '|' + (b.img || '') + (b.face || '') + (b.side || '');
    if (malz[P] && malz[P].k === k) return malz[P];
    const ust = new THREE.MeshStandardMaterial({ map: b.img ? resimDoku(b.img) : renkDoku(b), roughness: 0.35, metalness: 0.12 });
    const yan = new THREE.MeshStandardMaterial({ color: new THREE.Color(b.side || '#555'), roughness: 0.45, metalness: 0.15 });
    if (b.img) yanDoku(b.img, yan);   // v41: yan yüz görselin dış halkasından
    return (malz[P] = { k, liste: [yan, ust, yan] });   // silindir grupları: yan, üst, alt
  }
  const HALKA = { can: 0xf3c64a, sel: 0xffe08a, prey: 0xf3c64a, risk: 0xe5484d };
  const halkaM = {}; Object.keys(HALKA).forEach(k => { halkaM[k] = new THREE.MeshBasicMaterial({ color: HALKA[k], transparent: true, opacity: 0.95, toneMapped: false }); });
  const pulMesh = new Map();   // DOM pul → {m, halka, sayi, t0, kalkis}
  function sayiDoku(n) {
    const k = 'n:' + n; if (dokular[k]) return dokular[k];
    const cn = document.createElement('canvas'); cn.width = 128; cn.height = 64; const x = cn.getContext('2d');
    x.fillStyle = 'rgba(12,10,8,.75)'; x.beginPath(); x.roundRect(8, 8, 112, 48, 24); x.fill();
    x.fillStyle = '#fff'; x.font = '700 34px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 64, 33);
    const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; return (dokular[k] = t);
  }

  // ---- zarlar ----
  const zarDoku = {};
  function yuzDoku(v, renk) {
    const k = v + '|' + renk.face + renk.pip; if (zarDoku[k]) return zarDoku[k];
    const s = 128, cn = document.createElement('canvas'); cn.width = cn.height = s; const x = cn.getContext('2d');
    const g = x.createLinearGradient(0, 0, s, s); g.addColorStop(0, renk.hi); g.addColorStop(1, renk.face); x.fillStyle = g; x.fillRect(0, 0, s, s);
    x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 6; x.strokeRect(3, 3, s - 6, s - 6);
    const P = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.27, .27], [.5, .5], [.73, .73]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.27, .27], [.73, .27], [.5, .5], [.27, .73], [.73, .73]], 6: [[.27, .25], [.73, .25], [.27, .5], [.73, .5], [.27, .75], [.73, .75]] }[v];
    x.fillStyle = renk.pip; P.forEach(p => { x.beginPath(); x.arc(p[0] * s, p[1] * s, s * 0.085, 0, 7); x.fill(); });
    const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; return (zarDoku[k] = t);
  }
  const zarG = new THREE.BoxGeometry(1, 1, 1);
  const zarMesh = [];   // sırayla DOM zarlarıyla eşleşir
  function zarMalz(v, renk) {   // +z yüzü atılan sayı; karşısı 7 - v; yanlar tutarlı
    const yan = v === 1 || v === 6 ? [2, 3] : v === 2 || v === 5 ? [1, 3] : [1, 2];
    const yuz = [yan[0], 7 - yan[0], yan[1], 7 - yan[1], v, 7 - v];
    return yuz.map(n => new THREE.MeshStandardMaterial({ map: yuzDoku(n, renk), roughness: 0.32, metalness: 0.02 }));
  }

  // ---- kamera ve yerleşim: CSS'teki dönüşümün birebir aynısı ----
  let sw = 0, sh = 0, imza = '', anim = 0, kare = 0, acik = true;
  function aci(cs) { const r = cs.rotate; if (!r || r === 'none') return 0; const m = /(-?[\d.]+)deg/.exec(r); return m ? +m[1] * Math.PI / 180 : 0; }
  function boyut() {
    const w = stage.clientWidth, h = stage.clientHeight; if (w !== sw || h !== sh) { sw = w; sh = h; R.setSize(w, h, false); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  }
  function iste() { anim = Math.max(anim, performance.now() + 120); }

  function kurKamera(css) {
    const P = parseFloat(getComputedStyle(stage).perspective) || 2000, Ox = sw / 2, Oy = sh;   // perspective-origin: 50% 100%
    const fw = 2 * Math.max(Ox, sw - Ox), fh = 2 * Math.max(Oy, sh - Oy);
    cam.aspect = fw / fh; cam.fov = 2 * Math.atan(fh / 2 / P) * 180 / Math.PI; cam.position.set(0, 0, P); cam.near = P * 0.05; cam.far = P * 4;
    cam.setViewOffset(fw, fh, fw / 2 - Ox, fh / 2 - Oy, sw, sh); cam.updateProjectionMatrix();
    const w = gb.offsetWidth, h = gb.offsetHeight, scs = css.scale && css.scale !== 'none' ? css.scale.split(' ').map(parseFloat) : [1], sc = scs[0] || 1, scY = scs[1] || sc;   // eğilen yönde uzatma (game.js egimUzat)
    const tr = (css.translate && css.translate !== 'none' ? css.translate.split(' ').map(parseFloat) : [0, 0]);
    grup.position.set(gb.offsetLeft + w / 2 + (tr[0] || 0) - Ox, -(gb.offsetTop + h + (tr[1] || 0) - Oy), 0);
    grup.rotation.set(-aci(css), 0, 0); grup.scale.set(sc, scY, sc);
    // tahta: kırpılan çerçeve payı (--cl, --ct, --cr, --cb) kadar içeride, görünen dikdörtgen
    const v = n => parseFloat(gb.style.getPropertyValue(n)) || 0, L = v('--cl') * w, T = v('--ct') * h, Rr = v('--cr') * w, B = v('--cb') * h;
    const bw = w - L - Rr, bh = h - T - B, cx = L + bw / 2 - w / 2, cy = -(T + bh / 2 - h), tk = Math.max(6, bw * TAHTA_K);
    blok.scale.set(bw, bh, tk); blok.position.set(cx, cy, -tk / 2 - 0.5);
    golge.scale.set(bw, bh, 1); golge.position.set(cx, cy, 0.3);
    { const A = alanOf(), hy = Math.max(3, bw * CERC_YUK), z = (hy - 0.5) / 2, hz = hy + 0.5; cercH = hy;   // yükseltilmiş çerçeve ve orta çubuk
      if (A) { const l = A.l * bw, r = A.r * bw, t = A.t * bh, b = A.b * bh, ic = bh - t - b, x0 = cx - bw / 2, y0 = cy + bh / 2;   // y0: üst kenar
        cerc[0].scale.set(bw, b, hz); cerc[0].position.set(cx, y0 - bh + b / 2, z);
        cerc[1].scale.set(bw, t, hz); cerc[1].position.set(cx, y0 - t / 2, z);
        cerc[2].scale.set(r, ic, hz); cerc[2].position.set(x0 + bw - r / 2, y0 - t - ic / 2, z);
        cerc[3].scale.set(l, ic, hz); cerc[3].position.set(x0 + l / 2, y0 - t - ic / 2, z);
        if (A.bar) { if (A.yon === 'x') { const bx = (A.bar[0] + A.bar[1]) / 2 * bw, bwid = (A.bar[1] - A.bar[0]) * bw; cerc[4].scale.set(bwid, ic, hz); cerc[4].position.set(x0 + bx, y0 - t - ic / 2, z); }
          else { const by = (A.bar[0] + A.bar[1]) / 2 * bh, bhh = (A.bar[1] - A.bar[0]) * bh, iw = bw - l - r; cerc[4].scale.set(iw, bhh, hz); cerc[4].position.set(x0 + l + iw / 2, y0 - by, z); } } } }
    const m = Math.max(bw, bh);
    isik.position.set(cx - m * 0.55, cy + m * 0.7, m * 0.9);   // v38: daha yandan (eskiden -0.3, 0.45, 1.2) isik.target.position.set(cx, cy, 0);
    const sc2 = isik.shadow.camera; sc2.left = sc2.bottom = -m * 0.75; sc2.right = sc2.top = m * 0.75; sc2.near = m * 0.2; sc2.far = m * 3; sc2.updateProjectionMatrix();
    return { w, h };
  }
  // DOM'daki bir öğenin tahta içindeki merkezi → grubun yerel koordinatı
  const yerel = (x, y, wh) => [x - wh.w / 2, -(y - wh.h)];

  const hazir = {};   // url → yüklenmiş model (yoksa silindir)
  function pullar(wh, now) {
    const els = gb.querySelectorAll('#gbPieces .ck'), gorulen = new Set(), bilgi = o.pul();
    [0, 1].forEach(P => { const u = bilgi[P] && bilgi[P].glb; if (u && !(u in hazir)) { hazir[u] = undefined; modelYukle(u).then(m => { hazir[u] = m; iste(); imza = ''; }); } });
    // v37 (kullanıcı, 24 Kasım 2026: "pullar 3D değil, oysa sana 3D pul yükledik"): yalnizTahta'da modeli olan takım gerçek 3B modelle çizilir,
    // DOM görseli o oyuncu için gizlenir (.g3p0/.g3p1); modeli olmayan takım (foto, 2.5B) DOM görseliyle kalır. Model inene kadar DOM görseli görünür.
    // v41 (kullanıcı, 25 Kasım 2026: "pullardaki 3D görünümü kaybettik, neden? 3D görünüm ver"): v37'den beri modeli olmayan takımlar (foto pullar,
    // klasik pul) düz DOM görseliyle kalıyordu. Artık her takım 3B: modeli olan model, olmayan kalın silindir (üst yüzde takımın görseli,
    // yanda görselin dış halkasından açılmış desen). DOM görseli iki oyuncuda da gizlenir; zarlar DOM'daki gerçek görselleriyle kalır.
    [0, 1].forEach(P => gb.classList.toggle('g3p' + P, !!o.yalnizTahta));
    els.forEach(e => {
      if (e.classList.contains('off') || !e.offsetWidth) return;
      const P = e.classList.contains('p1') ? 1 : 0, kut = e.offsetWidth, r = kut / 2 * DOLGU, kb = !!(bilgi[P] && bilgi[P].kabin), T = kb ? r * kabin().PUL_KAL * 1.25 : r * KALIN;
      let d = pulMesh.get(e);
      if (!d) { d = { m: new THREE.Mesh(silindir, pulMalz(P).liste), halka: new THREE.Mesh(halkaG, halkaM.can), sayi: new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false })), t0: 0, hareket: false };
        d.m.castShadow = true; d.m.receiveShadow = true; grup.add(d.m); grup.add(d.halka); grup.add(d.sayi); pulMesh.set(e, d); }
      d.m.material = pulMalz(P).liste;
      const u = bilgi[P] && bilgi[P].glb, md = u ? hazir[u] : null;
      if (md && d.url !== u) { if (d.g) grup.remove(d.g); d.g = md.g.clone(); d.yari = md.yari; grup.add(d.g); d.url = u; }
      if (!md && d.g) { grup.remove(d.g); d.g = null; d.url = null; }
      gorulen.add(e);
      if (kb && !d.km) { d.km = new THREE.Mesh(kabin().pulGeo, kabin().pulMalz(P, pulMesh.size)); d.km.castShadow = true; d.km.receiveShadow = true; d.kmP = P; d.kmA = Math.random() * Math.PI * 2; grup.add(d.km); }   // kmA: her pulun damarı başka yöne baksın
      if (d.km && d.kmP !== P) { d.km.material = kabin().pulMalz(P, pulMesh.size); d.kmP = P; }
      const hr = e.classList.contains('moving');
      if (hr && !d.hareket) d.t0 = now; if (!hr && d.hareket) d.oturT = now; d.hareket = hr;
      let z = T / 2 + (+e.style.zIndex || 1) * 0.04 + (e.classList.contains('bar') && cerc[4].visible ? cercH : 0);   // v43: kırık pul yükseltilmiş orta çubuğun üstünde
      if (hr) { const p = Math.min(1, (now - d.t0) / 320); z += Math.sin(Math.PI * p) * r * 1.1; anim = Math.max(anim, now + 60); }   // yürürken kavis çizerek kalkar
      else if (d.oturT && now - d.oturT < 260) { const p = (now - d.oturT) / 260; z += Math.abs(Math.sin(p * Math.PI * 2)) * r * 0.18 * (1 - p); anim = Math.max(anim, now + 30); }   // düşüp oturur
      const sel = e.classList.contains('sel'); if (sel) z += T * 1.2;
      const [lx, ly] = yerel(e.offsetLeft, e.offsetTop - kut * 0.04, wh);   // 2.5B diskin merkezi kutunun %46'sında
      d.m.position.set(lx, ly, z); d.m.scale.set(r, r, T); d.m.visible = !d.g && !kb;
      if (d.km) { d.km.visible = kb; if (kb) { d.km.position.set(lx, ly, z - T / 2); d.km.scale.set(r, r, T / kabin().PUL_KAL); d.km.rotation.set(0, 0, d.kmA); } }
      if (d.g) { d.g.visible = true; d.g.position.set(lx, ly, z - T / 2 + d.yari * r * MODEL_KAL); d.g.scale.set(r, r, r * MODEL_KAL); }   // v38: model kalınlığı abartılır, yatık tahtada yan yüzü görünsün
      const ust = d.g ? z - T / 2 + 2 * d.yari * r * MODEL_KAL : z + T / 2;   // pulun üst yüzü (halka ve sayı bunun üstüne)
      const hk = ['sel', 'can', 'risk', 'prey'].find(k => e.classList.contains(k));
      d.halka.visible = !!hk; if (hk) { d.halka.material = halkaM[hk]; d.halka.position.set(lx, ly, ust + 0.5); d.halka.scale.set(r * 1.02, r * 1.02, r); }
      const n = e.lastChild && e.lastChild.textContent;
      d.sayi.visible = !!n; if (n) { d.sayi.material.map = sayiDoku(n); d.sayi.position.set(lx, ly, ust + r * 0.2); d.sayi.scale.set(r * 1.1, r * 0.55, 1); }
    });
    pulMesh.forEach((d, e) => { if (!gorulen.has(e)) { d.m.visible = d.halka.visible = d.sayi.visible = false; if (d.g) d.g.visible = false; if (d.km) d.km.visible = false; } });
  }

  function zarlar(wh, now) {
    const kutu = gb.querySelector('#gbDice'), dz = kutu && kutu.style.visibility !== 'hidden' ? [...kutu.querySelectorAll('.die')] : [];
    const kz = !!(o.zarKabin && o.zarKabin()); gb.classList.toggle('g3z', kz && o.yalnizTahta);   // Limuzin: kehribar zar (DOM zarı gizlenir)
    while (zarMesh.length < dz.length) { const m = new THREE.Mesh(zarG, []); m.castShadow = true; grup.add(m); zarMesh.push({ m, k: '' }); }
    zarMesh.forEach(z => { if (kz && !z.kg) { z.kg = kabin().zar(); grup.add(z.kg); } if (z.kg) z.kg.visible = false; });
    zarMesh.forEach((z, i) => { z.m.visible = i < dz.length; });
    dz.forEach((e, i) => {
      const z = zarMesh[i], cs = getComputedStyle(e), p1 = e.classList.contains('p1'), don = e.classList.contains('don') || (kutu.classList.contains('tumble'));
      let v = 1; const cur = e.querySelector('.yz.cur'); if (cur) v = +(/y(\d)/.exec(cur.className) || [0, 1])[1]; else { const m = /(\d)\.webp/.exec(e.style.backgroundImage || ''); if (m) v = +m[1]; }
      const renk = p1 ? { hi: '#a8445f', face: '#6a1833', pip: '#fbe6ea' } : { hi: cs.getPropertyValue('--die-hi').trim() || '#fffdf6', face: cs.getPropertyValue('--die-face').trim() || '#efe3ca', pip: cs.getPropertyValue('--die-pip').trim() || '#3a2132' };
      const k = v + '|' + renk.face + '|' + renk.pip; if (z.k !== k) { z.m.material = zarMalz(v, renk); z.k = k; }
      const s = e.offsetWidth * 0.92, kx = kutu.offsetLeft - kutu.offsetWidth / 2 + e.offsetLeft + e.offsetWidth / 2, ky = kutu.offsetTop - kutu.offsetHeight / 2 + e.offsetTop + e.offsetHeight / 2;
      const [lx, ly] = yerel(kx, ky, wh), yaw = -(parseFloat(cs.getPropertyValue('--r')) || 0) * Math.PI / 180;
      if (don) { if (!z.donT) z.donT = now; const t = (now - z.donT) / 1000; z.m.rotation.set(t * 11 + i, t * 8.5 + i * 2, t * 5); z.m.position.set(lx, ly, s / 2 + Math.abs(Math.sin(t * 9 + i)) * s * 0.7); z.otur = null; anim = Math.max(anim, now + 60); }
      else {
        if (z.donT) { z.otur = { t: now, q: z.m.quaternion.clone() }; z.donT = 0; }
        const hedef = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, yaw));
        let h = s / 2;
        if (z.otur) { const p = Math.min(1, (now - z.otur.t) / 420), e2 = 1 - Math.pow(1 - p, 3); z.m.quaternion.copy(z.otur.q).slerp(hedef, e2); h += Math.abs(Math.sin(p * Math.PI * 1.6)) * s * 0.35 * (1 - p); if (p < 1) anim = Math.max(anim, now + 30); else z.otur = null; }
        else z.m.quaternion.copy(hedef);
        z.m.position.set(lx, ly, h);
      }
      z.m.scale.setScalar(s);
      if (kz && z.kg) { z.m.visible = false; z.kg.visible = true; z.kg.position.copy(z.m.position); z.kg.scale.setScalar(s); z.kg.quaternion.copy(z.m.quaternion).multiply(kabin().zarYon(v, 0)); }
      const used = e.classList.contains('used'); if (kz && z.kg) kabin().zarSon(z.kg, used); z.m.material.forEach && z.m.material.forEach(mt => { mt.color.setScalar(used ? 0.55 : 1); });
    });
  }

  function ciz(now) {
    if (!acik) return; kare = requestAnimationFrame(ciz);
    if (document.hidden) return;
    boyut();
    const css = getComputedStyle(gb);
    // imza: değişmeyen karede çizme (pil)
    let s = sw + 'x' + sh + css.rotate + css.scale + css.translate + gb.offsetWidth + gb.offsetHeight + gb.offsetLeft + gb.offsetTop + getComputedStyle(stage).perspective;
    gb.querySelectorAll('#gbPieces .ck').forEach(e => { s += e.className + e.style.left + e.style.top + e.offsetLeft + ',' + e.offsetTop + (e.lastChild ? e.lastChild.textContent : ''); });
    s += o.pul().map(b => b ? (b.img || '') + (b.glb || '') + (b.face || '') + (b.side || '') : '').join('|');   // v59 (29 Kasım 2026): seçilen pul takımı da imzada; yoksa Çarşı'da takım değişince 3B tahta eski pullarla kalıyordu
    const kutu = gb.querySelector('#gbDice'); if (kutu) s += kutu.className + kutu.style.left + kutu.style.top + kutu.style.visibility + kutu.innerHTML.length + (kutu.dataset.h || '').length + (kutu.querySelector('.die') ? kutu.querySelector('.die').style.cssText : '');
    if (s === imza && now > anim) return; imza = s;
    kenarKur(); const wh = kurKamera(css); pullar(wh, now); if (!o.yalnizTahta || (o.zarKabin && o.zarKabin())) zarlar(wh, now); else gb.classList.remove('g3z');   // v37: yalnizTahta'da da gerçek 3B modeli olan pullar çizilir   // yalnizTahta (v33): pul ve zar DOM'daki gerçek görselleriyle kalır, burada yalnız tahta kalınlığı
    R.render(scene, cam);
  }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (acik && o.kayip) o.kayip(); });   // v34: kapat()'ın kendi bıraktığı bağlam "kayıp" sayılmaz (önceden 3B bir kez kapatılınca o oturumda bir daha açılmıyordu)
  kare = requestAnimationFrame(ciz);

  return {
    yenile() { imza = ''; iste(); },
    kapat() {
      acik = false; cancelAnimationFrame(kare); cv.remove(); gb.classList.remove('g3p0', 'g3p1', 'g3cerc', 'g3z');
      pulMesh.clear(); Object.values(dokular).forEach(t => t.dispose && t.dispose()); Object.values(zarDoku).forEach(t => t.dispose());
      kenarM.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); cercM.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); R.dispose(); try { R.forceContextLoss(); } catch (e) {}
    }
  };
}

// LİMUZİN TAVLA · arka kabinin malzemeleri, oyun içi 3B katman için (7 Aralık 2026). game/sahne3b.js Limuzin takımında pulları kabindeki
// damarlı mermer pullar, zarları kehribar zarlar olarak çizer. Dokular açılış sahnesindeki (game/giris-limuzin.js) GPU pişiricisiyle aynı
// gölgelendiriciden üretilir; kod oradan kopyalandı (açılış ayrı bir WebGL bağlamında çalışıp kapandığı için dokular paylaşılamıyor).
// (16 Aralık 2026: eskiden game/limuzin/kabin.js idi; yayın 512 dosya sınırında kaldığı için bu dosyanın sonuna alındı.)
function kabinKur(renderer, MOBILE) {
const TEX = MOBILE ? 1024 : 2048, ANISO = renderer.capabilities.getMaxAnisotropy();
const FRAG=`
precision highp float;varying vec2 vUv;
uniform int kind,mode;uniform vec3 cA,cB,cC;uniform vec2 dims;uniform float angle,mirror,fiddle,pore,seed,freq,texel,nstr,rbase,gscale;
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}vec2 mod289(vec2 x){return x-floor(x*(1./289.))*289.;}
vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
float snoise(vec2 v){const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
 vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod289(i);
 vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);m=m*m;m=m*m;
 vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 ox=floor(x+.5);vec3 a0=x-ox;m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
 vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.*dot(m,g);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*snoise(p);p=p*2.03+17.1;a*=.5;}return s;}
vec2 hash2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
vec2 cell(vec2 x){vec2 n=floor(x),f=fract(x);float F1=8.,F2=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 r=g+hash2(n+g)-f;float d=dot(r,r);if(d<F1){F2=F1;F1=d;}else if(d<F2)F2=d;}return vec2(sqrt(F1),sqrt(F2));}
void S(vec2 uv,out vec3 col,out float h,out float r){
 if(kind==0){ // ahşap kaplama
  vec2 q=uv;if(mirror>.5)q.y=abs(q.y-.5)+.5;
  vec2 w=(q-.5)*dims;float ca=cos(angle),sa=sin(angle);w=vec2(ca*w.x-sa*w.y,sa*w.x+ca*w.y);w+=seed;
  float warp=fbm(vec2(w.x*.1,w.y*.7))*.45+fbm(vec2(w.x*.03,w.y*.25))*1.1;
  float g=w.y*freq+warp;
  float band=.5+.5*sin(g*6.2831);band=smoothstep(.1,.9,band);
  float fine=.5+.5*snoise(vec2(w.x*1.2,w.y*70.));
  float fine2=.5+.5*snoise(vec2(w.x*3.,w.y*190.));
  float fid=fiddle*(.5+.5*sin(w.x*22.+fbm(w*.4)*2.5));
  float pr=smoothstep(.62,.92,snoise(vec2(w.x*5.,w.y*150.)+seed*3.))*pore;
  col=mix(cA,cB,band);col=mix(col,cC,(1.-fine)*.45);col*=.92+fine2*.16;col*=1.+(fid-.5*fiddle)*.35;col*=1.-pr*.55;
  h=band*.25+fine*.15+fine2*.05-pr*.9;r=rbase+pr*.35+(1.-fine)*.05;
 }else if(kind==1){ // deri
  vec2 p=uv*dims*gscale+seed;vec2 c=cell(p);float cr=smoothstep(0.,.18,c.y-c.x);vec2 c2=cell(p*2.7+5.);float cr2=smoothstep(0.,.2,c2.y-c2.x);
  float n=fbm(p*.15);col=cA*(.8+.16*cr+.06*cr2)*(.94+.12*n);h=cr*.6+cr2*.25+n*.1;r=rbase-.12*cr+.05*n;
 }else if(kind==2){ // fırçalanmış alüminyum
  vec2 p=uv*dims;float s=snoise(vec2(p.x*2.,p.y*700.))*.5+snoise(vec2(p.x*.4,p.y*260.))*.35+snoise(vec2(p.x*8.,p.y*1600.))*.15;
  col=cA*(.95+.05*s);h=s;r=rbase+.06*s;
 }else if(kind==3){ // halı
  vec2 p=uv*dims;float a=fbm(p*6.),b=snoise(p*90.),c=snoise(p*40.+3.);
  col=cA*(.82+.12*a+.06*b+.05*c);h=b*.5+c*.5;r=.95;
 }else if(kind==6){ // cilalı mermer
  vec2 p=uv*dims+seed;float t=fbm(p*.8);float t2=fbm(p*2.1+7.);float t3=fbm(p*4.+13.);
  float v1=1.-smoothstep(0.,.075,abs(sin((p.x*.8+p.y*.5+t*2.6)*2.0)));v1*=.55+.45*smoothstep(-.3,.4,fbm(p*.7+21.));
  float v2=1.-smoothstep(0.,.035,abs(sin((p.x*.35-p.y*.9+t2*3.2)*3.3)));v2*=.4+.6*smoothstep(-.2,.5,fbm(p*1.3+5.));
  float v3=1.-smoothstep(0.,.02,abs(sin((p.x*1.4+p.y*1.1+t3*2.)*5.)));v3*=smoothstep(.1,.6,fbm(p*1.9+40.));
  float halo=1.-smoothstep(0.,.35,abs(sin((p.x*.8+p.y*.5+t*2.6)*2.0)));
  float cloud=fbm(p*.6)*.5+.5;float vv=clamp((v1*.95+v2*.7+v3*.45+halo*.18)*pore,0.,1.);
  col=mix(cA,cB,vv)*(0.95+.07*cloud);h=-(v1+v2*.6)*.1;r=rbase+.04*vv;
 }else if(kind==7){ // benekli granit
  vec2 p=uv*dims+seed;float n=snoise(p*55.)*.5+.5;float m=snoise(p*140.+3.)*.5+.5;float sp=smoothstep(.78,.86,n);float sp2=smoothstep(.85,.9,m);
  col=cA*(1.+.25*m)+cB*sp+vec3(.9,.85,.75)*sp2*.35;h=sp*.3;r=rbase-.06*sp2;
 }else if(kind==5){ // giyoş (guilloché) madalyon
  vec2 p=uv-.5;float rr=length(p)*2.;float a=atan(p.y,p.x);
  float w=sin(rr*150.+sin(a*14.)*3.2+sin(a*5.)*1.2);float rim=smoothstep(.86,.9,rr)-smoothstep(.95,.99,rr);float hexa=step(rr,.32+.04*cos(6.*a));
  h=w*.5*(1.-hexa)+rim*1.5+hexa*.8;col=cA*(.82+.18*(w*.5+.5))*(1.-rim*.25);r=rbase+.12*(w*.5+.5)*(1.-hexa);
 }else{ // süet tavan
  vec2 p=uv*dims;float a=snoise(p*60.),b=fbm(p*2.);col=cA*(.9+.06*a+.08*b);h=a;r=.95;
 }
}
void main(){vec3 c;float h,r;S(vUv,c,h,r);
 if(mode==0)gl_FragColor=vec4(c,1.);
 else if(mode==2)gl_FragColor=vec4(r,r,r,1.);
 else{vec3 c1,c2;float hx,hy,r1;S(vUv+vec2(texel,0.),c1,hx,r1);S(vUv+vec2(0.,texel),c2,hy,r1);
  vec3 n=normalize(vec3((h-hx)*nstr,(h-hy)*nstr,1.));gl_FragColor=vec4(n*.5+.5,1.);}
}`;
const bakeMat=new THREE.ShaderMaterial({vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:FRAG,
 uniforms:{kind:{value:0},mode:{value:0},cA:{value:new THREE.Color()},cB:{value:new THREE.Color()},cC:{value:new THREE.Color()},dims:{value:new THREE.Vector2(1,1)},
 angle:{value:0},mirror:{value:0},fiddle:{value:0},pore:{value:0},seed:{value:0},freq:{value:1},texel:{value:.001},nstr:{value:1},rbase:{value:.5},gscale:{value:1}}});
const bakeScene=new THREE.Scene(),bakeCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
bakeScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),bakeMat));
const hex=c=>new THREE.Color(c);
function bake(p,size,mode){
 const rt=new THREE.WebGLRenderTarget(size,size,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,anisotropy:ANISO,depthBuffer:false});
 const u=bakeMat.uniforms;
 for(const k in p){if(!u[k])continue;if(u[k].value&&u[k].value.isColor)u[k].value.copy(hex(p[k]));else if(u[k].value&&u[k].value.isVector2)u[k].value.set(p[k][0],p[k][1]);else u[k].value=p[k]}
 u.mode.value=mode;u.texel.value=1/size;
 renderer.setRenderTarget(rt);renderer.render(bakeScene,bakeCam);renderer.setRenderTarget(null);
 const t=rt.texture;if(mode===0)t.colorSpace=THREE.SRGBColorSpace;return t;
}
function maps(p,size=TEX,withRough=true){return{map:bake(p,size,0),normalMap:bake(p,size,1),roughnessMap:withRough?bake(p,size,2):null}}
function phys(o){return new THREE.MeshPhysicalMaterial(o)}
const rb=(w,h,d,r,m,seg=4)=>{const o=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,seg,Math.min(r,w/2-.001,h/2-.001,d/2-.001)),m);o.castShadow=o.receiveShadow=true;return o};
const M={};
M.marbleW=[];M.marbleB=[];
for(let k=0;k<3;k++){const S=MOBILE?512:1024;
 const w=maps({kind:6,cA:'#ece5d8',cB:'#5e564c',dims:[1.6,1.6],rbase:.1,nstr:1.4,seed:4+k*11.3,pore:1.25},S,false);
 M.marbleW.push(phys({map:w.map,normalMap:w.normalMap,color:'#e9e4da',roughness:.16,clearcoat:.8,clearcoatRoughness:.05,envMapIntensity:.55,normalScale:new THREE.Vector2(.35,.35)}));
 const b=maps({kind:6,cA:'#0b0a0a',cB:'#bdb6aa',dims:[1.6,1.6],rbase:.1,nstr:1.4,seed:31+k*7.7,pore:.8},S,false);
 M.marbleB.push(phys({map:b.map,normalMap:b.normalMap,roughness:.12,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.8,normalScale:new THREE.Vector2(.35,.35)}))}
M.amber=phys({color:'#8a4512',emissive:'#4a1a03',emissiveIntensity:.55,roughness:.05,clearcoat:1,clearcoatRoughness:.015,envMapIntensity:1.4,sheen:.5,sheenColor:new THREE.Color('#ffb060')});
M.pipWhite=phys({color:'#f6f1e6',roughness:.4});
// pul: yarıçap 1, kalınlık birimi yarıçapa oranla (.082/.19); ekseni +z (tahtadan yukarı), tabanı z=0
const pulGeo=new THREE.LatheGeometry([[0,0],[.168,0],[.183,.004],[.19,.014],[.19,.044],[.186,.056],[.174,.066],[.15,.074],[.11,.079],[.06,.0815],[0,.082]].map(p=>new THREE.Vector2(p[0]/.19,p[1]/.19)),96);
{const P=pulGeo.attributes.position,U=pulGeo.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)*.5+.5,P.getZ(i)*.5+.5+P.getY(i)*.15);U.needsUpdate=true}
pulGeo.rotateX(Math.PI/2);
const PUL_KAL=.082/.19;
function makeDie(){const g=new THREE.Group();const b=rb(.3,.3,.3,.045,M.amber,6);g.add(b);
 const pipG=new THREE.CylinderGeometry(.034,.03,.01,32),pip1=new THREE.CylinderGeometry(.046,.042,.01,32);
 const F={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
 const faces=[[1,new THREE.Vector3(0,1,0)],[6,new THREE.Vector3(0,-1,0)],[2,new THREE.Vector3(0,0,1)],[5,new THREE.Vector3(0,0,-1)],[3,new THREE.Vector3(1,0,0)],[4,new THREE.Vector3(-1,0,0)]];
 for(const[v,n]of faces){const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),n);
  for(const[a,b2]of F[v]){const p=new THREE.Mesh(v===1?pip1:pipG,M.pipWhite);p.quaternion.copy(q);p.position.copy(new THREE.Vector3(a*.08,.1472,b2*.08).applyQuaternion(q));g.add(p)}}
 return g}
// zar: kenar 1 birim, merkez başlangıçta; v üstte (+z) duracak dönüş
const YON={1:[0,1,0],6:[0,-1,0],2:[0,0,1],5:[0,0,-1],3:[1,0,0],4:[-1,0,0]};
function zar(){const g=new THREE.Group(),d=makeDie(),mats=new Map();d.traverse(n=>{if(n.isMesh){if(!mats.has(n.material)){const m=n.material.clone();m.userData.c0=m.color.clone();m.userData.e0=m.emissiveIntensity;mats.set(n.material,m)}n.material=mats.get(n.material)}});g.userData.mats=[...mats.values()];d.scale.setScalar(1/.3);d.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true}});g.add(d);return g}
const zarYon=(v,yaw)=>{const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...YON[v]),new THREE.Vector3(0,0,1));return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),yaw||0).multiply(q)};
const zarSon=(g,used)=>g.userData.mats.forEach(m=>{m.color.copy(m.userData.c0).multiplyScalar(used?.5:1);m.emissiveIntensity=m.userData.e0*(used?.3:1)});
return{zarSon,pulGeo,PUL_KAL,pulMalz:(P,i)=>(P?M.marbleB:M.marbleW)[i%3],zar,zarYon}
}
