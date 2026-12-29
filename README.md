# Juragan Kota 3D

Game dagang properti 3D, 2-8 pemain beda perangkat, plus penonton.

## Deploy
1. Buat repo baru di GitHub, lalu **Add file > Upload files**: `index.html`, `game.js`, `cards.js`, `net.js`, `hud.js`, `money.js`, `fx.js`, `graphics.js`, `board.js`, `icons.js`, `anim.js`, `chars.js`, `extras.js`, `city.js`, `festival.js`, `life.js`, `surfaces.js`, `style.css`, `art.svg`, `README.md`.
2. Di Vercel: **Add New > Project**, pilih repo, Framework Preset **Other**, klik **Deploy**.

Tidak perlu build, database, atau API key.

## Cara main
Satu orang klik **Buat ruang** dan membagikan kodenya. Teman memilih **Gabung bermain** atau **Tonton saja**.
Tab host harus tetap terbuka karena host menjadi server permainan.

## Aturan singkat
Modal 1500, lewat Mulai +200. Punya satu kelompok warna penuh: sewa 2x dan boleh membangun (maks. 3).
Uang minus berarti bangkrut. Pemain terakhir menang.

Waktu memilih kartu 20 detik. Pemain yang terputus bisa muat ulang dan gabung dengan kode yang sama.

Sambungan lewat broker publik broker.emqx.io (tanpa jaminan layanan). Harga provinsi = UMP 2026 (ribuan rupiah) / 15.

