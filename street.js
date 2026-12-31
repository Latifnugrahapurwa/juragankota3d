// Hanya lapisan visual. Tidak memanggil generator acak mesin ekonomi.
export function condition(s,hour){
 const id=s?.news?.id,m=s?.market;
 const heat=s?.chaos?.meter||0;
 const wet=s?.mod12?.rain||id==="banjir"||m?.region?.title==="Hujan lebat";
 const tour=["libur","motogp","turis","bandara"].includes(id)||m?.region?.title==="Musim wisata"||m?.policy===3;
 const festival=["kuliner","budaya","pon","agustus","lebaran"].includes(id)||m?.local?.title==="Festival kampung"||s?.duel?.solo;
 const rush=tour||festival||id==="mudik"||id==="panen"||m?.index?.some(v=>v>=117);
 const quiet=["krisis","nyepi","asap"].includes(id)||m?.stability<48;
 return {heat,tour,festival,wet,election:!!s?.election,night:hour===2,dusk:hour===1,
  density:heat>=75?.42:quiet ? .42 : wet ? .58 : rush ? 1 : .72,freight:["tol","ekspor","digital","harbolnas"].includes(id),mudik:id==="mudik"};
}
export function boulevard(T,scene){
 const add=(geo,mat,count)=>{
   const m=new T.InstancedMesh(geo,mat,count);m.frustumCulled=false;scene.add(m);return m;
 };
 const pole=new T.MeshStandardMaterial({color:0x493d2c,metalness:.64,roughness:.35});
 const light=new T.MeshStandardMaterial({color:0xffe1a0,emissive:0xffb351});
 const poles=add(new T.CylinderGeometry(.03,.052,1.9,8),pole,20);
 const lamps=add(new T.SphereGeometry(.126,10,7),light,20);
 scene.userData.streetFixtures={poles,lamps};
 const lampions=add(new T.SphereGeometry(.18,12,8),new T.MeshStandardMaterial({color:0xe84420,emissive:0xea501a,emissiveIntensity:.85}),48);
 const c=document.createElement("canvas");c.width=256;c.height=128;
 const ctx=c.getContext("2d");ctx.fillStyle="#f6eed9";ctx.fillRect(0,0,256,128);
 ctx.fillStyle="#9c2527";ctx.fillRect(0,0,256,18);ctx.fillRect(0,110,256,18);
 ctx.font="bold 43px sans-serif";ctx.textAlign="center";ctx.fillText("PEMILU",128,80);
 const poster=new T.CanvasTexture(c);poster.colorSpace=T.SRGBColorSpace;
 const banners=add(new T.PlaneGeometry(1.18,.59),new T.MeshStandardMaterial({map:poster,side:T.DoubleSide}),12);
 const halo=document.createElement("canvas");halo.width=halo.height=64;
 const h=halo.getContext("2d"),grad=h.createRadialGradient(32,32,1,32,32,32);
 grad.addColorStop(0,"#ffeaba");grad.addColorStop(1,"#ffc46f00");h.fillStyle=grad;h.fillRect(0,0,64,64);
 const pools=add(new T.PlaneGeometry(2.6,1.64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(halo),transparent:true,opacity:.36,blending:T.AdditiveBlending,depthWrite:false}),20);
 const o=new T.Object3D();
 function place(mesh,i,x,y,z,a){
   o.position.set(x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a));o.rotation.y=a;o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
 }
 for(let side=0;side<4;side++){
   const a=side*Math.PI/2;
   for(let j=0;j<5;j++){
     const x=(j-2)*7.1,k=side*5+j;
     place(poles,k,x,0,18.32,a);place(lamps,k,x,.99,18.32,a);place(pools,k,x,-.931,17.28,a);
     if(j>0&&j<4)place(banners,side*3+j-1,x,.49,18.25,a+Math.PI);
   }
   for(let j=0;j<12;j++)place(lampions,side*12+j,(j-5.5)*2.45,1.92+.29*Math.cos(j*1.57),18.4,a);
 }
 let previous="PEMILU";
 return (env,low)=>{
   const title=env.election?"PEMILU":env.heat>=75?"DARURAT":env.heat>=50?"WASPADA":"KOTA";
   if(previous!==title){
     previous=title;ctx.fillStyle="#f6eed9";ctx.fillRect(0,18,256,92);
     ctx.fillStyle="#9c2527";ctx.fillText(title,128,80,244);poster.needsUpdate=true;
   }
   light.emissive.set(env.heat>=75?0xff4016:0xffb351);
   const on=env.night||env.dusk;
   light.emissiveIntensity=env.heat>=75?2.8:on?2.4:.09;
   pools.visible=on&&!low;pools.material.opacity=env.wet ? .52 : .28;
   banners.visible=env.election||env.heat>=50;lampions.visible=!!env.festival;
 };
}
