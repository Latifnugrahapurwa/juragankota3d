import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {vehicleType,profiles} from "../traffic.js";
const dir=new URL("../assets/studio/",import.meta.url);
const read=name=>readFileSync(new URL(name,dir));
const raw=read("kota.glb");
assert.equal(raw.toString("ascii",0,4),"glTF");
assert.equal(raw.readUInt32LE(4),2);
assert.equal(raw.readUInt32LE(8),raw.length);
const doc=JSON.parse(raw.toString("utf8",20,20+raw.readUInt32LE(12)));
assert.equal(doc.buffers.length,1);
assert.ok(!doc.buffers[0].uri);
const vehicles=["sedan","suv","ojek","bus","boxVan","angkot"];
const names=["monas","candi","gadang","joglo","arcade","vest","figurine",...vehicles];
let triangles=0;
for(const name of names){
 const node=doc.nodes.find(n=>n.name===name);
 assert.ok(node,name);
 const primitives=doc.meshes[node.mesh].primitives;
 const slots=new Set();
 for(const p of primitives){
  for(const key of ["POSITION","NORMAL","TEXCOORD_0"])assert.ok(doc.accessors[p.attributes[key]],key);
  const slot=doc.materials[p.material].name;
  assert.ok(!slots.has(slot),slot);slots.add(slot);
  const count=doc.accessors[p.indices].count;
  assert.equal(count%3,0);triangles+=count/3;
  const box=doc.accessors[p.attributes.POSITION];
  assert.ok([...box.min,...box.max].every(Number.isFinite));
 }
 if(name==="vest")assert.ok(slots.has("silk")&&slots.has("brass"));
 if(name==="figurine")assert.ok(slots.has("skin")&&slots.has("hair"));
}
assert.ok(triangles<27000);
for(const p of profiles){
 assert.ok(p.cars+3<=15);
 for(let i=0;i<p.cars;i++)assert.ok(vehicles[vehicleType(i,{})]);
}
for(const n of ["alloy","marble","songket"])for(const suffix of ["","-n","-r"]){
 const b=read(n+suffix+".webp");
 assert.equal(b.toString("ascii",8,12),"WEBP");
 assert.equal(b.readUInt32LE(4)+8,b.length);
}
const bytes=readdirSync(dir).reduce((s,f)=>s+read(f).length,0);
assert.ok(bytes<2e6);
console.log("V12.5.5",names.length,"nodes",triangles,"triangles",bytes,"bytes OK");
