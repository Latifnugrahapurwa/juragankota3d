import {options,profiles,rarity12,events12,stages} from "./chaos.js";
import {MISSIONS} from "./extras.js";
import {rp,duit} from "./money.js";
import {round} from "./market.js";
const $=id=>document.getElementById(id);
function add(root,tag,text,fn){
 const el=document.createElement(tag);el.textContent=text;if(fn)el.onclick=fn;root.append(el);return el;
}
export function settings12(root,s,host,select,send){
 const a=s.rules12;
 if(!a)return;
 const labels=Object.entries(options).map(([k,[name,v,strings]])=>{
   const list=v.map((x,i)=>[x,strings?.[i]??x+"%"]);
   return [name,list,a[k],value=>send({type:"settings",field:k,value:+value})];
 });
 if(host){
   select("Paket",profiles.map((t,i)=>[i,t]),a.k,v=>send({type:"settings",profile:+v}));
   for(const row of labels)select(...row);
 }else add(root,"small",profiles[a.k]+" · "+labels.map(([name,list,value])=>name+" "+list.find(x=>x[0]===value)[1]).join(" · "));
}
let lastNews,offered,timeout,initial,previousLevel=0;
export function display12(s,i,send,T,now,sound){
 const a=s.rules12,c=s.chaos,p=s.players[i],box=$("chaos12"),flash=$("flash12");
 if(!a||!s.market||s.phase==="over"){box.close();flash.hidden=true;return}
 const blocked=s.ask||s.duel||s.rescue||s.election||s.auction||s.deal;
 const busy=s.party||s.trust?.window||blocked;
 const phase=[s.tc,s.phase,!!busy].join("/");
 if(phase!==initial||busy)box.close();
 initial=phase;
 const draft=p?.offers?.length&&!p.out;
 const level=Math.floor((c?.meter||0)/25);
 if(level>previousLevel&&level>=2&&!busy)sound(level>=3?"wow":"pop");
 previousLevel=level;
 const bar=$("status");
 const title=(draft?"Pilih misi · ":"")+(c?"⚡ "+Math.floor(c.meter)+"%":draft?"2 opsi":"Misi");
 if(!c&&a.quests!==2)return;
 const btn=add(bar,"button",title,()=>show());
 btn.className="meter12";btn.style.setProperty("--heat",(c?.meter||0)+"%");
 btn.title=stages[level]+" · Buka aturan, efek dan misi";
 btn.disabled=!!busy;
 if(c?.text&&lastNews!==c.last&&!blocked&&c.until>now()){
   lastNews=c.last;
   flash.replaceChildren();flash.hidden=false;
   add(flash,"small","CHAOS   /   "+rarity12[c.tier]+"   /   RONDE "+c.last);
   add(flash,"h2",events12[c.id][0]);
   add(flash,"p",c.text.split(" • ").slice(1).join(" • "));
   add(flash,"small","Efek sementara berlaku sampai akhir ronde. Waktu giliran dijeda.");
   sound("wow");clearTimeout(timeout);
   timeout=setTimeout(()=>flash.hidden=true,Math.max(0,c.until-now()));
 }
 if(blocked||!c?.until||c.until<=now())flash.hidden=true;
 function show(){
   if(busy)return;
   const scroll=box.open?box.scrollTop:0;
   box.replaceChildren();
   add(box,"button","Tutup",()=>box.close()).className="close12";
   add(box,"small","JURAGAN KOTA   /   "+profiles[a.k].toUpperCase());
   if(c){
     add(box,"h2",stages[level]+" · "+Math.floor(c.meter)+"%");
     add(box,"p","Saat penuh, kejadian dimulai pada awal ronde setelah masa tenang. Paling cepat ronde "+Math.max(round(s)+1,c.last+2)+".");
     if(c.last===round(s))add(box,"article",c.text+" • Efek sementara berakhir setelah ronde ini.");
     if(c.id===20&&c.last+1===round(s))add(box,"article","Koreksi pasar · beli langsung −15% hingga akhir ronde.");
     if(c.lot!=null&&p&&!p.out){
       add(box,"h3","Pasar Gelap · "+T[c.lot].name);
       if(s.sealed12!=null)add(box,"p","Tawaranmu "+rp(s.sealed12));
       else{
         add(box,"p","Sekali tawar, minimal Rp10.000. Sisakan kas hingga ronde selesai. Tawaran yang tidak terbayar gugur.");
         add(box,"button","Ajukan tawaran",()=>{
           const n=Number(prompt("Nominal dalam ribuan rupiah. Contoh 120 untuk Rp120.000."));
           if(Number.isSafeInteger(n)&&n>=10&&n<=p.money)send({type:"bid12",round:c.last,amount:n});
           else add(box,"small","Nominal tidak valid atau kas tidak cukup.");
         });
       }
     }
   }
   if(p&&!p.out&&a.quests){
     add(box,"h3",draft?"Pilih satu misi rahasia":"Misi rahasia");
     if(draft)add(box,"small","Jika belum memilih, misi pertama aktif saat kamu melempar dadu.");
     for(const m of p.offers||(p.mission?[p.mission]:[])){
       const [label,value]=MISSIONS[m.id];
       const row=add(box,"article","");
       add(row,"b",duit(label));
       add(row,"p","Hadiah "+rp(value)+(m.id>=18?" + perlindungan Satpam":""));
       if(draft)add(row,"button","Pilih misi ini",()=>{box.close();send({type:"mission12",id:p.offerId,index:p.offers.indexOf(m)})});
     }
     if(a.quests===2&&p.mission&&!p.changed12)add(box,"button","Ganti misi · 1× per laga",()=>send({type:"mission12",replace:true,id:p.offerId}));
   }
   if(c){
     add(box,"h3","Riwayat kota");
     for(const entry of c.log)add(box,"p",entry);
     add(box,"p","Tekanan per ronde +"+(22-1.5*s.players.filter(p=>!p.out&&!p.away).length)+" sebelum pengali laju. Meja kecil mendapat tambahan lebih besar.");
     add(box,"small","Poin dasar • Beli +2 · bangun +3 · kredit +4 · serang +8 · duel +10 · kawasan +12 · bangkrut +20. Laju "+a.rate+"%.");
     const details=add(box,"details","");
     add(details,"summary","Lihat semua peristiwa");
     events12.forEach(([name,text])=>add(details,"p",name+" — "+text));
   }
   if(!box.open)box.showModal();
   box.scrollTop=scroll;
 }
 if(box.open)show();
 if(!busy&&draft&&offered!==p.offerId&&flash.hidden&&s.turn===i&&s.phase==="roll"){
   offered=p.offerId;show();
 }
}
