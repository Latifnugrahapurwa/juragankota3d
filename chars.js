import {atelier} from './collection.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {cast,gestures,parseLook} from "./cast.js";
export const SHAPES=cast.map(([name,short],i)=>[i,short,name]);
export const TINTS=['#ce333b','#197bd5','#e8a61e','#8454cb','#00a682','#fb6c29','#e25396','#f3eee0'];

let pick=parseLook(null),pose=0,refresh=()=>{};
try{pick=parseLook(JSON.parse(localStorage.getItem("jk-look")))}catch{}
export const look=()=>({...pick});
export function picker(){
 const host=document.querySelector("#picker");
 host.innerHTML='<div class="portrait"><button aria-label="Karakter sebelumnya">‹</button><canvas width="260" height="240" id="mini"></canvas><button aria-label="Karakter berikutnya">›</button><b aria-live="polite"></b></div><div class="casting124"><select aria-label="Karakter"></select><select aria-label="Pratinjau pose"></select></div><p class="quote124"></p><div class="pick swatches"></div>';
 const row=host.lastElementChild,[who,action]=host.querySelectorAll("select");
 for(const [start,end,name] of [[8,18,"Kota hari ini"],[0,8,"Warisan budaya"]]){
   const group=document.createElement("optgroup");group.label=name;
   for(let n=start;n<end;n++)group.append(new Option(cast[n][0],n));who.append(group);
 }
 gestures.forEach((g,k)=>action.add(new Option(g,k)));
 function update(){
   const [name,,trait,line]=cast[pick.shape];
   who.value=pick.shape;action.value=pose;
   host.querySelector("b").textContent=trait+" · "+(pick.shape+1)+"/"+cast.length;
   host.querySelector("canvas").setAttribute("aria-label",name+" · "+gestures[pose]);
   host.querySelector("p").textContent="“"+line+"”";
   [...row.children].forEach((b,i)=>b.setAttribute("aria-pressed",i===pick.color));
   try{localStorage.setItem("jk-look",JSON.stringify(pick))}catch{}
   refresh();
 }
 who.onchange=()=>{pick.shape=+who.value;update()};
 action.onchange=()=>{pose=+action.value;update()};
 host.querySelectorAll(".portrait button").forEach((b,i)=>b.onclick=()=>{pick.shape=(pick.shape+(i?1:-1)+cast.length)%cast.length;update()});
 TINTS.forEach((color,i)=>{const b=document.createElement('button');b.style.background=color;b.title=['Merah','Biru','Kuning','Ungu','Hijau','Jingga','Merah muda','Putih'][i];b.setAttribute('aria-label',b.title);b.onclick=()=>{pick.color=i;update()};row.append(b)});
 update();
}

const ink="#231c26",cream="#ffefce",metal="#efb44e";
function pivot(parent,x,y,z){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
export function disposeFigure(root){
 const mats=new Set();
 root.traverse(m=>{if(!m.isMesh)return;if(!m.userData.sharedGeometry)m.geometry.dispose();mats.add(m.material)});
 mats.forEach(m=>m.dispose());root.clear();delete root.userData.actor;
}
export function figure(_,unused,root,id,color){
 const gold=metal,hair=ink,ivory=cream,skin=["#bb7046","#de9965","#925134","#c57b50","#b96c4b","#aa6041"][id%6];
 const detail=pivot(root,0,0,0),far=pivot(root,0,0,0),body=pivot(detail,0,.27,0),head=pivot(body,0,.33,0);
 const arm=[-1,1].map(s=>pivot(body,s*.167,.26,.02)),legs=pivot(detail,0,.23,0);
 const expression=pivot(head,0,.223,.245),brows=[-1,1].map(s=>pivot(head,.098*s,.277,.242));
 const mouth=pivot(head,0,.12,.254),phone=pivot(arm[1],0,-.211,.10),cash=pivot(arm[0],0,-.194,.1);
 // Variasi siluet tetap memakai rig dan aksesoris bersama.
 head.scale.set(.96+.025*(id%4),.975+.015*(id%5),1);
 body.scale.set(.94+.028*(id%5),.98+.018*(id%4),1);
 const groups=new Map();
 let node=detail;
 function build(geo,c,x,y,z,rx=0,ry=0,rz=0){
   const a=geo.index?geo.toNonIndexed():geo;
   a.rotateX(rx);a.rotateY(ry);a.rotateZ(rz);a.translate(x,y,z);
   const rgb=new T.Color(c),data=new Float32Array(a.attributes.position.count*3);
   for(let k=0;k<data.length;k+=3)rgb.toArray(data,k);
   a.setAttribute("color",new T.BufferAttribute(data,3));
   if(!groups.has(node))groups.set(node,[]);
   groups.get(node).push(a);
 }
 const o=(c,x,y,z,a,b=a,d=a,r=0)=>build(new T.SphereGeometry(1,16,10).scale(a,b,d),c,x,y,z,0,0,r);
 const box=(c,x,y,z,w,h,d,r=0)=>build(new T.BoxGeometry(w,h,d),c,x,y,z,0,0,r);
 const cyl=(c,y,a,b,h,z=0)=>build(new T.CylinderGeometry(a,b,h,28),c,0,y,z);
 const rod=(c,x,y,z,r,h,angle)=>build(new T.CylinderGeometry(r,r,h,12),c,x,y,z,0,0,angle);
 const loop=(c,y,r,w)=>build(new T.TorusGeometry(r,w,8,32),c,0,y,0,Math.PI/2);
 const fittings=new T.Group();
 atelier(fittings,color,skin);
 for(const m of [...fittings.children]){
   if(m.name==="skin"||m.name==="hair"){head.add(m);m.position.y=-.6}
   else if(m.name==="silk"){body.add(m);m.position.y=-.27}
   else detail.add(m);
 }
 loop(gold,.09,.33,.014);cyl(color,.127,.305,.325,.037);
 node=legs;
 for(const s of [-1,1]){o(id<8?hair:"#f1e3c7",s*.101,-.035,.046,.088,.054,.132);o(ink,s*.1,-.011,0,.07,.09,.086)}
 node=body;
 for(let k=0;k<12;k++){const a=k*Math.PI/6;o(gold,.202*Math.sin(a),.015,.161*Math.cos(a),.012,.022,.011)}
 for(let j=0;j<3;j++)o(gold,0,.185+j*.043,.145,.012);
 loop(gold,.31,.126,.013);
 for(const s of [-1,1]){
   node=arm[s<0?0:1];
   // Jari dan lipatan lengan digabung ke mesh lengan yang sudah mengikuti pose.
   const oval=(tone,x,y,z,w,h,d,tilt=0)=>build(new T.SphereGeometry(1,10,7).scale(w,h,d),tone,x,y,z,0,0,tilt);
   oval(color,s*.022,-.046,.014,.078,.115,.079,s*.21);
   oval(skin,s*.027,-.149,.057,.041,.077,.044);
   oval(color,s*.029,-.095,.041,.063,.046,.061);
   oval(gold,s*.029,-.119,.045,.059,.01,.06);
   oval(gold,s*.023,-.186,.076,.039,.011,.042);
   oval(skin,s*.021,-.21,.086,.037,.037,.043);
   for(let finger=0;finger<4;finger++){
     oval(skin,s*(.021-.003*finger),-.235+.004*Math.abs(finger-1),.058+.017*finger,.018,.023,.011,-s*.39);
   }
   oval(skin,-s*.005,-.209,.111,.016,.024,.016,-s*.52);
   node=head;
   o(skin,s*.248,.224,0,.046,.057,.04);
   o(hair,s*.233,.316,.04,.023,.081,.06);
   if([1,6,9,15,16].includes(id))o(gold,s*.255,.17,.032,.02,.04,.021);
   node=expression;
   o("#fff0d7",s*.095,0,0,.046,.026,.015);
   o("#502c20",s*.095,0,.013,.022,.024,.009);
   o(ink,s*.095,0,.02,.014,.017,.006);
   o("#ffffff",s*.095-.006,.008,.026,.005);
   node=brows[s<0?0:1];o(hair,0,0,0,.063,.01,.013);
 }
 node=body;
 // Lis dan motif silang di tepi kain.
 for(const side of [-1,1]){
   box(cream,side*.069,.256,.119,.028,.093,.017,-side*.46);
   for(let n=0;n<4;n++){
     const x=side*(.045+n*.034),z=.158-.038*n*n/9;
     box(id%2?cream:gold,x,.061,z,.021,.021,.009,Math.PI/4);
     box(ink,x,.061,z+.006,.009,.009,.005,Math.PI/4);
   }
 }
 node=mouth;
 build(new T.TorusGeometry(.064,.007,6,20,1.45),"#823927",0,.034,0,0,0,-2.296);
 node=phone;box(ink,0,0,.036,.113,.029,.186);box("#6ab7cf",0,.016,.036,.095,.009,.164);
 node=cash;for(let j=0;j<3;j++)box(j===1?"#fcdaa2":"#71ab8b",0,j*.013,.038,.154,.012,.086,j*.09);
 node=head;o(skin,0,.2,.26,.02,.042,.017);o(skin,0,.17,.269,.032,.019,.022);
 o(hair,0,.273,-.072,.253,.25,.214);
 // Accessoires use the original model coordinates.
 const hat=pivot(head,0,-.6,0);node=hat;
 const glasses=(shade=false)=>{
   for(const s of [-1,1]){
     build(new T.TorusGeometry(.071,.008,6,24),gold,s*.098,.822,.286);
     if(shade)o("#253245",s*.098,.822,.285,.069,.069,.009);
   }
   box(gold,0,.837,.284,.062,.01,.009);
 };
 const cap=c=>{o(c,0,1.036,0,.289,.154,.28);o(c,0,1.005,.23,.247,.025,.144);loop(gold,1.015,.278,.008)};
 const sash=(c)=>{node=body;box(c,0,.16,.166,.056,.411,.026,-.78);box(gold,0,.16,.185,.041,.044,.014);node=hat};
 const curls=(c,n)=>{for(let j=0;j<n;j++){const a=j*Math.PI*2/n;o(c,.205*Math.sin(a),1.039+.032*Math.cos(3*a),.185*Math.cos(a),.094,.105,.097)}};
 switch(id){
 case 0:
   cyl(hair,1.08,.228,.28,.205);loop(gold,1.012,.27,.018);o(gold,0,1.084,.253,.057,.07,.017);o(color,0,1.084,.27,.033);break;
 case 1:
   o(hair,0,1.12,-.19,.184);loop(gold,1.01,.27,.024);
   for(let i=-3;i<=3;i++){const x=i*.072;o(gold,x,1.125-Math.abs(x)*.3,.26-x*x*2,.044,.148-Math.abs(x)*.34,.024,-x*2);o(color,x,1.06,.29-x*x*2,.022)}break;
 case 2:
   cyl('#bd7739',1.14,.012,.41,.25);loop(gold,1.017,.402,.014);for(let k=1;k<=5;k++)loop('#835425',1.017+k*.036,.409-k*.057,.004);break;
 case 3:
   o(ivory,0,1.1,0,.305,.126,.285);cyl(hair,1.027,.274,.26,.07);o(hair,0,.995,.215,.224,.028,.175);o(gold,0,1.068,.273,.043);break;
 case 4:
   rod('#b96c33',0,.628,.251,.029,.72,-.27);for(let k=0;k<5;k++)o(hair,.055*k,.628-k*.015,.279,.009);loop(color,1.014,.269,.038);break;
 case 5:
   loop(color,1.012,.269,.046);o(color,-.247,1.072,0,.055,.158,.064,.58);o(gold,0,1.015,.305,.031);rod(hair,.247,.47,.175,.029,.58,-.42);rod(gold,.295,.59,.18,.015,.176,1.15);break;
 case 6:
   o(hair,0,1.12,-.125,.147);for(let i=0;i<6;i++)o(ivory,.212+Math.cos(i*1.047)*.058,1.01+Math.sin(i*1.047)*.058,.171,.039);o(gold,.212,1.01,.2,.035);
   o('#924127',0,.418,.205,.128,.11,.115);cyl(gold,.52,.075,.058,.058,.205);break;
 case 7:
   cyl(color,1.087,.21,.273,.151);loop(gold,1.017,.264,.023);
   rod('#914b2d',0,.43,.211,.108,.31,1.57);for(const s of [-1,1])rod(ivory,s*.157,.43,.211,.115,.023,1.57);break;
 
 case 8:
   cyl("#33211e",1.106,.209,.264,.17);loop("#976236",1.046,.259,.019);
   for(let k=0;k<7;k++)box(gold,(k-3)*.045,1.053,.27-.004*(k-3)**2,.023,.023,.009,Math.PI/4);
   o(hair,0,.738,.268,.08,.015,.012);sash("#9c502e");break;
 case 9:
   o("#873e34",0,1.13,-.15,.183);o("#873e34",-.13,1.004,.164,.151,.072,.1,.39);
   rod("#f8b645",.12,1.183,-.065,.015,.37,-.64);glasses();sash("#e98970");break;
 case 10:
   o("#00744e",0,1.028,-.025,.316,.245,.31);o("#17232f",0,.998,.19,.294,.081,.16);
   for(const s of [-1,1]){o("#009769",s*.258,.881,0,.067,.152,.154);o(ivory,s*.31,.89,.016,.017,.068,.081)}
   box(ivory,0,1.18,.202,.038,.133,.04);sash("#113e34");break;
 case 11:
   curls(hair,9);glasses();node=body;
   for(const s of [-1,1])box("#477fa3",s*.042,.24,.158,.016,.18,.016,-s*.4);
   box(ivory,0,.135,.178,.099,.115,.016);box("#245489",0,.158,.19,.063,.024,.01);break;
 case 12:
   cyl(ink,1.105,.232,.255,.143);loop(gold,1.06,.253,.007);glasses();
   for(const s of [-1,1])o(hair,s*.04,.736,.269,.053,.017,.015,-s*.22);
   node=body;build(new T.TorusGeometry(.05,.009,7,24),gold,.105,.14,.16);
   for(let k=0;k<3;k++)rod(gold,.084+k*.03,.064,.172,.009,.109,.16*k);break;
 case 13:
   o(ink,0,1.054,.08,.262,.138,.202,.24);glasses(true);
   node=body;for(const s of [-1,1])box("#172c39",s*.079,.227,.161,.066,.205,.025,-s*.44);
   box(gold,-.101,.234,.184,.037,.037,.021,.78);break;
 case 14:
   cap("#943835");
   build(new T.TorusGeometry(.279,.023,8,36,Math.PI),ink,0,.872,0);
   for(const s of [-1,1]){o(ink,s*.27,.862,0,.064,.104,.089);o(gold,s*.318,.863,.023,.022,.061,.057)}
   sash("#254257");break;
 case 15:
   o("#843642",0,.929,-.103,.302,.32,.254);loop("#dc8b46",1.03,.277,.037);
   o("#843642",0,1.127,.035,.265,.135,.194);o(gold,.172,1.06,.226,.045);
   node=body;for(let j=-3;j<=3;j++)o(gold,j*.034,.187+j*j*.007,.17,.021);break;
 case 16:
   for(const s of [-1,1]){o("#572934",s*.23,1.116,-.084,.125);o("#572934",s*.24,.976,.112,.071,.18,.082)}
   loop("#ec8b97",1.032,.273,.024);o(ivory,0,1.046,.28,.041);sash("#ce7191");break;
 case 17:
   curls("#754830",10);glasses();node=body;
   for(let j=-4;j<=4;j++)o(gold,j*.031,.161+j*j*.006,.173,.013);
   o(gold,0,.126,.174,.058,.062,.014);box(ink,0,.128,.193,.037,.037,.011,.785);break;
 }
 // Properti kecil untuk gerak khas, satu mesh tambahan saat dipakai.
 const prop=pivot(arm[1],0,-.21,.11);node=prop;
 if(id===8){
   build(new T.CylinderGeometry(.058,.04,.108,16),ivory,0,0,.043,Math.PI/2);
   build(new T.CylinderGeometry(.051,.051,.008,16),"#753c19",0,0,.097,Math.PI/2);
   build(new T.TorusGeometry(.03,.009,6,14),gold,.06,0,.05,Math.PI/2);
 }else if(id===9||id===11){
   box(ink,0,0,.076,.246,.025,.219);box("#9de1d6",0,.016,.076,.209,.006,.18);
   if(id===11)box("#47505a",0,-.086,-.021,.246,.17,.014);
   else rod(gold,.08,.027,.058,.007,.18,.22);
 }else if(id===12){
   build(new T.TorusGeometry(.058,.008,6,16),gold,0,0,.06);
   for(let j=-1;j<=1;j++){rod(gold,j*.028,-.086,.06,.009,.104,j*.2);box(gold,j*.028,-.127,.06,.035,.014,.014)}
 }else if(id===14){
   build(new T.CylinderGeometry(.101,.052,.077,16),"#b24f40",0,0,.06,Math.PI/2);
   for(let j=-2;j<=2;j++)build(new T.TorusGeometry(.053,.007,5,14),"#ffda7e",.008*j,0,.103+.003*j);
 }else if(id===15){
   for(let j=-2;j<=2;j++)box(j%2?"#86c596":"#f3cd78",j*.032,0,.063,.092,.007,.174,.17*j);
 }else if([10,16,17].includes(id)){
   box(ink,0,0,.05,.108,.023,.189);
   for(let j=-2;j<=2;j++)box(id===17?"#ff7363":"#66ddba",j*.018,.013,.045,.012,.004,.086-.023*j);
 }
 prop.visible=false;
 node=far;
 build(new T.CylinderGeometry(.3,.35,.13,12),color,0,.08,0);
 build(new T.CylinderGeometry(.14,.235,.405,12),color,0,.377,0);
 build(new T.SphereGeometry(.254,12,8),skin,0,.825,.025);
 build(new T.SphereGeometry(1,12,6).scale(.27,.15,.254),id===10?"#00744e":hair,0,1.01,0);
 for(const s of [-1,1])build(new T.SphereGeometry(.029,6,5),ink,.094*s,.825,.256);
 build(new T.CylinderGeometry(.274,.274,.04,12),gold,0,1,0);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.045});
 const polish=new T.MeshStandardMaterial({vertexColors:true,roughness:.18,metalness:.12});
 for(const [part,bin] of groups){
   const g=mergeGeometries(bin),m=new T.Mesh(g,part===expression?polish:mat);m.castShadow=m.receiveShadow=true;part.add(m);
   bin.forEach(a=>a.dispose());
 }
 root.scale.setScalar(1.1);far.visible=false;
 root.userData.actor={id,detail,far,body,head,arm,legs,expression,brows,mouth,cash,phone,prop,action:0,until:0,started:0};
 poseActor(root,0,0);
}

export function poseActor(root,k,t,power=1){
 const {body,head,arm,legs,expression,brows,mouth,cash,phone,id}=root.userData.actor;
 const beat=Math.sin(t*cast[id][4]*7)*power, breath=Math.sin(t*2.4+id)*power;
 const sad=[2,4,7].includes(k);
 body.position.y=.27+(root.userData.actor.lift||0)+.007*breath+(k===1?.075*Math.abs(beat):k===7?-.077:0);
 body.rotation.x=k===7?.27:k===3?-.13+.13*beat:k===8?.13:0;
 legs.rotation.x=k===7?-1.2:0;
 head.rotation.set(k===6?.36:sad?.18:k===3?-.22:k===5?.21:0,k===4?.22*beat:k===6?.29:.11*breath,k===2?.14*beat:.033*breath);
 expression.scale.y=k===3?.18:power&&((t+id)%4.1)<.12?.07:1;
 mouth.scale.y=sad?-1:k===3?1.7:1;
 phone.visible=k===6;cash.visible=k===5;
 for(let j=0;j<2;j++){
   const s=j?1:-1;
   brows[j].rotation.z=s*(k===4?.49:sad?-.37:.07);
   const [x,z]=[[0,.1+.04*breath],[-.6,2.45+.31*beat],[-.18,2.81],[-1+.23*beat,.36],[-.3,.7+.19*beat],[-1.25+j*.31*beat,-.29],j?[-1.57,.04]:[0,.14],[-.77,.17],j?[-1.17+.22*beat,.03]:[0,.12],[-1.53+s*.18*beat,.2]][k];
   arm[j].rotation.set(x,0,s*z);
 }
}
export function cue(root,k,ms){
 const a=root?.userData.actor;if(!a)return;
 a.action=k;a.until=performance.now()+ms;a.next=0;
}
export function tickActor(root,t,d2,low,still,active,struggling){
 const a=root.userData.actor;if(!a||!root.visible)return;
 if(t<a.next)return;
 a.next=t+(low?83:42);
 const acting=t<a.until;
 const idle=!still&&!active&&!acting&&!struggling&&(t/1000+a.id*3)%21<3.6;
 const near=active||acting||d2<(low?484:1296)||(!low&&idle);
 a.detail.visible=near;a.far.visible=!near;
 if(!near)return;
 const time=t/1000;
 const joints=[a.body.rotation,a.head.rotation,a.arm[0].rotation,a.arm[1].rotation,a.legs.rotation];
 const prev=joints.map(v=>[v.x||0,v.y||0,v.z||0]),height=a.body.position.y;
 poseActor(root,acting?a.action:struggling?7:idle&&a.id<8?6:0,still?1:time,still?0:1);
 a.prop.visible=idle&&a.id>=8&&a.id!==13;
 if(idle&&a.id>=8){
   const w=Math.sin(time*cast[a.id][4]*4),left=a.arm[0].rotation,right=a.arm[1].rotation;
   a.head.rotation.x=.22;
   right.set(-1.34,0,-.36);
   switch(a.id){
     case 8:right.x=-1.76+.19*w;a.head.rotation.x=.1*w;break;
     case 9:left.set(-1.4,.18*w,.48);break;
     case 10:a.head.rotation.y=.31+.09*w;break;
     case 11:left.set(-1.15+.12*w,0,.45);break;
     case 12:right.z=.3*w;a.head.rotation.z=-.12*w;break;
     case 13:right.set(-.48,0,2.88+.14*w);a.head.rotation.x=-.07;break;
     case 14:left.set(-1.52+.4*w,0,.28);a.head.rotation.x=.27+.12*w;break;
     case 15:right.set(-1.66,.55*w,.43);break;
     case 16:right.set(-2.15,.42,.53);a.head.rotation.set(-.18,.48,.16*w);break;
     case 17:left.set(-.7,0,2.65);a.head.rotation.y=.22*w;break;
   }
 }
 // Amortisasi gerakan sendi dengan waktu nyata, independen dari FPS.
 const blend=still?1:1-Math.exp(-Math.min(120,t-(a.lastFrame??t-100))/115);
 a.lastFrame=t;
 joints.forEach((v,j)=>{const [x,y,z]=prev[j];v.set(x+(v.x-x)*blend,y+(v.y-y)*blend,z+(v.z-z)*blend)});
 a.body.position.y=height+(a.body.position.y-height)*blend;
}
let finishPortrait=null,portraitVersion=0;
export function portraitFinish(fn){finishPortrait=fn;portraitVersion++;refresh()}
export let snapshot=()=>null;
export function portrait(renderer,env){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(29,260/240,.1,12),target=new T.WebGLRenderTarget(260,240,{colorSpace:T.SRGBColorSpace});
 const ctx=document.querySelector('#mini').getContext('2d'),buf=new Uint8Array(260*240*4);
 scene.environment=env;
 const key=new T.DirectionalLight(0xffe4ca,2.5);key.position.set(2,4,4);scene.add(key,new T.HemisphereLight(0xfff4e1,0xb4a689,1.25));
 cam.position.set(.84,1.19,3.01);cam.lookAt(0,.74,0);
 const cache=new Map();
 snapshot=(shape,color,k,ctx)=>{
   const key=shape+":"+color+":"+k+":"+portraitVersion;
   if(cache.has(key)){ctx.putImageData(cache.get(key),0,0);return}
   const g=new T.Group();figure(T,null,g,shape,color);poseActor(g,k,1,0);finishPortrait?.(g);scene.add(g);
   const prior=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();renderer.setClearAlpha(0);
   renderer.setRenderTarget(target);renderer.render(scene,cam);renderer.readRenderTargetPixels(target,0,0,260,240,buf);
   renderer.setRenderTarget(prior);renderer.setClearAlpha(alpha);
   const img=ctx.createImageData(260,240);
   for(let y=0;y<240;y++)img.data.set(buf.subarray(y*1040,(y+1)*1040),(239-y)*1040);
   if(cache.size>=12)cache.delete(cache.keys().next().value);
   cache.set(key,img);
   ctx.putImageData(img,0,0);scene.remove(g);disposeFigure(g);
 };
 refresh=()=>snapshot(pick.shape,TINTS[pick.color],pose,ctx);refresh();
}
