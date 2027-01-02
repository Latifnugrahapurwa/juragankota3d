import {rp} from "./money.js";
import {cast} from "./cast.js";
import {effects,effectStyle} from "./definitive.js";

const $=id=>document.getElementById(id);
function item(parent,tag,text,fn){
 const n=document.createElement(tag);n.textContent=text;
 if(fn)n.onclick=fn;
 parent.append(n);return n;
}
const keys={KeyB:"buy",KeyG:"build",KeyT:"trade",KeyK:"hand",Space:"main"};
export function cleanHUD(c){
 const menu=$("wheel1251"),book=$("book1251"),grid=menu.querySelector("nav");
 let s,me,phase;
 function bookPage(players){
   menu.close();
   const section=book.querySelector("section");section.replaceChildren();
   if(players==="mission"){
     book.querySelector("h2").textContent="Misi & kartu aktif";
     for(const card of $("kartu").querySelectorAll(".mini"))section.append(card.cloneNode(true));
     if(!section.children.length)item(section,"p","Belum ada misi atau kartu aktif.");
     book.dataset.tab="mission";if(!book.open)book.showModal();return;
   }
   book.querySelector("h2").textContent=players?"Pemain & jaringan":"Portofolio";
   if(players){
     section.append($("players").cloneNode(true));
     const roster=section.firstElementChild;roster.removeAttribute("id");roster.className="roster1251";
     roster.querySelectorAll(".p").forEach((row,i)=>{
       row.onclick=()=>{book.close();$("players").querySelectorAll(".p")[i]?.click()};
       row.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();row.click()}};
     });
   }else{
     const p=s.players[me];
     item(section,"p","Kas "+rp(p.money)+" · Kekayaan "+rp(c.eco.wealth(s,me)));
     const tiles=c.eco.assets(s,me);
     if(!tiles.length)item(section,"p","Belum ada properti. Beli tanah kosong saat mendarat di sana.");
     for(const t of tiles){
       const b=item(section,"button",c.TILES[t].name,()=>{book.close();c.showTile(t)});
       item(b,"small",(s.pledge[t]?"Gadai · tebus "+rp(s.pledge[t]):"Sewa "+rp(c.eco.rent(s,t)))+" · Pasar "+rp(c.eco.quote(s,t)));
     }
   }
   book.dataset.tab=players?"players":"assets";if(!book.open)book.showModal();
 }
 function open(){
   if($("hud").hidden||$("hud").inert||document.querySelector("dialog[open]"))return;
   grid.replaceChildren();
   const add=(name,mark,fn,enabled=true)=>{
     const b=item(grid,"button","",()=>{menu.close();fn()});
     item(b,"b",mark);item(b,"span",name);b.disabled=!enabled;
   };
   const proxy=(name,mark,selector)=>{
     const n=document.querySelector(selector);
     if(n&&!n.hidden)add(name,mark,()=>document.querySelector(selector)?.click(),!n.disabled);
   };
   if(me>=0){
     add("Aset","▥",()=>bookPage(false));
     add("Misi & kartu aktif","◈",()=>bookPage("mission"));
   }
   add("Pemain","♟",()=>bookPage(true));
   proxy("Bank","▤",'[data-tool="bank"]');
   proxy("Siasat","♢",'[data-tool="hand"]');
   proxy("Dagang","⇄",'[data-tool="trade"]');
   proxy("Relasi","∞","#status .trustButton");
   proxy("Pesta","✦","#status .partyBtn");
   proxy("Kota & misi","ϟ","#status .meter12");
   proxy("Glosarium","◎","#book11");
   proxy("Nongkrong","☵","#open115");
   proxy("Kamera","⊹","#cam");
   proxy("Efek & profesi","✧","#hud .effects1251");
   menu.showModal();
 }
 document.addEventListener("keydown",e=>{
   if(e.defaultPrevented||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||
      $("hud").hidden||$("hud").inert||document.querySelector("dialog[open]")||
      e.target.isContentEditable||/^(INPUT|SELECT|BUTTON|TEXTAREA|SUMMARY|A)$/.test(e.target.tagName)&&e.target!==document.body)return;
   if(e.code==="Tab"&&e.target===document.body){e.preventDefault();open();return}
   const key=keys[e.code];if(!key||!$("sheet").hidden||!$("info").hidden)return;
   const b=document.querySelector(key==="main"?"#hud .bar .main":'[data-tool="'+key+'"]');
   if(b&&!b.disabled){e.preventDefault();b.click()}
 });
 return state=>{
   s=state;me=c.me();
   const active=!$("hud").hidden;
   document.body.classList.toggle("playing1251",active);
   const token=[me,s.tc,s.phase,s.duel?.n,s.ask?.n,s.rescue?.n,s.deal?.n,s.auction?.n,s.election?.n,s.party?.n,s.trust?.window?.id].join("/");
   if(!active||phase!==token){menu.close();book.close()}
   phase=token;if(!active)return;
   if(book.open)bookPage(book.dataset.tab==="mission"?"mission":book.dataset.tab==="players");
   const bar=$("hud").querySelector(".bar"),panel=$("hud").querySelector(".pos");
   const btn=item(bar,"button","☷  Menu",open);btn.className="wheelBtn1251";btn.title="Menu cepat · Tab";btn.setAttribute("aria-haspopup","dialog");
   const p=s.players[me];
   if(!p)return;
   const small=panel.querySelector("small");small.textContent=p.name+" · "+cast[p.shape]?.[0]+" · "+c.eco.assets(s,me).length+" aset";small.title=small.textContent;
   const list=effects(s,me,c.TILES);
   const first=list.find(v=>effectStyle(v)[0]==="bad")||list[0];
   if(first){
     const [tag,icon]=effectStyle(first);
     const b=bar.querySelector(".effects1251");
     if(b){b.textContent=icon+" "+first.split(/ • | · /)[0]+(list.length>1?" +"+(list.length-1):"");b.dataset.kind=tag;b.setAttribute("aria-label","Efek aktif · "+list.join(", "))}
   }
   for(const b of document.querySelectorAll("#status .partyBtn,#status .trustButton"))
     b.classList.toggle("secondary1251",["Pesta","Relasi"].includes(b.textContent));
 };
}
