/** B9. Jenis keseimbangan dan stabilitas — 10 bentuk soal (docs/outline-bank-soal.md). */
import type { Example } from '../../types';
import { add, arcPts, inclineGeom, rotate, type V2 } from '../../../core/scene/geom';

const r = String.raw;
const DEG = Math.PI / 180;

/* jenis-02: kotak b = 1, h = 2 dimiringkan pada tepi kanan alas */
const tilt = (P: V2, deg: number, rel: V2): V2 => add(P, rotate(rel, -deg));
const P02a: V2 = [1.2, 0];
const P02b: V2 = [4.4, 0];
const G02a = tilt(P02a, 15, [-0.5, 1]);
const G02b = tilt(P02b, 40, [-0.5, 1]);

/* jenis-03: lemari 1,2 m × 1,6 m, sudut kritis tan θ = 0,6/0,8 */
const TH03 = Math.atan(0.6 / 0.8) / DEG;
const P03: V2 = [1, 0];
const C03 = tilt(P03, TH03, [-0.6, 0.8]);

/* jenis-04/05: titik berat gabungan diukur dari pusat bidang datar O (ke atas positif) */
const yHemiCone = (R: number, h: number) =>
  ((2 / 3) * R ** 3 * (-3 / 8) * R + (1 / 3) * R ** 2 * h * (h / 4)) / ((2 / 3) * R ** 3 + (1 / 3) * R ** 2 * h);
const yHemiCyl = (R: number, h: number) =>
  ((2 / 3) * R ** 3 * (-3 / 8) * R + R ** 2 * h * (h / 2)) / ((2 / 3) * R ** 3 + R ** 2 * h);
const H04 = 1.4;
const H05 = 0.5;

/* jenis-06: empat balok L = 20 cm, jorokan harmonik */
const L06 = 20;
const OV06 = [1, 2, 3, 4].map((k) => L06 / (2 * k));
const EDGE06 = [OV06[3], OV06[3] + OV06[2], OV06[3] + OV06[2] + OV06[1], OV06[3] + OV06[2] + OV06[1] + OV06[0]];
const CG06 = EDGE06.reduce((s, e) => s + (e - L06 / 2), 0) / 4;
let N06 = 1;
for (let H = 1; H < 4;) H += 1 / ++N06;
/* versi gambar: L = 2 satuan */
const E06 = EDGE06.map((e) => e / 10);

/* jenis-07: Menara Pisa (data pendekatan) dan boneka berpemberat dimiringkan 20° */
const PISA_TILT = 4;
/* titik berat dianggap di tengah tinggi menara, sama dengan pusat gambar balok */
const PISA_G = rotate([0, 2.8], -PISA_TILT);
const O07: V2 = [4.8, 1.4];
const toy = (p: V2): V2 => rotate(p, -20, O07);
const G07 = toy([4.8, 0.55]);

/* jenis-09: data pendekatan kendaraan (lebar jejak roda b, tinggi titik berat h) */
const V09 = [
  { name: 'SUV', b: 1.6, h: 0.75 },
  { name: 'Mobil balap formula', b: 1.6, h: 0.3 },
  { name: 'Truk tangki penuh', b: 1.8, h: 1.6 },
  { name: 'Sedan', b: 1.5, h: 0.55 },
  { name: 'Bus tingkat penuh penumpang', b: 2.0, h: 1.5 },
];
const TH09 = V09.map((v) => Math.atan(v.b / 2 / v.h) / DEG);

/* jenis-10: bus di meja uji miring 28° */
const inc10 = inclineGeom([0, 0], 5.5, 28);
const G10 = inc10.at(3.3, 1.5);
const foot10 = inc10.at(3.3 - 1.5 * Math.tan(28 * DEG), 0);

const fmtDeg = (x: number) => x.toFixed(1).replace('.', '{,}');

export const SOAL: Example[] = [
  {
    id: 'keseimbangan-jenis-01',
    sub: 'jenis',
    lv: 1,
    form: 'JD',
    type: 'Stabil, labil, atau netral?',
    q: r`Tiga bola kecil diletakkan seperti gambar: (1) di dasar mangkuk, (2) di puncak mangkuk terbalik, (3) di lantai datar. Jodohkan setiap keadaan dengan jenis keseimbangannya.`,
    pairs: [
      [r`(1) Bola di dasar mangkuk`, r`Stabil: titik berat naik saat digeser, bola kembali ke posisi semula`],
      [r`(2) Bola di puncak mangkuk terbalik`, r`Labil: titik berat turun saat digeser, bola makin menjauh`],
      [r`(3) Bola di lantai datar`, r`Netral: titik berat tetap, bola diam di posisi baru`],
    ],
    scene: {
      aria: 'Tiga keadaan: bola di dasar mangkuk, bola di puncak mangkuk terbalik, dan bola di lantai datar',
      r: [-1.4, 7.2, -1.1, 1.1],
      items: [
        { t: 'shape', pts: [...arcPts([0, 1], 1.1, 200, 340, 32), ...arcPts([0, 1], 1, 340, 200, 32)] },
        { t: 'disk', c: [0, 0.2], r: 0.2, kind: 'bola' },
        { t: 'shape', pts: [...arcPts([3, -0.6], 1, 20, 160, 32), ...arcPts([3, -0.6], 0.9, 160, 20, 32)] },
        { t: 'disk', c: [3, 0.6], r: 0.2, kind: 'bola' },
        { t: 'floor', y: -0.1, x0: 5, x1: 7 },
        { t: 'disk', c: [6, 0.1], r: 0.2, kind: 'bola' },
        { t: 'label', p: [0, -0.75], tex: '(1)' },
        { t: 'label', p: [3, -0.75], tex: '(2)' },
        { t: 'label', p: [6, -0.75], tex: '(3)' },
      ],
    },
    known: [],
    asked: [r`Pasangan keadaan dan jenis keseimbangan`],
    steps: [
      r`Uji dengan gangguan kecil lalu amati titik berat (energi potensial $mgh$).`,
      r`(1) Bola di dasar mangkuk digeser → naik di dinding mangkuk, titik berat naik, gaya berat menariknya kembali. <b>Stabil</b>.`,
      r`(2) Bola di puncak digeser → turun di sisi mangkuk, titik berat turun, bola terus menjauh. <b>Labil</b>.`,
      r`(3) Bola di lantai datar digeser → tinggi titik berat tetap, tidak ada gaya pemulih maupun pendorong. <b>Netral</b>.`,
    ],
    answer: r`(1) stabil, (2) labil, (3) netral.`,
    tips: r`Stabil = energi potensial minimum; labil = maksimum; netral = tetap.`,
    mistakes: r`Menyebut bola di lantai "stabil" karena tidak jatuh. Ia memang tidak jatuh, tetapi juga tidak kembali ke posisi semula.`,
  },
  {
    id: 'keseimbangan-jenis-02',
    sub: 'jenis',
    lv: 2,
    form: 'KO',
    type: 'Proyeksi titik berat di dalam alas',
    q: r`Dua kotak identik (lebar alas $b$, tinggi $2b$, homogen) dimiringkan dengan bertumpu pada tepi kanan alasnya lalu dilepas. Kotak A dimiringkan $15^\circ$, kotak B $40^\circ$ (gambar; garis putus-putus adalah garis tegak melalui titik berat). Kotak mana yang kembali tegak dan mana yang terguling? Jelaskan dengan torsi gaya berat terhadap titik tumpu.`,
    scene: {
      aria: 'Kotak A miring 15 derajat dengan titik berat di kiri titik tumpu; kotak B miring 40 derajat dengan titik berat di kanan titik tumpu',
      items: [
        { t: 'floor', y: 0, x0: -0.6, x1: 5.6 },
        { t: 'block', c: G02a, w: 1, h: 2, rot: -15 },
        { t: 'block', c: G02b, w: 1, h: 2, rot: -40 },
        { t: 'label', p: [P02a[0] - 0.5, -0.4], tex: r`\text{Kotak A}`, size: 13 },
        { t: 'label', p: [P02b[0] - 0.3, -0.4], tex: r`\text{Kotak B}`, size: 13 },
        { t: 'cg', p: G02a },
        { t: 'cg', p: G02b },
        { t: 'line', a: G02a, b: [G02a[0], 0], dash: true },
        { t: 'line', a: G02b, b: [G02b[0], 0], dash: true },
        { t: 'point', p: P02a, label: 'P' },
        { t: 'point', p: P02b, label: 'P' },
        { t: 'force', at: G02a, vec: [0, -0.5], kind: 'w', label: 'w' },
        { t: 'force', at: G02b, vec: [0, -0.5], kind: 'w', label: 'w' },
      ],
    },
    known: [],
    asked: [r`Kotak yang kembali tegak dan yang terguling, beserta alasannya`],
    steps: [
      r`Saat dimiringkan, kotak hanya menyentuh lantai di titik tumpu P. Gaya normal bekerja di P sehingga tidak bertorsi terhadap P; yang menentukan hanyalah torsi gaya berat.`,
      r`<b>Kotak A.</b> Garis kerja berat jatuh di <b>kiri</b> P, masih di dalam alas. Torsinya memutar kotak kembali ke posisi tegak (berlawanan arah jarum jam).`,
      r`<b>Kotak B.</b> Garis kerja berat jatuh di <b>kanan</b> P, di luar alas. Torsinya memutar kotak makin miring (searah jarum jam): kotak terguling.`,
      r`Batasnya adalah saat titik berat tepat di atas P: $\tan\theta = \dfrac{b/2}{h_\text{tb}} = \dfrac{b/2}{b} = 0{,}5$, yaitu $\theta \approx 26{,}6^\circ$. A di bawah batas, B di atas batas.`,
    ],
    answer: r`Kotak A kembali tegak dan kotak B terguling. Benda tidak terguling selama garis tegak melalui titik beratnya masih jatuh di dalam alas tumpu.`,
    check: [{ value: Math.atan(0.5) / DEG, expect: 26.57, label: 'sudut batas' }],
    quick: r`Pada saat batas, titik berat berada di posisi tertinggi; sedikit lewat dari situ, titik berat mulai turun ke sisi luar (keseimbangan labil sesaat).`,
    mistakes: r`Mengira kotak terguling begitu dimiringkan karena "sudah tidak rata". Selama proyeksi titik berat di dalam alas, torsi berat masih memulihkan.`,
  },
  {
    id: 'keseimbangan-jenis-03',
    sub: 'jenis',
    lv: 2,
    form: 'IS',
    type: 'Sudut kemiringan maksimum sebelum terguling',
    q: r`Lemari homogen lebarnya $1{,}2\un{m}$ dan tingginya $1{,}6\un{m}$ (titik berat di tengah). Lemari dimiringkan dengan bertumpu pada salah satu tepi alasnya. Berapa sudut kemiringan maksimum $\theta$ agar lemari masih kembali tegak bila dilepas? Bagaimana bila barang berat di rak bawah menurunkan titik berat menjadi $0{,}6\un{m}$ dari lantai?`,
    scene: {
      aria: 'Lemari dimiringkan pada tepi alasnya sampai titik berat tepat di atas titik tumpu',
      items: [
        { t: 'floor', y: 0, x0: -0.4, x1: 2.2 },
        { t: 'block', c: C03, w: 1.2, h: 1.6, rot: -TH03 },
        { t: 'cg', p: C03 },
        { t: 'line', a: P03, b: [P03[0], 1.55], dash: true },
        { t: 'angle', c: P03, from: 180 - TH03, to: 180, r: 52, label: r`\theta` },
        { t: 'point', p: P03, label: 'P' },
        { t: 'force', at: C03, vec: [0, -0.3], kind: 'w', label: 'w' },
        { t: 'force', at: P03, vec: [0, 0.28], kind: 'N', label: 'N', tail: false },
      ],
    },
    hideFbd: true,
    known: [
      [r`Lebar alas $b$`, r`$1{,}2\un{m}$ ($b/2 = 0{,}6\un{m}$)`],
      [r`Tinggi titik berat $h_\text{tb}$`, r`$0{,}8\un{m}$; kemudian $0{,}6\un{m}$`],
    ],
    asked: [r`$\theta_\text{maks}$ untuk kedua keadaan`],
    steps: [
      r`Lemari mulai terguling saat garis tegak melalui titik berat tepat melewati tepi tumpu P. Pada saat itu garis P–titik berat tegak.`,
      r`Dari segitiga siku-siku (setengah lebar dan tinggi titik berat): $\tan\theta_\text{maks} = \dfrac{b/2}{h_\text{tb}} = \dfrac{0{,}6}{0{,}8} = 0{,}75$.`,
      r`$\theta_\text{maks} = 37^\circ$`,
      r`Titik berat turun ke $0{,}6\un{m}$: $\tan\theta_\text{maks} = \dfrac{0{,}6}{0{,}6} = 1 \Rightarrow \theta_\text{maks} = 45^\circ$.`,
    ],
    answer: r`$\theta_\text{maks} = 37^\circ$; bila titik berat turun ke $0{,}6\un{m}$, $\theta_\text{maks} = 45^\circ$ (lebih stabil).`,
    numeric: { value: 37, unit: r`^\circ`, tol: 0.01 },
    check: [
      { value: TH03, expect: 37, label: 'θ maks' },
      { value: Math.atan(0.6 / 0.6) / DEG, expect: 45, label: 'θ maks (titik berat 0,6 m)' },
      { value: C03[0] - P03[0], expect: 0, tol: 1e-9, label: 'titik berat tepat di atas P' },
    ],
    quick: r`Lemari yang sangat lebar ($b \to \infty$) memberi $\theta \to 90^\circ$; lemari sangat tinggi ($h_\text{tb} \to \infty$) memberi $\theta \to 0$ ✓.`,
    tips: r`Karena itu lemari tinggi sebaiknya diisi barang berat di rak paling bawah, dan dipaku ke dinding di daerah rawan gempa.`,
    mistakes: r`Memakai lebar penuh $b$ atau tinggi lemari $1{,}6\un{m}$, sehingga mendapat $\tan\theta = 1{,}2/0{,}8$ atau $0{,}6/1{,}6$. Yang dipakai adalah setengah lebar dan tinggi <b>titik berat</b>.`,
  },
  {
    id: 'keseimbangan-jenis-04',
    sub: 'jenis',
    lv: 3,
    form: 'UR',
    type: 'Setengah bola + kerucut: syarat stabil',
    src: 'OSN-K',
    q: r`Mainan terdiri atas setengah bola pejal berjari-jari $R$ dan kerucut pejal (jari-jari alas $R$, tinggi $h$) dari bahan yang sama. Bidang datar keduanya direkatkan, dan mainan berdiri di atas permukaan lengkung setengah bola. (a) Tunjukkan bahwa mainan berada dalam keseimbangan stabil bila $h < \sqrt3\,R$. (b) Untuk $R = 6\un{cm}$, berapa tinggi kerucut maksimum? (c) Bila $h = 8\un{cm}$, di mana titik berat gabungan dan apa jenis keseimbangannya? (Titik berat setengah bola pejal $\tfrac38 R$ dari bidang datar; kerucut pejal $\tfrac14 h$ dari alas.)`,
    scene: {
      aria: 'Setengah bola pejal berjari-jari R dengan kerucut setinggi h di atasnya, berdiri di lantai; O pusat bidang sambungan',
      items: [
        { t: 'floor', y: 0, x0: -1.8, x1: 2.2 },
        { t: 'shape', pts: [...arcPts([0, 1], 1, 180, 360, 40), [0, 1 + H04]] },
        { t: 'line', a: [-1, 1], b: [1, 1], dash: true },
        { t: 'point', p: [0, 1], label: 'O' },
        { t: 'dim', a: [0, 1], b: [-1, 1], off: 18, label: 'R' },
        { t: 'dim', a: [1.35, 1 + H04], b: [1.35, 1], off: 0, label: 'h' },
        { t: 'line', a: [0.05, 1 + H04], b: [1.45, 1 + H04], dash: true },
      ],
    },
    known: [
      [r`Setengah bola`, r`$V_1 = \tfrac23\pi R^3$, titik berat $\tfrac38 R$ di <b>bawah</b> O`],
      [r`Kerucut`, r`$V_2 = \tfrac13\pi R^2 h$, titik berat $\tfrac14 h$ di <b>atas</b> O`],
      [r`Data`, r`(b) $R = 6\un{cm}$; (c) $h = 8\un{cm}$`],
    ],
    asked: [
      r`Bukti syarat $h < \sqrt3 R$`,
      r`$h_\text{maks}$ untuk $R = 6\un{cm}$`,
      r`Letak titik berat untuk $h = 8\un{cm}$`,
    ],
    steps: [
      r`<b>Mengapa titik berat harus di bawah O.</b> Bila mainan dimiringkan sudut $\varphi$, ia menggelinding pada permukaan bola sehingga O selalu setinggi $R$ tepat di atas titik sentuh. Bila titik berat G berjarak $s$ di bawah O pada sumbu mainan, tingginya $y_G = R - s\cos\varphi$.`,
      r`Untuk $s > 0$ (G di bawah O), $y_G$ <b>naik</b> saat $\varphi$ bertambah → energi potensial minimum di posisi tegak → stabil. Untuk $s < 0$ labil, $s = 0$ netral. (Setara: garis kerja berat jatuh di sisi yang memutar mainan kembali tegak.)`,
      r`<b>Titik berat gabungan</b> (ke atas positif dari O, bobot volume): $y_G = \dfrac{\tfrac23\pi R^3\left(-\tfrac38 R\right) + \tfrac13\pi R^2 h\left(\tfrac14 h\right)}{\tfrac23\pi R^3 + \tfrac13\pi R^2 h}$.`,
      r`Penyebut selalu positif, jadi $y_G < 0 \iff -\tfrac14 R^4 + \tfrac1{12} R^2 h^2 < 0 \iff h^2 < 3R^2 \iff h < \sqrt3\,R$. $\blacksquare$`,
      r`(b) $h_\text{maks} = \sqrt3\,(6) \approx 10{,}4\un{cm}$.`,
      r`(c) $y_G = \dfrac{-\tfrac14(6)^4 + \tfrac1{12}(6)^2(8)^2}{\tfrac23(6)^3 + \tfrac13(6)^2(8)} = \dfrac{-324 + 192}{144 + 96} = -0{,}55\un{cm}$: titik berat $0{,}55\un{cm}$ di bawah O, jadi stabil.`,
    ],
    answer: r`(a) Stabil bila $h < \sqrt3 R$; (b) $h_\text{maks} \approx 10{,}4\un{cm}$; (c) titik berat $0{,}55\un{cm}$ di bawah O, keseimbangan stabil.`,
    numeric: { value: 6 * Math.sqrt(3), unit: 'cm' },
    check: [
      { value: Math.sqrt(((2 / 3) * (3 / 8)) / ((1 / 3) * (1 / 4))), expect: 1.732, label: 'h_maks / R' },
      { value: 6 * Math.sqrt(3), expect: 10.39, label: 'h_maks (R = 6 cm)' },
      { value: yHemiCone(6, 8), expect: -0.55, label: 'y_G (h = 8 cm)' },
      { value: yHemiCone(6, 6 * Math.sqrt(3)), expect: 0, tol: 1e-9, label: 'y_G = 0 pada batas' },
    ],
    quick: r`Kasus batas $h = \sqrt3 R$: $y_G = 0$, titik berat tepat di O, mainan netral (diam pada sudut berapa pun) ✓.`,
    mistakes: r`Mengukur titik berat setengah bola dan kerucut dari lantai lalu membandingkannya dengan $R$ tanpa memperhatikan bobot volume. Titik berat gabungan adalah rata-rata <b>berbobot</b>.`,
  },
  {
    id: 'keseimbangan-jenis-05',
    sub: 'jenis',
    lv: 3,
    form: 'UR',
    type: 'Setengah bola + silinder: syarat stabil',
    q: r`Benda terdiri atas setengah bola pejal berjari-jari $R$ dan silinder pejal (jari-jari $R$, tinggi $h$) dari bahan yang sama, direkatkan pada bidang datarnya. Benda berdiri di atas permukaan lengkung setengah bola. (a) Turunkan syarat stabil $h < \dfrac{R}{\sqrt2}$. (b) Untuk $R = 10\un{cm}$, berapa tinggi silinder maksimum? (c) Bila $h = 5\un{cm}$, berapa jarak titik berat gabungan dari pusat bidang sambungan O?`,
    scene: {
      aria: 'Setengah bola pejal dengan silinder pendek di atasnya, berdiri di lantai; O pusat bidang sambungan',
      items: [
        { t: 'floor', y: 0, x0: -1.8, x1: 2.2 },
        { t: 'shape', pts: [...arcPts([0, 1], 1, 180, 360, 40), [1, 1 + H05], [-1, 1 + H05]] },
        { t: 'line', a: [-1, 1], b: [1, 1], dash: true },
        { t: 'point', p: [0, 1], label: 'O' },
        { t: 'dim', a: [0, 1], b: [-1, 1], off: -18, label: 'R' },
        { t: 'dim', a: [1, 1 + H05], b: [1, 1], off: -22, label: 'h' },
      ],
    },
    known: [
      [r`Setengah bola`, r`$V_1 = \tfrac23\pi R^3$, titik berat $\tfrac38 R$ di bawah O`],
      [r`Silinder`, r`$V_2 = \pi R^2 h$, titik berat $\tfrac12 h$ di atas O`],
      [r`Data`, r`(b) $R = 10\un{cm}$; (c) $h = 5\un{cm}$`],
    ],
    asked: [r`Syarat stabil`, r`$h_\text{maks}$`, r`$y_G$ untuk $h = 5\un{cm}$`],
    steps: [
      r`Sama seperti mainan setengah bola + kerucut: benda stabil bila titik berat gabungan G berada di bawah O (pusat kelengkungan permukaan yang bersentuhan dengan lantai).`,
      r`$y_G = \dfrac{\tfrac23\pi R^3\left(-\tfrac38 R\right) + \pi R^2 h\left(\tfrac12 h\right)}{\tfrac23\pi R^3 + \pi R^2 h}$`,
      r`$y_G < 0 \iff -\tfrac14 R^4 + \tfrac12 R^2 h^2 < 0 \iff h^2 < \tfrac12 R^2 \iff h < \dfrac{R}{\sqrt2}$. $\blacksquare$`,
      r`(b) $h_\text{maks} = \dfrac{10}{\sqrt2} \approx 7{,}07\un{cm}$.`,
      r`(c) $y_G = \dfrac{-\tfrac14(10)^4 + \tfrac12(10)^2(5)^2}{\tfrac23(10)^3 + (10)^2(5)} = \dfrac{-2500 + 1250}{666{,}7 + 500} \approx -1{,}07\un{cm}$, yaitu $1{,}07\un{cm}$ di bawah O (stabil).`,
    ],
    answer: r`(a) $h < R/\sqrt2$; (b) $h_\text{maks} \approx 7{,}07\un{cm}$; (c) titik berat $\approx 1{,}07\un{cm}$ di bawah O, stabil.`,
    numeric: { value: 10 / Math.SQRT2, unit: 'cm' },
    check: [
      { value: Math.sqrt(((2 / 3) * (3 / 8)) / (1 / 2)), expect: 0.7071, label: 'h_maks / R' },
      { value: 10 / Math.SQRT2, expect: 7.07, label: 'h_maks (R = 10 cm)' },
      { value: yHemiCyl(10, 5), expect: -1.071, label: 'y_G (h = 5 cm)' },
      { value: yHemiCyl(10, 10 / Math.SQRT2), expect: 0, tol: 1e-9, label: 'y_G = 0 pada batas' },
    ],
    quick: r`Silinder jauh lebih "berat ke atas" daripada kerucut setinggi sama (volumenya $3\times$ dan titik beratnya $2\times$ lebih tinggi), jadi batasnya jauh lebih rendah: $0{,}71R$ dibanding $1{,}73R$ ✓.`,
    mistakes: r`Memakai titik berat silinder di $h$ (puncak) atau titik berat setengah bola di $\tfrac12 R$ (itu untuk kulit setengah bola, bukan pejal).`,
  },
  {
    id: 'keseimbangan-jenis-06',
    sub: 'jenis',
    lv: 4,
    form: 'UR',
    type: 'Tumpukan balok menjorok',
    src: 'OSN-K',
    q: r`<i>Pengayaan.</i> Empat balok identik (panjang $L = 20\un{cm}$, homogen) ditumpuk di tepi meja sehingga setiap balok menjorok sejauh mungkin dari balok di bawahnya tanpa terguling. (a) Tunjukkan bahwa jorokan balok ke-$k$ dari atas terhadap balok di bawahnya adalah $\dfrac{L}{2k}$ (balok terbawah terhadap tepi meja). (b) Hitung jorokan total balok teratas dari tepi meja. (c) Berapa balok minimal agar jorokan total mencapai $2L$?`,
    scene: {
      aria: 'Empat balok ditumpuk menjorok dari tepi meja; balok teratas seluruhnya berada di luar tepi meja',
      items: [
        { t: 'floor', y: 0, x0: -2.6, x1: 0 },
        { t: 'line', a: [0, 0], b: [0, 1.95], dash: true },
        { t: 'block', c: [E06[0] - 1, 0.2], w: 2, h: 0.4, label: '4' },
        { t: 'block', c: [E06[1] - 1, 0.6], w: 2, h: 0.4, label: '3' },
        { t: 'block', c: [E06[2] - 1, 1.0], w: 2, h: 0.4, label: '2' },
        { t: 'block', c: [E06[3] - 1, 1.4], w: 2, h: 0.4, label: '1' },
        { t: 'dim', a: [0, 1.6], b: [E06[3], 1.6], off: 24, label: r`d_\text{total}` },
        { t: 'dim', a: [E06[3] - 2, 1.6], b: [E06[3], 1.6], off: 52, label: 'L' },
      ],
    },
    known: [
      [r`$L$`, r`$20\un{cm}$`],
      [r`Jumlah balok`, r`$4$ (diberi nomor 1 sampai 4 dari atas)`],
    ],
    asked: [r`Bukti jorokan $\tfrac{L}{2k}$`, r`Jorokan total`, r`$n$ minimal untuk jorokan $2L$`],
    steps: [
      r`Syarat tidak terguling: titik berat gabungan semua balok di atas suatu penumpu harus berada di atas (paling jauh tepat di) tepi penumpu itu.`,
      r`Induksi. Balok 1 di atas balok 2: titik beratnya di tengah, jadi jorokan maksimum $\tfrac{L}{2}$ (titik berat balok 1 tepat di tepi balok 2).`,
      r`Misalkan titik berat gabungan $k$ balok teratas tepat di tepi kanan balok $k+1$ (ambil $x = 0$ di tepi itu). Titik berat balok $k+1$ sendiri di $x = -\tfrac{L}{2}$. Titik berat $k+1$ balok: $x = \dfrac{k(0) + 1\left(-\tfrac{L}{2}\right)}{k+1} = -\dfrac{L}{2(k+1)}$.`,
      r`Titik itu harus tepat di tepi penumpu berikutnya, jadi balok $k+1$ menjorok $\dfrac{L}{2(k+1)}$ dari penumpunya. $\blacksquare$`,
      r`(b) $d_\text{total} = \dfrac{L}{2}\left(1 + \tfrac12 + \tfrac13 + \tfrac14\right) = 10 \times \dfrac{25}{12} \approx 20{,}8\un{cm}$, lebih dari satu panjang balok: balok teratas seluruhnya di luar meja!`,
      r`(c) Perlu $\tfrac{L}{2}H_n \ge 2L$, yaitu $H_n = 1 + \tfrac12 + \dots + \tfrac1n \ge 4$. Dengan menjumlahkan: $H_{30} \approx 3{,}995$ dan $H_{31} \approx 4{,}027$, jadi minimal $31$ balok.`,
    ],
    answer: r`(a) Jorokan balok ke-$k$ $= \dfrac{L}{2k}$; (b) $d_\text{total} = \tfrac{25}{24}L \approx 20{,}8\un{cm}$; (c) minimal $31$ balok.`,
    numeric: { value: EDGE06[3], unit: 'cm' },
    check: [
      { value: EDGE06[3], expect: 20.83, label: 'jorokan total' },
      { value: CG06, expect: 0, tol: 1e-9, label: 'titik berat 4 balok tepat di tepi meja' },
      { value: (EDGE06[3] - 10 + EDGE06[2] - 10) / 2, expect: EDGE06[1], label: 'titik berat 2 balok di tepi balok 3' },
      { value: N06, expect: 31, label: 'n untuk 2L' },
    ],
    quick: r`Deret harmonik $\sum \tfrac1k$ divergen, jadi secara teori jorokan bisa sebesar apa pun asalkan baloknya cukup banyak, walaupun tumbuhnya sangat lambat.`,
    mistakes: r`Mengira setiap balok bisa menjorok $\tfrac{L}{2}$ dari balok di bawahnya. Itu hanya berlaku untuk balok teratas; balok di bawahnya menopang beban yang makin banyak.`,
  },
  {
    id: 'keseimbangan-jenis-07',
    sub: 'jenis',
    lv: 2,
    form: 'KO',
    type: 'Menara Pisa dan boneka tak bisa jatuh',
    q: r`(a) Menara Pisa miring sekitar $4^\circ$ tetapi tidak roboh. Data pendekatan: tinggi sekitar $56\un{m}$, diameter alas sekitar $15{,}5\un{m}$; anggap titik berat berada di sumbu menara sekitar $28\un{m}$ di atas alas. Jelaskan mengapa menara tidak terguling. (b) Boneka berdasar setengah bola yang diberi pemberat (boneka "tak bisa jatuh") selalu kembali tegak setelah didorong. Jelaskan alasannya.`,
    scene: {
      aria: 'Kiri: menara miring 4 derajat dengan garis tegak dari titik berat jatuh di dalam alas. Kanan: boneka berdasar setengah bola dimiringkan, titik berat di bawah pusat lengkungan',
      items: [
        { t: 'floor', y: 0, x0: -1.4, x1: 6.8 },
        { t: 'block', c: PISA_G, w: 1.55, h: 5.6, rot: -PISA_TILT },
        { t: 'cg', p: PISA_G },
        { t: 'line', a: PISA_G, b: [PISA_G[0], 0], dash: true },
        { t: 'line', a: [0, 0], b: [0, 5.8], dash: true, color: 'var(--ol)' },
        { t: 'label', p: [0.2, -0.45], tex: r`\text{menara}`, size: 13 },
        {
          t: 'shape',
          pts: [...arcPts(O07, 1.4, 160, 340, 32), toy([5.6, 2.9]), toy([4, 2.9])],
        },
        { t: 'shape', circle: [toy([4.8, 3.5]), 0.6] },
        { t: 'point', p: O07, label: 'O' },
        { t: 'cg', p: G07, label: 'G' },
        { t: 'line', a: G07, b: [G07[0], 0], dash: true },
        { t: 'line', a: O07, b: [O07[0], 0], dash: true, color: 'var(--ol)' },
        { t: 'label', p: [4.8, -0.45], tex: r`\text{boneka}`, size: 13 },
      ],
    },
    known: [
      [
        r`Menara (pendekatan)`,
        r`kemiringan $4^\circ$, jari-jari alas $\approx 7{,}75\un{m}$, titik berat $\approx 28\un{m}$ di atas alas`,
      ],
      [r`Boneka`, r`dasar setengah bola berpemberat`],
    ],
    asked: [r`Alasan menara tidak roboh`, r`Alasan boneka selalu kembali tegak`],
    steps: [
      r`(a) Menara tidak terguling selama garis tegak melalui titik beratnya jatuh di dalam alas. Geseran mendatar titik berat terhadap pusat alas $\approx 28\sin 4^\circ \approx 2\un{m}$, jauh lebih kecil dari jari-jari alas $\approx 7{,}75\un{m}$. Torsi berat terhadap tepi alas masih menekan menara ke tanah.`,
      r`Menurut anggapan ini menara baru akan terguling pada $\tan\theta = \tfrac{7{,}75}{28}$, sekitar $15^\circ$. Bahaya sebenarnya bagi menara adalah tanah fondasi yang lunak dan terus amblas, sehingga para insinyur memperbaikinya dengan menggali tanah di sisi yang tinggi.`,
      r`(b) Pemberat membuat titik berat G boneka berada <b>di bawah</b> pusat lengkungan O dasar setengah bolanya. Saat boneka dimiringkan, ia menggelinding sehingga O tetap tepat di atas titik sentuh, sedangkan G bergeser ke sisi yang berlawanan dengan arah miring.`,
      r`Gaya normal di titik sentuh tidak bertorsi terhadap titik itu; torsi berat (G di samping titik sentuh) selalu memutar boneka kembali tegak. Dengan kata lain, setiap kemiringan menaikkan G, sehingga posisi tegak adalah posisi energi potensial minimum: keseimbangan stabil.`,
    ],
    answer: r`(a) Proyeksi titik berat menara (bergeser $\approx 2\un{m}$) masih jauh di dalam alas (jari-jari $\approx 7{,}75\un{m}$). (b) Titik berat boneka berada di bawah pusat lengkungan dasarnya, sehingga setiap kemiringan menaikkan titik berat dan torsi berat mengembalikannya: stabil.`,
    check: [
      { value: 28 * Math.sin(4 * DEG), expect: 1.95, label: 'geseran titik berat' },
      { value: Math.atan(7.75 / 28) / DEG, expect: 15.5, label: 'sudut terguling (anggapan)' },
    ],
    tips: r`Prinsip boneka ini sama dengan mainan setengah bola + kerucut (keseimbangan-jenis-04): stabil bila titik berat di bawah pusat lengkungan.`,
    mistakes: r`Mengira menara akan roboh "karena miring". Kemiringan kecil aman selama titik berat masih di atas alas.`,
  },
  {
    id: 'keseimbangan-jenis-08',
    sub: 'jenis',
    lv: 2,
    form: 'BS',
    type: 'Jenis keseimbangan dan energi potensial',
    q: r`Tentukan benar atau salah setiap pernyataan berikut.`,
    opts: [
      r`Pada keseimbangan stabil, energi potensial gravitasi benda bernilai minimum.`,
      r`Pada keseimbangan labil, gangguan kecil menaikkan titik berat benda.`,
      r`Pada keseimbangan netral, energi potensial tidak berubah ketika benda digeser sedikit.`,
      r`Kerucut yang berdiri di ujung lancipnya berada dalam keseimbangan stabil.`,
      r`Silinder yang rebah di lantai datar berada dalam keseimbangan netral.`,
    ],
    ans: [1, 0, 1, 0, 1],
    known: [],
    asked: [r`Benar/salah tiap pernyataan`],
    steps: [
      r`(1) <b>Benar.</b> Gangguan apa pun menaikkan titik berat (menambah $mgh$), dan benda cenderung kembali ke energi terendah.`,
      r`(2) <b>Salah.</b> Pada keseimbangan labil gangguan kecil <b>menurunkan</b> titik berat; benda melepas energi potensial dan makin menjauh.`,
      r`(3) <b>Benar.</b> Titik berat tetap setinggi semula, jadi $mgh$ tetap.`,
      r`(4) <b>Salah.</b> Kerucut di ujung lancip: sedikit dimiringkan, titik beratnya turun. Itu keseimbangan labil.`,
      r`(5) <b>Benar.</b> Silinder rebah yang menggelinding tidak mengubah tinggi sumbunya (titik berat).`,
    ],
    answer: r`B, S, B, S, B`,
    tips: r`Bayangkan grafik $E_p$ terhadap posisi: lembah = stabil, puncak = labil, datar = netral.`,
  },
  {
    id: 'keseimbangan-jenis-09',
    sub: 'jenis',
    lv: 2,
    form: 'RK',
    type: 'Urutkan kestabilan kendaraan',
    q: r`Kestabilan kendaraan terhadap guling dapat dinilai dari sudut kemiringan maksimum $\theta$ (di meja miring) sebelum terguling, $\tan\theta = \dfrac{b/2}{h}$, dengan $b$ jarak roda kiri–kanan dan $h$ tinggi titik berat. Berikut data pendekatan lima kendaraan. Urutkan dari yang <b>paling stabil</b>.`,
    opts: V09.map(
      (v) =>
        r`${v.name}: $b = ${String(v.b).replace('.', '{,}')}\un{m}$, $h = ${String(v.h).replace('.', '{,}')}\un{m}$`,
    ),
    ans: [1, 3, 0, 4, 2],
    scene: {
      aria: 'Kendaraan dilihat dari belakang: dua roda berjarak b, titik berat setinggi h di atas jalan',
      items: [
        { t: 'floor', y: 0, x0: -1.8, x1: 2.2 },
        { t: 'block', c: [0, 1.05], w: 2.1, h: 1.3 },
        { t: 'disk', c: [-0.8, 0.3], r: 0.3, kind: 'silinder' },
        { t: 'disk', c: [0.8, 0.3], r: 0.3, kind: 'silinder' },
        { t: 'cg', p: [0, 0.8] },
        { t: 'line', a: [0.1, 0.8], b: [1.7, 0.8], dash: true },
        { t: 'dim', a: [-0.8, 0], b: [0.8, 0], off: -24, label: 'b' },
        { t: 'dim', a: [1.6, 0.8], b: [1.6, 0], off: -4, label: 'h' },
      ],
    },
    known: [[r`Rumus`, r`$\tan\theta = \dfrac{b}{2h}$; makin besar $\theta$, makin stabil`]],
    asked: [r`Urutan kestabilan`],
    steps: V09.map(
      (v, i) =>
        r`${v.name}: $\tan\theta = \dfrac{${String(v.b).replace('.', '{,}')}}{2(${String(v.h).replace('.', '{,}')})} \approx ${(v.b / 2 / v.h).toFixed(2).replace('.', '{,}')}$, $\theta \approx ${fmtDeg(TH09[i])}^\circ$.`,
    ),
    answer: r`Mobil balap formula &gt; sedan &gt; SUV &gt; bus tingkat penuh &gt; truk tangki penuh.`,
    check: [
      { value: TH09[1], expect: 69.4, label: 'balap' },
      { value: TH09[3], expect: 53.7, label: 'sedan' },
      { value: TH09[0], expect: 46.8, label: 'SUV' },
      { value: TH09[4], expect: 33.7, label: 'bus' },
      { value: TH09[2], expect: 29.4, label: 'truk' },
    ],
    quick: r`Mobil balap dibuat sangat pendek dan lebar; truk tangki dan bus tingkat tinggi titik beratnya. Urutannya sesuai pengalaman ✓.`,
    mistakes: r`Mengurutkan hanya dari lebar $b$ (bus paling lebar dianggap paling stabil). Yang menentukan adalah perbandingan $b/(2h)$.`,
  },
  {
    id: 'keseimbangan-jenis-10',
    sub: 'jenis',
    lv: 2,
    form: 'PGK',
    type: 'Stabilitas bus tingkat dan kapal',
    src: 'AKM',
    q: r`Di beberapa negara, bus tingkat baru wajib lolos uji meja miring: bus dengan dek atas berisi beban dimiringkan sampai sekitar $28^\circ$ (nilai pendekatan) dan tidak boleh terguling. Pilih <b>semua</b> pernyataan yang benar.`,
    opts: [
      r`Penumpang di dek atas menaikkan titik berat bus sehingga sudut guling maksimumnya mengecil.`,
      r`Meletakkan bagasi berat di ruang bawah lantai membuat bus lebih stabil.`,
      r`Bus dengan jarak roda kiri–kanan lebih sempit lebih stabil.`,
      r`Kapal lebih stabil bila muatan berat ditaruh di geladak paling atas.`,
      r`Kapal memakai air pemberat (<i>ballast</i>) di lambung bawah untuk menurunkan titik beratnya.`,
      r`Bila jarak roda $2{,}0\un{m}$ dan titik berat naik dari $1{,}2\un{m}$ menjadi $1{,}5\un{m}$, sudut guling maksimum turun dari sekitar $40^\circ$ menjadi sekitar $34^\circ$.`,
    ],
    ans: [0, 1, 4, 5],
    scene: {
      aria: 'Bus tingkat dilihat dari belakang di atas meja uji yang dimiringkan 28 derajat; garis tegak dari titik berat jatuh di antara roda',
      items: [
        { t: 'incline', a: [0, 0], base: 5.5, angle: 28 },
        { t: 'disk', c: inc10.at(2.3, 0.25), r: 0.25, kind: 'silinder' },
        { t: 'disk', c: inc10.at(4.3, 0.25), r: 0.25, kind: 'silinder' },
        { t: 'block', c: inc10.at(3.3, 2.45), w: 2.5, h: 4, rot: 28 },
        { t: 'line', a: inc10.at(2.05, 2.2), b: inc10.at(4.55, 2.2) },
        { t: 'cg', p: G10, label: 'G' },
        { t: 'line', a: G10, b: foot10, dash: true },
        { t: 'force', at: G10, vec: [0, -0.9], kind: 'w', label: 'w' },
      ],
    },
    known: [[r`Sudut guling maksimum`, r`$\tan\theta = \dfrac{b/2}{h}$`]],
    asked: [r`Pernyataan yang benar`],
    steps: [
      r`(A) <b>Benar.</b> Beban di atas menaikkan $h$, sehingga $\tan\theta = \tfrac{b}{2h}$ mengecil.`,
      r`(B) <b>Benar.</b> Beban rendah menurunkan $h$ dan memperbesar $\theta$.`,
      r`(C) <b>Salah.</b> $b$ lebih kecil membuat $\theta$ lebih kecil; bus lebih mudah terguling.`,
      r`(D) <b>Salah.</b> Muatan tinggi menaikkan titik berat kapal dan mengurangi kestabilannya.`,
      r`(E) <b>Benar.</b> Air pemberat di dasar lambung menurunkan titik berat kapal, terutama saat kapal kosong muatan.`,
      r`(F) <b>Benar.</b> $\tan\theta_1 = \tfrac{1{,}0}{1{,}2} = 0{,}833 \Rightarrow \theta_1 \approx 39{,}8^\circ$; $\tan\theta_2 = \tfrac{1{,}0}{1{,}5} = 0{,}667 \Rightarrow \theta_2 \approx 33{,}7^\circ$.`,
    ],
    answer: r`Pernyataan A, B, E, dan F.`,
    check: [
      { value: Math.atan(1 / 1.2) / DEG, expect: 39.8, label: 'θ (h = 1,2 m)' },
      { value: Math.atan(1 / 1.5) / DEG, expect: 33.7, label: 'θ (h = 1,5 m)' },
    ],
    tips: r`Pada gambar, garis tegak dari titik berat masih jatuh di antara kedua roda pada kemiringan $28^\circ$, jadi bus lolos uji.`,
    mistakes: r`Mengira kapal lebih stabil bila muatan "ditumpuk ke atas agar lambung tidak tenggelam". Kestabilan kapal justru memerlukan titik berat rendah.`,
  },
];
