#!/usr/bin/env python3
# LİMUZİN TAVLA · toplama kutularını tahta görselinin üstüne yeniden çizer (7 Aralık 2026).
# Açılış sahnesinden alınan kutular tepeden ışıkta bembeyaz çerçeve gibi kalıyordu. Burada ceviz panele gömülü, pirinç kenarlı,
# dikişli koyu deri yuvalar olarak çizilir. Yerleri tahtanın GEO'sundan (game.js, SETS.lig.geo) gelir; GEO değişirse aşağıdaki sayılar da değişir.
# Kullanım: oyun klasöründe `python3 tools/tepsi-ciz.py` (tahta-ciz.py sonunda da çağrılır). Pillow gerekir.
import os, random
from PIL import Image, ImageDraw, ImageFilter
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TRAY, TT, TB = (1374, 1496), (29, 438), (496, 905)   # GEO: tray, tt, tb (iç kenar)
PAY = 7                                              # GEO'daki iç pay (kutunun kenarı → pul alanı)

def yuva(im, x0, y0, x1, y1):
    W, H = x1 - x0, y1 - y0
    # deri: dikey koyu geçiş + ince gren
    rnd = random.Random(x0 * 7 + y0)
    deri = Image.new('RGB', (W, H))
    d = ImageDraw.Draw(deri)
    for y in range(H):
        t = y / max(1, H - 1)
        c = (int(52 - 14 * t), int(31 - 9 * t), int(19 - 6 * t))
        d.line([(0, y), (W, y)], fill=c)
    gren = Image.effect_noise((W, H), 18).convert('L').filter(ImageFilter.GaussianBlur(0.8))
    deri = Image.composite(deri.point(lambda v: min(255, v + 10)), deri, gren.point(lambda v: 255 if v > 140 else 0).filter(ImageFilter.GaussianBlur(0.6)))
    # içe gömük gölge: üst ve sol kenarda koyu, alt ve sağda ince ışık
    golge = Image.new('L', (W, H), 0); g = ImageDraw.Draw(golge)
    for i in range(16):
        a = int(150 * (1 - i / 16) ** 2)
        g.line([(0, i), (W, i)], fill=a); g.line([(i, 0), (i, H)], fill=a)
    deri = Image.composite(Image.new('RGB', (W, H), (8, 4, 2)), deri, golge)
    d = ImageDraw.Draw(deri)
    d.line([(2, H - 2), (W - 2, H - 2)], fill=(96, 66, 44), width=2); d.line([(W - 2, 2), (W - 2, H - 2)], fill=(86, 58, 38), width=2)
    # dikiş
    s = 9
    for x in range(s + 4, W - s, 10): d.line([(x, s), (x + 5, s)], fill=(150, 118, 78)); d.line([(x, H - s), (x + 5, H - s)], fill=(120, 92, 60))
    for y in range(s + 4, H - s, 10): d.line([(s, y), (s, y + 5)], fill=(150, 118, 78)); d.line([(W - s, y), (W - s, y + 5)], fill=(120, 92, 60))
    im.paste(deri, (x0, y0))
    # pirinç kenar (dış çizgi) ve ince koyu ara çizgi
    dd = ImageDraw.Draw(im)
    dd.rounded_rectangle([x0 - 5, y0 - 5, x1 + 4, y1 + 4], radius=6, outline=(176, 138, 78), width=3)
    dd.rounded_rectangle([x0 - 2, y0 - 2, x1 + 1, y1 + 1], radius=4, outline=(30, 18, 10), width=2)

def ciz(yol=os.path.join(KOK, 'game/limuzin/tahta.webp')):
    im = Image.open(yol).convert('RGB')
    x0, x1 = TRAY[0] - PAY, TRAY[1] + PAY
    # eski beyaz kutuları örtmek için önce paneli ceviz şeritle yeniden doldur (görselin sağ panelinden alınan dikey şerit)
    serit = im.crop((x0 - 12, 0, x0 - 4, im.size[1])).resize((x1 - x0 + 16, im.size[1]), Image.LANCZOS)
    im.paste(serit, (x0 - 8, 0))
    for a, b in (TT, TB): yuva(im, x0, a - PAY, x1, b + PAY)
    im.save(yol, quality=88)
    im.resize((im.size[0] // 4, im.size[1] // 4), Image.LANCZOS).save(yol.replace('tahta.webp', 'tahta_k.webp'), quality=82)
    print('tepsi çizildi', im.size)

if __name__ == '__main__':
    ciz()
