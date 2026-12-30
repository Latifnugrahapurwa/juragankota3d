import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
globalThis.addEventListener = () => {};
const game = readFileSync(new URL("../game.js", import.meta.url), "utf8");
const imports = Object.assign(
  {},
  await import("../contracts.js"),
  await import("../expansion.js"),
  await import("../extras.js"),
  await import("../economy.js"),
  { decks: (await import("../cards.js")).default },
);
const timers = [];
const run = new Function(
  ...Object.keys(imports),
  "setTimeout",
  "broadcast",
  game.slice(
    game.indexOf("const PROV ="),
    game.indexOf("// ---------- Jaringan"),
  ) +
    ";return {S,TILES,eco,act,settle,move,land,closeAuction,bankrupt,missions,choose,draw,rent,duel,news,nextTurn,DECKS,present,view,exchange,endDuel}",
);
function start(n = 2) {
  timers.length = 0;
  const g = run(
    ...Object.values(imports),
    (fn, ms) => timers.push({ fn, ms }),
    () => {},
  );
  g.S.players = Array.from({ length: n }, (_, j) => ({
    pos: 0,
    name: "P" + j,
    jail: 0,
  }));
  g.act(0, { type: "start" });
  return g;
}
for (const n of [2, 3, 4, 5, 6, 7, 8]) {
  const {
    S,
    TILES: T,
    eco,
    act,
    move,
    settle,
    closeAuction,
    rent,
    land,
    DECKS,
  } = start(n);
  const p = S.players[0],
    m = p.money;
  assert.equal(m, imports.terms(n)[0]);
  assert.equal(T.length, 52);
  assert.deepEqual(
    DECKS.map((d) => d.length),
    [60, 60],
  );
  assert.equal(T.filter((t) => t.group >= 0).length, 38);
  assert.equal(
    new Set(T.filter((t) => t.group >= 0).map((t) => t.group)).size,
    13,
  );
  p.pos = 1;
  land(0);
  act(0, { type: "buy" });
  assert.equal(S.owner[1], 0);
  const build = () => act(0, { type: "build", tile: 1 }),
    bank = (op, amount) =>
      act(0, { type: "bank", tile: 1, op, amount, n: S.rescue?.n });
  build();
  build();
  assert.equal(S.level[1], 1);
  bank("sell");
  bank("pledge");
  assert.equal(rent(1), 0);
  build();
  assert.equal(S.level[1], 0);
  bank("redeem");
  assert.ok(rent(1) > 0);
  p.money = -60;
  settle();
  assert.equal(S.phase, "rescue");
  bank("loan", 200);
  assert.equal(S.phase, "act");
  bank("loan", 400);
  assert.equal(p.money, 140);
  move(0, 52);
  assert.ok(p.loan);
  move(0, 52);
  assert.equal(p.loan, null);
  p.pos = 2;
  act(0, { type: "end" });
  const bid = (w, amount) => act(w, { type: "bid", amount, n: S.auction.n });
  bid(1, 99999);
  bid(1, 1);
  assert.equal(S.auction.leader, -1);
  bid(1, 100);
  bid(0, 105);
  closeAuction();
  assert.equal(S.owner[2], 1);
  assert.equal(S.turn, 1);
  for (const t of T.filter((t) => t.type === "tax"))
    assert.ok(Number.isFinite(eco.tax(S, 0, t.tax)));
  p.money = -100;
  settle();
  bank("auction");
  bid(1, 150);
  closeAuction();
  assert.equal(S.owner[1], 1);
  assert.equal(p.money, 50);
  assert.equal(S.turn, 1);
}
{
  const { S, act, settle } = start();
  S.players[0].money = -200;
  settle();
  timers.find((t) => t.ms === 90000).fn();
  assert.equal(S.phase, "over");
}
{
  const { S, TILES, act, rent } = start();
  S.players[0].money = 90000;
  for (const [i, t] of TILES.entries()) if (t.type === "city") S.owner[i] = 0;
  for (let l = 1; l <= 4; l++)
    for (const i of Object.keys(S.owner).map(Number)) {
      act(0, { type: "build", tile: i });
      assert.equal(S.level[i], l);
      assert.ok(rent(i) > 0 && rent(i) <= 600);
    }
}
console.log("Regresi V6 OK");
let seed = 123456,
  steps = 0;
Math.random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
for (let trial = 0; trial < 70; trial++) {
  const { S, TILES, act, missions, eco, closeAuction } = start(2 + (trial % 7));
  for (let j = 0; j < 600 && S.phase !== "over"; j++) {
    steps++;
    const w = S.turn,
      p = S.players[w],
      send = (type, args = {}) => act(w, { type, ...args });
    if (S.auction) {
      const b = S.auction;
      act((w + 1) % S.players.length, { type: "bid", amount: b.min, n: b.n });
      closeAuction();
    } else if (S.rescue) {
      const { who, n } = S.rescue;
      act(who, {
        type: "bank",
        op: S.players[who].loan ? "quit" : "loan",
        amount: 400,
        n,
      });
    } else if (S.ask) {
      const q = S.ask;
      assert.ok(q.labels.length);
      act(q.who, {
        type: "pick",
        n: q.n,
        o: Math.floor(Math.random() * q.labels.length),
      });
    } else if (S.duel) act(S.duel.a, { type: "duel", v: 0, n: S.duel.n });
    else if (S.phase === "roll") {
      const tile = eco.assets(S, w).find((i) => eco.allowed(S, i, w));
      if (tile != null && p.money > 450) send("build", { tile });
      send("roll");
    } else if (S.phase === "act") {
      if (p.money > 400) send("buy");
      send("end");
    } else throw Error(S.phase);
    if (!S.rescue && !S.auction) missions();
    assert.ok(S.players.every((x) => Number.isInteger(x.money)));
  }
}
console.log(steps, "simulated steps");
// V7
assert.equal(
  new Set(
    start()
      .DECKS.flat()
      .map((t) => t[0]),
  ).size,
  120,
);
for (let k = 0; k < 60; k++) assert.ok(imports.rank(k) >= 0);
for (const d of [0, 1])
  for (let id = 0; id < 60; id++)
    for (const last of [true, false]) {
      const { S, present, choose } = start(4);
      S.owner = { 1: 0, 2: 1, 3: 2, 5: 3, 6: 0, 7: 1 };
      S.level = { 1: 2, 2: 1 };
      S.players[0].loan = { due: 200, lap: 2 };
      present(d, id);
      for (let j = 0; S.ask && j < 25; j++) {
        const n = S.ask.labels.length;
        assert.ok(n);
        choose(last ? n - 1 : j === 0 && d === 1 ? 1 : 0);
      }
      assert.ok(!S.ask, S.ask?.title);
      assert.ok(S.players.every((p) => Number.isInteger(p.money)));
    }
const side = (v = {}) => ({ tiles: [], cash: 0, clause: 0, card: -1, ...v });
const make = (give = {}, take = {}, v = {}) => ({
  type: "deal",
  op: "send",
  n: 0,
  to: 1,
  fund: 0,
  give: side(give),
  take: side(take),
  ...v,
});
const reply = (n, op = "accept") => ({ type: "deal", op, n });
{
  const { S, act, view, present, choose } = start();
  for (const k of [30, 31, 32]) {
    present(1, k);
    assert.equal(view(1).ask.title, "Kartu tertutup");
    choose(0);
  }
  assert.equal(view(1).players[0].hand, undefined);
  present(1, 33);
  choose(S.ask.labels.length - 1);
  choose(3);
  assert.deepEqual(S.players[0].hand, [30, 31, 33]);
  S.phase = "roll";
  act(0, { type: "play", slot: 0, id: 30, tc: 0 });
  choose(0);
  assert.equal(S.players[0].guard, 1);
  assert.equal(S.phase, "roll");
  act(0, { type: "play", slot: 0, id: 31, tc: 0 });
  assert.equal(S.ask, null);
  S.turn = 1;
  present(1, 35);
  choose(1);
  choose(0);
  assert.equal(S.players[0].guard, 0);
}
{
  const { S, act, duel, endDuel, nextTurn } = start();
  S.owner = { 1: 0, 2: 0, 3: 1 };
  S.level[1] = 2;
  S.players[0].hand = [30];
  act(0, make({ tiles: [1, 1] }));
  assert.ok(!S.deal);
  act(
    0,
    make(
      { tiles: [1, 2], clause: 2, card: 30 },
      { tiles: [3], cash: 200, clause: 1 },
      { fund: 100 },
    ),
  );
  const original = S.deal.n;
  act(
    1,
    make(
      { tiles: [3], cash: 150, clause: 1 },
      { tiles: [1, 2], clause: 2, card: 30 },
      { n: original, to: 0, fund: 100 },
    ),
  );
  act(0, reply(original));
  assert.equal(S.owner[1], 0);
  act(0, reply(S.deal.n));
  assert.equal(S.owner[1], 1);
  assert.equal(S.owner[3], 0);
  assert.equal(S.level[1], 2);
  assert.deepEqual(S.players[1].hand, [30]);
  assert.equal(S.players[0].money, 2550);
  duel(0, 1, 1);
  assert.ok(!S.duel);
  assert.equal(S.pacts.length, 2);
  duel(1, 0, 3);
  endDuel(100);
  assert.equal(S.players[0].money, 2625);
  assert.equal(S.pacts.length, 1);
  for (let n = 0; n < 4; n++) nextTurn();
  assert.equal(S.pacts.length, 0);
  assert.ok([2700, 2735, 2775].includes(S.players[0].money));
}
{
  const { S, act } = start();
  act(0, make({ cash: 50 }));
  timers.at(-1).fn();
  assert.equal(S.phase, "roll");
  assert.equal(S.deal, null);
}
{
  const { S, act, bankrupt } = start(3);
  act(0, make({ cash: 30 }, {}, { to: -1, fund: 100 }));
  const n = S.deal.n;
  act(2, reply(n));
  act(1, reply(n));
  assert.equal(S.players[2].money, 1930);
  bankrupt(2);
  assert.equal(S.players[0].money, 1970);
  assert.equal(S.pacts.length, 0);
}
console.log("V7 OK");
{
  const { S, act } = start();
  S.players[0].hand = [4];
  S.players[1].hand = [5, 6, 7];
  act(0, make({ card: 4 }));
  assert.ok(!S.deal);
  act(0, make({ cash: 50 }));
  let who = 1;
  for (let k = 0; k < 3; k++) {
    const n = S.deal.n;
    act(who, make({ cash: 60 + k }, {}, { to: 1 - who, n }));
    assert.notEqual(S.deal.n, n);
    who = 1 - who;
  }
  const n = S.deal.n;
  act(who, make({ cash: 100 }, {}, { to: 1 - who, n }));
  assert.equal(S.deal.n, n);
  act(who, reply(n, "reject"));
  assert.equal(S.phase, "roll");
}
