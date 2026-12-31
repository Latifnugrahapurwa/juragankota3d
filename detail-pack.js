// Detail lokal opsional. Semua koordinat memakai satuan papan.
import * as T from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
import {detailMaps} from "./collection.js";

const base="assets/hd/";
function layout(name,variant){
 const pts=[];
 for(let i=0;i<4;i++){
   const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
   function add(x,y,z,size,angle=0){
     pts.push([x*c+z*s,y,z*c-x*s,size,a+angle]);
   }
   if(name==="lamp")for(let j=-2;j<=2;j++)add(j*7.1,-.95,18.32,2.24,Math.PI/2);
   if(name==="basket")add(4.20,-.889,19.51,.55,.48);
   if(name==="crate")add(5.99,-.889,19.54,.64,-.18);
   if(name==="pot"&&i%2===0)for(const sign of [-1,1])add(sign*.74,.006,6.14,1.32,i+sign);
   if(name==="stone"){
     if(variant===0)add(4.60,.035,2.49,.76,i*.91);
     else add(4.59,.03,3.03,.46,i*1.87);
   }
 }
 return pts;
}
async function material(name){
 const loader=new T.TextureLoader();
 const results=await Promise.allSettled(["","-n","-r"].map(s=>loader.loadAsync(base+name+s+".webp")));
 const [map,normalMap,roughnessMap]=results.map(r=>r.value);
 if(!map||!normalMap||!roughnessMap){
   for(const r of results)r.value?.dispose();
   throw Error("Tekstur tidak lengkap");
 }
 for(const t of [map,normalMap,roughnessMap]){
   t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;
 }
 map.colorSpace=T.SRGBColorSpace;
 const leaf=name==="leaf";
 return new T.MeshStandardMaterial({map,normalMap,roughnessMap,
   normalScale:new T.Vector2(.76,.76),roughness:1,
   metalnessMap:name==="lamp"?roughnessMap:null,metalness:name==="lamp"?1:0,
   side:leaf?T.DoubleSide:T.FrontSide,alphaTest:leaf?.18:0});
}
async function models(name){
 const root=(await new GLTFLoader().loadAsync(base+name+".glb")).scene;
 root.updateMatrixWorld(true);
 const parts=[],batches=[];
 root.traverse(o=>{if(o.isMesh)parts.push(o)});
 const main=await material(name);
 const leaf=name==="pot"?await material("leaf"):null;
 const lamp=name==="lamp"?new T.MeshStandardMaterial({color:0xffefcb,emissive:0xffb45d,side:T.DoubleSide}):null;
 const groups=new Map();
 const bounds=new T.Box3().setFromObject(root,true);
 for(const [i,part] of parts.entries()){
   const box=name==="stone"?new T.Box3().setFromObject(part,true):bounds;
   const center=box.getCenter(new T.Vector3()),extent=box.getSize(new T.Vector3());
   const span=["pot","lamp"].includes(name)?extent.y:Math.max(extent.x,extent.z);
   const geo=part.geometry.clone().applyMatrix4(part.matrixWorld)
     .translate(-center.x,-box.min.y,-center.z).scale(1/span,1/span,1/span);
   const mat=part.material.name.endsWith("_leaves")?leaf:
     /_(glass|bulb)$/.test(part.material.name)?lamp:main;
   const key=name==="stone"?i:mat;
   if(!groups.has(key))groups.set(key,{i,mat,parts:[]});
   groups.get(key).parts.push(geo);
   part.material.dispose();part.geometry.dispose();
 }
 for(const {i,mat,parts} of groups.values()){
   const geo=parts.length===1?parts[0]:mergeGeometries(parts);
   if(!geo)throw Error("Geometri tidak kompatibel");
   const locations=layout(name,i);
   const mesh=new T.InstancedMesh(geo,mat,locations.length);
   mesh.name="HD/"+name+"/"+i;
   mesh.receiveShadow=true;mesh.frustumCulled=false;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   const places=locations.map(([x,y,z,size,a])=>({
     x,y,z,matrix:new T.Matrix4().makeRotationY(a).scale(new T.Vector3(size,size,size)).setPosition(x,y,z)
   }));
   batches.push({mesh,places});
 }
 return {batches,lamp};
}

export function detailPack(scene,camera){
 const tasks=[],fixtures=scene.userData.streetFixtures;
 let tier=-1,busy=false,complete=false;
 for(const name of ["pot","stone","basket","crate","lamp"]){
   tasks.push({name,min:name==="lamp"?2:1,load:()=>models(name)});
 }
 for(const name of ["tile-n","slate-n","tile","timber","slate"]){
   tasks.push({name,min:name.endsWith("-n")?2:3,load:async()=>{
     const image=await new T.ImageLoader().loadAsync(base+name+".webp");
     return {image};
   }});
 }
 function apply(t){
   const show=tier>=t.min;
   clearTimeout(t.release);
   if(!show)t.release=setTimeout(()=>{
     if(tier>=t.min||!t.data)return;
     const resources=new Set();
     for(const {mesh} of t.data.batches||[]){
       scene.remove(mesh);
       const m=mesh.material;
       for(const r of [mesh,mesh.geometry,m,m.map,m.normalMap,m.roughnessMap])if(r)resources.add(r);
     }
     for(const r of resources)r.dispose();
     t.data=null;
   },12000);
   if(t.data.image){
     // Ukuran berubah, jadi alokasikan ulang penyimpanan tekstur GPU.
     for(const [tex,original] of detailMaps.get(t.name)||[]){
       const next=show?t.data.image:original;
       if(tex.image===next)continue;
       tex.dispose();tex.source=new T.Source(next);tex.needsUpdate=true;
     }
   }else{
     if(t.name==="lamp")fixtures.lamps.visible=fixtures.poles.visible=!show;
     for(const {mesh} of t.data.batches)mesh.visible=show;
   }
 }
 async function pump(){
   if(busy||document.hidden)return;
   const task=tasks.find(t=>!t.data&&!t.failed&&tier>=t.min);
   if(!task){complete=true;return}
   busy=true;
   try{
     task.data=await task.load();
     for(const b of task.data.batches||[]){b.mesh.count=0;scene.add(b.mesh)}
     apply(task);
   }catch(error){
     task.failed=true;
     console.warn("Detail opsional dilewati",task.name,error);
   }finally{busy=false}
 }
 const last=new T.Vector3(Infinity,Infinity,Infinity);
 let dirty=true;
 return env=>{
   if(tier!==scene.userData.tier){
     tier=scene.userData.tier;dirty=true;complete=false;
     for(const t of tasks)if(t.data)apply(t);
   }
   if(tier<1)return;
   if(!busy&&!complete)pump();
   const moved=dirty||last.distanceToSquared(camera.position)>.16;
   if(moved)last.copy(camera.position);
   dirty=false;
   for(const t of tasks){
     if(!t.data?.batches||tier<t.min)continue;
     const light=t.data.lamp;
     if(light){
       light.emissive.set(env.heat>=75?0xff4016:0xffb351);
       light.emissiveIntensity=env.heat>=75?2.8:env.night?2.25:env.dusk?1:.04;
     }
     for(const b of t.data.batches){
       if(!moved&&b.ready)continue;
       const {mesh,places}=b;mesh.count=0;
       const p=camera.position,far=tier===1?42:60;
       for(const pt of places){
         if(!light&&(p.x-pt.x)**2+(p.y-pt.y)**2+(p.z-pt.z)**2>far*far)continue;
         mesh.setMatrixAt(mesh.count++,pt.matrix);
       }
       mesh.visible=mesh.count>0;mesh.castShadow=tier>=2&&!light;
       mesh.instanceMatrix.needsUpdate=true;b.ready=true;
     }
   }
 };
}
