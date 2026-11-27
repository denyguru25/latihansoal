// FILE: generate.js | Proses generate bertahap dan buat ulang satu soal
/* ---------- Generate ---------- */
const kpLine=j=>{const m=j.sub?5:(S.mode==='tka'||S.mode==='osn'?4:(+$('#nopt').value||4)),L='ABCDE'.slice(0,m),a=Array.from({length:j.n},(_,k)=>L[k%m]).sort(()=>Math.random()-.5);return'Posisi kunci jawaban tiap soal berurutan: '+a.map((l,k)=>(k+1)+'='+l).join('; ')+'. Susun opsi sehingga jawaban benar tepat di posisi itu.\n'};
function prog(t,i,n){$('#prog').textContent=t;$('#bar').classList.toggle('hidden',!n);$('#barf').style.width=n?(i/n*100)+'%':'0'}
async function run(fresh){
  if(S.busy)return;
  if(fresh||!S.jobs.length){S.jobs=plan();S.meta=readMeta();if(!S.jobs.length)return toast('Isi jumlah soal terlebih dahulu.');S.q=[];S.setId=null}
  S.busy=true;$('#go').disabled=true;$('#resume').classList.add('hidden');$('#err').classList.add('hidden');
  const J=S.jobs;let failed=false;
  for(let i=0;i<J.length;i++){
    if(J[i].res)continue;
    const t0=Date.now(),lbl=`Batch ${i+1} dari ${J.length}`;const tk=setInterval(()=>{const s=Math.round((Date.now()-t0)/1000);prog(`${lbl}: menunggu jawaban AI... ${s} detik${s>30?' (masih diproses, mohon tunggu hingga 90 detik)':''}`,i,J.length)},1000);prog(`${lbl}: mengirim permintaan...`,i,J.length);
    try{
      if(J[i].sub==='figural'||J[i].figural){
        J[i].res=Figural.generateBatch(J[i].n,J[i].asp);
        S.q=J.flatMap(x=>x.res||[]);ed();pv();
      }else if(J[i].grp){J[i].res=await genGrp(J[i]);S.q=J.flatMap(x=>x.res||[]);ed();pv()}else{
      const avoid=J.flatMap(x=>x.res||[]).slice(-40).map(q=>String(q.text).slice(0,50));
      const r=await ai(`Anda penyusun soal profesional. Buat ${J[i].n} soal ${TD[J[i].type]}.\n${J[i].ctx}\n${J[i].lv?'Tingkat kesulitan tiap soal berurutan: '+J[i].lv.map((l,k)=>(k+1)+'='+l).join('; ')+'. Tulis tingkatnya pada field level.\n':''}${J[i].asp?'Aspek tiap soal berurutan: '+J[i].asp.map((l,k)=>(k+1)+'='+l).join('; ')+'. Isi field aspek dengan nama aspek persis seperti itu.\n':''}${J[i].type==='pg'?kpLine(J[i]):''}${avoid.length?'Hindari kemiripan dengan soal berikut: '+avoid.join(' | ')+'\n':''}${SCHEMA}`);
      const a=(Array.isArray(r)?r:r.questions||[]).filter(q=>q&&q.text);
      if(!a.length)throw Error('AI mengembalikan data kosong.');
      const rs=a.map((q,k)=>({...fix(normIsian(normKat(q,J[i].type),J[i].type)),aspek:J[i].asp?.[k]||q.aspek,level:J[i].lv?.[k]||q.level,type:J[i].type,sub:J[i].sub,_c:J[i].ctx}));
      if(J[i].type==='kat'&&rs.some(q=>(q.items||[]).length<2||q.items.some(it=>!(it.a>=0&&it.a<LB(q).length))))throw Error('AI tidak menghasilkan pernyataan atau kunci yang valid untuk soal kategori. Tekan Lanjutkan untuk mencoba lagi.');
      if(['pg','pgk','tkp'].includes(J[i].type)&&rs.some(q=>!Array.isArray(q.options)||q.options.length<2||q.options.some(o=>!String(o.t||'').trim())))throw Error('AI mengembalikan opsi jawaban yang kosong atau tidak lengkap. Tekan Lanjutkan untuk mencoba lagi.');
      if(['isian','uraian'].includes(J[i].type)&&rs.some(q=>!String(Array.isArray(q.answer)?q.answer.join(''):(q.answer??'')).trim()))throw Error('AI tidak menyertakan kunci jawaban. Tekan Lanjutkan untuk mencoba lagi.');
      if(J[i].type==='isian'&&rs.some(q=>q.blanks&&q.blanks.some(x=>!String(x).trim())))throw Error('AI tidak menyertakan semua kunci isian. Tekan Lanjutkan untuk mencoba lagi.');
      J[i].res=rs;
      S.q=J.flatMap(x=>x.res||[]);ed();pv();}
    }catch(e){failed=true;$('#err').textContent=`${lbl} gagal: ${e.message}`;$('#err').classList.remove('hidden');break}finally{clearInterval(tk)}
    if(i<J.length-1)await new Promise(r=>setTimeout(r,3000));
  }
  S.busy=false;$('#go').disabled=false;
  if(failed){$('#resume').classList.remove('hidden');prog(`Berhenti di batch ${J.findIndex(x=>!x.res)+1} dari ${J.length}. ${S.q.length} soal sudah tersimpan sementara.`,0,0)}
  else{S.jobs=[];prog(`Selesai: ${S.q.length} soal.`,1,1);toast('Soal selesai dibuat.')}
}
async function regen(i){
  const q=S.q[i];if(q.gid)return regenBI(i);
  if(q.isFigural){S.q[i]=Figural.generateBatch(1,[q.aspek],[q.level])[0];ed();pv();toast('Soal diganti.');return}
  toast('Membuat ulang soal...');
  try{const r=await ai(`Buat 1 soal ${TD[q.type]}.\n${q._c||''}\nBerbeda dari soal ini: ${String(q.text).slice(0,80)}\n${SCHEMA}`);const n=(Array.isArray(r)?r:r.questions)[0];S.q[i]={...fix(normIsian(normKat(n,q.type),q.type)),type:q.type,sub:q.sub,_c:q._c};ed();pv();toast('Soal diganti.')}catch(e){toast(e.message)}
}