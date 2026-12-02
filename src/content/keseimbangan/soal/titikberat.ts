/** B8. Titik berat — 24 bentuk soal (docs/outline-bank-soal.md). */
import type { SceneItem, V2 } from '../../../core/scene';
import type { Example } from '../../types';

const r = String.raw;
const DEG = Math.PI / 180;
const PI = Math.PI;

/* ---------- helper gambar ---------- */

/** Titik-titik busur lingkaran (sudut dalam derajat, berlawanan jarum jam). */
const arc = (c: V2, R: number, a0: number, a1: number, n = 60): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (a0 + ((a1 - a0) * i) / n) * DEG;
    return [c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)] as V2;
  });

/** Titik-titik elips (alas bangun ruang dilihat agak dari atas). */
const ell = (c: V2, rx: number, ry: number, a0: number, a1: number, n = 40): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (a0 + ((a1 - a0) * i) / n) * DEG;
    return [c[0] + rx * Math.cos(a), c[1] + ry * Math.sin(a)] as V2;
  });

const rect = (x0: number, y0: number, x1: number, y1: number): V2[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

/** Garis putus-putus mengikuti titik-titik (rusuk tersembunyi). */
const dashed = (pts: V2[]): SceneItem[] =>
  pts.slice(1).map((p, i) => ({ t: 'line', a: pts[i], b: p, dash: true, width: 1.4, color: 'var(--onv)' }));

/** Sumbu x dan y dari titik asal O. */
const axes = (x1: number, y1: number, d = 0.6): SceneItem[] => [
  { t: 'line', a: [0, 0], b: [x1, 0], width: 1.4, color: 'var(--ol)' },
  { t: 'line', a: [0, 0], b: [0, y1], width: 1.4, color: 'var(--ol)' },
  { t: 'label', p: [x1 + d, 0], tex: '{x}', color: 'var(--onv)', size: 14 },
  { t: 'label', p: [0, y1 + d], tex: '{y}', color: 'var(--onv)', size: 14 },
  { t: 'label', p: [-d, -d], tex: 'O', color: 'var(--onv)', size: 14 },
];

/** Gaya berat di titik berat: lapisan FBD, baru tampil saat pembahasan dibuka. */
const wAt = (p: V2, len: number, label = 'w'): SceneItem => ({ t: 'force', at: p, vec: [0, -len], kind: 'w', label });

/** Titik berat poligon (rumus shoelace), untuk menaruh panah berat tepat. */
function centroid(pts: V2[]): V2 {
  let A = 0;
  let cx = 0;
  let cy = 0;
  pts.forEach(([x1, y1], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length];
    const k = x1 * y2 - x2 * y1;
    A += k;
    cx += (x1 + x2) * k;
    cy += (y1 + y2) * k;
  });
  return [cx / (3 * A), cy / (3 * A)];
}

const E = 0.28; // rasio sumbu pendek elips alas (sudut pandang)

/** Kerucut tegak (alas di bawah). `shell` = selimut tipis (abu-abu). */
const cone = (cx: number, yb: number, R: number, h: number, shell = false): SceneItem[] => [
  { t: 'shape', pts: [[cx, yb + h], ...ell([cx, yb], R, R * E, 180, 360)], tint: !shell },
  ...dashed(ell([cx, yb], R, R * E, 0, 180, 14)),
];

/** Silinder tegak; `top` = tutup atas terlihat (tidak tertutup benda lain). */
const cyl = (cx: number, yb: number, R: number, H: number, top = true): SceneItem[] => {
  const yt = yb + H;
  const sil: V2[] = [
    [cx - R, yt],
    ...ell([cx, yb], R, R * E, 180, 360),
    ...(top ? ell([cx, yt], R, R * E, 0, 180) : ell([cx, yt], R, R * E, 360, 180)),
  ];
  const out: SceneItem[] = [{ t: 'shape', pts: sil }, ...dashed(ell([cx, yb], R, R * E, 0, 180, 14))];
  if (top) out.push({ t: 'shape', pts: ell([cx, yt], R, R * E, 0, 360, 60) });
  return out;
};

/** Setengah bola, bidang datar di bawah (kubah ke atas). */
const dome = (cx: number, yb: number, R: number, shell = false): SceneItem[] => [
  { t: 'shape', pts: [...arc([cx, yb], R, 0, 180), ...ell([cx, yb], R, R * E, 180, 360)], tint: !shell },
  ...dashed(ell([cx, yb], R, R * E, 0, 180, 14)),
];

/** Setengah bola, bidang datar di atas (lengkung di bawah). `face` = bidang datar terlihat. */
const bowl = (cx: number, yt: number, R: number, face = true): SceneItem[] => {
  const out: SceneItem[] = [
    {
      t: 'shape',
      pts: [
        ...arc([cx, yt], R, 180, 360),
        ...(face ? ell([cx, yt], R, R * E, 0, 180) : ell([cx, yt], R, R * E, 360, 180)),
      ],
    },
  ];
  if (face) out.push({ t: 'shape', pts: ell([cx, yt], R, R * E, 0, 360, 60) });
  return out;
};

/* ---------- data bentuk ---------- */

// 08: L = batang tegak 2 × 10 + kaki 6 × 2
const L08: V2[] = [
  [0, 0],
  [8, 0],
  [8, 2],
  [2, 2],
  [2, 10],
  [0, 10],
];
// 09: T = batang atas 12 × 4 + tiang 4 × 8
const T09: V2[] = [
  [4, 0],
  [8, 0],
  [8, 8],
  [12, 8],
  [12, 12],
  [0, 12],
  [0, 8],
  [4, 8],
];
// 10: U = dua kaki 2 × 8 + dasar 4 × 2
const U10: V2[] = [
  [0, 0],
  [8, 0],
  [8, 8],
  [6, 8],
  [6, 2],
  [2, 2],
  [2, 8],
  [0, 8],
];
// 13: persegi 12 × 12 + setengah lingkaran R = 6 di atas
const P13: V2[] = [[0, 0], [12, 0], ...arc([6, 12], 6, 0, 180, 72)];
const Y13 = (56 + 12 * PI) / (8 + PI);
// 20: persegi panjang 24 × a di atas setengah lingkaran R = 12
const A20 = 12 * Math.sqrt(2 / 3);
// 21: persegi 12 × 12 dipotong 6 × 6 di kanan atas
const L21: V2[] = [
  [0, 0],
  [12, 0],
  [12, 6],
  [6, 6],
  [6, 12],
  [0, 12],
];
// garis benang percobaan 21 (hasil baca penggaris, 0,1 cm)
const P21 = { a: 8.6, b: 8.6, c: 4.3 };
const X21 = (12 - 8.6) / (12 / 8.6 - 8.6 / 12);
const Y21 = 8.6 - (8.6 / 12) * X21;
// 24: bumerang dan huruf L
const BOOM: V2[] = [
  [5, 0],
  [8.4, 3.2],
  [9.4, 2.4],
  [6.6, 0],
  [9.4, -2.4],
  [8.4, -3.2],
];
const L24: V2[] = [
  [12, -3],
  [17, -3],
  [17, -1.6],
  [13.4, -1.6],
  [13.4, 3],
  [12, 3],
];

/** Integral Simpson (cek independen rumus titik berat). */
const simpson = (f: (x: number) => number, a: number, b: number, n = 2000): number => {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
};
/** y₀ = ∫ y·ρ(y) dy / ∫ ρ(y) dy. */
const yBar = (rho: (y: number) => number, a: number, b: number) =>
  simpson((y) => y * rho(y), a, b) / simpson(rho, a, b);

export const SOAL: Example[] = [
  {
    id: 'keseimbangan-titikberat-01',
    sub: 'titikberat',
    lv: 1,
    form: 'IS',
    type: 'Titik berat sistem partikel pada bidang',
    q: r`Tiga benda kecil (dianggap partikel) terletak pada bidang $xy$: A bermassa $2\un{kg}$ di $(0; 0)$, B bermassa $3\un{kg}$ di $(6; 0)$, dan C bermassa $5\un{kg}$ di $(2; 4)$, semua koordinat dalam meter. Tentukan koordinat titik berat sistem.`,
    scene: {
      aria: 'Tiga partikel pada bidang xy: A 2 kg di titik asal, B 3 kg di (6, 0), C 5 kg di (2, 4)',
      r: [-1.2, 8, -1.2, 5.6],
      grid: true,
      items: [
        ...axes(7.2, 5),
        { t: 'shape', circle: [[0, 0], 0.2] },
        { t: 'shape', circle: [[6, 0], 0.25] },
        { t: 'shape', circle: [[2, 4], 0.32] },
        { t: 'label', p: [0.9, 0.55], tex: r`\text{A}\;2\un{kg}`, size: 13 },
        { t: 'label', p: [6.4, 0.6], tex: r`\text{B}\;3\un{kg}`, size: 13 },
        { t: 'label', p: [3.1, 4.5], tex: r`\text{C}\;5\un{kg}`, size: 13 },
        wAt([2.8, 2], 1.2),
      ],
    },
    hideFbd: true,
    known: [
      [r`A`, r`$m_A = 2\un{kg}$ di $(0; 0)\un{m}$`],
      [r`B`, r`$m_B = 3\un{kg}$ di $(6; 0)\un{m}$`],
      [r`C`, r`$m_C = 5\un{kg}$ di $(2; 4)\un{m}$`],
    ],
    asked: [r`Koordinat titik berat $(x_0; y_0)$`],
    steps: [
      r`Untuk sistem partikel, titik berat adalah rata-rata posisi yang dibobot massa (medan gravitasi seragam): $x_0 = \dfrac{\sum m_i x_i}{\sum m_i}$ dan $y_0 = \dfrac{\sum m_i y_i}{\sum m_i}$.`,
      r`Massa total: $\sum m_i = 2 + 3 + 5 = 10\un{kg}$.`,
      r`$x_0 = \dfrac{(2)(0) + (3)(6) + (5)(2)}{10} = \dfrac{28}{10} = 2{,}8\un{m}$`,
      r`$y_0 = \dfrac{(2)(0) + (3)(0) + (5)(4)}{10} = \dfrac{20}{10} = 2{,}0\un{m}$`,
    ],
    answer: r`Titik berat sistem di $(2{,}8; 2{,}0)\un{m}$.`,
    numeric: { value: 2.8, unit: 'm' },
    check: [
      { value: (2 * 0 + 3 * 6 + 5 * 2) / (2 + 3 + 5), expect: 2.8, label: 'x0' },
      { value: (2 * 0 + 3 * 0 + 5 * 4) / (2 + 3 + 5), expect: 2, label: 'y0' },
    ],
    quick: r`$x_0$ harus di antara $0$ dan $6\un{m}$, dan $y_0$ di antara $0$ dan $4\un{m}$ ✓. Titik berat condong ke C karena C paling berat.`,
    mistakes: r`Membagi dengan jumlah partikel (3), bukan jumlah massa: $x_0 = 28/3 \approx 9{,}3\un{m}$, di luar seluruh sistem. Itu tanda ada yang salah.`,
  },
  {
    id: 'keseimbangan-titikberat-02',
    sub: 'titikberat',
    lv: 1,
    form: 'IS',
    type: 'Kawat lurus gabungan bentuk L',
    q: r`Seutas kawat homogen dibengkokkan membentuk huruf L: bagian mendatar sepanjang $12\un{cm}$ berimpit dengan sumbu $x$ dan bagian tegak sepanjang $6\un{cm}$ berimpit dengan sumbu $y$, sudutnya di titik asal O. Tentukan koordinat titik berat kawat.`,
    scene: {
      aria: 'Kawat bentuk L: 12 cm sepanjang sumbu x dan 6 cm sepanjang sumbu y dari titik O',
      r: [-1.6, 14.4, -2.6, 8],
      grid: true,
      items: [
        ...axes(13.4, 7.2),
        {
          t: 'shape',
          pts: [
            [-0.15, -0.15],
            [12, -0.15],
            [12, 0.15],
            [0.15, 0.15],
            [0.15, 6],
            [-0.15, 6],
          ],
        },
        { t: 'dim', a: [0, 0], b: [12, 0], off: -26, label: r`12\un{cm}` },
        { t: 'dim', a: [0, 0], b: [0, 6], off: 26, label: r`6\un{cm}` },
        wAt([4, 1], 1.6),
      ],
    },
    hideFbd: true,
    known: [
      [r`Kawat 1 (mendatar)`, r`$l_1 = 12\un{cm}$, titik tengah $(6; 0)$`],
      [r`Kawat 2 (tegak)`, r`$l_2 = 6\un{cm}$, titik tengah $(0; 3)$`],
    ],
    asked: [r`Koordinat titik berat $(x_0; y_0)$`],
    steps: [
      r`Kawat homogen: berat sebanding dengan panjang, jadi bobotnya panjang $l_i$. Titik berat tiap potong kawat lurus ada di tengahnya.`,
      r`$x_0 = \dfrac{l_1x_1 + l_2x_2}{l_1 + l_2} = \dfrac{(12)(6) + (6)(0)}{18} = \dfrac{72}{18} = 4\un{cm}$`,
      r`$y_0 = \dfrac{l_1y_1 + l_2y_2}{l_1 + l_2} = \dfrac{(12)(0) + (6)(3)}{18} = \dfrac{18}{18} = 1\un{cm}$`,
    ],
    answer: r`Titik berat kawat di $(4; 1)\un{cm}$, tidak pada kawatnya sendiri.`,
    numeric: { value: 4, unit: 'cm' },
    check: [
      { value: (12 * 6 + 6 * 0) / (12 + 6), expect: 4, label: 'x0' },
      { value: (12 * 0 + 6 * 3) / (12 + 6), expect: 1, label: 'y0' },
    ],
    quick: r`Titik berat lebih dekat ke kawat yang lebih panjang ($x_0 = 4 \gt y_0 = 1$) ✓.`,
    mistakes: r`Memakai luas atau rumus bidang. Untuk kawat (benda satu dimensi), bobotnya adalah <b>panjang</b>.`,
  },
  {
    id: 'keseimbangan-titikberat-03',
    sub: 'titikberat',
    lv: 2,
    form: 'IS',
    type: 'Kawat busur setengah lingkaran',
    q: r`Seutas kawat homogen dilengkungkan menjadi setengah lingkaran berjari-jari $R = 11\un{cm}$. (a) Tentukan jarak titik berat kawat dari garis tengah (diameter) busur. (b) Kedua ujung busur kemudian disambung dengan kawat lurus sejenis sepanjang diameternya sehingga berbentuk huruf D. Tentukan jarak titik beratnya sekarang dari diameter. Gunakan $\pi = \tfrac{22}{7}$.`,
    scene: {
      aria: 'Kawat busur setengah lingkaran berjari-jari 11 cm dengan pusat O; garis putus-putus sepanjang diameter untuk bagian b',
      r: [-14, 14, -3.2, 13.6],
      items: [
        { t: 'line', a: [0, -1.4], b: [0, 12.8], dash: true, width: 1.3, color: 'var(--ol)' },
        { t: 'label', p: [0, 13.3], tex: '{y}', color: 'var(--onv)', size: 14 },
        { t: 'line', a: [-11, 0], b: [11, 0], dash: true, width: 2 },
        { t: 'label', p: [-6, 0.9], tex: r`\text{(b)}`, color: 'var(--onv)', size: 13 },
        { t: 'shape', pts: [...arc([0, 0], 11.2, 0, 180, 90), ...arc([0, 0], 10.8, 180, 0, 90)] },
        { t: 'point', p: [0, 0], label: 'O' },
        { t: 'dim', a: [0, 0], b: [11, 0], off: -26, label: r`R = 11\un{cm}` },
        wAt([0, 7], 1.6, 'w_a'),
        wAt([0, 4.28], 1.6, 'w_b'),
      ],
    },
    hideFbd: true,
    known: [
      [r`Jari-jari`, r`$R = 11\un{cm}$`],
      [r`$\pi$`, r`$\tfrac{22}{7}$`],
      [r`Panjang busur`, r`$\pi R = \tfrac{22}{7}(11) = \tfrac{242}{7}\un{cm} \approx 34{,}6\un{cm}$`],
      [r`Panjang diameter`, r`$2R = 22\un{cm}$`],
    ],
    asked: [r`(a) $y_0$ busur`, r`(b) $y_0$ bentuk D`],
    steps: [
      r`(a) Untuk busur setengah lingkaran homogen, titik berat ada pada sumbu simetri sejauh $y_0 = \dfrac{2R}{\pi}$ dari diameter.`,
      r`$y_0 = \dfrac{2(11)}{22/7} = \dfrac{22 \times 7}{22} = 7\un{cm}$`,
      r`(b) Gabungkan dua kawat dengan bobot panjang: busur $l_1 = \tfrac{242}{7}\un{cm}$ di $y_1 = 7\un{cm}$, diameter $l_2 = 22\un{cm}$ di $y_2 = 0$.`,
      r`$y_0 = \dfrac{l_1y_1 + l_2y_2}{l_1 + l_2} = \dfrac{\tfrac{242}{7}(7) + 0}{\tfrac{242}{7} + 22} = \dfrac{242}{\tfrac{396}{7}} = \dfrac{1694}{396} \approx 4{,}28\un{cm}$`,
    ],
    answer: r`(a) $7\un{cm}$ dari diameter; (b) $\approx 4{,}28\un{cm}$ dari diameter (keduanya pada sumbu simetri).`,
    numeric: { value: 7, unit: 'cm' },
    check: [
      { value: (2 * 11) / (22 / 7), expect: 7, label: 'y0 busur (π = 22/7)' },
      { value: (2 * 11) / PI, expect: 7, label: 'y0 busur (π eksak)' },
      { value: ((22 / 7) * 11 * 7) / ((22 / 7) * 11 + 22), expect: 4.28, label: 'y0 bentuk D' },
      { value: (2 * 11) / (PI + 2), expect: 4.28, label: 'y0 bentuk D = 2R/(π + 2)' },
    ],
    quick: r`$7\un{cm} \lt R = 11\un{cm}$: titik berat busur ada di ruang kosong di dalam lengkungan ✓. Menambah kawat di $y = 0$ menurunkan titik berat ✓.`,
    mistakes: r`Memakai $\tfrac{4R}{3\pi}$ (rumus <b>bidang</b> setengah lingkaran) untuk kawat. Kawat: $\tfrac{2R}{\pi}$; bidang: $\tfrac{4R}{3\pi}$.`,
  },
  {
    id: 'keseimbangan-titikberat-04',
    sub: 'titikberat',
    lv: 2,
    form: 'UR',
    type: 'Rangka huruf T dari kawat',
    q: r`Rangka huruf T dibuat dari kawat homogen: batang datar sepanjang $10\un{cm}$ dan batang tegak sepanjang $15\un{cm}$ yang disambung di tengah batang datar, seperti gambar (titik asal O di pojok kiri bawah). (a) Tentukan koordinat titik berat rangka. (b) Jika batang datar diganti kawat lain yang massa per satuan panjangnya dua kali kawat tegak, tentukan $y_0$ yang baru.`,
    scene: {
      aria: 'Rangka T dari kawat: batang datar 10 cm di ketinggian 15 cm, batang tegak 15 cm dari (5, 0) sampai (5, 15)',
      r: [-2.4, 15, -1.6, 17.6],
      grid: true,
      items: [
        ...axes(11.6, 16.8),
        {
          t: 'shape',
          pts: [
            [0, 14.8],
            [4.8, 14.8],
            [4.8, 0],
            [5.2, 0],
            [5.2, 14.8],
            [10, 14.8],
            [10, 15.2],
            [0, 15.2],
          ],
        },
        { t: 'dim', a: [0, 15], b: [10, 15], off: 22, label: r`10\un{cm}` },
        { t: 'dim', a: [11, 0], b: [11, 15], off: -6, label: r`15\un{cm}` },
        wAt([5, 10.5], 2.2),
      ],
    },
    hideFbd: true,
    known: [
      [r`Batang datar`, r`$l_1 = 10\un{cm}$, titik tengah $(5; 15)$`],
      [r`Batang tegak`, r`$l_2 = 15\un{cm}$, titik tengah $(5; 7{,}5)$`],
      [r`(b)`, r`$\lambda_1 = 2\lambda_2$ (massa per panjang)`],
    ],
    asked: [r`(a) $(x_0; y_0)$`, r`(b) $y_0$ baru`],
    steps: [
      r`(a) Rangka simetris terhadap garis $x = 5\un{cm}$, sehingga $x_0 = 5\un{cm}$ (cek: $\tfrac{(10)(5) + (15)(5)}{25} = 5$).`,
      r`$y_0 = \dfrac{l_1y_1 + l_2y_2}{l_1 + l_2} = \dfrac{(10)(15) + (15)(7{,}5)}{10 + 15} = \dfrac{150 + 112{,}5}{25} = 10{,}5\un{cm}$`,
      r`(b) Bobot sekarang massa, $m_i = \lambda_i l_i$. Batang datar setara dengan kawat biasa sepanjang $2 \times 10 = 20\un{cm}$.`,
      r`$y_0 = \dfrac{(20)(15) + (15)(7{,}5)}{20 + 15} = \dfrac{412{,}5}{35} \approx 11{,}8\un{cm}$`,
    ],
    answer: r`(a) $(5; 10{,}5)\un{cm}$; (b) $y_0 \approx 11{,}8\un{cm}$ (naik mendekati batang datar yang lebih berat).`,
    numeric: { value: 10.5, unit: 'cm' },
    check: [
      { value: (10 * 5 + 15 * 5) / 25, expect: 5, label: 'x0' },
      { value: (10 * 15 + 15 * 7.5) / 25, expect: 10.5, label: 'y0 (a)' },
      { value: (2 * 10 * 15 + 15 * 7.5) / (2 * 10 + 15), expect: 11.79, label: 'y0 (b)' },
    ],
    quick: r`$y_0$ ada di antara $7{,}5$ (tengah batang tegak) dan $15$ (batang datar) ✓; bagian yang lebih berat menarik titik berat ke arahnya ✓.`,
    mistakes: r`Pada (b) hanya menggandakan momen di pembilang tanpa menggandakan bobot di penyebut: $\tfrac{412{,}5}{25} = 16{,}5\un{cm}$, di atas seluruh rangka.`,
  },
  {
    id: 'keseimbangan-titikberat-05',
    sub: 'titikberat',
    lv: 1,
    form: 'PG',
    type: 'Titik berat persegi panjang dan segitiga',
    q: r`Sebuah pelat persegi panjang berukuran $8\un{cm} \times 6\un{cm}$ (tinggi $6\un{cm}$) dan sebuah pelat segitiga sama kaki dengan alas $10\un{cm}$ dan tinggi $15\un{cm}$ berdiri di atas meja. Jarak titik berat persegi panjang dan segitiga dari meja berturut-turut adalah …`,
    opts: [
      r`$3\un{cm}$ dan $7{,}5\un{cm}$`,
      r`$3\un{cm}$ dan $5\un{cm}$`,
      r`$4\un{cm}$ dan $5\un{cm}$`,
      r`$3\un{cm}$ dan $3{,}75\un{cm}$`,
      r`$3\un{cm}$ dan $10\un{cm}$`,
    ],
    ans: 1,
    scene: {
      aria: 'Persegi panjang 8 kali 6 cm dan segitiga sama kaki alas 10 cm tinggi 15 cm berdiri di atas meja',
      r: [-3, 25.5, -2.5, 16.5],
      items: [
        { t: 'floor', y: 0, x0: -2, x1: 23 },
        { t: 'shape', pts: rect(0, 0, 8, 6) },
        {
          t: 'shape',
          pts: [
            [11, 0],
            [21, 0],
            [16, 15],
          ],
        },
        { t: 'line', a: [16, 0], b: [16, 15], dash: true, width: 1.3 },
        { t: 'dim', a: [0, 0], b: [0, 6], off: 24, label: r`6\un{cm}` },
        { t: 'dim', a: [0, 6], b: [8, 6], off: 18, label: r`8\un{cm}` },
        { t: 'line', a: [16, 15], b: [22, 15], dash: true, width: 1, color: 'var(--ol)' },
        { t: 'dim', a: [22, 0], b: [22, 15], off: -6, label: r`15\un{cm}` },
        wAt([4, 3], 1.8),
        wAt([16, 5], 1.8),
      ],
    },
    hideFbd: true,
    known: [
      [r`Persegi panjang`, r`tinggi $6\un{cm}$`],
      [r`Segitiga`, r`tinggi $h = 15\un{cm}$`],
    ],
    asked: [r`$y_0$ persegi panjang dan segitiga dari alas`],
    steps: [
      r`Persegi panjang: titik berat di perpotongan diagonal, setengah tinggi: $y_0 = \tfrac12(6) = 3\un{cm}$.`,
      r`Segitiga: titik berat di perpotongan garis berat, sepertiga tinggi dari alas: $y_0 = \tfrac13 h = \tfrac13(15) = 5\un{cm}$.`,
    ],
    answer: r`<b>B.</b> $3\un{cm}$ dan $5\un{cm}$`,
    check: [
      { value: 6 / 2, expect: 3, label: 'persegi panjang' },
      { value: 15 / 3, expect: 5, label: 'segitiga' },
    ],
    quick: r`Segitiga lebar di bawah dan runcing di atas, jadi titik beratnya di bawah setengah tinggi ($5 \lt 7{,}5$) ✓.`,
    mistakes: r`Memakai $\tfrac12 h$ untuk segitiga (opsi A), $\tfrac14 h$ milik kerucut (opsi D), atau $\tfrac23 h$ yang diukur dari puncak (opsi E). Lebar persegi panjang ($8\un{cm}$) tidak memengaruhi tinggi titik beratnya (opsi C keliru).`,
  },
  {
    id: 'keseimbangan-titikberat-06',
    sub: 'titikberat',
    lv: 2,
    form: 'IS',
    type: 'Bidang setengah lingkaran',
    q: r`Pelat homogen berbentuk setengah lingkaran berjari-jari $12\un{cm}$ diletakkan dengan diameternya pada sumbu $x$ dari $(0; 0)$ sampai $(24; 0)$. Tentukan koordinat titik beratnya. (Gunakan $\pi = 3{,}14$.)`,
    scene: {
      aria: 'Pelat setengah lingkaran berjari-jari 12 cm dengan diameter pada sumbu x dari 0 sampai 24 cm',
      r: [-2.4, 27.6, -3.6, 14.4],
      grid: true,
      items: [
        ...axes(26.4, 13.6, 1),
        { t: 'shape', pts: arc([12, 0], 12, 0, 180, 90) },
        { t: 'line', a: [12, 0], b: [12, 12], dash: true, width: 1.3 },
        { t: 'dim', a: [12, 0], b: [24, 0], off: -24, label: r`R = 12\un{cm}` },
        wAt([12, (4 * 12) / (3 * PI)], 2.4),
      ],
    },
    hideFbd: true,
    known: [
      [r`Jari-jari`, r`$R = 12\un{cm}$`],
      [r`Pusat lingkaran`, r`$(12; 0)$`],
      [r`$\pi$`, r`$3{,}14$`],
    ],
    asked: [r`$(x_0; y_0)$`],
    steps: [
      r`Pelat simetris terhadap garis tegak melalui pusat, jadi $x_0 = 12\un{cm}$.`,
      r`Titik berat bidang setengah lingkaran: $y_0 = \dfrac{4R}{3\pi}$ dari diameter.`,
      r`$y_0 = \dfrac{4(12)}{3(3{,}14)} = \dfrac{48}{9{,}42} \approx 5{,}1\un{cm}$`,
    ],
    answer: r`Titik berat di $(12; 5{,}1)\un{cm}$.`,
    numeric: { value: 5.1, unit: 'cm' },
    check: [
      { value: 12, expect: 12, label: 'x0 (simetri)' },
      { value: (4 * 12) / (3 * PI), expect: 5.1, label: 'y0 = 4R/(3π)' },
      { value: yBar((y) => 2 * Math.sqrt(Math.max(0, 144 - y * y)), 0, 12), expect: 5.1, label: 'y0 (integral)' },
    ],
    quick: r`$y_0 \approx 0{,}42R$, lebih kecil dari $\tfrac12 R$ karena bagian dekat diameter paling lebar ✓. Bandingkan dengan kawat busur: $\tfrac{2R}{\pi} \approx 0{,}64R$, lebih tinggi karena seluruh massanya di tepi.`,
    mistakes: r`Memakai $\tfrac{2R}{\pi} = 7{,}6\un{cm}$ (rumus kawat busur) untuk pelat.`,
  },
  {
    id: 'keseimbangan-titikberat-07',
    sub: 'titikberat',
    lv: 3,
    form: 'IS',
    type: 'Juring lingkaran (pengayaan)',
    q: r`Pelat homogen berbentuk juring lingkaran berjari-jari $R = 10\un{cm}$ dengan sudut pusat $60^\circ$. Titik berat juring terletak pada garis bagi sudut pusat sejauh $y_0 = \dfrac{2R\sin\alpha}{3\alpha}$ dari pusat lingkaran O, dengan $\alpha$ <b>setengah</b> sudut pusat dalam radian. Tentukan $y_0$. (Gunakan $\pi = 3{,}14$.)`,
    scene: {
      aria: 'Juring lingkaran berjari-jari 10 cm dengan sudut pusat 60 derajat, garis bagi sudut tegak',
      r: [-7.5, 7.5, -1.6, 11.6],
      items: [
        { t: 'shape', pts: [[0, 0], ...arc([0, 0], 10, 60, 120, 40)] },
        { t: 'line', a: [0, 0], b: [0, 11], dash: true, width: 1.3 },
        { t: 'angle', c: [0, 0], from: 60, to: 120, r: 30, label: r`60^\circ` },
        { t: 'point', p: [0, 0] },
        { t: 'label', p: [-0.9, -0.6], tex: 'O', size: 14 },
        { t: 'dim', a: [0, 0], b: [5, 10 * Math.sin(60 * DEG)], off: -20, label: '{R}' },
        wAt([0, 20 / PI], 1.8),
      ],
    },
    hideFbd: true,
    known: [
      [r`Jari-jari`, r`$R = 10\un{cm}$`],
      [r`Sudut pusat`, r`$2\alpha = 60^\circ \Rightarrow \alpha = 30^\circ = \tfrac{\pi}{6}\un{rad}$`],
    ],
    asked: [r`$y_0$ dari pusat O`],
    steps: [
      r`Ubah setengah sudut pusat ke radian: $\alpha = 30^\circ = \tfrac{\pi}{6} = \tfrac{3{,}14}{6} \approx 0{,}523\un{rad}$, dan $\sin 30^\circ = 0{,}5$.`,
      r`$y_0 = \dfrac{2(10)(0{,}5)}{3(0{,}523)} = \dfrac{10}{1{,}57} \approx 6{,}37\un{cm}$`,
      r`Bentuk eksak: $y_0 = \dfrac{10}{\pi/2} = \dfrac{20}{\pi}\un{cm}$.`,
    ],
    answer: r`$y_0 = \dfrac{20}{\pi} \approx 6{,}37\un{cm}$ dari O, pada garis bagi sudut pusat.`,
    numeric: { value: 6.37, unit: 'cm' },
    check: [
      { value: (2 * 10 * Math.sin(30 * DEG)) / (3 * (PI / 6)), expect: 6.37, label: 'y0 rumus' },
      {
        // integral polar: ∫∫ r sinθ · r dr dθ / luas, θ dari 60° ke 120°
        value: ((10 ** 3 / 3) * (Math.cos(60 * DEG) - Math.cos(120 * DEG))) / ((10 ** 2 / 2) * (PI / 3)),
        expect: 6.37,
        label: 'y0 integral polar',
      },
    ],
    quick: r`Kasus batas: $\alpha = 90^\circ$ (setengah lingkaran) memberi $\tfrac{2R}{3(\pi/2)} = \tfrac{4R}{3\pi}$ ✓; $\alpha \to 0$ (juring sangat sempit seperti segitiga) memberi $\tfrac23 R$, yaitu titik berat segitiga dari puncaknya ✓. Hasil $6{,}37\un{cm}$ sedikit di bawah $\tfrac23 R = 6{,}67\un{cm}$.`,
    mistakes: r`Memasukkan $\alpha$ dalam derajat ($3 \times 30 = 90$) sehingga $y_0 \approx 0{,}11\un{cm}$, atau memakai sudut pusat penuh $60^\circ$ sebagai $\alpha$.`,
  },
  {
    id: 'keseimbangan-titikberat-08',
    sub: 'titikberat',
    lv: 2,
    form: 'UR',
    type: 'Bidang gabungan bentuk L',
    src: 'SNBT',
    q: r`Bidang homogen berbentuk huruf L tersusun dari batang tegak $2\un{cm} \times 10\un{cm}$ dan kaki mendatar $6\un{cm} \times 2\un{cm}$ seperti gambar, pojok kiri bawah di titik asal O. (a) Tentukan koordinat titik berat bidang. (b) Apakah titik berat itu terletak pada bahan bidang?`,
    scene: {
      aria: 'Bidang L pada grid sentimeter: batang tegak lebar 2 tinggi 10, kaki mendatar dari x 2 sampai 8 setinggi 2',
      r: [-1.6, 10, -1.8, 11.8],
      grid: true,
      items: [
        ...axes(9.2, 11),
        { t: 'shape', pts: L08 },
        { t: 'line', a: [2, 0], b: [2, 2], dash: true, width: 1.3 },
        { t: 'label', p: [1, 6], tex: r`\text{I}`, size: 14 },
        { t: 'label', p: [5, 1], tex: r`\text{II}`, size: 14 },
        { t: 'dim', a: [0, 10], b: [2, 10], off: 18, label: r`2` },
        { t: 'dim', a: [8, 0], b: [8, 2], off: -18, label: r`2` },
        { t: 'dim', a: [0, 0], b: [8, 0], off: -26, label: r`8\un{cm}` },
        { t: 'dim', a: [0, 0], b: [0, 10], off: 26, label: r`10\un{cm}` },
        wAt([2.5, 3.5], 1.6),
      ],
    },
    hideFbd: true,
    known: [
      [r`Bagian I`, r`$2 \times 10$: $A_1 = 20\un{cm^2}$, titik berat $(1; 5)$`],
      [r`Bagian II`, r`$6 \times 2$: $A_2 = 12\un{cm^2}$, titik berat $(5; 1)$`],
    ],
    asked: [r`(a) $(x_0; y_0)$`, r`(b) Letak titik berat terhadap bahan`],
    steps: [
      r`Bagi bidang menjadi dua persegi panjang yang tidak bertumpuk (garis putus-putus). Bidang homogen: bobotnya luas.`,
      r`$x_0 = \dfrac{A_1x_1 + A_2x_2}{A_1 + A_2} = \dfrac{(20)(1) + (12)(5)}{32} = \dfrac{80}{32} = 2{,}5\un{cm}$`,
      r`$y_0 = \dfrac{A_1y_1 + A_2y_2}{A_1 + A_2} = \dfrac{(20)(5) + (12)(1)}{32} = \dfrac{112}{32} = 3{,}5\un{cm}$`,
      r`Cara lain (pengurangan): persegi panjang penuh $8 \times 10$ ($A = 80$, di $(4; 5)$) dikurangi bagian kosong $6 \times 8$ ($A = 48$, di $(5; 6)$): $x_0 = \tfrac{320 - 240}{32} = 2{,}5$ dan $y_0 = \tfrac{400 - 288}{32} = 3{,}5$ ✓.`,
      r`(b) Titik $(2{,}5; 3{,}5)$ punya $x \gt 2$ dan $y \gt 2$, jadi berada di "siku" kosong di antara kedua lengan, <b>di luar</b> bahan.`,
    ],
    answer: r`(a) $(2{,}5; 3{,}5)\un{cm}$; (b) tidak, titik berat berada di luar bahan (di daerah kosong siku L).`,
    numeric: { value: 2.5, unit: 'cm' },
    check: [
      { value: (20 * 1 + 12 * 5) / 32, expect: 2.5, label: 'x0' },
      { value: (20 * 5 + 12 * 1) / 32, expect: 3.5, label: 'y0' },
      { value: (80 * 4 - 48 * 5) / (80 - 48), expect: 2.5, label: 'x0 cara pengurangan' },
      { value: (80 * 5 - 48 * 6) / (80 - 48), expect: 3.5, label: 'y0 cara pengurangan' },
    ],
    quick: r`Dua cara pembagian memberi hasil sama ✓. $y_0 \gt x_0$ karena lengan tegak lebih panjang dan lebih luas.`,
    mistakes: r`Merata-ratakan titik berat tanpa bobot luas: $\left(\tfrac{1 + 5}{2}; \tfrac{5 + 1}{2}\right) = (3; 3)$. Atau membagi L menjadi dua persegi panjang yang <b>bertumpuk</b> di pojok sehingga luas pojok terhitung dua kali.`,
    tips: r`Cara pengurangan (bidang penuh dikurangi bagian kosong) sering lebih cepat untuk huruf L, U, dan bidang berlubang.`,
  },
  {
    id: 'keseimbangan-titikberat-09',
    sub: 'titikberat',
    lv: 2,
    form: 'UR',
    type: 'Bidang gabungan bentuk T',
    q: r`Bidang homogen berbentuk huruf T terdiri atas bagian atas $12\un{cm} \times 4\un{cm}$ dan tiang $4\un{cm} \times 8\un{cm}$ yang tepat di tengah, seperti gambar. Titik asal O di pojok kiri bawah kotak pembatas. (a) Tentukan koordinat titik berat. (b) Titik berat berada di bagian atas atau di tiang?`,
    scene: {
      aria: 'Bidang T: bagian atas 12 kali 4 cm dari y 8 sampai 12, tiang 4 kali 8 cm dari x 4 sampai 8',
      r: [-1.3, 13.3, -1.8, 13.6],
      grid: true,
      items: [
        ...axes(12.8, 13),
        { t: 'shape', pts: T09 },
        { t: 'line', a: [4, 8], b: [8, 8], dash: true, width: 1.3 },
        { t: 'label', p: [10, 10], tex: r`\text{I}`, size: 14 },
        { t: 'label', p: [6, 4], tex: r`\text{II}`, size: 14 },
        { t: 'dim', a: [4, 0], b: [8, 0], off: -24, label: r`4` },
        { t: 'dim', a: [12, 8], b: [12, 12], off: -18, label: r`4` },
        { t: 'dim', a: [0, 12], b: [12, 12], off: 18, label: r`12\un{cm}` },
        { t: 'dim', a: [8, 0], b: [8, 8], off: -18, label: r`8` },
        wAt([6, 7.6], 1.8),
      ],
    },
    hideFbd: true,
    known: [
      [r`Bagian I (atas)`, r`$A_1 = 12 \times 4 = 48\un{cm^2}$, titik berat $(6; 10)$`],
      [r`Bagian II (tiang)`, r`$A_2 = 4 \times 8 = 32\un{cm^2}$, titik berat $(6; 4)$`],
    ],
    asked: [r`(a) $(x_0; y_0)$`, r`(b) Letak titik berat`],
    steps: [
      r`Bidang simetris terhadap garis $x = 6\un{cm}$, jadi $x_0 = 6\un{cm}$.`,
      r`$y_0 = \dfrac{A_1y_1 + A_2y_2}{A_1 + A_2} = \dfrac{(48)(10) + (32)(4)}{80} = \dfrac{480 + 128}{80} = 7{,}6\un{cm}$`,
      r`Cek dengan pengurangan: kotak $12 \times 12$ ($144$, di $y = 6$) dikurangi dua kotak kosong $4 \times 8$ ($2 \times 32$, di $y = 4$): $y_0 = \tfrac{864 - 256}{80} = 7{,}6\un{cm}$ ✓.`,
      r`(b) Sambungan ada di $y = 8\un{cm}$. Karena $y_0 = 7{,}6 \lt 8$, titik berat berada di tiang, sedikit di bawah sambungan.`,
    ],
    answer: r`(a) $(6; 7{,}6)\un{cm}$; (b) di tiang, $0{,}4\un{cm}$ di bawah sambungan.`,
    numeric: { value: 7.6, unit: 'cm' },
    check: [
      { value: (48 * 6 + 32 * 6) / 80, expect: 6, label: 'x0' },
      { value: (48 * 10 + 32 * 4) / 80, expect: 7.6, label: 'y0' },
      { value: (144 * 6 - 64 * 4) / (144 - 64), expect: 7.6, label: 'y0 cara pengurangan' },
    ],
    quick: r`$y_0$ di antara $4$ dan $10$, lebih dekat ke bagian atas yang lebih luas ($48 \gt 32$) ✓.`,
    mistakes: r`Mengukur $y_1$ dari tepi bawah bagian atas ($y_1 = 2$, bukan $10$), lupa bahwa semua koordinat harus diukur dari titik asal yang sama.`,
  },
  {
    id: 'keseimbangan-titikberat-10',
    sub: 'titikberat',
    lv: 2,
    form: 'UR',
    type: 'Bidang gabungan bentuk U',
    q: r`Bidang homogen berbentuk huruf U berukuran luar $8\un{cm} \times 8\un{cm}$. Kedua kakinya selebar $2\un{cm}$, dasarnya setebal $2\un{cm}$, sehingga celah di tengah berukuran $4\un{cm} \times 6\un{cm}$. Titik asal O di pojok kiri bawah. (a) Tentukan koordinat titik berat dengan membagi bidang menjadi tiga persegi panjang. (b) Ulangi dengan cara pengurangan. (c) Di mana letak titik berat terhadap bahan?`,
    scene: {
      aria: 'Bidang U 8 kali 8 cm dengan celah 4 kali 6 cm di tengah atas',
      r: [-1.4, 9.8, -1.8, 9.6],
      grid: true,
      items: [
        ...axes(9, 9),
        { t: 'shape', pts: U10 },
        { t: 'line', a: [2, 0], b: [2, 2], dash: true, width: 1.3 },
        { t: 'line', a: [6, 0], b: [6, 2], dash: true, width: 1.3 },
        { t: 'dim', a: [0, 0], b: [8, 0], off: -24, label: r`8\un{cm}` },
        { t: 'dim', a: [0, 0], b: [0, 8], off: 24, label: r`8\un{cm}` },
        { t: 'dim', a: [2, 8], b: [6, 8], off: 16, label: r`4` },
        { t: 'dim', a: [8, 0], b: [8, 2], off: -18, label: r`2` },
        wAt([4, 3.4], 1.6),
      ],
    },
    hideFbd: true,
    known: [
      [r`Kaki kiri`, r`$2 \times 8$: $A = 16\un{cm^2}$ di $(1; 4)$`],
      [r`Kaki kanan`, r`$2 \times 8$: $A = 16\un{cm^2}$ di $(7; 4)$`],
      [r`Dasar tengah`, r`$4 \times 2$: $A = 8\un{cm^2}$ di $(4; 1)$`],
    ],
    asked: [r`(a), (b) $(x_0; y_0)$`, r`(c) Letak titik berat`],
    steps: [
      r`(a) Simetri: $x_0 = 4\un{cm}$ (cek: $\tfrac{16(1) + 16(7) + 8(4)}{40} = \tfrac{160}{40} = 4$).`,
      r`$y_0 = \dfrac{16(4) + 16(4) + 8(1)}{16 + 16 + 8} = \dfrac{136}{40} = 3{,}4\un{cm}$`,
      r`(b) Kotak penuh $8 \times 8$ ($A = 64$, di $y = 4$) dikurangi celah $4 \times 6$ ($A = 24$, di $y = 2 + 3 = 5$):`,
      r`$y_0 = \dfrac{64(4) - 24(5)}{64 - 24} = \dfrac{256 - 120}{40} = 3{,}4\un{cm}$ ✓`,
      r`(c) Titik $(4; 3{,}4)$ berada di dalam celah (celah meliputi $2 \lt x \lt 6$ dan $y \gt 2$), jadi di luar bahan.`,
    ],
    answer: r`$(4; 3{,}4)\un{cm}$, berada di celah kosong huruf U (di luar bahan).`,
    numeric: { value: 3.4, unit: 'cm' },
    check: [
      { value: (16 * 1 + 16 * 7 + 8 * 4) / 40, expect: 4, label: 'x0' },
      { value: (16 * 4 + 16 * 4 + 8 * 1) / 40, expect: 3.4, label: 'y0 (tiga bagian)' },
      { value: (64 * 4 - 24 * 5) / (64 - 24), expect: 3.4, label: 'y0 (pengurangan)' },
    ],
    quick: r`Bahan lebih banyak di bawah (dasar penuh), jadi $y_0 \lt 4$ (tengah kotak) ✓.`,
    mistakes: r`Pada cara pengurangan, penyebut tetap $64$ ($y_0 = \tfrac{136}{64} = 2{,}1\un{cm}$). Luas lubang juga harus dikurangkan dari penyebut.`,
  },
  {
    id: 'keseimbangan-titikberat-11',
    sub: 'titikberat',
    lv: 3,
    form: 'UR',
    type: 'Bidang berlubang',
    src: 'SNBT',
    q: r`Pelat persegi homogen bersisi $12\un{cm}$ (pojok kiri bawah di O) dilubangi berbentuk persegi bersisi $4\un{cm}$ yang pusatnya di P$(9; 7)$. (a) Tentukan koordinat titik berat pelat berlubang. (b) Jika lubangnya diganti lingkaran berdiameter $4\un{cm}$ dengan pusat yang sama, tentukan koordinat titik beratnya. (Gunakan $\pi = 3{,}14$.)`,
    scene: {
      aria: 'Pelat persegi 12 cm dengan lubang persegi 4 cm berpusat di (9, 7)',
      r: [-1.4, 13.6, -1.9, 13.4],
      grid: true,
      items: [
        ...axes(13, 12.8),
        { t: 'shape', pts: rect(0, 0, 12, 12) },
        { t: 'shape', pts: rect(7, 5, 11, 9), hole: true },
        { t: 'point', p: [9, 7], label: 'P' },
        { t: 'dim', a: [0, 0], b: [12, 0], off: -24, label: r`12\un{cm}` },
        { t: 'dim', a: [7, 9], b: [11, 9], off: 16, label: r`4` },
        wAt([5.625, 5.875], 1.8),
      ],
    },
    hideFbd: true,
    known: [
      [r`Pelat utuh`, r`$A_1 = 144\un{cm^2}$, titik berat $(6; 6)$`],
      [r`Lubang persegi`, r`$A_2 = 16\un{cm^2}$, titik berat $(9; 7)$`],
      [r`Lubang lingkaran (b)`, r`$A_2' = \pi(2)^2 = 12{,}56\un{cm^2}$, titik berat $(9; 7)$`],
    ],
    asked: [r`(a) $(x_0; y_0)$ dengan lubang persegi`, r`(b) $(x_0; y_0)$ dengan lubang lingkaran`],
    steps: [
      r`Lubang diperlakukan sebagai bidang dengan luas <b>negatif</b>: $x_0 = \dfrac{A_1x_1 - A_2x_2}{A_1 - A_2}$.`,
      r`(a) $x_0 = \dfrac{144(6) - 16(9)}{144 - 16} = \dfrac{864 - 144}{128} = 5{,}625\un{cm}$`,
      r`$y_0 = \dfrac{144(6) - 16(7)}{128} = \dfrac{864 - 112}{128} = 5{,}875\un{cm}$`,
      r`(b) $x_0 = \dfrac{864 - 12{,}56(9)}{144 - 12{,}56} = \dfrac{750{,}96}{131{,}44} \approx 5{,}71\un{cm}$`,
      r`$y_0 = \dfrac{864 - 12{,}56(7)}{131{,}44} = \dfrac{776{,}08}{131{,}44} \approx 5{,}90\un{cm}$`,
    ],
    answer: r`(a) $(5{,}625; 5{,}875)\un{cm}$; (b) $\approx (5{,}71; 5{,}90)\un{cm}$.`,
    numeric: { value: 5.625, unit: 'cm' },
    check: [
      { value: (144 * 6 - 16 * 9) / (144 - 16), expect: 5.625, label: 'x0 (a)' },
      { value: (144 * 6 - 16 * 7) / (144 - 16), expect: 5.875, label: 'y0 (a)' },
      { value: (144 * 6 - 4 * PI * 9) / (144 - 4 * PI), expect: 5.71, label: 'x0 (b)' },
      { value: (144 * 6 - 4 * PI * 7) / (144 - 4 * PI), expect: 5.9, label: 'y0 (b)' },
    ],
    quick: r`Lubang di kanan atas, jadi titik berat bergeser ke kiri bawah dari $(6; 6)$, menjauhi lubang ✓. Lubang lingkaran lebih kecil daripada lubang persegi, jadi pergeserannya lebih sedikit ✓.`,
    mistakes: r`Menjumlahkan luas lubang ($\tfrac{864 + 144}{160} = 6{,}3$, titik berat malah mendekati lubang), atau hanya mengurangi di pembilang ($\tfrac{720}{144} = 5$).`,
    tips: r`Titik berat selalu bergeser <b>menjauhi</b> lubang, di sepanjang garis yang menghubungkan pusat lubang dan pusat pelat utuh.`,
  },
  {
    id: 'keseimbangan-titikberat-12',
    sub: 'titikberat',
    lv: 2,
    form: 'IS',
    type: 'Persegi dan segitiga (bentuk rumah)',
    q: r`Papan nama dari pelat homogen berbentuk rumah: persegi bersisi $30\un{cm}$ dengan "atap" segitiga sama kaki setinggi $15\un{cm}$ yang alasnya berimpit dengan sisi atas persegi. Tentukan tinggi titik berat papan dari sisi bawahnya.`,
    scene: {
      aria: 'Bentuk rumah: persegi 30 cm dan segitiga setinggi 15 cm di atasnya',
      r: [-6, 38, -5.5, 48.5],
      items: [
        { t: 'shape', pts: rect(0, 0, 30, 30) },
        {
          t: 'shape',
          pts: [
            [0, 30],
            [30, 30],
            [15, 45],
          ],
        },
        { t: 'line', a: [15, 0], b: [15, 45], dash: true, width: 1.3 },
        { t: 'dim', a: [0, 0], b: [30, 0], off: -24, label: r`30\un{cm}` },
        { t: 'dim', a: [0, 0], b: [0, 30], off: 24, label: r`30\un{cm}` },
        { t: 'line', a: [15, 45], b: [33, 45], dash: true, width: 1, color: 'var(--ol)' },
        { t: 'dim', a: [33, 30], b: [33, 45], off: -6, label: r`15\un{cm}` },
        wAt([15, 19], 5),
      ],
    },
    hideFbd: true,
    known: [
      [r`Persegi`, r`$A_1 = 30 \times 30 = 900\un{cm^2}$, $y_1 = 15\un{cm}$`],
      [r`Segitiga`, r`$A_2 = \tfrac12(30)(15) = 225\un{cm^2}$, $y_2 = 30 + \tfrac13(15) = 35\un{cm}$`],
    ],
    asked: [r`$y_0$ dari sisi bawah`],
    steps: [
      r`Titik berat segitiga ada $\tfrac13$ tinggi dari <b>alasnya</b>, dan alasnya berada $30\un{cm}$ di atas sisi bawah, sehingga $y_2 = 30 + 5 = 35\un{cm}$.`,
      r`$y_0 = \dfrac{A_1y_1 + A_2y_2}{A_1 + A_2} = \dfrac{900(15) + 225(35)}{900 + 225} = \dfrac{13\,500 + 7875}{1125} = \dfrac{21\,375}{1125} = 19\un{cm}$`,
    ],
    answer: r`$y_0 = 19\un{cm}$ dari sisi bawah (pada sumbu simetri).`,
    numeric: { value: 19, unit: 'cm' },
    check: [
      { value: (900 * 15 + 225 * 35) / 1125, expect: 19, label: 'y0' },
      {
        value: centroid([
          [0, 0],
          [30, 0],
          [30, 30],
          [15, 45],
          [0, 30],
        ])[1],
        expect: 19,
        label: 'y0 (shoelace)',
      },
    ],
    quick: r`Atap menambah luas di atas, jadi $y_0$ naik dari $15$ (persegi saja) menjadi $19\un{cm}$, tetapi tetap di dalam persegi ✓.`,
    mistakes: r`Memakai $y_2 = \tfrac13(15) = 5\un{cm}$ (lupa menambah tinggi persegi) atau $y_2 = 30 + \tfrac23(15) = 40\un{cm}$ (diukur dari puncak).`,
  },
  {
    id: 'keseimbangan-titikberat-13',
    sub: 'titikberat',
    lv: 3,
    form: 'UR',
    type: 'Persegi dan setengah lingkaran',
    q: r`Pelat homogen terdiri atas persegi bersisi $12\un{cm}$ dan setengah lingkaran berdiameter $12\un{cm}$ yang menempel di sisi atas persegi (bentuk batu nisan). Pojok kiri bawah persegi di O. (a) Tentukan luas dan letak titik berat tiap bagian. (b) Tentukan koordinat titik berat pelat dalam bentuk eksak dan desimal.`,
    scene: {
      aria: 'Persegi 12 cm dengan setengah lingkaran berjari-jari 6 cm di atasnya pada grid sentimeter',
      r: [-1.6, 14, -2, 19.4],
      grid: true,
      items: [
        ...axes(13.2, 18.6),
        { t: 'shape', pts: P13 },
        { t: 'line', a: [0, 12], b: [12, 12], dash: true, width: 1.3 },
        { t: 'line', a: [6, 12], b: [6, 18], dash: true, width: 1.3 },
        { t: 'dim', a: [0, 0], b: [12, 0], off: -24, label: r`12\un{cm}` },
        { t: 'dim', a: [6, 12], b: [12, 12], off: -16, label: r`R = 6\un{cm}` },
        wAt([6, Y13], 2),
      ],
    },
    hideFbd: true,
    known: [
      [r`Persegi`, r`sisi $12\un{cm}$`],
      [r`Setengah lingkaran`, r`$R = 6\un{cm}$, diameter pada $y = 12\un{cm}$`],
    ],
    asked: [r`(a) $A_i$ dan $y_i$`, r`(b) $(x_0; y_0)$`],
    steps: [
      r`(a) Persegi: $A_1 = 144\un{cm^2}$, $y_1 = 6\un{cm}$. Setengah lingkaran: $A_2 = \tfrac12\pi R^2 = 18\pi \approx 56{,}5\un{cm^2}$, $y_2 = 12 + \dfrac{4R}{3\pi} = 12 + \dfrac{8}{\pi} \approx 14{,}55\un{cm}$.`,
      r`(b) Simetri: $x_0 = 6\un{cm}$.`,
      r`$y_0 = \dfrac{144(6) + 18\pi\left(12 + \frac{8}{\pi}\right)}{144 + 18\pi} = \dfrac{864 + 216\pi + 144}{144 + 18\pi} = \dfrac{1008 + 216\pi}{144 + 18\pi}$`,
      r`Bagi pembilang dan penyebut dengan 18: $y_0 = \dfrac{56 + 12\pi}{8 + \pi}\un{cm} = \dfrac{56 + 37{,}70}{11{,}14} \approx 8{,}41\un{cm}$.`,
    ],
    answer: r`$(x_0; y_0) = \left(6; \dfrac{56 + 12\pi}{8 + \pi}\right) \approx (6; 8{,}41)\un{cm}$.`,
    numeric: { value: 8.41, unit: 'cm' },
    check: [
      { value: 6, expect: 6, label: 'x0 (simetri)' },
      { value: (144 * 6 + 18 * PI * (12 + 8 / PI)) / (144 + 18 * PI), expect: 8.41, label: 'y0' },
      { value: centroid(P13)[1], expect: 8.41, label: 'y0 (shoelace)' },
      { value: centroid(P13)[0], expect: 6, label: 'x0 (shoelace)' },
    ],
    quick: r`$y_0$ harus di atas $6$ (persegi saja) dan di bawah $12$ karena persegi jauh lebih luas daripada setengah lingkaran ✓.`,
    mistakes: r`Memakai $y_2 = \tfrac{4R}{3\pi} \approx 2{,}55\un{cm}$ tanpa menambah $12\un{cm}$, atau memakai luas lingkaran penuh $\pi R^2$.`,
  },
  {
    id: 'keseimbangan-titikberat-14',
    sub: 'titikberat',
    lv: 2,
    form: 'IS',
    type: 'Kerucut pejal',
    q: r`Sebuah kerucut pejal homogen tingginya $24\un{cm}$ dan jari-jari alasnya $9\un{cm}$, berdiri di atas alasnya. Tentukan jarak titik beratnya dari alas dan dari puncak.`,
    scene: {
      aria: 'Kerucut pejal tinggi 24 cm dan jari-jari alas 9 cm berdiri di atas alas',
      r: [-13, 17, -4.5, 26.5],
      items: [
        ...cone(0, 0, 9, 24),
        { t: 'line', a: [0, 0], b: [0, 24], dash: true, width: 1.3 },
        { t: 'line', a: [0, 0], b: [9, 0], dash: true, width: 1.3 },
        { t: 'label', p: [4.5, 1.1], tex: r`R`, size: 14 },
        { t: 'line', a: [0, 24], b: [13, 24], dash: true, width: 1, color: 'var(--ol)' },
        { t: 'dim', a: [13, 0], b: [13, 24], off: -8, label: r`24\un{cm}` },
        wAt([0, 6], 3),
      ],
    },
    hideFbd: true,
    known: [
      [r`Tinggi`, r`$h = 24\un{cm}$`],
      [r`Jari-jari alas`, r`$R = 9\un{cm}$`],
    ],
    asked: [r`Jarak titik berat dari alas dan dari puncak`],
    steps: [
      r`Titik berat kerucut pejal ada pada sumbunya, $\tfrac14 h$ dari alas (jari-jari tidak berpengaruh).`,
      r`Dari alas: $y_0 = \tfrac14(24) = 6\un{cm}$.`,
      r`Dari puncak: $h - y_0 = 24 - 6 = 18\un{cm}$ (yaitu $\tfrac34 h$).`,
    ],
    answer: r`$6\un{cm}$ dari alas atau $18\un{cm}$ dari puncak, pada sumbu kerucut.`,
    numeric: { value: 6, unit: 'cm' },
    check: [
      { value: 24 / 4, expect: 6, label: 'dari alas' },
      { value: 24 - 24 / 4, expect: 18, label: 'dari puncak' },
      { value: yBar((y) => PI * (9 * (1 - y / 24)) ** 2, 0, 24), expect: 6, label: 'integral irisan' },
    ],
    quick: r`Kerucut pejal lebih "gemuk" di bawah daripada bidang segitiga, jadi titik beratnya lebih rendah: $\tfrac14 h \lt \tfrac13 h$ ✓.`,
    mistakes: r`Memakai $\tfrac13 h = 8\un{cm}$ (rumus bidang segitiga atau selimut kerucut).`,
    tips: r`Bayangkan kerucut sebagai tumpukan piringan tipis: luas piringan sebanding $(h - y)^2$, sehingga massa sangat terkumpul di dekat alas.`,
  },
  {
    id: 'keseimbangan-titikberat-15',
    sub: 'titikberat',
    lv: 2,
    form: 'PG',
    type: 'Selimut kerucut (topi kerucut)',
    q: r`Topi ulang tahun berbentuk selimut kerucut (tanpa alas) dibuat dari kertas karton homogen. Tinggi topi $18\un{cm}$. Titik berat topi terletak … di atas bidang lingkaran bukaannya.`,
    opts: [r`$4{,}5\un{cm}$`, r`$6\un{cm}$`, r`$9\un{cm}$`, r`$12\un{cm}$`, r`$13{,}5\un{cm}$`],
    ans: 1,
    scene: {
      aria: 'Selimut kerucut (topi) tinggi 18 cm, tanpa alas',
      r: [-11, 13, -4, 20.5],
      items: [
        ...cone(0, 0, 7, 18, true),
        { t: 'line', a: [0, 0], b: [0, 18], dash: true, width: 1.3 },
        { t: 'line', a: [0, 18], b: [10, 18], dash: true, width: 1, color: 'var(--ol)' },
        { t: 'dim', a: [10, 0], b: [10, 18], off: -8, label: r`18\un{cm}` },
        wAt([0, 6], 2.6),
      ],
    },
    hideFbd: true,
    known: [[r`Tinggi selimut kerucut`, r`$h = 18\un{cm}$`]],
    asked: [r`Jarak titik berat dari bidang bukaan`],
    steps: [
      r`Selimut kerucut adalah <b>permukaan</b> tipis, bukan benda pejal. Titik beratnya $\tfrac13 h$ dari bidang alas.`,
      r`Alasannya: potong selimut menjadi cincin-cincin tipis setinggi $\mathrm{d}y$. Luas cincin sebanding dengan kelilingnya, yaitu sebanding $(h - y)$, persis seperti lebar segitiga pada ketinggian $y$. Jadi distribusinya sama dengan bidang segitiga: $\tfrac13 h$.`,
      r`$y_0 = \tfrac13(18) = 6\un{cm}$`,
    ],
    answer: r`<b>B.</b> $6\un{cm}$`,
    check: [
      { value: 18 / 3, expect: 6, label: 'h/3' },
      { value: yBar((y) => 7 * (1 - y / 18), 0, 18), expect: 6, label: 'integral cincin' },
    ],
    quick: r`Selimut kerucut ($\tfrac13 h$) lebih tinggi daripada kerucut pejal ($\tfrac14 h$) karena tidak ada "isi" di dekat alas ✓.`,
    mistakes: r`Memakai $\tfrac14 h = 4{,}5\un{cm}$ (kerucut pejal, opsi A) atau $\tfrac23 h = 12\un{cm}$ yang sebenarnya jarak dari puncak (opsi D).`,
  },
  {
    id: 'keseimbangan-titikberat-16',
    sub: 'titikberat',
    lv: 2,
    form: 'JD',
    type: 'Menjodohkan bangun ruang dengan letak titik beratnya',
    q: r`Jodohkan setiap benda homogen (kiri) dengan letak titik beratnya pada sumbu simetri (kanan). Pada gambar, benda pejal berwarna dan benda kulit tipis berwarna abu-abu.`,
    pairs: [
      [r`Kerucut pejal atau limas pejal setinggi $h$`, r`$\tfrac14 h$ dari alas`],
      [r`Selimut kerucut (tanpa alas) setinggi $h$`, r`$\tfrac13 h$ dari bidang alas`],
      [r`Setengah bola pejal berjari-jari $R$`, r`$\tfrac38 R$ dari bidang datarnya`],
      [r`Kulit setengah bola berjari-jari $R$`, r`$\tfrac12 R$ dari bidang datarnya`],
      [r`Silinder pejal setinggi $h$`, r`$\tfrac12 h$ dari alas`],
    ],
    scene: {
      aria: 'Lima benda: kerucut pejal, selimut kerucut, setengah bola pejal, kulit setengah bola, dan silinder pejal',
      r: [-3.6, 29, -3, 7.4],
      items: [
        ...cone(0, 0, 2.4, 6),
        ...cone(6, 0, 2.4, 6, true),
        ...dome(12.6, 0, 3),
        ...dome(19.6, 0, 3, true),
        ...cyl(25.6, 0, 2, 5.4),
        { t: 'label', p: [0, -1.8], tex: 'kerucut', size: 12, color: 'var(--onv)' },
        { t: 'label', p: [6, -1.8], tex: 'selimut', size: 12, color: 'var(--onv)' },
        { t: 'label', p: [12.6, -1.8], tex: '½ bola pejal', size: 12, color: 'var(--onv)' },
        { t: 'label', p: [19.6, -1.8], tex: '½ bola kulit', size: 12, color: 'var(--onv)' },
        { t: 'label', p: [25.6, -1.8], tex: 'silinder', size: 12, color: 'var(--onv)' },
        wAt([0, 1.5], 1.2),
        wAt([6, 2], 1.2),
        wAt([12.6, 1.125], 1.2),
        wAt([19.6, 1.5], 1.2),
        wAt([25.6, 2.7], 1.2),
      ],
    },
    hideFbd: true,
    known: [],
    asked: [r`Pasangan benda dan letak titik beratnya`],
    steps: [
      r`Kerucut dan limas pejal: luas irisan sebanding $(h - y)^2$, massa terkumpul di dekat alas, sehingga $y_0 = \tfrac14 h$ (untuk alas berbentuk apa pun).`,
      r`Selimut kerucut: luas cincin sebanding $(h - y)$, sama seperti bidang segitiga, sehingga $y_0 = \tfrac13 h$.`,
      r`Setengah bola pejal: irisan $\pi(R^2 - y^2)$ besar di dekat bidang datar, $y_0 = \tfrac38 R$.`,
      r`Kulit setengah bola: luas pita setinggi $\mathrm{d}y$ selalu $2\pi R\,\mathrm{d}y$ (sama untuk setiap ketinggian, hasil Archimedes), jadi rata-ratanya tepat di tengah: $y_0 = \tfrac12 R$.`,
      r`Silinder pejal: irisan sama besar di semua ketinggian, $y_0 = \tfrac12 h$.`,
    ],
    answer: r`Kerucut/limas pejal – $\tfrac14 h$; selimut kerucut – $\tfrac13 h$; setengah bola pejal – $\tfrac38 R$; kulit setengah bola – $\tfrac12 R$; silinder pejal – $\tfrac12 h$.`,
    check: [
      { value: yBar((y) => (1 - y) ** 2, 0, 1), expect: 0.25, label: 'kerucut/limas' },
      { value: yBar((y) => 1 - y, 0, 1), expect: 1 / 3, label: 'selimut kerucut' },
      { value: yBar((y) => 1 - y * y, 0, 1), expect: 0.375, label: 'setengah bola pejal' },
      { value: yBar(() => 1, 0, 1), expect: 0.5, label: 'kulit setengah bola' },
    ],
    tips: r`Pola umum: makin banyak bahan di dekat alas, makin rendah titik beratnya. Pejal lebih rendah daripada kulit dengan bentuk yang sama ($\tfrac14 h \lt \tfrac13 h$; $\tfrac38 R \lt \tfrac12 R$).`,
    mistakes: r`Tertukar antara setengah bola pejal ($\tfrac38 R$) dan kulitnya ($\tfrac12 R$), atau antara kerucut pejal ($\tfrac14 h$) dan selimutnya ($\tfrac13 h$).`,
  },
  {
    id: 'keseimbangan-titikberat-17',
    sub: 'titikberat',
    lv: 1,
    form: 'IS',
    type: 'Limas pejal',
    q: r`Sebuah limas segi empat beraturan pejal homogen (misalnya pemberat kertas) tingginya $20\un{cm}$. Berapa jarak titik beratnya dari alas?`,
    scene: {
      aria: 'Limas segi empat beraturan pejal setinggi 20 cm, rusuk belakang putus-putus',
      r: [-9, 15, -3, 22],
      items: [
        {
          t: 'shape',
          pts: [
            [-6, 0],
            [6, 0],
            [9, 3.5],
            [1.5, 20],
          ],
        },
        { t: 'line', a: [6, 0], b: [1.5, 20], width: 2, color: 'var(--c)' },
        ...dashed([
          [-6, 0],
          [-3, 3.5],
          [9, 3.5],
        ]),
        ...dashed([
          [-3, 3.5],
          [1.5, 20],
        ]),
        { t: 'line', a: [1.5, 1.75], b: [1.5, 20], dash: true, width: 1.3 },
        { t: 'point', p: [1.5, 1.75] },
        { t: 'line', a: [1.5, 20], b: [12, 20], dash: true, width: 1, color: 'var(--ol)' },
        { t: 'line', a: [1.5, 1.75], b: [12, 1.75], dash: true, width: 1, color: 'var(--ol)' },
        { t: 'dim', a: [12, 1.75], b: [12, 20], off: -8, label: r`20\un{cm}` },
        wAt([1.5, 1.75 + 18.25 / 4], 2.6),
      ],
    },
    hideFbd: true,
    known: [[r`Tinggi limas`, r`$h = 20\un{cm}$`]],
    asked: [r`Jarak titik berat dari alas`],
    steps: [
      r`Seperti kerucut pejal, irisan mendatar limas adalah persegi yang sisinya mengecil linear ke puncak, sehingga luasnya sebanding $(h - y)^2$. Titik berat limas pejal: $\tfrac14 h$ dari alas, pada garis tinggi.`,
      r`$y_0 = \tfrac14(20) = 5\un{cm}$`,
    ],
    answer: r`$5\un{cm}$ dari alas (atau $15\un{cm}$ dari puncak), pada garis tinggi limas.`,
    numeric: { value: 5, unit: 'cm' },
    check: [
      { value: 20 / 4, expect: 5, label: 'h/4' },
      { value: yBar((y) => (12 * (1 - y / 20)) ** 2, 0, 20), expect: 5, label: 'integral irisan persegi' },
    ],
    quick: r`Bentuk alas (lingkaran atau persegi) tidak mengubah faktor $\tfrac14$, karena yang menentukan adalah cara luas irisan mengecil ✓.`,
    mistakes: r`Memakai $\tfrac13 h \approx 6{,}7\un{cm}$ seperti segitiga.`,
  },
  {
    id: 'keseimbangan-titikberat-18',
    sub: 'titikberat',
    lv: 3,
    form: 'UR',
    type: 'Silinder pejal dan kerucut pejal',
    q: r`Sebuah benda pejal homogen terdiri atas silinder (jari-jari $6\un{cm}$, tinggi $12\un{cm}$) dan kerucut (jari-jari $6\un{cm}$, tinggi $12\un{cm}$) yang alasnya menempel pada tutup atas silinder, seperti roket mainan. Tentukan tinggi titik berat benda dari alas silinder.`,
    scene: {
      aria: 'Silinder jari-jari 6 cm tinggi 12 cm dengan kerucut tinggi 12 cm di atasnya',
      r: [-11, 15, -4.5, 26],
      items: [
        ...cyl(0, 0, 6, 12, false),
        { t: 'shape', pts: [[0, 24], ...ell([0, 12], 6, 6 * E, 180, 360)] },
        { t: 'line', a: [0, 0], b: [0, 24], dash: true, width: 1.3 },
        { t: 'line', a: [0, 24], b: [10, 24], dash: true, width: 1, color: 'var(--ol)' },
        { t: 'dim', a: [10, 0], b: [10, 12], off: -8, label: r`12\un{cm}` },
        { t: 'dim', a: [10, 12], b: [10, 24], off: -8, label: r`12\un{cm}` },
        { t: 'line', a: [0, 0], b: [6, 0], dash: true, width: 1.3 },
        { t: 'label', p: [3, 1.1], tex: r`6\un{cm}`, size: 12 },
        wAt([0, 8.25], 3),
      ],
    },
    hideFbd: true,
    known: [
      [r`Silinder`, r`$R = 6\un{cm}$, $H = 12\un{cm}$`],
      [r`Kerucut`, r`$R = 6\un{cm}$, $h = 12\un{cm}$`],
    ],
    asked: [r`$y_0$ dari alas silinder`],
    steps: [
      r`Benda pejal homogen: bobotnya volume. $V_1 = \pi R^2H = \pi(36)(12) = 432\pi\un{cm^3}$, $y_1 = \tfrac12 H = 6\un{cm}$.`,
      r`$V_2 = \tfrac13\pi R^2h = \tfrac13\pi(36)(12) = 144\pi\un{cm^3}$, $y_2 = H + \tfrac14 h = 12 + 3 = 15\un{cm}$.`,
      r`$y_0 = \dfrac{V_1y_1 + V_2y_2}{V_1 + V_2} = \dfrac{432\pi(6) + 144\pi(15)}{576\pi} = \dfrac{2592 + 2160}{576} = 8{,}25\un{cm}$`,
    ],
    answer: r`$y_0 = 8{,}25\un{cm}$ dari alas silinder, pada sumbunya.`,
    numeric: { value: 8.25, unit: 'cm' },
    check: [
      { value: (432 * 6 + 144 * 15) / 576, expect: 8.25, label: 'y0' },
      {
        value:
          (simpson((y) => y * 36, 0, 12) + simpson((y) => y * (6 * (1 - (y - 12) / 12)) ** 2, 12, 24)) /
          (simpson(() => 36, 0, 12) + simpson((y) => (6 * (1 - (y - 12) / 12)) ** 2, 12, 24)),
        expect: 8.25,
        label: 'y0 (integral irisan)',
      },
    ],
    quick: r`$\pi$ saling meniadakan, dan volume kerucut sepertiga silinder (rasio bobot $3 : 1$) ✓. $y_0$ di dalam silinder karena silinder jauh lebih berat.`,
    mistakes: r`Memakai $y_2 = 12 + \tfrac13(12) = 16$ (rumus segitiga) sehingga $y_0 = 8{,}5\un{cm}$, atau lupa menambah tinggi silinder ($y_2 = 3$) sehingga $y_0 = 5{,}25\un{cm}$.`,
  },
  {
    id: 'keseimbangan-titikberat-19',
    sub: 'titikberat',
    lv: 3,
    form: 'UR',
    type: 'Silinder pejal dan setengah bola pejal',
    q: r`Mainan homogen terdiri atas setengah bola pejal berjari-jari $8\un{cm}$ di bagian bawah dan silinder pejal berjari-jari $8\un{cm}$ setinggi $8\un{cm}$ yang menempel di bidang datar setengah bola. (a) Tentukan tinggi titik berat mainan dari titik terendahnya. (b) Bila mainan didirikan di lantai lalu dimiringkan sedikit, apakah ia kembali tegak?`,
    scene: {
      aria: 'Setengah bola pejal jari-jari 8 cm di bawah dan silinder 8 cm di atasnya',
      r: [-12, 16, -2.4, 19],
      items: [
        { t: 'floor', y: 0, x0: -11, x1: 11 },
        ...bowl(0, 8, 8, false),
        ...cyl(0, 8, 8, 8),
        { t: 'line', a: [0, 0], b: [0, 16], dash: true, width: 1.3 },
        { t: 'point', p: [0, 8] },
        { t: 'label', p: [-1.1, 8.7], tex: 'O', size: 14 },
        { t: 'line', a: [8, 16], b: [12.5, 16], dash: true, width: 1, color: 'var(--ol)' },
        { t: 'line', a: [0, 0], b: [12.5, 0], dash: true, width: 1, color: 'var(--ol)' },
        { t: 'dim', a: [12.5, 0], b: [12.5, 8], off: -8, label: r`8\un{cm}` },
        { t: 'dim', a: [12.5, 8], b: [12.5, 16], off: -8, label: r`8\un{cm}` },
        wAt([0, 9.2], 3),
      ],
    },
    hideFbd: true,
    known: [
      [r`Setengah bola`, r`$R = 8\un{cm}$`],
      [r`Silinder`, r`$R = 8\un{cm}$, $H = 8\un{cm}$`],
      [r`Acuan`, r`titik terendah (di lantai)`],
    ],
    asked: [r`(a) $y_0$ dari titik terendah`, r`(b) Kembali tegak atau tidak`],
    steps: [
      r`Setengah bola: $V_1 = \tfrac23\pi R^3 = \tfrac23\pi(512) = \tfrac{1024}{3}\pi\un{cm^3}$. Titik beratnya $\tfrac38 R = 3\un{cm}$ di <b>bawah</b> bidang datar, jadi $y_1 = 8 - 3 = 5\un{cm}$ dari titik terendah.`,
      r`Silinder: $V_2 = \pi R^2H = 512\pi\un{cm^3}$, $y_2 = 8 + 4 = 12\un{cm}$.`,
      r`$y_0 = \dfrac{\tfrac{1024}{3}(5) + 512(12)}{\tfrac{1024}{3} + 512} = \dfrac{1706{,}7 + 6144}{853{,}3} = 9{,}2\un{cm}$`,
      r`(b) Saat dimiringkan, mainan menggelinding pada permukaan bola yang pusat kelengkungannya di O ($8\un{cm}$ dari lantai). Titik berat ($9{,}2\un{cm}$) berada di <b>atas</b> O, sehingga berat menghasilkan torsi yang memperbesar kemiringan: keseimbangan labil, mainan roboh.`,
    ],
    answer: r`(a) $y_0 = 9{,}2\un{cm}$ dari titik terendah ($1{,}2\un{cm}$ di atas sambungan). (b) Tidak; titik berat di atas pusat setengah bola, jadi keseimbangannya labil.`,
    numeric: { value: 9.2, unit: 'cm' },
    check: [
      { value: 8 - (3 / 8) * 8, expect: 5, label: 'y1' },
      { value: ((2 / 3) * 512 * 5 + 512 * 12) / ((2 / 3) * 512 + 512), expect: 9.2, label: 'y0' },
      {
        value:
          (simpson((y) => y * (64 - (8 - y) ** 2), 0, 8) + simpson((y) => y * 64, 8, 16)) /
          (simpson((y) => 64 - (8 - y) ** 2, 0, 8) + simpson(() => 64, 8, 16)),
        expect: 9.2,
        label: 'y0 (integral irisan)',
      },
    ],
    quick: r`Agar mainan kembali tegak, titik berat harus di bawah O; itu terjadi bila $H \lt \tfrac{R}{\sqrt2} \approx 5{,}7\un{cm}$ (lihat subtopik jenis keseimbangan). Di sini $H = 8\un{cm}$, terlalu tinggi ✓.`,
    mistakes: r`Memakai $\tfrac38 R$ sebagai jarak dari titik terendah ($y_1 = 3$), padahal $\tfrac38 R$ diukur dari <b>bidang datar</b> setengah bola.`,
  },
  {
    id: 'keseimbangan-titikberat-20',
    sub: 'titikberat',
    lv: 4,
    form: 'UR',
    type: 'Menentukan dimensi agar titik berat di sambungan',
    src: 'OSN-K',
    q: r`Pelat homogen terdiri atas setengah lingkaran berjari-jari $R = 12\un{cm}$ (di bawah) dan persegi panjang selebar $2R$ setinggi $a$ yang menempel pada diameternya. (a) Tentukan $a$ agar titik berat pelat tepat pada garis sambungan. (b) Pelat diberdirikan di lantai dengan sisi lengkungnya di bawah. Jelaskan jenis keseimbangannya untuk $a$ tersebut, untuk $a$ lebih kecil, dan untuk $a$ lebih besar.`,
    scene: {
      aria: 'Persegi panjang lebar 24 cm setinggi a di atas setengah lingkaran berjari-jari 12 cm',
      r: [-15.5, 17, -14.5, 12.6],
      items: [
        { t: 'shape', pts: [[12, 0], [12, A20], [-12, A20], [-12, 0], ...arc([0, 0], 12, 180, 360, 72)] },
        { t: 'line', a: [-12, 0], b: [12, 0], dash: true, width: 1.3 },
        { t: 'point', p: [0, 0], label: 'O' },
        { t: 'dim', a: [0, 0], b: [8.4853, -8.4853], off: 14, label: '{R}' },
        { t: 'dim', a: [12, 0], b: [12, A20], off: -22, label: '{a}' },
        { t: 'dim', a: [-12, A20], b: [12, A20], off: 18, label: '{2R}' },
        wAt([0, 0], 4),
      ],
    },
    hideFbd: true,
    known: [
      [
        r`Setengah lingkaran`,
        r`$R = 12\un{cm}$, $A_1 = \tfrac12\pi R^2$, titik berat $\tfrac{4R}{3\pi}$ di bawah sambungan`,
      ],
      [r`Persegi panjang`, r`$2R \times a$, $A_2 = 2Ra$, titik berat $\tfrac{a}{2}$ di atas sambungan`],
    ],
    asked: [r`(a) $a$ agar $y_0 = 0$ (di sambungan)`, r`(b) Jenis keseimbangan`],
    steps: [
      r`(a) Ambil sambungan sebagai $y = 0$. Titik berat di sambungan berarti jumlah momen luas terhadap garis itu nol: $A_2\cdot\tfrac{a}{2} - A_1\cdot\tfrac{4R}{3\pi} = 0$.`,
      r`$2Ra\cdot\dfrac{a}{2} = \dfrac{\pi R^2}{2}\cdot\dfrac{4R}{3\pi} \;\Rightarrow\; Ra^2 = \dfrac{2R^3}{3} \;\Rightarrow\; a = R\sqrt{\tfrac23}$`,
      r`$a = 12\sqrt{\tfrac23} = 12(0{,}816) \approx 9{,}8\un{cm}$`,
      r`(b) Pelat bergoyang pada lengkungan yang pusatnya O (pada sambungan). Bila $a = R\sqrt{2/3}$, titik berat tepat di O: ketinggiannya tidak berubah saat pelat menggelinding, keseimbangannya <b>netral</b> (diam di kemiringan mana pun).`,
      r`Bila $a$ lebih kecil, titik berat di bawah O: saat dimiringkan titik berat naik dan pelat kembali, <b>stabil</b>. Bila $a$ lebih besar, titik berat di atas O: <b>labil</b>, pelat roboh.`,
    ],
    answer: r`(a) $a = R\sqrt{\tfrac23} \approx 9{,}8\un{cm}$. (b) Netral untuk $a = 9{,}8\un{cm}$; stabil bila $a$ lebih kecil; labil bila $a$ lebih besar.`,
    numeric: { value: 9.8, unit: 'cm' },
    check: [
      { value: 12 * Math.sqrt(2 / 3), expect: 9.8, label: 'a' },
      {
        value: 24 * A20 * (A20 / 2) - ((PI * 144) / 2) * ((4 * 12) / (3 * PI)),
        expect: 0,
        tol: 1e-6,
        label: 'momen total',
      },
    ],
    quick: r`$a/R = \sqrt{2/3} \approx 0{,}82$, tidak bergantung pada ukuran pelat (hasil skala) ✓. Dimensi: $\sqrt{\mathrm{cm^2}} = \mathrm{cm}$ ✓.`,
    mistakes: r`Memakai $\tfrac{2R}{\pi}$ (kawat busur) untuk bidang setengah lingkaran, atau lupa bahwa titik berat setengah lingkaran berada di sisi <b>berlawanan</b> (tanda negatif).`,
  },
  {
    id: 'keseimbangan-titikberat-21',
    sub: 'titikberat',
    lv: 2,
    form: 'DP',
    type: 'Titik berat dari percobaan menggantung',
    q: r`Siswa menggambar karton homogen berbentuk L pada kertas berpetak sentimeter (persegi $12 \times 12$ yang pojok kanan atasnya dipotong $6 \times 6$, O di pojok kiri bawah). Karton digantung bebas pada paku di beberapa titik, dan setiap kali benang bandul (garis tegak) dari paku ditandai di tepi karton:
<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Percobaan</th><th>Titik gantung</th><th>Benang memotong tepi di</th></tr></thead><tbody><tr><td>1</td><td>A$(0; 12)$</td><td>$(8{,}6; 0)$</td></tr><tr><td>2</td><td>B$(12; 0)$</td><td>$(0; 8{,}6)$</td></tr><tr><td>3</td><td>C$(6; 12)$</td><td>$(4{,}3; 0)$</td></tr></tbody></table></div>
(a) Tentukan koordinat titik berat dari percobaan 1 dan 2. (b) Uji dengan percobaan 3. (c) Bandingkan dengan hasil perhitungan luas.`,
    scene: {
      aria: 'Karton L pada grid sentimeter dengan titik gantung A, B, C dan titik potong benang di tepi',
      r: [-1.3, 13.4, -1.6, 13.4],
      grid: true,
      items: [
        ...axes(12.8, 12.8),
        { t: 'shape', pts: L21 },
        { t: 'point', p: [0, 12], label: 'A' },
        { t: 'point', p: [12, 0], label: 'B' },
        { t: 'point', p: [6, 12], label: 'C' },
        { t: 'point', p: [P21.a, 0], color: 'var(--onv)' },
        { t: 'point', p: [0, P21.b], color: 'var(--onv)' },
        { t: 'point', p: [P21.c, 0], color: 'var(--onv)' },
        { t: 'force', at: [0, 12], vec: [P21.a, -12], kind: 'w', dashed: true, tail: false, label: '1' },
        { t: 'force', at: [12, 0], vec: [-12, P21.b], kind: 'w', dashed: true, tail: false, label: '2' },
        { t: 'force', at: [6, 12], vec: [P21.c - 6, -12], kind: 'w', dashed: true, tail: false, label: '3' },
      ],
    },
    hideFbd: true,
    known: [
      [r`Garis 1`, r`melalui $(0; 12)$ dan $(8{,}6; 0)$`],
      [r`Garis 2`, r`melalui $(12; 0)$ dan $(0; 8{,}6)$`],
      [r`Garis 3`, r`melalui $(6; 12)$ dan $(4{,}3; 0)$`],
    ],
    asked: [r`(a) Perpotongan garis 1 dan 2`, r`(b) Uji garis 3`, r`(c) Perbandingan dengan teori`],
    steps: [
      r`Saat benda tergantung diam, titik berat selalu tepat di bawah titik gantung (torsi berat terhadap paku nol). Jadi setiap benang bandul melewati titik berat, dan titik berat adalah perpotongan garis-garis itu.`,
      r`(a) Garis 1: $y = 12 - \dfrac{12}{8{,}6}x = 12 - 1{,}395x$. Garis 2: $y = 8{,}6 - \dfrac{8{,}6}{12}x = 8{,}6 - 0{,}717x$.`,
      r`Samakan: $12 - 1{,}395x = 8{,}6 - 0{,}717x \Rightarrow 3{,}4 = 0{,}679x \Rightarrow x \approx 5{,}01\un{cm}$, lalu $y = 8{,}6 - 0{,}717(5{,}01) \approx 5{,}01\un{cm}$.`,
      r`(b) Garis 3 pada $y = 5{,}01$: $x = 4{,}3 + (6 - 4{,}3)\dfrac{5{,}01}{12} = 4{,}3 + 0{,}71 = 5{,}01\un{cm}$. Ketiga garis bertemu di satu titik ✓.`,
      r`(c) Teori (cara pengurangan): persegi $144\un{cm^2}$ di $(6; 6)$ dikurangi potongan $36\un{cm^2}$ di $(9; 9)$: $x_0 = y_0 = \dfrac{864 - 324}{108} = 5\un{cm}$. Selisih percobaan $\approx 0{,}01\un{cm}$ ($0{,}2\%$), sesuai ketelitian penggaris $0{,}1\un{cm}$.`,
    ],
    answer: r`(a) $\approx (5{,}0; 5{,}0)\un{cm}$; (b) garis 3 melalui titik yang sama; (c) teori memberi tepat $(5; 5)\un{cm}$, selisih sekitar $0{,}2\%$.`,
    numeric: { value: 5, unit: 'cm', tol: 0.02 },
    check: [
      { value: X21, expect: 5.01, label: 'x0 percobaan' },
      { value: Y21, expect: 5.01, label: 'y0 percobaan' },
      { value: P21.c + ((6 - P21.c) * Y21) / 12, expect: 5.01, label: 'garis 3 di y0' },
      { value: (144 * 6 - 36 * 9) / (144 - 36), expect: 5, label: 'x0 teori' },
      { value: centroid(L21)[1], expect: 5, label: 'y0 teori (shoelace)' },
    ],
    quick: r`Bentuk L simetris terhadap garis $y = x$, dan data percobaan 1 dan 2 juga simetris, jadi $x_0 = y_0$ ✓.`,
    mistakes: r`Menarik garis dari titik gantung ke <b>tengah</b> karton, bukan mengikuti benang bandul. Garis harus mengikuti arah tegak saat karton tergantung diam.`,
    tips: r`Dua garis sudah cukup menentukan titik berat; garis ketiga dipakai untuk memeriksa ketelitian percobaan.`,
  },
  {
    id: 'keseimbangan-titikberat-22',
    sub: 'titikberat',
    lv: 3,
    form: 'PB',
    type: 'Pembuktian titik berat segitiga di sepertiga tinggi',
    q: r`Garis berat segitiga adalah garis dari sebuah titik sudut ke titik tengah sisi di depannya. (a) Jelaskan mengapa titik berat bidang segitiga homogen terletak pada setiap garis beratnya. (b) Buktikan bahwa perpotongan garis-garis berat berjarak $\tfrac13 h$ dari alas. (c) Hitung koordinat titik berat segitiga A$(0; 0)$, B$(12; 0)$, C$(3; 9)$ (dalam cm).`,
    scene: {
      aria: 'Segitiga A(0,0), B(12,0), C(3,9) dengan tiga garis berat putus-putus ke titik tengah sisi M, N, K',
      r: [-1.6, 13.6, -1.8, 10.4],
      grid: true,
      items: [
        ...axes(13, 9.8),
        {
          t: 'shape',
          pts: [
            [0, 0],
            [12, 0],
            [3, 9],
          ],
        },
        { t: 'line', a: [3, 9], b: [6, 0], dash: true, width: 1.4 },
        { t: 'line', a: [0, 0], b: [7.5, 4.5], dash: true, width: 1.4 },
        { t: 'line', a: [12, 0], b: [1.5, 4.5], dash: true, width: 1.4 },
        { t: 'point', p: [12, 0], label: 'B' },
        { t: 'point', p: [3, 9], label: 'C' },
        { t: 'point', p: [6, 0], label: 'M' },
        { t: 'point', p: [7.5, 4.5], label: 'N' },
        { t: 'point', p: [1.5, 4.5], label: 'K' },
        { t: 'label', p: [0.7, 0.6], tex: 'A', size: 14 },
        wAt([5, 3], 1.6),
      ],
    },
    hideFbd: true,
    known: [
      [r`Segitiga umum`, r`A$(0; 0)$, B$(b; 0)$, C$(c; h)$`],
      [r`Data (c)`, r`$b = 12$, $c = 3$, $h = 9$ (cm)`],
    ],
    asked: [r`(a) Alasan`, r`(b) Bukti $y_0 = \tfrac13 h$`, r`(c) $(x_0; y_0)$`],
    steps: [
      r`(a) Iris segitiga menjadi pita-pita tipis sejajar AB. Setiap pita adalah "batang" homogen yang titik beratnya di tengah pita. Titik-titik tengah semua pita terletak pada garis CM (M titik tengah AB), karena garis dari C memotong setiap pita sejajar di tengahnya (kesebangunan). Jadi titik berat segitiga ada pada CM. Alasan yang sama berlaku untuk garis berat dari A dan dari B.`,
      r`(b) Garis berat dari C ke $M\left(\tfrac{b}{2}; 0\right)$: titik-titiknya $C + t(M - C)$, sehingga $y = h(1 - t)$. Garis berat dari A ke titik tengah BC, $N\left(\tfrac{b + c}{2}; \tfrac{h}{2}\right)$: titik-titiknya $sN$, sehingga $y = \tfrac{sh}{2}$.`,
      r`Samakan koordinat $x$ dan $y$: $c + t\left(\tfrac{b}{2} - c\right) = s\,\tfrac{b + c}{2}$ dan $h(1 - t) = \tfrac{sh}{2}$. Dari persamaan kedua $s = 2(1 - t)$; masukkan ke persamaan pertama: $c + \tfrac{tb}{2} - tc = (1 - t)(b + c)$, sehingga $t\left(\tfrac{3b}{2}\right) = b \Rightarrow t = \tfrac23$.`,
      r`Jadi perpotongan ada di $\tfrac23$ panjang garis berat dari titik sudut, dan $y_0 = h\left(1 - \tfrac23\right) = \tfrac13 h$. Koordinat lengkapnya $G = \left(\tfrac{0 + b + c}{3}; \tfrac{0 + 0 + h}{3}\right)$, rata-rata ketiga titik sudut. $\blacksquare$`,
      r`(c) $x_0 = \dfrac{0 + 12 + 3}{3} = 5\un{cm}$ dan $y_0 = \dfrac{0 + 0 + 9}{3} = 3\un{cm} = \tfrac13(9)$.`,
    ],
    answer: r`Titik berat segitiga = perpotongan garis berat, $\tfrac23$ dari titik sudut sepanjang garis berat, yaitu $\tfrac13 h$ dari alas. Untuk data (c): $G(5; 3)\un{cm}$.`,
    numeric: { value: 3, unit: 'cm' },
    check: [
      { value: (0 + 12 + 3) / 3, expect: 5, label: 'x0' },
      { value: 9 / 3, expect: 3, label: 'y0' },
      { value: 9 * (1 - 2 / 3), expect: 3, label: 'y pada t = 2/3' },
      { value: yBar((y) => 12 * (1 - y / 9), 0, 9), expect: 3, label: 'y0 (integral pita)' },
      {
        value: centroid([
          [0, 0],
          [12, 0],
          [3, 9],
        ])[0],
        expect: 5,
        label: 'x0 (shoelace)',
      },
    ],
    quick: r`Hasil $\tfrac13 h$ tidak bergantung pada letak C (nilai $c$), jadi berlaku untuk semua segitiga ✓. Cek integral: $y_0 = \dfrac{\int_0^h y\,b(1 - y/h)\,\mathrm{d}y}{bh/2} = \dfrac{bh^2/6}{bh/2} = \dfrac{h}{3}$ ✓.`,
    mistakes: r`Menganggap titik berat di tengah tinggi ($\tfrac12 h$), atau mengukur $\tfrac13$ dari titik sudut, bukan dari alas.`,
  },
  {
    id: 'keseimbangan-titikberat-23',
    sub: 'titikberat',
    lv: 2,
    form: 'RK',
    type: 'Urutkan tinggi titik berat bangun ruang',
    q: r`Lima benda homogen berikut semuanya setinggi $h$ dan diletakkan di lantai. Urutkan tinggi titik beratnya dari lantai, dari yang <b>tertinggi</b>.`,
    opts: [
      r`A: kerucut pejal, alas di lantai`,
      r`B: silinder pejal`,
      r`C: setengah bola pejal ($R = h$), bidang datar di lantai`,
      r`D: selimut kerucut tanpa alas (topi), bukaan di lantai`,
      r`E: setengah bola pejal ($R = h$), sisi lengkung di lantai`,
    ],
    ans: [4, 1, 2, 3, 0],
    scene: {
      aria: 'Lima benda setinggi sama di lantai: kerucut pejal, silinder, setengah bola dengan bidang datar di bawah, selimut kerucut, setengah bola terbalik',
      r: [-3.6, 41.4, -3.2, 8],
      items: [
        { t: 'floor', y: 0, x0: -3.4, x1: 41.2 },
        ...cone(0, 0, 2.4, 6),
        ...cyl(6.6, 0, 2.2, 6),
        ...dome(15, 0, 6),
        ...cone(24.4, 0, 2.4, 6, true),
        ...bowl(34.6, 6, 6),
        { t: 'label', p: [0, -1.9], tex: 'A', size: 14 },
        { t: 'label', p: [6.6, -1.9], tex: 'B', size: 14 },
        { t: 'label', p: [15, -1.9], tex: 'C', size: 14 },
        { t: 'label', p: [24.4, -1.9], tex: 'D', size: 14 },
        { t: 'label', p: [34.6, -1.9], tex: 'E', size: 14 },
        wAt([0, 1.5], 1.2),
        wAt([6.6, 3], 1.2),
        wAt([15, 2.25], 1.2),
        wAt([24.4, 2], 1.2),
        wAt([34.6, 3.75], 1.2),
      ],
    },
    hideFbd: true,
    known: [[r`Semua benda`, r`tinggi $h$ (untuk setengah bola, $R = h$)`]],
    asked: [r`Urutan tinggi titik berat dari lantai, terbesar dulu`],
    steps: [
      r`A: $\tfrac14 h = 0{,}25h$. B: $\tfrac12 h = 0{,}5h$. C: $\tfrac38 R = 0{,}375h$. D: $\tfrac13 h \approx 0{,}333h$.`,
      r`E: titik berat setengah bola tetap $\tfrac38 R$ dari <b>bidang datarnya</b>, tetapi kini bidang datar di atas (setinggi $h$). Dari lantai: $h - \tfrac38 h = \tfrac58 h = 0{,}625h$.`,
      r`Urutkan: $0{,}625 \gt 0{,}5 \gt 0{,}375 \gt 0{,}333 \gt 0{,}25$.`,
    ],
    answer: r`E &gt; B &gt; C &gt; D &gt; A`,
    check: [
      { value: 1 - yBar((y) => 1 - y * y, 0, 1), expect: 0.625, label: 'E' },
      { value: yBar(() => 1, 0, 1), expect: 0.5, label: 'B' },
      { value: yBar((y) => 1 - y * y, 0, 1), expect: 0.375, label: 'C' },
      { value: yBar((y) => 1 - y, 0, 1), expect: 1 / 3, label: 'D' },
      { value: yBar((y) => (1 - y) ** 2, 0, 1), expect: 0.25, label: 'A' },
    ],
    quick: r`Benda yang bahannya banyak di dekat lantai (A, C) punya titik berat rendah; membalik setengah bola (E) memindahkan bagian lebar ke atas ✓.`,
    mistakes: r`Menganggap C dan E sama tingginya karena bendanya sama. Rumus $\tfrac38 R$ selalu diukur dari bidang datar, jadi posisi benda menentukan acuan.`,
  },
  {
    id: 'keseimbangan-titikberat-24',
    sub: 'titikberat',
    lv: 1,
    form: 'KO',
    type: 'Titik berat di luar benda',
    q: r`Perhatikan tiga benda homogen tipis: cincin, bumerang berbentuk V, dan huruf L. (a) Di mana kira-kira titik berat masing-masing? (b) Benarkan atau salahkan pernyataan "titik berat selalu berada di dalam bahan benda". (c) Bagaimana kamu bisa membuktikan letak titik berat cincin dengan menggantungnya?`,
    scene: {
      aria: 'Cincin, bumerang berbentuk V, dan huruf L',
      r: [-4.2, 18.4, -4.6, 4.6],
      items: [
        { t: 'shape', circle: [[0, 0], 3] },
        { t: 'shape', circle: [[0, 0], 2.2], hole: true },
        { t: 'shape', pts: BOOM },
        { t: 'shape', pts: L24 },
        { t: 'label', p: [0, -3.9], tex: 'cincin', size: 12, color: 'var(--onv)' },
        { t: 'label', p: [7.2, -3.9], tex: 'bumerang', size: 12, color: 'var(--onv)' },
        { t: 'label', p: [14.5, -3.9], tex: 'huruf L', size: 12, color: 'var(--onv)' },
        wAt([0, 0], 1.4),
        wAt(centroid(BOOM), 1.4),
        wAt(centroid(L24), 1.4),
      ],
    },
    hideFbd: true,
    known: [],
    asked: [r`(a) Letak titik berat`, r`(b) Benar/salah pernyataan`, r`(c) Cara pembuktian`],
    steps: [
      r`(a) Cincin: tepat di pusat lingkaran (simetri), padahal pusatnya lubang. Bumerang V: pada sumbu simetrinya, di antara kedua lengan (ruang kosong). Huruf L: di daerah siku, di luar kedua lengannya bila lengannya tipis.`,
      r`(b) <b>Salah.</b> Titik berat adalah titik tangkap resultan gaya berat, yaitu rata-rata posisi yang dibobot massa. Rata-rata itu tidak harus berada di lokasi yang ada bahannya.`,
      r`(c) Gantung cincin di satu titik pada tepinya dengan benang bandul dari titik gantung: benang lewat pusat cincin. Ulangi dari titik lain: benang kedua juga lewat pusat. Perpotongan kedua garis (di ruang kosong) adalah titik berat.`,
      r`Akibat praktis: atlet lompat tinggi gaya Fosbury melengkungkan badan sehingga titik beratnya bisa lewat <b>di bawah</b> mistar walaupun badannya melewati mistar.`,
    ],
    answer: r`Cincin: di pusat (lubang); bumerang: di antara kedua lengan; huruf L: di daerah siku. Pernyataan itu salah: titik berat bisa berada di luar bahan, dan dapat dibuktikan dengan perpotongan benang bandul.`,
    tips: r`Benda bisa ditopang tepat di titik beratnya hanya bila titik itu berada pada bahannya. Cincin tidak bisa diseimbangkan di ujung jari pada pusatnya, tetapi bisa diseimbangkan dengan menggantungnya.`,
    mistakes: r`Mengira titik berat cincin ada di bahan cincin (misalnya di titik terbawah) karena "di pusat tidak ada apa-apa".`,
  },
];
