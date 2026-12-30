import * as T from 'three';
export function garden(scene){
 // Oklusi kontak lembut pada ubin di bawah miniatur.
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 const shadow=g.createRadialGradient(64,64,6,64,64,64);shadow.addColorStop(0,'#160f09bd');shadow.addColorStop(.62,'#170e0870');shadow.addColorStop(1,'#160f0900');g.fillStyle=shadow;g.fillRect(0,0,128,128);
 const spots=[];
 for(const [x,z] of [[-7,-7],[7,-7],[-7,0],[7,0],[0,-8.4],[-3.8,-8.4],[3.8,-8.4],[0,8.65],[-5.6,8.5],[5.6,8.5],[5.9,-3.46],[-5.7,-3.36]])spots.push([x,.024,z,x===0&&z>0?9:4.6,4.2]);
 for(let k=0;k<4;k++)for(let j=-5;j<=5;j++)spots.push(k%2?[k===1?20.5:-20.5,-.879,j*3.32,4.5,4]:[j*3.32,-.879,k===0?-20.5:20.5,4,4.5]);
 const shade=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),spots.length);
 spots.forEach(([x,y,z,w,d],i)=>shade.setMatrixAt(i,new T.Matrix4().makeScale(w,1,d).setPosition(x,y,z)));scene.add(shade);
 return ()=>{};
}
