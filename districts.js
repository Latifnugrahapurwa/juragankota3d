import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {surface} from "./collection.js";

// Miniatur terinspirasi arsitektur kawasan, bukan replika bangunan tertentu.
const style=name=>name==="DKI Jakarta"?"metro":name==="Aceh"?"krong":
 /Sumatera Utara/.test(name)?"bolon":/Maluku/.test(name)?"baileo":
 /Sulawesi Utara/.test(name)?"walewangko":name==="Sumatera Barat"?"gadang":
 name==="Sulawesi Selatan"?"tongkonan":name==="Bali"?"meru":
 /Papua Pegunungan|Papua Tengah/.test(name)?"honai":
 /Kalimantan/.test(name)?"panjang":/Jawa|Yogyakarta|Banten/.test(name)?"joglo":
 /Nusa Tenggara/.test(name)?"menara":"panggung";
const cream=0xffebc6, teak=0x823f27,brass=0xefbc65,slate=0x293842,red=0xaf4227;
function model(kind){
 const solid=[],glass=[];
 function add(geo,color,x,y,z,rz=0,rx=0){
   const g=geo.index?geo.toNonIndexed():geo;
   if(g!==geo)geo.dispose();
   g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);
   if(color===null){glass.push(g);return}
   const data=new Float32Array(g.attributes.position.count*3),c=new T.Color(color);
   for(let j=0;j<data.length;j+=3){
     // Oklusi statis untuk alas dan sisi bawah ornamen.
     const n=j/3,h=g.attributes.position.getY(n);
     const ao=(.72+.28*Math.min(1,Math.max(0,h*6)))*(g.attributes.normal.getY(n)<-.5?.68:1);
     data[j]=c.r*ao;data[j+1]=c.g*ao;data[j+2]=c.b*ao;
   }
   g.setAttribute("color",new T.BufferAttribute(data,3));solid.push(g);
 }
 const b=(color,x,y,z,w,h,d,rz,rx)=>add(new T.BoxGeometry(w,h,d),color,x,y,z,rz,rx);
 function hip(y,w,h,tint,tip=.35){
   const g=new T.CylinderGeometry(tip,1,h,4);
   g.rotateY(Math.PI/4);g.scale(w*.7071,1,.46);
   add(g,tint,0,y+h/2,0);b(brass,0,y,0,w,.024,.66);
 }
 function facade(y,w,n){
   b(cream,0,y+.147,0,w,.3,.45);
   b(teak,0,y,0,w+.07,.04,.51);
   for(let i=0;i<n;i++){
     const x=w*((i+.5)/n-.5);
     b(teak,x,y+.15,.235,w/n-.034,.235,.03);
     b(null,x,y+.15,.255,w/n-.07,.19,.018);
     b(brass,x,y+.15,.267,.012,.19,.009);
     b(teak,x,y+.15,-.23,w/n-.04,.19,.03);
   }
 }
 if(kind==="frame"){
   for(const x of [-.73,0,.73])for(const z of [-.32,.32])b(brass,x,.68,z,.019,1.36,.019);
   for(let i=0;i<4;i++)b(teak,0,.18+i*.35,.32,1.53,.03,.09);
   for(const x of [-.36,.36])b(brass,x,.68,.32,.021,1.52,.02,x>0?.48:-.48);
 }else{
   b(slate,0,.025,0,1.45,.05,.6);
   if(kind==="lot"){
     for(let n=-4;n<=4;n++)b(teak,n*.16,.123,-.11,.055,.2,.045);
     b(brass,0,.158,-.095,1.4,.035,.035);
     b(teak,0,.21,.05,.045,.38,.045);b(cream,0,.35,.06,.46,.16,.045);
     b(red,0,.35,.09,.35,.045,.01);
   }else if(kind==="stall"){
     b(teak,0,.21,0,1.05,.35,.39);b(null,0,.28,.207,.92,.17,.025);
     for(let i=-4;i<=4;i++)b(i%2?red:cream,i*.14,.47,.04,.14,.052,.58,0,.23);
     b(brass,0,.17,.26,1.16,.04,.12);
     for(let i=-3;i<=3;i++)add(new T.SphereGeometry(.046,8,5),i%2?0xe88c25:0x739749,i*.122,.22,.26);
   }else if(kind==="honai"){
     for(const x of [-.35,.35]){
       add(new T.CylinderGeometry(.248,.265,.37,18),teak,x,.228,0);
       add(new T.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2).scale(.35,.37,.31),0xa37137,x,.39,0);
       b(null,x,.18,.256,.14,.26,.035);
       for(let n=0;n<4;n++)add(new T.CylinderGeometry(.326-n*.023,.35-n*.023,.045,20).scale(1,1,.9),n%2?0xbb8b51:0x845531,x,.41+n*.052,0);
     }
   }else if(["metro","hotel","ruko"].includes(kind)){
     const n=kind==="metro"?5:kind==="hotel"?3:2;
     for(let j=0;j<n;j++)facade(.07+.31*j,j>2?.75:1.18,j>2?3:5);
     if(n===2)hip(.7,1.38,.19,red);
     else{
       b(slate,0,.07+.31*n,0,n===5?.87:1.32,.08,.57);
       b(brass,0,.14+.31*n,0,.56,.08,.32);
       if(n===5)b(brass,0,1.94,0,.04,.52,.04);
     }
     b(red,0,.358,.25,1.36,.04,.18,0,.17);
   }else{
     for(let i=-2;i<=2;i++)for(const z of [-.175,.175])b(teak,i*.26,.19,z,.047,.34,.046);
     if(kind==="baileo"){
       for(let j=-3;j<=3;j++)for(const side of [-1,1])b(teak,j*.182,.476,.185*side,.037,.31,.04);
       b(teak,0,.324,0,1.36,.06,.5);
     }else facade(.31,1.19,5);
     for(let n=-5;n<=5;n++){
       b(n%2?red:brass,n*.111,.286,.245,.054,.054,.022,Math.PI/4);
       b(teak,n*.111,.286,.262,.021,.021,.008,Math.PI/4);
     }
     if(kind==="walewangko")for(const side of [-1,1]){
       b(teak,side*.42,.165,.268,.47,.045,.114,side*.61);
       b(brass,side*.42,.245,.297,.47,.018,.014,side*.61);
     }
     for(let n=0;n<4;n++)b(teak,0,.09+n*.056,.283-n*.04,.28,.06,.095);
     if(kind==="gadang"||kind==="tongkonan"){
       const rise=kind==="gadang"?.45:.28;
       for(let i=-7;i<=7;i++){
         const u=i/7,y=.63+rise*Math.pow(Math.abs(u),3),r=Math.atan(3*rise*u*Math.abs(u)/.7);
         for(const side of [-1,1])b(kind==="gadang"?slate:red,i*.098,y+.128,.15*side,.113/Math.cos(r),.052,.43,r,side*.75);
         b(brass,i*.098,y+.28,0,.115/Math.cos(r),.036,.065,r);
       }
     }else if(kind==="krong"||kind==="bolon"||kind==="baileo"||kind==="walewangko"){
       const rise=kind==="bolon"?.48:kind==="krong"?.36:.26;
       for(let n=-8;n<=8;n++){
         const u=n/8,curve=kind==="bolon"?.23*u*u:0;
         for(const sign of [-1,1]){
           b(kind==="baileo"?teak:kind==="bolon"?slate:red,n*.084,.64+rise/2+curve,.176*sign,.093,.045,Math.hypot(.35,rise),0,sign*Math.atan2(rise,.35));
           if(n%2===0)b(brass,n*.084,.64+curve,.34*sign,.035,.072,.025);
         }
         b(brass,n*.084,.65+rise+curve,0,.09,.041,.05);
       }
       if(kind==="krong")for(const side of [-1,1])b(teak,side*.58,.77,0,.09,.34,.28);
     }else if(kind==="meru"){
       for(let i=0;i<4;i++)hip(.63+i*.21,1.36-i*.24,.22,slate,.18);
       b(brass,0,1.5,0,.06,.22,.06);
     }else{
       hip(.62,1.42,kind==="panjang"?.42:.24,kind==="panjang"?slate:red,.58);
       if(kind==="joglo"||kind==="menara")hip(.86,.85,kind==="menara"?.75:.34,teak,.12);
       if(kind==="panggung")b(brass,0,.89,0,1.15,.06,.09);
     }
   }
 }
 return [solid,glass].map(parts=>{
   if(!parts.length)return null;
   const g=mergeGeometries(parts);parts.forEach(p=>p.dispose());return g;
 });
}
export function districts(scene,TILES,xz,houses,marks){
 const stone=surface("plaster",0xffffff,.72);stone.vertexColors=true;
 const windowMat=new T.MeshPhysicalMaterial({color:0x234353,metalness:.38,roughness:.14,clearcoat:.78,clearcoatRoughness:.13,emissive:0xffb45b});
 const timber=surface("timber",0xffffff,.62);timber.vertexColors=true;
 // Variasi lampu per jendela mengikuti koordinat fasad dan instans.
 windowMat.onBeforeCompile=shader=>{
   shader.vertexShader="varying vec3 vWindow;\n"+shader.vertexShader.replace("#include <begin_vertex>",
   "#include <begin_vertex>\n vWindow=(instanceMatrix*vec4(position,1.0)).xyz;");
   shader.fragmentShader="varying vec3 vWindow;\n"+shader.fragmentShader.replace("#include <emissivemap_fragment>",
   `#include <emissivemap_fragment>
    vec2 cell=floor(vWindow.xy*vec2(4.,3.2)+vec2(0.5,0.0));
    float lit=fract(sin(dot(cell,vec2(12.9898,78.233))+floor(vWindow.z)*3.)*43758.5453);
    totalEmissiveRadiance*=mix(vec3(.035),mix(vec3(.71,.86,1.),vec3(1.,.78,.42),lit),smoothstep(.24,.36,lit));`);
 };
 const metal=new T.MeshStandardMaterial({metalness:.49,roughness:.31});
 const batches=new Set(),dummy=new T.Object3D();
 function batch(key,geometry,material){
   const mesh=new T.InstancedMesh(geometry,material,38);
   mesh.frustumCulled=false;mesh.count=0;mesh.castShadow=material!==windowMat;mesh.receiveShadow=true;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);return mesh;
 }
 const plates=batch("tag",new RoundedBoxGeometry(1.73,.1,.15,2,.035),metal);
 const locks=batch("gadai",new T.BoxGeometry(.102,.03,.137),new T.MeshStandardMaterial({color:0xf1a24a,metalness:.38,roughness:.33}));
 const repos=new Map();
 function load(key){
   if(!repos.has(key)){
     const wall=["ruko","hotel","metro","lot","frame"].includes(key)?stone:timber;
     const meshes=model(key).map((g,j)=>g&&batch(key,g,j?windowMat:wall)).filter(Boolean);
     repos.set(key,meshes);for(const m of meshes)batches.add(m);
   }
   return repos.get(key);
 }
 const scaffolds=load("frame");
 let code="",dirty=true,animating=false;
 function sync(s,colors){
   const key=JSON.stringify([s.owner,s.level,s.pledge,colors]);
   if(key===code)return;code=key;dirty=true;
   TILES.forEach((t,i)=>{
     const o=s.owner[i];
     if(o==null){delete houses[i];delete marks[i];return}
     const lv=s.level[i]||0;
     if(houses[i]?.userData.lv!==lv){
       const g=houses[i]=new T.Group();
       g.userData={lv,meshes:load(["lot","stall","ruko","hotel",style(t.name)][lv])};
     }
     const mark=marks[i]??=new T.Group();
     mark.userData.tint=new T.Color(s.pledge[i]?0x575256:colors[o]);
     mark.userData.pledge=!!s.pledge[i];
   });
 }
 function draw(hour,low,brightness=1){
   windowMat.emissiveIntensity=brightness*[.03,.54,1.28,.14][hour];
   if(!dirty&&!animating)return;
   dirty=animating=false;plates.count=locks.count=0;
   batches.forEach(m=>m.count=0);
   for(const key of Object.keys(houses)){
     const i=+key,[x,z]=xz(i),g=houses[i],mark=marks[i];
     dummy.position.set(x,.258,z+.855);dummy.scale.set(mark.scale.x,1,1);dummy.updateMatrix();
     plates.setColorAt(plates.count,mark.userData.tint);plates.setMatrixAt(plates.count++,dummy.matrix);
     if(mark.userData.pledge){
       dummy.position.y=.316;dummy.updateMatrix();locks.setMatrixAt(locks.count++,dummy.matrix);
     }
     if(mark.scale.x<1)animating=true;
     dummy.position.set(x,.21,z-.617);
     if(g.userData.building&&!low){
       dummy.scale.set(1,1,1);dummy.updateMatrix();
       for(const m of scaffolds)m.setMatrixAt(m.count++,dummy.matrix);
     }
     dummy.scale.set(1,g.scale.y,1);dummy.updateMatrix();
     for(const m of g.userData.meshes)m.setMatrixAt(m.count++,dummy.matrix);
     if(g.userData.building)animating=true;
   }
   for(const m of [...batches,plates,locks]){
     m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=true;
   }
   if(plates.instanceColor)plates.instanceColor.needsUpdate=true;
 }
 return {sync,draw,invalidate(){dirty=true}};
}
