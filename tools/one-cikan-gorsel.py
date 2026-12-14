#!/usr/bin/env python3
# Google Play öne çıkan görseli (1024 x 500, saydamlıksız): magaza-gorselleri/tanitim/play/one-cikan_{tr,en}.png
# Kodla çizilir: oyunun tanıtım setiyle aynı tasarım dili, ötekilerden farklı. ChatGPT'den kahraman görsel gelirse yerine konabilir (istem: docs/tanitim-plani.md).
# Motor: alpaybora-cekirdek araclar/tanitim/motor.py. Kullanım: python3 tools/one-cikan-gorsel.py (Pillow gerekir).
# Mağaza tanıtım görselleri: oyunun ham ekran görüntülerinden (magaza-gorselleri/<dil>_*.jpg|png) başlıklı tanıtım kareleri üretir.
# Her oyunun kendi tasarımı vardır (TEMA); kareler birbirine benzemesin diye arka plan, yazı, yerleşim ve çerçeve oyuna özeldir.
# Çıktı: magaza-gorselleri/tanitim/ios/<dil>_<n>.jpg (1290 x 2796, App Store 6,9") ve tanitim/play/<dil>_<n>.jpg (1080 x 1920, Google Play telefon, 9:16).
# Kullanım: python3 tools/tanitim-gorsel.py      (Pillow gerekir; yazı tipleri Inter, Caladea, Liberation Serif; yoksa DejaVu kullanılır)
import os, sys, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HAM = os.path.join(KOK, 'magaza-gorselleri')
FONT = {
    'black': ['/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'],
    'xbold': ['/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf'],
    'semi': ['/usr/share/fonts/opentype/inter/InterDisplay-SemiBold.otf'],
    'med': ['/usr/share/fonts/opentype/inter/InterDisplay-Medium.otf'],
    'light': ['/usr/share/fonts/opentype/inter/InterDisplay-Light.otf'],
    'xlight': ['/usr/share/fonts/opentype/inter/InterDisplay-ExtraLight.otf'],
    'serif-bi': ['/usr/share/fonts/truetype/crosextra/Caladea-BoldItalic.ttf', '/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf'],
    'serif-i': ['/usr/share/fonts/truetype/crosextra/Caladea-Italic.ttf', '/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf'],
    'serif-b': ['/usr/share/fonts/truetype/crosextra/Caladea-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'],
    'serif': ['/usr/share/fonts/truetype/crosextra/Caladea-Regular.ttf', '/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf'],
}
YEDEK = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def yt(ad, px):
    for f in FONT[ad]:
        if os.path.exists(f): return ImageFont.truetype(f, int(px))
    return ImageFont.truetype(YEDEK, int(px))

def hex2(c, a=255):
    c = c.lstrip('#'); return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), a)

def dikey(W, H, renkler):
    """Dikey renk geçişi: renkler = [(konum 0..1, '#rrggbb'), ...]"""
    im = Image.new('RGB', (1, H)); px = im.load()
    for y in range(H):
        t = y / max(1, H - 1)
        for i in range(len(renkler) - 1):
            (a, ca), (b, cb) = renkler[i], renkler[i + 1]
            if a <= t <= b:
                k = (t - a) / max(1e-6, b - a); A, B = hex2(ca), hex2(cb)
                px[0, y] = tuple(int(A[j] + (B[j] - A[j]) * k) for j in range(3)); break
    return im.resize((W, H))

def isik(W, H, x, y, r, renk, guc):
    """Yumuşak ışık lekesi (RGBA katman)."""
    k = Image.new('L', (W, H), 0); d = ImageDraw.Draw(k)
    d.ellipse((x - r, y - r, x + r, y + r), fill=int(255 * guc))
    k = k.filter(ImageFilter.GaussianBlur(r * 0.55))
    kat = Image.new('RGBA', (W, H), hex2(renk)); kat.putalpha(k); return kat

def yaz_aralikli(d, xy, metin, font, renk, aralik=0, hiza='sol'):
    """Harf aralıklı yazı; hiza 'sol' | 'orta' | 'sag' (x o noktaya göre)."""
    gen = sum(d.textlength(ch, font=font) for ch in metin) + aralik * (len(metin) - 1)
    x, y = xy
    if hiza == 'orta': x -= gen / 2
    elif hiza == 'sag': x -= gen
    for ch in metin:
        d.text((x, y), ch, font=font, fill=renk); x += d.textlength(ch, font=font) + aralik
    return gen

def sar(d, metin, font, gen):
    """Metni verilen genişliğe sığacak satırlara böler."""
    satir, cik = '', []
    for s in metin.split():
        dene = (satir + ' ' + s).strip()
        if d.textlength(dene, font=font) <= gen or not satir: satir = dene
        else: cik.append(satir); satir = s
    if satir: cik.append(satir)
    return cik

def buyuk(metin, dil):
    """Türkçede i -> İ, ı -> I (Python'un upper() işlevi i'yi I yapar)."""
    return (metin.replace('i', 'İ').replace('ı', 'I') if dil == 'tr' else metin).upper()

def kose(im, r):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width - 1, im.height - 1), r, fill=255)
    o = im.convert('RGBA'); o.putalpha(m); return o

def golge(boy, kutu, r, bulan, renk=(0, 0, 0, 170), kay=(0, 0)):
    g = Image.new('RGBA', boy, (0, 0, 0, 0)); x0, y0, x1, y1 = kutu
    ImageDraw.Draw(g).rounded_rectangle((x0 + kay[0], y0 + kay[1], x1 + kay[0], y1 + kay[1]), r, fill=renk)
    return g.filter(ImageFilter.GaussianBlur(bulan))

def ekran(kaynak, gen, r, cerceve=None, cer_gen=0):
    """Ham ekran görüntüsünü yuvarlak köşeli ekran olarak ölçekler; isteğe bağlı çerçeveyle."""
    im = Image.open(kaynak).convert('RGB'); yuk = round(im.height * gen / im.width)
    im = kose(im.resize((gen, yuk), Image.LANCZOS), r)
    if not cerceve: return im
    c = Image.new('RGBA', (gen + 2 * cer_gen, yuk + 2 * cer_gen), (0, 0, 0, 0))
    cerceve(c, r + cer_gen); c.alpha_composite(im, (cer_gen, cer_gen)); return c

def ham(dil, ad):
    for uz in ('.jpg', '.png'):
        p = os.path.join(HAM, dil + '_' + ad + uz)
        if os.path.exists(p): return p
    raise FileNotFoundError(dil + '_' + ad)

def kaydet(im, yol):
    os.makedirs(os.path.dirname(yol), exist_ok=True); im.convert('RGB').save(yol, quality=92, optimize=True)

# ------------------------------------------------------------------------------------------------------------------
# TEMA: oyuna özel tasarım. ciz(W, H, kare, dil) -> Image. kare = {'kaynak', 'baslik', 'alt'}.
TEMA = None
# ------------------------------------------------------------------------------------------------------------------

# ==== ÖNE ÇIKAN GÖRSEL (oyuna özel)
# Öne çıkan görsel temaları (Google Play, 1024 x 500). Her oyunun tanıtım setiyle aynı dili konuşur, ötekilere benzemez.
# Her tema: OC = {'ad': {dil: ...}, 'soz': {dil: ...}, 'ham': ham kare adı ya da None} ve oc_ciz(W, H, dil, kaynak) -> Image.

def _telefon(kaynak, yuk, r):
    """Ham dik ekran görüntüsünü verilen yükseklikte yuvarlak köşeli ekran yapar."""
    im = Image.open(kaynak).convert('RGB'); gen = round(im.width * yuk / im.height)
    return kose(im.resize((gen, yuk), Image.LANCZOS), r)

def _dondur(im, aci):
    return im.rotate(aci, resample=Image.BICUBIC, expand=True)

def _golge_al(im, bulan, renk=(0, 0, 0, 190)):
    a = im.getchannel('A'); g = Image.new('RGBA', im.size, renk); g.putalpha(a.point(lambda v: v * renk[3] // 255))
    pad = int(bulan * 3); c = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0)); c.alpha_composite(g, (pad, pad))
    return c.filter(ImageFilter.GaussianBlur(bulan)), pad

def _koy(zemin, im, x, y, bulan=14, kay=(0, 10), renk=(0, 0, 0, 190)):
    g, pad = _golge_al(im, bulan, renk); zemin.alpha_composite(g, (int(x - pad + kay[0]), int(y - pad + kay[1]))); zemin.alpha_composite(im, (int(x), int(y)))

# ---------------- LİMUZİN · Arka kabin (ham ekran görüntüsü yok: simge kullanılır)
def limuzin(W, H, dil, kaynak):
    im = dikey(W, H, [(0, '#0b0d14'), (0.55, '#171a25'), (1, '#07080c')]).convert('RGBA')
    im.alpha_composite(isik(W, H, W * 0.74, H * 0.5, 260, '#c9a96a', 0.28))
    p = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(p)
    for i in range(0, W + H, 22):   # deri dikiş çizgileri
        d.line((i, 0, i - H, H), fill=(255, 255, 255, 7), width=1)
    d.line((0, 70, W, 70), fill=hex2('#c9a96a', 120), width=1); d.line((0, H - 70, W, H - 70), fill=hex2('#c9a96a', 120), width=1)
    im.alpha_composite(p)
    s = kose(Image.open(kaynak).convert('RGB').resize((300, 300), Image.LANCZOS), 60)
    _koy(im, s, W - 340, H / 2 - 150, 22, (0, 16), (0, 0, 0, 210))
    d = ImageDraw.Draw(im)
    yaz_aralikli(d, (70, 150), buyuk(OC_LIM['ad'][dil], dil), yt('serif', 54), hex2('#e8d6ae'), 9)
    yaz_aralikli(d, (72, 245), OC_LIM['soz'][dil], yt('serif-i', 30), hex2('#f3ead6'), 1)
    yaz_aralikli(d, (72, 300), buyuk(OC_LIM['alt'][dil], dil), yt('med', 18), hex2('#b49a66'), 5)
    return im
OC_LIM = {'ham': None, 'ad': {'tr': 'Limuzin Tavla', 'en': 'Limuzin Tavla'},
          'soz': {'tr': 'Lüks bir kabinde büyük kararlar', 'en': 'Big decisions in a luxury cabin'},
          'alt': {'tr': 'Eksik bilgiyle doğru karar: soğukkanlıların tavlası.', 'en': 'Right calls on incomplete information: backgammon for cool heads.'}}
TEMA = (OC_LIM, limuzin)

# ==== ÇALIŞTIRICI
def main():
    oc, ciz = TEMA
    for dil in ('tr', 'en'):
        kaynak = ham(dil, oc['ham']) if oc['ham'] else os.path.join(KOK, 'oyun', 'icon-1024.png')
        yol = os.path.join(HAM, 'tanitim', 'play', 'one-cikan_' + dil + '.png')
        os.makedirs(os.path.dirname(yol), exist_ok=True)
        ciz(1024, 500, dil, kaynak).convert('RGB').save(yol, optimize=True)   # 24 bit PNG, saydamlık yok
        print(yol)

if __name__ == '__main__':
    main()
