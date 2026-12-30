import {crisis123,eligible123,paths123} from "./revival.js";
import { rp } from "./money.js";
const panel = document.createElement("section");
panel.id = "finance";
panel.className = "panel";
panel.hidden = true;
document.body.append(panel);
function put(box, tag, label, fn) {
  const e = document.createElement(tag);
  e.textContent = label;
  box.append(e);
  if (fn)
    e.onclick = () => {
      e.disabled = true;
      fn();
      if(document.getElementById("receipt1251")?.open)e.disabled=false;
    };
  return e;
}
let end = 0;
function tick() {
  const t = panel.querySelector("time");
  if (t)
    t.textContent =
      Math.max(0, Math.ceil((end - performance.now()) / 1000)) + " detik";
}
setInterval(tick, 250);
export function bank(c, s, box, close) {
  const me = c.me(),
    p = s.players[me],
    e = c.eco,
    r = s.rescue;
  const add = (label, op, tile, amount) =>
    put(box, "button", label, () => {
      close();
      c.send({ type: "bank", op, tile, amount, n: r?.n });
    });
  put(box, "h2", r ? "Pulihkan kas" : "Bank Nusantara");
  put(
    box,
    "p",
    "Kas " + rp(p.money) + " · Kekayaan bersih " + rp(e.wealth(s, me)),
  );
  if (r)
    put(
      box,
      "small",
      "Tutup kekurangan sebelum waktu habis. Lelang tersedia jika sisa waktu lebih dari 25 detik.",
    );
  if(eligible123(s,me)){
    const card=put(box,"details","");card.className="lifeline123";
    put(card,"summary","Second Chance · pilih jalur kembali");
    put(card,"p","Mulai di petak Mulai. Seluruh lahan, bangunan, kartu, utang, investasi dan aliansi lama dilepas. Hanya sekali per laga.");
    paths123.forEach(([name,value,text],j)=>{
      const row=put(card,"article","");
      put(row,"b",name+" · "+rp(value));put(row,"small",text);
      const b=put(row,"button","Pilih "+name);
      b.onclick=()=>{
        if(confirm("Lepas seluruh aset dan mulai kembali lewat "+name+"?"))c.send({type:"bank",op:"restart",amount:j,n:r.n});
      };
    });
    put(box,"small","Jika waktu habis dan kas masih negatif, Mulai dari Nol dipilih otomatis.");
  }else if(r)put(box,"small","Second Chance tidak tersedia. Jika waktu habis dan kas masih negatif, kamu gugur.");
  if(crisis123(s,me,e)){
    const panel=put(box,"details","");panel.className="lifeline123";
    put(panel,"summary","Bantuan krisis · pertahankan aset");
    put(panel,"p","Satu bantuan per laga. Memilih bantuan tidak memperpanjang waktu.");
    if(p.loan&&!p.loan.extended)put(panel,"button","Restrukturisasi · +Rp100.000 kas dan utang, tunda satu lintasan",()=>{close();c.send({type:"bank",op:"aid",tile:"extend",n:r?.n})});
    const help=(label,tile,amount)=>put(panel,"button",label,()=>{close();c.send({type:"bank",op:"aid",tile,amount,n:r?.n})});
    help("Misi · +Rp80.000 sekarang dan +Rp120.000 jika bertahan dua putaran tanpa pinjaman baru","mission");
    help("Diskon 50% satu pembangunan","discount");
    help("Potong satu sewa hingga Rp150.000 dalam dua putaran","shield");
    put(panel,"p","Duel penyelamatan melawan Jawara • menang Rp200.000, seri Rp80.000, kalah Rp0.");
    ["Gajah","Manusia","Semut"].forEach((name,j)=>help("Suit · "+name,"suit",j));
  }
  if(p.stats?.aidNote)put(box,"p",p.stats.aidNote);
  if(!p.loan&&s.mod12?.bank&&!s.rescue)put(box,"h3","Kredit ditutup hingga akhir ronde.");
  else if (!p.loan) {
    put(box, "h3", "Pinjaman · bunga total " + e.rate(s, me) + "%");
    put(box, "small", "Otomatis lunas saat dua kali lagi melewati Mulai.");
    for (const v of [200, 400, 600])
      add(rp(v) + " → bayar " + rp(e.due(s, me, v)), "loan", null, v);
  } else {
    put(box, "h3", "Tagihan " + rp(p.loan.due));
    put(
      box,
      "small",
      "Jatuh tempo setelah " +
        (p.loan.lap - (p.laps || 0)) +
        " kali melewati Mulai.",
    );
    if (p.money >= p.loan.due) add("Lunasi sekarang", "repay");
  }
  put(box, "h3", "Kelola aset");
  put(
    box,
    "small",
    "Jual tingkat terakhir seharga 50% biaya aktual. Gadai lahan kosong menghentikan sewa. Biaya tebus 115% dari pencairan.",
  );
  for (const i of e.assets(s, me)) {
    put(box, "p", c.TILES[i].name + " · " + c.TILES[i].sector);
    if (s.pledge[i])
      add("Tebus " + rp(s.pledge[i]), "redeem", i).disabled =
        p.money < s.pledge[i];
    else if (s.level[i])
      add("Jual 1 tingkat · +" + rp(e.sale(s, i)), "sell", i);
    else {
      if(e.locked(s,i)) put(box,"small","Gadai tersedia setelah satu putaran meja."); else add("Gadaikan · +" + rp(e.advance(i,s)), "pledge", i);
      if (r && s.localEnd - performance.now() > 25000)
        add(
          "Lelang mulai " + rp(Math.round(e.quote(s,i) * 0.55)),
          "auction",
          i,
        );
    }
  }
  if (r) {
    const quit = put(box, "button", "Nyatakan bangkrut", () => {});
    quit.onclick = () => {
      quit.textContent = s.policy123?.citizens?"Konfirmasi gugur dan jadi Warga Kota":"Konfirmasi gugur";
      quit.onclick = () => c.send({ type: "bank", op: "quit", n: r.n });
    };
  }
}
export function market(c, s) {
  const a = s.auction,
    r = s.rescue,
    me = c.me(),
    p = s.players[me];
  panel.hidden = !a && !r;
  if (panel.hidden) return;
  const keep=panel.dataset.ticket===String(r?.n)?[...panel.querySelectorAll("details[open]")].map(x=>x.firstChild.textContent):[];
  panel.dataset.ticket=String(r?.n);
  panel.replaceChildren();
  end = s.localEnd;
  put(panel, "time", "");
  tick();
  if (!a) {
    if (r.who === me){
      bank(c,s,panel,()=>{});
      for(const row of panel.querySelectorAll("details"))row.open=keep.includes(row.firstChild.textContent);
    }
    else put(panel, "h2", s.players[r.who].name + " sedang memulihkan kas");
    return;
  }
  const t = c.TILES[a.i];
  put(
    panel,
    "small",
    a.seller < 0 ? "LELANG BANK" : "LELANG • " + s.players[a.seller].name,
  );
  put(panel, "h2", t.name);
  put(panel, "p", t.sector + " · Nilai dasar " + rp(t.price));
  put(
    panel,
    "h3",
    a.leader < 0
      ? "Buka " + rp(a.min)
      : s.players[a.leader].name + " · " + rp(a.bid),
  );
  put(
    panel,
    "small",
    "Kenaikan minimal Rp10.000. Tawaran akhir menambah 3 detik, maksimal 9 detik.",
  );
  if (!p || p.out || me === a.seller) return;
  put(panel, "p", "Kas tersedia " + rp(p.money));
  if (me === a.leader) {
    put(panel, "strong", "Tawaranmu tertinggi");
    return;
  }
  for (const v of [a.min, a.min + 20, a.min + 50])
    put(panel, "button", "Tawar " + rp(v)+" · sisa "+rp(p.money-v), () =>
      c.send({ type: "bid", amount: v, n: a.n }),
    ).disabled = v > p.money;
}

const guide = document.getElementById("guide");
document.getElementById("rulesBtn").onclick = () => guide.showModal();
