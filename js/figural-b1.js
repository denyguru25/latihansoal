// FILE: js/figural-b1.js | Bagian 1: Perputaran-Pencerminan & Klasifikasi (5 opsi A-E)
const FiguralB1 = (() => {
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

  const svgWrap = (inner, uid = '') =>
    `<svg viewBox="0 0 80 80" width="80" height="80" aria-hidden="true">${inner}</svg>`;

  /* =========================================================================
     BAGIAN 1A: PERPUTARAN & PENCERMINAN (5 Gambar: 4 Putaran + 1 Cermin)
     Semua bentuk dasar di bawah ini bersifat KIRAL (asimetris murni),
     sehingga rotasi berapa pun tidak pernah sama dengan hasil pencerminan.
     ========================================================================= */
  const CHIRAL_GLYPHS = [
    {
      name: 'Kunci Siku',
      draw: () => `
        <path d="M24 58 V24 H54 V34 H36 V42 H46 V50 H36 V58 Z"
              fill="#1f3b2f" stroke="#1f3b2f" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="52" cy="52" r="5" fill="#f2c14e" stroke="#1f3b2f" stroke-width="2"/>
      `
    },
    {
      name: 'Bendera Bercabang',
      draw: () => `
        <line x1="25" y1="62" x2="25" y2="18" stroke="#1f3b2f" stroke-width="4" stroke-linecap="round"/>
        <polygon points="25,18 58,27 25,36" fill="#f2c14e" stroke="#1f3b2f" stroke-width="2.2" stroke-linejoin="round"/>
        <line x1="25" y1="48" x2="42" y2="48" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="42" cy="48" r="3.5" fill="#1f3b2f"/>
      `
    },
    {
      name: 'Segitiga Siku Bertanda',
      draw: () => `
        <polygon points="22,58 58,58 22,20" fill="none" stroke="#1f3b2f" stroke-width="3.2" stroke-linejoin="round"/>
        <polygon points="22,58 37,58 22,42" fill="#1f3b2f"/>
        <circle cx="46" cy="28" r="4.5" fill="#f2c14e" stroke="#1f3b2f" stroke-width="2"/>
      `
    },
    {
      name: 'Panah Kait',
      draw: () => `
        <path d="M24 54 C24 32, 34 24, 54 24" fill="none" stroke="#1f3b2f" stroke-width="3.8" stroke-linecap="round"/>
        <polyline points="46,17 55,24 46,31" fill="none" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="20" y="50" width="12" height="10" rx="2" fill="#f2c14e" stroke="#1f3b2f" stroke-width="2"/>
        <line x1="38" y1="36" x2="48" y2="46" stroke="#1f3b2f" stroke-width="3" stroke-linecap="round"/>
      `
    },
    {
      name: 'Batang Z-Asimetris',
      draw: () => `
        <polyline points="20,24 42,24 38,56 60,56" fill="none" stroke="#1f3b2f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="20" cy="24" r="4.5" fill="#f2c14e" stroke="#1f3b2f" stroke-width="2"/>
        <polygon points="56,42 64,42 60,34" fill="#1f3b2f"/>
      `
    },
    {
      name: 'Jangkar Sisi',
      draw: () => `
        <path d="M40 18 V58 M24 44 C24 56, 56 56, 56 44" fill="none" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round"/>
        <polygon points="40,18 54,25 40,32" fill="#f2c14e" stroke="#1f3b2f" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="24" cy="40" r="4" fill="#1f3b2f"/>
      `
    }
  ];

  function renderTransformedGlyph(glyph, rotDeg, mirror) {
    // Jika mirror=true: cerminkan sumbu-Y (scale(-1,1)) lalu rotasikan rotDeg
    const sx = mirror ? -1 : 1;
    return svgWrap(`
      <g transform="translate(40,40) rotate(${rotDeg}) scale(${sx},1) translate(-40,-40)">
        ${glyph.draw()}
      </g>
    `);
  }

  function makeRotMirQuestion(glyph) {
    // 4 sudut rotasi berbeda dari kelipatan 45° atau 30° agar variasi orientasi kaya
    const anglePool = pick([
      [0, 75, 150, 225, 300],
      [15, 95, 175, 255, 325],
      [0, 90, 180, 270, 45],
      [20, 110, 200, 290, 145]
    ]);
    const chosenAngles = sampleN(anglePool, 5);
    const mirrorAngle = chosenAngles[4];

    const items = shuffle([
      { rot: chosenAngles[0], mirror: false },
      { rot: chosenAngles[1], mirror: false },
      { rot: chosenAngles[2], mirror: false },
      { rot: chosenAngles[3], mirror: false },
      { rot: mirrorAngle, mirror: true }
    ]);

    const ansIndex = items.findIndex(x => x.mirror);
    const optionNotes = items.map(x =>
      x.mirror ? `Cermin + ${x.rot}°` : `Putar ${x.rot}°`
    );

    return {
      tag: `Rotasi vs Cermin • ${glyph.name}`,
      prompt: 'Empat gambar merupakan hasil perputaran dari objek yang sama, sedangkan satu gambar merupakan hasil pencerminan. Manakah gambar hasil pencerminan tersebut?',
      svgs: items.map(x => renderTransformedGlyph(glyph, x.rot, x.mirror)),
      ansIndex,
      optionNotes,
      rule: `Keempat gambar lainnya hanya diputar pada bidang datar, sedangkan opsi ${String.fromCharCode(65 + ansIndex)} telah dicerminkan (posisi elemen kiri-kanan terbalik meski diputar ${mirrorAngle}°).`
    };
  }

  /* =========================================================================
     BAGIAN 1B: KLASIFIKASI GAMBAR (5 Gambar: 4 Satu Aturan + 1 Berbeda)
     ========================================================================= */

  // Helper menggambar poligon beraturan sisi n di pusat (cx, cy) jari-jari r
  function polyPoints(cx, cy, r, sides, startDeg = -90) {
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const a = ((startDeg + (360 / sides) * i) * Math.PI) / 180;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return pts.join(' ');
  }

  // Helper meletakkan n titik kecil melingkar di dalam atau luar pusat
  function ringDots(cx, cy, radius, count, fill = '#1f3b2f', rDot = 2.6) {
    if (count <= 0) return '';
    if (count === 1 && radius === 0) {
      return `<circle cx="${cx}" cy="${cy}" r="${rDot}" fill="${fill}"/>`;
    }
    let s = '';
    for (let i = 0; i < count; i++) {
      const a = ((-90 + (360 / count) * i) * Math.PI) / 180;
      const x = (cx + radius * Math.cos(a)).toFixed(1);
      const y = (cy + radius * Math.sin(a)).toFixed(1);
      s += `<circle cx="${x}" cy="${y}" r="${rDot}" fill="${fill}"/>`;
    }
    return s;
  }

  // Aturan Klasifikasi 1: Selisih titik dalam & luar selalu tetap (misal: dalam = luar + 1)
  function makeKlasDotDiff() {
    const mode = pick(['inPlus1', 'equal']);
    const outCounts = shuffle([1, 2, 3, 4]);
    const cards = [];

    for (let i = 0; i < 4; i++) {
      const outN = outCounts[i];
      const inN = mode === 'inPlus1' ? outN + 1 : outN;
      cards.push({ outN, inN, odd: false });
    }
    // Pembeda
    const oddOut = pick([1, 2, 3]);
    const oddIn = mode === 'inPlus1' ? oddOut : oddOut + 2;
    cards.push({ outN: oddOut, inN: oddIn, odd: true });

    const mixed = shuffle(cards);
    const ansIndex = mixed.findIndex(c => c.odd);

    return {
      tag: 'Hubungan Titik Dalam-Luar',
      prompt: 'Empat gambar mengikuti aturan jumlah titik dalam dan titik luar yang sama. Manakah yang berbeda?',
      svgs: mixed.map(c => svgWrap(`
        <circle cx="40" cy="40" r="19" fill="none" stroke="#1f3b2f" stroke-width="2.6"/>
        ${ringDots(40, 40, c.inN === 1 ? 0 : 7.5, c.inN, '#1f3b2f', 2.6)}
        ${ringDots(40, 40, 29, c.outN, '#d97706', 2.8)}
      `)),
      ansIndex,
      optionNotes: mixed.map(c => `Dalam ${c.inN}, luar ${c.outN}`),
      rule: mode === 'inPlus1'
        ? 'Pada 4 gambar lain, jumlah titik di dalam lingkaran selalu lebih banyak 1 daripada titik di luar lingkaran.'
        : 'Pada 4 gambar lain, jumlah titik di dalam lingkaran selalu sama dengan jumlah titik di luar lingkaran.'
    };
  }

  // Aturan Klasifikasi 2: Jumlah sisi poligon = jumlah garis/jari-jari di dalamnya
  function makeKlasSidesLines() {
    const sidesPool = [3, 4, 5, 6];
    const cards = sidesPool.map(s => ({ sides: s, lines: s, odd: false }));
    const oddSides = pick([3, 4, 5, 6]);
    const oddLines = oddSides === 3 ? 5 : oddSides - 1;
    cards.push({ sides: oddSides, lines: oddLines, odd: true });

    const mixed = shuffle(cards);
    const ansIndex = mixed.findIndex(c => c.odd);

    return {
      tag: 'Jumlah Sisi & Garis',
      prompt: 'Perhatikan hubungan antara banyak sisi bangun dan banyak garis di dalamnya. Tentukan satu gambar yang berbeda:',
      svgs: mixed.map((c, idx) => {
        const rot = idx * 15;
        let spokes = '';
        for (let k = 0; k < c.lines; k++) {
          const a = ((-90 + rot + (360 / c.lines) * k) * Math.PI) / 180;
          const x2 = (40 + 11 * Math.cos(a)).toFixed(1);
          const y2 = (40 + 11 * Math.sin(a)).toFixed(1);
          spokes += `<line x1="40" y1="40" x2="${x2}" y2="${y2}" stroke="#d97706" stroke-width="2.4" stroke-linecap="round"/>`;
        }
        return svgWrap(`
          <polygon points="${polyPoints(40, 40, 27, c.sides, -90 + rot)}"
                   fill="none" stroke="#1f3b2f" stroke-width="2.8" stroke-linejoin="round"/>
          ${spokes}
          <circle cx="40" cy="40" r="2.5" fill="#1f3b2f"/>
        `);
      }),
      ansIndex,
      optionNotes: mixed.map(c => `${c.sides} sisi, ${c.lines} garis`),
      rule: 'Pada 4 gambar lainnya, banyaknya garis dari pusat selalu sama dengan banyaknya sisi bangun luar.'
    };
  }

  // Aturan Klasifikasi 3: Posisi titik penanda terhadap arah panah (selalu di sisi kanan/kiri panah)
  function makeKlasArrowDotSide() {
    const targetSide = pick(['kanan', 'kiri']); // relatif terhadap arah panah menghadap
    const angles = shuffle([0, 45, 90, 135, 180, 225, 270, 315]).slice(0, 5);
    const oddIdx = randInt(0, 4);

    const cards = angles.map((ang, i) => {
      const isOdd = i === oddIdx;
      const side = isOdd ? (targetSide === 'kanan' ? 'kiri' : 'kanan') : targetSide;
      // Panah default menghadap ke atas (0°): sisi kanan di x=54, sisi kiri di x=26
      const dotX = side === 'kanan' ? 54 : 26;
      return {
        ang,
        side,
        odd: isOdd,
        svg: svgWrap(`
          <g transform="translate(40,40) rotate(${ang}) translate(-40,-40)">
            <line x1="40" y1="60" x2="40" y2="20" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round"/>
            <polyline points="30,30 40,19 50,30" fill="none" stroke="#1f3b2f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="${dotX}" cy="44" r="5" fill="#f2c14e" stroke="#1f3b2f" stroke-width="2"/>
          </g>
        `)
      };
    });

    return {
      tag: 'Orientasi Relatif',
      prompt: 'Amati posisi titik kuning terhadap arah panah pada setiap gambar. Mana yang tidak mengikuti aturan?',
      svgs: cards.map(c => c.svg),
      ansIndex: oddIdx,
      optionNotes: cards.map(c => `Sisi ${c.side} panah`),
      rule: `Jika kita menghadap searah ujung panah, titik kuning pada 4 gambar lain selalu berada di sisi ${targetSide} panah, sedangkan opsi ${String.fromCharCode(65 + oddIdx)} berada di sisi sebaliknya.`
    };
  }

  // Aturan Klasifikasi 4: Bangun gelap bersudut genap vs bangun putih bersudut ganjil (konsistensi 2 atribut)
  function makeKlasParityFill() {
    // Aturan: gelap -> sisi genap (4 atau 6), putih -> sisi ganjil (3 atau 5)
    const valid = shuffle([
      { sides: 4, dark: true, odd: false },
      { sides: 6, dark: true, odd: false },
      { sides: 3, dark: false, odd: false },
      { sides: 5, dark: false, odd: false }
    ]);
    const invalid = pick([
      { sides: 3, dark: true, odd: true },
      { sides: 5, dark: true, odd: true },
      { sides: 4, dark: false, odd: true },
      { sides: 6, dark: false, odd: true }
    ]);
    const mixed = shuffle([...valid, invalid]);
    const ansIndex = mixed.findIndex(c => c.odd);

    return {
      tag: 'Kombinasi Warna & Sudut',
      prompt: 'Empat gambar memiliki keterkaitan konsisten antara warna isian dan banyak sudutnya. Tentukan yang berbeda:',
      svgs: mixed.map((c, idx) => svgWrap(`
        <polygon points="${polyPoints(40, 40, 25, c.sides, -90 + idx * 12)}"
                 fill="${c.dark ? '#1f3b2f' : '#ffffff'}"
                 stroke="#1f3b2f" stroke-width="3" stroke-linejoin="round"/>
      `)),
      ansIndex,
      optionNotes: mixed.map(c => `${c.sides} sudut, ${c.dark ? 'gelap' : 'putih'}`),
      rule: 'Pada 4 gambar lain, bangun berwarna gelap selalu bersudut genap (4 atau 6) dan bangun putih selalu bersudut ganjil (3 atau 5).'
    };
  }

  function generateSheet(nRotMir = 4, nKlas = 4) {
    const glyphs = sampleN(CHIRAL_GLYPHS, Math.min(nRotMir, CHIRAL_GLYPHS.length));
    while (glyphs.length < nRotMir) glyphs.push(pick(CHIRAL_GLYPHS));

    const klasGens = [
      makeKlasDotDiff,
      makeKlasSidesLines,
      makeKlasArrowDotSide,
      makeKlasParityFill
    ];

    return {
      rotmir: glyphs.map(g => makeRotMirQuestion(g)),
      klas: Array.from({ length: nKlas }, (_, i) => klasGens[i % klasGens.length]())
    };
  }

  return { generateSheet };
})();