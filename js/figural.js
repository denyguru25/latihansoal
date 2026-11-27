// FILE: js/figural.js | Modul Figural Terintegrasi (Tanpa API AI + Variasi & Anti-Duplikat)
const Figural = (() => {
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const ASP = [
    'Perputaran & Pencerminan',
    'Klasifikasi Gambar',
    'Deret Gambar',
    'Analogi Gambar',
    'Matriks Gambar',
    'Jaring-Jaring & Spasial'
  ];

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
  const sampleN = (arr, n) => shuffle(arr).slice(0, n);

  const svgBox = (inner, w = 78, h = 78) =>
    `<svg viewBox="0 0 80 80" width="${w}" height="${h}" style="display:block;margin:0 auto" aria-hidden="true">${inner}</svg>`;

  function polyPts(cx, cy, r, sides, startDeg = -90) {
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const a = ((startDeg + (360 / sides) * i) * Math.PI) / 180;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return pts.join(' ');
  }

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

  /* 1. Perputaran & Pencerminan */
  const CHIRAL_GLYPHS = [
    {
      name: 'Kunci Siku',
      draw: () => `<path d="M24 58 V24 H54 V34 H36 V42 H46 V50 H36 V58 Z" fill="#1f3b2f" stroke="#1f3b2f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="52" cy="52" r="5" fill="#f2c14e" stroke="#1f3b2f" stroke-width="2"/>`
    },
    {
      name: 'Bendera Bercabang',
      draw: () => `<line x1="25" y1="62" x2="25" y2="18" stroke="#1f3b2f" stroke-width="4" stroke-linecap="round"/><polygon points="25,18 58,27 25,36" fill="#f2c14e" stroke="#1f3b2f" stroke-width="2.2" stroke-linejoin="round"/><line x1="25" y1="48" x2="42" y2="48" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round"/><circle cx="42" cy="48" r="3.5" fill="#1f3b2f"/>`
    },
    {
      name: 'Segitiga Siku Bertanda',
      draw: () => `<polygon points="22,58 58,58 22,20" fill="none" stroke="#1f3b2f" stroke-width="3.2" stroke-linejoin="round"/><polygon points="22,58 37,58 22,42" fill="#1f3b2f"/><circle cx="46" cy="28" r="4.5" fill="#f2c14e" stroke="#1f3b2f" stroke-width="2"/>`
    },
    {
      name: 'Panah Kait',
      draw: () => `<path d="M24 54 C24 32, 34 24, 54 24" fill="none" stroke="#1f3b2f" stroke-width="3.8" stroke-linecap="round"/><polyline points="46,17 55,24 46,31" fill="none" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="20" y="50" width="12" height="10" rx="2" fill="#f2c14e" stroke="#1f3b2f" stroke-width="2"/><line x1="38" y1="36" x2="48" y2="46" stroke="#1f3b2f" stroke-width="3" stroke-linecap="round"/>`
    },
    {
      name: 'Garis Tangga Asimetris',
      draw: () => `<polyline points="22,56 22,24 42,24 42,40 58,40" fill="none" stroke="#1f3b2f" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="54" cy="24" r="5" fill="#f2c14e" stroke="#1f3b2f" stroke-width="2"/><rect x="46" y="48" width="12" height="10" fill="#1f3b2f"/>`
    }
  ];

  function genRotMir(aspek = 'Perputaran & Pencerminan', level = 'Sedang') {
    const g = pick(CHIRAL_GLYPHS);
    const step = pick([60, 72, 75, 90, 120]);
    const base = randInt(0, 45);
    const angles = shuffle([0, 1, 2, 3, 4].map(k => (base + k * step) % 360));
    const mirrorIdx = randInt(0, 4);
    const items = angles.map((rot, idx) => ({
      rot,
      mirror: idx === mirrorIdx,
      ok: idx === mirrorIdx
    }));
    const optSvgs = items.map(x => svgBox(
      `<g transform="translate(40,40) rotate(${x.rot}) scale(${x.mirror ? -1 : 1},1) translate(-40,-40)">${g.draw()}</g>`
    ));
    return {
      type: 'pg', sub: 'figural', aspek, level, isFigural: true,
      _sig: `rotmir:${g.name}:${step}:${base}:${mirrorIdx}`,
      text: 'Empat gambar berikut merupakan hasil perputaran dari bangun yang sama, sedangkan satu gambar merupakan hasil pencerminan. Tentukan gambar hasil pencerminan tersebut.',
      optSvgs,
      options: LETTERS.map(k => ({ k, t: '' })),
      answer: LETTERS[mirrorIdx],
      explanation: `Opsi ${LETTERS[mirrorIdx]} merupakan hasil pencerminan (${g.name}); empat opsi lainnya diperoleh dari perputaran pada bidang datar.`
    };
  }

  /* 2. Klasifikasi Gambar */
  function genKlasifikasi(aspek = 'Klasifikasi Gambar', level = 'Sedang') {
    const mode = pick(['diffPlusOne', 'sumConstant']);
    let cards;
    let ruleDesc;

    if (mode === 'diffPlusOne') {
      const delta = pick([1, 2]);
      const outPool = shuffle([1, 2, 3, 4, 5]).slice(0, 4);
      cards = outPool.map(outN => ({ outN, inN: outN + delta, odd: false }));
      const oddOut = pick([1, 2, 3, 4]);
      const oddIn = pick([oddOut, oddOut > 1 ? oddOut - 1 : oddOut + delta + 1]);
      cards.push({ outN: oddOut, inN: oddIn, odd: true });
      ruleDesc = `Pada empat gambar lain, jumlah titik di dalam lingkaran selalu selisih +${delta} dari titik di luar; pada opsi yang berbeda jumlahnya tidak mengikuti pola tersebut.`;
    } else {
      const targetSum = pick([5, 6, 7]);
      const outPool = shuffle([1, 2, 3, 4]).filter(n => targetSum - n >= 1 && targetSum - n <= 6).slice(0, 4);
      cards = outPool.map(outN => ({ outN, inN: targetSum - outN, odd: false }));
      const oddOut = pick([1, 2, 3]);
      const oddIn = (targetSum - oddOut) + 1;
      cards.push({ outN: oddOut, inN: oddIn, odd: true });
      ruleDesc = `Pada empat gambar lain, jumlah titik di dalam dan di luar lingkaran selalu berjumlah ${targetSum}; pada opsi yang berbeda jumlahnya menyimpang.`;
    }

    const mixed = shuffle(cards);
    const ansIdx = mixed.findIndex(c => c.odd);

    const drawCard = c => {
      let dots = '';
      for (let i = 0; i < c.inN; i++) {
        const a = ((-90 + (360 / c.inN) * i) * Math.PI) / 180;
        const r = c.inN === 1 ? 0 : 8;
        dots += `<circle cx="${(40 + r * Math.cos(a)).toFixed(1)}" cy="${(40 + r * Math.sin(a)).toFixed(1)}" r="2.6" fill="#1f3b2f"/>`;
      }
      for (let i = 0; i < c.outN; i++) {
        const a = ((-90 + (360 / c.outN) * i) * Math.PI) / 180;
        dots += `<circle cx="${(40 + 29 * Math.cos(a)).toFixed(1)}" cy="${(40 + 29 * Math.sin(a)).toFixed(1)}" r="2.8" fill="#d97706"/>`;
      }
      return svgBox(`<circle cx="40" cy="40" r="19" fill="none" stroke="#1f3b2f" stroke-width="2.6"/>${dots}`);
    };

    return {
      type: 'pg', sub: 'figural', aspek, level, isFigural: true,
      _sig: `klas:${mode}:${mixed.map(x => `${x.inN}-${x.outN}-${x.odd?1:0}`).join('|')}`,
      text: 'Empat gambar memiliki aturan jumlah titik di dalam dan di luar lingkaran yang sama. Pilih gambar yang berbeda.',
      optSvgs: mixed.map(drawCard),
      options: LETTERS.map(k => ({ k, t: '' })),
      answer: LETTERS[ansIdx],
      explanation: `${ruleDesc} Jawaban yang tepat adalah opsi ${LETTERS[ansIdx]}.`
    };
  }

  /* 3. Deret Gambar */
  function genDeret(aspek = 'Deret Gambar', level = 'Sedang') {
    const startSides = pick([3, 4, 5]);
    const sideStep = pick([1, -1]);
    const startDots = randInt(1, 3);
    const dotStep = pick([1, 2]);
    const missingIdx = pick([2, 3, 4]);
    const rotStep = pick([0, 45, 72, 90]);

    const states = Array.from({ length: 5 }, (_, k) => ({
      sides: Math.max(3, Math.min(8, startSides + k * sideStep)),
      dots: Math.max(1, Math.min(6, startDots + k * dotStep)),
      dark: k % 2 === 0,
      rot: (k * rotStep) % 360
    }));

    const drawSt = st => svgBox(`
      <g transform="translate(40,40) rotate(${st.rot}) translate(-40,-40)">
        <polygon points="${polyPts(40, 40, 27, st.sides, -90)}" fill="${st.dark ? '#f2c14e' : '#ffffff'}" stroke="#1f3b2f" stroke-width="2.8" stroke-linejoin="round"/>
        ${innerDots(st.dots, true)}
      </g>
    `);

    const ans = states[missingIdx];
    const pool = shuffle([
      { st: ans, ok: true },
      { st: { ...ans, dark: !ans.dark }, ok: false },
      { st: { ...ans, sides: ans.sides === 8 ? 7 : ans.sides + 1 }, ok: false },
      { st: { ...ans, dots: ans.dots === 6 ? 5 : ans.dots + 1 }, ok: false },
      { st: { ...ans, rot: (ans.rot + 90) % 360, dark: !ans.dark }, ok: false }
    ]);
    const ansIdx = pool.findIndex(x => x.ok);

    return {
      type: 'pg', sub: 'figural', aspek, level, isFigural: true,
      _sig: `deret:${startSides}:${sideStep}:${startDots}:${dotStep}:${missingIdx}:${rotStep}`,
      text: 'Perhatikan urutan gambar berikut lalu tentukan gambar yang tepat untuk mengisi tanda "?".',
      leadSvgs: states.map((st, i) => (i === missingIdx ? null : drawSt(st))),
      optSvgs: pool.map(x => drawSt(x.st)),
      options: LETTERS.map(k => ({ k, t: '' })),
      answer: LETTERS[ansIdx],
      explanation: `Pola deret mengikuti perubahan sisi, jumlah titik di dalam, warna selang-seling, serta rotasi ${rotStep}° per langkah; jawaban tepat adalah ${LETTERS[ansIdx]}.`
    };
  }

  /* 4. Analogi Gambar (Pecahan Putaran 1/5, 1/4, 1/3, 1/2 + Variasi Aturan) */
  const FRAC_SPECS = [
    { frac: '1/2', deg: 180, sides: 4, markerDeg: -90, desc: 'setengah putaran (1/2 × 360° = 180°)' },
    { frac: '1/4', deg: 90, sides: 4, markerDeg: -90, desc: 'seperempat putaran (1/4 × 360° = 90°)' },
    { frac: '1/3', deg: 120, sides: 3, markerDeg: -90, desc: 'sepertiga putaran (1/3 × 360° = 120°)' },
    { frac: '1/5', deg: 72, sides: 5, markerDeg: -90, desc: 'seperlima putaran (1/5 × 360° = 72°)' }
  ];

  function genAnalogi(aspek = 'Analogi Gambar', level = 'Sedang') {
    const specA = pick(FRAC_SPECS);
    const others = FRAC_SPECS.filter(x => x.frac !== specA.frac);
    const specB = pick(others);
    const dirSign = pick([1, -1]);
    const flipColor = pick([true, false]);
    const extraInner = pick([true, false]);

    const markerPt = (deg, r = 18) => {
      const rad = (deg * Math.PI) / 180;
      return { x: +(40 + r * Math.cos(rad)).toFixed(1), y: +(40 + r * Math.sin(rad)).toFixed(1) };
    };

    const drawFig = (spec, rotDeg, darkFill, hasDot) => {
      const m = markerPt(spec.markerDeg, 18);
      return svgBox(`
        <g transform="translate(40,40) rotate(${rotDeg}) translate(-40,-40)">
          <polygon points="${polyPts(40, 40, 26, spec.sides, -90)}" fill="${darkFill ? '#1f3b2f' : '#ffffff'}" stroke="#1f3b2f" stroke-width="2.8" stroke-linejoin="round"/>
          <circle cx="${m.x}" cy="${m.y}" r="4.5" fill="#f2c14e" stroke="#1f3b2f" stroke-width="1.6"/>
          ${hasDot ? `<circle cx="40" cy="40" r="4" fill="${darkFill ? '#f2c14e' : '#1f3b2f'}"/>` : ''}
        </g>
      `);
    };

    const cStartRot = randInt(0, 4) * 18;
    const cEndRot = (cStartRot + dirSign * specB.deg + 360) % 360;
    const cStartDark = pick([true, false]);
    const cEndDark = flipColor ? !cStartDark : cStartDark;
    const cStartDot = extraInner ? false : pick([true, false]);
    const cEndDot = extraInner ? true : cStartDot;

    const A = drawFig(specA, 0, true, !extraInner);
    const B = drawFig(specA, (dirSign * specA.deg + 360) % 360, flipColor ? false : true, extraInner);
    const C = drawFig(specB, cStartRot, cStartDark, cStartDot);

    const correctState = { rot: cEndRot, dark: cEndDark, dot: cEndDot };
    const distractors = [
      { rot: (cStartRot - dirSign * specB.deg + 360) % 360, dark: cEndDark, dot: cEndDot },
      { rot: cEndRot, dark: !cEndDark, dot: cEndDot },
      { rot: cEndRot, dark: cEndDark, dot: !cEndDot },
      { rot: (cStartRot + 90) % 360, dark: !cStartDark, dot: !cEndDot }
    ].filter(d => !(d.rot === correctState.rot && d.dark === correctState.dark && d.dot === correctState.dot));

    const pool = shuffle([
      { st: correctState, ok: true },
      ...sampleN(distractors, 4).map(st => ({ st, ok: false }))
    ]);
    const ansIdx = pool.findIndex(x => x.ok);
    const arahTeks = dirSign > 0 ? 'searah jarum jam' : 'berlawanan jarum jam';

    return {
      type: 'pg', sub: 'figural', aspek, level, isFigural: true,
      _sig: `analogi:${specA.frac}:${specB.frac}:${dirSign}:${flipColor}:${extraInner}:${cStartRot}`,
      text: 'Gambar pertama berubah menjadi gambar kedua dengan aturan pecahan putaran tertentu. Terapkan aturan yang sama pada gambar ketiga untuk menemukan pasangan "?".',
      analogiPair: [A, B, C],
      optSvgs: pool.map(x => drawFig(specB, x.st.rot, x.st.dark, x.st.dot)),
      options: LETTERS.map(k => ({ k, t: '' })),
      answer: LETTERS[ansIdx],
      explanation: `Aturan berputar sebesar ${specB.desc} (${arahTeks})${flipColor ? ' dengan perubahan warna isi' : ''}${extraInner ? ' serta penambahan titik tengah' : ''}; opsi tepat adalah ${LETTERS[ansIdx]}.`
    };
  }

  /* 5. Matriks Gambar (XOR, OR/Gabungan, atau Rotasi Baris) */
  const SEGS = [
    `<line x1="40" y1="14" x2="40" y2="66" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round"/>`,
    `<line x1="14" y1="40" x2="66" y2="40" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round"/>`,
    `<line x1="18" y1="18" x2="62" y2="62" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round"/>`,
    `<line x1="62" y1="18" x2="18" y2="62" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round"/>`,
    `<circle cx="40" cy="40" r="19" fill="none" stroke="#1f3b2f" stroke-width="3"/>`,
    `<rect x="33" y="33" width="14" height="14" fill="#f2c14e" stroke="#1f3b2f" stroke-width="2.2"/>`
  ];
  const maskSvg = m => svgBox(SEGS.filter((_, i) => (m >> i) & 1).join(''));

  function genMatriks(aspek = 'Matriks Gambar', level = 'Sulit') {
    const op = pick(['xor', 'or']);
    const masks = sampleN([1, 2, 4, 8, 16, 32], 6);
    const rows = [0, 1, 2].map(r => {
      const m1 = masks[(r * 2) % masks.length] | masks[(r * 2 + 1) % masks.length];
      const m2 = masks[(r * 2 + 1) % masks.length] | masks[(r * 2 + 2) % masks.length];
      const m3 = op === 'xor' ? (m1 ^ m2) : (m1 | m2);
      return { m1, m2, m3 };
    });

    const ansMask = rows[2].m3;
    const candMasks = shuffle([
      ansMask,
      rows[2].m1 ^ rows[2].m2,
      rows[2].m1 | rows[2].m2,
      rows[2].m1 & rows[2].m2,
      (ansMask ^ 3) & 63,
      (ansMask ^ 20) & 63
    ]);
    const uniqueCands = [];
    for (const m of candMasks) {
      if (!uniqueCands.some(u => u.m === m)) uniqueCands.push({ m, ok: m === ansMask });
      if (uniqueCands.length === 5) break;
    }
    while (uniqueCands.length < 5) {
      const rnd = randInt(1, 63);
      if (!uniqueCands.some(u => u.m === rnd)) uniqueCands.push({ m: rnd, ok: rnd === ansMask });
    }
    const pool = shuffle(uniqueCands);
    const ansIdx = pool.findIndex(x => x.ok);

    return {
      type: 'pg', sub: 'figural', aspek, level, isFigural: true,
      _sig: `matriks:${op}:${masks.join(',')}:${ansMask}`,
      text: op === 'xor'
        ? 'Pada setiap baris matriks 3×3 berikut, elemen yang sama pada kotak pertama dan kedua saling menghilangkan. Tentukan isi kotak "?".'
        : 'Pada setiap baris matriks 3×3 berikut, kotak ketiga merupakan gabungan seluruh elemen dari kotak pertama dan kedua. Tentukan isi kotak "?".',
      matriksGrid: {
        cols: 3,
        cells: [
          maskSvg(rows[0].m1), maskSvg(rows[0].m2), maskSvg(rows[0].m3),
          maskSvg(rows[1].m1), maskSvg(rows[1].m2), maskSvg(rows[1].m3),
          maskSvg(rows[2].m1), maskSvg(rows[2].m2), null
        ]
      },
      optSvgs: pool.map(x => maskSvg(x.m)),
      options: LETTERS.map(k => ({ k, t: '' })),
      answer: LETTERS[ansIdx],
      explanation: op === 'xor'
        ? `Elemen yang muncul bersamaan pada kolom 1 dan 2 saling menghapus; jawaban tepat adalah opsi ${LETTERS[ansIdx]}.`
        : `Kolom 3 menggabungkan seluruh elemen dari kolom 1 dan 2 pada baris yang sama; jawaban tepat adalah opsi ${LETTERS[ansIdx]}.`
    };
  }

  /* 6. Jaring-Jaring & Spasial */
  const MOTIFS = [
    { id: 'dot', label: 'lingkaran hitam', draw: s => `<circle cx="${s/2}" cy="${s/2}" r="${(s*0.23).toFixed(1)}" fill="#1f3b2f"/>` },
    { id: 'chev', label: 'panah v ke atas', draw: s => `<polyline points="${s*0.22},${s*0.72} ${s/2},${s*0.28} ${s*0.78},${s*0.72}" fill="none" stroke="#1f3b2f" stroke-width="${(s*0.11).toFixed(1)}"/>` },
    { id: 'barV', label: 'blok tegak kiri', draw: s => `<rect x="${(s*0.18).toFixed(1)}" y="${(s*0.22).toFixed(1)}" width="${(s*0.24).toFixed(1)}" height="${(s*0.56).toFixed(1)}" fill="#1f3b2f"/>` },
    { id: 'dia', label: 'belah ketupat', draw: s => `<polygon points="${s/2},${s*0.25} ${s*0.75},${s/2} ${s/2},${s*0.75} ${s*0.25},${s/2}" fill="#f2c14e" stroke="#1f3b2f" stroke-width="${(s*0.06).toFixed(1)}"/>` }
  ];

  function renderIsoCube(mTop, mFront, mRight) {
    const fFront = m => m.id === 'dot' ? `<ellipse cx="41" cy="49" rx="5.5" ry="7.5" fill="#1f3b2f"/>`
      : m.id === 'chev' ? `<polyline points="32,60 41,42 50,55" fill="none" stroke="#1f3b2f" stroke-width="4"/>`
      : m.id === 'barV' ? `<polygon points="31,32 37,35 37,61 31,58" fill="#1f3b2f"/>`
      : `<polygon points="41,40 47,48 41,57 35,49" fill="#f2c14e" stroke="#1f3b2f" stroke-width="1.5"/>`;
    const fRight = m => m.id === 'dot' ? `<ellipse cx="69" cy="49" rx="5.5" ry="7.5" fill="#1f3b2f"/>`
      : m.id === 'chev' ? `<polyline points="60,55 69,42 78,60" fill="none" stroke="#1f3b2f" stroke-width="4"/>`
      : m.id === 'barV' ? `<polygon points="59,41 65,38 65,64 59,67" fill="#1f3b2f"/>`
      : `<polygon points="69,40 75,49 69,57 63,48" fill="#f2c14e" stroke="#1f3b2f" stroke-width="1.5"/>`;
    const fTop = m => m.id === 'dot' ? `<ellipse cx="55" cy="24" rx="7" ry="4.5" fill="#1f3b2f"/>`
      : m.id === 'chev' ? `<polyline points="45,26 55,17 65,24" fill="none" stroke="#1f3b2f" stroke-width="3.5"/>`
      : m.id === 'barV' ? `<polygon points="43,22 49,19 61,25 55,28" fill="#1f3b2f"/>`
      : `<polygon points="55,18 63,24 55,30 47,24" fill="#f2c14e" stroke="#1f3b2f" stroke-width="1.5"/>`;
    return `<svg viewBox="0 0 110 92" width="96" height="80" style="display:block" aria-hidden="true">
      <polygon points="55,10 83,24 55,38 27,24" fill="#ffffff" stroke="#1f3b2f" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="27,24 55,38 55,74 27,60" fill="#f1f5f9" stroke="#1f3b2f" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="55,38 83,24 83,60 55,74" fill="#e2e8f0" stroke="#1f3b2f" stroke-width="2" stroke-linejoin="round"/>
      ${fTop(mTop)}${fFront(mFront)}${fRight(mRight)}
    </svg>`;
  }

  function renderNet(cells, S = 18) {
    const sqs = [
      { key: 'top', x: S, y: 0 }, { key: 'left', x: 0, y: S },
      { key: 'front', x: S, y: S }, { key: 'right', x: 2 * S, y: S },
      { key: 'bottom', x: S, y: 2 * S }, { key: 'back', x: S, y: 3 * S }
    ];
    return `<svg viewBox="0 0 ${3 * S} ${4 * S}" width="${3 * S}" height="${4 * S}" style="display:block;margin:0 auto" aria-hidden="true">${
      sqs.map(sq => `<rect x="${sq.x}" y="${sq.y}" width="${S}" height="${S}" fill="#fff" stroke="#1f3b2f" stroke-width="1.4"/>${cells[sq.key] ? `<g transform="translate(${sq.x},${sq.y})">${cells[sq.key].draw(S)}</g>` : ''}`).join('')
    }</svg>`;
  }

  function genSpasial(aspek = 'Jaring-Jaring & Spasial', level = 'Sulit') {
    const [mTop, mFront, mRight] = shuffle(MOTIFS).slice(0, 3);
    const pool = shuffle([
      { net: { top: mTop, front: mFront, right: mRight }, ok: true },
      { net: { top: mFront, front: mTop, right: mRight }, ok: false },
      { net: { top: mTop, front: mRight, right: mFront }, ok: false },
      { net: { top: mRight, front: mFront, right: mTop }, ok: false },
      { net: { top: mTop, front: mFront, left: mRight }, ok: false }
    ]);
    const ansIdx = pool.findIndex(x => x.ok);
    return {
      type: 'pg', sub: 'figural', aspek, level, isFigural: true,
      _sig: `spasial:${mTop.id}:${mFront.id}:${mRight.id}:${ansIdx}`,
      text: 'Tentukan jaring-jaring yang jika dilipat membentuk kubus dengan posisi motif sisi atas, depan, dan kanan sesuai gambar berikut.',
      cubeLead: renderIsoCube(mTop, mFront, mRight),
      optSvgs: pool.map(x => renderNet(x.net, 18)),
      options: LETTERS.map(k => ({ k, t: '' })),
      answer: LETTERS[ansIdx],
      explanation: `Sisi atas bermotif ${mTop.label}, depan ${mFront.label}, dan kanan ${mRight.label}; susunan lipatan yang tepat adalah opsi ${LETTERS[ansIdx]}.`
    };
  }

  function genByAspek(aspek, level = 'Sedang') {
    const low = String(aspek || '').toLowerCase();
    if (low.includes('putar') || low.includes('cermin')) return genRotMir(aspek, level);
    if (low.includes('klasifikasi')) return genKlasifikasi(aspek, level);
    if (low.includes('deret')) return genDeret(aspek, level);
    if (low.includes('analogi')) return genAnalogi(aspek, level);
    if (low.includes('matriks') || low.includes('persepsi')) return genMatriks(aspek, level);
    if (low.includes('jaring') || low.includes('spasial')) return genSpasial(aspek, level);
    return pick([genRotMir, genKlasifikasi, genDeret, genAnalogi, genMatriks, genSpasial])(aspek, level);
  }

  function generateBatch(n = 5, aspekList = null, levelList = null) {
    const out = [];
    const seen = new Set();
    for (let i = 0; i < n; i++) {
      const asp = aspekList && aspekList.length ? aspekList[i % aspekList.length] : ASP[i % ASP.length];
      const lvl = levelList && levelList.length ? levelList[i % levelList.length] : 'Sedang';
      let item = genByAspek(asp, lvl);
      for (let tries = 0; tries < 12 && item._sig && seen.has(item._sig); tries++) {
        item = genByAspek(asp, lvl);
      }
      if (item._sig) seen.add(item._sig);
      out.push(item);
    }
    return out;
  }

  function renderLead(q) {
    if (!q || !q.isFigural) return '';
    if (q.cubeLead) {
      return `<div style="margin:8px 0;display:inline-block;padding:6px;border:1.5px solid #334155;border-radius:8px;background:#f8fafc">${q.cubeLead}</div>`;
    }
    if (Array.isArray(q.leadSvgs)) {
      return `<div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0">${q.leadSvgs.map(s =>
        `<div style="width:76px;height:76px;border:${s ? '1.5px solid #334155' : '1.5px dashed #64748b'};display:flex;align-items:center;justify-content:center;background:#fff;font-weight:700">${s || '?'}</div>`
      ).join('')}</div>`;
    }
    if (Array.isArray(q.analogiPair)) {
      const [a, b, c] = q.analogiPair;
      const box = s => `<div style="width:76px;height:76px;border:1.5px solid #334155;display:flex;align-items:center;justify-content:center;background:#fff">${s}</div>`;
      return `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0">${box(a)}<b>:</b>${box(b)}<b>=</b>${box(c)}<b>:</b><div style="width:76px;height:76px;border:1.5px dashed #64748b;display:flex;align-items:center;justify-content:center;background:#f8fafc;font-weight:700">?</div></div>`;
    }
    if (q.matriksGrid) {
      const cols = q.matriksGrid.cols || 3;
      return `<div style="display:inline-grid;grid-template-columns:repeat(${cols},76px);gap:6px;margin:8px 0">${q.matriksGrid.cells.map(s =>
        `<div style="width:76px;height:76px;border:${s ? '1.5px solid #334155' : '1.5px dashed #64748b'};display:flex;align-items:center;justify-content:center;background:${s ? '#fff' : '#f8fafc'};font-weight:700">${s || '?'}</div>`
      ).join('')}</div>`;
    }
    return '';
  }

  function renderOptionsGrid(q) {
    if (!q || !q.isFigural || !Array.isArray(q.optSvgs)) return '';
    return `<div style="display:flex;flex-wrap:wrap;gap:10px;margin:8px 0">${q.optSvgs.map((s, i) =>
      `<div style="text-align:center"><div style="width:76px;height:76px;border:1.5px solid #334155;display:flex;align-items:center;justify-content:center;background:#fff">${s}</div><div style="font-size:12px;font-weight:700;margin-top:2px">${LETTERS[i]}</div></div>`
    ).join('')}</div>`;
  }

  function fullBlockHTML(q) {
    return renderLead(q) + renderOptionsGrid(q);
  }

  window.addEventListener('load', () => {
    if (typeof window.paperHTML === 'function') {
      const origPaper = window.paperHTML;
      window.paperHTML = function() {
        const html = origPaper.apply(this, arguments);
        if (!Array.isArray(S.q) || !S.q.some(q => q && q.isFigural)) return html;
        const wrap = document.createElement('div');
        wrap.innerHTML = html;
        const qs = wrap.querySelectorAll('.q');
        const figList = S.q.filter(q => q && q.isFigural);
        qs.forEach(el => {
          const fq = figList.find(q => q && !q._rendered && el.textContent.includes(q.text.slice(0, 35)));
          if (fq) {
            fq._rendered = true;
            const box = document.createElement('div');
            box.innerHTML = fullBlockHTML(fq);
            el.appendChild(box);
          }
        });
        S.q.forEach(q => { if (q) delete q._rendered; });
        return wrap.innerHTML;
      };
    }

    if (typeof window.ed === 'function') {
      const origEd = window.ed;
      window.ed = function() {
        origEd.apply(this, arguments);
        const edEl = document.querySelector('#editor');
        if (!edEl || !Array.isArray(S.q)) return;
        const cards = edEl.children;
        S.q.forEach((q, i) => {
          if (q && q.isFigural && cards[i] && !cards[i].querySelector('.fig-preview')) {
            const box = document.createElement('div');
            box.className = 'fig-preview rounded-lg bg-slate-50 p-2';
            box.innerHTML = fullBlockHTML(q);
            cards[i].insertBefore(box, cards[i].children[2] || null);
          }
        });
      };
    }
  });

  return { ASP, generateBatch, renderLead, renderOptionsGrid, fullBlockHTML };
})();