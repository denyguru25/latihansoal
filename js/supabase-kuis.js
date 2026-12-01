// FILE: supabase-kuis.js | Kuis Online & Rekap Hasil Siswa via Supabase
const SB_URL = 'https://siqwhadhuylentwefmwk.supabase.co';
const SB_KEY = 'sb_publishable_Xf3t3Gv9mfcEH6WnUzKJZw_Crfrnzhk';

const KuisSB = {
  room: null, // menyimpan data room kuis aktif saat siswa mengerjakan
  async req(table, opts = {}) {
    const method = opts.method || 'GET';
    const qs = opts.query ? '?' + opts.query : '';
    const headers = {
      apikey: SB_KEY,
      Authorization: 'Bearer ' + SB_KEY,
      'Content-Type': 'application/json'
    };
    if (opts.prefer) headers['Prefer'] = opts.prefer;
    const res = await fetch(`${SB_URL}/rest/v1/${table}${qs}`, {
      method,
      headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    const text = await res.text();
    if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
    return text ? JSON.parse(text) : null;
  },
  makeCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  },
  async createRoom(judul, meta, soal) {
    if (!Array.isArray(soal) || !soal.length) {
      throw new Error('Tidak ada soal untuk dibuatkan kode room.');
    }
    const kode = this.makeCode();
    const payload = {
      kode,
      judul: (judul || meta?.judul || 'Kuis Online').trim(),
      meta: meta || {},
      soal
    };
    await this.req('kuis_room', {
      method: 'POST',
      prefer: 'return=representation',
      body: payload
    });
    return payload;
  },
  async getRoom(kode) {
    const clean = String(kode || '').trim().toUpperCase();
    if (!clean) throw new Error('Masukkan kode room terlebih dahulu.');
    const rows = await this.req('kuis_room', {
      query: `kode=eq.${encodeURIComponent(clean)}&select=*`
    });
    if (!rows || !rows.length) throw new Error(`Kode room "${clean}" tidak ditemukan.`);
    return rows[0];
  },
  async saveResult(entry) {
    return this.req('hasil_siswa', {
      method: 'POST',
      prefer: 'return=representation',
      body: entry
    });
  },
  async listResults(filterKode = '') {
    const clean = String(filterKode || '').trim().toUpperCase();
    const q = clean
      ? `kode_kuis=eq.${encodeURIComponent(clean)}&order=created_at.desc`
      : 'order=created_at.desc&limit=100';
    return this.req('hasil_siswa', { query: q });
  }
};

function renderKuisTab() {
  const box = $('#v-kuis');
  if (!box) return;
  const savedHist = LS.g('hist', []);
  const hasCurrent = Array.isArray(S?.q) && S.q.length > 0;

  const sourceOpts = [];
  if (hasCurrent) {
    sourceOpts.push(`<option value="current">Soal aktif di editor (${esc(S.meta?.judul || 'Tanpa judul')} - ${S.q.length} soal)</option>`);
  }
  savedHist.forEach((h, idx) => {
    sourceOpts.push(`<option value="hist:${idx}">Riwayat tersimpan: ${esc(h.meta?.judul || 'Tanpa judul')} (${(h.q || []).length} soal)</option>`);
  });

  box.innerHTML = `
    <div class="grid gap-4 md:grid-cols-2">
      <div class="card space-y-3">
        <h2 class="text-lg font-bold">Mode Siswa: Masuk Kuis Online</h2>
        <p class="text-sm text-slate-600">Masukkan kode room dari guru, isi nama dan kelas, lalu kerjakan soal langsung di layar.</p>
        <div><label class="lb">Kode Room</label><input id="sb-kode-in" class="in uppercase" placeholder="Contoh: A7K9M2" maxlength="10"></div>
        <div><label class="lb">Nama Siswa</label><input id="sb-nama" class="in" placeholder="Nama lengkap siswa"></div>
        <div><label class="lb">Kelas</label><input id="sb-kelas" class="in" placeholder="Contoh: 5A atau SDN 4"></div>
        <button id="sb-join" class="btn b1"><i data-lucide="play"></i>Mulai Kuis Online</button>
        <p id="sb-join-msg" class="text-sm text-red-700"></p>
      </div>

      <div class="card space-y-3">
        <h2 class="text-lg font-bold">Mode Guru: Buat Kode Room</h2>
        <p class="text-sm text-slate-600">Publikasikan paket soal ke Supabase agar siswa bisa mengerjakan lewat kode room.</p>
        ${sourceOpts.length
          ? `<div><label class="lb">Pilih Paket Soal</label><select id="sb-src" class="in">${sourceOpts.join('')}</select></div>`
          : `<p class="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Belum ada soal di editor maupun riwayat. Buat soal dulu di menu <b>Buat Soal</b>.</p>`
        }
        <div><label class="lb">Judul Kuis (opsional)</label><input id="sb-judul" class="in" placeholder="Kosongkan untuk memakai judul paket soal"></div>
        <button id="sb-create" class="btn b2" ${sourceOpts.length ? '' : 'disabled'}><i data-lucide="share-2"></i>Buat Kode Room</button>
        <div id="sb-room-out" class="hidden rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm space-y-1"></div>
      </div>
    </div>
  `;
  if (window.lucide) lucide.createIcons();

  const createBtn = $('#sb-create');
  if (createBtn) {
    createBtn.onclick = async () => {
      createBtn.disabled = true;
      createBtn.textContent = 'Membuat room...';
      try {
        const val = $('#sb-src').value;
        let paketQ = [], paketMeta = {};
        if (val === 'current') {
          paketQ = S.q;
          paketMeta = S.meta || {};
        } else if (val.startsWith('hist:')) {
          const item = savedHist[+val.split(':')[1]];
          paketQ = item?.q || [];
          paketMeta = item?.meta || {};
        }
        const customTitle = ($('#sb-judul').value || '').trim();
        const finalMeta = { ...paketMeta, judul: customTitle || paketMeta.judul || 'Kuis Online' };
        const room = await KuisSB.createRoom(finalMeta.judul, finalMeta, paketQ);
        const out = $('#sb-room-out');
        out.classList.remove('hidden');
        out.innerHTML = `
          <div>Room berhasil dibuat!</div>
          <div class="text-xl font-bold tracking-wider text-board">${esc(room.kode)}</div>
          <div class="text-xs text-slate-600">Judul: ${esc(room.judul)} (${paketQ.length} soal)</div>
        `;
        if ($('#sb-kode-in')) $('#sb-kode-in').value = room.kode;
        toast(`Kode room ${room.kode} siap dibagikan.`);
      } catch (err) {
        toast('Gagal membuat room: ' + err.message);
      } finally {
        createBtn.disabled = false;
        createBtn.innerHTML = '<i data-lucide="share-2"></i>Buat Kode Room';
        if (window.lucide) lucide.createIcons();
      }
    };
  }

  const joinBtn = $('#sb-join');
  if (joinBtn) {
    joinBtn.onclick = async () => {
      const msg = $('#sb-join-msg');
      msg.textContent = '';
      const nama = ($('#sb-nama').value || '').trim();
      const kelas = ($('#sb-kelas').value || '').trim();
      const kode = ($('#sb-kode-in').value || '').trim().toUpperCase();
      if (!nama) { msg.textContent = 'Nama siswa wajib diisi.'; return; }
      joinBtn.disabled = true;
      joinBtn.textContent = 'Memuat soal...';
      try {
        const room = await KuisSB.getRoom(kode);
        KuisSB.room = {
          kode: room.kode,
          nama_siswa: nama,
          kelas,
          judul: room.judul
        };
        const meta = { ...(room.meta || {}), judul: room.judul || room.meta?.judul || 'Kuis Online' };
        startK(room.soal || [], meta);
      } catch (err) {
        msg.textContent = err.message;
      } finally {
        joinBtn.disabled = false;
        joinBtn.innerHTML = '<i data-lucide="play"></i>Mulai Kuis Online';
        if (window.lucide) lucide.createIcons();
      }
    };
  }
}

async function renderHasilSupabase(filterKode = '') {
  const wrap = $('#v-hasil');
  if (!wrap) return;
  let container = $('#sb-hasil-box');
  if (!container) {
    container = document.createElement('div');
    container.id = 'sb-hasil-box';
    container.className = 'card space-y-3';
    wrap.appendChild(container);
  }
  container.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-lg font-bold">Rekap Hasil Siswa (Supabase)</h2>
      <div class="flex gap-2">
        <input id="sb-filter-kode" class="in w-36 uppercase" placeholder="Filter kode" value="${esc(filterKode)}">
        <button id="sb-refresh-hasil" class="btn b2">Muat Ulang</button>
      </div>
    </div>
    <p class="text-sm text-slate-600">Memuat data hasil siswa...</p>
  `;
  $('#sb-refresh-hasil').onclick = () => renderHasilSupabase($('#sb-filter-kode').value);
  $('#sb-filter-kode').onkeydown = e => { if (e.key === 'Enter') renderHasilSupabase(e.target.value); };

  try {
    const rows = await KuisSB.listResults(filterKode);
    if (!rows || !rows.length) {
      container.innerHTML += '<p class="text-sm text-slate-600">Belum ada hasil siswa yang masuk di Supabase.</p>';
      return;
    }
    const listHtml = rows.map(r => `
      <div class="rounded-lg border border-slate-200 p-3 text-sm space-y-1">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div><b>${esc(r.nama_siswa)}</b> ${r.kelas ? `<span class="text-slate-500">(${esc(r.kelas)})</span>` : ''}</div>
          <span class="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-900">Kode: ${esc(r.kode_kuis)}</span>
        </div>
        <div class="font-medium text-board">${esc(r.skor || r.ringkasan || '-')}</div>
        ${r.ringkasan && r.skor ? `<div class="text-xs text-slate-600">${esc(r.ringkasan)}</div>` : ''}
        <div class="text-xs text-slate-400">${r.created_at ? new Date(r.created_at).toLocaleString('id-ID') : ''}</div>
      </div>
    `).join('');
    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-lg font-bold">Rekap Hasil Siswa (Supabase)</h2>
        <div class="flex gap-2">
          <input id="sb-filter-kode" class="in w-36 uppercase" placeholder="Filter kode" value="${esc(filterKode)}">
          <button id="sb-refresh-hasil" class="btn b2">Muat Ulang</button>
        </div>
      </div>
      <div class="space-y-2">${listHtml}</div>
    `;
    $('#sb-refresh-hasil').onclick = () => renderHasilSupabase($('#sb-filter-kode').value);
    $('#sb-filter-kode').onkeydown = e => { if (e.key === 'Enter') renderHasilSupabase(e.target.value); };
  } catch (err) {
    container.innerHTML += `<p class="text-sm text-red-700">Gagal memuat hasil: ${esc(err.message)}</p>`;
  }
}

// Kaitkan otomatis ke navigasi & penyelesaian kuis
(function hookSupabaseKuis() {
  const origView = window.view;
  if (typeof origView === 'function') {
    window.view = function(v) {
      origView(v);
      if (v === 'kuis') renderKuisTab();
      if (v === 'hasil') renderHasilSupabase();
    };
  }

  const origFin = window.fin;
  if (typeof origFin === 'function') {
    window.fin = async function() {
      const activeRoom = KuisSB.room;
      const snapshotAns = Array.isArray(K?.ans) ? [...K.ans] : [];
      const snapshotQ = Array.isArray(K?.q) ? [...K.q] : [];
      origFin();
      if (!activeRoom) return;
      KuisSB.room = null;

      try {
        const gList = snapshotQ.map((q, i) => grade(q, snapshotAns[i]));
        const totalP = gList.reduce((s, x) => s + (+x.p || 0), 0);
        const totalM = gList.reduce((s, x) => s + (+x.m || 0), 0);
        const nilai100 = totalM > 0 ? Math.round((totalP / totalM) * 10000) / 100 : 0;
        const skorStr = totalM > 0
          ? `Skor ${Math.round(totalP * 100) / 100}/${Math.round(totalM * 100) / 100} (Nilai ${nilai100})`
          : `Poin ${Math.round(totalP * 100) / 100}`;

        await KuisSB.saveResult({
          kode_kuis: activeRoom.kode,
          nama_siswa: activeRoom.nama_siswa,
          kelas: activeRoom.kelas || '',
          skor: skorStr,
          ringkasan: `${activeRoom.judul || 'Kuis Online'} | ${snapshotQ.length} soal`,
          jawaban: snapshotAns
        });
        toast('Hasil kuis berhasil dikirim ke Supabase.');
      } catch (err) {
        toast('Gagal mengirim hasil ke Supabase: ' + err.message);
      }
    };
  }
})();