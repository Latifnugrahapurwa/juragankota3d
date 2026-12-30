import assert from "node:assert/strict";
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.dataset={};this.children=[];this.style={};this.classList={add(){},toggle(){}}}
 append(...items){this.children.push(...items)}
 replaceChildren(){this.children=[]}
 close(){this.open=false}
 showModal(){this.open=true}
 click(){this.onclick?.({currentTarget:this})}
 setAttribute(){}
 querySelector(k){return this[k]??=new Element(k)}
 querySelectorAll(){return []}
}
let key;
const nodes={},selectors={};
globalThis.document={body:new Element("body"),createElement:k=>new Element(k),getElementById:k=>nodes[k]??=new Element(k),
 addEventListener:(k,f)=>{if(k==="keydown")key=f},querySelector:k=>selectors[k],querySelectorAll:()=>[]};
globalThis.addEventListener=()=>{};
const original=globalThis.setInterval;
globalThis.setInterval=()=>{};
const {cleanHUD}=await import("../clean.js");
const {effects,effectStyle}=await import("../definitive.js");
globalThis.setInterval=original;
const $=document.getElementById;
const s={phase:"roll",tc:1,players:[{shape:17,guard:1,name:"Ana",money:300}],owner:{},trap:{},share:{},debt:[],pacts:[],boost:{},
 trust:{effects:[{b:0,k:2,tile:0,end:3}],pacts:[]}};
const TILES=[{name:"Aceh"}];
const layout=cleanHUD({me:()=>0,eco:{assets:()=>[],wealth:()=>300},TILES});
const bar=$("hud").querySelector(".bar");
selectors["#book11"]=$("book11");
let hits=0;nodes.book11.onclick=()=>hits++;
layout(s);
assert.match($("hud").querySelector(".pos").querySelector("small").textContent,/Investor Kripto/);
const fx=effects(s,0,TILES);
assert.equal(effectStyle(fx[0])[0],"guard");assert.equal(effectStyle(fx[1])[0],"bad");
const tab=target=>key({target,code:"Tab",preventDefault(){}});
tab(new Element("input"));assert.ok(!$("wheel1251").open);
tab(document.body);assert.ok($("wheel1251").open);
const find=name=>$("wheel1251").querySelector("nav").children.find(b=>b.children[1].textContent===name);
find("Glosarium").click();assert.equal(hits,1);
bar.children.at(-1).click();find("Aset").click();assert.ok($("book1251").open);
layout({...s,tc:2});assert.ok(!$("book1251").open);
console.log("V12.5.1 HUD mock · menu, keyboard focus, effects, assets and phase close OK");
