// FILE: bank.js | Bank Soal Tahap A: penyimpanan IndexedDB, label otomatis, saringan, verifikasi, cadangan
const BK={db:null,fb:false,cache:[],sel:new Set(),exp:new Set(),grp:null,lim:100};
BK.open=()=>new Promise(res=>{
  if(typeof indexedDB==='undefined'){BK.fb=true;return res()}
  let r;try{r=indexedDB.open('bank-soal',1)}catch{BK.fb=true;return res()}
  r.onupgradeneeded=()=>{r.result.createObjectStore('sets',{keyPath:'id'})};
  r.onsuccess=()=>{BK.db=r.result;res()};r.onerror=()=>{BK.fb=true;res()};r.onblocked=()=>{BK.fb=true;res()}});
const rq=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
BK._all=async()=>BK.fb?LS.g('bank_fb',[]):rq(BK.db.transaction('sets').objectStore('sets').getAll());
BK._put=async s=>{if(BK.fb){const a=LS.g('bank_fb',[]).filter(x=>x.id!==s.id);a.unshift(s);LS.s('bank_fb',a);return}await rq(BK.db.transaction('sets','readwrite').objectStore('sets').put(s))};
BK._del=async id=>{if(BK.fb){LS.s('bank_fb',LS.g('bank_fb',[]).filter(x=>x.id!==id));return}await rq(BK.db.transaction('sets','readwrite').objectStore('sets').delete(id))};
BK.all=async()=>{await BK.ready;return BK._all()};
BK.put=async s=>{await BK.ready;return BK._put(s)};
BK.del=async id=>{await BK.ready;return BK._del(id)};
BK.refresh=async()=>{BK.cache=(await BK.all()).sort((a,b)=>String(b.date).localeCompare(String(a.date)))};
const uid=()=>'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
/* migrasi dari Riwayat lama (localStorage); data lama TIDAK dihapus */
async function bankMigrate(){
  if(LS.g('bank_migrated',false))return 0;
  const old=LS.g('hist',[])||[],have=new Set((await BK._all()).map(x=>x.id));let n=0;
  for(const h of old){const id='m'+(h&&h.id);if(!h||!Array.isArray(h.q)||have.has(id))continue;await BK._put({id,date:(h.meta&&h.meta.date)||new Date(+h.id||Date.now()).toISOString(),meta:h.meta||{},q:h.q});n++}
  LS.s('bank_migrated',true);return n}
BK.ready=(async()=>{await BK.open();const n=await bankMigrate();if(n)toast(`${n} paket dari Riwayat lama dipindahkan ke Bank Soal.`)})().catch(e=>{BK.fb=true;console.error(e)});
/* label otomatis */
const LBL={jenis:'Jenis',bidang:'Bidang',tahap:'Tahap',topik:'Topik',tingkat:'Tingkat',bentuk:'Bentuk'};
const bkLbl=(s,q)=>{const m=s.meta||{};q=q||{};
  const jenis=m.osn?'OSN':m.tka?'TKA':m.skd?'SKD':'Umum';
  const bidang=m.osn?m.osn.bidang:m.tka?(m.bi?'Bahasa Indonesia':'Matematika'):m.skd?(q.sub?SN[q.sub]:''):(m.mapel||'');
  const tahap=m.osn?m.osn.tahap:(m.skd?(m.ambang?'Try Out':'Latihan'):'');
  return{jenis,bidang:bidang||'-',tahap:tahap||'-',topik:q.aspek||'-',tingkat:q.level||'-',bentuk:TN[q.type]||q.type||'-'}};
const bkGrupOf=s=>{const m=s.meta||{};return m.osn?'OSN':m.tka?'TKA':m.skd?'SKD':'Umum'};
const bkRows=g=>BK.cache.filter(s=>!g||bkGrupOf(s)===g).flatMap(s=>s.q.map((q,i)=>({id:s.id+':'+i,s,i,q,L:bkLbl(s,q),tags:q.tags||[],v:!!q.verif,
  t:norm([q.text,...(q.options||[]).map(o=>o.t),...(q.items||[]).map(x=>x.t),q.explanation,q.answer,q.stim&&q.stim.judul,q.stim&&q.stim.teks].join(' '))})));
const fbt=b=>(b>=1e9?(b/1e9).toFixed(1)+' GB':b>=1e6?(b/1e6).toFixed(1)+' MB':Math.max(1,Math.round(b/1e3))+' KB').replace('.',',');
/* informasi: kapasitas, migrasi, pengingat cadangan */
async function bankInfo(){
  try{
    const n=BK.cache.length,m=BK.cache.reduce((a,s)=>a+s.q.length,0),size=new Blob([JSON.stringify(BK.cache)]).size;let est='',per='';
    try{const e=await navigator.storage.estimate();est=` Browser ini mengizinkan sekitar ${fbt(e.quota)}; total terpakai ${fbt(e.usage)}.`}catch{}
    try{per=(await navigator.storage.persisted())?'Penyimpanan tetap: aktif.':'Penyimpanan tetap: belum aktif (browser boleh membersihkan data bila ruang menipis). <button class="underline" onclick="bkPersist()">Minta aktifkan</button>'}catch{}
    const last=LS.g('bank_lastexp',null),days=last?Math.floor((Date.now()-new Date(last))/864e5):null,warn=n>0&&(days==null||days>30);
    const old=LS.g('bank_migrated',false)&&(LS.g('hist',[])||[]).length>0;
    $('#bk-info').innerHTML=`<div class="card text-sm text-slate-700">Bank berisi <b>${n}</b> paket dan <b>${m}</b> soal (sekitar ${fbt(size)}).${est}<br>${per}${BK.fb?'<br><b class="text-amber-700">Mode cadangan: penyimpanan besar (IndexedDB) tidak tersedia, memakai penyimpanan kecil.</b>':''}</div>`
     +(warn?`<div class="card border-amber-300 bg-amber-50 text-sm text-amber-900">${days==null?'Bank belum pernah dicadangkan.':'Cadangan terakhir '+days+' hari lalu.'} Disarankan ekspor cadangan secara berkala. <button class="underline" onclick="bankExport()">Ekspor sekarang</button></div>`:'')
     +(old?`<div class="card text-sm text-slate-600">Data Riwayat lama sudah dipindahkan. Salinan lamanya masih tersimpan sebagai cadangan. Setelah yakin semuanya ada di bank, Anda boleh <button class="underline" onclick="bkRmOld()">menghapus salinan lama</button>.</div>`:'');
  }catch(e){console.error(e)}}
async function bkPersist(){try{const ok=await navigator.storage.persist();toast(ok?'Penyimpanan tetap diaktifkan.':'Browser belum mengizinkan penyimpanan tetap.');bankInfo()}catch{toast('Browser ini tidak mendukung penyimpanan tetap.')}}
function bkRmOld(){if(confirm('Hapus salinan Riwayat lama? Pastikan semua paket sudah ada di Bank Soal dan Anda punya file cadangan.')){localStorage.removeItem('hist');bankInfo();toast('Salinan lama dihapus.')}}
/* tampilan Bank Soal: kelompok -> paket -> soal */
const FIL=['bidang','tahap','topik','tingkat','bentuk'],GR=['Umum','SKD','TKA','OSN'];
const bkFind=id=>BK.cache.find(x=>x.id===id);
const bkTitle=s=>esc((s.meta&&s.meta.judul)||'(tanpa judul)');
const bkBid=s=>{const b=[...new Set(s.q.map(q=>bkLbl(s,q).bidang).filter(x=>x!=='-'))];return b.length?b.slice(0,4).join(', ')+(b.length>4?'...':''):'-'};
const bkCnt=sc=>[...BK.sel].filter(id=>sc==='all'||id.startsWith(sc+':')).length;
const bkActive=()=>!!(norm($('#bk-q').value)||$('#bk-ver').value||$('#bk-tag').value||FIL.some(k=>$('#bk-'+k).value));
function bkGroups(){
  const st=Object.fromEntries(GR.map(g=>[g,{p:0,q:0}]));BK.cache.forEach(s=>{const g=bkGrupOf(s);st[g].p++;st[g].q+=s.q.length});
  if(!BK.grp){const sv=LS.g('bank_grp',null);BK.grp=GR.includes(sv)?sv:(GR.find(g=>st[g].p)||'Umum')}
  $('#bk-grp').innerHTML=GR.map(g=>`<button class="bt ${g===BK.grp?'on':''}" onclick="bkGrup('${g}')">${g} <span class="text-xs opacity-80">(${st[g].p} paket, ${st[g].q} soal)</span></button>`).join('')}
function bkGrup(g){BK.grp=g;LS.s('bank_grp',g);BK.sel.clear();BK.exp.clear();BK.lim=100;['#bk-q','#bk-ver','#bk-tag',...FIL.map(k=>'#bk-'+k)].forEach(i=>{$(i).value=''});bkGroups();bkList()}
function bkFill(rows){
  FIL.forEach(k=>{const el=$('#bk-'+k),cur=el.value;el.innerHTML=`<option value="">${LBL[k]}: semua</option>`+[...new Set(rows.map(r=>r.L[k]))].sort().map(v=>`<option${v===cur?' selected':''}>${esc(v)}</option>`).join('')});
  const t=$('#bk-tag'),cur=t.value;t.innerHTML='<option value="">Label: semua</option>'+[...new Set(rows.flatMap(r=>r.tags))].sort().map(v=>`<option${v===cur?' selected':''}>${esc(v)}</option>`).join('')}
function bkFiltered(rows){const g=id=>$(id).value,qq=norm(g('#bk-q')).split(' ').filter(Boolean),ver=g('#bk-ver'),tag=g('#bk-tag');
  return(rows||bkRows(BK.grp)).filter(r=>qq.every(w=>r.t.includes(w))&&FIL.every(k=>!g('#bk-'+k)||r.L[k]===g('#bk-'+k))&&(!ver||(ver==='1')===r.v)&&(!tag||r.tags.includes(tag)))}
const bkBar=sc=>`<div class="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 p-2 text-xs"><label><input type="checkbox" onchange="bkSelScope('${sc}',this.checked)"> Pilih semua</label><span id="bk-cnt-${sc}" class="mr-auto text-slate-500">${bkCnt(sc)} dipilih</span><button class="btn b2 !py-1" onclick="bkBulk('v1','${sc}')">Tandai terverifikasi</button><button class="btn b2 !py-1" onclick="bkBulk('v0','${sc}')">Batalkan verifikasi</button><input id="bk-tagin-${sc}" class="in !w-28 !py-1" placeholder="label"><button class="btn b2 !py-1" onclick="bkBulk('ta','${sc}')">+ Label</button><button class="btn b2 !py-1" onclick="bkBulk('tr','${sc}')">- Label</button><button class="btn b2 !py-1 text-red-700" onclick="bkBulk('del','${sc}')">Hapus terpilih</button></div>`;
function bkRow(r){const st=r.q.gid&&r.s.q.find(x=>x.gid===r.q.gid&&x.stim),L=r.L;
  return`<div class="flex gap-2 rounded-lg border border-slate-100 p-2 text-sm"><input type="checkbox" class="mt-1" ${BK.sel.has(r.id)?'checked':''} onchange="bkSel('${r.id}',this.checked)"><div class="min-w-0 flex-1"><div>${st?`<span class="mr-1 rounded bg-emerald-100 px-1 text-xs">Teks: ${esc(st.stim.judul||st.stim.jenis)}</span>`:''}<span class="text-slate-400">${r.i+1}.</span> ${esc(String(r.q.text||'').slice(0,220))}</div><div class="mt-1 flex flex-wrap gap-1 text-xs text-slate-600">${[L.topik,L.tingkat,L.bentuk].filter(x=>x!=='-').map(x=>`<span class="rounded bg-slate-100 px-1.5 py-0.5">${esc(x)}</span>`).join('')}${r.tags.map(x=>`<span class="rounded bg-amber-100 px-1.5 py-0.5">#${esc(x)}</span>`).join('')}</div></div><label class="whitespace-nowrap text-xs"><input type="checkbox" ${r.v?'checked':''} onchange="bkVer('${r.id}',this.checked)"> Terverifikasi</label></div>`}
const bkRowOf=(s,i)=>({id:s.id+':'+i,s,i,q:s.q[i],L:bkLbl(s,s.q[i]),tags:s.q[i].tags||[],v:!!s.q[i].verif});
function bkCard(s){
  const open=BK.exp.has(s.id),v=s.q.filter(q=>q.verif).length,jn=bkLbl(s,s.q[0]||{}),tg=[...new Set(s.q.flatMap(q=>q.tags||[]))];
  return`<div class="card space-y-2"><div class="flex flex-wrap items-center gap-2"><div class="mr-auto min-w-0"><b>${bkTitle(s)}</b><div class="text-sm text-slate-500">${esc(bkBid(s))}${jn.tahap!=='-'?' | '+esc(jn.tahap):''} | ${s.q.length} soal | ${v}/${s.q.length} terverifikasi | ${new Date(s.date).toLocaleString('id-ID')}</div>${tg.length?`<div class="mt-1 flex flex-wrap gap-1 text-xs">${tg.map(x=>`<span class="rounded bg-amber-100 px-1.5 py-0.5">#${esc(x)}</span>`).join('')}</div>`:''}</div><button class="btn b2" onclick="bkExp('${s.id}')">${open?'Sembunyikan soal':'Lihat soal'}</button><button class="btn b2" onclick="bkOpen('${s.id}')">Buka di editor</button><button class="btn b1" onclick="bkKerja('${s.id}')">Kerjakan</button></div><div class="flex flex-wrap gap-3 text-xs"><button class="underline" onclick="bkVerSet('${s.id}')">Tandai semua terverifikasi</button><button class="underline" onclick="bkTagSet('${s.id}')">+ Label ke semua soal</button><button class="underline text-red-700" onclick="bkDelSet('${s.id}')">Hapus paket</button></div>${open?bkBar(s.id)+s.q.map((_,i)=>bkRow(bkRowOf(s,i))).join(''):''}</div>`}
function bkList(){
  const all=bkRows(BK.grp);bkFill(all);
  if(!bkActive()){
    const sets=BK.cache.filter(s=>bkGrupOf(s)===BK.grp);
    $('#bk-list').innerHTML=sets.length?sets.map(bkCard).join(''):`<div class="card text-sm text-slate-600">Belum ada paket ${BK.grp}. Buat soal, lalu tekan Simpan ke Bank Soal.</div>`;
    $('#bk-more').classList.add('hidden');
  }else{
    const rows=bkFiltered(all),show=rows.slice(0,BK.lim),by=new Map();
    show.forEach(r=>{if(!by.has(r.s.id))by.set(r.s.id,[]);by.get(r.s.id).push(r)});
    $('#bk-list').innerHTML=`<div class="text-sm text-slate-600">${rows.length} soal cocok dari ${new Set(rows.map(r=>r.s.id)).size} paket.</div>`+(rows.length?bkBar('all')+[...by].map(([sid,rs])=>`<div class="card space-y-2"><div class="flex items-center gap-2"><b class="mr-auto">${bkTitle(rs[0].s)}</b><button class="btn b2 !py-1" onclick="bkOpen('${sid}')">Buka paket</button></div>${rs.map(bkRow).join('')}</div>`).join(''):'');
    $('#bk-more').classList.toggle('hidden',rows.length<=BK.lim)}
  rm($('#bk-list'))}
function bkExp(id){BK.exp.has(id)?BK.exp.delete(id):BK.exp.add(id);bkList()}
function bkOpen(id){const s=bkFind(id);if(!s)return;S.q=JSON.parse(JSON.stringify(s.q));S.meta=s.meta;S.jobs=[];S.setId=id;view('buat');ed();pv()}
function bkKerja(id){const s=bkFind(id);if(s)startK(JSON.parse(JSON.stringify(s.q)),s.meta)}
async function bkDelSet(id){const s=bkFind(id);if(s&&confirm(`Hapus paket "${(s.meta&&s.meta.judul)||''}" (${s.q.length} soal)? Tindakan ini tidak bisa dibatalkan.`)){await BK.del(id);BK.sel.clear();BK.exp.delete(id);bankRender()}}
async function bkTagSet(id){const s=bkFind(id),t=s&&(prompt('Label untuk semua soal dalam paket ini:')||'').trim();if(!t)return;s.q.forEach(q=>{q.tags=[...new Set([...(q.tags||[]),t])]});await BK.put(s);bankRender()}
async function bkVerSet(id){const s=bkFind(id);if(!s||!s.q.length)return;if(!confirm(`Tandai semua ${s.q.length} soal sebagai terverifikasi? Lakukan ini hanya jika Anda sudah memeriksa kunci jawabannya.`))return;s.q.forEach(q=>{q.verif=true});await BK.put(s);bankRender()}
function bkSel(id,c){c?BK.sel.add(id):BK.sel.delete(id);const sid=id.slice(0,id.lastIndexOf(':'));['all',sid].forEach(sc=>{const e=$('#bk-cnt-'+sc);if(e)e.textContent=bkCnt(sc)+' dipilih'})}
function bkSelScope(sc,c){const rows=sc==='all'?bkFiltered(bkRows(BK.grp)):bkRows(BK.grp).filter(r=>r.s.id===sc);rows.forEach(r=>c?BK.sel.add(r.id):BK.sel.delete(r.id));bkList()}
async function bkVer(id,c){const k=id.lastIndexOf(':'),s=bkFind(id.slice(0,k));if(!s)return;s.q[+id.slice(k+1)].verif=c;await BK.put(s);bkList();bankInfo()}
async function bkBulk(kind,sc){
  sc=sc||'all';const ids=[...BK.sel].filter(id=>sc==='all'||id.startsWith(sc+':'));if(!ids.length)return toast('Pilih soal terlebih dahulu.');
  const inp=$('#bk-tagin-'+sc),tag=((inp&&inp.value)||'').trim();
  if((kind==='ta'||kind==='tr')&&!tag)return toast('Tulis labelnya dulu.');
  if(kind==='del'&&!confirm(`Hapus ${ids.length} soal dari bank? Tindakan ini tidak bisa dibatalkan.`))return;
  const by={};ids.forEach(id=>{const k=id.lastIndexOf(':');(by[id.slice(0,k)]??=[]).push(+id.slice(k+1))});
  for(const sid in by){const s=bkFind(sid);if(!s)continue;const ix=by[sid].sort((a,b)=>b-a);
    if(kind==='del'){ix.forEach(i=>{const q=s.q[i];if(q&&q.stim){const nx=s.q.find((x,j)=>j>i&&x.gid&&x.gid===q.gid);if(nx)nx.stim=q.stim}s.q.splice(i,1)});s.q.length?await BK.put(s):(await BK.del(s.id),BK.exp.delete(s.id))}
    else{ix.forEach(i=>{const q=s.q[i];if(!q)return;if(kind==='v1')q.verif=true;else if(kind==='v0')q.verif=false;else if(kind==='ta')q.tags=[...new Set([...(q.tags||[]),tag])];else if(kind==='tr')q.tags=(q.tags||[]).filter(t=>t!==tag)});await BK.put(s)}}
  BK.sel.clear();await bankRender();toast('Selesai.')}
async function bankRender(){try{await BK.refresh()}catch(e){return toast('Bank Soal gagal dibuka: '+(e&&e.message||e))}
  await bankInfo();bkGroups();bkList()}
function hist(){bankRender()}
/* simpan, ekspor, impor */
async function bankSave(){
  if(!S.q.length)return toast('Belum ada soal.');
  const q=JSON.parse(JSON.stringify(S.q)),meta=JSON.parse(JSON.stringify(S.meta||{}));let id=null,date=new Date().toISOString(),upd=false;
  try{
    if(S.setId){await BK.refresh();const ex=bkFind(S.setId);if(ex&&confirm('Perbarui paket yang sedang dibuka? OK = perbarui paket itu, Batal = simpan sebagai paket baru.')){id=ex.id;date=ex.date;upd=true}}
    if(!id)id=uid();
    await BK.put({id,date,meta,q});S.setId=id;toast(upd?'Paket diperbarui di Bank Soal.':'Tersimpan di Bank Soal.');
    try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch{}
  }catch(e){toast('Gagal menyimpan: '+(e&&e.message||e))}}
async function bankExport(){await BK.refresh();dl('bank-soal-'+new Date().toISOString().slice(0,10)+'.json','application/json',JSON.stringify({app:'pembuat-soal',versi:2,tanggal:new Date().toISOString(),sets:BK.cache}));LS.s('bank_lastexp',new Date().toISOString());bankInfo()}
async function bankImport(file){
  let d;
  try{
    d=JSON.parse(await file.text());
  }catch(e){
    console.error('Gagal parse JSON impor:',e);
    return toast('File cadangan tidak valid (format JSON rusak).');
  }
  const arr=Array.isArray(d)?d:(d&&Array.isArray(d.sets)?d.sets:null);
  if(!arr)return toast('File cadangan tidak valid (struktur paket tidak ditemukan).');
  try{
    await BK.refresh();
    const have=new Set(BK.cache.map(x=>x.id));
    let add=0,skip=0,invalid=0;
    for(const h of arr){
      if(!h||!Array.isArray(h.q)){invalid++;continue}
      let id=String(h.id??uid());
      if(/^\d+$/.test(id))id='m'+id;
      if(have.has(id)){skip++;continue}
      await BK.put({id,date:h.date||(h.meta&&h.meta.date)||new Date().toISOString(),meta:h.meta||{},q:h.q});
      have.add(id);
      add++;
    }
    await bankRender();
    const notes=[];
    if(skip)notes.push(`${skip} dilewati (sudah ada)`);
    if(invalid)notes.push(`${invalid} paket dilewati (format soal tidak sesuai)`);
    toast(`${add} paket ditambahkan${notes.length?', '+notes.join(', '):''}.`);
  }catch(e){
    console.error('Gagal impor ke Bank Soal:',e);
    toast('Gagal mengimpor: '+(e&&e.message||e));
  }
}
/* pemasangan tombol */
document.addEventListener('DOMContentLoaded',()=>{
  const on=(sel,fn)=>{const el=$(sel);if(el)fn(el)};
  on('#save',el=>el.onclick=bankSave);
  on('#h-exp',el=>el.onclick=bankExport);
  on('#h-imp',el=>el.onchange=async e=>{if(e.target.files[0])await bankImport(e.target.files[0]);e.target.value=''});
  const f=()=>{BK.sel.clear();BK.lim=100;bkList()};
  on('#bk-q',el=>el.oninput=f);
  ['#bk-ver','#bk-tag',...FIL.map(k=>'#bk-'+k)].forEach(id=>on(id,el=>el.onchange=f));
  on('#bk-reset',el=>el.onclick=()=>{['#bk-q','#bk-ver','#bk-tag',...FIL.map(k=>'#bk-'+k)].forEach(i=>{const x=$(i);if(x)x.value=''});f()});
  on('#bk-more',el=>el.onclick=()=>{BK.lim+=100;bkList()});
});