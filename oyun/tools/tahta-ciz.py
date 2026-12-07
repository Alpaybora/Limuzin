#!/usr/bin/env python3
# LİMUZİN TAVLA · oyun içi tahta görselini 3B açılış sahnesinden üretir (7 Aralık 2026).
# Arka kabindeki ceviz balıksırtı tahta ve toplama kutuları tepeden, dik izdüşümle çekilir; pullar, zarlar ve kapaklar gizlenir.
# Çıktı: game/limuzin/tahta.webp ve tahta_k.webp (küçük). Ölçüler (GEO) sahnenin kendi sayılarından hesaplanır ve ekrana yazılır.
# Kullanım: oyun klasöründe `python3 -m http.server 8765` açıkken `python3 tools/tahta-ciz.py`. Playwright ve Pillow gerekir.
import asyncio, json, os
from playwright.async_api import async_playwright
from PIL import Image
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
X0, X1, Z0, Z1, K = -3.46, 4.22, -2.34, 2.34, 214   # görüntülenen bölge (tahta birimi) ve birim başına piksel
W, H = round((X1 - X0) * K), round((Z1 - Z0) * K)
JS = """async ([X0,X1,Z0,Z1])=>{const m=await import('/game/giris-limuzin.js');const a=m.oynat(document.getElementById('d'),{sure:9200,elle:true});a.ciz(9100);
 const {THREE,scene,board,renderer,checkers,boxes,cups,zarlar,BOARD_POS,stars,FX,ceiling,lamps}=a.ic;
 stars.mesh.visible=false;ceiling.forEach(o=>o.visible=false);FX.cones.forEach(c=>c.visible=false);if(FX.dust)FX.dust.visible=false;if(FX.street)FX.street.intensity=0;
 scene.children.forEach(o=>{if(o!==board&&!o.isLight&&o.type!=='Object3D')o.visible=false});scene.background=null;scene.environmentIntensity=.07;renderer.setClearColor(0,0);
 lamps.forEach(l=>l.intensity=0);scene.add(new THREE.HemisphereLight('#ffe9cc','#2a1a10',0.55));const dl=new THREE.DirectionalLight('#ffe2b8',2.6);dl.position.set(BOARD_POS.x-2,BOARD_POS.y+6,BOARD_POS.z+3);dl.target.position.copy(BOARD_POS);scene.add(dl,dl.target);
 for(const c of['w','b'])checkers[c].forEach(g=>g.visible=false);zarlar.forEach(d=>{d.visible=false;if(d.userData.sh)d.userData.sh.visible=false});cups.forEach(c=>c.visible=false);boxes.forEach(b=>b.userData.hinge.visible=false);
 const cam=new THREE.OrthographicCamera(X0,X1,-Z0,-Z1,0.1,10);cam.position.set(BOARD_POS.x,BOARD_POS.y+3,BOARD_POS.z);cam.up.set(0,0,-1);cam.lookAt(BOARD_POS.x,BOARD_POS.y,BOARD_POS.z);
 renderer.toneMappingExposure=0.9;renderer.render(scene,cam);return 'ok'}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = await b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        await pg.goto("http://localhost:8765/kit/i18n.js", wait_until="commit")
        await pg.set_content('<style>html,body{margin:0;background:transparent}</style><script type="importmap">{"imports":{"three":"http://localhost:8765/kit/3b/three.module.min.js"}}</script><base href="http://localhost:8765/"><div id=d style="position:fixed;inset:0"></div>')
        print(await pg.evaluate(JS, [X0, X1, Z0, Z1]))
        await pg.screenshot(path='/tmp/tahta.png', timeout=170000, omit_background=True)
        await b.close()
    os.makedirs(os.path.join(KOK, 'game/limuzin'), exist_ok=True)
    im = Image.open('/tmp/tahta.png').convert('RGBA')
    im.save(os.path.join(KOK, 'game/limuzin/tahta.webp'), quality=86)
    im.resize((W // 4, H // 4), Image.LANCZOS).save(os.path.join(KOK, 'game/limuzin/tahta_k.webp'), quality=82)
    px = lambda x: round((x - X0) * K); py = lambda z: round((z - Z0) * K)
    PT_W, HALF_D, PT_L, BOX_X, BOX_Z, BL = 0.44, 1.92, 1.62, 3.88, 1.4, 1.78
    cx = [px(-2.97 + (j + .5) * PT_W) for j in range(6)] + [px(.33 + (j + .5) * PT_W) for j in range(6)]
    geo = {"w": W, "h": H, "cx": cx, "pw": round(PT_W * K), "top": py(-HALF_D), "bot": py(HALF_D), "ph": round(PT_L * K),
           "tray": [px(BOX_X - .255), px(BOX_X + .255)], "tt": [py(-BOX_Z - BL / 2 + .05), py(-BOX_Z + BL / 2 - .05)], "tb": [py(BOX_Z - BL / 2 + .05), py(BOX_Z + BL / 2 - .05)], "os": 14, "mid": px(0)}
    print(json.dumps(geo))
asyncio.run(main())

# İkinci adım: oyunun tahta düzenine (toplama yeri tahtanın sağında, çerçevenin içinde) göre birleştirilir. Sahnedeki iki kutu, tahtanın sağ
# çerçevesinden uzatılmış ceviz bir panele yerleşir; boşluk ve saydam kenar kalmaz (3B kalınlık katmanı saydam kenarda siyah görünüyordu).
def birlestir():
    im = Image.open('/tmp/tahta.png').convert('RGBA'); a = im.split()[3]
    bx = a.crop((0, 0, 1480, im.size[1])).getbbox(); kx = a.crop((1480, 0, im.size[0], im.size[1])).getbbox()
    tahta = im.crop(bx); TW, TH = tahta.size
    kutular = im.crop((1480 + kx[0], kx[1], 1480 + kx[2], kx[3])); KW, KH = kutular.size
    PW = 172; out = Image.new('RGBA', (TW + PW, TH), (0, 0, 0, 0)); out.paste(tahta, (0, 0))
    serit = tahta.crop((TW - 30, 0, TW, TH)).resize((PW, TH), Image.LANCZOS); out.paste(serit, (TW, 0))
    yari = (KH - 200) // 2   # iki kutunun her biri (aradaki boşluk dahil değil)
    ust = kutular.crop((0, 0, KW, yari)); alt = kutular.crop((0, KH - yari, KW, KH))
    bw = PW - 24; bh = round(yari * bw / KW); bh = min(bh, TH // 2 - 24); bw = round(KW * bh / yari)
    x0 = TW + (PW - bw) // 2; y1 = (TH // 2 - bh) // 2; y2 = TH // 2 + y1
    out.alpha_composite(ust.resize((bw, bh), Image.LANCZOS), (x0, y1)); out.alpha_composite(alt.resize((bw, bh), Image.LANCZOS), (x0, y2))
    zem = Image.new('RGBA', out.size, (74, 44, 26, 255)); zem.alpha_composite(out); out = zem.convert('RGB')   # saydam kenar kalmasın: 3B kalınlık katmanı kenar şeridini dokuya alır
    out.save(os.path.join(KOK, 'game/limuzin/tahta.webp'), quality=88)
    out.resize((out.size[0] // 4, out.size[1] // 4), Image.LANCZOS).save(os.path.join(KOK, 'game/limuzin/tahta_k.webp'), quality=82)
    ox, oy = bx[0], bx[1]; px = lambda x: round((x - X0) * K) - ox; py = lambda z: round((z - Z0) * K) - oy
    PT_W, HALF_D, PT_L = 0.44, 1.92, 1.62; m = round(bw * 0.09)
    geo = {"w": out.size[0], "h": TH, "cx": [px(-2.97 + (j + .5) * PT_W) for j in range(6)] + [px(.33 + (j + .5) * PT_W) for j in range(6)], "pw": round(PT_W * K),
           "top": py(-HALF_D), "bot": py(HALF_D), "ph": round(PT_L * K), "tray": [x0 + m, x0 + bw - m], "tt": [y1 + m, y1 + bh - m], "tb": [y2 + m, y2 + bh - m], "os": 14, "mid": px(0)}
    print('GEO', json.dumps(geo))
birlestir()
import importlib.util as _u; _s = _u.spec_from_file_location("tepsi", os.path.join(os.path.dirname(os.path.abspath(__file__)), "tepsi-ciz.py")); _m = _u.module_from_spec(_s); _s.loader.exec_module(_m); _m.ciz()   # toplama kutuları kodla
