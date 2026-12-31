# Juragan Kota 3D · V12.5.6

Ekstrak ZIP ke direktori V12.5.5 yang memuat index.html. Gabungkan folder assets dan tools tanpa menghapus assets/studio atau assets/hd. Timpa berkas bernama sama. Pastikan assets/focus/close.glb ikut terunggah, lalu deploy ulang. Tidak ada dependensi baru atau perubahan aturan dan protokol.

## Memeriksa pembaruan

Gunakan Balanced dan Adaptif. Buka pratinjau lalu pilih Tur budaya → Pion saya untuk melihat wajah, busana dan proporsi tubuh. Pilih Simpang kota untuk melihat kendaraan mendekat, berhenti dan melaju lagi. Persimpangan bisa kosong selama beberapa detik di antara rombongan. Kamera ini tidak mengubah alur permainan.

Sebanyak 18 karakter berbagi satu dasar anatomi wajah, dengan variasi skala, warna kulit, rambut dan aksesori. Ekspresi memakai deformasi kelopak serta sudut mulut. Pion tetap berbentuk figur koleksi. Kendaraan memakai permukaan melengkung, pernis, kaca, komponen roda terpisah dan pencahayaan lingkungan. Ojek mempertahankan siluet versi sebelumnya dengan material baru dan roda berputar.

## Profil dan biaya tambahan

Paket lokal 1.055.788 byte memuat 10 bagian model dan memakai ulang material serta pencahayaan V12.5.5. Unduhan dimulai setelah aset studio siap. Jika paket tambahan gagal, studio tetap memakai model V12.5.5. Model yang sudah diunduh disimpan selama sesi agar perpindahan profil tidak mengunduh ulang.

| Profil | Jarak kendaraan detail tinggi | Jarak model studio maksimum |
|---|---:|---:|
| Performance | Nonaktif | Nonaktif |
| Balanced | 14 | 44 |
| High | 23 | 54 |
| Ultra | 34 | 66 |

Batas memakai satuan koordinat 3D dari kamera. Kendaraan jauh memakai model ringan. Detail wajah mengikuti visibilitas rig pion dan potret lobi. Performance tidak mengunduh paket ini ketika halaman dibuka pada profil tersebut.

## Pengujian

Jalankan `node tools/test-focus1256.mjs` untuk memeriksa GLB, warna wajah, komponen kendaraan, anggaran geometri dan waktu berhenti. Jalankan juga `node tools/test-v124.mjs` dan `node tools/test-city1253.mjs`.

Perbandingan lokal di Chromium dengan SwiftShader, kanvas 820 × 560 dan sudut kamera yang sama. Penghitung renderer mencakup seluruh objek yang terlihat dalam masing-masing adegan uji. Batas kendaraan memakai Ultra.

| Adegan | Panggilan render V12.5.5 → V12.5.6 | Segitiga V12.5.5 → V12.5.6 |
|---|---:|---:|
| Tiga pion | 51 → 41 | 67.896 → 64.848 |
| Enam kendaraan | 7 → 7 | 11.328 → 13.472 |

Angka tersebut tidak mengukur FPS, biaya shader, atau waktu render seluruh papan. Uji pada GPU target dibutuhkan untuk menilai kelancaran.

## Catatan V12.5.5

## Model dan material baru

Buka pratinjau dengan profil Balanced dan Adaptif aktif. Dekatkan kamera ke Monas untuk melihat teras marmer, dek observasi, kaca dan puncak emas. Periksa juga candi serta detail kayu dan kuningan pada Rumah Gadang, Joglo dan deretan pertokoan. Rumah memakai rangka asli dengan lapisan fasad tambahan saat kamera cukup dekat.

Semua 18 karakter menggunakan model wajah dan busana miniatur bersama. Bentuk kepala, pakaian bertekstur jacquard, dan sulaman mengikuti gerak tubuh. Pilihan warna, ID, aksesori dan ekspresi tetap dipertahankan. Wajah tetap bergaya pion koleksi.

Sedan, SUV, ojek, bus, mobil boks dan angkot mengikuti lintasan dan waktu berhenti versi sebelumnya. Kaca, karet, cat dan pelek memakai respons cahaya berbeda. Cahaya rem, lampu depan dan strobo mengikuti tinggi model yang aktif.

## Beban grafis

Paket studio berisi 1 GLB dan 9 WebP lokal dengan ukuran total 1.749.168 byte di luar aset V12.5.4. Jumlah segitiga untuk satu salinan setiap bagian adalah 25.164. Jumlah yang dirender berubah mengikuti jarak kamera dan jumlah instans. Ukuran unduhan berbeda dari pemakaian memori GPU.

| Profil efektif | Paket studio | Jarak maksimum model kendaraan dalam satuan papan |
|---|---|---:|
| Performance | Model dasar | 0 |
| Balanced | Aktif | 44 |
| High | Aktif | 54 |
| Ultra | Aktif | 66 |

Jika dimulai dalam Performance, paket studio tidak diunduh sampai profil naik. Profil lain memuat paket di latar belakang. Semua kendaraan sejenis berbagi satu InstancedMesh. Saat profil turun ke Performance, model dasar kembali aktif. Paket yang sudah dimuat tetap disimpan dalam sesi agar perubahan profil berulang tidak memerlukan unduhan ulang. Bila pemuatan gagal, versi dasar tetap tersedia. Muat ulang untuk mencoba lagi.

## Pengujian

Jalankan `node tools/test-studio1255.mjs`, `node tools/test-city1253.mjs` dan `node tools/test-v124.mjs` dari folder proyek. Untuk pemeriksaan visual, pindah dari Balanced ke Performance dan kembali. Pastikan Monas, karakter, dan mobil hanya terlihat satu kali. Periksa warna pemain di lobi dan lihat lampu rem di persimpangan pada malam hari.

## Referensi profil V12.5.4

## Kualitas aset

Mulai dari Balanced dengan Adaptif aktif. Buka pratinjau dan dekatkan kamera ke bangku serta tepian kolam untuk melihat tanaman pot dan batu berlumut. Di luar papan, cari peti dan keranjang di samping gerobak bakso. Coba High saat senja untuk melihat lampu jalan baru. Tekstur kayu 2K paling mudah diperiksa dari dekat di Ultra.

| Profil efektif | Unduhan tambahan maksimal tanpa cache | Detail yang ditambahkan |
|---|---:|---|
| Performance | 0 MB | Memakai aset dasar |
| Balanced | 1,29 MB | Tanaman pot, batu, peti dan keranjang dengan material PBR |
| High | 1,97 MB | Semua detail Balanced, lampu jalan, bayangan objek terpilih dan normal map atap 1K |
| Ultra | 3,66 MB | Semua detail High serta warna dasar 2K untuk genteng, atap batu dan kayu |

Ukuran di atas adalah total file tambahan per profil dalam MB desimal. Memori GPU setelah dekode lebih besar. Tiga peta warna 2K RGBA dengan mipmap dapat menambah sekitar 64 MiB sebelum memperhitungkan penggantian tekstur lama.

Model dimuat bertahap setelah scene dasar siap. Jika salah satu aset opsional gagal, bagian lain tetap dimuat. Muat ulang halaman untuk mencoba lagi. Saat profil turun, model yang tidak diperlukan disembunyikan, tekstur bangunan kembali ke ukuran dasar yang sesuai dan sumber daya opsional yang tidak dipakai dilepas setelah 12 detik. Aset dari halaman yang sama tidak memerlukan permintaan langsung ke Poly Haven.

## Pemeriksaan aset

Jalankan `node tools/test-assets1254.mjs` untuk memeriksa struktur GLB, batas segitiga, koordinat UV, dimensi WebP dan ukuran paket. Jalankan `node tools/test-city1253.mjs` untuk simulasi lalu lintas. Pengukuran FPS perlu dilakukan pada perangkat target.

## Menikmati kota

Mulai dari Pengaturan → Grafis → Balanced dengan mode adaptif aktif. Coba suasana malam dan Cuaca visual → Hujan untuk melihat pantulan lampu di jalan. Pilih Ikuti permainan untuk kembali ke cuaca otomatis. Pilihan cuaca disimpan di perangkat masing-masing dan tidak mengubah peristiwa permainan.

| Profil | Batas rasio piksel | Sisi peta bayangan | Kendaraan utama | Pejalan kaki | Partikel hujan |
|---|---:|---:|---:|---:|---:|
| Performance | 1 | 768 | 4 | 8 | 120 |
| Balanced | 1,25 | 1536 | 8 | 22 | 420 |
| High | 1,5 | 2048 | 12 | 32 | 850 |
| Ultra | 1,85 | 3072 | 12 | 40 | 1500 |

Angka menunjukkan batas atas. Ada hingga tiga angkot tambahan di jalur berlawanan. Aktivitas kota merespons pembangunan, krisis dan festival. Pantulan jalan menggunakan efek cahaya lokal. High dan Ultra juga merender pantulan planar di air. Mode adaptif menurunkan kualitas saat laju gambar rendah berkepanjangan dan memulihkannya bertahap.

## Pemeriksaan V12.5.3

Jalankan `node tools/test-city1253.mjs` untuk simulasi satu putaran lalu lintas, penyeberangan, perubahan aktivitas dan kapasitas objek. Uji ini memakai objek tiruan. Untuk uji visual, bandingkan keempat profil pada sudut kamera yang sama, termasuk saat hujan malam dan saat kembali dari tab lain. FPS, shader WebGL dan tampilan perangkat fisik perlu diperiksa di browser.

## Kamera

Buka Pengaturan atau pilih Kamera dari Menu. Cerdas mempertahankan orientasi papan dan menyorot peristiwa penting. Seluruh papan menjaga sudut tetap. Ikuti pion aktif mengikuti giliran dari dekat. Sinematik juga mengikuti dadu dan pembangunan. Bebas menyerahkan kendali kepada pemain. Penonton mengikuti pertandingan dari jarak lebih jauh. Cari pion saya memberi sorotan 5,2 detik lalu kembali ke Cerdas. Pilihan disimpan per perangkat. Minimal dan Gerakan terbatas mematikan sorotan otomatis.

## Animasi

Tempo Santai menggunakan lemparan 1,65 detik dan gerak 0,32 detik per petak. Tujuh langkah tanpa gaji dijadwalkan 5,94 detik termasuk jeda baca. Perangkat yang terlambat dapat mempercepat presentasi. Adegan bersamaan diurutkan menurut prioritas dan durasi. Sorotan kemenangan berlangsung 8,2 detik dalam mode Penuh. Sepuluh karakter modern memiliki gerak santai khas saat menunggu. Kualitas rendah membatasi detail pion jauh.

## Audio

Ketuk layar untuk memulai suara. Atur volume utama serta musik, lingkungan, efek dan notifikasi. Dua berkas lokal score1252.mp3 dan fx1252.mp3 berisi potongan musik instrumental dan suasana orisinal. Tujuh tema 12 detik diulang sesuai fase dengan transisi volume. Musik bangkit V12.4 tetap dipakai. Jika suara tidak dimuat, periksa kedua berkas di assets dan izin audio browser. Waktu pertandingan tetap berjalan.

## Pengujian V12.5.2

Jalankan node tools/test-motion1252.mjs, node tools/test-v124.mjs, node tools/test-v6.mjs, node tools/test-network125.mjs dan node tools/test-clean1251.mjs dengan Node.js 24. Simulasi tidak mengukur FPS, pengalaman kamera, atau sinkronisasi lewat jaringan fisik. Uji putaran bergaji pada dua perangkat dengan mode kamera berbeda, pergantian tab, suara bisu, kontrol bebas, dan pengurangan gerakan sistem.

## Panel permainan

Menu membuka kisi aksi kontekstual. Di layar kecil, pilih Pemain untuk melihat daftar kursi dan jaringan. Pilih Aset untuk memeriksa sewa, harga pasar, status gadai dan membuka petak. Misi & kartu aktif memuat misi rahasia serta kartu yang sedang bekerja. Siasat membuka kartu di tangan. Tekan indikator efek untuk melihat daftar lengkap, profesi dan kondisi pasar.

Saat fokus di papan, tekan Tab untuk menu, B untuk beli, G untuk bangun, T untuk dagang, K untuk Siasat dan Spasi untuk aksi utama. Tutup panel properti atau lembar tindakan sebelum memakai pintasan aksi. Tab tetap berfungsi normal dalam formulir dan dialog.

Warna hijau menandai keuntungan, merah kerugian, biru perlindungan, ungu efek khusus dan kuning efek yang segera berakhir. Tanda dan teks melengkapi warna. Durasi dalam giliran meja berkurang setiap kali giliran berpindah.

## Konfirmasi

Pratinjau menampilkan saldo sebelum dan sesudah transaksi. Kas tersisa hingga 10% modal awal ditandai kritis, hingga 25% berisiko. Pinjaman besar, penjualan tingkat, gadai, tawaran timpang dan duel ekstrem juga memicu peringatan. Estimasi balik modal mengabaikan perubahan harga, biaya perawatan, perjanjian dan hasil duel. Saat lelang, lihat sisa kas pada setiap tombol tawar. Tawaran langsung terkirim saat ditekan.

Waktu tetap berjalan dalam dialog. Jika nilai transaksi atau fase berubah, periksa ulang sebelum mengirim. Hasil akhir mengikuti validasi host.

## Pengujian V12.5.1

Jalankan node tools/test-clean1251.mjs dan node tools/test-v6.mjs di Node.js 24. Untuk pengujian visual, periksa layar portrait dan landscape, termasuk saat keyboard ponsel terbuka dan saat dua pemain bernegosiasi.

## Waktu bermain dan koneksi

- Host memakai RTT dan variasi latensi untuk mengatur jeda presentasi bersama 450–1.250 ms. Fase lempar dan aksi menunggu konfirmasi tampilan pemain aktif maksimal 2,1 detik tambahan. Jika konfirmasi tidak tiba, jam tetap berjalan. Timer khusus duel, pesta, kartu dan lelang memakai tenggat masing-masing.
- Tampilan lama diringkas saat fase berganti. Transfer dan pembangunan pada fase bergiliran tidak perlu selesai sebelum HUD dapat dipakai. Jeda menunjukkan fase belum dibuka. Lima detik terakhir memicu peringatan.
- Host mengonfirmasi penerimaan aksi dan menolak nomor urut berulang. Konfirmasi penerimaan tidak menjamin transaksi sah. Hasil akhir mengikuti aturan host. Chat dibatasi satu per 650 ms, tawaran dagang dan undangan pesta masing-masing satu per 4 detik.
- Centang Selesai otomatis di Pengaturan untuk mengakhiri fase aksi setelah 12 detik diam jika tidak ada tanah kosong untuk diputuskan. Ketuk layar atau tekan tombol sebelum waktu habis untuk menunda. Pilihan ini mati secara bawaan. Tenggat host tetap berlaku.
- Dua giliran terlewat memicu AFK. Fase lempar dan aksi berikutnya memakai timer enam detik. Otomatisasi hanya melempar dadu dan mengakhiri giliran. Tombol Saya kembali memulihkan kendali. Keputusan khusus tetap mengikuti aturan yang sudah ada.

## Jika koneksi terganggu

Biarkan tab pemain terbuka. Setelah lima percobaan otomatis, tersedia tombol coba lagi. Identitas kursi menggunakan sesi tab dan kode ruang. Pemain aktif mendapat tambahan maksimal 12 detik sekali per jam giliran bila hampir kehabisan waktu. Kursi lobi ditahan 15 detik. Saat bermain, pemain yang masih terputus dapat dilewati. Bergabung kembali mengambil kondisi terkini termasuk keputusan yang belum kedaluwarsa. Timer tidak berhenti selama gangguan. Jangan tutup tab host. Penyimpanan permanen dan migrasi host belum tersedia.

## Verifikasi

Gunakan Node.js 24 untuk menjalankan node tools/test-v6.mjs, node tools/test-v124.mjs dan node tools/test-network125.mjs. Uji koneksi memakai transport simulasi. Untuk uji lapangan, mainkan dua hingga delapan perangkat, putuskan jaringan klien saat membeli dan saat duel, lalu periksa saldo, kartu privat, timer dan identitas kursi. Bandingkan waktu tombol aktif pada host dan klien dengan jaringan stabil dan latensi tinggi.

## Karakter dan adegan

Pilih salah satu dari 10 warga baru atau 8 pion budaya di lobi. Uji 10 pose lewat pilihan di samping nama karakter. Warna dan karakter disimpan di perangkat. Karakter tidak memengaruhi profesi, penghasilan, peluang, atau kemampuan.

Di Pengaturan, pilih sinematik Penuh untuk sorotan kamera atau Singkat untuk adegan ringkas. Minimal menyembunyikan kartu adegan dan partikel serta melewati animasi koin dan pembangunan. Gerakan terbatas juga menghentikan gerak idle dan mempersingkat transisi berbasis tween. Pengurangan gerak dari sistem operasi selalu didahulukan. Kamera bebas tetap bisa digeser sendiri.

Pembelian mulai Rp275.000, landmark, duel, transaksi, pengkhianatan, Chaos, kebangkrutan, kebangkitan dan kemenangan memicu adegan. Karakter bereaksi saat membayar atau menerima uang, tertawa saat menerima sewa dan kesal saat disabotase. Pose lesu saat kas tinggal seperempat modal memakai data yang terlihat di perangkat masing-masing. Lampu gedung kota meredup bersama ketika pemain gugur. Musik kebangkitan lokal assets/bangkit.mp3 mengikuti volume game.

## Pemeriksaan

Jalankan node tools/test-v6.mjs dan node tools/test-v124.mjs dengan Node.js 24. Uji kedua memakai simulasi objek 3D. Untuk memeriksa hasil visual, buka lobi di browser WebGL, coba semua pose, undang perangkat kedua, lalu bandingkan mode Penuh dan Minimal saat duel dan jual beli. Pastikan nama dan warna sesuai di kedua perangkat.

## Pengaturan host

Pilih paket dahulu, kemudian atur Bantuan krisis, Second Chance, Warga Kota dan batas akhir kesempatan. Chaos, Custom, Nongkrong Santai, Pertemanan Diuji, Indonesia Tidak Baik-Baik Saja serta Family Friendly mengaktifkan ketiga fitur secara bawaan. Classic, Hardcore dan Kapitalisme Brutal mematikan bantuan dan kesempatan kedua. Warga Kota aktif secara bawaan.

## Mempertahankan aset

Ketika kekayaan bersih paling banyak 25% modal awal atau kas negatif, buka Bank → Bantuan krisis. Satu pilihan per laga sebelum memakai kesempatan kedua. Waktu penyelamatan tetap berjalan. Bantuan yang tidak menutup defisit perlu dilanjutkan dengan transaksi lain.

- Restrukturisasi kredit aktif menambah kas dan utang Rp100.000 serta menunda jatuh tempo satu lintasan.
- Misi bertahan memberi Rp80.000 di muka dan Rp120.000 lagi jika dua putaran meja dilewati tanpa kredit baru atau kembali mengalami krisis kas.
- Voucher diskon 50% berlaku untuk satu pembangunan berbayar.
- Perisai mengurangi sewa berikutnya hingga Rp150.000 dalam dua putaran meja.
- Duel Suit Jawa melawan Jawara memberi Rp200.000 bila menang, Rp80.000 bila seri dan nol bila kalah.

## Kembali sekali per laga

Dalam layar kas negatif, buka Second Chance dan konfirmasi pilihan. Pemain kembali ke Mulai. Lahan, bangunan, kartu, utang, investasi dan perjanjian lama dilepas. Identitas, statistik dan reputasi tetap dipertahankan. Periksa detail tersisa melalui Efek.

| Jalur | Modal | Konsekuensi |
|---|---:|---|
| Mulai dari Nol | Rp500.000 | Satu Satpam |
| Investor Misterius | Rp800.000 | 40% gaji dan sewa bersih sampai Rp350.000. Sisa kewajiban mengurangi kekayaan bersih |
| Bantuan Pemerintah | Rp650.000 | Tidak boleh membangun selama dua putaran meja |
| Pengusaha Warung | Rp350.000 | Tambahan Rp100.000 per putaran meja selama empat putaran |

Jika batas penyelamatan terlewati dan kas masih negatif, jalur Mulai dari Nol berlaku otomatis bila memenuhi syarat. Tombol Nyatakan bangkrut melepas kesempatan tersebut. Setelah dipakai atau memasuki tiga ronde terakhir secara bawaan, kegagalan menyelamatkan kas mengakibatkan eliminasi. Host dapat mengganti batas menjadi 2–5 ronde. Laga tanpa batas hanya menerapkan batas satu kali.

## Warga Kota

Setelah eliminasi, buka Warga pada bilah giliran. Pilih satu prediksi juara dalam dua putaran meja, beri satu suara favorit, dan ikuti tantangan hiburan sekali tiap ronde. Reaksi sosial tetap tersedia. Saat Pesta aktif, warga dapat mengikuti Siapa Paling Mungkin dan Festival 17 Agustus. Partisipasi festival memberi warga 25 poin hiburan, tanpa mengambil bagian hadiah uang. Poin, gelar, dan suara favorit tidak memengaruhi peringkat ekonomi. Hasil prediksi dan gelar warga muncul pada akhir laga. Host memproses pilihan pribadi. Gunakan broker publik hanya bersama pemain yang dipercaya.

Jalankan `node tools/test-v6.mjs` di proyek lengkap untuk menguji aturan.

## Pesta dan Duel V3

Host mengatur frekuensi Pesta (mati, 2, 3, 4 atau 5 ronde), Duel undangan, dan Taruhan lahan di lobi. Paket Pertemanan Diuji memakai interval tiga ronde dan mengaktifkan semua jenis duel. Pilih paket dahulu sebelum menyesuaikan aturan. Classic mematikan pesta berkala dan taruhan lahan secara bawaan.

- Tekan **Pesta** saat giliranmu sebelum lempar dadu. Satu undangan tersedia untuk seluruh meja per ronde. Undangan memberi 15 detik untuk menyetujui atau menolak. Setelah semua setuju, pemain mendapat hitung mundur dan 20 detik bermain. Giliran berlanjut dengan sisa waktu sebelumnya. Seri, respons tidak lengkap, penolakan atau terputus sebelum hasil tidak memindahkan taruhan.
- Persahabatan tanpa taruhan. Adu Modal memakai Rp25.000, Rp50.000 atau Rp100.000 uang permainan. Duel Properti memberikan lahan pihak yang kalah kepada pemenang. Kedua pihak harus memiliki lebih dari satu properti. Pilih lahan kosong yang bebas gadai, kunci transaksi, dan komitmen bagi hasil yang terkait. Perhatikan selisih harga lahan saat menerima.
- Balas Dendam tersedia setelah kalah duel perorangan dan memberi pemenang Rp75.000 dari bank. Hadiah Misteri memberi Rp25.000–Rp100.000. Tim 2 lawan 2 memakai jumlah skor dua pemain, dengan bonus sinkronisasi khusus Bakiak dan Rp40.000 untuk tiap pemenang. Duel Sewa tetap muncul saat mendarat di properti lawan.
- Gunakan Latihan Alun-Alun untuk mencoba 14 permainan. Enam tambahan mencakup Makan Kerupuk, Panjat Pinang, Bakiak, Egrang, Gasing, dan Tebak Harga Warung. Harga bersifat fiktif. Suit Indonesia memakai nama Suit Jawa. Dalam Tarik Tambang, gunakan enam stamina untuk tarikan biasa atau kuat. Istirahat melewatkan satu kesempatan.
- Waktu respons tidak dihitung sebagai skor. Perangkat mengirim hasil input, kemudian host menghitung skor. Pengaturan Acak, Draft dan Bebas berlaku pada Duel Sewa. Pengirim undangan memilih permainan yang dilihat semua peserta sebelum menerima.

## Acara bersama

Semua pemain aktif diundang saat interval ronde tercapai. Acara menunggu pemilu, pengumuman Chaos dan respons sabotase. Hasil muncul otomatis setelah semua menjawab atau waktu berakhir. Penonton dapat mengikuti hasil.

- Pemilu Dadakan memberi Wali Kota Sehari Rp60.000. Siapa Paling Mungkin memberi gelar kosmetik dua ronde. Keduanya melarang memilih diri sendiri dan mengundi hasil seri.
- Lelang Misterius menutup nominal dari pemain lain. Pemenang membayar tawaran tertinggi hingga Rp150.000 dan menerima isi kotak Rp20.000–Rp200.000.
- Festival 17 Agustus membagi hadiah Rp120.000 di antara skor tertinggi, minimal dua peserta menyelesaikan permainan.
- Arisan Nasional bersifat sukarela. Setoran di muka Rp25.000 kali jumlah peserta aktual. Syarat masuk memakai jumlah maksimal peserta. Setiap ronde satu peserta menurut urutan undian menerima kembali setorannya dan kupon sewa hingga Rp60.000 yang tidak menumpuk. Dana terkunci tetap masuk kekayaan bersih dan dikembalikan bila pertandingan berakhir lebih awal.

Host mengetahui pilihan pemain. Broker MQTT publik dan host harus dipercaya. Gunakan bersama teman. Jalankan `node tools/test-v6.mjs` di proyek lengkap untuk simulasi.

## Bermain bersama teman

Pilih **Pertemanan Diuji**, **Chaos** atau **Indonesia Tidak Baik-Baik Saja** untuk mengaktifkan kelima opsi. Host bisa mengatur Aliansi, Pengkhianatan, Sabotase, Anonim dan Buronan secara terpisah setelah memilih paket. Anonim membutuhkan Sabotase dan Pengkhianatan membutuhkan Aliansi. Classic tetap tanpa fitur Relasi secara bawaan.

Tekan **Relasi** di dekat indikator giliran. Buka Kota untuk memeriksa reputasi, perjanjian, buronan dan riwayat. Catatan pribadi memuat hasil Intel dan bagi hasil.

### Aliansi

Kirim satu tawaran per ronde saat giliranmu. Penerima dapat menyetujui atau menolak hingga satu putaran meja tanpa menghentikan waktu. Saat diterima, host memeriksa kembali uang, kepemilikan dan biaya pembangunan. Satu pemain hanya boleh punya satu aliansi aktif. Kontrak dagang lama tetap terpisah.

- Pakta Damai memberi 10 poin reputasi bila dituntaskan. Bebas Sewa berlaku sekali per pihak. Perlindungan dapat mencegah satu sabotase per pihak jika tidak menggunakan kartu.
- Kongsi Bisnis memberi mitra 25% hasil sewa bersih lahan tertentu. Investasi Bersama membagi biaya pembangunan satu tingkat dan memberi 50% sewa bersih kepada mitra. Pengusul tetap memiliki aset. Bagi hasil hanya berlaku selama dua putaran aliansi dan selama properti masih dimiliki pengusul.
- Pinjaman Pribadi memindahkan Rp100.000 dari pengusul dengan kewajiban Rp110.000. Saat jatuh tempo, keluar, atau laga berakhir, sisa kas dipakai maksimal senilai tagihan. Kekurangan merugikan pemberi pinjaman dan menurunkan reputasi peminjam. Pinjaman tidak bisa diputus lewat pengkhianatan.
- Pengkhianatan harus dikonfirmasi saat giliran sendiri. Reputasi turun 20, Chaos bertambah 15 poin dasar bila aktif, mitra mendapat kartu pantul dan kejadian tercatat di Kabar Kota serta ringkasan akhir. Misi Musuh Dalam Selimut juga mengenali pasangan aliansi.
- Reputasi awal 50 dari 100. Bunga pinjaman bank berkurang dua poin persentase mulai 80, dan bertambah dua poin di bawah 20.

### Sabotase dan pertahanan

Setiap pemain mulai dengan tiga kartu serang dan dua kartu respons. Satu kartu setiap jenis diisi ulang per ronde jika ada ruang. Sebelum menyerang, boleh menukar satu set kartu serang sekali per ronde. Serangan dibatasi satu per pengirim dan dua per target per ronde. Ronde terakhir tidak menerima serangan baru.

Pilih target dan kartu melalui Relasi → Sabotase. Tujuh jenis mendukung Anonim. Penyerang tetap diketahui host. Pemain lain tidak menerima kolom identitas pelaku dalam tampilan kasus anonim. Penalti reputasi pelaku anonim dihitung saat terungkap atau pada akhir pertandingan. Pemain masih dapat menebak pelaku, terutama dalam laga berdua. Broker MQTT publik dan host harus dipercaya. Gunakan ruang bersama teman.

Serangan diproses bersama pada ronde berikutnya setelah pemilu dan pengumuman Chaos. Waktu giliran dijeda selama jendela respons delapan detik. Pilih tindakan untuk tiap serangan. Atur respons otomatis dari halaman Bertahan sebelum serangan tiba. Jika tidak ada kartu yang cocok, serangan diteruskan kecuali ada perlindungan aliansi. CCTV juga dapat digunakan setelah kejadian lewat halaman Bertahan. Serangan uang langsung dibatasi 10% kekayaan dan menyisakan sedikitnya Rp1.000 bila kas mencukupi.

### Buronan Nasional

Mulai ronde ketiga, pemilik tiga kawasan lengkap, peraih lima kemenangan duel beruntun, atau pemain yang melampaui ambang kekayaan dapat menjadi buronan selama dua ronde. Ambang empat pemain ke atas 35% kekayaan gabungan. Untuk dua atau tiga pemain gunakan porsi rata-rata ditambah delapan poin persentase agar posisi awal seimbang tidak langsung memicu hadiah. Kalahkan buronan dalam duel untuk Rp150.000. Buronan yang bertahan menerima Rp60.000. Setelah pembayaran, ada jeda dua ronde sebelum buronan berikutnya.

## Memulai laga

Host memilih Paket di ruang tunggu. Classic mempertahankan aturan awal dan misi acak V11.5. Express memakai 10 ronde, Hardcore memperketat ekonomi dan Chaos mengaktifkan meter serta pilihan misi. Custom menyediakan aturan manual. Pilihan Bahasa mengatur humor secara terpisah. Host dapat mengatur jumlah ronde, modal, sewa, pajak petak, waktu per fase lempar dan aksi, laju Chaos, serta misi. Tempo animasi tetap dapat diganti lewat tombol Tempo.

Enam paket tambahan mengatur kombinasi aturan yang tersedia. Nongkrong Santai dan Family Friendly menurunkan sewa dan pajak. Mabar Sebelum Tidur memakai 10 ronde dan 15 detik per fase. Pertemanan Diuji meningkatkan sewa dan laju Chaos. Kapitalisme Brutal menurunkan modal dan menaikkan sewa. Indonesia Tidak Baik-Baik Saja menggunakan laju ekstrem.

## Cara membaca kota

- Tekan ⚡ di bilah giliran untuk melihat keadaan, riwayat, misi, dan katalog seluruh 32 kejadian. Tanpa Chaos, gunakan tombol Misi saat opsi dua misi aktif.
- Poin dasar berasal dari pembelian (+2), bangunan (+3), pinjaman (+4), serangan kartu bertarget (+8), duel (+10), melengkapi kawasan dengan pembelian langsung (+12) dan bangkrut (+20). Setiap pergantian ronde, kota mendapat 22 dikurangi 1,5 kali jumlah pemain aktif. Seluruh kenaikan memakai pengali laju.
- Setelah meter penuh, event menunggu awal ronde berikutnya yang tersedia. Pemilu selesai lebih dahulu. Jeda baca sekitar 6,5 detik mendahului waktu aksi. Setelah satu event ada satu ronde tenang. Event yang sama tidak muncul berturut-turut. Jarak dua Legendary minimal lima ronde.
- Potongan uang langsung dibatasi 15% kekayaan bersih dengan sisa kas sedikitnya Rp1.000. Batas ini tidak berlaku untuk transaksi sukarela, utang atau sewa. Kudeta hanya dapat menukar lahan bernilai sama yang belum dibangun, tidak digadaikan dan bukan lahan terakhir. Modifier berlaku satu ronde kecuali koreksi Bubble pada ronde berikutnya. Takdir Terbalik mengubah lintasan dadu, perpindahan khusus kartu tetap mengikuti kartu.
- Pasar Gelap menerima satu tawaran per pemain lewat ⚡ dalam ribuan rupiah. Tertinggi yang mampu membayar saat penutupan menang. Seri diundi. Host memproses semua nominal. Tampilan pemain lain dan penonton tidak menerima nominal lawan melalui snapshot. Broker MQTT publik dan host tetap harus dipercaya. Gunakan ruangan bersama teman.
- Pilih satu dari dua misi berbeda sebelum melempar dadu. Misi pertama otomatis diambil jika dilewati. Satu pergantian manual per laga. Sepuluh misi baru memberi tambahan Satpam yang tidak menumpuk. Musuh Dalam Selimut memakai riwayat perdagangan. Hadiah uang, kupon dan perlindungan yang sudah diterima mengikuti aturan inventaris.

## Pengujian

Jalankan `node tools/test-v6.mjs` dengan Node.js 24 di proyek lengkap. Untuk uji jaringan, buat ruangan di dua perangkat dengan versi sama. Periksa bahwa masing-masing hanya melihat misi dan tawarannya sendiri, lalu periksa waktu pergantian ronde saat pemilu dan event Chaos berdekatan.

## Tongkrongan Update

*Simulasi Kaya Raya dengan Risiko Kehilangan Teman*

Host memilih Formal, Santai, Tongkrongan atau Chaos di lobi. Humor dan narasi tidak mengubah harga, peluang dadu maupun aturan kartu.

Buka **Nongkrong** untuk mengirim emoji dan pesan cepat, menanggapi Kabar Kota atau melihat hubungan antarpemain. Host membatasi reaksi menjadi satu tiap 2,4 detik. Kabar Kota menyimpan 32 kabar terbaru dalam sesi. Bisukan pemain secara lokal jika perlu.

Setelah laga, buka Peringkat untuk mengunduh kartu PNG 9:16, 1:1 atau 16:9. Periksa nama dan statistik sebelum membagikannya sendiri.

## Living Indonesian City

- Glosarium dapat dibuka melalui Pengaturan sejak lobi, tombol Glosarium saat bermain, tombol kartu di rincian lahan, atau ketukan pada permukaan petak provinsi. Geser untuk mengatur kamera bebas. Pencarian mencakup provinsi, wilayah, lokasi dan budaya. Tautan bacaan membuka situs eksternal. Semua profil tetap tersedia tanpa permintaan data tambahan.
- Angka kartu berasal dari aturan permainan. Tabel dasar belum memperhitungkan peristiwa, kepemilikan dan diskon. Bagian atas kartu saat bermain mengikuti harga pasar, posisi pemain dan status lahan. Sektor adalah klasifikasi fiktif. Contoh budaya tidak menyatakan kekhasan eksklusif suatu provinsi.
- Waktu keputusan terus berjalan saat membaca. Pergantian fase atau giliran menutup glosarium. Saat duel dan keputusan khusus berlangsung, selesaikan dahulu interaksi itu.
- Jelajahi papan → Pengaturan → Papan kosong untuk mencoba lima tahap properti tanpa membuat ruang. Contoh visual tidak mengubah ekonomi dan dibersihkan saat kembali ke lobi. Landmark adalah interpretasi miniatur berdasarkan kawasan, dengan beberapa model dipakai bersama.
- Keramaian mengikuti pasar, mudik, krisis dan pariwisata. Lampion festival, spanduk pemilu, cahaya senja dan refleksi lingkungan pada aspal basah hanya mengubah tampilan. Tidak ada perubahan mekanik ekonomi V10.
- Pengaturan grafis adaptif aktif secara bawaan. Setelah dua interval lambat sekitar 3,5 detik per interval, kualitas turun satu tingkat. Jika Hemat masih berat, skala render menjadi 78%. Kualitas dapat kembali naik setelah lima interval lancar, sebatas preset pilihan pemain. Tidak ada penilaian performa selama lobi. Nonaktifkan Adaptif bila menginginkan kualitas tetap.
- Enam tekstur warna dan normal 1024 piksel di assets/ mengganti versi 512 piksel menggunakan sumber asli Wood Table 001, Asphalt 01 dan Clay Plaster yang tercantum di ASSETS.md. Pada perangkat penunjuk kasar, gambar diperkecil ke 512 setelah diunduh. Model, material dan data posisi dipakai bersama antarobjek.
- Uji dengan node tools/test-v6.mjs. Pengujian kartu memakai DOM dan sinar pilihan simulasi. Untuk verifikasi visual, bandingkan semua tingkat di tur, coba ketukan serta geseran, kemudian periksa perubahan lampu dan preset pada perangkat target.

## The Definitive Gameplay Update

- Host memilih Kilat (12 ronde), Reguler (20, bawaan), Maraton (35), Klasik (hingga tersisa satu pemain) atau Kustom (5–100). Ubah profesi sebelum mulai, termasuk bila host mewajibkan profesi unik. Pemain tanpa profesi tidak dibatasi.
- Kekayaan bersih saat batas ronde menentukan peringkat pemain aktif. Tanah dinilai dari rata-rata sampai tiga ronde terakhir, ditambah nilai bangunan sesuai biaya dasar per tingkat, kas dan modal investasi bersama/pribadi yang belum cair. Kurangi tagihan tebus gadai, pinjaman berikut bunga dan utang. Kas menentukan seri pertama, sisanya menang bersama. Pemain gugur selalu berada di bawah pemain aktif. Peringkat memuat grafik sampai 100 titik, penghargaan, laporan sewa, pajak, transaksi dan ringkasan pasar.
- Beli mengambil lahan. Lewati langsung mengakhiri giliran tanpa menawarkan tanah. Lelang menawarkan tanah kepada meja termasuk pemain aktif. Lahan lelang menunggu satu putaran meja sebelum gadai. Lahan yang ditukar dalam paket mempertahankan basis perolehan sebelumnya karena nilai per bidang tidak ditentukan.
- Dadu otomatis setelah 30 detik. Fase tindakan otomatis berakhir setelah 25 detik dan lahan kosong dilewati. Mengirim chat tidak menambah waktu. Interaksi khusus seperti pemilu, duel, kartu dan negosiasi menggunakan timer sendiri. Saat kembali ke fase biasa pemain mendapat waktu keputusan baru. Draf dagang lokal dapat disiapkan melalui Riwayat saat menunggu.
- Tekan Efek untuk melihat kartu aktif, promosi, blokir, kewajiban dan kemampuan profesi. Kemampuan dapat dipakai sekali setiap lima ronde. Pengusaha dan Kontraktor memperoleh diskon ekstra 25% untuk pembangunan berikut. Investor mengunci Rp100.000 dua ronde dengan hasil Rp75.000, Rp115.000 atau Rp150.000. Bankir menunda kredit sekali per akad. Pengacara memperoleh Satpam. Pedagang memperoleh diskon tambahan 10% untuk satu pembelian langsung. Politikus menerima Rp40.000. Influencer mempromosikan properti yang memenuhi syarat dengan sewa tertinggi.
- Audio prosedural berupa suasana angin, kicau, dadu, koin dan isyarat giliran. Klik atau tekan tombol untuk mengaktifkan audio sesuai kebijakan browser. Atur volume atau bisukan dari Pengaturan. Tidak ada unduhan audio tambahan.
- Sinkronisasi menggunakan ping berkala 7 detik, estimasi beda jam, target tampil 450 ms setelah pengiriman dan cadangan kirim jawaban 550 ms. Tempo animasi lempar dan perpindahan pion mengikuti host. Host tetap memproses aturan lebih dahulu. Jaringan asimetris, latensi tinggi, tab latar belakang atau perangkat lambat masih bisa mengurangi waktu efektif. Angka jaringan di Pengaturan merupakan estimasi perjalanan bolak-balik. Gunakan satu versi di seluruh perangkat dan mulai ruang baru.

## Pasar Nusantara

Gunakan HTTPS atau localhost agar Web Crypto tersedia. Profesi dipilih di lobi, terpisah dari karakter. Sebelum mulai host bisa menonaktifkan bonus untuk semua pemain. Pilihan profesi tersimpan di perangkat. Tekan indikator pasar untuk melihat dampak peristiwa, bunga pinjaman baru, harga 38 tanah, perolehan suara, dan 12 catatan terakhir.

- Papan memakai harga pasar umum. Panah menunjukkan perbedaan terhadap dasar. Diskon pribadi terlihat saat membeli. Klik lahan untuk rincian, grafik dan estimasi likuidasi. Sewa pada laporan dihitung sebelum kupon, promosi, duel dan perjanjian. Pokok kredit lama dan bunga saat akad tidak berubah mengikuti pasar.
- Setiap ronde mulai ronde 2, kunjungan dan aktivitas properti memengaruhi permintaan per sektor. Pembelian, pembangunan, lelang dan pertukaran memberi tambahan permintaan. Indeks sektor 75–135 memengaruhi sewa dan harga beli. Stabilitas 30–100 dipengaruhi kejutan nasional dan pemain dengan kas di bawah Rp150.000. Stabilitas rendah memperbesar fluktuasi dan bunga baru. Indeks harga 90–125 dipengaruhi tekanan permintaan dan peristiwa. Inflasi adalah perubahan indeks per ronde dalam poin. Angka ini khusus simulasi permainan.
- Satu dari enam peristiwa lokal memengaruhi satu provinsi selama satu ronde, dipilih dari aktivitas sebelumnya jika ada. Enam variasi regional berlaku selama dua ronde. Lingkaran kecil berdenyut menandai lokal, lingkaran besar menandai regional. Jingga berarti sewa menurun. Ada 32 peristiwa nasional termasuk 15 baru. Satu muncul setiap empat ronde mulai ronde 5. Efek tunai berlaku sekali. Perubahan tarif berlangsung sampai peristiwa berikutnya.
- Pengusaha hemat 10% saat membangun tingkat 1–2. Investor menerima bonus 10% modal saat investasi bersama cair. Bankir mendapat bunga 5 poin lebih rendah. Pengacara menghemat 25% ganti rugi pertama per ronde yang tidak ditanggung asuransi. Pedagang hemat 7% beli langsung. Kontraktor hemat 15% tingkat 3–4. Politikus mendapat honor Rp40.000 jika memilih kebijakan. Influencer mendapat bonus sewa Wisata 15%.
- Pemilu pertama ronde 4 dan selanjutnya setiap lima ronde. Semua pemain aktif memilih bersamaan dalam 35 detik, satu suara per pemain. Abstain atau waktu habis tidak menambah suara kebijakan. Jika semua abstain, kebijakan netral. Seri diundi di antara peraih suara tertinggi. Efek kebijakan berlaku hingga pemilu berikutnya, kecuali transfer Ekonomi Kerakyatan yang terjadi sekali. Kartu Serangan Fajar tetap khusus sengketa lahan.
- Perangkat host menghitung suara. Suara tamu dikirim dalam bentuk terenkripsi ke host, yang membagikan jumlah suara masuk dan rekap akhir. Host tetap dipercaya. Sistem ini untuk permainan santai dan tidak menjamin anonimitas terhadap pengelola host atau autentikasi identitas pihak yang menguasai broker.

## Duel dan Alun-Alun Nusantara

Dari lobi buka Pengaturan → Latihan mini-game untuk bermain melawan Jawara. Tidak perlu membuat ruang. Ada Suit Indonesia, Adu Dadu, Adu Kelereng, Tebak Gelas, Tepuk Nyamuk, Balap Karung, Tarik Tambang dan Congklak Kilat. Permainan ini merupakan adaptasi singkat. Gunakan sentuhan atau mouse.

Penantang dapat membayar langsung atau memilih taruhan. Dalam Draft, penantang lalu pemilik mencoret satu dari tiga permainan. Acak menentukan permainan otomatis. Bebas memberi penantang pilihan. Setelah siap ada hitung mundur bersama. Ringan membayar 50%, 100% atau 150% dari sewa saat menang, seri atau kalah. Standar membayar 0%, 100% atau 175%. Ekstrem membayar 0%, 100% atau 200%. Penantang yang menang ekstrem mendapat bonus dari bank sebesar 25% sewa hingga Rp100.000. Ekstrem memerlukan persetujuan pemilik dan hanya sekali per penantang. Jika pemilik menolak atau tidak siap tepat waktu, sewa normal berlaku. Setelah mulai, satu pemain yang tidak menjawab kalah. Jika keduanya tidak menjawab hasilnya seri. Waktu gerakan diukur pada perangkat pemain, lalu host menghitung skor dari input. Untuk permainan kasual antar teman, tanpa jaminan antikecurangan.

Petak ke-26 dari Mulai menjadi Alun-Alun Nusantara. Pilih satu dari tujuh kegiatan dalam 35 detik atau lewati. Pasar malam menawarkan lapak dengan risiko berbeda. Festival budaya memberi hadiah sesuai pilihan penonton acak. Undian gratis memakai tiga nomor. Bazar menjual satu Siasat bila ada ruang. Lelang tanah bank menutup giliran dan tersedia selama ada lahan kosong. Pameran investasi membutuhkan Rp100.000 dan cair saat melewati Mulai dengan hasil total Rp60.000, Rp120.000 atau Rp170.000. Melawan Jawara memberi Rp120.000, Rp60.000 atau Rp25.000 untuk menang, seri atau kalah, tanpa hadiah jika tidak menjawab. Pertandingan Jawara tidak dihitung untuk misi duel sewa.

## Kartu dan perdagangan

- 60 Nasib dan 60 Siasat. Setiap undian memilih tingkat Common 55%, Rare 30%, Epic 12% atau Legendary 3%, lalu memilih acak dari tingkat tersebut. Lima undian terakhir tiap dek dihindari. Jika habis dalam satu tingkat, pilih yang terlama dari tingkat tersebut.
- Simpan sampai tiga Siasat. Satu kartu simpan bisa dimainkan tiap giliran. Tukar Jalur hanya sesudah melempar. Efek perlindungan harus diaktifkan sebelum serangan. Satpam didahulukan sebelum Putar Balik.
- Dagang menerima satu penawaran awal setiap giliran. Uang dimasukkan dalam ribuan rupiah. Aset termasuk bangunan ikut berpindah, tanah gadai dikecualikan. Satu kartu dapat disertakan tiap pihak. Untuk meminta kartu, tawar balik setelah pemilik menyertakannya. Kartu yang ditawarkan diketahui meja.
- Penawar dapat menarik tawaran. Penerima langsung dapat menolak atau merevisi hingga tiga revisi total. Waktu 30 detik per revisi. Tawaran terbuka dimenangkan penerima valid pertama, atau berubah menjadi tawaran langsung saat ditawar balik.
- Bebas sewa berlaku sekali di tanah pemberi. Bagi hasil memberi 25% dari sewa berbayar berikut yang diterima pemberi. Janji kedaluwarsa setelah empat ronde. Jika ada beberapa janji sejenis, yang tertua diselesaikan dulu.
- Investasi berdua mengunci 100 atau 200 per pemain selama dua ronde, lalu mengembalikan 75%, 110% atau 150% dengan peluang sama. Modal mitra yang bertahan dikembalikan bila pasangannya gugur. Panel riwayat menampilkan perjanjian aktif dan 16 catatan terakhir.
- Jalankan `node tools/test-v6.mjs` dengan Node 24 untuk regresi aturan V6 dan pengujian V7 hingga V11.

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
2 pemain mendapat Rp2.200.000 dan gaji Rp250.000. Untuk 3–4 pemain Rp1.800.000 dan Rp200.000, 5–6 pemain Rp1.600.000 dan Rp175.000, 7–8 pemain Rp1.400.000 dan Rp150.000.
Bangun usaha
Mulai dengan satu lahan. Tingkat 2 membutuhkan lebih dari separuh kawasan. Tingkat 3 membutuhkan satu kawasan penuh. Landmark membutuhkan seluruh lahan kawasan minimal tingkat 2. Lahan gadai tidak dihitung.
Perawatan tiap melewati Mulai sebesar 1%, 2%, 3% atau 5% harga dasar per properti sesuai tingkat. Biaya per tingkat adalah 40%, 50%, 65% dan 85% harga dasar. Sewa dasar 10%, naik menjadi 20%, 36%, 60% dan 90%. Lahan kosong satu set penuh mendapat bonus sewa 60%. Sewa sebelum duel maksimal Rp600.000.
Bonus sektor
Pangan menambah Rp10.000 per lahan saat gajian. Industri memangkas biaya bangun 10%. Tambang memberi bonus sewa 10% mulai tingkat 2. Wisata memberi bonus sewa 10% saat Libur Panjang, Mudik atau MotoGP.
Bank dan lelang
Tekan Bank saat giliranmu. Gadai lahan tanpa bangunan untuk mencairkan 55% dari nilai terendah antara harga perolehan dan pasar. Tunggu satu putaran meja setelah lelang. Sewa berhenti sampai ditebus. Penebusan gadai dikenai biaya tambahan 15%. Bunga kredit baru mengikuti pasar dan dikunci saat akad. Pinjaman jatuh tempo saat dua kali lagi melewati Mulai.
Lewati menutup giliran tanpa menawarkan tanah. Lelang 12 detik mulai 55% pasar. Saat kas negatif, tersedia 60 detik untuk pulih. Lelang penyelamatan membutuhkan sisa waktu lebih dari 25 detik. Jika kas masih negatif saat waktu habis, pemain gugur.
Pajak
Penghasilan 8% kas, properti 3% nilai aset setelah gadai, kendaraan Rp75.000. Pajak progresif berlaku atas kekayaan bersih di atas Rp1 juta sebesar 5% dan di atas Rp3 juta sebesar 10% per lapisan.

Pemain aktif terakhir menang lebih awal. Uji aturan dengan Node 24 melalui `node tools/test-v6.mjs`.
Tempo Santai, Normal atau Cepat dapat dipilih di Pengaturan dan disimpan per perangkat. Tempo lokal mengatur presentasi pribadi, kecuali lemparan dan perjalanan pion bersama. Waktu keputusan bersama tetap sama untuk semua pemain. Gunakan V11 di semua perangkat.
Host menyediakan 45 detik untuk pilihan kartu atau tawaran duel dengan cadangan waktu perjalanan. Persiapan pemilik 18 detik. Mini-game berlangsung maksimal 20 detik. Hasil duel sekitar 6,5 detik. Pemain yang terputus bisa muat ulang dan gabung dengan kode yang sama.

Sambungan lewat broker publik broker.emqx.io (tanpa jaminan layanan). Harga provinsi dalam ribuan menggunakan indeks internal 180 + (nilai UMP di data game − 2300) / 20, dibulatkan.


## Pratinjau dan kualitas
Untuk source, jalankan `python -m http.server 8000` di direktori ini dan buka http://localhost:8000/ dengan WebGL aktif. Source menggunakan Three.js dan MQTT dari jsDelivr. Paket pembaruan tidak mengubah HTML mandiri lama. Mode Jelajahi papan tidak memerlukan broker.

Gunakan Pengaturan → Grafis untuk berganti Hemat, Seimbang atau Tinggi. Tinggi mengaktifkan pantulan planar kolam dan bloom. Seimbang memakai pencahayaan HDR lingkungan, normal map, bayangan 1536 dan LOD. Grafik Hemat membatasi DPR, pejalan kaki dan vegetasi. Pilihan lama yang tersimpan di browser tetap berlaku.

Lihat ASSETS.md untuk sumber aset. Model rumah dan figur berada di assets/nusantara.glb dan versi ringan di assets/distant.glb. Mesh dihubungkan dengan tekstur oleh collection.js pada waktu pemuatan. Delapan figur menggunakan badan bersama dengan atribut khusus tiap peran di chars.js.
