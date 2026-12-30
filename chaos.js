import {round} from "./market.js";
import {rp} from "./money.js";
// Profil menentukan aturan awal. Pilihan bahasa tetap independen.
export const profiles=[
 "Classic","Express","Chaos","Hardcore","Custom","Nongkrong Santai","Mabar Sebelum Tidur","Pertemanan Diuji","Kapitalisme Brutal","Indonesia Tidak Baik-Baik Saja","Family Friendly"
];
// ronde, modal, sewa, pajak, detik, laju, misi (0 mati, 1 klasik, 2 pilih)
const defaults=[
 [20,100,100,100,0,0,1],[10,125,150,100,20,0,2],[20,100,100,100,30,100,2],
 [30,75,125,150,45,0,2],[20,100,100,100,30,100,2],[15,150,75,50,60,50,2],
 [10,125,125,100,15,100,2],[20,100,125,100,30,150,2],[30,75,150,150,30,0,0],
 [20,100,125,100,30,250,2],[15,125,75,50,60,50,2]
];
export const options={
 capital:["Modal",[50,75,100,125,150,175,200]],rent:["Sewa",[50,75,100,125,150,175,200]],
 tax:["Pajak",[50,100,150],["Rendah","Normal","Tinggi"]],
 seconds:["Waktu per fase",[0,15,20,30,45,60,90,120],["Klasik","15 dtk","20 dtk","30 dtk","45 dtk","60 dtk","90 dtk","120 dtk"]],
 rate:["Chaos",[0,50,100,150,250],["Mati","Rendah","Normal","Tinggi","Ekstrem"]],
 quests:["Misi",[0,1,2],["Mati","Klasik","Pilih 1 dari 2"]]
};
export function configure(s,a){
 const k=a.profile;
 if(Number.isInteger(k)&&defaults[k]){
   const [limit,capital,rent,tax,seconds,rate,quests]=defaults[k];
   s.limit=limit;s.rules12={k,capital,rent,tax,seconds,rate,quests};
   if(k>=5)s.tone=[1,2,2,1,3,1][k-5];
 }
 if(Object.hasOwn(options,a.field)&&options[a.field][1].includes(a.value)){
   s.rules12[a.field]=a.value;s.rules12.k=4;
 }
}
export const stages=["Kondusif","Mulai Panas","Tidak Kondusif","Darurat Nasional","CHAOS!"];
export const rarity12=["Common","Rare","Epic","Legendary"];
// Pengecualian tunai dan perpindahan berlaku langsung. Modifier habis saat ronde berganti.
export const events12=[
 ["Tanggal Tua","Sewa turun 20%.",{rent:.8}],
 ["THR Nasional","Semua menerima Rp75.000."],
 ["Hujan Deras","Langkah dadu berkurang sepertiga.",{rain:true}],
 ["Promo Paylater","Bangun lebih hemat 25%.",{build:.75}],
 ["Libur Nasional","Pajak petak dibebaskan.",{tax:0}],
 ["Macet Total","Maksimal enam langkah dari dadu.",{cap:6}],
 ["Festival Kuliner","Pemilik lahan Pangan menerima Rp35.000 per lahan, maksimal tiga."],
 ["Tol Gratis","Gaji lintasan naik 25%.",{salary:1.25}],
 ["Pasar Murah","Beli tanah langsung lebih murah 15%.",{buy:.85}],
 ["Mudik Bareng","Dadu mendapat dua langkah tambahan.",{extra:2}],
 ["Salah Transfer","Satu pemain mengirim maksimal Rp80.000 ke pemain lain."],
 ["Audit Kekayaan","Pemimpin membayar 5% kekayaan dan 3% tambahan atas bagian di atas Rp3 juta."],
 ["Subsidi Silang","Pemimpin memberi pemain terbawah sampai Rp150.000."],
 ["Pasar Properti Anjlok","Hasil jual bangunan turun 25%.",{sale:.75}],
 ["FOMO Nasional","Harga beli langsung naik 20%.",{buy:1.2}],
 ["Tukar Nasib","Dua pemain bertukar posisi tanpa mengaktifkan petak."],
 ["Krisis Kepercayaan","Kesepakatan dagang baru ditunda.",{freeze:true}],
 ["Borong Material","Biaya pembangunan naik 20%.",{build:1.2}],
 ["Kudeta Properti","Dua lahan kosong setara berpindah tangan."],
 ["Resesi Nasional","Sewa turun 30% dan gaji turun 20%.",{rent:.7,salary:.8}],
 ["Bubble Properti","Beli langsung naik 25%, ronde berikutnya turun 15%.",{buy:1.25}],
 ["Bank Bermasalah","Pinjaman baru ditutup kecuali saat penyelamatan.",{bank:true}],
 ["Revolusi Rakyat","Semua penantang mendapat diskon 50% atas sewa dasar milik pemimpin."],
 ["Pasar Gelap","Ajukan tawaran rahasia untuk lahan kosong sebelum ronde berakhir. Seri diundi."],
 ["Great Reset","Setiap pemain menyetor hingga 10% kekayaan. Dana dibagi rata."],
 ["Multiverse Nusantara","Posisi seluruh pemain diacak tanpa memicu petak."],
 ["Hari Pembalasan","Pemain terbawah mendapat satu kartu pantul."],
 ["The Purge","Semua pemain memperoleh satu kupon diskon sewa Rp60.000."],
 ["Takdir Terbalik","Gerakan dadu berbalik. Gaji tetap dibayar ketika melintasi Mulai.",{reverse:true}],
 ["Sultan Dadakan","Satu pemain menerima Rp300.000 dengan kewajiban Rp180.000 saat melintasi Mulai."],
 ["Hibah UMKM","Dua pemain terbawah menerima Rp90.000."],
 ["Pekan Wisata","Sewa sektor Wisata naik 20%.",{tour:1.2}]
];
const tier=i=>i>=30?0:i>=24?3:i>=18?2:i>=10?1:0;
const pick=a=>a[Math.floor(Math.random()*a.length)];
export function controller12(s,T,e,social){
 configure(s,{profile:0});
 const P=i=>s.players[i],alive=()=>s.players.map((_,i)=>i).filter(i=>!P(i).out&&!P(i).away);
 const bids=new Map();
 function init(){
   if(s.rules12.rate)s.chaos={meter:0,turnRound:round(s),last:-9,legend:-9,log:[]};
 }
 function add(points,i){
   const c=s.chaos;
   if(!c||s.phase==="over")return;
   c.meter=Math.min(100,c.meter+points*s.rules12.rate/100);
   if(P(i)?.stats)P(i).stats.heat=(P(i).stats.heat||0)+points;
 }
 function bid(i,a){
   const c=s.chaos;
   if(c?.lot==null||a.round!==c.last||!alive().includes(i)||bids.has(i)||!Number.isSafeInteger(a.amount)||a.amount<10||a.amount>P(i).money||s.phase==="over")return;
   bids.set(i,a.amount);
 }
 function close(){
   const c=s.chaos;
   if(c?.lot==null)return;
   const t=c.lot,valid=alive().filter(i=>bids.has(i)&&P(i).money>=bids.get(i));
   const best=Math.max(...valid.map(i=>bids.get(i))),w=pick(valid.filter(i=>bids.get(i)===best));
   let msg="Pasar Gelap ditutup tanpa pemenang.";
   if(w!=null&&s.owner[t]==null){
     P(w).money-=best;s.owner[t]=w;s.lots[t]={price:best,tc:s.tc,unlock:s.tc+s.players.length};
     msg=P(w).name+" menang "+T[t].name+" • "+rp(best);
     P(w).stats.auctions=(P(w).stats.auctions||0)+1;
   }
   social.publish("auction",w??0,msg);c.log.unshift(msg);c.log.length=Math.min(c.log.length,6);
   bids.clear();delete c.lot;
 }
 function advance(){
   const c=s.chaos,r=round(s);
   if(!c||c.checked===r)return;
   c.checked=r;
   // Tekanan dasar menjaga meja kecil tetap aktif, termasuk ketika semua pemain menabung.
   if(r>1&&(!s.limit||r<=s.limit))add(22-1.5*alive().length);
   if(c.last<r){close();s.mod12=c.id===20&&r===c.last+1?{buy:.85}:{}}
 }
 function fire(forced){
   const c=s.chaos,r=round(s);
   if(!c||c.meter<100||r-c.last<2||s.election||s.phase!=="roll"||s.ask||s.deal||s.duel||s.auction||s.rescue)return;
   const ids=alive().sort((a,b)=>e.wealth(s,b)-e.wealth(s,a));
   if(ids.length<2)return;
   const top=ids[0],low=ids.at(-1),one=pick(ids),other=pick(ids.filter(i=>i!==one));
   const vacant=T.flatMap((t,i)=>t.type==="city"&&s.owner[i]==null?[i]:[]);
   const lots=ids.flatMap(i=>e.assets(s,i).filter(t=>e.assets(s,i).length>1&&!s.level[t]&&!s.pledge[t]&&!e.locked(s,t)&&s.share[t]==null));
   const pairs=lots.flatMap(a=>lots.filter(b=>b>a&&s.owner[a]!==s.owner[b]&&e.stake(s,a)===e.stake(s,b)).map(b=>[a,b]));
   const pool=events12.flatMap((_,i)=>i===c.id||tier(i)===3&&r-c.legend<5||i===18&&!pairs.length||i===23&&(!vacant.length||s.limit===r)||i===29&&s.limit===r?[]:Array([12,7,4,1][tier(i)]).fill(i));
   const id=forced??pick(pool);
   if(!pool.includes(id))return;
   const [name,desc,mods]=events12[id];
   c.id=id;c.last=r;c.meter=0;c.tier=tier(id);
   if(c.tier===3)c.legend=r;
   s.mod12={...mods};
   let detail="";
   const take=(i,v)=>{
     const n=Math.max(0,Math.min(Math.floor(v),P(i).money-1,Math.floor(.15*e.wealth(s,i))));
     P(i).money-=n;return n;
   };
   const swap=(a,b)=>{[P(a).pos,P(b).pos]=[P(b).pos,P(a).pos]};
   switch(id){
    case 1:for(const i of ids)P(i).money+=75;break;
    case 6:for(const i of ids)P(i).money+=35*Math.min(3,e.assets(s,i).filter(t=>T[t].sector==="Pangan").length);break;
    case 10:case 12:{
     const [a,b]=id===10?[one,other]:[top,low],v=take(a,id===10?80:150);
     P(b).money+=v;detail=P(a).name+" → "+P(b).name+" "+rp(v);break}
    case 11:{const w=e.wealth(s,top);detail=P(top).name+" −"+rp(take(top,.05*w+.03*Math.max(0,w-3000)));break}
    case 15:swap(one,other);detail=P(one).name+" ↔ "+P(other).name;break;
    case 18:{const [a,b]=pick(pairs);[s.owner[a],s.owner[b]]=[s.owner[b],s.owner[a]];detail=T[a].name+" ↔ "+T[b].name;break}
    case 22:s.mod12.target=top;detail=P(top).name;break;
    case 23:c.lot=pick(vacant);detail=T[c.lot].name;break;
    case 24:{const pot=ids.reduce((v,i)=>v+take(i,e.wealth(s,i)*.1),0);
     ids.forEach((i,k)=>P(i).money+=Math.floor(pot/ids.length)+Number(k<pot%ids.length));break}
    case 25:for(let j=ids.length-1;j>0;j--)swap(ids[j],pick(ids.slice(0,j)));break;
    case 26:P(low).ref=true;detail=P(low).name;break;
    case 27:for(const i of ids)P(i).rebate=true;break;
    case 29:P(one).money+=300;s.debt.push({from:one,to:-1,amt:180});detail=P(one).name;break;
    case 30:for(const i of ids.slice(-2))P(i).money+=90;break;
   }
   c.text=name+" • "+desc+" "+detail;
   c.log.unshift("R"+r+" · "+c.text);c.log=c.log.slice(0,6);
   c.until=Math.max(Date.now(),s.landing||0)+6500+(s.grace||0);
   social.publish("chaos",one,c.text);
   return id;
 }
 return {init,add,advance,fire,bid,close,drop:i=>bids.delete(i),mine:i=>bids.get(i)};
}
