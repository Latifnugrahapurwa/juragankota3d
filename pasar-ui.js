import {force122,basket,clamp122} from "./pasar-games.js";
export function play122(root,g,q,finish){
 function add(tag,text,click){
   const n=document.createElement(tag);n.textContent=text;if(click)n.onclick=click;root.append(n);return n;
 }
 function slider(label,start,change){
   const row=add("label",label+" "),v=document.createElement("input"),value=document.createElement("b");
   v.type="range";v.min=0;v.max=100;v.value=start;v.setAttribute("aria-label",label);row.append(v,value);
   v.oninput=()=>{value.textContent=v.value;change(+v.value)};v.oninput();return v;
 }
 root.classList.add("pasar122");
 if(g===13){
   const menu=add("div","");menu.className="menu122";
   for(const [name,qty,cost] of basket(q)){
     const n=document.createElement("p");n.textContent=qty+" × "+name+"  ·  Rp"+cost+".000 / buah";menu.append(n);
   }
   const input=add("input","");input.type="number";input.placeholder="Total dalam ribuan";input.min=0;input.max=150;input.inputMode="numeric";
   const submit=add("button","Kunci tebakan",()=>{if(input.value&&input.checkValidity())finish([+input.value]);else input.reportValidity()});
   input.required=true;input.onkeydown=e=>{if(e.key==="Enter")submit.click()};return;
 }
 if(g===12){
   const disk=add("div","◉");disk.className="disk122";
   add("p","Jarak "+q.target[0]+" · angin +"+q.target[1]+". Target arah 60 setelah angin. Tali menambah jarak 10%.");
   let x,y;slider("Tali",50,v=>{x=v;disk.style.setProperty("--speed",2-v*.017+"s")});
   slider("Arah",30,v=>{y=v;disk.style.left=(v+q.target[1]-60)*.7+"px"});
   add("button","Lempar gasing",()=>finish([x,y]));return;
 }
 const values=[];
 if(g===9){
   let stamina=12;
   function next(){
     root.replaceChildren();
     const j=values.length;
     if(j===6)return finish(values);
     const marks=q.bugs.map((_,k)=>force122(g,q,k));
     add("strong","Pijakan "+(j+1)+"/6 · tenaga "+stamina+"/12");
     add("p",marks.map((x,k)=>j===k?"【"+x+"】":k<j?"✓":x).join("   "));
     add("small","Tepat +3 m. Selisih 1 mengurangi 1 m. Istirahat +0 m.");
     [0,1,2,3].forEach(x=>add("button",x?"Panjat "+x:"Istirahat",()=>{stamina-=x;values.push(x);next()}).disabled=x>stamina);
   }
   return next();
 }
 const line=add("strong","Bersiap…"),track=add("div","");track.className="track122";
 const zone=document.createElement("i"),token=document.createElement("b");track.append(zone,token);
 token.textContent=g===8?"🍘":g===10?"👣":"⚖";
 let j=-1,val=0,done=false,lean=50;
 if(g===11)slider("Condong",50,v=>lean=v);
 const press=add("button",g===8?"Gigit":g===10?"Langkah":"Tahan",()=>{
   if(j<0||values[j]!=null||done)return;
   values[j]=val;press.disabled=true;line.textContent="+"+Math.max(0,50-Math.abs(val-force122(g,q,j)))+" poin";
 });
 press.disabled=true;
 const start=performance.now()+700,period=g===11?2500:1850;
 function frame(time){
   if(!root.isConnected||done)return;
   const k=Math.floor((time-start)/period);
   if(k>=6){done=true;finish(Array.from({length:6},(_,n)=>values[n]??-1));return}
   if(k>=0){
     if(k!==j){j=k;line.textContent=(k+1)+" / 6"+(g===11?" · Angin "+(q.marks[j]-50):"");press.disabled=false}
     const f=((time-start)%period)/period;
     val=g===11?lean:g===8?clamp122(50-49*Math.cos(f*Math.PI*2)):clamp122((k%2?1-f:f)*100);
     zone.style.left=(g===10?q.marks[j]:50)+"%";
     token.style.left=(g===11?clamp122(val+q.marks[j]-50):val)+"%";
   }
   requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
