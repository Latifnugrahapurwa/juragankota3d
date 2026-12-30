// Efek prosedural dan cuplikan musik lokal.
let theme;
let ctx,master,air,level=0.42;
const button=document.getElementById("sound10"),slider=document.getElementById("volume10");
try{level=Number(localStorage.getItem("jk-vol10")??level)}catch{}
function update(){
  slider.value=level;
  button.textContent=level?"Suara · "+Math.round(level*100)+"%":"Suara mati";
  master?.gain.setTargetAtTime(document.hidden?0:level,ctx.currentTime,.06);
}
function noise(){
  const node=ctx.createBufferSource(),b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const v=b.getChannelData(0);
  for(let k=0;k<v.length;k++)v[k]=Math.random()*2-1;
  node.buffer=b;node.loop=true;return node;
}
function wake(){
  if(!level||!window.AudioContext)return;
  if(!ctx){
    ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);
    fetch("assets/bangkit.mp3").then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>theme=b).catch(()=>{});
    air=noise();
    const filter=ctx.createBiquadFilter(),g=ctx.createGain();
    filter.frequency.value=410;g.gain.value=.095;
    air.connect(filter).connect(g).connect(master);air.start();update();
    setInterval(()=>{
      if(!level||document.hidden||ctx.state!=="running")return;
      filter.frequency.setTargetAtTime(200+Math.random()*520,ctx.currentTime,1.2);
      if(Math.random()<.48)chirp(2400+Math.random()*800,.14,.032,0,1.4);
    },4400);
  }
  if(ctx.state==="suspended")ctx.resume().catch(()=>{});
}
function chirp(freq,seconds,volume,delay=0,ratio=.45){
  if(!ctx||!level||document.hidden)return;
  const t=ctx.currentTime+delay,g=ctx.createGain(),o=ctx.createOscillator();
  o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*ratio,t+seconds);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+seconds);
  o.connect(g).connect(master);o.start(t);o.stop(t+seconds+.02);
}
export function sound(event){
  if(event==="break")chirp(235,1.15,.21,0,.22);
  if(event==="return"&&level&&ctx&&!document.hidden){
    if(!theme)return chirp(350,.52,.14,0,2);
    const n=ctx.createBufferSource();n.buffer=theme;n.connect(master);n.start();
  }
  if(event==="pop")chirp(390,.12,.105,0,2.1);
  if(event==="wow")chirp(600,.45,.12,0,.22);
  if(event==="cricket")for(let j=0;j<4;j++)chirp(3650,.06,.054,j*.11,1.035);
  if(event==="shake")for(let i=0;i<10;i++)chirp(300+Math.random()*450,.095,.19,i*.077);
  if(event==="coin")chirp(2160,.34,.09,0,.97);
  if(event==="turn")chirp(560,.31,.12,0,1.5);
  if(event==="end")chirp(180,.95,.25,0,.94);
  if(event==="card"&&level&&ctx){
    const n=noise(),g=ctx.createGain(),t=ctx.currentTime;
    g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+.32);
    n.connect(g).connect(master);n.start();n.stop(t+.35);
  }
}
function save(v){level=v;wake();update();try{localStorage.setItem("jk-vol10",v)}catch{}}
button.onclick=()=>save(level?0:.42);
slider.oninput=()=>save(+slider.value);
addEventListener("pointerdown",wake);
addEventListener("keydown",wake);
addEventListener("shake10",()=>sound("shake"));
document.addEventListener("visibilitychange",update);
update();
