import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cast,gestures,moments,parseLook} from "../cast.js";
assert.equal(cast.length,18);
assert.equal(new Set(cast.map(x=>x[1])).size,18);
assert.deepEqual(parseLook({shape:-1,color:"1"}),{shape:8,color:0});
const base={market:{},players:[{name:"Adi"},{name:"Ali"}],trust:{pacts:[{id:1,a:0,b:1}],betrayals:[]},level:{},owner:{},turn:0,phase:"roll"};
const check=(kind,extra,j=-1)=>{
 const s={...base,...extra},copy=structuredClone(s);
 const event=moments(base,s)[0];
 assert.equal(event.kind,kind);assert.equal(event.j,j);assert.deepEqual(s,copy);
 assert.deepEqual(moments(s,s),[]);
};
check("champion",{ranking:[0,1],phase:"over"});
check("return",{players:[{revival:{}},{}]});
check("out",{players:[{out:true},{}]});
check("tower",{level:{1:4},owner:{1:0}});
check("premium",{owner:{1:0},lots:{1:{price:275}}});
check("chaos",{chaos:{last:4,text:"Krisis"}});
check("break",{trust:{pacts:[],betrayals:["Adi"]}},1);
check("duel",{duel:{stage:"ready",a:0,b:1}},1);
check("duel",{party:{phase:"invite",n:1,seats:[0,1]}},1);
check("win",{duel:{stage:"result",a:0,b:1,winner:1,n:2}},0);
for(const [kind,expected,text] of [["trade","trade","Adi dan Ali sepakat berdagang."],["trust","angry","? → Adi"],["rent","rent","Ali membayar sewa"]])
 check(expected,{edition:1,kabar:[{id:1,i:0,text,kind,partner:1}]},kind==="trade"?1:-1);
// Lightweight scene graph double, no GPU required.
class Node{
 children=[];userData={};visible=true;
 vector(){return {x:0,y:0,z:0,set(x,y,z){assert.ok([x,y,z].every(Number.isFinite));Object.assign(this,{x,y,z})},setScalar(){}}}
 position=this.vector();rotation=this.vector();scale=this.vector();
 add(...nodes){this.children.push(...nodes)}
 traverse(f){f(this);this.children.forEach(c=>c.traverse(f))}
 clear(){this.children=[]}
}
class Mesh extends Node{isMesh=true;constructor(g,m){super();this.geometry=g;this.material=m}}
class Shape{
 attributes={position:{count:1}};
 scale(){return this}rotateX(){}rotateY(){}rotateZ(){}translate(){}setAttribute(){}toArray(){}dispose(){}
}
const T=new Proxy({Group:Node,Mesh},{get:(o,k)=>o[k]||Shape});
const src=readFileSync(new URL("../chars.js",import.meta.url),"utf8").replace(/^import .*$/gm,"").replaceAll("export ","");
const rig=Function("T","atelier","mergeGeometries","cast","gestures","parseLook",src+";return {figure,poseActor,tickActor,cue,disposeFigure}")(T,()=>{},()=>new Shape(),cast,gestures,parseLook);
cast.forEach((_,id)=>{
 assert.equal(parseLook({shape:id}).shape,id);
 const g=new Node();rig.figure(T,null,g,id,"#ff0000");
 const a=g.userData.actor;
 gestures.forEach((_,k)=>{
   rig.poseActor(g,k,1);
   assert.equal(a.phone.visible,k===6);assert.equal(a.cash.visible,k===5);
 });
 rig.tickActor(g,0,2500,true,false,false,false);assert.equal(a.detail.visible,false);
 rig.cue(g,1,3000);rig.tickActor(g,performance.now(),2500,true,false,false,false);assert.ok(a.detail.visible);
 a.until=0;a.next=0;rig.tickActor(g,((21-(id*3)%21)+1)*1000,1,false,false,false,false);assert.equal(a.prop.visible,id>=8&&id!==13);
 rig.disposeFigure(g);assert.equal(g.children.length,0);
});
console.log("V12.4 · 13 event cases and 180 pose combinations OK (mock scene)");
const {socialHost}=await import("../tongkrongan.js");
const same={...base,players:[{name:"Ani"},{name:"Ani"},{name:"Ani"}]};
socialHost(same).publish("trade",0,"Ani dan Ani sepakat berdagang.","",2);
assert.equal(moments(base,same)[0].j,2);
