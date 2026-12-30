// All rates are fictional, in percentage points per game round.
export const sectors = ["Pangan", "Industri", "Wisata", "Tambang"];
export const professions = [
  ["Tanpa profesi", "Aturan ekonomi umum."],
  ["Pengusaha", "Biaya bangun tingkat 1–2 turun 10%."],
  ["Investor", "Bonus 10% dari modal investasi bersama saat jatuh tempo."],
  ["Bankir", "Bunga pinjaman baru turun 5 poin persentase."],
  ["Pengacara", "Potongan 25% untuk ganti rugi pertama tiap ronde."],
  ["Pedagang", "Harga beli langsung turun 7%."],
  ["Kontraktor", "Biaya bangun tingkat 3–4 turun 15%."],
  [
    "Politikus",
    "Honor Rp40.000 tiap pemilu jika ikut memilih. Suara tetap satu.",
  ],
  ["Influencer", "Sewa Wisata naik 15%."],
];
export const policies = [
  [
    "Pro Infrastruktur",
    "Biaya bangun −25% • tarif pajak properti naik dari 3% ke 5%.",
  ],
  [
    "Ekonomi Kerakyatan",
    "Sekali saat terpilih, hingga Rp100.000 dari pemain terkaya diberikan ke pemain termiskin berdasarkan kekayaan bersih.",
  ],
  ["Pro Investasi", "Harga beli langsung −12% • bunga pinjaman baru +4 poin."],
  ["Pariwisata Nasional", "Sewa Wisata +25% • sewa Industri −10%."],
  [
    "Reformasi Pajak",
    "Pajak penghasilan turun dari 8% ke 4% • gaji dasar −15%.",
  ],
  [
    "Pasar Bebas",
    "Diskon pembelian 8% dan biaya bangun 8% • bantuan tunai nasional berkurang separuh.",
  ],
];
export const national = [
  ["kuliner", "Festival Kuliner Nusantara", "Sewa Pangan naik 20%.", 0, 20],
  ["tol", "Pembangunan Jalan Tol", "Biaya bangun turun 15%."],
  ["bandara", "Bandara Internasional Baru", "Sewa Wisata naik 20%.", 2, 20],
  ["turis", "Lonjakan Wisatawan", "Sewa Wisata naik 30%.", 2, 30],
  ["stabil", "Stabilitas Ekonomi", "Stabilitas naik 12 poin saat diumumkan."],
  ["naik", "Kenaikan Suku Bunga", "Bunga pinjaman baru naik 4 poin."],
  ["turun", "Penurunan Suku Bunga", "Bunga pinjaman baru turun 4 poin."],
  ["digital", "Ledakan Industri Digital", "Sewa Industri naik 25%.", 1, 25],
  ["material", "Kelangkaan Material", "Biaya bangun naik 20%."],
  ["amnesti", "Pemutihan Pajak", "Pajak empat petak turun separuh."],
  ["umkm", "Program UMKM Nasional", "Biaya bangun tingkat pertama turun 30%."],
  [
    "pon",
    "Pekan Olahraga Nasional",
    "Bonus gaji Rp30.000 saat melewati Mulai.",
  ],
  ["ekspor", "Ekspor Komoditas Meningkat", "Sewa Tambang naik 25%.", 3, 25],
  ["gangguan", "Gangguan Perbankan", "Bunga pinjaman baru naik 3 poin."],
  ["budaya", "Festival Budaya Nasional", "Sewa Wisata naik 15%.", 2, 15],
].map(([id, title, desc, sector, bonus]) => ({
  id,
  title,
  desc,
  sector,
  bonus,
}));
const local = [
  ["Pasar kaget", 25, 0],
  ["Festival kampung", 30, 0],
  ["Perbaikan jalan", -25, 0],
  ["Pameran rumah", 0, -15],
  ["Saluran tersumbat", -20, 0],
  ["Bazar bahan bangunan", 0, -20],
];
const regional = [
  ["Musim wisata", 20, 0],
  ["Logistik tersendat", -15, 15],
  ["Jalur kereta baru", 15, -10],
  ["Panen daerah", 15, 0],
  ["Hujan lebat", -20, 10],
  ["Sentra konstruksi", 0, -20],
];
const clamp = (v, l, h) => Math.max(l, Math.min(h, v));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const job = (s, i) =>
  s.professions === false ? 0 : s.players[i]?.job || 0;
export const policy = (s) => s.market?.policy ?? -1;
export const round = (s) => 1 + Math.floor(s.tc / s.players.length);
export function interest(s, i) {
  const n = s.news?.id;
  return clamp(
    15 + (s.trust?.rep[i]>=80?-2:s.trust?.rep[i]<20?2:0) +
      (s.market?.rate || 0) +
      (policy(s) === 2 ? 4 : 0) +
      (n === "naik" ? 4 : n === "turun" ? -4 : n === "gangguan" ? 3 : 0) -
      (job(s, i) === 3 ? 5 : 0),
    5,
    30,
  );
}
export function factors(s, t, i, l = 0) {
  const m = s.market,
    pol = policy(s),
    id = s.news?.id;
  const sector = sectors.indexOf(t.sector),
    idx = m?.index[sector] ?? 100;
  const scope = [
    m?.local?.name === t.name ? m.local : null,
    m?.region?.group === t.group ? m.region : null,
  ];
  const delta = (key) => scope.reduce((n, x) => n + (x?.[key] || 0), 0);
  const prices = m?.prices || 100,
    role = job(s, i);
  const project = role === 1 && l < 2 ? 0.9 : role === 6 && l >= 2 ? 0.85 : 1;
  const buildEvent =
    id === "material"
      ? 1.2
      : id === "tol"
        ? 0.85
        : id === "umkm" && !l
          ? 0.7
          : 1;
  const rentEvent = sector === s.news?.sector ? s.news.bonus : 0;
  const promo = role === 8 && sector === 2 ? 15 : 0;
  const tourism = pol === 3 ? (sector === 2 ? 25 : sector === 1 ? -10 : 0) : 0;
  return {
    buy: clamp(
      ((prices + 0.5 * (idx - 100)) / 100) *
        (pol === 2 ? 0.88 : pol === 5 ? 0.92 : 1) *
        (role === 5 ? 0.93 : 1),
      0.65,
      1.4,
    ),
    build: clamp(
      (prices / 100) *
        (1 + delta("build") / 100) *
        project *
        (pol === 0 ? 0.75 : pol === 5 ? 0.92 : 1) *
        buildEvent,
      0.5,
      1.65,
    ),
    rent: clamp(
      (idx + delta("rent") + rentEvent + promo + tourism) / 100,
      0.45,
      1.85,
    ),
  };
}
export function initMarket() {
  return {
    round: 1,
    prices: 100,
    inflation: 0,
    stability: 80,
    rate: 0,
    policy: -1,
    index: [100, 100, 100, 100],
    demand: [0, 0, 0, 0],
    history: [],
    visits: [],
  };
}
export function activity(s, t, units = 1) {
  if (s.market && t?.type === "city") {
    const m = s.market,
      k = sectors.indexOf(t.sector);
    m.demand[k] = Math.min(6, m.demand[k] + units);
    m.visits.push(t.name);
  }
}
export function living({
  S,
  TILES,
  regions,
  eco,
  EVENTS,
  applyEvent,
  say,
  shuffle,
  broadcast,
  schedule,
  resume,
}) {
  let bag = [],
    ballots = new Map();
  const cities = TILES.filter((t) => t.type === "city");
  function note(text) {
    S.market.history.unshift({ round: S.market.round, text });
    S.market.history.length = Math.min(S.market.history.length, 12);
  }
  function close() {
    const e = S.election,
      m = S.market;
    if (!e) return;
    const tally = policies.map(() => 0);
    for (const i of e.voters) {
      const v = ballots.get(i);
      if (v >= 0) {
        tally[v]++;
        if (job(S, i) === 7 && !S.players[i].out) S.players[i].money += 40;
      }
    }
    const top = Math.max(...tally);
    const tied = tally.flatMap((v, i) => (v === top ? [i] : []));
    const winner = top ? pick(tied) : -1;
    if(winner>=0)for(const i of e.voters)if(ballots.get(i)===winner&&S.players[i].stats){
      const a=S.players[i].stats;a.votes=(a.votes||0)+1;
    }
    m.policy = winner;
    m.result = {
      round: m.round,
      tally,
      abstain: e.voters.length - tally.reduce((a, b) => a + b, 0),
      draw: top > 0 && tied.length > 1,
      winner,
    };
    let text =
      winner < 0
        ? "Semua abstain. Kebijakan netral."
        : "Terpilih • " + policies[winner][0];
    if (winner === 1) {
      const a = S.players
        .flatMap((p, i) => (p.out ? [] : [i]))
        .sort((a, b) => eco.wealth(S, a) - eco.wealth(S, b));
      const first = a[0],
        last = a.at(-1);
      if (a.length > 1) {
        const v = Math.max(
          0,
          Math.min(
            100,
            S.players[last].money,
            Math.floor((eco.wealth(S, last) - eco.wealth(S, first)) / 2),
          ),
        );
        S.players[first].money += v;
        S.players[last].money -= v;
        text += " • Transfer Rp" + (v * 1000).toLocaleString("id-ID");
      }
    }
    note(text);
    say(text);
    ballots.clear();
    S.election = null;
    S.phase = "roll";
    resume();
  }
  function open() {
    const voters = S.players.flatMap((p, i) => (p.out || p.away ? [] : [i]));
    const e = (S.election = { n: ++S.n, until: Date.now() + 35000+(S.grace||0), voters });
    S.phase = "vote";
    ballots.clear();
    if (!voters.length) return close();
    schedule(() => {
      if (S.election === e) {
        close();
        broadcast();
      }
    }, 35000+(S.grace||0));
  }
  function vote(i, a) {
    const e = S.election;
    if (
      !e ||
      a.n !== e.n ||
      Date.now() >= e.until ||
      !e.voters.includes(i) ||
      S.players[i].away ||
      S.players[i].out ||
      ballots.has(i) ||
      !Number.isInteger(a.choice) ||
      a.choice < -1 ||
      a.choice >= policies.length
    )
      return;
    ballots.set(i, a.choice);
    if (ballots.size === e.voters.length) close();
  }
  function remove(i) {
    const e = S.election;
    if (!e) return;
    if (S.players.filter((p) => !p.out).length < 2) {
      S.election = null;
      ballots.clear();
      S.phase = "roll";
      resume();
      return;
    }
    if (!e.voters.includes(i)) return;
    if (S.players[i].out) {
      ballots.delete(i);
      e.voters = e.voters.filter((v) => v !== i);
    } else if (!ballots.has(i)) ballots.set(i, -1);
    if (ballots.size === e.voters.length) close();
  }
  function view(seat) {
    const e = S.election;
    return e
      ? {
          n: e.n,
          until: e.until,
          total: e.voters.length,
          received: ballots.size,
          eligible: e.voters.includes(seat),
          sent: ballots.has(seat),
        }
      : null;
  }
  function nationalEvent(r) {
    const ok = (e) =>
      e.id !== "pemilu" &&
      (e.id !== "banjir" || Object.values(S.level).some(Boolean));
    if (!bag.some(ok)) bag = shuffle([...EVENTS, ...national].filter(ok));
    const e = { ...bag.splice(bag.findIndex(ok), 1)[0] };
    const before=S.players.map(p=>p.money);
    S.news = e;
    S.newsRound = r - 1;
    if (e.id === "stabil")
      S.market.stability = Math.min(100, S.market.stability + 12);
    if (e.id === "blt") {
      const poor = S.players
        .flatMap((p, i) => (p.out ? [] : [i]))
        .sort((a, b) => eco.wealth(S, a) - eco.wealth(S, b))[0];
      const v = policy(S) === 5 ? 100 : 200;
      if (poor != null) S.players[poor].money += v;
      e.desc = "Kekayaan bersih terendah mendapat " + v + ".";
    } else applyEvent(S, e);
    S.players.forEach((p,i)=>{if(p.stats&&p.money>before[i])p.stats.national=(p.stats.national||0)+1});
    note("Nasional • " + e.title);
    say(e.title + ".");
  }
  function advance() {
    const m = S.market,
      r = round(S);
    if (!m || r <= m.round || S.election) return;
    const old = m.round;
    m.round = r;
    if (Math.floor((r - 1) / 4) > Math.floor((old - 1) / 4)) nationalEvent(r);
    const focus = pick(m.visits.length ? m.visits : cities.map((t) => t.name));
    const [title, rent, build] = pick(local);
    m.local = { name: focus, title, rent, build };
    note(focus + " • " + title);
    if (!m.region || r >= m.region.end) {
      const [title, rent, build] = pick(regional),
        group = pick(cities).group;
      m.region = { title, rent, build, group, end: r + 2 };
      note(regions[group][0] + " • " + title);
    }
    const shock = ["krisis", "material", "kemarau", "bbm", "gangguan"].includes(
      S.news?.id,
    );
    const distressed = S.players.filter((p) => !p.out && p.money < 150).length;
    const total = m.demand.reduce((a, b) => a + b, 0);
    m.stability = clamp(
      Math.round(
        m.stability * 0.78 +
          18 +
          (shock ? -7 : 2) -
          distressed * 2 +
          pick([-3, 0, 3]),
      ),
      30,
      100,
    );
    m.inflation = clamp(
      Math.round(
        (total / S.players.length - 0.9) * 0.7 +
          (shock ? 2 : 0) +
          (100 - m.prices) * 0.09 +
          pick([-1, 0, 1]),
      ),
      -2,
      4,
    );
    const prev = m.prices;
    m.prices = clamp(prev + m.inflation, 90, 125);
    m.inflation = m.prices - prev;
    m.rate = clamp(m.inflation + Math.round((75 - m.stability) / 10), -4, 8);
    m.index = m.index.map((n, k) =>
      clamp(
        Math.round(
          100 +
            (n - 100) * 0.65 +
            3 * m.demand[k] -
            total * 0.6 +
            pick([-1, 0, 1]) * Math.round((110 - m.stability) / 8),
        ),
        75,
        135,
      ),
    );
    m.visits = [];
    m.demand.fill(0);
    if (Math.floor((r + 1) / 5) > Math.floor((old + 1) / 5)) open();
  }
  return { advance, vote, remove, view };
}
