import {tableUI,organizeRoom} from "./table.js";
import { studio } from "./studio.js";
import { detailPack } from "./detail-pack.js";
import {cityClock,dreams} from "./dreams.js";
import {rollTime,cameraIntent,blockedView} from "./motion.js";
import {soundscape} from "./ambience.js";
import {cleanHUD} from "./clean.js";
import {receipt} from "./receipt.js";
import {sampleLink,bufferFor,quality,readyClock,keepSeat,allowAction,recordMiss,canPlay} from "./fairplay.js";
import {socialHost,flavor} from "./tongkrongan.js";
import {hangout} from "./hangout.js";
import {atlas} from "./atlas.js";
import {districts} from "./districts.js";
import {condition,boulevard} from "./street.js";
import {dashboard,room,chart} from "./definitive.js";
import {trustSettings,trustHost} from "./trust.js";
import {partyHost,setParty} from "./party.js";
import {setup123,eligible123,paths123,revivalHost} from "./revival.js";
import {showCitizen} from "./citizen.js";
import {showParty} from "./party-ui.js";
import {showTrust} from "./trust-ui.js";
import {configure,controller12} from "./chaos.js";
import {display12} from "./panel12.js";
import {sound} from "./ambience.js";
import { ballotBox, sealVote } from "./ballot.js";
import {
  living,
  initMarket,
  activity,
  job,
  professions,
  round,
} from "./market.js";
import { marketUI, marketScene, selectedJob } from "./outlook.js";
import { arenaHost } from "./arena.js";
import { pool, rank, rarity } from "./expansion.js";
import { contracts } from "./contracts.js";
import { center } from "./center.js";
import { loadCollection, furnish, environment } from "./collection.js";
import { life } from "./life.js";
import { direction } from "./direction.js";
import { styles as cinemaStyles } from "./cast.js";
import { portrait, disposeFigure, tickActor } from "./chars.js";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import decks from "./cards.js";
import buildCity from "./city.js";
import buildBoard from "./board.js";
import createAnim from "./anim.js";
import { createGraphics, pbr } from "./graphics.js";
import hud from "./hud.js";
import * as fx from "./fx.js";
import { rp, duit } from "./money.js";
import { SHAPES, TINTS, look as myLook, picker, figure } from "./chars.js";
import { EVENTS, MISSIONS, assign, applyEvent, side, chat } from "./extras.js";
import Peer from "./net.js";

// ---------- Data papan ----------
import { rules, regions, terms, property, taxes, stages } from "./economy.js";
import { bank, market } from "./bank.js";
const PROV = [
  ["Jawa Barat", 2318],
  ["Jawa Tengah", 2327],
  ["DI Yogyakarta", 2417],
  ["Jawa Timur", 2447],
  ["Nusa Tenggara Timur", 2456],
  ["Nusa Tenggara Barat", 2674],
  ["Bengkulu", 2827],
  ["Lampung", 3048],
  ["Kalimantan Barat", 3055],
  ["Banten", 3101],
  ["Sulawesi Tengah", 3180],
  ["Sumatera Barat", 3183],
  ["Bali", 3207],
  ["Sumatera Utara", 3229],
  ["Sulawesi Tenggara", 3306],
  ["Sulawesi Barat", 3316],
  ["Maluku", 3334],
  ["Gorontalo", 3405],
  ["Jambi", 3471],
  ["Maluku Utara", 3510],
  ["Kalimantan Tengah", 3686],
  ["Kalimantan Selatan", 3725],
  ["Kalimantan Timur", 3762],
  ["Papua Barat Daya", 3766],
  ["Kalimantan Utara", 3775],
  ["Riau", 3780],
  ["Papua Barat", 3841],
  ["Kepulauan Riau", 3880],
  ["Sulawesi Selatan", 3921],
  ["Aceh", 3933],
  ["Sumatera Selatan", 3943],
  ["Sulawesi Utara", 4003],
  ["Bangka Belitung", 4035],
  ["Papua Tengah", 4286],
  ["Papua", 4436],
  ["Papua Selatan", 4508],
  ["Papua Pegunungan", 4509],
  ["DKI Jakarta", 5730],
];
const N = 52,
  SIDE = 13;
const COLORS = Array.from(
  { length: 13 },
  (_, g) => `hsl(${Math.round((g * 360) / 13)},62%,55%)`,
);
const TILES = [];
let city = 0,
  cards = 0;
for (let s = 0; s < 4; s++) {
  TILES.push({
    name: ["Mulai", "Penjara", "Alun-Alun Nusantara", "Ditangkap"][s],
    type: ["start", "visit", "free", "gojail"][s],
  });
  for (let k = 1; k < SIDE; k++) {
    if (s % 2 ? k === 3 || k === 9 : k === 4) {
      const deck = cards++ % 2;
      TILES.push({ name: ["Nasib", "Siasat"][deck], type: "card", deck });
    } else if (k === (s % 2 ? 6 : 9))
      TILES.push({ name: "Pajak " + taxes[s], tax: s, type: "tax" });
    else {
      const [name, ump] = PROV[city];
      TILES.push(property(name, ump));
      city++;
    }
  }
}

// ---------- Aturan (hanya dijalankan host) ----------
let S = {
  players: [],
  tone:1,kabar:[],pairs:{},limit:20, format:"Draft", unique:false, lots:{}, quotes:{}, recent:[[],[]],
  owner: {},
  level: {},
  turn: 0,
  tc: 0,
  phase: "lobby",
  log: "",
  ev: null,
  ask: null,
  n: 0,
  slow: 0,
  half: {},
  boost: {},
  share: {},
  trap: {},
  trapEnd: {},
  noBuild: {},
  debt: [],
  pledge: {},
  paid: {},
  pacts: [],
  ledger: [],
  promo: {},
};
let pending = null,
  asked = false;
const P = (i) => S.players[i];
const social=socialHost(S);
const exchange = contracts(S, TILES, settle, broadcast, setTimeout,social);
const eco = rules(TILES),
  rent = (i) => eco.rent(S, i),
  buildCost = (i) => eco.cost(S, i),
  gaji = () => eco.salary(S, S.turn),
  wealth = (i) => eco.wealth(S, i);
const chaos=controller12(S,TILES,eco,social);
const trust=trustHost(S,TILES,eco,chaos,social,broadcast,setTimeout,id=>DECKS[1][id]?.[0]||"Kartu");
const party=partyHost(S,TILES,eco,trust,chaos,social,setTimeout,broadcast);
const revival=revivalHost(S,eco,social);
const say = (t) => {
  S.log += " " + t;
};
const pay = (a, b, v) => {
  if (a >= 0) P(a).money -= v;
  if (b >= 0 && b !== undefined) P(b).money += v;
};
const comp = (a, b, v) => {
  if (v && job(S, a) === 4 && !P(a).ins && P(a).legalRound !== round(S)) {
    P(a).legalRound = round(S);
    v = Math.round(v * 0.75);
    say("Pengacara mengurangi ganti rugi 25%.");
  }
  if (v && P(a).ins) {
    P(a).ins = 0;
    say("Asuransi menanggung ganti rugi.");
    pay(-1, b, v);
  } else pay(a, b, v);
};
const die = () => {
  const v = 1 + Math.floor(Math.random() * 6);
  S.rolls?.push(v);
  say(`Dadu: ${v}.`);
  return v;
};
const track = () => {
  S.before = S.players.map((p) => p.money);
  S.rolls = [];
  S.mark = S.log.length;
};
const foes = (i) =>
  S.players.map((p, j) => j).filter((j) => j !== i && !P(j).out);
const owned = (i) =>
  Object.keys(S.owner)
    .map(Number)
    .filter((t) => S.owner[t] === i);
const skip = (i) => {
  if (!P(i).immune) P(i).skip = 1;
};
const jail = (i) => {
  if (P(i).inside) {
    P(i).inside = 0;
    say("Lolos berkat orang dalam.");
  } else {
    P(i).pos = SIDE;
    P(i).jail = 3;
    if(P(i).stats){
      const a=P(i).stats;a.jailed=(a.jailed||0)+1;
      social.publish("jail",i,P(i).name+" masuk penjara.",a.previousJail===(P(i).laps||0)&&a.jailed>1?"CHECK-IN LAGI":"");
      a.previousJail=P(i).laps||0;
    }
  }
};
const move = (i, n) => {
  const p = P(i);
  if (p.pos + n >= N || (n<0&&p.pos>0&&p.pos+n<=0)) {
    const fee=owned(i).reduce((v,t)=>v+Math.round(TILES[t].price*[0,.01,.02,.03,.05][S.level[t]||0]),0);
    const netSalary=eco.salary(S,i)-fee;p.money+=netSalary;revival.income(i,netSalary);
    p.stats.upkeep+=fee;social.publish("pay",i,p.name+" melewati Mulai.");
    if(fee) say("Perawatan "+fee+".");
    if (p.project) {
      p.project = false;
      const v = [60, 120, 170][Math.floor(Math.random() * 3)];
      p.money += v;
      p.stats.profit+=v-100;
      say("Pameran investasi cair " + v + ".");
    }
    p.laps = (p.laps || 0) + 1;
    if (p.laps % 3 === 0 && p.mission&&S.rules12.quests!==2) p.reroll = true;
    if (p.loan && p.laps >= p.loan.lap) {
      say("Pelunasan bank " + p.loan.due + ".");
      p.money -= p.loan.due;
      p.loan = null;p.stats.repaid=true;trust.rep(S.players.indexOf(p),3);
    }
    S.debt = S.debt.filter((d) => d.from !== i || (pay(i, d.to, d.amt), false));
  }
  if (S.ask && i === S.turn) S.ask.moved = true;
  p.pos = (p.pos + n + N) % N;
};
const CHOICE_MS = 45000;
function ask(who, opts, onLeave) {
  if(P(who)?.out) {
    if(onLeave)onLeave();
    else say("Pemain sudah keluar. Aksi dibatalkan.");
    return;
  }
  asked = true;
  const n = ++S.n;
  const wait=CHOICE_MS+(S.grace||0)+Math.max(0,(S.landing||0)-Date.now())+(!S.ask?.stored?2200:0);
  pending = opts.map((o) => o[1]);
  pending.onLeave = onLeave;
  S.ask = {
    ...S.ask,
    until: Date.now() + wait,
    n,
    who,
    labels: opts.map((o) => o[0]),
  };
  setTimeout(() => {
    if (S.ask?.n === n) {
      choose(S.ask.label === "Pemilu" ? S.ask.labels.length - 1 : 0);
      broadcast();
    }
  }, wait);
}
const pickFoe = (f) => {
  const a = S.turn;
  ask(
    a,
    foes(a).map((b) => [
      P(b).name,
      () => {
        if(P(b).out)return say("Sasaran sudah keluar. Aksi dibatalkan.");
        if(S.ask.deck===1&&["Perang harga","Rebut pelanggan","Biaya izin","Inspeksi mendadak","Sengketa merek","Audit toko","Lisensi dagang","Denda monopoli","Sengketa royalti","Sengketa lahan","Sabotase","Gosip berhantu","Tukar jalur","Calo tanah","Pinjam nama","Demo warga","Copet pasar","Surat kaleng","Penggusuran","Endorse paksa","Salah alamat","Penagih utang","Tutup akses","Bagi rata"].includes(S.ask.title)){if(!trust.legacy(a,b)){say("Aliansi aktif. Putuskan perjanjian dahulu.");return}social.link("attack",a,b);chaos.add(8,a)}
        if (
          (P(b).guard || P(b).ref) &&
          [
            "Perang harga",
            "Rebut pelanggan",
            "Biaya izin",
            "Inspeksi mendadak",
            "Sengketa merek",
            "Audit toko",
            "Lisensi dagang",
            "Denda monopoli",
            "Sengketa royalti",
            "Sengketa lahan",
            "Sabotase",
            "Gosip berhantu",
            "Tukar jalur",
            "Calo tanah",
            "Pinjam nama",
            "Demo warga",
            "Copet pasar",
            "Surat kaleng",
            "Penggusuran",
            "Endorse paksa",
            "Salah alamat",
            "Penagih utang",
            "Tutup akses",
            "Bagi rata",
          ].includes(S.ask.title)
        ) {
          if (P(b).guard) {
            P(b).guard = 0;
            say("Serangan diblokir.");
            return;
          }
          P(b).ref = 0;
          say("Serangan dipantulkan!");
          f(b, a);
        } else f(a, b);
      },
    ]),
  );
};
const DECKS = decks({
  S,
  TILES,
  N,
  pay,
  comp,
  die,
  say,
  skip,
  jail,
  foes,
  pickFoe,
  ask,
  move,
  owned,
  even: () => die() % 2 === 0,
  tier: (v, ...x) => x[Math.ceil(v / 2) - 1],
  until: (r) => S.tc + r * S.players.length,
  rich: (i) => foes(i).sort((x, y) => wealth(y) - wealth(x))[0],
});
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function present(deck, id, stored = false) {
  const [title, desc, options] = DECKS[deck][id],
    who = S.turn,
    p = P(who);
  track();
  if (!stored) p.cards = (p.cards || 0) + 1;
  S.phase = "card";
  S.ask = { deck, title, desc:[flavor(S.tone,deck,id,title),desc].filter(Boolean).join(" "), rarity: rarity[rank(id)], stored };
  const choices = options(who);
  if (deck === 1 && !stored) {
    if (p.hand.length < 3)
      choices.unshift([
        "Simpan untuk nanti",
        () => {
          p.hand.push(id);
          say("Masuk inventaris.");
        },
      ]);
    else
      choices.push([
        "Ganti kartu tersimpan",
        () =>
          ask(who, [
            ["Batal dan buang kartu baru", () => {}],
            ...p.hand.map((x, k) => [
              "Ganti " + DECKS[1][x][0],
              () => (p.hand[k] = id),
            ]),
          ]),
      ]);
  }
  ask(who, choices);
}
function draw(deck) {
  const history=S.recent[deck], group=pool();
  const ids=group.filter(id=>!history.includes(id));
  const id=ids.length?ids[Math.floor(Math.random()*ids.length)]:history.find(id=>group.includes(id));
  history.push(id); if(history.length>5)history.shift();
  present(deck,id);
}
function playCard(i, a) {
  const p = P(i);
  if (a.id === 3 && S.phase === "roll") return;
  if (
    i !== S.turn ||
    p.out ||
    !["roll", "act"].includes(S.phase) ||
    a.tc !== S.tc ||
    p.used === S.tc ||
    !Number.isInteger(a.slot) ||
    p.hand[a.slot] !== a.id ||
    a.id == null
  )
    return;
  p.used = S.tc;
  S.back = S.phase;
  S.log = "";
  present(1, p.hand.splice(a.slot, 1)[0], true);
}
function choose(o, departed = false) {
  if (!Number.isInteger(o)) return;
  const f = departed ? (pending?.onLeave || (()=>{})) : pending?.[o];
  if (!f) return;
  pending = null;
  asked = false;
  if(departed) say(P(S.ask.who).name + " keluar. Pilihan dilewati.");
  else say(
    P(S.ask.who).name +
      " memilih " +
      (S.ask.labels[o].startsWith("Ganti ")
        ? "mengganti kartu"
        : S.ask.labels[o]) +
      ".",
  );
  const q = S.ask;
  const hidden =
    q.deck === 1 &&
    !q.stored &&
    (q.labels[o].startsWith("Simpan untuk") ||
      (q.labels.some((x) => x.startsWith("Ganti ")) &&
        q.labels[o].startsWith("Ganti ")));
  const title = hidden ? "Inventaris Siasat" : q.title;
  f();
  const moved = q.moved;
  if (!asked) {
    S.result = {
      n: ++S.n,
      title,
      text: S.log.slice(S.mark).trim(),
      dice: S.rolls,
      delta: S.players.map((p, i) => p.money - S.before[i]),
    };
    S.ask = null;
    S.phase = S.back || "act";
    S.back = null;
    if (
      moved &&
      ["Dikejar anjing", "Salah naik angkot", "Mudik", "Tukar jalur"].includes(
        title,
      )
    )
      land(S.turn, true);
    else settle();
  }
}
function settle() {
  if (
    S.election ||
    S.deal ||
    S.ask ||
    S.duel ||
    S.auction ||
    S.phase === "over"
  )
    return;
  if (S.rescue && (P(S.rescue.who).out || P(S.rescue.who).money >= 0)) {
    const recovered=P(S.rescue.who);
    if(!S.rescue.restarted&&!recovered.out&&recovered.money>=0){
      recovered.stats.saved=(recovered.stats.saved||0)+1;
      social.publish("save",S.rescue.who,recovered.name+" lolos dari kebangkrutan.","PLOT ARMOR");
    }
    S.phase = S.rescue.resume;
    S.rescue = null;
  }
  const who = S.players.findIndex((p) => !p.out && p.money < 0);
  if (who >= 0) {
    if (S.rescue?.who === who) return;
    if(P(who).recoveryGoal){
      delete P(who).recoveryGoal;P(who).stats.aidNote="Misi bertahan gagal • kas kembali negatif.";
    }
    const recovery=60000+(S.grace||0)+Math.max(0,(S.landing||0)-Date.now());
    const r = (S.rescue = {
      who,
      n: ++S.n,
      until: Date.now() + recovery,
      resume: S.rescue?.resume || S.phase,
    });
    S.phase = "rescue";
    setTimeout(() => {
      if (S.rescue === r) {
        if (S.auction) closeAuction();
        if (S.rescue === r) {
          say(P(who).name + " bangkrut.");
          if(eligible123(S,who))restart123(who,0);else bankrupt(who);
          settle();
        }
        broadcast();
      }
    }, recovery);
    return;
  }
  if (P(S.turn).out || (P(S.turn).away && foes(S.turn).some(i=>!P(i).away)) || !foes(S.turn).length) nextTurn();
}
function auction(i, seller = -1) {
  const a = (S.auction = {
    i,
    seller,
    n: ++S.n,
    bid: 0,
    leader: -1,
    min: Math.round(eco.quote(S,i) * 0.55),
    until: Date.now() + 12000+(S.grace||0),
  });
  a.max = a.until + 9000;
  S.phase = "auction";
  function finish() {
    if (S.auction !== a) return;
    if (a.until > Date.now()) return setTimeout(finish, a.until - Date.now());
    closeAuction();
    broadcast();
  }
  finish();
}
function closeAuction() {
  const a = S.auction;
  S.auction = null;
  if (
    a.leader >= 0 &&
    !P(a.leader).out &&
    P(a.leader).money >= a.bid &&
    (a.seller < 0 || S.owner[a.i] === a.seller)
  ) {
    pay(a.leader, a.seller, a.bid);
    S.owner[a.i] = a.leader;P(a.leader).stats.auctions=(P(a.leader).stats.auctions||0)+1;chaos.add(2,a.leader);social.publish("auction",a.leader,P(a.leader).name+" memenangkan lelang "+TILES[a.i].name+".");
    S.lots[a.i]={price:a.bid,tc:S.tc,unlock:S.tc+S.players.length};
    activity(S, TILES[a.i], 2);
    S.log =
      P(a.leader).name +
      " menang lelang " +
      TILES[a.i].name +
      " seharga " +
      a.bid +
      ".";
  } else S.log = "Lelang berakhir tanpa pembeli.";
  if (a.seller < 0) nextTurn();
  else {
    S.phase = "rescue";
    settle();
  }
}
function restart123(i,k){
  if(!eligible123(S,i)||!Number.isInteger(k)||!paths123[k])return;
  S.rescue.restarted=true;
  bankrupt(i,true);
  revival.restart(i,k);
  assign(S,i,TILES);
}
function finance(w, a) {
  const p = P(w),
    i = a.tile,
    r = S.rescue;
  if (!p || p.out || p.away) return;
  const b = S.auction;
  if (b) {
    if (
      a.type !== "bid" ||
      a.n !== b.n ||
      Date.now() >= b.until ||
      w === b.seller ||
      w === b.leader ||
      !Number.isSafeInteger(a.amount) ||
      a.amount < b.min ||
      a.amount > p.money
    )
      return;
    b.leader = w;
    b.bid = a.amount;
    b.min = b.bid + 10;
    if (b.until - Date.now() < 3000) b.until = Math.min(b.max, b.until + 3000);
    return;
  }
  if (
    r
      ? r.who !== w || r.n !== a.n || Date.now() >= r.until
      : w !== S.turn || !["roll", "act"].includes(S.phase)
  )
    return;
  if(a.type!=="bank")return;
  if(a.op==="restart"){
    if(r&&eligible123(S,w)&&Number.isInteger(a.amount)&&paths123[a.amount]){
      restart123(w,a.amount);settle();
    }
    return;
  }
  if(a.op==="aid"){
    if(revival.aid(w,a.tile,a.amount))settle();
    return;
  }
  const own = Number.isInteger(i) && S.owner[i] === w;
  let msg;
  if (a.op === "loan" && (!S.mod12?.bank||r) && !p.loan && [200, 400, 600].includes(a.amount)) {
    chaos.add(4,w);p.stats.loans=(p.stats.loans||0)+1;social.publish("loan",w,p.name+" mengambil pinjaman bank.");
    p.loan = { due: eco.due(S, w, a.amount), lap: (p.laps || 0) + 2 };
    p.money += a.amount;
    msg = "menerima pinjaman " + a.amount;
  } else if (a.op === "repay" && p.loan && p.money >= p.loan.due) {
    p.money -= p.loan.due;
    p.loan = null;p.stats.repaid=true;trust.rep(S.players.indexOf(p),3);
    msg = "melunasi pinjaman";
  } else if (a.op === "sell" && own && S.level[i]) {
    p.money += eco.sale(S, i);
    S.level[i]--;
    msg = "menjual satu tingkat di " + TILES[i].name;
  } else if (a.op === "pledge" && own && !S.level[i] && !S.pledge[i]) {
    if(eco.locked(S,i))return;
    const v = eco.advance(i,S);
    S.pledge[i] = Math.round(v * 1.15);
    p.money += v;
    msg = "menggadaikan " + TILES[i].name;
  } else if (
    a.op === "redeem" &&
    own &&
    S.pledge[i] &&
    p.money >= S.pledge[i]
  ) {
    p.money -= S.pledge[i];
    delete S.pledge[i];
    msg = "menebus " + TILES[i].name;
  } else if (
    a.op === "auction" &&
    r &&
    own &&
    !S.level[i] &&
    !S.pledge[i] &&
    r.until - Date.now() > 25000
  ) {
    return auction(i, w);
  } else if (a.op === "quit" && r) {
    bankrupt(w);
    msg = "menyatakan bangkrut";
  } else return;
  if(a.op!=="quit")p.stats.bank=(p.stats.bank||0)+1;
  S.log = p.name + " " + msg + ".";
  settle();
}

function snapshot(final=false){
  S.players.forEach((p,i)=>{
    if(!p.stats)return;
    const v=eco.wealth(S,i);
    if(!p.out){p.stats.jump=Math.max(p.stats.jump||0,v-p.stats.path.at(-1));if(p.money<400)p.stats.broke=(p.stats.broke||0)+1}
    if(S.rules12.quests===2){
      const a=p.stats;
      if(a.built){a.idle=0;a.startCash=p.money}
      else if((a.idle=(a.idle||0)+1)>=3&&p.money>(a.startCash??a.path[0]))a.idleWin=true;
      a.built=false;
    }
    p.stats.path.push(v);
    if(p.stats.path.length>100)p.stats.path.shift();
    p.stats.low=Math.min(p.stats.low,v);
    p.stats.score=v;
    p.stats.lands=owned(i).length;
  });
  if(!final)TILES.forEach((t,i)=>{
    if(t.type==="city") S.quotes[i]=[...(S.quotes[i]||[]),eco.quote(S,i)].slice(-12);
  });
}
function finish10(){
  party.finish();chaos.close();trust.finish();
  snapshot(true);
  S.phase="over"; S.ask=null;
  S.ranking=S.players.map((p,i)=>i).sort((a,b)=>Number(!!P(a).out)-Number(!!P(b).out)||P(b).stats.score-P(a).stats.score||P(b).money-P(a).money);
  revival.finish();
  const best=P(S.ranking[0]);
  S.log=S.ranking.filter(i=>!!P(i).out===!!best.out&&P(i).stats.score===best.stats.score&&P(i).money===best.money).map(i=>P(i).name).join(" & ")+" menang!";
}
function nextTurn() {
  if(S.phase==="over")return;
  const alive = S.players.filter((p) => !p.out);
  if (alive.length < 2) {
    return finish10();
  }
  if (P(S.turn)) P(S.turn).immune = 0;
  const hasOnline = alive.some(p => !p.away);
  for (let k = 0; k < 24; k++) {
    S.turn = (S.turn + 1) % S.players.length;
    S.tc++;trust.tick();revival.tick();
    if(S.tc%S.players.length===0){
      exchange.mature();
      for(const x of alive)if(x.invest && x.invest<=round(S)){
        const gain=[-25,15,50][Math.floor(Math.random()*3)];
        x.money+=100+gain; x.stats.profit+=gain; x.invest=0;
      }
      party.advance();chaos.advance();trust.advance();
      if(S.limit && round(S)>S.limit)return finish10();
      snapshot();
    }
    const p = P(S.turn);
    if (p.out || (p.away && hasOnline)) continue;
    if (p.skip) {
      p.skip = 0;
      p.immune = 1;
      say(`${p.name} skip giliran.`);
      continue;
    }
    break;
  }
  S.phase = "roll";
  exchange.mature();
  news();
  if(S.chaos&&S.chaos.turnRound!==round(S)){
    S.chaos.turnRound=round(S);
    if(S.election)S.chaos.pending=true;
    else chaos.fire();
  }
}
function bankrupt(i,restarting=false) {
  if(!P(i).out){chaos.add(20,i);if(!restarting)social.publish("out",i,P(i).name+" gugur.")}
  party.drop(i,true);trust.drop(i);chaos.drop(i);P(i).out=true;
  if(!restarting)revival.eliminate(i);
  if(S.revenge122){
    for(const k in S.revenge122)if(+k===i||S.revenge122[k]===i)delete S.revenge122[k];
  }
  for(const k in S.boost)if(k.split("-").map(Number).includes(i))delete S.boost[k];
  for(const k in S.promo)if(S.promo[k]===i)delete S.promo[k];
  if(S.trust)S.trust.effects=S.trust.effects.filter(x=>x.b!==i);
  if(S.mod12?.target===i)delete S.mod12.target;
  exchange.remove(i);
  P(i).hand = [];
  S.debt = S.debt.filter((d) => d.from !== i && d.to !== i);
  for (const m of [S.share, S.trap])
    for (const k in m) if (m[k] === i) delete m[k];
  if (S.auction?.leader === i) {
    S.auction.leader = -1;
    S.auction.bid = 0;
    S.auction.min = Math.round(eco.quote(S,S.auction.i) * 0.55);
  }
  for (const t of owned(i)) {
    for (const map of [
      S.owner,
      S.level,
      S.lots,
      S.pledge,
      S.paid,
      S.half,
      S.noBuild,
      S.promo,
      S.share,
    ])
      delete map[t];
  }
}
function roll() {
  const active=P(S.turn);
  if(active.offers?.length){active.mission=active.offers[0];delete active.offers}
  const i = S.turn,
    p = P(i),
    d = [1, 2].map(() => 1 + Math.floor(Math.random() * 6));
  if (p.jail) {
    if (d[0] !== d[1] && --p.jail > 0) {
      S.ev = { n: ++S.n, d, p: i, steps: 0, from: p.pos,pace:S.pace||1 };
      if(S.grace)S.landing=Date.now()+rollTime(0)/S.ev.pace;
      S.log = `${p.name} masih di penjara.`;
      return nextTurn();
    }
    p.jail = 0;
  }
  const from = p.pos,
    raw = S.slow > S.tc ? Math.ceil((d[0] + d[1]) / 2) : d[0] + d[1];
  const hit=trust.step(i),m=S.mod12||{},dir=!!m.reverse!==!!hit[8]?-1:1,
    sum=Math.ceil(Math.min(m.cap||14,m.rain?Math.ceil(raw*2/3):raw+(m.extra||0))/(hit[6]?2:1)),
    crosses=dir===1?from+sum>=N:from>0&&from<=sum;
  S.ev = { n: ++S.n, d, p: i, steps: sum, from,dir };
  if(S.grace){
    S.ev.pace=S.pace||1;
    S.landing=Date.now()+Math.ceil(rollTime(sum,crosses)/S.ev.pace);
  }
  S.log = "";
  for (let k = 1; k <= sum; k++) {
    const x = (from + dir*k + N) % N,
      o = S.trapEnd[x] > S.tc ? S.trap[x] : undefined;
    if (o !== undefined && o !== i) {
      pay(i, o, 60);
      delete S.trap[x];
      say("Kena parkir liar 60.");
    }
  }
  if (crosses) S.ev.salary = gaji();
  move(i, dir*sum);
  land(i);
}
function land(i, fromCard = false) {
  const p = P(i),
    t = TILES[p.pos];
  say(p.name + " tiba di " + t.name + ".");
  activity(S, t);
  S.phase = "act";
  if (t.type === "tax") {
    const v = eco.tax(S, i, t.tax);
    p.money -= v;
    p.stats.tax+=v;social.publish("tax",i,p.name+" membayar pajak.");
    p.tax = { n: ++S.n, v, title: t.name };
    say("Pajak " + v + ".");
  }
  if (t.type === "free") return fair.start(i, -1, p.pos, 0, true);
  if (t.type === "gojail") jail(i);
  const o = S.owner[p.pos];
  if (o !== undefined && o !== i) {
    if (!P(o).jail) return duel(i, o, p.pos);
    const r = rent(p.pos);
    pay(i, -1, r);
    say(`${P(o).name} di penjara, sewa ${r} masuk ke bank.`);
  }
  if (!fromCard && t.type === "card" && foes(i).length) draw(t.deck);
  else settle();
}
const fair = arenaHost({
  S,
  broadcast,
  schedule: setTimeout,
  endDuel,
  settle,
  pay,
  say,
  auction,
  TILES,
  deck: DECKS[1],
  rank,
});
function duel(i, o, pos) {
  const key = o + "-" + i;
  let r = Math.min(
    600,
    Math.round(
      rent(pos) * (S.boost[key] ? 1.5 : 1) * (S.promo[pos] === o ? 1.5 : 1),
    ),
  );
  if (!r || trust.free(i,o) || exchange.consume(1, o, i)) {
    say("Bebas sewa.");
    return settle();
  }
  delete S.boost[key];
  delete S.promo[pos];
  if(P(i).shield123>S.tc){
    delete P(i).shield123;r=Math.max(0,r-150);say("Perisai krisis aktif.");
    if(!r)return settle();
  }
  if (P(i).rebate) {
    P(i).rebate = 0;
    r = Math.max(0, r - 60);
    say("Kupon sewa digunakan.");
    if (!r) return settle();
  }
  fair.start(i, o, pos, r);
}
function endDuel(v) {
  const { a, b, pos } = S.duel,
    x = S.share[pos];
  if (v) {
    P(b).stats.rent+=v;
    P(a).stats.visits=(P(a).stats.visits||0)+1;P(a).stats.spent=(P(a).stats.spent||0)+v;
    (P(b).stats.clients??={})[a]=true;social.link("rent",a,b);
    social.publish("rent",b,P(a).name+" membayar sewa "+TILES[pos].name+" ke "+P(b).name+".",v>=500?"NUMPANG LEWAT, TURUN KASTA":"");
    P(b).stats.byTile[pos]=(P(b).stats.byTile[pos]||0)+v;
    if(TILES[pos].sector==="Wisata")P(b).stats.tourism+=v;
    pay(a, b, v);
    say(`Sewa ${v} dibayar ke ${P(b).name}.`);
    const beforeShare=P(b).money;
    const part = exchange.consume(2, b, a);
    if (part) {
      const fee = Math.floor(v / 4);
      pay(b, part.b, fee);
      say("Bagi hasil " + fee + " untuk " + P(part.b).name + ".");
    }
    if (x !== undefined) {
      pay(b, x, Math.round(v / 2));
      delete S.share[pos];
    }
    trust.share(b,pos,Math.max(0,v+P(b).money-beforeShare));
    revival.income(b,Math.max(0,v+P(b).money-beforeShare));
  }
  if(S.duel.outcome!=null){
    chaos.add(10,a);social.link("duel",a,b);
    if(S.duel.outcome){
      const [w,l]=S.duel.outcome===1?[a,b]:[b,a],win=P(w).stats,loss=P(l).stats;
      (S.revenge122??={})[l]=w;delete S.revenge122[w];trust.duel(w,l);
      if(win.partners?.[l])win.betrayWin=true;win.duels++;win.streak=(win.streak||0)+1;loss.streak=0;loss.lost=(loss.lost||0)+1;
      social.link("loss",l,w);
      social.publish("duel",w,P(w).name+" mengalahkan "+P(l).name+".",win.streak===5?"LIMA KALI BERUNTUN!":"");
    }else{P(a).stats.streak=P(b).stats.streak=0}
  }
  S.duel = null;
  S.phase = "act";
  settle();
}
const business = living({
  S,
  TILES,
  regions,
  eco,
  EVENTS,
  applyEvent,
  say,
  shuffle,
  broadcast,
  schedule: setTimeout,
  resume: settle,
});
function news() {
  business.advance();
}
function missions() {
  if (S.phase === "lobby" || S.phase === "over") return;
  S.players.forEach((p, i) => {
    const a=p.stats;
    if(a&&S.rules12.quests===2&&!p.out){
      if(a.repaid&&!p.loan&&eco.wealth(S,i)>a.path[0])a.debtWin=true;
      const live=S.players.filter(x=>!x.out);
      if(a.lastCash&&live.length>=3&&live.filter(x=>x.money>p.money).length<2)a.rebound=true;
      if(live.length>=3&&live.every(x=>x===p||x.money>p.money))a.lastCash=true;
    }
    const m = p.mission;
    if (!m || p.out || !MISSIONS[m.id][2](S, i, TILES, m.base)) return;
    p.money += MISSIONS[m.id][1];
    p.reroll=false;
    p.stats.completed=(p.stats.completed||0)+1;
    if(m.id>=18)p.guard=true;
    say(`${p.name} menyelesaikan misi rahasia (+${MISSIONS[m.id][1]})!`);
    p.history.push(m.id);
    assign(S, i, TILES);
  });
}
function leave(seat) {
  const p = P(seat);
  if (!p) return;
  if (S.phase === "lobby") {
    S.players.splice(seat, 1);
    conns.forEach((c) => {
      if (c.seat > seat) c.seat--;
    });
    return;
  }
  p.pid = null;
  if (p.out || S.phase === "over") return;
  if (S.election) {
    bankrupt(seat);
    business.remove(seat);
    return;
  }
  const theirTurn = S.turn === seat;
  if (
    S.deal &&
    (S.deal.from === seat ||
      S.deal.to === seat ||
      S.players.filter((p) => !p.out).length <= 2)
  )
    exchange.close("Tawaran dibatalkan.");
  if (S.auction || S.rescue) {
    bankrupt(seat);
    if (S.auction && S.players.filter(x=>!x.out).length < 2) S.auction=null;
    if (S.auction?.seller === seat) closeAuction();
    else settle();
    return;
  }
  if (S.duel?.stage === "result" && [S.duel.a, S.duel.b].includes(seat)) {
    fair.finish(S.duel);
  }
  if (S.ask && S.players.filter(x=>!x.out).length===2) {
    S.ask=null; pending=null; asked=false; S.back=null; S.phase="act";
  }
  if (theirTurn || S.duel?.a === seat || S.duel?.b === seat) {
    if (S.duel || theirTurn) {
      S.duel = null;
      S.ask = null;
      pending = null;
      S.back = null;
      S.phase = "act";
    }
  } else if (S.ask?.who === seat) {
    bankrupt(seat);
    choose(0,true);
    return;
  }
  S.log = `${p.name} meninggalkan permainan.`;
  bankrupt(seat);
  settle();
}
function reroll(i, yes) {
  const p = P(i);
  if (!p?.reroll || p.out) return;
  p.reroll = false;
  if (!yes) return;
  const history = [...p.history];
  p.history.push(p.mission.id);
  assign(S, i, TILES);
  p.history = history;
}
function addChat(name, text, seat=-1) {
  S.chat = [
    ...(S.chat || []),
    { n: ++S.n, seat, name, text: String(text).slice(0, 120) },
  ].slice(-100);
}
const view = (seat) => ({
  ...S, civic123:revival.view(seat),party:party.view(seat),trustMine:trust.view(seat),recent:undefined,before:undefined, sealed12:chaos.mine(seat),
  election: business.view(seat),
  duel:
    S.duel?.stage === "play"
      ? {
          ...S.duel,
          q: {
            ...S.duel.q,
            dice: S.duel.q.dice.map((v, k) =>
              seat >= 0 && seat === (k ? S.duel.b : S.duel.a) ? v : null,
            ),
          },
        }
      : S.duel,
  ask:
    S.ask?.deck === 1 &&
    !S.ask.label &&
    !S.ask.stored &&
    S.ask.who !== seat &&
    S.ask.labels.some(
      (l) => l.startsWith("Simpan untuk") || l.startsWith("Ganti "),
    )
      ? {
          ...S.ask,
          title: "Kartu tertutup",
          desc: "Menunggu keputusan pemilik kartu.",
          labels: [],
          rarity: "Rahasia",
        }
      : S.ask,
  sentAt: Date.now(),
  players: S.players.map(
    ({ pid, last, offers, mission, history, tax, money, hand, stats, ...p }, i) =>
      i === seat
        ? { ...p, offers, mission, history, tax, money, hand,stats }
        : S.phase === "over"
          ? { ...p, money,stats }
          : { ...p, money: null },
  ),
});
function ability(i){
  const p=P(i),r=round(S),role=job(S,i);
  if(!role||p.cool>r||p.out||S.ask||S.duel||S.deal||S.election||S.auction||S.rescue)return;
  if(role===1||role===6){if(p.builder)return;p.builder=true}
  if(role===2){if(p.money<100||p.invest)return;p.money-=100;p.invest=r+2}
  if(role===3){if(!p.loan||p.loan.delayed)return;p.loan.lap++;p.loan.delayed=true}
  if(role===4){if(p.guard)return;p.guard=1}
  if(role===5){if(p.coupon)return;p.coupon=true}
  if(role===7)p.money+=40;
  if(role===8){
    const t=owned(i).filter(t=>!S.pledge[t]&&S.promo[t]!==i).sort((a,b)=>rent(b)-rent(a))[0];
    if(t==null)return; S.promo[t]=i;
  }
  p.cool=r+5;S.log=p.name+" memakai kemampuan profesi.";
}
function requestBreak(){
  if(["lobby","over"].includes(S.phase))return;
  if(S.breakState){
    const held=S.breakState;
    delete S.breakState;
    if(held.tc===S.tc && held.phase===S.phase && held.turn===S.turn)
      S.remaining122=held.ms;
  }else S.breakWanted=!S.breakWanted;
}
function watchTurn(){
  if(S.phase==="over"){delete S.breakState;delete S.breakWanted}
  if(S.breakState){S.clock=null;return}
  const eligible=!S.party&&!S.trust?.window&&["act","roll"].includes(S.phase)&&!S.duel&&!S.ask&&!S.deal&&!S.election&&!S.auction&&!S.rescue;
  if(!eligible){S.clock=null;return}
  const key=S.tc+"-"+S.phase;
  if(S.breakWanted && !(S.landing>Date.now()) && !(S.chaos?.until>Date.now())){
    const c=S.clock?.key===key?S.clock:null;
    if(!c || c.until>Date.now()){
      S.breakState={tc:S.tc,phase:S.phase,turn:S.turn,
        ms:c?Math.max(1,c.until-Math.max(c.start,Date.now())):S.remaining122};
      delete S.breakWanted;S.clock=null;return;
    }
  }
  if(S.clock?.key===key)return;
  const actor=P(S.turn),auto=actor.misses>=2;
  const duration=S.remaining122||(auto?6000:0)||S.rules12.seconds*1000||(S.phase==="roll"?30000:25000);
  delete S.remaining122;
  const start=Math.max(Date.now(),S.landing||0,S.chaos?.until||0)+(S.grace||0);
  const reserve=S.sync125&&!auto?2100:0;
  const clock=S.clock={key,id:S.seqClock=(S.seqClock||0)+1,floor:start,waiting:!!reserve,
    start:start+reserve,until:start+duration+reserve};
  if(actor.away)keepSeat(clock,Date.now());
  function expire(){
    if(clock!==S.clock||key!==S.tc+"-"+S.phase)return;
    const left=clock.until-Date.now();
    if(left>0)return setTimeout(expire,left);
    if(S.ask||S.duel||S.election||S.rescue||S.deal||S.auction)return;
    const name=P(S.turn).name;
    recordMiss(P(S.turn),S.tc);
    if(S.phase==="roll")roll();else nextTurn();
    if(S.phase!=="over")say(name+" • waktu habis, otomatis.");
    broadcast();
  }
  // Acknowledgement can advance the start. Wake at the earliest deadline.
  setTimeout(expire,clock.until-Date.now()-reserve);
}
function act(who, a) {
  if (a.type === "chat") return addChat(P(who)?.name || "Penonton", a.text,who);
  if(S.breakState)return;
  if(a.type==="back125"&&P(who)){
    const p=P(who);
    if(p.misses>=2&&S.clock&&S.turn===who)S.clock.until=Math.max(S.clock.until,Date.now()+15000);
    p.misses=0;return;
  }
  if(a.type==="job10"&&S.phase==="lobby"&&P(who)&&Number.isInteger(a.job)&&professions[a.job]){P(who).job=a.job;return}
  if(a.type==="pick"&&S.ask&&Date.now()>=S.ask.until)return;
  if(S.phase==="over")return;
  if(S.phase==="lobby"&&!["settings","professions","chat","start"].includes(a.type))return;
  if(a.type==="settings" && who===0 && S.phase==="lobby"){
    configure(S,a);trustSettings(S,a);setParty(S,a);setup123(S,a);
    if(Number.isInteger(a.limit)&&(a.limit===0||a.limit>=5&&a.limit<=100)) S.limit=a.limit;
    if(["Draft","Acak","Bebas"].includes(a.format))S.format=a.format;
    if(Number.isInteger(a.tone)&&a.tone>=0&&a.tone<4)S.tone=a.tone;
    if(typeof a.unique==="boolean")S.unique=a.unique;
    return;
  }
  if(a.type==="citizen123")return revival.citizen(who,a);
  if(P(who)?.out&&a.type!=="chat"&&a.type!=="party122")return;
  if(a.type==="party122")return party.act(who,a);
  if(S.party&&a.type!=="chat")return;
  if(a.type==="trust121")return trust.command(who,a);
  if(S.trust?.window&&a.type!=="chat")return;
  if(a.type==="bid12")return chaos.bid(who,a);
  if(a.type==="mission12"){
    if(S.ask||S.auction||S.rescue||S.duel||S.election||S.deal)return;
    const p=P(who);
    if(p&&!p.out&&p.offers?.length&&p.offerId===a.id&&[0,1].includes(a.index)&&p.offers[a.index]){
      p.mission=p.offers[a.index];delete p.offers;
    }else if(p&&!p.out&&p.mission&&a.replace===true&&!p.changed12&&S.rules12.quests===2&&p.offerId===a.id){
      p.changed12=true;p.reroll=false;p.history.push(p.mission.id);assign(S,who,TILES);
    }
    return;
  }
  if(S.chaos?.until>Date.now()&&a.type!=="chat")return;
  if(S.mod12?.freeze&&a.type==="deal")return;
  if (a.type === "vote") return business.vote(who, a);
  if (S.election && a.type !== "chat") return;
  if (a.type === "professions" && who === 0 && S.phase === "lobby") {
    S.professions = !!a.on;
    return;
  }
  if (S.deal && a.type !== "deal" && a.type !== "chat") return;
  if (S.auction || S.rescue || a.type === "bank" || a.type === "bid")
    return finance(who, a);
  if (a.type === "deal") return exchange.submit(who, a);
  if (S.deal) return;
  if (a.type === "play") return playCard(who, a);
  if (a.type === "duel") return fair.act(who, a);
  if (a.type === "reroll") return reroll(who, a.yes);
  if (a.type === "start") {
    if(S.players.some(p=>p.away)){S.log="Menunggu pemain tersambung kembali.";return}
    if (who === 0 && S.phase === "lobby" && S.players.length > 1) {
      const chosen=S.players.map(p=>p.job).filter(Boolean);
      if(S.professions!==false && S.unique && new Set(chosen).size!==chosen.length){S.log="Profesi sama. Ganti profesi atau nonaktifkan opsi unik.";return}
      S.phase = "roll";
      S.market = initMarket();chaos.init();trust.init();
      S.players.forEach((p, i) => {
        p.hand = [];
        p.money = Math.round(terms(S.players.length)[0]*S.rules12.capital/100);
        p.stats={seed:p.money,path:[p.money],low:p.money,upkeep:0,duels:0,trades:0,tax:0,rent:0,tourism:0,profit:0,byTile:{}};
        p.last = p.money;
        assign(S, i, TILES);
      });
    }
    return;
  }
  if (a.type === "pick") {
    if (who === S.ask?.who && a.n === S.ask.n) choose(a.o);
    return;
  }
  if (who !== S.turn || S.phase === "lobby" || S.phase === "over") return;
  const p = P(who),
    i = p.pos;
  if(a.type==="ability" && ["roll","act"].includes(S.phase))return ability(who);
  if (a.type === "roll" && S.phase === "roll") {p.misses=0;return roll()}
  if (
    a.type === "buy" &&
    S.phase === "act" &&
    TILES[i].type === "city" &&
    S.owner[i] === undefined && S.chaos?.lot!==i &&
    p.money >= eco.buy(S, TILES[i])
  ) {
    S.lots[i]={price:eco.buy(S,TILES[i])};
    p.money -= S.lots[i].price;
    p.coupon=false; S.owner[i] = who;
    activity(S, TILES[i], 2);
    S.log = `${p.name} membeli ${TILES[i].name}.`;
    const full=TILES.every((t,k)=>t.group!==TILES[i].group||S.owner[k]===who);
    chaos.add(2+(full?12:0),who);social.publish("buy",who,S.log+(full?" Menguasai "+regions[TILES[i].group][0]+".":""),full?"SATU KAWASAN DIKUASAI":"");
  }
  if (
    a.type === "build" &&
    ["roll", "act"].includes(S.phase) &&
    S.owner[a.tile] === who &&
    Number.isInteger(a.tile) &&
    eco.allowed(S, a.tile, who) &&
    !(S.noBuild[a.tile] > S.tc) &&
    p.money >= buildCost(a.tile)
  ) {
    (S.paid[a.tile] ??= [])[S.level[a.tile] || 0] = buildCost(a.tile);
    p.money -= buildCost(a.tile);
    activity(S, TILES[a.tile], 2);
    p.stats.built=true;p.helpBuild=false;p.builder=false; p.discount = 0;
    S.level[a.tile] = (S.level[a.tile] || 0) + 1;
    S.log = `${p.name} membangun di ${TILES[a.tile].name}.`;
    chaos.add(3,who);social.publish("build",who,S.log,S.level[a.tile]===4?"LANDMARK BARU":"");
  }
  if(S.phase==="act"){
    if(a.type==="auction" && S.chaos?.lot!==i && TILES[i].type==="city" && S.owner[i]===undefined) auction(i);
    if(a.type==="end"){p.misses=0;nextTurn()}
  }
}

// ---------- Jaringan (PeerJS, host sebagai wasit) ----------
const $ = (id) => document.getElementById(id);
let pid = Math.random().toString(36).slice(2);
try {
  pid = localStorage.getItem("jk-pid") || pid;
  localStorage.setItem("jk-pid", pid);
} catch {}
let isHost = false,
  me = -1,
  conns = [],
  hostConn,
  code;
const clean = (s) =>
  String(s || "Pemain")
    .replace(/[<>&"]/g, "")
    .slice(0, 12);
const addPlayer = (name, l = {}) => {
  let c = Number.isInteger(l.color) && TINTS[l.color] ? l.color : 0;
  for (
    let k = 0;
    k < TINTS.length && S.players.some((p) => p.color === TINTS[c]);
    k++
  )
    c = (c + 1) % TINTS.length;
  return (
    S.players.push({
      name: clean(name),
      job: Number.isInteger(l.job) && professions[l.job] ? l.job : 0,
      money: 1500,
      pos: 0,
      jail: 0,
      shape: Number.isInteger(l.shape) && SHAPES[l.shape] ? l.shape : 0,
      color: TINTS[c],
    }) - 1
  );
};
picker();
let serial=0,actionNo=0,painted,remoteSeq=0,offset=0,rtt=0;
const hostNow=()=>Date.now()+(isHost?0:offset);
let previousNote="",noteTurn=-1,editionSeen=0;
function recordActivity(){
  if(S.phase==="lobby")return;
  const feed=S.activity??=[];
  const append=(kind,text)=>feed.push({kind,text:text.slice(0,320),tc:S.tc,turn:S.turn});
  if(noteTurn!==S.tc && S.phase!=="over")append("Giliran",P(S.turn).name);
  const log=(S.log||"").trim();
  if(log && log!==previousNote){
    const text=(log.startsWith(previousNote)?log.slice(previousNote.length):log).trim();
    if(text){
      const category=S.phase==="over"?"Hasil":/membeli|membangun/i.test(text)?"Properti":
        S.auction||/lelang/i.test(text)?"Lelang":S.duel?"Duel":S.ask?"Kartu":/sewa/i.test(text)?"Sewa":"Aktivitas";
      append(category,text);
    }
  }
  for(const row of [...(S.kabar||[])].reverse()){
    if(row.id<=editionSeen)continue;
    editionSeen=row.id;
    if(row.text&&!log.includes(row.text))append("Kabar kota",row.text);
  }
  previousNote=log;noteTurn=S.tc;
  if(feed.length>45)feed.splice(0,feed.length-45);
}
function broadcast() {
  S.serial=++serial;
  S.sync125=true;
  S.buffer125=bufferFor(S.players.filter(p=>!p.away&&!p.out).map(p=>p.net125));
  S.grace=Math.max(1100,S.buffer125*2+200); S.pace=speed;
  if(!S.breakState){
  if(S.chaos?.pending&&!S.election){delete S.chaos.pending;chaos.fire()}
  if(!S.party)trust.sync();
  party.sync();watchTurn();
  if (!S.party && !S.election && !S.deal && !S.rescue && !S.auction) missions();
  }else watchTurn();
  recordActivity();
  S.players.forEach((p) => {
    p.d = p.money - (p.last ?? p.money);
    p.last = p.money;
  });
  conns.forEach((c) =>
    c.send({
      S: view(c.seat),
      me: c.seat,
      key: S.election ? ballots9?.publicKey : undefined,
    }),
  );
  receive(view(me));
}
let ballots9, hostKey;
function relay(i,a){
  const pulse=social.react(i,a);if(!pulse)return;
  for(const c of conns)c.send({pulse});
  club.pulse(pulse);
}
const local125={},pending125=new Map();
let idleSince125=Date.now(),idleClock125,autoSent125;
try{$("auto125").checked=localStorage.getItem("jk-end125")==="yes"}catch{}
$("auto125").onchange=()=>{
  idleSince125=Date.now();
  try{localStorage.setItem("jk-end125",$("auto125").checked?"yes":"no")}catch{}
};
for(const type of ["pointerdown","keydown"])addEventListener(type,()=>{idleSince125=Date.now()});

let offline125=false,session125=0,noticeUntil=0,warning125;
function notice125(message,ms=1800){
  $("notice125").textContent=message;
  $("notice125").hidden=!message;
  noticeUntil=Date.now()+ms;
}
function confirmReady(i,id){
  if(!S.breakState&&i===S.turn&&readyClock(S.clock,id,Date.now(),S.buffer125))broadcast();
}
function snapshot125(c){
  c.send({S:{...view(c.seat),resync125:true},me:c.seat,key:S.election?ballots9?.publicKey:undefined});
}
function online125(on){
  offline125=!on;
  $("hud").inert=$("sheet").inert=!on;
  if(!on){review1251?.valid();epoch125++;pending125.clear();director?.clear()}
}
let review1251;
function send(a){
  if(!offline125&&review1251?.review(a))return;
  return dispatch1251(a);
}
function dispatch1251(a){
  if(painted?.breakState && !["leave","chat"].includes(a.type))return;
  if(offline125&&a.type!=="leave")return;
  if(!["chat","social"].includes(a.type))idleSince125=Date.now();
  if(a.type==="social")return isHost?relay(me,a):hostConn.send(a);
  a={...a,seq:++actionNo,turn10:painted?.tc,phase10:painted?.phase,clock125:painted?.clock?.id};
  if(painted&&!canPlay(painted,me,a,hostNow())){
    notice125("Tunggu giliran dibuka");ui(painted,[]);return;
  }
  if(isHost){
    if(!allowAction(local125,a,Date.now())||!canPlay(S,me,a,Date.now())){
      notice125("Aksi terlalu cepat atau fase sudah berubah");broadcast();return;
    }
    act(me,a);broadcast();return;
  }
  if(a.type==="vote")
    return sealVote(hostKey,me,a.n,a.choice).then(packet=>hostConn.send({type:"sealed",packet,seq:a.seq,turn10:a.turn10,phase10:a.phase10}));
  if(!["chat","leave"].includes(a.type)){
    const key=JSON.stringify({...a,seq:0});
    if([...pending125.values()].some(v=>v.key===key))return;
    pending125.set(a.seq,{key,at:Date.now()});
  }
  hostConn.send(a);
}
setInterval(()=>{
  const now=Date.now(),p=painted?.players[me],clock=painted?.clock;
  if(!offline125&&noticeUntil<now)$("notice125").hidden=true;
  $("back125").hidden=offline125||!(p?.misses>=2)||painted.phase==="over";
  if(offline125)return;
  if(isHost)for(const c of [...conns]){
    if(now-c.seen>22000&&!document.hidden){c.send({retry125:true});c.emit("close")}
  }
  const first=pending125.values().next().value;
  if(first&&now-first.at>450)notice125("Menunggu konfirmasi host…",500);
  if(first&&now-first.at>3000){
    pending125.clear();hostConn?.send({type:"sync125"});notice125("Menyelaraskan ulang…");
  }
  if(isHost&&S.breakWanted&&S.clock&&!(S.landing>now)&&!(S.chaos?.until>now)&&S.clock.until>now)broadcast();
  if(clock&&painted.turn===me&&!painted.breakState){
    const left=clock.until-hostNow();
    $("hud").classList.toggle("waiting125",hostNow()<clock.start);
    if(idleClock125!==clock.id){idleSince125=now;idleClock125=clock.id}
    if($("auto125").checked&&painted.phase==="act"&&hostNow()>=clock.start&&
      autoSent125!==clock.id&&left>800&&p.money>=0&&!pending125.size&&
      !document.querySelector("dialog[open]")&&$("sheet").hidden&&
      (TILES[p.pos].type!=="city"||painted.owner[p.pos]!=null)){
      const idle=now-idleSince125;
      if(idle>=12000){autoSent125=clock.id;send({type:"end"})}
      else if(idle>8000)notice125("Selesai otomatis dalam "+Math.ceil((12000-idle)/1000)+" dtk · ketuk untuk menunda",500);
    }
    if(left>0&&left<=5500&&warning125!==clock.id){
      warning125=clock.id;sound("turn");notice125(painted.phase==="roll"?"5 detik lagi · lempar otomatis":"5 detik lagi · selesai otomatis",3500);
    }
  }
},250);
$("back125").onclick=()=>send({type:"back125"});

$("host").onclick = async () => {
  code = Math.random().toString(36).slice(2, 7).padEnd(5, "x").toUpperCase();
  setReady(false);
  $("msg").textContent = "Menyambungkan...";
  try {
    ballots9 = await ballotBox();
  } catch {
    $("msg").textContent =
      "Pemilu membutuhkan Web Crypto. Buka melalui HTTPS atau localhost.";
    setReady(true);
    return;
  }
  const peer = new Peer("juragankota115-" + code);
  peer.on("offline",()=>{if(isHost){if(S.clock&&!S.breakState){S.breakWanted=true;watchTurn()}online125(false);notice125("Host terputus · menyambungkan ulang…")}});
  peer.on("resumed",()=>{if(isHost){for(const c of conns)c.seen=Date.now();online125(true);notice125("Host tersambung kembali");broadcast()}});
  peer.on("error", (e) => {
    $("msg").textContent =
      "Gagal: " + e.type + ". Muat ulang untuk mencoba lagi.";
    $("retry").hidden = false;
  });
  peer.on("open", () => {
    isHost = true;
    me = addPlayer($("name").value, { ...myLook(), job: selectedJob() });
    broadcast();
  });
  peer.on("connection", (c) => {
    c.seat = -1;
    c.on("data", async (a) => {
      if(c.retired||!a||typeof a.type!=="string")return;
      c.seen=Date.now();
      if(a.type==="ping10"){
        if(c.seat>=0&&Number.isFinite(a.rtt)&&a.rtt>0)
          P(c.seat).net125=sampleLink(P(c.seat).net125,Math.min(3000,a.rtt));
        c.send({pong10:a.t,at:Date.now(),serial:S.serial});return;
      }
      if(a.type==="hello"){if(conns.includes(c))return}
      else{
        if(!conns.includes(c))return;
        if(a.type==="social"){if(!S.breakState&&c.seat>=0)relay(c.seat,a);return}
        if(a.type==="sync125"){snapshot125(c);return}
        if(a.type==="ready125"){confirmReady(c.seat,a.id);return}
        const ok=(!S.breakState||["leave","chat"].includes(a.type))&&allowAction(c,a,Date.now())&&canPlay(S,c.seat,a,Date.now());
        c.send({ack125:a.seq,ok});
        if(!ok){snapshot125(c);return}
      }
      if (a.type === "vote") return;
      if (a.type === "sealed") {
        if (!S.election || c.seat < 0) return;
        try {
          const decoded = await ballots9.read(a.packet, c.seat, S.election.n);
          if (decoded && !c.retired && c.seat >= 0) {
            act(c.seat, decoded);
            broadcast();
          }
        } catch {}
        return;
      }
      if (a.type === "hello") {
        if(typeof a.pid!=="string"||!a.pid)return;
        const old = S.players.findIndex(p=>p.pid===a.pid);
        if(!a.watch&&old>=0){
          for(const prior of conns.filter(x=>x.seat===old)){
            prior.send({superseded:true});prior.retired=true;prior.release?.();prior.seat=-1;
            conns=conns.filter(x=>x!==prior);
          }
        }
        if (!a.watch && old >= 0) {
          c.seat = old;
          P(old).away = 0;
        } else if (!a.watch && S.phase === "lobby" && S.players.length < 8) {
          c.seat = addPlayer(a.name, a.look);
          P(c.seat).pid = a.pid;
        }
        conns.push(c);
      } else if (a.type === "leave") {
        if (c.seat >= 0) {
          const seat = c.seat;
          c.seat = -1;
          leave(seat);
        }
      } else if (a.type === "chat")
        addChat(c.seat >= 0 ? P(c.seat).name : "Penonton", a.text,c.seat);
      else if (c.seat >= 0 && a.type !== "start") act(c.seat, a);
      broadcast();
    });
    c.on("close", () => {
      if(c.retired)return;
      c.retired=true;c.release?.();
      conns = conns.filter((x) => x !== c);
      if (c.seat >= 0 && S.phase !== "over") {
        const seat=c.seat,p=P(seat);p.away=1;const gap=p.gap125=(p.gap125||0)+1;
        if(S.turn===seat)keepSeat(S.clock,Date.now());
        S.log=p.name+" terputus · menunggu koneksi.";
        setTimeout(()=>{
          if(!p.away||p.gap125!==gap||S.phase==="over")return;
          const i=S.players.indexOf(p);if(i<0)return;
          if(S.phase==="lobby"){leave(i);broadcast();return}
          party.drop(i,false);business.remove(i);
          if(S.deal&&[S.deal.from,S.deal.to].includes(i))exchange.close("Tawaran dibatalkan.");
          broadcast();
        },15000);
      }
      broadcast();
    });
  });
};
function join(watch) {
  code=$("code").value.trim().toUpperCase();
  if(!code)return $("msg").textContent="Isi kode ruang dulu.";
  const session=++session125;
  let tries=0,joined=false,stopped=false,roomPid=pid;
  try{
    const key="jk125-"+code;
    roomPid=sessionStorage.getItem(key)||crypto.randomUUID();
    sessionStorage.setItem(key,roomPid);
  }catch{}
  setReady(false);$("msg").textContent="Menyambungkan…";
  function connect(){
    if(stopped||session!==session125)return;
    const peer=new Peer();
    let probe,conn,last=Date.now(),lastPong=last,lastSync=0,ended=false,fresh=true;
    function stop(){
      ended=true;clearInterval(probe);peer.stop();
    }
    function retry(){
      if(ended||session!==session125)return;
      stop();
      if(!joined){$("msg").textContent="Ruang tidak tersedia. Periksa jaringan dan kode.";setReady(true);return}
      online125(false);
      if(++tries>5){
        notice125("Koneksi terputus · ruang "+code);$("again125").hidden=false;
        $("again125").onclick=()=>{$("again125").hidden=true;tries=0;connect()};return;
      }
      notice125("Menyambungkan ulang · "+code+" · "+tries+"/5");
      setTimeout(connect,Math.min(4000,600*2**(tries-1)));
    }
    peer.on("error",retry);
    peer.on("open",()=>{
      if(ended)return;
      conn=hostConn=peer.connect("juragankota115-"+code);
      const ping=()=>conn.send({type:"ping10",t:Date.now(),rtt});
      conn.on("open",()=>{
        lastPong=last=Date.now();ping();
        probe=setInterval(()=>{if(Date.now()-last>12500||Date.now()-lastPong>18000)retry();else ping()},3000);
        conn.send({type:"hello",name:$("name").value,watch,pid:roomPid,look:{...myLook(),job:selectedJob()}});
      });
      conn.on("close",retry);
      conn.on("data",m=>{
        if(ended||session!==session125)return;
        last=Date.now();
        if(m.retry125){retry();return}
        if(m.superseded){stopped=true;stop();online125(false);notice125("Kursi aktif di koneksi lain");return}
        if(m.ack125){pending125.delete(m.ack125);if(!m.ok)notice125("Aksi ganda, terlalu cepat, atau fase berubah");return}
        if(m.pulse){club.pulse(m.pulse);return}
        if(m.pong10!=null){
          lastPong=Date.now();
          if(m.serial>remoteSeq&&!fresh&&lastPong-lastSync>2500){
            lastSync=lastPong;conn.send({type:"sync125"});
          }
        }
        if(m.pong10){
          const sample=Date.now()-m.pong10;
          if(sample>=0&&sample<10000){
            if(!rtt||sample<rtt*1.5)offset=m.at-m.pong10-sample/2;
            rtt=sample;
          }
          return;
        }
        if(!m.S||(!fresh&&!m.S.resync125&&m.S.serial<=remoteSeq)||m.S.serial<remoteSeq)return;
        if(fresh){
          if(joined){m.S.resync125=true;notice125("Kembali ke ruang "+code)}
          online125(true);tries=0;fresh=false;joined=true;
        }
        remoteSeq=m.S.serial;
        if(m.key)hostKey=m.key;
        me=m.me;receive(m.S);
      });
    });
  }
  connect();
}
let armed;
$("leave").onclick = () => {
  const b = $("leave");
  if (!armed) {
    b.textContent = isHost ? "Akhiri untuk semua?" : "Yakin keluar?";
    armed = setTimeout(() => {
      armed = 0;
      b.textContent = "🚪 Keluar";
    }, 3000);
    return;
  }
  session125++;if (!isHost) send({ type: "leave" });
  setTimeout(() => location.reload(), 600);
};
$("join").onclick = () => join(false);
["yes", "no"].forEach(
  (k) =>
    ($("reroll-" + k).onclick = () => {
      $("reroll").hidden = true;
      send({ type: "reroll", yes: k === "yes" });
    }),
);
$("watch").onclick = () => join(true);

// ---------- Adegan 3D ----------
const PROV_ICON = Object.fromEntries(
  PROV.map(([n], i) => [
    n,
    [
      ..."🍵🛕👑🌋🦎🏍🌺🐘🧭🦏🦜🏔🌴🛶🐃⛵🐚🌽🛺🌰🔥💎🛢🐠🌿🚤🐦🌉🚢🕌🐟🥥⛏🌄🥁🦌🗻🏙",
    ][i],
  ]),
);
const CARD_ICON = Object.fromEntries(
  "Ugal-ugalan:🚗,Kambing lepas:🐐,Motor pinjaman:🛵,Salah transfer:💸,Kena tilang:🚓,Tumbang:🤒,Hajatan:🎪,Arisan RT:🫙,Ulang tahun:🎂,Karaoke malam:🎤,Bonus THR:🧧,Dompet nyasar:👛,Doorprize jalan sehat:🎁,Banjir kiriman:🌊,Dikejar anjing:🐕,Mudik:🚌,Salah gerebek:🚨,Sumbangan 17-an:🎏,Sunatan massal:🤝,Hujan deras:🌧️,Sengketa lahan:⚖️,Sabotase:🔨,Gosip berhantu:👻,Tukar jalur:🔀,Lapor pajak:🧾,Calo tanah:🗺️,Pengacara kondang:👔,Asuransi:🛡️,Patungan usaha:🏪,Minta tolong:🙏,Tukar guling:🔁,Serangan fajar:🌅,Orang dalam:🕴️,Parkir liar:🅿️,Pinjam nama:🪪,Demo warga:📢,Lelang dadakan:🏷️,Pelicin proyek:🏗️,Adu nyali:🎲,Putar balik:↩️,Warung laris:🍜,Ban bocor:🛞,Musim kondangan:💌,Undian sembako:🛍️,Pipa bocor:🚰,Ditraktir sultan:🍛,Salah naik angkot:🚐,Cicilan jatuh tempo:📅,Panjat pinang:🌴,Kerja bakti:🧹,Copet pasar:🫳,Surat kaleng:✉️,Penggusuran:🚜,Endorse paksa:🤳,Salah alamat:🧭,Arisan bodong:🕳️,Renovasi gratis:🧱,Penagih utang:📒,Tutup akses:⛔,Bagi rata:🍰"
    .split(",")
    .map((x) => x.split(":")),
);
await loadCollection();
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
function skyGradient(top, horizon) {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 512;
  const g = c.getContext("2d"),
    gradient = g.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, top);
  gradient.addColorStop(0.45, horizon);
  gradient.addColorStop(1, horizon);
  g.fillStyle = gradient;
  g.fillRect(0, 0, 4, 512);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
const morning = skyGradient("#62b3d0", "#ffefd3"),
  evening = skyGradient("#393466", "#f99057");
scene.background = morning;
scene.fog = new THREE.Fog("#174343", 110, 260);
const camera = new THREE.PerspectiveCamera(
  40,
  innerWidth / innerHeight,
  0.5,
  400,
);
camera.position.set(0, 36, 38);
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enabled = false;
orbit.maxPolarAngle = 1.4;
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
const sky = new THREE.HemisphereLight("#e8f3ff", "#8a7358", 1.65);
scene.add(sky);
const sun = new THREE.DirectionalLight("#ffebc9", 2.3);
sun.position.set(14, 26, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, {
  left: -24,
  right: 24,
  top: 24,
  bottom: -24,
});
sun.shadow.camera.updateProjectionMatrix();
scene.add(sun);
const periods = [
  ["Siang", morning, 0xffedcf, 2.9, 14, 26, 0xd9efff, 1.16],
  ["Senja", evening, 0xffa15a, 1.95, -21, 9, 0xffc9b1, 0.76],
  [
    "Malam",
    skyGradient("#050e22", "#47547d"),
    0x99bfff,
    0.66,
    -12,
    22,
    0x8d9ded,
    0.57,
  ],
  [
    "Pagi",
    skyGradient("#6fabc8", "#ffce91"),
    0xffcb86,
    1.9,
    22,
    12,
    0xbad6f0,
    0.98,
  ],
];
let hour = 0,
  auto = false,
  since = 0;
const footlights = [-5.5, 0, 5.5].map((x) => {
  const light = new THREE.PointLight(0xffb453, 18, 8, 2);
  light.position.set(x, 3, 10.65);
  light.visible = false;
  scene.add(light);
  return light;
});
function setPeriod(q) {
  hour = q;
  const [name, bg, c, k, x, y, ambient, amount] = periods[q];
  scene.background = q === 0 ? environment : bg;
  scene.backgroundBlurriness = q === 0 ? 0.31 : 0;
  scene.backgroundIntensity = 1.15;
  sky.color.set(ambient);
  sky.intensity = amount;
  sun.color.set(c);
  sun.intensity = k;
  sun.position.set(x, y, 10);
  footlights.forEach((l) => (l.visible = q === 1 || q === 2));
  scene.traverse((o) => {
    if (o.material?.userData?.window)
      o.material.emissiveIntensity = [0, 0.48, 1.32, 0.12][q];
  });
  $("light").textContent = "Suasana: " + name;
}
$("light").onclick = () => {
  since = performance.now();
  setPeriod((hour + 1) % 4);
};
$("cycle").onclick = () => {
  auto = !auto;
  since = performance.now();
  $("cycle").textContent = "Siklus waktu: " + (auto ? "aktif" : "mati");
};

function mesh(geo, color, x = 0, y = 0, z = 0, parent = scene) {
  const m = new THREE.Mesh(
    geo,
    color.isMaterial ? color : new THREE.MeshStandardMaterial({ color }),
  );
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
function textMat(lines, bg, band, size = 256) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  g.fillStyle = bg;
  g.fillRect(0, 0, size, size);
  if (band) {
    g.fillStyle = band;
    g.fillRect(0, 0, size, 60);
  }
  g.fillStyle = "#10222f";
  g.textAlign = "center";
  g.font = `700 ${size / 7}px sans-serif`;
  if (size > 128) {
    g.font = `${size / 3.4}px sans-serif`;
    g.fillText(lines[0], size / 2, size * 0.46);
    g.font = `700 ${size / 8}px sans-serif`;
    lines
      .slice(1)
      .forEach((l, i) =>
        g.fillText(l, size / 2, size * 0.63 + (i * size) / 7, size - 16),
      );
  } else
    lines.forEach((l, i) =>
      g.fillText(l, size / 2, size / 2 + (i * size) / 5, size - 16),
    );
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  return size > 128
    ? new THREE.MeshBasicMaterial({ map, color: "#d6d6d6" })
    : new THREE.MeshStandardMaterial({ map, color: "#c4c4c4" });
}
const xz = (i) => {
  const k = (i % SIDE) * 2,
    e = SIDE;
  return [
    [e - k, e],
    [-e, e - k],
    [-e + k, -e],
    [e, -e + k],
  ][Math.floor(i / SIDE)];
};
await Promise.race([
  document.fonts.load('800 72px "Plus Jakarta Sans"').catch(() => {}),
  new Promise((r) => setTimeout(r, 1200)),
]);
const economyFx = marketScene(THREE, scene, TILES, xz);
const board = buildBoard(scene, { TILES, xz, COLORS, icons: PROV_ICON });
const animateCity = buildCity(scene, mesh, box);
const updateCollection = furnish(scene);
const animatePeople = life(scene);
const street= boulevard(THREE,scene);
const world1253=dreams(scene,xz),advanceCity=cityClock(),weather1253=$("weather1253");
try{weather1253.value=localStorage.getItem("jk-rain1253")||"auto"}catch{}
weather1253.onchange=()=>{try{localStorage.setItem("jk-rain1253",weather1253.value)}catch{}};
const paint = createGraphics(renderer, scene, camera);
const updateDetails=detailPack(scene,camera),updateStudio=studio(scene,camera);
setPeriod(0);
portrait(renderer, scene.environment);
const draw3d = (t, active) => {
  if (auto && t - since > 60000) {
    since = t;
    setPeriod((hour + 1) % 4);
  }
  const dt = reduced ? 0 : t;
  const env=condition(painted,hour);
  if(weather1253.value==="dry"||weather1253.value==="rain")env.wet=weather1253.value==="rain";
  advanceCity(dt,painted,env);
  scene.userData.weather=env;
  const lightFactor=env.wet?.69:1;
  sun.intensity=periods[hour][3]*lightFactor;
  sky.intensity=periods[hour][7]*(env.wet?.86:1);
  scene.backgroundIntensity=env.wet?.78:1.15;
  scene.fog.near=env.wet?50:110;scene.fog.far=env.wet?148:260;
  scene.fog.color.set(env.night?0x182339:env.wet?0x91a6ae:0x174343);
  updateCollection(dt,camera);
  soundscape(painted,env,hostNow());
  street(env,scene.userData.low);
  town.draw(hour,scene.userData.low,(shot?.dim??1)*(env.crisis?.42:1));
  tokens.forEach((g,i)=>tickActor(g,t,camera.position.distanceToSquared(g.position),scene.userData.low,reduced,i===painted?.turn,g.userData.struggling));
  if(sample.visible)tickActor(sample,t,0,false,reduced,true,false);
  animatePeople(dt,camera,scene.userData.low,env);
  animateCity(dt,env);
  updateStudio(env,tokens,sample);
  world1253(env,tokens,houses);
  updateDetails(env);
  board(dt, active);
  economyFx.tick(dt);
  paint(dt, active);
};

// Punggung kartu dengan bingkai cetak emas.
for (const [color, x] of [
  ["#a22d3d", -5.4],
  ["#543485", 5.4],
]) {
  mesh(box(1.6, 0.42, 2.3), "#eddcba", x, 0.23, 4.6);
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 368;
  const g = canvas.getContext("2d");
  g.fillStyle = color;
  g.fillRect(0, 0, 256, 368);
  g.strokeStyle = "#ffe09b";
  g.lineWidth = 5;
  g.strokeRect(10, 10, 236, 348);
  g.strokeRect(21, 21, 214, 326);
  g.translate(128, 184);
  for (let n = 0; n < 12; n++) {
    g.rotate(Math.PI / 6);
    g.beginPath();
    g.ellipse(0, 36, 20, 52, 0, 0, Math.PI * 2);
    g.stroke();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const top = mesh(
    new THREE.PlaneGeometry(1.6, 2.3),
    new THREE.MeshStandardMaterial({ map }),
    x,
    0.445,
    4.6,
  );
  top.rotation.x = -Math.PI / 2;
}
const faces = [1, 6, 2, 5, 3, 4].map((v) =>
  textMat([["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"][v - 1]], "#fff", null, 128),
);
faces.forEach((m) => {
  const c = m.map.image,
    g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#10222f";
  const v = [1, 6, 2, 5, 3, 4][faces.indexOf(m)],
    P = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8],
    };
  P[v].forEach((n) => {
    g.beginPath();
    g.arc(28 + (n % 3) * 36, 28 + Math.floor(n / 3) * 36, 12, 0, 7);
    g.fill();
  });
  m.map.needsUpdate = true;
});
const dice = [-1, 1].map((x) => {
  const d = mesh(box(1.1, 1.1, 1.1), "#fff", x, 4.2, 4.5);
  d.material = faces;
  d.visible = false;
  return d;
});
const H = Math.PI / 2,
  ROT = [
    [0, 0, H],
    [0, 0, 0],
    [-H, 0, 0],
    [H, 0, 0],
    [Math.PI, 0, 0],
    [0, 0, -H],
  ];

const tokens = [],
  houses = {},
  marks = {};
const PC = ["#e63946", "#2196f3", "#ffbe0b", "#8338ec", "#06d6a0", "#fb5607"];
const spot = (pos, p) => {
  const [x, z] = xz(pos);
  return new THREE.Vector3(
    x - 0.6 + (p % 4) * 0.4,
    0.2,
    z + 0.1 + Math.floor(p / 4) * 0.5,
  );
};
let towers1252=[];
const town=districts(scene,TILES,xz,houses,marks);
function syncScene(s) {
  function removeToken(g){scene.remove(g);disposeFigure(g)}
  while(tokens.length>s.players.length)removeToken(tokens.pop());
  if(s.market)board.prices(i=>eco.quote(s,i));
  s.players.forEach((pl, p) => {
    PC[p] = pl.color;
    const signature=pl.shape+":"+pl.color;
    if (tokens[p]?.userData.signature!==signature) {
      if(tokens[p])removeToken(tokens[p]);
      const g = new THREE.Group();
      figure(THREE, mesh, g, pl.shape, pl.color);
      scene.add(g);
      g.userData.signature=signature;tokens[p] = g;
    }
    tokens[p].visible = !pl.out;
    tokens[p].userData.struggling=pl.money!=null&&pl.money<=(pl.stats?.seed||1500)*.25;
    tokens[p].position.copy(spot(pl.pos, p));
  });
  town.sync(s,PC);
  towers1252=Object.keys(houses).filter(i=>s.level[i]>=2).map(i=>[...xz(+i),s.level[i]]);
  guide11.sync(s);
}

// ---------- Animasi & kamera sinematik ----------
let propertyFocus=null;
let focus = null,
  cinematic = true,
  speed = 1;
const tempos = [
  ["Santai", 1],
  ["Normal", 1.32],
  ["Cepat", 1.85],
];
let tempo = 0;
try {
  tempo = Math.max(
    0,
    tempos.findIndex(([label]) => label === localStorage.getItem("jk-tempo")),
  );
} catch {}
function applyTempo() {
  const [label, factor] = tempos[tempo];
  speed = factor;
  $("speed").textContent = "Tempo: " + label;
  document.documentElement.style.setProperty("--pace", String(factor));
}
applyTempo();
$("speed").onclick = () => {
  tempo = (tempo + 1) % tempos.length;
  applyTempo();
  try {
    localStorage.setItem("jk-tempo", tempos[tempo][0]);
  } catch {}
};
const motion=matchMedia("(prefers-reduced-motion: reduce)"),cinema=$("cinema124");
cinemaStyles.forEach((name,i)=>cinema.add(new Option("Sinematik · "+name,i)));
try{cinema.value=localStorage.getItem("jk-cinema124")||"0"}catch{}
if(!cinema.value)cinema.value="0";
const mode124=()=>motion.matches?3:+cinema.value;
let reduced=mode124()===3,director,shot;
function applyCinema(){
  reduced=mode124()===3;director?.clear();
  cinema.disabled=motion.matches;
  cinema.selectedIndex=mode124();
}
const savedMode=()=>{try{return localStorage.getItem("jk-cinema124")||"0"}catch{return "0"}};
motion.addEventListener?.("change",()=>{cinema.value=savedMode();applyCinema()});
cinema.onchange=()=>{try{localStorage.setItem("jk-cinema124",cinema.value)}catch{}applyCinema()};
applyCinema();
let sharedSpeed=0;
const pause = (ms) => tween(ms, () => {});
const tween = (ms, fn) =>
  new Promise((done) => {
    const t0 = performance.now();
    (function f() {
      const k = Math.min(
        1,
        (performance.now() - t0) / (reduced || skip125() ? 1 : ms / (sharedSpeed||speed)),
      );
      fn(k);
      k < 1 ? requestAnimationFrame(f) : done();
    })();
  });
async function animate(ev) {
  sound("shake");
  focus = new THREE.Vector3(0, 2, 4.5);
  dice.forEach((d) => (d.visible = true));
  await pause(300);
  await tween(1650, (k) =>
    dice.forEach((d, j) => {
      const [rx, ry, rz] = ROT[ev.d[j] - 1],
        spin = (1 - k) ** 2 * 14;
      d.rotation.set(rx + spin, ry, rz + spin * (j ? -1 : 1));
      d.position.y = 0.6 + 5 * (1 - k) * Math.abs(Math.cos(k * 8));
    }),
  );
  $("actions").textContent =
    "Dadu " + ev.d.join(" + ") + " · " + ev.steps + " langkah";
  await pause(750);
  const tk = tokens[ev.p];
  if (ev.steps) {
    focus = tk.position;
    await pause(400);
  }
  for (let n = 1; n <= ev.steps; n++) {
    const a = spot((ev.from + (ev.dir||1)*(n-1)+N) % N, ev.p),
      b = spot((ev.from + (ev.dir||1)*n+N) % N, ev.p);
    focus = tk.position;
    await tween(320, (k) => {
      tk.position.lerpVectors(a,b,k*k*(3-2*k));
      tk.position.y+=4*k*(1-k)*.55;
      tk.rotation.z=Math.sin(k*Math.PI)*.13*(n%2?1:-1);
    });
    if(!reduced&&!skip125())sound("step");
    if (ev.salary && (ev.from + (ev.dir||1)*n+N) % N === 0) {
      banner(`💰 Gajian! +${ev.salary}`);
      await coins(-1, ev.p);
      await tween(230, () => {});
    }
  }
  if (ev.steps) anim.wave(tk.position.clone(), PC[ev.p], 1.8);
  await pause(600);
  dice.forEach((d) => (d.visible = false));
  focus = null;
}
const home = () => document.body.classList.contains("home");
function frame() {
  camera.clearViewOffset();
  if (home() && innerWidth > 800)
    camera.setViewOffset(
      innerWidth,
      innerHeight,
      -innerWidth * 0.16,
      0,
      innerWidth,
      innerHeight,
    );
}
frame();
addEventListener("resize", frame);
orbit.minDistance = 8;
orbit.maxDistance = 135;
let flight;
orbit.addEventListener("start", () => {
  flight = null;
});
function tourTo(target, position) {
  flight = {
    from: camera.position.clone(),
    start: orbit.target.clone(),
    target,
    position,
    height: Math.min(12, camera.position.distanceTo(position) * 0.42),
    time: performance.now(),
    duration: 1850 / speed,
  };
  if (reduced) updateTour(Infinity);
}
function updateTour(t) {
  if (!flight) return;
  const f = flight,
    k = Math.min(1, Math.max(0, (t - f.time) / f.duration)),
    u = k * k * (3 - 2 * k);
  orbit.target.lerpVectors(f.start, f.target, u);
  camera.position.lerpVectors(f.from, f.position, u);
  camera.position.y += 4 * u * (1 - u) * f.height;
  if (k === 1) flight = null;
}
$("detail").onchange = () => {
  const choice = $("detail").value;
  sample.visible = choice === "pawn";
  if (!choice) return setTourView(false);
  const [x, y, z, dx, dy, dz] = {
    park: [9.65, 1.03, 5.3, 3.05, 2.55, 3.14],
    shops: [-3.26, 0.68, -20.4, 2.1, 2.32, 6.17],
    pawn: [3, 1, 13, 1, 1.24, 3.5],
    boat: [0, 1.63, -2.91, -0.6, 2.67, -6.43],
    mask: [5.9, 1.61, -3.46, -2, 1.15, 5.8],
    music: [-5.7, 1.42, -3.36, 2.6, 1.32, 5.3],
    street: [2, 0.38, -19.3, 4, 3.75, 7],
    crossing: [-1.35, -.59, 17.33, 2.44, 2.71, -2.08],
    tile: [4, 0.16, 13, 0, 5.2, 3.4],
    stage: [0, 2, 8.6, 0.55, 2.65, 10.2],
    gong: [-5.6, 1.6, 8.5, 1.7, 1.8, 7],
    blade: [5.6, 1.6, 8.5, -1.7, 1.8, 7],
    city: [0, 1.6, -8, -1, 4, 9],
    hall: [-7, 1.26, -7, 4.77, 3.32, 2.58],
    market: [-9, 1, -20.5, 3, 2.5, 9],
  }[choice];
  const target = new THREE.Vector3(x, y, z);
  tourTo(
    target,
    new THREE.Vector3(dx, dy, dz)
      .multiplyScalar(Math.max(1, 0.95 / camera.aspect))
      .add(target),
  );
};
const sample = new THREE.Group();
sample.position.set(3, 0.21, 13);
sample.visible = false;
scene.add(sample);
function setTourView(top) {
  sample.visible = false;
  $("detail").value = "";
  orbit.minDistance = 4;
  tourTo(
    new THREE.Vector3(),
    new THREE.Vector3(0, top ? 47 : 43, top ? 0.01 : 29).multiplyScalar(
      Math.max(1, 1.15 / camera.aspect),
    ),
  );
}
function previewLots(lv){
  const owner={},level={};
  if(lv>=0)TILES.forEach((t,i)=>{
    if(t.type==="city"){owner[i]=t.group%PC.length;level[i]=lv}
  });
  town.sync({owner,level,pledge:{}},PC);
}
$("model11").onchange=()=>{
  if(document.body.classList.contains("explore"))previewLots(+$("model11").value);
  $("menu").open=false;
};
$("preview").onclick = () => {
  $("model11").hidden=false;
  document.body.classList.replace("home", "explore");
  $("lobby").hidden = true;
  $("tour").hidden = false;
  frame();
  cinematic = false;
  orbit.enabled = true;
  orbit.enablePan = false;
  disposeFigure(sample);
  const selected = myLook();
  figure(THREE, mesh, sample, selected.shape, TINTS[selected.color]);
  orbit.target.set(0, 0.5, 0);
  setTourView(false);
};
$("above").onclick = () => setTourView(true);
$("reset").onclick = () => setTourView(false);
$("back").onclick = () => {
  $("model11").hidden=true;$("model11").value="-1";previewLots(-1);
  flight = null;
  sample.visible = false;
  document.body.classList.replace("explore", "home");
  $("lobby").hidden = false;
  $("tour").hidden = true;
  cinematic = true;
  orbit.enabled = false;
  orbit.enablePan = true;
  orbit.minDistance = 8;
  orbit.target.set(0, 0, 0);
  frame();
};
const clock = new THREE.Clock(),
  look = new THREE.Vector3(),
  want = new THREE.Vector3();
const lens=$("lens1252"),center1252=new THREE.Vector3(0,0,2.8);
let lensMode="smart",pinUntil=0,held=null,lastCut=-Infinity;
function chooseLens(value,save=true){
  lens.value=value;if(!lens.value)lens.value="smart";
  lensMode=lens.value;cinematic=lensMode!=="free";
  orbit.enabled=!cinematic;orbit.target.copy(look);pinUntil=0;held=null;
  $("cam").textContent="Kamera · "+lens.selectedOptions[0].textContent;
  if(save)try{localStorage.setItem("jk-lens1252",lensMode)}catch{}
}
lens.onchange=()=>chooseLens(lens.value);
$("board1252").onclick=()=>{chooseLens("board");$("menu").open=false};
$("mine1252").onclick=()=>{
  chooseLens("smart");pinUntil=performance.now()+5200;$("menu").open=false;
};
function lensPanel(){
  $("menu").open=true;lens.focus();lens.scrollIntoView({block:"nearest"});
}
let lastLobbyFrame = -Infinity;
renderer.setAnimationLoop((t) => {
  shot=director?.frame(t);
  if (home()) {
    if (t - lastLobbyFrame < 1000 / 30) return;
    lastLobbyFrame = t;
    const a = 0.37 + (reduced ? 0 : Math.sin(t / 24000) * 0.09);
    camera.position.set(28 * Math.sin(a), 19, 28 * Math.cos(a));
    camera.lookAt(0, 0.5, 0);
    return draw3d(t, null);
  }
  if (!cinematic)
    return (
      updateTour(t),
      orbit.update(),
      draw3d(
        t,
        tokens[S.turn]?.visible && S.phase !== "lobby"
          ? tokens[S.turn].position
          : null,
      )
    );
  const turn=painted?.turn??S.turn;
  const actor=tokens[turn]?.visible?tokens[turn].position:null;
  const quiet=reduced||mode124()>=2;
  let aim=cameraIntent(lensMode,shot,focus||propertyFocus,actor,quiet);
  if(t<pinUntil)aim=tokens[me]?.visible?tokens[me].position:actor;
  if(lensMode==="smart"&&aim&&t>=pinUntil){
    if(!held||t-lastCut>1500||shot?.rank===5){
      if(!held||held.distanceToSquared(aim)>.05)lastCut=t;
      held=aim.clone();
    }
    aim=held;
  }
  if(!aim)held=null;
  if(lensMode==="smart"&&aim&&focus&&dice[0]?.visible&&t>=pinUntil)aim=null;
  const target124=aim;
  const zoom=(lensMode==="watch"?1.75:lensMode==="follow"?.87:1)*Math.max(1,Math.min(1.65,.82/camera.aspect));
  if(target124){
    const high=blockedView(target124,towers1252);
    want.set(target124.x,target124.y+(high?17:15)*zoom,target124.z+(high?2:8)*zoom);
  }
  else {
    const a=quiet||lensMode!=="film"?0:Math.sin(t/15000)*.045,
      d = 51 * (1+.16*(quiet||lensMode==="board"?0:shot?.wide||0)) * Math.min(2.3, Math.max(1, 1.5 / camera.aspect));
    want.set(Math.sin(a) * d * 0.55, d * 0.83, Math.cos(a) * d * 0.55);
  }
  const dt = Math.min(0.05, clock.getDelta());
  camera.position.lerp(want,reduced?1:1-Math.exp(-2.65*dt));
  look.lerp(
    target124 || center1252,
    reduced?1:1-Math.exp(-3.2*dt),
  );
  camera.lookAt(look);
  draw3d(
    t,
    tokens[S.turn]?.visible && S.phase !== "lobby"
      ? tokens[S.turn].position
      : null,
  );
});
$("cam").onclick=lensPanel;
// ---------- Antarmuka ----------
const anim = createAnim({
  mode:mode124,
  scene,
  tween,
  xz,
  houses,
  marks,
  invalidate:town.invalidate,
  PC,
  setFocus: (v) => {
    propertyFocus=v;
  },
});
director=direction(scene,tokens,mode124,xz,2*SIDE,anim);
const club=hangout({send,me:()=>me,eco,position:i=>{
  const token=tokens[i];if(!token?.visible)return;
  const v=token.position.clone();v.y+=2;v.project(camera);
  if(Math.abs(v.z)>1)return;
  return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2];
}});
const guide11=atlas({T:TILES,xz,regions,stages,eco,rp,canvas:renderer.domElement,camera,THREE,me:()=>me,select:i=>anim.select(i)});
let prevState = null;
let queue = Promise.resolve(),
  lastEv = 0,
  first = true,
  money = [],
  cardTitle = "",
  deadline = 0,
  paidEv = 0,
  taxN = 0,
  lastLog = "";
const anchor = (i) =>
  i < 0 ? new THREE.Vector3(0, 1, 0) : tokens[i].position.clone().setY(1.4);
const coinGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.08, 20);
function coins(a, b,large=false) {
  if(mode124()>=2)return Promise.resolve();
  const from = anchor(a),
    to = anchor(b);
  return Promise.all(
    [0, 1, 2, 3, 4].map((n) => {
      const c = mesh(coinGeo, "#f2b134");
      return tween(((large?1700:670)+n*(large?110:75))*(mode124()===1?.62:1), (k) => {
        c.position.lerpVectors(from, to, k);
        c.position.y += Math.sin(k * Math.PI) * 3;
        c.rotation.x = k * 12;
      }).then(() => {scene.remove(c);c.material.dispose()});
    }),
  );
}
function banner(t) {
  const b = $("banner");
  b.textContent = duit(t);
  b.classList.remove("show");
  void b.offsetWidth;
  b.classList.add("show");
}
let latest125=0,epoch125=0,visualBusy125=false;
let latestPhase125,shownPhase125;
const skip125=()=>latestPhase125!==shownPhase125||offline125;
const phase125=s=>[!!s.breakState,s.tc,s.phase,s.ev?.n,s.clock?.id,s.duel?.n,s.party?.n,s.ask?.n,
  s.deal?.n,s.election?.n,s.auction?.n,s.rescue?.who,s.trust?.window?.n].join("/");
function receive(state) {
  const s = structuredClone(state);
  const lag=s.buffer125||450;
  const delay=s.phase==="lobby"||s.resync125?0:Math.max(0,Math.min(lag,s.sentAt+lag-hostNow()));
  const base=performance.now()-hostNow();
  const timed =
    s.election || s.deal || s.auction || s.rescue || s.ask || s.duel;
  if (timed)
    s.localEnd = base + timed.until - 550;
  if(s.duel?.go)s.localGo=base+s.duel.go;
  if(s.clock){s.localTurn=base+s.clock.until-550;s.localStart12=base+s.clock.start}
  const release=performance.now()+delay;
  latest125=s.serial;latestPhase125=phase125(s);
  const epoch=epoch125;
  queue = queue
    .then(async () => {
      if(epoch!==epoch125||latest125!==s.serial)return;
      shownPhase125=phase125(s);
      if(release>performance.now())await new Promise(done=>setTimeout(done,release-performance.now()));
      if(epoch!==epoch125||skip125())return;
      chat(s.chat,send,club.muted);
      if(first){
        let saved="smart";try{saved=localStorage.getItem("jk-lens1252")||saved}catch{}
        chooseLens(saved,false);
      }
      document.body.classList.remove("home");
      camera.clearViewOffset();
      $("lobby").hidden = true;
      $("players").hidden =
        $("actions").hidden =
        $("cam").hidden =
        $("speed").hidden =
        $("leave").hidden =
          false;
      $("hud").inert = true;
      $("sheet").inert = true;
      if (s.election || s.auction || s.rescue || s.ask || s.duel || s.deal)
        $("guide").close();
      if (!s.ask) $("card").hidden = true;
      if (!s.duel) $("duel").hidden = true;
      if (s.deal || s.ask || s.duel || s.ev?.n !== lastEv)
        $("result").hidden = true;
      if (s.ev && s.ev.n !== lastEv) {
        lastEv = s.ev.n;
        if (!first && !s.resync125 && !skip125() && tokens[s.ev.p] && (!s.landing||s.landing>hostNow()+800)) {
          $("card").hidden = true;
          $("actions").textContent =
            `${s.players[s.ev.p].name} melempar dadu...`;
          const pace=s.ev.pace||1;
          const left=Math.max(1,s.landing-hostNow());
          const normal=rollTime(s.ev.steps,!!s.ev.salary)/pace;
          sharedSpeed=pace*Math.min(2,Math.max(1,normal/left));
          try{await animate(s.ev)}finally{sharedSpeed=0}
          const remaining=base+s.landing-performance.now();
          while(!skip125()&&base+s.landing>performance.now()&&remaining<20000)
            await new Promise(done=>setTimeout(done,40));
        }
      }
      if (
        !s.resync125 && s.ask &&
        !s.ask.label &&
        !s.ask.stored &&
        s.ask.title !== cardTitle &&
        !reduced &&
        s.localEnd - performance.now() > 12000
      ) {
        sound("card");
        const deck = $("shuffle");
        deck.querySelector("b").textContent =
          "Mengocok kartu " + ["Nasib", "Siasat"][s.ask.deck];
        deck.hidden = false;
        await pause(1750);
        deck.hidden = true;
      }
      if(skip125()||epoch!==epoch125)return;
      syncScene(s);
      const diff = s.players.map((p,i) => {
        const old=prevState?.players[i]?.money;
        if(s.resync125||first)return 0;
        return old!=null&&p.money!=null&&prevState.phase!=="lobby"?p.money-old:p.d||0;
      });
      const paid = diff.map((v, i) =>
        !first && !s.resync125 && i === s.ev?.p && s.ev.n !== paidEv ? v - (s.ev.salary || 0) : v,
      );
      const urgent=s.resync125||timed||s.party||s.trust?.window;
      if(s.resync125)director.clear();
      else if(!first){
        if(s.auction?.n&&prevState?.auction?.n!==s.auction.n)sound("gavel");
        if(prevState?.auction&&!s.auction)sound("register");
        director.react(prevState,s,paid);
      }
      paidEv = s.ev?.n;
      const lose = paid.flatMap((v, i) => (v < 0 ? [i] : [])),
        gain = paid.flatMap((v, i) => (v > 0 ? [i] : []));
      if ((lose.length || gain.length) && !first) {
        $("info").hidden = true;
        $("actions").textContent = paid
          .flatMap((v, i) =>
            v ? [s.players[i].name + " " + (v > 0 ? "+" : "") + rp(v)] : [],
          )
          .join("   ·   ");
      }
      if (!urgent && !s.clock && (lose.length || gain.length))
        await Promise.all(
          Array.from({ length: Math.max(lose.length, gain.length) }, (_, k) =>
            coins(lose[k] ?? lose[0] ?? -1, gain[k] ?? gain[0] ?? -1),
          ),
        );
      gain.forEach((i) => anim.burst(anchor(i), "#ffd54a", 16));
      if (me >= 0 && paid[me] && !first)
        anim.float(
          anchor(me),
          (paid[me] > 0 ? "+" : "") + rp(paid[me]),
          paid[me] > 0 ? "#7ee2a8" : "#ff8d7a",
        );
      if (prevState && !first) {
        if (
          JSON.stringify([prevState.owner, prevState.level]) !==
          JSON.stringify([s.owner, s.level])
        )
          $("info").hidden = true;
        if(!urgent&&!s.clock)await anim.changes(prevState, s);
        else if(!urgent&&s.clock){
          const prev=prevState;
          if(lose.length||gain.length)void coins(lose[0]??-1,gain[0]??-1,paid.some(v=>Math.abs(v)>=250));
          if(!visualBusy125){
            visualBusy125=true;
            anim.changes(prev,s).finally(()=>visualBusy125=false);
          }
        }
      }
      if(paid[me])sound("coin");
      if(s.phase==="over"&&prevState?.phase!=="over")sound("end");
      else if(s.turn===me&&s.phase==="roll"&&(s.tc!==prevState?.tc||prevState?.phase==="lobby"))sound("turn");
      if(skip125()||epoch!==epoch125)return;
      prevState = s;
      const hit = ["menang!", "bangkrut", "membeli", "penjara", "skip"].find(
        (w) => s.log.includes(w),
      );
      if (hit && !first && s.log !== lastLog)
        banner(s.log.split(". ").find((x) => x.includes(hit)) || s.log);
      lastLog = s.log;
      first = false;
      painted=s;
      ui(s,diff);club.sync(s);
      $("hud").classList.toggle("waiting125",!!s.clock&&s.turn===me&&hostNow()<s.clock.start);
      if(s.clock?.waiting&&s.turn===me&&hostNow()<s.clock.start){
        if(isHost)confirmReady(me,s.clock.id);
        else hostConn.send({type:"ready125",id:s.clock.id});
      }
    })
    .catch(console.error)
    .finally(() => {
      $("hud").inert = offline125;
      $("sheet").inert = offline125;
    });
}
function tick() {
  const left = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
  for (const id of ["timer", "duelTimer"])
    if ($(id)) $(id).textContent = left + " dtk";
}
setInterval(tick, 250);
let closedInfo = "",
  lastState;
function info(s, tile) {
  lastState = s;
  const el = $("info"),
    p = s.players[s.turn],
    i = tile ?? p?.pos,
    t = TILES[i],
    key = s.ev?.n + ":" + i;
  el.hidden = !(
    tile !== undefined ||
    (s.phase === "act" && !s.ask && !s.duel && !s.deal && !s.rescue && t?.type === "city" && closedInfo !== key && (s.turn===me||!matchMedia("(max-width:780px)").matches))
  );
  if (el.hidden) return;
  const o = s.owner[i],
    lv = s.level[i] || 0;
  const history=[...(s.quotes[i]||[]),eco.quote(s,i)];
  const rows = [
    ["Harga dasar", t.price],
    ["Pasar",eco.quote(s,i)],
    ["Rerata penilaian",eco.average(s,i)],
    ...(s.lots[i]?[["Harga perolehan",s.lots[i].price],["Selisih pasar",eco.quote(s,i)-s.lots[i].price]]:[]),
    ["Potensi gadai tanah",eco.advance(i,s)],
    ...(o===undefined?[]:[["Likuidasi bangunan + gadai",Array.from({length:lv},(_,l)=>Math.floor((s.paid[i]?.[l]??Math.round(t.price*[.4,.5,.65,.85][l]))*(s.mod12?.sale??1)/2)).reduce((a,b)=>a+b,0)+(s.pledge[i]||eco.locked(s,i)?0:eco.advance(i,s))]]),
    ["Harga beli", eco.buy(s, t, me >= 0 ? me : s.turn)],
    ["Sewa kini", eco.rent(s, i)],
    ...stages.slice(1).map((name, l) => [name, eco.rent(s, i, l + 1)]),
  ];
  if (lv < 4) rows.push(["Biaya tingkat berikut", eco.cost(s, i)]);
  if (s.pledge[i]) rows.push(["Tebus gadai", s.pledge[i]]);
  el.style.setProperty("--warna", COLORS[t.group]);
  el.innerHTML = `<div class="band"><small>${regions[t.group][0]} · ${t.sector}</small><h2>${t.name}</h2></div><p>${o === undefined ? "Belum ada pemilik" : `Milik ${s.players[o].name}, ${lv} bangunan`}</p>
    <dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${rp(v)}</dd>`).join("")}</dl><small>Kelompok: ${TILES.filter(
      (x) => x.group === t.group,
    )
      .map((x) => x.name)
      .join(", ")}</small>`;
  const add = (label, fn) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn;
    el.append(b);
  };
  if(s.chaos?.lot===i)add("Pasar Gelap · buka ⚡",()=>document.querySelector(".meter12")?.click());
  else if (tile === undefined && me === s.turn && o === undefined) {
    if (p.money >= eco.buy(s, t, me >= 0 ? me : s.turn))
      add(`Beli (${rp(eco.buy(s, t, me >= 0 ? me : s.turn))})`, () => {
        closedInfo = key;
        el.hidden = true;
        send({ type: "buy" });
      });
    add("Lewati tanpa lelang",()=>send({type:"end"}));
    add("Lelang mulai "+rp(Math.round(eco.quote(s,i)*.55)),()=>send({type:"auction"}));
  }
  add("Kartu provinsi · fakta & tarif",()=>guide11.open(i));
  chart(el,history);
  const detail=document.createElement("small");
  detail.textContent="Indeks "+t.sector+" • "+(s.market?.index?.[["Pangan","Industri","Wisata","Tambang"].indexOf(t.sector)]??100)+" · "+(s.news?.title||"Pasar normal");
  el.append(detail);
  add("Tutup", () => {
    if (tile === undefined) closedInfo = key;
    el.hidden = true;
  });
}
const hudCtx = {
  center,
  deck: DECKS[1],
  TILES,
  COLORS,
  PC,
  send,
  me: () => me,
  ICON: (i) => PROV_ICON[TILES[i].name],
  eco,
  bank,
  stages,
  showTile: (i) => {
    info(lastState, i);
    anim.select(i);
  },
  showHere: () => {
    closedInfo = "";
    info(lastState);
  },
};
const economyPanel = marketUI(hudCtx, regions);
const layout1251=cleanHUD(hudCtx);
review1251=receipt(()=>({s:painted,i:me,offline:offline125}),dispatch1251,eco,TILES);
const table=tableUI({T:TILES,eco,openTile:t=>hudCtx.showTile(t),pause(){
  if(!isHost||offline125)return;
  requestBreak();broadcast();
  if(S.breakWanted)notice125("Jeda setelah aksi bersama selesai.",3200);
},network:()=>({rtt,offline:offline125})});
function ui(s, diff) {
  if (!isHost) S = s;
  const badge = (p) =>
    [
      "ins:asuransi",
      "law:pengacara",
      "vote:serangan fajar",
      "inside:orang dalam",
      "ref:putar balik",
      "jail:penjara",
      "skip:sakit",
      "away:terputus",
    ]
      .map((x) => x.split(":"))
      .filter(([k]) => p[k])
      .map(([, v]) => v)
      .join(", ");
  const roster=$("players");
  const node=(parent,tag,label)=>{
    const child=document.createElement(tag);
    child.textContent=label;parent.append(child);return child;
  };
  roster.replaceChildren();
  node(roster,"small",s.phase==="lobby"?"TEMAN SATU MEJA":"PEMAIN  ·  PILIH UNTUK MELIHAT ASET");
  s.players.forEach((p,i)=>{
    const row=node(roster,"div","");
    row.className="p"+(i===s.turn&&!["lobby","over"].includes(s.phase)?" turn":"");
    const avatar=node(row,"span",SHAPES[p.shape][1]);avatar.className="av";avatar.style.background=PC[i];
    const who=node(row,"span",p.name+(i===me?" · Kamu":""));
    const jobName=job(s,i)?professions[job(s,i)][0]:"";
    const land=Object.values(s.owner).filter(x=>x===i).length;
    const status=p.away?"Terputus":p.misses>=2?"AFK":p.out?(p.citizen?"Warga":"Gugur"):"";
    node(who,"small",[status,s.phase==="lobby"?quality(p,i):land+" tanah",jobName,badge(p)].filter(Boolean).join(" · "));
    const value=node(row,"span","");
    if(s.phase!=="lobby"){
      node(value,"b",p.money==null?"Aset ›":rp(p.money));
      if(diff[i]&&p.money!=null)node(value,"em",(diff[i]>0?"+":"")+rp(diff[i]));
    }
  });
  const el = $("actions"),
    card = $("card");
  el.innerHTML = "";
  card.innerHTML = "";
  const add = (tag, text, parent = el) => {
    const d = document.createElement(tag);
    d.textContent = duit(text);
    parent.append(d);
    return d;
  };
  const btn = (label, a, parent) => {
    const b = add("button", label, parent);
    b.onclick = () => {
      b.disabled = true;
      send(a);
    };
  };
  const q = s.ask;
  card.hidden = !q;
  info(s);
  hud(hudCtx, s);
  market(hudCtx, s);
  center.sync(hudCtx, s);
  economyPanel(s);
  economyFx.sync(s);
  if (s.ask || s.duel) deadline = s.localEnd;
  fx.duel(hudCtx, s);
  tick();
  if (!s.duel) fx.result(hudCtx, s);
  const box = $("reroll"),
    mine = s.players[me];
  box.hidden = !(
    mine?.reroll &&
    !s.election &&
    !s.ask &&
    !s.duel &&
    !mine.out &&
    s.phase !== "over"
  );
  if (!box.hidden)
    box.querySelector("p").textContent = duit(
      `Misimu: ${MISSIONS[mine.mission.id][0]} (+${MISSIONS[mine.mission.id][1]})`,
    );
  const tax = me >= 0 && s.players[me].tax;
  if (tax && tax.n !== taxN) {
    taxN = tax.n;
    fx.notice(
      `<small>${tax.title}</small><h2>${rp(tax.v)}</h2><p>Telah dipotong dari kas</p>`,
    );
  }
  side(hudCtx, s);
  const turn = s.players[s.turn],
    bar = $("status"),
    playing = s.phase !== "lobby" && s.phase !== "over";
  bar.classList.toggle("mine", playing && me === s.turn);
  bar.innerHTML =
    s.phase === "lobby"
      ? "Menunggu pemain"
      : s.phase === "over"
        ? "Permainan selesai"
        : `<i style="background:${turn.color}"></i>${me === s.turn ? "Giliranmu!" : `Giliran ${turn.name}`} · Putaran ${Math.floor(s.tc / s.players.length) + 1}`;
  $("quick11").hidden=s.phase==="lobby"||!!(s.ask||s.duel||s.election||s.auction||s.rescue||s.deal);
  dashboard(s,me,TILES,send,isHost?"Host · jeda bersama":rtt?"Bolak-balik "+rtt+" ms":"Mengukur jaringan…");
  display12(s,me,send,TILES,hostNow,sound);
  showTrust(s,me,send,TILES,eco,hostNow,sound);
  showParty(s,me,send,TILES,eco,hostNow,sound);
  showCitizen(s,me,send);
  layout1251(s);review1251.valid();
  table(s,me,isHost,code);
  if (!q) cardTitle = "";
  if (s.phase === "lobby") {
    if(s.players.some(p=>p.away))add("div","Menunggu pemain tersambung kembali (maks. 15 detik).");
    add("div", `Bagikan kode ${code}. ${s.players.length}/8 pemain.`);
    if (isHost && s.players.length > 1 && !s.players.some(p=>p.away)) {
      btn("Mulai permainan", { type: "start" });
      el.lastElementChild.classList.add("startRoom");
    }
    room(el,s,isHost,me,send);
    if (isHost)
      btn(s.professions === false ? "Profesi nonaktif" : "Profesi aktif", {
        type: "professions",
        on: s.professions === false,
      });
    organizeRoom(el,s,code,isHost);
    return;
  }
  if (s.log) add("div", s.log);
  if (mine?.project)
    add("small", " • Pameran investasi cair saat melewati Mulai");
  if (q) {
    card.className =
      "panel deck" + q.deck + (q.title !== cardTitle ? " flip" : "");
    card.dataset.rank=q.rarity;
    cardTitle = q.title;
    add(
      "small",
      q.label || ["Nasib", "Siasat"][q.deck] + " · " + q.rarity,
      card,
    );
    add(
      "div",
      CARD_ICON[q.title] || (q.title === "Pemilu" ? "🗳️" : "🔁"),
      card,
    ).className = "art";
    add("h2", q.title, card);
    add("p", q.desc, card);
    add("p", `${s.players[q.who].name} memilih`, card);
    add("b", "", card).id = "timer";
    tick();
    const list = add("div", "", card);
    q.labels.forEach((l, o) => {
      if (me === q.who) btn(l, { type: "pick", o, n: q.n }, list);
      else add("div", l, list);
    });
    return;
  }
}

const launch = ["host", "watch", "join", "preview"].map((id) => $(id));
function setReady(ready) {
  launch.forEach((button) => (button.disabled = !ready));
}
$("msg").textContent = "";
setReady(true);
renderer.domElement.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  setReady(false);
  $("msg").textContent = "Grafis terputus. Menunggu pemulihan…";
  $("retry").hidden = false;
});
renderer.domElement.addEventListener("webglcontextrestored", () => {
  setReady(true);
  $("msg").textContent = "";
  $("retry").hidden = true;
});
