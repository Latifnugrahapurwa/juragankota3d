// Satu jadwal untuk host dan presentasi lokal, dalam milidetik.
export const rollTime=(steps,salary=false)=>3300+(steps?400+steps*320:0)+(salary?1200:0);
export const shots={
 champion:[5,8200],return:[5,4500],out:[5,4000],
 break:[4,2800],tower:[4,4600],chaos:[4,3400],
 duel:[3,2400],win:[3,2600],premium:[3,3450],trade:[3,2400],windfall:[3,2350],
 rent:[2,980],angry:[1,1200]
};
export function plan(events,paid,short){
 const adjusted=events.map(e=>e.kind==="rent"&&paid[e.i]>=250?{...e,kind:"windfall"}:e);
 return adjusted.sort((a,b)=>shots[b.kind][0]-shots[a.kind][0]||shots[b.kind][1]-shots[a.kind][1]).map(e=>{
   const [rank,ms]=shots[e.kind];return {...e,rank,ms:short?Math.round(ms*.62):ms};
 });
}
export function cameraIntent(style,shot,focus,actor,quiet){
 if(quiet||style==="free"||style==="board")return null;
 if(style==="follow")return actor;
 if(style==="watch")return shot?.target||actor;
 if(style==="film")return shot?.target||focus;
 return shot?.rank>=3?shot.target:null;
}
export function soundtrack(s,now){
 if(!s||s.phase==="lobby")return 0;
 if(s.phase==="over")return 6;
 if(s.rescue)return 5;
 if(s.auction)return 3;
 if(s.duel||s.party)return 2;
 if(s.chaos?.until>now||s.trust?.window)return 4;
 return 1;
}
// Periksa jalur pandang dari sisi selatan papan, tanpa raycast ke seluruh kota.
export function blockedView(pos,sites){
 return sites.some(([x,z,level])=>{
   const gap=z-.62-pos.z;
   return level>=2&&Math.abs(x-pos.x)<.94&&gap>.1&&gap<.55+level*.54;
 });
}
