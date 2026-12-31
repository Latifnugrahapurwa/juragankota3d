# Aset Juragan Kota V4
Model bangunan dan dasar pion dibuat untuk versi ini di Blender. Berkas tools/build_models.py menghasilkan aset bangunan dan figur dari root proyek melalui Blender 4.3. Material memakai nama slot untuk pemetaan tekstur saat runtime.

## Materi eksternal
Aset Poly Haven dilisensikan [CC0](https://polyhaven.com/license). Model tumbuhan dan bangku dikonversi ke GLB, beberapa disederhanakan dan hanya satu varian per spesies dipakai. Tekstur diperkecil dan dikonversi ke WebP. HDR lingkungan 1K digunakan untuk penerangan dan pantulan.

- [Clay Roof Tiles](https://polyhaven.com/a/clay_roof_tiles) — Amal Kumar
- [Grey Roof Tiles](https://polyhaven.com/a/grey_roof_tiles) — Rob Tuytel
- [Wood Table 001](https://polyhaven.com/a/wood_table_001) — Dimitrios Savva, Rico Cilliers
- [Clay Plaster](https://polyhaven.com/a/clay_plaster) — Amal Kumar
- [Fabric Pattern 05](https://polyhaven.com/a/fabric_pattern_05) — Rob Tuytel
- [Asphalt 01](https://polyhaven.com/a/asphalt_01) — Dario Barresi, Charlotte Baglioni
- [Brown Leather](https://polyhaven.com/a/brown_leather) — Rob Tuytel
- [Bark Brown 01](https://polyhaven.com/a/bark_brown_01) — Rob Tuytel
- [Cobblestone Pavement](https://polyhaven.com/a/cobblestone_pavement) — Charlotte Baglioni
- [Island Tree 01](https://polyhaven.com/a/island_tree_01) — Rob Tuytel, Rico Cilliers
- [Fern 02](https://polyhaven.com/a/fern_02) — Rob Tuytel, Rico Cilliers
- [Periwinkle Plant](https://polyhaven.com/a/periwinkle_plant) — Amal Kumar
- [Painted Wooden Bench](https://polyhaven.com/a/painted_wooden_bench) — Kirill Sannikov
- [Leather White](https://polyhaven.com/a/leather_white) — Rob Tuytel
- [Pretoria Gardens](https://polyhaven.com/a/pretoria_gardens) — Dimitrios Savva, Jarod Guest

## V12.5.4 · Koleksi assets/hd

Sumber dari [Poly Haven](https://polyhaven.com/license), CC0. Model diimpor dari glTF, disederhanakan di Blender 4.3 dan diekspor sebagai GLB dengan UV. Tekstur WebP dipasang oleh detail-pack.js saat permainan berjalan.

- [Potted Plant 01](https://polyhaven.com/a/potted_plant_01) — Rico Cilliers. Pot dan dedaunan menggunakan material terpisah dengan mask pada daun.
- [Rock Moss Set 01](https://polyhaven.com/a/rock_moss_set_01) — Kless Gyzen. Dua varian batu.
- [Wooden Crate 01](https://polyhaven.com/a/wooden_crate_01) — James Ray Cock.
- [Wicker Basket 01](https://polyhaven.com/a/wicker_basket_01) — Kuutti Siitonen.
- [Street Lamp 01](https://polyhaven.com/a/street_lamp_01) — Josh Dean. Kaca dan bohlam memakai material emisi di dalam game.
- [Clay Roof Tiles](https://polyhaven.com/a/clay_roof_tiles) — Amal Kumar.
- [Grey Roof Tiles](https://polyhaven.com/a/grey_roof_tiles) — Rob Tuytel.
- [Wood Table 001](https://polyhaven.com/a/wood_table_001) — Dimitrios Savva dan Rico Cilliers.

Sufiks -n menandakan normal map OpenGL. Untuk model, -r memuat roughness di kanal hijau. Lampu juga memakai kanal biru untuk metalness. Warna dasar memakai sRGB, sedangkan peta data dibaca linear.

## V12.5.5 · assets/studio

kota.glb dibuat khusus di Blender 4.3 untuk Juragan Kota. Isinya adalah Monas, candi, tiga kelompok ornamen fasad, dua komponen pion dan enam kendaraan. Karakter dibuat mengikuti koordinat rig Juragan Kota. Geometri kantor dan rumah di luar detail fasad yang disebutkan tetap memakai model sebelumnya.

Sumber material [Poly Haven CC0](https://polyhaven.com/license) dikonversi dari peta 1K menjadi WebP lokal. Berkas warna dan normal berukuran 512 × 512, sedangkan tekstur ARM berukuran 256 × 256. Kanal hijau ARM menyimpan roughness. Warna dasar logam dan kain disesuaikan untuk menerima warna model dan pilihan pemain.

- [Marble 01](https://polyhaven.com/a/marble_01) oleh Rob Tuytel untuk Monas dan candi.
- [Quatrefoil Jacquard Fabric](https://polyhaven.com/a/quatrefoil_jacquard_fabric) oleh colormass dan Rico Cilliers untuk pakaian. Nama file songket merujuk pada penggunaan visual dalam game. Tekstur sumber adalah jacquard.
- [Metal Plate 02](https://polyhaven.com/a/metal_plate_02) oleh Rob Tuytel untuk kendaraan.

## V12.5.6 · assets/focus/close.glb

Geometri wajah diturunkan dari kelompok body pada [MakeHuman HM08 base.obj](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj). Header berkas sumber mencatat pelepasan aset ke CC0 pada September 2020 oleh Data Collection AB, Joel Palmius dan Jonas Hauquier. Hanya bagian kepala dan leher yang digunakan. Mesh dipotong, disesuaikan dengan rig, diberi warna vertex dan disederhanakan di Blender. Kelopak mata dan mulut dianimasikan dalam focus.js.

Model mata, alis, celana dan sepatu dibuat untuk pion. Kendaraan dikembangkan dari model asli Juragan Kota V12.5.5 dengan permukaan bodi dan bagian roda yang dapat dianimasikan. Material memakai kembali tekstur V12.5.5 dan HDR lingkungan dari proyek. Tidak ada tekstur foto wajah atau pemindaian manusia individual.
