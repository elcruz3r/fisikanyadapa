/** C2. Grafik tegangan–regangan — 7 bentuk soal (docs/outline-bank-soal.md). */
import type { Pt } from '../../../core/plot';
import type { SceneItem, V2 } from '../../../core/scene';
import type { Example } from '../../types';
import { bahan } from '../bahan';

const r = String.raw;

const BAJA = bahan('baja');
const TEMBAGA = bahan('tembaga');
const ALU = bahan('aluminium');

/* ---------- grafik skematis (scene): sumbu tanpa skala regangan ---------- */

/** Titik-titik kurva y = f(x) pada [x0, x1]. */
const samp = (f: (x: number) => number, x0: number, x1: number, n = 24): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / n;
    return [x, f(x)] as V2;
  });

/** Kurva sebagai rangkaian segmen garis pendek. */
const curve = (pts: V2[], color = 'var(--c)', width = 3): SceneItem[] =>
  pts.slice(1).map((p, i) => ({ t: 'line', a: pts[i], b: p, color, width }));

/** Sumbu σ (tegak) dan ε (mendatar) dengan kepala panah sederhana. */
const axes = (x1: number, y1: number, yl = r`\sigma`, xl = r`\varepsilon`): SceneItem[] => {
  const ax = { color: 'var(--axis)', width: 1.6 };
  return [
    { t: 'line', a: [0, 0], b: [x1, 0], ...ax },
    { t: 'line', a: [0, 0], b: [0, y1], ...ax },
    { t: 'line', a: [x1 - 0.28, 0.16], b: [x1, 0], ...ax },
    { t: 'line', a: [x1 - 0.28, -0.16], b: [x1, 0], ...ax },
    { t: 'line', a: [-0.16, y1 - 0.28], b: [0, y1], ...ax },
    { t: 'line', a: [0.16, y1 - 0.28], b: [0, y1], ...ax },
    { t: 'label', p: [x1 + 0.4, -0.05], tex: xl, size: 15 },
    { t: 'label', p: [0.15, y1 + 0.4], tex: yl, size: 15 },
    { t: 'label', p: [-0.35, -0.35], tex: 'O', size: 13, color: 'var(--onv)' },
  ];
};

const dot = (p: V2, label: string, at: V2, color = 'var(--on)'): SceneItem[] => [
  { t: 'point', p, color },
  { t: 'label', p: at, tex: label, size: 14, color },
];

/** Bézier kuadrat (untuk lengkung halus antara batas proporsional dan titik luluh). */
const bez = (a: V2, c: V2, b: V2, n = 12): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]] as V2;
  });

// elastisitas-kurva-01: baja lunak (skematis; σ dalam ratusan MPa)
const A01: V2 = [1.5, 2];
const C01: V2 = [2.6, 2.5];
const CTRL01: V2 = [1.875, 2.5];
const B01 = bez(A01, CTRL01, C01, 2)[1];
const D01: V2 = [7, 5];
const E01: V2 = [9.4, 4.2];
const PTS01: V2[] = [
  [0, 0],
  ...bez(A01, CTRL01, C01),
  [3.8, 2.5],
  ...samp((x) => 2.5 + 2.5 * (1 - ((7 - x) / 3.2) ** 2), 3.8, 7),
  ...samp((x) => 5 - 0.8 * ((x - 7) / 2.4) ** 2, 7, 9.4, 16),
];

// elastisitas-kurva-05: logam ulet tanpa titik luluh tegas (skematis)
const f05 = (x: number) =>
  x <= 1.6 ? 1.5 * x : x <= 6.5 ? 4.4 - 2 * ((6.5 - x) / 4.9) ** 3.675 : 4.4 - 0.6 * ((x - 6.5) / 2.1) ** 2;
const P05: V2 = [1.6, f05(1.6)];
const Q05: V2 = [2.2, f05(2.2)];
const R05: V2 = [6.5, f05(6.5)];
const S05: V2 = [8.6, f05(8.6)];

// elastisitas-kurva-02: aluminium (E = 70 GPa, pendekatan); ε dalam 10⁻³, σ dalam MPa
const E02 = ALU.E / 1e9; // MPa per 10⁻³
const f02 = (x: number) => (x <= 1.2 ? E02 * x : 84 + 26 * (1 - Math.exp((-(x - 1.2) * E02) / 26)));

// elastisitas-kurva-07: tembaga (E = 110 GPa, pendekatan); ε dalam 10⁻³, σ dalam MPa
const E07 = TEMBAGA.E / 1e9;
const TAU07 = 48.4 / (E07 - 4);
const f07 = (x: number) => (x <= 0.6 ? E07 * x : 66 + 48.4 * (1 - Math.exp(-(x - 0.6) / TAU07)) + 4 * (x - 0.6));
const SIG07 = f07(5);
const EPS07 = 5 - SIG07 / E07; // regangan sisa (10⁻³)
const PTS07: Pt[] = [0, ...Array.from({ length: 121 }, (_, i) => 0.6 + (4.4 * i) / 120)].map((x) => [x, f07(x)]);

// elastisitas-kurva-03: tiga bahan uji (ε dalam %, σ dalam MPa)
const P03: Pt[] = [
  [0, 0],
  [0.5, 400],
];
const Q03: Pt[] = [
  [0, 0],
  ...Array.from({ length: 36 }, (_, i) => {
    const x = 0.5 + (3.5 * i) / 35;
    return [x, 200 + 100 * (1 - ((4 - x) / 3.5) ** 2)] as Pt;
  }),
  ...Array.from({ length: 10 }, (_, i) => {
    const x = 4 + (2 * (i + 1)) / 10;
    return [x, 300 - 40 * ((x - 4) / 2) ** 2] as Pt;
  }),
];
const R03: Pt[] = [
  [0, 0],
  ...Array.from({ length: 21 }, (_, i) => {
    const x = 1 + (2 * i) / 20;
    return [x, 100 + 50 * (1 - ((3 - x) / 2) ** 2)] as Pt;
  }),
  [3.25, 147.5],
  [3.5, 140],
];

export const SOAL: Example[] = [
  {
    id: 'elastisitas-kurva-01',
    sub: 'kurva',
    lv: 1,
    form: 'JD',
    type: 'Titik dan daerah pada grafik tegangan–regangan',
    q: r`Grafik berikut adalah hasil uji tarik batang <b>baja lunak</b> sampai putus (skematis: sumbu regangan tidak berskala, daerah elastis digambar lebih lebar agar terlihat). Tegangan luluh baja sekitar $250\un{MPa}$ dan tegangan maksimumnya sekitar $500\un{MPa}$ (nilai pendekatan). Jodohkan setiap titik atau daerah dengan namanya.`,
    scene: {
      aria: 'Grafik tegangan terhadap regangan baja lunak: garis lurus O ke A, melengkung ke B dan C, mendatar (luluh), naik sampai puncak D, lalu turun ke titik patah E',
      r: [-1.4, 10.8, -0.8, 6.5],
      items: [
        ...axes(10.2, 5.7, r`\sigma\,(\mathrm{MPa})`),
        { t: 'line', a: [0, 2.5], b: C01, dash: true, width: 1.2, color: 'var(--ol)' },
        { t: 'line', a: [0, 5], b: D01, dash: true, width: 1.2, color: 'var(--ol)' },
        { t: 'label', p: [-0.6, 2.5], tex: '250', size: 12, color: 'var(--onv)' },
        { t: 'label', p: [-0.6, 5], tex: '500', size: 12, color: 'var(--onv)' },
        ...curve(PTS01),
        ...dot(A01, 'A', [1.15, 2.3]),
        ...dot(B01, 'B', [1.62, 2.75]),
        ...dot(C01, 'C', [2.75, 2.95]),
        ...dot(D01, 'D', [7, 5.4]),
        ...dot(E01, 'E', [9.8, 4.35]),
      ],
    },
    pairs: [
      [r`Titik A`, r`Batas proporsional: ujung bagian lurus, sampai titik ini $\sigma = E\varepsilon$`],
      [r`Titik B`, r`Batas elastis: bila beban dilepas sebelum titik ini, batang kembali ke panjang semula`],
      [r`Titik C`, r`Titik luluh: regangan bertambah besar walaupun tegangan hampir tidak naik`],
      [r`Daerah B sampai E`, r`Daerah plastis: batang berubah panjang secara permanen`],
      [r`Titik D`, r`Tegangan maksimum (kekuatan tarik) yang dapat ditahan bahan`],
      [r`Titik E`, r`Titik patah: batang putus`],
    ],
    known: [
      [r`Bahan`, r`baja lunak (ulet)`],
      [r`Nilai pendekatan`, r`$\sigma_\text{luluh} \approx 250\un{MPa}$, $\sigma_\text{maks} \approx 500\un{MPa}$`],
    ],
    asked: [r`Nama setiap titik dan daerah`],
    steps: [
      r`<b>O–A</b> lurus: tegangan sebanding regangan (hukum Hooke). Ujung bagian lurus, A, adalah <b>batas proporsional</b>; kemiringan O–A adalah modulus Young.`,
      r`<b>A–B</b> sedikit melengkung tetapi masih elastis. B adalah <b>batas elastis</b>: sampai titik ini beban yang dilepas tidak meninggalkan perubahan bentuk.`,
      r`<b>C</b> adalah <b>titik luluh</b>: setelahnya grafik hampir mendatar, batang "mengalir" (memanjang banyak) pada tegangan sekitar $250\un{MPa}$.`,
      r`Setelah B, perubahan panjang bersifat <b>permanen</b>: seluruh bagian B–E adalah daerah plastis.`,
      r`<b>D</b> adalah puncak grafik, <b>tegangan maksimum</b> (kekuatan tarik), sekitar $500\un{MPa}$. Setelah D batang menyempit di satu tempat (<i>necking</i>, penyempitan leher) sehingga tegangan yang dihitung dengan luas awal turun.`,
      r`<b>E</b> adalah <b>titik patah</b>: batang putus.`,
    ],
    answer: r`A batas proporsional; B batas elastis; C titik luluh; B–E daerah plastis; D tegangan maksimum; E titik patah.`,
    quick: r`Urutannya selalu: proporsional → elastis → luluh → (plastis) → maksimum → patah. Untuk banyak logam, A, B, dan C sangat berdekatan.`,
    mistakes: r`Menganggap D (puncak grafik) sebagai titik patah. Pada logam ulet, batang justru putus di E, setelah tegangan turun dari puncaknya.`,
    tips: r`Tabel bahan sering menyebut tegangan maksimum D sebagai "tegangan patah" atau "kekuatan tarik", karena itulah tegangan terbesar yang bisa ditahan sebelum putus.`,
  },
  {
    id: 'elastisitas-kurva-02',
    sub: 'kurva',
    lv: 2,
    form: 'GR',
    type: 'Modulus Young dari kemiringan grafik σ–ε',
    q: r`Grafik menunjukkan awal kurva tegangan–regangan sebuah kawat logam. Bagian lurusnya melalui titik $(1{,}0\times10^{-3};\ 70\un{MPa})$ dan berakhir di titik A (batas proporsional). (a) Tentukan modulus Young kawat. (b) Dengan tabel sifat bahan (nilai pendekatan), kawat itu terbuat dari apa? (c) Bila kawat sepanjang $1{,}5\un{m}$ ini diberi tegangan $42\un{MPa}$, berapa pertambahan panjangnya?`,
    plot: {
      aria: 'Grafik tegangan terhadap regangan: garis lurus dari titik asal melalui (1,0×10⁻³; 70 MPa) sampai A (1,2×10⁻³; 84 MPa), lalu melengkung landai',
      x: { label: r`\varepsilon`, unit: r`\times10^{-3}`, min: 0, max: 3 },
      y: { label: r`\sigma`, unit: 'MPa', min: 0, max: 120 },
      series: [{ kind: 'line', f: f02, n: 240 }],
      annots: [
        { x: 1, y: 70, label: r`(1{,}0;\ 70)`, dx: 40, dy: 8 },
        { x: 1.2, y: f02(1.2), label: 'A', dx: -12, dy: -16 },
      ],
    },
    known: [
      [r`Titik pada bagian lurus`, r`$\varepsilon = 1{,}0\times10^{-3}$, $\sigma = 70\un{MPa} = 7{,}0\times10^{7}\Pa$`],
      [r`$L_0$ (c)`, r`$1{,}5\un{m}$, $\sigma = 42\un{MPa}$`],
    ],
    asked: [r`(a) $E$`, r`(b) Bahan`, r`(c) $\Delta L$`],
    steps: [
      r`(a) Pada bagian lurus berlaku $\sigma = E\varepsilon$, jadi $E$ = kemiringan: $E = \dfrac{\Delta\sigma}{\Delta\varepsilon} = \dfrac{7{,}0\times10^{7} - 0}{1{,}0\times10^{-3} - 0} = 7{,}0\times10^{10}\Pa = 70\GPa$.`,
      r`(b) $E \approx 70\GPa$ cocok dengan nilai pendekatan <b>aluminium</b>.`,
      r`(c) $42\un{MPa}$ masih di bawah A ($84\un{MPa}$), jadi masih di bagian lurus: $\varepsilon = \dfrac{\sigma}{E} = \dfrac{4{,}2\times10^{7}}{7{,}0\times10^{10}} = 6{,}0\times10^{-4}$, sehingga $\Delta L = \varepsilon L_0 = (6{,}0\times10^{-4})(1{,}5) = 9{,}0\times10^{-4}\un{m} = 0{,}9\un{mm}$.`,
    ],
    answer: r`(a) $E = 7{,}0\times10^{10}\Pa$; (b) aluminium; (c) $\Delta L = 0{,}9\un{mm}$.`,
    numeric: { value: 7e10, unit: 'Pa' },
    check: [
      { value: 70e6 / 1e-3, expect: 7e10, label: 'E' },
      { value: (f02(1) * 1e6) / 1e-3, expect: 7e10, label: 'E dari grafik' },
      { value: ALU.E, expect: 7e10, label: 'E aluminium (tabel)' },
      { value: (42e6 / 7e10) * 1.5 * 1e3, expect: 0.9, label: 'ΔL (mm)' },
    ],
    quick: r`Cek dengan titik A: $84\un{MPa}/(1{,}2\times10^{-3}) = 70\GPa$, sama ✓. Ingat $\un{MPa} = 10^{6}\Pa$ dan sumbu mendatar dalam $10^{-3}$.`,
    mistakes: r`Memakai titik di luar bagian lurus, misalnya $(2{,}5;\ 108)$, sehingga mendapat $E \approx 43\GPa$. Setelah batas proporsional, $\sigma/\varepsilon$ bukan lagi modulus Young. Kesalahan lain: lupa faktor $10^{-3}$ atau $10^{6}$.`,
  },
  {
    id: 'elastisitas-kurva-03',
    sub: 'kurva',
    lv: 2,
    form: 'PGK',
    type: 'Membandingkan tiga bahan dari grafik σ–ε',
    src: 'AKM',
    q: r`Tim teknik sekolah menguji tarik tiga bahan baru P, Q, dan R untuk membuat tali pengaman. Hasilnya ditunjukkan grafik (setiap kurva berakhir saat bahan putus). Pilih <b>semua</b> pernyataan yang benar.`,
    plot: {
      aria: 'Grafik tegangan terhadap regangan tiga bahan: P lurus curam sampai 400 MPa pada 0,5% lalu putus; Q lurus sampai 200 MPa pada 0,5%, naik sampai 300 MPa pada 4%, putus pada 6%; R lurus landai sampai 100 MPa pada 1%, naik sampai 150 MPa, putus pada 3,5%',
      x: { label: r`\varepsilon`, unit: r`\%`, min: 0, max: 6.5 },
      y: { label: r`\sigma`, unit: 'MPa', min: 0, max: 450 },
      series: [
        { kind: 'line', pts: P03, label: 'P' },
        { kind: 'line', pts: Q03, label: 'Q' },
        { kind: 'line', pts: R03, label: 'R' },
      ],
      annots: [
        { x: 0.5, y: 400, label: 'P', dx: 14, dy: -6 },
        { x: 6, y: 260, label: 'Q', dx: 6, dy: -16 },
        { x: 3.5, y: 140, label: 'R', dx: 10, dy: -14 },
      ],
    },
    opts: [
      r`Bahan P paling kaku (modulus Young-nya terbesar).`,
      r`Bahan Q paling kuat (tegangan maksimumnya terbesar).`,
      r`Bahan Q paling ulet.`,
      r`Modulus Young bahan Q adalah $4\times10^{10}\Pa$.`,
      r`Bahan R lebih kaku daripada bahan Q.`,
      r`Untuk tali pengaman yang harus terlihat memanjang sebelum putus, bahan P pilihan terbaik.`,
    ],
    ans: [0, 2, 3],
    known: [
      [r`P`, r`lurus sampai $(0{,}5\%;\ 400\un{MPa})$, lalu putus`],
      [r`Q`, r`lurus sampai $(0{,}5\%;\ 200\un{MPa})$, maksimum $300\un{MPa}$, putus pada $6\%$`],
      [r`R`, r`lurus sampai $(1\%;\ 100\un{MPa})$, maksimum $150\un{MPa}$, putus pada $3{,}5\%$`],
    ],
    asked: [r`Pernyataan yang benar`],
    steps: [
      r`Kekakuan = kemiringan bagian lurus: $E_P = \dfrac{400\times10^{6}}{0{,}005} = 8\times10^{10}\Pa$, $E_Q = \dfrac{200\times10^{6}}{0{,}005} = 4\times10^{10}\Pa$, $E_R = \dfrac{100\times10^{6}}{0{,}01} = 1\times10^{10}\Pa$.`,
      r`(A) <b>Benar.</b> $E_P$ terbesar; grafiknya paling curam.`,
      r`(B) <b>Salah.</b> Tegangan maksimum P ($400\un{MPa}$) lebih besar daripada Q ($300\un{MPa}$). P paling kuat.`,
      r`(C) <b>Benar.</b> Q putus pada regangan terbesar ($6\%$) setelah daerah plastis yang panjang.`,
      r`(D) <b>Benar.</b> $E_Q = 4\times10^{10}\Pa$ (ingat $0{,}5\% = 0{,}005$).`,
      r`(E) <b>Salah.</b> Kemiringan R paling landai, jadi R paling lentur (paling tidak kaku).`,
      r`(F) <b>Salah.</b> P getas: putus di ujung bagian lurus tanpa daerah plastis, jadi tidak memberi tanda sebelum putus. Q lebih cocok.`,
    ],
    answer: r`Pernyataan A, C, dan D.`,
    check: [
      { value: 400e6 / 0.005, expect: 8e10, label: 'E_P' },
      { value: 200e6 / 0.005, expect: 4e10, label: 'E_Q' },
      { value: 100e6 / 0.01, expect: 1e10, label: 'E_R' },
      { value: Math.max(...Q03.map((p) => p[1])), expect: 300, label: 'σ maks Q' },
    ],
    quick: r`Tiga sifat berbeda dibaca dari tiga bagian grafik: <b>kaku</b> dari kemiringan awal, <b>kuat</b> dari titik tertinggi, <b>ulet</b> dari regangan saat putus.`,
    mistakes: r`Mengira "kuat" sama dengan "kaku" atau "ulet". Bahan bisa kaku dan kuat tetapi getas (P), atau kurang kuat tetapi sangat ulet (Q).`,
  },
  {
    id: 'elastisitas-kurva-04',
    sub: 'kurva',
    lv: 1,
    form: 'KO',
    type: 'Bahan ulet vs bahan getas',
    q: r`Grafik skematis menunjukkan kurva tegangan–regangan bahan X dan bahan Y sampai keduanya patah. (a) Bahan mana yang ulet dan mana yang getas? Jelaskan dari bentuk grafiknya. (b) Beri contoh bahan sehari-hari untuk masing-masing. (c) Mengapa tulangan beton dan kabel lift dibuat dari bahan ulet?`,
    scene: {
      aria: 'Grafik skematis tegangan terhadap regangan: bahan X lurus curam lalu tiba-tiba patah; bahan Y lurus, melengkung panjang di daerah plastis, lalu patah pada regangan besar',
      r: [-1, 10.4, -0.8, 5.8],
      items: [
        ...axes(9.8, 5),
        ...curve(
          samp((x) => 2.7 * x - 0.12 * x * x, 0, 1.6, 8),
          'var(--fN)',
        ),
        ...curve([
          [0, 0],
          [1.2, 2],
          ...samp((x) => 3.4 - 1.4 * ((6 - x) / 4.8) ** 2.3, 1.2, 6),
          ...samp((x) => 3.4 - 0.5 * ((x - 6) / 2.6) ** 2, 6, 8.6, 12),
        ]),
        ...dot([1.6, 2.7 * 1.6 - 0.12 * 1.6 * 1.6], r`\text{X}`, [1.95, 4.35], 'var(--fN)'),
        ...dot([8.6, 2.9], r`\text{Y}`, [8.95, 3.25], 'var(--c)'),
        { t: 'label', p: [3.8, 4.6], tex: r`\bullet\ \text{= titik patah}`, size: 12, color: 'var(--onv)' },
      ],
    },
    known: [],
    asked: [r`(a) Bahan ulet dan getas`, r`(b) Contoh`, r`(c) Alasan memakai bahan ulet`],
    steps: [
      r`(a) <b>X getas</b>: grafiknya hampir lurus sampai patah, tanpa daerah plastis. Bahan putus tiba-tiba pada regangan kecil. <b>Y ulet</b>: setelah batas elastis ada daerah plastis yang panjang; bahan memanjang (dan menyempit) jauh sebelum putus.`,
      r`(b) Getas: kaca, keramik, besi cor, kapur tulis. Ulet: tembaga, aluminium, baja lunak, emas.`,
      r`(c) Bahan ulet memberi "tanda bahaya" sebelum gagal: batang tulangan atau kabel memanjang dan melendut terlebih dahulu sehingga kerusakan dapat terlihat dan orang sempat menghindar. Bahan ulet juga menyerap lebih banyak energi sebelum putus (luas di bawah grafik $\sigma$–$\varepsilon$ besar), sehingga lebih tahan terhadap guncangan seperti gempa.`,
    ],
    answer: r`X getas (patah di ujung daerah elastis), Y ulet (daerah plastis panjang). Contoh getas: kaca, besi cor; ulet: tembaga, baja lunak. Bahan ulet memanjang dulu sebelum putus dan menyerap banyak energi, jadi lebih aman.`,
    quick: r`Coba bengkokkan kawat tembaga: ia melengkung permanen tanpa patah (ulet). Batang kapur tulis justru langsung patah (getas).`,
    mistakes: r`Menganggap bahan getas selalu lemah. Kaca dan keramik bisa sangat kaku dan kuat ditekan; getas berarti patah tanpa deformasi plastis, bukan berarti mudah patah oleh gaya kecil.`,
  },
  {
    id: 'elastisitas-kurva-05',
    sub: 'kurva',
    lv: 2,
    form: 'BS',
    type: 'Pernyataan tentang grafik tegangan–regangan',
    q: r`Grafik skematis menunjukkan kurva tegangan–regangan kawat logam ulet. P adalah batas proporsional, Q batas elastis, R titik tertinggi, dan S titik patah. Tentukan benar atau salah setiap pernyataan.`,
    scene: {
      aria: 'Grafik skematis tegangan terhadap regangan logam ulet: lurus dari O ke P, melengkung melewati Q, naik landai sampai puncak R, lalu turun sedikit ke titik patah S',
      r: [-1, 10.2, -0.8, 6],
      items: [
        ...axes(9.6, 5.2),
        ...curve([[0, 0], ...samp(f05, 1.6, 6.5, 40), ...samp(f05, 6.5, 8.6, 14).slice(1)]),
        ...dot(P05, 'P', [1.25, 2.75]),
        ...dot(Q05, 'Q', [1.95, 3.45]),
        ...dot(R05, 'R', [6.5, 4.8]),
        ...dot(S05, 'S', [8.95, 4.1]),
      ],
    },
    opts: [
      r`Dari O sampai P, tegangan sebanding dengan regangan.`,
      r`Bila beban dilepas ketika keadaan kawat berada di antara P dan Q, kawat kembali ke panjang semula.`,
      r`Titik R adalah saat kawat putus.`,
      r`Kemiringan grafik antara Q dan R sama dengan modulus Young kawat.`,
      r`Bila beban dilepas setelah melewati Q, kawat tetap lebih panjang daripada semula.`,
      r`Antara R dan S, tegangan (dihitung dengan luas penampang awal) berkurang walaupun regangan bertambah.`,
    ],
    ans: [1, 1, 0, 0, 1, 1],
    known: [[r`Titik`, r`P proporsional, Q elastis, R maksimum, S patah`]],
    asked: [r`Benar/salah tiap pernyataan`],
    steps: [
      r`(1) <b>Benar.</b> Bagian O–P lurus melalui titik asal: $\sigma = E\varepsilon$ (hukum Hooke).`,
      r`(2) <b>Benar.</b> P–Q tidak lurus lagi tetapi masih di bawah batas elastis, jadi deformasinya masih dapat kembali.`,
      r`(3) <b>Salah.</b> R adalah tegangan maksimum. Kawat putus di S.`,
      r`(4) <b>Salah.</b> Modulus Young hanya kemiringan bagian lurus O–P. Di daerah plastis kemiringannya jauh lebih kecil dan berubah-ubah.`,
      r`(5) <b>Benar.</b> Setelah batas elastis terjadi deformasi plastis (permanen).`,
      r`(6) <b>Benar.</b> Setelah R kawat menyempit di satu bagian (<i>necking</i>). Gaya yang diperlukan turun, sehingga $F/A_0$ berkurang sampai kawat putus di S.`,
    ],
    answer: r`B, B, S, S, B, B`,
    mistakes: r`Menyamakan batas proporsional dengan batas elastis. Keduanya sering berdekatan, tetapi definisinya berbeda: proporsional tentang <b>bentuk grafik</b> (lurus), elastis tentang <b>kembali ke bentuk semula</b>.`,
  },
  {
    id: 'elastisitas-kurva-06',
    sub: 'kurva',
    lv: 3,
    form: 'GR',
    type: 'Grafik F–ΔL vs σ–ε: kemiringan F–ΔL = EA/L₀',
    q: r`Dua kawat dari bahan yang sama dan luas penampang sama, $A = 2\un{mm^2}$, diuji tarik. Kawat 1 panjangnya $2\un{m}$ dan kawat 2 panjangnya $1\un{m}$. Grafik gaya $F$ terhadap pertambahan panjang $\Delta L$ keduanya ditunjukkan di bawah. (a) Tentukan kemiringan tiap grafik dalam $\un{N/m}$. (b) Tunjukkan bahwa kemiringan grafik $F$–$\Delta L$ sama dengan $\dfrac{EA}{L_0}$, lalu hitung modulus Young dari tiap kawat. (c) Bila data diubah menjadi grafik $\sigma$–$\varepsilon$, bagaimana bentuk grafik kedua kawat? Jelaskan.`,
    plot: {
      aria: 'Grafik gaya terhadap pertambahan panjang: kawat 1 lurus dari titik asal sampai (2 mm; 400 N), kawat 2 lebih curam sampai (1 mm; 400 N)',
      x: { label: r`\Delta L`, unit: 'mm', min: 0, max: 2.4 },
      y: { label: 'F', unit: 'N', min: 0, max: 450 },
      series: [
        {
          kind: 'line',
          pts: [
            [0, 0],
            [2, 400],
          ],
          label: 'kawat 1 (L₀ = 2 m)',
        },
        {
          kind: 'line',
          pts: [
            [0, 0],
            [1, 400],
          ],
          label: 'kawat 2 (L₀ = 1 m)',
        },
      ],
      annots: [
        { x: 2, y: 400, label: '(2;\\ 400)', dx: -6, dy: -18 },
        { x: 1, y: 400, label: '(1;\\ 400)', dx: -40, dy: -4 },
      ],
    },
    known: [
      [r`$A$`, r`$2\un{mm^2} = 2\times10^{-6}\un{m^2}$ (keduanya)`],
      [r`Kawat 1`, r`$L_0 = 2\un{m}$, melalui $(2\un{mm};\ 400\un{N})$`],
      [r`Kawat 2`, r`$L_0 = 1\un{m}$, melalui $(1\un{mm};\ 400\un{N})$`],
    ],
    asked: [r`(a) Kemiringan $k_1$, $k_2$`, r`(b) Bukti dan $E$`, r`(c) Bentuk grafik $\sigma$–$\varepsilon$`],
    steps: [
      r`(a) $k_1 = \dfrac{400\un{N}}{2\times10^{-3}\un{m}} = 2\times10^{5}\Npm$ dan $k_2 = \dfrac{400}{1\times10^{-3}} = 4\times10^{5}\Npm$.`,
      r`(b) Dari $\sigma = E\varepsilon$: $\dfrac{F}{A} = E\dfrac{\Delta L}{L_0} \Rightarrow F = \left(\dfrac{EA}{L_0}\right)\Delta L$. Jadi grafik $F$–$\Delta L$ lurus dengan kemiringan $k = \dfrac{EA}{L_0}$, dan $E = \dfrac{kL_0}{A}$.`,
      r`Kawat 1: $E = \dfrac{(2\times10^{5})(2)}{2\times10^{-6}} = 2\times10^{11}\Pa$. Kawat 2: $E = \dfrac{(4\times10^{5})(1)}{2\times10^{-6}} = 2\times10^{11}\Pa$. Sama, sesuai karena bahannya sama (pendekatan baja).`,
      r`(c) Pada $F = 400\un{N}$ keduanya bertegangan $\sigma = \dfrac{400}{2\times10^{-6}} = 2\times10^{8}\Pa$, dan regangannya $\dfrac{2\times10^{-3}}{2} = \dfrac{1\times10^{-3}}{1} = 1\times10^{-3}$. Grafik $\sigma$–$\varepsilon$ kedua kawat <b>berimpit</b> menjadi satu garis dengan kemiringan $E$.`,
    ],
    answer: r`(a) $k_1 = 2\times10^{5}\Npm$, $k_2 = 4\times10^{5}\Npm$; (b) $k = EA/L_0$, keduanya $E = 2\times10^{11}\Pa$; (c) grafik $\sigma$–$\varepsilon$ berimpit karena $\sigma$ dan $\varepsilon$ menghapus pengaruh ukuran benda.`,
    numeric: { value: 2e11, unit: 'Pa' },
    check: [
      { value: 400 / 2e-3, expect: 2e5, label: 'k1' },
      { value: 400 / 1e-3, expect: 4e5, label: 'k2' },
      { value: ((400 / 2e-3) * 2) / 2e-6, expect: 2e11, label: 'E1' },
      { value: ((400 / 1e-3) * 1) / 2e-6, expect: 2e11, label: 'E2' },
      { value: BAJA.E, expect: 2e11, label: 'E baja (tabel)' },
      { value: 400 / 2e-6 / BAJA.luluh!, expect: 0.8, label: 'σ / batas elastis' },
    ],
    quick: r`Grafik $F$–$\Delta L$ adalah sifat <b>benda</b> (bergantung ukuran), grafik $\sigma$–$\varepsilon$ adalah sifat <b>bahan</b>. Kawat lebih pendek lebih kaku: $k \propto 1/L_0$ ✓. Tegangan $200\un{MPa}$ masih di bawah batas elastis baja ($\approx 250\un{MPa}$).`,
    mistakes: r`Menyimpulkan kawat 2 "bermodulus Young lebih besar" karena grafik $F$–$\Delta L$-nya lebih curam. Kemiringan itu konstanta pegas $k$, bukan $E$.`,
  },
  {
    id: 'elastisitas-kurva-07',
    sub: 'kurva',
    lv: 3,
    form: 'KO',
    type: 'Beban dilepas di daerah plastis: deformasi permanen',
    q: r`Kawat tembaga ditarik sampai titik P di daerah plastis, lalu bebannya dilepas perlahan sampai nol (grafik). Modulus Young tembaga $110\GPa$ (nilai pendekatan). (a) Mengapa grafik saat beban dilepas berupa garis lurus yang sejajar bagian awal O–A, bukan kembali melalui O? (b) Berapa regangan sisa (permanen) kawat? (c) Bila panjang awal kawat $2\un{m}$, berapa pertambahan panjang permanennya? (d) Bila kawat kemudian ditarik lagi, kira-kira pada tegangan berapa ia mulai berubah bentuk permanen lagi?`,
    plot: {
      aria: 'Grafik tegangan terhadap regangan tembaga: lurus curam sampai A (0,6×10⁻³; 66 MPa), melengkung naik sampai P (5×10⁻³; 132 MPa), lalu garis putus-putus turun sejajar O–A ke regangan 3,8×10⁻³',
      x: { label: r`\varepsilon`, unit: r`\times10^{-3}`, min: 0, max: 6 },
      y: { label: r`\sigma`, unit: 'MPa', min: 0, max: 150 },
      series: [
        { kind: 'line', pts: PTS07, label: 'beban ditambah' },
        {
          kind: 'line',
          pts: [
            [5, SIG07],
            [EPS07, 0],
          ],
          dash: true,
          label: 'beban dilepas',
        },
      ],
      annots: [
        { x: 0.6, y: 66, label: 'A', dx: -14, dy: -8 },
        { x: 5, y: SIG07, label: r`P\ (5;\ 132)`, dx: 4, dy: -18 },
        { x: EPS07, y: 0, label: r`3{,}8`, dx: 0, dy: -16 },
      ],
    },
    known: [
      [r`Titik P`, r`$\varepsilon_P = 5{,}0\times10^{-3}$, $\sigma_P = 132\un{MPa}$`],
      [r`$E_\text{tembaga}$`, r`$110\GPa = 1{,}1\times10^{11}\Pa$ (pendekatan)`],
      [r`$L_0$`, r`$2\un{m}$`],
    ],
    asked: [
      r`(a) Alasan bentuk garis pelepasan`,
      r`(b) $\varepsilon_\text{sisa}$`,
      r`(c) $\Delta L_\text{permanen}$`,
      r`(d) Tegangan mulai plastis saat ditarik lagi`,
    ],
    steps: [
      r`(a) Regangan di P terdiri atas dua bagian: regangan <b>elastis</b> (ikatan antaratom yang teregang seperti pegas) dan regangan <b>plastis</b> (lapisan atom yang sudah bergeser permanen). Saat beban dilepas hanya bagian elastis yang pulih, dan pemulihannya mengikuti hukum Hooke dengan modulus yang sama, $E$. Karena itu garisnya lurus dengan kemiringan $E$, sejajar O–A, dan berhenti di regangan sisa.`,
      r`(b) Regangan elastis yang pulih: $\varepsilon_\text{el} = \dfrac{\sigma_P}{E} = \dfrac{1{,}32\times10^{8}}{1{,}1\times10^{11}} = 1{,}2\times10^{-3}$. Regangan sisa: $\varepsilon_\text{sisa} = 5{,}0\times10^{-3} - 1{,}2\times10^{-3} = 3{,}8\times10^{-3}$.`,
      r`(c) $\Delta L_\text{permanen} = \varepsilon_\text{sisa}L_0 = (3{,}8\times10^{-3})(2) = 7{,}6\times10^{-3}\un{m} = 7{,}6\un{mm}$ (dari $10\un{mm}$ saat di P, yang pulih hanya $2{,}4\un{mm}$).`,
      r`(d) Saat ditarik lagi, grafik naik kembali sepanjang garis putus-putus (elastis) sampai sekitar P, $\approx 132\un{MPa}$, baru setelah itu melanjutkan kurva plastis. Batas elastis kawat naik dari sekitar $66\un{MPa}$ menjadi sekitar $132\un{MPa}$; inilah <b>pengerasan regangan</b> (<i>strain hardening</i>).`,
    ],
    answer: r`(a) Hanya regangan elastis yang pulih dan pulihnya mengikuti $E$ yang sama; (b) $\varepsilon_\text{sisa} = 3{,}8\times10^{-3}$; (c) $7{,}6\un{mm}$; (d) sekitar $132\un{MPa}$ (bahan menjadi lebih keras).`,
    numeric: { value: 7.6, unit: 'mm' },
    check: [
      { value: SIG07, expect: 132, label: 'σ_P (MPa)' },
      { value: (SIG07 * 1e6) / TEMBAGA.E / 1e-3, expect: 1.2, label: 'ε elastis (10⁻³)' },
      { value: EPS07, expect: 3.8, label: 'ε sisa (10⁻³)' },
      { value: EPS07 * 2, expect: 7.6, label: 'ΔL permanen (mm)' },
      { value: f07(0.6) / 0.6, expect: 110, label: 'kemiringan O–A (MPa per 10⁻³)' },
    ],
    quick: r`Contoh sehari-hari: penjepit kertas yang dibengkokkan sedikit kembali (elastis), tetapi sisanya tetap bengkok (plastis). Regangan sisa harus lebih kecil daripada regangan di P ✓.`,
    mistakes: r`Menganggap kawat kembali ke panjang semula melalui O, atau menganggap seluruh regangan di P menjadi permanen ($10\un{mm}$). Yang permanen hanya bagian plastisnya.`,
  },
];
