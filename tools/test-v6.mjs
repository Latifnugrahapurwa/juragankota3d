import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
globalThis.addEventListener = () => {};
const game = readFileSync(new URL("../game.js", import.meta.url), "utf8");
const imports = Object.assign(
  {},
  await import("../market.js"),
  await import("../fairplay.js"),
  await import("../motion.js"),
  await import("../chaos.js"),
  await import("../trust.js"),
  await import("../party.js"),
  await import("../revival.js"),
  await import("../tongkrongan.js"),
  await import("../arena.js"),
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
    ";return {S,TILES,eco,act,settle,move,land,closeAuction,bankrupt,missions,choose,draw,rent,duel,news,nextTurn,DECKS,present,view,exchange,endDuel,business,comp,leave,watchTurn,social,chaos,trust,finish10,party,revival}",
);
function start(n = 2, settings={}) {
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
  g.act(0,{type:"settings",limit:0,format:"Bebas",...settings});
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
  act(0, { type: "auction" });
  const bid = (w, amount) => act(w, { type: "bid", amount, n: S.auction.n });
  bid(1, 99999);
  bid(1, 1);
  assert.equal(S.auction.leader, -1);
  bid(1, S.auction.min);
  bid(0, S.auction.bid+5);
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
  timers.find((t) => t.ms === 60000).fn();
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
    if (S.election) {
      for (const i of [...S.election.voters])
        if (S.election)
          act(i, { type: "vote", n: S.election.n, choice: (i + j) % 6 });
    } else if (S.auction) {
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
    } else if (S.duel)
      act(S.duel.a, {
        type: "duel",
        op: S.duel.solo ? "leave" : "pay",
        v: 0,
        n: S.duel.n,
      });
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
  assert.equal(S.players[0].money, 2250);
  duel(0, 1, 1);
  assert.ok(!S.duel);
  assert.equal(S.pacts.length, 2);
  duel(1, 0, 3);
  endDuel(100);
  assert.equal(S.players[0].money, 2325);
  assert.equal(S.pacts.length, 1);
  for (let n = 0; n < 4; n++) nextTurn();
  assert.equal(S.pacts.length, 0);
  assert.ok([2400, 2435, 2475].includes(S.players[0].money));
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
  assert.equal(S.players[2].money, 1730);
  bankrupt(2);
  assert.equal(S.players[0].money, 1770);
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
// V8. Exercise the same actions used by each client, with a manual clock.
let now=Date.now();Date.now=()=>now;
function match() {
  const m = start(3);
  m.S.owner[1] = 1;
  m.send = (w, op, x = {}) =>
    {if(op==="answer")now=Math.max(now,m.S.duel.go); m.act(w, { type: "duel", op, n: m.S.duel.n, ...x });};
  return m;
}
const expire = () => timers.at(-1).fn();
assert.deepEqual(imports.prices(600, 2), [0, 600, 1200, 100]);
assert.deepEqual(imports.prices(100, 0), [50, 100, 150, 0]);
for (let game = 0; game < 8; game++) {
  const { S, duel, send, view } = match();
  duel(0, 1, 1);
  send(0, "challenge", { game, mode: 1 });
  send(1, "ready");
  const d = S.duel;
  assert.equal(d.stage, "play");
  assert.equal(view(0).duel.q.dice[1], null);
  assert.equal(view(1).duel.q.dice[0], null);
  send(2, "answer", { input: [0] });
  send(1, "answer", { input: [999] });
  assert.deepEqual(d.picked, [false, false]);
  send(0, "answer", { input: imports.npc(game, d.q) });
  send(1, "answer", { input: imports.npc(game, d.q) });
  assert.equal(d.stage, "result");
  const before = S.players[0].money;
  expire();
  assert.equal(S.players[0].money, before - d.bill);
  assert.equal(S.phase, "act");
}
for (let mode = 0; mode < 3; mode++)
  for (let x = 0; x < 3; x++)
    for (let y = 0; y < 3; y++) {
      const { S, duel, send } = match();
      duel(0, 1, 1);
      const d = S.duel;
      send(0, "challenge", { game: 0, mode });
      send(1, "ready");
      send(0, "answer", { input: [x] });
      send(0, "answer", { input: [(x + 1) % 3] });
      send(1, "answer", { input: [y] });
      const win = x === y ? 0 : (x + 1) % 3 === y ? 1 : -1;
      assert.equal(d.outcome, win);
      assert.equal(d.bill, imports.prices(d.rent, mode)[1 - win]);
      assert.equal(!!S.players[0].extreme, mode === 2);
      expire();
    }
{
  const { S, send, duel } = match();
  duel(0, 1, 1);
  send(0, "challenge", { mode: 2, game: 0 });
  send(1, "decline");
  assert.equal(S.phase, "act");
  assert.ok(!S.players[0].extreme);
  duel(0, 1, 1);
  send(0, "challenge", { mode: 0, game: 1 });
  send(1, "ready");
  send(1, "answer", { input: [0] });
  expire();
  assert.equal(S.duel.outcome, -1);
  expire();
  assert.equal(S.phase, "act");
}
for (const op of [
  "market",
  "lottery",
  "festival",
  "bazaar",
  "expo",
  "auction",
  "arcade",
  "leave",
]) {
  const { S, send, land, move, closeAuction } = match();
  const p = S.players[0];
  p.pos = 26;
  land(0);
  assert.equal(S.duel.stage, "plaza");
  send(0, op, { game: 0, v: 0 });
  if (op === "arcade") {
    send(0, "ready");
    send(0, "answer", { input: [0] });
  }
  if (op === "auction") {
    assert.ok(S.auction);
    closeAuction();
    assert.equal(S.turn, 1);
    continue;
  }
  if (op !== "leave") expire();
  assert.equal(S.phase, "act");
  if (op === "bazaar") assert.equal(p.hand.length, 1);
  if (op === "expo") {
    assert.ok(p.project);
    move(0, 26);
    assert.ok(!p.project);
  }
}
console.log("V8 OK");
// V9. Host closes the simultaneous vote by quorum or deadline.
for (const n of [2, 3, 4, 5, 6, 7, 8]) {
  const { S, view, act, nextTurn, news } = start(n);
  for (let k = 0; k < n * 3; k++) nextTurn();
  const e = S.election;
  assert.equal(e.voters.length, n);
  const send = (i, choice) => act(i, { type: "vote", choice, n: e.n });
  send(-1, 3);
  send(1, 9);
  assert.equal(view(1).election.received, 0);
  send(0, 2);
  send(0, 5);
  assert.equal(view(0).election.sent, true);
  assert.deepEqual(Object.keys(view(1).election).sort(), [
    "eligible",
    "n",
    "received",
    "sent",
    "total",
    "until",
  ]);
  assert.equal(view(1).election.received, 1);
  act(S.turn, { type: "roll" });
  assert.equal(S.phase, "vote");
  for (let i = 1; i < n; i++) send(i, 2);
  assert.equal(S.market.policy, 2);
  assert.equal(S.market.result.tally[2], n);
  assert.equal(S.phase, "roll");
  news();
  assert.equal(S.election, null);
}
function elect() {
  const m = start(3);
  m.S.tc = 9;
  m.news();
  return m;
}
{
  const { S } = elect();
  timers.at(-1).fn();
  assert.equal(S.market.result.abstain, 3);
  assert.equal(S.market.policy, -1);
}
{
  const { S, act, business } = elect();
  S.players[0].job = 7;
  S.players[1].away = true;
  business.remove(1);
  act(0, { type: "vote", choice: 0, n: S.election.n });
  act(2, { type: "vote", choice: 1, n: S.election.n });
  assert.ok(S.market.result.draw);
  assert.equal(S.market.result.abstain, 1);
  assert.equal(S.players.reduce((v,p)=>v+p.money,0),5440);
}
{
  const { S, eco, TILES: T, act, comp } = start();
  const p = S.players[0],
    m = S.market;
  S.owner[1] = 0;
  const cost = eco.cost(S, 1);
  p.job = 1;
  assert.ok(eco.cost(S, 1) < cost);
  S.level[1] = 2;
  p.job = 6;
  const c = eco.cost(S, 1);
  S.professions = false;
  assert.ok(c < eco.cost(S, 1));
  S.professions = true;
  p.job = 5;
  assert.ok(eco.buy(S, T[1]) < T[1].price);
  p.job = 4;
  const v = p.money;
  comp(0, 1, 100);
  comp(0, 1, 100);
  assert.equal(p.money, v - 175);
  p.job = 3;
  assert.equal(eco.rate(S, 0), 10);
  act(0, { type: "bank", op: "loan", amount: 200 });
  m.rate = 7;
  assert.equal(p.loan.due, 220);
  assert.equal(eco.due(S, 0, 200), 234);
  const t = T.findIndex((t) => t.sector === "Wisata");
  S.owner[t] = 0;
  const normal = eco.rent(S, t);
  p.job = 8;
  assert.ok(eco.rent(S, t) > normal);
  m.local = { name: T[t].name, rent: 25, build: 0 };
  assert.ok(eco.rent(S, t) > normal * 1.25);
  m.policy = 4;
  assert.equal(eco.tax(S, 0, 0), Math.round(p.money * 0.04));
  m.policy = 0;
  assert.equal(eco.tax(S, 0, 1), Math.round(eco.value(S, 0) * 0.05));
}
{
  const { S, nextTurn, eco, act, TILES } = start(4);
  const seen = new Set();
  S.players[0].job = 2;
  S.pacts.push({ kind: 3, stake: 100, a: 0, b: 1, expires: 1 });
  for (let k = 0; k < 800; k++) {
    nextTurn();
    if (!k) assert.equal(S.players[0].money - S.players[1].money, 10);
    if (S.election)
      for (let i = 0; i < 4; i++)
        act(i, { type: "vote", choice: 2, n: S.election.n });
    if (S.news) seen.add(S.news.id);
    const m = S.market;
    assert.ok(
      m.stability >= 30 &&
        m.stability <= 100 &&
        m.prices >= 90 &&
        m.prices <= 125,
    );
    assert.ok(m.index.every((x) => x >= 75 && x <= 135));
    TILES.forEach((t, i) => {
      if (t.type === "city") {
        assert.ok(eco.rent(S, i) <= 600 && eco.rent(S, i) >= 0);
        assert.ok(eco.buy(S, t) > 0 && eco.cost(S, i) > 0);
      }
    });
  }
  assert.ok(imports.national.every((e) => seen.has(e.id)));
}
console.log("V9 OK");
{
  const { ballotBox, sealVote } = await import("../ballot.js");
  const box = await ballotBox(),
    sealed = await sealVote(box.publicKey, 2, 7, 1);
  assert.deepEqual(await box.read(sealed, 2, 7), {
    type: "vote",
    choice: 1,
    n: 7,
  });
  assert.equal(await box.read(sealed, 1, 7), null);
  assert.equal(await box.read(sealed, 2, 8), null);
}
{
  const { S, leave } = elect();
  leave(1);
  leave(2);
  assert.equal(S.phase, "over");
  assert.equal(S.election, null);
}
console.log("Ballots OK");
{
  const { S, act, eco, TILES } = start(3);
  const w = TILES.findIndex((t) => t.sector === "Wisata");
  const z = TILES.findIndex((t) => t.sector === "Industri");
  S.owner[w] = S.owner[z] = 0;
  const i = eco.rent(S, z, 3),
    t = eco.rent(S, w, 3),
    m = S.market;
  m.policy = 3;
  assert.ok(eco.rent(S, z, 3) < i && eco.rent(S, w, 3) > t);
  m.policy = 5;
  assert.ok(eco.buy(S, TILES[z]) < TILES[z].price);
  m.policy = -1;
  m.index[1] = 130;
  assert.ok(eco.rent(S, z, 3) > i);
  const cost = eco.cost(S, z);
  m.region = { group: TILES[z].group, rent: 0, build: -15 };
  assert.ok(eco.cost(S, z) < cost);
  const cash = S.players[0].money;
  delete S.owner[1];
  S.players[0].pos = 1;
  S.phase = "act";
  S.players[0].job = 5;
  const amount = eco.buy(S, TILES[1]);
  act(0, { type: "buy" });
  assert.equal(S.players[0].money, cash - amount);
}
{
  const { S, act } = elect();
  S.players[0].money = 3000;
  S.players[1].money = 100;
  for (let i = 0; i < 3; i++)
    act(i, { type: "vote", n: S.election.n, choice: 1 });
  assert.equal(S.players[1].money, 200);
  assert.equal(S.players[0].money, 2900);
  timers.at(-1).fn();
  assert.equal(S.players[1].money, 200);
}
console.log("Policy tests OK");

// V10 · host clock, limits and the two independent land decisions
{
  const {S,act,land,closeAuction,eco,nextTurn}=start();
  S.players[0].pos=1;land(0);act(0,{type:"end"});
  assert.equal(S.turn,1);assert.ok(!S.auction);assert.equal(S.owner[1],undefined);
  S.players[1].pos=1;land(1);act(1,{type:"auction"});
  const {min,n}=S.auction;
  assert.equal(min,100);
  act(0,{type:"bid",n,amount:min});closeAuction();
  assert.equal(S.owner[1],0);
  assert.equal(eco.advance(1,S),55);
  const mortgage=()=>act(0,{type:"bank",op:"pledge",tile:1});
  mortgage();assert.ok(!S.pledge[1]);
  nextTurn();nextTurn();mortgage();
  assert.equal(S.pledge[1],63);
  assert.equal(S.players[0].money,2155);
}
{
  const {S,watchTurn,act}=start();
  S.grace=1100;watchTurn();
  const timer=timers.at(-1), deadline=S.clock.until;
  assert.equal(deadline-now,31100);
  act(0,{type:"chat",text:"ok"});watchTurn();assert.equal(S.clock.until,deadline);
  now=deadline;timer.fn();assert.ok(S.ev);
  const m=start();m.S.phase="act";m.S.players[0].pos=1;
  m.watchTurn();const exp=timers.at(-1);now+=25000;exp.fn();exp.fn();
  assert.equal(m.S.turn,1);assert.ok(!m.S.auction);
}
for(const n of [2,3,4,5,6,7,8])for(const limit of [5,12,20,35]){
  const {S,act,nextTurn,view}=start(n);
  S.limit=limit;
  for(let i=0;i<n*limit;i++){
    assert.notEqual(S.phase,"over");
    if(S.election)for(const v of [...S.election.voters])act(v,{type:"vote",n:S.election.n,choice:-1});
    if(i===n*limit-1)S.players[n-1].money+=9000;
    nextTurn();
  }
  assert.equal(S.phase,"over");assert.equal(S.ranking[0],n-1);
  assert.equal(view(0).players[1].stats.path.length,limit+1);
  const end=JSON.stringify(S);act(0,{type:"roll"});assert.equal(JSON.stringify(S),end);
}
for(const format of ["Draft","Acak"]){
  const {S,act,send,duel}=match();S.format=format;S.grace=1100;
  duel(0,1,1);send(0,"challenge",{game:1,mode:1});
  const d=S.duel;
  if(format==="Draft"){
    assert.equal(new Set(d.options).size,3);
    send(1,"ban",{game:d.options[0]});assert.equal(d.options.length,3);
    send(0,"ban",{game:d.options[0]});send(1,"ban",{game:d.options[0]});
    assert.equal(d.game,d.options[0]);
  }
  send(1,"ready");send(0,"ready");
  assert.equal(d.stage,"play");assert.equal(d.until-550-d.go,20000);
  const input=imports.npc(d.game,d.q);
  act(0,{type:"duel",op:"answer",n:d.n,input});
  assert.equal(d.picked[0],false);
  assert.ok(d.go>now);
  send(0,"answer",{input});send(1,"answer",{input});
  assert.equal(d.stage,"result");
}
for(let i=1;i<=8;i++){
  const {S,act,view}=start();const p=S.players[0];p.job=i;
  if(i===3)p.loan={due:230,lap:2};
  if(i===8)S.owner[1]=0;
  act(0,{type:"ability"});assert.equal(p.cool,6);
  const before=JSON.stringify(p);act(0,{type:"ability"});assert.equal(JSON.stringify(p),before);
  assert.equal(view(1).players[0].stats,undefined);
}
console.log("V10 rules OK");

// Reuse actual pong and presentation logic against a clock with a known offset.
{
  const pong=game.slice(game.indexOf("if(m.pong10)"),game.indexOf("if(!m.S||"));
  const timing=game.slice(game.indexOf("const s = structuredClone(state)"), game.indexOf("latest125=s.serial;"));
  const sync=new Function("m","state","Date","performance",`
    let rtt=0,offset=0;
    (function(){${pong}})();
    const hostNow=()=>Date.now()+offset;
    ${timing}
    return [rtt,offset,release,s.localEnd,s.localTurn,s.localGo];
  `);
  for(const lag of [20,100,250,450,900]){
    const skew=7300, stamp=100000, sentAt=stamp+5000;
    const output=sync({pong10:stamp-skew,at:stamp+lag},
      {phase:"duel",sentAt,duel:{until:sentAt+25000,go:sentAt+4100},clock:{until:sentAt+30000}},
      {now:()=>stamp-skew+lag*2},{now:()=>lag});
    // Presentation uses the actual packet arrival, later than the ping exchange.
    const paint=new Function("state","hostNow","performance",timing+";return [release,s.localEnd,s.localTurn,s.localGo]");
    assert.deepEqual(output.slice(0,2),[lag*2,skew]);
    const packet={phase:"duel",sentAt,duel:{until:sentAt+25000,go:sentAt+4100},clock:{until:sentAt+30000}};
    assert.deepEqual(paint(packet,()=>sentAt-skew+lag+output[1],{now:()=>lag}),
       [Math.max(450,lag),24450,29450,4100]);
  }
}
console.log("V10 clock OK");

// V11: use the real board coordinates and live economic rules with a minimal DOM.
{
  const {places,nearest,atlas}=await import("../atlas.js");
  const {condition}=await import("../street.js");
  const {rp}=await import("../money.js");
  const {TILES:T,S,eco}=start(4);
  const xz=new Function("SIDE",game.slice(game.indexOf("const xz ="),game.indexOf("await Promise.race",game.indexOf("const xz =")))+";return xz;")(13);
  assert.deepEqual(Object.keys(places).sort(),T.filter(t=>t.type==="city").map(t=>t.name).sort());
  assert.equal(nearest(0,0,T,xz),-1);
  class Element{
    children=[];value="";classList={contains:()=>false};
    append(node){this.children.push(node)}
    replaceChildren(){this.children=[]}
    setAttribute(){}
    scrollIntoView(){}
    querySelector(){return null}
    showModal(){this.open=true}
    close(){this.open=false}
    addEventListener(type,fn){this[type]=fn}
    getBoundingClientRect(){return {left:0,top:0,width:480,height:480}}
    text(){return [this.textContent,...this.children.map(n=>n.text())].join(" ")}
  }
  const ui={};
  globalThis.document={body:new Element(),getElementById:id=>ui[id]??=new Element(),createElement:()=>new Element(),querySelector:()=>null};
  const canvas=new Element();
  let point,selected;
  class Ray{ray={intersectPlane:()=>point};setFromCamera(){}}
  const guide=atlas({T,xz,regions:imports.regions,stages:imports.stages,eco,rp,canvas,me:()=>0,select:i=>selected=i,THREE:{Raycaster:Ray,Plane:Element,Vector2:Element,Vector3:Element}});
  ui.book11.onclick();assert.equal(ui.list11.children.length,38);ui.close11.onclick();
  guide.sync(S);
  for(const [i,t] of T.entries()){
    const [x,z]=xz(i);
    assert.equal(nearest(x,z,T,xz),t.type==="city"?i:-1);
    if(t.type!=="city")continue;
    point={x,z};selected=null;
    const e={clientX:44,clientY:66,pointerId:3,button:0,isPrimary:true};
    canvas.pointerdown(e);canvas.pointerup(e);
    assert.equal(selected,i);
    const text=ui.province11.text();
    for(const v of [...places[t.name],t.name,rp(eco.quote(S,i)),rp(eco.rent(S,i))])assert.ok(text.includes(v),t.name);
    assert.ok(!/NaN|undefined/.test(text));
    ui.close11.onclick();
    canvas.pointerdown(e);canvas.pointermove({...e,clientX:70});canvas.pointerup(e);
    assert.equal(ui.atlas11.open,false);
  }
  ui.quick11.onclick();
  ui.search11.value="borobudur";ui.search11.oninput();
  assert.equal(ui.list11.children.length,1);assert.ok(ui.province11.text().includes("Jawa Tengah"));
  guide.open(1);
  const live=structuredClone(S);live.market.prices=118;live.owner[1]=1;live.pledge[1]=73;
  guide.sync(live);assert.ok(ui.province11.text().includes(rp(73)));assert.ok(ui.province11.text().includes(rp(eco.quote(live,1))));
  guide.sync({...live,phase:"duel",duel:{}});assert.equal(ui.atlas11.open,false);
  assert.ok(condition({news:{id:"krisis"}},0).density<condition({news:{id:"mudik"}},0).density);
  assert.ok(condition({news:{id:"banjir"}},2).wet);
  assert.ok(condition({news:{id:"turis"}},2).tour);
  delete globalThis.document;
  console.log("V11 atlas 38/38, gestures, price updates and city triggers OK");
}

{
 const {S,social,act,view,land}=start(3);
 S.players[0].pos=1;land(0);act(0,{type:"buy"});
 assert.equal(S.kabar[0].kind,"buy");
 const row=S.kabar[0], id=row.id;
 assert.ok(social.react(1,{kind:"emoji",v:0},3000));
 assert.equal(social.react(1,{kind:"quick",v:1},3001),undefined);
 assert.ok(social.react(1,{kind:"vote",id,v:1},6000));
 assert.equal(row.votes[1],1);
 social.react(1,{kind:"vote",id,v:1},9000);
 assert.equal(row.votes[1],undefined);
 assert.equal(view(1).players[0].stats,undefined);
 for(let n=0;n<3;n++)social.link("duel",n%2,1-n%2);
 assert.equal(S.pairs["duel-0-1"].active,true);
 S.tone=0;
 assert.equal(social.react(1,{kind:"quick",v:0},12000),undefined);
 assert.equal(imports.flavor(0,0,0),"");
 for(let n=0;n<40;n++)social.publish("buy",0,"test");
 assert.equal(S.kabar.length,32);
 assert.equal(social.react(1,{kind:"vote",id,v:1},15000),undefined);
 console.log("V11.5 social OK");
}

// Controlled Chaos • host, ruang, privasi dan durasi.
{
 const {S,act,view,watchTurn,chaos,nextTurn}=start(4,{profile:2,limit:20});
 assert.equal(S.rules12.quests,2);
 const p=S.players[1];
 assert.equal(p.offers.length,2);
 assert.notEqual(p.offers[0].id,p.offers[1].id);
 for(const i of [0,2,-1])assert.equal(view(i).players[1].offers,undefined);
 const offer=p.offers[1];
 act(1,{type:"mission12",id:p.offerId,index:1});
 assert.equal(p.mission,offer);
 act(1,{type:"mission12",id:p.offerId,replace:true});
 assert.equal(p.offers.length,2);
 assert.equal(view(2).players[1].mission,undefined);
 chaos.add(100,0);
 for(let n=0;n<4;n++)nextTurn();
 assert.equal(S.chaos.last,2);
 watchTurn();
 assert.ok(S.clock.start>=S.chaos.until);
 act(0,{type:"roll"});assert.equal(S.phase,"roll");
 now=S.chaos.until+1;
 chaos.add(100,0);
 for(let n=0;n<4;n++)nextTurn();
 assert.equal(S.chaos.last,2);
 assert.equal(S.chaos.meter,100);
}
for(const [k,name] of imports.profiles.entries()){
 const {S,act}=start(3,{profile:k});
 assert.equal(S.rules12.k,k,name);
 assert.equal(S.players[0].money,Math.round(1800*S.rules12.capital/100));
 assert.equal(!!S.chaos,!!S.rules12.rate);
 act(0,{type:"settings",profile:0});
 assert.equal(S.rules12.k,k);
}
for(let id=0;id<imports.events12.length;id++){
 const {S,chaos,view,TILES,eco,act}=start(4,{profile:2,limit:20});
 const c=S.chaos;
 if(id===18){
   const plots=TILES.flatMap((t,k)=>t.type==="city"?[k]:[]);
   const a=plots.find(i=>plots.some(j=>j!==i&&TILES[i].price===TILES[j].price));
   const b=plots.find(j=>j!==a&&TILES[j].price===TILES[a].price);
   const [x,y]=plots.filter(t=>t!==a&&t!==b);
   Object.assign(S.owner,{[a]:0,[b]:1,[x]:0,[y]:1});
 }
 const before=S.players.map((_,i)=>eco.wealth(S,i));
 c.meter=100;
 assert.equal(chaos.fire(id),id);
 assert.equal(c.meter,0);
 assert.ok(S.players.every((p,i)=>p.money>=1&&eco.wealth(S,i)>=.85*before[i]));
 now=c.until+1;
 if(id===23){
   const t=c.lot;
   for(const i of [0,1])act(i,{type:"bid12",round:c.last,amount:100+i});
   assert.equal(view(0).sealed12,100);assert.equal(view(-1).sealed12,undefined);
   act(1,{type:"bid12",round:c.last,amount:1000});
   assert.equal(view(1).sealed12,101);
   S.tc+=4;chaos.advance();assert.equal(S.owner[t],1);
   assert.equal(S.players[1].money,1699);
 }
 if(id===4)assert.equal(eco.tax(S,0,2),0);
 if(id===21){act(0,{type:"bank",op:"loan",amount:400});assert.ok(!S.players[0].loan)}
 if(id===28){
   S.players[0].pos=1;act(0,{type:"roll"});
   assert.equal(S.ev.dir,-1);assert.equal(S.players[0].laps,1);
 }
 if(c.tier===3){
   S.tc=8;c.meter=100;
   assert.equal(chaos.fire(id===29?24:29),undefined);
 }
 S.tc=16;chaos.advance();assert.deepEqual(S.mod12,{});
}
console.log("V12 profiles, 32 events, cooldown, private offers, sealed bidding OK");

{let rounds=0,responses=0;const runs=Array(7).fill(0);
for (let trial = 0; trial < 35; trial++) {
  const count=2+trial%7;
  const { S, TILES, act, missions, eco, closeAuction,chaos,trust,view,party } = start(count,{profile:2,limit:20});
  let last=-1;
  for (let j = 0; j < 600 && S.phase !== "over"; j++) {
    if(S.chaos.pending&&!S.election){delete S.chaos.pending;chaos.fire()}
    if(S.chaos.last>last){
      last=S.chaos.last;
      runs[count-2]++;
      now=S.chaos.until+1;
    }
    trust.sync();
    if(S.trust.window){
      const w=S.trust.window;
      responses++;
      now=w.until+1;
      timers.at(-1).fn();
      assert.equal(S.trust.window,undefined);
    }
    party.sync();
    if(S.party){
      const d=S.party;
      now=d.start;
      for(const i of d.seats){
        const v=d.event===3?imports.npc(d.game,view(i).party.q):d.event===4?Number(S.players[i].money>=d.cost):d.event===2?0:d.seats.find(j=>j!==i);
        act(i,{type:"party122",op:"submit",n:d.n,v});
      }
      assert.equal(d.phase,"result");
      now=d.until+1;timers.at(-1).fn();assert.ok(!S.party);
    }
    rounds++;
    const w = S.turn,
      p = S.players[w],
      send = (type, args = {}) => act(w, { type, ...args });
    if (S.election) {
      for (const i of [...S.election.voters])
        if (S.election)
          act(i, { type: "vote", n: S.election.n, choice: (i + j) % 6 });
    } else if (S.auction) {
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
    } else if (S.duel)
      act(S.duel.a, {
        type: "duel",
        op: S.duel.solo ? "leave" : "pay",
        v: 0,
        n: S.duel.n,
      });
    else if (S.phase === "roll") {
      const b=S.players.findIndex((p,i)=>i!==w&&!p.out);
      const k=view(w).trustMine.cards.find(k=>!imports.onLot(k));
      if(k!=null)send("trust121",{op:"strike",b,k,anon:true});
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
  assert.equal(S.phase,"over","pertandingan "+trial+" terhenti di "+S.phase);
}
assert.ok(responses>0);console.log("Sabotage windows",responses);
console.log("Chaos",rounds,"steps, events across five games per table size",runs.join(","));
}

// Trust Issues. Exercise the same host dispatcher and filtered seat snapshots as MQTT.
function table121(){
 const g=start(4,{profile:7,limit:20});
 const cmd=(i,op,args={})=>g.act(i,{type:"trust121",op,...args});
 return {...g,cmd};
}
function pact121(g,k){
 const {S,cmd,view}=g;
 S.owner[1]=0;
 cmd(0,"offer",{b:1,k,tile:1});
 const {id}=view(1).trustMine.offer;
 assert.equal(view(2).trustMine.offer,undefined);assert.equal(view(-1).trustMine,undefined);
 cmd(2,"accept",{id});assert.equal(S.trust.pacts.length,0);
 cmd(1,"accept",{id});assert.equal(S.trust.pacts.length,1);
 cmd(1,"accept",{id});assert.equal(S.trust.pacts.length,1);
 return id;
}
for(let k=0;k<6;k++){
 const g=table121(),{S,trust,cmd}=g;
 const initial=S.players[0].money,id=pact121(g,k);
 assert.equal(trust.legacy(0,1),false);
 if(k===1){assert.ok(trust.free(1,0));assert.ok(!trust.free(1,0))}
 if(k===2||k===4){
   const old=S.players[1].money;
   trust.share(0,1,100);assert.equal(S.players[1].money-old,k===2?25:50);
   if(k===4)assert.equal(S.level[1],1);
 }
 if(k===5){
   assert.equal(S.players[0].money,initial-100);
   cmd(0,"break",{id});assert.equal(S.trust.pacts.length,1);
 }
 S.tc=8;trust.tick();assert.equal(S.trust.pacts.length,0);
 if(k===5)assert.equal(S.players[0].money,initial+10);
 assert.ok(S.trust.rep[1]>50);
}
{
 const g=table121(),id=pact121(g,0);
 g.cmd(0,"break",{id});g.cmd(0,"break",{id});
 assert.equal(g.S.trust.betrayals.length,1);assert.equal(g.S.trust.rep[0],30);
 assert.ok(g.S.players[1].ref);assert.equal(g.S.trust.pacts.length,0);
}
{
 const g=table121();pact121(g,5);
 g.S.players[1].money=20;g.bankrupt(1);
 assert.equal(g.S.players[1].money,0);assert.equal(g.S.trust.pacts.length,0);
}
{
 const g=table121();g.S.owner[1]=0;
 g.cmd(0,"offer",{b:1,k:4,tile:1});
 const id=g.view(1).trustMine.offer.id;
 g.S.owner[1]=2;g.cmd(1,"accept",{id});
 assert.equal(g.S.trust.pacts.length,0);assert.equal(g.S.level[1],undefined);
}
function strike121(g,k,b=1,source=0){
 const {S,cmd,view}=g;
 // Inject deterministic inventory into the host fixture, not a network action.
 S.turn=source;S.owner[b+2]=b;S.level[b+2]=1;
 view(source).trustMine.cards.splice(0,3,k);
 cmd(source,"strike",{b,k,tile:b+2,anon:true});
 cmd(source,"strike",{b,k,tile:b+2,anon:true});
 assert.equal(view(source).trustMine.cards.length,0);
}
function response121(g){
 const {S,trust,act,view,watchTurn}=g;
 S.tc=4;S.turn=0;trust.sync();watchTurn();
 const w=S.trust.window;
 assert.equal(S.clock,null);assert.equal(w.until-w.start,8000);
 act(0,{type:"roll"});assert.equal(S.phase,"roll");
 assert.equal(view(-1).trustMine,undefined);
 assert.equal(view(2).trustMine.hits.length,0);
 now=w.start;
 const fn=timers.at(-1).fn;
 return ()=>{now=w.until+1;fn();assert.equal(S.trust.window,undefined);watchTurn();assert.ok(S.clock)};
}
for(let k=0;k<10;k++){
 const g=table121(),{S,view,cmd,trust,eco}=g;
 strike121(g,k);
 const end=response121(g),hits=view(1).trustMine.hits;
 assert.equal(hits.length,1);
 const anon=[0,1,2,3,4,6,7].includes(k);
 assert.equal(hits[0].source,anon?null:0);
 cmd(2,"reply",{id:hits[0].id,k:-1});assert.equal(view(1).trustMine.hits[0].answer,undefined);
 const cash=S.players[1].money,rent=eco.rent(S,3);end();
 if(k<3)assert.ok(eco.rent(S,3)<rent);
 if(k===3)assert.equal(S.trust.rep[1],38);
 if(k===4)assert.ok(view(0).trustMine.notes[0].includes("Intel"));
 if(k===5)assert.equal(S.players[1].money,cash-60);
 if(k===6||k===8){assert.ok(trust.step(1)[k]);assert.ok(!trust.step(1)[k])}
 if(k===7)assert.ok(S.noBuild[3]>S.tc);
 if(anon){
   assert.equal(S.trust.rep[0],50);assert.ok(!S.trust.history[0].includes("P0"));
   view(1).trustMine.defense.splice(0,2,1);cmd(1,"investigate");
   assert.equal(S.trust.rep[0],45);assert.ok(S.trust.history[0].includes("P0"));
 }
 S.tc=8;trust.advance();if(k===9)assert.equal(S.players[1].money,cash-85);
}
for(let k=0;k<6;k++){
 const g=table121(),{cmd,S,view}=g;
 strike121(g,k===4?2:k===3?5:3);
 const end=response121(g);
 const id=view(1).trustMine.hits[0].id;
 view(1).trustMine.defense.splice(0,2,k);
 cmd(1,"reply",{k,id});cmd(1,"reply",{k:-1,id});
 assert.equal(view(1).trustMine.hits[0].answer,k);
 const before=S.players[1].money;end();
 if(k===0)assert.equal(S.trust.rep[1],50);
 if(k===1)assert.equal(S.trust.rep[0],45);
 if(k===2)assert.equal(S.trust.rep[0],38);
 if(k===3)assert.equal(S.players[1].money,before-30);
 if(k===4)assert.equal(S.trust.effects.length,0);
 if(k===5)assert.equal(S.trust.rep[1],53);
}
{
 const g=table121();g.view(1).trustMine.defense.splice(0,2,0);
 g.cmd(1,"auto",{k:0});strike121(g,3);strike121(g,3,1,2);
 const finish=response121(g);assert.equal(g.view(1).trustMine.hits.length,2);
 finish();assert.equal(g.S.trust.rep[1],38);
}
{
 const g=table121();pact121(g,3);strike121(g,3,1,2);response121(g)();
 assert.equal(g.S.trust.rep[1],50);assert.equal(g.S.trust.rep[0],54);
}
{
 const {S,trust}=table121();S.tc=8;S.players[0].stats.streak=5;
 trust.advance();assert.equal(S.trust.bounty.i,0);
 const before=S.players[1].money;
 trust.duel(1,0);trust.duel(1,0);
 assert.equal(S.players[1].money,before+150);
 S.tc=16;trust.advance();const cash=S.players[0].money;
 S.tc=24;trust.advance();assert.equal(S.players[0].money,cash+60);
}
assert.equal(start(2).S.trust,undefined);
console.log("V12.1 six agreements, betrayal, ten attacks, six responses, private views, timers and bounty OK");

// V12.2 • waktu virtual, pilihan per kursi, hadiah dan kelanjutan giliran.
assert.equal(imports.games.length,14);
for(let game=8;game<14;game++){
  const {S,send,duel,view}=match();
  duel(0,1,1);send(0,"challenge",{mode:1,game});send(1,"ready");
  const d=S.duel;
  assert.equal(d.game,game);
  send(0,"answer",{input:[999]});assert.ok(!d.picked[0]);
  for(const j of [0,1])send(j,"answer",{input:imports.npc(game,view(j).duel.q)});
  assert.equal(d.stage,"result");expire();
  assert.equal(S.phase,"act");
}
function table122(n=4){
 const g=start(n,{profile:2,every122:2,property122:true});
 const {S,act}=g;
 const cmd=(i,op,args={})=>act(i,{type:"party122",op,n:S.party?.n,...args});
 return {...g,cmd};
}
function timeout122(s){
 now=s.party.until+1;timers.at(-1).fn();
}
for(let kind=0;kind<=5;kind++){
 const {S,watchTurn,cmd,act,view,party}=table122();
 S.grace=1100;
 S.revenge122={0:1};S.owner={1:0,2:0,3:1,5:1};
 const seats=kind===5?[0,1,2,3]:[0,1];
 const money=S.players.map(p=>p.money);
 watchTurn();now=S.clock.start+5000;const left=S.clock.until-now;
 cmd(0,"invite",{kind,seats,game:kind===5?10:0,stake:50,plots:[1,3]});
 watchTurn();assert.equal(S.clock,null);
 const d=S.party;assert.equal(d.phase,"invite");
 cmd(1,"accept");assert.deepEqual(d.ready,[0]);now=d.start;
 act(0,{type:"roll"});assert.equal(S.phase,"roll");
 for(const j of seats.slice(1))cmd(j,"accept");
 assert.equal(d.phase,"play");
 assert.equal(view(-1).party.q,undefined);
 const q=view(0).party.q;assert.equal(q.dice[1],null);
 cmd(0,"submit",{v:[0]});assert.equal(d.sent.length,0);
 now=d.start;
 for(const j of seats){
   const v=kind===5?(j%2?Array(6).fill(-1):q.marks):[j?1:0];
   cmd(j,"submit",{v});cmd(j,"submit",{v});
 }
 assert.equal(d.phase,"result");
 if(!kind)assert.deepEqual(S.players.map(p=>p.money),money);
 if(kind===1){assert.equal(S.players[0].money,money[0]+50);assert.equal(S.players[1].money,money[1]-50)}
 if(kind===2){assert.equal(S.owner[3],0);assert.equal(S.owner[1],0)}
 if(kind===3)assert.equal(S.players[0].money,money[0]+75);
 if(kind===4)assert.ok(S.players[0].money>money[0]);
 if(kind===5)for(const i of [0,2])assert.equal(S.players[i].money,money[i]+40);
 timeout122(S);assert.equal(S.party,undefined);party.sync();watchTurn();
 assert.equal(S.clock.until-S.clock.start,left);
}
{
 const {S,cmd,party}=table122();
 S.owner={1:0,2:1,3:1};
 cmd(0,"invite",{kind:2,seats:[0,1],game:0,plots:[1,2]});assert.ok(!S.party);
 cmd(0,"invite",{kind:5,seats:[0,1,2,1],game:5});assert.ok(!S.party);
 cmd(0,"invite",{kind:1,seats:[0,1],game:1,stake:9999});assert.ok(!S.party);
 cmd(0,"invite",{kind:0,seats:[0,1],game:1});
 cmd(1,"decline");assert.equal(S.party.phase,"result");timeout122(S);
 S.tc=4;cmd(0,"invite",{kind:0,seats:[0,1],game:1});cmd(1,"accept");party.drop(1,false);
 assert.equal(S.party.phase,"result");timeout122(S);
 S.tc=8;cmd(0,"invite",{kind:0,seats:[0,1],game:1});timeout122(S);
 assert.equal(S.party.phase,"result");timeout122(S);assert.ok(!S.party);
}
for(let size=2;size<=8;size++){
 const {S,party,cmd,view,eco}=table122(size);
 const seen=new Set();
 for(let r=2;r<=14;r+=2){
   S.tc=(r-1)*size;party.advance();
   S.trust.window={};party.sync();assert.ok(!S.party);delete S.trust.window;
   S.chaos.until=now+5000;party.sync();
   const d=S.party;assert.ok(d);seen.add(d.event);
   assert.ok(d.start>=S.chaos.until);
   now=d.start;
   const total=S.players.reduce((a,p,i)=>a+eco.wealth(S,i),0);
   for(const i of d.seats){
     if(i===0){
       cmd(i,"submit",{v:9999});assert.ok(!d.sent.length);
     }
     const v=d.event===3?imports.npc(d.game,view(i).party.q):d.event===4?1:d.event===2?i+1:(i+1)%size;
     cmd(i,"submit",{v});
     if(i===0){
       const masked=view(1).party;
       assert.equal(masked.answers,undefined);assert.equal(masked.prize,undefined);
       assert.equal(masked.details,undefined);assert.deepEqual(d.sent,[0]);
     }
   }
   assert.equal(d.phase,"result");
   if(d.event===4)assert.equal(S.players.reduce((a,p,i)=>a+eco.wealth(S,i),0),total);
   timeout122(S);party.sync();assert.ok(!S.party);
 }
 party.finish();assert.ok(!S.arisan);
 assert.equal(seen.size,5);
}
console.log("V12.2 all 14 games, 6 invitations, 5 festivals, seats 2-8, hidden answers, timing, transfers OK");
{
 const q=imports.puzzle(),hard=q.marks.map(x=>x+101);
 assert.equal(imports.score(6,q,hard,0),null);
 assert.equal(imports.score(6,q,[...hard.slice(0,3),-1,-1,-1],0)[0],210);
 assert.equal(imports.score(6,q,q.marks,0)[0],300);
 const {S,party,cmd}=table122();S.owner={1:0,2:0,3:1,5:1};
 cmd(0,"invite",{kind:2,game:0,seats:[0,1],plots:[1,3]});cmd(1,"accept");
 now=S.party.start;cmd(0,"submit",{v:[0]});timeout122(S);
 assert.equal(S.owner[3],1);assert.equal(S.owner[1],0);assert.equal(S.party.phase,"result");
 timeout122(S);party.finish();
}

// V12.3 • recovery, true elimination and non-economic participation.
function rescue123(g,i=0){
 g.S.players[i].money=-125;g.settle();
 const n=g.S.rescue.n;
 return (op,amount,tile)=>g.act(i,{type:"bank",op,amount,tile,n});
}
for(let k=0;k<4;k++){
 const g=start(4,{profile:2,limit:20}),{S,eco,view,revival}=g;
 const p=S.players[0];
 Object.assign(p,{pid:"stable",hand:[1,4],loan:{due:400,lap:3},invest:4,guard:true});
 S.owner[1]=0;S.level[1]=1;S.pledge[1]=50;S.promo[1]=0;S.debt.push({from:0,to:2,amt:20});
 const send=rescue123(g);
 g.act(1,{type:"bank",op:"restart",amount:0,n:S.rescue.n});
 send("restart",4);assert.ok(S.rescue);
 send("restart",k);send("restart",0);
 assert.equal(S.rescue,null);assert.equal(S.phase,"roll");assert.equal(p.out,false);
 assert.equal(p.pid,"stable");assert.equal(p.money,imports.paths123[k][1]);
 assert.equal(S.owner[1],undefined);assert.equal(S.promo[1],undefined);
 assert.equal(p.loan,undefined);assert.equal(p.invest,undefined);
 assert.equal(p.hand.length,0);assert.equal(S.debt.length,0);
 assert.equal(view(1).players[0].money,null);
 if(k===0)assert.equal(p.guard,1);
 if(k===1){
  assert.equal(eco.wealth(S,0),450);p.money+=100;revival.income(0,100);
  assert.equal(p.money,860);assert.equal(p.investorDue,310);
  revival.income(0,2000);assert.equal(p.investorDue,0);
 }
 if(k===2){
  S.owner[1]=0;assert.equal(eco.allowed(S,1,0),false);
  S.tc=8;revival.tick();assert.ok(eco.allowed(S,1,0));
 }
 if(k===3){
  for(let j=1;j<=5;j++){S.tc=j*4;revival.tick();revival.tick()}
  assert.equal(p.money,750);assert.equal(p.warung,undefined);
 }
 const again=rescue123(g);again("restart",2);assert.ok(S.rescue);
 again("quit");assert.ok(p.out&&p.citizen);assert.equal(S.rescue,null);
}
for(const [profile,tc,expected] of [[2,64,true],[2,68,false],[0,0,false],[8,0,false]]){
 const g=start(4,{profile,limit:20});g.S.tc=tc;rescue123(g);
 assert.equal(imports.eligible123(g.S,0),expected);
 now=g.S.rescue.until+1;expire();
 assert.equal(!!g.S.players[0].revival,expected);
 assert.equal(g.S.players[0].out,!expected);
}
for(const op of ["extend","mission","shield","discount","suit"]){
 const g=start(4,{profile:2}),{S,act,eco,revival}=g,p=S.players[0];
 p.money=250;
 if(op==="extend")p.loan={due:100,lap:2};
 const bank=(tile,amount)=>act(0,{type:"bank",op:"aid",tile,amount});
 bank(op,0);assert.equal(p.stats.aidUsed,op);const m=p.money;
 bank("mission");assert.equal(p.money,m);
 if(op==="extend"){assert.equal(p.loan.due,200);assert.equal(p.loan.lap,3);assert.equal(p.money,350)}
 if(op==="mission"){S.tc=8;revival.tick();assert.equal(p.money,450)}
 if(op==="shield"){S.owner[1]=1;g.duel(0,1,1);assert.ok(!p.shield123&&!S.duel)}
 if(op==="discount"){
  S.owner[1]=0;const price=eco.cost(S,1);act(0,{type:"build",tile:1});
  assert.equal(p.money,250-price);assert.equal(p.helpBuild,false);
 }
}
{
 const g=start(4,{profile:7}),{S,view,act,finish10}=g;
 rescue123(g)("quit");
 const p=S.players[0];
 assert.ok(p.out&&p.citizen);
 const balances=()=>S.players.map(x=>x.money),before=balances();
 const vote=(op,args={})=>act(0,{type:"citizen123",op,...args});
 vote("guess",{target:1});vote("guess",{target:2});vote("favorite",{target:2});
 assert.equal(view(0).civic123.guess,1);assert.equal(view(1).civic123,undefined);
 vote("play");const {g:id,id:n,q}=view(0).civic123.game;
 const input=imports.npc(id,q);
 vote("score",{id:n,input});vote("score",{id:n,input});vote("play");
 assert.equal(view(0).civic123.game,undefined);assert.equal(p.citizen.plays,1);
 act(0,{type:"bank",op:"loan",amount:600});act(0,{type:"trust121",op:"strike",k:3,b:1});
 assert.deepEqual(balances(),before);
 S.players[1].money+=900;finish10();assert.equal(S.ranking[0],1);
 assert.equal(p.citizen.title,"Peramal Nusantara");assert.equal(S.players[2].stats.favorites,1);
}
console.log("V12.3 all four paths, 5 aid actions, cooldown, elimination, citizens and prediction privacy OK");

// V12.5.0 — host timers, reconnect grace, duplicate delivery, delayed decisions
{
 const {readyClock,keepSeat,canPlay,allowAction,sampleLink,bufferFor,recordMiss}=imports;
 for(const lag of [20,125,450,900]){
   const {S,watchTurn}=start(3);
   S.grace=1100;S.sync125=true;watchTurn();
   const c=S.clock,ms=c.until-c.start,latest=c.start,t=timers.at(-1);
   const link=sampleLink(sampleLink(null,lag*2),lag*2+20);
   assert.ok(link.jitter>0);
   const buffer=bufferFor([null,link]);assert.ok(buffer>=450&&buffer<=1250);
   assert.equal(readyClock(c,c.id+1,now,buffer),false);
   assert.ok(readyClock(c,c.id,now+lag*2,buffer));
   assert.equal(c.until-c.start,ms);assert.ok(c.start<=latest);
   assert.equal(readyClock(c,c.id,now,buffer),false);
   const a={type:"roll",turn10:S.tc,phase10:S.phase,clock125:c.id};
   assert.ok(!canPlay(S,0,a,c.start-1));assert.ok(canPlay(S,0,a,c.start));
   assert.ok(!canPlay(S,0,a,c.until));
   now=c.until-2000;
   assert.ok(keepSeat(c,now));assert.ok(!keepSeat(c,now));
   t.fn();assert.ok(!S.ev);now=c.until;t.fn();assert.ok(S.ev);
 }
 const g=start();g.S.sync125=true;g.watchTurn();
 const deadline=g.S.clock.until;
 now=g.S.clock.start+1;assert.ok(!readyClock(g.S.clock,g.S.clock.id,now,450));
 now=deadline;timers.at(-1).fn();assert.ok(g.S.ev);
 const a=start(),p=a.S.players[0];
 recordMiss(p,1);recordMiss(p,1);assert.equal(p.misses,1);recordMiss(p,3);
 a.watchTurn();assert.equal(a.S.clock.until-a.S.clock.start,6000);
 a.act(0,{type:"back125"});assert.equal(p.misses,0);assert.ok(a.S.clock.until-now>=15000);
 const c={},offer={type:"deal",op:"send",seq:1};
 assert.ok(allowAction(c,offer,now));assert.ok(!allowAction(c,offer,now));
 assert.ok(!allowAction(c,{...offer,seq:2},now+200));
 assert.ok(allowAction(c,{...offer,seq:3},now+4000));
 console.log("V12.5.0 clock bounds, ready, timeout, reconnect grace, AFK, cooldown and dedup OK");
}

// Exercise the actual host and join handlers with a virtual transport.
{
 const peers=[],later=[],ids=new Map();
 class Events {
   events={};on(k,f){this.events[k]=f}
   emit(k,v){return this.events[k]?.(v)}
 }
 class Peer extends Events{
   constructor(id){super();peers.push(this);if(id)ids.set(id,this)}
   stop(){}
   connect(id){
     const client=new Events(),server=new Events();
     this.client=client;this.server=server;
     server.send=x=>client.emit("data",structuredClone(x));
     client.send=x=>server.emit("data",structuredClone(x));
     ids.get(id).emit("connection",server);return client;
   }
 }
 function make(){
   const ids={},document={getElementById:id=>ids[id]??={value:"Test"}};
   const params={...imports,Peer,document,setReady(){},picker(){},myLook:()=>({shape:8,color:1}),
    TINTS:["red","blue","green"],SHAPES:Array(18).fill(true),selectedJob:()=>0,
    setInterval(){},clearInterval(){},setTimeout:(fn,ms)=>later.push({fn,ms}),ballotBox:async()=>({}),speed:1,epoch125:0,director:null};
   return Function(...Object.keys(params),game.slice(game.indexOf("const PROV ="),game.indexOf("// ---------- Adegan 3D"))+
    ';function receive(x){painted=structuredClone(x)};return {S,send,join,$,requestBreak,broadcast,read:()=>({painted,me,code,offline125})}')(...Object.values(params));
 }
 const h=make(),c=make();
 await h.$("host").onclick();peers[0].emit("open");
 c.$("code").value=h.read().code;c.join(false);
 const connect=()=>{const p=peers.at(-1);p.emit("open");p.client.emit("open");return p};
 const old=connect();assert.equal(c.read().me,1);assert.equal(h.S.players.length,2);
 h.send({type:"start"});assert.equal(h.S.phase,"roll");
 assert.equal(c.read().painted.players[0].money,null);
 const balance=h.S.players[1].money;
 old.server.emit("close");old.client.emit("close");
 assert.ok(h.S.players[1].away);assert.ok(c.read().offline125);
 later.at(-1).fn();const fresh=connect();
 assert.equal(c.read().me,1);assert.ok(!h.S.players[1].away);assert.equal(h.S.players.length,2);
 assert.equal(c.read().painted.players[1].money,balance);
 assert.ok(c.read().painted.resync125);assert.ok(!c.read().offline125);
 old.server.emit("close");assert.ok(!h.S.players[1].away);
 const prevId=h.S.clock.id;
 peers[0].emit("offline");assert.ok(h.S.breakState);assert.equal(h.S.clock,null);
 peers[0].emit("resumed");assert.ok(c.read().painted.breakState);
 const locked=h.S.tc;
 await fresh.client.send({type:"end",seq:98,turn10:locked,phase10:"roll"});
 assert.equal(h.S.tc,locked);assert.ok(h.S.breakState);
 h.requestBreak();h.broadcast();
 assert.ok(!c.read().painted.breakState);assert.ok(c.read().painted.clock.id>prevId);
 assert.equal(c.read().painted.players[0].money,null);
 assert.equal(c.read().painted.activity.filter(x=>x.kind==="Giliran").length,1);
 const a={type:"chat",text:"Tes ulang",seq:100};
 await fresh.client.send(a);await fresh.client.send(a);
 assert.equal(h.S.chat.filter(x=>x.text===a.text).length,1);
 console.log("V12.5.0 host + client handlers, seat recovery, balance, privacy and duplicate chat OK");
}

// V12.5.1 — projections must use the host's economy and leave the state untouched.
{
 const {quote1251,receipt}=await import("../receipt.js");
 const {S,eco,TILES,act}=start(3);
 const p=S.players[0];p.pos=1;p.coupon=true;S.phase="act";
 const review=a=>{const before=structuredClone(S),q=quote1251(S,0,a,eco,TILES);assert.deepEqual(S,before);return q};
 function check(a){
   const q=review(a);assert.ok(q&&!q.blocked);
   act(0,a);assert.equal(p.money,q.after,a.op||a.type);
 }
 const buy={type:"buy"};
 assert.ok(review(buy).rows.some(([k])=>k==="Potongan kupon"));
 check(buy);check({type:"build",tile:1});
 check({type:"bank",op:"sell",tile:1});
 S.tc+=6;
 check({type:"bank",op:"pledge",tile:1});check({type:"bank",op:"redeem",tile:1});
 check({type:"bank",op:"loan",amount:400});check({type:"bank",op:"repay"});
 const side=cash=>({tiles:[],card:-1,cash,clause:0});
 const trade={type:"deal",op:"send",give:side(100),take:side(50),fund:25};
 assert.equal(review(trade).after,p.money-75);
 S.deal={...trade,n:1};assert.equal(review({type:"deal",op:"accept"}).after,p.money+25);S.deal=null;
 S.duel={rent:90};assert.equal(review({type:"duel",op:"challenge",mode:2}).after,p.money-180);S.duel=null;
 assert.equal(quote1251(S,-1,buy,eco,TILES),null);
 const el=()=>({dataset:{},append(){},replaceChildren(){}});
 const nodes={},box={showModal(){this.open=true},close(){this.open=false},querySelector:k=>nodes[k]??=el()};
 const doc=globalThis.document,interval=globalThis.setInterval;
 globalThis.setInterval=()=>{};globalThis.document={getElementById:()=>box,createElement:el};
 const sent=[],r=receipt(()=>({s:S,i:0}),a=>sent.push(a),eco,TILES);
 const loan={type:"bank",op:"loan",amount:200};
 r.review(loan);box.close();assert.equal(sent.length,0);
 r.review(loan);p.money-=10;nodes[".main"].onclick();assert.equal(sent.length,0);
 r.review(loan);nodes[".main"].onclick();nodes[".main"].onclick();assert.deepEqual(sent,[loan]);
 globalThis.document=doc;globalThis.setInterval=interval;
 console.log("V12.5.1 price parity, trade, extreme duel, cancellation, stale and duplicate confirmation OK");
}
