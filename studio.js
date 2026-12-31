import {fitting} from "./focus.js";
import * as T from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
import {surface} from "./collection.js";
import {portraitFinish} from "./chars.js";

const base="assets/studio/";
async function fabric(name){
 const loader=new T.TextureLoader();
 const [map,normalMap,roughnessMap]=await Promise.all(["","-n","-r"].map(s=>loader.loadAsync(base+name+s+".webp")));
 for(const tex of [map,normalMap,roughnessMap]){
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.flipY=false;tex.anisotropy=2;
 }
 map.colorSpace=T.SRGBColorSpace;
 return {map,normalMap,roughnessMap};
}
const cars=["sedan","suv","ojek","bus","boxVan","angkot"];
const paint=[0xad282b,0xe9c989,0x107759,0x2377bb,0xb54124,0x289773];
const liveries=[0x289773,0x316dc8,0xedaa36].map(c=>new T.Color(c));
const lanes=[[.147,-.147],[.155,-.155],[0],[.192,-.192],[.20,-.20],[.224,-.224]];
const trim={wind:0x1c3c4c,tyre:0x242126,rim:0xbfc3bc,trim:0x282731,lamp:0xffedc1,tail:0xee2b20,plate:0x16191b,stripe:0xffecc4,rider:0x169356};
function fleetMesh(parts,id,material,close=false){
 const all=[];
 for(const [slot,g] of parts){
   const key=slot.replace(/^ax_/,"");
   const c=new T.Color(key==="paint"?paint[id]:trim[key]);
   const rgb=new Float32Array(g.attributes.position.count*3);
   for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i);
   g.setAttribute("color",new T.BufferAttribute(rgb,3));
   const mask=new Float32Array(rgb.length/3);
   mask.fill(key==="paint"?1:key==="wind"?2:key==="tyre"?3:key==="rim"?4:0);
   if(close){
     const p=g.attributes.position,axle=new Float32Array(p.count*2);
     const half=[.55,.55,.39,.88,.88,.77][id],r=id===2?.1:half<.6?.096:.118;
     const offset=id===2?.265:half*.648;
     if(slot.startsWith("ax_"))for(let j=0;j<p.count;j++){
       axle[2*j]=Math.sign(p.getX(j))*offset;axle[2*j+1]=r;
     }
     g.setAttribute("axle",new T.BufferAttribute(axle,2));
   }
   g.setAttribute("finish",new T.BufferAttribute(mask,1));all.push(g);
 }
 const merged=mergeGeometries(all);
 if(!merged)throw Error("Model kendaraan rusak");
 if(id===5)merged.setAttribute("livery",new T.InstancedBufferAttribute(new Float32Array(45),3));
 if(close)merged.setAttribute("spin",new T.InstancedBufferAttribute(new Float32Array(15),1));
 const mesh=new T.InstancedMesh(merged,material,15);
 mesh.name=(close?"focus/":"studio/")+cars[id];mesh.count=0;mesh.receiveShadow=true;
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 return mesh;
}
async function build(scene){
 const [model,stone,cloth,metal]=await Promise.all([
   new GLTFLoader().loadAsync(base+"kota.glb"),fabric("marble"),fabric("songket"),fabric("alloy")
 ]);
 const parts=name=>{
   const list=new Map();
   model.scene.getObjectByName(name).traverse(o=>{
     if(o.isMesh){list.set(o.material.name,o.geometry);o.material.dispose()}
   });
   return list;
 };
 const group=new T.Group();group.name="studio";group.visible=false;
 const palette={
   brass:new T.MeshStandardMaterial({color:0xf3b953,metalness:.77,roughness:.28}),
   timber:surface("timber",0xae7352,.64),
   marble:new T.MeshStandardMaterial({...stone,roughness:.67}),
   stone:new T.MeshStandardMaterial({...stone,color:0x796f65,roughness:.97}),
   glass:new T.MeshStandardMaterial({color:0x224453,emissive:0xffbc65,roughness:.14,metalness:.44})
 };
 for(const name of ["monas","candi"]){
   const root=new T.Group();root.name="studio/"+name;
   for(const [key,g] of parts(name)){
     const m=new T.Mesh(g,palette[key]);m.castShadow=m.receiveShadow=true;root.add(m);
   }
   if(name==="candi"){root.position.set(3.8,.083,-8.4);root.rotation.y=Math.atan2(-3.8,8.4);root.scale.setScalar(.85)}
   group.add(root);
 }
 const facades=[];
 for(const name of ["gadang","joglo","arcade"]){
   const src=scene.getObjectByName("facade1255-"+name);
   for(const [key,g] of parts(name)){
     const mesh=new T.InstancedMesh(g,palette[key],src.instanceMatrix.count);
     mesh.instanceMatrix=src.instanceMatrix;mesh.frustumCulled=false;
     mesh.receiveShadow=true;group.add(mesh);facades.push({mesh,src});
   }
 }
 const face=parts("figurine"),vest=parts("vest"),dressed=new WeakMap();
 function outfit(root,on=true){
   const a=root.userData.actor;
   if(!a||!!dressed.get(a)===on)return;
   if(!on){
     const {originals,embroidery}=dressed.get(a);
     for(const {m,geo,maps} of originals){
       m.geometry=geo;
       if(maps){Object.assign(m.material,maps);m.material.needsUpdate=true}
     }
     a.body.remove(embroidery);embroidery.material.dispose();dressed.delete(a);return;
   }
   const originals=[];
   a.detail.traverse(m=>{
     if(!m.isMesh||!m.userData.sharedGeometry)return;
     const geo=m.name==="silk"?vest.get("silk"):face.get(m.name);
     if(!geo)return;
     const mat=m.material,maps=m.name==="silk"?{map:mat.map,normalMap:mat.normalMap,roughnessMap:mat.roughnessMap}:null;
     originals.push({m,geo:m.geometry,maps});m.geometry=geo;
     if(maps){Object.assign(mat,cloth);mat.needsUpdate=true}
   });
   const embroidery=new T.Mesh(vest.get("brass"),palette.brass.clone());
   embroidery.userData.sharedGeometry=true;embroidery.position.y=-.27;a.body.add(embroidery);
   dressed.set(a,{originals,embroidery});
 }
 const vehicle=new T.MeshStandardMaterial({...metal,vertexColors:true,roughness:.72,metalness:.38,side:T.DoubleSide});
 vehicle.onBeforeCompile=s=>{
   s.vertexShader="attribute float finish; varying float vFinish;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvFinish=finish;");
   s.fragmentShader="varying float vFinish;\n"+s.fragmentShader.replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
   if(vFinish>3.5){metalnessFactor=.84;roughnessFactor=.28;}
   else if(vFinish>2.5){metalnessFactor=.01;roughnessFactor=.91;}
   else if(vFinish>1.5){metalnessFactor=.47;roughnessFactor=.1;}
   else if(vFinish>.5){roughnessFactor=.26;}`);
 };
 const minibus=vehicle.clone();
 minibus.onBeforeCompile=s=>{
   vehicle.onBeforeCompile(s);
   s.vertexShader="attribute vec3 livery;\n"+s.vertexShader.replace("#include <color_vertex>",
     "#include <color_vertex>\nif(abs(finish-1.)<.1)vColor.rgb=livery;");
 };
 const fleet=cars.map((n,i)=>fleetMesh(parts(n),i,i===5?minibus:vehicle));
 group.add(...fleet);scene.add(group);
 return {group,facades,fleet,outfit,glass:palette.glass,vehicle,minibus,metal};
}

async function closePack(data){
 const {scene}=await new GLTFLoader().loadAsync("assets/focus/close.glb");
 const fit=fitting(scene);
 const make=bus=>{
   const mat=new T.MeshPhysicalMaterial({...data.metal,vertexColors:true,metalness:.39,roughness:.48,
     clearcoat:.83,clearcoatRoughness:.18,side:T.DoubleSide});
   mat.customProgramCacheKey=()=>bus?"paint-bus":"paint-body";
   mat.onBeforeCompile=s=>{
     (bus?data.minibus:data.vehicle).onBeforeCompile(s);
     s.vertexShader="attribute vec2 axle;attribute float spin;\n"+s.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
       float c=cos(spin),d=sin(spin);
       mat2 rolling=mat2(c,-d,d,c);
       if(axle.y>0.)objectNormal.xy=rolling*objectNormal.xy;`).replace("#include <begin_vertex>",`#include <begin_vertex>
       if(axle.y>0.)transformed.xy=rolling*(position.xy-axle)+axle;`);
     s.fragmentShader=s.fragmentShader.replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
       material.clearcoat=(vFinish>.5&&vFinish<2.5)?.83:.0;
       material.clearcoatRoughness=vFinish>1.5?.09:.19;`);
   };
   return mat;
 };
 const body=make(false),bus=make(true);
 const fleet=cars.map((n,i)=>{
   const parts=new Map();
   scene.getObjectByName(n).traverse(o=>{if(o.isMesh)parts.set(o.material.name,o.geometry)});
   const m=fleetMesh(parts,i,i===5?bus:body,true);m.visible=false;return m;
 });
 data.group.add(...fleet);
 return {fit,fleet};

}

export function studio(scene,camera){
 let data,near,started=false,enabled=false,lastPack=null;
 const baseModel=scene.getObjectByName("landmarksBase");
 const standard=Array.from({length:15},(_,i)=>scene.getObjectByName("fleet1255-"+i));
 const matrix=new T.Matrix4();
 return (env,tokens,sample)=>{
   const tier=scene.userData.tier;
   if(!started&&tier>0&&!document.hidden){
     started=true;build(scene).then(result=>{data=result;return closePack(data)}).then(pack=>{near=pack}).catch(e=>console.warn("Aset studio dilewati",e));
   }
   if(!data)return;
   if(enabled!==(tier>0)||lastPack!==near){
     lastPack=near;
     enabled=tier>0;data.group.visible=enabled;baseModel.visible=!enabled;
     portraitFinish(enabled?g=>{data.outfit(g);near?.fit(g)}:null);
   }
   for(const token of tokens){
     data.outfit(token,enabled);
     near?.fit(token,enabled&&token.visible);
   }
   data.outfit(sample,enabled);
   near?.fit(sample,enabled&&sample.visible);
   if(!enabled)return;
   data.glass.emissiveIntensity=env.night?.94:env.dusk?.45:.025;
   for(const {mesh,src} of data.facades){
     mesh.visible=src.visible;mesh.count=src.count;
   }
   for(const m of data.fleet)m.count=0;
   if(near)for(const m of near.fleet)m.count=0;
   const p=camera.position,range=[0,44,54,66][tier];
   for(const v of env.vehicles){
     const distance=(p.x-v.x)**2+(p.z-v.z)**2+(p.y+.95)**2;
     if(distance>range*range)continue;
     const close=near&&distance<[0,14,23,34][tier]**2;
     const batch=(close?near:data).fleet[v.model];
     if(close){
       const attr=batch.geometry.attributes.spin;
       const radius=[.096,.096,.1,.118,.118,.118][v.model];
       const turn=(env.junction?.side||0)*(30.7+Math.PI*.825)/radius;
       attr.setX(batch.count,turn%(2*Math.PI));attr.needsUpdate=true;
     }
     standard[v.slot].visible=false;
     v.lanes=lanes[v.model];
     if(v.model===5){
       const attr=batch.geometry.attributes.livery,col=liveries[v.slot%3];
       attr.setXYZ(batch.count,col.r,col.g,col.b);attr.needsUpdate=true;
     }
     matrix.makeRotationY(v.yaw).setPosition(v.x,-.954,v.z);
     batch.setMatrixAt(batch.count++,matrix);
   }
   if(near)for(const m of near.fleet){
     m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=true;
   }
   for(const m of data.fleet){
     m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=true;
   }
 };
}
