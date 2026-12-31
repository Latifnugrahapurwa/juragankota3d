// Detail jarak dekat. Satu geometri muka dan dua morph target untuk seluruh pemain.
import * as T from 'three';
import {surface} from './collection.js';

function expressions(g){
 const pos=g.attributes.position;
 const blink=new Float32Array(pos.count*3),smile=new Float32Array(pos.count*3);
 const bell=t=>Math.exp(-t*t);
 for(let i=0;i<pos.count;i++){
   const x=Math.abs(pos.getX(i)),y=pos.getY(i),z=pos.getZ(i);
   if(z<.175)continue;
   const lid=bell((x-.089)/.049)*bell((y-.231)/.022);
   blink[i*3+1]=(.23-y)*1.22*lid;
   blink[i*3+2]=.004*lid;
   const lip=bell((x-.062)/.035)*bell((y-.09)/.047);
   smile[i*3+1]=lip*.019;smile[i*3]=Math.sign(pos.getX(i))*.007*lip;
 }
 g.morphTargetsRelative=true;
 g.morphAttributes.position=[blink,smile].map(v=>new T.BufferAttribute(v,3));
}
function eyeMaterial(){
 const m=new T.MeshStandardMaterial({color:0xfff2e2,roughness:.2});
 m.onBeforeCompile=s=>{
   s.vertexShader="varying vec3 eyePos;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\neyePos=position;");
   s.fragmentShader="varying vec3 eyePos;\n"+s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
   vec2 p=vec2(abs(eyePos.x)-.08925,eyePos.y-.231);
   float r=length(p);
   vec3 iris=vec3(.14,.061,.028)*(.7+.3*sin(39.*atan(p.y,p.x)));
   iris=mix(vec3(.009,.004,.003),iris,smoothstep(.006,.009,r)*(1.-smoothstep(.014,.017,r)));
   diffuseColor.rgb=mix(iris,diffuseColor.rgb,smoothstep(.016,.019,r));`);
 };
 return m;
}
export function fitting(scene){
 const face=scene.getObjectByName("portrait").geometry;
 expressions(face);
 const extras=new Map();
 for(const name of ['tailor','eyes','brows'])scene.getObjectByName(name).traverse(m=>{
   if(m.isMesh)extras.set(m.material.name,m.geometry);
 });
 const cache=new WeakMap();
 function create(a){
   const hidden=[],added=[];
   const hide=m=>{hidden.push([m,m.visible]);m.visible=false};
   const belt=a.detail.children.find(m=>m.name==="brass");
   const skin=a.head.children.find(m=>m.name==="skin");
   for(const m of a.head.children)if(m.isMesh&&m.name!=="hair")hide(m);
   for(const o of [a.expression,a.mouth,...a.brows,...a.legs.children])hide(o);
   const add=(parent,geo,mat)=>{
     const m=new T.Mesh(geo,mat);m.userData.sharedGeometry=true;
     m.castShadow=m.receiveShadow=true;parent.add(m);added.push(m);return m;
   };
   const skinMat=new T.MeshStandardMaterial({vertexColors:true,color:skin.material.color,roughness:.54});
   skinMat.onBeforeCompile=s=>{
     s.vertexShader="varying vec3 dermis;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\ndermis=position;");
     s.fragmentShader="varying vec3 dermis;\n"+s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
       vec3 cell=floor(dermis*420.);
       float grain=fract(sin(dot(cell,vec3(11.2,57.1,41.7)))*4231.);
       diffuseColor.rgb*=1.+(grain-.5)*.085*(1.-smoothstep(.001,.005,length(fwidth(dermis))));`);
   };
   const h=add(a.head,face,skinMat);
   h.scale.x=[1,.94,1.045,.98][a.id%4];
   const eye=add(a.head,extras.get("iris"),eyeMaterial());
   eye.scale.x=h.scale.x;
   const brow=add(a.head,extras.get("brow"),new T.MeshStandardMaterial({color:0x301c15,side:T.DoubleSide}));
   brow.scale.x=h.scale.x;
   for(const key of ['trousers','shoes']){
     const mat=key==='trousers'?surface('weave',0x343443,.95):surface('leather',0x443125,.46);
     add(a.legs,extras.get(key),mat).position.y=-.52;
   }
   if(belt)hide(belt);
   const hair=a.head.children.find(m=>m.name==="hair");
   if(hair){hair.position.y-=.018;hair.position.z+=.015;hair.scale.set(.979,1,1.098)}
   const sizes=[a.head,a.body,...a.arm].map(o=>o.scale.clone());
   a.head.scale.multiply(new T.Vector3(.76,.66,.75));
   a.body.scale.multiply(new T.Vector3(.82,1.04,.85));
   for(const arm of a.arm)arm.scale.set(.85,1.31,.83);
   a.legs.position.y=.52;a.lift=.25;a.body.position.y+=a.lift;
   return {h,eye,brow,undo(){

     if(hair){hair.position.y+=.018;hair.position.z-=.015;hair.scale.setScalar(1)}
     for(const [m,v] of hidden)m.visible=v;
     for(const m of added){m.removeFromParent();m.material.dispose()}
     [a.head,a.body,...a.arm].forEach((o,i)=>o.scale.copy(sizes[i]));
     a.legs.position.y=.23;a.body.position.y-=a.lift;a.lift=0;
   }};
 }
 return (root,on=true)=>{
   const a=root.userData.actor;if(!a)return;
   let fit=cache.get(a);
   if(!on){if(fit){fit.undo();cache.delete(a)}return}
   if(!fit){fit=create(a);cache.set(a,fit)}
   fit.h.morphTargetInfluences[0]=1-a.expression.scale.y;
   fit.h.morphTargetInfluences[1]=a.mouth.scale.y<0?-.65:a.mouth.scale.y>1?1:.32;
   fit.brow.position.y=.012*a.brows[0].rotation.z;
   fit.eye.visible=a.expression.scale.y>.22;
 };
}
