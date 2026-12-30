import {emoji,phrases,replies,status,tones,awards} from "./tongkrongan.js";
import {sound} from "./ambience.js";
import {rp} from "./money.js";
const $=id=>document.getElementById(id);
function add(parent,tag,text,fn){
 const node=document.createElement(tag);node.textContent=text;
 if(fn)node.onclick=fn;parent.append(node);return node;
}
const brand="Simulasi Kaya Raya dengan Risiko Kehilangan Teman";
export function shareResults(root,s,me){
 const titles=awards(s);
 if(s.tone){
   add(root,"h3",s.tone>1?"Roasting akhir laga":"Gelar tambahan");
   for(const i of s.ranking)if(titles[i].length)add(root,"p",s.players[i].name+" • "+titles[i].join(" · "));
 }
 if(me<0)return;
 add(root,"h3","Unduh kartu hasilmu");
 add(root,"small","PNG berisi nama, kekayaan akhir dan statistikmu.");
 for(const [ratio,w,h] of [["9:16",1080,1920],["1:1",1080,1080],["16:9",1920,1080]]){
   const b=add(root,"button",ratio,async()=>{
    b.disabled=true;
    try{
      const img=new Image();img.src="assets/tongkrongan.webp";await img.decode();
      const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
      const c=canvas.getContext("2d"),portrait=h>w;
      const visible=portrait?780:h*.4,k=Math.max(w/img.width,visible/img.height);
      c.fillStyle="#082c29";c.fillRect(0,0,w,h);
      c.save();c.beginPath();c.rect(0,0,w,visible);c.clip();c.drawImage(img,(w-img.width*k)/2,(visible-img.height*k)*.32,img.width*k,img.height*k);c.restore();
      const gradient=c.createLinearGradient(0,visible*.52,0,visible+10);
      gradient.addColorStop(0,"#082c2900");gradient.addColorStop(1,"#082c29");
      c.fillStyle=gradient;c.fillRect(0,0,w,h);
      const p=s.players[me],a=p.stats;
      c.textAlign="center";
      function line(t,y,size,color="#fff5df",font="sans-serif"){
        c.fillStyle=color;c.font="bold "+size+"px "+font;c.fillText(t,w/2,y,w*.9);
      }
      const scale=portrait?1.55:1,base=portrait?805:420;
      const title=p.citizen?.title||titles[me][0]||(!p.out&&s.ranking[0]===me?"Juragan Nusantara":"Juragan Kota");
      line("JURAGAN KOTA   /   "+(p.out?"GUGUR":"#"+(s.ranking.indexOf(me)+1)),base,36,"#f9c66d");
      line(p.name,base+105*scale,88,"#fff4db","Georgia");
      line(title,base+177*scale,48,"#64e5b2");
      line("Kekayaan bersih   "+rp(a.score),base+275*scale,50);
      line(a.lands+" provinsi   •   "+a.duels+" duel menang   •   "+(a.lost||0)+" kalah",base+355*scale,37);
      line("Pendapatan sewa   "+rp(a.rent),base+420*scale,38);
      line(brand,h-85,32,"#ffcf87","Georgia");
      const blob=await new Promise(done=>canvas.toBlob(done,"image/png"));
      const url=URL.createObjectURL(blob),link=document.createElement("a");
      link.download="Juragan-Kota-"+w+"x"+h+".png";link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
    }catch{b.textContent="Gagal memuat ilustrasi. Coba lagi."}finally{b.disabled=false}
   });
 }
}
export function hangout({me,send,eco,position}){
 const box=$("club115"),content=$("social115"),muted=new Set(),trigger=$("open115");
 let state,page=0,lastPulse=0,headline=0,lastMeme=-Infinity,until=0,toastTimer,seen=0,previous,personal="";
 let memes=true,fx=true;
 try{memes=localStorage.jkMemes!=="off";fx=localStorage.jkReactions!=="off"}catch{}
 function show(text,meme=false){
   const el=$("headline115");el.textContent=text;el.hidden=false;el.className=meme?"pop115":"";
   clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,meme?3000:3800);
 }
 function emit(kind,v,id){
   if(Date.now()<until){$("wait115").textContent="Tunggu sebentar sebelum bereaksi.";return}
   until=Date.now()+2450;$("wait115").textContent="";send({type:"social",kind,v,id});
   if(kind!=="vote")box.close();
 }
 function pulse(p){
   if(p.serial<=lastPulse||!state)return;
   lastPulse=p.serial;
   if(p.kind==="vote"){
     const story=state.kabar?.find(r=>r.id===p.id);
     if(!story)return;
     if(story.votes[p.i]===p.v)delete story.votes[p.i];else story.votes[p.i]=p.v;
     if(page===1&&box.open)render();return;
   }
   if(muted.has(p.i)||!state.players[p.i])return;
   const msg=p.kind==="emoji"?emoji[p.v]:phrases[p.v];
   if(!msg)return;
   const name=state.players[p.i].name;
   const bubble=add(document.body,"div",name+"  "+msg);bubble.className="bubble115";
   if(p.kind==="quick"){
     const log=$("chatlog"),row=add(log,"p",name+" • "+msg);row.dataset.seat=p.i;
     while(log.children.length>100)log.firstChild.remove();log.scrollTop=log.scrollHeight;
   }
   if(fx)sound("pop");
   const start=performance.now();
   function follow(t){
     if(t-start>3400||muted.has(p.i)){bubble.remove();return}
     const [x,y]=position(p.i)||[innerWidth/2,innerHeight*.45];
     bubble.style.left=Math.max(112,Math.min(innerWidth-112,x))+"px";
     bubble.style.top=Math.max(80,Math.min(innerHeight-120,y))+"px";
     requestAnimationFrame(follow);
   }
   requestAnimationFrame(follow);
 }
 function render(){
   const s=state,i=me(),p=s.players[i],scroll=content.scrollTop;
   content.replaceChildren();
   $("wait115").textContent="";
   const can=i>=0&&s.phase!=="over";
   $("socialTabs").replaceChildren();
   ["Reaksi","Kabar Kota","Relasi","Kontrol"].forEach((label,n)=>{
     add($("socialTabs"),"button",label,()=>{page=n;content.scrollTop=0;render()}).setAttribute("aria-pressed",page===n);
   });
   if(page===0){
     if(!can)return add(content,"p","Reaksi tersedia bagi pemain saat pertandingan.");
     const wheel=add(content,"div","");wheel.className="wheel115";
     emoji.forEach((e,j)=>{
       const b=add(wheel,"button",e,()=>emit("emoji",j));
       const a=(j-3)*Math.PI/6;b.style.left=50+40*Math.cos(a)+"%";b.style.top=50+40*Math.sin(a)+"%";
     });
     const order=!s.tone?[4]:s.kabar.slice(0,3).some(n=>n.i===i&&n.kind==="rent")?[3,0,1,2]:[0,1,2,3];
     for(const j of order){
       const [title,...lines]=replies[j];add(content,"h3",title);
       lines.forEach(line=>add(content,"button",line,()=>emit("quick",phrases.indexOf(line))));
     }
   }else if(page===1){
     seen=s.edition||0;trigger.textContent="Nongkrong";
     if(!s.kabar.length)add(content,"p","Kabar pertama muncul setelah ada aktivitas di kota.");
     for(const r of s.kabar){
       const card=add(content,"article","");
       add(card,"small","RONDE "+r.r+"  /  "+(r.kind==="pair"?"RELASI":r.kind==="duel"?"DUEL":"KOTA"));
       add(card,"h3",r.text);if(r.caption)add(card,"p",r.caption);
       for(let j of [0,1,4,8]){
         const count=Object.entries(r.votes).filter(([k,v])=>!muted.has(+k)&&v===j).length;
         const b=add(card,"button",emoji[j]+" "+count,()=>emit("vote",j,r.id));
         b.disabled=!can;b.setAttribute("aria-pressed",r.votes[i]===j);
       }
     }
   }else if(page===2){
     if(p){add(content,"small","STATUS PRIBADI • "+p.name);add(content,"h3",personal)}
     const pairs=Object.values(s.pairs).filter(r=>r.active);
     if(!pairs.length)add(content,"p","Relasi muncul setelah dua transaksi atau investasi, atau tiga pertemuan sejenis.");
     for(const r of pairs){
       const card=add(content,"article","");add(card,"small",r.title+" · "+r.count+"×");
       add(card,"h3",s.players[r.x].name+" & "+s.players[r.y].name);
     }
   }else{
     add(content,"p","Gaya ruangan • "+tones[s.tone]);
     for(const [label,val,key] of [["Meme",memes,"jkMemes"],["Bunyi sosial",fx,"jkReactions"]]){
       add(content,"button",label+(val?" aktif":" mati"),()=>{
         if(key==="jkMemes")memes=!val;else fx=!val;
         try{localStorage[key]=val?"off":"on"}catch{}
         render();
       });
     }
     add(content,"h3","Bisukan chat dan reaksi");
     s.players.forEach((x,k)=>{
       if(k===i)return;
       add(content,"button",(muted.has(k)?"Aktifkan ":"Bisukan ")+x.name,()=>{
         if(muted.has(k))muted.delete(k);
         else {muted.add(k);document.querySelectorAll('#chatlog [data-seat="'+k+'"]').forEach(n=>n.remove())}
         render();
       });
     });
   }
   content.scrollTop=scroll;
 }
 trigger.onclick=()=>{page=me()<0||state.phase==="over"?1:0;box.showModal();render();content.scrollTop=0};
 $("close115").onclick=()=>box.close();
 function sync(s){
   const i=me(),p=s.players[i],key=s.tc+"/"+s.phase;
   if(previous!==key)box.close();previous=key;
   const busy=s.phase==="lobby"||s.ask||s.duel||s.rescue||s.deal||s.auction||s.election;
   trigger.hidden=!!busy;
   state=s;
   if(busy){box.close();$("headline115").hidden=true}
   if(!s.market)return;
   if(p){
     personal=status(p,eco.wealth(s,i));
     const cash=document.querySelector("#hud .cash");
     if(cash&&s.phase!=="over"&&s.tone)add(cash,"small",personal).className="status115";
   }
   const n=Math.min(32,(s.edition||0)-seen);
   trigger.textContent="Nongkrong"+(n>0?" • "+n:"");
   if(box.open)render();
   const updates=s.kabar.filter(r=>r.id>headline);
   headline=s.edition||0;
   if(!updates.length||busy||s.phase==="over")return;
   const instant=updates.find(r=>r.meme);
   if(instant&&memes&&performance.now()-lastMeme>16000){
     lastMeme=performance.now();show(instant.meme+" • "+instant.text,true);if(fx)sound("wow");
   }else if(s.tone){
     const r=updates[0];show(r.text+" "+r.caption);
     if(fx&&r.kind==="failed")sound("cricket");
   }
 }
 return {pulse,sync,muted};
}
