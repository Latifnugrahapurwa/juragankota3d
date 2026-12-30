import {play122} from "./pasar-ui.js";
import {
  games,
  hands,tug122,
  modes,
  prices,
  puzzle,
  score,
  npc,
  shot,
  initial,
  sow,
  cup,
} from "./arena.js";
import { rp, duit } from "./money.js";
const make = (parent, tag, text = "", cls = "") => {
  const e = document.createElement(tag);
  e.textContent = text;
  e.className = cls;
  parent.append(e);
  return e;
};
const button = (p, text, fn) => {
  const b = make(p, "button", text);
  b.onclick = fn;
  return b;
};
const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
const icons = ["✋", "⚄", "🔵", "🥥", "🦟", "🏁", "〰", "◉","🍘","🌴","👣","⚖","🌀","🧾"];
function menu(root, choose) {
  const grid = make(root, "div", "", "fairGrid");
  games.forEach(([name], i) =>
    button(grid, icons[i] + "  " + name, () => choose(i)),
  );
}
export function play(root, g, q, k, send) {
  const box = make(root, "section", "", "arena8");
  const controls = make(box, "div", "", "playfield");
  let done = false;
  function finish(v) {
    if (done || !box.isConnected) return;
    done = true;
    controls.inert = true;
    send(v);
  }
  if(g>=8)return play122(controls,g,q,finish);
  if (g === 0)
    hands.forEach((h, i) =>
      button(controls, ["🐘", "🧑", "🐜"][i] + " " + h, () => finish([i])),
    );
  if (g === 1) {
    const die=make(controls,"strong","","bigDie");
    function shake(done){
      controls.inert=true;
      die.classList.add("toss10");
      window.dispatchEvent(new Event("shake10"));
      let frame=0;
      const timer=setInterval(()=>{
        die.textContent="⚀⚁⚂⚃⚄⚅"[frame++%6];
        if(frame>= (reduced?2:12) || !box.isConnected){
          clearInterval(timer);die.classList.remove("toss10");
          if(!box.isConnected)return;
          controls.inert=false;done();
        }
      },75);
    }
    shake(()=>die.textContent="⚀⚁⚂⚃⚄⚅"[q.dice[k]-1]);
    button(controls, "Simpan " + q.dice[k], () => finish([0]));
    button(controls, "Lempar ulang", () => shake(()=>finish([1])));
  }
  if (g === 2) {
    const sand = make(controls, "div", "", "sand");
    const place = (el, [x, y]) => {
      el.style.left = x + "%";
      el.style.top = y + "%";
    };
    place(make(sand, "i", "", "bull"), q.target);
    const ball = make(sand, "i", "", "marble"),
      aim = make(sand, "i", "", "aim");
    place(ball, [50, 92]);
    function slider(title, min, max, value) {
      const label = make(controls, "label"),
        read = make(label, "b"),
        bar = make(label, "input");
      bar.type = "range";
      Object.assign(bar, { min, max, value });
      bar.oninput = () => {
        read.textContent = title + " " + bar.value;
        place(aim, shot(values()));
      };
      return bar;
    }
    const angle = slider("Arah", -45, 45, 0),
      power = slider("Tenaga", 0, 100, 50);
    const values = () => [+angle.value, +power.value];
    angle.oninput();
    power.oninput();
    button(controls, "Sentil kelereng", () => {
      const v = values();
      controls.inert = true;
      place(ball, shot(v));
      setTimeout(() => finish(v), reduced ? 0 : 650);
    });
  }
  if (g === 3) {
    const line = make(controls, "div", "", "cups");
    const msg = make(controls, "p", "Ingat biji emas");
    let order = [0, 1, 2],
      step = 0;
    const cups = order.map((i) => {
      const b = button(line, i === q.cup ? "🟡" : "∩", () =>
        finish([order.indexOf(i)]),
      );
      b.disabled = true;
      return b;
    });
    const layout = () =>
      cups.forEach((b, i) => (b.style.left = 1 + order.indexOf(i) * 33 + "%"));
    layout();
    function swap() {
      if (!box.isConnected) return;
      if (step === 5) {
        msg.textContent = "Di mana bijinya?";
        cups.forEach((b, i) => {
          b.disabled = false;
          b.textContent = order.indexOf(i) + 1;
        });
        return;
      }
      const [a, b] = q.swaps[step++];
      msg.textContent =
        "Tukar " + (a + 1) + " ↔ " + (b + 1) + " · " + step + "/5";
      cups.forEach((x, i) => {
        x.textContent = "∩";
        x.style.top = order.indexOf(i) === a ? "0px" : "28px";
      });
      [order[a], order[b]] = [order[b], order[a]];
      layout();
      setTimeout(swap, 950);
    }
    setTimeout(swap, 1800);
  }
  if (g >= 4 && g <= 6) {
    const values = [],
      info = make(controls, "p"),
      field = make(controls, "div", "", g === 4 ? "bugs" : "gauge");
    let race,
      token,
      stamina=6,progress = 0,
      pad,
      marker,
      target,
      round = -1,
      origin = performance.now() + 900,
      now = -1;
    const period = g === 4 ? 1350 : 1650;
    const hit = (v) => {
      if (round < 0 || round >= 6 || values[round] != null || now < 0) return;
      if(g===6){
        const cost=v>=101?2:1;
        if(stamina<cost)return;
        stamina-=cost;
      }
      values[round] = v;
      const points =
        g === 4
          ? Number(v === q.bugs[round])
          : g===6?tug122(v,q.marks[round]):Math.max(0,50-Math.abs(v-50));
      progress += points;
      if (token) {
        token.style.left = 6 + (87 * progress) / 300 + "%";
        if (!reduced)
          token.animate(
            [
              { transform: "translateY(0)" },
              { transform: "translateY(-10px)" },
              { transform: "translateY(0)" },
            ],
            350,
          );
      }
      info.textContent =
        "+" + points + " · Total " + progress + " · " + (round + 1) + "/6";
      if (round === 5||stamina===0)
        finish(Array.from({ length: 6 }, (_, j) => values[j] ?? -1));
    };
    if (g === 4)
      pad = Array.from({ length: 9 }, (_, i) =>
        button(field, "·", () => hit(i)),
      );
    else {
      race = make(controls, "div", "", g === 5 ? "sackTrack" : "ropeTrack");
      token = make(race, "i", "");
      target = make(field, "i", "", "goldZone");
      marker = make(field, "i", "", "needle");
      button(controls, g === 5 ? "Lompat" : "Tarik", () => hit(now));
      if(g===6){
        const hard=button(controls,"Tarik kuat · 2",()=>hit(now+101));
        button(controls,"Istirahat",()=>{
          if(round<0||round>=6||values[round]!=null)return;
          values[round]=-1;info.textContent="Istirahat · stamina "+stamina;
        });
        const label=make(controls,"small","");
        function energy(){
          label.textContent="Stamina "+stamina+"/6";hard.disabled=stamina<2;
          if(!done&&box.isConnected)setTimeout(energy,150);
        }
        energy();
      }
    }
    info.textContent = "Bersiap…";
    function frame(t) {
      if (done || !box.isConnected) return;
      const elapsed = t - origin,
        j = Math.floor(elapsed / period);
      if (j >= 6)
        return finish(Array.from({ length: 6 }, (_, i) => values[i] ?? -1));
      if (j >= 0) {
        const f = (elapsed % period) / period;
        if (j !== round) {
          round = j;
          info.textContent = "Kesempatan " + (j + 1) + " / 6";
          if (pad)
            pad.forEach(
              (x, i) => (x.textContent = i === q.bugs[j] ? "🦟" : "·"),
            );
          else target.style.left = (g === 5 ? 50 : q.marks[j]) + "%";
        }
        now = Math.round(100 * (j % 2 ? 1 - f : f));
        if (marker) marker.style.left = now + "%";
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (g === 7) {
    let b = initial(q),
      v = [],
      points = 0;
    function paint() {
      controls.replaceChildren();
      make(
        controls,
        "p",
        "Lumbung " + points + "  ·  Langkah " + (v.length + 1) + " / 3",
      );
      const table = make(controls, "div", "", "congklak");
      for (let i = 12; i > 6; i--) make(table, "span", b[i]);
      for (let i = 0; i < 6; i++)
        button(table, b[i], () => {
          const r = sow(b, i);
          b = r.board;
          points += r.points;
          v.push(i);
          if (v.length === 3 || !b.slice(0, 6).some(Boolean)) finish(v);
          else paint();
        }).disabled = !b[i];
      make(controls, "small", "Baris bawah milikmu → lumbung → baris atas");
    }
    paint();
  }
}
const training = make(document.body, "dialog", "", "fair");
let expiry, practiceClock;
setInterval(() => {
  if (training.open && practiceClock?.isConnected)
    practiceClock.textContent =
      Math.max(
        0,
        Math.ceil((+practiceClock.dataset.end - performance.now()) / 1000),
      ) + " dtk";
}, 200);
document.getElementById("train").onclick = () => {
  document.getElementById("menu").open = false;
  training.showModal();
  pick();
};
training.onclose = () => {
  clearTimeout(expiry);
  training.replaceChildren();
};
function pick() {
  training.replaceChildren();
  clearTimeout(expiry);
  button(training, "Tutup", () => training.close());
  make(training, "h2", "Latihan Alun-Alun");
  make(training, "p", "Lawan Jawara tanpa mempertaruhkan kas.");
  menu(training, (g) => {
    training.replaceChildren();
    button(training, "Kembali", pick);
    practiceClock = make(training, "time", "20 dtk");
    practiceClock.dataset.end = performance.now() + 20000;
    make(training, "h2", games[g][0]);
    make(training, "p", games[g][1]);
    const q = puzzle();
    function result(input) {
      clearTimeout(expiry);
      training.replaceChildren();
      const a = score(g, q, input, 0),
        b = score(g, q, npc(g, q), 1);
      const outcome = !a
        ? -1
        : g === 0
          ? [0, -1, 1][(a[0] - b[0] + 3) % 3]
          : Math.sign(a[0] - b[0]);
      make(
        training,
        "h2",
        !a
          ? "Waktu habis"
          : outcome === 1
            ? "Kamu menang"
            : outcome === 0
              ? "Seri"
              : "Jawara menang",
      );
      make(training, "p", (a?.[1] ?? "—") + "  •  " + b[1]);
      if (g === 3) make(training, "p", "Biji di gelas " + (cup(q) + 1));
      button(training, "Pilih permainan", pick);
      button(training, "Tutup", () => training.close());
    }
    play(training, g, q, 0, result);
    expiry = setTimeout(() => result([]), 20000);
  });
}
let key;
export function duel(c, s) {
  const d = s.duel,
    root = document.getElementById("duel");
  root.hidden = !d;
  document.getElementById("train").hidden = s.phase !== "lobby";
  if (!d) {
    key = null;
    return;
  }
  const me = c.me(),
    k = me === d.a ? 0 : !d.solo && me === d.b ? 1 : -1;
  const id = [me, d.n, d.ready.join(""), k < 0 ? d.picked.join("") : d.picked[k]].join("/");
  if (id === key) return;
  key = id;
  root.replaceChildren();
  root.scrollTop = 0;
  const send = (op, v = {}) => c.send({ type: "duel", n: d.n, op, ...v });
  const title = d.solo
    ? "Alun-Alun Nusantara"
    : "Duel • " + c.TILES[d.pos].name;
  make(root, "small", title);
  make(root, "time").id = "duelTimer";
  const names = [s.players[d.a].name, d.solo ? "Jawara" : s.players[d.b].name];
  const heading = (g) => {
    make(root, "h2", games[g][0]);
    make(root, "p", games[g][1]);
  };
  function stakes(i) {
    const [win, tie, lose, bonus] = prices(d.rent, i);
    return (
      modes[i] +
      " · menang " +
      rp(win) +
      (bonus ? " + bonus " + rp(bonus) : "") +
      " · seri " +
      rp(tie) +
      " · kalah " +
      rp(lose)
    );
  }
  if (d.stage === "plaza") {
    make(root, "h2", "Pesta rakyat");
    if (k !== 0) return make(root, "p", names[0] + " memilih kegiatan.");
    const box = make(root, "div");
    function options(title, items, fn) {
      box.replaceChildren();
      make(box, "h3", title);
      items.forEach((item, v) => button(box, item, () => fn(v)));
      button(box, "Kembali", list);
    }
    function list() {
      box.replaceChildren();
      const p = s.players[me],
        grid = make(box, "div", "", "fairGrid");
      button(grid, "Pasar malam", () =>
        options(
          "Pilih lapak • hasil bersih",
          ["Jamu • pasti 40", "Sate • 20 atau 75", "Kerajinan • 0 atau 110"],
          (v) => send("market", { v }),
        ),
      );
      button(grid, "Festival budaya", () =>
        options(
          "Pilih pentas • favorit mendapat 110 ribu, lainnya 50 ribu",
          ["Wayang", "Tari", "Gamelan"],
          (v) => send("festival", { v }),
        ),
      );
      button(grid, "Undian gratis", () =>
        options(
          "Tebak nomor • benar 160 ribu, lainnya 20 ribu",
          ["1", "2", "3"],
          (v) => send("lottery", { v }),
        ),
      );
      button(grid, "Bazar Siasat", () =>
        options(
          "Beli satu kartu untuk disimpan",
          [c.deck[d.stock][0] + " • " + rp(75)],
          () => send("bazaar"),
        ),
      ).disabled = p.money < 75 || p.hand.length >= 3;
      button(grid, "Lelang tanah", () =>
        options(
          "Lelang publik • menutup giliran",
          [
            c.TILES[d.lot].name +
              " • mulai " +
              rp(Math.round(c.eco.quote(s,d.lot) * 0.55)),
          ],
          () => send("auction"),
        ),
      ).disabled = d.lot < 0;
      button(grid, "Pameran investasi", () =>
        options(
          "Saat melewati Mulai, hasil 60, 120 atau 170 ribu",
          ["Tanam modal " + rp(100)],
          () => send("expo"),
        ),
      ).disabled = p.money < 100 || p.project;
      button(box, "Main lawan Jawara", () => {
        box.replaceChildren();
        make(box, "p", "Hadiah menang 120 ribu, seri 60 ribu, kalah 25 ribu.");
        menu(box, (game) => send("arcade", { game }));
        button(box, "Kembali", list);
      });
      button(box, "Lewati", () => send("leave"));
    }
    list();
    return;
  }
  if(d.stage==="draft"){
    make(root,"h2",names[d.banning]+" mencoret satu permainan");
    make(root,"p",stakes(d.mode));
    d.options.forEach(game=>button(root,games[game][0],()=>send("ban",{game})).disabled=k!==d.banning);
    return;
  }
  if (d.stage === "offer") {
    make(root, "h2", names[0] + " vs " + names[1]);
    make(root, "p", "Sewa normal " + rp(d.rent));
    if (k !== 0) return make(root, "p", "Menunggu keputusan " + names[0]);
    button(root, "Bayar langsung", () => send("pay"));
    const choices = make(root, "div");
    function choose() {
      choices.replaceChildren();
      make(choices, "h3", "Duel Sewa · pilih risiko");
      const selectGame=(game)=>{
        choices.replaceChildren();
        headingIn();
        function headingIn() {
          if(s.format!=="Bebas")return make(choices,"h3",s.format==="Draft"?"Draft · coret bergantian dari tiga permainan":"Permainan dipilih acak");
          make(choices, "h3", games[game][0]);
          make(choices, "p", games[game][1]);
        }
        make(
          choices,
          "small",
          "Pembayaran penantang • ekstrem sekali per pertandingan dengan persetujuan pemilik",
        );
        for (let i = 0; i < 3; i++)
          button(choices, stakes(i)+" · sisa jika kalah "+rp(s.players[me].money-prices(d.rent,i)[2]), () =>
            send("challenge", { game, mode: i }),
          ).disabled = i === 2 && !d.extreme;
        if(s.format==="Bebas")button(choices, "Kembali", choose);
      };
      if(s.format==="Bebas")menu(choices,selectGame);else selectGame(0);
    }
    choose();
    return;
  }
  if (d.stage === "result") {
    if (d.message) {
      make(root, "h2", duit(d.message));
      if (d.prize != null) make(root, "strong", "+" + rp(d.prize));
      return;
    }
    make(root, "h2", games[d.game][0]);
    const scores = make(root, "div", "", "fairGrid");
    names.forEach((n, i) => {
      const b = make(
        scores,
        "article",
        "",
        d.outcome === (i === 0 ? 1 : -1)
          ? "champion"
          : d.outcome
            ? "runnerUp"
            : "",
      );
      make(b, "small", n);
      if(d.game===1&&d.labels[i]!=="Waktu habis"){
        const roll=make(b,"strong","⚄","toss10");
        const reveal=make(b,"strong",d.labels[i]);
        reveal.hidden=true;
        const timer=setInterval(()=>roll.textContent="⚀⚁⚂⚃⚄⚅"[Math.floor(Math.random()*6)],90);
        setTimeout(()=>{clearInterval(timer);roll.remove();reveal.hidden=false},reduced?120:1000);
      }else make(b,"strong",d.labels[i]);
    });
    if (d.game === 3) make(root, "p", "Biji di gelas " + (cup(d.q) + 1));
    make(
      root,
      "h2",
      !d.outcome ? "Seri" : names[d.outcome === 1 ? 0 : 1] + " menang",
    );
    make(
      root,
      "p",
      d.solo
        ? "Hadiah " + rp(d.prize)
        : "Sewa " + rp(d.bill) + (d.bonus ? " · Bonus " + rp(d.bonus) : ""),
    );
    return;
  }
  heading(d.game);
  if (d.stage === "ready") {
    if (!d.solo)
      make(root, "p", "Pembayaran " + names[0] + " • " + stakes(d.mode));
    if (k >= 0 && !d.ready[k]) {
      button(root, d.mode === 2 ? "Setuju & mulai" : "Siap bermain", () =>
        send("ready"),
      );
      if (d.solo || d.mode === 2)
        button(root, d.solo ? "Lewati" : "Tolak • sewa normal", () =>
          send("decline"),
        );
    } else make(root, "p", "Menunggu " + names[d.ready[0]?1:0] + " siap.");
    return;
  }
  if (k < 0 || d.picked[k])
    return make(
      root,
      "p",
      k < 0
        ? names.map((n, i) => n + (d.picked[i] ? " ✓" : " …")).join(" • ")
        : "Pilihan terkunci. Menunggu lawan…",
    );
  const count=make(root,"strong","","count10");
  function begin(){
    if(!count.isConnected)return;
    const left=Math.ceil((s.localGo-performance.now())/1000);
    if(left>0){count.textContent=left>3?"Bersiap…":left;setTimeout(begin,50);return}
    count.remove();
    play(root,d.game,d.q,k,input=>send("answer",{input}));
  }
  begin();
}
