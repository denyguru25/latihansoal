// FILE: main.js | Pemasangan event saat halaman dimuat
/* ---------- Event ---------- */
document.addEventListener('DOMContentLoaded',()=>{
  lucide.createIcons();
  $('aside div').insertAdjacentHTML('beforeend','<div class="text-xs font-normal text-emerald-100/60">versi 1.13</div>');
  addEventListener('load',()=>{if(!window.renderMathInElement)toast('Rumus tidak bisa ditampilkan: pustaka KaTeX gagal dimuat. Periksa koneksi internet lalu muat ulang.')});
  $('#model').innerHTML=MODELS.map(m=>`<option value="${m[0]}">${m[1]}</option>`).join('');
  $$('.nav[data-v]').forEach(b=>b.onclick=()=>view(b.dataset.v));
  $('#nav-api').onclick=openApi;$('#m-x').onclick=()=>$('#m-api').classList.replace('flex','hidden');
  $('#showkey').onchange=e=>$('#key').type=e.target.checked?'text':'password';
  $('#model').onchange=e=>$('#custom').classList.toggle('hidden',e.target.value!=='custom');
  $('#m-save').onclick=()=>{LS.s('cfg',readApi());$('#m-msg').textContent='Tersimpan.';$('#m-msg').className='min-h-5 text-sm text-emerald-700'};
  $('#m-test').onclick=async()=>{LS.s('cfg',readApi());const e=$('#m-msg');e.className='min-h-5 text-sm text-slate-600';const t0=Date.now(),tk=setInterval(()=>e.textContent=`Menguji... ${Math.round((Date.now()-t0)/1000)} detik (maksimal 90 detik)`,1000);e.textContent='Menguji...';
    try{await ai('Balas dengan JSON {"ok":true}');clearInterval(tk);e.textContent='Koneksi berhasil.';e.className='min-h-5 text-sm text-emerald-700'}catch(x){clearInterval(tk);e.textContent=x.message;e.className='min-h-5 text-sm text-red-700'}};
  $$('.tab').forEach(b=>b.onclick=()=>{S.mode=b.dataset.m;$$('.tab').forEach(t=>t.classList.toggle('on',t===b));$('#f-umum').classList.toggle('hidden',S.mode!=='umum');$('#f-skd').classList.toggle('hidden',S.mode!=='skd');$('#f-try').classList.toggle('hidden',S.mode!=='try');$('#f-tka').classList.toggle('hidden',S.mode!=='tka');$('#f-osn').classList.toggle('hidden',S.mode!=='osn')});
  $('#subtes').onchange=asp;asp();
  $('#sel').onchange=()=>{const k=$('#sel').value==='sk';[['twk',65],['tiu',80],['tkp',156]].forEach(([a,b])=>$('#b-'+a).value=k?b:'')};
  $('#go').onclick=()=>run(true);$('#resume').onclick=()=>run(false);
  $('#inc-key').onchange=pv;$('#inc-exp').onchange=pv;
  $('#tidy').onclick=()=>{S.q=S.q.map(fix);ed();pv();toast('Rumus sederhana sudah dirapikan.')};
  $('#kerja').onclick=()=>startK(S.q,S.meta);
  $('#save').onclick=()=>{const h=LS.g('hist',[]);h.unshift({id:Date.now(),meta:S.meta,q:S.q});LS.s('hist',h);toast('Tersimpan di riwayat.')};
  $('#word').onclick=()=>dl(fname()+'.doc','application/msword','\ufeff<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>body{font-family:"Times New Roman";font-size:12pt}</style></head><body>'+paperHTML(true).replace(/\$([^$]+)\$/g,(_,m)=>plain(m))+'</body></html>');
  $('#pdf').onclick=()=>{pv();setTimeout(()=>{document.title=fname();window.print()},400)};
  $('#h-exp').onclick=()=>dl('cadangan-riwayat.json','application/json',JSON.stringify(LS.g('hist',[])));
  $('#h-imp').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!Array.isArray(d))throw 0;LS.s('hist',[...d,...LS.g('hist',[])]);hist();toast('Cadangan dimuat.')}catch{toast('File cadangan tidak valid.')}e.target.value=''};
});
