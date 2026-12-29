# Bilas Laundry

Demo statis berbahasa Indonesia. Publikasikan folder `dist` sebagai direktori web. Semua gambar, harga, lokasi dan penawaran bersifat ilustratif.

## Deploy ke Netlify

### Upload manual

1. Unduh ZIP dari menu **Code → Download ZIP** di GitHub, lalu ekstrak.
2. Buka [Netlify Drop](https://app.netlify.com/drop) dan seret folder **`dist`** dari hasil ekstraksi. Pastikan `index.html` berada langsung di dalam folder yang diunggah.
3. Coba buka `/faq/` dan `/layanan/kiloan/` langsung dari alamat situs, lalu muat ulang halaman.

Folder `dist` sudah berisi sembilan halaman beserta asetnya. Jika mengubah kode sumber sendiri, jalankan langkah pengembangan di bawah sebelum mengunggah ulang.

### Deploy otomatis dari GitHub

Hubungkan repositori `masleywin-crypto/web-demo-laundry` dan pilih cabang `main`. Biarkan direktori dasar di root repositori. File `netlify.toml` mengatur Node.js 24, perintah `npm run build && npm test`, dan folder publikasi `dist`. Jika pengujian gagal, periksa log build sebelum mencoba lagi.

## Pengembangan

Gunakan Node.js 24. Jalankan `npm ci`, `npm run build`, lalu `npm test`. Untuk pratinjau lokal gunakan `python -m http.server 8080 --directory dist` lalu buka http://localhost:8080.

- `src/machine.js` memodelkan mesin, drum, pakaian, kaca, air, dan busa.
- `src/main.js` mengatur kamera, gulir, sentuhan, dan batas resolusi. Build menghasilkan `dist/washer.js`.
- Edit HTML, CSS, dan logika pemesanan di `src/layout.html`, `src/pages.mjs`, `dist/style.css`, dan `dist/app.js`. Isi `whatsapp` dengan nomor bisnis berawalan 62 untuk mengaktifkan tautan konfirmasi. Draf tetap harus dikirim oleh pengguna. Tidak ada database, pembayaran atau reservasi otomatis.
- Gunakan data contoh sampai area, jam, promo, kapasitas dan kebijakan disesuaikan. Halaman memakai noindex.

Visual produk laundry dibuat dengan AI. Mesin 3D dibuat secara prosedural menggunakan Three.js. Lisensi Three.js, Scroll Craft, ikon Lucide dan font disertakan di dist.

## Animasi mesin cuci

Hero memakai poster dan 97 frame WebP transparan. Berkas di `dist/reel` sudah siap untuk Netlify. Desktop memakai ukuran 800 × 640. Mode seluler memuat 17 frame utama lalu 32 frame tambahan berukuran 560 × 448 dan menyimpan maksimal lima frame terurai di cache. Pilihan Putar 360° memuat Three.js secara terpisah pada perangkat dengan akselerasi WebGL 2. Mode hemat data menggunakan poster saja.

Untuk merender ulang secara lokal dengan Node.js 24 dan Blender 4.3, jalankan perintah berikut dari root proyek. Gunakan direktori sementara kosong di luar repo. Proses ini terpisah dari build biasa.

```sh
node studio/export.mjs /tmp/bilas-studio
blender -b -t 8 -P studio/render.py -- /tmp/bilas-studio 0 97 800 6
node studio/pack.mjs /tmp/bilas-studio
npm run build && npm test
```
