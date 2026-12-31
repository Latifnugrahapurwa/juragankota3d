import { expand } from "./expansion.js";
// 120 kartu. Format: [judul, deskripsi, i => [[label opsi, efek], ...]]. Opsi pertama = pilihan otomatis saat waktu habis.
export default function decks(h) {
  const {
    S,
    TILES,
    N,
    pay,
    comp,
    die,
    even,
    tier,
    skip,
    jail,
    foes,
    pickFoe,
    ask,
    say,
    move,
    until,
    owned,
    rich,
  } = h;
  const P = (i) => S.players[i];
  const ok = (f) => [["Lanjut", f]];
  const target = (i) => foes(i)[Math.floor(Math.random() * foes(i).length)];
  const split = (i, v) => Math.min(v, Math.floor(180 / foes(i).length));
  const each = (i, f) => foes(i).forEach(f);
  const keep = (k) => (i) =>
    ok(() => {
      if (P(i)[k]) {
        pay(-1, i, 30);
        say("Duplikat ditukar 30.");
        return;
      }
      P(i)[k] = 1;
      say(`${P(i).name} menyimpan kartu.`);
    });
  const risk = (label, win, lose) => [label, () => (even() ? win() : lose())];
  const queue = (list, f, done) =>
    !list.length ? done?.() : P(list[0]).out ? queue(list.slice(1), f, done)
      : f(list[0], () => queue(list.slice(1), f, done));
  const empty = (i) => owned(i).filter((t) => !S.level[t] && !S.pledge[t]);
  const chooseTile = (who, list, f) =>
    list.length
      ? ask(who, [
          ["Batal", () => {}],
          ...list.map((t) => {
            const owner=S.owner[t];
            return [TILES[t].name, () => owner===S.owner[t] ? f(t)
              : say("Pemilik lahan berubah. Aksi dibatalkan.")];
          }),
        ])
      : say("Tidak ada lahan yang memenuhi syarat.");

  const nasib = [
    [
      "Ugal-ugalan",
      "Target terdekat dalam 12 petak kehilangan giliran dan memilih damai atau menggugat. Tanpa target, denda 60.",
      (i) =>
        ok(() => {
          const ahead = (b) => (P(b).pos - P(i).pos + N) % N;
          const b = foes(i)
            .filter((b) => ahead(b) > 0 && ahead(b) <= 12)
            .sort((x, y) => ahead(x) - ahead(y))[0];
          if (b === undefined) return pay(i, -1, 60);
          skip(b);
          ask(b, [
            ["Damai: terima 100", () => comp(i, b, 100)],
            [
              "Gugat (dadu)",
              () => {
                const v = die() + (P(b).law ? 2 : 0);
                P(b).law = 0;
                comp(i, b, [0, 100, 200][Math.min(2, Math.ceil(v / 2) - 1)]);
              },
            ],
          ]);
        }),
    ],
    [
      "Kambing lepas",
      "Ganti rugi ke lawan acak atau ambil risiko. Genap bebas, ganjil bayar 150.",
      (i) => {
        const b = target(i);
        return [
          ["Ganti 80", () => comp(i, b, 80)],
          risk(
            "Ngeles",
            () => {},
            () => comp(i, b, 150),
          ),
        ];
      },
    ],
    [
      "Motor pinjaman",
      "Bayar bensin ke teman acak. Jika lupa, genap gratis dan ganjil bayar 130.",
      (i) => {
        const b = target(i);
        return [
          ["Isikan 60", () => pay(i, b, 60)],
          risk(
            "Pura-pura lupa",
            () => {},
            () => pay(i, b, 130),
          ),
        ];
      },
    ],
    [
      "Salah transfer",
      "Jika disimpan, genap ambil 100 dari lawan acak, ganjil bayar 110.",
      (i) => [
        ["Kembalikan", () => {}],
        risk(
          "Simpan 100",
          () => pay(target(i), i, 100),
          () => pay(i, target(i), 110),
        ),
      ],
    ],
    [
      "Kena tilang",
      "Titip damai berisiko. Genap bayar 50, ganjil 160.",
      (i) =>
        P(i).inside
          ? ok(() => {
              P(i).inside = 0;
              say("Orang dalam membereskan tilang.");
            })
          : [
              ["Sidang: bayar 100", () => pay(i, -1, 100)],
              risk(
                "Titip damai 50",
                () => pay(i, -1, 50),
                () => pay(i, -1, 160),
              ),
            ],
    ],
    [
      "Tumbang",
      "Biaya dadu 1–2 sebesar 30, 3–4 sebesar 70, 5–6 sebesar 120 dan kehilangan giliran.",
      (i) => [
        [
          "Lempar dadu",
          () => {
            const v = die();
            pay(i, -1, tier(v, 30, 70, 120));
            if (v > 4) skip(i);
          },
        ],
      ],
    ],
    [
      "Hajatan",
      "Kamu menggelar pesta, semua diundang.",
      (i) =>
        ok(() =>
          queue(foes(i), (b, next) =>
            ask(b, [
              [
                "Kondangan: 30",
                () => {
                  pay(b, i, 30);
                  next();
                },
              ],
              [
                "Absen (sewa +50%)",
                () => {
                  S.boost[i + "-" + b] = 1;
                  next();
                },
              ],
            ], next),
          ),
        ),
    ],
    [
      "Arisan RT",
      "Pemenang acak menerima iuran hingga 50 per lawan, total maksimal 200.",
      (i) =>
        ok(() => {
          const all = [i, ...foes(i)],
            w = all[Math.floor(Math.random() * all.length)];
          all.forEach((b) =>
            pay(
              b,
              w,
              b === w ? 0 : Math.min(50, Math.floor(200 / (all.length - 1))),
            ),
          );
          say(`${P(w).name} menang arisan.`);
        }),
    ],
    [
      "Ulang tahun",
      "Traktir maksimal 180 atau kabur. Genap bebas, ganjil bayar maksimal 260.",
      (i) => [
        [
          "Traktir hingga 40/orang",
          () => each(i, (b) => pay(i, b, split(i, 40))),
        ],
        risk(
          "Kabur",
          () => {},
          () =>
            each(i, (b) =>
              pay(i, b, Math.min(80, Math.floor(260 / foes(i).length))),
            ),
        ),
      ],
    ],
    [
      "Karaoke malam",
      "Minta maaf atau ambil risiko. Genap gratis, ganjil bayar 35 per lawan ke bank, maksimal 200.",
      (i) => [
        ["Minta maaf 30/orang", () => each(i, (b) => pay(i, b, 30))],
        risk(
          "Lanjut nyanyi",
          () => {},
          () => pay(i, -1, Math.min(200, 35 * foes(i).length)),
        ),
      ],
    ],
    ["Bonus THR", "Terima 150 dari bank.", (i) => ok(() => pay(-1, i, 150))],
    [
      "Dompet nyasar",
      "Ambil uangnya dengan risiko denda 100 jika ganjil.",
      (i) => [
        ["Kembalikan: +50", () => pay(-1, i, 50)],
        risk(
          "Ambil 150",
          () => pay(-1, i, 150),
          () => pay(i, -1, 100),
        ),
      ],
    ],
    [
      "Doorprize jalan sehat",
      "Dadu 1–2 dapat 40, 3–4 dapat 100, 5–6 dapat 180.",
      (i) => [["Lempar dadu", () => pay(-1, i, tier(die(), 40, 100, 180))]],
    ],
    [
      "Banjir kiriman",
      "Semua membayar 20 per properti, maksimal 150.",
      () =>
        ok(() =>
          S.players.forEach(
            (p, b) => p.out || pay(b, -1, Math.min(150, 20 * owned(b).length)),
          ),
        ),
    ],
    [
      "Dikejar anjing",
      "Maju sesuai satu dadu. Efek petak berlaku kecuali undian kartu berikutnya.",
      (i) => [["Lari! (dadu)", () => move(i, die())]],
    ],
    [
      "Mudik",
      "Langsung ke Mulai untuk gajian dan membayar kewajiban jatuh tempo.",
      (i) => ok(() => move(i, N - P(i).pos)),
    ],
    [
      "Salah gerebek",
      "Kabur saat genap berhasil, ganjil masuk penjara.",
      (i) => [
        ["Ikut saja: skip 1", () => skip(i)],
        risk(
          "Kabur",
          () => {},
          () => jail(i),
        ),
      ],
    ],
    [
      "Sumbangan 17-an",
      "Sumbang ke lawan acak atau pura-pura tidur. Genap bebas, ganjil bayar 110.",
      (i) => [
        [
          "Sumbang 50",
          () => pay(i, foes(i)[Math.floor(Math.random() * foes(i).length)], 50),
        ],
        risk(
          "Pura-pura tidur",
          () => {},
          () => pay(i, -1, 110),
        ),
      ],
    ],
    [
      "Sunatan massal",
      "Terima hingga 30 per lawan, maksimal 180.",
      (i) => ok(() => each(i, (b) => pay(b, i, split(i, 30)))),
    ],
    [
      "Hujan deras",
      "Langkah berkurang separuh sampai awal giliran berikutnya.",
      () =>
        ok(() => {
          S.slow = until(1);
        }),
    ],
    [
      "Warung laris",
      "Untung 25 per mata dadu.",
      (i) => [["Hitung untung (dadu)", () => pay(-1, i, die() * 25)]],
    ],
    [
      "Ban bocor",
      "Motormu kempes di tengah jalan.",
      (i) => [
        ["Tambal: 60", () => pay(i, -1, 60)],
        ["Dorong: skip 1", () => skip(i)],
      ],
    ],
    [
      "Musim kondangan",
      "Bayar hingga 40 per lawan, total maksimal 180.",
      (i) => ok(() => each(i, (b) => pay(i, b, split(i, 40)))),
    ],
    [
      "Undian sembako",
      "Satu pemain acak menerima 120 dari bank.",
      (i) =>
        ok(() => {
          const all = [i, ...foes(i)],
            w = all[Math.floor(Math.random() * all.length)];
          pay(-1, w, 120);
          say(`${P(w).name} dapat sembako.`);
        }),
    ],
    [
      "Pipa bocor",
      "Bayar 30 per tingkat bangunan, maksimal 180.",
      (i) =>
        ok(() =>
          pay(
            i,
            -1,
            Math.min(
              180,
              30 * owned(i).reduce((a, t) => a + (S.level[t] || 0), 0),
            ),
          ),
        ),
    ],
    [
      "Ditraktir sultan",
      "Lawan dengan kekayaan bersih tertinggi memberimu 60.",
      (i) => ok(() => pay(rich(i), i, 60)),
    ],
    [
      "Salah naik angkot",
      "Maju dua dadu. Efek petak berlaku kecuali undian kartu berikutnya.",
      (i) => [["Pasrah (dadu)", () => move(i, die() + die())]],
    ],
    [
      "Cicilan jatuh tempo",
      "Genap mendapat penundaan 110 sampai gajian. Ganjil langsung bayar 140.",
      (i) => [
        ["Bayar 100", () => pay(i, -1, 100)],
        risk(
          "Minta tempo",
          () => S.debt.push({ from: i, to: -1, amt: 110 }),
          () => pay(i, -1, 140),
        ),
      ],
    ],
    [
      "Panjat pinang",
      "Dadu 1–2 tanpa hadiah, 3–4 dapat 80, 5–6 dapat 160.",
      (i) => [["Panjat (dadu)", () => pay(-1, i, tier(die(), 0, 80, 160))]],
    ],
    [
      "Kerja bakti",
      "Pak RT memukul kentongan.",
      (i) => [
        ["Ikut: dapat 40", () => pay(-1, i, 40)],
        risk(
          "Bisnis: genap +150, ganjil −60",
          () => pay(-1, i, 150),
          () => pay(i, -1, 60),
        ),
      ],
    ],
  ];

  const siasat = [
    [
      "Sengketa lahan",
      "Rebut tanah kosong lewat voting. Jika kalah bayar 150. Pengacara habis saat digunakan untuk seri.",
      () =>
        ok(() =>
          pickFoe((a, b) =>
            chooseTile(a, empty(b), (t) => {
              let score = 0;
              for (const [who, sign] of [
                [a, 1],
                [b, -1],
              ])
                if (P(who).vote && P(who).money >= 50) {
                  P(who).vote = 0;
                  pay(who, -1, 50);
                  score += sign;
                }
              queue(
                foes(a).filter((v) => v !== b),
                (v, next) =>
                  ask(v, [
                    [
                      `Dukung ${P(b).name}`,
                      () => {
                        score--;
                        next();
                      },
                    ],
                    [
                      `Dukung ${P(a).name}`,
                      () => {
                        score++;
                        next();
                      },
                    ],
                  ], next),
                () => {
                  if (P(b).out || S.owner[t]!==b) return say("Sengketa batal karena pemilik lahan berubah.");
                  if (!score) {
                    score = Number(!!P(a).law) - Number(!!P(b).law);
                    P(a).law = P(b).law = 0;
                    if (!score) score = die() > 3 ? 1 : -1;
                  }
                  if (score > 0) S.owner[t] = a;
                  else pay(a, b, 150);
                  say(
                    score > 0
                      ? `${P(a).name} merebut ${TILES[t].name}.`
                      : "Gugatan kalah.",
                  );
                },
              );
            }),
          ),
        ),
    ],
    [
      "Sabotase",
      "Dadu 3–6 merusak satu tingkat. Jika gagal, ganti rugi tambahan 100.",
      () => [
        ["Batal", () => {}],
        [
          "Bayar 50",
          () =>
            pickFoe((a, b) =>
              chooseTile(
                a,
                owned(b).filter((t) => S.level[t]),
                (t) => {
                  pay(a, -1, 50);
                  if (die() >= 3) S.level[t]--;
                  else comp(a, b, 100);
                },
              ),
            ),
        ],
      ],
    ],
    [
      "Gosip berhantu",
      "Sewa turun 50% selama satu ronde. Dadu 1–2 efek berbalik ke lahanmu.",
      () =>
        ok(() =>
          pickFoe((a, b) =>
            chooseTile(a, owned(b), (t) => {
              const back = die() < 3,
                mine = owned(a)[0];
              const x = back ? mine : t;
              if (x !== undefined) S.half[x] = until(1);
            }),
          ),
        ),
    ],
    [
      "Tukar jalur",
      "Dadu 1–2 tetap, 3–4 tukar dengan pemain terdekat, 5–6 pilih sasaran. Kartu simpan hanya setelah melempar.",
      (i) => [
        [
          "Lempar dadu",
          () => {
            const v = die(),
              swap = (a, b) => {
                S.ask.moved = true;
                [P(a).pos, P(b).pos] = [P(b).pos, P(a).pos];
              };
            if (v > 4) pickFoe(swap);
            else if (v > 2)
              swap(
                i,
                foes(i).sort(
                  (x, y) =>
                    ((P(x).pos - P(i).pos + N) % N) -
                    ((P(y).pos - P(i).pos + N) % N),
                )[0],
              );
          },
        ],
      ],
    ],
    [
      "Lapor pajak",
      "Laporkan lawan terkaya. Dadu 1–2 bayar 50, 3–4 lawan bayar 80, 5–6 lawan bayar 150 dan kamu terima 50.",
      (i) => [
        [
          "Lempar dadu",
          () => {
            const v = die(),
              b = rich(i);
            if (v < 3) pay(i, -1, 50);
            else {
              pay(b, -1, v < 5 ? 80 : 150);
              if (v > 4) pay(-1, i, 50);
            }
          },
        ],
      ],
    ],
    [
      "Calo tanah",
      "Dadu 3–6 beli paksa lahan kosong seharga dua kali lipat, lainnya bayar 100.",
      () => [
        ["Lewati", () => {}],
        [
          "Tawar 2x harga",
          () =>
            pickFoe((a, b) =>
              chooseTile(
                a,
                empty(b).filter((t) => P(a).money >= TILES[t].price * 2),
                (t) => {
                  if (die() >= 3) {
                    pay(a, b, TILES[t].price * 2);
                    S.owner[t] = a;
                    S.lots[t]={price:TILES[t].price*2};
                  } else pay(a, b, 100);
                },
              ),
            ),
        ],
      ],
    ],
    ["Pengacara kondang", "Pengacara terkenal siap membelamu.", keep("law")],
    ["Asuransi", "Agen asuransi datang di saat yang tepat.", keep("ins")],
    [
      "Patungan usaha",
      "Modal 100 per orang. Dadu 1–2 kembali 40, 3–4 kembali 100, 5–6 kembali 180.",
      () =>
        ok(() =>
          pickFoe((a, b) =>
            ask(b, [
              ["Tolak", () => {}],
              [
                "Ikut: 100",
                () => {
                  const v = die();
                  [a, b].forEach((x) => {
                    pay(x, -1, 100);
                    pay(-1, x, tier(v, 40, 100, 180));
                  });
                },
              ],
            ]),
          ),
        ),
    ],
    [
      "Minta tolong",
      "Lawan dengan kas terendah meminta 200. Ia mengembalikan 250 saat gajian.",
      (i) => {
        const b = foes(i).sort((x, y) => P(x).money - P(y).money)[0];
        return [
          ["Tolak: bayar 50", () => pay(i, -1, 50)],
          [
            "Pinjami 200",
            () => {
              pay(i, b, 200);
              S.debt.push({ from: b, to: i, amt: 250 });
            },
          ],
        ];
      },
    ],
    [
      "Tukar guling",
      "Tukar lahan tanpa bangunan atau gadai, dengan tambahan hingga 200.",
      () =>
        ok(() =>
          pickFoe((a, b) =>
            chooseTile(a, empty(a), (x) =>
              chooseTile(a, empty(b), (y) =>
                ask(
                  a,
                  [0, 100, 200]
                    .filter((m) => !m || m <= P(a).money)
                    .map((m) => [
                      `Tambah ${m}`,
                      () =>
                        ask(b, [
                          ["Tolak", () => {}],
                          [
                            `Terima ${TILES[x].name} + ${m} untuk ${TILES[y].name}`,
                            () => {
                              S.owner[x] = b;
                              S.owner[y] = a;
                              pay(a, b, m);
                            },
                          ],
                        ]),
                    ]),
                ),
              ),
            ),
          ),
        ),
    ],
    ["Serangan fajar", 'Kamu siap "membujuk" warga saat voting.', keep("vote")],
    ["Orang dalam", "Kenalanmu bisa mengurus segalanya.", keep("inside")],
    [
      "Parkir liar",
      "Jebakan berlaku tiga ronde. Lawan pertama yang melintas membayar 60.",
      (i) =>
        ok(() =>
          ask(
            i,
            TILES.map((t, n) => [n, t])
              .filter(([, t]) => t.type === "city")
              .map(([n, t]) => [
                t.name,
                () => {
                  S.trap[n] = i;
                  S.trapEnd[n] = until(3);
                },
              ]),
          ),
        ),
    ],
    [
      "Pinjam nama",
      "Terima separuh sewa berbayar berikutnya dari tanah yang dipilih.",
      () =>
        ok(() =>
          pickFoe((a, b) =>
            chooseTile(a, owned(b), (t) => {
              S.share[t] = a;
            }),
          ),
        ),
    ],
    [
      "Demo warga",
      "Dadu 1–2 denda 100, lainnya blokir pembangunan lawan dua ronde.",
      (i) =>
        ok(() =>
          pickFoe((a, b) => {
            if (die() < 3) pay(a, -1, 100);
            else owned(b).forEach((t) => (S.noBuild[t] = until(2)));
          }),
        ),
    ],
    [
      "Lelang dadakan",
      "Lelang tanah kosong tanpa gadai mulai harga dasar sampai dua kali lipat.",
      (i) =>
        ok(() =>
          chooseTile(i, empty(i), (t) => {
            const offers=[];
            const highest=()=>offers.find(({win,best})=>!P(win).out && P(win).money>=best);
            queue(
              foes(i),
              (b, next) => {
                const best=highest()?.best || 0;
                const bids = [1, 1.5, 2]
                  .map((k) => Math.round(TILES[t].price * k))
                  .filter((x) => x > best && x <= P(b).money);
                ask(b, [
                  ["Lewati", next],
                  ...bids.map((x) => [
                    `Tawar ${x}`,
                    () => {
                      offers.unshift({win:b,best:x});
                      next();
                    },
                  ]),
                ], next);
              },
              () => {
                const offer=highest();
                if (offer && S.owner[t]===i && empty(i).includes(t)) {
                  const {win,best}=offer;
                  pay(win, i, best);
                  S.owner[t] = win;
                  S.lots[t]={price:best,tc:S.tc,unlock:S.tc+S.players.length};
                }
              },
            );
          }),
        ),
    ],
    [
      "Pelicin proyek",
      "Kamu ingin izin bangunan cepat.",
      (i) => [
        ["Jalur resmi", () => {}],
        risk(
          "Genap diskon 50%, ganjil bayar 60",
          () => {
            P(i).discount = 1;
            say("Bangunan berikutnya diskon 50%.");
          },
          () => pay(i, -1, 60),
        ),
      ],
    ],
    [
      "Adu nyali",
      "Pemenang dadu mendapat 100. Menolak tantangan dikenai 20.",
      () =>
        ok(() =>
          pickFoe((a, b) =>
            ask(b, [
              ["Tolak: bayar 20", () => pay(b, a, 20)],
              [
                "Terima 100",
                () => {
                  const x = die(),
                    y = die();
                  say(`Dadu ${x} lawan ${y}.`);
                  if (x !== y) x > y ? pay(b, a, 100) : pay(a, b, 100);
                },
              ],
            ]),
          ),
        ),
    ],
    ["Putar balik", "Kamu bisa memantulkan 1 serangan Siasat.", keep("ref")],
    [
      "Copet pasar",
      "Dadu 4–6 ambil 120, lainnya bayar 100.",
      () => [
        ["Batal", () => {}],
        [
          "Beraksi",
          () =>
            pickFoe((a, b) => (die() > 3 ? pay(b, a, 120) : pay(a, b, 100))),
        ],
      ],
    ],
    [
      "Surat kaleng",
      "Dadu 4–6 lawan kehilangan satu giliran, lainnya kamu sendiri.",
      () => ok(() => pickFoe((a, b) => skip(die() > 3 ? b : a))),
    ],
    [
      "Penggusuran",
      "Bayar harga dasar ke pemilik agar tanah kosong lawan kembali ke bank.",
      () => [
        ["Batal", () => {}],
        [
          "Ajukan",
          () =>
            pickFoe((a, b) =>
              chooseTile(
                a,
                empty(b).filter((t) => P(a).money >= TILES[t].price),
                (t) => {
                  pay(a, b, TILES[t].price);
                  for(const map of [S.owner,S.lots,S.promo,S.level,S.pledge,S.paid,S.half,S.noBuild,S.share])
                    delete map[t];
                },
              ),
            ),
        ],
      ],
    ],
    [
      "Endorse paksa",
      "Dadu 1 bayar 50, selain itu terima 60 dari target.",
      () =>
        ok(() =>
          pickFoe((a, b) => (die() === 1 ? pay(a, b, 50) : pay(b, a, 60))),
        ),
    ],
    [
      "Salah alamat",
      "Lawan mundur satu dadu tanpa mengaktifkan petak tujuan.",
      () =>
        ok(() =>
          pickFoe((a, b) => {
            P(b).pos = (P(b).pos - die() + N) % N;
          }),
        ),
    ],
    [
      "Arisan bodong",
      "Jika diterima, dadu 4–6 kamu membayar 80, lainnya kamu menerima 80.",
      () =>
        ok(() =>
          pickFoe((a, b) =>
            ask(b, [
              ["Tolak", () => {}],
              ["Setor 80", () => (die() > 3 ? pay(a, b, 80) : pay(b, a, 80))],
            ]),
          ),
        ),
    ],
    [
      "Renovasi gratis",
      "Naik satu tingkat gratis tanpa syarat kawasan, maksimal tingkat 3. Tidak ada hasil jual untuk tingkat gratis.",
      (i) =>
        ok(() =>
          chooseTile(
            i,
            owned(i).filter(
              (t) =>
                !(S.players[i].frozenBuild>S.tc) && !S.pledge[t] && !(S.noBuild[t] > S.tc) && (S.level[t] || 0) < 3,
            ),
            (t) => {
              (S.paid[t] ??= [])[S.level[t] || 0] = 0;
              S.level[t] = (S.level[t] || 0) + 1;
            },
          ),
        ),
    ],
    [
      "Penagih utang",
      "Tagih 20 per tanah lawan, maksimal 150.",
      () =>
        ok(() =>
          pickFoe((a, b) => pay(b, a, Math.min(150, 20 * owned(b).length))),
        ),
    ],
    [
      "Tutup akses",
      "Sewa lahan sasaran turun separuh selama dua ronde.",
      () =>
        ok(() =>
          pickFoe((a, b) =>
            chooseTile(a, owned(b), (t) => {
              S.half[t] = until(2);
            }),
          ),
        ),
    ],
    [
      "Bagi rata",
      "Dadu 5–6 meratakan saldo setelah biaya. Transfer maksimal 250 ke pihak yang lebih miskin.",
      () => [
        ["Batal", () => {}],
        [
          "Bayar 100",
          () =>
            pickFoe((a, b) => {
              pay(a, -1, 100);
              if (die() > 4) {
                const x = Math.floor((P(a).money + P(b).money) / 2);
                pay(b, a, Math.max(-250, Math.min(250, x - P(a).money)));
              }
            }),
        ],
      ],
    ],
  ];
  expand(h, nasib, siasat, chooseTile);
  return [nasib, siasat];
}
