// FILE: tka.js | Modul TKA SD Matematika: data cakupan, rencana batch, soal kategori, diagram dari data
const TKS={'Bilangan rasional':'pecahan senilai dengan gambar dan simbol; perbandingan dan pengurutan pecahan; relasi pecahan, desimal, dan persen; operasi hitung bilangan cacah; penjumlahan dan pengurangan pecahan serta perkalian dan pembagian pecahan dengan bilangan asli; kelipatan, faktor, KPK, dan FPB','Objek geometri':'bentuk bangun datar (segitiga, segiempat, segi banyak); bangun ruang kubus, balok, dan gabungannya','Pengukuran':'panjang, volume, berat, dan waktu dengan satuan baku beserta hubungan antar-satuan; kecepatan; keliling dan luas bangun datar; volume kubus, balok, dan gabungannya; besar sudut; penaksiran ukuran','Penyajian dan penggunaan data':'penyajian data (gambar, piktogram, diagram batang, tabel frekuensi); pengambilan informasi dan penggunaan data'};
const TKL={'Pengetahuan dan Pemahaman':'menghitung, memahami informasi dari tabel atau diagram, mengelompokkan, mengidentifikasi','Aplikasi':'memodelkan masalah kontekstual, mengaplikasikan rumus atau prosedur rutin, menginterpretasikan','Penalaran':'menganalisis, memecahkan masalah tidak rutin, mengevaluasi strategi, menyimpulkan'};
TN.kat='Pilihan Ganda Kompleks (Kategori)';
TD.kat='pilihan ganda kompleks model kategori (beberapa pernyataan, masing-masing dipilih label yang benar)';
const LB=q=>q.labels&&q.labels.length?q.labels:['Benar','Salah'];
const normKat=(q,t)=>{
  if(t!=='kat')return q;
  const lb=LB(q),src=q.items||q.statements||q.pernyataan||q.options||[];
  const ix=v=>typeof v==='number'?v:typeof v==='boolean'?(v?0:1):v==null?-1:lb.findIndex(l=>l.toLowerCase()===String(v).toLowerCase());
  const items=(Array.isArray(src)?src:[]).map(x=>typeof x==='string'?{t:x,a:-1}:{t:x.t||x.text||x.pernyataan||x.l||'',a:ix(x.a??x.answer??x.benar??x.kunci)}).filter(x=>x.t);
  return{...q,labels:lb,items};
};
const addKi=i=>{(S.q[i].items??=[]).push({t:'',a:0});S.q[i].labels=LB(S.q[i]);ed();pv()};
const tkaCtx=(as,ex)=>`Soal latihan TKA Matematika SD kelas 6 (mengacu Perka BSKAP 047/H/AN/2025). Bahasa sederhana sesuai anak SD, konteks keseharian (personal, keluarga, lingkungan sekitar). Cakupan submateri: ${as.map(a=>a+' ('+TKS[a]+')').join('; ')}. Level kognitif: ${Object.entries(TKL).map(([k,v])=>k+' ('+v+')').join('; ')}; tingkat pada daftar berurutan adalah level kognitif tersebut. Pilihan ganda memakai 4 opsi A-D. Pilihan ganda kompleks: 4 opsi, jawaban benar lebih dari satu (answer berupa array huruf). Kategori (type kat): sertakan "labels" berisi dua label (misalnya ["Benar","Salah"] atau ["Sesuai","Tidak sesuai"]) dan "items" berisi 3 pernyataan [{"t":"pernyataan","a":indeks label yang benar, mulai dari 0}], tanpa options dan tanpa answer. Soal beraspek Penyajian dan penggunaan data WAJIB memuat field chart {"kind":"batang atau piktogram atau tabel","title":"judul","labels":["..."],"values":[angka],"unit":"satuan","simbol":angka (untuk piktogram)} dan isi soal merujuk diagram itu; aspek lain jangan memuat chart. Jangan membuat soal yang butuh gambar bangun datar atau ruang; semua ukuran ditulis di teks. Pada soal ganda kompleks tulis "Pilihlah semua pernyataan yang benar" dan jangan menyebut jumlah jawaban benar. Hitung ulang setiap pernyataan satu per satu sebelum menulis kunci, dan pastikan kunci sesuai dengan pembahasan.${ex?' Fokus tambahan: '+ex+'.':''}`;
function planTKA(){
  if($('#tka-mp').value==='Bahasa Indonesia')return planBI();
  const A=$$('.tk:checked').map(x=>x.value),as=A.length?A:Object.keys(TKS),V=$$('.tl:checked').map(x=>x.value),lv=V.length?V:Object.keys(TKL),ex=$('#tka-lain').value.trim();let ca=0,cl=0;
  return['pg','pgk','kat'].flatMap(t=>chunk(+$('#t-'+t).value||0).map(n=>({type:t,n,asp:Array.from({length:n},()=>as[ca++%as.length]),lv:Array.from({length:n},()=>lv[cl++%lv.length]),ctx:tkaCtx(as,ex)})));
}
const chartHTML=(c,w)=>{
  if(!c||!Array.isArray(c.labels)||!Array.isArray(c.values))return'';
  const L=c.labels,V=c.values.map(Number),u=esc(c.unit||''),t=c.title?`<div style="text-align:center"><b>${esc(c.title)}</b></div>`:'';
  if(w||c.kind==='tabel')return`${t}<table border="1" cellpadding="4" style="border-collapse:collapse;margin:4px auto"><tr>${L.map(l=>`<td><b>${esc(l)}</b></td>`).join('')}</tr><tr>${V.map(v=>`<td align="center">${v}</td>`).join('')}</tr></table>${u?`<div style="text-align:center;font-size:.85em">Satuan: ${u}</div>`:''}`;
  if(c.kind==='piktogram'){const s=+c.simbol||1;return`${t}<table style="margin:4px auto">${L.map((l,i)=>`<tr><td style="padding-right:8px">${esc(l)}</td><td>${'&#9679; '.repeat(Math.max(0,Math.round(V[i]/s)))}</td></tr>`).join('')}</table><div style="text-align:center;font-size:.85em">&#9679; = ${s} ${u}</div>`}
  const mx=Math.max(...V,1),st=mx<=10?2:mx<=30?5:mx<=60?10:mx<=150?20:50,top=Math.ceil(mx/st)*st,W=Math.max(300,L.length*60+60),bw=Math.min(36,(W-60)/L.length*.6),y=v=>180-v/top*150;
  let g='';for(let k=0;k<=top;k+=st)g+=`<line x1="45" x2="${W-10}" y1="${y(k)}" y2="${y(k)}" stroke="#ddd"/><text x="40" y="${y(k)+4}" font-size="11" text-anchor="end" fill="#333">${k}</text>`;
  g+=V.map((v,i)=>{const x=50+(i+.5)*(W-60)/L.length;return`<rect x="${x-bw/2}" y="${y(v)}" width="${bw}" height="${180-y(v)}" fill="#4472c4"/><text x="${x}" y="198" font-size="11" text-anchor="middle" fill="#333">${esc(L[i])}</text>`}).join('');
  return`${t}<svg viewBox="0 0 ${W} 220" width="${W}" style="max-width:100%;display:block;margin:4px auto"><line x1="45" x2="45" y1="30" y2="180" stroke="#333"/><line x1="45" x2="${W-10}" y1="180" y2="180" stroke="#333"/>${g}${u?`<text x="4" y="20" font-size="11" fill="#333">${u}</text>`:''}</svg>`;
};
const katHTML=q=>`<table border="1" cellpadding="4" style="border-collapse:collapse;margin-left:1.5rem;width:90%"><tr><td><b>Pernyataan</b></td>${LB(q).map(l=>`<td align="center"><b>${esc(l)}</b></td>`).join('')}</tr>${(q.items||[]).map(it=>`<tr><td>${esc(it.t)}</td>${LB(q).map(()=>'<td></td>').join('')}</tr>`).join('')}</table>`;
const extra=q=>(q.chart?chartHTML(q.chart):'')+(q.type==='kat'?katHTML(q):'');
const katIn=(q,a)=>`<table class="w-full text-sm">${(q.items||[]).map((it,j)=>`<tr><td class="py-2 pr-3">${esc(it.t)}</td>${LB(q).map((l,x)=>`<td class="px-2"><label class="cursor-pointer"><input type="radio" name="k${j}" ${(a||[])[j]===x+1?'checked':''} onchange="kk(${j},${x+1})"> ${esc(l)}</label></td>`).join('')}</tr>`).join('')}</table>`;
const kk=(j,v)=>{(K.ans[K.i]??=[])[j]=v};
const tkaEd=(i,q)=>{let h='';
  if(q.type==='kat')h+=`<div class="text-sm">Label (pisahkan koma): <input class="in inline w-52" value="${esc(LB(q).join(','))}" onchange="upl(${i},this.value)"></div>`+(q.items||[]).map((it,j)=>`<div class="flex gap-2"><input class="in" value="${esc(it.t)}" oninput="upi(${i},${j},'t',this.value)"><select class="in w-36" onchange="upi(${i},${j},'a',+this.value)"><option value="-1" ${it.a>=0?'hidden':'selected'}>pilih kunci</option>${LB(q).map((l,x)=>`<option value="${x}" ${it.a===x?'selected':''}>${esc(l)}</option>`).join('')}</select></div>`).join('')+`<button class="btn b2 !py-1" onclick="addKi(${i})">+ Tambah pernyataan</button>`;
  if(q.chart)h+=`<textarea rows="3" class="in font-mono text-xs" title="Data diagram (JSON)" onchange="upch(${i},this.value)">${esc(JSON.stringify(q.chart))}</textarea>`;
  if(q.blanks&&q.blanks.length>1)h+=`<div class="text-sm font-medium">Kunci tiap isian</div>`+q.blanks.map((b,j)=>`<div class="flex items-center gap-2"><b class="w-8">(${String.fromCharCode(65+j)})</b><input class="in" value="${esc(b)}" oninput="upb(${i},${j},this.value)"></div>`).join('');
  return h};
const upl=(i,v)=>{S.q[i].verif=false;S.q[i].labels=v.split(',').map(x=>x.trim()).filter(Boolean);ed();pv()};
const upi=(i,j,k,v)=>{S.q[i].verif=false;S.q[i].items[j][k]=v;mp(i);pv()};
const upch=(i,v)=>{S.q[i].verif=false;try{S.q[i].chart=JSON.parse(v);mp(i);pv()}catch{toast('Format data diagram tidak valid.')}};
document.addEventListener('DOMContentLoaded',()=>{
  $('#tka-asp').innerHTML=Object.keys(TKS).map(a=>`<label><input type="checkbox" class="tk" value="${a}" checked> ${a}</label>`).join('');
  $('#tka-lv').innerHTML=Object.keys(TKL).map(a=>`<label><input type="checkbox" class="tl" value="${a}" checked> ${a}</label>`).join('');
});
