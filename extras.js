// Peristiwa Nasional, Misi Rahasia, panel kartu, dan chat.
import { duit } from "./money.js";
export const island = (n) =>
  /^Jawa|Jakarta|Yogya|Banten/.test(n)
    ? "Jawa"
    : /Kalimantan/.test(n)
      ? "Kalimantan"
      : /Sulawesi|Gorontalo/.test(n)
        ? "Sulawesi"
        : /Papua/.test(n)
          ? "Papua"
          : /Maluku/.test(n)
            ? "Maluku"
            : /Bali|Nusa/.test(n)
              ? "Nusa"
              : "Sumatera";
export const EVENTS = [
  { id: "mudik", title: "Musim Mudik", desc: "Sewa provinsi di Jawa 2x." },
  {
    id: "libur",
    title: "Libur Panjang",
    desc: "Sewa Bali, Nusa Tenggara, dan DI Yogyakarta 2x.",
  },
  { id: "krisis", title: "Krisis Ekonomi", desc: "Semua sewa turun separuh." },
  {
    id: "subsidi",
    title: "Subsidi Pembangunan",
    desc: "Biaya bangun separuh.",
  },
  { id: "panen", title: "Panen Raya", desc: "Semua pemain dapat 100." },
  { id: "blt", title: "Bantuan Tunai", desc: "Pemain termiskin dapat 200." },
  {
    id: "pajak",
    title: "Operasi Pajak",
    desc: "Yang uangnya di atas 1000 bayar 10%.",
  },
  {
    id: "banjir",
    title: "Banjir Besar",
    desc: "Satu provinsi berbangunan turun 1 tingkat.",
  },
  {
    id: "lebaran",
    title: "Lebaran",
    desc: "Semua memberi THR 50 ke pemain termiskin.",
  },
  {
    id: "agustus",
    title: "17 Agustusan",
    desc: "Semua ikut lomba dan dapat hadiah sesuai dadu.",
  },
  { id: "bbm", title: "Harga BBM Naik", desc: "Gajian hanya separuh." },
  { id: "kemarau", title: "Kemarau Panjang", desc: "Biaya bangun naik 1,5x." },
  {
    id: "asap",
    title: "Kabut Asap",
    desc: "Sewa Sumatera dan Kalimantan separuh.",
  },
  {
    id: "motogp",
    title: "MotoGP Mandalika",
    desc: "Sewa Nusa Tenggara Barat 2x.",
  },
  {
    id: "ikn",
    title: "Pembangunan IKN",
    desc: "Harga dan sewa Kalimantan Timur 2x.",
  },
  { id: "harbolnas", title: "Harbolnas", desc: "Beli tanah diskon 30%." },
  { id: "nyepi", title: "Nyepi", desc: "Sewa di Bali gratis." },
];
export const rentMul = (news, n) =>
  news?.id === "mudik" && island(n) === "Jawa"
    ? 2
    : news?.id === "libur" && /Bali|Nusa|Yogya/.test(n)
      ? 2
      : news?.id === "krisis"
        ? 0.5
        : news?.id === "asap" && /Sumatera|Kalimantan/.test(island(n))
          ? 0.5
          : news?.id === "motogp" && n === "Nusa Tenggara Barat"
            ? 2
            : news?.id === "ikn" && n === "Kalimantan Timur"
              ? 2
              : news?.id === "nyepi" && n === "Bali"
                ? 0
                : 1;
export const priceOf = (news, t) =>
  Math.round(
    t.price *
      (news?.id === "harbolnas" ? 0.7 : 1) *
      (news?.id === "ikn" && t.name === "Kalimantan Timur" ? 2 : 1),
  );
export function applyEvent(S, e) {
  const alive = S.players.filter((p) => !p.out);
  if (e.id === "agustus")
    alive.forEach((p) => (p.money += 20 * (1 + Math.floor(Math.random() * 6))));
  if (e.id === "lebaran") {
    const poor = [...alive].sort((a, b) => a.money - b.money)[0];
    alive.forEach((p) => {
      if (p !== poor) {
        const v = Math.max(0, Math.min(50, p.money));
        p.money -= v;
        poor.money += v;
      }
    });
  }
  if (e.id === "panen") alive.forEach((p) => (p.money += 100));
  if (e.id === "blt")
    [...alive].sort((a, b) => a.money - b.money)[0].money += 200;
  if (e.id === "pajak")
    alive.forEach((p) => {
      if (p.money > 1000) p.money -= Math.round(p.money / 10);
    });
  if (e.id === "banjir") {
    const b = Object.keys(S.level).filter((t) => S.level[t]);
    if (b.length) S.level[b[Math.floor(Math.random() * b.length)]]--;
  }
}
const owned = (S, i) =>
  Object.keys(S.owner)
    .map(Number)
    .filter((t) => S.owner[t] === i);
const lv = (S, i) => owned(S, i).reduce((a, t) => a + (S.level[t] || 0), 0);
const isles = (S, i, T) => owned(S, i).map((t) => island(T[t].name));
const since = (S, i, b, k) => (S.players[i][k] || 0) - (b[k] || 0);
// [deskripsi, hadiah, syarat(S, pemain, petak, catatan saat misi diterima)]
export const MISSIONS = [
  ["Punya 2 provinsi", 150, (S, i) => owned(S, i).length >= 2],
  ["Kuasai 4 provinsi", 300, (S, i) => owned(S, i).length >= 4],
  ["Kuasai 7 provinsi", 600, (S, i) => owned(S, i).length >= 7],
  [
    "Punya tanah di 3 pulau berbeda",
    350,
    (S, i, T) => new Set(isles(S, i, T)).size >= 3,
  ],
  [
    "Punya tanah di 5 pulau berbeda",
    700,
    (S, i, T) => new Set(isles(S, i, T)).size >= 5,
  ],
  [
    "Punya 3 provinsi di satu pulau",
    400,
    (S, i, T) =>
      isles(S, i, T).some((x, _, a) => a.filter((y) => y === x).length >= 3),
  ],
  [
    "Punya 2 provinsi di Papua",
    450,
    (S, i, T) => isles(S, i, T).filter((x) => x === "Papua").length >= 2,
  ],
  ["Miliki 1 bangunan", 200, (S, i) => lv(S, i) >= 1],
  ["Miliki 3 bangunan", 400, (S, i) => lv(S, i) >= 3],
  ["Miliki 6 bangunan", 800, (S, i) => lv(S, i) >= 6],
  ["Uang tunai mencapai 2000", 250, (S, i) => S.players[i].money >= 2000],
  ["Uang tunai mencapai 3000", 500, (S, i) => S.players[i].money >= 3000],
  ["Menangkan 1 duel sewa", 200, (S, i, T, b) => since(S, i, b, "wins") >= 1],
  ["Menangkan 3 duel sewa", 500, (S, i, T, b) => since(S, i, b, "wins") >= 3],
  ["Gajian 2 kali lagi", 250, (S, i, T, b) => since(S, i, b, "laps") >= 2],
  ["Ambil 3 kartu", 200, (S, i, T, b) => since(S, i, b, "cards") >= 3],
  [
    "Simpan 2 kartu sekaligus",
    350,
    (S, i) => (S.players[i].hand || []).length >= 2,
  ],
  [
    "Jadi juragan DKI Jakarta",
    500,
    (S, i, T) => owned(S, i).some((t) => T[t].name === "DKI Jakarta"),
  ],
  ["Mafia Tanah · Miliki lima provinsi",225,(s,i)=>owned(s,i).length>=5],
  ["Kolektor Nusantara · Miliki empat kawasan berbeda",240,(s,i,T)=>new Set(owned(s,i).map(t=>T[t].group)).size>=4],
  ["Raja Lelang · Menangi tiga lelang",300,(s,i)=>(s.players[i].stats.auctions||0)>=3],
  ["Dalang · Pilih tiga kebijakan pemenang",260,(s,i)=>(s.players[i].stats.votes||0)>=3],
  ["Rentenir Berkedok Teman · Terima sewa dari tiga pemain",240,(s,i)=>Object.keys(s.players[i].stats.clients||{}).length>=3],
  ["Korban yang Bangkit · Dari kas terakhir ke dua teratas",180,(s,i)=>s.players[i].stats.rebound],
  ["Hidup dari Utang · Lunasi pinjaman dan lampaui aset awal",190,(s,i)=>s.players[i].stats.debtWin],
  ["Pengangguran Kaya · Naikkan kas tiga ronde tanpa membangun",160,(s,i)=>s.players[i].stats.idleWin],
  ["Anak Emas Pemerintah · Terima tiga keuntungan nasional",210,(s,i)=>(s.players[i].stats.national||0)>=3],
  ["Musuh Dalam Selimut · Kalahkan rekan dagang atau aliansi dalam duel",215,(s,i)=>s.players[i].stats.betrayWin],
];
export function assign(S, i, T) {
  const p = S.players[i],
    base = { wins: p.wins, laps: p.laps, cards: p.cards };
  p.history ||= [];
  const choice=S.rules12?.quests===2;
  if(S.rules12?.quests===0)return;
  const remaining=S.limit?S.limit-Math.floor(S.tc/S.players.length):Infinity;
  const possible=k=>k<18||choice&&
    (k!==22||S.players.filter(p=>!p.out).length>=4)&&
    (k!==23||S.players.filter(p=>!p.out).length>=3)&&
    (k!==21||remaining>=15)&&(k!==26||remaining>=13)&&
    (![20,24,25].includes(k)||remaining>=4);
  const open = () =>
    [...MISSIONS.keys()].filter(
      (k) => possible(k)&&!p.history.includes(k) && !MISSIONS[k][2](S, i, T, base),
    );
  let list = open();
  if (!list.length) {
    p.history = [];
    list = open();
  }
  if(choice){
    if(list.length<2){p.history=[];list=open()}
    p.offerId=(p.offerId||0)+1;p.offers=[];p.mission=null;
    while(list.length&&p.offers.length<2){
      const [id]=list.splice(Math.floor(Math.random()*list.length),1);
      p.offers.push({id,base});
    }
    return;
  }
  p.mission = list.length
    ? { id: list[Math.floor(Math.random() * list.length)], base }
    : null;
}

const el = (tag, cls, text, parent) => {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = duit(text);
  parent.append(e);
  return e;
};
const SAVED = [
  ["guard", "🛡️ Satpam", "Blokir satu serangan"],
  ["rebate", "🎟 Kupon", "Diskon sewa hingga 60"],
  ["ins", "🛡️ Asuransi", "Batalkan 1 ganti rugi"],
  ["law", "👔 Pengacara", "Perkuat gugatan"],
  ["vote", "🌅 Serangan fajar", "+1 suara sengketa lahan"],
  ["inside", "🕴️ Orang dalam", "Lolos tilang / penjara"],
  ["ref", "↩️ Putar balik", "Pantulkan serangan"],
  ["discount", "🏗️ Pelicin", "Diskon bangun 50%"],
];
export function side(c, s) {
  const me = c.me(),
    p = s.players[me],
    left = document.getElementById("kartu"),
    right = document.getElementById("tanah");
  left.hidden = right.hidden = !p || s.phase === "lobby";
  if (left.hidden) return;
  left.innerHTML = right.innerHTML = "";
  el("h3", "", "Kartuku", left);
  if (p.mission) {
    const m = el("div", "mini secret", "", left);
    el("b", "", `🎯 Misi rahasia ke-${(p.history?.length || 0) + 1}`, m);
    el(
      "small",
      "",
      `${MISSIONS[p.mission.id][0]} (+${duit(MISSIONS[p.mission.id][1])})`,
      m,
    );
  }
  SAVED.filter(([k]) => p[k]).forEach(([, name, effect]) => {
    const m = el("div", "mini", "", left);
    el("b", "", name, m);
    el("small", "", effect, m);
  });
  el("h3", "", "Tanahku", right);
  const mine = owned(s, me);
  if (!mine.length) el("small", "", "Belum punya tanah", right);
  mine.forEach((i) => {
    const b = el("button", "mini", "", right);
    b.style.borderTopColor = c.COLORS[c.TILES[i].group];
    el("b", "", `${c.ICON(i)} ${c.TILES[i].name}`, b);
    el(
      "small",
      "",
      s.pledge[i]
        ? "Digadaikan"
        : "🏠".repeat(s.level[i] || 0) || "Tanah kosong",
      b,
    );
    b.onclick = () => c.showTile(i);
  });
}
let lastMsg = 0;
export function chat(list = [], send,muted=new Set()) {
  const box = document.getElementById("chat"),
    log = document.getElementById("chatlog"),
    form = document.getElementById("chatform");
  box.hidden = false;
  form.onsubmit = (e) => {
    e.preventDefault();
    const i = form.firstElementChild;
    if (i.value.trim()) send({ type: "chat", text: i.value });
    i.value = "";
    i.blur();
  };
  list
    .filter((m) => m.n > lastMsg)
    .forEach((m) => {
      lastMsg = m.n;if(muted.has(m.seat))return;
      const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
      const row = document.createElement("p"),
        name = document.createElement("b");
      row.dataset.seat=m.seat;
      name.textContent = m.name + ": ";
      row.append(name, m.text);
      log.append(row);
      while (log.children.length > 100) log.firstChild.remove();
      if (atEnd) log.scrollTop = log.scrollHeight;
    });
}
addEventListener("keydown", (e) => {
  if (e.code === "Enter" && !/INPUT|SELECT|BUTTON/.test(e.target.tagName)) {
    e.preventDefault();
    document.querySelector("#chatform input")?.focus();
  }
});
