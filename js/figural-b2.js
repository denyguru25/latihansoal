// FILE: js/figural-b2.js | Bagian 2: Deret Gambar, Analogi & Matriks Persepsi (5 opsi A-E)
const FiguralB2 = (() => {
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

  const svgWrap = inner =>
    `<svg viewBox="0 0 80 80" width="72" height="72" aria-hidden="true">${inner}</svg>`;

  function polyPts(cx, cy, r, sides, startDeg = -90) {
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const a = ((startDeg + (360 / sides) * i) * Math.PI) / 180;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return pts.join(' ');
  }

  // Posisi 8 arah kompas pada lingkaran jari-jari R di pusat (40,40)
  function orbitPt(step8, radius = 25) {
    const deg = -90 + (step8 % 8) * 45;
    const rad = (deg * Math.PI) / 180;
    return {
      x: +(40 + radius * Math.cos(rad)).toFixed(1),
      y: +(40 + radius * Math.sin(rad)).toFixed(1)
    };
  }

  // Render daftar titik hitam/kuning di dalam bangun
  function innerDots(count, dark = true) {
    const coords = [
      [[40, 40]],
      [[34, 40], [46, 40]],
      [[40, 33], [33, 45], [47, 45]],
      [[34, 34], [46, 34], [34, 46], [46, 46]],
      [[33, 33], [47, 33], [40, 40], [33, 47], [47, 47]],
      [[33, 31], [47, 31], [33, 40], [47, 40], [33, 49], [47, 49]]
    ][Math.min(Math.max(count, 1), 6) - 1];
    return coords.map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="2.7" fill="${dark ? '#1f3b2f' : '#ffffff'}" stroke="#1f3b2f" stroke-width="1.2"/>`
    ).join('');
  }

  /* =========================================================================
     BAGIAN 2A: DERET GAMBAR (KONSISTENSI LOGIS)
     ========================================================================= */

  // Deret 1: Penambahan sisi poligon (+1) + penambahan titik dalam (+1) + warna bergantian
  function makeDeretPolygonDots() {
    const startSides = pick([3, 4]);
    const startDark = pick([true, false]);
    const missingIdx = pick([3, 4]); // ? di posisi ke-4 atau ke-5

    const states = Array.from({ length: 5 }, (_, k) => ({
      sides: startSides + k,
      dots: k + 1,
      dark: k % 2 === 0 ? startDark : !startDark
    }));

    const drawState = st => svgWrap(`
      <polygon points="${polyPts(40, 40, 27, st.sides, -90)}"
               fill="${st.dark ? '#f2c14e' : '#ffffff'}"
               stroke="#1f3b2f" stroke-width="2.8" stroke-linejoin="round"/>
      ${innerDots(st.dots, true)}
    `);

    const ans = states[missingIdx];
    const distractors = [
      { sides: ans.sides, dots: ans.dots, dark: !ans.dark },
      { sides: ans.sides + 1, dots: ans.dots, dark: ans.dark },
      { sides: ans.sides, dots: Math.max(1, ans.dots - 1), dark: ans.dark },
      { sides: Math.max(3, ans.sides - 1), dots: ans.dots + 1, dark: !ans.dark }
    ];

    const pool = shuffle([{ st: ans, ok: true }, ...distractors.map(st => ({ st, ok: false }))]);
    const ansIndex = pool.findIndex(x => x.ok);

    return {
      tag: 'Penambahan Sisi, Titik & Warna',
      prompt: 'Perhatikan perubahan jumlah sisi, jumlah titik, dan warna isian pada deret berikut:',
      seq: states.map((st, i) => (i === missingIdx ? '?' : drawState(st))),
      options: pool.map(x => drawState(x.st)),
      ansIndex,
      rule: `Setiap langkah ke kanan: sisi bangun bertambah 1 (${startSides}→${startSides + 4}), titik di dalam bertambah 1 (1→5), dan warna bangun berganti selang-seling.`
    };
  }

  // Deret 2: Dua elemen bergerak (titik luar searah jarum jam +1 langkah, jarum tengah berlawanan -90°)
  function makeDeretDualOrbit() {
    const dirOuter = pick([1, -1]); // +1 searah jarum jam (45°), -1 berlawanan
    const startOuter = randInt(0, 7);
    const startHand = randInt(0, 3) * 2;
    const missingIdx = pick([3, 4]);

    const states = Array.from({ length: 5 }, (_, k) => ({
      outer: (startOuter + k * dirOuter + 16) % 8,
      hand: (startHand - k * 2 + 16) % 8,
      centerDark: k % 2 === 0
    }));

    const drawState = st => {
      const pOut = orbitPt(st.outer, 28);
      const pHand = orbitPt(st.hand, 16);
      return svgWrap(`
        <circle cx="40" cy="40" r="20" fill="none" stroke="#1f3b2f" stroke-width="2.5"/>
        <line x1="40" y1="40" x2="${pHand.x}" y2="${pHand.y}" stroke="#1f3b2f" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="40" cy="40" r="4.5" fill="${st.centerDark ? '#1f3b2f' : '#f2c14e'}" stroke="#1f3b2f" stroke-width="1.8"/>
        <circle cx="${pOut.x}" cy="${pOut.y}" r="4.2" fill="#1f3b2f"/>
      `);
    };

    const ans = states[missingIdx];
    const distractors = [
      { outer: ans.outer, hand: (ans.hand + 2) % 8, centerDark: ans.centerDark },
      { outer: (ans.outer + 1) % 8, hand: ans.hand, centerDark: ans.centerDark },
      { outer: ans.outer, hand: ans.hand, centerDark: !ans.centerDark },
      { outer: (ans.outer + 7) % 8, hand: (ans.hand + 4) % 8, centerDark: !ans.centerDark }
    ];

    const pool = shuffle([{ st: ans, ok: true }, ...distractors.map(st => ({ st, ok: false }))]);
    const ansIndex = pool.findIndex(x => x.ok);

    return {
      tag: 'Pergeseran Posisi & Rotasi',
      prompt: 'Tentukan gambar yang melengkapi deret pergerakan titik luar, jarum dalam, dan pusat lingkaran:',
      seq: states.map((st, i) => (i === missingIdx ? '?' : drawState(st))),
      options: pool.map(x => drawState(x.st)),
      ansIndex,
      rule: `Titik luar bergeser 45° ${dirOuter === 1 ? 'searah' : 'berlawanan'} jarum jam, jarum dalam berputar 90° berlawanan jarum jam, dan pusat berganti warna selang-seling.`
    };
  }

  /* =========================================================================
     BAGIAN 2B: ANALOGI GAMBAR (A : B = C : ?)
     ========================================================================= */

  // Analogi 1: Pencerminan horizontal + penambahan titik di dalam bangun utama
  function makeAnalogiMirrorAdd() {
    // Figur kiri: tiang kiri + bendera kanan + bangun bawah (segitiga -> segiempat)
    const drawRig = ({ flip, outerSides, hasInnerDot, topDark }) => {
      const sx = flip ? -1 : 1;
      return svgWrap(`
        <g transform="translate(40,40) scale(${sx},1) translate(-40,-40)">
          <line x1="24" y1="62" x2="24" y2="18" stroke="#1f3b2f" stroke-width="3.2" stroke-linecap="round"/>
          <polygon points="24,18 52,26 24,34" fill="${topDark ? '#1f3b2f' : '#f2c14e'}" stroke="#1f3b2f" stroke-width="2"/>
          <polygon points="${polyPts(46, 50, 13, outerSides, -90)}" fill="#ffffff" stroke="#1f3b2f" stroke-width="2.4"/>
          ${hasInnerDot ? '<circle cx="46" cy="50" r="3.5" fill="#1f3b2f"/>' : ''}
        </g>
      `);
    };

    const A = { flip: false, outerSides: 3, hasInnerDot: false, topDark: true };
    const B = { flip: true, outerSides: 3, hasInnerDot: true, topDark: true };
    const C = { flip: false, outerSides: 4, hasInnerDot: false, topDark: false };
    const D = { flip: true, outerSides: 4, hasInnerDot: true, topDark: false };

    const pool = shuffle([
      { st: D, ok: true },
      { st: { flip: false, outerSides: 4, hasInnerDot: true, topDark: false }, ok: false },
      { st: { flip: true, outerSides: 4, hasInnerDot: false, topDark: false }, ok: false },
      { st: { flip: true, outerSides: 4, hasInnerDot: true, topDark: true }, ok: false },
      { st: { flip: true, outerSides: 3, hasInnerDot: true, topDark: false }, ok: false }
    ]);
    const ansIndex = pool.findIndex(x => x.ok);

    return {
      tag: 'Pencerminan & Penambahan Elemen',
      prompt: 'Gambar pertama berhubungan dengan gambar kedua sebagaimana gambar ketiga berhubungan dengan:',
      pair: [drawRig(A), drawRig(B), drawRig(C)],
      options: pool.map(x => drawRig(x.st)),
      ansIndex,
      rule: 'Dari kiri ke kanan: seluruh gambar dicerminkan mendatar (kiri-kanan terbalik) dan ditambahkan 1 titik hitam di dalam bangun bawah.'
    };
  }

  // Analogi 2: Inversi warna (hitam <-> putih) + rotasi 90° searah jarum jam
  function makeAnalogiInvertRotate() {
    const drawCombo = ({ outerSides, innerSides, outerDark, innerDark, rot }) => svgWrap(`
      <g transform="translate(40,40) rotate(${rot}) translate(-40,-40)">
        <polygon points="${polyPts(40, 40, 26, outerSides, -90)}"
                 fill="${outerDark ? '#1f3b2f' : '#ffffff'}"
                 stroke="#1f3b2f" stroke-width="2.8" stroke-linejoin="round"/>
        <polygon points="${polyPts(40, 40, 12, innerSides, -90)}"
                 fill="${innerDark ? '#1f3b2f' : '#ffffff'}"
                 stroke="#1f3b2f" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="40" cy="14" r="3.5" fill="#f2c14e" stroke="#1f3b2f" stroke-width="1.6"/>
      </g>
    `);

    const A = { outerSides: 4, innerSides: 3, outerDark: true, innerDark: false, rot: 0 };
    const B = { outerSides: 4, innerSides: 3, outerDark: false, innerDark: true, rot: 90 };
    const C = { outerSides: 5, innerSides: 4, outerDark: false, innerDark: true, rot: 0 };
    const D = { outerSides: 5, innerSides: 4, outerDark: true, innerDark: false, rot: 90 };

    const pool = shuffle([
      { st: D, ok: true },
      { st: { outerSides: 5, innerSides: 4, outerDark: false, innerDark: true, rot: 90 }, ok: false },
      { st: { outerSides: 5, innerSides: 4, outerDark: true, innerDark: false, rot: 0 }, ok: false },
      { st: { outerSides: 5, innerSides: 4, outerDark: true, innerDark: false, rot: 270 }, ok: false },
      { st: { outerSides: 5, innerSides: 4, outerDark: true, innerDark: true, rot: 90 }, ok: false }
    ]);
    const ansIndex = pool.findIndex(x => x.ok);

    return {
      tag: 'Inversi Warna & Rotasi 90°',
      prompt: 'Temukan pola perubahan pada pasangan kiri, lalu terapkan pada pasangan kanan:',
      pair: [drawCombo(A), drawCombo(B), drawCombo(C)],
      options: pool.map(x => drawCombo(x.st)),
      ansIndex,
      rule: 'Dari kiri ke kanan: objek diputar 90° searah jarum jam dan warna bangun luar serta dalam saling bertukar (hitam menjadi putih, putih menjadi hitam).'
    };
  }

  /* =========================================================================
     BAGIAN 2C: MATRIKS & PERSEPSI GAMBAR (GABUNG, KURANGI, PUTAR)
     ========================================================================= */

  // 6 slot segmen standar di dalam kotak 80x80 agar operasi GABUNG (OR) dan KURANGI (XOR) presisi
  const SEGMENTS = [
    `<line x1="40" y1="14" x2="40" y2="66" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round"/>`, // 0: garis vertikal tengah
    `<line x1="14" y1="40" x2="66" y2="40" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round"/>`, // 1: garis horizontal tengah
    `<line x1="18" y1="18" x2="62" y2="62" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round"/>`, // 2: diagonal \
    `<line x1="62" y1="18" x2="18" y2="62" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round"/>`, // 3: diagonal /
    `<circle cx="40" cy="40" r="19" fill="none" stroke="#1f3b2f" stroke-width="3"/>`,                       // 4: lingkaran besar
    `<rect x="33" y="33" width="14" height="14" fill="#f2c14e" stroke="#1f3b2f" stroke-width="2.2"/>`      // 5: kotak kuning pusat
  ];

  const renderMask = mask =>
    svgWrap(SEGMENTS.filter((_, i) => (mask >> i) & 1).join(''));

  // Matriks 1 (2x3): Penggabungan (Kolom 3 = Kolom 1 GABUNG Kolom 2)
  function makeMatriksUnion() {
    const rows = [
      { m1: (1 << 0) | (1 << 4), m2: (1 << 1) },              // vertikal+lingkaran + horizontal
      { m1: (1 << 2) | (1 << 5), m2: (1 << 3) | (1 << 4) }    // diag\+kotak + diag/+lingkaran
    ];
    const ansMask = rows[1].m1 | rows[1].m2;
    const distractors = [
      rows[1].m1 ^ rows[1].m2,                // malah dikurangi (tanpa elemen berimpit)
      ansMask & ~(1 << 5),                    // lupa kotak tengah
      ansMask & ~(1 << 4),                    // lupa lingkaran luar
      (1 << 0) | (1 << 1) | (1 << 4)          // menyalin baris 1
    ];

    const pool = shuffle([{ m: ansMask, ok: true }, ...distractors.map(m => ({ m, ok: false }))]);
    const ansIndex = pool.findIndex(x => x.ok);

    return {
      tag: 'Matriks 2×3 • Gabung Elemen',
      cols: 3,
      prompt: 'Kotak ketiga pada setiap baris merupakan gabungan elemen kotak pertama dan kedua. Tentukan isi kotak "?":',
      grid: [
        renderMask(rows[0].m1), renderMask(rows[0].m2), renderMask(rows[0].m1 | rows[0].m2),
        renderMask(rows[1].m1), renderMask(rows[1].m2), '?'
      ],
      options: pool.map(x => renderMask(x.m)),
      ansIndex,
      rule: 'Setiap baris mengikuti aturan Kolom 1 + Kolom 2 = Kolom 3 (seluruh elemen pada kolom 1 dan 2 digabungkan menjadi satu).'
    };
  }

  // Matriks 2 (3x3): Pengurangan elemen sama (Kolom 3 = Kolom 1 XOR Kolom 2; elemen yang sama hilang)
  function makeMatriksDiffXOR() {
    const rows = [
      { m1: (1 << 0) | (1 << 1) | (1 << 4), m2: (1 << 1) | (1 << 4) },          // sisa vertikal (0)
      { m1: (1 << 2) | (1 << 3) | (1 << 5), m2: (1 << 2) | (1 << 5) },          // sisa diag / (3)
      { m1: (1 << 0) | (1 << 3) | (1 << 4) | (1 << 5), m2: (1 << 3) | (1 << 4) } // sisa vertikal (0) + kotak (5)
    ];
    const ansMask = rows[2].m1 ^ rows[2].m2; // (1<<0) | (1<<5)
    const distractors = [
      rows[2].m1 | rows[2].m2,                // malah digabung semua
      rows[2].m1 & rows[2].m2,                // malah diambil yang sama saja
      (1 << 0) | (1 << 4),                    // salah elemen tersisa
      (1 << 3) | (1 << 5)                     // diagonal + kotak
    ];

    const pool = shuffle([{ m: ansMask, ok: true }, ...distractors.map(m => ({ m, ok: false }))]);
    const ansIndex = pool.findIndex(x => x.ok);

    return {
      tag: 'Matriks 3×3 • Kurangi Elemen Sama',
      cols: 3,
      prompt: 'Amati pola baris pertama dan kedua pada matriks 3×3 berikut, lalu tentukan gambar pengganti "?":',
      grid: [
        renderMask(rows[0].m1), renderMask(rows[0].m2), renderMask(rows[0].m1 ^ rows[0].m2),
        renderMask(rows[1].m1), renderMask(rows[1].m2), renderMask(rows[1].m1 ^ rows[1].m2),
        renderMask(rows[2].m1), renderMask(rows[2].m2), '?'
      ],
      options: pool.map(x => renderMask(x.m)),
      ansIndex,
      rule: 'Jika kotak ke-1 dan ke-2 ditumpuk, elemen yang sama saling menghilangkan sehingga kotak ke-3 hanya menyisakan elemen yang berbeda (garis vertikal dan kotak kuning).'
    };
  }

  function generateSheet() {
    return {
      deret: [makeDeretPolygonDots(), makeDeretDualOrbit()],
      analogi: [makeAnalogiMirrorAdd(), makeAnalogiInvertRotate()],
      matriks: [makeMatriksUnion(), makeMatriksDiffXOR()]
    };
  }

  return { generateSheet };
})();