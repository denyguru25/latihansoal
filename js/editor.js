// FILE: editor.js | Editor soal dan pratinjau rumus
/* ---------- Editor ---------- */
const rm=e=>{if(window.renderMathInElement)renderMathInElement(e,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false},{left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true}],throwOnError:false})};
const mp=i=>{const q=S.q[i],e=$('#mp'+i),x=$('#mx'+i);if(!e)return;e.innerHTML=[q.text,...(q.options||[]).map(o=>o.k+'. '+o.t)].map(esc).join('<br>')+extra(q);rm(e);if(x){x.innerHTML=q.explanation?'<b>Pembahasan:</b> '+esc(q.explanation):'';x.classList.toggle('hidden',!q.explanation);rm(x)}};
const plain=s=>s.replace(/\\text\{([^}]*)\}/g,'$1').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g,'($1)/($2)').replace(/\\sqrt\{([^}]*)\}/g,'√($1)').replace(/\\times/g,'×').replace(/\\div/g,'÷').replace(/\\cdot/g,'·').replace(/\\pi/g,'π').replace(/\\%/g,'%').replace(/\\(le|leq)\b/g,'≤').replace(/\\(ge|geq)\b/g,'≥').replace(/\^\{2\}|\^2(?!\d)/g,'²').replace(/\^\{3\}|\^3(?!\d)/g,'³').replace(/[{}]/g,'');
const cln0=s=>typeof s==='string'?s.replace(/\f/g,'\\f').replace(/\x08(?=[a-z])/g,'\\b').replace(/\t(?=[a-z])/g,'\\t').replace(/\r(?=[a-z])/g,'\\r').replace(/\$\s*(\d[\d.,]*)\s*(?:\\text\{\s*([^}$]*?)\s*\})?\s*\$/g,(m,n,u)=>u?n+' '+u:n).replace(/\$\s*\\text\{([^}$]*)\}\s*\$/g,'$1'):s;
const UN=/^(mm|cm|dm|m|dam|hm|km|ml|dl|cl|l|kl)$/;
const wrapTeX=s=>{
  if(!/\$/.test(s)&&/\\[a-zA-Z]/.test(s))s=s.replace(/\\text\{[^{}]*\}\^\{?\d+\}?|(?:\d+\s*)?\\frac\{[^{}]*\}\{[^{}]*\}|\\sqrt\{[^{}]*\}|\\(?:times|div|cdot|pi|leq|geq|neq|le|ge)(?![a-zA-Z])/g,m=>'$'+m+'$');
  return s.split('$').map((p,i)=>i%2?p:p.replace(/\b([A-Za-z]{1,3})\^\{?(\d+)\}?/g,(m,u,e)=>'$'+(UN.test(u)?'\\text{'+u+'}':u)+'^{'+e+'}$').replace(/\b(\d+)\^\{?(\d+)\}?/g,(m,b,e)=>'$'+b+'^{'+e+'}$')).join('$');
};
const cln=s=>typeof s==='string'?wrapTeX(cln0(s)):s;
const normOpts=o=>Array.isArray(o)?o.map((x,i)=>{const L=String.fromCharCode(65+i);
  if(x==null)return{k:L,t:''};
  if(typeof x!=='object'){const m=String(x).match(/^\s*([A-Ea-e])\s*[.):]\s*([\s\S]*)$/);return m?{k:m[1].toUpperCase(),t:m[2]}:{k:L,t:String(x)}}
  return{...x,k:String(x.k||x.key||x.huruf||x.letter||x.label||L).toUpperCase().slice(0,1),t:x.t??x.text??x.teks??x.opsi??x.value??x.isi??''}}):o;
const fix=q=>({...q,text:cln(q.text),explanation:cln(q.explanation),options:q.options&&normOpts(q.options).map(o=>({...o,t:cln(o.t)})),items:q.items&&q.items.map(it=>({...it,t:cln(it.t)}))});
const up=(i,k,v)=>{S.q[i].verif=false;S.q[i][k]=v;if(k==='text'||k==='explanation')mp(i);pv()};
const upo=(i,j,k,v)=>{S.q[i].verif=false;S.q[i].options[j][k]=v;mp(i);pv()};
const upp=(i,j,k,v)=>{S.q[i].verif=false;S.q[i].pairs[j][k]=v;pv()};
const upa=(i,v)=>{S.q[i].verif=false;S.q[i].answer=S.q[i].type==='pgk'?v.split(/[,\s]+/).filter(Boolean).map(x=>x.toUpperCase()):v.trim().toUpperCase();pv()};
const del=i=>{const q=S.q[i],nx=S.q[i+1];if(q.stim&&nx&&nx.gid===q.gid)nx.stim=q.stim;S.q.splice(i,1);ed();pv()};
function ed(){
  $('#result').classList.toggle('hidden',!S.q.length);
  $('#editor').innerHTML=S.q.map((q,i)=>{
    const opts=(q.options||[]).map((o,j)=>`<div class="flex gap-2"><span class="w-5 pt-2 text-sm font-medium">${esc(o.k)}</span><input class="in" value="${esc(o.t)}" oninput="upo(${i},${j},'t',this.value)">${q.type==='tkp'?`<input type="number" min="1" max="5" title="Skor" class="in w-16" value="${esc(o.score)}" oninput="upo(${i},${j},'score',+this.value)">`:''}</div>`).join('');
    const prs=(q.pairs||[]).map((p,j)=>`<div class="flex gap-2"><input class="in" value="${esc(p.l)}" oninput="upp(${i},${j},'l',this.value)"><input class="in" value="${esc(p.r)}" oninput="upp(${i},${j},'r',this.value)"></div>`).join('');
    const ans=q.type==='tkp'?'':['pg','pgk'].includes(q.type)?`<input class="in" placeholder="Kunci, contoh: B atau A,C" value="${esc([].concat(q.answer||[]).join(','))}" oninput="upa(${i},this.value)">`:(['jodoh','kat'].includes(q.type)||(q.blanks&&q.blanks.length>1))?'':`<textarea rows="2" class="in" placeholder="Kunci jawaban" oninput="up(${i},'answer',this.value)">${esc(q.answer)}</textarea>`;
    return stimEd(i,q)+`<div class="card space-y-2"><div class="flex items-center gap-2"><b class="mr-auto text-sm">${i+1}. ${TN[q.type]}${q.sub?' ('+SN[q.sub]+')':''}${q.level?' | '+esc(q.level):''}${q.aspek?' | '+esc(q.aspek):''}</b><label class="text-xs"><input type="checkbox" ${q.verif?'checked':''} onchange="S.q[${i}].verif=this.checked"> Terverifikasi</label><button class="btn b2 !py-1" onclick="regen(${i})">Buat ulang</button><button class="btn b2 !py-1" onclick="del(${i})">Hapus</button></div><textarea rows="3" class="in" oninput="up(${i},'text',this.value)">${esc(q.text)}</textarea><div id="mp${i}" class="rounded-lg bg-slate-50 p-2 text-sm"></div>${opts}${prs}${tkaEd(i,q)}${ans}<textarea rows="2" class="in" placeholder="Pembahasan" oninput="up(${i},'explanation',this.value)">${esc(q.explanation)}</textarea><div id="mx${i}" class="rounded-lg bg-slate-50 p-2 text-sm"></div></div>`}).join('');S.q.forEach((_,i)=>mp(i));
}
