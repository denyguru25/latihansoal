// FILE: kerja.js | Mode mengerjakan di layar: timer, penilaian, hasil
/* ---------- Mode kerja di layar (Fase 1.5) ---------- */
const K={};
const warn=e=>{e.preventDefault();e.returnValue=''};
const fmt=s=>`${Math.floor(s/60)}:${String(Math.max(s,0)%60).padStart(2,'0')}`;
const norm=s=>String(s??'').trim().toLowerCase().replace(/\s+/g,' ');
const keyOf=q=>q.type==='kat'?(q.items||[]).map(it=>LB(q)[it.a]).join(', '):q.type==='tkp'?(q.options||[]).map(o=>`${o.k}=${o.score}`).join(', '):q.type==='jodoh'?(q.pairs||[]).map((_,i,p)=>`${i+1}-${String.fromCharCode(65+(i-1+p.length)%p.length)}`).join(', '):[].concat(q.answer??'').join(', ');
const kdone=x=>{const v=K.ans[x];return Array.isArray(v)?v.some(Boolean):!!v};
function grade(q,a){
  if(K.meta&&K.meta.osn&&['pg','isian','uraian'].includes(q.type)&&typeof osnGrade==='function')return osnGrade(q,a);
  const W=q.sub?5:1,t=q.type;
  if(t==='tkp'){const o=(q.options||[]).find(x=>x.k===a);return{p:o?+o.score||0:0,m:5}}
  if(t==='uraian')return{p:0,m:0};
  if(t==='pg')return{p:a&&a===String(q.answer).toUpperCase()?W:0,m:W};
  if(t==='pgk'){const k=[].concat(q.answer).map(x=>String(x).toUpperCase()).sort().join(),u=[...(a||[])].sort().join();return{p:u&&u===k?W:0,m:W}}
  if(t==='kat'){const L=(q.items||[]).length,c=(q.items||[]).filter((it,j)=>(a||[])[j]===it.a+1).length;return{p:L?c/L:0,m:1}}
  if(t==='jodoh'){const L=(q.pairs||[]).length,c=(a||[]).filter((x,i)=>x===String.fromCharCode(65+(i-1+L)%L)).length;return{p:W*c/L,m:W}}
  return{p:typeof isianOK==='function'&&isianOK(q,a)?W:0,m:W};
}
function startK(q,meta){
  if(!q.length)return toast('Belum ada soal.');
  Object.assign(K,{q,meta,ans:q.map(()=>null),i:0});clearInterval(K.t);view('kerja');
  const d=meta.skd&&q.length>=100?100:parseInt(meta.durasi)||Math.max(5,Math.ceil(q.length*1.5));
  $('#v-kerja').innerHTML=`<div class="card max-w-md space-y-3"><h2 class="text-lg font-bold">${esc(meta.judul)}</h2><p class="text-sm text-slate-600">${q.length} soal. Atur durasi lalu mulai. Saat waktu habis, jawaban dikirim otomatis.</p><div class="flex items-center gap-2"><input id="k-dur" type="number" min="1" value="${d}" class="in w-24"><span class="text-sm">menit</span></div><button id="k-go" class="btn b1">Mulai mengerjakan</button></div>`;
  $('#k-go').onclick=()=>{K.left=Math.max(1,+$('#k-dur').value||d)*60;K.t=setInterval(()=>{K.left--;const e=$('#k-t');if(e)e.textContent=fmt(K.left);if(K.left<=0)fin()},1000);addEventListener('beforeunload',warn);kview()};
}
function kview(){
  const box=$('#v-kerja');
  if(!box||!Array.isArray(K.q)||!K.q.length)return;
  if(typeof K.i!=='number'||K.i<0||K.i>=K.q.length)K.i=0;
  if(!Array.isArray(K.ans)||K.ans.length!==K.q.length)K.ans=K.q.map(()=>null);
  const meta=K.meta||{};
  const q=K.q[K.i],a=K.ans[K.i],L=(q.pairs||[]).length,ls=[...Array(L)].map((_,x)=>String.fromCharCode(65+x));let b='';
  if(q.isFigural&&Array.isArray(q.optSvgs)&&typeof Figural!=='undefined'){
    b=`<div class="grid grid-cols-2 sm:grid-cols-5 gap-2">${(q.options||[]).map((o,idx)=>`<label class="flex flex-col items-center cursor-pointer gap-1 rounded-lg border p-2 ${a===o.k?'border-board bg-emerald-50':''}"><input type="radio" name="o" ${a===o.k?'checked':''} onchange="ka('${o.k}')"><div>${q.optSvgs[idx]||''}</div><span class="font-bold text-xs">${o.k}</span></label>`).join('')}</div>`;
  }
  else if(q.type==='pg'||q.type==='tkp')b=(q.options||[]).map(o=>`<label class="flex cursor-pointer gap-2 rounded-lg border p-3 ${a===o.k?'border-board bg-emerald-50':''}"><input type="radio" name="o" ${a===o.k?'checked':''} onchange="ka('${o.k}')"><span>${o.k}. ${esc(o.t)}</span></label>`).join('');
  else if(q.type==='pgk')b=(q.options||[]).map(o=>`<label class="flex cursor-pointer gap-2 rounded-lg border p-3"><input type="checkbox" ${(a||[]).includes(o.k)?'checked':''} onchange="kc('${o.k}',this.checked)"><span>${o.k}. ${esc(o.t)}</span></label>`).join('');
  else if(q.type==='kat'&&typeof katIn==='function')b=katIn(q,a);
  else if(q.type==='jodoh')b=`<div class="space-y-1 text-sm">${ls.map((l,x)=>`<div>${l}. ${esc(q.pairs[(x+1)%L].r)}</div>`).join('')}</div>`+q.pairs.map((x,i)=>`<div class="flex items-center gap-2"><span class="flex-1">${i+1}. ${esc(x.l)}</span><select class="in w-24" onchange="kj(${i},this.value)"><option value="">-</option>${ls.map(l=>`<option ${(a||[])[i]===l?'selected':''}>${l}</option>`).join('')}</select></div>`).join('');
  else b=q.type==='isian'&&q.blanks&&q.blanks.length>1&&typeof blanksIn==='function'?blanksIn(q,a):q.type==='isian'?`<input class="in" value="${esc(a)}" oninput="kt(this.value)">`:`<textarea rows="5" class="in" oninput="kt(this.value)">${esc(a)}</textarea>`;
  const grid=K.q.map((_,x)=>`<button class="h-8 w-8 rounded text-xs ${x===K.i?'bg-board text-white':kdone(x)?'bg-chalk':'bg-slate-200'}" onclick="kg(${x})">${x+1}</button>`).join('');
  const stimHtml=typeof stimBox==='function'?stimBox(K.q,q):'';
  const figHtml=q.isFigural&&typeof Figural!=='undefined'&&typeof Figural.renderLead==='function'?Figural.renderLead(q):'';
  const chartHtml=q.chart&&typeof chartHTML==='function'?chartHTML(q.chart):'';
  box.innerHTML=`<div class="card flex items-center justify-between"><b>${esc(meta.judul||'Kuis Online')}</b><span>Sisa waktu <b id="k-t" class="text-lg">${fmt(K.left||0)}</b></span></div>${stimHtml}<div class="card"><div class="mb-1 text-xs text-slate-500">Soal ${K.i+1} dari ${K.q.length}${q.sub&&typeof SN!=='undefined'&&SN[q.sub]?' | '+SN[q.sub]:''}</div><div class="mb-3">${esc(q.text)}</div>${figHtml}${chartHtml}<div class="space-y-2">${b}</div><div class="mt-4 flex gap-2"><button class="btn b2" onclick="kg(${K.i-1})" ${K.i?'':'disabled'}>Sebelumnya</button><button class="btn b2" onclick="kg(${K.i+1})" ${K.i<K.q.length-1?'':'disabled'}>Berikutnya</button><button class="btn b1 ml-auto" onclick="kf()">Selesai</button></div></div><div class="card flex flex-wrap gap-1">${grid}</div>`;
  if(typeof rm==='function')rm(box);
}
const kg=x=>{if(x>=0&&x<K.q.length){K.i=x;kview()}};
const ka=v=>{K.ans[K.i]=v;kview()};
const kc=(k,c)=>{const s=new Set(K.ans[K.i]||[]);c?s.add(k):s.delete(k);K.ans[K.i]=[...s].sort()};
const kj=(i,v)=>{(K.ans[K.i]??=[])[i]=v};
const kt=v=>{K.ans[K.i]=v};
const kf=()=>{const u=K.q.filter((_,x)=>!kdone(x)).length;if(confirm(u?`${u} soal belum dijawab. Selesai sekarang?`:'Kirim jawaban dan lihat skor?'))fin()};
const ut=(q,a)=>a==null||a===''||(Array.isArray(a)&&!a.some(Boolean))?'(kosong)':Array.isArray(a)?(q.type==='isian'?a.map(x=>x||'-'):q.type==='kat'?a.map(x=>LB(q)[x-1]||'?'):q.type==='jodoh'?a.map((x,i)=>`${i+1}-${x||'?'}`):a).join(', '):a;
function fin(){
  clearInterval(K.t);removeEventListener('beforeunload',warn);
  if(K.meta&&K.meta.osn&&typeof finOSN==='function')return finOSN();
  const g=K.q.map((q,i)=>grade(q,K.ans[i])),grp={};
  K.q.forEach((q,i)=>{const o=grp[q.sub||'umum']??={p:0,m:0};o.p+=g[i].p;o.m+=g[i].m});
  const r=n=>Math.round(n*100)/100;
  const T=K.meta.ambang,full=!!T&&K.q.length===110,tot=Object.values(grp).reduce((s,o)=>s+o.p,0),mx=Object.values(grp).reduce((s,o)=>s+o.m,0);
  const bad=full?Object.entries(grp).filter(([k,o])=>T[k]>0&&o.p<T[k]).map(([k])=>SN[k]):[];
  const lines=K.meta.skd?Object.entries(grp).map(([k,o])=>{const t=full&&T[k]>0?T[k]:0;return`${SN[k]}: ${r(o.p)} dari ${o.m}${t?` | batas ${t} | ${o.p>=t?'memenuhi':'belum memenuhi'}`:''}`}).concat(`Total: ${r(tot)} dari ${mx}`,full&&['twk','tiu','tkp'].every(k=>T[k]>0)?(bad.length?'Belum memenuhi ambang batas: '+bad.join(', '):'Memenuhi ketiga ambang batas ('+T.label+')'):[]):[`Nilai: ${grp.umum.m?r(grp.umum.p/grp.umum.m*100):0} dari 100`];
  const man=K.q.filter(q=>q.type==='uraian').length;
  const bars=(t,key)=>{const A={};K.q.forEach((q,i)=>{if(q[key]){const o=A[q[key]]??={p:0,m:0};o.p+=g[i].p;o.m+=g[i].m}});return Object.keys(A).length?`<div class="card text-sm"><h3 class="mb-2 font-bold">${t}</h3>${Object.entries(A).sort((x,y)=>(x[1].p/x[1].m||0)-(y[1].p/y[1].m||0)).map(([a,o])=>{const pc=o.m?Math.round(o.p/o.m*100):0;return`<div class="mb-1"><div class="flex justify-between"><span>${esc(a)}</span><span>${pc}% (${r(o.p)}/${o.m})</span></div><div class="h-2 rounded bg-slate-200"><div class="h-2 rounded bg-chalk" style="width:${pc}%"></div></div></div>`}).join('')}</div>`:''};
  const an=bars('Analisis per aspek (terlemah di atas)','aspek')+(K.meta.tka?bars(K.meta.bi?'Analisis per kompetensi':'Analisis per level kognitif','level'):'');
  const att=LS.g('attempts',[]);att.unshift({date:new Date().toISOString(),judul:K.meta.judul,ringkas:lines.join(' | ')});LS.s('attempts',att.slice(0,50));
  $('#v-kerja').innerHTML=`<div class="card space-y-2"><h2 class="text-lg font-bold">Hasil: ${esc(K.meta.judul)}</h2>${lines.map(l=>`<div class="font-medium">${esc(l)}</div>`).join('')}${man?`<p class="text-sm text-slate-600">${man} soal uraian tidak dinilai otomatis, cocokkan dengan kunci di bawah.</p>`:''}${K.meta.skd?'<p class="text-sm text-slate-600">Skor SKD: TWK dan TIU 5 poin per jawaban benar, TKP 1 sampai 5 sesuai opsi. Ambang batas bisa berubah, cek ketentuan resmi terbaru.</p>':''}<div class="flex gap-2"><button class="btn b1" onclick="startK(K.q,K.meta)">Ulangi</button><button class="btn b2" onclick="view('buat')">Kembali ke soal</button></div></div>${an}`+K.q.map((q,i)=>`${q.stim&&typeof stimBox==='function'?stimBox(K.q,q):''}<div class="card space-y-1 text-sm"><div><b>${i+1}.</b> ${esc(q.text)}</div>${q.isFigural&&typeof Figural!=='undefined'&&typeof Figural.fullBlockHTML==='function'?Figural.fullBlockHTML(q):''}${q.chart&&typeof chartHTML==='function'?chartHTML(q.chart):''}${q.isFigural?'':(q.options||[]).map(o=>`<div class="ml-4">${o.k}. ${esc(o.t)}${q.type==='tkp'?' (skor '+o.score+')':''}</div>`).join('')}<div>Jawaban Anda: <b>${esc(ut(q,K.ans[i]))}</b> | Kunci: <b>${esc(keyOf(q))}</b> | Poin: ${g[i].m?r(g[i].p)+'/'+g[i].m:'nilai manual'}</div>${q.explanation?`<div class="rounded bg-slate-50 p-2">Pembahasan: ${esc(q.explanation)}</div>`:''}</div>`).join('');
  if(typeof rm==='function')rm($('#v-kerja'));scrollTo(0,0);
}
function atts(){const a=LS.g('attempts',[]);$('#atts').innerHTML=a.length?'<h2 class="text-lg font-bold">Riwayat pengerjaan (di browser ini)</h2>'+a.map(x=>`<div class="card text-sm"><b>${esc(x.judul)}</b> | ${new Date(x.date).toLocaleString('id-ID')}<div>${esc(x.ringkas)}</div></div>`).join(''):''}
```[cite: 3, 8, 12, 14]

Silakan pasang keduanya lalu refresh halaman (`Ctrl + F5`) dan coba langsung masuk lewat **Mode Siswa** dari halaman awal. Bagaimana hasilnya sekarang?