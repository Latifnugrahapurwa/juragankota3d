import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
const folder=new URL("../assets/hd/",import.meta.url);
const read=file=>readFileSync(new URL(file,folder));
const sizes={};
for(const [key,limit] of Object.entries({pot:10500,stone:1400,crate:1100,basket:1500,lamp:1700})){
 const b=read(key+".glb");
 assert.equal(b.toString("ascii",0,4),"glTF");
 assert.equal(b.readUInt32LE(4),2);
 assert.equal(b.readUInt32LE(8),b.length);
 const json=JSON.parse(b.toString("utf8",20,20+b.readUInt32LE(12)));
 assert.ok(json.buffers.every(buf=>!buf.uri));
 assert.ok(!json.images?.length);
 let count=0;
 for(const mesh of json.meshes)for(const p of mesh.primitives){
   for(const attr of ["POSITION","NORMAL","TEXCOORD_0"])assert.ok(json.accessors[p.attributes[attr]]);
   count+=json.accessors[p.indices].count/3;
 }
 assert.ok(count>0&&count<=limit,key);
 sizes[key]=count;
}
function webp(name,side){
 const buf=read(name+".webp");
 assert.equal(buf.toString("ascii",8,12),"WEBP");
 const extended=buf.toString("ascii",12,16)==="VP8X";
 for(let i=0;i<2;i++)assert.equal(extended?1+buf.readUIntLE(24+i*3,3):buf.readUInt16LE(26+i*2)&16383,side,name);
}
for(const name of [...Object.keys(sizes),"leaf"]){
 webp(name,512);webp(name+"-n",512);webp(name+"-r",256);
}
for(const name of ["slate","tile","timber"])webp(name,2048);
for(const name of ["slate","tile"])webp(name+"-n",1024);
const files=readdirSync(folder),bytes=files.reduce((sum,f)=>sum+read(f).length,0);
assert.equal(files.length,28);
assert.ok(bytes<3.5*1024**2);
console.log("V12.5.4 GLB, UV, WebP, ukuran OK",sizes,bytes);
