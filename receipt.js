import {rp} from "./money.js";
import {prices} from "./arena.js";

// Semua nilai memakai satuan ribuan yang sama dengan aturan host.
export function quote1251(s,i,a,e,T){
 const p=s?.players[i];
 if(p?.money==null)return null;
 const t=a.tile??p.pos,rows=[];
 let title="",delta=0,note="",cost=0,conditional=false,warning=false,required=0;
 const row=(key,value)=>rows.push([key,typeof value==="number"?rp(value):value]);
 if(a.type==="buy"||a.type==="build"){
   const buy=a.type==="buy",l=buy?0:(s.level[t]||0)+1;
   if(!T[t]||T[t].type!=="city"||(buy?s.owner[t]!=null:!e.allowed(s,t,i)))return null;
   title=(buy?"Beli ":"Bangun · ")+T[t].name;
   cost=buy?e.buy(s,T[t],i):e.cost(s,t);
   delta=-cost;
   if(buy){
     row("Harga dasar",T[t].price);
     const base=p.coupon?e.buy({...s,players:s.players.map((v,j)=>j===i?{...v,coupon:false}:v)},T[t],i):cost;
     if(base!==T[t].price)row("Setelah penyesuaian pasar",base);
     if(base!==cost)row("Potongan kupon",base-cost);
   }else row("Tingkat berikut",String(l)+" / 4");
   const next={...s,owner:{...s.owner,[t]:i},level:{...s.level,[t]:l}};
   const rent=e.rent(next,t,l),gain=rent-(buy?0:e.rent(s,t));
   row("Sewa setelah transaksi",rent);
   if(gain>0)row("Estimasi balik modal",Math.ceil(cost/gain)+" kunjungan");
   note="Estimasi memakai "+(buy?"sewa saat ini":"kenaikan sewa")+" sebelum biaya perawatan, duel, dan perubahan pasar.";
 }else if(a.type==="bank"){
   const name=T[t]?.name;
   switch(a.op){
    case "loan": title="Ambil pinjaman";delta=a.amount;row("Total pelunasan",e.due(s,i,delta));row("Jatuh tempo","2× melewati Mulai");warning=delta>=400;break;
    case "repay":if(!p.loan)return null;title="Lunasi pinjaman";delta=-p.loan.due;break;
    case "sell":if(!s.level[t]||s.owner[t]!==i)return null;title="Jual satu tingkat · "+name;delta=e.sale(s,t);row("Sewa setelah dijual",e.rent(s,t,s.level[t]-1));warning=true;break;
    case "pledge":title="Gadai · "+name;delta=e.advance(t,s);row("Biaya tebus",Math.round(delta*1.15));note="Sewa berhenti sampai lahan ditebus.";warning=true;break;
    case "redeem":if(!s.pledge[t])return null;title="Tebus · "+name;delta=-s.pledge[t];break;
    default:return null;
   }
 }else if(a.type==="deal"&&["send","accept"].includes(a.op)){
   const offer=a.op==="send",d=offer?a:s.deal;
   if(!d)return null;
   const give=offer?d.give:d.take,take=offer?d.take:d.give;
   title=offer?"Kirim penawaran":"Terima penawaran";conditional=true;
   for(const [v,label] of [[give,"Dilepas"],[take,"Diterima"]]){
     row(label,v.cash);
     if(v.tiles.length)row("Properti",v.tiles.map(t=>T[t].name).join(", "));
     if(v.card>=0)row("Kartu","1 kartu Siasat");
     if(v.clause)row("Perjanjian",v.clause===1?"Bebas sewa":"Bagi hasil");
   }
   if(d.fund)row("Setoran investasi",d.fund);
   required=give.cash+d.fund;delta=take.cash-required;
   const value=v=>v.cash+v.tiles.reduce((sum,k)=>sum+e.quote(s,k),0);
   warning=value(give)>1.5*value(take)&&value(give)>0;
   note=(warning?"Nilai kas dan tanah yang dilepas jauh lebih besar. ":"")+"Estimasi pasar tidak menilai bangunan, kartu atau perjanjian.";
 }else if(a.type==="duel"&&a.op==="challenge"&&a.mode===2&&s.duel){
   title="Duel ekstrem";delta=-prices(s.duel.rent,2)[2];conditional=true;warning=true;
   note="Simulasi jika kalah. Pemilik masih harus menyetujui tantangan.";
 }else return null;
 const after=p.money+delta,seed=p.stats?.seed||1500;
 const risk=after<=seed*.1?"Kritis":warning||after<=seed*.25?"Berisiko":"Aman";
 row("Saldo sekarang",p.money);
 row(delta<0?"Kas keluar":"Kas masuk",Math.abs(delta));
 row(conditional?"Saldo skenario":"Saldo setelah transaksi",after);
 return {title,rows,risk,note,after,warning,blocked:required>Math.max(0,p.money)||(after<0&&delta<0&&!conditional)};
}

export function receipt(read,send,eco,T){
 const box=document.getElementById("receipt1251");
 let pending=null;
 function tick(){
   if(!box.open||!pending)return;
   const {s}=read(),end=s.localEnd??s.localTurn;
   const remaining=Number.isFinite(end)?Math.ceil((end-performance.now())/1000):null;
   box.querySelector("time").textContent=remaining==null?"":Math.max(0,remaining)+" dtk";
   if(remaining!=null&&remaining<=0){pending=null;box.close()}
 }
 setInterval(tick,250);
 function signature(s,i,a){
   const q=quote1251(s,i,a,eco,T);
   return JSON.stringify([i,s.tc,s.phase,s.clock?.id,s.deal?.n,s.rescue?.n,s.duel?.n,s.auction?.n,s.party?.n,s.ask?.n,s.trust?.window?.id,s.election?.n,q]);
 }
 function valid(){
   if(!pending||!box.open)return false;
   const {s,i,offline}=read(),{a,id}=pending;
   if(offline||!s.players[i]||id!==signature(s,i,a)){
     box.close();pending=null;return false;
   }
   return true;
 }
 function review(a){
   const {s,i}=read(),q=quote1251(s,i,a,eco,T);
   if(!q)return false;
   if(box.open)return true;
   pending={a:structuredClone(a),id:signature(s,i,a)};
   box.querySelector("h2").textContent=q.title;
   const dl=box.querySelector("dl");dl.replaceChildren();
   for(const [k,v] of q.rows){
     const dt=document.createElement("dt"),dd=document.createElement("dd");
     dt.textContent=k;dd.textContent=v;dl.append(dt,dd);
   }
   const risk=box.querySelector("strong");risk.dataset.risk=q.risk;
   risk.textContent=q.blocked?"Saldo tidak cukup":"Risiko kas · "+q.risk;
   box.querySelector("p").textContent=q.note;
   const yes=box.querySelector(".main");yes.disabled=q.blocked;
   yes.textContent=q.warning?"Saya paham, lanjutkan":"Konfirmasi";
   yes.onclick=()=>{
     tick();if(!valid())return;
     const action=pending.a;pending=null;box.close();send(action);
   };
   box.showModal();tick();return true;
 }
 return {review,valid};
}
