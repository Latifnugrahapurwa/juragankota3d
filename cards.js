// 60 kartu. Format: [judul, deskripsi, i => [[label opsi, efek], ...]]. Opsi pertama = pilihan otomatis saat waktu habis.
export default function decks(h) {
  const { S, TILES, N, pay, comp, die, even, tier, skip, jail, foes, pickFoe, ask, say, move, until, owned, rich } = h;
  const P = i => S.players[i];
  const ok = f => [['Lanjut', f]];
  const target=i=>foes(i)[Math.floor(Math.random()*foes(i).length)];
  const each = (i, f) => foes(i).forEach(f);
  const keep = k => i => ok(() => { P(i)[k] = 1; say(`${P(i).name} menyimpan kartu.`); });
  const risk = (label, win, lose) => [label, () => even() ? win() : lose()];
  const queue = (list, f, done) => list.length ? f(list[0], () => queue(list.slice(1), f, done)) : done?.();
  const empty = i => owned(i).filter(t => !S.level[t]&&!S.pledge[t]);
  const chooseTile = (who, list, f) => list.length ? ask(who, [['Batal', () => {}], ...list.map(t => [TILES[t].name, () => f(t)])]) : say('Tidak ada lahan yang memenuhi syarat.');

  const nasib = [
    ['Ugal-ugalan', 'Mobilmu menabrak pemain di depan.', i => ok(() => {
      const ahead = b => (P(b).pos - P(i).pos + N) % N;
      const b = foes(i).filter(b => ahead(b) > 0 && ahead(b) <= 12).sort((x, y) => ahead(x) - ahead(y))[0];
      if (b === undefined) return pay(i, -1, 80);
      skip(b);
      ask(b, [['Damai: terima 100', () => comp(i, b, 100)], ['Gugat (dadu)', () => { const v = die() + (P(b).law ? 2 : 0); P(b).law = 0; comp(i, b, [0, 100, 250][Math.min(2, Math.ceil(v / 2) - 1)]); }]]);
    })],
    ['Kambing lepas', 'Kambingmu melahap tanaman tetangga.', i => { const b = target(i); return [['Ganti 80', () => comp(i, b, 80)], risk('Ngeles', () => {}, () => comp(i, b, 160))]; }],
    ['Motor pinjaman', 'Motor teman kamu kembalikan dengan tangki kosong.', i => { const b = target(i); return [['Isikan 60', () => pay(i, b, 60)], risk('Pura-pura lupa', () => {}, () => pay(i, b, 150))]; }],
    ['Salah transfer', 'Uang temanmu nyasar ke rekeningmu.', i => [['Kembalikan', () => {}], risk('Simpan 100', () => pay(target(i), i, 100), () => pay(i, target(i), 100))]],
    ['Kena tilang', 'Kamu lupa bawa SIM.', i => P(i).inside ? ok(() => { P(i).inside = 0; say('Orang dalam membereskan tilang.'); }) : [['Sidang: bayar 100', () => pay(i, -1, 100)], risk('Titip damai 50', () => pay(i, -1, 50), () => pay(i, -1, 200))]],
    ['Tumbang', 'Kebanyakan begadang, badanmu drop.', i => [['Lempar dadu', () => { const v = die(); pay(i, -1, tier(v, 30, 80, 150)); if (v > 4) skip(i); }]]],
    ['Hajatan', 'Kamu menggelar pesta, semua diundang.', i => ok(() => queue(foes(i), (b, next) => ask(b, [['Kondangan: 50', () => { pay(b, i, 50); next(); }], ['Absen (sewa 2x)', () => { S.boost[i + '-' + b] = 1; next(); }]])))],
    ['Arisan RT', 'Waktunya kocok arisan.', i => ok(() => { const all = [i, ...foes(i)], w = all[Math.floor(Math.random() * all.length)]; all.forEach(b => pay(b, w, b === w ? 0 : 50)); say(`${P(w).name} menang arisan.`); })],
    ['Ulang tahun', 'Teman-teman menagih traktiran.', i => [['Traktir 40/orang', () => each(i, b => pay(i, b, 40))], risk('Kabur', () => {}, () => each(i, b => pay(i, b, 80)))]],
    ['Karaoke malam', 'Suaramu membangunkan satu kampung.', i => [['Minta maaf 30/orang', () => each(i, b => pay(i, b, 30))], risk('Lanjut nyanyi', () => {}, () => pay(i, -1, 150))]],
    ['Bonus THR', 'Amplop dari bos akhirnya cair.', i => ok(() => pay(-1, i, 200))],
    ['Dompet nyasar', 'Kamu menemukan dompet tebal di jalan.', i => [['Kembalikan: +50', () => pay(-1, i, 50)], risk('Ambil 150', () => pay(-1, i, 150), () => pay(i, -1, 250))]],
    ['Doorprize jalan sehat', 'Nomor undianmu dipanggil.', i => [['Lempar dadu', () => pay(-1, i, tier(die(), 50, 120, 250))]]],
    ['Banjir kiriman', 'Air meluap ke mana-mana.', () => ok(() => S.players.forEach((p, b) => p.out || pay(b, -1, 25 * owned(b).length)))],
    ['Dikejar anjing', 'Kamu lari sekencang-kencangnya.', i => [['Lari! (dadu)', () => move(i, die())]]],
    ['Mudik', 'Waktunya pulang kampung.', i => ok(() => move(i, N - P(i).pos))],
    ['Salah gerebek', 'Kamu dikira buronan.', i => [['Ikut saja: skip 1', () => skip(i)], risk('Kabur', () => {}, () => jail(i))]],
    ['Sumbangan 17-an', 'Panitia datang membawa proposal.', i => [['Sumbang 50', () => pay(i, foes(i)[Math.floor(Math.random() * foes(i).length)], 50)], risk('Pura-pura tidur', () => {}, () => pay(i, -1, 120))]],
    ['Sunatan massal', 'Warga bergotong royong.', i => ok(() => each(i, b => pay(b, i, 30)))],
    ['Hujan deras', 'Jalanan licin, semua melambat.', () => ok(() => { S.slow = until(1); })],
    ['Warung laris', 'Dagangan tetehmu ludes sebelum siang.', i => [['Hitung untung (dadu)', () => pay(-1, i, die() * 30)]]],
    ['Ban bocor', 'Motormu kempes di tengah jalan.', i => [['Tambal: 50', () => pay(i, -1, 50)], ['Dorong: skip 1', () => skip(i)]]],
    ['Musim kondangan', 'Undangan datang bertubi-tubi.', i => ok(() => each(i, b => pay(i, b, 40)))],
    ['Undian sembako', 'Panitia kelurahan mengocok nama.', i => ok(() => { const all = [i, ...foes(i)], w = all[Math.floor(Math.random() * all.length)]; pay(-1, w, 100); say(`${P(w).name} dapat sembako.`); })],
    ['Pipa bocor', 'Air menetes dari semua bangunanmu.', i => ok(() => pay(i, -1, 30 * owned(i).reduce((a, t) => a + (S.level[t] || 0), 0)))],
    ['Ditraktir sultan', 'Pemain terkaya sedang murah hati.', i => ok(() => pay(rich(i), i, 60))],
    ['Salah naik angkot', 'Angkotnya ngebut ke arah lain.', i => [['Pasrah (dadu)', () => move(i, die() + die())]]],
    ['Cicilan jatuh tempo', 'Penagih sudah di depan pintu.', i => [['Bayar 100', () => pay(i, -1, 100)], risk('Minta tempo', () => {}, () => pay(i, -1, 180))]],
    ['Panjat pinang', 'Kamu nekat memanjat demi hadiah.', i => [['Panjat (dadu)', () => pay(-1, i, tier(die(), 0, 80, 200))]]],
    ['Kerja bakti', 'Pak RT memukul kentongan.', i => [['Ikut: dapat 40', () => pay(-1, i, 40)], risk('Mangkir', () => {}, () => each(i, b => pay(i, b, 40)))]]
  ];

  const siasat = [
    ['Sengketa lahan', 'Kamu mengklaim tanah kosong milik lawan.', () => ok(() => pickFoe((a, b) => chooseTile(a, empty(b), t => {
      let score = 0;
      for (const [who, sign] of [[a, 1], [b, -1]]) if (P(who).vote && P(who).money >= 50) { P(who).vote = 0; pay(who, -1, 50); score += sign; }
      queue(foes(a).filter(v => v !== b), (v, next) => ask(v, [[`Dukung ${P(b).name}`, () => { score--; next(); }], [`Dukung ${P(a).name}`, () => { score++; next(); }]]), () => {
        if (!score) score = P(a).law ? 1 : P(b).law ? -1 : die() > 3 ? 1 : -1;
        if (score > 0) S.owner[t] = a; else pay(a, b, 150);
        say(score > 0 ? `${P(a).name} merebut ${TILES[t].name}.` : 'Gugatan kalah.');
      });
    })))],
    ['Sabotase', 'Kamu menyuruh orang merusak bangunan lawan.', () => [['Batal', () => {}], ['Bayar 100', () => pickFoe((a, b) => chooseTile(a, owned(b).filter(t => S.level[t]), t => { pay(a, -1, 100); if (die() > 3) S.level[t]--; else comp(a, b, 200); }))]]],
    ['Gosip berhantu', 'Kamu sebar cerita angker soal properti lawan.', () => ok(() => pickFoe((a, b) => chooseTile(a, owned(b), t => { const back = die() < 3, mine = owned(a)[0]; const x = back ? mine : t; if (x !== undefined) S.half[x] = until(1); })))],
    ['Tukar jalur', 'Kamu memaksa bertukar posisi.', i => [['Lempar dadu', () => { const v = die(), swap = (a, b) => { [P(a).pos, P(b).pos] = [P(b).pos, P(a).pos]; }; if (v > 4) pickFoe(swap); else if (v > 2) swap(i, foes(i).sort((x, y) => (P(x).pos - P(i).pos + N) % N - (P(y).pos - P(i).pos + N) % N)[0]); }]]],
    ['Lapor pajak', 'Kamu melaporkan pemain terkaya.', i => [['Lempar dadu', () => { const v = die(), b = rich(i); if (v < 3) pay(i, -1, 50); else { pay(b, -1, v < 5 ? 80 : 150); if (v > 4) pay(-1, i, 50); } }]]],
    ['Calo tanah', 'Kamu mengincar lahan kosong lawan.', () => [['Lewati', () => {}], ['Tawar 2x harga', () => pickFoe((a, b) => chooseTile(a, empty(b).filter(t => P(a).money >= TILES[t].price * 2), t => { if (die() > 3) { pay(a, b, TILES[t].price * 2); S.owner[t] = a; } else pay(a, b, 100); }))]]],
    ['Pengacara kondang', 'Pengacara terkenal siap membelamu.', keep('law')],
    ['Asuransi', 'Agen asuransi datang di saat yang tepat.', keep('ins')],
    ['Patungan usaha', 'Kamu mengajak teman buka usaha, modal 100 per orang.', () => ok(() => pickFoe((a, b) => ask(b, [['Tolak', () => {}], ['Ikut: 100', () => { const v = die(); [a, b].forEach(x => { pay(x, -1, 100); pay(-1, x, tier(v, 0, 100, 200)); }); }]])))],
    ['Minta tolong', 'Pemain termiskin datang meminjam uang.', i => { const b = foes(i).sort((x, y) => P(x).money - P(y).money)[0]; return [['Tolak: bayar 50', () => pay(i, -1, 50)], ['Pinjami 200', () => { pay(i, b, 200); S.debt.push({ from: b, to: i, amt: 250 }); }]]; }],
    ['Tukar guling', 'Kamu menawarkan tukar properti.', () => ok(() => pickFoe((a, b) => chooseTile(a, empty(a), x => chooseTile(a, empty(b), y => ask(a, [0, 100, 200].filter(m => !m || m <= P(a).money).map(m => [`Tambah ${m}`, () => ask(b, [['Tolak', () => {}], [`Terima ${TILES[x].name} + ${m} untuk ${TILES[y].name}`, () => { S.owner[x] = b; S.owner[y] = a; pay(a, b, m); }]])]))))))],
    ['Serangan fajar', 'Kamu siap "membujuk" warga saat voting.', keep('vote')],
    ['Orang dalam', 'Kenalanmu bisa mengurus segalanya.', keep('inside')],
    ['Parkir liar', 'Kamu jadi juru parkir dadakan.', i => ok(() => ask(i, TILES.map((t, n) => [n, t]).filter(([, t]) => t.type === 'city').map(([n, t]) => [t.name, () => { S.trap[n] = i; }])))],
    ['Pinjam nama', 'Kamu menumpang usaha lawan.', () => ok(() => pickFoe((a, b) => chooseTile(a, owned(b), t => { S.share[t] = a; })))],
    ['Demo warga', 'Kamu mengerahkan massa.', i => ok(() => pickFoe((a, b) => { if (die() < 3) pay(a, -1, 100); else owned(b).forEach(t => S.noBuild[t] = until(2)); }))],
    ['Lelang dadakan', 'Satu lahan kosongmu dilelang.', i => ok(() => chooseTile(i, empty(i), t => { let best = 0, win; queue(foes(i), (b, next) => { const bids = [1, 1.5, 2].map(k => Math.round(TILES[t].price * k)).filter(x => x > best && x <= P(b).money); ask(b, [['Lewati', next], ...bids.map(x => [`Tawar ${x}`, () => { best = x; win = b; next(); }])]); }, () => { if (win !== undefined) { pay(win, i, best); S.owner[t] = win; } }); }))],
    ['Pelicin proyek', 'Kamu ingin izin bangunan cepat.', i => [['Jalur resmi', () => {}], risk('Pelicin', () => { P(i).discount = 1; say('Bangunan berikutnya diskon 50%.'); }, () => pay(i, -1, 150))]],
    ['Adu nyali', 'Kamu menantang lawan taruhan.', () => ok(() => pickFoe((a, b) => ask(b, [['Tolak: bayar 30', () => pay(b, a, 30)], ['Terima 100', () => { const x = die(), y = die(); say(`Dadu ${x} lawan ${y}.`); if (x !== y) x > y ? pay(b, a, 100) : pay(a, b, 100); }]])))],
    ['Putar balik', 'Kamu bisa memantulkan 1 serangan Siasat.', keep('ref')],
    ['Copet pasar', 'Tanganmu gatal saat pasar ramai.', () => [['Batal', () => {}], ['Beraksi', () => pickFoe((a, b) => die() > 3 ? pay(b, a, 120) : pay(a, b, 60))]]],
    ['Surat kaleng', 'Kamu melaporkan lawan ke Pak RT.', () => ok(() => pickFoe((a, b) => skip(die() > 3 ? b : a)))],
    ['Penggusuran', 'Proyek jalan melewati tanah kosong lawan.', () => [['Batal', () => {}], ['Ajukan', () => pickFoe((a, b) => chooseTile(a, empty(b).filter(t => P(a).money >= TILES[t].price), t => { pay(a, b, TILES[t].price); delete S.owner[t]; }))]]],
    ['Endorse paksa', 'Kamu memakai wajah lawan untuk iklan.', () => ok(() => pickFoe((a, b) => pay(a, b, -20 * die())))],
    ['Salah alamat', 'Kamu memberi lawan petunjuk jalan palsu.', () => ok(() => pickFoe((a, b) => { P(b).pos = (P(b).pos - die() + N) % N; }))],
    ['Arisan bodong', 'Kamu mengajak lawan investasi mencurigakan.', () => ok(() => pickFoe((a, b) => ask(b, [['Tolak', () => {}], ['Setor 80', () => die() > 3 ? pay(a, b, 80) : pay(b, a, 80)]])))],
    ['Renovasi gratis', 'Naik satu tingkat gratis tanpa syarat kawasan, maksimal tingkat 3. Tidak ada hasil jual untuk tingkat gratis.', i => ok(() => chooseTile(i, owned(i).filter(t => !S.pledge[t]&&!(S.noBuild[t]>S.tc)&&(S.level[t]||0)<3), t => { (S.paid[t]??=[])[S.level[t]||0]=0; S.level[t] = (S.level[t] || 0) + 1; }))],
    ['Penagih utang', 'Kamu mengutus penagih ke juragan tanah.', () => ok(() => pickFoe((a, b) => pay(b, a, 25 * owned(b).length)))],
    ['Tutup akses', 'Jalan ke properti lawan kamu portal.', () => ok(() => pickFoe((a, b) => chooseTile(a, owned(b), t => { S.half[t] = until(2); })))],
    ['Bagi rata', 'Kamu menuntut keadilan sosial versimu.', () => [['Batal', () => {}], ['Bayar 100', () => pickFoe((a, b) => { pay(a, -1, 100); if (die() > 4) { const x = Math.floor((P(a).money + P(b).money) / 2); P(a).money = x; P(b).money = x; } })]]]
  ];
  return [nasib, siasat];
}

