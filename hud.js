import {cast} from "./cast.js";
// Panel kendali bawah: uang, posisi, aset, dan tombol aksi.
import {crisis123} from "./revival.js";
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
  if (!p || s.phase === "lobby" || s.phase==="over") {
    root.hidden = box.hidden = true;
    return;
  }
  root.hidden = false;
  root.innerHTML = "";
  const mine = Object.keys(s.owner)
    .map(Number)
    .filter((i) => s.owner[i] === who);
  const wealth = c.eco.wealth(s, who);
  const myTurn = !s.deal&&!s.duel&&!s.ask&&!s.election&&!s.auction&&!s.rescue&&!s.party && !s.trust?.window && me === s.turn && ["act", "roll"].includes(s.phase);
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
    cast[p.shape]?.[1]||"JK",
    info,
  );
  face.style.background = c.PC[who];
  const pos = el("div", "pos", "", info);
  el("small", "", p.name, pos);
  el("b", "", c.TILES[p.pos].name, pos);
  const bar = el("div", "bar", "", root);
  const btn = (label, ic, on, fn, cls = "") => {
    if(!on)return;
    const b = el("button", cls, "", bar);
    const tool={hammer:"build",map:"camera",bank:"bank"}[ic]||
      (label==="Beli"?"buy":label.startsWith("Kartu")?"hand":label==="Dagang"?"trade":"");
    if(tool)b.dataset.tool=tool;
    if(["camera","bank","trade","hand"].includes(tool)&&!label.includes("Bantuan"))b.classList.add("secondary1251");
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
      s.owner[p.pos] === undefined && s.chaos?.lot!==p.pos,
    () => p.money>=c.eco.buy(s,here,me)?c.send({type:"buy"}):c.showHere(),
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
  if(s.phase==="act"&&here.type==="city"&&s.owner[p.pos]===undefined&&s.chaos?.lot!==p.pos)
    btn("Lelang","swap",myTurn,()=>c.send({type:"auction"}));
  if (s.phase === "act")
    btn(
      here.type === "city" && s.owner[p.pos] === undefined
        ? "Lewati"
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
        e.currentTarget.disabled = true;
        c.send({ type: "roll" });
      },
      "main",
    );
  btn("Dagang", "swap", true, () =>
    c.center.open(myTurn && s.lastDeal !== s.tc ? "edit" : "ledger"),
  );
  btn(crisis123(s,who,c.eco)?"Bank · Bantuan":"Bank", "bank", myTurn, () => {
    sheet = "bank";
    draw();
  });
  btn("Kartu " + (p.hand?.length || 0), "cart", me >= 0 && !p.out, () =>
    c.center.open("hand"),
  );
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
    }
    el("button", "", "Batal", box).onclick = close;
  }
  // formulir tukar yang sedang diisi tidak digambar ulang
  draw();
}
