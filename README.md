# Sky Hop – 2D Platformer (Phaser 3)

Game side-scrolling sederhana: lompati jurang, hindari duri, kumpulkan 41 koin, capai bendera.
Aset: **Kenney Pixel Platformer** (CC0, lisensi di `assets/KENNEY_LICENSE.txt`).

## Struktur
```
SkyHop/
├── index.html
├── style.css
├── game.js
└── assets/
    ├── character/tilemap-characters_packed.png   (sprite sheet 24x24, 9 kolom)
    ├── environment/tilemap_packed.png            (tileset 18x18, 20 kolom)
    ├── environment/tilemap-backgrounds_packed.png(latar 24x24, 8 kolom)
    ├── items/coin.png                            (2 frame 18x18: tile_0151 + tile_0152)
    ├── items/flag.png                            (18x36: tile_0111 di atas tile_0131)
    └── obstacles/spike.png                       (18x18: tile_0068)
```
Semua file di `assets/` berasal dari paket Kenney. `coin.png`, `flag.png`, `spike.png` dipotong/disusun dari
tile Kenney asli (pikselnya identik dengan `Tiles/tile_XXXX.png`).

## Cara menjalankan
Game memuat gambar lewat XHR, jadi **tidak bisa dibuka langsung dengan double-click (file://)**.
1. **GitHub Pages (disarankan untuk pengumpulan):** upload seluruh folder SkyHop ke repo → Settings → Pages →
   Deploy from branch (`main`, folder `/root`) → buka link `https://<user>.github.io/<repo>/`.
2. **Lokal:** VS Code + ekstensi Live Server (klik kanan `index.html` → Open with Live Server), atau
   `python -m http.server 8000` di folder SkyHop lalu buka `http://localhost:8000`.
3. **OneCompiler:** hanya praktis bila aset diupload sebagai file ke proyek HTML dengan struktur folder yang sama.
   Jika tidak bisa mengunggah banyak file, gunakan GitHub Pages.

## Mengganti aset
Semua pemetaan ada di bagian `ASSETS`, `TILE_FRAMES`, `BG_FRAMES`, `DECOR_FRAMES` di atas `game.js`.
- Ganti karakter: ubah `ASSETS.player` (`path`, `frameWidth/Height`, `idle`, `walk`, `jump`, dan `body` hitbox).
  Contoh karakter biru: `idle: [2], walk: [2, 3], jump: 3`.
- Ganti tanah/pijakan: ubah nomor frame di `TILE_FRAMES`.
- Ganti koin/duri/bendera: ganti file di `assets/items` atau `assets/obstacles` (nama sama), atau ubah `path`.
- Ubah level: edit `LEVEL` (tanah, pijakan, duri, koin, dekorasi; satuan tile 18px).

## Cara kerja
- **Fisika:** Phaser Arcade Physics, gravitasi 800, kecepatan 100 px/dtk, lompat 330 px/dtk (tinggi ±68px, jarak datar ±82px).
- **Lompat:** hanya bila `body.blocked.down` / `touching.down` (tidak ada lompat di udara), dengan toleransi 0,1 dtk setelah meninggalkan tepi dan buffer tombol 0,12 dtk.
- **Pijakan/tanah:** collider statis per segmen; jurang = celah tanpa collider.
- **Duri:** zona overlap setinggi 7px → Game Over. **Jatuh** di bawah dunia → Game Over.
- **Koin:** overlap → `destroy()`, skor +1, HUD diperbarui. **Bendera:** overlap → Level Complete.
- **Restart / Play Again:** `scene.restart()` (level, skor, dan koin dibuat ulang).
- **Kontrol:** A/D/panah, Spasi/↑/W; di HP tombol layar berbasis pointer events (tahan didukung).
  Tambahkan `?touch=1` di URL untuk memaksa tombol layar muncul di laptop (uji).

## Pengujian
Lihat bagian "Pengujian" pada pesan jawaban (dilakukan: sintaks, ukuran aset, perhitungan jangkauan lompat;
belum dilakukan: uji interaktif di browser).
