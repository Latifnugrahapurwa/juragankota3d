import {round} from "./market.js";
import {rp} from "./money.js";

export const toggles121={alliances:"Aliansi",betray:"Pengkhianatan",sabotage:"Sabotase",anonymous:"Anonim",bounty:"Buronan"};
export const reputation=n=>["Red Flag Nasional","Pengusaha Meragukan","Warga Biasa","Rekan Terpercaya","Pengusaha Teladan"][Math.min(4,Math.floor(n/20))];
export const agreements=[
 ["Pakta Damai","Saling menahan serangan. +10 reputasi saat tuntas."],
 ["Bebas Sewa","Masing-masing bebas satu pembayaran sewa kepada pasangan."],
 ["Kongsi Bisnis","Mitra menerima 25% sewa bersih dari properti pengusul yang dipilih."],
 ["Perlindungan","Masing-masing otomatis menahan satu sabotase atas pasangannya."],
 ["Investasi Bersama","Patungan biaya satu tingkat bangunan milik pengusul. Mitra mendapat 50% sewa bersihnya."],
 ["Pinjaman Pribadi","Pengusul meminjamkan Rp100.000. Mitra mengembalikan Rp110.000 saat jatuh tempo. Kekurangan dicatat sebagai gagal bayar."]
];
export const attacks=[
 ["Tikus Kantor","Sewa bangunan −40% selama satu ronde."],
 ["Review Bintang Satu","Sewa −30% selama dua ronde."],
 ["Jalan Ditutup","Tanpa pendapatan sewa selama satu ronde."],
 ["Black Campaign","Reputasi −12."],
 ["Intel Dadakan","Intip satu kartu Siasat, atau kartu sabotase jika kosong."],
 ["Biaya Tak Terduga","Bayar hingga Rp60.000."],
 ["Jebakan Batman","Langkah dadu berikutnya separuh, berlaku dua ronde."],
 ["Lapor Satpol PP","Pembangunan tertunda dua ronde."],
 ["Putar Balik","Balik arah satu lemparan dalam dua ronde."],
 ["Tagihan Susulan","Bayar hingga Rp85.000 pada ronde setelah serangan."]
];
export const counters=[
 ["Punya Orang Dalam","Batalkan serangan."],["Bukti CCTV","Ungkap pelaku, efek tetap berlaku."],
 ["Senjata Makan Tuan","Pantulkan sekali. Serangan lahan dialihkan ke lahan pelaku yang memenuhi syarat."],
 ["Pengacara Keluarga","Kurangi kerugian atau gagalkan efek nonuang."],
 ["Asuransi Usaha","Blokir serangan properti."],["Klarifikasi Terbuka","Pulihkan 15 reputasi sesudah serangan."]
];
export const onLot=k=>[0,1,2,7].includes(k);
export function trustSettings(s,a){
 if(!s.flags121||Number.isInteger(a.profile)&&a.profile>=0&&a.profile<=10){
   const k=a.profile,full=[2,7,9].includes(k);
   s.flags121={alliances:full||[4,5,10].includes(k),betray:full,sabotage:full||k===3,anonymous:full,bounty:full||k===3||k===8};
 }
 const f=s.flags121;
 if(Object.hasOwn(toggles121,a.flag121)&&typeof a.on==="boolean"){
   f[a.flag121]=a.on;
   if(a.flag121==="anonymous"&&a.on)f.sabotage=true;
   if(a.flag121==="betray"&&a.on)f.alliances=true;
 }
 if(!f.sabotage)f.anonymous=false;
 if(!f.alliances)f.betray=false;
}
export function targets121(s,T,i,k){
 return T.flatMap((t,j)=>s.owner[j]===i&&!s.pledge[j]&&(k!==0||s.level[j])&&(k!==7||(s.level[j]||0)<4)?[j]:[]);
}
const pair=(x,i)=>x.a===i||x.b===i;
const other=(x,i)=>x.a===i?x.b:x.a;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const remove=(arr,k)=>arr.splice(arr.indexOf(k),1);
export function trustHost(s,T,e,chaos,social,broadcast,schedule,cardName){
 trustSettings(s,{});
 const P=i=>s.players[i],live=i=>Number.isInteger(i)&&P(i)&&!P(i).out,active=i=>live(i)&&!P(i).away;
 const t=()=>s.trust,f=()=>s.flags121,ally=i=>t()?.pacts.find(x=>pair(x,i));
 let seq=0,queue=[],offers=[],secrets=[],cases=[],windowHits=[],nextBounty=3;
 const log=(i,msg)=>{const a=secrets[i].notes;a.unshift(msg);if(a.length>8)a.pop()};
 const news=(i,msg)=>{social.publish("trust",i,msg);t().history.unshift(msg);if(t().history.length>20)t().history.pop()};
 function rep(i,v){
   if(t()&&live(i))t().rep[i]=Math.max(0,Math.min(100,t().rep[i]+v));
 }
 function refill(d){
   if(!f().sabotage)return;
   for(const [list,all,n] of [[d.cards,attacks,3],[d.defense,counters,2]]){
     if(list.length<n)list.push(pick(all.map((_,i)=>i).filter(i=>!list.includes(i))));
   }
 }
 function init(){
   if(!Object.values(f()).some(Boolean))return;
   s.trust={pacts:[],rep:s.players.map(()=>50),effects:[],history:[],betrayals:[]};
   secrets=s.players.map(()=>{
     const d={notes:[],cards:[],defense:[],auto:-1,last:{},hidden:0};
     for(let k=0;k<3;k++)refill(d);
     return d;
   });
 }
 function view(i){
   if(!t()||!live(i))return;
   const {cards,defense,notes,auto,shot,asked,swapped}=secrets[i];
   return {cards,defense,notes,auto,shot,asked,swapped,
     offer:offers.find(x=>pair(x,i)),unseen:cases.filter(x=>x.b===i&&!x.open).length,
     hits:windowHits.filter(x=>x.b===i).map(x=>({id:x.id,k:x.k,tile:x.tile,source:x.anon?null:x.a,answer:x.answer}))};
 }
 function close(x,why){
   const {a,b,k}=x;
   if(k===5){
     const paid=Math.max(0,Math.min(110,P(b).money));
     P(b).money-=paid;P(a).money+=paid;
     if(paid<110)why="default";
     rep(b,paid===110?6:-15);rep(a,3);
     news(b,P(b).name+" membayar "+rp(paid)+" kepada "+P(a).name+(paid<110?" • gagal bayar sisa pinjaman.":"."));
   }
   if(why==="done"){
     for(const i of [a,b]){
       if(k!==5)rep(i,k===0?10:6);
       P(i).stats.kept=(P(i).stats.kept||0)+1;
     }
     news(a,agreements[k][0]+" selesai • "+P(a).name+" & "+P(b).name);
   }
   t().pacts=t().pacts.filter(v=>v!==x);
 }
 function valid(x){
   const {a,b,k,tile}=x;
   if(!active(a)||!active(b)||a===b||ally(a)||ally(b)||!Number.isInteger(k)||!agreements[k])return false;
   if([2,4].includes(k)&&(!Number.isInteger(tile)||s.owner[tile]!==a||s.pledge[tile]))return false;
   if(k===4){
     if(!e.allowed(s,tile,a)||x.cost!==e.cost(s,tile))return false;
     return P(a).money>=Math.ceil(x.cost/2)&&P(b).money>=Math.floor(x.cost/2);
   }
   return k!==5||P(a).money>=100;
 }
 function accept(x){
   if(!valid(x))return;
   const {a,b,k,tile,cost}=x;
   if(k===4){
     P(a).money-=Math.ceil(cost/2);P(b).money-=Math.floor(cost/2);
     const l=s.level[tile]||0;(s.paid[tile]??=[])[l]=cost;s.level[tile]=l+1;
     P(a).helpBuild=false;P(a).builder=false;P(a).discount=0;P(a).stats.built=true;chaos.add(3,a);rep(b,3);
   }
   if(k===5){P(a).money-=100;P(b).money+=100;if(P(b).recoveryGoal)P(b).recoveryGoal.borrowed=true}
   (P(a).stats.partners??={})[b]=true;
   (P(b).stats.partners??={})[a]=true;
   t().pacts.push({...x,end:s.tc+2*s.players.length,used:[]});
   news(a,P(a).name+" & "+P(b).name+" • "+agreements[k][0]+" selama dua putaran.");
 }
 function betray(i,x){
   if(!x||!f().betray||x.k===5)return false;
   const j=other(x,i);
   close(x,"broken");rep(i,-20);chaos.add(15,i);
   P(j).ref=1;
   if(f().sabotage&&!secrets[j].defense.includes(2))secrets[j].defense.push(2);
   const line=P(i).name+" mengkhianati "+P(j).name+" • "+agreements[x.k][0];
   t().betrayals.push(line);news(i,line);
   P(i).stats.betrayals=(P(i).stats.betrayals||0)+1;
   return true;
 }
 function legacy(a,b){
   if(!t())return true;
   if(ally(a)&&pair(ally(a),b))return false;
   const d=secrets[a];if(d.target===b)rep(a,-4);d.target=b;return true;
 }
 function free(a,b){
   const x=ally(a);
   if(x?.k!==1||!pair(x,b)||x.used.includes(a))return false;
   x.used.push(a);return true;
 }
 function share(i,tile,v){
   const x=ally(i);
   if(x&&x.a===i&&x.tile===tile&&[2,4].includes(x.k)){
     const n=Math.floor(Math.min(v,Math.max(0,P(i).money))*(x.k===4?.5:.25));
     P(i).money-=n;P(x.b).money+=n;log(x.b,"Bagi hasil "+T[tile].name+" +"+rp(n));
   }
 }
 function reveal(x){
   if(x.open)return;
   x.open=true;news(x.a,"CCTV • "+P(x.a).name+" memakai "+attacks[x.k][0]+" terhadap "+P(x.b).name+".");
   secrets[x.a].hidden-=x.penalty;rep(x.a,-x.penalty);
 }
 function command(i,a){
   if(!t()||!active(i)||s.phase==="over")return;
   const d=secrets[i],w=t().window,r=round(s);
   if(w){
     const x=windowHits.find(h=>h.id===a.id&&h.b===i);
     if(a.op!=="reply"||!x||x.answer!=null||Date.now()<w.start||Date.now()>=w.until)return;
     if(a.k!==-1&&(!d.defense.includes(a.k)||a.k===4&&!onLot(x.k)||a.k===1&&!x.anon))return;
     if(a.k!==-1)remove(d.defense,a.k);
     x.answer=a.k;return;
   }
   if(!["act","roll"].includes(s.phase)||s.duel||s.ask||s.deal||s.auction||s.election||s.rescue||s.chaos?.until>Date.now())return;
   const x=offers.find(o=>o.id===a.id&&pair(o,i));
   if(a.op==="auto"&&Number.isInteger(a.k)&&a.k>=-1&&a.k<counters.length){d.auto=a.k;return}
   if(a.op==="investigate"&&d.defense.includes(1)){
     const h=cases.find(y=>y.b===i&&!y.open);
     if(h){remove(d.defense,1);reveal(h)}return;
   }
   if(x&&["accept","reject"].includes(a.op)){
     if(a.op==="accept"&&(i!==x.b||s.mod12?.freeze))return;
     offers=offers.filter(o=>o!==x);
     if(a.op==="accept"&&valid(x))accept(x);
     else for(const j of [x.a,x.b])log(j,"Tawaran dibatalkan atau syarat berubah.");
     return;
   }
   if(i!==s.turn)return;
   if(a.op==="shuffle"&&f().sabotage&&d.swapped!==r&&d.shot!==r){
     const old=d.cards;d.cards=[];d.swapped=r;
     for(let n=0;n<3;n++)d.cards.push(pick(attacks.map((_,k)=>k).filter(k=>!old.includes(k)&&!d.cards.includes(k))));
     return;
   }
   if(a.op==="break"&&ally(i)?.id===a.id){betray(i,ally(i));return}
   const b=a.b,k=a.k,tile=Number.isInteger(a.tile)?a.tile:null;
   if(!active(b)||b===i||!Number.isInteger(k))return;
   if(a.op==="offer"&&f().alliances&&!s.mod12?.freeze&&d.asked!==r&&!offers.some(o=>pair(o,i)||pair(o,b))){
     const offer={a:i,b,k,tile,id:++seq,expires:s.tc+s.players.length};
     if(k===4&&s.owner[tile]===i&&e.allowed(s,tile,i))offer.cost=e.cost(s,tile);
     if(valid(offer)){offers.push(offer);d.asked=r}
     return;
   }
   if(a.op!=="strike"||!f().sabotage||!d.cards.includes(k)||d.shot===r||s.limit&&r>=s.limit)return;
   if(onLot(k)&&!targets121(s,T,b,k).includes(tile))return;
   if(queue.filter(h=>h.b===b).length>=2){log(i,"Target sudah menghadapi dua serangan. Pilih pemain lain.");return}
   if(ally(i)&&pair(ally(i),b))return;
   const anon=!!(f().anonymous&&a.anon&&[0,1,2,3,4,6,7].includes(k));
   queue.push({a:i,b,k,tile:onLot(k)?tile:null,anon,id:++seq,when:r+1,penalty:d.last[b]===r-1?9:5});
   d.last[b]=r;d.shot=r;remove(d.cards,k);
   log(i,attacks[k][0]+" → "+P(b).name+" • diproses ronde "+(r+1));
 }
 function charge(i,amount){
   const n=Math.max(0,Math.min(amount,P(i).money-1,Math.floor(.1*e.wealth(s,i))));
   P(i).money-=n;log(i,"Biaya sabotase −"+rp(n));
 }
 function apply(x){
   if(!live(x.a)||!live(x.b))return;
   const d=secrets[x.b],k=x.k;
   if(ally(x.a)&&pair(ally(x.a),x.b)){log(x.a,"Aliansi baru membatalkan serangan.");return}
   let counter=x.answer;
   if(counter==null&&(x.anon||d.auto!==1)&&d.defense.includes(d.auto)&&(d.auto!==4||onLot(k))){
     counter=d.auto;remove(d.defense,counter);
   }
   if(x.anon){cases.unshift(x);secrets[x.a].hidden+=x.penalty}
   else rep(x.a,-x.penalty);
   P(x.a).stats.strikes=(P(x.a).stats.strikes||0)+1;chaos.add(8,x.a);
   if(counter===1&&x.anon)reveal(x);
   const origin=x.anon&&!x.open?"Anonim":P(x.a).name;
   const result=msg=>news(x.b,origin+" → "+P(x.b).name+" • "+attacks[k][0]+" • "+msg);
   if(counter===0||counter===4)return result("Diblokir");
   const shield=ally(x.b);
   if((counter==null||counter===-1)&&shield?.k===3&&!shield.used.includes(x.b)){
     shield.used.push(x.b);rep(other(shield,x.b),4);return result("Dilindungi mitra");
   }
   if(counter===3&&![5,9].includes(k))return result("Dibatalkan pengacara");
   const flip=counter===2,b=flip?x.a:x.b,a=flip?x.b:x.a;
   const tile=flip&&onLot(k)?targets121(s,T,b,k)[0]:x.tile;
   if(onLot(k)&&!targets121(s,T,b,k).includes(tile))return result("Lahan tidak memenuhi syarat");
   const r=round(s),fx=t().effects;
   if([0,1,2,6,8,9].includes(k))fx.push({k,b,tile,end:r+([1,6,8].includes(k)?2:1),amount:counter===3?42:85});
   if(k===3)rep(b,-12);
   if(k===4){
     const id=pick(P(b).hand||[]),fallback=pick(secrets[b].cards);
     log(a,"Intel • "+(id!=null?cardName(id):attacks[fallback]?.[0]||"Tidak ada kartu"));
   }
   if(k===5)charge(b,counter===3?30:60);
   if(k===7){
     s.noBuild[tile]=Math.max(s.noBuild[tile]||0,s.tc+2*s.players.length);
     fx.push({k,b,tile,end:r+2});
   }
   if(counter===5)rep(x.b,15);
   result((flip?"Dipantulkan • ":"")+(onLot(k)?T[tile].name+" • ":"")+attacks[k][1]+(counter===3?" Biaya separuh.":""));
 }
 function sync(){
   if(!t()||t().window||s.phase!=="roll"||s.election||s.ask||s.duel||s.rescue||s.auction||s.deal)return;
   windowHits=queue.filter(x=>x.when<=round(s)&&live(x.a)&&live(x.b));
   queue=queue.filter(x=>x.when>round(s));
   if(!windowHits.length)return;
   const start=Math.max(Date.now(),s.landing||0,s.chaos?.until||0)+(s.grace||0);
   const w=t().window={start,until:start+8000,id:++seq};
   function done(){
     if(t().window!==w||s.phase==="over")return;
     if(Date.now()<w.until)return schedule(done,w.until-Date.now());
     delete t().window;for(const h of windowHits)apply(h);
     windowHits=[];cases=cases.slice(0,64);broadcast();
   }
   schedule(done,w.until-Date.now());
 }
 function step(i){
   const out={};
   if(t())t().effects=t().effects.filter(x=>{
     if(x.b!==i||![6,8].includes(x.k))return true;
     out[x.k]=true;return false;
   });
   return out;
 }
 function tick(){
   if(!t())return;
   offers=offers.filter(x=>x.expires>s.tc);
   for(const x of [...t().pacts])if(x.end<=s.tc)close(x,"done");
 }
 function advance(){
   if(!t())return;
   const r=round(s);
   t().effects=t().effects.filter(x=>{
     if(x.end>r)return true;
     if(x.k===9&&live(x.b))charge(x.b,x.amount);
     return false;
   });
   secrets.forEach(refill);
   if(!f().bounty)return;
   const old=t().bounty;
   if(old&&old.end<=r){
     if(live(old.i)){P(old.i).money+=60;news(old.i,P(old.i).name+" bertahan sebagai buronan • +Rp60.000")}
     delete t().bounty;nextBounty=r+2;
   }
   if(r<nextBounty||t().bounty||s.limit&&r>=s.limit)return;
   const ids=s.players.map((_,i)=>i).filter(live).sort((a,b)=>e.wealth(s,b)-e.wealth(s,a));
   const total=ids.reduce((n,i)=>n+Math.max(0,e.wealth(s,i)),0);
   const target=ids.find(i=>{
     const sets=new Set(e.assets(s,i).map(j=>T[j].group));
     return total>0&&e.wealth(s,i)>total*Math.max(.35,1/ids.length+.08)||
       [...sets].filter(g=>T.every((v,j)=>v.group!==g||s.owner[j]===i)).length>=3||P(i).stats.streak>=5;
   });
   if(target!=null&&ids.length>1){
     t().bounty={i:target,end:r+2};news(target,"Buronan Nasional • kalahkan "+P(target).name+" dalam duel untuk Rp150.000.");
   }
 }
 function duel(w,l){
   if(t()?.bounty?.i!==l||!live(w)||w===l)return;
   P(w).money+=150;P(w).stats.hunts=(P(w).stats.hunts||0)+1;
   delete t().bounty;nextBounty=round(s)+2;news(w,P(w).name+" menaklukkan buronan • +Rp150.000");
 }
 function drop(i){
   if(!t())return;
   if(ally(i))close(ally(i),"exit");
   secrets[i].cards=[];secrets[i].defense=[];secrets[i].auto=-1;
   offers=offers.filter(x=>!pair(x,i));queue=queue.filter(x=>!pair(x,i));
   if(t().bounty?.i===i)delete t().bounty;
 }
 function finish(){
   if(!t())return;
   delete t().window;
   for(const x of [...t().pacts])close(x,"end");
   secrets.forEach((d,i)=>rep(i,-d.hidden));
 }
 return {init,view,command,sync,step,advance,tick,duel,free,share,legacy,rep,drop,finish};
}
