import * as T from 'three';
// Peta relief dibuat sekali per material.
export function craft(M,rand){
 function coat(key,base,nx,ny,type){
  const c=document.createElement('canvas');c.width=c.height=512;
  const g=c.getContext('2d');g.fillStyle='#392f2a';g.fillRect(0,0,512,512);
  const w=512/nx,h=512/ny;
  for(let y=0;y<ny;y++)for(let x=-1;x<nx;x++){
   const a=x*w+(type==='stone'&&y%2?w/2:0),b=y*h;
   const color=new T.Color(base).multiplyScalar(.69+.57*rand());
   const grad=g.createLinearGradient(a,b,type==='roof'?a+w:a,type==='roof'?b:b+h);
   for(const [p,k] of [[0,.53],[.11,1.22],[.42,1],[.8,.84],[1,.48]])grad.addColorStop(p,color.clone().multiplyScalar(k).getStyle());
   g.fillStyle=grad;g.beginPath();g.roundRect(a+.65,b+.5,w-1.3,h-1.1,type==='stone'?3:1);g.fill();
   if(type==='wood')for(let i=0;i<46;i++){
    g.strokeStyle=i%3?'#20090035':'#fcd89528';g.beginPath();const q=b+rand()*h;
    g.moveTo(a,q);g.bezierCurveTo(a+.38*w,q+rand()*7,a+.63*w,q-4,a+w,q);g.stroke();
   }
  }
  const im=g.getImageData(0,0,512,512);
  for(let i=0;i<im.data.length;i+=4){const v=rand()*24-12;for(let j=0;j<3;j++)im.data[i+j]+=v}
  g.putImageData(im,0,0);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
  M[key]=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.085,roughness:type==='wood'?.46:.74});
 }
 coat('wood','#955434',1,8,'wood');coat('tile','#b95736',26,9,'roof');coat('dark','#3d3840',26,9,'roof');
 coat('stone','#a99b86',9,14,'stone');coat('brick','#a95439',8,14,'stone');
 M.gold.metalness=.79;M.gold.roughness=.24;
}
export function garden(scene,kit){
 const {M,at,add,B,C,rand}=kit;
 const leaf=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.68,side:T.DoubleSide});
 const wind={value:0};
 leaf.onBeforeCompile=shader=>{
   shader.uniforms.wind=wind;
   shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x += .052*sin(wind+position.z*1.1+position.y)*max(0.,position.y); transformed.z += .042*cos(wind*.8+position.x)*max(0.,position.y);');
 };
 const foliage=new T.SphereGeometry(1,12,9);
 const canopy=document.createElement('canvas');canopy.width=canopy.height=128;
 const brush=canopy.getContext('2d');
 brush.fillStyle='#5a7844';brush.fillRect(0,0,128,128);
 for(let i=0;i<650;i++){
   brush.beginPath();brush.fillStyle=['#d8e0a7','#94b869','#788a50','#607948'][i%4];
   brush.ellipse(rand()*128,rand()*128,2.3,5.2,rand()*Math.PI,0,6.29);brush.fill();
 }
 leaf.map=new T.CanvasTexture(canopy);leaf.map.colorSpace=T.SRGBColorSpace;
 leaf.bumpMap=leaf.map;leaf.bumpScale=.07;
 function cluster(x,y,z,r){
  const g=foliage.clone(),v=g.attributes.position,colors=[];
  const green=new T.Color().setHSL(.22+rand()*.1,.43+rand()*.3,.18+rand()*.19);
  for(let i=0;i<v.count;i++)colors.push(...green.clone().multiplyScalar(.72+v.getY(i)*.32+rand()*.31).toArray());
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  add(g,leaf,x,y,z,rand()*6,0,rand()-.5,r,r*.8,r*.83);
 }
 for(const sign of [-1,1]){
  for(const z of [-9,-5,2.4,5.8,9.9]){
   at(sign*8.57,z);
   C(.075,.154,1.62,M.trunk,0,0,0,12);
   for(let i=0;i<5;i++){
    const a=i*1.257;
    add(new T.CylinderGeometry(.03,.066,.85,9),M.trunk,.24*Math.cos(a),1.45,.24*Math.sin(a),-a,0,-.63);
   }
   for(let i=0;i<42;i++){
    const a=i*2.4,r=.84*Math.sqrt(rand());
    cluster(r*Math.cos(a),2.55-r*.86+rand()*.35,r*Math.sin(a),.25+rand()*.22);
   }
  }
 }
 // Oklusi kontak lembut pada ubin di bawah miniatur.
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 const shadow=g.createRadialGradient(64,64,6,64,64,64);shadow.addColorStop(0,'#160f09bd');shadow.addColorStop(.62,'#170e0870');shadow.addColorStop(1,'#160f0900');g.fillStyle=shadow;g.fillRect(0,0,128,128);
 const spots=[];
 for(const [x,z] of [[-7,-7],[7,-7],[-7,0],[7,0],[0,-8.4],[-3.8,-8.4],[3.8,-8.4],[0,8.65],[-5.6,8.5],[5.6,8.5],[5.9,-3.46],[-5.7,-3.36]])spots.push([x,.024,z,x===0&&z>0?9:4.6,4.2]);
 for(let k=0;k<4;k++)for(let j=-5;j<=5;j++)spots.push(k%2?[k===1?20.5:-20.5,-.879,j*3.32,4.5,4]:[j*3.32,-.879,k===0?-20.5:20.5,4,4.5]);
 const shade=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),spots.length);
 spots.forEach(([x,y,z,w,d],i)=>shade.setMatrixAt(i,new T.Matrix4().makeScale(w,1,d).setPosition(x,y,z)));scene.add(shade);
 return t=>wind.value=t*.0013;
}
