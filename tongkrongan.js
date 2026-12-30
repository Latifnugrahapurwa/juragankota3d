export const tones=["Formal","Santai","Tongkrongan","Chaos"];
export const emoji=["😂","😭","💀","🗿","🤑","🤡","😏","😡","🤝","🙏","📈","📉"];
export const replies=[
 ["Negosiasi","Harga teman dong.","Deal nggak nih?","Gue tambahin dikit.","Mahal amat, Bang.","Kita bisa bicarakan baik-baik."],
 ["Tantangan","Sini mampir ke tanah gue.","Duel kalau berani.","Enak ya jadi orang kaya.","Masih aman dompetnya?","Jangan lupa bayar pajak."],
 ["Curhat","Aku cuma lewat.","Ini game atau simulasi hidup?","Bang, pinjam seratus.","Tolong, saya punya keluarga.","Kok gue lagi?"],
 ["Pemilik tanah","Terima kasih, pelanggan setia.","Silakan datang kembali.","Rezeki anak saleh.","Bisnis berjalan lancar."],
 ["Meja resmi","Saya setuju.","Mohon tawaran baru.","Terima kasih.","Selamat!","Silakan lanjut."]];
export const phrases=replies.flatMap(group=>group.slice(1));
export const jokes={
 buy:["Pembelian tercatat.","Sah jadi juragan tanah!","Satu lagi aset buat bahan flexing.","Sertifikat dulu, makan nanti."],
 rent:["Sewa dibayarkan.","Numpang lewat ada tarifnya.","Cuma lewat, kok ikut bayar cicilan?","Dompet minta evakuasi."],
 loan:["Kredit disetujui.","Modal baru, tagihan menyusul.","Bank mulai hafal wajahnya.","Kartu member bank naik kasta."],
 jail:["Masuk penjara.","Saatnya introspeksi.","Liburan gratis, pintu dikunci.","Staycation ditanggung negara."],
 duel:["Duel selesai.","Ada jawara baru!","Mental juara, dompet terjaga.","Satu duel, seribu alasan."],
 trade:["Perdagangan selesai.","Sepakat, salaman dulu.","Harga teman akhirnya berlaku.","Diplomasi tingkat warung kopi."],
 tax:["Pajak dibayar.","Terima kasih sudah berkontribusi.","Negara titip salam.","Dompet ikut pembangunan nasional."],
 save:["Keuangan pulih.","Selamat dari kebangkrutan.","Tipis banget, Bos.","Plot armor aktif!"],
 failed:["Tawaran ditolak.","Belum berjodoh.","Centang dua, deal nol.","Terdengar suara jangkrik."],
 out:["Gugur.","Perjalanan bisnis selesai.","Financial freedom tertunda.","CEO kembali ke kos."],
 pay:["Gaji diterima.","Gajian dulu!","Tanggal muda sebentar.","Saldo hidup kembali!"],
 build:["Bangunan berkembang.","Naik kelas!","Proyek jalan terus.","Tetangga mulai gelisah."],
 auction:["Lelang selesai.","Palu diketuk!","Pulang bawa sertifikat.","Tim sat-set menang lagi."]
};
export function socialHost(s){
 const locks=new Map();
 function publish(kind,i,text,meme="",partner=-1){
   if(!s.market)return;
   const feed=s.kabar??=[];
   feed.unshift({id:s.edition=(s.edition||0)+1,r:s.market.round,kind,i,text,partner,
    caption:jokes[kind]?.[s.tone]||"",meme:s.tone?meme:"",votes:{}});
   if(feed.length>32)feed.pop();
 }
 function link(key,a,b){
   if(a===b||!s.players[a]||!s.players[b])return;
   const directed=key==="rent"||key==="loss";
   const [x,y]=directed||a<b?[a,b]:[b,a],id=key+"-"+x+"-"+y;
   const pairs=s.pairs??={};
   const p=pairs[id]??={x,y,count:0,title:({trade:"Partner Bisnis",duel:"Rival Abadi",rent:"Pelanggan Setia",attack:"Musuh Bebuyutan",invest:"Investor Kepercayaan",loss:"Korban Langganan"})[key]};
   const threshold=key==="invest"||key==="trade"?2:3;
   if(++p.count===threshold){
     p.active=true;
     publish("pair",x,p.title+" • "+s.players[x].name+" & "+s.players[y].name,s.tone>=2?"PERTEMANAN DIUJI":"");
   }
 }
 function react(i,a,now=Date.now()){
   if(!s.market||!s.players[i]||s.phase==="over"||now<(locks.get(i)||0))return;
   const bank=a.kind==="quick"?phrases:emoji;
   if(!["quick","emoji","vote"].includes(a.kind)||!Number.isInteger(a.v)||!bank[a.v])return;
   if(a.kind==="quick"&&!s.tone&&a.v<19)return;
   if(a.kind==="vote"){
     const row=s.kabar?.find(r=>r.id===a.id);
     if(!row)return;
     if(row.votes[i]===a.v)delete row.votes[i];else row.votes[i]=a.v;
   }
   locks.set(i,now+2400);
   return {i,kind:a.kind,v:a.v,id:a.kind==="vote"?a.id:0,serial:s.pulse=(s.pulse||0)+1};
 }
 return {publish,link,react};
}
export function status(p,wealth){
 if(p.out)return "Gugur";
 if(p.money<0)return "Darurat finansial";
 if(p.money<150)return "Bertahan hidup";
 if(p.money<400)return "Tanggal tua";
 return wealth>=3500?"Sultan":wealth>=2400?"Tajir melintir":"Hidup nyaman";
}
export function awards(s){
 const players=s.players;
 const rules=[["loans","Raja Ngutang"],["visits","Hobi Numpang Lewat"],["jump","Sultan Dadakan"],["broke","Pejuang UMR"],["spent","Korban Kapitalisme"],["cancel","Raja PHP"],["lost","Badut Nasional"],["bank","Anak Emas Bank"],["rent","Tukang Palak"],["loss","Investor Bodong"],["saved","Plot Armor"],["jailed","Penghuni Lapas"]];
 const result=players.map(()=>[]);
 if(!s.tone)return result;
 for(const [key,name] of rules){
   const max=Math.max(...players.map(p=>p.stats?.[key]||0));
   if(max>0)players.forEach((p,i)=>{if(p.stats?.[key]===max)result[i].push(name)});
 }
 return result;
}
const stories=new Map([
 ["Paket tertukar","Nama sama, alamat beda. Kurir ikut deg-degan."],
 ["Kopi keliling","Satu kompleks butuh kafein. Gas keliling!"],
 ["Viral di media sosial","Baru diulas kreator lokal, antrean sudah sampai gang sebelah."],
 ["Tarif tol naik","Saldo kartu tol ikut merasakan perjalananmu."],
 ["Festival batik","Batik sekeluarga mendadak laris."],
 ["Genteng terbang","Rumahmu sekarang punya skylight dadakan."],
 ["Perang harga","Toko sebelah mulai pasang spanduk diskon."],
 ["Inspeksi mendadak","Baru buka toko, sudah ada yang bawa map."],
 ["Sengketa merek","Logonya beda satu titik. Pengacara mulai tersenyum."]
]);
export function flavor(tone,deck,id,title){
 if(tone>=2&&stories.has(title))return stories.get(title);
 if(!tone)return "";
 const lines=deck?[
 "Satu langkah sebelum lawan sadar.","Modal kecil, rencana besar.","Baca meja dulu sebelum gas.","Saatnya pakai koneksi.","Ada peluang di balik drama.","Tawaran spesial, syarat berlaku."
 ]:["Hari ini ada kejutan.","Cerita baru dari jalanan.","Nasib ikut nebeng.","Begini rasanya jadi juragan.","Ada kabar dari tetangga.","Satu hari, satu cerita."];
 const slang=["Masuk FYP grup keluarga.","POV kamu lagi cari cuan.","Plot twist hari ini.","Admin kota punya kabar.","Rencana A sudah bubar.","Rekening ikut deg-degan."];
 return (tone>=2?slang:lines)[(id+deck)%6];
}
