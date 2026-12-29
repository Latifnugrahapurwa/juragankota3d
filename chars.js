import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const SHAPES=['Punggawa','Penari','Petani','Nakhoda','Pemain Suling','Pendekar','Perajin','Penabuh'].map((s,i)=>[i,['Pu','Pe','Pt','Na','Su','Pd','Pr','Tb'][i],s]);
export const TINTS=['#ce333b','#197bd5','#e8a61e','#8454cb','#00a682','#fb6c29','#e25396','#f3eee0'];
const pick={shape:0,color:0};
try{const v=JSON.parse(localStorage.getItem('jk-look'));for(const k of Object.keys(pick))if(Number.isInteger(v?.[k])&&v[k]>=0&&v[k]<8)pick[k]=v[k]}catch{}
export const look=()=>({...pick});
let refresh=()=>{};
export function picker(){
 const host=document.querySelector('#picker');
 host.innerHTML='<div class="portrait"><button aria-label="Pion sebelumnya">‹</button><canvas width="260" height="240" id="mini"></canvas><button aria-label="Pion berikutnya">›</button><b aria-live="polite"></b></div><div class="pick swatches"></div>';
 const row=host.lastElementChild;
 function update(){
   host.querySelector('b').textContent=SHAPES[pick.shape][2]+'   ·   '+(pick.shape+1)+'/8';
   [...row.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===pick.color));
   try{localStorage.setItem('jk-look',JSON.stringify(pick))}catch{}
   refresh();
 }
 host.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{pick.shape=(pick.shape+(i?1:7))%8;update()});
 TINTS.forEach((color,i)=>{const b=document.createElement('button');b.style.background=color;b.title=['Merah','Biru','Kuning','Ungu','Hijau','Jingga','Merah muda','Putih'][i];b.setAttribute('aria-label',b.title);b.onclick=()=>{pick.color=i;update()};row.append(b)});
 update();
}
// Figur keramik berlapis glasir, digabung per bahan agar hanya dua draw call per pion.
export function figure(_,unused,root,id,color){
 const bins=[[],[]],gold='#e0a04a',hair='#20161b',skin=['#c57d4d','#e3a46a','#99532e','#be7846'][id%4],ivory='#ffe9c3';
 const build=(geo,c,x,y,z,rx=0,ry=0,rz=0)=>{
   const a=geo.index?geo.toNonIndexed():geo;
   a.rotateX(rx);a.rotateY(ry);a.rotateZ(rz);a.translate(x,y,z);
   const data=new Float32Array(a.attributes.position.count*3),rgb=new T.Color(c);
   for(let i=0;i<data.length;i+=3)rgb.toArray(data,i);
   a.setAttribute('color',new T.BufferAttribute(data,3));bins[Number(c===gold)].push(a);
 };
 const o=(c,x,y,z,a,b=a,d=a,r=0)=>build(new T.SphereGeometry(1,20,14).scale(a,b,d),c,x,y,z,0,0,r);
 const cyl=(c,y,a,b,h,z=0)=>build(new T.CylinderGeometry(a,b,h,36),c,0,y,z);
 const rod=(c,x,y,z,r,h,angle)=>build(new T.CylinderGeometry(r,r,h,16),c,x,y,z,0,0,angle);
 const loop=(c,y,r,w)=>build(new T.TorusGeometry(r,w,8,40),c,0,y,0,Math.PI/2);
 cyl(hair,.052,.325,.355,.104);loop(gold,.09,.33,.022);cyl(color,.125,.3,.33,.05);
 for(const s of [-1,1])o(hair,.104*s,.185,.04,.092,.065,.13);
 cyl(color,.385,.142,.216,.34);loop(gold,.24,.21,.014);loop(gold,.43,.175,.018);
 for(let i=0;i<16;i++){const a=i*Math.PI/8;o(gold,.195*Math.sin(a),.306,.195*Math.cos(a),.016,.031,.016)}
 o(color,0,.52,0,.195,.15,.158);o(ivory,0,.58,.02,.164,.06,.155);
 for(const s of [-1,1]){
   o(color,s*.192,.48,.06,.08,.132,.085,s*.28);
   o(skin,s*(id===4 ? .14:.175),id===4 ? .59:.411,.167,.06,.072,.062);
   o(skin,s*.249,.824,0,.047,.066,.04);
   if(id%2)o(gold,s*.254,.765,.02,.019,.039,.02);
 }
 o(hair,0,.876,-.04,.278,.287,.262);
 o(skin,0,.827,.043,.254,.238,.232);
 for(const s of [-1,1]){
  o(hair,s*.097,.838,.252,.026,.04,.016);
  o('#ffffff',s*.097-.006,.853,.266,.007);
  o(hair,s*.097,.907,.238,.052,.012,.013,-s*.14);
  o('#b55942',s*.147,.782,.221,.031,.013,.012);
 }
 o(skin,0,.794,.271,.021,.023,.019);
 build(new T.TorusGeometry(.047,.006,6,16,1.9),hair,0,.763,.253,0,0,-2.52);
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
   rod('#914b2d',0,.43,.211,.108,.31,1.57);for(const s of [-1,1])rod(ivory,s*.157,.43,.211,.115,.023,1.57);
 }
 for(const [k,b] of bins.entries()){
   const geom=mergeGeometries(b),material=new T.MeshStandardMaterial({vertexColors:true,metalness:k ? .78 : .07,roughness:k ? .24 : .36});
   const m=new T.Mesh(geom,material);m.castShadow=m.receiveShadow=true;root.add(m);
   b.forEach(a=>a.dispose());
 }
 root.scale.setScalar(1.1);
}
export function portrait(renderer,env){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(29,260/240,.1,12),target=new T.WebGLRenderTarget(260,240,{colorSpace:T.SRGBColorSpace});
 const ctx=document.querySelector('#mini').getContext('2d'),buf=new Uint8Array(260*240*4);
 scene.environment=env;
 const key=new T.DirectionalLight(0xffe4ca,2.5);key.position.set(2,4,4);scene.add(key,new T.HemisphereLight(0xfff4e1,0xb4a689,1.25));
 cam.position.set(.84,1.19,3.01);cam.lookAt(0,.74,0);
 refresh=()=>{
   const g=new T.Group();figure(T,null,g,pick.shape,TINTS[pick.color]);scene.add(g);
   const prior=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();renderer.setClearAlpha(0);
   renderer.setRenderTarget(target);renderer.render(scene,cam);renderer.readRenderTargetPixels(target,0,0,260,240,buf);
   renderer.setRenderTarget(prior);renderer.setClearAlpha(alpha);
   const img=ctx.createImageData(260,240);
   for(let y=0;y<240;y++)img.data.set(buf.subarray(y*1040,(y+1)*1040),(239-y)*1040);
   ctx.putImageData(img,0,0);scene.remove(g);g.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});
 };refresh();
}
