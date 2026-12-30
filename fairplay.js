// Durations in host milliseconds. Never wait indefinitely for presentation.
export function sampleLink(old,ms){
 if(!Number.isFinite(ms)||ms<0||ms>15000)return old;
 const jitter=old?Math.round(.7*old.jitter+.3*Math.abs(old.last-ms)):0;
 const rtt=old?Math.round(.68*old.rtt+.32*ms):Math.round(ms);
 return {last:ms,rtt,jitter};
}
export function bufferFor(links){
 return Math.max(450,Math.min(1250,Math.ceil(Math.max(0,...links.filter(Boolean).map(x=>x.rtt/2+2*x.jitter))+120)));
}
export function quality(p,i){
 if(p.away)return "⚪ Terputus";
 if(!i)return "Host";
 if(!p.net125)return "Mengukur…";
 const {rtt,jitter}=p.net125,ms=rtt+2*jitter;
 return (ms<100?"🟢 Prima":ms<=200?"🟢 Baik":ms<=350?"🟡 Sedang":ms<=600?"🟠 Labil":"🔴 Lambat")+" "+rtt+" ms";
}
export function readyClock(c,id,now,buffer){
 if(!c||c.id!==id||!c.waiting||now>=c.start)return false;
 c.waiting=false;
 const start=Math.min(c.start,Math.max(c.floor,now+buffer));
 c.until-=c.start-start;c.start=start;
 return true;
}
export function keepSeat(c,now){
 if(!c||c.protected||now>=c.until)return false;
 c.protected=true;
 c.until+=Math.min(12000,Math.max(0,now+16000-c.until));return true;
}
export function allowAction(c,a,now){
 if(!Number.isSafeInteger(a.seq)||a.seq<=(c.seq125||0))return false;
 c.seq125=a.seq;
 const key=a.type==="chat"?"chat":a.type==="deal"&&a.op==="send"?"deal":a.type==="party122"&&a.op==="invite"?"invite":"";
 if(key){
   const delay=key==="chat"?650:4000;
   const times=c.throttle??={};
   if(now<(times[key]??0))return false;
   times[key]=now+delay;
 }
 return true;
}
export function recordMiss(p,tc){
 if(p.missedTurn===tc)return;
 p.missedTurn=tc;p.misses=(p.misses||0)+1;
}
export function canPlay(s,i,a,now){
 if(["chat","leave","back125"].includes(a.type))return true;
 if(a.turn10!==s.tc||a.phase10!==s.phase)return false;
 if(i===s.turn&&s.clock&&["roll","end","build","buy","auction","play","bank","ability","deal","party122"].includes(a.type)){
   return a.clock125===s.clock.id&&now>=s.clock.start&&now<s.clock.until;
 }
 return true;
}
