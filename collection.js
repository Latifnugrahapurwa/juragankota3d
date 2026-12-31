import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

export const detailMaps=new Map();
const atlas={},models={},materials={},sets={},leaves=[];
let breeze={value:0};
export let environment;
const files=['hide','tile','slate','paving','plaster','leather','bark','weave','road','timber'];
const source=name=>window.JKFiles?.[name] || 'assets/'+name;
async function binary(name){
 const response=await fetch(source(name));
 if(!response.ok)throw Error('Missing asset '+name);
 return response.arrayBuffer();
}
export async function loadCollection(){
 const loader=new GLTFLoader(),textures=new T.TextureLoader();
 const jobs=[];
 for(const name of ['nusantara','distant','tree','fern','shrub','bench']){
   jobs.push(async()=>{models[name]=(await loader.parseAsync(await binary(name+'.glb'),'')).scene});
 }
 for(const key of [...files.flatMap(n=>[n,n+'-n',n+'-r']),'fern','shrub','bench','leaves']){
   jobs.push(async()=>{
     const t=await textures.loadAsync(source(key+'.webp'));
     if(!/-[nr]$/.test(key))t.colorSpace=T.SRGBColorSpace;
     if(t.image.width>512&&matchMedia("(pointer: coarse)").matches){
       const smaller=document.createElement("canvas");smaller.width=smaller.height=512;
       smaller.getContext("2d").drawImage(t.image,0,0,512,512);t.image=smaller;
     }
     t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;atlas[key]=t;
   });
 }
 jobs.push(async()=>{
  const hdr=new RGBELoader().setDataType(T.FloatType).parse(await binary('sky.hdr'));
  const pixels=new Uint16Array(hdr.data.length);
  for(let i=0;i<pixels.length;i++)pixels[i]=T.DataUtils.toHalfFloat(i%4===3?1:Math.min(9,hdr.data[i])*.58);
  environment=new T.DataTexture(pixels,hdr.width,hdr.height,T.RGBAFormat,T.HalfFloatType);
  environment.mapping=T.EquirectangularReflectionMapping;environment.flipY=true;
  environment.minFilter=environment.magFilter=T.LinearFilter;environment.needsUpdate=true;
 });
 let loaded=0;const total=jobs.length;
 async function worker(){while(jobs.length){await jobs.shift()();document.querySelector('#msg').textContent='Memuat koleksi 3D · '+Math.round(++loaded*100/total)+'%'}}
 await Promise.all(Array.from({length:6},worker));
 const metal=new T.MeshStandardMaterial({color:0xeabb61,metalness:.83,roughness:.27});
 const glass=new T.MeshStandardMaterial({color:0x263e49,emissive:0xffb75f,emissiveIntensity:0,metalness:.37,roughness:.12});
 glass.userData.window=true;
 Object.assign(materials,{
  brass:metal,glass,timber:surface('timber',0xffe3c1,.55),paving:surface('paving'),
  slate:surface('slate',0x818992),tile:surface('tile',0xffe2c5),
  lacquer:surface('plaster',0xff6045),plaster:surface('plaster',0xffefd1),
  trim:new T.MeshStandardMaterial({color:0xe7b66f,roughness:.45}),
  red:surface('weave',0xef5645),cream:surface('weave',0xffefcf),
  bark:surface('bark'),bench:surface('bench'),leaves:foliage('leaves'),shrub:foliage('shrub'),fern:foliage('fern')
 });
 for(const m of Object.values(materials))m.side=T.DoubleSide;
}
export function surface(name,color=0xffffff,roughness=.84,scale=1){
 const tex=k=>{
   const map=atlas[k];if(!map)return;
   const t=scale===1?map:map.clone();
   if(scale!==1)t.repeat.set(scale,scale);
   if(["tile","slate","timber","tile-n","slate-n"].includes(k)){
     if(!detailMaps.has(k))detailMaps.set(k,new Map());
     detailMaps.get(k).set(t,map.image);
   }
   return t;
 };
 const packed=tex(name+'-r');
 return new T.MeshStandardMaterial({map:tex(name),normalMap:tex(name+'-n')||null,roughnessMap:packed||null,normalScale:new T.Vector2(.65,.65),color,roughness});
}
function foliage(name){
 const m=surface(name,name==='leaves'?0xdfffbc:0xffffff);
 m.alphaTest=.32;
 m.color.multiplyScalar(name==='leaves'?1.7:1.36);m.alphaToCoverage=true;
 m.onBeforeCompile=shader=>{
   shader.uniforms.breeze=breeze;
   shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(1.3*breeze+position.z*3.+instanceMatrix[3].x)*position.y*.016;');
 };
 return m;
}
// Motif elips kawung pada kain, tetap menggunakan normal dan roughness tenun.
function silk(color){
 const m=surface("weave",color,.59);
 m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
    vec2 cell=fract(vMapUv*6.)-.5;
    vec2 petal=abs(cell)-.22;
    float motif=length(vec2((petal.x+petal.y)*2.45,(petal.x-petal.y)*6.));
    float line=1.-smoothstep(.04,.14,abs(motif-.88));
    float fade=1.-smoothstep(.08,.27,length(fwidth(vMapUv*6.)));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,.63,.24),line*fade*.64);`);
 };
 return m;
}
export function atelier(root,color,skin){
 const palette={skin:new T.MeshStandardMaterial({color:skin,roughness:.58}),hair:surface('leather',0x382520,.48),leather:surface('leather',0x684431,.35),brass:materials.brass.clone(),silk:silk(color)};
 models.nusantara.getObjectByName('atelier').traverse(part=>{
  if(!part.isMesh)return;
  const m=new T.Mesh(part.geometry,palette[part.material.name]);
  m.castShadow=m.receiveShadow=true;m.userData.sharedGeometry=true;m.name=part.material.name;root.add(m);
 });
}
export function place(name,x,y,z,a=0,s=1){
 const list=sets[name]??=[];
 list.push({matrix:new T.Matrix4().makeRotationY(a).scale(new T.Vector3(s,s,s)).setPosition(x,y,z),pos:new T.Vector3(x,y,z)});
}
export function furnish(scene){
 for(const sign of [-1,1]){
   for(const [i,z] of [-9,-4.8,2.8,6.1,9.85].entries())place('tree',sign*8.55,0,z,i*2.45+sign,.52+.056*(i%3));
   for(let i=0;i<28;i++){
     const z=i*.733-9.72;
     place('fern',sign*10.59,.24,z,i*2.39,2.08+i%4*.18);
     place('shrub',sign*10.34,.24,z-.17,i*.55,3.12+i%3*.62);
   }
   for(let i=0;i<6;i++)place('fern',sign*(6.95+i*.46),.05,6.93,i*2,1.95);
   for(let i=0;i<14;i++){
     const q=i*2.87-18.4;
     for(const side of [-1,1]){
       place('shrub',sign*22.23,-.881,q+side*.36,i*3.12,4.8);
       place('shrub',q+side*.36,-.881,sign*22.23,i*3.12,4.8);
     }
   }
   place('bench',sign*2.29,.028,6.33,Math.PI,1.34);
 }
 const batches=[];
 for(const [name,points] of Object.entries(sets)){
   const house=['gadang','arcade','joglo'].includes(name);
   for(const level of house?['nusantara','distant']:[name]){
     const source=house?models[level].getObjectByName(name):models[level];
     const instances=[];let index=0;
     source.traverse(part=>{
       if(!part.isMesh)return;
       const key=house?part.material.name:name==='tree'?['bark','leaves','bark'][index++]:name;
       const m=new T.InstancedMesh(part.geometry,materials[key],points.length);
       if(level==="nusantara"&&!instances.length)m.name="facade1255-"+name;
       m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;
       m.receiveShadow=true;m.castShadow=!['shrub','fern'].includes(name);scene.add(m);instances.push(m);
     });
     batches.push({level,points,instances,house,last:''});
   }
 }
 return (time,camera)=>{
   breeze.value=time*.001;
   const low=scene.userData.low;
   const weather=scene.userData.weather;
   materials.glass.emissiveIntensity=(weather?.night?1.18:weather?.dusk?.56:.025)*(weather?.crisis?.27:1);
   materials.paving.roughness=weather?.wet?.35:.84;
   for(const b of batches){
     const ids=[];
     for(let i=0;i<b.points.length;i++){
       const d=b.points[i].pos.distanceToSquared(camera.position);
       if(b.house&&((d<scene.userData.profile.lod)!==(b.level==='nusantara')))continue;
       if(b.level==='shrub'&&((low&&d>400)||(i%3!==0&&d>800)))continue;
       if(b.level==='fern'&&d>676&&i%(low?4:2))continue;
       ids.push(i);
     }
     const key=ids.join(',');if(key===b.last&&b.last!=='' )continue;b.last=key;
     for(const m of b.instances){
       m.count=ids.length;m.visible=m.count>0;
       ids.forEach((id,k)=>m.setMatrixAt(k,b.points[id].matrix));
       if(m.visible)m.instanceMatrix.needsUpdate=true;
     }
   }
 };
}
