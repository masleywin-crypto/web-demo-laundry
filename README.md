# Bilas Laundry

Demo statis berbahasa Indonesia. Publikasikan folder `dist` sebagai direktori web. Semua gambar, harga, lokasi dan penawaran bersifat ilustratif.

## Pengembangan

Gunakan Node.js 24. Jalankan `npm ci`, `npm run build`, lalu `npm test`. Untuk pratinjau lokal gunakan `python -m http.server 8080 --directory dist` lalu buka http://localhost:8080.

- `src/machine.js` memodelkan mesin, drum, pakaian, kaca, air, dan busa.
- `src/main.js` mengatur kamera, gulir, sentuhan, dan batas resolusi. Build menghasilkan `dist/washer.js`.
- Edit HTML, CSS, dan logika pemesanan di `src/layout.html`, `src/pages.mjs`, `dist/style.css`, dan `dist/app.js`. Isi `whatsapp` dengan nomor bisnis berawalan 62 untuk mengaktifkan tautan konfirmasi. Draf tetap harus dikirim oleh pengguna. Tidak ada database, pembayaran atau reservasi otomatis.
- Gunakan data contoh sampai area, jam, promo, kapasitas dan kebijakan disesuaikan. Halaman memakai noindex.

Visual produk laundry dibuat dengan AI. Mesin 3D dibuat secara prosedural menggunakan Three.js. Lisensi Three.js, Scroll Craft, ikon Lucide dan font disertakan di dist.
