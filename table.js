import {rp,duit} from "./money.js";
import {quality} from "./fairplay.js";
const $=id=>document.getElementById(id);
function el(root,tag,text="",fn){
 const n=document.createElement(tag);n.textContent=text;if(fn)n.onclick=fn;root.append(n);return n
}
let group="Main";
export function organizeRoom(root,s,code,host){
 const nodes=[...root.children],start=root.querySelector(".startRoom");
 root.replaceChildren();
 const top=el(root,"header");el(top,"small","RUANG  /  "+s.players.length+" DARI 8");
 const copy=el(top,"button",code,async()=>{
   try{await navigator.clipboard.writeText(code);copy.textContent="Tersalin ✓";setTimeout(()=>copy.textContent=code,1600)}
   catch{copy.textContent=code+" · Salin manual"}
 });copy.title="Salin kode ruang";
 if(start)top.append(start);
 else el(top,"strong",s.players.some(p=>p.away)?"Menunggu koneksi…":host?"Ajak teman dulu":"Menunggu host");
 const nav=el(root,"nav"),sections={};
 for(const title of ["Main","Ekonomi","Pesta","Aturan"]){
   const b=el(nav,"button",title,()=>{group=title;show()});
   sections[title]={b,body:el(root,"section")};
 }
 for(const n of nodes){
   if(n===start||n.tagName==="DIV")continue;
   const name=n.firstChild?.textContent.trim()||"";
   const key=n.tagName!=="LABEL"?(n.tagName==="BUTTON"?"Aturan":"Main"):
     ["Paket","Ronde","Profesimu","Duel"].includes(name)?"Main":
     ["Modal","Sewa","Pajak","Bantuan krisis","Second Chance","Tutup kesempatan"].includes(name)?"Ekonomi":
     ["Bahasa","Chaos","Pesta","Duel undangan","Taruhan lahan","Warga Kota"].includes(name)?"Pesta":"Aturan";
   sections[key].body.append(n);
 }
 function show(){
   if(!sections[group].body.childElementCount)group="Main";
   for(const [k,{b,body}] of Object.entries(sections)){
     b.hidden=!body.childElementCount;body.hidden=k!==group;b.setAttribute("aria-pressed",String(k===group))
   }
   nav.hidden=!host;
 }
 show();
}
export function tableUI({T,eco,openTile,pause,network}){
 const dock=el(document.body,"nav"),pop=el(document.body,"dialog"),hold=el(document.body,"dialog"),turn=el(document.body,"aside");
 dock.id="shortcuts";pop.id="tableBook";hold.id="intermission";turn.id="turnToast";
 dock.hidden=turn.hidden=true;turn.setAttribute("role","status");dock.setAttribute("aria-label","Akses langsung");
 hold.oncancel=e=>e.preventDefault();
 let s,me,lastTurn=-1,tab,seat,timeout,phase,link;
 function fit(){if(!dock.hidden)document.body.style.setProperty("--toolsTop",Math.ceil($("status").getBoundingClientRect().bottom+6)+"px")}
 const observer=new ResizeObserver(fit);observer.observe($("status"));window.addEventListener("resize",fit);
 const count=i=>Object.values(s.owner).filter(x=>x===i).length;
 function title(p){return p.citizen?.title||(p.badge122?.end>1+Math.floor(s.tc/s.players.length)?p.badge122.title:"")}
 function book(which,i){
   tab=which;seat=i;
   const y=pop.open?pop.scrollTop:0;pop.replaceChildren();
   const head=el(pop,"header");el(head,"strong",which);el(head,"button","Tutup",()=>pop.close());
   if(which==="Aktivitas"){
     if(!s.activity?.length)el(pop,"p","Belum ada aktivitas.");
     for(const a of [...(s.activity||[])].reverse()){
       const row=el(pop,"article");el(row,"small","R"+(1+Math.floor(a.tc/s.players.length))+"  ·  "+a.kind+(a.kind==="Giliran"||a.kind==="Kabar kota"?"":"  ·  "+s.players[a.turn].name));
       el(row,"p",a.kind==="Giliran"?"Giliran "+a.text:duit(a.text));
     }
   }else if(which==="Koneksi"){
     el(pop,"p",network().offline?"Sedang menyambungkan ulang…":"Waktu bolak-balik dan variasi latensi ke host.");
     s.players.forEach((p,j)=>{
       const row=el(pop,"article");el(row,"strong",p.name);
       el(row,"p",quality(p,j)+(p.net125&&!p.away?" · Variasi "+p.net125.jitter+" ms":""));
     });
   }else{
     const list=el(pop,"nav");
     s.players.forEach((p,j)=>{
       const b=el(list,"button",p.name+" · "+count(j),()=>{pop.scrollTop=0;book("Aset pemain",j)});
       b.setAttribute("aria-pressed",String(j===i));
     });
     const p=s.players[i];el(pop,"h2",p.name+(i===me?" · Kamu":""));
     if(title(p))el(pop,"strong","✦ "+title(p));
     if(!count(i))el(pop,"p","Belum punya properti.");
     for(const t of eco.assets(s,i)){
       const b=el(pop,"button",T[t].name,()=>{pop.close();openTile(t)});
       el(b,"small",(s.pledge[t]?"Digadaikan":s.level[t]?"Tingkat "+s.level[t]:"Tanah")+" · Pasar "+rp(eco.quote(s,t))+(s.pledge[t]?"":" · Sewa "+rp(eco.rent(s,t))));
     }
   }
   if(!pop.open)pop.showModal();pop.scrollTop=y;
 }
 function updateLink(){
   if(hold.open){
     const retry=hold.querySelector(".rejoin");
     if(retry)retry.hidden=$("again125").hidden;
     const status=hold.querySelector(".signal");
     if(status)status.textContent=network().offline?"Koneksi terputus · mencoba kembali…":"";
   }
   if(!link)return;
   const {offline,rtt}=network();
   link.textContent=offline?"Terputus":me===0?"Sinyal":rtt?Math.round(rtt)+" ms":"Sinyal";
   link.classList.toggle("slow",offline||rtt>350);
 }
 setInterval(updateLink,1200);
 return (state,index,host,code)=>{
   s=state;me=index;
   const live=!["lobby","over"].includes(s.phase);
   if(phase!==s.phase||lastTurn!==s.tc||s.breakState||s.ask||s.auction||s.duel||s.party||s.deal||s.rescue||s.election)pop.close();
   phase=s.phase;
   [...$("players").querySelectorAll(".p")].forEach((row,i)=>{
     const p=s.players[i],t=title(p),detail=row.querySelector("small");
     if(detail)detail.title=detail.textContent;
     if(t){const tag=document.createElement("strong");tag.textContent="✦ "+t;detail.before(tag)}
     if(!live)return;
     row.tabIndex=0;row.setAttribute("role","button");row.title="Lihat aset "+p.name;
     row.onclick=()=>book("Aset pemain",i);
     row.onkeydown=e=>{if(["Enter"," "].includes(e.key)){e.preventDefault();row.click()}};
   });
   dock.hidden=!live;fit();
   if(!live){turn.hidden=true;hold.close();hold.replaceChildren();return}
   dock.replaceChildren();
   el(dock,"button","Riwayat",()=>book("Aktivitas"));
   el(dock,"button","Aset",()=>book("Aset pemain",me<0?s.turn:me));
   for(const [label,tool] of [["Bank","bank"],["Siasat","hand"],["Dagang","trade"]]){
     const action=document.querySelector('#hud [data-tool="'+tool+'"]');
     if(action)el(dock,"button",label,()=>action.click());
   }
   el(dock,"button","Provinsi",()=>$("book11").click());
   el(dock,"button",$("volume10").value>0?"♪ Suara":"♪ Mati",e=>{
     $("sound10").click();e.currentTarget.textContent=$("volume10").value>0?"♪ Suara":"♪ Mati";
   });
   link=el(dock,"button","Sinyal",()=>book("Koneksi"));updateLink();
   if(host){
     const b=el(dock,"button",s.breakWanted?"Batal jeda":"Ⅱ Jeda",pause);dock.prepend(b);
     b.title="Jeda setelah aksi bersama selesai";
   }
   if(!host&&s.breakWanted)el(dock,"small","Jeda setelah aksi");
   if(s.breakState){
     turn.hidden=true;
     if(!hold.open){
       el(hold,"small","JURAGAN KOTA  /  ISTIRAHAT");el(hold,"h2","Jeda dulu, yuk!");
       el(hold,"p","Waktu giliran berhenti. "+(host?"Lanjutkan saat semua siap.":"Menunggu host melanjutkan."));
       el(hold,"small","").className="signal";
       const retry=el(hold,"button","Sambungkan ulang",()=>$("again125").click());
       retry.className="rejoin";retry.hidden=true;
       if(host)el(hold,"button","Lanjut main",pause);
       hold.showModal();
     }
     return;
   }
   if(hold.open){hold.close();hold.replaceChildren()}
   if(pop.open)book(tab,seat);
   if(lastTurn!==s.tc){
     lastTurn=s.tc;turn.replaceChildren();clearTimeout(timeout);
     el(turn,"small","RONDE "+(1+Math.floor(s.tc/s.players.length)));
     el(turn,"strong",me===s.turn?"Giliranmu!":"Giliran "+s.players[s.turn].name);
     turn.hidden=false;timeout=setTimeout(()=>turn.hidden=true,2150);
   }
 }
}
