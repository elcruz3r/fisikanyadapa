/** B2. Keseimbangan partikel — 9 bentuk soal (docs/outline-bank-soal.md). */
import type { Example } from '../../types';
import { inclineGeom } from '../../../core/scene/geom';

const r = String.raw;
const DEG = Math.PI / 180;
const S37 = 0.6; // sin 37° (pendekatan buku)
const C37 = 0.8; // cos 37° (pendekatan buku)
const S3 = Math.sqrt(3);

/* partikel-05: kabel 10 m di antara dua tiang, lampu 2 kg di tengah */
const sin05 = (d: number) => d / Math.hypot(5, d);
const T05a = 20 / (2 * sin05(0.1));
const T05b = 20 / (2 * sin05(0.5));

/* partikel-06: balok di bidang miring licin, θ = 37°, kasus (b) tali mendatar ke pasak */
const inc06 = inclineGeom([0, 0], 4, 37);
const blk06 = inc06.at(1.8, 0.35);
const peg06x = blk06[0] + 0.5;
const peg06y = peg06x * (S37 / C37);

/* partikel-08: lima susunan dua tali simetris, tali panjang 1 satuan */
const ANG08 = [45, 0, 60, 30, 75];
const T08 = ANG08.map((a) => 100 / (2 * Math.cos(a * DEG)));
const X08 = [0, 2.3, 4.6, 6.9, 9.2];
const scene08 = ANG08.flatMap((a, i) => {
  const x = X08[i];
  const L = ['A', 'B', 'C', 'D', 'E'][i];
  if (a === 0) {
    return [
      {
        t: 'rope' as const,
        pts: [
          [x - 0.12, 0],
          [x - 0.12, -0.95],
        ] as [number, number][],
      },
      {
        t: 'rope' as const,
        pts: [
          [x + 0.12, 0],
          [x + 0.12, -0.95],
        ] as [number, number][],
      },
      { t: 'block' as const, c: [x, -1.13] as [number, number], w: 0.4, h: 0.36 },
      { t: 'label' as const, p: [x, -1.75] as [number, number], tex: L },
    ];
  }
  const s = Math.sin(a * DEG);
  const c = Math.cos(a * DEG);
  return [
    {
      t: 'rope' as const,
      pts: [
        [x - s, 0],
        [x, -c],
        [x + s, 0],
      ] as [number, number][],
    },
    {
      t: 'rope' as const,
      pts: [
        [x, -c],
        [x, -c - 0.25],
      ] as [number, number][],
    },
    { t: 'block' as const, c: [x, -c - 0.43] as [number, number], w: 0.4, h: 0.36 },
    { t: 'label' as const, p: [x, -1.75] as [number, number], tex: L },
  ];
});

/* partikel-09: data meja gaya; w = 10,0 N */
const D09 = [
  { a1: 30, a2: 30, F1: 5.8, F2: 5.7 },
  { a1: 30, a2: 60, F1: 8.7, F2: 5.0 },
  { a1: 45, a2: 45, F1: 7.1, F2: 7.0 },
  { a1: 60, a2: 60, F1: 10.6, F2: 9.9 },
];
const FX09 = D09.map((d) => d.F1 * Math.sin(d.a1 * DEG) - d.F2 * Math.sin(d.a2 * DEG));
const FY09 = D09.map((d) => d.F1 * Math.cos(d.a1 * DEG) + d.F2 * Math.cos(d.a2 * DEG) - 10);
const R09 = FX09.map((x, i) => Math.hypot(x, FY09[i]));
const fmt2 = (x: number) => x.toFixed(2).replace('.', '{,}');
const fmt1 = (x: number) => x.toFixed(1).replace('.', '{,}');

export const SOAL: Example[] = [
  {
    id: 'keseimbangan-partikel-01',
    sub: 'partikel',
    lv: 1,
    form: 'IS',
    type: 'Benda digantung dua tali simetris',
    q: r`Sebuah pot bunga bermassa $4\un{kg}$ digantung dengan dua tali yang sama panjang. Masing-masing tali membentuk sudut $30^\circ$ terhadap langit-langit (lihat gambar). Berapa tegangan setiap tali? ($g = 10\mss$)`,
    scene: {
      aria: 'Beban 4 kg digantung dua tali simetris yang masing-masing membentuk 30 derajat terhadap langit-langit',
      items: [
        { t: 'ceiling', y: 0, x0: -2.3, x1: 2.3 },
        {
          t: 'rope',
          pts: [
            [-S3, 0],
            [0, -1],
            [S3, 0],
          ],
        },
        {
          t: 'rope',
          pts: [
            [0, -1],
            [0, -1.45],
          ],
        },
        { t: 'block', c: [0, -1.75], w: 0.7, h: 0.6, label: r`4\un{kg}` },
        { t: 'angle', c: [-S3, 0], from: -30, to: 0, r: 46, label: r`30^\circ` },
        { t: 'angle', c: [S3, 0], from: 180, to: 210, r: 46, label: r`30^\circ` },
        { t: 'force', at: [0, -1], vec: [-0.9 * Math.cos(30 * DEG), 0.9 * 0.5], kind: 'T', label: r`T_1` },
        { t: 'force', at: [0, -1], vec: [0.9 * Math.cos(30 * DEG), 0.9 * 0.5], kind: 'T', label: r`T_2` },
        { t: 'force', at: [0, -2.05], vec: [0, -0.8], kind: 'w', label: r`w` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$m$`, r`$4\un{kg}$, $w = mg = 40\un{N}$`],
      [r`Sudut tali`, r`$30^\circ$ terhadap langit-langit (mendatar)`],
      [r`$g$`, r`$10\mss$`],
    ],
    asked: [r`Tegangan tiap tali $T$`],
    steps: [
      r`Tinjau simpul tali. Karena simetris, $T_1 = T_2 = T$, dan komponen mendatarnya saling meniadakan: $T\cos 30^\circ - T\cos 30^\circ = 0$.`,
      r`Arah tegak: $T\sin 30^\circ + T\sin 30^\circ = w \Rightarrow 2T(0{,}5) = 40$.`,
      r`$T = \dfrac{40}{2 \times 0{,}5} = 40\un{N}$`,
    ],
    answer: r`$T = 40\un{N}$ pada setiap tali (sama dengan berat pot!).`,
    numeric: { value: 40, unit: 'N' },
    check: [
      { value: (4 * 10) / (2 * Math.sin(30 * DEG)), expect: 40, label: 'T' },
      { value: (4 * 10) / (2 * Math.cos(60 * DEG)), expect: 40, label: 'T (sudut terhadap vertikal 60°)' },
    ],
    quick: r`Bila tali tegak, $T = w/2 = 20\un{N}$. Tali yang makin mendatar butuh tegangan lebih besar, jadi $40\un{N} > 20\un{N}$ masuk akal ✓.`,
    mistakes: r`Memakai $\cos 30^\circ$ untuk komponen tegak. Sudut di soal diukur dari <b>mendatar</b>, jadi komponen tegaknya $T\sin 30^\circ$. Rumus $T = \dfrac{w}{2\cos\theta}$ hanya berlaku bila $\theta$ diukur dari vertikal.`,
  },
  {
    id: 'keseimbangan-partikel-02',
    sub: 'partikel',
    lv: 2,
    form: 'UR',
    type: 'Dua tali dengan sudut berbeda',
    src: 'SNBT',
    q: r`Benda seberat $100\un{N}$ digantung dengan dua tali. Tali 1 membentuk sudut $37^\circ$ dan tali 2 membentuk sudut $53^\circ$ terhadap langit-langit. (a) Tentukan tegangan kedua tali. (b) Bila setiap tali hanya kuat menahan $120\un{N}$, berapa berat maksimum benda yang boleh digantung? ($\sin 37^\circ = 0{,}6$)`,
    scene: {
      aria: 'Beban 100 N digantung tali kiri bersudut 37 derajat dan tali kanan bersudut 53 derajat terhadap langit-langit',
      items: [
        { t: 'ceiling', y: 0, x0: -2.2, x1: 1.5 },
        {
          t: 'rope',
          pts: [
            [-1.6, 0],
            [0, -1.2],
            [0.9, 0],
          ],
        },
        {
          t: 'rope',
          pts: [
            [0, -1.2],
            [0, -1.6],
          ],
        },
        { t: 'block', c: [0, -1.9], w: 0.75, h: 0.6, label: r`100\un{N}` },
        { t: 'angle', c: [-1.6, 0], from: -37, to: 0, r: 46, label: r`37^\circ` },
        { t: 'angle', c: [0.9, 0], from: 180, to: 233, r: 34, label: r`53^\circ` },
        { t: 'label', p: [-0.95, -0.72], tex: '1', size: 13 },
        { t: 'label', p: [0.7, -0.62], tex: '2', size: 13 },
        { t: 'force', at: [0, -1.2], vec: [-0.8 * 0.6, 0.6 * 0.6], kind: 'T', label: r`T_1` },
        { t: 'force', at: [0, -1.2], vec: [0.6 * 0.8, 0.8 * 0.8], kind: 'T', label: r`T_2` },
        { t: 'force', at: [0, -2.2], vec: [0, -0.8], kind: 'w', label: r`w` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$w$`, r`$100\un{N}$`],
      [r`Sudut`, r`tali 1: $37^\circ$, tali 2: $53^\circ$ terhadap mendatar`],
      [r`Nilai trigonometri`, r`$\sin 37^\circ = \cos 53^\circ = 0{,}6$; $\cos 37^\circ = \sin 53^\circ = 0{,}8$`],
      [r`$T_\text{maks}$`, r`$120\un{N}$`],
    ],
    asked: [r`$T_1$ dan $T_2$`, r`$w_\text{maks}$`],
    steps: [
      r`Uraikan pada simpul. Mendatar: $T_1\cos 37^\circ = T_2\cos 53^\circ \Rightarrow 0{,}8\,T_1 = 0{,}6\,T_2 \Rightarrow T_2 = \tfrac43 T_1$.`,
      r`Tegak: $T_1\sin 37^\circ + T_2\sin 53^\circ = 100 \Rightarrow 0{,}6\,T_1 + 0{,}8\left(\tfrac43 T_1\right) = 100$.`,
      r`$\left(0{,}6 + 1{,}0\overline{6}\right)T_1 = 100 \Rightarrow \tfrac53 T_1 = 100 \Rightarrow T_1 = 60\un{N}$, lalu $T_2 = \tfrac43(60) = 80\un{N}$.`,
      r`(b) Tegangan sebanding dengan berat: $T_1 = 0{,}6\,w$ dan $T_2 = 0{,}8\,w$. Tali 2 lebih tegang, jadi tali 2 yang menentukan: $0{,}8\,w_\text{maks} = 120 \Rightarrow w_\text{maks} = 150\un{N}$.`,
    ],
    answer: r`(a) $T_1 = 60\un{N}$ dan $T_2 = 80\un{N}$; (b) $w_\text{maks} = 150\un{N}$ (tali 2 putus lebih dulu).`,
    numeric: { value: 60, unit: 'N' },
    check: [
      { value: (100 * 0.6) / (0.6 * 0.6 + 0.8 * 0.8), expect: 60, label: 'T1' },
      { value: (100 * 0.8) / (0.6 * 0.6 + 0.8 * 0.8), expect: 80, label: 'T2' },
      { value: Math.hypot(60, 80), expect: 100, label: 'T1 ⊥ T2 → √(T1²+T2²) = w' },
      { value: 120 / 0.8, expect: 150, label: 'w maks' },
    ],
    quick: r`Kedua tali saling tegak lurus ($37^\circ + 53^\circ + 90^\circ = 180^\circ$), sehingga $T_1^2 + T_2^2 = w^2$: $60^2 + 80^2 = 100^2$ ✓. Tali yang lebih tegak (tali 2) menahan lebih banyak ✓.`,
    mistakes: r`Menjawab $w_\text{maks} = 200\un{N}$ dari tali 1 ($0{,}6w = 120$). Yang menentukan adalah tali yang lebih dulu mencapai batas, yaitu tali 2.`,
  },
  {
    id: 'keseimbangan-partikel-03',
    sub: 'partikel',
    lv: 2,
    form: 'UR',
    type: 'Aturan Lami untuk tiga tali',
    q: r`Lampu hias seberat $100\un{N}$ digantung pada simpul tiga tali. Tali kiri membentuk $30^\circ$ dan tali kanan $60^\circ$ terhadap langit-langit; tali ketiga tegak menahan lampu. Gunakan aturan Lami untuk menghitung tegangan tali kiri $T_1$ dan tali kanan $T_2$, lalu periksa dengan uraian komponen.`,
    scene: {
      aria: 'Simpul tiga tali: tali kiri 30 derajat, tali kanan 60 derajat terhadap langit-langit, beban tegak; sudut antartali 90, 120, dan 150 derajat',
      items: [
        { t: 'ceiling', y: 1.3, x0: -2.7, x1: 1.4 },
        {
          t: 'rope',
          pts: [
            [-1.3 * S3, 1.3],
            [0, 0],
            [1.3 / S3, 1.3],
          ],
        },
        {
          t: 'rope',
          pts: [
            [0, 0],
            [0, -0.8],
          ],
        },
        { t: 'block', c: [0, -1.02], w: 0.8, h: 0.44, label: r`100\un{N}` },
        { t: 'angle', c: [0, 0], from: 60, to: 150, r: 26, label: r`90^\circ` },
        { t: 'angle', c: [0, 0], from: 150, to: 270, r: 40, label: r`120^\circ` },
        { t: 'angle', c: [0, 0], from: -90, to: 60, r: 54, label: r`150^\circ` },
        { t: 'force', at: [0, 0], vec: [-0.75 * Math.cos(30 * DEG), 0.75 * 0.5], kind: 'T', label: r`T_1` },
        { t: 'force', at: [0, 0], vec: [0.75 * 0.5, 0.75 * Math.cos(30 * DEG)], kind: 'T', label: r`T_2` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$w$`, r`$100\un{N}$`],
      [r`Arah tali`, r`$T_1$: $30^\circ$ di atas mendatar ke kiri; $T_2$: $60^\circ$ di atas mendatar ke kanan`],
      [
        r`Sudut antargaya`,
        r`$\angle(T_1, T_2) = 90^\circ$, $\angle(T_1, w) = 120^\circ$, $\angle(T_2, w) = 150^\circ$`,
      ],
    ],
    asked: [r`$T_1$ dan $T_2$`],
    steps: [
      r`Aturan Lami: setiap gaya dibagi sinus sudut <b>di hadapannya</b> (sudut antara dua gaya lainnya) bernilai sama.`,
      r`$\dfrac{T_1}{\sin 150^\circ} = \dfrac{T_2}{\sin 120^\circ} = \dfrac{w}{\sin 90^\circ}$`,
      r`$T_1 = w\,\dfrac{\sin 150^\circ}{\sin 90^\circ} = 100(0{,}5) = 50\un{N}$`,
      r`$T_2 = w\,\dfrac{\sin 120^\circ}{\sin 90^\circ} = 100\left(\tfrac12\sqrt3\right) = 50\sqrt3 \approx 86{,}6\un{N}$`,
      r`Cek komponen. Mendatar: $T_1\cos 30^\circ = 50(0{,}866) = 43{,}3$ dan $T_2\cos 60^\circ = 86{,}6(0{,}5) = 43{,}3$ ✓. Tegak: $T_1\sin 30^\circ + T_2\sin 60^\circ = 25 + 75 = 100\un{N}$ ✓.`,
    ],
    answer: r`$T_1 = 50\un{N}$ dan $T_2 = 50\sqrt3 \approx 86{,}6\un{N}$.`,
    numeric: { value: 50, unit: 'N' },
    check: [
      { value: (100 * Math.sin(150 * DEG)) / Math.sin(90 * DEG), expect: 50, label: 'T1 (Lami)' },
      { value: (100 * Math.sin(120 * DEG)) / Math.sin(90 * DEG), expect: 86.6, label: 'T2 (Lami)' },
      {
        value: 50 * Math.cos(30 * DEG) - 50 * S3 * Math.cos(60 * DEG),
        expect: 0,
        tol: 1e-9,
        label: 'ΣFx',
      },
      { value: 50 * Math.sin(30 * DEG) + 50 * S3 * Math.sin(60 * DEG), expect: 100, label: 'ΣFy' },
    ],
    quick: r`Jumlah ketiga sudut $90^\circ + 120^\circ + 150^\circ = 360^\circ$ ✓. Tali yang lebih tegak ($T_2$) menahan lebih besar ✓.`,
    mistakes: r`Memasangkan gaya dengan sudut yang salah, misalnya $T_1/\sin 120^\circ$. Sudut untuk $T_1$ adalah sudut <b>antara $T_2$ dan $w$</b>, yang tidak menyentuh $T_1$.`,
  },
  {
    id: 'keseimbangan-partikel-04',
    sub: 'partikel',
    lv: 1,
    form: 'IS',
    type: 'Satu tali mendatar dan satu tali miring',
    q: r`Benda seberat $60\un{N}$ digantung pada simpul. Simpul ditahan oleh tali mendatar yang terikat ke dinding dan tali miring yang terikat ke langit-langit dengan sudut $37^\circ$ terhadap vertikal. Hitung tegangan tali miring $T_1$ dan tali mendatar $T_2$. ($\sin 37^\circ = 0{,}6$)`,
    scene: {
      aria: 'Simpul ditahan tali mendatar ke dinding kiri dan tali miring ke langit-langit 37 derajat dari vertikal, beban 60 N di bawahnya',
      items: [
        { t: 'ceiling', y: 0, x0: -1.4, x1: 1.8 },
        { t: 'wall', x: -1.3, y0: -2.6, y1: 0, side: 'left' },
        {
          t: 'rope',
          pts: [
            [-1.3, -1.6],
            [0, -1.6],
            [1.2, 0],
          ],
        },
        {
          t: 'rope',
          pts: [
            [0, -1.6],
            [0, -1.95],
          ],
        },
        { t: 'block', c: [0, -2.25], w: 0.7, h: 0.6, label: r`60\un{N}` },
        { t: 'line', a: [0, -1.6], b: [0, -0.5], dash: true },
        { t: 'angle', c: [0, -1.6], from: 53.13, to: 90, r: 52, label: r`37^\circ` },
        { t: 'force', at: [0, -1.6], vec: [0.6 * 1.25, 0.8 * 1.25], kind: 'T', label: r`T_1` },
        { t: 'force', at: [0, -1.6], vec: [-0.75, 0], kind: 'T', label: r`T_2` },
        { t: 'force', at: [0, -2.55], vec: [0, -0.8], kind: 'w', label: r`w` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$w$`, r`$60\un{N}$`],
      [r`Tali miring`, r`$37^\circ$ terhadap vertikal; $\sin 37^\circ = 0{,}6$, $\cos 37^\circ = 0{,}8$`],
      [r`Tali mendatar`, r`ke dinding`],
    ],
    asked: [r`$T_1$ (miring) dan $T_2$ (mendatar)`],
    steps: [
      r`Tali mendatar tidak punya komponen tegak, jadi seluruh berat ditahan komponen tegak tali miring: $T_1\cos 37^\circ = w$.`,
      r`$T_1 = \dfrac{60}{0{,}8} = 75\un{N}$`,
      r`Mendatar: $T_2 = T_1\sin 37^\circ = 75(0{,}6) = 45\un{N}$.`,
    ],
    answer: r`$T_1 = 75\un{N}$ dan $T_2 = 45\un{N}$.`,
    numeric: { value: 75, unit: 'N' },
    check: [
      { value: 60 / C37, expect: 75, label: 'T1' },
      { value: (60 / C37) * S37, expect: 45, label: 'T2' },
      { value: 60 * (S37 / C37), expect: 45, label: 'T2 = w tan 37°' },
    ],
    quick: r`$T_1^2 = T_2^2 + w^2$: $75^2 = 45^2 + 60^2$ ✓ (segitiga 3-4-5). Tali miring selalu lebih tegang daripada berat beban ✓.`,
    mistakes: r`Menulis $T_1 = w\cos 37^\circ = 48\un{N}$. Yang benar, <b>komponen</b> $T_1$ yang sama dengan $w$, sehingga $T_1$ lebih besar dari $w$.`,
  },
  {
    id: 'keseimbangan-partikel-05',
    sub: 'partikel',
    lv: 3,
    form: 'SC',
    type: 'Lampu di tengah kabel yang hampir lurus',
    q: r`Panitia pentas seni memasang lampu sorot bermassa $2\un{kg}$ di tengah kabel yang direntangkan di antara dua tiang setinggi sama berjarak $10\un{m}$. Agar terlihat rapi, kabel ditarik hingga hanya melendut $10\un{cm}$ di tengah. (a) Berapa tegangan kabel? (b) Berapa tegangannya bila kabel dibiarkan melendut $50\un{cm}$? (c) Mengapa kabel tidak mungkin dibuat lurus sempurna? ($g = 10\mss$)`,
    scene: {
      aria: 'Kabel di antara dua tiang berjarak 10 meter dengan lampu di tengah; lendutan digambar diperbesar',
      items: [
        { t: 'floor', y: 0, x0: -5.6, x1: 5.6 },
        { t: 'line', a: [-5, 0], b: [-5, 3], width: 6 },
        { t: 'line', a: [5, 0], b: [5, 3], width: 6 },
        {
          t: 'rope',
          pts: [
            [-5, 3],
            [0, 2.2],
            [5, 3],
          ],
        },
        { t: 'block', c: [0, 1.95], w: 0.5, h: 0.4 },
        { t: 'dim', a: [-5, 0.25], b: [5, 0.25], off: 0, label: r`10\un{m}` },
        { t: 'line', a: [-1.4, 3], b: [1.4, 3], dash: true },
        { t: 'dim', a: [1.3, 3], b: [1.3, 2.2], off: 0, label: r`d` },
        { t: 'label', p: [0, 3.55], tex: r`\text{(lendutan digambar diperbesar)}`, size: 12 },
        { t: 'force', at: [0, 2.2], vec: [-2.56, 0.41], kind: 'T', label: r`T` },
        { t: 'force', at: [0, 2.2], vec: [2.56, 0.41], kind: 'T', label: r`T` },
        { t: 'force', at: [0, 1.75], vec: [0, -0.5], kind: 'w', label: r`w` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$m$`, r`$2\un{kg}$, $w = 20\un{N}$`],
      [r`Jarak tiang`, r`$10\un{m}$ (setengahnya $5\un{m}$)`],
      [r`Lendutan $d$`, r`(a) $0{,}10\un{m}$; (b) $0{,}50\un{m}$`],
    ],
    asked: [r`$T$ untuk (a) dan (b)`, r`Alasan kabel tidak bisa lurus sempurna`],
    steps: [
      r`Setiap separuh kabel membentuk sudut $\theta$ terhadap mendatar dengan $\sin\theta = \dfrac{d}{\sqrt{5^2 + d^2}}$. Keseimbangan tegak di titik lampu: $2T\sin\theta = w \Rightarrow T = \dfrac{w}{2\sin\theta}$.`,
      r`(a) $\sin\theta = \dfrac{0{,}1}{\sqrt{25{,}01}} \approx 0{,}0200$, sehingga $T = \dfrac{20}{2(0{,}0200)} \approx 500\un{N}$.`,
      r`(b) $\sin\theta = \dfrac{0{,}5}{\sqrt{25{,}25}} \approx 0{,}0995$, sehingga $T = \dfrac{20}{2(0{,}0995)} \approx 100\un{N}$.`,
      r`(c) Bila kabel lurus, $\theta = 0$ dan $\sin\theta = 0$: tidak ada komponen tegak yang bisa menahan berat. $T = \dfrac{w}{2\sin\theta} \to \infty$ saat $\theta \to 0$. Kabel akan putus sebelum lurus.`,
    ],
    answer: r`(a) $T \approx 500\un{N}$ (25 kali berat lampu); (b) $T \approx 100\un{N}$; (c) untuk $\theta \to 0$ tegangan yang diperlukan menuju tak hingga.`,
    numeric: { value: T05a, unit: 'N' },
    check: [
      { value: T05a, expect: 500, label: 'T (d = 10 cm)' },
      { value: T05b, expect: 100.5, label: 'T (d = 50 cm)' },
      { value: (20 * 5) / (2 * 0.1), expect: 500, label: 'pendekatan sin θ ≈ tan θ' },
    ],
    quick: r`Untuk sudut kecil $\sin\theta \approx \tan\theta = d/5$, sehingga $T \approx \dfrac{5w}{2d}$: lendutan $5\times$ lebih besar memberi tegangan $5\times$ lebih kecil ✓.`,
    tips: r`Inilah alasan kabel listrik antartiang sengaja dibiarkan melendut, dan mengapa jemuran yang ditarik terlalu kencang mudah putus saat diberi baju basah.`,
    mistakes: r`Mengira tegangan kabel kira-kira setengah berat lampu ($10\un{N}$). Itu hanya berlaku bila kedua kabel tegak.`,
  },
  {
    id: 'keseimbangan-partikel-06',
    sub: 'partikel',
    lv: 2,
    form: 'IS',
    type: 'Balok di bidang miring licin ditahan tali',
    q: r`Balok kecil bermassa $5\un{kg}$ diam di bidang miring licin dengan sudut kemiringan $\theta = 37^\circ$. Hitung tegangan tali dan gaya normal bila balok ditahan oleh (a) tali yang sejajar bidang miring, (b) tali <b>mendatar</b> yang diikat ke pasak di bidang miring (gambar). ($g = 10\mss$, $\sin 37^\circ = 0{,}6$)`,
    scene: {
      aria: 'Balok di bidang miring licin 37 derajat ditahan tali mendatar yang diikat ke pasak',
      items: [
        { t: 'incline', a: [0, 0], base: 4, angle: 37 },
        { t: 'block', c: blk06, w: 0.5, h: 0.7, rot: 37 },
        {
          t: 'line',
          a: [peg06x, peg06y],
          b: [peg06x, peg06y + 0.3],
          width: 5,
        },
        { t: 'rope', pts: [blk06, [peg06x, blk06[1]]] },
        { t: 'force', at: blk06, vec: [0, -1.1], kind: 'w', label: r`w` },
        { t: 'force', at: blk06, vec: [-S37 * 1.35, C37 * 1.35], kind: 'N', label: r`N` },
        { t: 'force', at: blk06, vec: [0.45, 0], kind: 'T', label: r`T` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$m$`, r`$5\un{kg}$, $w = 50\un{N}$`],
      [r`$\theta$`, r`$37^\circ$; $\sin 37^\circ = 0{,}6$, $\cos 37^\circ = 0{,}8$`],
      [r`Bidang`, r`licin (tanpa gesekan)`],
    ],
    asked: [r`$T$ dan $N$ untuk tali sejajar bidang`, r`$T$ dan $N$ untuk tali mendatar`],
    steps: [
      r`(a) Sumbu sejajar dan tegak lurus bidang. Sejajar: $T = w\sin 37^\circ = 50(0{,}6) = 30\un{N}$. Tegak lurus: $N = w\cos 37^\circ = 50(0{,}8) = 40\un{N}$.`,
      r`(b) Tali mendatar punya komponen sejajar bidang $T\cos 37^\circ$ (ke atas bidang) dan komponen menekan bidang $T\sin 37^\circ$.`,
      r`Sejajar bidang: $T\cos 37^\circ = w\sin 37^\circ \Rightarrow T = w\tan 37^\circ = 50(0{,}75) = 37{,}5\un{N}$.`,
      r`Tegak lurus bidang: $N = w\cos 37^\circ + T\sin 37^\circ = 40 + 37{,}5(0{,}6) = 62{,}5\un{N}$.`,
      r`Cek dengan sumbu mendatar–tegak: $N\cos 37^\circ = w \Rightarrow N = \dfrac{50}{0{,}8} = 62{,}5\un{N}$ ✓.`,
    ],
    answer: r`(a) $T = 30\un{N}$, $N = 40\un{N}$; (b) $T = 37{,}5\un{N}$, $N = 62{,}5\un{N}$.`,
    numeric: { value: 37.5, unit: 'N' },
    check: [
      { value: 50 * S37, expect: 30, label: 'T sejajar' },
      { value: 50 * C37, expect: 40, label: 'N sejajar' },
      { value: (50 * S37) / C37, expect: 37.5, label: 'T mendatar' },
      { value: 50 * C37 + ((50 * S37) / C37) * S37, expect: 62.5, label: 'N mendatar' },
      { value: 50 / C37, expect: 62.5, label: 'N = w/cos θ' },
    ],
    quick: r`Tali mendatar "membuang" sebagian tarikannya untuk menekan bidang, jadi $T$ harus lebih besar daripada tali sejajar ($37{,}5 > 30$) dan $N$ juga membesar ✓.`,
    mistakes: r`Memakai $N = w\cos\theta$ untuk kasus (b). Rumus itu hanya berlaku bila tidak ada gaya lain yang punya komponen tegak lurus bidang.`,
  },
  {
    id: 'keseimbangan-partikel-07',
    sub: 'partikel',
    lv: 4,
    form: 'UR',
    type: 'Tiga beban dan dua katrol licin',
    src: 'OSN-K',
    q: r`Dua katrol kecil licin dipasang setinggi sama dan berjarak $2{,}5\un{m}$. Seutas tali melewati kedua katrol; ujung kiri digantungi beban $m_1 = 3\un{kg}$ dan ujung kanan $m_2 = 4\un{kg}$. Beban ketiga $m_3 = 5\un{kg}$ digantung pada simpul di antara kedua katrol. (a) Tentukan sudut setiap tali terhadap vertikal saat seimbang. (b) Seberapa jauh simpul berada di bawah garis kedua katrol? (c) Syarat apa yang harus dipenuhi $m_3$ agar keseimbangan seperti ini mungkin?`,
    scene: {
      aria: 'Dua katrol di langit-langit, tali dari simpul ke kiri dan kanan melewati katrol menuju beban 3 kg dan 4 kg; beban 5 kg tergantung di simpul',
      items: [
        { t: 'ceiling', y: 0.55, x0: -2.3, x1: 1.6 },
        { t: 'pulley', c: [-1.6, 0], r: 0.15, hang: [-1.6, 0.55] },
        { t: 'pulley', c: [0.9, 0], r: 0.15, hang: [0.9, 0.55] },
        {
          t: 'rope',
          pts: [
            [0, -1.2],
            [-1.51, 0.12],
            [-1.6, 0.15],
            [-1.7, 0.11],
            [-1.75, 0],
            [-1.75, -1.55],
          ],
        },
        {
          t: 'rope',
          pts: [
            [0, -1.2],
            [0.78, 0.09],
            [0.9, 0.15],
            [1.01, 0.1],
            [1.05, 0],
            [1.05, -1.6],
          ],
        },
        {
          t: 'rope',
          pts: [
            [0, -1.2],
            [0, -1.75],
          ],
        },
        { t: 'block', c: [-1.75, -1.75], w: 0.4, h: 0.4, label: r`m_1` },
        { t: 'block', c: [1.05, -1.82], w: 0.44, h: 0.44, label: r`m_2` },
        { t: 'block', c: [0, -2.0], w: 0.5, h: 0.5, label: r`m_3` },
        { t: 'line', a: [0, -1.2], b: [0, -0.35], dash: true },
        { t: 'angle', c: [0, -1.2], from: 90, to: 143.13, r: 40, label: r`\alpha_1` },
        { t: 'angle', c: [0, -1.2], from: 53.13, to: 90, r: 52, label: r`\alpha_2` },
        { t: 'dim', a: [-1.6, 0], b: [0.9, 0], off: 46, label: r`2{,}5\un{m}` },
        { t: 'force', at: [0, -1.2], vec: [-0.48, 0.36], kind: 'T', label: r`m_1 g` },
        { t: 'force', at: [0, -1.2], vec: [0.48, 0.64], kind: 'T', label: r`m_2 g` },
      ],
    },
    hideFbd: true,
    known: [
      [r`Massa`, r`$m_1 = 3\un{kg}$, $m_2 = 4\un{kg}$, $m_3 = 5\un{kg}$; $g = 10\mss$`],
      [r`Tegangan tali`, r`katrol licin: $T_1 = m_1 g = 30\un{N}$, $T_2 = m_2 g = 40\un{N}$`],
      [r`Jarak katrol`, r`$2{,}5\un{m}$`],
    ],
    asked: [r`$\alpha_1$, $\alpha_2$ (terhadap vertikal)`, r`Kedalaman simpul $y$`, r`Syarat $m_3$`],
    steps: [
      r`Katrol licin hanya membelokkan tali, jadi tegangan tali kiri $T_1 = 30\un{N}$ dan kanan $T_2 = 40\un{N}$ (berat beban yang digantunginya). Simpul ditarik ke bawah oleh $w_3 = 50\un{N}$.`,
      r`Tiga gaya $30$, $40$, $50\un{N}$ membentuk segitiga gaya tertutup 3-4-5, jadi sudut antara $T_1$ dan $T_2$ adalah $90^\circ$.`,
      r`Tegak: $30\cos\alpha_1 + 40\cos\alpha_2 = 50$. Mendatar: $30\sin\alpha_1 = 40\sin\alpha_2$. Dengan $\alpha_1 + \alpha_2 = 90^\circ$: $30\sin\alpha_1 = 40\cos\alpha_1 \Rightarrow \tan\alpha_1 = \tfrac43$.`,
      r`(a) $\alpha_1 = 53^\circ$, $\alpha_2 = 37^\circ$. Cek tegak: $30(0{,}6) + 40(0{,}8) = 18 + 32 = 50$ ✓.`,
      r`(b) Simpul sedalam $y$ di bawah katrol: jarak mendatar ke katrol kiri $y\tan 53^\circ = \tfrac43 y$, ke katrol kanan $y\tan 37^\circ = \tfrac34 y$. Jumlahnya $\tfrac{25}{12}y = 2{,}5 \Rightarrow y = 1{,}2\un{m}$.`,
      r`(c) Tiga gaya hanya bisa membentuk segitiga tertutup bila memenuhi ketaksamaan segitiga: $|m_1 - m_2| < m_3 < m_1 + m_2$, yaitu $1\un{kg} < m_3 < 7\un{kg}$. Bila $m_3 \ge 7\un{kg}$, $m_3$ turun terus; bila $m_3 \le 1\un{kg}$, simpul tertarik ke salah satu katrol.`,
    ],
    answer: r`(a) Tali ke $m_1$: $53^\circ$, tali ke $m_2$: $37^\circ$ dari vertikal (saling tegak lurus); (b) $y = 1{,}2\un{m}$; (c) $1\un{kg} < m_3 < 7\un{kg}$.`,
    numeric: { value: 1.2, unit: 'm' },
    check: [
      {
        value: Math.acos((50 ** 2 + 30 ** 2 - 40 ** 2) / (2 * 50 * 30)) / DEG,
        expect: 53.13,
        label: 'α1 (aturan kosinus)',
      },
      {
        value: Math.acos((50 ** 2 + 40 ** 2 - 30 ** 2) / (2 * 50 * 40)) / DEG,
        expect: 36.87,
        label: 'α2 (aturan kosinus)',
      },
      { value: 30 * 0.8 - 40 * 0.6, expect: 0, tol: 1e-9, label: 'ΣFx' },
      { value: 2.5 / (4 / 3 + 3 / 4), expect: 1.2, label: 'y' },
    ],
    quick: r`Kasus batas $m_3 \to m_1 + m_2$: kedua tali menjadi hampir tegak dan simpul turun sangat jauh ($y \to \infty$) ✓.`,
    tips: r`Bila tiga gaya pada simpul bernilai 3 : 4 : 5, langsung tahu kedua tali saling tegak lurus.`,
    mistakes: r`Mengira $T_1 = T_2$ karena "satu tali yang sama". Simpul memutus tali menjadi dua bagian dengan tegangan berbeda.`,
  },
  {
    id: 'keseimbangan-partikel-08',
    sub: 'partikel',
    lv: 1,
    form: 'RK',
    type: 'Urutkan tegangan tali untuk berbagai sudut gantung',
    q: r`Beban yang sama ($w = 100\un{N}$) digantung dengan dua tali simetris pada lima susunan berbeda. Sudut setiap tali terhadap <b>vertikal</b> tertulis di bawah. Urutkan tegangan setiap tali dari yang <b>terbesar</b>.`,
    opts: [r`A: $45^\circ$`, r`B: $0^\circ$ (kedua tali tegak)`, r`C: $60^\circ$`, r`D: $30^\circ$`, r`E: $75^\circ$`],
    ans: [4, 2, 0, 3, 1],
    scene: {
      aria: 'Lima beban sama digantung dua tali dengan sudut terhadap vertikal berbeda: A 45, B 0, C 60, D 30, E 75 derajat',
      items: [{ t: 'ceiling', y: 0, x0: -1.3, x1: 10.5 }, ...scene08],
    },
    known: [
      [r`$w$`, r`$100\un{N}$ pada semua susunan`],
      [r`Sudut tali`, r`$\theta$ terhadap vertikal`],
    ],
    asked: [r`Urutan $T$ dari terbesar`],
    steps: [
      r`Simpul simetris: $2T\cos\theta = w \Rightarrow T = \dfrac{w}{2\cos\theta}$. Makin besar $\theta$, makin kecil $\cos\theta$, makin besar $T$.`,
      r`A: $T = \dfrac{100}{2(0{,}707)} \approx 70{,}7\un{N}$; B: $50\un{N}$; C: $\dfrac{100}{2(0{,}5)} = 100\un{N}$.`,
      r`D: $\dfrac{100}{2(0{,}866)} \approx 57{,}7\un{N}$; E: $\dfrac{100}{2(0{,}259)} \approx 193\un{N}$.`,
    ],
    answer: r`E &gt; C &gt; A &gt; D &gt; B`,
    check: [
      { value: T08[0], expect: 70.7, label: 'A' },
      { value: T08[1], expect: 50, label: 'B' },
      { value: T08[2], expect: 100, label: 'C' },
      { value: T08[3], expect: 57.7, label: 'D' },
      { value: T08[4], expect: 193.2, label: 'E' },
    ],
    quick: r`Pada $\theta = 60^\circ$ tegangan tiap tali tepat sama dengan berat beban; di atas $60^\circ$ tiap tali menahan lebih dari berat beban itu sendiri.`,
    mistakes: r`Mengira tali yang lebih miring "berbagi beban" sehingga lebih ringan. Justru sebagian besar tegangannya terbuang untuk saling menarik ke samping.`,
  },
  {
    id: 'keseimbangan-partikel-09',
    sub: 'partikel',
    lv: 3,
    form: 'DP',
    type: 'Data neraca pegas dua tali: uji resultan nol',
    q: r`Pada papan meja gaya tegak, beban $10{,}0\un{N}$ digantung pada simpul yang ditarik dua neraca pegas (skala terkecil $0{,}1\un{N}$). Sudut tiap tali terhadap vertikal dibaca dengan busur derajat. Hasil empat percobaan:
<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Percobaan</th><th>$\alpha_1$</th><th>$\alpha_2$</th><th>$F_1$ (N)</th><th>$F_2$ (N)</th></tr></thead><tbody>${D09.map(
      (d, i) =>
        `<tr><td>${i + 1}</td><td>$${d.a1}^\\circ$</td><td>$${d.a2}^\\circ$</td><td>$${fmt1(d.F1)}$</td><td>$${fmt1(d.F2)}$</td></tr>`,
    ).join('')}</tbody></table></div>
Tali 1 menarik ke kiri atas dan tali 2 ke kanan atas. (a) Hitung $\Sigma F_x$ dan $\Sigma F_y$ (termasuk berat beban) untuk setiap percobaan. (b) Apakah data mendukung syarat $\Sigma\vb{F} = 0$? (c) Percobaan mana yang mencurigakan dan apa kemungkinan penyebabnya?`,
    scene: {
      aria: 'Simpul ditarik dua neraca pegas ke kiri atas dan kanan atas, beban 10 N tergantung di bawahnya',
      items: [
        { t: 'point', p: [-1.0, 1.73], label: r`\text{paku}` },
        { t: 'point', p: [1.73, 1.0], label: r`\text{paku}` },
        { t: 'spring', a: [-1.0, 1.73], b: [-0.45, 0.78], coils: 8, width: 8, label: r`F_1` },
        { t: 'spring', a: [1.73, 1.0], b: [0.78, 0.45], coils: 8, width: 8, label: r`F_2` },
        {
          t: 'rope',
          pts: [
            [-0.45, 0.78],
            [0, 0],
            [0.78, 0.45],
          ],
        },
        {
          t: 'rope',
          pts: [
            [0, 0],
            [0, -0.55],
          ],
        },
        { t: 'block', c: [0, -0.8], w: 0.5, h: 0.5, label: r`w` },
        { t: 'line', a: [0, 0], b: [0, 1.4], dash: true },
        { t: 'angle', c: [0, 0], from: 90, to: 120, r: 46, label: r`\alpha_1` },
        { t: 'angle', c: [0, 0], from: 30, to: 90, r: 34, label: r`\alpha_2` },
      ],
    },
    known: [
      [r`$w$`, r`$10{,}0\un{N}$`],
      [r`Ketelitian`, r`neraca $\pm0{,}05\un{N}$ (setengah skala terkecil), busur $\pm1^\circ$`],
    ],
    asked: [r`$\Sigma F_x$, $\Sigma F_y$ tiap percobaan`, r`Kesimpulan`, r`Percobaan yang mencurigakan`],
    steps: [
      r`Komponen: $\Sigma F_x = F_1\sin\alpha_1 - F_2\sin\alpha_2$ (arah kiri diambil positif) dan $\Sigma F_y = F_1\cos\alpha_1 + F_2\cos\alpha_2 - w$.`,
      r`Percobaan 1: $\Sigma F_x = (5{,}8 - 5{,}7)(0{,}5) = ${fmt2(FX09[0])}\un{N}$; $\Sigma F_y = 11{,}5(0{,}866) - 10 = ${fmt2(FY09[0])}\un{N}$.`,
      r`Percobaan 2: $\Sigma F_x = 8{,}7(0{,}5) - 5{,}0(0{,}866) = ${fmt2(FX09[1])}\un{N}$; $\Sigma F_y = 8{,}7(0{,}866) + 5{,}0(0{,}5) - 10 = ${fmt2(FY09[1])}\un{N}$.`,
      r`Percobaan 3: $\Sigma F_x = (7{,}1 - 7{,}0)(0{,}707) = ${fmt2(FX09[2])}\un{N}$; $\Sigma F_y = 14{,}1(0{,}707) - 10 = ${fmt2(FY09[2])}\un{N}$.`,
      r`Percobaan 4: $\Sigma F_x = (10{,}6 - 9{,}9)(0{,}866) = ${fmt2(FX09[3])}\un{N}$; $\Sigma F_y = 20{,}5(0{,}5) - 10 = ${fmt2(FY09[3])}\un{N}$; resultan $\approx ${fmt2(R09[3])}\un{N}$.`,
      r`Perkiraan ketidakpastian: pembacaan $\pm0{,}05\un{N}$ dan sudut $\pm1^\circ$ (pada $F \approx 10\un{N}$ memberi $\approx 10 \times 0{,}017 \approx 0{,}17\un{N}$). Jadi selisih sampai sekitar $0{,}2\un{N}$ masih wajar.`,
      r`(b) Percobaan 1–3 memberi $|\Sigma F| < 0{,}1\un{N}$, kurang dari $1\%$ berat beban: data mendukung $\Sigma\vb{F} = 0$.`,
      r`(c) Percobaan 4 memberi resultan $\approx 0{,}66\un{N}$, melebihi ketidakpastian. Karena sudut kedua tali sama, seharusnya $F_1 \approx F_2$; $F_1$ terbaca $0{,}6$–$0{,}7\un{N}$ terlalu besar. Kemungkinan neraca 1 belum dinolkan, terganjal/bergesekan dengan papan, atau sudut $\alpha_1$ salah baca. Ulangi percobaan 4.`,
    ],
    answer: r`Percobaan 1–3: $|\Sigma F_x|, |\Sigma F_y| < 0{,}1\un{N}$, sesuai $\Sigma\vb{F} = 0$ dalam batas ketelitian. Percobaan 4: resultan $\approx 0{,}66\un{N}$, terlalu besar; kemungkinan kesalahan sistematis pada neraca 1.`,
    numeric: { value: R09[3], unit: 'N', tol: 0.05 },
    check: [
      { value: FX09[1], expect: 0.02, tol: 0.05, label: 'ΣFx percobaan 2' },
      { value: FY09[1], expect: 0.034, tol: 0.05, label: 'ΣFy percobaan 2' },
      { value: FX09[3], expect: 0.606, label: 'ΣFx percobaan 4' },
      { value: FY09[3], expect: 0.25, label: 'ΣFy percobaan 4' },
      { value: R09[3], expect: 0.656, label: '|ΣF| percobaan 4' },
      { value: Math.max(R09[0], R09[1], R09[2]), expect: 0.0766, tol: 0.02, label: '|ΣF| terbesar percobaan 1–3' },
    ],
    quick: r`Percobaan 2 memakai tali saling tegak lurus ($30^\circ + 60^\circ = 90^\circ$), sehingga harus $F_1^2 + F_2^2 \approx w^2$: $8{,}7^2 + 5{,}0^2 = 100{,}7 \approx 100$ ✓.`,
    tips: r`Uji resultan nol dengan membandingkan selisih terhadap ketidakpastian alat, bukan menuntut nol persis.`,
    mistakes: r`Langsung menyimpulkan "hukum tidak berlaku" dari satu data yang menyimpang. Data menyimpang lebih mungkin akibat kesalahan alat atau pembacaan.`,
  },
];
