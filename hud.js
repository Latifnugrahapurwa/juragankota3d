// Panel kendali bawah: uang, posisi, aset, dan tombol aksi.
import { rp, duit } from "./money.js";
import { icon } from "./icons.js";
let shown = null;
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text, parent) => {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = duit(text);
  parent?.append(e);
  return e;
};
let sheet = null,
  state;

export default function hud(c, s) {
  state = s;
  const me = c.me(),
    p = s.players[me >= 0 ? me : s.turn],
    who = me >= 0 ? me : s.turn,
    root = $("hud"),
    box = $("sheet");
  if (!p || s.phase === "lobby") {
    root.hidden = box.hidden = true;
    return;
  }
  root.hidden = false;
  root.innerHTML = "";
  const mine = Object.keys(s.owner)
    .map(Number)
    .filter((i) => s.owner[i] === who);
  const wealth = c.eco.wealth(s, who);
  const myTurn = me === s.turn && ["act", "roll"].includes(s.phase);
  const info = el("div", "row", "", root);
  const cash = el("div", "cash", "", info);
  const money = el("b", "", p.money == null ? "🔒 Rahasia" : rp(p.money), cash);
  if (p.money != null) {
    // angka saldo bergulir
    const from = shown ?? p.money,
      to = p.money,
      t0 = performance.now();
    shown = to;
    if (from !== to && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      (function roll() {
        const k = Math.min(1, (performance.now() - t0) / 1450);
        money.textContent = rp(Math.round(from + (to - from) * k));
        if (k < 1) requestAnimationFrame(roll);
      })();
  }
  el(
    "small",
    "",
    p.money == null ? "Saldo disembunyikan" : `Kekayaan ${rp(wealth)}`,
    cash,
  );
  const face = el(
    "div",
    "face",
    ["♟️", "🚗", "🐱", "🐔", "🤖", "👒", "⛵", "🚀"][p.shape],
    info,
  );
  face.style.background = c.PC[who];
  const pos = el("div", "pos", "", info);
  el("small", "", p.name, pos);
  el("b", "", c.TILES[p.pos].name, pos);
  const bar = el("div", "bar", "", root);
  const btn = (label, ic, on, fn, cls = "") => {
    const b = el("button", cls, "", bar);
    b.innerHTML = icon(ic);
    b.append(label);
    b.disabled = !on;
    b.onclick = fn;
  };
  const here = c.TILES[p.pos];
  btn(
    "Beli",
    "cart",
    myTurn &&
      s.phase === "act" &&
      here.type === "city" &&
      s.owner[p.pos] === undefined,
    () => c.showHere(),
  );
  const buildable = myTurn
    ? mine.filter(
        (i) => c.eco.allowed(s, i, who) && p.money >= c.eco.cost(s, i),
      )
    : [];
  btn("Bangun", "hammer", buildable.length, () => {
    sheet = sheet === "build" ? null : "build";
    draw();
  });
  if (s.phase === "act")
    btn(
      here.type === "city" && s.owner[p.pos] === undefined
        ? "Lelang"
        : "Selesai",
      "check",
      myTurn,
      () => c.send({ type: "end" }),
      "main",
    );
  else
    btn(
      "Lempar dadu",
      "dice",
      myTurn && s.phase === "roll",
      (e) => {
        e.target.disabled = true;
        c.send({ type: "roll" });
      },
      "main",
    );
  btn("Tukar", "swap", myTurn, () => {
    sheet = sheet === "trade" ? null : "trade";
    draw();
  });
  btn("Bank", "bank", myTurn, () => {
    sheet = "bank";
    draw();
  });
  btn("Kamera", "map", true, () => $("cam").click());
  if (!myTurn) sheet = null;

  function draw() {
    box.hidden = !sheet;
    box.innerHTML = "";
    if (!sheet) return;
    const close = () => {
      sheet = null;
      draw();
    };
    if (sheet === "bank") c.bank(c, state, box, close);
    else if (sheet === "build") {
      el("h2", "", "Bangun di mana?", box);
      buildable.forEach((i) => {
        el(
          "button",
          "",
          `${c.ICON(i)} ${c.TILES[i].name} · ${c.stages[(s.level[i] || 0) + 1]}, biaya ${c.eco.cost(s, i)}`,
          box,
        ).onclick = () => {
          c.send({ type: "build", tile: i });
          close();
        };
      });
    } else {
      el("h2", "", "Tawarkan pertukaran", box);
      const pick = (label, options) => {
        el("small", "", label, box);
        const q = el("select", "", "", box);
        options.forEach(([v, t]) => {
          el("option", "", t, q).value = v;
        });
        return q;
      };
      const land = (o) => [
        [-1, "Tidak ada"],
        ...Object.keys(state.owner)
          .map(Number)
          .filter(
            (i) => state.owner[i] === o && !state.level[i] && !state.pledge[i],
          )
          .map((i) => [i, c.TILES[i].name]),
      ];
      const to = pick(
        "Kepada",
        state.players
          .map((x, i) => [i, x.name])
          .filter(([i]) => i !== me && !state.players[i].out),
      );
      const give = pick("Tanah yang kamu beri", land(me)),
        take = pick("Tanah yang kamu minta", land(+to.value));
      to.onchange = () => {
        take.innerHTML = "";
        land(+to.value).forEach(([v, t]) => {
          el("option", "", t, take).value = v;
        });
      };
      const money = pick(
        "Uang tambahan darimu",
        [0, 50, 100, 200, 300, 500]
          .filter((m) => m <= p.money)
          .map((m) => [m, rp(m)]),
      );
      el("button", "main", "Kirim tawaran", box).onclick = () => {
        c.send({
          type: "trade",
          to: +to.value,
          give: +give.value,
          take: +take.value,
          money: +money.value || 0,
        });
        close();
      };
    }
    el("button", "", "Batal", box).onclick = close;
  }
  // formulir tukar yang sedang diisi tidak digambar ulang
  if (!(sheet === "trade" && !box.hidden)) draw();
}
addEventListener("keydown", (e) => {
  if (/INPUT|SELECT|BUTTON/.test(e.target.tagName)) return;
  const k = { Space: "main", KeyB: 0, KeyG: 1, KeyT: 3 }[e.code],
    bar = document.querySelector("#hud .bar");
  if (k === undefined || !bar) return;
  e.preventDefault();
  (k === "main" ? bar.querySelector(".main") : bar.children[k])?.click();
});
