import {games,puzzle,score} from "./arena.js";
import {round} from "./market.js";
import {rp} from "./money.js";
export const kinds122=["Persahabatan","Adu Modal","Properti","Balas Dendam","Hadiah Misteri","Tim 2 lawan 2"];
export const festivals=["Pemilu Dadakan","Siapa Paling Mungkin?","Lelang Misterius","Festival 17 Agustus","Arisan Nasional"];
export const prompts122=["Siapa paling mungkin menjual temannya demi uang?","Siapa yang kelihatannya bokek padahal asetnya banyak?","Siapa paling cocok jadi juragan kontrakan?","Siapa paling mungkin menagih utang di grup keluarga?","Siapa paling mungkin menang tanpa bikin keributan?"];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const mix=a=>{a=a.slice();for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a};
const valid=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
const contestGames=[2,4,5,6,7,8,9,10,11,12,13];
export const teamGames=[5,6,10,11];
export function lots122(s,e,i){
 const lots=e.assets(s,i);
 return lots.length<2?[]:lots.filter(k=>!s.level[k]&&!s.pledge[k]&&!e.locked(s,k)&&s.share[k]==null&&
 !s.trust?.pacts.some(x=>x.tile===k)&&s.chaos?.lot!==k);
}
export function setParty(s,a){
 if(!s.fun||valid(a.profile,11)){
   const k=a.profile??0;
   s.fun={every:[0,0,3,0,3,3,2,3,0,2,3][k],duels:true,property:[2,7,9].includes(k)};
 }
 if([0,2,3,4,5].includes(a.every122))s.fun.every=a.every122;
 if(typeof a.duels122==="boolean")s.fun.duels=a.duels122;
 if(typeof a.property122==="boolean")s.fun.property=a.property122;
}
export function partyHost(s,T,e,trust,chaos,social,schedule,broadcast){
 setParty(s,{});
 let answers=new Map(),q,prize,deck=[],previous=-1,checked=0,paused=null;
 const p=i=>s.players[i],alive=i=>valid(i,s.players.length)&&!p(i).out&&!p(i).away;
 const ids=()=>s.players.map((_,i)=>i).filter(alive);
 const report=text=>{
   social.publish("party",s.turn,text);s.log=text;
   s.partyLog=[text,...(s.partyLog||[])].slice(0,8);
 };
 function free(){
   return s.phase==="roll"&&!s.duel&&!s.party&&!s.ask&&!s.election&&!s.deal&&!s.rescue&&!s.auction&&!s.trust?.window;
 }
 function release(){
   if(paused&&s.tc===paused.tc&&s.phase==="roll")s.remaining122=paused.ms;
   paused=null;delete s.party;answers.clear();q=null;
 }
 function stage(d,phase,ms){
   d.n=++s.n;d.phase=phase;
   d.start=Math.max(Date.now(),s.landing||0,s.chaos?.until||0)+(s.grace||0);
   if(phase==="play")d.start+=3000;
   d.until=d.start+ms+(s.grace?650:0);
   answers=new Map();d.sent=[];
   const n=d.n;
   function timeout(){
     if(s.party!==d||d.n!==n||s.phase==="over")return;
     const left=d.until-Date.now();if(left>0)return schedule(timeout,left);
     if(phase==="result")release();
     else if(phase==="invite")result(d,"Undangan habis. Tidak ada taruhan berpindah.");
     else resolve(d);
     broadcast();
   }
   schedule(timeout,d.until-Date.now());
 }
 function result(d,line,details=[]){
   report(line);d.line=line;d.details=details;stage(d,"result",5200);
 }
 function startPlay(d){
   q=puzzle();q.dice=d.seats.map(()=>1+Math.floor(Math.random()*6));
   stage(d,"play",20000);
 }
 function safeStake(d){
   const [a,b]=d.seats;
   if(!d.seats.every(alive))return false;
   if(d.kind===1)return [25,50,100].includes(d.stake)&&[a,b].every(i=>p(i).money>=d.stake);
   if(d.kind===2)return s.fun.property&&[a,b].every((i,j)=>lots122(s,e,i).includes(d.plots[j]));
   return true;
 }
 function invite(i,a){
   const r=round(s);
   if(!free()||!s.fun.duels||!alive(i)||s.turn!==i||s.invited122===r||!valid(a.kind,kinds122.length)||!valid(a.game,games.length)||
     Date.now()<(s.chaos?.until||0)||Date.now()<(s.clock?.start||0)||Date.now()>=(s.clock?.until??Infinity))return;
   const team=a.kind===5;
   if(!Array.isArray(a.seats)||a.seats.length!==(team?4:2)||a.seats[0]!==i||new Set(a.seats).size!==a.seats.length||
     !a.seats.every(alive)||team&&!teamGames.includes(a.game))return;
   const rival=a.seats[1];
   if(a.kind===3&&s.revenge122?.[i]!==rival)return;
   const d={seats:a.seats.slice(),game:a.game,kind:a.kind,ready:[i],title:kinds122[a.kind]};
   if(a.kind===1)d.stake=a.stake;
   if(a.kind===2){
     if(!Array.isArray(a.plots)||a.plots.length!==2)return;
     d.plots=a.plots.slice();
   }
   if(!safeStake(d)){
     s.log="Syarat duel belum terpenuhi. Periksa kas dan kepemilikan kedua pihak.";return;
   }
   s.invited122=r;
   paused=s.clock?{tc:s.tc,ms:Math.max(1000,s.clock.until-Date.now())}:null;
   s.party=d;stage(d,"invite",15000);
 }
 function reward(i,n){p(i).money+=n}
 function resolveGame(d){
   const validRows=d.seats.filter(i=>answers.has(i)&&alive(i));
   const value=i=>answers.get(i).value[0];
   const details=validRows.map(i=>p(i).name+" · "+answers.get(i).value[1]);
   if(d.event===3){
     for(const i of d.guests||[])if(answers.has(i)&&p(i).citizen){
       const c=p(i).citizen;c.points+=25;c.plays++;
       details.push(p(i).name+" • Warga Kota +25 poin hiburan");
     }
     if(validRows.length<2)return result(d,"Festival selesai tanpa hadiah. Minimal dua peserta harus bermain.",details);
     const top=Math.max(...validRows.map(value)),winners=validRows.filter(i=>value(i)===top);
     const award=Math.floor(120/winners.length);
     for(const i of winners){reward(i,award);p(i).stats.fests=(p(i).stats.fests||0)+1}
     return result(d,"Juara 17-an • "+winners.map(i=>p(i).name).join(", ")+" +"+rp(award)+" per orang",details);
   }
   if(!safeStake(d)||validRows.length!==d.seats.length)return result(d,"Duel tidak lengkap. Taruhan dikembalikan.",details);
   const [a,b,c,h]=d.seats;
   const total=(i,j)=>{
     const bonus=d.game===10?answers.get(i).input.reduce((v,x,k)=>{
       const y=answers.get(j).input[k];return v+(x>=0&&y>=0?Math.max(0,10-Math.abs(x-y)):0);
     },0):0;
     return value(i)+value(j)+bonus;
   };
   let diff;
   if(d.kind===5){
     const left=total(a,c),right=total(b,h);diff=left-right;details.unshift("Skor tim "+left+" vs "+right);
   }else diff=d.game===0?[0,-1,1][(value(a)-value(b)+3)%3]:value(a)-value(b);
   if(!diff)return result(d,"Seri • tidak ada perpindahan aset.",details);
   const winners=diff>0?[a,c]:[b,h],w=winners[0],l=diff>0?b:a;
   let line=p(w).name+(d.kind===5?" & "+p(winners[1]).name:"")+" menang • "+d.title;
   for(const i of winners.filter(Number.isInteger))p(i).stats.partyWins=(p(i).stats.partyWins||0)+1;
   if(d.kind!==5){
     (s.revenge122??={})[l]=w;delete s.revenge122[w];
     social.link("duel",a,b);
   }
   if(d.kind===1){reward(l,-d.stake);reward(w,d.stake);line+=" +"+rp(d.stake)}
   if(d.kind===2){
     const t=d.plots[l===a?0:1];
     s.owner[t]=w;delete s.promo[t];delete s.share[t];
     s.lots[t]={...s.lots[t],tc:s.tc,unlock:s.tc+s.players.length};
     line+=" • "+T[t].name;
   }
   if(d.kind>=3){
     const v=d.kind===3?75:d.kind===4?pick([25,50,75,100]):40;
     for(const i of winners.filter(Number.isInteger))reward(i,v);
     line+=" +"+rp(v)+(d.kind===5?" per orang":"");
   }
   if(d.kind!==0&&d.kind!==5)trust.duel(w,l);
   chaos.add(10,a);result(d,line,details);
 }
 function payout(){
   const pool=s.arisan;if(!pool)return;
   const i=pool.order.shift(),amount=pool.amount;
   reward(i,amount);
   p(i).rebate=true;
   report("Arisan • "+p(i).name+" menerima "+rp(amount)+" dan kupon sewa.");
   if(!pool.order.length)delete s.arisan;
 }
 function advance(){
   if(!s.arisan)return;
   if(s.limit&&round(s)>s.limit)finish();else payout();
 }
 function resolve(d){
   if(d.phase==="play")return resolveGame(d);
   const voters=d.seats.filter(i=>(alive(i)||d.guests?.includes(i))&&answers.has(i));
   if(d.event===0||d.event===1){
     const count=d.seats.filter(alive).map(i=>[i,voters.filter(j=>answers.get(j)===i).length]);
     const max=Math.max(0,...count.map(x=>x[1])),best=count.filter(x=>x[1]===max);
     if(!max)return result(d,"Tidak ada suara sah.");
     const i=pick(best)[0];
     if(d.event===0)reward(i,60);
     const title=d.event===0?"Wali Kota Sehari":d.badge;
     p(i).badge122={title,end:round(s)+2};
     result(d,p(i).name+" • "+title+(d.event===0?" +Rp60.000":"")+(best.length>1?" • seri, diundi":""),count.map(([j,v])=>p(j).name+" · "+v+" suara"));
   }else if(d.event===2){
     const bids=voters.filter(i=>answers.get(i)>0&&answers.get(i)<=p(i).money);
     if(!bids.length)return result(d,"Kotak misteri tidak terjual.");
     const high=Math.max(...bids.map(i=>answers.get(i))),i=pick(bids.filter(i=>answers.get(i)===high));
     reward(i,prize-high);result(d,p(i).name+" menawar "+rp(high)+" • isi kotak "+rp(prize));
   }else{
     const willing=voters.filter(i=>answers.get(i)===1&&p(i).money>=d.cost);
     if(willing.length<2)return result(d,"Arisan dibatalkan. Minimal dua peserta wajib ikut.");
     const order=mix(willing),amount=25*order.length;
     for(const i of order)reward(i,-amount);
     s.arisan={order:[...order],amount,participants:order};
     payout();result(d,"Arisan • "+p(order[0]).name+" menerima "+rp(amount)+" dan kupon sewa. Berikutnya satu orang per ronde.",order.map((i,k)=>(k+1)+". "+p(i).name));
   }
 }
 function sync(){
   const r=round(s);
   if(!s.market||!free()||checked===r)return;
   checked=r;
   if(!s.fun.every||r%s.fun.every||ids().length<2)return;
   if(!deck.length){
     deck=mix([0,1,2,3,4]);
     if(deck[0]===previous)deck.push(deck.shift());
   }
   let event=deck.shift();
   if(event===4&&(s.arisan||s.limit&&s.limit-r+1<ids().length)){
     event=deck.shift()??pick([0,1,2,3].filter(x=>x!==previous));if(s.arisan&&deck.length)deck.push(4);
   }
   previous=event;
   const d=s.party={event,title:festivals[event],seats:ids()};
   if(event===1||event===3){
     d.guests=s.players.flatMap((v,j)=>v.out&&v.citizen&&!v.away?[j]:[]);
     d.seats.push(...d.guests);
   }
   if(event===1){
     const i=Math.floor(Math.random()*prompts122.length);
     d.prompt=prompts122[i];d.badge=["Jago Negosiasi","Sultan Senyap","Bos Kontrakan","Penagih Grup","Sang Diplomat"][i];
   }
   if(event===2)prize=pick([20,50,75,100,150,200]);
   if(event===3){d.game=pick(contestGames);return startPlay(d)}
   if(event===4)d.cost=d.seats.length*25;
   stage(d,"vote",16000);
 }
 function act(i,a){
   const d=s.party;
   if(!d){if(a.op==="invite")invite(i,a);return}
   if(!d.seats.includes(i)||(!alive(i)&&!d.guests?.includes(i))||a.n!==d.n||Date.now()<d.start||Date.now()>=d.until||answers.has(i))return;
   if(d.phase==="invite"){
     if(a.op==="decline")return result(d,"Duel dibatalkan. Tidak ada aset berpindah.");
     if(a.op!=="accept"||d.ready.includes(i))return;
     d.ready.push(i);
     if(d.ready.length===d.seats.length){
       if(!safeStake(d))return result(d,"Syarat taruhan berubah.");
       startPlay(d);
     }
     return;
   }
   if(a.op!=="submit")return;
   if(d.phase==="play"){
     const input=a.v,v=score(d.game,q,input,d.seats.indexOf(i));
     if(!v)return;
     answers.set(i,{value:v,input:input.slice()});
   }else if(d.phase==="vote"){
     const v=a.v;
     if(!Number.isSafeInteger(v))return;
     if(d.event<2&&v!==-1&&(v===i||!alive(v)||!d.seats.includes(v)))return;
     if(d.event===2&&(v<0||v>150||v>p(i).money))return;
     if(d.event===4&&(v!==0&&v!==1||v===1&&p(i).money<d.cost))return;
     answers.set(i,v);
   }else return;
   d.sent.push(i);
   if(d.seats.every(j=>answers.has(j)||(!alive(j)&&!d.guests?.includes(j))))resolve(d);
 }
 function view(i){
   const d=s.party;
   if(!d||d.phase!=="play"||!d.seats.includes(i))return d;
   return {...d,q:{...q,dice:q.dice.map((v,k)=>d.seats[k]===i?v:null)}};
 }
 function drop(i,permanent){
   const d=s.party;
   if(d?.seats.includes(i)&&d.event==null&&d.phase!=="result")result(d,"Peserta keluar. Duel dibatalkan.");
   if(permanent&&s.arisan?.order.includes(i)){
     reward(i,s.arisan.amount);s.arisan.order=s.arisan.order.filter(x=>x!==i);
     if(!s.arisan.order.length)delete s.arisan;
   }
 }
 function finish(){
   while(s.arisan)payout();
   release();delete s.remaining122;
 }
 return {act,view,sync,advance,drop,finish};
}
