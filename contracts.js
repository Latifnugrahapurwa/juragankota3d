import { job, activity } from "./market.js";
// Host owns offers and commitments. Arithmetic is in thousands of rupiah.
export function contracts(S, T, finish, broadcast, schedule,social) {
  const P = (i) => S.players[i],
    valid = (i) => Number.isInteger(i) && P(i) && !P(i).out && !P(i).away;
  const available = (i, side) =>
    Array.isArray(side?.tiles) &&
    side.tiles.length <= 38 &&
    new Set(side.tiles).size === side.tiles.length &&
    side.tiles.every(
      (t) => Number.isInteger(t) && S.owner[t] === i && !S.pledge[t],
    ) &&
    Number.isSafeInteger(side.cash) &&
    side.cash >= 0 &&
    side.cash <= P(i).money &&
    [0, 1, 2].includes(side.clause) &&
    (side.card === -1 ||
      (Number.isInteger(side.card) && P(i).hand.includes(side.card)));
  const eligible = (d, i) =>
    valid(i) &&
    valid(d.from) &&
    i !== d.from &&
    (d.to === i || d.to === -1) &&
    available(d.from, d.give) &&
    available(i, d.take) &&
    [0, 100, 200].includes(d.fund) &&
    P(i).money >= d.take.cash + d.fund &&
    P(d.from).money >= d.give.cash + d.fund &&
    (!d.fund ||
      !S.pacts.some(
        (x) =>
          (x.kind === 3 && x.a === i && x.b === d.from) ||
          (x.kind === 3 && x.b === i && x.a === d.from),
      )) &&
    [i, d.from].every(
      (j, k) =>
        P(j).hand.length -
          Number([d.take, d.give][k].card >= 0) +
          Number([d.give, d.take][k].card >= 0) <=
        3,
    );
  function record(text) {
    S.log = text;
    S.ledger.unshift(text);
    S.ledger.length = Math.min(S.ledger.length, 16);
  }
  function close(text) {
    const d = S.deal;
    if (!d) return;
    if(text==="Tawaran ditarik.")P(d.from).stats.cancel=(P(d.from).stats.cancel||0)+1;
    if(text==="Tawaran ditolak.")social?.publish("failed",d.from,"Tawaran "+P(d.from).name+" ditolak.");
    S.deal = null;
    S.phase = d.resume;
    record(text);
    finish();
  }
  function submit(i, a) {
    const old = S.deal;
    if (old) {
      if (old.n !== a.n || Date.now() >= old.until) return;
      if (a.op === "cancel" && i === old.from) return close("Tawaran ditarik.");
      if (i === old.from || ![i, -1].includes(old.to)) return;
      if (a.op === "reject" && old.to === i) return close("Tawaran ditolak.");
      if (a.op === "accept") {
        if (!eligible(old, i)) return;
        const j = old.from;
        social?.link("trade",i,j);if(old.fund)social?.link("invest",i,j);
        social?.publish("trade",j,P(j).name+" dan "+P(i).name+" sepakat berdagang.","",i);
        for(const id of [j,i]){const a=P(id).stats;a.trades++;(a.partners??={})[id===i?j:i]=true}
        const swap = (x, y, v) => {
          for (const t of v.tiles) {
            S.owner[t] = y;
            activity(S, T[t]);
            delete S.promo[t];
            delete S.share[t];
          }
          if (v.card >= 0) {
            P(x).hand.splice(P(x).hand.indexOf(v.card), 1);
            P(y).hand.push(v.card);
          }
          P(x).money -= v.cash + old.fund;
          P(y).money += v.cash;
          if (v.clause)
            S.pacts.push({
              kind: v.clause,
              a: x,
              b: y,
              expires: S.tc + S.players.length * 4,
            });
        };
        swap(j, i, old.give);
        swap(i, j, old.take);
        if (old.fund)
          S.pacts.push({
            kind: 3,
            a: j,
            b: i,
            stake: old.fund,
            expires: S.tc + 2 * S.players.length,
          });
        const summary = (v) =>
          [
            v.cash ? v.cash + " ribu" : "",
            ...v.tiles.map((t) => T[t].name),
            v.card >= 0 ? "kartu" : "",
            v.clause === 1 ? "bebas sewa" : v.clause === 2 ? "bagi hasil" : "",
          ]
            .filter(Boolean)
            .join(", ") || "—";
        return close(
          P(j).name +
            " memberi " +
            summary(old.give) +
            " ↔ " +
            P(i).name +
            " memberi " +
            summary(old.take) +
            (old.fund ? " · investasi bersama " + old.fund + " per orang" : ""),
        );
      }
      if (old.depth >= 3 || a.to !== old.from) return;
    } else if (
      i !== S.turn ||
      !["roll", "act"].includes(S.phase) ||
      a.n !== S.tc ||
      S.lastDeal === S.tc
    )
      return;
    if (a.op !== "send" || !valid(i) || !available(i, a.give) || !a.take)
      return;
    const d = {
      from: i,
      to: a.to,
      give: a.give,
      take: a.take,
      fund: a.fund,
      depth: old ? old.depth + 1 : 0,
      resume: old?.resume || S.phase,
    };
    if (
      ![a.give, a.take].some(
        (v) => v.tiles?.length || v.cash || v.clause || v.card >= 0,
      ) &&
      !a.fund
    )
      return;
    if (
      (!old && a.take.card !== -1) ||
      (old && a.take.card !== -1 && a.take.card !== old.give.card)
    )
      return;
    if (!S.players.some((_, j) => eligible(d, j))) return;
    S.lastDeal = S.tc;
    S.phase = "deal";
    S.deal = d;
    d.n = ++S.n;
    d.until = Date.now() + 30000+(S.grace||0);
    schedule(() => {
      if (S.deal === d) {
        close("Tawaran kedaluwarsa.");
        broadcast();
      }
    }, 30000+(S.grace||0));
  }
  function mature() {
    S.pacts = S.pacts.filter((x) => {
      if (x.expires > S.tc) return true;
      if (x.kind === 3) {
        const roll = 1 + Math.floor(Math.random() * 6),
          v = Math.round(x.stake * (roll <= 2 ? 0.75 : roll <= 4 ? 1.1 : 1.5));
        for (const j of [x.a, x.b])
          if (!P(j).out)
            {
              const income=v+(job(S,j)===2?Math.round(x.stake*.1):0);
              P(j).money+=income;P(j).stats.profit+=income-x.stake;
            }
        record(
          "Investasi " +
            P(x.a).name +
            " dan " +
            P(x.b).name +
            " · dadu " +
            roll +
            " · hasil dasar masing-masing " +
            v +
            " ribu.",
        );
      }
      return false;
    });
  }
  function remove(i) {
    S.pacts = S.pacts.filter((x) => {
      if (x.a !== i && x.b !== i) return true;
      if (x.kind === 3) P(x.a === i ? x.b : x.a).money += x.stake;
      return false;
    });
  }
  function consume(kind, owner, visitor) {
    const k = S.pacts.findIndex(
      (x) =>
        x.kind === kind && x.a === owner && (kind === 2 || x.b === visitor),
    );
    if (k < 0) return null;
    return S.pacts.splice(k, 1)[0];
  }
  return { submit, mature, close, remove, consume };
}
