# Cara kerja untuk proyek web di repo ini

Gunakan Modern Web Guidance 1.0 untuk HTML, CSS dan JavaScript sisi klien, termasuk komponen framework. Untuk pekerjaan server, konfigurasi, atau perubahan teks saja, pilih pemeriksaan yang sesuai dengan tugas. Ikuti sasaran browser dan aturan khusus repo bila tersedia.

## Sebelum mengubah UI

1. Nyatakan alur pengguna yang harus berhasil dan kondisi awalnya. Temukan sumber yang menghasilkan halaman, dependensi, target browser, dan pengujian yang sudah ada.
2. Cari panduan per kemampuan dengan kueri singkat 2–5 kata tanpa nama produk. Gunakan CLI yang dikunci proyek. Jika tidak ada, contoh perintah untuk versi ini adalah `npx -y modern-web-guidance@1.0.0 search "enable form autofill"`.
3. Pilih hasil berdasarkan deskripsi. Baca isi lengkap panduan spesifik dan panduan umum yang relevan, termasuk bagian kompatibilitas. Contoh perintahnya `npx -y modern-web-guidance@1.0.0 retrieve autofill-address-form,forms`. Jika hasil disimpan di berkas sementara, baca berkas tersebut.
4. Jika pencarian meleset, ulangi sekali dengan istilah HTML atau CSS yang lebih spesifik, lalu periksa `list` bila perlu. Bila topik tidak tercakup atau CLI tidak tersedia, periksa dokumentasi resmi dan data dukungan browser yang relevan. Sebutkan keterbatasan yang memengaruhi keputusan.

## Saat mengimplementasikan

- Gunakan HTML semantik dan kontrol bawaan yang memenuhi kebutuhan. Pakai CSS untuk tata letak dan efek yang didukung. Tambahkan JavaScript atau dependensi bila ada kebutuhan perilaku yang belum terpenuhi.
- Jika tidak ada target khusus, gunakan fitur Baseline Widely available langsung. Untuk Newly available atau Limited availability, ikuti strategi cadangan panduan. Mulai dengan fungsi dasar yang dapat dipakai, kemudian tingkatkan dengan `@supports` atau deteksi kemampuan API. Uji kedua jalur.
- Jaga urutan fokus, nama kontrol, label, pesan kesalahan, kontras dan interaksi sentuh. Sediakan jalur keyboard untuk gestur. Sesuaikan gerakan dekoratif dengan `prefers-reduced-motion`. Jangan gantungkan fungsi utama pada akhir animasi.
- Periksa gambar utama, dimensi media, pemuatan font dan pekerjaan pada main thread. Ukur dampak perubahan yang berpotensi memengaruhi LCP, INP atau CLS. Bedakan data lapangan, simulasi dan inspeksi kode.

## Audit dan verifikasi

Untuk permintaan modernisasi menyeluruh, jalankan `legacy-scan . --json` melalui CLI yang sama. Tinjau setiap temuan dengan kriteria keepWhen dan dropWhen, termasuk kode vendor, hasil build dan fallback yang masih diperlukan. Pemindaian hanya mencakup sebagian pola. Baca panduan terkait sebelum memperbaiki temuan yang terkonfirmasi, lalu pindai ulang bagian yang diubah. Untuk perubahan terarah, gunakan pencarian per fitur.

Cocokkan perubahan dengan tujuan pengguna dan panduan. Jalankan build serta tes yang relevan. Untuk perubahan antarmuka, periksa layar kecil dan besar, keyboard, sentuhan, serta kegagalan fitur opsional yang terkait. Laporkan hasil nyata, keterbatasan dan risiko yang tersisa. Jangan menyatakan pengujian perangkat asli berdasarkan simulasi.

Rujukan resmi [Modern Web Guidance 1.0](https://developer.chrome.com/blog/modern-web-guidance-v1) dan [dukungan lintas browser](https://developer.chrome.com/blog/cross-browser-by-default).

## Penerapan khusus Bilas Laundry

Gunakan Node.js 24 dan `npm ci` untuk checkout baru. CLI 1.0.0 ada di devDependencies. Jalankan perintah berikut dari root repo sesuai fitur yang sedang dikerjakan.

```sh
npm run --silent guidance -- search "enable form autofill"
npm run --silent guidance -- retrieve autofill-address-form,forms
npm run --silent guidance -- search "reduce scroll motion"
npm run --silent guidance -- retrieve motion
```

Untuk audit menyeluruh gunakan `npm run --silent guidance -- legacy-scan . --json`. Jangan masukkan CLI ke bundle browser atau mengubah versi saat melakukan pekerjaan UI biasa.

- Ubah struktur bersama di `src/layout.html` dan generator di `src/pages.mjs`. HTML di `dist` dihasilkan ulang. CSS, katalog, dan logika pemesanan masing-masing bersumber dari `dist/style.css`, `dist/catalog.js` dan `dist/app.js`.
- Untuk formulir jemput, periksa label, petunjuk autofill nama dan alamat, masukan manual, validasi, perpindahan fokus dialog, Escape, dan pengembalian fokus. Uji tarif minimum, express, diskon, wilayah dan draf. Pertahankan status demo dan hindari pengiriman pesanan sungguhan saat tes.
- Untuk mesin 3D, ubah `src/main.js` dan `src/machine.js`. Muat WebGL hanya di beranda. Pertahankan gambar cadangan saat WebGL tidak tersedia atau mode hemat data aktif. Periksa gulir dua arah, perubahan preferensi gerak, kontrol keyboard, batas resolusi seluler dan penghentian render di luar layar.
- Jalankan `npm run build && npm test` seperti pada Netlify. Periksa diff hasil build dan sertakan keluaran yang berubah. Untuk perubahan navigasi, buka langsung dan muat ulang rute bertingkat seperti `/layanan/kiloan/` serta `/faq/`. Pastikan aset relatif dan halaman lain tetap berfungsi.
- Tes DOM memakai simulasi. Untuk perubahan visual, catat ukuran layar, browser dan jalur render yang benar-benar diperiksa. Laporkan hasil pengujian terpisah dari status push dan deployment.
