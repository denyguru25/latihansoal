// FILE: js/figural-b3.js | Bagian 3: Jaring-Jaring Kubus Bermotif, Balok & Penggabungan 2D
const FiguralB3 = (() => {
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /* =========================================================================
     BAGIAN 3A: JARING-JARING KUBUS BERMOTIF (3 SISI TAMPAK: TOP, FRONT, RIGHT)
     ========================================================================= */
  const MOTIFS = [
    {
      id: 'dot',
      label: 'lingkaran hitam',
      draw: (s) => `<circle cx="${s / 2}" cy="${s / 2}" r="${(s * 0.23).toFixed(1)}" fill="#1f3b2f"/>`
    },
    {
      id: 'chevronUp',
      label: 'panah v ke atas',
      draw: (s) => {
        const m = s / 2, p = s * 0.22, b = s * 0.72, t = s * 0.28;
        return `<polyline points="${p},${b} ${m},${t} ${s - p},${b}" fill="none" stroke="#1f3b2f" stroke-width="${(s * 0.11).toFixed(1)}" stroke-linecap="butt" stroke-linejoin="miter"/>`;
      }
    },
    {
      id: 'barV',
      label: 'blok tegak kiri',
      draw: (s) => {
        const w = (s * 0.24).toFixed(1), h = (s * 0.56).toFixed(1), y = (s * 0.22).toFixed(1);
        return `<rect x="${(s * 0.18).toFixed(1)}" y="${y}" width="${w}" height="${h}" fill="#1f3b2f"/>`;
      }
    },
    {
      id: 'barH',
      label: 'blok mendatar atas',
      draw: (s) => {
        const w = (s * 0.56).toFixed(1), h = (s * 0.22).toFixed(1), x = (s * 0.22).toFixed(1);
        return `<rect x="${x}" y="${(s * 0.18).toFixed(1)}" width="${w}" height="${h}" fill="#1f3b2f"/>`;
      }
    },
    {
      id: 'diamond',
      label: 'belah ketupat',
      draw: (s) => {
        const m = s / 2, r = s * 0.25;
        return `<polygon points="${m},${m - r} ${m + r},${m} ${m},${m + r} ${m - r},${m}" fill="#f2c14e" stroke="#1f3b2f" stroke-width="${(s * 0.06).toFixed(1)}" stroke-linejoin="round"/>`;
      }
    }
  ];

  // Gambar kubus isometrik dengan 3 sisi: top (atas), front (depan kiri), right (kanan)
  function renderIsometricCube(mTop, mFront, mRight) {
    // Titik sudut isometrik di viewBox 110x100
    // Pusat atas (55, 22), kiri-atas (27, 36), tengah (55, 50), kanan-atas (83, 36)
    // kiri-bawah (27, 68), bawah-tengah (55, 82), kanan-bawah (83, 68)
    const topPts = '55,10 83,24 55,38 27,24';
    const frontPts = '27,24 55,38 55,74 27,60';
    const rightPts = '55,38 83,24 83,60 55,74';

    // Proyeksi motif sederhana ke tiap sisi isometrik
    const drawFront = m => {
      if (m.id === 'dot') return `<ellipse cx="41" cy="49" rx="5.5" ry="7.5" fill="#1f3b2f"/>`;
      if (m.id === 'chevronUp') return `<polyline points="32,60 41,42 50,55" fill="none" stroke="#1f3b2f" stroke-width="4"/>`;
      if (m.id === 'barV') return `<polygon points="31,32 37,35 37,61 31,58" fill="#1f3b2f"/>`;
      if (m.id === 'barH') return `<polygon points="31,31 49,40 49,47 31,38" fill="#1f3b2f"/>`;
      return `<polygon points="41,40 47,48 41,57 35,49" fill="#f2c14e" stroke="#1f3b2f" stroke-width="1.5"/>`;
    };

    const drawRight = m => {
      if (m.id === 'dot') return `<ellipse cx="69" cy="49" rx="5.5" ry="7.5" fill="#1f3b2f"/>`;
      if (m.id === 'chevronUp') return `<polyline points="60,55 69,42 78,60" fill="none" stroke="#1f3b2f" stroke-width="4"/>`;
      if (m.id === 'barV') return `<polygon points="59,41 65,38 65,64 59,67" fill="#1f3b2f"/>`;
      if (m.id === 'barH') return `<polygon points="59,40 77,31 77,38 59,47" fill="#1f3b2f"/>`;
      return `<polygon points="69,40 75,49 69,57 63,48" fill="#f2c14e" stroke="#1f3b2f" stroke-width="1.5"/>`;
    };

    const drawTop = m => {
      if (m.id === 'dot') return `<ellipse cx="55" cy="24" rx="7" ry="4.5" fill="#1f3b2f"/>`;
      if (m.id === 'chevronUp') return `<polyline points="45,26 55,17 65,24" fill="none" stroke="#1f3b2f" stroke-width="3.5"/>`;
      if (m.id === 'barV') return `<polygon points="43,22 49,19 61,25 55,28" fill="#1f3b2f"/>`;
      if (m.id === 'barH') return `<polygon points="47,17 53,14 66,21 60,24" fill="#1f3b2f"/>`;
      return `<polygon points="55,18 63,24 55,30 47,24" fill="#f2c14e" stroke="#1f3b2f" stroke-width="1.5"/>`;
    };

    return `<svg viewBox="0 0 110 92" width="104" height="88" aria-hidden="true">
      <polygon points="${topPts}" fill="#ffffff" stroke="#1f3b2f" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="${frontPts}" fill="#f1f5f9" stroke="#1f3b2f" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="${rightPts}" fill="#e2e8f0" stroke="#1f3b2f" stroke-width="2" stroke-linejoin="round"/>
      ${drawTop(mTop)}
      ${drawFront(mFront)}
      ${drawRight(mRight)}
    </svg>`;
  }

  // Render jaring-jaring salib (cross net) berukuran S per persegi:
  // Kolom 1 (x=S): top (y=0), front (y=S), bottom (y=2S), back (y=3S)
  // Kiri front (x=0, y=S): left; Kanan front (x=2S, y=S): right
  // Saat dilipat ke atas/samping:
  // - top menempel di atas front
  // - left menempel di kiri front
  // - right menempel di kanan front
  function renderCubeNet(cells, S = 18) {
    // cells: { top, front, bottom, back, left, right } berisi motif atau null
    const squares = [
      { key: 'top',    x: S,     y: 0 },
      { key: 'left',   x: 0,     y: S },
      { key: 'front',  x: S,     y: S },
      { key: 'right',  x: 2 * S, y: S },
      { key: 'bottom', x: S,     y: 2 * S },
      { key: 'back',   x: S,     y: 3 * S }
    ];

    const body = squares.map(sq => {
      const m = cells[sq.key];
      const motifInner = m
        ? `<g transform="translate(${sq.x},${sq.y})">${m.draw(S)}</g>`
        : '';
      return `
        <rect x="${sq.x}" y="${sq.y}" width="${S}" height="${S}" fill="#ffffff" stroke="#1f3b2f" stroke-width="1.4"/>
        ${motifInner}
      `;
    }).join('');

    return `<svg viewBox="0 0 ${3 * S} ${4 * S}" width="${3 * S}" height="${4 * S}" aria-hidden="true">${body}</svg>`;
  }

  function makeKubusQuestion() {
    const chosen = shuffle(MOTIFS).slice(0, 3);
    const [mTop, mFront, mRight] = chosen;

    // Jaring benar: top di atas front, front di tengah, right di kanan front
    const validNet = { top: mTop, front: mFront, right: mRight, bottom: null, left: null, back: null };

    // Pengecoh: menukar posisi/motif pada sisi yang terlihat
    const d1 = { top: mFront, front: mTop, right: mRight, bottom: null, left: null, back: null };
    const d2 = { top: mTop, front: mRight, right: mFront, bottom: null, left: null, back: null };
    const d3 = { top: mRight, front: mFront, right: mTop, bottom: null, left: null, back: null };
    const d4 = { top: mTop, front: mFront, right: null, left: mRight, bottom: null, back: null };

    const pool = shuffle([
      { net: validNet, ok: true },
      { net: d1, ok: false },
      { net: d2, ok: false },
      { net: d3, ok: false },
      { net: d4, ok: false }
    ]);
    const ansIndex = pool.findIndex(x => x.ok);

    return {
      tag: 'Jaring-Jaring Kubus Bermotif',
      prompt: 'Tentukan jaring-jaring yang jika dilipat akan membentuk kubus sesuai gambar di samping:',
      cubeSvg: renderIsometricCube(mTop, mFront, mRight),
      options: pool.map(x => renderCubeNet(x.net, 18)),
      ansIndex,
      rule: `Pada kubus, sisi atas bermotif ${mTop.label}, sisi depan bermotif ${mFront.label}, dan sisi kanan bermotif ${mRight.label}. Jaring-jaring yang benar menempatkan motif tersebut pada posisi yang saling terhubung saat dilipat.`
    };
  }

  /* =========================================================================
     BAGIAN 3B: JARING-JARING BALOK (PASANGAN UKURAN SISI)
     ========================================================================= */
  function renderBalokNet(L, W, H, valid = true) {
    // Skala kompak untuk viewBox 104x76
    const scale = 1.6;
    const p = L * scale, l = W * scale, t = H * scale;
    // Susunan 4 persegipanjang memanjang di tengah + 2 tutup di atas & bawah (valid)
    // Jika !valid: salah satu tutup/sisi berbeda ukuran sehingga tidak pas menutup balok
    const startX = 12, startY = 14;
    const wArr = [p, l, p, l];
    const hVal = t;
    let curX = startX;
    let rects = '';

    for (let i = 0; i < 4; i++) {
      rects += `<rect x="${curX}" y="${startY + l}" width="${wArr[i]}" height="${hVal}" fill="#ffffff" stroke="#1f3b2f" stroke-width="1.5"/>`;
      curX += wArr[i];
    }

    const topW = valid ? p : l;
    const botW = p;
    rects += `<rect x="${startX}" y="${startY}" width="${topW}" height="${l}" fill="#f2c14e" fill-opacity="0.35" stroke="#1f3b2f" stroke-width="1.5"/>`;
    rects += `<rect x="${startX}" y="${startY + l + hVal}" width="${botW}" height="${l}" fill="#f2c14e" fill-opacity="0.35" stroke="#1f3b2f" stroke-width="1.5"/>`;

    return `<svg viewBox="0 0 108 78" width="104" height="76" aria-hidden="true">${rects}</svg>`;
  }

  function makeBalokQuestion() {
    const p = randInt(16, 20), l = randInt(9, 12), t = randInt(11, 14);
    const validSvg = renderBalokNet(p, l, t, true);

    const distractorSvgs = [
      renderBalokNet(p, l, t, false),
      `<svg viewBox="0 0 108 78" width="104" height="76"><rect x="14" y="18" width="24" height="16" fill="#fff" stroke="#1f3b2f" stroke-width="1.5"/><rect x="38" y="18" width="24" height="16" fill="#fff" stroke="#1f3b2f" stroke-width="1.5"/><rect x="62" y="18" width="24" height="16" fill="#fff" stroke="#1f3b2f" stroke-width="1.5"/><rect x="38" y="34" width="24" height="22" fill="#f2c14e" fill-opacity="0.35" stroke="#1f3b2f" stroke-width="1.5"/></svg>`,
      `<svg viewBox="0 0 108 78" width="104" height="76"><rect x="16" y="16" width="26" height="16" fill="#fff" stroke="#1f3b2f" stroke-width="1.5"/><rect x="42" y="16" width="14" height="16" fill="#fff" stroke="#1f3b2f" stroke-width="1.5"/><rect x="56" y="16" width="26" height="16" fill="#fff" stroke="#1f3b2f" stroke-width="1.5"/><rect x="16" y="32" width="26" height="12" fill="#fff" stroke="#1f3b2f" stroke-width="1.5"/></svg>`,
      `<svg viewBox="0 0 108 78" width="104" height="76"><rect x="18" y="20" width="20" height="20" fill="#fff" stroke="#1f3b2f" stroke-width="1.5"/><rect x="38" y="20" width="20" height="20" fill="#fff" stroke="#1f3b2f" stroke-width="1.5"/><rect x="58" y="20" width="20" height="20" fill="#fff" stroke="#1f3b2f" stroke-width="1.5"/><rect x="38" y="0" width="20" height="20" fill="#fff" stroke="#1f3b2f" stroke-width="1.5"/><rect x="38" y="40" width="20" height="20" fill="#fff" stroke="#1f3b2f" stroke-width="1.5"/></svg>`
    ];

    const pool = shuffle([
      { svg: validSvg, ok: true },
      ...distractorSvgs.map(svg => ({ svg, ok: false }))
    ]);
    const ansIndex = pool.findIndex(x => x.ok);

    return {
      tag: 'Jaring-Jaring Balok',
      prompt: 'Manakah gambar yang merupakan jaring-jaring balok yang lengkap dan sisi-sisinya saling berpasangan tepat?',
      leadSvg: `<svg viewBox="0 0 80 70" width="76" height="68"><polygon points="16,22 38,12 64,12 42,22" fill="#f2c14e" fill-opacity="0.35" stroke="#1f3b2f" stroke-width="1.6"/><polygon points="16,22 42,22 42,56 16,56" fill="#ffffff" stroke="#1f3b2f" stroke-width="1.6"/><polygon points="42,22 64,12 64,46 42,56" fill="#e2e8f0" stroke="#1f3b2f" stroke-width="1.6"/></svg>`,
      leadCaption: 'Balok (3 pasang sisi sejajar & sama ukuran)',
      options: pool.map(x => x.svg),
      ansIndex,
      rule: 'Jaring-jaring balok memiliki 6 sisi berbentuk persegipanjang/persegi yang berpasangan sama ukuran (alas-tutup, depan-belakang, kiri-kanan) tanpa tumpang-tindih.'
    };
  }

  /* =========================================================================
     BAGIAN 3C: PENGGABUNGAN BANGUN DATAR 2D
     ========================================================================= */
  function makeGabung2D() {
    // Potongan: persegipanjang bawah (x=18..62, y=42..64) + segitiga atap (x=18..62..40, y=42..42..18)
    const piecesLeadSvg = `<svg viewBox="0 0 92 72" width="86" height="68">
      <rect x="8" y="38" width="34" height="18" fill="#1f3b2f"/>
      <polygon points="48,56 82,56 65,30" fill="#f2c14e" stroke="#1f3b2f" stroke-width="1.6"/>
    </svg>`;

    // Gabungan benar: segitiga menempel di sisi atas persegipanjang dengan lebar sama (34px)
    const rightMergedSvg = `<svg viewBox="0 0 80 80" width="76" height="76">
      <polygon points="23,44 57,44 40,18" fill="#1f3b2f"/>
      <rect x="23" y="44" width="34" height="18" fill="#1f3b2f"/>
    </svg>`;

    const wrongSvgs = [
      // Segitiga terlalu lebar/menjulur keluar sisi persegi
      `<svg viewBox="0 0 80 80" width="76" height="76"><polygon points="14,44 66,44 40,18" fill="#1f3b2f"/><rect x="23" y="44" width="34" height="18" fill="#1f3b2f"/></svg>`,
      // Segitiga terbalik / tidak menyatu tepat
      `<svg viewBox="0 0 80 80" width="76" height="76"><rect x="23" y="24" width="34" height="18" fill="#1f3b2f"/><polygon points="23,42 57,42 40,64" fill="#1f3b2f"/></svg>`,
      // Trapesium tanpa puncak segitiga
      `<svg viewBox="0 0 80 80" width="76" height="76"><polygon points="26,28 54,28 62,62 18,62" fill="#1f3b2f"/></svg>`,
      // Kotak bertingkat bukan segitiga
      `<svg viewBox="0 0 80 80" width="76" height="76"><rect x="30" y="22" width="20" height="22" fill="#1f3b2f"/><rect x="20" y="44" width="40" height="18" fill="#1f3b2f"/></svg>`
    ];

    const pool = shuffle([
      { svg: rightMergedSvg, ok: true },
      ...wrongSvgs.map(svg => ({ svg, ok: false }))
    ]);
    const ansIndex = pool.findIndex(x => x.ok);

    return {
      tag: 'Penggabungan Bangun Datar',
      prompt: 'Bangun datar manakah yang dapat dibentuk dari penggabungan potongan-potongan berikut tanpa tumpang-tindih?',
      leadSvg: piecesLeadSvg,
      leadCaption: '1 persegipanjang + 1 segitiga sama kaki',
      options: pool.map(x => x.svg),
      ansIndex,
      rule: 'Segitiga bersisi alas sama dengan lebar persegipanjang sehingga ketika digabungkan membentuk bangun rumah simetris dengan lebar dan tinggi yang sesuai.'
    };
  }

  function generateSheet() {
    return {
      kubus: [makeKubusQuestion(), makeKubusQuestion()],
      balok: [makeBalokQuestion(), makeBalokQuestion()],
      gabung: [makeGabung2D(), makeGabung2D()]
    };
  }

  return { generateSheet };
})();