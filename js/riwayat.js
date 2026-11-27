// FILE: riwayat.js | Riwayat dan navigasi antar-menu
/* ---------- Riwayat ---------- */
function hist(){
  const h=LS.g('hist',[]);
  $('#hist').innerHTML=h.length?h.map((x,i)=>`<div class="card flex flex-wrap items-center gap-2"><div class="mr-auto"><b>${esc(x.meta.judul)}</b><div class="text-sm text-slate-500">${x.q.length} soal | ${new Date(x.meta.date).toLocaleString('id-ID')}</div></div><button class="btn b2" onclick="openH(${i})">Buka</button><button class="btn b1" onclick="const x=LS.g('hist',[])[${i}];startK(x.q,x.meta)">Kerjakan</button><button class="btn b2" onclick="delH(${i})">Hapus</button></div>`).join(''):'<div class="card text-sm text-slate-600">Belum ada soal tersimpan. Buat soal, lalu tekan Simpan ke riwayat.</div>';
}
function openH(i){const x=LS.g('hist',[])[i];S.q=x.q;S.meta=x.meta;S.jobs=[];view('buat');ed();pv()}
function delH(i){const h=LS.g('hist',[]);h.splice(i,1);LS.s('hist',h);hist()}
function view(v){$$('main>section').forEach(s=>s.classList.toggle('hidden',s.id!=='v-'+v));$$('.nav[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===v));if(v==='riwayat')hist();if(v==='hasil')atts()}
