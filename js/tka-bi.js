// FILE: tka-bi.js | Modul TKA SD Bahasa Indonesia: teks bacaan (soal grup), subkompetensi, pemeriksa ciri teks
const BIS=[
 {n:'Kosakata umum dan khusus',k:'Pemahaman Tekstual',d:'mengidentifikasi penggunaan kosakata umum dan khusus dalam berbagai bidang',t:['informasi','fiksi']},
 {n:'Objek berdasarkan kosakata',k:'Pemahaman Tekstual',d:'mengidentifikasi objek berdasarkan kosakata yang digunakan dalam teks',t:['informasi','fiksi','puisi']},
 {n:'Ikhtisar atau bagan',k:'Pemahaman Tekstual',d:'menyusun kembali informasi teks dalam bentuk ikhtisar atau bagan (bagan ditulis sebagai urutan bertanda panah, tanpa gambar)',t:['informasi','fiksi']},
 {n:'Informasi tersurat',k:'Pemahaman Tekstual',d:'mengidentifikasi informasi tersurat dalam teks',t:['informasi','fiksi','puisi']},
 {n:'Ide pokok, amanat, tokoh, peristiwa, atau nilai',k:'Pemahaman Inferensial',d:'menyimpulkan ide pokok, gagasan pendukung, amanat, tokoh, peristiwa, atau nilai-nilai dalam teks',t:['informasi','fiksi','puisi']},
 {n:'Perubahan sederhana objek, karakter, atau latar',k:'Pemahaman Inferensial',d:'menyimpulkan perubahan sederhana pada objek, karakter, atau latar dalam teks',t:['informasi','fiksi']},
 {n:'Makna ungkapan',k:'Pemahaman Inferensial',d:'menjelaskan makna ungkapan yang digunakan dalam teks',t:['fiksi','puisi']},
 {n:'Relevansi dengan kehidupan sehari-hari',k:'Evaluasi dan Apresiasi',d:'menilai relevansi peristiwa dalam teks dengan kehidupan sehari-hari berdasarkan pengalaman atau pengetahuan pribadi',t:['informasi','fiksi','puisi']},
 {n:'Kesesuaian antarunsur atau antarinformasi',k:'Evaluasi dan Apresiasi',d:'menilai kesesuaian antarunsur atau antarinformasi dalam teks',t:['informasi','fiksi']},
 {n:'Respons emosional terhadap teks fiksi',k:'Evaluasi dan Apresiasi',d:'menyimpulkan respons emosional terhadap unsur teks fiksi',t:['fiksi','puisi']}];
const BISK=Object.fromEntries(BIS.map(s=>[s.n,s.k]));
SN.__bi='Bahasa Indonesia (Membaca)';
const BIT={
 informasi:'Teks informasi berisi fakta sederhana dari satu bidang (alam, sains, budaya, lingkungan, atau teknologi sederhana) berskala lokal atau nasional. Panjang 150-200 kata dalam 3-4 paragraf pendek. Setiap kalimat 3-7 kata berpola SPOK. Kosakata dasar, berimbuhan, dan konkret, bermakna denotatif. Antarparagraf dihubungkan konjungsi penambahan atau penjelasan (misalnya selain itu, selanjutnya, artinya). Beri judul.',
 fiksi:'Teks fiksi berupa cerita rekaan (fantasi atau faktual) dengan latar konkret, tokoh berkarakter datar, satu konflik dengan penyelesaian tertutup, alur maju, dan sudut pandang orang pertama (aku). Panjang 150-200 kata. Setiap kalimat 3-7 kata berpola SPOK. Kosakata dasar dan konkret, makna konotatif hanya pada konteks terbatas (satu atau dua ungkapan). Beri judul.',
 puisi:'Puisi bebas orisinal untuk anak SD, 3-4 bait masing-masing 4 baris, bertema dekat anak (alam, sekolah, keluarga, atau persahabatan). Wajib memuat majas personifikasi, metafora, dan hiperbola sederhana (masing-masing minimal satu). Kosakata konkret. Pisahkan baris dengan baris baru dan bait dengan satu baris kosong. Soal makna ungkapan menanyakan arti baris yang memuat majas tersebut.'};
const FN={pg:'pilihan ganda (4 opsi A-D, satu jawaban benar)',pgk:'pilihan ganda kompleks (4 opsi, jawaban benar lebih dari satu)',kat:'kategori (dua label dan 3 pernyataan)'};
const BIQ='Pilihan ganda dan ganda kompleks memakai options [{"k":"A","t":"..."}] dan answer (satu huruf, atau array huruf untuk ganda kompleks). Kategori memakai labels (misalnya ["Benar","Salah"] atau ["Sesuai","Tidak sesuai"]) dan items [{"t":"pernyataan","a":indeks label yang benar mulai dari 0}], tanpa options dan answer. Setiap soal punya text dan explanation. Pada ganda kompleks tulis "Pilihlah semua jawaban yang benar" tanpa menyebut jumlah. Pengecoh harus masuk akal dan mirip jawaban benar (salah tafsir, informasi yang ada di teks tetapi tidak menjawab pertanyaan, atau kesimpulan berlebihan); jangan memakai "semua benar" atau "semua salah". Jangan menyalin isi teks ke pokok soal. Tanpa LaTeX. Jangan menyalin teks, puisi, atau lirik yang sudah ada.';
const biRange=N=>{const lo=Math.max(1,Math.ceil(N/5));return[lo,Math.max(lo,Math.min(Math.floor(N/3),lo+1))]};
const autoForms=s=>s<=1?['pg']:s===2?['pg','kat']:s===3?['pg','pgk','kat']:s===4?['pg','pg','pgk','kat']:s===5?['pg','pg','pgk','kat','kat']:[...Array(Math.ceil(s*.5)).fill('pg'),...Array(Math.round(s*.2)).fill('pgk'),...Array(Math.max(0,s-Math.ceil(s*.5)-Math.round(s*.2))).fill('kat')];
const shuf=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
function planBI(){
  const man=$('#b-man').checked,sel=$$('.bk:checked').map(x=>x.value),ex=$('#tka-lain').value.trim(),c={},PL={};
  const mc=['pg','pgk','kat'].map(t=>Math.max(0,+$('#b-'+t).value||0)),N=man?mc[0]+mc[1]+mc[2]:Math.max(0,+$('#b-n').value||0);
  if(!N)return[];
  const[lo,hi]=biRange(N),want=Math.round(+$('#b-jml').value||0),R=want>0?Math.min(want,N):lo+Math.floor(Math.random()*(hi-lo+1));
  const size=Array.from({length:R},(_,j)=>Math.floor(N/R)+(j<N%R?1:0));
  let forms;
  if(man){forms=size.map(()=>[]);let ptr=0;
    [['pg',mc[0]],['kat',mc[2]],['pgk',mc[1]]].forEach(([t,n])=>{for(let i=0;i<n;i++){let j=ptr;for(let g=0;g<R&&forms[j].length>=size[j];g++)j=(j+1)%R;forms[j].push(t);ptr=(j+1)%R}})}
  else forms=size.map(autoForms);
  const P=$('#b-puisi').checked&&R>=2?Math.min(Math.ceil(R/4),R-1):0,rest=R-P,a=Math.random()<.5?['informasi','fiksi']:['fiksi','informasi'];
  const kinds=shuf([...Array(P).fill('puisi'),...Array(Math.ceil(rest/2)).fill(a[0]),...Array(Math.floor(rest/2)).fill(a[1])]);
  return kinds.map((kind,j)=>{
    const all=BIS.filter(s=>s.t.includes(kind)),pk=all.filter(s=>!sel.length||sel.includes(s.n)),
      pool=(PL[kind]??=(()=>{const b=shuf(pk.length?pk:all);if(kind==='puisi'){const i=b.findIndex(x=>x.n==='Makna ungkapan');if(i>0)b.unshift(b.splice(i,1)[0])}return b})());
    return{grp:true,kind,n:forms[j].length,forms:forms[j],subs:forms[j].map(()=>pool[(c[kind]=(c[kind]??-1)+1)%pool.length].n),ctx:BIT[kind]+(ex?' Fokus tambahan: '+ex+'.':'')}});
}
const badQ=q=>q.type==='kat'?((q.items||[]).length<2||q.items.some(it=>!(it.a>=0&&it.a<LB(q).length))):(!Array.isArray(q.options)||q.options.length<2||q.options.some(o=>!String(o.t||'').trim()));
async function genGrp(j){
  const kp=j.forms.map(f=>f==='pg'?'ABCD'[Math.floor(Math.random()*4)]:'');
  const lst=j.forms.map((f,k)=>`Soal ${k+1}: ${FN[f]}; subkompetensi "${j.subs[k]}" (${BIS.find(s=>s.n===j.subs[k]).d})${kp[k]?'; kunci tepat di opsi '+kp[k]:''}`).join('\n');
  const r=await ai(`Anda penyusun soal TKA Bahasa Indonesia SD kelas 6 (mengacu Perka BSKAP 047/H/AN/2025; fokus keterampilan membaca). Buat 1 teks ${j.kind} orisinal beserta ${j.n} soal yang semuanya merujuk teks itu.\n${j.ctx}\n${lst}\nKeluarkan HANYA JSON objek: {"judul":"...","teks":"...","soal":[{"text":"...","explanation":"..."}]} dengan soal sesuai urutan di atas. ${BIQ}`);
  const qs=Array.isArray(r.soal)?r.soal:[],teks=String(r.teks||'').trim();
  if(teks.length<40)throw Error('AI tidak menghasilkan teks bacaan. Tekan Lanjutkan untuk mencoba lagi.');
  if(qs.length<j.n)throw Error(`AI hanya membuat ${qs.length} dari ${j.n} soal untuk teks ini. Tekan Lanjutkan untuk mencoba lagi.`);
  const gid='g'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  const res=qs.slice(0,j.n).map((q,k)=>{const o={...fix(normKat(q,j.forms[k])),type:j.forms[k],aspek:j.subs[k],level:BISK[j.subs[k]],gid,_c:j.kind};if(k===0)o.stim={judul:String(r.judul||'').trim(),jenis:j.kind,teks};return o});
  if(res.some(badQ))throw Error('Opsi atau pernyataan soal tidak lengkap. Tekan Lanjutkan untuk mencoba lagi.');
  return res;
}
async function regenBI(i){
  const q=S.q[i],st=S.q.find(x=>x.gid===q.gid&&x.stim)?.stim,sub=BIS.find(s=>s.n===q.aspek);
  if(!st)return toast('Teks bacaan soal ini tidak ditemukan.');
  toast('Membuat ulang soal...');
  try{
    const r=await ai(`Berdasarkan teks berikut buat 1 soal ${FN[q.type]} untuk TKA Bahasa Indonesia SD, subkompetensi "${q.aspek}"${sub?' ('+sub.d+')':''}. Berbeda dari soal ini: ${String(q.text).slice(0,80)}\nTeks:\n${st.teks}\nKeluarkan HANYA JSON objek satu soal. ${BIQ}`);
    const n=Array.isArray(r)?r[0]:(r.soal?.[0]||r),nq={...fix(normKat(n,q.type)),type:q.type,aspek:q.aspek,level:q.level,gid:q.gid,_c:q._c};
    if(badQ(nq))throw Error('Soal baru tidak lengkap, coba lagi.');
    if(q.stim)nq.stim=q.stim;S.q[i]=nq;ed();pv();toast('Soal diganti.');
  }catch(e){toast(e.message)}
}
const cekTeks=st=>{const t=(st.teks||'').trim(),w=t?t.split(/\s+/).length:0;
  if(st.jenis==='puisi'){const L=t.split('\n').filter(x=>x.trim()).length,B=t.split(/\n\s*\n/).filter(x=>x.trim()).length;return`<span class="${B>=3&&B<=4&&L>=12?'text-emerald-700':'text-amber-700'}">${B} bait, ${L} baris, ${w} kata (anjuran: 3-4 bait, 4 baris per bait)</span>`}
  const n=t.split(/(?<=[.!?])\s+/).filter(Boolean).map(s=>s.split(/\s+/).length),long=n.filter(x=>x>7).length;
  return`<span class="${w>=150&&w<=200?'text-emerald-700':'text-amber-700'}">${w} kata (ketentuan 150-200)</span> | <span class="${long?'text-amber-700':'text-emerald-700'}">${n.length} kalimat, ${long?long+' kalimat lebih dari 7 kata':'semua kalimat 7 kata atau kurang'} (ketentuan 3-7)</span>`};
const stimEd=(i,q)=>{if(!q.stim)return'';const sz=S.q.filter(x=>x.gid===q.gid).length;
  return`<div class="card space-y-2 border-board"><b class="text-sm">Teks ${esc(q.stim.jenis)} untuk soal nomor ${i+1} s.d. ${i+sz}</b><input class="in" value="${esc(q.stim.judul)}" placeholder="Judul teks" oninput="ups(${i},'judul',this.value)"><textarea rows="${q.stim.jenis==='puisi'?12:9}" class="in" oninput="ups(${i},'teks',this.value)">${esc(q.stim.teks)}</textarea><div id="ck${i}" class="text-xs">${cekTeks(q.stim)}</div></div>`};
const ups=(i,k,v)=>{S.q[i].stim[k]=v;const e=$('#ck'+i);if(e)e.innerHTML=cekTeks(S.q[i].stim);pv()};
const stimPaper=(q,n)=>{const sz=S.q.filter(x=>x.gid===q.gid).length;return`<div class="q"><b>Teks untuk soal nomor ${n} s.d. ${n+sz-1}!</b></div><div style="border:1px solid #333;padding:8px;margin:4px 0 8px"><b>${esc(q.stim.judul)}</b><br>${esc(q.stim.teks).replace(/\n/g,'<br>')}</div>`};
const stimBox=(Q,q)=>{const s=q.gid&&Q.find(x=>x.gid===q.gid&&x.stim)?.stim;return s?`<div class="card mb-3 text-sm"><b>${esc(s.judul)}</b><div class="mt-1">${esc(s.teks).replace(/\n/g,'<br>')}</div></div>`:''};
document.addEventListener('DOMContentLoaded',()=>{
  const bi=()=>{const man=$('#b-man').checked;$('#b-manbox').classList.toggle('hidden',!man);$('#b-n').disabled=man;
    const N=man?['pg','pgk','kat'].reduce((t,k)=>t+(+$('#b-'+k).value||0),0):(+$('#b-n').value||0),[lo,hi]=biRange(N),j=Math.round(+$('#b-jml').value||0);
    $('#b-info').textContent=N?`${N} soal akan menjadi ${j>0?Math.min(j,N):lo===hi?lo:lo+' atau '+hi} bacaan${j>0?'':' (dipilih acak saat dibuat)'}, dengan 3-5 soal per bacaan.`:'';
    $('#b-warn').classList.toggle('hidden',N<=30)};
  ['#b-n','#b-jml','#b-pg','#b-pgk','#b-kat'].forEach(id=>$(id).oninput=bi);$('#b-man').onchange=bi;bi();
  $('#bi-asp').innerHTML=BIS.map(s=>`<label><input type="checkbox" class="bk" value="${s.n}" checked> ${s.n} <span class="text-xs text-slate-500">(${s.k}; ${s.t.join(', ')})</span></label>`).join('');
  $('#tka-mp').onchange=()=>{const bi=$('#tka-mp').value==='Bahasa Indonesia';$$('.tk-mat').forEach(e=>e.classList.toggle('hidden',bi));$('#tk-bi').classList.toggle('hidden',!bi)};
});
