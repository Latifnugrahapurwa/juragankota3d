import {plan,shots} from "./motion.js";
import * as T from "three";
import {cast,moments} from "./cast.js";
import {cue,snapshot} from "./chars.js";
import {sound} from "./ambience.js";

const scripts={
 champion:["Pesta juara",1],return:["Bangkit lagi!",1],out:["Lampu terakhir",7],
 break:["Janji dilanggar",4,2],tower:["Landmark diresmikan",1],chaos:["Kota berguncang",2],
 duel:["Siap beradu",9,9],trade:["Sepakat!",8,8],premium:["Sertifikat baru",5],
 windfall:["Sewa besar",3],win:["Menang duel",1,2],rent:["Sewa masuk",3],angry:["Kena sabotase",4]
};
export function direction(scene,tokens,mode,xz,plaza,anim){
 const light=new T.PointLight(0xffce70,0,9),pos=new T.Vector3();
 scene.add(light);
 const banner=document.createElement("div");
 banner.id="scene124";banner.hidden=true;banner.setAttribute("role","status");
 if(banner.showPopover)banner.popover="manual";
 document.body.append(banner);
 let timer,start=0,duration=0,event="";
 function clear(){
   clearTimeout(timer);event="";light.intensity=0;
   if(banner.hidePopover&&banner.matches(":popover-open"))banner.hidePopover();
   banner.hidden=true;banner.replaceChildren();
 }
 function portrait(p,k){
   const c=document.createElement("canvas");c.width=260;c.height=240;
   snapshot(p.shape,p.color,k,c.getContext("2d"));banner.append(c);
 }
 function react(old,s,paid){
   if(!old||s.phase==="lobby"){clear();return}
   const events=plan(moments(old,s),paid,mode()!==0);
   const ms=events[0]?.ms??(paid.some(v=>Math.abs(v)>=250)?2200:1000);
   if(event&&s.phase!=="over"&&["duel","trade"].includes(event)&&old.tc!==s.tc)clear();
   if(!old.rescue&&s.rescue)clear();
   paid.forEach((v,i)=>{if(v)cue(tokens[i],v>0?5:2,ms)});
   for(const {kind,i,j} of events.slice().reverse()){
     const [,a,b]=scripts[kind];cue(tokens[i],a,ms);if(b)cue(tokens[j],b,ms);
   }
   if(!events.length)return;
   const {kind,i,j,tile}=events[0],p=s.players[i],q=s.players[j];
   if(!p||document.hidden)return;
   if(event&&shots[event][0]>events[0].rank&&performance.now()-start<duration*.75)return;
   if(kind==="return"||kind==="break")sound(kind);
   if(mode()>=2||kind==="rent"||kind==="angry"||s.rescue)return;
   clear();
   const [title,a,b]=scripts[kind];
   if(!scene.userData.low&&kind!=="chaos")portrait(p,a);
   const label=document.createElement("div"),line=document.createElement("small");
   label.textContent=title;
   line.textContent=kind==="champion"?s.log:kind==="chaos"?s.chaos.text.split(" • ")[0]:
     q?p.name+" · "+q.name:p.name+(s.tone&&a===1?" — “"+cast[p.shape][3]+"”":"");
   label.append(line);
   if(events.length>1){
     const sub=document.createElement("small");
     sub.textContent=events.slice(1,3).map(x=>scripts[x.kind][0]).join(" · ");
     label.append(sub);
   }
   banner.append(label);
   if(q&&b&&!scene.userData.low)portrait(q,b);
   banner.style.opacity="0";banner.hidden=false;
   if(banner.showPopover)banner.showPopover();
   timer=setTimeout(clear,ms);
   event=kind;start=performance.now();duration=ms;
   const target=kind==="champion"?plaza:tile;
   if(target>=0){const [x,z]=xz(target);pos.set(x,1,z)}
   else pos.copy(tokens[i].position).setY(1);
   light.position.copy(pos);light.position.y+=3;
   light.color.set(kind==="break"?0xff2920:0xffcf7c);
   if(kind==="champion"||kind==="tower"||kind==="return"){
     anim.wave(pos.clone(),"#ffe293",3);
     for(const dx of scene.userData.low?[0]:[-1.5,1.5])
       anim.burst(pos.clone().add(new T.Vector3(dx,2,0)),dx>0?"#91ffdc":"#ffcf68",24,3);
   }
 }
 function frame(t){
   if(!event)return null;
   if(mode()>=2){clear();return null}
   const k=Math.min(1,Math.max(0,(t-start)/duration)),f=Math.sin(Math.PI*k);
   light.intensity=event==="out"||event==="chaos"?0:42*f;
   banner.style.opacity=String(Math.min(1,k*10,(1-k)*7));
   return {rank:shots[event][0],dim:event==="out"?1-.88*f:1,wide:event==="chaos"?f:0,
     target:mode()===0&&event!=="chaos"?pos:null};
 }
 return {react,frame,clear};
}
