import { pool, rank, rarity } from "./expansion.js";
import { contracts } from "./contracts.js";
import { center } from "./center.js";
import { loadCollection, furnish, environment } from "./collection.js";
import { life } from "./life.js";
import { portrait } from "./chars.js";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import decks from "./cards.js";
import buildCity from "./city.js";
import buildBoard from "./board.js";
import createAnim from "./anim.js";
import { createGraphics, pbr } from "./graphics.js";
import hud from "./hud.js";
import * as fx from "./fx.js";
import { rp, duit } from "./money.js";
import { SHAPES, TINTS, look as myLook, picker, figure } from "./chars.js";
import {
  EVENTS,
  MISSIONS,
  assign,
  priceOf,
  island,
  rentMul,
  applyEvent,
  side,
  chat,
} from "./extras.js";
import Peer from "./net.js";

// ---------- Data papan ----------
import { rules, regions, terms, property, taxes, stages } from "./economy.js";
import { bank, market } from "./bank.js";
const PROV = [
  ["Jawa Barat", 2318],
  ["Jawa Tengah", 2327],
  ["DI Yogyakarta", 2417],
  ["Jawa Timur", 2447],
  ["Nusa Tenggara Timur", 2456],
  ["Nusa Tenggara Barat", 2674],
  ["Bengkulu", 2827],
  ["Lampung", 3048],
  ["Kalimantan Barat", 3055],
  ["Banten", 3101],
  ["Sulawesi Tengah", 3180],
  ["Sumatera Barat", 3183],
  ["Bali", 3207],
  ["Sumatera Utara", 3229],
  ["Sulawesi Tenggara", 3306],
  ["Sulawesi Barat", 3316],
  ["Maluku", 3334],
  ["Gorontalo", 3405],
  ["Jambi", 3471],
  ["Maluku Utara", 3510],
  ["Kalimantan Tengah", 3686],
  ["Kalimantan Selatan", 3725],
  ["Kalimantan Timur", 3762],
  ["Papua Barat Daya", 3766],
  ["Kalimantan Utara", 3775],
  ["Riau", 3780],
  ["Papua Barat", 3841],
  ["Kepulauan Riau", 3880],
  ["Sulawesi Selatan", 3921],
  ["Aceh", 3933],
  ["Sumatera Selatan", 3943],
  ["Sulawesi Utara", 4003],
  ["Bangka Belitung", 4035],
  ["Papua Tengah", 4286],
  ["Papua", 4436],
  ["Papua Selatan", 4508],
  ["Papua Pegunungan", 4509],
  ["DKI Jakarta", 5730],
];
const N = 52,
  SIDE = 13;
const COLORS = Array.from(
  { length: 13 },
  (_, g) => `hsl(${Math.round((g * 360) / 13)},62%,55%)`,
);
const TILES = [];
let city = 0,
  cards = 0;
for (let s = 0; s < 4; s++) {
  TILES.push({
    name: ["Mulai", "Penjara", "Taman Kota", "Ditangkap"][s],
    type: ["start", "visit", "free", "gojail"][s],
  });
  for (let k = 1; k < SIDE; k++) {
    if (s % 2 ? k === 3 || k === 9 : k === 4) {
      const deck = cards++ % 2;
      TILES.push({ name: ["Nasib", "Siasat"][deck], type: "card", deck });
    } else if (k === (s % 2 ? 6 : 9))
      TILES.push({ name: "Pajak " + taxes[s], tax: s, type: "tax" });
    else {
      const [name, ump] = PROV[city];
      TILES.push(property(name, ump));
      city++;
    }
  }
}

// ---------- Aturan (hanya dijalankan host) ----------
let S = {
  players: [],
  owner: {},
  level: {},
  turn: 0,
  tc: 0,
  phase: "lobby",
  log: "",
  ev: null,
  ask: null,
  n: 0,
  slow: 0,
  half: {},
  boost: {},
  share: {},
  trap: {},
  trapEnd: {},
  noBuild: {},
  debt: [],
  pledge: {},
  paid: {},
  pacts: [],
  ledger: [],
  promo: {},
};
let pending = null,
  asked = false;
const P = (i) => S.players[i];
const exchange = contracts(S, TILES, settle, broadcast, setTimeout);
const eco = rules(TILES),
  rent = (i) => eco.rent(S, i),
  buildCost = (i) => eco.cost(S, i),
  gaji = () => eco.salary(S, S.turn),
  wealth = (i) => eco.wealth(S, i);
const say = (t) => {
  S.log += " " + t;
};
const pay = (a, b, v) => {
  if (a >= 0) P(a).money -= v;
  if (b >= 0 && b !== undefined) P(b).money += v;
};
const comp = (a, b, v) => {
  if (v && P(a).ins) {
    P(a).ins = 0;
    say("Asuransi menanggung ganti rugi.");
    pay(-1, b, v);
  } else pay(a, b, v);
};
const die = () => {
  const v = 1 + Math.floor(Math.random() * 6);
  S.rolls?.push(v);
  say(`Dadu: ${v}.`);
  return v;
};
const track = () => {
  S.before = S.players.map((p) => p.money);
  S.rolls = [];
  S.mark = S.log.length;
};
const foes = (i) =>
  S.players.map((p, j) => j).filter((j) => j !== i && !P(j).out);
const owned = (i) =>
  Object.keys(S.owner)
    .map(Number)
    .filter((t) => S.owner[t] === i);
const skip = (i) => {
  if (!P(i).immune) P(i).skip = 1;
};
const jail = (i) => {
  if (P(i).inside) {
    P(i).inside = 0;
    say("Lolos berkat orang dalam.");
  } else {
    P(i).pos = SIDE;
    P(i).jail = 3;
  }
};
const move = (i, n) => {
  const p = P(i);
  if (p.pos + n >= N) {
    p.money += eco.salary(S, i);
    p.laps = (p.laps || 0) + 1;
    if (p.laps % 3 === 0 && p.mission) p.reroll = true;
    if (p.loan && p.laps >= p.loan.lap) {
      say("Pelunasan bank " + p.loan.due + ".");
      p.money -= p.loan.due;
      p.loan = null;
    }
    S.debt = S.debt.filter((d) => d.from !== i || (pay(i, d.to, d.amt), false));
  }
  if (S.ask && i === S.turn) S.ask.moved = true;
  p.pos = (p.pos + n) % N;
};
const CHOICE_MS = 45000,
  OFFER_MS = 45000,
  PICK_MS = 35000;
function ask(who, opts) {
  asked = true;
  const n = ++S.n;
  pending = opts.map((o) => o[1]);
  S.ask = {
    ...S.ask,
    until: Date.now() + CHOICE_MS,
    n,
    who,
    labels: opts.map((o) => o[0]),
  };
  setTimeout(() => {
    if (S.ask?.n === n) {
      choose(S.ask.label === "Pemilu" ? S.ask.labels.length - 1 : 0);
      broadcast();
    }
  }, CHOICE_MS);
}
const pickFoe = (f) => {
  const a = S.turn;
  ask(
    a,
    foes(a).map((b) => [
      P(b).name,
      () => {
        if (
          (P(b).guard || P(b).ref) &&
          [
            "Perang harga",
            "Rebut pelanggan",
            "Biaya izin",
            "Inspeksi mendadak",
            "Sengketa merek",
            "Audit toko",
            "Lisensi dagang",
            "Denda monopoli",
            "Sengketa royalti",
            "Sengketa lahan",
            "Sabotase",
            "Gosip berhantu",
            "Tukar jalur",
            "Calo tanah",
            "Pinjam nama",
            "Demo warga",
            "Copet pasar",
            "Surat kaleng",
            "Penggusuran",
            "Endorse paksa",
            "Salah alamat",
            "Penagih utang",
            "Tutup akses",
            "Bagi rata",
          ].includes(S.ask.title)
        ) {
          if (P(b).guard) {
            P(b).guard = 0;
            say("Serangan diblokir.");
            return;
          }
          P(b).ref = 0;
          say("Serangan dipantulkan!");
          f(b, a);
        } else f(a, b);
      },
    ]),
  );
};
const DECKS = decks({
  S,
  TILES,
  N,
  pay,
  comp,
  die,
  say,
  skip,
  jail,
  foes,
  pickFoe,
  ask,
  move,
  owned,
  even: () => die() % 2 === 0,
  tier: (v, ...x) => x[Math.ceil(v / 2) - 1],
  until: (r) => S.tc + r * S.players.length,
  rich: (i) => foes(i).sort((x, y) => wealth(y) - wealth(x))[0],
});
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function present(deck, id, stored = false) {
  const [title, desc, options] = DECKS[deck][id],
    who = S.turn,
    p = P(who);
  track();
  if (!stored) p.cards = (p.cards || 0) + 1;
  S.phase = "card";
  S.ask = { deck, title, desc, rarity: rarity[rank(id)], stored };
  const choices = options(who);
  if (deck === 1 && !stored) {
    if (p.hand.length < 3)
      choices.unshift([
        "Simpan untuk nanti",
        () => {
          p.hand.push(id);
          say("Masuk inventaris.");
        },
      ]);
    else
      choices.push([
        "Ganti kartu tersimpan",
        () =>
          ask(who, [
            ["Batal dan buang kartu baru", () => {}],
            ...p.hand.map((x, k) => [
              "Ganti " + DECKS[1][x][0],
              () => (p.hand[k] = id),
            ]),
          ]),
      ]);
  }
  ask(who, choices);
}
function draw(deck) {
  const ids = pool();
  present(deck, ids[Math.floor(Math.random() * ids.length)]);
}
function playCard(i, a) {
  const p = P(i);
  if (a.id === 3 && S.phase === "roll") return;
  if (
    i !== S.turn ||
    p.out ||
    !["roll", "act"].includes(S.phase) ||
    a.tc !== S.tc ||
    p.used === S.tc ||
    !Number.isInteger(a.slot) ||
    p.hand[a.slot] !== a.id ||
    a.id == null
  )
    return;
  p.used = S.tc;
  S.back = S.phase;
  S.log = "";
  present(1, p.hand.splice(a.slot, 1)[0], true);
}
function choose(o) {
  if (!Number.isInteger(o)) return;
  const f = pending?.[o];
  if (!f) return;
  pending = null;
  asked = false;
  say(
    P(S.ask.who).name +
      " memilih " +
      (S.ask.labels[o].startsWith("Ganti ")
        ? "mengganti kartu"
        : S.ask.labels[o]) +
      ".",
  );
  const q = S.ask;
  const hidden =
    q.deck === 1 &&
    !q.stored &&
    (q.labels[o].startsWith("Simpan untuk") ||
      (q.labels.some((x) => x.startsWith("Ganti ")) &&
        q.labels[o].startsWith("Ganti ")));
  const title = hidden ? "Inventaris Siasat" : q.title;
  f();
  const moved = q.moved;
  if (!asked) {
    S.result = {
      n: ++S.n,
      title,
      text: S.log.slice(S.mark).trim(),
      dice: S.rolls,
      delta: S.players.map((p, i) => p.money - S.before[i]),
    };
    S.ask = null;
    S.phase = S.back || "act";
    S.back = null;
    if (
      moved &&
      ["Dikejar anjing", "Salah naik angkot", "Mudik", "Tukar jalur"].includes(
        title,
      )
    )
      land(S.turn, true);
    else settle();
  }
}
function settle() {
  if (S.deal || S.ask || S.duel || S.auction || S.phase === "over") return;
  const who = S.players.findIndex((p) => !p.out && p.money < 0);
  if (who >= 0) {
    if (S.rescue?.who === who) return;
    const r = (S.rescue = {
      who,
      n: ++S.n,
      until: Date.now() + 90000,
      resume: S.rescue?.resume || S.phase,
    });
    S.phase = "rescue";
    setTimeout(() => {
      if (S.rescue === r) {
        if (S.auction) closeAuction();
        if (S.rescue === r) {
          say(P(who).name + " bangkrut.");
          bankrupt(who);
          settle();
        }
        broadcast();
      }
    }, 90000);
    return;
  }
  if (S.rescue) {
    S.phase = S.rescue.resume;
    S.rescue = null;
  }
  if (P(S.turn).out || P(S.turn).away || !foes(S.turn).length) nextTurn();
}
function auction(i, seller = -1) {
  const a = (S.auction = {
    i,
    seller,
    n: ++S.n,
    bid: 0,
    leader: -1,
    min: Math.round(TILES[i].price * 0.4),
    until: Date.now() + 15000,
  });
  a.max = a.until + 9000;
  S.phase = "auction";
  function finish() {
    if (S.auction !== a) return;
    if (a.until > Date.now()) return setTimeout(finish, a.until - Date.now());
    closeAuction();
    broadcast();
  }
  finish();
}
function closeAuction() {
  const a = S.auction;
  S.auction = null;
  if (
    a.leader >= 0 &&
    !P(a.leader).out &&
    P(a.leader).money >= a.bid &&
    (a.seller < 0 || S.owner[a.i] === a.seller)
  ) {
    pay(a.leader, a.seller, a.bid);
    S.owner[a.i] = a.leader;
    S.log =
      P(a.leader).name +
      " menang lelang " +
      TILES[a.i].name +
      " seharga " +
      a.bid +
      ".";
  } else S.log = "Lelang berakhir tanpa pembeli.";
  if (a.seller < 0) nextTurn();
  else {
    S.phase = "rescue";
    settle();
  }
}
function finance(w, a) {
  const p = P(w),
    i = a.tile,
    r = S.rescue;
  if (!p || p.out || p.away) return;
  const b = S.auction;
  if (b) {
    if (
      a.type !== "bid" ||
      a.n !== b.n ||
      Date.now() >= b.until ||
      w === b.seller ||
      w === b.leader ||
      !Number.isSafeInteger(a.amount) ||
      a.amount < b.min ||
      a.amount > p.money
    )
      return;
    b.leader = w;
    b.bid = a.amount;
    b.min = b.bid + 10;
    if (b.until - Date.now() < 3000) b.until = Math.min(b.max, b.until + 3000);
    return;
  }
  if (
    r
      ? r.who !== w || r.n !== a.n || Date.now() >= r.until
      : w !== S.turn || !["roll", "act"].includes(S.phase)
  )
    return;
  const own = Number.isInteger(i) && S.owner[i] === w;
  let msg;
  if (a.op === "loan" && !p.loan && [200, 400, 600].includes(a.amount)) {
    p.loan = { due: Math.round(a.amount * 1.15), lap: (p.laps || 0) + 2 };
    p.money += a.amount;
    msg = "menerima pinjaman " + a.amount;
  } else if (a.op === "repay" && p.loan && p.money >= p.loan.due) {
    p.money -= p.loan.due;
    p.loan = null;
    msg = "melunasi pinjaman";
  } else if (a.op === "sell" && own && S.level[i]) {
    p.money += eco.sale(S, i);
    S.level[i]--;
    msg = "menjual satu tingkat di " + TILES[i].name;
  } else if (a.op === "pledge" && own && !S.level[i] && !S.pledge[i]) {
    const v = eco.advance(i);
    S.pledge[i] = Math.round(v * 1.15);
    p.money += v;
    msg = "menggadaikan " + TILES[i].name;
  } else if (
    a.op === "redeem" &&
    own &&
    S.pledge[i] &&
    p.money >= S.pledge[i]
  ) {
    p.money -= S.pledge[i];
    delete S.pledge[i];
    msg = "menebus " + TILES[i].name;
  } else if (
    a.op === "auction" &&
    r &&
    own &&
    !S.level[i] &&
    !S.pledge[i] &&
    r.until - Date.now() > 25000
  ) {
    return auction(i, w);
  } else if (a.op === "quit" && r) {
    bankrupt(w);
    msg = "menyatakan bangkrut";
  } else return;
  S.log = p.name + " " + msg + ".";
  settle();
}

function nextTurn() {
  const alive = S.players.filter((p) => !p.out);
  if (alive.length < 2) {
    S.phase = "over";
    S.ask = null;
    say(`${alive[0]?.name} menang!`);
    return;
  }
  if (P(S.turn)) P(S.turn).immune = 0;
  for (let k = 0; k < 24; k++) {
    S.turn = (S.turn + 1) % S.players.length;
    S.tc++;
    const p = P(S.turn);
    if (p.out || p.away) continue;
    if (p.skip) {
      p.skip = 0;
      p.immune = 1;
      say(`${p.name} skip giliran.`);
      continue;
    }
    break;
  }
  S.phase = "roll";
  exchange.mature();
  news();
}
function bankrupt(i) {
  P(i).out = true;
  exchange.remove(i);
  P(i).hand = [];
  S.debt = S.debt.filter((d) => d.from !== i && d.to !== i);
  for (const m of [S.share, S.trap])
    for (const k in m) if (m[k] === i) delete m[k];
  if (S.auction?.leader === i) {
    S.auction.leader = -1;
    S.auction.bid = 0;
    S.auction.min = Math.round(TILES[S.auction.i].price * 0.4);
  }
  for (const t of owned(i)) {
    for (const map of [
      S.owner,
      S.level,
      S.pledge,
      S.paid,
      S.half,
      S.noBuild,
      S.share,
    ])
      delete map[t];
  }
}
function roll() {
  const i = S.turn,
    p = P(i),
    d = [1, 2].map(() => 1 + Math.floor(Math.random() * 6));
  if (p.jail) {
    if (d[0] !== d[1] && --p.jail > 0) {
      S.ev = { n: ++S.n, d, p: i, steps: 0, from: p.pos };
      S.log = `${p.name} masih di penjara.`;
      return nextTurn();
    }
    p.jail = 0;
  }
  const from = p.pos,
    sum = S.slow > S.tc ? Math.ceil((d[0] + d[1]) / 2) : d[0] + d[1];
  S.ev = { n: ++S.n, d, p: i, steps: sum, from };
  S.log = "";
  for (let k = 1; k <= sum; k++) {
    const x = (from + k) % N,
      o = S.trapEnd[x] > S.tc ? S.trap[x] : undefined;
    if (o !== undefined && o !== i) {
      pay(i, o, 60);
      delete S.trap[x];
      say("Kena parkir liar 60.");
    }
  }
  if (from + sum >= N) S.ev.salary = gaji();
  move(i, sum);
  land(i);
}
function land(i, fromCard = false) {
  const p = P(i),
    t = TILES[p.pos];
  say(p.name + " tiba di " + t.name + ".");
  S.phase = "act";
  if (t.type === "tax") {
    const v = eco.tax(S, i, t.tax);
    p.money -= v;
    p.tax = { n: ++S.n, v, title: t.name };
    say("Pajak " + v + ".");
  }
  if (t.type === "gojail") jail(i);
  const o = S.owner[p.pos];
  if (o !== undefined && o !== i) {
    if (!P(o).jail) return duel(i, o, p.pos);
    const r = rent(p.pos);
    pay(i, -1, r);
    say(`${P(o).name} di penjara, sewa ${r} masuk ke bank.`);
  }
  if (!fromCard && t.type === "card" && foes(i).length) draw(t.deck);
  else settle();
}
const REVEAL_MS = 8500;
let secret = [];
function duel(i, o, pos) {
  const key = o + "-" + i;
  let r = Math.min(
    600,
    Math.round(
      rent(pos) * (S.boost[key] ? 1.5 : 1) * (S.promo[pos] === o ? 1.5 : 1),
    ),
  );
  if (!r || exchange.consume(1, o, i)) {
    say("Bebas sewa.");
    return settle();
  }
  delete S.boost[key];
  delete S.promo[pos];
  if (P(i).rebate) {
    P(i).rebate = 0;
    r = Math.max(0, r - 60);
    say("Kupon sewa digunakan.");
    if (!r) return settle();
  }
  S.phase = "duel";
  secret = [];
  S.duel = {
    n: ++S.n,
    a: i,
    b: o,
    pos,
    rent: r,
    stage: "offer",
    until: Date.now() + OFFER_MS,
    picked: [false, false],
    auto: [false, false],
  };
  if (P(o).away) return endDuel(r);
  const n = S.duel.n;
  setTimeout(() => {
    if (S.duel?.n === n && S.duel.stage === "offer") {
      say("Waktu habis, sewa dibayar.");
      endDuel(r);
      broadcast();
    }
  }, OFFER_MS);
}
function endDuel(v) {
  const { a, b, pos } = S.duel,
    x = S.share[pos];
  if (v) {
    pay(a, b, v);
    say(`Sewa ${v} dibayar ke ${P(b).name}.`);
    const part = exchange.consume(2, b, a);
    if (part) {
      const fee = Math.floor(v / 4);
      pay(b, part.b, fee);
      say("Bagi hasil " + fee + " untuk " + P(part.b).name + ".");
    }
    if (x !== undefined) {
      pay(b, x, Math.round(v / 2));
      delete S.share[pos];
    }
  }
  S.duel = null;
  S.phase = "act";
  settle();
}
function duelAct(who, a) {
  const d = S.duel;
  if (!d || a.n !== d.n) return;
  if (d.stage === "offer") {
    if (who !== d.a) return;
    if (!a.v) return endDuel(d.rent);
    d.stage = "pick";
    d.until = Date.now() + PICK_MS;
    setTimeout(() => {
      if (S.duel === d && d.stage === "pick") {
        [0, 1].forEach((k) => {
          if (!d.picked[k]) {
            secret[k] = Math.floor(Math.random() * 3);
            d.picked[k] = d.auto[k] = true;
          }
        });
        reveal();
        broadcast();
      }
    }, PICK_MS);
    return;
  }
  const k = who === d.a ? 0 : who === d.b ? 1 : -1;
  if (d.stage !== "pick" || k < 0 || d.picked[k] || ![0, 1, 2].includes(a.v))
    return;
  secret[k] = a.v;
  d.picked[k] = true;
  if (d.picked[0] && d.picked[1]) reveal();
}
function reveal() {
  const d = S.duel,
    res = (secret[0] - secret[1] + 3) % 3;
  d.stage = "result";
  d.hands = [...secret];
  d.winner = res === 1 ? d.a : res === 2 ? d.b : -1;
  if (d.winner >= 0) P(d.winner).wins = (P(d.winner).wins || 0) + 1;
  S.log = `Duel: ${d.winner < 0 ? "seri" : P(d.winner).name + " menang duel"}.`;
  setTimeout(() => {
    if (S.duel === d) {
      endDuel(res === 1 ? 0 : res === 2 ? d.rent * 2 : d.rent);
      broadcast();
    }
  }, REVEAL_MS);
}
let bag = [];
function news() {
  const round = Math.floor(S.tc / S.players.length);
  if (!round || round % 3 || S.newsRound === round) return;
  bag = bag.filter(
    (e) => e.id !== "banjir" || Object.values(S.level).some(Boolean),
  );
  if (!bag.length)
    bag = shuffle(
      EVENTS.filter(
        (e) => e.id !== "banjir" || Object.values(S.level).some(Boolean),
      ),
    );
  S.newsRound = round;
  S.news = { ...bag.pop() };
  applyEvent(S, S.news);
  say(`Peristiwa Nasional: ${S.news.title}. ${S.news.desc}`);
  if (S.news.id === "pemilu") pemilu();
}
function pemilu() {
  const isles = [
      "Jawa",
      "Sumatera",
      "Kalimantan",
      "Sulawesi",
      "Papua",
      "Nusa",
      "Maluku",
      "Abstain",
    ],
    votes = {};
  const voters = S.players
    .map((p, i) => i)
    .filter((i) => !P(i).out && !P(i).away);
  if (!voters.length) return;
  track();
  S.back = "roll";
  S.phase = "card";
  S.ask = {
    deck: 1,
    label: "Pemilu",
    title: "Pemilu",
    desc: "Pilih pulau yang sewanya naik 2x.",
  };
  const next = (k) => {
    if (k === voters.length) {
      S.news.island = Object.keys(votes).sort(
        (a, b) => votes[b] - votes[a] || Math.random() - 0.5,
      )[0];
      return say(
        S.news.island ? S.news.island + " menang pemilu." : "Semua abstain.",
      );
    }
    ask(
      voters[k],
      isles.map((x) => [
        x,
        () => {
          if (x !== "Abstain") votes[x] = (votes[x] || 0) + 1;
          next(k + 1);
        },
      ]),
    );
  };
  next(0);
}
function missions() {
  if (S.phase === "lobby" || S.phase === "over") return;
  S.players.forEach((p, i) => {
    const m = p.mission;
    if (!m || p.out || !MISSIONS[m.id][2](S, i, TILES, m.base)) return;
    p.money += MISSIONS[m.id][1];
    say(`${p.name} menyelesaikan misi rahasia (+${MISSIONS[m.id][1]})!`);
    p.history.push(m.id);
    assign(S, i, TILES);
  });
}
function leave(seat) {
  const p = P(seat);
  if (!p) return;
  if (S.phase === "lobby") {
    S.players.splice(seat, 1);
    conns.forEach((c) => {
      if (c.seat > seat) c.seat--;
    });
    return;
  }
  p.pid = null;
  if (p.out || S.phase === "over") return;
  const theirTurn = S.turn === seat;
  if (
    S.deal &&
    (S.deal.from === seat ||
      S.deal.to === seat ||
      S.players.filter((p) => !p.out).length <= 2)
  )
    exchange.close("Tawaran dibatalkan.");
  if (S.auction || S.rescue) {
    bankrupt(seat);
    if (S.auction?.seller === seat) closeAuction();
    else settle();
    return;
  }
  if (theirTurn || S.duel?.a === seat || S.duel?.b === seat) {
    if (S.duel || theirTurn) {
      S.duel = null;
      S.ask = null;
      pending = null;
      S.back = null;
      S.phase = "act";
    }
  } else if (S.ask?.who === seat) choose(0);
  S.log = `${p.name} meninggalkan permainan.`;
  bankrupt(seat);
  settle();
}
function reroll(i, yes) {
  const p = P(i);
  if (!p?.reroll || p.out) return;
  p.reroll = false;
  if (!yes) return;
  const history = [...p.history];
  p.history.push(p.mission.id);
  assign(S, i, TILES);
  p.history = history;
}
function addChat(name, text) {
  S.chat = [
    ...(S.chat || []),
    { n: ++S.n, name, text: String(text).slice(0, 120) },
  ].slice(-100);
}
const view = (seat) => ({
  ...S,
  ask:
    S.ask?.deck === 1 &&
    !S.ask.label &&
    !S.ask.stored &&
    S.ask.who !== seat &&
    S.ask.labels.some(
      (l) => l.startsWith("Simpan untuk") || l.startsWith("Ganti "),
    )
      ? {
          ...S.ask,
          title: "Kartu tertutup",
          desc: "Menunggu keputusan pemilik kartu.",
          labels: [],
          rarity: "Rahasia",
        }
      : S.ask,
  sentAt: Date.now(),
  players: S.players.map(
    ({ pid, last, mission, history, tax, money, hand, ...p }, i) =>
      i === seat
        ? { ...p, mission, history, tax, money, hand }
        : S.phase === "over"
          ? { ...p, money }
          : { ...p, money: null },
  ),
});
function act(who, a) {
  if (S.deal && a.type !== "deal" && a.type !== "chat") return;
  if (S.auction || S.rescue || a.type === "bank" || a.type === "bid")
    return finance(who, a);
  if (a.type === "deal") return exchange.submit(who, a);
  if (S.deal) return;
  if (a.type === "play") return playCard(who, a);
  if (a.type === "duel") return duelAct(who, a);
  if (a.type === "reroll") return reroll(who, a.yes);
  if (a.type === "chat") return addChat(P(who)?.name || "Penonton", a.text);
  if (a.type === "start") {
    if (who === 0 && S.phase === "lobby" && S.players.length > 1) {
      S.phase = "roll";
      S.players.forEach((p, i) => {
        p.hand = [];
        p.money = terms(S.players.length)[0];
        p.last = p.money;
        assign(S, i, TILES);
      });
    }
    return;
  }
  if (a.type === "pick") {
    if (who === S.ask?.who && a.n === S.ask.n) choose(a.o);
    return;
  }
  if (who !== S.turn || S.phase === "lobby" || S.phase === "over") return;
  const p = P(who),
    i = p.pos;
  if (a.type === "roll" && S.phase === "roll") roll();
  if (
    a.type === "buy" &&
    S.phase === "act" &&
    TILES[i].type === "city" &&
    S.owner[i] === undefined &&
    p.money >= priceOf(S.news, TILES[i])
  ) {
    p.money -= priceOf(S.news, TILES[i]);
    S.owner[i] = who;
    S.log = `${p.name} membeli ${TILES[i].name}.`;
  }
  if (
    a.type === "build" &&
    ["roll", "act"].includes(S.phase) &&
    S.owner[a.tile] === who &&
    Number.isInteger(a.tile) &&
    eco.allowed(S, a.tile, who) &&
    !(S.noBuild[a.tile] > S.tc) &&
    p.money >= buildCost(a.tile)
  ) {
    (S.paid[a.tile] ??= [])[S.level[a.tile] || 0] = buildCost(a.tile);
    p.money -= buildCost(a.tile);
    p.discount = 0;
    S.level[a.tile] = (S.level[a.tile] || 0) + 1;
    S.log = `${p.name} membangun di ${TILES[a.tile].name}.`;
  }
  if (a.type === "end" && S.phase === "act") {
    if (TILES[i].type === "city" && S.owner[i] === undefined) auction(i);
    else nextTurn();
  }
}

// ---------- Jaringan (PeerJS, host sebagai wasit) ----------
const $ = (id) => document.getElementById(id);
let pid = Math.random().toString(36).slice(2);
try {
  pid = localStorage.getItem("jk-pid") || pid;
  localStorage.setItem("jk-pid", pid);
} catch {}
let isHost = false,
  me = -1,
  conns = [],
  hostConn,
  code;
const clean = (s) =>
  String(s || "Pemain")
    .replace(/[<>&"]/g, "")
    .slice(0, 12);
const addPlayer = (name, l = {}) => {
  let c = TINTS[l.color] ? l.color : 0;
  for (
    let k = 0;
    k < TINTS.length && S.players.some((p) => p.color === TINTS[c]);
    k++
  )
    c = (c + 1) % TINTS.length;
  return (
    S.players.push({
      name: clean(name),
      money: 1500,
      pos: 0,
      jail: 0,
      shape: SHAPES[l.shape] ? l.shape : 0,
      color: TINTS[c],
    }) - 1
  );
};
picker();
function broadcast() {
  if (!S.deal && !S.rescue && !S.auction) missions();
  S.players.forEach((p) => {
    p.d = p.money - (p.last ?? p.money);
    p.last = p.money;
  });
  conns.forEach((c) => c.send({ S: view(c.seat), me: c.seat }));
  receive(view(me));
}
const send = (a) => (isHost ? (act(me, a), broadcast()) : hostConn.send(a));

$("host").onclick = () => {
  code = Math.random().toString(36).slice(2, 7).padEnd(5, "x").toUpperCase();
  setReady(false);
  $("msg").textContent = "Menyambungkan...";
  const peer = new Peer("juragankota7-" + code);
  peer.on("error", (e) => {
    $("msg").textContent =
      "Gagal: " + e.type + ". Muat ulang untuk mencoba lagi.";
    $("retry").hidden = false;
  });
  peer.on("open", () => {
    isHost = true;
    me = addPlayer($("name").value, myLook());
    broadcast();
  });
  peer.on("connection", (c) => {
    c.seat = -1;
    c.on("data", (a) => {
      if (a.type === "hello") {
        const old = S.players.findIndex((p) => p.pid === a.pid && p.away);
        if (!a.watch && old >= 0) {
          c.seat = old;
          P(old).away = 0;
        } else if (!a.watch && S.phase === "lobby" && S.players.length < 8) {
          c.seat = addPlayer(a.name, a.look);
          P(c.seat).pid = a.pid;
        }
        conns.push(c);
      } else if (a.type === "leave") {
        if (c.seat >= 0) {
          const seat = c.seat;
          c.seat = -1;
          leave(seat);
        }
      } else if (a.type === "chat")
        addChat(c.seat >= 0 ? P(c.seat).name : "Penonton", a.text);
      else if (c.seat >= 0 && a.type !== "start") act(c.seat, a);
      broadcast();
    });
    c.on("close", () => {
      conns = conns.filter((x) => x !== c);
      if (c.seat >= 0 && S.phase !== "over") {
        P(c.seat).away = 1;
        if (S.deal && [S.deal.from, S.deal.to].includes(c.seat))
          exchange.close("Tawaran dibatalkan.");
        S.log = `${P(c.seat).name} terputus.`;
        if (S.turn === c.seat && ["roll", "act"].includes(S.phase)) nextTurn();
      }
      broadcast();
    });
  });
};
function join(watch) {
  code = $("code").value.trim().toUpperCase();
  if (!code) return ($("msg").textContent = "Isi kode ruang dulu.");
  setReady(false);
  $("msg").textContent = "Menyambungkan...";
  const peer = new Peer();
  peer.on("error", (e) => {
    $("msg").textContent =
      e.type === "peer-unavailable"
        ? "Ruang tidak ditemukan. Cek kodenya."
        : "Koneksi terganggu. Periksa jaringan.";
    setReady(true);
  });
  peer.on("open", () => {
    hostConn = peer.connect("juragankota7-" + code, { reliable: true });
    hostConn.on("open", () =>
      hostConn.send({
        type: "hello",
        name: $("name").value,
        watch,
        pid,
        look: myLook(),
      }),
    );
    hostConn.on("data", (m) => {
      me = m.me;
      receive(m.S);
    });
    hostConn.on("close", () =>
      alert("Koneksi terputus. Muat ulang lalu gabung dengan kode yang sama."),
    );
  });
}
let armed;
$("leave").onclick = () => {
  const b = $("leave");
  if (!armed) {
    b.textContent = isHost ? "Akhiri untuk semua?" : "Yakin keluar?";
    armed = setTimeout(() => {
      armed = 0;
      b.textContent = "🚪 Keluar";
    }, 3000);
    return;
  }
  if (!isHost) send({ type: "leave" });
  setTimeout(() => location.reload(), 600);
};
$("join").onclick = () => join(false);
["yes", "no"].forEach(
  (k) =>
    ($("reroll-" + k).onclick = () => {
      $("reroll").hidden = true;
      send({ type: "reroll", yes: k === "yes" });
    }),
);
$("watch").onclick = () => join(true);

// ---------- Adegan 3D ----------
const PROV_ICON = Object.fromEntries(
  PROV.map(([n], i) => [
    n,
    [
      ..."🍵🛕👑🌋🦎🏍🌺🐘🧭🦏🦜🏔🌴🛶🐃⛵🐚🌽🛺🌰🔥💎🛢🐠🌿🚤🐦🌉🚢🕌🐟🥥⛏🌄🥁🦌🗻🏙",
    ][i],
  ]),
);
const CARD_ICON = Object.fromEntries(
  "Ugal-ugalan:🚗,Kambing lepas:🐐,Motor pinjaman:🛵,Salah transfer:💸,Kena tilang:🚓,Tumbang:🤒,Hajatan:🎪,Arisan RT:🫙,Ulang tahun:🎂,Karaoke malam:🎤,Bonus THR:🧧,Dompet nyasar:👛,Doorprize jalan sehat:🎁,Banjir kiriman:🌊,Dikejar anjing:🐕,Mudik:🚌,Salah gerebek:🚨,Sumbangan 17-an:🎏,Sunatan massal:🤝,Hujan deras:🌧️,Sengketa lahan:⚖️,Sabotase:🔨,Gosip berhantu:👻,Tukar jalur:🔀,Lapor pajak:🧾,Calo tanah:🗺️,Pengacara kondang:👔,Asuransi:🛡️,Patungan usaha:🏪,Minta tolong:🙏,Tukar guling:🔁,Serangan fajar:🌅,Orang dalam:🕴️,Parkir liar:🅿️,Pinjam nama:🪪,Demo warga:📢,Lelang dadakan:🏷️,Pelicin proyek:🏗️,Adu nyali:🎲,Putar balik:↩️,Warung laris:🍜,Ban bocor:🛞,Musim kondangan:💌,Undian sembako:🛍️,Pipa bocor:🚰,Ditraktir sultan:🍛,Salah naik angkot:🚐,Cicilan jatuh tempo:📅,Panjat pinang:🌴,Kerja bakti:🧹,Copet pasar:🫳,Surat kaleng:✉️,Penggusuran:🚜,Endorse paksa:🤳,Salah alamat:🧭,Arisan bodong:🕳️,Renovasi gratis:🧱,Penagih utang:📒,Tutup akses:⛔,Bagi rata:🍰"
    .split(",")
    .map((x) => x.split(":")),
);
await loadCollection();
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
function skyGradient(top, horizon) {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 512;
  const g = c.getContext("2d"),
    gradient = g.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, top);
  gradient.addColorStop(0.45, horizon);
  gradient.addColorStop(1, horizon);
  g.fillStyle = gradient;
  g.fillRect(0, 0, 4, 512);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
const morning = skyGradient("#62b3d0", "#ffefd3"),
  evening = skyGradient("#393466", "#f99057");
scene.background = morning;
scene.fog = new THREE.Fog("#174343", 110, 260);
const camera = new THREE.PerspectiveCamera(
  40,
  innerWidth / innerHeight,
  0.5,
  400,
);
camera.position.set(0, 36, 38);
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enabled = false;
orbit.maxPolarAngle = 1.4;
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
const sky = new THREE.HemisphereLight("#e8f3ff", "#8a7358", 1.65);
scene.add(sky);
const sun = new THREE.DirectionalLight("#ffebc9", 2.3);
sun.position.set(14, 26, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, {
  left: -24,
  right: 24,
  top: 24,
  bottom: -24,
});
sun.shadow.camera.updateProjectionMatrix();
scene.add(sun);
const periods = [
  ["Siang", morning, 0xffedcf, 2.9, 14, 26, 0xd9efff, 1.16],
  ["Senja", evening, 0xffa15a, 1.95, -21, 9, 0xffc9b1, 0.76],
  [
    "Malam",
    skyGradient("#050e22", "#47547d"),
    0x99bfff,
    0.66,
    -12,
    22,
    0x8d9ded,
    0.57,
  ],
  [
    "Pagi",
    skyGradient("#6fabc8", "#ffce91"),
    0xffcb86,
    1.9,
    22,
    12,
    0xbad6f0,
    0.98,
  ],
];
let hour = 0,
  auto = false,
  since = 0;
const footlights = [-5.5, 0, 5.5].map((x) => {
  const light = new THREE.PointLight(0xffb453, 18, 8, 2);
  light.position.set(x, 3, 10.65);
  light.visible = false;
  scene.add(light);
  return light;
});
function setPeriod(q) {
  hour = q;
  const [name, bg, c, k, x, y, ambient, amount] = periods[q];
  scene.background = q === 0 ? environment : bg;
  scene.backgroundBlurriness = q === 0 ? 0.31 : 0;
  scene.backgroundIntensity = 1.15;
  sky.color.set(ambient);
  sky.intensity = amount;
  sun.color.set(c);
  sun.intensity = k;
  sun.position.set(x, y, 10);
  footlights.forEach((l) => (l.visible = q === 1 || q === 2));
  scene.traverse((o) => {
    if (o.material?.userData?.window)
      o.material.emissiveIntensity = [0, 0.48, 1.32, 0.12][q];
  });
  $("light").textContent = "Suasana: " + name;
}
$("light").onclick = () => {
  since = performance.now();
  setPeriod((hour + 1) % 4);
};
$("cycle").onclick = () => {
  auto = !auto;
  since = performance.now();
  $("cycle").textContent = "Siklus waktu: " + (auto ? "aktif" : "mati");
};

function mesh(geo, color, x = 0, y = 0, z = 0, parent = scene) {
  const m = new THREE.Mesh(
    geo,
    color.isMaterial ? color : new THREE.MeshStandardMaterial({ color }),
  );
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
function textMat(lines, bg, band, size = 256) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  g.fillStyle = bg;
  g.fillRect(0, 0, size, size);
  if (band) {
    g.fillStyle = band;
    g.fillRect(0, 0, size, 60);
  }
  g.fillStyle = "#10222f";
  g.textAlign = "center";
  g.font = `700 ${size / 7}px sans-serif`;
  if (size > 128) {
    g.font = `${size / 3.4}px sans-serif`;
    g.fillText(lines[0], size / 2, size * 0.46);
    g.font = `700 ${size / 8}px sans-serif`;
    lines
      .slice(1)
      .forEach((l, i) =>
        g.fillText(l, size / 2, size * 0.63 + (i * size) / 7, size - 16),
      );
  } else
    lines.forEach((l, i) =>
      g.fillText(l, size / 2, size / 2 + (i * size) / 5, size - 16),
    );
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  return size > 128
    ? new THREE.MeshBasicMaterial({ map, color: "#d6d6d6" })
    : new THREE.MeshStandardMaterial({ map, color: "#c4c4c4" });
}
const xz = (i) => {
  const k = (i % SIDE) * 2,
    e = SIDE;
  return [
    [e - k, e],
    [-e, e - k],
    [-e + k, -e],
    [e, -e + k],
  ][Math.floor(i / SIDE)];
};
await Promise.race([
  document.fonts.load('800 72px "Plus Jakarta Sans"').catch(() => {}),
  new Promise((r) => setTimeout(r, 1200)),
]);
const board = buildBoard(scene, { TILES, xz, COLORS, icons: PROV_ICON });
const animateCity = buildCity(scene, mesh, box);
const updateCollection = furnish(scene);
const animatePeople = life(scene);
const paint = createGraphics(renderer, scene, camera);
setPeriod(0);
portrait(renderer, scene.environment);
const draw3d = (t, active) => {
  if (auto && t - since > 60000) {
    since = t;
    setPeriod((hour + 1) % 4);
  }
  const dt = reduced ? 0 : t;
  updateCollection(dt, camera);
  animatePeople(dt, camera, scene.userData.low);
  animateCity(dt);
  board(dt, active);
  paint(dt, active);
};

// Punggung kartu dengan bingkai cetak emas.
for (const [color, x] of [
  ["#a22d3d", -5.4],
  ["#543485", 5.4],
]) {
  mesh(box(1.6, 0.42, 2.3), "#eddcba", x, 0.23, 4.6);
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 368;
  const g = canvas.getContext("2d");
  g.fillStyle = color;
  g.fillRect(0, 0, 256, 368);
  g.strokeStyle = "#ffe09b";
  g.lineWidth = 5;
  g.strokeRect(10, 10, 236, 348);
  g.strokeRect(21, 21, 214, 326);
  g.translate(128, 184);
  for (let n = 0; n < 12; n++) {
    g.rotate(Math.PI / 6);
    g.beginPath();
    g.ellipse(0, 36, 20, 52, 0, 0, Math.PI * 2);
    g.stroke();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const top = mesh(
    new THREE.PlaneGeometry(1.6, 2.3),
    new THREE.MeshStandardMaterial({ map }),
    x,
    0.445,
    4.6,
  );
  top.rotation.x = -Math.PI / 2;
}
const faces = [1, 6, 2, 5, 3, 4].map((v) =>
  textMat([["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"][v - 1]], "#fff", null, 128),
);
faces.forEach((m) => {
  const c = m.map.image,
    g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#10222f";
  const v = [1, 6, 2, 5, 3, 4][faces.indexOf(m)],
    P = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8],
    };
  P[v].forEach((n) => {
    g.beginPath();
    g.arc(28 + (n % 3) * 36, 28 + Math.floor(n / 3) * 36, 12, 0, 7);
    g.fill();
  });
  m.map.needsUpdate = true;
});
const dice = [-1, 1].map((x) => {
  const d = mesh(box(1.1, 1.1, 1.1), "#fff", x, 4.2, 4.5);
  d.material = faces;
  d.visible = false;
  return d;
});
const H = Math.PI / 2,
  ROT = [
    [0, 0, H],
    [0, 0, 0],
    [-H, 0, 0],
    [H, 0, 0],
    [Math.PI, 0, 0],
    [0, 0, -H],
  ];

const tokens = [],
  houses = {},
  marks = {};
const PC = ["#e63946", "#2196f3", "#ffbe0b", "#8338ec", "#06d6a0", "#fb5607"];
const spot = (pos, p) => {
  const [x, z] = xz(pos);
  return new THREE.Vector3(
    x - 0.6 + (p % 4) * 0.4,
    0.2,
    z + 0.1 + Math.floor(p / 4) * 0.5,
  );
};
function syncScene(s) {
  s.players.forEach((pl, p) => {
    PC[p] = pl.color;
    if (!tokens[p]) {
      const g = new THREE.Group();
      figure(THREE, mesh, g, pl.shape, pl.color);
      scene.add(g);
      tokens[p] = g;
    }
    tokens[p].visible = !pl.out;
    tokens[p].position.copy(spot(pl.pos, p));
  });
  TILES.forEach((t, i) => {
    const o = s.owner[i],
      [x, z] = xz(i);
    if (marks[i]) {
      scene.remove(marks[i]);
      delete marks[i];
    }
    if (o === undefined) {
      if (houses[i]) {
        scene.remove(houses[i]);
        delete houses[i];
      }
      return;
    }
    marks[i] = mesh(
      box(1.7, 0.09, 0.17),
      s.pledge[i] ? "#555555" : PC[o],
      x,
      0.24,
      z + 0.86,
    );
    const lv = s.level[i] || 0;
    if (houses[i]?.userData.lv === lv) return;
    if (houses[i]) scene.remove(houses[i]);
    const g = (houses[i] = new THREE.Group());
    g.userData.lv = lv;
    scene.add(g);
    for (let h = 0; h < lv; h++) {
      mesh(
        box(0.4, 0.4, 0.4),
        "#2a9d5c",
        x - 0.66 + h * 0.44,
        0.4,
        z - 0.65,
        g,
      );
      mesh(
        new THREE.ConeGeometry(0.34, 0.3, 4),
        "#d7263d",
        x - 0.66 + h * 0.44,
        0.75,
        z - 0.65,
        g,
      ).rotation.y = H / 2;
    }
  });
}

// ---------- Animasi & kamera sinematik ----------
let focus = null,
  cinematic = true,
  speed = 1;
const tempos = [
  ["Santai", 1],
  ["Normal", 1.32],
  ["Cepat", 1.85],
];
let tempo = 0;
try {
  tempo = Math.max(
    0,
    tempos.findIndex(([label]) => label === localStorage.getItem("jk-tempo")),
  );
} catch {}
function applyTempo() {
  const [label, factor] = tempos[tempo];
  speed = factor;
  $("speed").textContent = "Tempo: " + label;
  document.documentElement.style.setProperty("--pace", String(factor));
}
applyTempo();
$("speed").onclick = () => {
  tempo = (tempo + 1) % tempos.length;
  applyTempo();
  try {
    localStorage.setItem("jk-tempo", tempos[tempo][0]);
  } catch {}
};
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pause = (ms) => tween(ms, () => {});
const tween = (ms, fn) =>
  new Promise((done) => {
    const t0 = performance.now();
    (function f() {
      const k = Math.min(
        1,
        (performance.now() - t0) / (reduced ? 1 : ms / speed),
      );
      fn(k);
      k < 1 ? requestAnimationFrame(f) : done();
    })();
  });
async function animate(ev) {
  focus = new THREE.Vector3(0, 2, 4.5);
  dice.forEach((d) => (d.visible = true));
  await pause(650);
  await tween(1850, (k) =>
    dice.forEach((d, j) => {
      const [rx, ry, rz] = ROT[ev.d[j] - 1],
        spin = (1 - k) ** 2 * 14;
      d.rotation.set(rx + spin, ry, rz + spin * (j ? -1 : 1));
      d.position.y = 0.6 + 5 * (1 - k) * Math.abs(Math.cos(k * 8));
    }),
  );
  $("actions").textContent =
    "Dadu " + ev.d.join(" + ") + " · " + ev.steps + " langkah";
  await pause(1500);
  const tk = tokens[ev.p];
  if (ev.steps) {
    focus = tk.position;
    await pause(1100);
  }
  for (let n = 1; n <= ev.steps; n++) {
    const a = spot((ev.from + n - 1) % N, ev.p),
      b = spot((ev.from + n) % N, ev.p);
    focus = tk.position;
    await tween(490, (k) => {
      tk.position.lerpVectors(a, b, k);
      tk.position.y += Math.sin(k * Math.PI) * 0.82;
    });
    if (ev.salary && (ev.from + n) % N === 0) {
      banner(`💰 Gajian! +${ev.salary}`);
      await coins(-1, ev.p);
      await tween(900, () => {});
    }
  }
  if (ev.steps) anim.wave(tk.position.clone(), PC[ev.p], 1.8);
  await pause(1400);
  dice.forEach((d) => (d.visible = false));
  focus = null;
}
const home = () => document.body.classList.contains("home");
function frame() {
  camera.clearViewOffset();
  if (home() && innerWidth > 800)
    camera.setViewOffset(
      innerWidth,
      innerHeight,
      -innerWidth * 0.16,
      0,
      innerWidth,
      innerHeight,
    );
}
frame();
addEventListener("resize", frame);
orbit.minDistance = 8;
orbit.maxDistance = 135;
let flight;
orbit.addEventListener("start", () => {
  flight = null;
});
function tourTo(target, position) {
  flight = {
    from: camera.position.clone(),
    start: orbit.target.clone(),
    target,
    position,
    height: Math.min(12, camera.position.distanceTo(position) * 0.42),
    time: performance.now(),
    duration: 1850 / speed,
  };
  if (reduced) updateTour(Infinity);
}
function updateTour(t) {
  if (!flight) return;
  const f = flight,
    k = Math.min(1, Math.max(0, (t - f.time) / f.duration)),
    u = k * k * (3 - 2 * k);
  orbit.target.lerpVectors(f.start, f.target, u);
  camera.position.lerpVectors(f.from, f.position, u);
  camera.position.y += 4 * u * (1 - u) * f.height;
  if (k === 1) flight = null;
}
$("detail").onchange = () => {
  const choice = $("detail").value;
  sample.visible = choice === "pawn";
  if (!choice) return setTourView(false);
  const [x, y, z, dx, dy, dz] = {
    park: [9.65, 1.03, 5.3, 3.05, 2.55, 3.14],
    shops: [-3.26, 0.68, -20.4, 2.1, 2.32, 6.17],
    pawn: [3, 1, 13, 1, 1.24, 3.5],
    boat: [0, 1.63, -2.91, -0.6, 2.67, -6.43],
    mask: [5.9, 1.61, -3.46, -2, 1.15, 5.8],
    music: [-5.7, 1.42, -3.36, 2.6, 1.32, 5.3],
    street: [2, 0.38, -19.3, 4, 3.75, 7],
    tile: [4, 0.16, 13, 0, 5.2, 3.4],
    stage: [0, 2, 8.6, 0.55, 2.65, 10.2],
    gong: [-5.6, 1.6, 8.5, 1.7, 1.8, 7],
    blade: [5.6, 1.6, 8.5, -1.7, 1.8, 7],
    city: [0, 1.6, -8, -1, 4, 9],
    hall: [-7, 1.26, -7, 4.77, 3.32, 2.58],
    market: [-9, 1, -20.5, 3, 2.5, 9],
  }[choice];
  const target = new THREE.Vector3(x, y, z);
  tourTo(
    target,
    new THREE.Vector3(dx, dy, dz)
      .multiplyScalar(Math.max(1, 0.95 / camera.aspect))
      .add(target),
  );
};
const sample = new THREE.Group();
sample.position.set(3, 0.21, 13);
sample.visible = false;
scene.add(sample);
function setTourView(top) {
  sample.visible = false;
  $("detail").value = "";
  orbit.minDistance = 4;
  tourTo(
    new THREE.Vector3(),
    new THREE.Vector3(0, top ? 47 : 43, top ? 0.01 : 29).multiplyScalar(
      Math.max(1, 1.15 / camera.aspect),
    ),
  );
}
$("preview").onclick = () => {
  document.body.classList.replace("home", "explore");
  $("lobby").hidden = true;
  $("tour").hidden = false;
  frame();
  cinematic = false;
  orbit.enabled = true;
  orbit.enablePan = false;
  sample.children.forEach((m) => {
    if (!m.userData.sharedGeometry) m.geometry.dispose();
    m.material.dispose();
  });
  sample.clear();
  const selected = myLook();
  figure(THREE, mesh, sample, selected.shape, TINTS[selected.color]);
  orbit.target.set(0, 0.5, 0);
  setTourView(false);
};
$("above").onclick = () => setTourView(true);
$("reset").onclick = () => setTourView(false);
$("back").onclick = () => {
  flight = null;
  sample.visible = false;
  document.body.classList.replace("explore", "home");
  $("lobby").hidden = false;
  $("tour").hidden = true;
  cinematic = true;
  orbit.enabled = false;
  orbit.enablePan = true;
  orbit.minDistance = 8;
  orbit.target.set(0, 0, 0);
  frame();
};
const clock = new THREE.Clock(),
  look = new THREE.Vector3(),
  want = new THREE.Vector3();
let lastLobbyFrame = -Infinity;
renderer.setAnimationLoop((t) => {
  if (home()) {
    if (t - lastLobbyFrame < 1000 / 30) return;
    lastLobbyFrame = t;
    const a = 0.37 + (reduced ? 0 : Math.sin(t / 24000) * 0.09);
    camera.position.set(28 * Math.sin(a), 19, 28 * Math.cos(a));
    camera.lookAt(0, 0.5, 0);
    return draw3d(t, null);
  }
  if (!cinematic)
    return (
      updateTour(t),
      orbit.update(),
      draw3d(
        t,
        tokens[S.turn]?.visible && S.phase !== "lobby"
          ? tokens[S.turn].position
          : null,
      )
    );
  if (focus && !reduced)
    want.set(focus.x * 1.1, focus.y + 11, focus.z * 1.1 + 10);
  else {
    const a = reduced ? 0 : Math.sin(t / 11000) * 0.09,
      d = 51 * Math.min(2.3, Math.max(1, 1.5 / camera.aspect));
    want.set(Math.sin(a) * d * 0.55, d * 0.83, Math.cos(a) * d * 0.55);
  }
  const dt = Math.min(0.05, clock.getDelta());
  camera.position.lerp(want, 1 - Math.exp(-1.55 * speed * dt));
  look.lerp(
    (!reduced && focus) || new THREE.Vector3(0, 0, 2.8),
    1 - Math.exp(-2.25 * speed * dt),
  );
  camera.lookAt(look);
  draw3d(
    t,
    tokens[S.turn]?.visible && S.phase !== "lobby"
      ? tokens[S.turn].position
      : null,
  );
});
$("cam").onclick = () => {
  cinematic = !cinematic;
  orbit.enabled = !cinematic;
  orbit.target.copy(look);
  $("cam").textContent =
    "Kamera: " + (cinematic ? "sinematik" : "bebas (geser)");
};

// ---------- Antarmuka ----------
const anim = createAnim({
  scene,
  tween,
  xz,
  houses,
  marks,
  PC,
  setFocus: (v) => {
    focus = v;
  },
});
let prevState = null;
let queue = Promise.resolve(),
  lastEv = 0,
  first = true,
  money = [],
  cardTitle = "",
  deadline = 0,
  paidEv = 0,
  taxN = 0,
  lastLog = "";
const anchor = (i) =>
  i < 0 ? new THREE.Vector3(0, 1, 0) : tokens[i].position.clone().setY(1.4);
const coinGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.08, 20);
function coins(a, b) {
  const from = anchor(a),
    to = anchor(b);
  return Promise.all(
    [0, 1, 2, 3, 4].map((n) => {
      const c = mesh(coinGeo, "#f2b134");
      return tween(1450 + n * 155, (k) => {
        c.position.lerpVectors(from, to, k);
        c.position.y += Math.sin(k * Math.PI) * 3;
        c.rotation.x = k * 12;
      }).then(() => scene.remove(c));
    }),
  );
}
function banner(t) {
  const b = $("banner");
  b.textContent = duit(t);
  b.classList.remove("show");
  void b.offsetWidth;
  b.classList.add("show");
}
function receive(state) {
  const s = structuredClone(state);
  const timed = s.deal || s.auction || s.rescue || s.ask || s.duel;
  if (timed)
    s.localEnd = performance.now() + Math.max(0, timed.until - s.sentAt);
  chat(s.chat, send);
  queue = queue
    .then(async () => {
      document.body.classList.remove("home");
      camera.clearViewOffset();
      $("lobby").hidden = true;
      $("players").hidden =
        $("actions").hidden =
        $("cam").hidden =
        $("speed").hidden =
        $("leave").hidden =
          false;
      $("hud").inert = true;
      $("sheet").inert = true;
      if (s.auction || s.rescue || s.ask || s.duel || s.deal)
        $("guide").close();
      if (!s.ask) $("card").hidden = true;
      if (!s.duel) $("duel").hidden = true;
      if (s.deal || s.ask || s.duel || s.ev?.n !== lastEv)
        $("result").hidden = true;
      if (s.ev && s.ev.n !== lastEv) {
        lastEv = s.ev.n;
        if (!first && tokens[s.ev.p]) {
          $("card").hidden = true;
          $("actions").textContent =
            `${s.players[s.ev.p].name} melempar dadu...`;
          await animate(s.ev);
        }
      }
      if (
        s.ask &&
        !s.ask.label &&
        !s.ask.stored &&
        s.ask.title !== cardTitle &&
        !reduced &&
        s.localEnd - performance.now() > 12000
      ) {
        const deck = $("shuffle");
        deck.querySelector("b").textContent =
          "Mengocok kartu " + ["Nasib", "Siasat"][s.ask.deck];
        deck.hidden = false;
        await pause(2100);
        deck.hidden = true;
      }
      syncScene(s);
      const diff = s.players.map((p) => p.d || 0);
      const paid = diff.map((v, i) =>
        i === s.ev?.p && s.ev.n !== paidEv ? v - (s.ev.salary || 0) : v,
      );
      paidEv = s.ev?.n;
      const lose = paid.flatMap((v, i) => (v < 0 ? [i] : [])),
        gain = paid.flatMap((v, i) => (v > 0 ? [i] : []));
      if ((lose.length || gain.length) && !first) {
        $("info").hidden = true;
        $("actions").textContent = paid
          .flatMap((v, i) =>
            v ? [s.players[i].name + " " + (v > 0 ? "+" : "") + rp(v)] : [],
          )
          .join("   ·   ");
      }
      if (lose.length || gain.length)
        await Promise.all(
          Array.from({ length: Math.max(lose.length, gain.length) }, (_, k) =>
            coins(lose[k] ?? lose[0] ?? -1, gain[k] ?? gain[0] ?? -1),
          ),
        );
      gain.forEach((i) => anim.burst(anchor(i), "#ffd54a", 16));
      if (me >= 0 && paid[me] && !first)
        anim.float(
          anchor(me),
          (paid[me] > 0 ? "+" : "") + rp(paid[me]),
          paid[me] > 0 ? "#7ee2a8" : "#ff8d7a",
        );
      if (prevState && !first) {
        if (
          JSON.stringify([prevState.owner, prevState.level]) !==
          JSON.stringify([s.owner, s.level])
        )
          $("info").hidden = true;
        await anim.changes(prevState, s);
      }
      prevState = s;
      const hit = ["menang!", "bangkrut", "membeli", "penjara", "skip"].find(
        (w) => s.log.includes(w),
      );
      if (hit && !first && s.log !== lastLog)
        banner(s.log.split(". ").find((x) => x.includes(hit)) || s.log);
      lastLog = s.log;
      first = false;
      ui(s, diff);
    })
    .catch(console.error)
    .finally(() => {
      $("hud").inert = false;
      $("sheet").inert = false;
    });
}
function tick() {
  const left = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
  for (const id of ["timer", "duelTimer"])
    if ($(id)) $(id).textContent = left + " dtk";
}
setInterval(tick, 250);
let closedInfo = "",
  lastState;
function info(s, tile) {
  lastState = s;
  const el = $("info"),
    p = s.players[s.turn],
    i = tile ?? p?.pos,
    t = TILES[i],
    key = s.ev?.n + ":" + i;
  el.hidden = !(
    tile !== undefined ||
    (s.phase === "act" && !s.ask && t?.type === "city" && closedInfo !== key)
  );
  if (el.hidden) return;
  const o = s.owner[i],
    lv = s.level[i] || 0;
  const rows = [
    ["Harga beli", priceOf(s.news, t)],
    ["Sewa kini", eco.rent(s, i)],
    ...stages.slice(1).map((name, l) => [name, eco.rent(s, i, l + 1)]),
  ];
  if (lv < 4) rows.push(["Biaya tingkat berikut", eco.cost(s, i)]);
  if (s.pledge[i]) rows.push(["Tebus gadai", s.pledge[i]]);
  el.style.setProperty("--warna", COLORS[t.group]);
  el.innerHTML = `<div class="band"><small>${regions[t.group][0]} · ${t.sector}</small><h2>${t.name}</h2></div><p>${o === undefined ? "Belum ada pemilik" : `Milik ${s.players[o].name}, ${lv} bangunan`}</p>
    <dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${rp(v)}</dd>`).join("")}</dl><small>Kelompok: ${TILES.filter(
      (x) => x.group === t.group,
    )
      .map((x) => x.name)
      .join(", ")}</small>`;
  const add = (label, fn) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn;
    el.append(b);
  };
  if (tile === undefined && me === s.turn && o === undefined) {
    if (p.money >= priceOf(s.news, t))
      add(`Beli (${rp(priceOf(s.news, t))})`, () => {
        closedInfo = key;
        el.hidden = true;
        send({ type: "buy" });
      });
    add("Lewati & lelang", () => send({ type: "end" }));
  }
  add("Tutup", () => {
    if (tile === undefined) closedInfo = key;
    el.hidden = true;
  });
}
const hudCtx = {
  center,
  deck: DECKS[1],
  TILES,
  COLORS,
  PC,
  send,
  me: () => me,
  ICON: (i) => PROV_ICON[TILES[i].name],
  eco,
  bank,
  stages,
  showTile: (i) => {
    info(lastState, i);
    anim.select(i);
  },
  showHere: () => {
    closedInfo = "";
    info(lastState);
  },
};
const NEWS_ICON = {
  mudik: "🚌",
  libur: "🏖️",
  krisis: "📉",
  subsidi: "🏗️",
  panen: "🌾",
  blt: "🤲",
  pajak: "🧾",
  banjir: "🌊",
  lebaran: "🕌",
  agustus: "🎏",
  pemilu: "🗳️",
  bbm: "⛽",
  kemarau: "☀️",
  asap: "🌫️",
  motogp: "🏍️",
  ikn: "🏛️",
  harbolnas: "🛒",
  nyepi: "🕯️",
};
let shownNews = 0;
function peristiwa(s) {
  const box = $("news"),
    n = s.news;
  box.hidden = !n;
  if (!n) return;
  const once = [
    "panen",
    "blt",
    "pajak",
    "banjir",
    "lebaran",
    "agustus",
  ].includes(n.id);
  box.innerHTML = duit(
    `<b>${NEWS_ICON[n.id]} ${n.title}</b><span>${n.desc}${n.island ? ` Terpilih: ${n.island}.` : ""}</span><small>${once ? "Sudah diterapkan" : `Berlaku sampai putaran ${s.newsRound + 3}`}</small>`,
  );
  if (shownNews === s.newsRound) return;
  shownNews = s.newsRound;
  const a = $("announce");
  a.innerHTML = duit(
    `<i>${NEWS_ICON[n.id]}</i><small>PERISTIWA NASIONAL</small><h2>${n.title}</h2><p>${n.desc}</p>`,
  );
  a.classList.remove("show");
  void a.offsetWidth;
  a.classList.add("show");
}
function ui(s, diff) {
  if (!isHost) S = s;
  const badge = (p) =>
    [
      "ins:asuransi",
      "law:pengacara",
      "vote:serangan fajar",
      "inside:orang dalam",
      "ref:putar balik",
      "jail:penjara",
      "skip:sakit",
      "away:terputus",
    ]
      .map((x) => x.split(":"))
      .filter(([k]) => p[k])
      .map(([, v]) => v)
      .join(", ");
  $("players").innerHTML =
    `<small>Ruang ${code}</small>` +
    s.players
      .map(
        (p, i) =>
          `<div class="p${i === s.turn && s.phase !== "lobby" ? " turn" : ""}"><span class="av" style="background:${PC[i]}">${SHAPES[p.shape][1]}</span><span>${p.name}${i === me ? " (kamu)" : ""}<small>${[`${Object.values(s.owner).filter((o) => o === i).length} tanah`, badge(p)].filter(Boolean).join(" · ")}</small></span><span><b>${p.out ? "gugur" : p.money == null ? "🔒" : rp(p.money)}</b>${diff[i] && p.money != null ? ` <em>${diff[i] > 0 ? "+" : ""}${rp(diff[i])}</em>` : ""}</span></div>`,
      )
      .join("");
  const el = $("actions"),
    card = $("card");
  el.innerHTML = "";
  card.innerHTML = "";
  const add = (tag, text, parent = el) => {
    const d = document.createElement(tag);
    d.textContent = duit(text);
    parent.append(d);
    return d;
  };
  const btn = (label, a, parent) => {
    const b = add("button", label, parent);
    b.onclick = () => {
      b.disabled = true;
      send(a);
    };
  };
  const q = s.ask;
  card.hidden = !q;
  info(s);
  hud(hudCtx, s);
  market(hudCtx, s);
  center.sync(hudCtx, s);
  peristiwa(s);
  if (s.ask || s.duel) deadline = s.localEnd;
  fx.duel(hudCtx, s);
  tick();
  fx.result(hudCtx, s);
  const box = $("reroll"),
    mine = s.players[me];
  box.hidden = !(
    mine?.reroll &&
    !s.ask &&
    !s.duel &&
    !mine.out &&
    s.phase !== "over"
  );
  if (!box.hidden)
    box.querySelector("p").textContent = duit(
      `Misimu: ${MISSIONS[mine.mission.id][0]} (+${MISSIONS[mine.mission.id][1]})`,
    );
  const tax = me >= 0 && s.players[me].tax;
  if (tax && tax.n !== taxN) {
    taxN = tax.n;
    fx.notice(
      `<small>${tax.title}</small><h2>${rp(tax.v)}</h2><p>Telah dipotong dari kas</p>`,
    );
  }
  side(hudCtx, s);
  const turn = s.players[s.turn],
    bar = $("status"),
    playing = s.phase !== "lobby" && s.phase !== "over";
  bar.classList.toggle("mine", playing && me === s.turn);
  bar.innerHTML =
    s.phase === "lobby"
      ? "Menunggu pemain"
      : s.phase === "over"
        ? "Permainan selesai"
        : `<i style="background:${turn.color}"></i>${me === s.turn ? "Giliranmu!" : `Giliran ${turn.name}`} · Putaran ${Math.floor(s.tc / s.players.length) + 1}`;
  if (!q) cardTitle = "";
  if (s.phase === "lobby") {
    add("div", `Bagikan kode ${code}. ${s.players.length}/8 pemain.`);
    if (isHost && s.players.length > 1)
      btn("Mulai permainan", { type: "start" });
    return;
  }
  if (s.log) add("div", s.log);
  if (q) {
    card.className =
      "panel deck" + q.deck + (q.title !== cardTitle ? " flip" : "");
    cardTitle = q.title;
    add(
      "small",
      q.label || ["Nasib", "Siasat"][q.deck] + " · " + q.rarity,
      card,
    );
    add(
      "div",
      CARD_ICON[q.title] || (q.title === "Pemilu" ? "🗳️" : "🔁"),
      card,
    ).className = "art";
    add("h2", q.title, card);
    add("p", q.desc, card);
    add("p", `${s.players[q.who].name} memilih`, card);
    add("b", "", card).id = "timer";
    tick();
    const list = add("div", "", card);
    q.labels.forEach((l, o) => {
      if (me === q.who) btn(l, { type: "pick", o, n: q.n }, list);
      else add("div", l, list);
    });
    return;
  }
}

const launch = ["host", "watch", "join", "preview"].map((id) => $(id));
function setReady(ready) {
  launch.forEach((button) => (button.disabled = !ready));
}
$("msg").textContent = "";
setReady(true);
renderer.domElement.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  setReady(false);
  $("msg").textContent = "Grafis terputus. Menunggu pemulihan…";
  $("retry").hidden = false;
});
renderer.domElement.addEventListener("webglcontextrestored", () => {
  setReady(true);
  $("msg").textContent = "";
  $("retry").hidden = true;
});
