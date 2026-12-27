# Optik Zulfa 2

Situs [Optik Zulfa 2](https://optik-zulfa2.my.id) menggunakan Next.js, Motion dan Three.js. Gunakan Node.js 22 atau lebih baru.

## Pengembangan

Jalankan `npm ci` dan `npm run dev`. Gunakan konfigurasi lokal tersendiri bila perlu menguji admin. Jangan salin rahasia produksi ke Git. Direktori `storage` dan aset foto mentah tidak masuk rilis.

## Verifikasi

- `npm run articles:validate` memeriksa isi artikel dan gambar.
- `npm run lint` dan `npm run build` menjalankan pemeriksaan yang juga dilakukan pada build Docker.
- Setelah `npm start`, jalankan `npm run seo:check` dari terminal kedua. Untuk memeriksa situs publik gunakan `npm run seo:check -- https://optik-zulfa2.my.id`. Tes membaca HTML dari setiap URL sitemap, memeriksa respons HTTP, robots, judul, deskripsi, H1, canonical, Open Graph dan jenis JSON-LD.
- Lihat [audit situs dan rancangan gerak](AUDIT.md).

## Deploy produksi

Push ke `main` di GitHub. Timer systemd di VPS memeriksa commit terbaru sekitar sekali per menit setelah proses sebelumnya selesai. Beberapa push berdekatan dapat menjadi satu rilis. Untuk melihat SHA aktif, buka [status rilis](https://optik-zulfa2.my.id/api/health). Waktu build dan pemeriksaan ditambahkan ke waktu tunggu timer.

1. Service menggunakan checkout Git bersih dan hanya menerima pembaruan fast-forward. Build memakai arsip commit yang dipilih.
2. Docker menjalankan kandidat pada port lokal yang sedang tidak aktif. Data katalog, unggahan, FAQ, testimoni dan statistik tetap pada volume yang sama. Rahasia tersedia lewat file runtime yang hanya bisa dibaca root.
3. Kandidat harus mengembalikan SHA yang sesuai dan HTTP 200 untuk beranda, koleksi, artikel, sitemap dan robots. Jika gagal, pengunjung tetap dilayani rilis sebelumnya.
4. Nginx memvalidasi konfigurasi dan melakukan reload. Service memeriksa ulang SHA melalui HTTPS lokal dengan nama domain produksi. Jika pemeriksaan gagal, service memulihkan konfigurasi lama. Setelah berhasil, kontainer sebelumnya dihentikan setelah masa transisi.

### Operasi di VPS

- Cek jadwal dengan `systemctl list-timers optik-zulfa2-deploy.timer`.
- Lihat log dengan `sudo journalctl -u optik-zulfa2-deploy.service -n 100`.
- Picu pemeriksaan langsung dengan `sudo systemctl start optik-zulfa2-deploy.service` atau dari lokal dengan `VPS_HOST=user@host npm run deploy:vps`. Ini tetap membaca GitHub, bukan file lokal.
- Jika ada masalah fungsional setelah rilis berhasil, gunakan `git revert` pada commit penyebab dan push ke main. Pantau log dan SHA. Hindari force-push. Rollback aplikasi tidak mengembalikan perubahan data.
- Bila checkout kotor atau riwayat bercabang, rekonsiliasi perubahan secara manual. Service tidak menghapus perubahan lokal.
- Berkas dalam `deploy/` adalah salinan konfigurasi host. Service menjalankan salinan terpasang di `/usr/local/sbin`. Perubahan skrip dan unit systemd perlu ditinjau dan dipasang oleh administrator secara terpisah.
