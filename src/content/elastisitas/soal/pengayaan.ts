/** C8. Pengayaan: geser, bulk, Poisson, termal, tulang — 6 bentuk soal (docs/outline-bank-soal.md). */
import type { SceneItem } from '../../../core/scene';
import type { Example } from '../../types';
import { B_AIR, bahan } from '../bahan';

const r = String.raw;
const PI = Math.PI;
const g = 10;
const baja = bahan('baja');
const tulang = bahan('tulang');

// elastisitas-pengayaan-01: bantalan karet jembatan
const A01 = 0.2 * 0.2;
const H01 = 0.04;
const F01 = 2000;
const DX01 = 0.002;
const G01 = F01 / A01 / (DX01 / H01);

// elastisitas-pengayaan-02: air pada kedalaman 1000 m
const DP02 = 1000 * g * 1000;
const FR02 = -DP02 / B_AIR;

// elastisitas-pengayaan-03: kawat baja, rasio Poisson
const D03 = 2.0e-3;
const L03 = 2.0;
const F03 = 50 * g;
const NU03 = 0.3;
const A03 = (PI * D03 ** 2) / 4;
const S03 = F03 / A03;
const E03 = S03 / baja.E;
const DD03 = -NU03 * E03 * D03;

// elastisitas-pengayaan-04: rel kereta
const DT04 = 55 - 30;
const S04 = baja.E * baja.alpha! * DT04;
const AR04 = 7.0e-3;
const L04 = 25;

// elastisitas-pengayaan-06: tulang paha (tekan, nilai pendekatan)
const E_TEKAN = 9e9;
const PATAH_TEKAN = 170e6;
const A06 = 6.0e-4;
const W06 = 60 * g;
const L06 = 0.45;
const S06 = W06 / A06;

export const SOAL: Example[] = [
  {
    id: 'elastisitas-pengayaan-01',
    sub: 'pengayaan',
    lv: 3,
    form: 'IS',
    type: 'Modulus geser bantalan karet',
    q: r`Bantalan karet penopang gelagar jembatan berbentuk balok dengan permukaan atas $20\un{cm} \times 20\un{cm}$ dan tebal $4{,}0\un{cm}$. Alasnya melekat pada pilar. Saat gelagar memuai, permukaan atas bantalan terdorong gaya mendatar $2000\un{N}$ dan bergeser $2{,}0\un{mm}$ terhadap alasnya (gambar, pergeseran dilebih-lebihkan). Tentukan tegangan geser, regangan geser, dan modulus geser karet.`,
    scene: {
      aria: 'Balok karet yang alasnya melekat di lantai; permukaan atas digeser ke kanan sejauh delta x oleh gaya F sejajar permukaan, tebal balok h',
      r: [-0.9, 3.4, -0.35, 1.6],
      items: [
        { t: 'floor', y: 0, x0: -0.6, x1: 3 },
        { t: 'line', a: [0, 0], b: [0, 1], dash: true },
        { t: 'line', a: [0, 1], b: [2, 1], dash: true },
        { t: 'line', a: [2, 0], b: [2, 1], dash: true },
        {
          t: 'shape',
          pts: [
            [0, 0],
            [2, 0],
            [2.3, 1],
            [0.3, 1],
          ],
        },
        { t: 'force', at: [2.3, 1], vec: [0.8, 0], kind: 'F', label: 'F' },
        { t: 'dim', a: [0, 1], b: [0.3, 1], off: 22, label: r`\Delta x` },
        { t: 'dim', a: [0, 0], b: [0, 1], off: 24, label: 'h' },
      ],
    },
    hideFbd: false,
    known: [
      [r`Luas permukaan $A$`, r`$0{,}20 \times 0{,}20 = 0{,}04\un{m^2}$`],
      [r`Tebal $h$`, r`$4{,}0\un{cm} = 0{,}04\un{m}$`],
      [r`Gaya geser $F$`, r`$2000\un{N}$ (sejajar permukaan)`],
      [r`Pergeseran $\Delta x$`, r`$2{,}0\un{mm} = 0{,}002\un{m}$`],
    ],
    asked: [r`Tegangan geser $F/A$`, r`Regangan geser $\Delta x/h$`, r`Modulus geser $G$`],
    steps: [
      r`Tegangan geser: $\dfrac{F}{A} = \dfrac{2000}{0{,}04} = 5{,}0\times10^{4}\Pa$. Perhatikan $A$ adalah luas permukaan yang <b>sejajar</b> gaya (permukaan atas), bukan luas sisi samping.`,
      r`Regangan geser: $\dfrac{\Delta x}{h} = \dfrac{0{,}002}{0{,}04} = 0{,}05$`,
      r`$G = \dfrac{F/A}{\Delta x/h} = \dfrac{5{,}0\times10^{4}}{0{,}05} = 1{,}0\times10^{6}\Pa$`,
    ],
    answer: r`Tegangan geser $5{,}0\times10^4\Pa$, regangan geser $0{,}05$, dan $G = 1{,}0\times10^6\Pa$ ($1\un{MPa}$).`,
    numeric: { value: 1.0e6, unit: 'Pa' },
    check: [
      { value: F01 / A01, expect: 5.0e4, label: 'tegangan geser' },
      { value: DX01 / H01, expect: 0.05, label: 'regangan geser' },
      { value: G01, expect: 1.0e6, label: 'G' },
    ],
    quick: r`Modulus geser karet memang sangat kecil (orde $10^6\Pa$), puluhan ribu kali lebih kecil daripada baja ($G \approx 8\times10^{10}\Pa$, nilai pendekatan). Karena itulah karet dipakai: ia mudah bergeser mengikuti pemuaian gelagar ✓.`,
    mistakes: r`Memakai luas sisi samping ($20\un{cm} \times 4\un{cm}$) sebagai $A$, atau membagi $\Delta x$ dengan panjang sisi atas ($20\un{cm}$) alih-alih tebal $h$.`,
  },
  {
    id: 'elastisitas-pengayaan-02',
    sub: 'pengayaan',
    lv: 3,
    form: 'IS',
    type: 'Modulus bulk: air di laut dalam',
    q: r`Sebuah botol baja yang sangat kaku berisi tepat $1{,}0\un{L}$ air diturunkan sampai kedalaman $1000\un{m}$ di laut; botol diberi celah sehingga tekanan air laut ikut menekan air di dalamnya. Modulus bulk air $B = 2{,}0\times10^9\Pa$ dan massa jenis air laut dianggap $1000\un{kg/m^3}$ (nilai pendekatan). Tentukan perubahan volume relatif air dan volume air pada kedalaman tersebut. ($g = 10\mss$)`,
    known: [
      [r`Kedalaman $h$`, r`$1000\un{m}$`],
      [r`Volume awal $V$`, r`$1{,}0\un{L} = 1000\un{mL}$`],
      [r`Modulus bulk $B$`, r`$2{,}0\times10^9\Pa$ (pendekatan)`],
      [r`$\rho$, $g$`, r`$1000\un{kg/m^3}$, $10\mss$`],
    ],
    asked: [r`$\Delta V/V$`, r`Volume akhir $V'$`],
    steps: [
      r`Tambahan tekanan (dibandingkan di permukaan): $\Delta p = \rho g h = (1000)(10)(1000) = 1{,}0\times10^7\Pa$.`,
      r`Dari $B = -\dfrac{\Delta p}{\Delta V/V}$: $\dfrac{\Delta V}{V} = -\dfrac{\Delta p}{B} = -\dfrac{1{,}0\times10^7}{2{,}0\times10^9} = -5{,}0\times10^{-3}$ (berkurang $0{,}5\%$).`,
      r`$\Delta V = (-5{,}0\times10^{-3})(1000\un{mL}) = -5{,}0\un{mL}$, sehingga $V' = 995\un{mL}$.`,
    ],
    answer: r`$\Delta V/V = -5{,}0\times10^{-3}$ ($-0{,}5\%$); volume air menjadi $995\un{mL}$.`,
    numeric: { value: -5.0e-3 },
    check: [
      { value: DP02, expect: 1.0e7, label: 'Δp' },
      { value: FR02, expect: -5.0e-3, label: 'ΔV/V' },
      { value: 1000 * (1 + FR02), expect: 995, label: "V'" },
    ],
    quick: r`Tanda minus: tekanan naik → volume turun ✓. Pada kedalaman $1\un{km}$ air hanya menyusut setengah persen, itulah sebabnya air sering dianggap "tak termampatkan".`,
    mistakes: r`Lupa tanda minus atau memakai tekanan total termasuk $1\un{atm}$ di permukaan. Yang menyebabkan perubahan volume adalah <b>perubahan</b> tekanan $\Delta p$.`,
    tips: r`Massa air tetap, jadi massa jenisnya naik sekitar $0{,}5\%$. Efek ini penting dalam perhitungan oseanografi dan kapal selam.`,
  },
  {
    id: 'elastisitas-pengayaan-03',
    sub: 'pengayaan',
    lv: 4,
    form: 'UR',
    type: 'Rasio Poisson: perubahan diameter kawat yang ditarik',
    q: r`Kawat baja sepanjang $2{,}0\un{m}$ dengan diameter $2{,}0\un{mm}$ digantung vertikal dan diberi beban $50\un{kg}$. Modulus Young baja $2{,}0\times10^{11}\Pa$ dan rasio Poisson baja $\nu = 0{,}3$ (nilai pendekatan). Tentukan (a) pertambahan panjang kawat, (b) perubahan diameternya, (c) perubahan volume relatif kawat. Apakah volume kawat bertambah atau berkurang? ($g = 10\mss$, massa kawat diabaikan)`,
    known: [
      [r`$L_0$, $d$`, r`$2{,}0\un{m}$; $2{,}0\un{mm} = 2{,}0\times10^{-3}\un{m}$`],
      [r`Gaya $F$`, r`$mg = (50)(10) = 500\un{N}$`],
      [r`$E$ baja`, r`$2{,}0\times10^{11}\Pa$ (pendekatan)`],
      [r`Rasio Poisson $\nu$`, r`$0{,}3$ (pendekatan), $\dfrac{\Delta d}{d} = -\nu\dfrac{\Delta L}{L_0}$`],
    ],
    asked: [r`$\Delta L$`, r`$\Delta d$`, r`$\Delta V/V$`],
    steps: [
      r`Luas penampang (pakai jari-jari $1{,}0\un{mm}$): $A = \tfrac14\pi d^2 = \pi(1{,}0\times10^{-3})^2 = \pi\times10^{-6} \approx 3{,}14\times10^{-6}\un{m^2}$.`,
      r`Tegangan: $\sigma = \dfrac{500}{3{,}14\times10^{-6}} \approx 1{,}59\times10^8\Pa$, masih di bawah batas elastis baja ($\approx 2{,}5\times10^8\Pa$), jadi hukum Hooke berlaku.`,
      r`(a) Regangan $\varepsilon = \dfrac{\sigma}{E} = \dfrac{1{,}59\times10^8}{2{,}0\times10^{11}} \approx 7{,}96\times10^{-4}$, sehingga $\Delta L = \varepsilon L_0 = (7{,}96\times10^{-4})(2{,}0) \approx 1{,}59\times10^{-3}\un{m} = 1{,}59\un{mm}$.`,
      r`(b) Regangan lateral: $\dfrac{\Delta d}{d} = -\nu\varepsilon = -(0{,}3)(7{,}96\times10^{-4}) \approx -2{,}39\times10^{-4}$.`,
      r`$\Delta d = (-2{,}39\times10^{-4})(2{,}0\times10^{-3}\un{m}) \approx -4{,}8\times10^{-7}\un{m} = -0{,}48\un{\mu m}$. Diameter mengecil kurang dari setengah mikrometer.`,
      r`(c) $V = \tfrac14\pi d^2 L$. Untuk perubahan kecil: $\dfrac{\Delta V}{V} \approx 2\dfrac{\Delta d}{d} + \dfrac{\Delta L}{L} = \varepsilon(1 - 2\nu) = (7{,}96\times10^{-4})(0{,}4) \approx 3{,}2\times10^{-4}$.`,
      r`Karena $\nu = 0{,}3 < 0{,}5$, $\Delta V/V$ positif: volume kawat sedikit <b>bertambah</b>. Penyusutan diameter tidak cukup mengimbangi pertambahan panjang.`,
    ],
    answer: r`(a) $\Delta L \approx 1{,}59\un{mm}$; (b) $\Delta d \approx -4{,}8\times10^{-7}\un{m}$ (diameter berkurang $\approx 0{,}48\un{\mu m}$); (c) $\Delta V/V \approx +3{,}2\times10^{-4}$, volume bertambah.`,
    numeric: { value: 1.59e-3, unit: 'm' },
    check: [
      { value: S03, expect: 1.59e8, label: 'σ' },
      { value: E03, expect: 7.96e-4, label: 'ε' },
      { value: E03 * L03, expect: 1.59e-3, label: 'ΔL' },
      { value: DD03, expect: -4.77e-7, label: 'Δd' },
      { value: ((D03 + DD03) ** 2 * (L03 + E03 * L03)) / (D03 ** 2 * L03) - 1, expect: 3.18e-4, label: 'ΔV/V (eksak)' },
    ],
    quick: r`Cek volume secara langsung (tanpa pendekatan): $\dfrac{(d + \Delta d)^2(L + \Delta L)}{d^2 L} - 1 \approx 3{,}18\times10^{-4}$ ✓. Kasus batas $\nu = 0{,}5$ (karet) → $\Delta V \approx 0$: bahan seperti itu tidak berubah volume.`,
    mistakes: r`Memakai $A = \pi d^2$ (diameter dimasukkan sebagai jari-jari) sehingga $\Delta L$ empat kali lebih kecil. Kesalahan lain: menghitung $\Delta d = -\nu\,\Delta L$ (mengalikan $\nu$ dengan pertambahan panjang, bukan dengan regangan).`,
  },
  {
    id: 'elastisitas-pengayaan-04',
    sub: 'pengayaan',
    lv: 3,
    form: 'SC',
    type: 'Tegangan termal rel kereta',
    q: r`Rel baja sepanjang $25\un{m}$ dipasang pada suhu $30^\circ\mathrm{C}$. Pada siang terik suhu rel mencapai $55^\circ\mathrm{C}$. Untuk baja, $E = 2{,}0\times10^{11}\Pa$ dan $\alpha = 1{,}2\times10^{-5}\un{/K}$ (nilai pendekatan); luas penampang rel $7{,}0\times10^{-3}\un{m^2}$. (a) Berapa lebar celah minimum antarrel agar rel bebas memuai? (b) Jika rel dipasang tanpa celah dan kedua ujungnya tertahan, berapa tegangan dan gaya tekan pada rel?`,
    scene: {
      aria: 'Dua batang rel di atas bantalan, dipisahkan celah kecil di antara ujungnya; rel kiri panjang 25 m',
      r: [-0.6, 9, -1, 0.9],
      items: [
        { t: 'floor', y: -0.3, x0: -0.5, x1: 8.9 },
        ...[0.5, 2, 3.5, 5.2, 6.7, 8.2].map((x): SceneItem => ({
          t: 'block',
          c: [x, -0.2],
          w: 0.5,
          h: 0.2,
          tint: false,
        })),
        { t: 'rod', a: [0, 0], b: [4.1, 0], w: 12 },
        { t: 'rod', a: [4.5, 0], b: [8.6, 0], w: 12 },
        { t: 'dim', a: [0, 0], b: [4.1, 0], off: 26, label: r`25\un{m}` },
        { t: 'dim', a: [4.1, 0], b: [4.5, 0], off: 26, label: r`\text{celah}` },
      ],
    },
    known: [
      [r`$L_0$`, r`$25\un{m}$`],
      [r`$\Delta T$`, r`$55 - 30 = 25\un{K}$`],
      [r`$E$, $\alpha$ baja`, r`$2{,}0\times10^{11}\Pa$; $1{,}2\times10^{-5}\un{/K}$ (pendekatan)`],
      [r`Luas penampang $A$`, r`$7{,}0\times10^{-3}\un{m^2}$`],
    ],
    asked: [r`Celah minimum $\Delta L$`, r`Tegangan termal $\sigma$ dan gaya $F$`],
    steps: [
      r`(a) Pemuaian bebas: $\Delta L = \alpha L_0\,\Delta T = (1{,}2\times10^{-5})(25)(25) = 7{,}5\times10^{-3}\un{m} = 7{,}5\un{mm}$.`,
      r`(b) Bila ujungnya tertahan, rel "seharusnya" memanjang $\Delta L$ tetapi dipaksa tetap. Regangan yang tertahan $\varepsilon = \dfrac{\Delta L}{L_0} = \alpha\,\Delta T = 3{,}0\times10^{-4}$.`,
      r`$\sigma = E\varepsilon = E\alpha\,\Delta T = (2{,}0\times10^{11})(3{,}0\times10^{-4}) = 6{,}0\times10^7\Pa$ (tekan).`,
      r`$F = \sigma A = (6{,}0\times10^7)(7{,}0\times10^{-3}) = 4{,}2\times10^5\un{N}$, setara berat benda bermassa $42$ ton!`,
    ],
    answer: r`(a) Celah minimum $7{,}5\un{mm}$; (b) $\sigma = 6{,}0\times10^7\Pa$ dan $F = 4{,}2\times10^5\un{N}$ (tekan).`,
    numeric: { value: 6.0e7, unit: 'Pa' },
    check: [
      { value: baja.alpha! * L04 * DT04, expect: 7.5e-3, label: 'celah' },
      { value: S04, expect: 6.0e7, label: 'σ' },
      { value: S04 * AR04, expect: 4.2e5, label: 'F' },
    ],
    quick: r`Tegangan termal tidak bergantung pada panjang rel (rel $25\un{m}$ atau $1\un{km}$ sama saja). Nilainya di bawah batas elastis baja ($\approx 2{,}5\times10^8\Pa$), tetapi gaya tekan sebesar itu dapat membuat rel melengkung ke samping.`,
    mistakes: r`Memakai suhu akhir ($55^\circ\mathrm{C}$ atau $328\un{K}$) sebagai $\Delta T$. Yang dipakai adalah <b>perubahan</b> suhu, dan $\Delta T$ dalam kelvin sama dengan dalam derajat Celsius.`,
    tips: r`Rel modern dilas menerus dan dipasang pada suhu netral tertentu dengan bantalan beton berat, sehingga tegangannya dikendalikan tanpa celah.`,
  },
  {
    id: 'elastisitas-pengayaan-05',
    sub: 'pengayaan',
    lv: 2,
    form: 'JD',
    type: 'Menjodohkan jenis modulus dengan jenis deformasinya',
    q: r`Gambar menunjukkan tiga jenis deformasi: (1) batang ditarik searah panjangnya, (2) balok yang alasnya tertahan didorong pada permukaan atasnya, (3) kubus ditekan dari segala arah. Jodohkan setiap deformasi (kiri) dengan besaran elastis yang menggambarkannya (kanan). Deformasi (4) tidak digambar.`,
    pairs: [
      [r`Batang memanjang searah gaya tarik`, r`Modulus Young, $E = \dfrac{F/A}{\Delta L/L_0}$`],
      [r`Lapisan atas bergeser sejajar alas`, r`Modulus geser, $G = \dfrac{F/A}{\Delta x/h}$`],
      [r`Volume kubus mengecil karena tekanan dari segala arah`, r`Modulus bulk, $B = -\dfrac{\Delta p}{\Delta V/V}$`],
      [
        r`Kawat yang ditarik menjadi lebih kurus`,
        r`Rasio Poisson, $\nu = -\dfrac{\Delta d/d}{\Delta L/L_0}$ (tanpa satuan)`,
      ],
    ],
    scene: {
      aria: 'Tiga gambar: (1) batang ditarik dua gaya berlawanan di ujungnya, (2) balok miring tergeser oleh gaya sejajar permukaan atas, (3) kubus ditekan gaya dari empat sisi',
      r: [-0.9, 9.2, -1.4, 1.7],
      items: [
        { t: 'rod', a: [0, 0.4], b: [2, 0.4], w: 14 },
        { t: 'force', at: [0, 0.4], vec: [-0.7, 0], kind: 'F' },
        { t: 'force', at: [2, 0.4], vec: [0.7, 0], kind: 'F' },
        { t: 'label', p: [1, -1.3], tex: '(1)' },
        { t: 'floor', y: -0.2, x0: 3.4, x1: 5.6 },
        {
          t: 'shape',
          pts: [
            [3.6, -0.2],
            [5, -0.2],
            [5.3, 1],
            [3.9, 1],
          ],
        },
        { t: 'force', at: [4.6, 1], vec: [0.8, 0], kind: 'F' },
        { t: 'label', p: [4.4, -1.3], tex: '(2)' },
        {
          t: 'shape',
          pts: [
            [7.2, -0.2],
            [8.2, -0.2],
            [8.2, 0.8],
            [7.2, 0.8],
          ],
        },
        { t: 'force', at: [6.5, 0.3], vec: [0.6, 0], kind: 'F' },
        { t: 'force', at: [8.9, 0.3], vec: [-0.6, 0], kind: 'F' },
        { t: 'force', at: [7.7, 1.5], vec: [0, -0.6], kind: 'F' },
        { t: 'force', at: [7.7, -0.82], vec: [0, 0.55], kind: 'F' },
        { t: 'label', p: [7.7, -1.3], tex: '(3)' },
      ],
    },
    hideFbd: false,
    known: [],
    asked: [r`Pasangan deformasi dan besaran elastisnya`],
    steps: [
      r`(1) Gaya tegak lurus penampang, panjang berubah → tegangan tarik dan regangan panjang → <b>modulus Young</b>.`,
      r`(2) Gaya sejajar permukaan, bentuk berubah tanpa perubahan volume → tegangan geser dan regangan geser $\Delta x/h$ → <b>modulus geser</b>.`,
      r`(3) Tekanan sama dari segala arah, bentuk tetap tetapi volume berubah → <b>modulus bulk</b>. Hanya modulus ini yang juga berlaku untuk zat cair dan gas.`,
      r`(4) Penyusutan ke arah samping saat ditarik dibandingkan dengan pertambahan panjang → <b>rasio Poisson</b>. Ini bukan modulus: perbandingan dua regangan sehingga tidak bersatuan.`,
    ],
    answer: r`(1) modulus Young, (2) modulus geser, (3) modulus bulk, (4) rasio Poisson.`,
    tips: r`Ketiga modulus bersatuan pascal ($\un{N/m^2}$) karena semuanya "tegangan dibagi regangan", dan regangan tidak bersatuan.`,
    mistakes: r`Menganggap zat cair memiliki modulus Young atau modulus geser. Zat cair tidak dapat menahan tarikan atau geseran secara tetap, sehingga hanya punya modulus bulk.`,
  },
  {
    id: 'elastisitas-pengayaan-06',
    sub: 'pengayaan',
    lv: 2,
    form: 'SC',
    type: 'Elastisitas tulang: tegangan pada tulang paha',
    q: r`Seorang siswa bermassa $60\un{kg}$ berdiri dengan satu kaki. Anggap seluruh beratnya ditopang tulang paha yang panjangnya $45\un{cm}$ dengan luas penampang bagian kerasnya $6{,}0\un{cm^2}$. Untuk tulang yang ditekan, gunakan $E \approx 9\times10^9\Pa$ dan tegangan patah tekan $\approx 1{,}7\times10^8\Pa$ (nilai pendekatan). Tentukan (a) tegangan pada tulang paha, (b) pemendekan tulang, (c) berapa kali berat badan gaya tekan yang dapat mematahkan tulang itu. ($g = 10\mss$)`,
    known: [
      [r`Gaya $F$`, r`$mg = (60)(10) = 600\un{N}$`],
      [r`Luas penampang $A$`, r`$6{,}0\un{cm^2} = 6{,}0\times10^{-4}\un{m^2}$`],
      [r`Panjang $L_0$`, r`$0{,}45\un{m}$`],
      [r`$E$ (tekan)`, r`$9\times10^9\Pa$ (pendekatan)`],
      [r`$\sigma_\text{patah}$ (tekan)`, r`$1{,}7\times10^8\Pa$ (pendekatan)`],
    ],
    asked: [r`Tegangan $\sigma$`, r`Pemendekan $\Delta L$`, r`$F_\text{patah}/mg$`],
    steps: [
      r`(a) $\sigma = \dfrac{F}{A} = \dfrac{600}{6{,}0\times10^{-4}} = 1{,}0\times10^6\Pa$`,
      r`(b) $\varepsilon = \dfrac{\sigma}{E} = \dfrac{1{,}0\times10^6}{9\times10^9} \approx 1{,}1\times10^{-4}$, sehingga $\Delta L = \varepsilon L_0 = (1{,}1\times10^{-4})(0{,}45) \approx 5{,}0\times10^{-5}\un{m} = 0{,}05\un{mm}$.`,
      r`(c) Gaya yang mematahkan: $F_\text{patah} = \sigma_\text{patah}A = (1{,}7\times10^8)(6{,}0\times10^{-4}) = 1{,}02\times10^5\un{N}$.`,
      r`$\dfrac{F_\text{patah}}{mg} = \dfrac{1{,}02\times10^5}{600} = 170$ kali berat badan.`,
    ],
    answer: r`(a) $\sigma = 1{,}0\times10^6\Pa$; (b) tulang memendek $\approx 5\times10^{-5}\un{m}$ ($0{,}05\un{mm}$); (c) sekitar $170$ kali berat badan.`,
    numeric: { value: 1.0e6, unit: 'Pa' },
    check: [
      { value: S06, expect: 1.0e6, label: 'σ' },
      { value: (S06 / E_TEKAN) * L06, expect: 5.0e-5, label: 'ΔL' },
      { value: (PATAH_TEKAN * A06) / W06, expect: 170, label: 'kelipatan berat' },
      { value: (tulang.patah * A06) / W06, expect: 130, label: 'dengan nilai tarik tabel' },
    ],
    quick: r`Saat mendarat dari lompatan, gaya pada kaki dapat mencapai sekitar 10 kali berat badan, tegangan $\approx 10^7\Pa$: masih jauh di bawah tegangan patah. Tulang punya "faktor keamanan" yang besar terhadap tekanan lurus ✓.`,
    mistakes: r`Lupa mengubah $\un{cm^2}$ ke $\un{m^2}$ ($1\un{cm^2} = 10^{-4}\un{m^2}$, bukan $10^{-2}$), sehingga tegangannya meleset seratus kali lipat.`,
    tips: r`Tabel bahan memuat nilai tulang saat <b>ditarik</b> ($E \approx 15\un{GPa}$, $\sigma_\text{patah} \approx 130\un{MPa}$). Tulang lebih kuat ditekan daripada ditarik, dan jauh lebih lemah terhadap pembengkokan dan puntiran. Karena itu patah tulang biasanya terjadi akibat benturan menyamping, bukan beban lurus. Otot dan tendon justru bekerja dengan tarikan.`,
  },
];
