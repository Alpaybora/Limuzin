#!/usr/bin/env python3
# LİMUZİN TAVLA · oyunun varsayılan zemini "Arka kabin": 3B açılış sahnesindeki kabin, tahta olmadan, kabin görünümünden çekilir (7 Aralık 2026).
# Çıktı: game/limuzin/zemin.webp (2400x1350) ve zemin_k.webp. Kullanım: oyun klasöründe `python3 -m http.server 8765` açıkken `python3 tools/zemin-ciz.py`.
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image, ImageEnhance
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); W, H = 2400, 1350
JS = """async()=>{const m=await import('/game/giris-limuzin.js');const a=m.oynat(document.getElementById('d'),{sure:9200,elle:true,kamera:{p:[0,10.6,6.2],t:[0,8.2,-3.4]}});a.ciz(9100);
 const {board,FX}=a.ic;board.visible=false;if(FX.street)FX.street.intensity=0;a.ciz(9100);return 'ok'}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = await b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        await pg.goto("http://localhost:8765/kit/i18n.js", wait_until="commit")
        await pg.set_content('<style>body{margin:0;background:#000}</style><script type="importmap">{"imports":{"three":"http://localhost:8765/kit/3b/three.module.min.js"}}</script><base href="http://localhost:8765/"><div id=d style="position:fixed;inset:0"></div>')
        print(await pg.evaluate(JS)); await pg.screenshot(path='/tmp/zemin.png', timeout=170000); await b.close()
    im = ImageEnhance.Brightness(Image.open('/tmp/zemin.png').convert('RGB')).enhance(0.8)   # arayüz okunaklı kalsın diye biraz koyulaştırılır
    im.save(os.path.join(KOK, 'game/limuzin/zemin.webp'), quality=84); im.resize((W // 6, H // 6), Image.LANCZOS).save(os.path.join(KOK, 'game/limuzin/zemin_k.webp'), quality=80)
asyncio.run(main())
