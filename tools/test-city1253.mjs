import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {profiles,junction,roadAt,activity,vehicleType} from "../traffic.js";
for(let i=0;i<12;i++)assert.ok([0,1,2,3,4].includes(vehicleType(i,{})));
const previous=[];
for(let frame=0;frame<=6000;frame++){
 const j=junction(frame/60);
 for(let n=0;n<15;n++){
  const p=roadAt(j,n%12,n>=12),last=previous[n];
  assert.ok([p.x,p.z,p.yaw].every(Number.isFinite));
  if(last){
   const step=Math.hypot(last.x-p.x,last.z-p.z);
   assert.ok(step<.043,"Lompatan di tikungan "+frame+" "+step);
   if(j.walk)assert.ok(step<1e-8);
  }
  assert.ok(Math.max(Math.abs(p.x),Math.abs(p.z))<=17.51);
  if(j.red)assert.ok(Math.min(Math.abs(p.x),Math.abs(p.z))>2);
  previous[n]=p;
 }
}
assert.equal(activity().growth,0);
assert.ok(activity({market:{stability:24}}).crisis);
assert.ok(activity({phase:"over"}).festival);
assert.ok(activity({chaos:{meter:78}}).emergency);
assert.equal(activity({level:Array(38).fill(4)}).growth,1);
assert.ok(profiles.every((p,i)=>!i||p.rain>profiles[i-1].rain&&p.shadow>profiles[i-1].shadow));
// Validate instance capacities and coordinates without a graphics driver.
class Stub{
 constructor(a,b,n){this.limit=n;this.count=n;this.attributes={position:{count:51,getX:i=>i/50,setZ(){}}};this.instanceMatrix=this;this.position=this;this.scale=this;this.rotation=this}
 set(...xyz){assert.ok(xyz.slice(0,3).every(Number.isFinite));return this}
 setMatrixAt(i){assert.ok(i>=0&&i<this.limit)}
 setColorAt(i){this.setMatrixAt(i)}
 setUsage(){}setAttribute(){}updateMatrix(){}setDrawRange(){}computeVertexNormals(){}
 rotateX(){return this}rotateZ(){return this}translate(){return this}
 getContext(){return this}fillRect(){}createRadialGradient(){return this}addColorStop(){}
}
const T=new Proxy({},{get:()=>Stub});
const code=readFileSync(new URL("../dreams.js",import.meta.url),"utf8").replace(/^import .*$/gm,"").replaceAll("export ","");
const {dreams,cityClock}=Function("T","document","activity","junction",code+";return {dreams,cityClock}")(T,{createElement:()=>new Stub()},activity,junction);
const scene={add(){},userData:{}},draw=dreams(scene,i=>[i,0]);
for(const [tier,profile] of profiles.entries()){
 Object.assign(scene.userData,{tier,profile});
 const advance=cityClock();
 for(const t of [0,100,50000]){
  const env={wet:true,night:true,density:1};
  advance(t,{phase:"over"},env);
  assert.ok(env.time<=.201);
  env.vehicles=Array.from({length:15},(_,i)=>({...roadAt(env.junction,i),length:.85,emergency:true}));
  draw(env,Array(8).fill({visible:true,position:{x:0,z:0}}),Array(38).fill({userData:{lv:4}}));
 }
}
console.log("City 12.5.3 · 6001 frames × 15 routes, crossings, 4 tiers, economy, tab gaps and mock instancing OK");
