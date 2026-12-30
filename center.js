import { rp, duit } from "./money.js";
import { rarity, rank } from "./expansion.js";
const add = (parent, tag, text = "") => {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
};
const root = add(document.body, "dialog");
root.id = "center";
const clauses = ["Tanpa janji", "Bebas sewa 1×", "25% sewa masuk berikutnya"];
let c, s, me, last, clock;
const name = (i) => (i === -1 ? "Semua pemain" : s.players[i].name);
const btn = (box, label, fn) => {
  const b = add(box, "button", label);
  b.onclick = fn;
  return b;
};
function select(box, label, options, value) {
  const l = add(box, "label", label),
    q = add(l, "select");
  for (const [k, title] of options) add(q, "option", title).value = k;
  if (options.some(([k]) => k === value)) q.value = value;
  return q;
}
function header(title, sub) {
  root.replaceChildren();
  const row = add(root, "header");
  if (!s.deal) btn(row, "Tutup", () => root.close());
  else clock = add(row, "time");
  add(row, "small", sub);
  add(row, "h2", title);
  tick();
}
function tick() {
  if (clock && s?.deal)
    clock.textContent =
      Math.max(0, Math.ceil((s.localEnd - performance.now()) / 1000)) + " dtk";
}
setInterval(tick, 250);
root.oncancel = (e) => {
  if (s.deal) e.preventDefault();
};
const active = () => me === s.turn && ["roll", "act"].includes(s.phase);
function hand() {
  const p = s.players[me];
  header("Kartu Siasat", "INVENTARIS · " + p.hand.length + " / 3");
  add(
    root,
    "p",
    "Mainkan satu kartu tersimpan per giliran, sebelum melempar atau setelah mendarat. Kartu habis saat dimainkan.",
  );
  if (!p.hand.length)
    add(root, "article", "Pilih Simpan untuk nanti saat mengambil Siasat.");
  p.hand.forEach((id, slot) => {
    const box = add(root, "article"),
      [title, desc] = c.deck[id];
    box.dataset.rank=rarity[rank(id)];
    add(box, "small", rarity[rank(id)]);
    add(box, "h3", title);
    add(box, "p", duit(desc));
    btn(box, "Mainkan", () => {
      root.close();
      c.send({ type: "play", tc: s.tc, id, slot });
    }).disabled =
      !active() || p.used === s.tc || (id === 3 && s.phase === "roll");
  });
}
function ledger() {
  header("Perjanjian & riwayat", "PUSAT DAGANG");
  for (const x of s.pacts)
    add(
      root,
      "article",
      name(x.a) +
        " → " +
        name(x.b) +
        " · " +
        (x.kind === 3
          ? "Modal bersama " + rp(x.stake) + " per orang"
          : clauses[x.kind]) +
        " · sisa " +
        (x.expires - s.tc) +
        " giliran meja",
    );
  if (!s.pacts.length) add(root, "p", "Belum ada perjanjian aktif.");
  add(root, "h3", "16 catatan terbaru");
  for (const x of s.ledger) add(root, "p", duit(x));
  if(me>=0&&!s.players[me].out) btn(root,active()?"Buat tawaran":"Siapkan draf",()=>open("edit"));
}
function parts(box, i, initial, own) {
  const pane = add(box, "article");
  add(pane, "h3", own ? "Kamu memberi" : "Kamu meminta");
  const cash = add(pane, "input");
  cash.type = "number";
  cash.min = 0;
  cash.step = 1;
  cash.value = initial?.cash || 0;
  cash.setAttribute("aria-label", "Nominal dalam ribuan");
  const caption = add(pane, "small");
  const fields = [];
  if (i >= 0)
    for (const t of c.eco.assets(s, i).filter((t) => !s.pledge[t])) {
      const l = add(pane, "label"),
        x = add(l, "input");
      x.type = "checkbox";
      x.checked = !!initial?.tiles.includes(t);
      l.append(" " + c.TILES[t].name + " · Lv " + (s.level[t] || 0));
      fields.push([t, x]);
    }
  const ids = own
    ? s.players[me].hand
    : initial?.card >= 0
      ? [initial.card]
      : [];
  const card = select(
    pane,
    "Kartu",
    [[-1, "Tanpa kartu"], ...ids.map((id) => [id, c.deck[id][0]])],
    initial?.card,
  );
  const clause = select(
    pane,
    "Perjanjian",
    clauses.map((x, k) => [k, x]),
    initial?.clause,
  );
  const read = () => ({
    tiles: fields.filter(([, x]) => x.checked).map(([t]) => t),
    cash: +cash.value,
    card: +card.value,
    clause: +clause.value,
  });
  const refresh = () => {
    const v = read();
    caption.textContent =
      "Ribuan rupiah · kas " + rp(v.cash) + " · kas + aset ≈ " + rp(value(v));
  };
  pane.oninput = refresh;
  refresh();
  return read;
}
function value(v) {
  return v.cash + v.tiles.reduce((a, t) => a + c.eco.stake(s, t), 0);
}
let draft;
function edit() {
  const d = s.deal;
  header(
    d ? "Tawaran balik" : "Trade Center",
    d ? "REVISI " + (d.depth + 1) + " / 3" : "KAS " + rp(s.players[me].money),
  );
  const targets = d
    ? [[d.from, name(d.from)]]
    : [
        [-1, "Semua · penerima pertama"],
        ...s.players.flatMap((p, i) =>
          i === me || p.out || p.away ? [] : [[i, p.name]],
        ),
      ];
  const to = select(root, "Penerima", targets, d?.from ?? (targets.some(([i])=>i===draft?.to)?draft.to:targets[1]?.[0]));
  const body = add(root, "div");
  function redraw() {
    body.replaceChildren();
    const j = +to.value;
    const cols = add(body, "div");
    cols.className = "sides";
    const saved=!d&&draft?.to===j?draft:null;
    const give = parts(cols, me, d?.take??saved?.give, true),
      take = parts(cols, j, d?.give??saved?.take, false);
    const fund = select(
      body,
      "Investasi bersama per pemain",
      [0, 100, 200].map((v) => [v, v ? rp(v) : "Tanpa investasi"]),
      d?.fund??saved?.fund,
    );
    terms(body);
    if (!d) btn(body, "Riwayat dan perjanjian", () => open("ledger"));
    const note = add(body, "p");
    if(!d){
      const save=()=>{draft={to:j,give:give(),take:take(),fund:+fund.value}};
      body.oninput=save;
      btn(body,"Simpan draf",()=>{save();root.close()});
      if(s.mod12?.freeze){note.textContent="Krisis Kepercayaan • pengiriman tawaran dibuka lagi ronde depan.";return}
      if(!active()||s.lastDeal===s.tc){
        note.textContent="Draf tersimpan selama sesi. Kirim saat giliranmu.";
        return;
      }
    }
    btn(body, "Kirim tawaran", () => {
      const a = give(),
        b = take(),
        f = +fund.value;
      if (
        ![a, b].every((v) => Number.isSafeInteger(v.cash) && v.cash >= 0) ||
        a.cash + f > s.players[me].money
      )
        return (note.textContent = "Periksa nominal dan saldo.");
      if (
        !f &&
        ![a, b].some((x) => x.tiles.length || x.cash || x.card >= 0 || x.clause)
      )
        return (note.textContent = "Tambahkan aset, uang atau perjanjian.");
      note.textContent =
        "Jika tawaran tidak terbuka, periksa kapasitas kartu, saldo kedua pihak dan investasi aktif.";
      if(!d)draft=null;
      c.send({
        type: "deal",
        op: "send",
        n: d?.n ?? s.tc,
        to: j,
        give: a,
        take: b,
        fund: f,
      });
    });
    if (d) btn(body, "Kembali", () => open("review"));
  }
  to.onchange = redraw;
  redraw();
}
function terms(box) {
  add(
    box,
    "p",
    "Janji berlaku 4 ronde. Investasi cair setelah 2 ronde. Dadu 1–2 mengembalikan 75%, 3–4 sebesar 110%, 5–6 sebesar 150% modal masing-masing. Estimasi aset tidak mencakup janji dan kartu.",
  );
}
function review() {
  const d = s.deal;
  header(
    name(d.from) + " → " + name(d.to),
    d.depth ? "TAWARAN BALIK " + d.depth : "TAWARAN DAGANG",
  );
  const cols = add(root, "div");
  cols.className = "sides";
  for (const [v, title] of [
    [d.give, "Penawar memberi"],
    [d.take, "Penawar meminta"],
  ]) {
    const a = add(cols, "article");
    add(a, "h3", title);
    add(a, "p", "Kas " + rp(v.cash));
    for (const t of v.tiles)
      add(a, "p", c.TILES[t].name + " · Lv " + (s.level[t] || 0));
    if (v.card >= 0) add(a, "p", "Kartu " + c.deck[v.card][0]);
    add(a, "p", clauses[v.clause]);
    add(a, "strong", "Kas + aset ≈ " + rp(value(v)));
  }
  if (d.fund) add(root, "h3", "Investasi " + rp(d.fund) + " per orang");
  terms(root);
  const act = (op) => c.send({ type: "deal", op, n: d.n });
  if (me === d.from) btn(root, "Tarik tawaran", () => act("cancel"));
  else if (me >= 0 && !s.players[me].out && [me, -1].includes(d.to)) {
    const p = s.players[me];
    const ok =
      p.money >= d.take.cash + d.fund &&
      p.hand.length + Number(d.give.card >= 0) - Number(d.take.card >= 0) <=
        3 &&
      !(
        d.fund &&
        s.pacts.some(
          (x) =>
            x.kind === 3 &&
            [x.a, x.b].includes(me) &&
            [x.a, x.b].includes(d.from),
        )
      );
    btn(
      root,
      ok ? "Terima dan selesaikan" : "Saldo, slot atau investasi tidak sesuai",
      () => act("accept"),
    ).disabled = !ok;
    if (d.depth < 3) btn(root, "Tawar balik", () => open("edit"));
    if (d.to === me) btn(root, "Tolak", () => act("reject"));
    else
      add(
        root,
        "small",
        "Tawaran terbuka. Tawar balik mengubahnya menjadi negosiasi langsung.",
      );
  }
}
function open(page) {
  if (!root.open) root.showModal();
  ({ hand, edit, review, ledger })[page]();
  root.scrollTop = 0;
}
export const center = {
  open,
  sync(context, state) {
    c = context;
    s = state;
    me = c.me();
    if (s.deal) {
      if (last !== s.deal.n || !root.open) {
        last = s.deal.n;
        open("review");
      }
      return;
    }
    const key = [
      s.tc,
      s.phase,
      s.players[me]?.money,
      s.players[me]?.hand?.join(","),
    ].join("/");
    if ((last !== key || s.ask || s.duel || s.rescue || s.auction) && root.open)
      root.close();
    last = key;
  },
};
