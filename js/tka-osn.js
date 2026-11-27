// FILE: tka-osn.js | Modul OSN SD: konfigurasi tahap, topik silabus, rencana batch, penilaian berbobot, hasil
const OSNL={pg:'Pilihan jamak',isian:'Isian singkat',uraian:'Uraian'},OSNW={Mudah:1,Sedang:1.25,Sulit:1.5},LVN=['Mudah','Sedang','Sulit'];
const OSNC={
 Matematika:{
  'OSN-K':{dur:60,sec:[{f:'pg',lv:[8,14,8]}]},
  'OSN-P':{dur:60,sec:[{f:'isian',lv:[4,8,8]}]},
  'Semifinal':{dur:90,sec:[{f:'isian',lv:[2,6,7]},{f:'uraian',lv:[1,2,2],maks:3}],note:'Panduan menyebut 5 soal uraian, tetapi tabel bobotnya berjumlah 6 (1/2/3). Dipakai 5 soal (1/2/2).'},
  'Final Teori 1':{dur:60,sec:[{f:'isian',lv:[3,10,12],w:0}],note:'Panduan tidak merinci tingkat soal tahap ini dan tidak memakai bobot (tiap soal bernilai 1). Rincian tingkat memakai proporsi mirip Semifinal.'},
  'Final Teori 2':{dur:90,sec:[{f:'uraian',lv:[2,5,6],maks:3,w:0}],note:'Panduan tidak merinci tingkat soal tahap ini dan tidak memakai bobot. Rincian tingkat memakai proporsi mirip Semifinal. Nilai maksimal 3 per soal.'}},
 IPA:{
  'OSN-K':{dur:60,sec:[{f:'pg',lv:[10,20,10]}]},
  'OSN-P':{dur:60,sec:[{f:'isian',lv:[5,10,5]}]},
  'Semifinal':{dur:90,sec:[{f:'pg',lv:[2,2,6]},{f:'isian',lv:[1,2,5]},{f:'uraian',lv:[0,0,2],maks:5,w:0}],note:'Bobot uraian 5 di panduan dipakai sebagai nilai maksimal per soal.'},
  'Final Teori 1':{dur:60,sec:[{f:'pg',lv:[10,10,20]}]},
  'Final Teori 2':{dur:90,sec:[{f:'uraian',lv:[0,0,12],maks:5,w:0}],note:'Bobot uraian 5 di panduan dipakai sebagai nilai maksimal per soal.'}},
 IPS:{
  'OSN-K':{dur:60,sec:[{f:'pg',lv:[20,20,20]}]},
  'OSN-P':{dur:60,sec:[{f:'pg',lv:[10,20,10]},{f:'isian',lv:[4,4,4]}]},
  'Semifinal':{dur:90,sec:[{f:'pg',lv:[4,4,12]},{f:'isian',lv:[2,2,4],poin:2},{f:'uraian',lv:[1,1,2],maks:5}]},
  'Final Teori 1':{dur:60,sec:[{f:'pg',lv:[10,10,20]}]},
  'Final Teori 2':{dur:90,sec:[{f:'uraian',lv:[4,4,8],maks:5}]}}};
const OSNT={
 Matematika:{'Bilangan':'bilangan cacah, bulat, rasional, prima, KPK, FPB, dan pola bilangan','Aritmatika':'operasi bilangan, persamaan linear satu dan dua variabel (dalam bentuk cerita dengan angka sederhana), sistem pertidaksamaan linear sederhana, teknik mencacah, dan matematika rekreasi (teka-teki matematika)','Geometri':'bangun datar (sifat segiempat, segitiga, lingkaran; luas, keliling, sudut, simetri lipat dan putar) dan bangun ruang (volume, luas permukaan, jaring-jaring)','Statistika data dan pengukuran':'satuan waktu, panjang, berat dan hubungan antar satuan baku; kecepatan dan debit; pengumpulan dan analisis data; tabel, piktogram, diagram batang dan garis; modus, median, mean data tunggal','Kombinatorik':'teknik mencacah (counting) dan pola dengan kombinasi'},
 IPA:{'Keterampilan dan metode ilmiah':'proses dan alur berpikir ilmiah (mengamati, menanya, mencoba, menyimpulkan)','Keanekaragaman hayati dan klasifikasi':'keanekaragaman hayati, distribusi makhluk hidup, biodiversitas Indonesia; dasar-dasar klasifikasi; sistem lima kingdom','Proses pada makhluk hidup':'anatomi dan fisiologi sel dan jaringan, hewan dan manusia, tumbuhan; metabolisme (pertumbuhan, fotosintesis, respirasi, fermentasi)','Ekologi dan pelestarian sumber daya alam':'populasi, komunitas, ekosistem; interaksi organisme dan jejaring makanan; adaptasi makhluk hidup; siklus materi, polusi, lingkungan; pelestarian sumber daya alam hayati','Isu kesehatan, lingkungan, dan teknologi':'bioteknologi sederhana; isu kesehatan dan lingkungan; aplikasi sains dan teknologi untuk pengelolaan lingkungan','Mekanika':'gerak benda, gaya, momentum, energi kinetik dan potensial, tekanan, gravitasi','Wujud benda':'sifat dan kegunaan benda padat, cair, dan gas','Listrik dan magnet':'listrik statis dan dinamis, sifat magnet, induksi elektromagnetik, aplikasi listrik dan magnet','Gelombang dan optik':'osilasi harmonik, gelombang mekanik (tali, bunyi), gelombang elektromagnetik (cahaya), sifat-sifat gelombang, alat optik (cermin, lensa)','Suhu dan kalor':'skala suhu, termometer, hantaran kalor, perubahan wujud karena kalor','Bentuk energi dan perubahannya':'energi kimia, listrik, mekanik, panas, nuklir, gravitasi, energi terbarukan, konversi energi','Bumi, tata surya, dan antariksa':'struktur bumi, atmosfer, iklim, rotasi dan revolusi, terbentuknya dan struktur tata surya, bintang, galaksi','Atom':'inti atom, muatan listrik, zat tunggal dan campuran'},
 IPS:{'Keterampilan dan metode ilmiah':'mengamati, menanya, dan mencoba tentang diri, lingkungan, dan kegiatan di rumah, sekolah, dan tempat bermain','Kenampakan fenomena alam, sosial, dan budaya':'peta, letak geografis Indonesia, keanekaragaman hayati, sumber daya alam, perubahan wilayah, kenampakan alam dan kondisi sosial, gejala alam, bentang alam dan profesi masyarakat','Keragaman, interaksi, dan perubahan sosial':'lembaga sosial, nilai dan norma, peran dan tanggung jawab sosial, interaksi dan proses sosial, keragaman sosial budaya, globalisasi dan perubahan sosial','Kegiatan ekonomi dan posisi Indonesia dalam ekonomi global':'masalah ekonomi, nilai guna, uang, kegiatan ekonomi negara ASEAN dan perannya, peran pelaku ekonomi Indonesia, ekspor dan impor, ekonomi maritim dan agraris, pembangunan ekonomi berkelanjutan','Perkembangan sejarah Indonesia':'pembentukan awal budaya masyarakat Indonesia, Hindu-Buddha, pengaruh Islam, kolonialisme dan imperialisme, perlawanan rakyat, perjuangan kemerdekaan, tokoh lokal dan nasional'}};
const lenRule=th=>/Semifinal|Final/.test(th)?'Panjang soal sekitar 50-100 kata untuk tingkat Sedang dan Sulit (skenario atau data); soal Mudah boleh lebih singkat.':'Panjang soal sekitar 30-60 kata untuk tingkat Sedang dan Sulit (boleh berupa skenario); soal Mudah boleh lebih singkat.';
const OSNP={
 Matematika:'Pola soal yang boleh dipakai: soal cerita multi-langkah; optimasi (mencari pilihan paling murah atau paling hemat dari beberapa paket); mencacah dan kombinatorik (banyak cara, banyak bilangan yang memenuhi syarat); pola dan deret; teka-teki bilangan (misalnya kotak ajaib); konversi satuan dan waktu (termasuk perbedaan zona waktu); bangun datar dan ruang (misalnya mengecat dan memotong kubus); data dalam tabel teks. Semua ukuran dan data ditulis di teks. Semua hitungan harus bisa dikerjakan tanpa kalkulator dengan angka yang wajar.',
 IPA:'Pola soal yang boleh dipakai: skenario percobaan atau pengamatan lalu menanyakan langkah metode ilmiah, hubungan sebab-akibat, klasifikasi, atau mekanisme suatu proses; bentuk "KECUALI"; pernyataan bernomor (1)-(4) di pokok soal dengan opsi berupa kombinasi nomor (misalnya "(1) dan (3)"); melengkapi bagian rumpang.',
 IPS:'Pola soal yang boleh dipakai: konsep sosial, ekonomi, geografi, atau sejarah dalam kasus nyata; pernyataan bernomor (1)-(4) di pokok soal dengan opsi berupa kombinasi nomor (misalnya "(2), (3), dan (4)"); menentukan alasan atau dampak suatu peristiwa; bentuk "KECUALI".'};
const OSNF={
 pg:()=>'Pilihan jamak ditulis sebagai pilihan ganda 4 opsi A-D dengan satu jawaban benar. Pengecoh dirancang dari kesalahan konsep atau hitungan yang umum dan mirip dengan jawaban benar.',
 isian:(s,bd)=>`Isian singkat: hanya ada satu jawaban benar per isian, berupa angka, kata, atau istilah pendek. Tulis satuan di kalimat soal (misalnya "dalam cm"), bukan di jawaban; jawaban uang ditulis angka saja; pecahan ditulis a/b. ${bd==='Matematika'?'Untuk Matematika gunakan satu isian per soal.':'Sebagian soal boleh memiliki dua isian yang ditandai ...(A)... dan ...(B)... di kalimat soal. Dalam hal itu isi field blanks berupa array jawaban sesuai urutan (tiap elemen boleh memuat bentuk setara dipisah tanda |) dan isi answer dengan semua jawaban dipisah " ; ". Jika hanya satu isian, jangan pakai blanks.'} Field answer berupa teks.`,
 uraian:s=>`Uraian: soal menuntut langkah penyelesaian atau penjelasan. Field answer berupa teks berisi kunci jawaban lengkap beserta rubrik skor 0-${s.maks||5}.`};
const osnCtx=(bd,th,kl,tp,ex,s)=>`Soal latihan OSN-SD bidang ${bd} tahap ${th} (mengacu Panduan dan Silabus OSN-SD 2026, Pusat Prestasi Nasional; gaya mengikuti soal OSN SD 2025 dari laman resminya), untuk siswa kelas ${kl}. Soal menuntut berpikir tingkat tinggi: penalaran, pemahaman konsep, dan pemecahan masalah, bukan hafalan. Istilah ilmiah atau teknis sesuai silabus boleh dan harus dipakai dengan benar tanpa disederhanakan, tetapi konsep dan hitungan tetap dapat dicapai siswa SD yang berlatih olimpiade. Konteks berupa skenario nyata (percobaan, kegiatan sehari-hari, data, atau peristiwa). ${lenRule(th)} Topik dan lingkup materi: ${tp.map(t=>t+' ('+OSNT[bd][t]+')').join('; ')}. Definisi tingkat: Mudah = satu langkah, konsep atau hitungan langsung; Sedang = dua sampai tiga langkah, menerapkan konsep pada situasi baru; Sulit = non-rutin atau multi-langkah, perlu penalaran, pola, perbandingan strategi, atau penyimpulan dari data. ${OSNP[bd]} Jangan menulis perhatikan gambar; semua informasi dan data ditulis di teks atau tabel teks. ${OSNF[s.f](s,bd)}${ex?' Fokus tambahan: '+ex+'.':''} Isi field explanation dengan format "Jawab: [jawaban]." lalu langkah penyelesaian atau alasan singkat (1-4 kalimat). Hitung ulang untuk memastikan kunci benar.`;
const lr=(w,n)=>{const t=w.reduce((a,b)=>a+b,0);if(!t||!n)return w.map(()=>0);const raw=w.map(x=>x*n/t),f=raw.map(Math.floor);let r=n-f.reduce((a,b)=>a+b,0);raw.map((x,i)=>[x-f[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(r>0){f[i]++;r--}});return f};
function osnSecs(){
  const C=OSNC[$('#osn-bd').value][$('#osn-th').value];
  if(!$('#osn-cust').checked)return C.sec.map(s=>({...s,n:s.lv}));
  const N=Math.max(0,+$('#osn-n').value||0),ns=lr(C.sec.map(s=>s.lv.reduce((a,b)=>a+b,0)),N);
  return C.sec.map((s,k)=>({...s,n:lr(s.lv,ns[k])})).filter(s=>s.n.some(x=>x>0));
}
function planOSN(){
  const bd=$('#osn-bd').value,th=$('#osn-th').value,kl=$('#osn-kl').value,ex=$('#osn-lain').value.trim(),sel=$$('.ot:checked').map(x=>x.value),tp=sel.length?sel:Object.keys(OSNT[bd]);let c=0;
  return osnSecs().flatMap(s=>{const L=s.n.flatMap((cnt,li)=>Array(cnt).fill(LVN[li])),k=Math.ceil(L.length/15),out=[];let i=0;
    for(let j=0;j<k;j++){const sz=Math.floor(L.length/k)+(j<L.length%k?1:0),lv=L.slice(i,i+sz);i+=sz;out.push({type:s.f,n:sz,lv,asp:lv.map(()=>tp[c++%tp.length]),ctx:osnCtx(bd,th,kl,tp,ex,s)})}
    return out});
}
const osnMeta=()=>{const C=OSNC[$('#osn-bd').value][$('#osn-th').value];return{bidang:$('#osn-bd').value,tahap:$('#osn-th').value,kelas:$('#osn-kl').value,sec:C.sec.map(s=>({f:s.f,poin:s.poin||1,maks:s.maks||0,w:s.w===0?0:1}))}};
const r2=n=>Math.round(n*100)/100,fm=n=>String(r2(n)).replace('.',',');
function osnInfo(){
  const C=OSNC[$('#osn-bd').value][$('#osn-th').value];let M=0;
  const L=osnSecs().map(s=>{const W=s.w===0?[1,1,1]:[1,1.25,1.5];M+=s.n.reduce((a,n,i)=>a+n*W[i]*(s.poin||1)*(s.f==='uraian'?(s.maks||5):1),0);return`${OSNL[s.f]} ${s.n.reduce((a,b)=>a+b,0)} soal (${s.n[0]} mudah, ${s.n[1]} sedang, ${s.n[2]} sulit)`}).join(' + ');
  $('#osn-info').innerHTML=`<b>${$('#osn-th').value} ${$('#osn-bd').value}:</b> ${L||'belum ada soal'}. Durasi resmi ${C.dur} menit. Nilai maksimum ${fm(M)}.${C.note?`<br><span class="text-xs text-amber-700">${C.note}</span>`:''}`;
}
/* ---------- penilaian berbobot ---------- */
const numOf=s=>{const m=String(s).trim().replace(/^Rp\.?\s*/i,'').replace(/[.,]+$/,'').replace(/\s/g,'').match(/^(-?[\d.,]+)[a-zA-Z²³%°/]*$/);if(!m)return NaN;let n=m[1];n=/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(n)?n.replace(/\./g,'').replace(',','.'):n.replace(',','.');return parseFloat(n)};
const altOK=(key,a)=>String(key).split(/\s*[;|]\s*|\s+\/\s+/).some(x=>norm(x)===norm(a)||(!isNaN(numOf(x))&&Math.abs(numOf(x)-numOf(a))<1e-9));
const isianOK=(q,a)=>Array.isArray(q.blanks)&&q.blanks.length>1?q.blanks.every((k,i)=>Array.isArray(a)&&a[i]!=null&&String(a[i]).trim()!==''&&altOK(k,a[i])):(a!=null&&!Array.isArray(a)&&String(a).trim()!==''&&altOK(q.answer,a));
const normIsian=(q,t)=>{
  if(t!=='isian')return q;
  let b=q.blanks;
  if(!Array.isArray(b)&&Array.isArray(q.answer))b=q.answer;
  if(!Array.isArray(b)&&/\(B\)/.test(q.text||'')&&/;/.test(String(q.answer||'')))b=String(q.answer).split(/\s*;\s*/);
  if(Array.isArray(b)&&b.length>1){b=b.map(x=>String(x??'').replace(/^\s*\([A-Za-z]\)\s*[:.]?\s*/,'').trim());return{...q,blanks:b,answer:b.join(' ; ')}}
  const r={...q};delete r.blanks;if(Array.isArray(r.answer))r.answer=r.answer.join(' ; ');return r};
const blanksIn=(q,a)=>`<div class="space-y-2">${q.blanks.map((_,j)=>`<div class="flex items-center gap-2"><b class="w-8">(${String.fromCharCode(65+j)})</b><input class="in" value="${esc((a||[])[j])}" oninput="kb(${j},this.value)"></div>`).join('')}</div>`;
const kb=(j,v)=>{const A=Array.isArray(K.ans[K.i])?K.ans[K.i]:(K.ans[K.i]=[]);A[j]=v};
const upb=(i,j,v)=>{S.q[i].verif=false;S.q[i].blanks[j]=v;S.q[i].answer=S.q[i].blanks.join(' ; ');pv()};
function osnGrade(q,a){
  const sc=(K.meta.osn.sec||[]).find(s=>s.f===q.type)||{},W=sc.w===0?1:(OSNW[q.level]||1),P=sc.poin||1;
  if(q.type==='uraian')return{p:0,m:(sc.maks||5)*W,max:sc.maks||5,W};
  const ok=q.type==='pg'?!!a&&a===String(q.answer).toUpperCase():isianOK(q,a);
  return{p:ok?P*W:0,m:P*W,W,ok};
}
function osnSum(){const s={};
  K.q.forEach((q,i)=>{const g=K.g[i],o=s[q.type]??={p:0,m:0,n:0,c:{}};let p=g.p;
    if(q.type==='uraian')p=Math.min(Math.max(+K.man[i]||0,0),g.max)*g.W;
    o.p+=p;o.m+=g.m;o.n++;if(q.type!=='uraian'&&g.ok)o.c[q.level]=(o.c[q.level]||0)+1});
  return s}
function osnSumHTML(){const s=osnSum();let P=0,M=0;
  const rows=['pg','isian','uraian'].filter(f=>s[f]).map(f=>{const o=s[f];P+=o.p;M+=o.m;
    return`<div class="text-sm"><div class="flex flex-wrap justify-between"><span>${OSNL[f]} (${o.n} soal)</span><b>${fm(o.p)} dari ${fm(o.m)}</b></div><div class="text-xs text-slate-500">${f==='uraian'?'nilai uraian diisi manual pada daftar di bawah':'benar per tingkat: Sulit '+(o.c.Sulit||0)+', Sedang '+(o.c.Sedang||0)+', Mudah '+(o.c.Mudah||0)}</div></div>`}).join('');
  return rows+`<div class="mt-2 border-t pt-2 text-base font-bold">Nilai akhir: ${fm(P)} dari ${fm(M)}</div>`}
function osnSave(){let P=0,M=0;Object.values(osnSum()).forEach(o=>{P+=o.p;M+=o.m});
  const a=LS.g('attempts',[]).filter(x=>x.id!==K.attId);a.unshift({id:K.attId,date:new Date().toISOString(),judul:K.meta.judul,ringkas:`Nilai akhir ${fm(P)} dari ${fm(M)}`});LS.s('attempts',a.slice(0,50))}
const osnMan=(i,v)=>{K.man[i]=v;$('#osn-sum').innerHTML=osnSumHTML();osnSave()};
function finOSN(){
  K.g=K.q.map((q,i)=>grade(q,K.ans[i]));K.man={};K.attId=Date.now();
  const A={};K.q.forEach((q,i)=>{if(q.type==='uraian'||!q.aspek)return;const o=A[q.aspek]??={p:0,m:0};o.p+=K.g[i].p;o.m+=K.g[i].m});
  const bars=Object.keys(A).length?`<div class="card text-sm"><h3 class="mb-2 font-bold">Ketepatan per topik (pilihan jamak dan isian, terlemah di atas)</h3>${Object.entries(A).sort((x,y)=>x[1].p/x[1].m-y[1].p/y[1].m).map(([a,o])=>{const pc=Math.round(o.p/o.m*100);return`<div class="mb-1"><div class="flex justify-between"><span>${esc(a)}</span><span>${pc}%</span></div><div class="h-2 rounded bg-slate-200"><div class="h-2 rounded bg-chalk" style="width:${pc}%"></div></div></div>`}).join('')}</div>`:'';
  $('#v-kerja').innerHTML=`<div class="card space-y-2"><h2 class="text-lg font-bold">Hasil: ${esc(K.meta.judul)}</h2><div id="osn-sum">${osnSumHTML()}</div><p class="text-sm text-slate-600">Nilai tiap soal dikalikan bobot tingkat (Mudah 1,00, Sedang 1,25, Sulit 1,50) sesuai panduan, kecuali tahap yang tidak memakai bobot. Soal uraian dinilai manual: isi skor tiap soal pada daftar di bawah.</p><div class="flex gap-2"><button class="btn b1" onclick="startK(K.q,K.meta)">Ulangi</button><button class="btn b2" onclick="view('buat')">Kembali ke soal</button></div></div>${bars}`+K.q.map((q,i)=>`<div class="card space-y-1 text-sm"><div><b>${i+1}.</b> <span class="text-xs text-slate-500">[${esc(q.level||'')}${q.aspek?' | '+esc(q.aspek):''}]</span> ${esc(q.text)}</div>${(q.options||[]).map(o=>`<div class="ml-4">${o.k}. ${esc(o.t)}</div>`).join('')}<div>Jawaban Anda: <b>${esc(ut(q,K.ans[i]))}</b></div><div>Kunci${q.type==='uraian'?' dan rubrik':''}: <b>${esc(keyOf(q))}</b></div>${q.type==='uraian'?`<div>Skor (0-${K.g[i].max}): <input type="number" min="0" max="${K.g[i].max}" step="0.5" class="in inline w-24" oninput="osnMan(${i},this.value)"></div>`:`<div>Poin: ${fm(K.g[i].p)} dari ${fm(K.g[i].m)}</div>`}${q.explanation?`<div class="rounded bg-slate-50 p-2">Pembahasan: ${esc(q.explanation)}</div>`:''}</div>`).join('');
  rm($('#v-kerja'));osnSave();scrollTo(0,0);
}
document.addEventListener('DOMContentLoaded',()=>{
  const top=()=>{$('#osn-top').innerHTML=Object.keys(OSNT[$('#osn-bd').value]).map(t=>`<label><input type="checkbox" class="ot" value="${t}" checked> ${t}</label>`).join('')};
  const stage=()=>{$('#osn-dur').value=OSNC[$('#osn-bd').value][$('#osn-th').value].dur;osnInfo()};
  const cust=()=>{$('#osn-n').classList.toggle('hidden',!$('#osn-cust').checked);osnInfo()};
  $('#osn-bd').onchange=()=>{top();stage()};$('#osn-th').onchange=stage;$('#osn-cust').onchange=cust;$('#osn-n').oninput=osnInfo;
  top();stage();cust();
});
