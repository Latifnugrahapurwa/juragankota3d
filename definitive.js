import {events12} from "./chaos.js";
import {paths123} from "./revival.js";
import {settings12} from "./panel12.js";
import {toggles121,reputation,attacks,agreements} from "./trust.js";
import {tones,awards} from "./tongkrongan.js";
import {shareResults} from "./hangout.js";
import {rp} from "./money.js";
import {job, professions, round, policies} from "./market.js";
const $=id=>document.getElementById(id);
function add(root,tag,label,click){
  const node=document.createElement(tag);
  node.textContent=label;
  if(click)node.onclick=click;
  root.append(node);
  return node;
}
const skills=["","Hemat 25% sekali bangun","Investasi Rp100.000 selama dua ronde","Tunda kredit satu lintasan","Blokir satu serangan","Diskon ekstra 10% sekali beli","Hemat 25% sekali bangun","Subsidi Rp40.000","Promosi sewa tertinggi +50% sekali"];
const names={guard:"Satpam • blokir serangan",ref:"Putar balik • pantulkan serangan",inside:"Orang dalam • lolos penjara",ins:"Asuransi • tanggung ganti rugi",rebate:"Kupon • hemat sewa Rp60.000",discount:"Izin • hemat bangun 50%",law:"Penasihat • perkuat sengketa",vote:"Serangan fajar • opsi sengketa",builder:"Hemat bangun 25%",coupon:"Hemat beli 10%",project:"Pameran • cair saat melewati Mulai",skip:"Lewati giliran berikutnya",immune:"Kebal lewati giliran"};
export function effects(s,i,T){
  const p=s.players[i];
  if(!p)return [];
  const list=Object.entries(names).filter(([key])=>p[key]).map(([,v])=>v+" · 1×");
  const left=(v,label)=>{if(v>s.tc)list.push(label+" · "+(v-s.tc)+" giliran meja")};
  if(p.revival)list.push("Kembali lewat "+paths123[p.revival.k][0]);
  if(p.investorDue)list.push("Investor • 40% gaji dan sewa bersih sampai "+rp(p.investorDue));
  if(p.warung)list.push("Warung • "+p.warung.left+" × Rp100.000");
  if(p.helpBuild)list.push("Bantuan pembangunan • diskon 50% sekali");
  left(p.shield123,"Perisai sewa hingga Rp150.000");
  left(p.frozenBuild,"Pembangunan dibekukan");
  left(p.recoveryGoal?.end,"Jaga kas tanpa pinjaman baru");
  left(s.slow,"Perjalanan setengah jarak");
  if(p.jail)list.push("Penjara · maksimal "+p.jail+" giliran");
  if(p.invest)list.push("Investasi pribadi · ronde "+p.invest);
  if(p.loan)list.push("Kredit "+rp(p.loan.due)+" · "+(p.loan.lap-(p.laps||0))+"× Mulai");
  if(p.cool>round(s))list.push("Kemampuan siap ronde "+p.cool);
  for(const d of s.debt)if(d.from===i)list.push("Utang "+rp(d.amt)+" saat melewati Mulai");
  for(const x of s.pacts)if(x.a===i||x.b===i)left(x.expires,["","Bebas sewa","Bagi hasil","Investasi bersama"][x.kind]);
  for(const key in s.boost){
    const [a,b]=key.split("-").map(Number);
    if(s.boost[key]&&(i===a||i===b))list.push("Sewa +50% • "+s.players[b].name+" ke "+s.players[a].name+" · 1×");
  }
  T.forEach((t,k)=>{
    if(s.owner[k]===i){
      left(s.half[k],t.name+" • sewa separuh");
      left(s.noBuild[k],t.name+" • dilarang membangun");
      if(s.promo[k]===i)list.push(t.name+" • sewa +50% · 1×");
      if(s.pledge[k])list.push(t.name+" • gadai hingga ditebus");
    }
    if(s.trap[k]===i)left(s.trapEnd[k],t.name+" • parkir liar");
    if(s.share[k]===i)list.push(t.name+" • terima 50% sewa · 1×");
  });
  if(Object.keys(s.mod12||{}).length&&s.chaos){
    const event=events12[s.chaos.id];
    if(event)list.push("Chaos • "+(s.chaos.last<round(s)?"Diskon tanah 15%":event[0]+" · "+event[1])+" · akhir ronde");
  }
  for(const x of s.trust?.effects||[])if(x.b===i&&x.end>round(s)){
    const loc=x.tile!=null&&T[x.tile]?T[x.tile].name+" · ":"";
    const detail=x.k===9?"Tagihan hingga "+rp(x.amount):attacks[x.k][1].split(" selama")[0];
    list.push("Sabotase • "+attacks[x.k][0]+" · "+loc+detail+" · "+(x.end-round(s))+" ronde");
  }
  for(const x of s.trust?.pacts||[])if(x.a===i||x.b===i)
    left(x.end,agreements[x.k][0]+" • "+s.players[x.a===i?x.b:x.a].name);
  return list;
}
export function effectStyle(v){
  if(/^(Sabotase|Penjara|Lewati|Kredit|Utang|Investor •|Pembangunan dibekukan|Perjalanan)|gadai hingga|dilarang|sewa separuh/.test(v))return ["bad","−"];
  if(/Satpam|Perisai|Kebal|Asuransi|Perlindungan|Putar balik|Orang dalam/.test(v))return ["guard","◇"];
  if(/Chaos|Kemampuan|Investasi|Kembali lewat|Jaga kas/.test(v))return ["special","✦"];
  return ["good","+"];
}
export function chart(parent,arr){
  if(arr.length<2)return;
  const c=add(parent,"canvas","");c.width=480;c.height=64;
  const ctx=c.getContext("2d"),min=Math.min(...arr),max=Math.max(...arr);
  c.className="graph10";c.setAttribute("aria-label",arr.map(rp).join(", "));
  ctx.lineWidth=4; ctx.strokeStyle=arr.at(-1)>=arr[0]?"#259b79":"#dc7557";
  arr.forEach((n,i)=>ctx.lineTo(4+472*i/(arr.length-1),56-48*(n-min)/(max-min||1)));ctx.stroke();
}
const dialog=add(document.body,"dialog","");
dialog.id="detail10";
function panel(title){
  dialog.classList.remove("finale");dialog.replaceChildren();dialog.scrollTop=0;
  add(dialog,"button","Tutup",()=>dialog.close());
  add(dialog,"small","JURAGAN KOTA   /   X");
  add(dialog,"h2",title);
  if(!dialog.open)dialog.showModal();
}
const mode=n=>({12:"Kilat",20:"Reguler",35:"Maraton",0:"Klasik"})[n]||"Kustom";
export function room(root,s,host,me,send){
  root.classList.add("lobby10");
  add(root,"b",mode(s.limit)+(s.limit?" · "+s.limit+" ronde":" · tanpa batas")+" / "+tones[s.tone]+" / Duel "+s.format+(s.unique?" / Profesi unik":""));
  function select(label,items,value,change){
    const row=add(root,"label",label+" ");
    const box=add(row,"select","");
    items.forEach(([k,name])=>add(box,"option",name).value=k);
    box.value=value;box.onchange=()=>change(box.value);
  }
  settings12(root,s,host,select,send);
  if(s.policy123){
    const opts={aid:"Bantuan krisis",revive:"Second Chance",citizens:"Warga Kota"};
    if(host){
      for(const [k,n] of Object.entries(opts))select(n,[[0,"Mati"],[1,"Aktif"]],+s.policy123[k],v=>send({type:"settings",flag123:k,on:v==="1"}));
      if(s.policy123.revive&&s.limit)select("Tutup kesempatan",[2,3,4,5].map(n=>[n,n+" ronde terakhir"]),s.policy123.cut,v=>send({type:"settings",cut123:+v}));
    }else add(root,"small","Pemulihan • "+(Object.entries(opts).filter(([k])=>s.policy123[k]).map(([,n])=>n).join(" · ")||"Mati")+(s.policy123.revive&&s.limit?" • tutup "+s.policy123.cut+" ronde terakhir":""));
  }
  if(s.fun){
    if(host){
      select("Pesta",[[0,"Mati"],...[2,3,4,5].map(n=>[n,"Tiap "+n+" ronde"])],s.fun.every,v=>send({type:"settings",every122:+v}));
      for(const [k,title] of [["duels","Duel undangan"],["property","Taruhan lahan"]])
        select(title,[[0,"Mati"],[1,"Aktif"]],+s.fun[k],v=>send({type:"settings",[k+"122"]:v==="1"}));
    }else add(root,"small","Pesta "+(s.fun.every?"tiap "+s.fun.every+" ronde":"mati")+" • Undangan "+(s.fun.duels?"aktif":"mati")+" • Taruhan lahan "+(s.fun.duels&&s.fun.property?"aktif":"mati"));
  }
  if(s.flags121){
    const list=Object.entries(toggles121);
    if(host)for(const [k,label] of list)select(label,[[0,"Mati"],[1,"Aktif"]],+s.flags121[k],v=>send({type:"settings",flag121:k,on:v==="1"}));
    else add(root,"small","Trust Issues • "+(list.filter(([k])=>s.flags121[k]).map(x=>x[1]).join(" · ")||"Mati"));
  }
  if(host){
    const set=x=>send({type:"settings",...x});
    select("Ronde",[[10,"10"],[15,"15"],[30,"30"],[12,"Kilat · 12"],[20,"Reguler · 20"],[35,"Maraton · 35"],[0,"Klasik"],["x","Kustom"]],mode(s.limit)==="Kustom"&&![10,15,30].includes(s.limit)?"x":s.limit,v=>{
      if(v!=="x")return set({limit:+v});
      const n=Number(prompt("Jumlah ronde (5–100)",s.limit||20));
      if(Number.isInteger(n)&&n>=5&&n<=100)set({limit:n});else set({limit:s.limit});
    });
    select("Bahasa",tones.map((t,i)=>[i,t]),s.tone,tone=>set({tone:+tone}));
    select("Duel",["Draft","Acak","Bebas"].map(v=>[v,v]),s.format,v=>set({format:v}));
    add(root,"button",s.unique?"Izinkan profesi sama":"Wajibkan profesi unik",()=>set({unique:!s.unique}));
  }
  if(me>=0&&s.professions!==false)select("Profesimu",professions.map(([n],i)=>[i,n]),s.players[me].job||0,job=>send({type:"job10",job:+job}));
  if(s.log)add(root,"p",s.log);
}
let last,ended=false,clock;
setInterval(()=>{
  if(!clock?.isConnected)return;
  const n=Math.max(0,Math.ceil((clock.end-performance.now())/1000));
  clock.textContent=clock.begin>performance.now()?"Jeda":n+" dtk";
  clock.classList.toggle("warn10",n<=5);
},160);
function podium(s,T,me){
  panel(s.log);
  dialog.classList.add("finale");
  const ranks=s.ranking,medals=awards(s);
  const place=i=>1+ranks.findIndex(j=>{
    const a=s.players[i],b=s.players[j];
    return !!a.out===!!b.out&&a.stats.score===b.stats.score&&a.money===b.money;
  });
  const podiumBox=add(dialog,"section","");podiumBox.className="steps";
  for(const i of ranks.slice(0,3)){
    const p=s.players[i],n=place(i),step=add(podiumBox,"div","");
    step.dataset.place=n;
    add(step,"small",n===1?"♛ JUARA":"#"+n);
    add(step,"strong",p.name);add(step,"span",rp(p.stats.score));
  }
  shareResults(dialog,s,me,me>=0?place(me):0);
  add(dialog,"h3","Prestasi tiap pemain");
  const rows=s.ranking.map(i=>s.players[i]);
  add(dialog,"p","Kekayaan bersih • "+mode(s.limit)+" · "+s.market.round+" ronde");
  rows.forEach((p,i)=>{
    const box=add(dialog,"article","");
    const a=p.stats;
    add(box,"h3","#"+place(ranks[i])+"  "+p.name+(p.out?" · Gugur":"")+" · "+rp(a.score));
    const tags=new Set([p.citizen?.title,p.badge122?.title,...medals[ranks[i]]]);
    for(const [k,name] of [["duels","Jawara duel"],["lands","Raja properti"],["trades","Ahli negosiasi"],["rent","Sultan sewa"],["saved","Lolos krisis"]]){
      if(a[k]>0 && rows.every(x=>(x.stats[k]||0)<=a[k]))tags.add(name);
    }
    for(const name of tags)if(name)add(box,"mark","✦ "+name);
    chart(box,a.path);
    if(p.revival)add(box,"p","Kembali ronde "+a.returned+" · "+paths123[p.revival.k][0]);
    if(p.citizen)add(box,"p",p.citizen.title+" · "+p.citizen.points+" poin hiburan");
    if(a.favorites)add(box,"p","Favorit warga · "+a.favorites+" suara");
    if(a.partyWins||a.fests)add(box,"p",(a.partyWins||0)+" kemenangan duel undangan · "+(a.fests||0)+" juara 17-an");
    add(box,"p",a.lands+" tanah · sewa "+rp(a.rent)+" · pajak "+rp(a.tax)+" · perawatan "+rp(a.upkeep));
    const best=Object.entries(a.byTile).sort((a,b)=>b[1]-a[1])[0];
    if(best)add(box,"p","Sewa terbanyak • "+T[best[0]].name+" · "+rp(best[1]));
    add(box,"p",a.duels+" kemenangan duel · "+a.trades+" transaksi · hasil investasi "+rp(a.profit));
  });
  for(const [title,key] of [["Raja Properti","lands"],["Sultan Pariwisata","tourism"],["Jawara Nusantara","duels"],["Ahli Negosiasi","trades"],["Investor Terbaik","profit"],["Comeback","rebound"]]){
    const value=p=>key==="rebound"?p.stats.score-p.stats.low:p.stats[key];
    const max=Math.max(...rows.map(value));
    if(max>0)add(dialog,"p",title+" • "+rows.filter(p=>value(p)===max).map(p=>p.name).join(", "));
  }
  if(s.trust){
    add(dialog,"h3","Rekam jejak · Trust Issues");
    s.players.forEach((p,i)=>add(dialog,"p",p.name+" · "+reputation(s.trust.rep[i])+" ("+s.trust.rep[i]+") • "+(p.stats.kept||0)+" janji ditepati · "+(p.stats.strikes||0)+" sabotase · "+(p.stats.hunts||0)+" buronan ditaklukkan"));
    for(const text of s.trust.betrayals)add(dialog,"p",text);
  }
  if(s.partyLog?.length){
    add(dialog,"h3","Sorotan Alun-Alun");
    for(const text of s.partyLog)add(dialog,"p",text);
  }
  for(const entry of s.market.history)add(dialog,"small",typeof entry==="string"?entry:"R"+entry.round+" · "+entry.text);
}
export function dashboard(s,me,T,send,latency){
  const phase=[s.tc,s.phase,s.ask?.n,s.duel?.n,s.election?.n].join("/");
  if(phase!==last)dialog.close();
  last=phase;
  $("actions").classList.toggle("lobby10",s.phase==="lobby");
  if(s.phase==="lobby")return;
  if(s.phase==="over"&&s.ranking){
    if(!ended){ended=true;podium(s,T,me)}
    add($("actions"),"button","Peringkat",()=>podium(s,T,me));return;
  }
  const bar=$("status");
  if(s.limit)add(bar,"span","/ "+s.limit);
  if(s.clock){
    clock=add(bar,"time","");clock.end=s.localTurn;clock.begin=s.localStart12;
    clock.title=(s.phase==="roll"?"Lempar otomatis":"Lewati tanpa lelang")+" saat habis";
  }
  $("net10").textContent=latency;
  const tools=document.querySelector("#hud .bar");
  if(!tools||me<0)return;
  const p=s.players[me],list=effects(s,me,T),role=job(s,me);
  const button=add(tools,"button","Efek · "+list.length,()=>{
    panel("Efek aktif");
    add(dialog,"p",list.length?"Sisa giliran meja berkurang setiap kali giliran berpindah.":"Belum ada efek pribadi.");
    list.forEach(v=>{
      const [tag,mark]=effectStyle(v),last=/ · (1 giliran meja|1 ronde|akhir ronde)$/.test(v);
      const line=add(dialog,"article",mark+" "+v+(last?" · Segera berakhir":""));
      line.dataset.kind=last?"ending":tag;
    });
    if(role){
      add(dialog,"h3",professions[role][0]);
      add(dialog,"p",professions[role][1]);
      const b=add(dialog,"button",skills[role],()=>{dialog.close();send({type:"ability"})});
      b.disabled=me!==s.turn||!s.clock||p.cool>round(s)||p.out||
        ([1,6].includes(role)&&p.builder)||(role===2&&(p.money<100||p.invest))||
        (role===3&&(!p.loan||p.loan.delayed))||(role===4&&p.guard)||(role===5&&p.coupon)||
        (role===8&&!T.some((_,i)=>s.owner[i]===me&&!s.pledge[i]&&s.promo[i]!==me));
      add(dialog,"small","Satu kali tiap lima ronde, saat giliran sendiri.");
    }
    add(dialog,"h3","Kondisi pasar");
    for(const x of [s.market?.local,s.market?.region,s.news])if(x)add(dialog,"p",[x.name,x.title,x.desc,x.rent?"Sewa "+x.rent+"%":"",x.build?"Bangun "+x.build+"%":""].filter(Boolean).join(" · "));
    const policy=policies[s.market?.policy];if(policy)add(dialog,"p",policy.join(" · "));
  });
  button.className="effects1251"+(list.length?" active10":"");
  if(list.length)button.title=list.join("\n");
}
