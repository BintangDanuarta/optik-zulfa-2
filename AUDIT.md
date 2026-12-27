# Audit Optik Zulfa 2

Pemeriksaan mencakup HTML publik, sitemap, robots.txt, kode aplikasi dan simulasi Chromium. Sampel awal mencakup 14 URL, terdiri dari tujuh halaman utama dan tujuh artikel. Pemeriksaan ini tidak mengukur peringkat, trafik, konversi, status indeks Google, atau Core Web Vitals pengunjung.

## Kelebihan

- Identitas lokal jelas. Lokasi, jam buka, harga paket, kontak WhatsApp dan petunjuk arah tersedia di situs. Data terstruktur Optician memuat alamat, nomor telepon, peta dan jam buka. Lihat [panduan bisnis lokal Google](https://developers.google.com/search/docs/appearance/structured-data/local-business).
- Tujuh artikel memiliki URL sendiri, judul, deskripsi, tanggal publikasi, data BlogPosting dan breadcrumb. Tautan antarartikel membantu pembaca menemukan panduan berikutnya.
- Halaman promo, koleksi, asuransi, tur dan kerja sama memiliki tujuan berbeda. Pengunjung bisa langsung menghubungi toko dari bagian yang relevan.
- Situs menggunakan HTTPS, HTML dari server, gambar WebP, sitemap dan robots.txt. Halaman admin memiliki instruksi noindex.

## Masalah dan tindakan

| Prioritas | Temuan awal | Perubahan |
| --- | --- | --- |
| Tinggi | Lima halaman mewarisi canonical dan og:url beranda. Akibatnya Google menerima sinyal duplikasi dan tautan yang dibagikan membawa identitas halaman yang salah. | URL, judul, deskripsi dan gambar sosial per halaman untuk koleksi, promo, asuransi, kopkar dan tur 3D. [Pedoman canonical](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) |
| Tinggi | Layar pembuka menunggu JavaScript, font dan pemuatan halaman. Animasi ruang 3D berjalan di luar layar. | Beranda langsung tampil. Mesin 3D baru dimuat mendekati bagian tur dan berhenti merender saat keluar layar. |
| Sedang | FAQ bawaan toko muncul di JSON-LD seluruh 14 halaman dan bisa berbeda dari data admin. | FAQ toko hanya ditandai di beranda dari data pertanyaan yang sama dengan komponen tampilan. |
| Sedang | Enam URL memperoleh lastmod baru setiap sitemap diminta, walau konten tetap. | Hanya artikel memakai tanggal perubahan atau penerbitan yang tercatat. [Pedoman lastmod](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) |
| Sedang | Judul artikel mendapat tambahan nama toko meski beberapa sudah memiliki dua bagian. Tur 3D tidak memiliki H1. | Gunakan judul SEO artikel secara utuh dan beri tur H1 untuk pembaca layar. Judul beranda menyebut produk, harga dan lokasi. |
| Tampilan | PNG putih berasio 1780 × 294 sedangkan PNG merah 164 × 46. Dengan tinggi tetap dan lebar otomatis, lebar di desktop berubah dari 183 menjadi 107 px. | Satu bentuk logo dengan warna mengikuti navbar. Lebar tetap 108 px di desktop dan 92 px di ponsel. |

## Prioritas berikutnya

1. Periksa URL yang dipilih Google sebagai canonical di Search Console sesudah crawl berikutnya. Bandingkan klik dan impresi kueri lokal untuk tiap halaman selama 28 hari dengan periode sebelumnya.
2. Ukur LCP, INP dan CLS pada ponsel nyata, khususnya saat membuka beranda dan mencapai ruang 3D. Periksa perangkat dengan koneksi lambat. Simulasi Chromium tidak mewakili semua GPU.
3. Koleksi masih memakai dialog produk. Bila stok sudah stabil, sediakan URL permanen untuk model yang punya deskripsi, foto, harga dan ketersediaan terverifikasi. Hindari halaman yang hanya berbeda warna tanpa informasi tambahan.
4. Tambahkan nama dan kualifikasi peninjau serta rujukan untuk artikel kesehatan mata setelah diverifikasi pemilik. Cocokkan alamat, nomor telepon dan jam buka dengan Google Business Profile.
5. Ukur klik WhatsApp dan peta per halaman masuk. Pisahkan klik dari janji temu yang dikonfirmasi toko.

## Pilihan efek scroll

[Galeri Motion](https://motion.dev/examples?category=scroll) memuat 16 contoh saat ditinjau, termasuk beberapa implementasi dari efek yang sama. [Dokumentasi React](https://motion.dev/docs/react-scroll-animations) membedakan animasi yang dipicu saat elemen masuk layar dari animasi yang mengikuti posisi gulir.

| Pola | Penerapan atau pertimbangan |
| --- | --- |
| Parallax dan zoom | Foto etalase bergerak lebih lambat dari teks. Efek pembesaran lensa berubah saat scroll dan disembunyikan di layar pendek. Foto layanan dan artikel bergerak dalam bingkai. |
| Reveal, mask dan stagger | Judul muncul per baris saat dibuka. Kartu masuk bertahap saat mencapai layar. |
| Progress dan highlight | Garis atas menunjukkan progres baca. Kontrol tur menunjukkan sudut kamera aktif. |
| Pinning dan pergerakan kamera | Tur layar penuh memakai panggung tetap. Pratinjau beranda bergerak dari pintu ke rak saat masuk layar dan menyerahkan kontrol setelah pengguna memilih sudut sendiri. |
| Footer reveal | Bagian bawah terungkap mengikuti guliran pada browser yang mendukung view timeline. |
| Respons terhadap arah scroll | Navbar tetap terjangkau dan hanya berubah warna. Menyembunyikannya saat turun juga akan menyembunyikan tombol janji. |
| Galeri horizontal dan teks bergerak | Tidak diterapkan pada katalog agar pencarian, filter dan perbandingan produk tetap mudah di ponsel. |
| Kecepatan gulir dan rotasi objek | Tidak digunakan untuk menjaga kenyamanan membaca serta menghindari gerakan kamera yang mendadak. |

Halaman tetap memakai scroll bawaan browser. Preferensi pengurangan gerak mematikan parallax beranda dan mengganti gerakan kamera tur dengan perpindahan per bab.
