import assert from "node:assert/strict";
const nodes={};
class Element {
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.classList={add(){},toggle(){},remove(){}};this.style={setProperty(){}}}
 append(...x){this.children.push(...x)}
 prepend(n){this.children.unshift(n)}
 get firstChild(){return this.text?{textContent:this.text}:this.children[0]}
 get childElementCount(){return this.children.length}
 set textContent(t){this.text=String(t);this.children=[]}
 get textContent(){return (this.text||"")+this.children.map(x=>x.textContent).join(" ")}
 replaceChildren(){this.textContent=""}
 setAttribute(k,v){this[k]=v}
 showModal(){this.open=true}
 close(){this.open=false}
 click(){this.onclick?.({currentTarget:this})}
 querySelector(sel){return this.children.find(n=>"."+n.className===sel)}
 querySelectorAll(){return []}
 getBoundingClientRect(){return {bottom:54}}
}
const $=id=>nodes[id]??=new Element("section");
globalThis.document={body:new Element("body"),getElementById:$,createElement:t=>new Element(t),addEventListener(){},querySelector:()=>null};
globalThis.window=globalThis;globalThis.addEventListener=()=>{};
globalThis.ResizeObserver=class{observe(){}};
globalThis.setInterval=globalThis.setTimeout=()=>0;
const {tableUI,organizeRoom}=await import("../table.js");
const {room,dashboard}=await import("../definitive.js");
const s={turn:0,tc:0,tone:1,market:{round:12,history:[]},phase:"lobby",owner:{1:1},level:{1:2},pledge:{},players:["Ana","Bima","Citra"].map((name,i)=>({name,stats:{score:1230-i*100,path:[],lands:2,rent:90,byTile:{},tax:10,upkeep:40,duels:2,trades:5,profit:30},money:i?null:1200})),limit:12,format:"Draft",rules12:{k:0,capital:100,rent:100,tax:100,seconds:0,rate:0,quests:1},fun:{every:0},activity:[{kind:"Giliran",text:"Ana",tc:0,turn:0}]};
const a=$("actions");room(a,s,true,0,()=>{});organizeRoom(a,s,"RUANG",true);
assert.equal(a.children[1].children.length,4);
a.children[1].children[1].click();assert.equal(a.children[3].hidden,false);
let pause=0;
const draw=tableUI({T:[{},{name:"Jawa Barat"}],eco:{assets:(_,i)=>i===1?[1]:[],quote:()=>300,rent:()=>60},network:()=>({rtt:90}),pause:()=>pause++});
const node=id=>document.body.children.find(n=>n.id===id);
s.phase="roll";draw(s,0,true,"RUANG");
const dock=node("shortcuts"),pop=node("tableBook");
dock.children.find(x=>x.text==="Aset").click();pop.children[1].children[1].click();
assert.match(pop.textContent,/Jawa Barat/);assert.doesNotMatch(pop.textContent,/Saldo|null|1\.200\.000/);
pop.close();dock.children.find(x=>x.text==="Riwayat").click();assert.match(pop.textContent,/Giliran Ana/);
s.breakState={};draw(s,0,true);assert.ok(node("intermission").open);assert.ok(!pop.open);
node("intermission").children.at(-1).click();assert.equal(pause,1);delete s.breakState;
s.turn=1;s.tc=1;draw(s,0,true);assert.match(node("turnToast").textContent,/Giliran Bima/);
s.phase="over";s.ranking=[0,1,2];s.log="Ana menang!";draw(s,0,true);dashboard(s,0,[],()=>{},0);
assert.match(node("detail10").textContent,/JUARA/);assert.match(node("detail10").textContent,/Ahli negosiasi/);
console.log("Lobby, tabs, asset privacy, activity, break, turn, podium and badges OK");
