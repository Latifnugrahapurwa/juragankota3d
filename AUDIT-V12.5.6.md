# Juragan Kota 3D · Audit dan perbaikan V12.5.6

Pakai paket ini di atas salinan lengkap V12.5.6. Cadangkan versi semula, ekstrak di direktori yang memuat index.html, lalu timpa file dengan jalur yang sama. Pertahankan folder tools. Untuk distribusi web, perbarui game.js, cards.js, expansion.js dan style.css bersamaan. Mulai ruang baru setelah semua pemain memuat ulang halaman.

## Temuan dan perubahan

- Ketika semua pemain aktif terputus, pergantian giliran dapat berulang sampai tumpukan panggilan penuh. Sekarang giliran berhenti pada kursi yang masih bertahan dengan mekanisme tenggang sambung ulang yang sudah ada.
- Lelang dadakan kini memilih tawaran tertinggi yang masih sah. Bila semua penawar keluar, penjual mempertahankan tanah. Lelang bank dibatalkan jika hanya tersisa satu pemain.
- Keputusan kartu yang tertunda diperiksa lagi terhadap status pemain dan pemilik tanah. Sengketa batal jika pemilik keluar. Tanah hasil Penggusuran dibersihkan dari penanda kepemilikan dan efek ekonomi lama.
- Antrean Hajatan, pemungutan suara Sengketa dan Lelang dadakan melewati peserta yang keluar. Sebelumnya pilihan pertama dapat dijalankan atas nama mereka. Pilihan otomatis saat batas waktu habis tetap berlaku bagi pemain yang masih ikut.
- Saat dua pemain mengalami defisit, pemulihan pemain pertama dicatat sebelum berganti ke pemain kedua.
- Pesan host diproses sebelum pembatasan aksi fase khusus dan akhir permainan. Saldo awal untuk kalkulasi kartu tidak disertakan dalam data tampilan yang dikirim. Sinkronisasi ulang tidak lagi mengurangi gaji dari perubahan saldo nol untuk efek visual.
- Tombol mulai dipindahkan ke atas pengaturan. Panel obrolan, daftar pemain dan pengaturan lobi dipisah pada layar sempit.

## Verifikasi

Jalankan `node tools/test-hotfix1256.mjs` untuk 11 kasus khusus. Jalankan `node tools/test-v6.mjs` untuk regresi mekanik dan simulasi. Pengujian otomatis jaringan menggunakan koneksi tiruan. Pemeriksaan lobi di Chromium lokal dengan dua kursi memeriksa titik klik tombol mulai dan irisan panel pada 320×568, 390×844, 667×375, 768×1024 serta 1280×720.

## Batas audit

Pengujian dilakukan pada salinan lokal. Pemeriksaan antarmuka memakai perender perangkat lunak dan animasi dibatasi. Belum ada pengukuran FPS perangkat fisik atau uji latensi internet antarpemain. Uji lanjutan yang disarankan adalah satu sesi dengan tiga perangkat, putuskan koneksi penawar tertinggi hingga melewati waktu sambung ulang, kemudian cocokkan pemilik, saldo dan giliran di setiap perangkat.
