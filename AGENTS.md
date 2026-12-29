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

## Audit alur yang rentan gagal

Adaptasi [19 skenario Cyberlean](https://www.tiktok.com/@cyberlean404/video/7723819668338642198). Untuk tiap alur yang berubah, pilih skenario yang sesuai. Telusuri masukan, perubahan state, efek samping dan pemulihan. Gunakan data fiktif dan simulasi lokal untuk transaksi, izin, penghapusan dan gangguan jaringan.

| Skenario | Perilaku yang perlu dibuktikan |
| --- | --- |
| 1. Kembali saat membayar | Periksa status transaksi sebelum mencoba ulang. Satu tindakan bisnis hanya menghasilkan satu tagihan. |
| 2–3. Nama beremoji dan teks 5.000 kata | Pastikan Unicode tetap utuh, batas panjang jelas, dan konten tidak menutup kontrol. |
| 4, 17. Offline dan sinyal buruk | Uji putus sebelum dan setelah pengiriman. Jangan tampilkan sukses palsu. Pemulihan tidak menggandakan aksi. |
| 5–7, 11. Rotasi, teks besar, tema gelap dan layar lipat | Saat formulir terisi, ubah orientasi, lebar, zoom 200% dan tema. Periksa kontras, fokus, isi dan jangkauan tombol. |
| 8–10, 13. Daftar dua kali, email kosong, spasi pada sandi dan alamat email privat | Cegah akun ganda, validasi kolom wajib, pertahankan sandi persis sesuai masukan dan terima alamat relay yang valid. |
| 12. Izin ditolak | Tolak izin yang dibutuhkan dan buktikan jalur alternatif berfungsi, misalnya salin manual. |
| 14. Berhenti di tengah proses | Coba kembali, tutup dan buka ulang. Cek pilihan yang masih valid, privasi data dan status penyelesaian. |
| 15–16. Zona waktu dan tulisan Arab | Uji pergantian hari dalam zona bisnis, teks kanan-ke-kiri, angka dan tanggal campuran. |
| 18–19. Daftar lagi setelah penghapusan dan dua perangkat | Uji isolasi data lama, sesi usang dan konflik perubahan di dua sesi uji. |

Catat hasil sebagai lulus, gagal, belum diuji, atau tidak relevan beserta alasannya. Untuk setiap kegagalan tulis dampak, lokasi kode, cara reproduksi, harapan dan hasil aktual. Urutkan berdasarkan risiko kehilangan data, transaksi ganda dan hambatan pengguna. Tambahkan tes regresi yang dapat diulang. Bedakan pemeriksaan kode, simulasi DOM dan pengujian nyata. Saat diminta audit saja, laporkan temuan tanpa mengubah perilaku produk.

Bilas hanya menyiapkan draf. Tandai login, pembayaran, sinkronisasi akun dan penghapusan akun sebagai tidak relevan selama fitur tersebut belum ada. Untuk jadwal gunakan WIB. Periksa pilihan slot setelah kembali ke kalkulator dan saat mengganti express.

Uji regresi jadwal reguler dengan memilih 14.00–17.00, menekan Kembali, lalu membuka Pilih jadwal lagi tanpa mengubah layanan. Slot sore harus tetap dipilih. Jika berubah menjadi 08.00–11.00, periksa pembuatan ulang opsi di `dist/app.js` pada handler `#next`. Saat beralih ke express, hanya slot pagi yang valid.
