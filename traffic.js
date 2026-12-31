// Satu siklus per sisi. Mobil berhenti sebelum zebra cross, lalu berakselerasi.
export const profiles=[
 {name:"Performance",ratio:1,shadow:768,cars:4,people:8,rain:120,lod:100},
 {name:"Balanced",ratio:1.25,shadow:1536,cars:8,people:22,rain:420,lod:360},
 {name:"High",ratio:1.5,shadow:2048,cars:12,people:32,rain:850,lod:720},
 {name:"Ultra",ratio:1.85,shadow:3072,cars:12,people:40,rain:1500,lod:1450}
];
export function junction(time){
 const phase=time%25,x=Math.max(0,phase-5);
 const distance=x<2?x*x/4:x<=18?x-1:18-(20-x)**2/4;
 return {side:Math.floor(time/25)+distance/18,red:phase<5,amber:phase>=22,
   brake:phase>=23||phase<5,walk:phase>=.25&&phase<4.75,
   crossing:Math.min(1,Math.max(0,(phase-.25)/4.5)),cycle:Math.floor(time/25)};
}
export function roadAt(j,slot,inward=false){
 const r=1.65,L=17-r,length=2*L+r*Math.PI/2;
 const p=(4+j.side+slot%4)*length+L-2.55-Math.floor(slot/4)*9;
 const a=Math.floor(p/length)*Math.PI/2,q=p%length,b=Math.max(0,q-2*L)/r;
 const x=-L+Math.min(q,2*L)+r*Math.sin(b),z=L+r*Math.cos(b);
 const c=Math.cos(a),s=Math.sin(a),dir=inward?-1:1;
 return {x:dir*(x*c+z*s+dir*.48*Math.sin(a+b)),z:z*c-x*s+dir*.48*Math.cos(a+b),yaw:inward?Math.PI-a-b:a+b};
}
export function activity(s){
 const level=Object.values(s?.level||{}),lots=Object.keys(s?.owner||{}).length;
 const growth=Math.min(1,(lots+level.reduce((a,b)=>a+b,0))/45);
 return {growth,crisis:!!s?.rescue||s?.news?.id==="krisis"||s?.market?.stability<48,
   emergency:(s?.chaos?.meter||0)>=75||!!s?.trust?.window,
   festival:s?.phase==="over"||s?.party?.event!=null};
}
const fleetOrder=[0,1,2,3,4,2,1,0,2,1,0,3];
export function vehicleType(i,env){
 if(i===0&&env.emergency)return 4;
 if(i===0&&env.tour||i===2&&env.mudik)return 3;
 if(i===1&&env.freight)return 4;
 return fleetOrder[i%fleetOrder.length];
}
