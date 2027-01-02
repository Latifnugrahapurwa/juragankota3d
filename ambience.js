import {soundtrack} from "./motion.js";
let ctx,master,level=.28,previous=.28,theme,music,city,duck=0,sceneIndex=0,environment=0,last=0;
const buses=[],loops=[],values=[.32,.21,.56,.64];
const button=document.getElementById("sound10"),slider=document.getElementById("volume10");
function saved(key,fallback){
 try{const v=Number(localStorage.getItem(key)??fallback);if(Number.isFinite(v)&&v>=0&&v<=1)return v}catch{}
 return fallback;
}
level=saved("jk-vol10",level);
function store(key,v){try{localStorage.setItem(key,v)}catch{}}
let paused=false;
const heard=new Map();
function update(){
 slider.value=level;button.textContent=level?"Suara · "+Math.round(level*100)+"%":"Suara mati";
 if(!ctx)return;
 master.gain.setTargetAtTime(document.hidden||paused?0:level,ctx.currentTime,.045);
 buses.forEach((b,i)=>b.gain.setTargetAtTime(values[i],ctx.currentTime,.045));
}
["Musik","Lingkungan","Efek","Notifikasi"].forEach((name,i)=>{
 const key="jk-track1252-"+i,label=document.createElement("label"),input=document.createElement("input");
 values[i]=saved(key,values[i]);input.type="range";input.min=0;input.max=1;input.step=.01;input.value=values[i];
 input.oninput=()=>{values[i]=+input.value;store(key,values[i]);update()};
 label.append(name,input);document.getElementById("mix1252").append(label);
});
function load(file,done){
 fetch("assets/"+file).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(done).catch(()=>{});
}
function wake(){
 if(!level||!window.AudioContext)return;
 if(!ctx){
   ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);
   values.forEach(()=>{const g=ctx.createGain();g.connect(master);buses.push(g)});
   load("bangkit.mp3",b=>theme=b);load("score1252.mp3",b=>music=b);load("fx1252.mp3",b=>city=b);
   update();
 }
 if(ctx.state==="suspended")ctx.resume().catch(()=>{});
}
function loop(channel,buffer,index,size){
 const old=loops[channel],t=ctx.currentTime;
 if(!buffer||(old?.index===index && t<old.next))return;
 if(old){
   old.g.gain.cancelScheduledValues(t);old.g.gain.setTargetAtTime(0,t,.17);old.src.stop(t+1);
 }
 const src=ctx.createBufferSource(),g=ctx.createGain();
 src.buffer=buffer;const offset=index*size;
 g.gain.value=0;g.gain.setTargetAtTime(1,t,.24);
 src.connect(g).connect(buses[channel]);g.gain.setTargetAtTime(0,t+size-.95,.18);
 src.start(t,offset,size);
 loops[channel]={index,src,g,next:t+size+(channel?32:65)+Math.random()*15};
}
export function soundscape(s,env,now){
 if(paused!==!!s?.breakState){paused=!!s?.breakState;update()}
 if(paused||!ctx||!level||document.hidden||performance.now()-last<180)return;
 last=performance.now();
 sceneIndex=soundtrack(s,now);
 environment=env.wet?2:env.festival||sceneIndex===6?3:env.night?1:0;
 if(last>=duck)loop(0,music,sceneIndex,12);
 loop(1,city,environment,6);
}
function clip(buffer,start,seconds,v,channel=2){
 if(!buffer)return;
 const src=ctx.createBufferSource(),g=ctx.createGain(),t=ctx.currentTime;
 src.buffer=buffer;g.gain.value=v;g.gain.setTargetAtTime(0,t+Math.max(0,seconds-.07),.018);
 src.connect(g).connect(buses[channel]);src.start(t,start,seconds);
}
function chirp(freq,seconds,volume,delay=0,ratio=.45,channel=2){
 const t=ctx.currentTime+delay,g=ctx.createGain(),o=ctx.createOscillator();
 o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*ratio,t+seconds);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+seconds);
 o.connect(g).connect(buses[channel]);o.start(t);o.stop(t+seconds+.02);
}
export function sound(event){
 if(!ctx||paused||!level||document.hidden)return;
 const now=performance.now();
 const gap=({step:850,turn:3000,coin:1200,shake:1600,card:1700,pop:2300,cricket:15000,wow:8000,return:15000})[event]||950;
 if(now-(heard.get(event)??-Infinity)<gap)return;
 heard.set(event,now);
 if(event==="return"){
   if(!theme)return chirp(350,.52,.14,0,2,0);
   duck=performance.now()+theme.duration*1000;
   const current=loops[0];
   if(current){current.g.gain.setTargetAtTime(0,ctx.currentTime,.08);current.src.stop(ctx.currentTime+.5);loops[0]=null}
   clip(theme,0,theme.duration,1,0);
 }
 if(event==="step")chirp(178,.09,.12,0,.36);
 if(event==="break")chirp(235,1.15,.21,0,.22);
 if(event==="pop")chirp(390,.12,.105,0,2.1);
 if(event==="wow")chirp(600,.45,.12,0,.22);
 if(event==="cricket")for(let j=0;j<1;j++)chirp(2400,.06,.022,j*.11,1.035);
 if(event==="shake"){
   clip(city,24,1.38,1.25);
   
 }
 if(event==="card"||event==="deed")clip(city,25.48,1.25,1.6);
 if(event==="gavel")clip(city,30,.94,1.15);
 if(event==="register")clip(city,33.72,1.55,1);
 if(event==="build")chirp(155,.2,.12,0,.58);
 if(event==="coin")chirp(2160,.34,.09,0,.97);
 if(event==="turn")chirp(560,.31,.12,0,1.5,3);
 if(event==="end")chirp(180,.95,.25,0,.94,3);
}
function save(v){if(level)previous=level;level=v;wake();update();store("jk-vol10",v)}
button.onclick=()=>save(level?0:previous);
slider.oninput=()=>save(+slider.value);
addEventListener("pointerdown",wake);
addEventListener("keydown",wake);
addEventListener("shake10",()=>sound("shake"));
document.addEventListener("visibilitychange",update);
update();
