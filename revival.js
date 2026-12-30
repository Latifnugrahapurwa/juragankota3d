import {round} from "./market.js";
import {puzzle,score,hands} from "./arena.js";
import {rp} from "./money.js";

export const paths123=[
 ["Mulai dari Nol",500,"Bebas kewajiban baru dan langsung mendapat satu Satpam."],
 ["Investor Misterius",800,"Setor 40% sewa bersih dan gaji sampai Rp350.000. Sisa kewajiban mengurangi kekayaan bersih."],
 ["Bantuan Pemerintah",650,"Pembangunan dilarang selama dua putaran meja."],
 ["Pengusaha Warung",350,"Terima Rp100.000 setiap putaran meja selama empat putaran."]
];
export function setup123(s,a){
 if(!s.policy123||Number.isInteger(a.profile)&&a.profile>=0&&a.profile<=10){
   const k=a.profile||0;
   s.policy123={revive:[2,4,5,7,9,10].includes(k),aid:![0,3,8].includes(k),citizens:true,cut:3};
 }
 const x=s.policy123;
 if(["revive","aid","citizens"].includes(a.flag123)&&typeof a.on==="boolean")x[a.flag123]=a.on;
 if([2,3,4,5].includes(a.cut123))x.cut=a.cut123;
}
export const threshold123=p=>Math.floor((p.stats?.seed||p.stats?.path?.[0]||1500)*.25);
export function crisis123(s,i,e){
 const p=s.players[i];
 return !!(s.policy123?.aid&&p&&!p.out&&!p.revival&&!p.stats?.aidUsed&&
 (p.money<0||e.wealth(s,i)<=threshold123(p)));
}
export function eligible123(s,i){
 const p=s.players[i];
 return !!(s.policy123?.revive&&p&&!p.out&&!p.revival&&p.money<0&&s.rescue?.who===i&&
 (!s.limit||s.limit-round(s)>=s.policy123.cut));
}
export function revivalHost(s,e,social){
 setup123(s,{});
 const P=i=>s.players[i],N=()=>s.players.length;
 function aid(i,op,arg){
   const p=P(i);
   if(!crisis123(s,i,e))return false;
   const a=p.stats;
   let note;
   switch(op){
    case "extend":{
      if(!p.loan||p.loan.extended)return false;
      // Free up cash now, but book the bridge principal as debt.
      p.loan.lap++;p.loan.due+=100;p.loan.extended=true;p.money+=100;
      note="Restrukturisasi • +Rp100.000 kas dan utang. Jatuh tempo mundur satu lintasan.";break;
    }
    case "mission":
      p.money+=80;p.recoveryGoal={end:s.tc+2*N(),loans:a.loans||0};
      note="Misi bertahan • +Rp80.000. Jaga kas nonnegatif dua putaran tanpa kredit baru untuk +Rp120.000.";break;
    case "discount":
      p.helpBuild=true;note="Voucher pembangunan • diskon 50% satu kali.";break;
    case "shield":
      p.shield123=s.tc+2*N();note="Perisai aktif dua putaran • potong satu tagihan sewa hingga Rp150.000.";break;
    case "suit":{
      if(!Number.isInteger(arg)||arg<0||arg>2)return false;
      const bot=Math.floor(Math.random()*3),v=[80,0,200][(arg-bot+3)%3];
      p.money+=v;note="Suit penyelamatan • "+hands[arg]+" vs "+hands[bot]+" • +"+rp(v);break;
    }
    default:return false;
   }
   a.aidUsed=op;a.aidNote=note;s.log=p.name+" • "+note;return true;
 }
 function restart(i,k){
   const p=P(i),[name,money]=paths123[k];
   const keep=new Set(["name","pid","away","job","color","shape","stats","history","offerId","cool","extreme","changed12","laps","wins","cards","last","look"]);
   for(const key of Object.keys(p))if(!keep.has(key))delete p[key];
   Object.assign(p,{out:false,pos:0,jail:0,hand:[],money,revival:{k,at:s.tc}});
   p.stats.streak=0;p.stats.returned=round(s);p.stats.aidUsed="restart";delete p.stats.aidNote;
   if(k===0)p.guard=1;
   if(k===1)p.investorDue=350;
   if(k===2)p.frozenBuild=s.tc+2*N();
   if(k===3)p.warung={left:4,next:s.tc+N()};
   s.log=p.name+" kembali lewat "+name+" • "+rp(money);
   social.publish("save",i,s.log,"BABAK KEDUA");
 }
 function income(i,n){
   const p=P(i);
   if(!p?.investorDue||n<=0)return;
   const v=Math.min(p.investorDue,Math.floor(n*.4),Math.max(0,p.money));
   p.money-=v;p.investorDue-=v;
   if(v)p.stats.investorPaid=(p.stats.investorPaid||0)+v;
 }
 function tick(){
   s.players.forEach((p,i)=>{
     if(p.out)return;
     if(p.shield123<=s.tc)delete p.shield123;
     if(p.frozenBuild<=s.tc)delete p.frozenBuild;
     if(p.warung&&s.tc>=p.warung.next){
       p.money+=100;p.warung.next+=N();if(!--p.warung.left)delete p.warung;
       social.publish("save",i,p.name+" menerima laba warung Rp100.000.");
     }
     const g=p.recoveryGoal;
     if(g&&(g.borrowed||p.money<0||(p.stats.loans||0)>g.loans||s.tc>=g.end)){
       const ok=!g.borrowed&&p.money>=0&&(p.stats.loans||0)===g.loans&&s.tc>=g.end;
       if(ok)p.money+=120;
       p.stats.aidNote=ok?"Misi bertahan selesai • +Rp120.000.":"Misi bertahan gagal.";
       social.publish("save",i,p.name+" • "+p.stats.aidNote);delete p.recoveryGoal;
     }
   });
 }
 function eliminate(i){
   const p=P(i);delete p.warung;delete p.recoveryGoal;
   if(s.policy123.citizens)p.citizen={since:s.tc,points:0,plays:0};
 }
 // Citizen-only choices are kept out of other seats' snapshots until results.
 const ballot=new Map();
 function citizen(i,a){
   const p=P(i),c=p?.citizen;
   if(!c||!p.out||p.away||!s.policy123.citizens||s.phase==="over")return;
   const record=ballot.get(i)||{};
   if(["guess","favorite"].includes(a.op)){
     if(!Number.isInteger(a.target)||!P(a.target)||P(a.target).out||record[a.op]!=null)return;
     if(a.op==="guess"&&s.tc>=c.since+2*N())return;
     record[a.op]=a.target;
   }else if(a.op==="play"&&c.played!==round(s)){
     c.played=round(s);record.game={id:++s.n,g:[5,8,9,10,11,12,13][Math.floor(Math.random()*7)],q:puzzle()};
   }else if(a.op==="score"&&record.game&&a.id===record.game.id){
     const {g,q}=record.game,v=score(g,q,a.input,0);if(!v)return;
     const n=Math.round(100*v[0]/(g===9?18:g===12?100:g===13?150:300));
     c.points+=n;c.plays++;record.latest=n;delete record.game;
   }else return;
   ballot.set(i,record);
 }
 function finish(){
   const best=P(s.ranking[0]);
   for(const [i,a] of ballot){
     const c=P(i).citizen;if(!c)continue;
     const x=P(a.guess);
     if(x&&!x.out&&x.stats.score===best.stats.score&&x.money===best.money)c.correct=true;
     if(a.favorite!=null)P(a.favorite).stats.favorites=(P(a.favorite).stats.favorites||0)+1;
   }
   for(const p of s.players)if(p.citizen){
     const c=p.citizen;c.title=c.correct?"Peramal Nusantara":c.points>=150?"Jawara Kampung":c.plays?"Bintang Alun-Alun":"Warga Kehormatan";
   }
 }
 return {aid,restart,income,tick,eliminate,citizen,finish,view:i=>ballot.get(i)};
}
