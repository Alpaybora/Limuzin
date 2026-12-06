# Ortak dosyalar

Bu oyunun ortak dosyaları (çekirdek `kit/`, diller, Oyun Ağı, tavla görünümü, görseller, 3B modeller) `Alpaybora/alpaybora-cekirdek` deposundan gelir; burada elle değiştirilmez (`cekirdek.kilit.json`). Önce oradaki `disiplin/00-OKU-BENI.md`. Ortak bir düzenleme önce o depoda yapılır, sonra `node ../alpaybora-cekirdek/araclar/kur.js .` ile bu oyuna, `--hepsi ..` ile bütün oyunlara kurulur. Oyunun ayarı: `tavla-ortak.json`.

Oyuna özel olanlar burada kalır: `game/logic.js` (klasik tavla kuralları + Şoför Bey), `game/game.js`, `game/game.css`, `game/lang/`, açılış animasyonu (`game/giris-limuzin.js`, `game/3b/`), `config.js`, Android/iOS projeleri.

Limuzin Tavla, 6 Aralık 2026'da Ters Tavla deposundan türetildi (kırma/bar altyapısı); kurallar klasik tavladır. Ters Tavla eklentileri (kum saati, jokerler, beşlik sınırı, kör kum, vur-kaç yasağı) `logic.js`'te kapalıdır.
