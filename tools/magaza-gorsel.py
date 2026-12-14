#!/usr/bin/env python3
# Limuzin Tavla · mağaza ekran görüntüleri (ham): Türkçe ve İngilizce, 1290 x 2796 (App Store 6,9"; Google Play telefon için de uygundur).
# Oyun mağaza ayarlarıyla çekilir (oyun/config.js): kesede gerçek bakiye, kilitli eşyalar.
# Kullanım: önce oyun/ klasöründen yerel sunucu (python3 -m http.server 8765), sonra: python3 tools/magaza-gorsel.py [çıktı klasörü]
import asyncio, sys, os, io
from playwright.async_api import async_playwright
from PIL import Image
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIKTI = sys.argv[1] if len(sys.argv) > 1 else os.path.join(KOK, 'magaza-gorselleri')
os.makedirs(CIKTI, exist_ok=True)
HIZ = "(()=>{const s=window.setTimeout;window.setTimeout=(f,ms,...a)=>s(f,Math.min(ms||0,12),...a);})()"
GL = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
async def cek(pg, ad):
    png = await pg.screenshot(); Image.open(io.BytesIO(png)).convert('RGB').save(os.path.join(CIKTI, ad + '.jpg'), quality=90, optimize=True); print('  ', ad)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=GL)
        for dil, yerel in (('tr', 'tr-TR'), ('en', 'en-US')):
            print(dil); hata = []
            c = await b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, reduced_motion='reduce', locale=yerel)
            pg = await c.new_page(); pg.on('pageerror', lambda e: hata.append(str(e)[:200]))
            # 1 açılış: 3B arka kabin sahnesi (6,5 sn: tahta ve kadeh görünür; sahne sonunda kararır), ad kartıyla (hareket açık, ayrı bağlam)
            c0 = await b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, locale=yerel)
            p0 = await c0.new_page(); await p0.goto('http://localhost:8765/index.html'); await p0.wait_for_timeout(6500); await cek(p0, dil + '_1_acilis'); await c0.close()   # kaynak olarak durur; tanıtım setinde yok (yazılımla WebGL'de sahne karanlık çıkıyor)
            # 2 ders: ilk açılışta tanıtım geçilir, ilk ders başlar
            await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(4500)
            gec = await pg.query_selector('#sheet button >> nth=0')
            if gec: await gec.click(); await pg.wait_for_timeout(1500)
            await cek(pg, dil + '_2_ders')
            # 3 oyun: 4. seviyede maçın ortası (oyuncu yerine de yapay zekâ oynar, sonra durur)
            await pg.evaluate("""()=>{ Kit.closeDlg(); const r=Kit.eco.p; r.rec=r.rec||{}; r.rec.okul=1; Kit.eco.p.kmax=4; Kit.online=()=>true;
                Object.assign(Kit.shell.opts,{mode:'ai',k:4,train:false}); Kit.shell.startGame(); }""")
            await pg.wait_for_timeout(3600); await pg.evaluate("Kit.closeDlg()"); await pg.evaluate(HIZ)
            await pg.evaluate("Kit.shell.G.players[0].type='ai'; Kit.shell.proceed && Kit.shell.proceed()")
            for i in range(240):
                await pg.wait_for_timeout(400)
                d = await pg.evaluate("(()=>{const G=Kit.shell.G; if(Kit.dlg&&Kit.dlg.kind&&!G.done) Kit.closeDlg(); return [G.done, G.tn, G.bar[0]+G.bar[1], !!G.between, G.turn, 0]})()")
                if d[0] or (d[1] >= 18 and d[2] >= 0 and not d[3] and d[4] == 0): break
            await pg.evaluate("Kit.shell.G.players[0].type='human'"); await pg.wait_for_timeout(1800); await cek(pg, dil + '_3_oyun')
            # 6 kırma anı: oyun sürer, kırık pul ortada beklerken durur
            await pg.evaluate("Kit.closeDlg()"); await pg.evaluate("Kit.shell.G.players[0].type='ai'; Kit.shell.proceed && Kit.shell.proceed()")
            for i in range(300):
                await pg.wait_for_timeout(400)
                d = await pg.evaluate("(()=>{const G=Kit.shell.G; if(Kit.dlg&&Kit.dlg.kind&&!G.done) Kit.closeDlg(); return [G.done, G.bar[0]+G.bar[1], !!G.between, G.turn]})()")
                if d[0] or (d[1] > 0 and not d[2] and d[3] == 0): break
            await pg.evaluate("Kit.shell.G.players[0].type='human'"); await pg.wait_for_timeout(1800); await cek(pg, dil + '_6_kirma')
            # 4 yeni oyun (ligler ve seviyeler) ve 5 çarşı
            await pg.evaluate("Kit.closeDlg()"); await pg.wait_for_timeout(300)
            await pg.click('button:has-text("%s") >> visible=true' % ('Yeni oyun' if dil == 'tr' else 'New game')); await pg.wait_for_timeout(1500); await cek(pg, dil + '_4_yeni-oyun')
            await pg.evaluate("Kit.closeDlg()"); await pg.wait_for_timeout(300)
            await pg.evaluate("Kit.act('carsi', { dataset: {} })"); await pg.wait_for_timeout(1500); await cek(pg, dil + '_5_carsi')
            print('   hatalar:', hata[:4]); await c.close()
        await b.close()
asyncio.run(main())
