import {games} from "./arena.js";
import {play} from "./fair.js";
import {kinds122,teamGames,lots122,festivals} from "./party.js";
import {round} from "./market.js";
import {rp} from "./money.js";

const add=(root,tag,text,fn)=>{
 const n=document.createElement(tag);n.textContent=text;if(fn)n.onclick=fn;root.append(n);return n;
};
function select(root,name,items,value,change){
 const row=add(root,"label",name),n=add(row,"select","");
 for(const [v,label] of items)add(n,"option",label).value=v;
 n.value=value;n.onchange=()=>change(+n.value);
}
let last="",ticker,latest;
function lounge(box){
 const {s,i,T,e,now,send}=latest;
 const name=j=>s.players[j].name,r=round(s);
 const others=s.players.flatMap((p,j)=>i!==j&&!p.out&&!p.away?[j]:[]);
 let kind=0,game=5,opponent=others[0],partner,second,stake=50,plots=[];
 function render(){
   box.replaceChildren();
   add(box,"button","Tutup",()=>box.close()).className="exit122";
   add(box,"small","ALUN-ALUN NUSANTARA");
   add(box,"h2","Party Never Ends");
   if(s.fun.every){
     const next=r+s.fun.every-r%s.fun.every;
     add(box,"p",s.limit&&next>s.limit?"Pesta terakhir sudah lewat.":"Pesta berikutnya • ronde "+next);
   }
   if(s.arisan)add(box,"p","Arisan "+rp(s.arisan.amount)+" • "+s.arisan.order.map(name).join(" → "));
   for(const p of s.players)if(p.badge122?.end>r)add(box,"p","✦ "+p.name+" · "+p.badge122.title);
   if(s.fun.duels&&i>=0&&others.length&&s.turn===i&&s.phase==="roll"&&s.invited122!==r){
     const a=add(box,"article","");
     add(a,"h3","Tantang teman");
     const revenge=s.revenge122?.[i];
     const opts=kinds122.flatMap((n,k)=>k===2&&!s.fun.property||k===3&&!others.includes(revenge)||k===5&&others.length<3?[]:[[k,n]]);
     select(a,"Duel",opts,kind,v=>{kind=v;plots=[];render()});
     if(kind===3)opponent=revenge;
     const choices=x=>x.map(j=>[j,name(j)]);
     select(a,"Lawan",choices(kind===3?[revenge]:others),opponent,v=>{opponent=v;plots=[];render()});
     const seats=[i,opponent];
     if(kind===5){
       const rest=others.filter(j=>j!==opponent);
       if(!rest.includes(partner))partner=rest[0];
       const rest2=rest.filter(j=>j!==partner);
       if(!rest2.includes(second))second=rest2[0];
       select(a,"Rekanmu",choices(rest),partner,v=>{partner=v;render()});
       select(a,"Rekan lawan",choices(rest2),second,v=>{second=v;render()});
       seats.push(partner,second);
     }
     const available=kind===5?teamGames:games.map((_,j)=>j);
     if(!available.includes(game))game=available[0];
     select(a,"Permainan",available.map(j=>[j,games[j][0]]),game,v=>{game=v;render()});
     let valid=true;
     if(kind===1){
       select(a,"Taruhan",[25,50,100].map(v=>[v,rp(v)]),stake,v=>{stake=v;render()});
       if(s.players[i].money<stake)valid=false;
     }
     if(kind===2){
       seats.forEach((j,k)=>{
         const list=lots122(s,e,j);
         if(!list.length){valid=false;return}
         if(!list.includes(plots[k]))plots[k]=list[0];
         select(a,name(j),list.map(t=>[t,T[t].name+" · "+rp(e.quote(s,t))]),plots[k],v=>{plots[k]=v;render()});
       });
       if(!valid)add(a,"p","Kedua pihak perlu minimal dua properti dan satu lahan kosong bebas gadai atau komitmen.");
     }
     add(a,"p",terms({kind,seats,plots,stake},T,name));
     const b=add(a,"button","Kirim undangan",()=>{
       if(now()<Math.max(s.clock?.start||0,s.chaos?.until||0))return;
       send({type:"party122",op:"invite",seats,kind,plots,game,stake});box.close();
     });
     b.disabled=!valid;b.className="go122";
     const wait=Math.max(s.clock?.start||0,s.chaos?.until||0)-now();
     if(wait>0){b.disabled=true;setTimeout(()=>{b.disabled=!valid},wait+50)}
     add(a,"small","Satu undangan untuk seluruh meja per ronde. Semua peserta harus setuju.");
   }else if(s.fun.duels)add(box,"p",s.invited122===r?"Jatah undangan ronde ini sudah terpakai.":"Kirim undangan saat giliranmu sebelum lempar dadu.");
   add(box,"small","Duel Sewa muncul di lahan lawan. Balas Dendam tersedia setelah kalah duel. Tim memerlukan empat pemain.");
   if(s.fun.every)add(box,"p",festivals.join("  ·  "));
   for(const text of s.partyLog||[])add(box,"p",text);
 }
 render();if(!box.open)box.showModal();
}
function terms(d,T,name){
 switch(d.kind){
  case 0:return "Tanpa taruhan atau hadiah uang.";
  case 1:return "Pihak yang kalah membayar "+rp(d.stake)+" kepada pemenang.";
  case 2:return "Pemenang mengambil lahan lawan. "+d.seats.map((j,k)=>name(j)+" • "+(T[d.plots[k]]?.name||"—")).join(" / ");
  case 3:return "Tantang kembali lawan terakhir yang mengalahkanmu. Hadiah bank Rp75.000.";
  case 4:return "Bank memberi pemenang hadiah acak Rp25.000–Rp100.000.";
  case 5:return "Skor anggota dijumlahkan. Bakiak memberi bonus untuk langkah serempak. Hadiah bank Rp40.000 per pemenang.";
 }
}
export function showParty(s,i,send,T,e,now,sound){
 const box=document.getElementById("party122"),d=s.party,bar=document.getElementById("status");
 latest={s,i,send,T,e,now};
 const busy=s.duel||s.ask||s.deal||s.auction||s.rescue||s.election||s.trust?.window;
 if(!s.market||s.phase==="over"||busy||!s.fun){box.close();clearInterval(ticker);last="";return}
 const name=j=>s.players[j].name;
 if(!d){
   if(last||box.dataset.turn!==String(s.tc)+s.phase)box.close();
   box.dataset.turn=String(s.tc)+s.phase;last="";clearInterval(ticker);
   if(s.fun.every||s.fun.duels)add(bar,"button","Pesta",()=>lounge(box)).className="partyBtn";
   return;
 }
 const index=d.seats.indexOf(i),locked=d.sent.includes(i);
 const id=[d.n,i,locked,d.phase==="invite"&&d.ready.includes(i)].join("/");
 add(bar,"button","Pesta • "+d.sent.length+"/"+d.seats.length,()=>{if(!box.open)box.showModal()}).className="partyBtn";
 if(last===id){
   const progress=box.querySelector(".progress122");
   if(progress)progress.textContent=status(d);
   return;
 }
 clearInterval(ticker);last=id;
 box.close();box.replaceChildren();box.scrollTop=0;
 const head=add(box,"header","");add(head,"small","ALUN-ALUN   /   "+(d.event==null?"DUEL V3":"PESTA RAKYAT"));
 const clock=add(head,"time","");
 add(box,"h2",d.title);
 const root=add(box,"section","");
 const act=(op,v)=>send({type:"party122",n:d.n,op,v});
 const submit=v=>act("submit",v);
 let started=false;
 function status(d){return d.phase==="invite"?d.ready.length+" / "+d.seats.length+" siap":d.sent.length+" / "+d.seats.length+" sudah menjawab"}
 function render(){
   root.replaceChildren();
   if(d.phase==="result"){
     add(root,"h3",d.line);for(const line of d.details)add(root,"p",line);
     add(root,"button","Lihat papan",()=>box.close());return;
   }
   if(d.kind!=null){
     const [a,b,c,h]=d.seats;
     add(root,"h3",d.kind===5?name(a)+" & "+name(c)+" vs "+name(b)+" & "+name(h):name(a)+" vs "+name(b));
   }
   add(root,"small",status(d)).className="progress122";
   if(d.game!=null){add(root,"h3",games[d.game][0]);add(root,"p",games[d.game][1])}
   if(d.phase==="invite"){
     add(root,"p",terms(d,T,name));
     if(d.kind===2)add(root,"p",d.plots.map(t=>T[t].name+" · "+rp(e.quote(s,t))).join(" / "));
     add(root,"small","Seri atau duel tidak lengkap • aset tetap pada pemilik.");
     if(index>=0){
       if(!d.ready.includes(i))add(root,"button","Setuju & main",()=>act("accept")).className="go122";
       add(root,"button",index===0?"Batalkan":"Tolak",()=>act("decline"));
     }
     return;
   }
   if(index<0||locked){
     add(root,"p",locked?"Jawaban terkunci. Menunggu pemain lain.":"Kamu sedang menonton.");
     add(root,"button","Lihat papan",()=>box.close());return;
   }
   if(d.guests?.includes(i))add(root,"small","Warga Kota • partisipasi sosial tanpa hadiah uang");
   if(d.phase==="play")return play(root,d.game,d.q,index,submit);
   if(d.event<=1){
     add(root,"p",d.prompt||"Pilih Wali Kota Sehari. Pemenang menerima Rp60.000.");
     add(root,"small","Suara dirahasiakan dari pemain lain. Seri diundi.");
     const list=add(root,"div","");list.className="fairGrid";
     for(const j of d.seats)if(i!==j&&!s.players[j].out)add(list,"button",name(j),()=>submit(j));
     add(root,"button","Abstain",()=>submit(-1));
   }else if(d.event===2){
     add(root,"p","Isi kotak Rp20.000–Rp200.000. Penawaran tertinggi dibayar dan pemenang menerima isi kotak. Seri diundi.");
     const max=Math.min(s.players[i].money,150);
     const slider=add(root,"input","");slider.type="range";slider.min=0;slider.max=max;slider.value=Math.min(40,max);
     slider.setAttribute("aria-label","Penawaran rahasia");
     const b=add(root,"button","",()=>submit(+slider.value));
     slider.oninput=()=>b.textContent=+slider.value?"Tawar "+rp(+slider.value):"Lewati";slider.oninput();
     add(root,"button","Lewati",()=>submit(0));
   }else{
     add(root,"p","Setor Rp25.000 × jumlah peserta di muka, maksimal "+rp(d.cost)+". Setiap ronde satu peserta mendapat giliran menerima seluruh setorannya. Urutan diundi, sisa dana dihitung sebagai aset. Saat cair, kamu juga mendapat kupon sewa hingga Rp60.000. Kupon tidak menumpuk.");
     add(root,"button","Ikut arisan",()=>submit(1)).disabled=s.players[i].money<d.cost;
     add(root,"button","Lewati",()=>submit(0));
   }
 }
 function tick(){
   if(last!==id)return;
   const wait=d.start-now();
   if(wait>3200||now()<(s.chaos?.until||0))return;
   if(!box.open&&!started)box.showModal();
   if(wait>0){
     clock.textContent="Bersiap";
     root.textContent=(d.game!=null?games[d.game][0]+" · ":"")+Math.ceil(wait/1000);
   }else{
     clock.textContent=Math.max(0,Math.ceil((d.until-now()-550)/1000))+" dtk";
     if(!started){started=true;render();sound(d.phase==="result"?"coin":"pop")}
   }
 }
 ticker=setInterval(tick,100);tick();
}
