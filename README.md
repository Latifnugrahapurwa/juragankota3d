# Juragan Kota 3D · V8

Game dagang properti 3D, 2-8 pemain beda perangkat, plus penonton.

## Memasang pembaruan V8

Ekstrak isi ZIP pembaruan di direktori sumber V7 yang berisi index.html. Timpa file bernama sama dan pertahankan seluruh file lainnya, termasuk assets/. Jangan gabungkan ruangan V7 dan V8. Mulai ulang sesi dan muat ulang halaman di seluruh perangkat.

## Duel dan Alun-Alun Nusantara

Dari lobi buka Pengaturan → Latihan mini-game untuk bermain melawan Jawara. Tidak perlu membuat ruang. Ada Suit Indonesia, Adu Dadu, Adu Kelereng, Tebak Gelas, Tepuk Nyamuk, Balap Karung, Tarik Tambang dan Congklak Kilat. Permainan ini merupakan adaptasi singkat. Gunakan sentuhan atau mouse.

Penantang bisa membayar langsung atau memilih permainan dan taruhan. Ringan membayar 50%, 100% atau 150% dari sewa saat menang, seri atau kalah. Standar membayar 0%, 100% atau 200%. Ekstrem membayar 0%, 100% atau 250%. Penantang yang menang ekstrem mendapat bonus dari bank sebesar 25% sewa hingga Rp100.000. Ekstrem memerlukan persetujuan pemilik dan hanya sekali per penantang. Jika pemilik menolak atau tidak siap tepat waktu, sewa normal berlaku. Setelah mulai, satu pemain yang tidak menjawab kalah. Jika keduanya tidak menjawab hasilnya seri. Waktu gerakan diukur pada perangkat pemain, lalu host menghitung skor dari input. Untuk permainan kasual antar teman, tanpa jaminan antikecurangan.

Petak ke-26 dari Mulai menjadi Alun-Alun Nusantara. Pilih satu dari tujuh kegiatan dalam 60 detik atau lewati. Pasar malam menawarkan lapak dengan risiko berbeda. Festival budaya memberi hadiah sesuai pilihan penonton acak. Undian gratis memakai tiga nomor. Bazar menjual satu Siasat bila ada ruang. Lelang tanah bank menutup giliran dan tersedia selama ada lahan kosong. Pameran investasi membutuhkan Rp100.000 dan cair saat melewati Mulai dengan hasil total Rp60.000, Rp120.000 atau Rp170.000. Melawan Jawara memberi Rp120.000, Rp60.000 atau Rp25.000 untuk menang, seri atau kalah, tanpa hadiah jika tidak menjawab. Pertandingan Jawara tidak dihitung untuk misi duel sewa.

## Kartu dan perdagangan

- 60 Nasib dan 60 Siasat. Setiap undian memilih tingkat Common 55%, Rare 30%, Epic 12% atau Legendary 3%, lalu memilih acak dari tingkat tersebut. Kartu dapat berulang.
- Simpan sampai tiga Siasat. Satu kartu simpan bisa dimainkan tiap giliran. Tukar Jalur hanya sesudah melempar. Efek perlindungan harus diaktifkan sebelum serangan. Satpam didahulukan sebelum Putar Balik.
- Dagang menerima satu penawaran awal setiap giliran. Uang dimasukkan dalam ribuan rupiah. Aset termasuk bangunan ikut berpindah, tanah gadai dikecualikan. Satu kartu dapat disertakan tiap pihak. Untuk meminta kartu, tawar balik setelah pemilik menyertakannya. Kartu yang ditawarkan diketahui meja.
- Penawar dapat menarik tawaran. Penerima langsung dapat menolak atau merevisi hingga tiga revisi total. Waktu 45 detik per revisi. Tawaran terbuka dimenangkan penerima valid pertama, atau berubah menjadi tawaran langsung saat ditawar balik.
- Bebas sewa berlaku sekali di tanah pemberi. Bagi hasil memberi 25% dari sewa berbayar berikut yang diterima pemberi. Janji kedaluwarsa setelah empat ronde. Jika ada beberapa janji sejenis, yang tertua diselesaikan dulu.
- Investasi berdua mengunci 100 atau 200 per pemain selama dua ronde, lalu mengembalikan 75%, 110% atau 150% dengan peluang sama. Modal mitra yang bertahan dikembalikan bila pasangannya gugur. Panel riwayat menampilkan perjanjian aktif dan 16 catatan terakhir.
- Jalankan `node tools/test-v6.mjs` dengan Node 24 untuk regresi aturan V6 dan pengujian V7 dan V8.

## Deploy
1. Unggah semua berkas dan direktori ke root repo, termasuk **assets/**, **collection.js** dan **index.html**. Nama file peka huruf besar/kecil. Aset GLB, HDR dan WebP dilayani sebagai file statis.
2. Di Vercel: **Add New > Project**, pilih repo, Framework Preset **Other**, klik **Deploy**.

Tidak perlu build, database, atau API key.

## Cara main
Satu orang klik **Buat ruang** dan membagikan kodenya. Teman memilih **Gabung bermain** atau **Tonton saja**.
Tab host harus tetap terbuka karena host menjadi server permainan.

## Aturan singkat
Ekonomi Nusantara
Modal dan gaji
2 pemain mendapat Rp2.500.000 dan gaji Rp300.000. Untuk 3–4 pemain Rp2.000.000 dan Rp250.000, 5–6 pemain Rp1.750.000 dan Rp225.000, 7–8 pemain Rp1.500.000 dan Rp200.000.
Bangun usaha
Mulai dengan satu lahan. Tingkat 2 membutuhkan lebih dari separuh kawasan. Tingkat 3 membutuhkan satu kawasan penuh. Landmark membutuhkan seluruh lahan kawasan minimal tingkat 2. Lahan gadai tidak dihitung.
Biaya per tingkat adalah 40%, 50%, 65% dan 85% harga dasar. Sewa dasar 10%, naik menjadi 20%, 36%, 60% dan 90%. Lahan kosong satu set penuh mendapat bonus sewa 60%. Sewa sebelum duel maksimal Rp600.000.
Bonus sektor
Pangan menambah Rp10.000 per lahan saat gajian. Industri memangkas biaya bangun 10%. Tambang memberi bonus sewa 10% mulai tingkat 2. Wisata memberi bonus sewa 10% saat Libur Panjang, Mudik atau MotoGP.
Bank dan lelang
Tekan Bank saat giliranmu. Gadai lahan tanpa bangunan untuk mencairkan 60% harga dasar. Sewa berhenti sampai ditebus. Biaya tebus dan pelunasan pinjaman termasuk tambahan 15%. Pinjaman jatuh tempo saat dua kali lagi melewati Mulai.
Lewati pembelian untuk membuka lelang 15 detik mulai 40% harga dasar. Saat kas negatif, tersedia 90 detik untuk pulih. Lelang penyelamatan membutuhkan sisa waktu lebih dari 25 detik. Jika kas masih negatif saat waktu habis, pemain gugur.
Pajak
Penghasilan 8% kas, properti 3% nilai aset setelah gadai, kendaraan Rp75.000. Pajak progresif berlaku atas kekayaan bersih di atas Rp1 juta sebesar 5% dan di atas Rp3 juta sebesar 10% per lapisan.

Pemain terakhir menang. Uji aturan dengan Node 24 melalui `node tools/test-v6.mjs`.
Tempo Santai, Normal atau Cepat dapat dipilih di Pengaturan dan disimpan per perangkat. Tempo mengatur kamera, kocokan, dadu, pion dan transaksi. Waktu keputusan bersama tetap sama untuk semua pemain. Gunakan V6 di semua perangkat.
Host memberi 45 detik sejak kartu atau tawaran duel dibuat, termasuk waktu animasi. Persiapan pemilik 18 detik. Mini-game berlangsung maksimal 20 detik. Hasil duel 8,5 detik. Hitung mundur memperhitungkan antrean animasi lokal tetapi tidak mengukur latensi jaringan. Pemain yang terputus bisa muat ulang dan gabung dengan kode yang sama.

Sambungan lewat broker publik broker.emqx.io (tanpa jaminan layanan). Harga provinsi dalam ribuan menggunakan indeks internal 180 + (nilai UMP di data game − 2300) / 20, dibulatkan.


## Pratinjau dan kualitas
Untuk source, jalankan `python -m http.server 8000` di direktori ini dan buka http://localhost:8000/ dengan WebGL aktif. Source menggunakan Three.js dan MQTT dari jsDelivr. Paket pembaruan tidak mengubah HTML mandiri V6. Mode Jelajahi papan tidak memerlukan broker.

Gunakan Pengaturan → Grafis untuk berganti Hemat, Seimbang atau Tinggi. Tinggi mengaktifkan pantulan planar kolam dan bloom. Seimbang memakai pencahayaan HDR lingkungan, normal map, bayangan 1536 dan LOD. Grafik Hemat membatasi DPR, pejalan kaki dan vegetasi. Pilihan lama yang tersimpan di browser tetap berlaku.

Lihat ASSETS.md untuk sumber aset. Model rumah dan figur berada di assets/nusantara.glb dan versi ringan di assets/distant.glb. Mesh dihubungkan dengan tekstur oleh collection.js pada waktu pemuatan. Delapan figur menggunakan badan bersama dengan atribut khusus tiap peran di chars.js.
