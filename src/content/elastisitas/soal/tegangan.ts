/** C1. Tegangan, regangan, modulus Young — 15 bentuk soal (docs/outline-bank-soal.md). */
import { linreg, type Pt } from '../../../core/plot';
import type { SceneItem, V2 } from '../../../core/scene';
import type { Example } from '../../types';
import { bahan } from '../bahan';

const r = String.raw;
const g = 10;
const PI = 3.14; // nilai π yang dipakai di pembahasan

const BAJA = bahan('baja');
const TEMBAGA = bahan('tembaga');
const KUNINGAN = bahan('kuningan');
const ALU = bahan('aluminium');

/** Luas penampang lingkaran dari diameter (m). */
const luas = (d: number) => (Math.PI * d * d) / 4;

/** Kawat tegak sebagai garis (warna/tebal membedakan bahan). */
const wireLine = (a: V2, b: V2, color = 'var(--on)', width = 2.2): SceneItem => ({ t: 'line', a, b, color, width });

// elastisitas-tegangan-09: kawat baja menggantung karena beratnya sendiri
const RHO09 = BAJA.rho!;
const L09 = 100;
const DL09 = (RHO09 * g * L09 ** 2) / (2 * BAJA.E);
/** Penjumlahan numerik irisan kawat (rute lain untuk mengecek integral). */
const DL09_SUM = (() => {
  const N = 2000;
  const dy = L09 / N;
  let s = 0;
  for (let i = 0; i < N; i++) {
    const y = (i + 0.5) * dy; // tinggi tengah irisan dari ujung bawah
    s += (RHO09 * g * y * dy) / BAJA.E; // T(y)/A = ρgy
  }
  return s;
})();

// elastisitas-tegangan-14: data percobaan Searle (kawat baja L0 = 2 m, d = 0,50 mm)
const M14 = [0.5, 1.0, 1.5, 2.0, 2.5];
const DL14 = [0.26, 0.5, 0.77, 1.01, 1.28]; // mm
const D14: Pt[] = M14.map((m, i) => [DL14[i], m * g]);
const K14 = linreg(D14, true).m; // N/mm
const A14 = luas(0.5e-3);
const E14 = (K14 * 1e3 * 2) / A14;

// elastisitas-tegangan-15: lima kawat, gaya sama 50 N
const W15 = [
  { n: 'P', b: BAJA, L: 2, d: 1 },
  { n: 'Q', b: ALU, L: 1, d: 1 },
  { n: 'R', b: TEMBAGA, L: 2, d: 2 },
  { n: 'S', b: BAJA, L: 4, d: 2 },
  { n: 'T', b: KUNINGAN, L: 3, d: 1.5 },
];
const DLmm15 = W15.map((w) => ((50 * w.L) / (luas(w.d * 1e-3) * w.b.E)) * 1e3);
const fmtc = (x: number, dec = 2) => x.toFixed(dec).replace('.', '{,}');
const fmtp = (x: number) => x.toPrecision(3).replace('.', '{,}');

export const SOAL: Example[] = [
  {
    id: 'elastisitas-tegangan-01',
    sub: 'tegangan',
    lv: 1,
    form: 'IS',
    type: 'Tegangan pada kawat berpenampang lingkaran',
    q: r`Seutas kawat baja berdiameter $2\un{mm}$ dipakai untuk menggantung beban bermassa $31{,}4\un{kg}$. Berapa tegangan (<i>stress</i>) pada kawat? ($g = 10\mss$, $\pi = 3{,}14$)`,
    known: [
      [r`Diameter $d$`, r`$2\un{mm}$, jadi $r = 1\un{mm} = 1\times10^{-3}\un{m}$`],
      [r`Massa beban $m$`, r`$31{,}4\un{kg}$`],
      [r`$g$`, r`$10\mss$`],
    ],
    asked: [r`Tegangan $\sigma$`],
    steps: [
      r`Gaya tarik pada kawat sama dengan berat beban: $F = mg = (31{,}4)(10) = 314\un{N}$.`,
      r`Luas penampang: $A = \pi r^2 = 3{,}14 \times (1\times10^{-3}\un{m})^2 = 3{,}14\times10^{-6}\un{m^2}$.`,
      r`$\sigma = \dfrac{F}{A} = \dfrac{314\un{N}}{3{,}14\times10^{-6}\un{m^2}} = 1{,}0\times10^{8}\Pa$`,
    ],
    answer: r`$\sigma = 1{,}0\times10^{8}\Pa = 100\un{MPa}$.`,
    numeric: { value: 1e8, unit: 'Pa' },
    check: [
      { value: 31.4 * g, expect: 314, label: 'F' },
      { value: 314 / luas(2e-3), expect: 1e8, label: 'σ' },
    ],
    quick: r`$1\un{N/mm^2} = 10^{6}\Pa$, jadi cara cepat: $\sigma = \dfrac{314\un{N}}{3{,}14\un{mm^2}} = 100\un{N/mm^2} = 100\un{MPa}$ ✓. Nilai ini di bawah batas elastis baja (sekitar $250\un{MPa}$, nilai pendekatan), jadi kawat masih aman.`,
    mistakes: r`(1) Memakai diameter sebagai jari-jari sehingga $A$ empat kali lebih besar dan $\sigma$ hanya $25\un{MPa}$. (2) Lupa mengubah $\un{mm^2}$ ke $\un{m^2}$ ($1\un{mm^2} = 10^{-6}\un{m^2}$, bukan $10^{-3}\un{m^2}$).`,
  },
  {
    id: 'elastisitas-tegangan-02',
    sub: 'tegangan',
    lv: 1,
    form: 'IS',
    type: 'Regangan dari pertambahan panjang',
    q: r`Seutas kawat tembaga yang panjangnya $2{,}5\un{m}$ ditarik sehingga panjangnya menjadi $2{,}5015\un{m}$. Berapa regangan (<i>strain</i>) kawat? Nyatakan juga dalam persen.`,
    known: [
      [r`Panjang awal $L_0$`, r`$2{,}5\un{m}$`],
      [r`Panjang akhir $L$`, r`$2{,}5015\un{m}$`],
    ],
    asked: [r`Regangan $\varepsilon$`],
    steps: [
      r`Pertambahan panjang: $\Delta L = L - L_0 = 2{,}5015 - 2{,}5 = 0{,}0015\un{m} = 1{,}5\times10^{-3}\un{m}$.`,
      r`$\varepsilon = \dfrac{\Delta L}{L_0} = \dfrac{1{,}5\times10^{-3}\un{m}}{2{,}5\un{m}} = 6\times10^{-4}$`,
      r`Dalam persen: $6\times10^{-4}\times100\% = 0{,}06\%$.`,
    ],
    answer: r`$\varepsilon = 6\times10^{-4}$ (tidak bersatuan), atau $0{,}06\%$.`,
    numeric: { value: 6e-4 },
    check: [
      { value: 2.5015 - 2.5, expect: 1.5e-3, label: 'ΔL' },
      { value: (2.5015 - 2.5) / 2.5, expect: 6e-4, label: 'ε' },
    ],
    quick: r`Regangan logam dalam batas elastis biasanya kurang dari $0{,}1\%$, jadi $0{,}06\%$ masuk akal ✓. Satuan $\un{m}/\un{m}$ saling menghapus.`,
    mistakes: r`Membagi panjang akhir dengan panjang awal ($2{,}5015/2{,}5 = 1{,}0006$). Regangan memakai <b>pertambahan</b> panjang $\Delta L$, bukan panjang akhir.`,
  },
  {
    id: 'elastisitas-tegangan-03',
    sub: 'tegangan',
    lv: 1,
    form: 'IS',
    type: 'Modulus Young dari data tarik kawat',
    q: r`Kawat sepanjang $2\un{m}$ dengan luas penampang $4\un{mm^2}$ ditarik gaya $400\un{N}$ sehingga bertambah panjang $1\un{mm}$. Hitung modulus Young kawat, lalu tebak bahannya dengan tabel sifat bahan (nilai pendekatan).`,
    known: [
      [r`$L_0$`, r`$2\un{m}$`],
      [r`$A$`, r`$4\un{mm^2} = 4\times10^{-6}\un{m^2}$`],
      [r`$F$`, r`$400\un{N}$`],
      [r`$\Delta L$`, r`$1\un{mm} = 1\times10^{-3}\un{m}$`],
    ],
    asked: [r`Modulus Young $E$`, r`Kemungkinan bahan`],
    steps: [
      r`$\sigma = \dfrac{F}{A} = \dfrac{400}{4\times10^{-6}} = 1\times10^{8}\Pa$`,
      r`$\varepsilon = \dfrac{\Delta L}{L_0} = \dfrac{1\times10^{-3}}{2} = 5\times10^{-4}$`,
      r`$E = \dfrac{\sigma}{\varepsilon} = \dfrac{1\times10^{8}}{5\times10^{-4}} = 2\times10^{11}\Pa = 200\GPa$`,
      r`Pada tabel bahan, $E \approx 200\GPa$ adalah nilai pendekatan untuk <b>baja</b>.`,
    ],
    answer: r`$E = 2\times10^{11}\Pa$ ($200\GPa$); kemungkinan kawat baja.`,
    numeric: { value: 2e11, unit: 'Pa' },
    check: [
      { value: (400 * 2) / (4e-6 * 1e-3), expect: 2e11, label: 'E (satu rumus)' },
      { value: 400 / 4e-6 / (1e-3 / 2), expect: 2e11, label: 'E = σ/ε' },
      { value: BAJA.E, expect: 2e11, label: 'E baja (tabel)' },
    ],
    quick: r`Satuan: $\dfrac{\un{N}\cdot\un{m}}{\un{m^2}\cdot\un{m}} = \un{N/m^2} = \un{Pa}$ ✓. Modulus logam memang berorde $10^{10}$–$10^{11}\Pa$.`,
    mistakes: r`Memasukkan $A = 4$ dan $\Delta L = 1$ tanpa konversi, sehingga $E = 200\Pa$. Konversikan semua ke SI dulu.`,
  },
  {
    id: 'elastisitas-tegangan-04',
    sub: 'tegangan',
    lv: 2,
    form: 'UR',
    type: 'Pertambahan panjang kawat berbeban',
    q: r`Seutas kawat baja panjangnya $2\un{m}$ dan diameternya $2\un{mm}$ digantung vertikal, lalu ujung bawahnya diberi beban $50\un{kg}$ (gambar). Modulus Young baja $2\times10^{11}\Pa$ (nilai pendekatan). Tentukan (a) tegangan, (b) regangan, (c) pertambahan panjang, dan (d) panjang akhir kawat. Apakah kawat masih dalam batas elastis? ($g = 10\mss$, $\pi = 3{,}14$, batas elastis baja $\approx 2{,}5\times10^{8}\Pa$)`,
    scene: {
      aria: 'Kawat baja 2 m berdiameter 2 mm digantung dari langit-langit dengan beban 50 kg di ujung bawah',
      r: [-2.6, 2.6, -0.3, 3.4],
      items: [
        { t: 'ceiling', y: 3, x0: -1.2, x1: 1.2 },
        wireLine([0, 3], [0, 1]),
        { t: 'block', c: [0, 0.6], w: 0.9, h: 0.8, label: r`50\un{kg}` },
        { t: 'dim', a: [0, 3], b: [0, 1], off: 34, label: r`L_0 = 2\un{m}` },
        { t: 'label', p: [-0.95, 2.1], tex: r`d = 2\un{mm}`, size: 13, color: 'var(--onv)' },
        { t: 'label', p: [-0.7, 2.6], tex: r`\text{baja}`, size: 13, color: 'var(--onv)' },
        { t: 'force', at: [0, 1], vec: [0, 0.8], kind: 'T', label: 'T' },
        { t: 'force', at: [0, 0.6], vec: [0, -0.8], kind: 'w', label: 'w' },
      ],
    },
    hideFbd: true,
    known: [
      [r`$L_0$`, r`$2\un{m}$`],
      [r`$d$`, r`$2\un{mm}$, $r = 1\times10^{-3}\un{m}$`],
      [r`$m$`, r`$50\un{kg}$, $g = 10\mss$`],
      [r`$E_\text{baja}$`, r`$2\times10^{11}\Pa$ (pendekatan)`],
    ],
    asked: [r`$\sigma$, $\varepsilon$, $\Delta L$, $L$`],
    steps: [
      r`Beban diam, jadi gaya tegang kawat $F = T = mg = (50)(10) = 500\un{N}$.`,
      r`$A = \pi r^2 = 3{,}14\times(1\times10^{-3})^2 = 3{,}14\times10^{-6}\un{m^2}$`,
      r`(a) $\sigma = \dfrac{F}{A} = \dfrac{500}{3{,}14\times10^{-6}} \approx 1{,}59\times10^{8}\Pa$`,
      r`(b) $\varepsilon = \dfrac{\sigma}{E} = \dfrac{1{,}59\times10^{8}}{2\times10^{11}} \approx 7{,}96\times10^{-4}$`,
      r`(c) $\Delta L = \varepsilon L_0 = (7{,}96\times10^{-4})(2) \approx 1{,}59\times10^{-3}\un{m} = 1{,}59\un{mm}$. Rumus satu langkah: $\Delta L = \dfrac{F L_0}{A E} = \dfrac{(500)(2)}{(3{,}14\times10^{-6})(2\times10^{11})}$.`,
      r`(d) $L = L_0 + \Delta L = 2 + 0{,}00159 \approx 2{,}0016\un{m}$.`,
      r`$\sigma \approx 159\un{MPa} < 250\un{MPa}$, jadi kawat masih dalam batas elastis dan hukum Hooke berlaku.`,
    ],
    answer: r`(a) $\sigma \approx 1{,}59\times10^{8}\Pa$; (b) $\varepsilon \approx 7{,}96\times10^{-4}$; (c) $\Delta L \approx 1{,}59\un{mm}$; (d) $L \approx 2{,}0016\un{m}$. Masih elastis.`,
    numeric: { value: 1.59, unit: 'mm' },
    check: [
      { value: luas(2e-3), expect: 3.14e-6, label: 'A' },
      { value: 500 / luas(2e-3), expect: 1.59e8, label: 'σ' },
      { value: 500 / luas(2e-3) / BAJA.E, expect: 7.96e-4, label: 'ε' },
      { value: ((500 * 2) / (luas(2e-3) * BAJA.E)) * 1e3, expect: 1.59, label: 'ΔL (mm)' },
      { value: 2 + (500 * 2) / (luas(2e-3) * BAJA.E), expect: 2.0016, tol: 1e-4, label: 'L akhir' },
    ],
    quick: r`Kawat baja $2\un{m}$ hanya bertambah sekitar $1{,}6\un{mm}$ walaupun menahan $50\un{kg}$; logam memang sangat kaku ✓. Satuan $\Delta L$: $\dfrac{\un{N}\cdot\un{m}}{\un{m^2}\cdot\un{N/m^2}} = \un{m}$ ✓.`,
    mistakes: r`Memakai $d$ sebagai jari-jari (hasilnya $\Delta L$ empat kali lebih kecil) atau memakai massa $50$ sebagai gaya (lupa dikali $g$).`,
  },
  {
    id: 'elastisitas-tegangan-05',
    sub: 'tegangan',
    lv: 2,
    form: 'PG',
    type: 'Perbandingan pertambahan panjang dua kawat',
    src: 'SNBT',
    q: r`Kawat P dan kawat Q ditarik dengan gaya yang sama. Kawat Q dua kali lebih panjang, diameternya setengah diameter P, dan modulus Young-nya dua kali modulus Young P. Perbandingan pertambahan panjang $\Delta L_P : \Delta L_Q$ adalah …`,
    opts: [r`$1 : 1$`, r`$1 : 2$`, r`$1 : 4$`, r`$1 : 8$`, r`$4 : 1$`],
    ans: 2,
    known: [
      [r`Gaya`, r`$F_P = F_Q$`],
      [r`Panjang`, r`$L_Q = 2L_P$`],
      [r`Diameter`, r`$d_Q = \tfrac12 d_P$, sehingga $A_Q = \tfrac14 A_P$`],
      [r`Modulus Young`, r`$E_Q = 2E_P$`],
    ],
    asked: [r`$\Delta L_P : \Delta L_Q$`],
    steps: [
      r`$\Delta L = \dfrac{FL_0}{AE}$ dengan $A = \tfrac14\pi d^2$, jadi $\Delta L \propto \dfrac{L_0}{d^2 E}$ untuk gaya yang sama.`,
      r`$\dfrac{\Delta L_Q}{\Delta L_P} = \dfrac{L_Q}{L_P}\cdot\left(\dfrac{d_P}{d_Q}\right)^2\cdot\dfrac{E_P}{E_Q} = 2 \cdot 2^2 \cdot \dfrac12 = 4$`,
      r`Jadi $\Delta L_P : \Delta L_Q = 1 : 4$.`,
    ],
    answer: r`<b>C.</b> $1 : 4$`,
    check: [{ value: (2 / 0.5 ** 2) * (1 / 2), expect: 4, label: 'ΔLQ/ΔLP' }],
    quick: r`Kawat Q lebih panjang dan lebih kurus, keduanya membuat $\Delta L$ lebih besar; hanya modulus yang lebih besar yang menguranginya. Jadi wajar $\Delta L_Q > \Delta L_P$ ✓.`,
    mistakes: r`Lupa mengkuadratkan perbandingan diameter memberi $1 : 2$ (opsi B); mengabaikan modulus Young memberi $1 : 8$ (opsi D); membalik perbandingan memberi $4 : 1$ (opsi E).`,
    tips: r`Tulis perbandingan dalam bentuk "faktor": panjang $\times2$, luas $\times\tfrac14$ (masuk penyebut), modulus $\times2$ (masuk penyebut): $\dfrac{2}{\tfrac14\cdot 2} = 4$.`,
  },
  {
    id: 'elastisitas-tegangan-06',
    sub: 'tegangan',
    lv: 3,
    form: 'UR',
    type: 'Diameter minimum agar tetap elastis',
    q: r`Seutas kawat baja sepanjang $2\un{m}$ harus menahan beban $100\un{kg}$ tanpa melampaui batas elastisnya. Batas elastis baja $2{,}5\times10^{8}\Pa$ dan modulus Young-nya $2\times10^{11}\Pa$ (nilai pendekatan). (a) Berapa diameter minimum kawat? (b) Berapa pertambahan panjang kawat berdiameter minimum itu? (c) Di toko tersedia kawat berdiameter $2{,}0\un{mm}$, $2{,}5\un{mm}$, dan $3{,}0\un{mm}$. Mana yang paling hemat tetapi aman, dan berapa tegangannya? ($g = 10\mss$)`,
    known: [
      [r`$F$`, r`$mg = (100)(10) = 1000\un{N}$`],
      [r`$\sigma_\text{elastis}$`, r`$2{,}5\times10^{8}\Pa$ (pendekatan)`],
      [r`$E$`, r`$2\times10^{11}\Pa$ (pendekatan)`],
      [r`$L_0$`, r`$2\un{m}$`],
    ],
    asked: [r`(a) $d_\text{min}$`, r`(b) $\Delta L$ pada $d_\text{min}$`, r`(c) Pilihan kawat dan tegangannya`],
    steps: [
      r`Syarat aman: $\sigma = \dfrac{F}{A} \le \sigma_\text{elastis}$, sehingga $A \ge \dfrac{F}{\sigma_\text{elastis}}$.`,
      r`$A_\text{min} = \dfrac{1000}{2{,}5\times10^{8}} = 4\times10^{-6}\un{m^2} = 4\un{mm^2}$`,
      r`(a) $A = \tfrac14\pi d^2 \Rightarrow d_\text{min} = \sqrt{\dfrac{4A_\text{min}}{\pi}} = \sqrt{\dfrac{4(4\times10^{-6})}{3{,}14}} = \sqrt{5{,}10\times10^{-6}} \approx 2{,}26\times10^{-3}\un{m} = 2{,}26\un{mm}$`,
      r`(b) Pada diameter minimum, tegangan tepat sama dengan batas elastis: $\Delta L = \dfrac{\sigma L_0}{E} = \dfrac{(2{,}5\times10^{8})(2)}{2\times10^{11}} = 2{,}5\times10^{-3}\un{m} = 2{,}5\un{mm}$.`,
      r`(c) Kawat $2{,}0\un{mm}$ terlalu kecil ($< 2{,}26\un{mm}$). Kawat $2{,}5\un{mm}$ paling hemat yang aman: $A = \tfrac14(3{,}14)(2{,}5\times10^{-3})^2 \approx 4{,}91\times10^{-6}\un{m^2}$, $\sigma = \dfrac{1000}{4{,}91\times10^{-6}} \approx 2{,}04\times10^{8}\Pa$, masih di bawah $2{,}5\times10^{8}\Pa$.`,
    ],
    answer: r`(a) $d_\text{min} \approx 2{,}26\un{mm}$; (b) $\Delta L = 2{,}5\un{mm}$; (c) kawat $2{,}5\un{mm}$ dengan $\sigma \approx 2{,}04\times10^{8}\Pa$.`,
    numeric: { value: 2.26, unit: 'mm' },
    check: [
      { value: 1000 / BAJA.luluh!, expect: 4e-6, label: 'A min' },
      { value: Math.sqrt((4 * 1000) / (Math.PI * BAJA.luluh!)) * 1e3, expect: 2.26, label: 'd min (mm)' },
      { value: ((BAJA.luluh! * 2) / BAJA.E) * 1e3, expect: 2.5, label: 'ΔL (mm)' },
      { value: 1000 / luas(2.5e-3), expect: 2.04e8, label: 'σ kawat 2,5 mm' },
    ],
    quick: r`Cek balik: $d = 2{,}26\un{mm}$ memberi $A = \tfrac14\pi(2{,}26)^2 \approx 4{,}0\un{mm^2}$ dan $\sigma = 1000/4{,}0 = 250\un{N/mm^2} = 250\un{MPa}$ ✓. Hasil (b) tidak bergantung pada beban: regangan di batas elastis selalu $\sigma_\text{elastis}/E = 1{,}25\times10^{-3}$.`,
    mistakes: r`Memakai $A = \pi d^2$ (lupa $\tfrac14$) sehingga diameter terlalu kecil ($1{,}13\un{mm}$) dan kawat tidak aman. Membulatkan diameter ke <b>bawah</b> juga keliru; pilih ukuran yang lebih besar.`,
    tips: r`Dalam praktik, insinyur menambahkan faktor keamanan (misalnya tegangan kerja hanya sepertiga batas elastis), sehingga kawat yang dipakai jauh lebih tebal.`,
  },
  {
    id: 'elastisitas-tegangan-07',
    sub: 'tegangan',
    lv: 2,
    form: 'IS',
    type: 'Beban maksimum dari tegangan patah',
    q: r`Kawat aluminium berdiameter $2\un{mm}$ memiliki tegangan patah $2{,}0\times10^{8}\Pa$ (nilai pendekatan). Berapa massa beban terbesar yang dapat digantung pada kawat sebelum kawat putus? ($g = 10\mss$, $\pi = 3{,}14$)`,
    known: [
      [r`$d$`, r`$2\un{mm}$, $r = 1\times10^{-3}\un{m}$`],
      [r`$\sigma_\text{patah}$`, r`$2{,}0\times10^{8}\Pa$ (pendekatan)`],
      [r`$g$`, r`$10\mss$`],
    ],
    asked: [r`Massa maksimum $m_\text{maks}$`],
    steps: [
      r`$A = \pi r^2 = 3{,}14\times(1\times10^{-3})^2 = 3{,}14\times10^{-6}\un{m^2}$`,
      r`$F_\text{maks} = \sigma_\text{patah}A = (2{,}0\times10^{8})(3{,}14\times10^{-6}) = 628\un{N}$`,
      r`$m_\text{maks} = \dfrac{F_\text{maks}}{g} = \dfrac{628}{10} = 62{,}8\un{kg}$`,
    ],
    answer: r`$m_\text{maks} \approx 62{,}8\un{kg}$ (beban sebesar ini tepat membuat kawat putus).`,
    numeric: { value: 62.8, unit: 'kg' },
    check: [
      { value: ALU.patah * luas(2e-3), expect: 628, label: 'F maks' },
      { value: (ALU.patah * luas(2e-3)) / g, expect: 62.8, label: 'm maks' },
      { value: (ALU.luluh! * PI * 1e-6) / g, expect: 29.8, label: 'm di batas elastis' },
    ],
    quick: r`Jauh sebelum putus, kawat sudah melewati batas elastis aluminium (sekitar $9{,}5\times10^{7}\Pa$, pendekatan), yaitu pada beban $\approx 29{,}8\un{kg}$. Di atas beban itu kawat memanjang permanen.`,
    mistakes: r`Menjawab $628\un{kg}$ karena lupa membagi gaya dengan $g$, atau memakai $d$ sebagai jari-jari (hasilnya empat kali terlalu besar).`,
  },
  {
    id: 'elastisitas-tegangan-08',
    sub: 'tegangan',
    lv: 1,
    form: 'JD',
    type: 'Besaran elastisitas, satuan, dan dimensinya',
    q: r`Jodohkan setiap besaran di kiri dengan rumus definisi, satuan SI, dan dimensinya di kanan.`,
    pairs: [
      [r`Tegangan $\sigma$`, r`$\dfrac{F}{A}$; satuan $\un{N/m^2} = \un{Pa}$; dimensi $[M][L]^{-1}[T]^{-2}$`],
      [r`Regangan $\varepsilon$`, r`$\dfrac{\Delta L}{L_0}$; tidak bersatuan; tidak berdimensi`],
      [
        r`Modulus Young $E$`,
        r`$\dfrac{\sigma}{\varepsilon}$; satuan $\un{Pa}$ (sering ditulis $\un{GPa}$); dimensi $[M][L]^{-1}[T]^{-2}$`,
      ],
      [r`Gaya tarik $F$`, r`$ma$; satuan $\un{N} = \un{kg\,m/s^2}$; dimensi $[M][L][T]^{-2}$`],
      [r`Luas penampang $A$`, r`$\tfrac14\pi d^2$; satuan $\un{m^2}$; dimensi $[L]^2$`],
    ],
    known: [],
    asked: [r`Pasangan besaran dengan rumus, satuan, dan dimensinya`],
    steps: [
      r`Gaya: $[F] = [M][L][T]^{-2}$ (dari $F = ma$). Luas: $[A] = [L]^2$.`,
      r`Tegangan: $[\sigma] = \dfrac{[M][L][T]^{-2}}{[L]^2} = [M][L]^{-1}[T]^{-2}$, satuan $\un{N/m^2}$ yang diberi nama pascal ($\un{Pa}$).`,
      r`Regangan: $[\varepsilon] = \dfrac{[L]}{[L]}$, tidak berdimensi dan tidak bersatuan.`,
      r`Modulus Young: $[E] = \dfrac{[\sigma]}{[\varepsilon]} = [M][L]^{-1}[T]^{-2}$, sama dengan tegangan karena regangan tak berdimensi.`,
    ],
    answer: r`$\sigma$ ↔ $F/A$, $\un{Pa}$; $\varepsilon$ ↔ $\Delta L/L_0$, tanpa satuan; $E$ ↔ $\sigma/\varepsilon$, $\un{Pa}$; $F$ ↔ $\un{N}$, $[M][L][T]^{-2}$; $A$ ↔ $\un{m^2}$, $[L]^2$.`,
    quick: r`Tegangan dan modulus Young bersatuan sama, dibedakan oleh rumus definisinya. $1\GPa = 10^{9}\Pa$.`,
    mistakes: r`Memberi regangan satuan meter atau persen sebagai "satuan". Persen hanya cara menulis bilangan, bukan satuan.`,
  },
  {
    id: 'elastisitas-tegangan-09',
    sub: 'tegangan',
    lv: 4,
    form: 'PB',
    type: 'Kawat menggantung karena beratnya sendiri',
    src: 'OSN-K',
    q: r`Seutas kawat homogen bermassa jenis $\rho$, modulus Young $E$, luas penampang $A$, dan panjang $L$ digantung vertikal dari langit-langit tanpa beban di ujung bawahnya. (a) Buktikan bahwa pertambahan panjang kawat akibat beratnya sendiri adalah $\Delta L = \dfrac{\rho g L^2}{2E}$. (b) Hitung $\Delta L$ untuk kawat baja sepanjang $100\un{m}$. (c) Berapa panjang maksimum kawat baja yang dapat digantung sebelum putus oleh beratnya sendiri? Gunakan nilai pendekatan baja: $\rho = 7800\un{kg/m^3}$, $E = 2\times10^{11}\Pa$, $\sigma_\text{patah} = 5\times10^{8}\Pa$, dan $g = 10\mss$.`,
    scene: {
      aria: 'Kawat panjang L tergantung dari langit-langit; irisan tipis dy pada ketinggian y dari ujung bawah; di kanan, potongan kawat bawah setinggi y dengan gaya tegang ke atas dan berat ke bawah',
      r: [-1.4, 4.2, -0.9, 4.4],
      items: [
        { t: 'ceiling', y: 4, x0: -0.8, x1: 0.8 },
        wireLine([0, 4], [0, 0]),
        { t: 'line', a: [0, 1.4], b: [0, 1.7], color: 'var(--c)', width: 6 },
        { t: 'label', p: [0.45, 1.55], tex: r`\mathrm{d}y`, size: 14 },
        { t: 'dim', a: [0, 0], b: [0, 1.4], off: 26, label: 'y' },
        { t: 'dim', a: [0, 4], b: [0, 0], off: -36, label: 'L' },
        { t: 'line', a: [2.5, 0], b: [2.5, 1.4], color: 'var(--on)', width: 2.2 },
        { t: 'line', a: [0.15, 1.4], b: [2.35, 1.4], dash: true, width: 1.2 },
        { t: 'label', p: [3.5, 0.2], tex: r`\text{potongan bawah}`, size: 12, color: 'var(--onv)' },
        { t: 'force', at: [2.5, 1.4], vec: [0, 1.1], kind: 'T', label: r`T(y)` },
        { t: 'force', at: [2.5, 0.7], vec: [0, -0.8], kind: 'w', label: r`\rho A y g` },
      ],
    },
    hideFbd: true,
    known: [
      [r`Kawat`, r`$\rho$, $E$, $A$, $L$, tanpa beban di ujung`],
      [
        r`Baja (pendekatan)`,
        r`$\rho = 7800\un{kg/m^3}$, $E = 2\times10^{11}\Pa$, $\sigma_\text{patah} = 5\times10^{8}\Pa$`,
      ],
      [r`(b)`, r`$L = 100\un{m}$, $g = 10\mss$`],
    ],
    asked: [r`(a) Bukti $\Delta L = \rho g L^2/(2E)$`, r`(b) $\Delta L$ untuk $L = 100\un{m}$`, r`(c) $L_\text{maks}$`],
    steps: [
      r`(a) Ukur $y$ dari ujung bawah ke atas. Potongan kawat di bawah ketinggian $y$ bermassa $\rho A y$ dan diam, sehingga gaya tegang di penampang $y$ menahan beratnya: $T(y) = \rho A y\,g$. Gaya tegang <b>tidak sama</b> di sepanjang kawat: nol di ujung bawah, terbesar di atas.`,
      r`Irisan tipis setebal $\mathrm{d}y$ di ketinggian $y$ hampir merasakan gaya $T(y)$ yang tetap, jadi hukum Hooke berlaku untuk irisan itu: $\mathrm{d}(\Delta L) = \dfrac{T(y)\,\mathrm{d}y}{AE} = \dfrac{\rho g\,y\,\mathrm{d}y}{E}$.`,
      r`Jumlahkan seluruh irisan: $\Delta L = \displaystyle\int_0^L \frac{\rho g\,y}{E}\,\mathrm{d}y = \frac{\rho g}{E}\cdot\frac{L^2}{2} = \frac{\rho g L^2}{2E}$. $\blacksquare$`,
      r`Tafsiran: dengan berat total $W = \rho A L g$, hasil ini sama dengan $\Delta L = \dfrac{(W/2)\,L}{AE}$. Kawat memanjang seperti ditarik oleh <b>setengah</b> beratnya, karena gaya tegang naik linear dari $0$ ke $W$ sehingga rata-ratanya $W/2$. Hasilnya juga tidak bergantung pada $A$.`,
      r`(b) $\Delta L = \dfrac{(7800)(10)(100)^2}{2(2\times10^{11})} = \dfrac{7{,}8\times10^{8}}{4\times10^{11}} = 1{,}95\times10^{-3}\un{m} \approx 1{,}95\un{mm}$`,
      r`(c) Tegangan terbesar ada di ujung atas: $\sigma_\text{atas} = \dfrac{T(L)}{A} = \rho g L$. Kawat putus bila $\rho g L = \sigma_\text{patah}$: $L_\text{maks} = \dfrac{5\times10^{8}}{(7800)(10)} \approx 6{,}4\times10^{3}\un{m}$.`,
    ],
    answer: r`(a) $\Delta L = \dfrac{\rho g L^2}{2E}$; (b) $\Delta L \approx 1{,}95\un{mm}$; (c) $L_\text{maks} \approx 6{,}4\un{km}$, tidak bergantung pada tebal kawat.`,
    numeric: { value: 1.95, unit: 'mm' },
    check: [
      { value: DL09 * 1e3, expect: 1.95, label: 'ΔL rumus (mm)' },
      { value: DL09_SUM * 1e3, expect: 1.95, label: 'ΔL jumlah irisan (mm)' },
      {
        value: ((((RHO09 * 1 * L09 * g) / 2) * L09) / (1 * BAJA.E)) * 1e3,
        expect: 1.95,
        label: 'ΔL dengan W/2, A = 1',
      },
      { value: BAJA.patah / (RHO09 * g), expect: 6410, label: 'L maks' },
    ],
    quick: r`Dimensi: $\dfrac{(\un{kg/m^3})(\un{m/s^2})(\un{m^2})}{\un{kg/(m\,s^2)}} = \un{m}$ ✓. Kasus batas: $L \to 0$ memberi $\Delta L \to 0$; $\Delta L \propto L^2$ karena kawat lebih panjang sekaligus lebih berat.`,
    mistakes: r`Memakai $\Delta L = \dfrac{WL}{AE}$ seolah seluruh berat bekerja di ujung bawah, sehingga hasilnya dua kali terlalu besar ($3{,}9\un{mm}$). Kesalahan lain: menganggap kawat tebal dapat lebih panjang sebelum putus, padahal $A$ saling menghapus.`,
  },
  {
    id: 'elastisitas-tegangan-10',
    sub: 'tegangan',
    lv: 3,
    form: 'UR',
    type: 'Dua kawat berbeda disambung seri',
    q: r`Kawat baja ($L_1 = 1{,}5\un{m}$, $A_1 = 2\un{mm^2}$) disambung dengan kawat aluminium ($L_2 = 1{,}4\un{m}$, $A_2 = 5\un{mm^2}$) lalu digantung vertikal dengan beban $40\un{kg}$ di ujung bawah (gambar). Massa kawat diabaikan. Modulus Young (nilai pendekatan): baja $2\times10^{11}\Pa$, aluminium $7\times10^{10}\Pa$. Tentukan (a) pertambahan panjang tiap kawat, (b) pertambahan panjang total, dan (c) periksa apakah kedua kawat masih elastis (batas elastis baja $2{,}5\times10^{8}\Pa$, aluminium $9{,}5\times10^{7}\Pa$, pendekatan). ($g = 10\mss$)`,
    scene: {
      aria: 'Kawat baja 1,5 m di atas disambung kawat aluminium 1,4 m yang lebih tebal, menahan beban 40 kg',
      r: [-2.6, 2.8, -0.3, 4.4],
      items: [
        { t: 'ceiling', y: 4, x0: -1, x1: 1 },
        wireLine([0, 4], [0, 2.2], 'var(--onv)', 1.6),
        wireLine([0, 2.2], [0, 1], 'var(--ol)', 4.5),
        { t: 'point', p: [0, 2.2] },
        { t: 'block', c: [0, 0.6], w: 0.9, h: 0.8, label: r`40\un{kg}` },
        { t: 'label', p: [0.7, 3.1], tex: r`\text{baja}`, size: 13, color: 'var(--onv)' },
        { t: 'label', p: [0.95, 1.6], tex: r`\text{aluminium}`, size: 13, color: 'var(--onv)' },
        { t: 'dim', a: [0, 4], b: [0, 2.2], off: -34, label: r`1{,}5\un{m}` },
        { t: 'dim', a: [0, 2.2], b: [0, 1], off: -34, label: r`1{,}4\un{m}` },
        { t: 'force', at: [0, 1], vec: [0, 0.8], kind: 'T', label: 'T' },
        { t: 'force', at: [0, 0.6], vec: [0, -0.8], kind: 'w', label: 'w' },
      ],
    },
    hideFbd: true,
    known: [
      [r`Baja`, r`$L_1 = 1{,}5\un{m}$, $A_1 = 2\times10^{-6}\un{m^2}$, $E_1 = 2\times10^{11}\Pa$`],
      [r`Aluminium`, r`$L_2 = 1{,}4\un{m}$, $A_2 = 5\times10^{-6}\un{m^2}$, $E_2 = 7\times10^{10}\Pa$`],
      [r`Beban`, r`$m = 40\un{kg}$, $g = 10\mss$`],
    ],
    asked: [r`(a) $\Delta L_1$, $\Delta L_2$`, r`(b) $\Delta L_\text{total}$`, r`(c) Cek batas elastis`],
    steps: [
      r`Kawat ringan dan beban diam, jadi <b>setiap</b> penampang kedua kawat menahan gaya yang sama: $F = mg = 400\un{N}$ (susunan seri).`,
      r`(a) $\Delta L_1 = \dfrac{FL_1}{A_1E_1} = \dfrac{(400)(1{,}5)}{(2\times10^{-6})(2\times10^{11})} = \dfrac{600}{4\times10^{5}} = 1{,}5\times10^{-3}\un{m} = 1{,}5\un{mm}$`,
      r`$\Delta L_2 = \dfrac{FL_2}{A_2E_2} = \dfrac{(400)(1{,}4)}{(5\times10^{-6})(7\times10^{10})} = \dfrac{560}{3{,}5\times10^{5}} = 1{,}6\times10^{-3}\un{m} = 1{,}6\un{mm}$`,
      r`(b) $\Delta L_\text{total} = 1{,}5 + 1{,}6 = 3{,}1\un{mm}$`,
      r`(c) $\sigma_1 = \dfrac{400}{2\times10^{-6}} = 2{,}0\times10^{8}\Pa < 2{,}5\times10^{8}\Pa$ ✓ dan $\sigma_2 = \dfrac{400}{5\times10^{-6}} = 8{,}0\times10^{7}\Pa < 9{,}5\times10^{7}\Pa$ ✓. Keduanya masih elastis, jadi rumus Hooke sah dipakai.`,
    ],
    answer: r`(a) $\Delta L_\text{baja} = 1{,}5\un{mm}$, $\Delta L_\text{Al} = 1{,}6\un{mm}$; (b) $\Delta L_\text{total} = 3{,}1\un{mm}$; (c) keduanya masih elastis.`,
    numeric: { value: 3.1, unit: 'mm' },
    check: [
      { value: ((400 * 1.5) / (2e-6 * BAJA.E)) * 1e3, expect: 1.5, label: 'ΔL baja' },
      { value: ((400 * 1.4) / (5e-6 * ALU.E)) * 1e3, expect: 1.6, label: 'ΔL Al' },
      {
        value: (400 / (1 / ((2e-6 * BAJA.E) / 1.5) + 1 / ((5e-6 * ALU.E) / 1.4)) ** -1) * 1e3,
        expect: 3.1,
        label: 'ΔL via k seri',
      },
      { value: 400 / 2e-6, expect: 2e8, label: 'σ baja' },
      { value: 400 / 5e-6, expect: 8e7, label: 'σ Al' },
    ],
    quick: r`Lewat konstanta pegas: $k_1 = \dfrac{A_1E_1}{L_1} \approx 2{,}67\times10^{5}\Npm$, $k_2 = \dfrac{A_2E_2}{L_2} = 2{,}5\times10^{5}\Npm$; seri: $k = \dfrac{k_1k_2}{k_1 + k_2} \approx 1{,}29\times10^{5}\Npm$, sehingga $\Delta L = 400/k \approx 3{,}1\un{mm}$ ✓.`,
    mistakes: r`Membagi beban di antara dua kawat (masing-masing $200\un{N}$) seperti susunan paralel. Pada sambungan seri, gaya pada kedua kawat sama; yang dijumlahkan adalah pertambahan panjangnya.`,
  },
  {
    id: 'elastisitas-tegangan-11',
    sub: 'tegangan',
    lv: 4,
    form: 'UR',
    type: 'Batang digantung dua kawat berbeda: posisi beban agar mendatar',
    src: 'OSN-K',
    q: r`Batang ringan sepanjang $1{,}5\un{m}$ digantung mendatar oleh dua kawat vertikal yang panjang awalnya sama, $2\un{m}$: kawat baja ($A = 1\un{mm^2}$) di ujung kiri dan kawat kuningan ($A = 4\un{mm^2}$) di ujung kanan. Beban $600\un{N}$ akan digantung pada batang. (a) Pada jarak berapa dari ujung kawat baja beban harus digantung agar batang tetap mendatar? (b) Berapa pertambahan panjang kedua kawat? (c) Bila beban digantung tepat di tengah batang, ujung mana yang lebih rendah, dan berapa selisihnya? Modulus Young (pendekatan): baja $2\times10^{11}\Pa$, kuningan $1\times10^{11}\Pa$.`,
    scene: {
      aria: 'Batang mendatar digantung kawat baja tipis di kiri dan kawat kuningan tebal di kanan; beban digantung pada jarak x dari ujung kiri',
      r: [-1.3, 2.9, -0.15, 3.4],
      items: [
        { t: 'ceiling', y: 3, x0: -0.5, x1: 2 },
        wireLine([0, 3], [0, 2], 'var(--onv)', 1.6),
        wireLine([1.5, 3], [1.5, 2], 'var(--ol)', 4.5),
        { t: 'rod', a: [0, 2], b: [1.5, 2], w: 8 },
        {
          t: 'rope',
          pts: [
            [0.9, 2],
            [0.9, 1.4],
          ],
        },
        { t: 'block', c: [0.9, 1.15], w: 0.5, h: 0.5, label: 'w' },
        { t: 'label', p: [-0.5, 2.5], tex: r`\text{baja}`, size: 13, color: 'var(--onv)' },
        { t: 'label', p: [2.1, 2.5], tex: r`\text{kuningan}`, size: 13, color: 'var(--onv)' },
        { t: 'dim', a: [0, 2], b: [0.9, 2], off: 24, label: 'x' },
        { t: 'dim', a: [0, 0.3], b: [1.5, 0.3], off: -14, label: r`1{,}5\un{m}` },
        { t: 'force', at: [0, 2], vec: [0, 0.4], kind: 'T', label: r`T_A` },
        { t: 'force', at: [1.5, 2], vec: [0, 0.8], kind: 'T', label: r`T_B` },
        { t: 'force', at: [0.9, 1.15], vec: [0, -0.55], kind: 'w', label: 'w' },
      ],
    },
    hideFbd: true,
    known: [
      [r`Kawat baja (A)`, r`$L_0 = 2\un{m}$, $A_A = 1\times10^{-6}\un{m^2}$, $E_A = 2\times10^{11}\Pa$`],
      [r`Kawat kuningan (B)`, r`$L_0 = 2\un{m}$, $A_B = 4\times10^{-6}\un{m^2}$, $E_B = 1\times10^{11}\Pa$`],
      [r`Batang`, r`ringan, panjang $1{,}5\un{m}$; beban $w = 600\un{N}$`],
    ],
    asked: [
      r`(a) Jarak $x$ beban dari ujung baja`,
      r`(b) $\Delta L_A$ dan $\Delta L_B$`,
      r`(c) Ujung yang lebih rendah bila beban di tengah`,
    ],
    steps: [
      r`<b>Syarat mendatar.</b> Kedua kawat semula sama panjang dan tergantung dari langit-langit yang sama, jadi batang tetap mendatar hanya bila keduanya bertambah panjang <b>sama besar</b>: $\Delta L_A = \Delta L_B$.`,
      r`$\dfrac{T_AL_0}{A_AE_A} = \dfrac{T_BL_0}{A_BE_B} \Rightarrow \dfrac{T_A}{T_B} = \dfrac{A_AE_A}{A_BE_B} = \dfrac{(1)(2)}{(4)(1)} = \dfrac12$. Kawat kuningan lebih "kaku" ($k = EA/L_0$ dua kali kawat baja), jadi menanggung gaya dua kali lebih besar.`,
      r`<b>Keseimbangan gaya:</b> $T_A + T_B = 600$ dengan $T_B = 2T_A$, sehingga $T_A = 200\un{N}$ dan $T_B = 400\un{N}$.`,
      r`<b>Keseimbangan torsi</b> terhadap ujung baja: $T_B(1{,}5) - w\,x = 0 \Rightarrow x = \dfrac{(400)(1{,}5)}{600} = 1{,}0\un{m}$.`,
      r`(b) $\Delta L_A = \dfrac{(200)(2)}{(1\times10^{-6})(2\times10^{11})} = 2\times10^{-3}\un{m}$ dan $\Delta L_B = \dfrac{(400)(2)}{(4\times10^{-6})(1\times10^{11})} = 2\times10^{-3}\un{m}$, sama-sama $2\un{mm}$ ✓.`,
      r`(c) Beban di tengah: $T_A = T_B = 300\un{N}$. $\Delta L_A = \dfrac{(300)(2)}{2\times10^{5}} = 3\un{mm}$ dan $\Delta L_B = \dfrac{(300)(2)}{4\times10^{5}} = 1{,}5\un{mm}$. Ujung baja turun lebih jauh, lebih rendah $1{,}5\un{mm}$.`,
    ],
    answer: r`(a) $x = 1{,}0\un{m}$ dari ujung kawat baja (lebih dekat ke kawat kuningan yang lebih kaku); (b) keduanya $2\un{mm}$; (c) ujung baja lebih rendah $1{,}5\un{mm}$.`,
    numeric: { value: 1, unit: 'm' },
    check: [
      { value: (1e-6 * BAJA.E) / (4e-6 * KUNINGAN.E), expect: 0.5, label: 'TA/TB' },
      { value: 600 / (1 + (4e-6 * KUNINGAN.E) / (1e-6 * BAJA.E)), expect: 200, label: 'TA' },
      {
        value: (1.5 * (4e-6 * KUNINGAN.E)) / (1e-6 * BAJA.E + 4e-6 * KUNINGAN.E),
        expect: 1,
        label: 'x (rumus umum k_B L/(k_A + k_B))',
      },
      { value: ((200 * 2) / (1e-6 * BAJA.E)) * 1e3, expect: 2, label: 'ΔL_A' },
      { value: ((400 * 2) / (4e-6 * KUNINGAN.E)) * 1e3, expect: 2, label: 'ΔL_B' },
      {
        value: ((300 * 2) / (1e-6 * BAJA.E) - (300 * 2) / (4e-6 * KUNINGAN.E)) * 1e3,
        expect: 1.5,
        label: 'selisih (c)',
      },
    ],
    quick: r`Tegangan bahan: $\sigma_A = 200\un{N}/1\un{mm^2} = 200\un{MPa}$ (di bawah batas elastis baja, $\approx 250\un{MPa}$) dan $\sigma_B = 400/4 = 100\un{MPa}$ (kuningan $\approx 200\un{MPa}$), jadi Hooke berlaku ✓. Rumus umum: $x = L\,\dfrac{k_B}{k_A + k_B}$; bila kedua kawat identik, $x = L/2$ ✓.`,
    mistakes: r`(1) Menggantung beban di tengah karena "kedua kawat sama panjang". (2) Hanya membandingkan modulus Young dan lupa luas penampang, sehingga mendapat $x = 0{,}5\un{m}$ (justru di dekat kawat baja). Yang menentukan adalah kekakuan $k = EA/L_0$.`,
    tips: r`Pikirkan kedua kawat sebagai dua pegas paralel dengan $k_A = 1\times10^{5}\Npm$ dan $k_B = 2\times10^{5}\Npm$. Batang mendatar berarti simpangan sama, sehingga gaya dibagi sebanding $k$, dan beban harus berada di "titik berat kekakuan".`,
  },
  {
    id: 'elastisitas-tegangan-12',
    sub: 'tegangan',
    lv: 2,
    form: 'SC',
    type: 'Senar piano ditegangkan',
    q: r`Senar piano dibuat dari kawat baja khusus (kawat musik). Bagian senar yang bergetar panjangnya $1{,}0\un{m}$ dan diameternya $1{,}0\un{mm}$. Penyetem piano memutar pasak sampai gaya tegang senar mencapai $700\un{N}$. Kawat musik memiliki modulus Young $2\times10^{11}\Pa$ dan tegangan patah sekitar $2{,}0\times10^{9}\Pa$ (nilai pendekatan; kawat musik jauh lebih kuat daripada baja biasa). (a) Berapa tegangan pada senar? (b) Berapa senar harus ditarik memanjang dari keadaan kendur? (c) Berapa kali lipat tegangan patah terhadap tegangan kerja senar (faktor keamanan)? ($\pi = 3{,}14$)`,
    known: [
      [r`$L_0$`, r`$1{,}0\un{m}$`],
      [r`$d$`, r`$1{,}0\un{mm}$, $r = 5\times10^{-4}\un{m}$`],
      [r`$F$`, r`$700\un{N}$`],
      [r`$E$, $\sigma_\text{patah}$`, r`$2\times10^{11}\Pa$, $2{,}0\times10^{9}\Pa$ (pendekatan)`],
    ],
    asked: [r`(a) $\sigma$`, r`(b) $\Delta L$`, r`(c) Faktor keamanan`],
    steps: [
      r`$A = \pi r^2 = 3{,}14\times(5\times10^{-4})^2 = 7{,}85\times10^{-7}\un{m^2}$`,
      r`(a) $\sigma = \dfrac{F}{A} = \dfrac{700}{7{,}85\times10^{-7}} \approx 8{,}9\times10^{8}\Pa$`,
      r`(b) $\Delta L = \dfrac{\sigma L_0}{E} = \dfrac{(8{,}9\times10^{8})(1{,}0)}{2\times10^{11}} \approx 4{,}5\times10^{-3}\un{m} = 4{,}5\un{mm}$`,
      r`(c) $\dfrac{\sigma_\text{patah}}{\sigma} = \dfrac{2{,}0\times10^{9}}{8{,}9\times10^{8}} \approx 2{,}2$`,
    ],
    answer: r`(a) $\sigma \approx 8{,}9\times10^{8}\Pa$; (b) $\Delta L \approx 4{,}5\un{mm}$; (c) tegangan patah sekitar $2{,}2$ kali tegangan kerja.`,
    numeric: { value: 8.91e8, unit: 'Pa' },
    check: [
      { value: luas(1e-3), expect: 7.85e-7, label: 'A' },
      { value: 700 / luas(1e-3), expect: 8.91e8, label: 'σ' },
      { value: ((700 * 1) / (luas(1e-3) * 2e11)) * 1e3, expect: 4.46, label: 'ΔL (mm)' },
      { value: 2e9 / (700 / luas(1e-3)), expect: 2.24, label: 'faktor keamanan' },
    ],
    quick: r`Gaya $700\un{N}$ setara berat benda $70\un{kg}$ yang ditahan oleh kawat setebal $1\un{mm}$, sehingga tegangannya sangat besar. Itu sebabnya senar memakai kawat khusus, dan rangka piano dibuat dari besi cor yang kokoh. Tegangan ini melebihi tegangan patah baja biasa ($\approx 5\times10^{8}\Pa$), jadi baja biasa akan putus.`,
    mistakes: r`Memakai tegangan patah baja biasa dari tabel, lalu menyimpulkan senar pasti putus. Soal kontekstual bisa memakai bahan khusus; selalu pakai data yang diberikan soal.`,
    tips: r`Memutar pasak sedikit saja mengubah $\Delta L$ beberapa persepuluh milimeter, sehingga gaya tegang (dan nada) berubah cukup besar. Karena itu penyeteman dilakukan dengan putaran yang sangat halus.`,
  },
  {
    id: 'elastisitas-tegangan-13',
    sub: 'tegangan',
    lv: 1,
    form: 'BS',
    type: 'Pernyataan tentang tegangan, regangan, dan modulus Young',
    q: r`Tentukan benar atau salah setiap pernyataan berikut. Anggap kawat selalu masih dalam batas elastis.`,
    opts: [
      r`Modulus Young sebuah kawat bergantung pada panjang dan diameter kawat.`,
      r`Dua kawat dari bahan sama tetapi diameter berbeda, bila ditarik gaya sama, mengalami tegangan yang berbeda.`,
      r`Regangan tidak memiliki satuan.`,
      r`Bila panjang awal kawat dijadikan dua kali (gaya, bahan, dan diameter tetap), pertambahan panjangnya menjadi dua kali.`,
      r`Bila diameter kawat dijadikan dua kali (gaya, bahan, dan panjang tetap), pertambahan panjangnya menjadi setengahnya.`,
      r`Satuan modulus Young sama dengan satuan tegangan.`,
    ],
    ans: [0, 1, 1, 1, 0, 1],
    known: [
      [
        r`Rumus`,
        r`$\sigma = \dfrac{F}{A}$, $\varepsilon = \dfrac{\Delta L}{L_0}$, $\Delta L = \dfrac{FL_0}{AE}$, $A = \tfrac14\pi d^2$`,
      ],
    ],
    asked: [r`Benar/salah tiap pernyataan`],
    steps: [
      r`(1) <b>Salah.</b> $E$ adalah sifat bahan. Kawat tebal atau panjang dari bahan yang sama punya $E$ yang sama.`,
      r`(2) <b>Benar.</b> $\sigma = F/A$; diameter berbeda berarti $A$ berbeda.`,
      r`(3) <b>Benar.</b> $\varepsilon = \Delta L/L_0$ adalah perbandingan dua panjang.`,
      r`(4) <b>Benar.</b> $\Delta L \propto L_0$. Setiap meter kawat memanjang sama banyak, jadi dua kali panjang berarti dua kali pertambahan.`,
      r`(5) <b>Salah.</b> $A \propto d^2$ menjadi empat kali, sehingga $\Delta L$ menjadi <b>seperempat</b>.`,
      r`(6) <b>Benar.</b> $E = \sigma/\varepsilon$ dan $\varepsilon$ tak bersatuan, jadi $E$ bersatuan $\un{Pa}$ seperti tegangan.`,
    ],
    answer: r`S, B, B, B, S, B`,
    mistakes: r`Pernyataan (1) adalah miskonsepsi paling umum: kawat tebal memang lebih sulit memanjang, tetapi karena luasnya besar, bukan karena modulusnya berubah.`,
  },
  {
    id: 'elastisitas-tegangan-14',
    sub: 'tegangan',
    lv: 3,
    form: 'DP',
    type: 'Data percobaan beban–pertambahan panjang → modulus Young',
    q: r`Dalam percobaan Searle, kawat sepanjang $L_0 = 2{,}0\un{m}$ berdiameter $0{,}50\un{mm}$ diberi beban bertahap, dan pertambahan panjangnya diukur dengan mikrometer:
<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>$m$ (kg)</th>${M14.map((m) => `<td>$${fmtc(m, 1)}$</td>`).join('')}</tr></thead><tbody><tr><th>$\Delta L$ (mm)</th>${DL14.map((x) => `<td>$${fmtc(x)}$</td>`).join('')}</tr></tbody></table></div>
(a) Buat grafik gaya $F$ terhadap $\Delta L$ dan tentukan kemiringannya. (b) Hitung modulus Young kawat. (c) Dengan tabel sifat bahan (nilai pendekatan), kawat itu kemungkinan terbuat dari apa? ($g = 10\mss$)`,
    plot: {
      aria: 'Grafik gaya F terhadap pertambahan panjang ΔL: lima titik data hampir segaris melalui titik asal, dengan garis regresi',
      x: { label: r`\Delta L`, unit: 'mm', min: 0, max: 1.4 },
      y: { label: 'F', unit: 'N', min: 0, max: 28 },
      series: [
        { kind: 'scatter', pts: D14, label: 'data' },
        { kind: 'regression', pts: D14, through0: true, label: 'garis terbaik' },
      ],
    },
    known: [
      [r`$L_0$`, r`$2{,}0\un{m}$`],
      [r`$d$`, r`$0{,}50\un{mm}$, $A = \tfrac14\pi d^2 = 1{,}96\times10^{-7}\un{m^2}$`],
      [r`$F$`, r`$mg$: $5$, $10$, $15$, $20$, $25\un{N}$`],
    ],
    asked: [r`(a) Kemiringan grafik $F$–$\Delta L$`, r`(b) $E$`, r`(c) Jenis bahan`],
    steps: [
      r`Ubah massa menjadi gaya: $F = mg$ memberi $5$, $10$, $15$, $20$, $25\un{N}$. Titik-titik $(\Delta L, F)$ hampir segaris dan melalui titik asal, jadi $F \propto \Delta L$ (hukum Hooke).`,
      r`(a) Kemiringan garis terbaik (regresi melalui titik asal): $\dfrac{F}{\Delta L} \approx ${fmtc(K14, 1)}\un{N/mm} = ${fmtc(K14 / 10)}\times10^{4}\Npm$. Cara manual dengan dua titik jauh: $\dfrac{25 - 5}{1{,}28 - 0{,}26} \approx 19{,}6\un{N/mm}$.`,
      r`(b) Dari $F = \dfrac{EA}{L_0}\Delta L$: kemiringan $= \dfrac{EA}{L_0}$, sehingga $E = \text{kemiringan}\times\dfrac{L_0}{A} = (1{,}96\times10^{4})\dfrac{2{,}0}{1{,}96\times10^{-7}} \approx 2{,}0\times10^{11}\Pa$.`,
      r`(c) $E \approx 200\GPa$ cocok dengan nilai pendekatan <b>baja</b> pada tabel.`,
    ],
    answer: r`(a) kemiringan $\approx 19{,}6\un{N/mm} = 1{,}96\times10^{4}\Npm$; (b) $E \approx 2{,}0\times10^{11}\Pa$; (c) kemungkinan baja.`,
    numeric: { value: 2e11, unit: 'Pa', tol: 0.03 },
    check: [
      { value: K14, expect: 19.6, label: 'kemiringan (N/mm)' },
      { value: A14, expect: 1.96e-7, label: 'A' },
      { value: E14, expect: 2e11, label: 'E regresi' },
      { value: ((25 - 5) / ((1.28 - 0.26) * 1e-3)) * (2 / A14), expect: 2e11, label: 'E dua titik' },
      { value: 25 / A14 / BAJA.luluh!, expect: 0.51, label: 'σ maks / batas elastis' },
    ],
    quick: r`Tegangan terbesar dalam percobaan $25/(1{,}96\times10^{-7}) \approx 1{,}3\times10^{8}\Pa$, sekitar separuh batas elastis baja, jadi data memang masih di daerah Hooke ✓. Satuan $\un{N/m}\cdot\un{m}/\un{m^2} = \un{Pa}$ ✓.`,
    mistakes: r`Memakai satu titik data saja (misalnya titik pertama yang galat relatifnya terbesar), atau lupa mengubah $\Delta L$ dari mm ke m sehingga $E$ meleset $10^{3}$ kali.`,
    tips: r`Kemiringan grafik memakai seluruh data sekaligus, sehingga galat acak tiap pengukuran saling menutupi. Itulah alasan data percobaan dianalisis dengan grafik, bukan dengan satu pasang angka.`,
  },
  {
    id: 'elastisitas-tegangan-15',
    sub: 'tegangan',
    lv: 2,
    form: 'RK',
    type: 'Urutkan pertambahan panjang beberapa kawat',
    q: r`Lima kawat berikut masing-masing ditarik gaya yang sama, $50\un{N}$. Urutkan pertambahan panjangnya dari yang <b>terbesar</b>. Modulus Young (nilai pendekatan): baja $200\GPa$, aluminium $70\GPa$, tembaga $110\GPa$, kuningan $100\GPa$.`,
    opts: W15.map(
      (w) =>
        r`Kawat ${w.n}: ${w.b.nama.toLowerCase()}, $L_0 = ${w.L}\un{m}$, $d = ${String(w.d).replace('.', '{,}')}\un{mm}$`,
    ),
    ans: [1, 4, 0, 3, 2],
    known: [
      [r`Gaya`, r`sama untuk semua kawat, $F = 50\un{N}$`],
      [r`Rumus`, r`$\Delta L = \dfrac{4FL_0}{\pi d^2E} \propto \dfrac{L_0}{d^2E}$`],
    ],
    asked: [r`Urutan $\Delta L$ dari terbesar`],
    steps: [
      r`Karena $F$ sama, cukup bandingkan $\dfrac{L_0}{d^2E}$ (dengan $d$ dalam mm dan $E$ dalam GPa).`,
      ...W15.map(
        (w, i) =>
          r`Kawat ${w.n}: $\dfrac{${w.L}}{(${String(w.d).replace('.', '{,}')})^2(${w.b.E / 1e9})} \approx ${fmtp(w.L / (w.d * w.d * (w.b.E / 1e9)))}$, sehingga $\Delta L \approx ${fmtc(DLmm15[i])}\un{mm}$.`,
      ),
    ],
    answer: r`Q &gt; T &gt; P &gt; S &gt; R (sekitar $0{,}91$; $0{,}85$; $0{,}64$; $0{,}32$; $0{,}29\un{mm}$).`,
    check: [
      { value: DLmm15[1], expect: 0.909, label: 'Q' },
      { value: DLmm15[4], expect: 0.849, label: 'T' },
      { value: DLmm15[0], expect: 0.637, label: 'P' },
      { value: DLmm15[3], expect: 0.318, label: 'S' },
      { value: DLmm15[2], expect: 0.289, label: 'R' },
    ],
    quick: r`Kawat S dua kali lebih panjang dari P tetapi diameternya dua kali, sehingga $\Delta L_S = \tfrac{2}{4}\Delta L_P = \tfrac12\Delta L_P$ ✓. Semua tegangan di bawah $64\un{MPa}$, masih elastis untuk keempat logam (pendekatan).`,
    mistakes: r`Mengurutkan hanya dari modulus Young ("aluminium paling lunak, tembaga paling kaku") atau hanya dari panjang. Ketiga faktor $L_0$, $d^2$, dan $E$ harus digabung.`,
  },
];
