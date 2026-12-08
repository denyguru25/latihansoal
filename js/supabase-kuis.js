// FILE: supabase-kuis.js | Gerbang Guru/Siswa, Durasi Guru, Persistensi Room & Supabase
const SB_URL = 'https://siqwhadhuylentwefmwk.supabase.co';
const SB_KEY = 'sb_publishable_Xf3t3Gv9mfcEH6WnUzKJZw_Crfrnzhk';
const GURU_SANDI = 'GuruPrima26';

const LS_MODE_KEY = 'ps_akses_mode';
const LS_LAST_ROOM_KEY = 'ps_last_guru_room';

const KuisSB = {
  room: null, // data room aktif untuk sesi siswa yang sedang mengerjakan

  async req(table, opts = {}) {
    const method = opts.method || 'GET';
    const qs = opts.query ? '?' + opts.query : '';
    const headers = {
      apikey: SB_KEY,
      Authorization: 'Bearer ' + SB_KEY,
      'Content-Type': 'application/json'
    };
    if (opts.prefer) headers['Prefer'] = opts.prefer;

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);

    try {
      const res = await fetch(`${SB_URL}/rest/v1/${table}${qs}`, {
        method,
        headers,
        body: opts.body ? JSON.stringify(opts.body) : undefined,
        signal: ctrl.signal
      });
      const text = await res.text();
      if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
      return text ? JSON.parse(text) : null;
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new Error('Koneksi ke server kuis terlalu lama (timeout 10 detik).');
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  },

  makeCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  },

  getLastGuruRoom() {
    try {
      const raw = localStorage.getItem(LS_LAST_ROOM_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  setLastGuruRoom(roomObj) {
    try {
      if (roomObj) localStorage.setItem(LS_LAST_ROOM_KEY, JSON.stringify(roomObj));
      else localStorage.removeItem(LS_LAST_ROOM_KEY);
    } catch {}
  },

  async createRoom(judul, meta, soal, durasiMenit) {
    if (!Array.isArray(soal) || !soal.length) {
      throw new Error('Tidak ada soal untuk dibuatkan kode room.');
    }
    const dur = Math.max(1, parseInt(durasiMenit, 10) || 30);
    const kode = this.makeCode();
    const cleanJudul = (judul || meta?.judul || 'Kuis Online').trim();
    const mergedMeta = { ...(meta || {}), judul: cleanJudul, durasi: dur };

    const payload = {
      kode,
      judul: cleanJudul,
      meta: mergedMeta,
      soal
    };

    try {
      await this.req('kuis_room', {
        method: 'POST',
        prefer: 'return=representation',
        body: payload
      });
    } catch (err) {
      if (/meta/i.test(err.message)) {
        await this.req('kuis_room', {
          method: 'POST',
          prefer: 'return=representation',
          body: { kode, judul: cleanJudul, soal }
        });
      } else {
        throw err;
      }
    }

    const saved = { ...payload, durasi: dur, created_at: new Date().toISOString() };
    this.setLastGuruRoom(saved);
    return saved;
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

function getAksesMode() {
  try {
    return sessionStorage.getItem(LS_MODE_KEY) || '';
  } catch {
    return '';
  }
}

function setAksesMode(mode) {
  try {
    if (mode) sessionStorage.setItem(LS_MODE_KEY, mode);
    else sessionStorage.removeItem(LS_MODE_KEY);
  } catch {}
}

function ensureGerbangModal() {
  let modal = document.getElementById('sb-gerbang-modal');
  if (modal) return modal;

  modal = document.createElement('div');
  modal.id = 'sb-gerbang-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4';
  modal.innerHTML = `
    <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-5">
      <div class="text-center space-y-1">
        <h2 class="text-xl font-bold text-slate-800">Pembuat Soal AI</h2>
        <p class="text-sm text-slate-600">Silakan pilih mode akses untuk melanjutkan.</p>
      </div>

      <div id="sb-pilihan-awal" class="grid gap-3 sm:grid-cols-2">
        <button id="sb-pilih-guru" type="button" class="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-emerald-700 bg-emerald-50 p-5 text-center hover:bg-emerald-100 transition">
          <span class="text-base font-bold text-emerald-900">Mode Guru</span>
          <span class="text-xs text-emerald-800">Buat soal, atur durasi room &amp; lihat hasil siswa</span>
        </button>

        <button id="sb-pilih-siswa" type="button" class="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-slate-50 p-5 text-center hover:bg-slate-100 transition">
          <span class="text-base font-bold text-slate-800">Mode Siswa</span>
          <span class="text-xs text-slate-600">Masuk kuis online memakai kode room</span>
        </button>
      </div>

      <div id="sb-form-sandi" class="hidden space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div class="flex items-center justify-between">
          <label for="sb-sandi-in" class="text-sm font-bold text-slate-800">Masukkan Kata Sandi Guru</label>
          <button id="sb-kembali-pilihan" type="button" class="text-xs font-medium text-slate-600 underline">Kembali</button>
        </div>
        <div class="flex gap-2">
          <input id="sb-sandi-in" type="password" class="in flex-1" placeholder="Ketik kata sandi...">
          <button id="sb-toggle-sandi" type="button" class="btn b2">Lihat</button>
        </div>
        <p id="sb-sandi-err" class="min-h-5 text-xs font-medium text-red-700"></p>
        <button id="sb-masuk-guru" type="button" class="btn b1 w-full">Masuk Mode Guru</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const pilihanBox = document.getElementById('sb-pilihan-awal');
  const sandiBox = document.getElementById('sb-form-sandi');
  const sandiIn = document.getElementById('sb-sandi-in');
  const sandiErr = document.getElementById('sb-sandi-err');

  document.getElementById('sb-pilih-guru').onclick = () => {
    pilihanBox.classList.add('hidden');
    sandiBox.classList.remove('hidden');
    sandiErr.textContent = '';
    sandiIn.value = '';
    setTimeout(() => sandiIn.focus(), 50);
  };

  document.getElementById('sb-kembali-pilihan').onclick = () => {
    sandiBox.classList.add('hidden');
    pilihanBox.classList.remove('hidden');
    sandiErr.textContent = '';
  };

  document.getElementById('sb-toggle-sandi').onclick = () => {
    const isPass = sandiIn.type === 'password';
    sandiIn.type = isPass ? 'text' : 'password';
    document.getElementById('sb-toggle-sandi').textContent = isPass ? 'Sembunyi' : 'Lihat';
  };

  const submitSandi = () => {
    const val = (sandiIn.value || '').trim();
    if (val === GURU_SANDI) {
      setAksesMode('guru');
      modal.classList.add('hidden');
      applyAksesLayout();
      if (typeof view === 'function') view('buat');
    } else {
      sandiErr.textContent = 'Kata sandi salah. Silakan coba lagi.';
      sandiIn.focus();
    }
  };

  document.getElementById('sb-masuk-guru').onclick = submitSandi;
  sandiIn.onkeydown = e => { if (e.key === 'Enter') submitSandi(); };

  document.getElementById('sb-pilih-siswa').onclick = () => {
    setAksesMode('siswa');
    modal.classList.add('hidden');
    applyAksesLayout();
    if (typeof view === 'function') view('kuis');
    renderKuisTab();
  };

  return modal;
}

function bukaGerbangMode() {
  const modal = ensureGerbangModal();
  document.getElementById('sb-form-sandi')?.classList.add('hidden');
  document.getElementById('sb-pilihan-awal')?.classList.remove('hidden');
  const err = document.getElementById('sb-sandi-err');
  if (err) err.textContent = '';
  modal.classList.remove('hidden');
}

function applyAksesLayout() {
  const mode = getAksesMode();
  const aside = document.querySelector('aside');
  const isSiswa = mode === 'siswa';

  if (aside) {
    aside.classList.toggle('hidden', isSiswa);
  }

  let switchBtn = document.getElementById('sb-ganti-mode-btn');
  if (aside && !switchBtn) {
    switchBtn = document.createElement('button');
    switchBtn.id = 'sb-ganti-mode-btn';
    switchBtn.type = 'button';
    switchBtn.className = 'mt-auto rounded-lg border border-emerald-200/30 px-3 py-2 text-xs text-emerald-100 hover:bg-white/10 text-left';
    switchBtn.textContent = 'Ganti Mode / Kunci Guru';
    switchBtn.onclick = () => {
      setAksesMode('');
      bukaGerbangMode();
    };
    aside.appendChild(switchBtn);
  }

  if (isSiswa) {
    const secKerja = document.querySelector('#v-kerja');
    const isKerjaActive = secKerja && !secKerja.classList.contains('hidden');
    if (!isKerjaActive) {
      const sec = document.querySelector('#v-kuis');
      if (sec && sec.classList.contains('hidden')) {
        document.querySelectorAll('main>section').forEach(s => s.classList.toggle('hidden', s.id !== 'v-kuis'));
      }
    }
  }
}

function renderGuruRoomCard(lastRoom, sourceOpts) {
  if (lastRoom && lastRoom.kode) {
    const dur = lastRoom.durasi || lastRoom.meta?.durasi || 30;
    const jml = Array.isArray(lastRoom.soal) ? lastRoom.soal.length : '-';
    return `
      <div class="card space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-lg font-bold">Mode Guru: Room Aktif</h2>
          <span class="rounded bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900">AKTIF</span>
        </div>
        <p class="text-sm text-slate-600">Kode room tetap tersimpan meski Bapak berpindah ke menu Hasil Siswa atau menu lainnya.</p>
        <div class="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-1">
          <div class="text-xs text-slate-600">Kode Room untuk Siswa:</div>
          <div class="flex items-center justify-between gap-2">
            <span id="sb-kode-aktif-teks" class="text-2xl font-bold tracking-widest text-board">${esc(lastRoom.kode)}</span>
            <button id="sb-salin-kode" type="button" class="btn b2 text-xs">Salin Kode</button>
          </div>
          <div class="text-sm font-medium text-slate-800 pt-1">${esc(lastRoom.judul || 'Kuis Online')}</div>
          <div class="text-xs text-slate-600">${jml} soal &bull; Durasi terkunci: <b>${esc(dur)} menit</b></div>
        </div>
        <button id="sb-reset-room" type="button" class="btn b2 w-full">Buat Room Baru</button>
      </div>
    `;
  }

  return `
    <div class="card space-y-3">
      <h2 class="text-lg font-bold">Mode Guru: Buat Kode Room</h2>
      <p class="text-sm text-slate-600">Atur durasi manual dan publikasikan paket soal ke Supabase agar siswa bisa masuk lewat kode room.</p>
      ${sourceOpts.length
        ? `<div><label class="lb">Pilih Paket Soal</label><select id="sb-src" class="in">${sourceOpts.join('')}</select></div>`
        : `<p class="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Belum ada soal di editor maupun Bank Soal. Buat soal dulu di menu <b>Buat Soal</b>.</p>`
      }
      <div><label class="lb">Judul Kuis (opsional)</label><input id="sb-judul" class="in" placeholder="Kosongkan untuk memakai judul paket soal"></div>
      <div>
        <label class="lb" for="sb-durasi-guru">Durasi Pengerjaan (menit - ketik manual)</label>
        <input id="sb-durasi-guru" type="number" min="1" step="1" class="in" placeholder="Contoh: 30" value="30">
      </div>
      <button id="sb-create" type="button" class="btn b1" ${sourceOpts.length ? '' : 'disabled'}><i data-lucide="share-2"></i>Buat Kode Room</button>
    </div>
  `;
}

async function renderKuisTab() {
  const box = $('#v-kuis');
  if (!box) return;

  const isSiswa = getAksesMode() === 'siswa';
  if (!isSiswa && typeof BK !== 'undefined' && typeof BK.refresh === 'function') {
    try { await BK.refresh(); } catch {}
  }

  const bankSets = (!isSiswa && typeof BK !== 'undefined' && Array.isArray(BK.cache)) ? BK.cache : [];
  const savedHist = LS.g('hist', []);
  const hasCurrent = Array.isArray(S?.q) && S.q.length > 0;
  const lastRoom = isSiswa ? null : KuisSB.getLastGuruRoom();

  const sourceOpts = [];
  if (hasCurrent) {
    sourceOpts.push(`<option value="current">Soal aktif di editor (${esc(S.meta?.judul || 'Tanpa judul')} - ${S.q.length} soal)</option>`);
  }
  bankSets.forEach((b, idx) => {
    const grp = typeof bkGrupOf === 'function' ? bkGrupOf(b) : '';
    sourceOpts.push(`<option value="bank:${idx}">Bank Soal${grp ? ` [${esc(grp)}]` : ''}: ${esc(b.meta?.judul || 'Tanpa judul')} (${(b.q || []).length} soal)</option>`);
  });
  savedHist.forEach((h, idx) => {
    sourceOpts.push(`<option value="hist:${idx}">Riwayat tersimpan: ${esc(h.meta?.judul || 'Tanpa judul')} (${(h.q || []).length} soal)</option>`);
  });

  const siswaCard = `
    <div class="card space-y-3 ${isSiswa ? 'max-w-xl mx-auto w-full' : ''}">
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-lg font-bold">Mode Siswa: Masuk Kuis Online</h2>
        ${isSiswa ? `<button id="sb-siswa-ganti" type="button" class="text-xs text-slate-500 underline">Menu Awal</button>` : ''}
      </div>
      <p class="text-sm text-slate-600">Masukkan kode room dari guru, isi nama dan kelas, lalu mulai mengerjakan. Durasi sudah diatur oleh guru.</p>
      <div><label class="lb">Kode Room</label><input id="sb-kode-in" class="in uppercase" placeholder="Contoh: A7K9M2" maxlength="10"></div>
      <div><label class="lb">Nama Siswa</label><input id="sb-nama" class="in" placeholder="Nama lengkap siswa"></div>
      <div><label class="lb">Kelas</label><input id="sb-kelas" class="in" placeholder="Contoh: 5A atau SDN 4"></div>
      <button id="sb-join" type="button" class="btn b1"><i data-lucide="play"></i>Mulai Kuis Online</button>
      <p id="sb-join-msg" class="text-sm text-red-700"></p>
    </div>
  `;

  if (isSiswa) {
    box.innerHTML = siswaCard;
  } else {
    box.innerHTML = `
      <div class="grid gap-4 md:grid-cols-2">
        ${siswaCard}
        ${renderGuruRoomCard(lastRoom, sourceOpts)}
      </div>
    `;
  }

  if (window.lucide) lucide.createIcons();

  const siswaGantiBtn = document.getElementById('sb-siswa-ganti');
  if (siswaGantiBtn) {
    siswaGantiBtn.onclick = () => {
      setAksesMode('');
      bukaGerbangMode();
    };
  }

  const salinBtn = document.getElementById('sb-salin-kode');
  if (salinBtn && lastRoom?.kode) {
    salinBtn.onclick = () => {
      navigator.clipboard?.writeText(lastRoom.kode).catch(() => {});
      toast(`Kode ${lastRoom.kode} disalin.`);
    };
  }

  const resetBtn = document.getElementById('sb-reset-room');
  if (resetBtn) {
    resetBtn.onclick = () => {
      KuisSB.setLastGuruRoom(null);
      renderKuisTab();
    };
  }

  const createBtn = document.getElementById('sb-create');
  if (createBtn) {
    createBtn.onclick = async () => {
      const durVal = parseInt(document.getElementById('sb-durasi-guru')?.value, 10);
      if (!durVal || durVal < 1) {
        toast('Isi durasi pengerjaan (minimal 1 menit) secara manual.');
        document.getElementById('sb-durasi-guru')?.focus();
        return;
      }

      createBtn.disabled = true;
      createBtn.textContent = 'Membuat room...';
      try {
        const val = document.getElementById('sb-src').value;
        let paketQ = [], paketMeta = {};
        if (val === 'current') {
          paketQ = S.q;
          paketMeta = S.meta || {};
        } else if (val.startsWith('bank:')) {
          const item = bankSets[+val.split(':')[1]];
          paketQ = item?.q || [];
          paketMeta = item?.meta || {};
        } else if (val.startsWith('hist:')) {
          const item = savedHist[+val.split(':')[1]];
          paketQ = item?.q || [];
          paketMeta = item?.meta || {};
        }
        const customTitle = (document.getElementById('sb-judul').value || '').trim();
        const finalMeta = { ...paketMeta, judul: customTitle || paketMeta.judul || 'Kuis Online', durasi: durVal };
        const room = await KuisSB.createRoom(finalMeta.judul, finalMeta, paketQ, durVal);
        toast(`Kode room ${room.kode} (${durVal} menit) berhasil dibuat.`);
        await renderKuisTab();
      } catch (err) {
        toast('Gagal membuat room: ' + err.message);
        createBtn.disabled = false;
        createBtn.innerHTML = '<i data-lucide="share-2"></i>Buat Kode Room';
        if (window.lucide) lucide.createIcons();
      }
    };
  }

  const joinBtn = document.getElementById('sb-join');
  if (joinBtn) {
    joinBtn.onclick = async () => {
      const msg = document.getElementById('sb-join-msg');
      if (msg) msg.textContent = '';
      const nama = (document.getElementById('sb-nama')?.value || '').trim();
      const kelas = (document.getElementById('sb-kelas')?.value || '').trim();
      const kode = (document.getElementById('sb-kode-in')?.value || '').trim().toUpperCase();
      if (!nama) { if (msg) msg.textContent = 'Nama siswa wajib diisi.'; return; }
      if (!kode) { if (msg) msg.textContent = 'Kode room wajib diisi.'; return; }

      joinBtn.disabled = true;
      joinBtn.textContent = 'Memuat soal...';
      try {
        const room = await KuisSB.getRoom(kode);
        const durMenit = Math.max(1, parseInt(room.durasi ?? room.meta?.durasi, 10) || 30);
        const judulRoom = room.judul || room.meta?.judul || 'Kuis Online';

        let soalList = room.soal || [];
        if (typeof soalList === 'string') {
          try { soalList = JSON.parse(soalList); } catch { soalList = []; }
        }
        if (!Array.isArray(soalList) || !soalList.length) {
          throw new Error('Paket soal di room ini kosong.');
        }

        KuisSB.room = {
          kode: room.kode,
          nama_siswa: nama,
          kelas,
          judul: judulRoom,
          durasi: durMenit
        };

        if (typeof K === 'object' && K !== null) {
          Object.assign(K, {
            q: soalList,
            meta: { ...(room.meta || {}), judul: judulRoom, durasi: durMenit },
            ans: soalList.map(() => null),
            i: 0,
            left: durMenit * 60
          });
          clearInterval(K.t);
          K.t = setInterval(() => {
            K.left--;
            const e = $('#k-t');
            if (e) e.textContent = fmt(K.left);
            if (K.left <= 0 && typeof fin === 'function') fin();
          }, 1000);
        }

        if (typeof view === 'function') view('kerja');
        if (typeof warn === 'function') addEventListener('beforeunload', warn);
        if (typeof kview === 'function') kview();
      } catch (err) {
        if (msg) msg.textContent = err.message || 'Gagal memuat soal.';
      } finally {
        joinBtn.disabled = false;
        joinBtn.innerHTML = '<i data-lucide="play"></i>Mulai Kuis Online';
        if (window.lucide) lucide.createIcons();
      }
    };
  }
}

async function renderHasilSupabase(filterKode = '') {
  if (getAksesMode() === 'siswa') {
    if (typeof view === 'function') view('kuis');
    return;
  }

  const wrap = $('#v-hasil');
  if (!wrap) return;
  let container = document.getElementById('sb-hasil-box');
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
        <button id="sb-refresh-hasil" type="button" class="btn b2">Muat Ulang</button>
      </div>
    </div>
    <p class="text-sm text-slate-600">Memuat data hasil siswa...</p>
  `;
  document.getElementById('sb-refresh-hasil').onclick = () => renderHasilSupabase(document.getElementById('sb-filter-kode').value);
  document.getElementById('sb-filter-kode').onkeydown = e => { if (e.key === 'Enter') renderHasilSupabase(e.target.value); };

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
          <button id="sb-refresh-hasil" type="button" class="btn b2">Muat Ulang</button>
        </div>
      </div>
      <div class="space-y-2">${listHtml}</div>
    `;
    document.getElementById('sb-refresh-hasil').onclick = () => renderHasilSupabase(document.getElementById('sb-filter-kode').value);
    document.getElementById('sb-filter-kode').onkeydown = e => { if (e.key === 'Enter') renderHasilSupabase(e.target.value); };
  } catch (err) {
    container.innerHTML += `<p class="text-sm text-red-700">Gagal memuat hasil: ${esc(err.message)}</p>`;
  }
}

// Kaitkan ke navigasi, Bank Soal, mode akses & penyimpanan hasil kuis
(function hookSupabaseKuis() {
  const origView = window.view;
  if (typeof origView === 'function') {
    window.view = function(v) {
      if (getAksesMode() === 'siswa' && v !== 'kuis' && v !== 'kerja') {
        v = 'kuis';
      }
      origView(v);
      applyAksesLayout();
      if (v === 'kerja') {
        const secKerja = document.querySelector('#v-kerja');
        if (secKerja) secKerja.classList.remove('hidden');
      }
      if (v === 'riwayat' && typeof bankRender === 'function') bankRender();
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

  document.addEventListener('DOMContentLoaded', () => {
    const saveBtn = document.querySelector('#save');
    if (saveBtn && typeof bankSave === 'function') {
      saveBtn.onclick = async () => {
        await bankSave();
        const secBank = document.querySelector('#v-riwayat');
        if (secBank && !secBank.classList.contains('hidden') && typeof bankRender === 'function') {
          await bankRender();
        }
      };
    }

    const mode = getAksesMode();
    if (!mode) {
      bukaGerbangMode();
    } else {
      applyAksesLayout();
      if (mode === 'siswa' && typeof view === 'function') {
        view('kuis');
      }
    }
  });
})();
```[cite: 3, 9, 11]

---

### 2. Kode Lengkap `kerja.js`

```javascript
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
  const q=K.q[K.i],a=K.ans[K.i],L=(q.pairs||[]).length,ls=[...Array(L)].map((_,x)=>String.fromCharCode(65+x));let b='';
  if(q.isFigural&&Array.isArray(q.optSvgs)&&typeof Figural!=='undefined'){
    b=`<div class="grid grid-cols-2 sm:grid-cols-5 gap-2">${q.options.map((o,idx)=>`<label class="flex flex-col items-center cursor-pointer gap-1 rounded-lg border p-2 ${a===o.k?'border-board bg-emerald-50':''}"><input type="radio" name="o" ${a===o.k?'checked':''} onchange="ka('${o.k}')"><div>${q.optSvgs[idx]||''}</div><span class="font-bold text-xs">${o.k}</span></label>`).join('')}</div>`;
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
  $('#v-kerja').innerHTML=`<div class="card flex items-center justify-between"><b>${esc(K.meta.judul)}</b><span>Sisa waktu <b id="k-t" class="text-lg">${fmt(K.left)}</b></span></div>${stimHtml}<div class="card"><div class="mb-1 text-xs text-slate-500">Soal ${K.i+1} dari ${K.q.length}${q.sub&&typeof SN!=='undefined'?' | '+SN[q.sub]:''}</div><div class="mb-3">${esc(q.text)}</div>${figHtml}${chartHtml}<div class="space-y-2">${b}</div><div class="mt-4 flex gap-2"><button class="btn b2" onclick="kg(${K.i-1})" ${K.i?'':'disabled'}>Sebelumnya</button><button class="btn b2" onclick="kg(${K.i+1})" ${K.i<K.q.length-1?'':'disabled'}>Berikutnya</button><button class="btn b1 ml-auto" onclick="kf()">Selesai</button></div></div><div class="card flex flex-wrap gap-1">${grid}</div>`;
  if(typeof rm==='function')rm($('#v-kerja'));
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
```[cite: 8]

Silakan simpan kedua file tersebut lalu muat ulang halaman (`Ctrl + F5` / `F5`) untuk menguji masuk kuis lagi. Apakah tampilan soalnya sudah muncul sekarang?