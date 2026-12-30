// Kosmetik saja. ID 0–7 mempertahankan pilihan pemain lama.
export const cast=[
 ["Punggawa","Pu","Berwibawa","Janji dipegang, tanah dijaga.",.78],
 ["Penari","Pe","Anggun","Langkah berikutnya milikku.",1.15],
 ["Petani","Pt","Tekun","Tanam sekarang, panen nanti.",.88],
 ["Nakhoda","Na","Tegas","Haluan baru, tujuan sama.",.95],
 ["Pemain Suling","Su","Tenang","Semua ada iramanya.",.71],
 ["Pendekar","Pd","Pemberani","Silakan maju duluan.",1.2],
 ["Perajin","Pr","Teliti","Rapi dulu, baru dijual.",.82],
 ["Penabuh","Tb","Meriah","Satu ketukan lagi!",1.3],
 ["Mas Angkringan","MA","Santai & sederhana","Teh anget dulu, hitungan belakangan.",.76],
 ["Mbak Creative","MC","Ekspresif & ambisius","Revisi terakhir, terus beli Bali.",1.28],
 ["Bang Ojek","BO","Gesit & pekerja keras","Titik jemput di petak Mulai, ya.",1.17],
 ["Anak Startup","AS","Optimistis","Rugi? Kita lagi ekspansi.",1.12],
 ["Bos Kontrakan","BK","Kalem & hitung-hitungan","Tanggal satu jangan lupa, ya.",.83],
 ["Sultan Senyap","SS","Pendiam & penuh kejutan","Sudah saya beli tadi.",.65],
 ["Anak Kos","AK","Hemat & kreatif","Beli tanah dulu, lauknya besok.",1.04],
 ["Juragan Pasar","JP","Ahli negosiasi","Ambil dua, saya kasih harga pagi.",1.13],
 ["Influencer Lokal","IL","Suka jadi pusat perhatian","Sebentar, aku rekam dulu.",1.34],
 ["Investor Kripto","IK","Berani ambil risiko","Merah sedikit, masih bisa tidur.",1.21]
];
export const gestures=["Santai","Rayakan","Pusing","Tertawa","Kesal","Hitung uang","Cek ponsel","Duduk","Salaman","Siap duel"];
export const styles=["Penuh","Singkat","Minimal","Gerakan terbatas"];
export function parseLook(v){
 const ok=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
 return {shape:ok(v?.shape,cast.length)?v.shape:8,color:ok(v?.color,8)?v.color:0};
}
export function moments(old,s){
 const list=[],push=(kind,i,j=-1,tile=-1)=>list.push({kind,i,j,tile});
 if(!old||!s.market||s.phase==="lobby")return list;
 const news=(s.kabar||[]).filter(x=>x.id>(old.edition||0));
 const hero=s.players.findIndex((p,i)=>p.revival&&!old.players[i]?.revival);
 const out=s.players.findIndex((p,i)=>p.out&&!old.players[i]?.out);
 const tower=Object.keys(s.level).find(t=>s.level[t]===4&&old.level[t]!==4);
 const newLot=Object.keys(s.owner).find(t=>old.owner[t]==null&&s.owner[t]!=null);
 const broken=(s.trust?.betrayals?.length||0)>(old.trust?.betrayals?.length||0);
 const duet=s.duel?.stage==="ready"&&old.duel?.stage!=="ready"&&!s.duel.solo;
 const deal=news.find(x=>x.kind==="trade");
 const extra=s.party?.phase==="invite"&&s.party.n!==old.party?.n;
 if(s.phase==="over"&&old.phase!=="over"&&s.ranking?.length)push("champion",s.ranking[0]);
 if(hero>=0)push("return",hero);
 if(out>=0)push("out",out,-1,Number(Object.keys(old.owner).find(t=>old.owner[t]===out)??-1));
 if(broken){
   const x=old.trust.pacts.find(x=>!s.trust.pacts.some(y=>x.id===y.id)&&[x.a,x.b].includes(s.turn));
   push("break",s.turn,x?(x.a===s.turn?x.b:x.a):-1);
 }
 if(tower!=null)push("tower",s.owner[tower],-1,+tower);
 if(s.chaos?.text&&s.chaos.last!==old.chaos?.last)push("chaos",s.turn);
 if(duet)push("duel",s.duel.a,s.duel.b);
 if(extra)push("duel",...s.party.seats.slice(0,2));
 if(deal){
   const j=deal.partner??-1;
   push("trade",deal.i,j);
 }
 if(newLot!=null&&(s.lots?.[newLot]?.price||0)>=275)push("premium",s.owner[newLot],-1,+newLot);
 const result=s.duel?.stage==="result"&&old.duel?.n!==s.duel.n;
 if(result&&!s.duel.solo&&s.duel.winner>=0)push("win",s.duel.winner,s.duel.winner===s.duel.a?s.duel.b:s.duel.a);
 for(const x of news){
   if(x.kind==="rent")push("rent",x.i);
   if(x.kind==="trust"&&x.text.includes(" → "))push("angry",x.i);
   if(x.kind==="save"&&x.meme==="PLOT ARMOR"&&hero<0)push("return",x.i);
 }
 return list;
}
