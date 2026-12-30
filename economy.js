import { factors, policy, interest } from "./market.js";
import { priceOf, rentMul } from "./extras.js";
export const regions = [
  ["Sumatra Utara", "Aceh", "Sumatera Utara", "Sumatera Barat"],
  ["Sumatra Tengah", "Riau", "Kepulauan Riau", "Jambi"],
  [
    "Sumatra Selatan",
    "Bengkulu",
    "Lampung",
    "Sumatera Selatan",
    "Bangka Belitung",
  ],
  ["Metropolitan Jawa", "DKI Jakarta", "Banten", "Jawa Barat"],
  ["Jawa Tengah & Timur", "Jawa Tengah", "DI Yogyakarta", "Jawa Timur"],
  [
    "Bali & Nusa Tenggara",
    "Bali",
    "Nusa Tenggara Barat",
    "Nusa Tenggara Timur",
  ],
  ["Kalimantan Barat", "Kalimantan Barat", "Kalimantan Tengah"],
  [
    "Kalimantan Timur",
    "Kalimantan Timur",
    "Kalimantan Selatan",
    "Kalimantan Utara",
  ],
  ["Sulawesi Utara", "Sulawesi Utara", "Gorontalo", "Sulawesi Tengah"],
  [
    "Sulawesi Selatan",
    "Sulawesi Selatan",
    "Sulawesi Barat",
    "Sulawesi Tenggara",
  ],
  ["Maluku", "Maluku", "Maluku Utara"],
  ["Papua Barat", "Papua Barat", "Papua Barat Daya", "Papua Tengah"],
  ["Papua Timur", "Papua", "Papua Pegunungan", "Papua Selatan"],
];
export const stages = [
  "Lahan",
  "Usaha lokal",
  "Usaha berkembang",
  "Pusat bisnis",
  "Landmark",
];
export const taxes = ["Penghasilan", "Properti", "Kendaraan", "Progresif"];
export const terms = (n) =>
  n === 2
    ? [2200, 250]
    : n <= 4
      ? [1800, 200]
      : n <= 6
        ? [1600, 175]
        : [1400, 150];
export function property(name, ump) {
  const group = regions.findIndex((r) => r.slice(1).includes(name));
  const sector = /Bali|Nusa|Yogya|Barat Daya/.test(name)
    ? "Wisata"
    : /Kalimantan|Papua|Bangka|Maluku Utara/.test(name)
      ? "Tambang"
      : /Jakarta|Banten|Jawa Timur|Jawa Barat|Riau|Sulawesi Selatan/.test(name)
        ? "Industri"
        : "Pangan";
  return {
    name,
    group,
    sector,
    type: "city",
    price: Math.round(180 + (ump - 2300) / 20),
  };
}
export function rules(T) {
  const assets = (s, p) =>
    Object.keys(s.owner)
      .map(Number)
      .filter((i) => s.owner[i] === p);
  const base = (i, l) => Math.round(T[i].price * [0.4, 0.5, 0.65, 0.85][l]);
  const quote = (s,i)=>Math.round(priceOf(s.news,T[i])*factors(s,T[i],-1).buy);
  const average = (s,i)=>{
    const values=[...(s.quotes?.[i]||[]).slice(-2),quote(s,i)];
    return Math.round(values.reduce((a,b)=>a+b,0)/values.length);
  };
  const stake = (s, i) =>
    average(s,i) +
    Array.from({ length: s.level[i] || 0 }, (_, l) => base(i, l)).reduce(
      (a, b) => a + b,
      0,
    );
  const value = (s, p) =>
    assets(s, p).reduce((a, i) => a + stake(s, i) - (s.pledge[i] || 0), 0);
  const wealth = (s, p) =>
    s.players[p].money + (s.players[p].invest?100:0) +
    value(s, p) + (s.arisan?.order.includes(p)?s.arisan.amount:0) +
    (s.trust?.pacts||[]).reduce((sum,x)=>sum+(x.k===5?(x.a===p?100:x.b===p?-110:0):0),0) +
    (s.pacts || [])
      .filter((x) => x.kind === 3 && (x.a === p || x.b === p))
      .reduce((n, x) => n + x.stake, 0) -
    (s.players[p].investorDue||0) - (s.players[p].loan?.due || 0) -
    s.debt.filter((d) => d.from === p).reduce((n, d) => n + d.amt, 0);
  const count = (s, i, p) =>
    assets(s, p).filter((j) => T[j].group === T[i].group && !s.pledge[j])
      .length;
  const size = (i) => regions[T[i].group].length - 1;
  function allowed(s, i, p) {
    if (s.players[p]?.frozenBuild>s.tc || s.owner[i] !== p || s.pledge[i] || s.noBuild[i] > s.tc) return false;
    const l = s.level[i] || 0,
      n = count(s, i, p);
    return (
      l < 4 &&
      (!l || (l === 1 ? n > size(i) / 2 : n === size(i))) &&
      (l !== 3 ||
        assets(s, p)
          .filter((j) => T[j].group === T[i].group)
          .every((j) => s.level[j] >= 2))
    );
  }
  const cost = (s, i) =>
    Math.round(
      (s.players[s.owner[i]]?.helpBuild?.5:1)*(s.mod12?.build??1)*base(i, s.level[i] || 0) * (s.players[s.owner[i]]?.builder ? 0.75 : 1) *
        factors(s, T[i], s.owner[i] ?? s.turn, s.level[i] || 0).build *
        (T[i].sector === "Industri" ? 0.9 : 1) *
        (s.players[s.owner[i]]?.discount ? 0.5 : 1) *
        (s.news?.id === "subsidi" ? 0.5 : s.news?.id === "kemarau" ? 1.5 : 1),
    );
  const rent = (s, i, l = s.level[i] || 0) => {
    if (s.pledge[i]) return 0;
    const t = T[i],
      p = s.owner[i],
      bonus =
        (t.sector === "Tambang" && l >= 2) ||
        (t.sector === "Wisata" &&
          ["libur", "mudik", "motogp"].includes(s.news?.id));
    return Math.min(
      600,
      Math.round(
        t.price *
          [0.1, 0.2, 0.36, 0.6, 0.9][l] *
          (bonus ? 1.1 : 1) *
          (!l && p != null && count(s, i, p) === size(i) ? 1.6 : 1) *
          (s.half[i] > s.tc ? 0.5 : 1) *
          rentMul(s.news, t.name) *
          (s.trust?.effects||[]).reduce((v,x)=>x.b===p&&x.tile===i?
            Math.min(v,x.k===2?0:x.k===1?.7:x.k===0&&l?.6:1):v,1) *
          factors(s, t, p).rent * ((s.rules12?.rent??100)/100) * (s.mod12?.rent??1) *
          (p!=null&&s.mod12?.target===p ? .5:1) * (t.sector==="Wisata"?(s.mod12?.tour??1):1),
      ),
    );
  };
  const salary = (s, p) =>
    Math.round(
      (s.mod12?.salary??1)*terms(s.players.length)[1] *
        (s.news?.id === "bbm" ? 0.5 : 1) *
        (policy(s) === 4 ? 0.85 : 1),
    ) +
    (s.news?.id === "pon" ? 30 : 0) +
    10 *
      assets(s, p).filter((i) => !s.pledge[i] && T[i].sector === "Pangan")
        .length;
  function tax(s, p, k) {
    const w = Math.max(0, wealth(s, p));
    return Math.max(
      0,
      Math.round(
        [
          s.players[p].money * (policy(s) === 4 ? 0.04 : 0.08),
          value(s, p) * (policy(s) === 0 ? 0.05 : 0.03),
          75,
          Math.max(0, w - 1000) * 0.05 + Math.max(0, w - 3000) * 0.05,
        ][k] * ((s.rules12?.tax??100)/100) * (s.mod12?.tax??1) * (s.news?.id === "amnesti" ? 0.5 : 1),
      ),
    );
  }
  return {
    buy: (s, t, i = s.turn) =>
      Math.round((s.mod12?.buy??1)*priceOf(s.news, t) * factors(s, t, i).buy * (s.players[i]?.coupon ? .9 : 1)),
    rate: interest,
    due: (s, i, v) => Math.round((v * (100 + interest(s, i))) / 100),
    assets,
    stake,
    value,
    wealth,
    allowed,
    cost,
    rent,
    salary,
    tax,
    quote,average,
    locked:(s,i)=>s.lots?.[i]?.tc===s.tc || s.lots?.[i]?.unlock> s.tc,
    advance: (i,s) => Math.floor(Math.min(quote(s,i),s.lots?.[i]?.price??T[i].price)*0.55),
    sale: (s, i) =>
      Math.floor((s.mod12?.sale??1)*(s.paid[i]?.[s.level[i] - 1] ?? base(i, s.level[i] - 1)) / 2),
  };
}
