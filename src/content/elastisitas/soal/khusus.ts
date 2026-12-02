/** C5. Pegas dalam kondisi khusus — 7 bentuk soal (docs/outline-bank-soal.md). */
import type { SceneItem, V2 } from '../../../core/scene';
import { inclineGeom } from '../../../core/scene/geom';
import type { Example } from '../../types';

const r = String.raw;
const g = 10;
const S37 = 0.6; // sin 37° (pendekatan buku)
const C37 = 0.8; // cos 37° (pendekatan buku)

/** Kabin lift (dilihat dari samping): dinding, atap dengan kabel, dan lantai. */
const cabin = (x0: number, x1: number, y0: number, y1: number): SceneItem[] => [
  { t: 'line', a: [x0, y0], b: [x0, y1], width: 2.5 },
  { t: 'line', a: [x1, y0], b: [x1, y1], width: 2.5 },
  { t: 'ceiling', y: y1, x0, x1 },
  { t: 'floor', y: y0, x0, x1 },
  {
    t: 'rope',
    pts: [
      [(x0 + x1) / 2, y1 + 0.1],
      [(x0 + x1) / 2, y1 + 0.8],
    ],
  },
];

/* khusus-02: bidang miring licin 30°, pegas diikat di puncak */
const inc02 = inclineGeom([0, 0], 4, 30);
const L02 = 4 / Math.cos((30 * Math.PI) / 180);
const s02 = 2.2;
const blk02 = inc02.at(s02, 0.25);

/* khusus-06: bidang miring kasar 37°, pegas diikat di puncak */
const inc06 = inclineGeom([0, 0], 4, 37);
const L06 = 5;
const s06 = 2.4;
const blk06 = inc06.at(s06, 0.25);
const onInc06 = (s: number, off = 0): V2 => inc06.at(s, off);

export const SOAL: Example[] = [
  {
    id: 'elastisitas-khusus-01',
    sub: 'khusus',
    lv: 1,
    form: 'IS',
    type: 'Pegas vertikal dengan beban: posisi keseimbangan',
    q: r`Sebuah pegas dengan panjang mula-mula $20\un{cm}$ dan konstanta $250\Npm$ digantung vertikal pada langit-langit. Ujung bawahnya diberi beban $0{,}5\un{kg}$ lalu dibiarkan sampai diam. Berapa pertambahan panjang pegas dan berapa panjang pegas saat beban seimbang? ($g = 10\mss$)`,
    scene: {
      aria: 'Kiri: pegas tanpa beban sepanjang L0. Kanan: pegas yang sama diberi beban m dan bertambah panjang Δx; garis putus-putus menandai ujung pegas semula',
      r: [-1.6, 3.4, -3.05, 0.45],
      items: [
        { t: 'ceiling', y: 0, x0: -0.5, x1: 0.5 },
        { t: 'spring', a: [0, 0], b: [0, -1.4], coils: 9 },
        { t: 'dim', a: [-0.45, 0], b: [-0.45, -1.4], off: -14, label: r`L_0` },
        { t: 'ceiling', y: 0, x0: 1.5, x1: 2.5 },
        { t: 'spring', a: [2, 0], b: [2, -2], coils: 9 },
        { t: 'block', c: [2, -2.28], w: 0.7, h: 0.56, label: r`m` },
        { t: 'line', a: [-0.5, -1.4], b: [2.9, -1.4], dash: true },
        { t: 'dim', a: [2.6, -1.4], b: [2.6, -2], off: -16, label: r`\Delta x` },
        { t: 'force', at: [2.2, -2], vec: [0, 0.6], kind: 'F', label: r`F_p` },
        { t: 'force', at: [2, -2.28], vec: [0, -0.6], kind: 'w', label: r`w` },
      ],
    },
    known: [
      [r`Panjang mula-mula $L_0$`, r`$20\un{cm}$`],
      [r`Konstanta pegas $k$`, r`$250\Npm$`],
      [r`Massa beban $m$`, r`$0{,}5\un{kg}$`],
      [r`Percepatan gravitasi $g$`, r`$10\mss$`],
    ],
    asked: [r`Pertambahan panjang $\Delta x$`, r`Panjang pegas saat seimbang $L$`],
    steps: [
      r`Saat beban diam, gaya pegas ke atas sama dengan berat ke bawah: $k\,\Delta x = mg$.`,
      r`$\Delta x = \dfrac{mg}{k} = \dfrac{(0{,}5)(10)}{250} = 0{,}02\un{m} = 2\un{cm}$`,
      r`Panjang pegas sekarang: $L = L_0 + \Delta x = 20 + 2 = 22\un{cm}$.`,
    ],
    answer: r`$\Delta x = 2\un{cm}$; panjang pegas saat seimbang $L = 22\un{cm}$.`,
    numeric: { value: 2, unit: 'cm' },
    check: [
      { value: ((0.5 * g) / 250) * 100, expect: 2, label: 'Δx (cm)' },
      { value: 20 + ((0.5 * g) / 250) * 100, expect: 22, label: 'L (cm)' },
    ],
    quick: r`Satuan: $\un{N}/(\un{N/m}) = \un{m}$ ✓. Beban $5\un{N}$ pada pegas $250\Npm$ (perlu $2{,}5\un{N}$ per cm) memang hanya memanjangkan beberapa sentimeter.`,
    mistakes: r`Menjawab "panjang pegas $2\un{cm}$". Hukum Hooke memberi <b>pertambahan</b> panjang; panjang akhirnya $L_0 + \Delta x$.`,
  },
  {
    id: 'elastisitas-khusus-02',
    sub: 'khusus',
    lv: 2,
    form: 'IS',
    type: 'Pegas di bidang miring licin',
    q: r`Balok bermassa $2\un{kg}$ berada di bidang miring licin dengan kemiringan $30^\circ$. Balok ditahan oleh pegas ($k = 100\Npm$) yang sejajar bidang dan ujung atasnya diikat pada penahan di puncak bidang. Berapa pertambahan panjang pegas saat balok diam? ($g = 10\mss$)`,
    scene: {
      aria: 'Bidang miring 30 derajat, balok di permukaan ditahan pegas yang diikat ke penahan di puncak bidang',
      items: [
        { t: 'incline', a: [0, 0], base: 4, angle: 30 },
        { t: 'line', a: inc02.at(L02, 0), b: inc02.at(L02, 0.6), width: 5 },
        { t: 'spring', a: inc02.at(L02, 0.25), b: inc02.at(s02 + 0.35, 0.25), coils: 8, width: 9 },
        { t: 'block', c: blk02, w: 0.7, h: 0.5, rot: 30, label: r`m` },
        { t: 'force', at: blk02, vec: [0, -1.2], kind: 'w', label: r`w` },
        { t: 'force', at: blk02, vec: [-0.5, 0.866], kind: 'N', label: r`N` },
        { t: 'force', at: blk02, vec: [0.95, 0.55], kind: 'F', label: r`F_p` },
      ],
    },
    known: [
      [r`Massa $m$`, r`$2\un{kg}$`],
      [r`Sudut $\theta$`, r`$30^\circ$, bidang licin`],
      [r`Konstanta pegas $k$`, r`$100\Npm$`],
      [r`$g$`, r`$10\mss$`],
    ],
    asked: [r`Pertambahan panjang $\Delta x$`],
    steps: [
      r`Uraikan berat: komponen sejajar bidang (ke bawah bidang) $mg\sin\theta$, komponen tegak lurus bidang $mg\cos\theta$ diimbangi gaya normal.`,
      r`Bidang licin, jadi sepanjang bidang hanya gaya pegas yang menahan: $k\,\Delta x = mg\sin\theta$.`,
      r`$\Delta x = \dfrac{mg\sin\theta}{k} = \dfrac{(2)(10)(0{,}5)}{100} = 0{,}1\un{m} = 10\un{cm}$`,
    ],
    answer: r`$\Delta x = 0{,}1\un{m} = 10\un{cm}$`,
    numeric: { value: 10, unit: 'cm' },
    check: [{ value: ((2 * g * 0.5) / 100) * 100, expect: 10, label: 'Δx (cm)' }],
    quick: r`Kasus batas: $\theta = 90^\circ$ memberi $mg/k = 20\un{cm}$ (pegas vertikal), $\theta = 0^\circ$ memberi $0$ (lantai datar). Nilai $10\un{cm}$ berada di antaranya ✓.`,
    mistakes: r`Memakai $mg\cos\theta$ ($17{,}3\un{cm}$) atau $mg$ ($20\un{cm}$). Pegas sejajar bidang hanya menahan komponen berat yang sejajar bidang, yaitu $mg\sin\theta$.`,
  },
  {
    id: 'elastisitas-khusus-03',
    sub: 'khusus',
    lv: 2,
    form: 'UR',
    type: 'Pegas dalam lift dipercepat',
    src: 'SNBT',
    q: r`Sebuah pegas ($k = 200\Npm$) digantung pada langit-langit lift, dan ujung bawahnya diberi beban $1\un{kg}$. Tentukan pertambahan panjang pegas (beban diam relatif terhadap lift) ketika lift: (a) diam; (b) bergerak ke atas dengan percepatan $2\mss$; (c) bergerak ke bawah dengan percepatan $2\mss$; (d) bergerak ke bawah dan diperlambat $2\mss$; (e) jatuh bebas karena kabelnya putus. ($g = 10\mss$)`,
    scene: {
      aria: 'Kabin lift dengan pegas tergantung di langit-langit dan beban di ujungnya',
      r: [-2.7, 2.7, -3.1, 1.0],
      items: [
        ...cabin(-1.3, 1.3, -2.8, 0),
        { t: 'spring', a: [0, 0], b: [0, -1.5], coils: 9 },
        { t: 'block', c: [0, -1.8], w: 0.7, h: 0.6, label: r`m` },
        { t: 'force', at: [0.2, -1.5], vec: [0, 0.8], kind: 'F', label: r`F_p` },
        { t: 'force', at: [0, -1.8], vec: [0, -0.6], kind: 'w', label: r`w` },
        { t: 'force', at: [1.9, -1.8], vec: [0, 0.8], kind: 'a', label: r`a` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$k$`, r`$200\Npm$`],
      [r`$m$`, r`$1\un{kg}$ ($w = mg = 10\un{N}$)`],
      [r`$a$`, r`$2\mss$`],
      [r`$g$`, r`$10\mss$`],
    ],
    asked: [r`$\Delta x$ pada keadaan (a)–(e)`],
    steps: [
      r`Beban ikut bergerak bersama lift, jadi percepatannya sama dengan percepatan lift. Hukum II Newton (ke atas positif): $k\,\Delta x - mg = ma$, sehingga $\Delta x = \dfrac{m(g + a)}{k}$ dengan $a$ bertanda.`,
      r`(a) Diam, $a = 0$: $\Delta x = \dfrac{(1)(10)}{200} = 0{,}05\un{m} = 5\un{cm}$.`,
      r`(b) Percepatan ke atas, $a = +2$: $\Delta x = \dfrac{(1)(12)}{200} = 0{,}06\un{m} = 6\un{cm}$.`,
      r`(c) Percepatan ke bawah, $a = -2$: $\Delta x = \dfrac{(1)(8)}{200} = 0{,}04\un{m} = 4\un{cm}$.`,
      r`(d) Bergerak ke bawah tetapi diperlambat berarti percepatannya <b>ke atas</b>, $a = +2$: $\Delta x = 6\un{cm}$, sama dengan (b).`,
      r`(e) Jatuh bebas, $a = -g$: $\Delta x = \dfrac{m(g - g)}{k} = 0$. Pegas kembali ke panjang semula.`,
    ],
    answer: r`(a) $5\un{cm}$; (b) $6\un{cm}$; (c) $4\un{cm}$; (d) $6\un{cm}$; (e) $0$.`,
    numeric: { value: 6, unit: 'cm' },
    check: [
      { value: ((1 * g) / 200) * 100, expect: 5, label: '(a)' },
      { value: ((1 * (g + 2)) / 200) * 100, expect: 6, label: '(b)' },
      { value: ((1 * (g - 2)) / 200) * 100, expect: 4, label: '(c)' },
      { value: ((1 * (g + 2)) / 200) * 100, expect: 6, label: '(d)' },
      { value: ((1 * (g - g)) / 200) * 100, expect: 0, label: '(e)' },
    ],
    quick: r`Yang menentukan hanya <b>arah percepatan</b>, bukan arah gerak: percepatan ke atas → pegas lebih panjang dari keadaan diam; percepatan ke bawah → lebih pendek ✓.`,
    mistakes: r`Mengira "bergerak ke bawah" selalu berarti pegas memendek, sehingga (d) dijawab $4\un{cm}$. Lift yang turun lalu diperlambat sedang dipercepat ke atas.`,
  },
  {
    id: 'elastisitas-khusus-04',
    sub: 'khusus',
    lv: 2,
    form: 'SC',
    type: 'Neraca pegas dalam lift: berat semu',
    q: r`Di dalam sebuah lift, Budi menggantung tas bermassa $5\un{kg}$ pada neraca pegas (skala dalam newton) yang dikaitkan ke langit-langit lift. Lift berangkat dari lantai dasar menuju lantai atas: mula-mula dipercepat $1{,}5\mss$, lalu bergerak dengan kecepatan tetap, kemudian diperlambat $2{,}5\mss$ sampai berhenti. Berapa angka yang ditunjukkan neraca pada ketiga tahap itu? Pada tahap mana tas "terasa" paling berat? ($g = 10\mss$)`,
    scene: {
      aria: 'Orang di dalam lift mengamati neraca pegas yang dikaitkan ke langit-langit dengan tas tergantung di bawahnya',
      items: [
        ...cabin(-1.6, 1.6, -3.4, 0),
        { t: 'person', p: [-0.8, -3.4], h: 2.4 },
        { t: 'line', a: [0.5, 0], b: [0.5, -0.3], width: 2 },
        { t: 'block', c: [0.5, -0.55], w: 0.32, h: 0.5, tint: false },
        { t: 'spring', a: [0.5, -0.8], b: [0.5, -1.4], coils: 6, width: 6 },
        { t: 'block', c: [0.5, -1.72], w: 0.7, h: 0.64, label: r`5\un{kg}` },
        { t: 'force', at: [2.1, -1.8], vec: [0, 1], kind: 'a', label: r`a` },
      ],
    },
    known: [
      [r`$m$`, r`$5\un{kg}$`],
      [r`Tahap 1`, r`ke atas, dipercepat $a = 1{,}5\mss$ (ke atas)`],
      [r`Tahap 2`, r`kecepatan tetap, $a = 0$`],
      [r`Tahap 3`, r`ke atas, diperlambat $2{,}5\mss$ (percepatan ke bawah)`],
      [r`$g$`, r`$10\mss$`],
    ],
    asked: [r`Bacaan neraca $F$ tiap tahap`, r`Tahap saat tas terasa paling berat`],
    steps: [
      r`Neraca pegas menunjukkan gaya pegas $F$ yang menahan tas. Untuk tas (ke atas positif): $F - mg = ma$, jadi $F = m(g + a)$. Nilai $F$ ini disebut <b>berat semu</b>.`,
      r`Tahap 1: $F_1 = 5(10 + 1{,}5) = 57{,}5\un{N}$.`,
      r`Tahap 2: $F_2 = 5(10 + 0) = 50\un{N}$, sama dengan berat sebenarnya.`,
      r`Tahap 3: percepatan ke bawah, $a = -2{,}5\mss$: $F_3 = 5(10 - 2{,}5) = 37{,}5\un{N}$.`,
      r`Tas terasa paling berat pada tahap 1 (saat lift mulai naik), paling ringan pada tahap 3.`,
    ],
    answer: r`$57{,}5\un{N}$; $50\un{N}$; $37{,}5\un{N}$. Paling berat pada tahap 1 (lift mulai naik).`,
    numeric: { value: 57.5, unit: 'N' },
    check: [
      { value: 5 * (g + 1.5), expect: 57.5, label: 'F1' },
      { value: 5 * g, expect: 50, label: 'F2' },
      { value: 5 * (g - 2.5), expect: 37.5, label: 'F3' },
    ],
    quick: r`Berat sebenarnya $mg = 50\un{N}$ tidak pernah berubah; yang berubah hanya gaya yang diperlukan untuk ikut mempercepat tas. Rata-rata ketiga angka tidak harus $50\un{N}$ karena lama tiap tahap berbeda.`,
    mistakes: r`Memakai $g + a$ pada tahap 3 karena "lift bergerak ke atas". Diperlambat saat naik berarti percepatannya ke bawah, sehingga dipakai $g - a$.`,
    tips: r`Trik cepat: bacaan neraca $= m \times g_\text{efektif}$, dengan $g_\text{efektif} = g + a$ bila percepatan ke atas dan $g - a$ bila percepatan ke bawah.`,
  },
  {
    id: 'elastisitas-khusus-05',
    sub: 'khusus',
    lv: 3,
    form: 'UR',
    type: 'Dua beban dan dua pegas digantung berurutan',
    q: r`Pegas 1 ($k_1 = 400\Npm$) digantung pada langit-langit, ujung bawahnya diberi beban $m_1 = 2\un{kg}$. Di bawah beban itu digantung pegas 2 ($k_2 = 200\Npm$) dengan beban $m_2 = 1\un{kg}$ di ujungnya. Massa pegas diabaikan. Tentukan pertambahan panjang tiap pegas serta seberapa jauh beban $m_1$ dan $m_2$ turun dibanding posisinya bila kedua pegas tidak teregang. ($g = 10\mss$)`,
    scene: {
      aria: 'Langit-langit, pegas 1, beban m1, pegas 2, beban m2 tersusun vertikal',
      r: [-2.2, 2.2, -3.25, 0.35],
      items: [
        { t: 'ceiling', y: 0, x0: -0.8, x1: 0.8 },
        { t: 'spring', a: [0, 0], b: [0, -1.1], coils: 8, label: r`k_1` },
        { t: 'block', c: [0, -1.35], w: 0.8, h: 0.5, label: r`m_1` },
        { t: 'spring', a: [0, -1.6], b: [0, -2.6], coils: 7, label: r`k_2` },
        { t: 'block', c: [0, -2.82], w: 0.6, h: 0.44, label: r`m_2` },
        { t: 'force', at: [0.3, -1.1], vec: [0, 0.7], kind: 'F', label: r`F_1` },
        { t: 'force', at: [0.22, -2.6], vec: [0, 0.6], kind: 'F', label: r`F_2` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$k_1$, $k_2$`, r`$400\Npm$, $200\Npm$`],
      [r`$m_1$, $m_2$`, r`$2\un{kg}$, $1\un{kg}$`],
      [r`$g$`, r`$10\mss$`],
    ],
    asked: [r`$\Delta x_1$ dan $\Delta x_2$`, r`Turunnya $m_1$ dan $m_2$`],
    steps: [
      r`Tinjau $m_2$: pegas 2 hanya menahan $m_2$. $F_2 = m_2 g = 10\un{N}$, sehingga $\Delta x_2 = \dfrac{10}{200} = 0{,}05\un{m} = 5\un{cm}$.`,
      r`Tinjau $m_1$: ke atas ada $F_1$, ke bawah ada berat $m_1 g$ dan tarikan pegas 2 sebesar $F_2$. $F_1 = m_1 g + F_2 = 20 + 10 = 30\un{N}$ (pegas 1 menahan kedua beban).`,
      r`$\Delta x_1 = \dfrac{30}{400} = 0{,}075\un{m} = 7{,}5\un{cm}$`,
      r`$m_1$ turun sejauh $\Delta x_1 = 7{,}5\un{cm}$. $m_2$ turun sejauh $\Delta x_1 + \Delta x_2 = 7{,}5 + 5 = 12{,}5\un{cm}$.`,
    ],
    answer: r`$\Delta x_1 = 7{,}5\un{cm}$, $\Delta x_2 = 5\un{cm}$; $m_1$ turun $7{,}5\un{cm}$ dan $m_2$ turun $12{,}5\un{cm}$.`,
    numeric: { value: 12.5, unit: 'cm' },
    check: [
      { value: ((1 * g) / 200) * 100, expect: 5, label: 'Δx2' },
      { value: (((2 + 1) * g) / 400) * 100, expect: 7.5, label: 'Δx1' },
      { value: (((2 + 1) * g) / 400 + (1 * g) / 200) * 100, expect: 12.5, label: 'turun m2' },
    ],
    quick: r`Bila $m_1 = 0$, susunan menjadi seri biasa dengan $k_s = \tfrac{400 \cdot 200}{600} \approx 133\Npm$: $m_2$ turun $10/133 = 7{,}5\un{cm} = 2{,}5 + 5$ ✓ (cara per pegas memberi hasil sama).`,
    mistakes: r`(1) Pegas 1 dianggap hanya menahan $m_1$ ($\Delta x_1 = 5\un{cm}$). (2) Memakai rumus seri $k_s$ untuk total beban $30\un{N}$ ($22{,}5\un{cm}$); rumus seri hanya berlaku bila gaya pada kedua pegas sama, padahal di sini $F_1 \ne F_2$.`,
  },
  {
    id: 'elastisitas-khusus-06',
    sub: 'khusus',
    lv: 4,
    form: 'UR',
    type: 'Pegas di bidang miring kasar: rentang posisi seimbang',
    src: 'OSN-K',
    q: r`Balok bermassa $2\un{kg}$ berada di bidang miring kasar dengan kemiringan $37^\circ$ dan koefisien gesek statis $\mu_s = 0{,}5$. Balok dihubungkan ke pegas ($k = 100\Npm$) yang sejajar bidang dan ujung atasnya terikat di puncak bidang. Balok dapat diletakkan diam pada berbagai posisi. Misalkan $x$ adalah pertambahan panjang pegas. (a) Tentukan rentang nilai $x$ agar balok tetap diam. (b) Ke mana arah gaya gesek di kedua ujung rentang? (c) Bila balok dilepas diam saat pegas tepat tidak teregang ($x = 0$), apakah balok tetap diam? ($g = 10\mss$, $\sin 37^\circ = 0{,}6$, $\cos 37^\circ = 0{,}8$)`,
    scene: {
      aria: 'Bidang miring kasar 37 derajat; balok terhubung pegas ke puncak bidang; titik A dan B menandai batas rentang posisi seimbang',
      items: [
        { t: 'incline', a: [0, 0], base: 4, angle: 37, rough: true },
        { t: 'line', a: onInc06(L06, 0), b: onInc06(L06, 0.6), width: 5 },
        { t: 'spring', a: onInc06(L06, 0.25), b: onInc06(s06 + 0.35, 0.25), coils: 8, width: 9 },
        { t: 'block', c: blk06, w: 0.7, h: 0.5, rot: 37, label: r`m` },
        { t: 'point', p: onInc06(3.3, -0.05), label: 'A' },
        { t: 'point', p: onInc06(1.7, -0.05), label: 'B' },
        { t: 'force', at: blk06, vec: [0, -1.3], kind: 'w', label: r`w` },
        { t: 'force', at: blk06, vec: [-S37 * 1.2, C37 * 1.2], kind: 'N', label: r`N` },
        { t: 'force', at: blk06, vec: [C37 * 0.9, S37 * 0.9], kind: 'F', label: r`kx` },
        { t: 'force', at: blk06, vec: [-C37 * 0.6, -S37 * 0.6], kind: 'f', label: r`f`, dashed: true },
      ],
    },
    hideFbd: true,
    known: [
      [r`$m$`, r`$2\un{kg}$`],
      [r`$\theta$`, r`$37^\circ$ ($\sin = 0{,}6$, $\cos = 0{,}8$)`],
      [r`$\mu_s$`, r`$0{,}5$`],
      [r`$k$`, r`$100\Npm$`],
      [r`$g$`, r`$10\mss$`],
    ],
    asked: [r`Rentang $x$ agar balok diam`, r`Arah gesek di ujung rentang`, r`Keadaan balok bila dilepas di $x = 0$`],
    steps: [
      r`Komponen berat sejajar bidang: $mg\sin\theta = (2)(10)(0{,}6) = 12\un{N}$ (ke bawah bidang). Gaya normal $N = mg\cos\theta = 16\un{N}$, sehingga gesek statis maksimum $f_{s,\text{maks}} = \mu_s N = 8\un{N}$.`,
      r`Syarat diam sepanjang bidang (ke atas bidang positif): $kx + f - mg\sin\theta = 0$, dengan $f$ boleh bernilai berapa saja asal $-8\un{N} \le f \le 8\un{N}$. Jadi $kx = 12 - f$ berada di antara $12 - 8 = 4\un{N}$ dan $12 + 8 = 20\un{N}$.`,
      r`(a) $x_\text{min} = \dfrac{mg\sin\theta - \mu_s mg\cos\theta}{k} = \dfrac{4}{100} = 0{,}04\un{m}$ dan $x_\text{maks} = \dfrac{mg\sin\theta + \mu_s mg\cos\theta}{k} = \dfrac{20}{100} = 0{,}20\un{m}$. Balok diam bila $4\un{cm} \le x \le 20\un{cm}$; lebar rentangnya $\dfrac{2\mu_s mg\cos\theta}{k} = 16\un{cm}$.`,
      r`(b) Di $x_\text{min}$ (titik A, pegas kurang teregang) balok cenderung meluncur turun, jadi gesek maksimum mengarah <b>ke atas</b> bidang. Di $x_\text{maks}$ (titik B, pegas sangat teregang) pegas cenderung menarik balok naik, jadi gesek maksimum mengarah <b>ke bawah</b> bidang. Di $x = 12\un{cm}$ gesekannya nol.`,
      r`(c) Di $x = 0$ gaya pegas nol, sedangkan $mg\sin\theta = 12\un{N} > f_{s,\text{maks}} = 8\un{N}$. Balok <b>tidak</b> dapat diam; ia meluncur turun.`,
    ],
    answer: r`(a) $4\un{cm} \le x \le 20\un{cm}$ (lebar rentang $16\un{cm}$). (b) Di $x = 4\un{cm}$ gesek ke atas bidang, di $x = 20\un{cm}$ gesek ke bawah bidang. (c) Tidak, balok meluncur turun.`,
    numeric: { value: 20, unit: 'cm' },
    check: [
      { value: ((2 * g * S37 - 0.5 * 2 * g * C37) / 100) * 100, expect: 4, label: 'x_min (cm)' },
      { value: ((2 * g * S37 + 0.5 * 2 * g * C37) / 100) * 100, expect: 20, label: 'x_maks (cm)' },
      { value: ((2 * 0.5 * 2 * g * C37) / 100) * 100, expect: 16, label: 'lebar rentang' },
    ],
    quick: r`Kasus batas: $\mu_s = 0$ (licin) membuat rentang menyusut menjadi satu titik $x = mg\sin\theta/k = 12\un{cm}$, sama dengan soal bidang miring licin ✓. Rentang simetris di sekitar titik itu.`,
    mistakes: r`Menganggap gaya gesek selalu bernilai $\mu_s N$ dan selalu ke atas bidang, sehingga hanya didapat satu posisi ($4\un{cm}$). Gesek statis menyesuaikan besar dan arahnya; $\mu_s N$ hanyalah batas maksimumnya.`,
    tips: r`Pola umum soal "rentang keseimbangan": tulis syarat seimbang dengan $f$ sebagai variabel, lalu batasi $|f| \le \mu_s N$.`,
  },
  {
    id: 'elastisitas-khusus-07',
    sub: 'khusus',
    lv: 2,
    form: 'PGK',
    type: 'Timbangan badan di dalam lift',
    src: 'AKM',
    q: r`Rina ($60\un{kg}$) berdiri di atas timbangan badan pegas di dalam lift sebuah mal. Timbangan itu mengukur gaya tekan lalu menampilkannya dalam kilogram dengan menganggap $g = 10\mss$. Pilih <b>semua</b> pernyataan yang benar.`,
    opts: [
      r`Saat lift mulai bergerak naik dengan percepatan $2\mss$, timbangan menunjukkan $72\un{kg}$.`,
      r`Saat lift bergerak naik dengan kecepatan tetap $3\ms$, timbangan menunjukkan lebih dari $60\un{kg}$.`,
      r`Saat lift yang sedang naik diperlambat $2\mss$ menjelang berhenti, timbangan menunjukkan $48\un{kg}$.`,
      r`Angka timbangan berubah karena massa Rina berubah selama lift dipercepat.`,
      r`Bila lift jatuh bebas, timbangan menunjukkan $0\un{kg}$.`,
    ],
    ans: [0, 2, 4],
    scene: {
      aria: 'Orang berdiri di atas timbangan badan di lantai lift, panah percepatan di samping kabin',
      items: [
        ...cabin(-1.4, 1.4, -3.4, 0),
        { t: 'block', c: [0, -3.3], w: 1, h: 0.2, tint: false },
        { t: 'person', p: [0, -3.2], h: 2.4 },
        { t: 'force', at: [1.9, -2], vec: [0, 1], kind: 'a', label: r`a` },
      ],
    },
    known: [
      [r`$m$`, r`$60\un{kg}$`],
      [r`Bacaan timbangan`, r`$\dfrac{N}{10}$ (dalam kg), dengan $N$ gaya tekan`],
    ],
    asked: [r`Pernyataan yang benar`],
    steps: [
      r`Untuk Rina (ke atas positif): $N - mg = ma$, jadi $N = m(g + a)$ dan bacaan timbangan $= \dfrac{m(g + a)}{10}$.`,
      r`(A) <b>Benar.</b> $N = 60(10 + 2) = 720\un{N}$ → $72\un{kg}$.`,
      r`(B) <b>Salah.</b> Kecepatan tetap berarti $a = 0$, bacaan $60\un{kg}$.`,
      r`(C) <b>Benar.</b> Naik lalu diperlambat berarti percepatan ke bawah: $N = 60(10 - 2) = 480\un{N}$ → $48\un{kg}$.`,
      r`(D) <b>Salah.</b> Massa tetap $60\un{kg}$; yang berubah gaya normal (berat semu).`,
      r`(E) <b>Benar.</b> Jatuh bebas, $a = -g$: $N = 0$.`,
    ],
    answer: r`Pernyataan A, C, dan E.`,
    check: [
      { value: (60 * (g + 2)) / 10, expect: 72, label: 'A (kg)' },
      { value: (60 * (g - 2)) / 10, expect: 48, label: 'C (kg)' },
    ],
    mistakes: r`Menghubungkan bacaan timbangan dengan arah atau besar <b>kecepatan</b>. Timbangan hanya "merasakan" percepatan.`,
  },
];
