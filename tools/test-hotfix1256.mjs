import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
globalThis.addEventListener = () => {};
const game = readFileSync(new URL("../game.js", import.meta.url), "utf8");
const imports = Object.assign(
  {},
  await import("../market.js"),
  await import("../fairplay.js"),
  await import("../motion.js"),
  await import("../chaos.js"),
  await import("../trust.js"),
  await import("../party.js"),
  await import("../revival.js"),
  await import("../tongkrongan.js"),
  await import("../arena.js"),
  await import("../contracts.js"),
  await import("../expansion.js"),
  await import("../extras.js"),
  await import("../economy.js"),
  { decks: (await import("../cards.js")).default },
);
const timers = [];
const run = new Function(
  ...Object.keys(imports),
  "setTimeout",
  "broadcast",
  game.slice(
    game.indexOf("const PROV ="),
    game.indexOf("// ---------- Jaringan"),
  ) +
    ";return {S,TILES,eco,act,settle,move,land,closeAuction,bankrupt,missions,choose,draw,rent,duel,news,nextTurn,DECKS,present,view,exchange,endDuel,business,comp,leave,watchTurn,social,chaos,trust,finish10,party,revival,requestBreak}",
);
function start(n = 2, settings={}) {
  timers.length = 0;
  const g = run(
    ...Object.values(imports),
    (fn, ms) => timers.push({ fn, ms }),
    () => {},
  );
  g.S.players = Array.from({ length: n }, (_, j) => ({
    pos: 0,
    name: "P" + j,
    jail: 0,
  }));
  g.act(0,{type:"settings",limit:0,format:"Bebas",...settings});
  g.act(0, { type: "start" });
  return g;
}
let failed=0;
function check(name,fn){
 try {fn();console.log("OK",name)}
 catch(e){failed++;console.error(name,e.message.slice(0,130))}
}
check("bids from eliminated buyers",()=>{
 const g=start(3),s=g.S;
 s.owner[1]=0;g.present(1,16,true);g.choose(0);g.choose(1);g.choose(1);
 assert.equal(s.ask.who,2);g.leave(1);g.choose(0);assert.equal(s.owner[1],0);
});
check("all seats reconnecting",()=>{
 const g=start(3);g.S.players.forEach(p=>p.away=1);g.nextTurn();assert.equal(g.S.tc,1);
});
check("recovery with second debtor",()=>{
 const g=start(3),s=g.S;s.players[0].money=s.players[1].money=-30;g.settle();
 g.act(0,{type:"bank",op:"loan",n:s.rescue.n,amount:200});
 assert.equal(s.rescue.who,1);assert.equal(s.players[0].stats.saved,1);
});
check("host chat during rescue and after finish",()=>{
 const g=start(2),s=g.S;s.players[1].money=-30;g.settle();
 for(const msg of ["help","gg"]){
 g.act(0,{type:"chat",text:msg});assert.equal(s.chat?.at(-1)?.text,msg);
 if(msg==="help")g.leave(1);
 }
});
check("private snapshot",()=>{
 const g=start(3);g.S.before=[100,200,300];assert.equal(g.view(-1).before,undefined)
});
check("last opponent leaves during bank auction",()=>{
 const g=start(2);g.S.auction={seller:-1,leader:-1,i:1};g.leave(1);assert.equal(g.S.phase,"over")
});
check("no automatic wedding payment on exit",()=>{
 const g=start(4),s=g.S,before=s.players[0].money;
 g.present(0,g.DECKS[0].findIndex(c=>c[0]==="Hajatan"));g.choose(0);
 assert.equal(s.ask.who,1);g.leave(3);g.leave(1);
 assert.equal(s.ask.who,2);assert.equal(s.players[0].money,before);
 g.choose(1);assert.equal(s.ask,null);
});
check("previous bidder wins after highest leaves",()=>{
 const g=start(4),s=g.S;s.owner[1]=0;g.present(1,16,true);
 for(const o of [0,1,1,1])g.choose(o);
 assert.equal(s.ask.who,3);g.leave(2);g.choose(0);assert.equal(s.owner[1],1)
});
check("withdrawn opponent during dispute",()=>{
 const g=start(3),s=g.S;s.owner[1]=1;g.present(1,0,true);
 for(const o of [0,0,1])g.choose(o);
 assert.equal(s.ask.who,2);g.leave(1);g.choose(1);assert.equal(s.owner[1],undefined)
});
check("no pending card when final opponent leaves",()=>{
 const g=start(2);g.present(1,0,true);g.leave(1);assert.equal(g.S.phase,"over");assert.equal(g.S.ask,null)
});
check("no stale discount on repossessed land",()=>{
 const g=start(3),s=g.S;s.owner[1]=1;
 g.present(1,g.DECKS[1].findIndex(c=>c[0]==="Perang harga"),true);
 g.choose(0);g.choose(0);assert.equal(s.ask.labels[1],g.TILES[1].name);
 g.leave(1);g.choose(1);assert.equal(s.half[1],undefined);
});
check("pause holds timer and rejects stale expiry",()=>{
 const g=start(3),s=g.S;g.watchTurn();
 const timer=timers.at(-1),before=s.clock;
 before.start=Date.now()-6000;before.until=Date.now()+17800;
 g.requestBreak();g.watchTurn();assert.ok(s.breakState);assert.equal(s.clock,null);
 const ms=s.breakState.ms;assert.ok(ms>17500&&ms<=17800);
 before.until=0;timer.fn();g.act(0,{type:"roll"});assert.equal(s.phase,"roll");assert.equal(s.tc,0);
 g.act(1,{type:"chat",text:"sebentar"});assert.equal(s.chat.at(-1).text,"sebentar");
 assert.equal(g.view(1).breakState.ms,ms);g.requestBreak();g.watchTurn();
 assert.equal(s.clock.until-s.clock.start,ms);assert.notEqual(before.id,s.clock.id);
});
check("pending pause waits for joint decisions and supports cancellation",()=>{
 for(const k of ["ask","auction","deal","party","duel","rescue","election"]){
   const g=start(2),s=g.S;s[k]={};g.requestBreak();g.watchTurn();
   assert.ok(!s.breakState&&s.breakWanted);g.requestBreak();assert.equal(s.breakWanted,false);
   g.requestBreak();s[k]=null;g.watchTurn();assert.ok(s.breakState);
 }
});
if(failed)process.exitCode=1;
