import * as T from "three";
import {activity,junction} from "./traffic.js";

// Semua jam visual lokal. Tidak memakai RNG atau timer milik host.
export function cityClock(){
 let last,elapsed=0,state,economy;
 return (t,s,env)=>{
   if(state!==s||!economy){state=s;economy=activity(s)}
   elapsed+=Math.min(100,Math.max(0,t-(last??t)))/1000;last=t;
   env.time=elapsed;env.junction=junction(elapsed);env.vehicles=[];
   env.emergency=economy.emergency;env.crisis=economy.crisis;
   env.growth=economy.growth;env.festival=!!(env.festival||economy.festival);
   env.density=Math.min(1,env.festival?1:env.density*(.76+.54*env.growth)*(env.crisis?.64:1));
 };
}
export function dreams(scene,xz){
 const o=new T.Object3D(),color=new T.Color();
 const batch=(shape,material,n)=>{
   const m=new T.InstancedMesh(shape,material,n);
   m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);return m;
 };
 const stamp=(m,x,y,z,w,h,d,a=0,c,tilt=0)=>{
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,a,tilt,"YXZ");o.updateMatrix();
   if(c!==undefined)m.setColorAt(m.count,color.set(c));
   m.setMatrixAt(m.count++,o.matrix);
 };
 function radial(){
   const canvas=document.createElement("canvas");canvas.width=canvas.height=64;
   const g=canvas.getContext("2d"),fade=g.createRadialGradient(32,32,0,32,32,32);
   fade.addColorStop(0,"#fff");fade.addColorStop(.36,"#ffffffbb");fade.addColorStop(1,"#ffffff00");
   g.fillStyle=fade;g.fillRect(0,0,64,64);return new T.CanvasTexture(canvas);
 }
 // Kain dua warna berbagi satu geometri dengan ujung terikat di tiang.
 const cloth=new T.PlaneGeometry(1.16,.74,16,2).translate(.58,0,0);
 const pos=cloth.attributes.position;
 const flagMap=document.createElement("canvas");flagMap.width=flagMap.height=32;
 const brush=flagMap.getContext("2d");brush.fillStyle="#d51823";brush.fillRect(0,0,32,16);brush.fillStyle="#fff";brush.fillRect(0,16,32,16);
 const flagTexture=new T.CanvasTexture(flagMap);flagTexture.colorSpace=T.SRGBColorSpace;
 const flags=batch(cloth,new T.MeshStandardMaterial({map:flagTexture,side:T.DoubleSide}),4);
 flags.count=0;
 for(let i=0;i<4;i++){
   const a=i*Math.PI/2,c=Math.cos(a),d=Math.sin(a);
   stamp(flags,8.4*c+18.32*d,1.45,18.32*c-8.4*d,1,1,1,a);
 }
 const map=radial(),plane=new T.PlaneGeometry().rotateX(-Math.PI/2);
 const shadows=batch(plane,new T.MeshBasicMaterial({map,color:0x281c1a,transparent:true,opacity:.55,depthWrite:false}),96);
 const reflections=batch(plane,new T.MeshBasicMaterial({map,transparent:true,blending:T.AdditiveBlending,opacity:.46,depthWrite:false}),80);
 const signals=batch(new T.SphereGeometry(1,8,5),new T.MeshBasicMaterial({toneMapped:false}),140);
 const mist=batch(new T.PlaneGeometry(),new T.MeshBasicMaterial({map,opacity:.38,transparent:true,depthWrite:false,side:T.DoubleSide}),32);
 const birds=batch(new T.ConeGeometry(.1,1,4).rotateZ(-Math.PI/2),new T.MeshStandardMaterial({color:0x283238}),26);
 const rainData=new Float32Array(1500*6);
 const geo=new T.BufferGeometry(),lines=new T.BufferAttribute(rainData,3);
 lines.setUsage(T.DynamicDrawUsage);geo.setAttribute("position",lines);
 const rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xcfe9fa,transparent:true,opacity:.37,depthWrite:false}));
 rain.frustumCulled=false;scene.add(rain);
 // Rangkaian komuter di sisi utara diorama.
 const rail=batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.46,metalness:.32}),180);
 rail.count=0;
 const box=(x,y,z,w,h,d,c)=>stamp(rail,x,y,z,w,h,d,0,c);
 box(0,-.75,-24,46,.32,1.65,0x66727a);
 for(const z of [-24.45,-23.55])box(0,-.53,z,46,.09,.08,0xb9b5a5);
 for(let x=-21;x<=21;x+=3)box(x,-1.35,-24,.5,1.2,.7,0x495760);
 const train=batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.26,metalness:.42}),120);
 train.count=0;
 for(let i=0;i<3;i++){
   const car=(x,y,z,w,h,d,c)=>stamp(train,i*4.6+x,y,z,w,h,d,0,c);
   car(0,.13,0,4.45,1.08,1.22,0xd7e3df);car(0,.23,0,4.46,.43,1.24,0x193745);
   car(0,-.09,0,4.47,.15,1.25,0xd23127);car(0,.73,0,2.8,.12,.86,0x819295);
   for(let n=-4;n<=4;n++)car(n*.46,.23,0,.054,.44,1.25,0xc7cbbb);
   for(const x of [-1.4,1.4])car(x,-.41,0,.74,.18,1.05,0x19222a);
 }
 const batches=[signals,reflections,shadows,mist,birds];
 let old=-1,lastTier=-1;
 return (env,players,houses)=>{
   const s=env.time,j=env.junction,tier=scene.userData.tier,night=env.night||env.dusk;
   scene.userData.celebrate=env.festival&&night;
   rail.visible=tier>0;
   train.visible=tier>0&&s%46<18;
   train.position.set((s%46)*4-36,0,-24);
   if(old>=0&&s>old&&s-old<1/[15,24,30,45][tier]&&lastTier===tier&&j.red===scene.userData.red1253)return;
   scene.userData.red1253=j.red;
   old=s;lastTier=tier;
   for(let k=0;k<pos.count;k++){
     const x=pos.getX(k);pos.setZ(k,x*.13*Math.sin(x*7-s*3.45));
   }
   pos.needsUpdate=true;cloth.computeVertexNormals();
   for(const m of batches)m.count=0;
   for(let i=0;i<4;i++){
     const a=i*Math.PI/2,c=Math.cos(a),d=Math.sin(a);
     for(const x of [-1.25,1.25]){
       const z=18.035;
       for(let k=0;k<3;k++){
         const active=(j.red?0:j.amber?1:2)===k;
         stamp(signals,x*c+z*d,.94-.2*k,z*c-x*d,.083,.083,.083,0,active?[0xff3928,0xffc344,0x55ff91][k]:0x263434);
       }
     }
     if(tier&&!env.crisis)for(let k=0;k<5;k++){
       const u=(s*.58+k*.2)%1,x=4.82+u*u*.31,z=19.53;
       stamp(mist,x*c+z*d,.01+u*.98,z*c-x*d,.11+.39*u,.16+.43*u,1,a,0xffffff);
     }
   }
   for(const v of env.vehicles){
     const {x,z,yaw:a,length:l}=v,c=Math.cos(a),d=Math.sin(a);
     stamp(shadows,x,-.942,z,l*2.9,1,1.14,a);
     for(const side of [-1,1]){
       const tint=side<0?(j.brake?0xff2414:0x811208):night?0xfff2b6:0xcac8af;
       const bike=v.lanes&&v.model===2;
       const offset=bike?(side>0?.271:.27):l;
       const height=!v.lanes?-.55:bike?(side>0?-.59:-.755):-.743;
       for(const lane of v.lanes||[-.19,.19])stamp(signals,x+side*offset*c+lane*d,height,z-side*offset*d+lane*c,v.lanes?.014:.067,v.lanes?.021:.053,v.lanes?.043:.064,a,tint);
       if(tier&&(env.wet||night)){
         stamp(reflections,x+side*(l+.45)*c,-.937,z-side*(l+.45)*d,side>0?1.92:1.2,1,.76,a,tint);
       }
     }
     if(v.emergency)stamp(signals,x,v.lanes?-.121:.15,z,.24,.095,.1,a,Math.sin(s*10)>0?0xff3018:0x348aff);
   }
   for(const g of players)if(g.visible)stamp(shadows,g.position.x,.216,g.position.z,.99,1,.91);
   for(const key in houses){
     const [x,z]=xz(+key);stamp(shadows,x,.215,z-.55,1.96,1,.95);
     if(houses[key].userData.lv===4&&night)stamp(reflections,x,.218,z-.26,1.65,1,.6,0,0xffbf59);
   }
   if(tier&&!env.wet&&!env.night)for(let i=0;i<tier*3;i++){
     const a=s*.11+i*.09;
     for(const side of [-1,1])stamp(birds,Math.sin(a)*(18+i*.37)+side*.17,5+.4*Math.cos(a*4+i),Math.cos(a)*19,.41,.54,.85,0,undefined,side*.64*Math.sin(9*s+i));
   }
   rain.visible=!!env.wet;
   if(rain.visible){
     const count=scene.userData.profile.rain;
     for(let i=0;i<count;i++){
       const k=i*6,x=(i*13.371)%49-24.5,z=(i*7.913)%49-24.5;
       const y=12-((s*10+i*1.137)%13);
       rainData[k]=x;rainData[k+1]=y;rainData[k+2]=z;
       rainData[k+3]=x+.059;rainData[k+4]=y-.36;rainData[k+5]=z;
     }
     geo.setDrawRange(0,count*2);lines.needsUpdate=true;
   }
   for(const m of batches){
     m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;
     if(m.instanceColor)m.instanceColor.needsUpdate=true;
   }
 };
}
