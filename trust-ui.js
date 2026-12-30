import {agreements,attacks,counters,onLot,reputation,targets121} from "./trust.js";
import {rp} from "./money.js";
import {round} from "./market.js";

function add(root,tag,text,fn){
 const el=document.createElement(tag);el.textContent=text;
 if(fn)el.onclick=fn;root.append(el);return el;
}
function select(root,title,items,value,change){
 const label=add(root,"label",title),el=add(label,"select","");
 for(const [i,name] of items)add(el,"option",name).value=i;
 el.value=String(value);el.onchange=()=>change(+el.value);
 return el;
}
const $=id=>document.getElementById(id);
let tab=0,target=-1,kind=0,card=-1,tile=-1,anon=false,lastPhase,lastNotice,lastWindow,timer;
const names=["Kota","Aliansi","Sabotase","Bertahan"];
export function showTrust(s,i,send,T,e,now,sound){
 const dlg=$("trust121"),t=s.trust,m=s.trustMine,f=s.flags121;
 clearInterval(timer);
 if(!t||s.phase==="over"){dlg.close();return}
 const w=t.window,r=round(s),name=j=>s.players[j].name;
 const locked=s.party||s.ask||s.duel||s.auction||s.rescue||s.election||s.deal;
 const key=[s.tc,s.phase,!!locked,w?.id].join(":");
 if(lastPhase!==key||locked)dlg.close();
 lastPhase=key;
 const offer=m?.offer,incoming=offer?.b===i,partner=t.pacts.find(x=>[x.a,x.b].includes(i));
 const opponents=s.players.flatMap((p,j)=>i===j||p.away||p.out?[]:[[j,p.name]]);
 if(!opponents.some(([j])=>j===target))target=opponents[0]?.[0]??-1;
 const ready=s.turn===i&&m&&target>=0&&!locked&&!w;
 const act=(op,args={})=>send({type:"trust121",op,...args});
 const btn=add($("status"),"button",w?"Respons":incoming?"Tawaran!":t.bounty?"Relasi • 🎯":"Relasi",()=>{
   tab=incoming?1:0;render();
 });
 btn.className="trustButton";btn.disabled=!!locked;
 if(incoming&&lastNotice!==offer.id){lastNotice=offer.id;sound("pop")}
 const item=(title,body)=>{
   const a=add(dlg,"article","");add(a,"b",title);if(body)add(a,"p",body);return a;
 };
 function contract(x){
   const a=item(agreements[x.k][0]+" · "+name(x.a)+" & "+name(x.b),agreements[x.k][1]);
   if([2,4].includes(x.k))add(a,"p",T[x.tile].name+(x.k===4?" · "+name(x.a)+" "+rp(Math.ceil(x.cost/2))+" + "+name(x.b)+" "+rp(Math.floor(x.cost/2)):""));
   add(a,"small",x.end?"Sisa "+(x.end-s.tc)+" giliran meja":"Durasi 2 putaran · tawaran habis dalam "+(x.expires-s.tc)+" giliran meja");
   return a;
 }
 function recipient(){
   select(dlg,"Pemain",opponents,target,v=>{target=v;tile=-1;render()});
 }
 function land(list){
   if(!list.includes(tile))tile=list[0]??-1;
   if(tile<0){add(dlg,"p","Tidak ada lahan yang memenuhi syarat.");return false}
   select(dlg,"Provinsi",list.map(j=>[j,T[j].name]),tile,v=>{tile=v;render()});return true;
 }
 function overview(){
   if(t.bounty){
     const b=t.bounty;
     item("Buronan Nasional · "+name(b.i),"Kalahkan dalam duel untuk Rp150.000. Bertahan sampai akhir ronde "+(b.end-1)+" memberi buronan Rp60.000.");
   }
   add(dlg,"h3","Reputasi");
   s.players.forEach((p,j)=>{
     const row=add(dlg,"div","");row.className="rep121";
     add(row,"span",p.name+(j===i?" (kamu)":"")+(p.out?" · gugur":""));
     const bar=add(row,"meter","");bar.max=100;bar.value=t.rep[j];
     add(row,"small",t.rep[j]+" · "+reputation(t.rep[j]));
   });
   add(dlg,"p","Bunga bank turun 2 poin pada reputasi 80 ke atas dan naik 2 poin di bawah 20.");
   for(const x of t.pacts)contract(x);
   for(const x of t.effects)item(name(x.b)+" · "+attacks[x.k][0],(x.tile==null?"":T[x.tile].name+" · ")+attacks[x.k][1]+" Sisa "+(x.end-r)+" ronde.");
   if(m?.notes.length){
     add(dlg,"h3","Catatan pribadi");
     for(const msg of m.notes)add(dlg,"p",msg);
   }
   add(dlg,"h3","Riwayat");
   if(!t.history.length)add(dlg,"p","Belum ada peristiwa.");
   for(const msg of t.history)add(dlg,"p",msg);
 }
 function allies(){
   add(dlg,"p","Satu aliansi aktif per pemain. Serangan antarmitra diblokir. Perjanjian berakhir setelah dua putaran meja.");
   if(partner){
     const x=contract(partner);
     if(f.betray&&partner.k!==5){
       add(x,"p","Mengkhianati mitra mengurangi 20 reputasi, menambah 15 poin dasar Chaos jika aktif, dan memberi mitra kartu pantul.");
       if(ready)add(x,"button","Khianati mitra",()=>{
         if(confirm("Putuskan aliansi dan terima konsekuensinya?"))act("break",{id:partner.id});
       }).className="risk121";
     }
     return;
   }
   if(offer){
     const x=contract(offer);
     if(incoming&&!s.mod12?.freeze)add(x,"button","Setuju",()=>act("accept",{id:offer.id}));
     add(x,"button",incoming?"Tolak":"Batalkan",()=>act("reject",{id:offer.id}));
     return;
   }
   if(s.mod12?.freeze)return add(dlg,"p","Tawaran dibekukan sampai ronde depan.");
   if(!ready||m.asked===r)return add(dlg,"p","Kirim satu tawaran saat giliranmu tiap ronde.");
   recipient();
   if(t.pacts.some(x=>[x.a,x.b].includes(target)))return add(dlg,"p","Pemain ini sudah memiliki mitra.");
   select(dlg,"Kesepakatan",agreements.map(([title],j)=>[j,title]),kind,v=>{kind=v;tile=-1;render()});
   item(...agreements[kind]);
   const lot=[2,4].includes(kind);
   if(lot&&!land(e.assets(s,i).filter(j=>!s.pledge[j]&&(kind!==4||e.allowed(s,j,i)))))return;
   if(kind===4){
     const cost=e.cost(s,tile);
     add(dlg,"p","Kamu "+rp(Math.ceil(cost/2))+" · mitra "+rp(Math.floor(cost/2))+". Kepemilikan tetap padamu.");
     if(s.players[i].money<Math.ceil(cost/2))return add(dlg,"p","Kas tidak cukup.");
   }
   if(kind===5&&s.players[i].money<100)return add(dlg,"p","Kas tidak cukup.");
   add(dlg,"button","Kirim tawaran",()=>act("offer",{b:target,k:kind,tile:lot?tile:null}));
 }
 function strike(){
   add(dlg,"p","Serangan diproses pada awal ronde berikutnya. Reputasi −5 atau −9 jika menyerang target yang sama dua ronde berurutan.");
   if(m.notes.length)add(dlg,"small",m.notes[0]);
   if(ready&&m.swapped!==r&&m.shot!==r&&(!s.limit||r<s.limit)){
     add(dlg,"button","Tukar tiga kartu · 1× per ronde",()=>act("shuffle"));
   }
   if(!ready||m.shot===r||s.limit&&r>=s.limit){
     add(dlg,"p",m.shot===r?"Serangan sudah dikirim.":s.limit&&r>=s.limit?"Babak terakhir.":"Kirim saat giliranmu.");
     for(const k of m.cards)item(...attacks[k]);return;
   }
   recipient();
   if(partner&&[partner.a,partner.b].includes(target))return add(dlg,"p","Mitra terlindungi oleh aliansi.");
   if(!m.cards.includes(card))card=m.cards[0];
   select(dlg,"Kartu",m.cards.map(k=>[k,attacks[k][0]]),card,v=>{card=v;tile=-1;render()});
   item(...attacks[card]);
   if(onLot(card)&&!land(targets121(s,T,target,card)))return;
   const canHide=f.anonymous&&[0,1,2,3,4,6,7].includes(card);
   if(canHide){
     select(dlg,"Identitas",[[0,"Terbuka"],[1,"Anonim"]],+anon,v=>{anon=!!v;render()});
     if(anon)add(dlg,"p","CCTV dapat membuka identitas. Penalti reputasi ditunda sampai terungkap atau laga berakhir.");
   }
   add(dlg,"button","Kirim sabotase",()=>act("strike",{k:card,b:target,tile,anon:canHide&&anon})).className="risk121";
 }
 function defend(){
   add(dlg,"p","Jika waktu habis, gunakan kartu pilihan secara otomatis bila tersedia dan sesuai. Setiap kartu hanya dapat dipakai sekali.");
   select(dlg,"Respons otomatis",[[-1,"Tanpa kartu"],...counters.map(([n],k)=>[k,n])],m.auto,k=>act("auto",{k}));
   for(const k of m.defense)item(...counters[k]);
   if(m.unseen){
     add(dlg,"p",m.unseen+" kasus anonim belum terungkap.");
     if(m.defense.includes(1))add(dlg,"button","Gunakan CCTV untuk kasus terbaru",()=>act("investigate"));
   }
 }
 function response(){
   const time=add(dlg,"h2","Menunggu serangan…");
   const list=add(dlg,"div","");
   const update=()=>{
     const left=Math.max(0,Math.ceil((w.until-now())/1000));
     if(now()<w.start)return;
     time.textContent="Respons sabotase • "+left+" dtk";
     if(list.children.length)return;
     if(!m?.hits.length)add(list,"p","Pemain lain sedang memilih respons. Waktu giliran dijeda.");
     for(const x of m?.hits||[]){
       const row=add(list,"article","");
       add(row,"b",attacks[x.k][0]+" · "+(x.source==null?"Anonim":name(x.source)));
       add(row,"p",(x.tile!=null?T[x.tile].name+" · ":"")+attacks[x.k][1]);
       if(x.answer!=null){add(row,"p",counters[x.answer]?.[0]||"Tanpa kartu");continue}
       for(const k of m.defense){
         if(k===4&&!onLot(x.k)||k===1&&x.source!=null)continue;
         add(row,"button",counters[k].join(" · "),()=>act("reply",{id:x.id,k}));
       }
       add(row,"button","Tanpa kartu",()=>act("reply",{id:x.id,k:-1}));
       add(row,"p","Otomatis • "+(counters[m.auto]?.[0]||"tanpa kartu"));
     }
   };
   clearInterval(timer);update();timer=setInterval(update,150);
 }
 function render(){
   const scroll=dlg.open?dlg.scrollTop:0;
   dlg.replaceChildren();
   add(dlg,"button","Tutup",()=>dlg.close()).className="exit121";
   add(dlg,"small","JURAGAN KOTA   /   TRUST ISSUES");
   if(w)response();
   else{
     const nav=add(dlg,"nav","");
     const tabs=[0];
     if(m&&f.alliances)tabs.push(1);
     if(m&&f.sabotage)tabs.push(2,3);
     if(!tabs.includes(tab))tab=0;
     for(const k of tabs)add(nav,"button",names[k],()=>{tab=k;render();dlg.scrollTop=0}).className=tab===k?"chosen121":"";
     [overview,allies,strike,defend][tab]();
   }
   if(!dlg.open)dlg.showModal();
   dlg.scrollTop=scroll;
 }
 if(w&&(lastWindow!==w.id||now()<w.start)){
   lastWindow=w.id;
   const open=()=>{
     if(now()<w.start)return;
     clearInterval(timer);
     if(now()>=w.until)return;
     sound("pop");render();
   };
   timer=setInterval(open,100);open();
 }else if(dlg.open&&!locked)render();
}
