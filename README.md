# Juragan Kota 3D · V5

Game dagang properti 3D, 2-8 pemain beda perangkat, plus penonton.

## Deploy
1. Unggah semua berkas dan direktori ke root repo, termasuk **assets/**, **collection.js** dan **index.html**. Nama file peka huruf besar/kecil. Aset GLB, HDR dan WebP dilayani sebagai file statis.
2. Di Vercel: **Add New > Project**, pilih repo, Framework Preset **Other**, klik **Deploy**.

Tidak perlu build, database, atau API key.

## Cara main
Satu orang klik **Buat ruang** dan membagikan kodenya. Teman memilih **Gabung bermain** atau **Tonton saja**.
Tab host harus tetap terbuka karena host menjadi server permainan.

## Aturan singkat
Modal 1500, lewat Mulai +200. Punya satu kelompok warna penuh: sewa 2x dan boleh membangun (maks. 3).
Uang minus berarti bangkrut. Pemain terakhir menang.

Tempo Santai, Normal atau Cepat dapat dipilih di Pengaturan dan disimpan per perangkat. Tempo mengatur kamera, kocokan, dadu, pion dan transaksi. Waktu keputusan bersama tetap sama untuk semua pemain. Gunakan V5 di semua perangkat.
Host memberi 45 detik sejak kartu atau tawaran duel dibuat, termasuk waktu animasi. Pilihan suit 35 detik. Hasil duel 8,5 detik. Hitung mundur memperhitungkan antrean animasi lokal tetapi tidak mengukur latensi jaringan. Pemain yang terputus bisa muat ulang dan gabung dengan kode yang sama.

Sambungan lewat broker publik broker.emqx.io (tanpa jaminan layanan). Harga provinsi = UMP 2026 (ribuan rupiah) / 15.


## Pratinjau dan kualitas
Untuk source, jalankan `python -m http.server 8000` di direktori ini dan buka http://localhost:8000/ dengan WebGL aktif. Source menggunakan Three.js dan MQTT dari jsDelivr. Versi HTML mandiri dibundel terpisah dan bisa dibuka langsung. Mode Jelajahi papan tidak memerlukan broker.

Gunakan Pengaturan → Grafis untuk berganti Hemat, Seimbang atau Tinggi. Tinggi mengaktifkan pantulan planar kolam dan bloom. Seimbang memakai pencahayaan HDR lingkungan, normal map, bayangan 1536 dan LOD. Grafik Hemat membatasi DPR, pejalan kaki dan vegetasi. Pilihan lama yang tersimpan di browser tetap berlaku.

Lihat ASSETS.md untuk sumber aset. Model rumah dan figur berada di assets/nusantara.glb dan versi ringan di assets/distant.glb. Mesh dihubungkan dengan tekstur oleh collection.js pada waktu pemuatan. Delapan figur menggunakan badan bersama dengan atribut khusus tiap peran di chars.js.
