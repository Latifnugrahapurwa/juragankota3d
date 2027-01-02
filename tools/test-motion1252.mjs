import assert from "node:assert/strict";
import {rollTime,plan,cameraIntent,blockedView,soundtrack} from "../motion.js";
for(const pace of [1,1.32,1.85])for(let steps=0;steps<=14;steps++){
 for(const paid of [false,true]){
  const local=300+1650+750+600+(steps?400:0)+steps*320+(paid?670+4*75+230:0);
  assert.equal(rollTime(steps,paid)/pace,local/pace);
 }
}
const events=["angry","duel","tower","out","champion","rent"].map(kind=>({kind,i:0}));
assert.deepEqual(plan(events,[100],false).map(x=>x.kind),["champion","out","tower","duel","rent","angry"]);
assert.equal(plan(events,[250],true).find(x=>x.kind==="windfall").ms,1457);
const shot={rank:4,target:"tile"};
for(const [style,expected] of Object.entries({free:null,board:null,smart:"tile",film:"tile",follow:"pawn",watch:"tile"})){
 assert.equal(cameraIntent(style,shot,"focus","pawn",false),expected);
 assert.equal(cameraIntent(style,shot,"focus","pawn",true),null);
}
assert.equal(cameraIntent("smart",null,"focus","pawn",false),null);
assert.ok(blockedView({x:0,z:0},[[0,2,4]]));assert.ok(!blockedView({x:0,z:0},[[0,-2,4]]));
const states=[null,{phase:"roll"},{duel:{}},{auction:{}},{chaos:{until:10}},{rescue:{}},{phase:"over"}];
assert.deepEqual(states.map(s=>soundtrack(s,1)),[0,1,2,3,4,5,6]);
const calls={},ids={},sources=[];
globalThis.document={getElementById:id=>ids[id]??={append(){}},createElement:()=>({append(){}}),addEventListener(){}};
globalThis.addEventListener=(name,f)=>calls[name]=f;
globalThis.window=globalThis;
globalThis.performance={now:()=>time};
let time=500;
const knob=()=>({setTargetAtTime(){},cancelScheduledValues(){},setValueAtTime(){},exponentialRampToValueAtTime(){}});
const node=()=>({connect(v){return v},start(...v){sources.push(v)},stop(){},gain:knob(),frequency:knob()});
globalThis.AudioContext=class{
 currentTime=1;createGain=node;createOscillator=node;createBufferSource=node;
 async decodeAudioData(){return {duration:84}}
};
globalThis.fetch=async()=>({arrayBuffer:async()=>new ArrayBuffer(0)});
const {soundscape,sound}=await import("../ambience.js");
calls.pointerdown();await new Promise(done=>setImmediate(done));
for(const s of states){time+=500;soundscape(s,{},1)}
assert.equal(sources.length,9);
for(const key of ["shake","turn","gavel","coin","step","deed","build","card","register","return","break","end"])sound(key);
const count=sources.length;ids.sound10.onclick();sound("step");assert.equal(sources.length,count);
console.log("V12.5.2 · 90 timings, priorities, camera targets, sightline, audio transitions and mute OK");
ids.sound10.onclick();time+=4000;
const prior=sources.length;
sound("turn");sound("turn");sound("turn");assert.equal(sources.length-prior,1);
time+=2500;soundscape({phase:"roll",breakState:{}},{},1);
sound("gavel");assert.equal(sources.length-prior,1);
time+=2500;soundscape({phase:"roll"},{},1);
const resumed=sources.length;
for(let i=0;i<10;i++){time+=250;soundscape({phase:"roll"},{},1)}
assert.equal(sources.length,resumed);
console.log("Audio · event deduplication, pause, resume and quiet intervals OK");
