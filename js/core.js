// FILE: core.js | Inti: alat bantu, state, API Key, pemanggilan Gemini
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const LS={g(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},s(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{toast('Penyimpanan browser penuh. Ekspor cadangan lalu hapus riwayat lama.')}}};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const S={q:[],meta:{},jobs:[],mode:'umum',busy:false};
const MODELS=[['gemini-3.8-flash','Gemini 3.8 Flash (disarankan)'],['gemini-3.6-flash','Gemini 3.6 Flash'],['gemini-3.1-flash-lite','Gemini 3.1 Flash-Lite (ringan, kurang teliti)'],['custom','Lainnya (isi sendiri)']];
const SCHEMA='Keluarkan HANYA JSON array. Tiap objek: {"text":"...","options":[{"k":"A","t":"...","score":3}],"answer":"A atau [\\"A\\",\\"C\\"] atau teks","pairs":[{"l":"...","r":"..."}],"explanation":"pembahasan singkat","level":"tingkat soal","aspek":"aspek SKD jika diminta"}. options hanya untuk pilihan ganda/kompleks/TKP (score hanya TKP). pairs hanya untuk menjodohkan. Gunakan LaTeX (diapit tanda dolar) hanya untuk rumus atau simbol matematika; angka biasa, satuan, dan teks ditulis biasa tanpa tanda dolar. Benar: panjang sisi 85 cm. Salah: $85\\text{ cm}$. Gunakan bahasa Indonesia. Kualitas pilihan ganda: setiap pengecoh harus masuk akal dan mirip dengan jawaban benar (panjang, bentuk, dan satuan seragam), dirancang dari kesalahan umum seperti salah rumus, salah satu langkah hitung, salah tanda, lupa konversi satuan, jawaban setengah jalan, atau kebalikan konsep; jangan ada opsi yang jelas konyol, jangan memakai semua benar atau semua salah, dan buat soal menuntut penalaran minimal dua langkah, bukan hafalan. Pastikan kunci jawaban dan hitungan benar. Khusus soal kategori gunakan field labels dan items [{"t":"pernyataan","a":indeksLabelBenar}], bukan options.';

function toast(t){const e=$('#toast');e.textContent=t;e.classList.remove('hidden');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.add('hidden'),3500)}

/* ---------- API Key ---------- */
const cfg=()=>LS.g('cfg',{key:'',model:MODELS[0][0],custom:''});
const modelId=c=>c.model==='custom'?c.custom:c.model;
function openApi(){const c=cfg();$('#key').value=c.key||'';$('#model').value=c.model;$('#custom').value=c.custom||'';$('#custom').classList.toggle('hidden',c.model!=='custom');$('#m-msg').textContent='';$('#m-api').classList.replace('hidden','flex')}
function readApi(){return{key:$('#key').value.trim(),model:$('#model').value,custom:$('#custom').value.trim()}}
const fixJSON=t=>t.replace(/\\(\\|"|\/|u[0-9a-fA-F]{4}|[a-zA-Z]|[\s\S])/g,(m,c,o)=>{
  if(c==='\\'||c==='"'||c==='/'||/^u[0-9a-fA-F]{4}$/.test(c))return m;
  const nx=t.slice(o+m.length,o+m.length+5);
  if(c==='n')return /^(eq|e|abla|ot|u)(?![a-zA-Z])/.test(nx)?'\\\\n':m;
  if('bfrt'.includes(c))return /^[a-zA-Z]/.test(nx)?'\\\\'+c:m;
  return '\\\\'+c;
});
async function ai(prompt){
  const c=cfg();if(!c.key)throw Error('API Key belum diisi. Buka menu Pengaturan API Key.');
  const m=modelId(c);if(!m)throw Error('Kode model belum diisi.');
  const ac=new AbortController(),to=setTimeout(()=>ac.abort(),90000);let r;try{r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':c.key},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:.8}}),signal:ac.signal})}catch(e){throw Error(e.name==='AbortError'?'Waktu habis: AI tidak menjawab dalam 90 detik. Coba lagi, kurangi jumlah soal, atau pilih model lain.':'Tidak bisa terhubung ke Google. Periksa koneksi internet.')}finally{clearTimeout(to)}
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw Error(r.status===429?'Batas permintaan atau kuota Google habis. Tunggu sekitar 1 menit lalu tekan Lanjutkan, atau pilih model lain.':r.status===503?'Server Google sedang sibuk. Tekan Lanjutkan beberapa saat lagi.':`Model ${m} gagal (${j.error?.message||r.status}). Coba pilih model lain atau isi kode model sendiri.`);
  const t=(j.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('').replace(/^\s*```(json)?|```\s*$/g,'').trim();
  try{return JSON.parse(fixJSON(t))}catch{throw Error('Format jawaban AI tidak valid (mungkin terpotong). Tekan Lanjutkan untuk mencoba lagi.')}
}
