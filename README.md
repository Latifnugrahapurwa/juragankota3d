# Juragan Kota 3D · V4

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

Waktu memilih kartu 20 detik. Pemain yang terputus bisa muat ulang dan gabung dengan kode yang sama.

Sambungan lewat broker publik broker.emqx.io (tanpa jaminan layanan). Harga provinsi = UMP 2026 (ribuan rupiah) / 15.


## Pratinjau dan kualitas
Untuk source, jalankan `python -m http.server 8000` di direktori ini dan buka http://localhost:8000/ dengan WebGL aktif. Source menggunakan Three.js dan MQTT dari jsDelivr. Versi HTML mandiri dibundel terpisah dan bisa dibuka langsung. Mode Jelajahi papan tidak memerlukan broker.

Gunakan Pengaturan → Grafis untuk berganti Hemat, Seimbang atau Tinggi. Tinggi mengaktifkan pantulan planar kolam dan bloom. Seimbang memakai pencahayaan HDR lingkungan, normal map, bayangan 1536 dan LOD. Grafik Hemat membatasi DPR, pejalan kaki dan vegetasi. Pilihan lama yang tersimpan di browser tetap berlaku.

Lihat ASSETS.md untuk sumber aset. Model rumah dan figur berada di assets/nusantara.glb dan versi ringan di assets/distant.glb. Mesh dihubungkan dengan tekstur oleh collection.js pada waktu pemuatan. Delapan figur menggunakan badan bersama dengan atribut khusus tiap peran di chars.js.
