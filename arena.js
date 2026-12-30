import {additions,grade122,bot122} from "./pasar-games.js";
// Host menyimpan pilihan sampai hasil dibuka. Satuan uang ribuan rupiah.
export const games = [
  [
    "Suit Jawa",
    "Gajah mengalahkan manusia, manusia mengalahkan semut, semut mengalahkan gajah.",
  ],
  [
    "Adu Dadu",
    "Pilih simpan atau lempar ulang satu kali. Nilai kedua wajib dipakai.",
  ],
  [
    "Adu Kelereng",
    "Arahkan bidikan ke sasaran emas. Atur tenaga agar kelereng berhenti di pusat.",
  ],
  [
    "Tebak Gelas",
    "Ingat lokasi biji emas. Ikuti lima pertukaran lalu pilih gelas yang menyembunyikannya.",
  ],
  [
    "Tepuk Nyamuk",
    "Tepuk nyamuk saat muncul. Enam kesempatan, satu tepukan per kesempatan.",
  ],
  [
    "Balap Karung",
    "Lompat saat penanda berada di tengah. Enam lompatan, semakin dekat semakin baik.",
  ],
  [
    "Tarik Tambang",
    "Tarik di zona emas. Stamina cukup untuk enam tarikan biasa atau tiga tarikan kuat. Tarikan kuat memberi bonus 20 poin.",
  ],
  [
    "Congklak Kilat",
    "Pilih lubang, lalu sebar biji ke kanan. Biji di lumbung bernilai satu. Berakhir di lubang kosong merebut biji di seberang. Tiga langkah.",
  ],
];
games.push(...additions);
export const modes = ["Ringan", "Standar", "Ekstrem"];
export const hands = ["Gajah", "Manusia", "Semut"];
export const prices = (r, k) => [
  Math.round(r * [0.5, 0, 0][k]),
  r,
  Math.round(r * [1.5, 1.75, 2][k]),
  k === 2 ? Math.min(100, Math.round(r * 0.25)) : 0,
];
const rand = (n) => Math.floor(Math.random() * n);
const int = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
export function puzzle() {
  const swaps = Array.from({ length: 5 }, () => {
    const x = rand(3);
    return [x, (x + 1 + rand(2)) % 3];
  });
  return {
    swaps,
    cup: rand(3),
    dice: [1 + rand(6), 1 + rand(6)],
    target: [25 + rand(51), 14 + rand(39)],
    holes: Array.from({ length: 12 }, () => 1 + rand(6)),
    marks: Array.from({ length: 6 }, () => 15 + rand(71)),
    bugs: Array.from({ length: 6 }, () => rand(9)),
  };
}
export function sow(board, i) {
  if (!int(i, 6) || !board[i]) return null;
  const b = board.slice();
  let count = b[i],
    points = 0;
  b[i] = 0;
  while (count--) {
    i = (i + 1) % 13;
    if (i === 6) points++;
    else b[i]++;
  }
  if (i < 6 && b[i] === 1 && b[12 - i]) {
    points += b[12 - i] + 1;
    b[12 - i] = b[i] = 0;
  }
  return { board: b, points };
}
export function initial(q) {
  return [...q.holes.slice(0, 6), 0, ...q.holes.slice(6)];
}
export function cup(q) {
  return q.swaps.reduce((v, [a, b]) => (v === a ? b : v === b ? a : v), q.cup);
}
export function shot([angle, power]) {
  const a = (angle * Math.PI) / 180;
  return [50 + Math.sin(a) * power, 92 - Math.cos(a) * power];
}
export function tug122(x,target){
  return x<0?0:Math.max(0,50-Math.abs(x%101-target))+(x>=101?20:0);
}
export function score(g, q, input, k) {
  if (!Array.isArray(input) || input.length > 6) return null;
  const [v] = input;
  if(g>=8)return grade122(g,q,input);
  if (g === 0) return int(v, 3) ? [v, hands[v]] : null;
  if (g === 1) {
    if (!int(v, 2)) return null;
    const n = v ? 1 + rand(6) : q.dice[k];
    return [n, v ? q.dice[k] + " → " + n : "Simpan " + n];
  }
  if (g === 2) {
    if (!Number.isInteger(v) || !int(v + 45, 91) || !int(input[1], 101))
      return null;
    const [x, y] = shot(input),
      n = Math.max(
        0,
        100 - Math.round(2 * Math.hypot(x - q.target[0], y - q.target[1])),
      );
    return [n, n + " poin"];
  }
  if (g === 3) return int(v, 3) ? [+(v === cup(q)), "Gelas " + (v + 1)] : null;
  if(g===6){
    if(input.length!==6||!input.every(v=>v===-1||int(v,202)))return null;
    if(input.reduce((a,v)=>a+(v<0?0:v>=101?2:1),0)>6)return null;
    const points=input.reduce((a,x,j)=>a+tug122(x,q.marks[j]),0);
    return [points,points+" / 300"];
  }
  if (g >= 4 && g <= 5) {
    if (
      input.length !== 6 ||
      !input.every((x) => int(x, g === 4 ? 9 : 101) || x === -1)
    )
      return null;
    const n = input.reduce(
      (t, x, j) =>
        t +
        (x < 0
          ? 0
          : g === 4
            ? +(x === q.bugs[j])
            : Math.max(0, 50 - Math.abs(x - (g === 5 ? 50 : q.marks[j])))),
      0,
    );
    return [n, n + (g === 4 ? " / 6" : " / 300")];
  }
  if (g === 7) {
    let b = initial(q),
      n = 0;
    for (const move of input) {
      const r = sow(b, move);
      if (!r) return null;
      n += r.points;
      b = r.board;
    }
    if (input.length > 3 || (input.length < 3 && b.slice(0, 6).some(Boolean)))
      return null;
    return [n, n + " biji"];
  }
  return null;
}
export function npc(g, q) {
  if(g>=8)return bot122(g,q);
  if (g === 0) return [rand(3)];
  if (g === 1) return [+(q.dice[1] < 4)];
  if (g === 2) return [rand(41) - 20, 45 + rand(36)];
  if (g === 3) return [rand(3)];
  if (g < 7)
    return q.marks.map((m, j) =>
      g === 4
        ? rand(2)
          ? q.bugs[j]
          : -1
        : Math.min(100, Math.max(0, (g === 5 ? 50 : m) + rand(51) - 25)),
    );
  let board = initial(q),
    moves = [];
  for (let j = 0; j < 3; j++) {
    const valid = [0, 1, 2, 3, 4, 5].filter((x) => board[x]);
    if (!valid.length) break;
    const x = valid[rand(valid.length)];
    moves.push(x);
    board = sow(board, x).board;
  }
  return moves;
}
export function arenaHost({
  S,
  broadcast,
  schedule,
  endDuel,
  settle,
  pay,
  say,
  auction,
  TILES,
  deck,
  rank,
}) {
  let answers = [];
  const p = (i) => S.players[i];
  function finish(d) {
    if (d.solo) {
      if (d.prize) pay(-1, d.a, d.prize);
      S.duel = null;
      S.phase = "act";
      settle();
    } else {
      if (d.bonus) {
        pay(-1, d.a, d.bonus);
        say("Bonus ekstrem " + d.bonus + ".");
      }
      endDuel(d.bill ?? d.rent);
    }
  }
  function stage(d, name, ms) {
    ms+=S.grace||0;
    if(name==="offer"||name==="plaza")ms+=Math.max(0,(S.landing||0)-Date.now());
    d.stage = name;
    d.n = ++S.n;
    d.until = Date.now() + ms;
    const id = d.n;
    schedule(() => {
      if (S.duel !== d || d.n !== id) return;
      if (name === "play") reveal(d);
      else {
        if (name !== "result")
          say(
            d.solo
              ? "Kunjungan selesai."
              : "Duel tidak dimulai. Sewa normal berlaku.",
          );
        finish(d);
      }
      broadcast();
    }, ms);
  }
  function start(a, b, pos, rent, solo = false) {
    const d = (S.duel = {
      a,
      b,
      pos,
      rent,
      solo,
      picked: [false, false],
      ready: [false, solo],
      extreme: !p(a).extreme,
    });
    S.phase = "duel";
    if (solo) {
      const ids = deck.map((_, i) => i).filter((i) => rank(i) <= 1);
      const t = TILES.flatMap((tile, i) =>
        tile.type === "city" && S.chaos?.lot!==i && S.owner[i] === undefined ? [i] : [],
      );
      d.lot = t[rand(t.length)] ?? -1;
      d.stock = ids[rand(ids.length)];
      stage(d, "plaza", 35000);
    } else if (p(b).away) finish(d);
    else stage(d, "offer", 45000);
  }
  function ready(d) {
    if (d.ready.every(Boolean)) {
      if (!d.solo && d.mode === 2) p(d.a).extreme = true;
      d.q = puzzle();
      answers = [];
      if (d.solo) {
        answers[1] = score(d.game, d.q, npc(d.game, d.q), 1);
        d.picked[1] = true;
      }
      d.go=Date.now()+3000+(S.grace||0);
      stage(d, "play", 23000+(S.grace?550:0));
    } else stage(d, "ready", 18000);
  }
  function reveal(d) {
    const [a, b] = answers;
    const win =
      !a || !b
        ? a
          ? 1
          : b
            ? -1
            : 0
        : d.game === 0
          ? [0, -1, 1][(a[0] - b[0] + 3) % 3]
          : Math.sign(a[0] - b[0]);
    d.winner = win === 1 ? d.a : win === -1 ? d.b : -1;
    d.outcome = win;
    d.labels = [a, b].map((x) => x?.[1] ?? "Waktu habis");
    if (d.solo) {
      d.prize = !a ? 0 : win === 1 ? 120 : win === 0 ? 60 : 25;
    } else {
      const v = prices(d.rent, d.mode);
      d.bill = v[1 - win];
      d.bonus = win === 1 ? v[3] : 0;
      if (d.winner >= 0) {
        const w = p(d.winner);
        w.wins = (w.wins || 0) + 1;
      }
    }
    say(
      games[d.game][0] +
        " · " +
        (win === 0
          ? "seri"
          : (win === 1 ? p(d.a).name : d.solo ? "Jawara" : p(d.b).name) +
            " menang") +
        ".",
    );
    stage(d, "result", 6500);
  }
  function visit(d, a) {
    const i = d.a,
      u = p(i);
    let msg = "";
    if (a.op === "leave") return finish(d);
    if (a.op === "arcade" && int(a.game, games.length)) {
      d.game = a.game;
      return stage(d, "ready", 20000);
    }
    if (a.op === "market" && int(a.v, 3)) {
      const v = [40, rand(2) ? 20 : 75, rand(2) ? 0 : 110][a.v];
      d.prize = v;
      msg = "Hasil lapak";
    } else if (a.op === "lottery" && int(a.v, 3)) {
      const v = rand(3);
      d.prize = a.v === v ? 160 : 20;
      msg = "Nomor pemenang " + (v + 1);
    } else if (a.op === "bazaar" && u.money >= 75 && u.hand.length < 3) {
      pay(i, -1, 75);
      u.hand.push(d.stock);
      msg = "Siasat masuk inventaris • biaya 75";
    } else if (a.op === "expo" && u.money >= 100 && !u.project) {
      pay(i, -1, 100);
      u.project = true;
      msg = "Modal 100 disetor. Hasil saat melewati Mulai.";
    } else if (a.op === "festival" && int(a.v, 3)) {
      const win = rand(3);
      d.prize = win === a.v ? 110 : 50;
      msg = "Favorit penonton • " + ["Wayang", "Tari", "Gamelan"][win];
    } else if (
      a.op === "auction" &&
      d.lot >= 0 &&
      S.owner[d.lot] === undefined
    ) {
      S.duel = null;
      auction(d.lot);
      return;
    } else return;
    d.message = msg;
    say(msg + ".");
    stage(d, "result", 5500);
  }
  function act(w, a) {
    const d = S.duel;
    if (!d || d.n !== a.n || Date.now() >= d.until) return;
    const k = w === d.a ? 0 : !d.solo && w === d.b ? 1 : -1;
    if (k < 0) return;
    if (d.stage === "plaza") return visit(d, a);
    if(d.stage==="draft"){
      if(k!==d.banning || a.op!=="ban" || !d.options.includes(a.game))return;
      d.options=d.options.filter(x=>x!==a.game);
      if(d.options.length===2){d.banning=1;return stage(d,"draft",15000)}
      d.game=d.options[0];return ready(d);
    }
    if (d.stage === "offer" && k === 0) {
      if (a.op === "pay" || a.v === 0) return finish(d);
      if (
        a.op !== "challenge" ||
        !int(a.game, games.length) ||
        !int(a.mode, 3) ||
        (a.mode === 2 && !d.extreme)
      )
        return;
      d.game = S.format==="Acak"?rand(games.length):a.game;
      d.mode = a.mode;
      if(S.format==="Draft"){
        const list=games.map((_,i)=>i);
        d.options=Array.from({length:3},()=>list.splice(rand(list.length),1)[0]);
        d.banning=0;return stage(d,"draft",15000);
      }
      d.ready[0] = S.format!=="Acak";
      return ready(d);
    }
    if (d.stage === "ready" && !d.ready[k]) {
      if (a.op === "decline" && (d.solo || d.mode === 2)) return finish(d);
      if (a.op === "ready") {
        d.ready[k] = true;
        ready(d);
      }
      return;
    }
    if (d.stage !== "play" || a.op !== "answer" || d.picked[k]) return;
    if(Date.now()<d.go)return;
    const answer = score(d.game, d.q, a.input, k);
    if (!answer) return;
    answers[k] = answer;
    d.picked[k] = true;
    if (d.picked.every(Boolean)) reveal(d);
  }
  return { start, act, finish };
}
