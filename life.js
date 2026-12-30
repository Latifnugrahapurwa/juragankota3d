import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Komponen kecil dibatik warna vertex dan digabung sebelum masuk scene.
function atelier(){
 const parts=[];
 function add(g,c,x,y,z,rz=0,rx=0,ry=0){
   const a=g.index?g.toNonIndexed():g;
   a.rotateX(rx);a.rotateY(ry);a.rotateZ(rz);a.translate(x,y,z);
   const f=new Float32Array(a.attributes.position.count*3),v=new T.Color(c);
   for(let i=0;i<f.length;i+=3)v.toArray(f,i);
   a.setAttribute('color',new T.BufferAttribute(f,3));parts.push(a);
 }
 const box=(c,x,y,z,w,h,d,r=0)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,r);
 const orb=(c,x,y,z,w,h=w,d=w,r=0)=>add(new T.SphereGeometry(1,12,9).scale(w,h,d),c,x,y,z,r);
 const rod=(c,x,y,z,w,h,r=0)=>add(new T.CylinderGeometry(w,w,h,12),c,x,y,z,r);
 const tube=(c,p,r)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(x=>new T.Vector3(...x))),14,r,7,false),c,0,0,0);
 function done(metalness=.1){
   const m=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness,side:T.DoubleSide}));
   m.castShadow=m.receiveShadow=true;parts.forEach(g=>g.dispose());return m;
 }
 return {add,box,orb,rod,tube,done};
}
const dark=0x211d22,brass=0xe3a443,wood=0x77402a,white=0xffefd0,red=0xa32f24;
function vehicle(bajaj){
 const {box,orb,rod,add,tube,done}=atelier();
 const c=bajaj?0xdf5c1e:0x237772;
 for(const [x,z] of [[.73,0],[-.47,.45],[-.47,-.45]]){
   add(new T.TorusGeometry(.256,bajaj ? .078:.034,10,24),dark,x,.33,z);
   if(bajaj) add(new T.CylinderGeometry(.19,.19,.12,20),0xbab4a3,x,.33,z,0,Math.PI/2);
   else for(let j=0;j<10;j++)rod(0xbec1b7,x,.33,z,.008,.5,j*.314);
   orb(brass,x,.33,z,.064);
 }
 box(c,-.15,.47,0,1.28,.17,.79);box(dark,-.27,.66,0,.51,.14,.77);
 box(c,-.6,.82,0,.12,.56,.79);
 for(const s of [-1,1]){
   box(c,-.29,.67,s*.397,.72,.27,.045);
   tube(brass,[[-.67,.84,s*.39],[-.63,1.44,s*.4],[.11,1.47,s*.39],[.32,.74,s*.39]],.025);
   box(white,-.29,.645,s*.423,.67,.031,.024);
 }
 if(bajaj){
   box(c,.43,.76,0,.42,.48,.78);box(0x304658,.45,1.19,0,.055,.52,.74,.22);
   orb(dark,-.07,1.46,0,.81,.116,.51);
   for(const s of [-1,1])orb(white,.65,.78,s*.25,.055,.083,.08);
 }else{
   orb(red,-.23,1.44,0,.66,.142,.52);rod(dark,.62,.73,0,.041,.81,.28);
   box(brass,.54,1.09,0,.06,.06,.6);
   orb(0x345678,.29,.94,0,.15,.28,.16,.22);orb(0xaf7042,.35,1.27,0,.127);
   add(new T.ConeGeometry(.23,.14,18),0xc89843,.35,1.4,0);
 }
 return done(.22);
}
function pinisi(){
 const {box,rod,tube,add,done}=atelier();
 const hull=new T.Shape();hull.moveTo(-2.45,.65);hull.quadraticCurveTo(-1.45,.16,2.45,.65);hull.lineTo(1.63,-.05);hull.lineTo(-1.64,-.05);hull.closePath();
 add(new T.ExtrudeGeometry(hull,{depth:.83,bevelThickness:.06,bevelSize:.05,bevelSegments:3}),wood,0,0,-.415);
 box(wood,0,.44,0,3.82,.1,.86);box(white,-1.32,.7,0,.82,.44,.62);box(red,-1.32,.95,0,.94,.085,.76);
 for(const s of [-1,1]){
   tube(brass,[[-2.41,.65,s*.485],[0,.46,s*.485],[2.43,.65,s*.485]],.035);
   tube(white,[[-2.13,.4,s*.485],[0,.22,s*.485],[2.16,.4,s*.485]],.035);
   for(let i=-5;i<=5;i++)rod(brass,.32*i,.57,s*.43,.012,.21);
 }
 function sail(points,c){
   const shape=new T.Shape(points.map(p=>new T.Vector2(...p)));
   const geo=new T.ShapeGeometry(shape,8),v=geo.attributes.position;
   for(let i=0;i<v.count;i++)v.setZ(i,.06*Math.sin(v.getX(i)*3));
   geo.computeVertexNormals();add(geo,c,0,0,.05);
 }
 for(const [x,h] of [[-.64,3.32],[.8,3.84]]){
   rod(wood,x,h/2,0,.043,h);
   sail([[x-.08,h-.82],[x-1.19,h-1.12],[x-.98,1.11],[x-.08,1.03]],white);
   sail([[x-.07,h-.11],[x-1.06,h-1],[x-.07,h-.91]],0xe8c38c);
   tube(wood,[[x,h,0],[x+.58,h*.58,0],[x+1.34,.59,0]],.014);
   box(red,x-.22,h+.01,0,.43,.12,.02);box(white,x-.22,h-.11,0,.43,.12,.02);
 }
 for(let j=0;j<3;j++)sail([[.91+j*.36,3.11-j*.71],[1.51+j*.48,.79],[.93+j*.36,.81]],white);
 return done();
}
function exhibit(mask){
 const {box,orb,rod,add,tube,done}=atelier();
 box(wood,0,.18,0,3.26,.36,1.58);box(brass,0,.37,0,3.3,.06,1.6);
 if(mask){
   orb(dark,0,1.63,0,1.2,1.21,.38);
   for(let i=0;i<24;i++){const a=i*Math.PI/12;orb(i%2?brass:red,1.14*Math.sin(a),1.62+1.01*Math.cos(a),.2,.14,.31,.1,-a)}
   orb(red,0,1.58,.4,.82,.84,.31);
   for(const s of [-1,1]){
     for(const [r,z,c] of [[.367,.63,brass],[.288,.72,white],[.18,.84,red],[.11,.91,dark],[.035,1,white]])orb(c,s*.382,1.75,z,r,r,r*.55);
     tube(brass,[[s*.08,2,.74],[s*.54,2.23,.69],[s*.89,2.12,.43],[s*1.16,2.38,.42]],.074);
     orb(wood,s*.125,1.47,.83,.16,.11,.1);
     add(new T.ConeGeometry(.095,.53,16),white,s*.51,1.03,.85,Math.PI+s*.31);
   }
   orb(dark,0,1.15,.69,.56,.24,.12);
   for(let i=-3;i<=3;i++)box(white,i*.114,1.18,.82,.098,.178,.056);
   for(let i=-2;i<=2;i++)orb(brass,.23*i,2.56-.08*Math.abs(i),.47,.128,.42,.13,-i*.29);
 } else{
   for(const x of [-1.4,1.4])rod(wood,x,1.52,0,.066,2.3);
   for(const y of [.6,2.53])box(brass,0,y,0,3.01,.075,.07);
   for(let i=0;i<7;i++){
     const x=-1.14+i*.38;
     for(const s of [-1,1]){
       const h=1.74-i*.12+s*.115;
       rod(0xc78942,x+s*.084,.73+h/2,0,.076,h);
       for(const y of [.82,.7+h])rod(wood,x+s*.084,y,0,.079,.034);
       rod(wood,x+s*.084,2.44,0,.009,.26);
     }
     box(wood,x,.71,0,.34,.12,.2);
     const z=1.02;
     add(new T.CylinderGeometry(.17,.18,.14,24),brass,x,.53,z);
     orb(brass,x,.62,z,.067);
   }
   box(red,0,.381,1.02,3.14,.16,.55);
   for(const x of [-1.44,1.44])box(wood,x,.18,1.02,.13,.36,.44);
 }
 return done(.34);
}
function transit(type){
 const {box,rod,orb,done,add:wheel}=atelier();
 const bike=type==="ojek",bus=type==="bus";
 const color=bike?0x128858:bus?0x266b91:0xcf6733;
 for(const x of [-1,1])for(const z of bike?[0]:[-.34,.34]){
   wheel(new T.CylinderGeometry(.21,.21,.14,14),dark,x*(bike ? .47 : .76),.21,z,0,Math.PI/2);
   addWheel(x*(bike ? .47 : .76),z);
 }
 function addWheel(x,z){
   const pos=z||.01;
   for(const k of [-1,1])box(0x99968c,x,.21,pos+k*.08,.13,.13,.02);
 }
 if(bike){
   box(color,0,.52,0,.94,.2,.34);
   orb(color,-.05,.857,0,.19,.275,.17);
   orb(dark,.06,1.18,0,.173,.185,.165);
   box(0x85cad1,.196,1.18,0,.06,.11,.246);
   for(const z of [-.14,.14]){rod(dark,0,.46,z,.068,.48,.17);rod(color,.17,.89,z,.059,.46,.91)}
   box(dark,-.42,.725,0,.31,.36,.36);
 }else{
   box(color,0,.52,0,2.29,.46,.86);
   box(white,0,.54,0,2.31,.066,.875);
   box(0x27444e,0,1.02,0,2.19,.55,.823);
   if(bus)for(let j=-3;j<=3;j++)box(color,j*.353,1.02,0,.043,.56,.85);
   else box(0xdab988,-.41,1.04,0,1.5,.84,.88);
   box(color,0,1.328,0,2.26,.092,.89);
   for(const sign of [-1,1])box(white,1.15,.5,.278*sign,.03,.145,.146);
 }
 return done(.27);
}
export function life(scene){
 function place(o,x,y,z,angle=0){o.position.set(x,y,z);o.rotation.y=angle;scene.add(o);return o}
 place(exhibit(false),-5.7,0,-3.36,.55); place(exhibit(true),5.9,0,-3.46,-.42);
 const boat=place(pinisi(),0,.16,-2.91,-.17);boat.scale.setScalar(.84);
 const fleet=[vehicle(false),vehicle(true),transit("ojek"),transit("bus"),transit("box")];
 const slots=[0,5,2,7,4,9,1,6,3,8].map((slot,i)=>{
   const root=new T.Group();scene.add(root);
   const models=fleet.map(m=>m.clone());root.add(...models);root.scale.setScalar(.76);
   return {root,models,slot};
 });
 const path=new T.CatmullRomCurve3([[0,17],[14,17],[16.8,16.8],[17,14],[17,0],[17,-14],[16.8,-16.8],[14,-17],[0,-17],[-14,-17],[-16.8,-16.8],[-17,-14],[-17,0],[-17,14],[-16.8,16.8],[-14,17]].map(([x,z])=>new T.Vector3(x,-.94,z)),true,'catmullrom',.14);
 const walkers=[];
 for(let i=0;i<40;i++){
   const g=new T.Group(),{orb,rod,done}=atelier(),c=[red,0x4b8b8b,0xc58639,0x263649,white][i%5];
   orb(c,0,.69,0,.139,.235,.107);rod(0xb87650,0,.928,0,.058,.13);
   orb(0xb87650,0,1.03,.015,.098,.119,.097);orb(dark,0,1.086,-.003,.104,.08,.104);
   if(i%3===0)orb(c,0,1.139,0,.15,.051,.164);
   g.add(done());const limbs=[];
   for(let k=0;k<4;k++){
     const arm=k>1,side=k%2?1:-1,l=atelier(),h=arm ? .35:.48;
     l.rod(arm?c:dark,0,-h*.5,0,arm ? .036:.052,h);
     l.orb(arm?0xb87650:dark,0,-h,arm?0:.041,.05,.047,arm ? .042:.095);
     const m=l.done();m.position.set(side*(arm ? .15:.066),arm ? .816:.54,0);g.add(m);limbs.push(m);
   }
   g.scale.setScalar(.84);scene.add(g);walkers.push({g,limbs});
 }
 // Lima bagian bergerak untuk setiap pejalan kaki, satu instans per jenis.
 const batches=new Map();
 walkers.forEach(({g},i)=>{
   scene.remove(g);
   g.children.forEach((mesh,j)=>{
     const key=j===0?'body'+i%5:j<3?'leg':'arm'+i%5;
     if(!batches.has(key)){
       const batch=new T.InstancedMesh(mesh.geometry,mesh.material,80);
       batch.frustumCulled=false;batch.castShadow=true;batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
       batches.set(key,batch);scene.add(batch);
     }else{mesh.geometry.dispose();mesh.material.dispose()}
     mesh.userData.batch=batches.get(key);
   });
 });
 let elapsed=0,prev;
 return (t,cam,low,env)=>{
   elapsed+=Math.max(0,Math.min(100,t-(prev??t)));prev=t;
   const s=elapsed*.001;
   const max=low?8:scene.userData.high?40:20;
   const capacity=Math.round(max*env.density);
   boat.rotation.z=.036*Math.sin(s*1.35);boat.position.y=.16+.034*Math.cos(1.75*s);
   slots.forEach(({root,models,slot},i)=>{
     root.visible=i<Math.ceil(env.density*(low?3:scene.userData.high?10:7));
     if(!root.visible)return;
     const type=i===0&&env.tour?3:i===1&&env.freight?4:i===2&&env.mudik?3:[0,1,2,3,4,2,1,0,2,1][i];
     models.forEach((m,j)=>m.visible=j===type);
     const u=(slot*.1+s/86)%1;
     const d=path.getTangentAt(u);root.position.copy(path.getPointAt(u));
     root.position.x-=d.z*.49;root.position.z+=d.x*.49;
     root.rotation.y=Math.atan2(-d.z,d.x);
   });
   batches.forEach(b=>b.count=0);
   walkers.forEach(({g,limbs},i)=>{
     const a=(i%4)*Math.PI/2,p=s*.088+i*2.33,q=14*Math.sin(p),d=Math.cos(p)>0?1:-1,z=18.77+(Math.floor(i/4)%3)*.19;
     g.position.set(q*Math.cos(a)+z*Math.sin(a),-.88,z*Math.cos(a)-q*Math.sin(a));
     g.visible=i<capacity&&g.position.distanceToSquared(cam.position)<(low?1800:4700);
     if(!g.visible)return;
     g.rotation.y=a+Math.PI*.5*d;
     const stride=Math.sin(q*5.2)*.52;
     g.position.y+=.025*Math.abs(stride);
     limbs.forEach((m,j)=>m.rotation.x=(j===0||j===3?1:-1)*stride);
     g.updateMatrixWorld(true);
     g.children.forEach(m=>{const b=m.userData.batch;b.setMatrixAt(b.count++,m.matrixWorld)});
   });
   batches.forEach(b=>{b.instanceMatrix.needsUpdate=true;b.visible=b.count>0});
 };
}
