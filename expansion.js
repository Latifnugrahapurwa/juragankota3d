// Nilai ekonomi dalam ribuan rupiah. Urutan kartu stabil untuk ID inventaris.
export const rarity = ["Common", "Rare", "Epic", "Legendary"];
const buckets = [
  [
    0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 14, 16, 17, 19, 20, 21, 22, 23, 24, 27,
    28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39,
  ],
  [6, 7, 13, 15, 18, 25, 26, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50],
  [51, 52, 53, 54, 55, 56, 57],
  [58, 59],
];
export const rank = (id) => buckets.findIndex((b) => b.includes(id));
export function pool() {
  const r = Math.random();
  return buckets[r < 0.55 ? 0 : r < 0.85 ? 1 : r < 0.97 ? 2 : 3];
}
export function expand(h, n, s) {
  const { S, TILES, owned, foes, ask, die, pay, pickFoe, say, until } = h;
  const p = (i) => S.players[i],
    income = (i, v) => pay(-1, i, v),
    active = (i) => owned(i).filter((t) => !S.pledge[t]);
  const gain = (title, text, f) => [
    title,
    text,
    (i) => [["Lanjut", () => income(i, f(i))]],
  ];
  const event = (title, text, f) => [
    title,
    text,
    (i) => [["Lanjut", () => f(i)]],
  ];
  const choice = (title, text, l, f, r, g) => [
    title,
    text,
    (i) => [
      [l, () => f(i)],
      [r, () => g(i)],
    ],
  ];
  const all = (i, f) => [i, ...foes(i)].forEach(f);
  const sector = (i, k) =>
    active(i).filter((t) => TILES[t].sector === k).length;
  const tile = (i, list, f) =>
    list.length
      ? ask(i, [
          ["Batal", () => {}],
          ...list.map((t) => [TILES[t].name, () => f(t)]),
        ])
      : say("Tidak ada aset yang memenuhi syarat.");
  const hit = (name, desc, f) => event(name, desc, () => pickFoe(f));
  const shield = (name, key, text) =>
    event(name, text, (i) => {
      if (p(i)[key]) {
        income(i, 30);
        say("Duplikat ditukar 30.");
      } else p(i)[key] = 1;
    });
  n.push(
    gain(
      "Pasar malam",
      "Dapat 40 dan bonus 20 per lahan Pangan, maksimal 120.",
      (i) => Math.min(120, 40 + 20 * sector(i, "Pangan")),
    ),
    gain("Salah parkir", "Bayar 35 untuk mengambil kendaraan.", () => -35),
    choice(
      "Pesanan katering",
      "Pilih keuntungan pasti atau ambil pesanan besar.",
      "Untung 40",
      (i) => income(i, 40),
      "Dadu 3–6 untung 100, lainnya rugi 50",
      (i) => income(i, die() > 2 ? 100 : -50),
    ),
    gain(
      "Paket tertukar",
      "Dadu 1–2 bayar 45 ongkir, lainnya dapat voucher 35.",
      () => (die() < 3 ? -45 : 35),
    ),
    gain(
      "Tarif tol naik",
      "Bayar 15 per perjalanan selesai, maksimal 75.",
      (i) => -Math.min(75, (p(i).laps || 0) * 15),
    ),
    gain(
      "Festival batik",
      "Dapat 35 dan 25 per lahan Industri, maksimal 110.",
      (i) => Math.min(110, 35 + 25 * sector(i, "Industri")),
    ),
    gain(
      "Kopi keliling",
      "Jual 6 gelas per mata dadu. Untung 12 per mata.",
      () => 12 * die(),
    ),
    gain(
      "Genteng terbang",
      "Bayar 20 per lokasi berbangunan, maksimal 100.",
      (i) => -Math.min(100, 20 * owned(i).filter((t) => S.level[t]).length),
    ),
    choice(
      "Hujan di terminal",
      "Tunggu reda atau lanjut naik ojek.",
      "Ojek 25",
      (i) => income(i, -25),
      "Dadu 1–2 bayar 90, lainnya gratis",
      (i) => income(i, die() < 3 ? -90 : 0),
    ),
    gain("Lomba pantun", "Dadu 5–6 dapat 120, lainnya 20.", () =>
      die() > 4 ? 120 : 20,
    ),
    event("QRIS bermasalah", "Biaya 60 tertunda sampai melewati Mulai.", (i) =>
      S.debt.push({ from: i, to: -1, amt: 60 }),
    ),
    gain("Pengembalian pajak", "Dapat 20 per lahan aktif, maksimal 140.", (i) =>
      Math.min(140, 20 * active(i).length),
    ),
    gain(
      "Harga nikel naik",
      "Dapat 45 per lahan Tambang, minimal 25 dan maksimal 180.",
      (i) => Math.min(180, Math.max(25, 45 * sector(i, "Tambang"))),
    ),
    event(
      "Festival kuliner",
      "Setiap pemain mendapat 30 dan bonus 20 per lahan Pangan hingga total 110.",
      (i) =>
        all(i, (j) => income(j, Math.min(110, 30 + sector(j, "Pangan") * 20))),
    ),
    gain(
      "Perawatan mesin",
      "Biaya 35 per lokasi Industri, maksimal 140.",
      (i) => -Math.min(140, 35 * sector(i, "Industri")),
    ),
    choice(
      "Tawaran ekspor",
      "Pilih pasar lokal atau ekspor berisiko.",
      "Lokal +60",
      (i) => income(i, 60),
      "Dadu 4–6 dapat 200, lainnya rugi 70",
      (i) => income(i, die() >= 4 ? 200 : -70),
    ),
    event(
      "Donor darah",
      "Semua mendapat 25. Penyelenggara mendapat tambahan 35.",
      (i) => {
        all(i, (j) => income(j, 25));
        income(i, 35);
      },
    ),
    gain(
      "Subsidi cicilan",
      "Punya pinjaman aktif dapat 100, lainnya 30.",
      (i) => (p(i).loan ? 100 : 30),
    ),
    gain(
      "Libur sekolah",
      "Dapat 60 per lahan Wisata, minimal 20 dan maksimal 180.",
      (i) => Math.min(180, Math.max(20, 60 * sector(i, "Wisata"))),
    ),
    event(
      "Bank sampah",
      "Pemilik nol atau satu tanah mendapat 100. Lainnya 30.",
      (i) => all(i, (j) => income(j, owned(j).length <= 1 ? 100 : 30)),
    ),
    event(
      "Kompensasi proyek",
      "Pilih satu lahan aktif. Sewa separuh selama satu ronde, terima 90.",
      (i) =>
        tile(i, active(i), (t) => {
          S.half[t] = until(1);
          income(i, 90);
        }),
    ),
    event(
      "Gempa ringan",
      "Lokasi tertinggi rusak. Bayar 65 atau kehilangan satu tingkat.",
      (i) => tileRequired(i),
    ),
    event(
      "Pemutihan gadai",
      "Potong biaya tebus lahan gadai pertama hingga 50, atau dapat 40.",
      (i) => {
        const t = owned(i).find((t) => S.pledge[t]);
        if (t != null) S.pledge[t] = Math.max(1, S.pledge[t] - 50);
        else income(i, 40);
      },
    ),
    event(
      "Pasar terapung",
      "Semua mendapat 25 per sektor unik yang aktif.",
      (i) =>
        all(i, (j) =>
          income(j, 25 * new Set(active(j).map((t) => TILES[t].sector)).size),
        ),
    ),
    gain(
      "Warisan keluarga",
      "Dapat 200 dikurangi 20 per tanah, minimal 50.",
      (i) => Math.max(50, 200 - owned(i).length * 20),
    ),
    event(
      "Mudik gratis",
      "Semua pemain bebas dari satu status lewati giliran dan menerima 40.",
      (i) =>
        all(i, (j) => {
          p(j).skip = 0;
          income(j, 40);
        }),
    ),
    event(
      "Koperasi desa",
      "Setiap lawan menyumbang maksimal 20 sesuai kas. Bank menambah 70.",
      (i) => {
        foes(i).forEach((j) =>
          pay(j, i, Math.max(0, Math.min(20, p(j).money))),
        );
        income(i, 70);
      },
    ),
    choice(
      "Investor asing",
      "Ambil dana sekarang dan bayar saat melewati Mulai.",
      "Tolak",
      () => {},
      "Terima 300, kembalikan 340",
      (i) => {
        income(i, 300);
        S.debt.push({ from: i, to: -1, amt: 340 });
      },
    ),
    event(
      "Pekan olahraga",
      "Semua mendapat 50. Pemain dengan kas terendah mendapat tambahan 150.",
      (i) => {
        const a = [i, ...foes(i)];
        income(a.sort((x, y) => p(x).money - p(y).money)[0], 150);
        all(i, (j) => income(j, 50));
      },
    ),
    gain(
      "Hadiah inovasi",
      "Dapat 100 dan 50 per sektor aktif yang berbeda.",
      (i) => 100 + 50 * new Set(active(i).map((t) => TILES[t].sector)).size,
    ),
  );
  function tileRequired(i) {
    const t = owned(i)
      .filter((t) => S.level[t])
      .sort((a, b) => S.level[b] - S.level[a])[0];
    if (t == null) return say("Tidak ada bangunan terdampak.");
    ask(i, [
      ["Turunkan " + TILES[t].name, () => S.level[t]--],
      ["Perbaiki " + TILES[t].name + " • 65", () => income(i, -65)],
    ]);
  }
  s.push(
    shield("Satpam kompleks", "guard", "Blokir satu serangan bertarget."),
    gain(
      "Lapak daring",
      "Terima 15 per properti, minimal 25 maksimal 90.",
      (i) => Math.min(90, Math.max(25, 15 * owned(i).length)),
    ),
    hit(
      "Perang harga",
      "Sewa satu lahan aktif lawan turun separuh selama satu ronde.",
      (a, b) => tile(a, active(b), (t) => (S.half[t] = until(1))),
    ),
    event(
      "Klarifikasi publik",
      "Pulihkan sewa satu properti yang sedang turun karena kartu.",
      (i) =>
        tile(
          i,
          active(i).filter((t) => S.half[t] > S.tc),
          (t) => delete S.half[t],
        ),
    ),
    choice(
      "Promosi warung",
      "Pilih jangkauan promosi.",
      "Lokal +30",
      (i) => income(i, 30),
      "Nasional • dadu 4–6 dapat 100, lainnya bayar 35",
      (i) => income(i, die() > 3 ? 100 : -35),
    ),
    hit(
      "Rebut pelanggan",
      "Dadu 3–6 ambil 60 dari lawan, lainnya bayar 50.",
      (a, b) => pay(b, a, die() > 2 ? 60 : -50),
    ),
    shield(
      "Kupon tol",
      "rebate",
      "Kurangi sewa berikutnya hingga 60 sebelum duel.",
    ),
    event("Mediasi warga", "Hapus larangan pembangunan di satu tanah.", (i) =>
      tile(
        i,
        owned(i).filter((t) => S.noBuild[t] > S.tc),
        (t) => delete S.noBuild[t],
      ),
    ),
    hit(
      "Biaya izin",
      "Lawan membayar bank 15 per tanah aktif, maksimal 90.",
      (a, b) => income(b, -Math.min(90, 15 * active(b).length)),
    ),
    gain(
      "Stok gudang",
      "Dapat 30 per lokasi Industri atau Pangan, maksimal 120.",
      (i) => Math.min(120, 30 * (sector(i, "Pangan") + sector(i, "Industri"))),
    ),
    event(
      "Viral di media sosial",
      "Pilih lokasi aktif. Sewa berikutnya naik 50% sebelum batas sewa.",
      (i) => tile(i, active(i), (t) => (S.promo[t] = i)),
    ),
    hit(
      "Inspeksi mendadak",
      "Blokir pembangunan di satu lokasi lawan selama dua ronde.",
      (a, b) => tile(a, active(b), (t) => (S.noBuild[t] = until(2))),
    ),
    shield("Juru damai", "ins", "Asuransi satu ganti rugi."),
    event(
      "Restrukturisasi",
      "Bayar 30 untuk menunda kredit bank satu putaran papan, sekali per pinjaman.",
      (i) => {
        const l = p(i).loan;
        if (l && !l.extended) {
          l.extended = true;
          l.lap++;
          income(i, -30);
        } else say("Tidak ada pinjaman yang memenuhi syarat.");
      },
    ),
    hit(
      "Sengketa merek",
      "Dadu tertinggi mendapat 90 dari pihak lain. Seri tanpa biaya.",
      (a, b) => pay(b, a, Math.sign(die() - die()) * 90),
    ),
    shield("Izin usaha", "discount", "Diskon pembangunan berikutnya 50%."),
    event(
      "Jaringan pemasok",
      "Semua pemilik sektor yang sama dengan tanah pilihanmu mendapat 55. Kamu mendapat tambahan 45.",
      (i) =>
        tile(i, active(i), (t) => {
          all(i, (j) => {
            if (sector(j, TILES[t].sector)) income(j, 55);
          });
          income(i, 45);
        }),
    ),
    hit(
      "Audit toko",
      "Ambil 20 per lokasi berbangunan lawan, maksimal 120.",
      (a, b) =>
        pay(
          b,
          a,
          Math.min(120, 20 * owned(b).filter((t) => S.level[t]).length),
        ),
    ),
    event(
      "Dana solidaritas",
      "Berikan 40 kepada lawan dengan kas terendah. Bank memberi kamu 90.",
      (i) => {
        pay(i, foes(i).sort((a, b) => p(a).money - p(b).money)[0], 40);
        income(i, 90);
      },
    ),
    shield("Penasihat hukum", "law", "Perkuat gugatan atau sengketa."),
    hit(
      "Lisensi dagang",
      "Dapat separuh sewa berbayar berikutnya dari properti lawan pilihanmu.",
      (a, b) => tile(a, active(b), (t) => (S.share[t] = a)),
    ),
    event(
      "Promosi kawasan",
      "Tandai semua lahan aktif dalam satu kawasan milikmu untuk satu bonus sewa 50% per lahan.",
      (i) =>
        tile(i, active(i), (t) =>
          active(i)
            .filter((j) => TILES[j].group === TILES[t].group)
            .forEach((j) => (S.promo[j] = i)),
        ),
    ),
    shield("Benteng hukum", "ref", "Pantulkan satu serangan bertarget."),
    hit(
      "Denda monopoli",
      "Lawan membayar bank 40 per tanah di atas tiga, maksimal 200.",
      (a, b) =>
        income(b, -Math.min(200, Math.max(0, owned(b).length - 3) * 40)),
    ),
    event(
      "Bantuan kontraktor",
      "Hapus semua blokir bangun milikmu dan dapat diskon 50% sekali.",
      (i) => {
        owned(i).forEach((t) => delete S.noBuild[t]);
        p(i).discount = 1;
      },
    ),
    hit(
      "Sengketa royalti",
      "Dadu 4–6 terima 160 dari lawan, lainnya bayar 80.",
      (a, b) => pay(b, a, die() > 3 ? 160 : -80),
    ),
    event("Tebus cepat", "Potong biaya tebus satu gadai hingga 90.", (i) =>
      tile(
        i,
        owned(i).filter((t) => S.pledge[t]),
        (t) => (S.pledge[t] = Math.max(1, S.pledge[t] - 90)),
      ),
    ),
    event(
      "Pusat distribusi",
      "Terima 35 per kawasan aktif berbeda, maksimal 210.",
      (i) =>
        income(
          i,
          Math.min(
            210,
            35 * new Set(active(i).map((t) => TILES[t].group)).size,
          ),
        ),
    ),
    event(
      "Aliansi nasional",
      "Aktifkan perlindungan satu serangan dan diskon pembangunan 50% sekali.",
      (i) => {
        p(i).guard = 1;
        p(i).discount = 1;
      },
    ),
    event(
      "Konsorsium",
      "Terima 60 per kawasan lengkap tanpa gadai, minimal 120 maksimal 300.",
      (i) =>
        income(
          i,
          Math.min(
            300,
            Math.max(
              120,
              60 *
                [...new Set(active(i).map((t) => TILES[t].group))].filter((g) =>
                  TILES.every((t, j) => t.group !== g || active(i).includes(j)),
                ).length,
            ),
          ),
        ),
    ),
  );
}
