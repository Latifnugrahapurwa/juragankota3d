import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {junction} from "../traffic.js";
const data=readFileSync(new URL("../assets/focus/close.glb", import.meta.url));
assert.equal(data.toString("ascii",0,4),"glTF");
assert.equal(data.readUInt32LE(4),2);
assert.equal(data.readUInt32LE(8),data.length);
assert.ok(data.length<1200000);
const n=data.readUInt32LE(12);
const doc=JSON.parse(data.toString("utf8",20,20+n));
const parts=name=>doc.meshes[doc.nodes.find(o=>o.name===name).mesh].primitives;
const triangles=name=>parts(name).reduce((sum,p)=>sum+doc.accessors[p.indices].count/3,0);
const face=parts("portrait")[0],colors=doc.accessors[face.attributes.COLOR_0];
assert.equal(colors.count,doc.accessors[face.attributes.POSITION].count);
assert.equal(colors.componentType,5123);
const offset=28+n+doc.bufferViews[colors.bufferView].byteOffset+(colors.byteOffset||0);
for(let i=offset;i<offset+colors.count*8;i+=8)assert.ok(data.readUInt16LE(i)>=data.readUInt16LE(i+2),"Pigmen kulit");
const actors=["portrait","eyes","brows","tailor"];
const vehicles=["sedan","suv","ojek","angkot","boxVan","bus"];
for(const name of vehicles){
 const mats=parts(name).map(p=>doc.materials[p.material].name);
 for(const key of ["ax_tyre","ax_rim","paint","wind"])assert.ok(mats.includes(key),name+" "+key);
 assert.ok(triangles(name)<3000);
}
const count=a=>a.reduce((acc,name)=>acc+triangles(name),0);
assert.ok(count(actors)<8000);
for(let cycle=0;cycle<4;cycle++){
 const time=cycle*25;
 for(let f=1;f<=300;f++)assert.equal(junction(time+f/60).side,junction(time).side);
}
console.log("V12.5.6 GLB OK",data.length,"bytes",count(actors),"actor triangles",count(vehicles),"fleet triangles");
