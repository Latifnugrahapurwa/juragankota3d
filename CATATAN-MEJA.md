# Juragan Kota 3D · Perbaikan meja bermain V12.5.6

Pasang di atas V12.5.6 yang sudah memakai Hotfix. Ekstrak di folder yang memuat index.html dan pertahankan struktur direktori. Tutup pertandingan lama, gunakan satu deployment untuk semua pemain, lalu muat ulang halaman dan buat ruang baru. Pastikan table.js ikut diunggah.

## Saat bermain

- Lobi mempunyai tab Main, Ekonomi, Pesta dan Aturan untuk host. Pilih paket sebelum menyesuaikan pengaturan lain. Ketuk kode ruang untuk menyalinnya.
- Bilah pintasan bisa digeser mendatar. Riwayat mencatat hingga 45 entri publik terbaru, termasuk giliran dan kabar kota. Aset membuka daftar properti, tingkat bangunan, status gadai, nilai pasar dan sewa. Pilih nama lain untuk memeriksa propertinya. Saldo lawan tetap disembunyikan selama pertandingan.
- Ketuk nama pemain pada daftar untuk melihat aset. Gelar pesta yang masih berlaku ditampilkan di bawah nama. Notifikasi giliran tidak mengunci interaksi.
- Host bisa mengetuk Jeda. Saat kartu, lelang, duel, voting, transaksi bersama atau animasi pendaratan berlangsung, jeda menunggu giliran biasa. Host bisa membatalkan permintaan yang belum aktif. Saat jeda aktif, hitung mundur giliran berhenti dan tindakan permainan ditolak. Host mengetuk Lanjut main untuk kembali. Koneksi tetap dipantau.
- Ketuk Sinyal atau angka milidetik untuk melihat latensi dan variasinya. Jika koneksi host putus pada giliran biasa, permainan mencoba mengaktifkan jeda. Sesudah host tersambung kembali, lanjutkan secara manual. Menutup tab host sepenuhnya tetap mengakhiri sesi. Tidak ada migrasi host.
- Musik dan suara kota diputar sebagai cuplikan dengan selang hening. Ketuk Suara untuk membisukan semuanya. Volume yang pernah disimpan tetap digunakan.
- Layar akhir menampilkan podium, gelar, badge, grafik dan statistik. Setiap pemain dapat menyimpan PNG pribadi 9:16, 1:1 atau 16:9.

## Verifikasi

Di folder lengkap, jalankan node tools/test-hotfix1256.mjs, node tools/test-table.mjs, node tools/test-motion1252.mjs, node tools/test-network125.mjs dan node tools/test-v6.mjs. Pengujian memakai simulasi DOM, Web Audio dan jaringan. PNG diperiksa dengan perender Canvas lokal. Belum ada pengujian fisik lintas perangkat atau pengukuran broker publik.

Untuk uji lapangan, bandingkan tampilan potret dan lanskap dengan 3–8 pemain. Putuskan lalu sambungkan jaringan satu pemain, pastikan kursi tetap sama dan saldo peserta lain tersembunyi. Coba jeda ketika giliran biasa berlangsung, lalu ketika ada lelang. Bandingkan waktu tersisa dan hasil lelang di semua perangkat.
