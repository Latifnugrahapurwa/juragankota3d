// In-memory MQTT, with duplicate subscription handshakes and a dropped client.
import assert from "node:assert/strict";
import Peer from "../net.js";
globalThis.addEventListener=()=>{};
const clients=[];
globalThis.mqtt={connect(url,config){
 const handlers={};
 const client={
   config,topics:[],on:(event,fn)=>handlers[event]=fn,
   fire:(event,...args)=>handlers[event]?.(...args),
   subscribe(topics,_,cb){this.topics=topics;cb()},
   publish(topic,payload){for(const c of clients)if(c.topics.includes(topic))c.fire("message",topic,payload)},
   end(){this.topics=[]}
 };
 clients.push(client);return client;
}};
const host=new Peer("room"),received=[];
let count=0,closes=0;
host.on("connection",c=>{
 count++;c.on("data",x=>c.send({ack125:x.seq}));c.on("close",()=>closes++);
});
host.mq.fire("connect");
for(let i=0;i<8;i++){
 const p=new Peer();const link=p.connect("room");let opens=0;
 link.on("open",()=>opens++);link.on("data",m=>received.push(m.ack125));
 p.mq.fire("connect");p.ready();
 assert.equal(opens,1);assert.equal(count,i+1);
 link.send({seq:i});assert.equal(received.at(-1),i);
 const {topic,payload}=p.mq.config.will;
 host.mq.fire("message",topic,payload);host.mq.fire("message",topic,payload);
 assert.equal(closes,i+1);p.stop();
}
let resumed=0;host.on("resumed",()=>resumed++);host.mq.fire("connect");
assert.equal(resumed,1);assert.equal(received.length,8);
console.log("V12.5.0 mock MQTT 8 sessions, duplicate join/bye, ACK and host resubscribe OK");
const failing=new Peer("subscription-test");
let bad=0,opened=0;
failing.on("error",()=>bad++);failing.on("open",()=>opened++);
failing.mq.subscribe=(topics,q,cb)=>cb(null,[{qos:128}]);
failing.mq.fire("connect");assert.equal(bad,1);assert.equal(opened,0);
failing.mq.subscribe=(topics,q,cb)=>cb(new Error("lost subscription"));
failing.mq.fire("connect");assert.equal(bad,2);assert.equal(opened,0);
failing.mq.subscribe=(topics,q,cb)=>cb(null,[{qos:1}]);
failing.mq.fire("connect");assert.equal(opened,1);
console.log("Rejected subscriptions and recovery OK");
