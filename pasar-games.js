// Tantangan berbasis input lokal. Waktu tiba paket tidak memengaruhi nilai.
export const additions=[
 ["Makan Kerupuk","Gigit saat kerupuk berayun tepat di tengah. Enam kesempatan."],
 ["Panjat Pinang","Pilih tenaga untuk setiap pijakan. Sisa tenaga terbatas, cocokkan dengan angka sasaran."],
 ["Bakiak","Ikuti enam ketukan di zona emas. Dalam tim, samakan langkah untuk bonus."],
 ["Egrang","Condongkan badan melawan angin. Dekatkan titik keseimbangan ke tengah."],
 ["Gasing","Perkirakan putaran tali dan arah lempar agar gasing berhenti di pusat arena."],
 ["Tebak Harga Warung","Hitung total belanja dari daftar harga warung simulasi. Tebakan terdekat menang."]
];
export const int122=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
export const clamp122=x=>Math.max(0,Math.min(100,Math.round(x)));
export function basket(q){
 return ["Bakwan","Es teh","Sate telur","Nasi kucing"].map((n,i)=>[n,1+q.holes[i]%4,1+q.bugs[i]%6]);
}
export const total122=q=>basket(q).reduce((z,[,qty,price])=>z+qty*price,0);
export const force122=(g,q,j)=>g===9?1+q.bugs[j]%3:g===11?100-q.marks[j]:g===10?q.marks[j]:50;
export function spin(q,x,y){
 const distance=Math.hypot(x*1.1-q.target[0],y+q.target[1]-60);
 return clamp122(100-distance*1.6);
}
export function grade122(g,q,v){
 if(g===12){
   if(v.length!==2||!v.every(n=>int122(n,100)))return null;
   const n=spin(q,...v);return [n,n+" / 100"];
 }
 if(g===13){
   if(v.length!==1||!int122(v[0],150))return null;
   const delta=Math.abs(total122(q)-v[0]);return [150-delta,"Rp"+(v[0]*1000).toLocaleString("id-ID")+" · selisih "+delta+" ribu"];
 }
 if(g<8||g>11||!Number.isInteger(g)||v.length!==6)return null;
 if(g===9){
   if(!v.every(n=>int122(n,3))||v.reduce((a,b)=>a+b,0)>12)return null;
   const n=v.reduce((a,x,j)=>a+(x?Math.max(0,3-Math.abs(force122(g,q,j)-x)):0),0);
   return [n,n+" m"];
 }
 if(!v.every(n=>int122(n,100)||n===-1))return null;
 const n=v.reduce((a,x,j)=>a+(x<0?0:Math.max(0,50-Math.abs(x-force122(g,q,j)))),0);
 return [n,n+" / 300"];
}
export function bot122(g,q){
 const err=n=>Math.floor(Math.random()*(2*n+1))-n;
 if(g===13)return [Math.max(0,total122(q)+err(8))];
 if(g===12)return [clamp122(q.target[0]/1.1+err(28)),clamp122(60-q.target[1]+err(28))];
 if(g===9)return [2,2,2,2,2,2];
 return q.marks.map((_,j)=>clamp122(force122(g,q,j)+err(26)));
}
