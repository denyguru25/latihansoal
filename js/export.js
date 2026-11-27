// FILE: export.js | Lembar soal, ekspor Word, PDF/cetak
/* ---------- Lembar soal ---------- */
function paperHTML(w){
  const m=S.meta,key=$('#inc-key').checked,exp=$('#inc-exp').checked,groups={},keys=[];
  S.q.forEach(q=>{(groups[q.gid?'__bi':(q.sub||q.type)]??=[]).push(q)});
  let n=0,body='',kunci='';
  for(const g in groups){
    body+=`<h3>${esc(SN[g]||TN[g])}</h3>`;
    groups[g].forEach(q=>{
      n++;let h=(q.stim?stimPaper(q,n):'')+`<div class="q"><div>${n}. ${esc(q.text)}</div>${q.chart?chartHTML(q.chart,w):''}`;
      if(q.options)h+=q.options.map(o=>`<div style="margin-left:1.5rem">${esc(o.k)}. ${esc(o.t)}</div>`).join('');
      if(q.type==='jodoh'){const p=q.pairs||[],L=p.length;h+=`<table style="margin-left:1.5rem;width:90%"><tr><td><b>Pernyataan</b></td><td><b>Pasangan</b></td></tr>${p.map((x,i)=>`<tr><td>${i+1}. ${esc(x.l)}</td><td>${String.fromCharCode(65+i)}. ${esc(p[(i+1)%L].r)}</td></tr>`).join('')}</table>`}
      if(q.type==='kat')h+=katHTML(q);if(q.type==='isian')h+=q.blanks&&q.blanks.length>1?'<div style="margin-left:1.5rem">'+q.blanks.map((_,j)=>'('+String.fromCharCode(65+j)+') ..................').join(' &nbsp; ')+'</div>':'<div style="margin-left:1.5rem">Jawab: ..............................</div>';
      if(q.type==='uraian')h+='<div style="height:3.5rem"></div>';
      body+=h+'</div>';
      let k='';
      if(q.type==='tkp')k=(q.options||[]).map(o=>`${o.k}=${o.score}`).join(', ');
      else if(q.type==='jodoh'){const L=(q.pairs||[]).length;k=(q.pairs||[]).map((_,i)=>`${i+1}-${String.fromCharCode(65+(i-1+L)%L)}`).join(', ')}
      else k=keyOf(q);
      kunci+=`<div class="q">${n}. ${esc(k)}${exp&&q.explanation?`<div style="margin-left:1.5rem;font-size:.9em">${esc(q.explanation)}</div>`:''}</div>`;
    });
  }
  const head=`<div style="text-align:center">${m.sekolah?`<b>${esc(m.sekolah)}</b><br>`:''}<b style="font-size:1.2em">${esc(m.judul)}</b><br>${[m.mapel,m.kelas,m.durasi].filter(Boolean).map(esc).join(' | ')}</div><p>Nama: ................................ ${m.skd?'':'Kelas: ........ '}Tanggal: ........</p><hr>${m.osn?'<p style="font-size:.85em"><i>Soal latihan buatan AI yang mengacu pada Panduan dan Silabus OSN-SD 2026 (Pusat Prestasi Nasional), bukan soal resmi. Verifikasi kunci jawaban sebelum digunakan.</i></p>':''}${m.tka?'<p style="font-size:.85em"><i>Soal latihan buatan AI yang mengacu pada Perka BSKAP No. 047/H/AN/2025, bukan soal resmi. Verifikasi kunci jawaban sebelum digunakan.</i></p>':''}${m.skd?'<p style="font-size:.85em"><i>Soal latihan buatan AI yang mengacu pada materi Kepmenpan RB No. 406 Tahun 2026, bukan soal resmi. Verifikasi kunci jawaban sebelum digunakan. Tidak memuat soal figural.</i></p>':''}`;
  return head+body+(key?`<div style="page-break-before:always"></div><h3 style="text-align:center">Kunci Jawaban${exp?' dan Pembahasan':''}</h3>${kunci}`:'');
}
function pv(){
  clearTimeout(pv.t);pv.t=setTimeout(()=>{const p=$('#paper');p.innerHTML=paperHTML();
    rm(p)},250);
}
function dl(name,mime,data){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const fname=()=>(S.meta.judul||'soal').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-');
