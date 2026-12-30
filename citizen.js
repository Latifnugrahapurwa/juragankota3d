import {play} from "./fair.js";
import {games} from "./arena.js";
import {round} from "./market.js";
const add=(root,tag,text,action)=>{
 const el=document.createElement(tag);el.textContent=text;
 if(action)el.onclick=action;root.append(el);return el;
};
let previous="",welcomed=false;
export function showCitizen(s,i,send){
 const box=document.getElementById("citizen123"),c=s.players[i]?.citizen;
 if(!c||s.phase==="over"){box.close();return}
 const a=s.civic123||{},busy=s.party||s.trust?.window;
 const act=(op,args={})=>send({type:"citizen123",op,...args});
 const left=c.since+2*s.players.length-s.tc;
 const key=a.game?"game"+a.game.id:JSON.stringify([c.points,c.plays,a.guess,a.favorite,left,s.players.map(p=>p.out),round(s)]);
 function draw(){
   if(previous===key&&box.children.length)return;
   previous=key;box.replaceChildren();
   add(box,"button","Tutup",()=>box.close()).className="exit123";
   add(box,"small","ALUN-ALUN  /  WARGA KOTA");
   add(box,"h2",c.points+" poin hiburan");
   if(a.game){
     const {id,g,q}=a.game;
     add(box,"h3",games[g][0]);add(box,"p",games[g][1]);
     play(box,g,q,0,input=>act("score",{id,input}));return;
   }
   add(box,"p","Kamu masih bisa bereaksi, memilih favorit, ikut voting sosial dan bermain saat Festival 17 Agustus. Poin hiburan tidak mengubah uang atau juara.");
   for(const [op,title] of [["guess","Prediksi juara"],["favorite","Pemain favorit"]]){
     const section=add(box,"article","");
     add(section,"b",title);
     if(a[op]!=null){add(section,"p",s.players[a[op]].name+" · terkunci");continue}
     if(op==="guess"&&left<=0){add(section,"p","Prediksi sudah ditutup.");continue}
     add(section,"small",op==="guess"?"Sisa "+left+" giliran meja. Pilih sekali.":"Voting kosmetik satu kali.");
     s.players.forEach((p,j)=>{if(!p.out)add(section,"button",p.name,()=>act(op,{target:j}))});
   }
   if(a.latest!=null)add(box,"p","Hasil terakhir +"+a.latest+" poin");
   if(c.played!==round(s))add(box,"button","Main tantangan warga",()=>act("play"));
   else add(box,"small","Tantangan berikutnya dibuka ronde depan.");
 }
 const trigger=add(document.getElementById("status"),"button","Warga • "+c.points,()=>{draw();if(!box.open)box.showModal()});
 trigger.className="partyBtn";trigger.disabled=!!busy;
 if(busy){box.close();return}
 if(box.open)draw();
 if(!welcomed&&!s.rescue&&!s.duel&&!s.ask&&!s.election&&!s.auction){
   welcomed=true;draw();box.showModal();
 }
}
