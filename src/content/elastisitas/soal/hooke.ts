/** C3. Hukum Hooke — 10 bentuk soal (docs/outline-bank-soal.md). */
import { linreg, type Pt } from '../../../core/plot';
import { fmtTex } from '../../../core/units';
import type { Example } from '../../types';
import { bahan } from '../bahan';

const r = String.raw;
const g = 10;
const f = (x: number, sig = 3) => fmtTex(x, { sig, trim: true });
/** Hasil ukur mistar: selalu satu angka desimal. */
const f1 = (x: number) => x.toFixed(1).replace('.', '{,}');

// hooke-02 (preset lab "Percobaan hukum Hooke"): pegas k = 250 N/m, beban 0,5–2 kg
const M02 = [0.5, 1, 1.5, 2];
const D02: Pt[] = M02.map((m) => [((m * g) / 250) * 100, m * g]); // (Δx cm, F N)

// hooke-03: kawat baja sebagai pegas
const E03 = bahan('baja').E;
const A03 = 2e-6;
const L03 = 2;
const K03 = (E03 * A03) / L03;

// hooke-04 (preset lab "Percobaan hukum Hooke"): data panjang pegas, L₀ = 15,0 cm
const L0_04 = 15.0;
const M04 = [50, 100, 150, 200, 250]; // gram
const L04 = [16.1, 16.9, 18.1, 19.0, 19.9]; // cm
const DX04 = L04.map((L) => +(L - L0_04).toFixed(1)); // cm
const F04 = M04.map((m) => (m / 1000) * g); // N
const D04: Pt[] = DX04.map((x, i) => [x, F04[i]]);
const FIT04 = linreg(D04); // kemiringan dalam N/cm
const K04 = FIT04.m * 100; // N/m
const SX04 = DX04.reduce((s, x) => s + x, 0);
const SY04 = F04.reduce((s, y) => s + y, 0);
const SXX04 = DX04.reduce((s, x) => s + x * x, 0);
const SXY04 = DX04.reduce((s, x, i) => s + x * F04[i], 0);

// hooke-09: empat pegas, titik ujung garis (Δx cm, F N)
const END09: [string, number, number][] = [
  ['A', 10, 20],
  ['B', 6, 30],
  ['C', 8, 10],
  ['D', 10, 40],
];
const K09 = END09.map(([, x, F]) => F / (x / 100));

const tabel04 = `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Massa beban (g)</th>${M04.map(
  (m) => `<th>${m}</th>`,
).join('')}</tr></thead><tbody><tr><td>Panjang pegas (cm)</td>${L04.map((L) => `<td>$${f1(L)}$</td>`).join(
  '',
)}</tr></tbody></table></div>`;

export const SOAL: Example[] = [
  {
    id: 'elastisitas-hooke-01',
    sub: 'hooke',
    lv: 1,
    form: 'IS',
    type: 'Hukum Hooke F = kΔx',
    q: r`Sebuah pegas memiliki konstanta $200\Npm$. Ujung pegas ditarik dengan gaya $10\un{N}$. (a) Berapa pertambahan panjang pegas? (b) Berapa gaya yang diperlukan agar pegas bertambah panjang $8\un{cm}$?`,
    known: [
      [r`Konstanta pegas $k$`, r`$200\Npm$`],
      [r`Gaya (a) $F$`, r`$10\un{N}$`],
      [r`Pertambahan panjang (b) $\Delta x$`, r`$8\un{cm} = 0{,}08\un{m}$`],
    ],
    asked: [r`(a) $\Delta x$`, r`(b) $F$`],
    steps: [
      r`Hukum Hooke: gaya yang diperlukan untuk meregangkan pegas sebanding dengan pertambahan panjangnya, $F = k\,\Delta x$.`,
      r`(a) $\Delta x = \dfrac{F}{k} = \dfrac{10\un{N}}{200\Npm} = 0{,}05\un{m} = 5\un{cm}$`,
      r`(b) $F = k\,\Delta x = (200\Npm)(0{,}08\un{m}) = 16\un{N}$`,
    ],
    answer: r`(a) $\Delta x = 0{,}05\un{m} = 5\un{cm}$; (b) $F = 16\un{N}$.`,
    numeric: { value: 5, unit: 'cm' },
    check: [
      { value: (10 / 200) * 100, expect: 5, label: 'Δx (cm)' },
      { value: 200 * 0.08, expect: 16, label: 'F' },
    ],
    quick: r`Gaya 16 N untuk 8 cm dan 10 N untuk 5 cm memberi perbandingan yang sama, $2\un{N/cm}$ ✓ (sebanding).`,
    mistakes: r`Memasukkan $\Delta x = 8$ (cm) langsung sehingga mendapat $1600\un{N}$. Konstanta dalam $\Npm$ menuntut $\Delta x$ dalam meter.`,
  },
  {
    id: 'elastisitas-hooke-02',
    sub: 'hooke',
    lv: 1,
    form: 'GR',
    type: 'Menentukan k dari grafik F–Δx',
    q: r`Beban $0{,}5\un{kg}$, $1\un{kg}$, $1{,}5\un{kg}$, dan $2\un{kg}$ digantung bergantian pada sebuah pegas. Hasilnya dilukis sebagai grafik gaya $F$ terhadap pertambahan panjang $\Delta x$ berikut. Tentukan (a) konstanta pegas dan (b) pertambahan panjang pegas bila digantungi beban $1{,}2\un{kg}$. ($g = 10\mss$)`,
    plot: {
      aria: 'Grafik F terhadap delta x berupa garis lurus melalui titik asal dan titik-titik (2; 5), (4; 10), (6; 15), (8; 20)',
      x: { label: r`\Delta x`, unit: 'cm', min: 0, max: 10 },
      y: { label: 'F', unit: 'N', min: 0, max: 25 },
      series: [
        {
          kind: 'line',
          pts: [
            [0, 0],
            [10, 25],
          ],
        },
        { kind: 'scatter', pts: D02 },
      ],
      annots: [{ x: 8, y: 20, label: r`(8;\ 20)`, dx: -44, dy: -12 }],
      legend: false,
    },
    known: [
      [r`Titik pada grafik`, r`$(8\un{cm};\ 20\un{N})$, garis lurus melalui titik asal`],
      [r`Beban (b)`, r`$m = 1{,}2\un{kg}$, $g = 10\mss$`],
    ],
    asked: [r`(a) $k$`, r`(b) $\Delta x$ untuk $m = 1{,}2\un{kg}$`],
    steps: [
      r`Grafik $F$–$\Delta x$ berupa garis lurus melalui titik asal, jadi $F = k\,\Delta x$ dan $k$ adalah <b>kemiringan</b> grafik.`,
      r`Pilih titik yang jauh dari titik asal agar teliti: $(8\un{cm};\ 20\un{N})$. Ubah ke meter: $\Delta x = 0{,}08\un{m}$.`,
      r`(a) $k = \dfrac{F}{\Delta x} = \dfrac{20\un{N}}{0{,}08\un{m}} = 250\Npm$`,
      r`(b) $F = mg = (1{,}2)(10) = 12\un{N}$, sehingga $\Delta x = \dfrac{F}{k} = \dfrac{12}{250} = 0{,}048\un{m} = 4{,}8\un{cm}$.`,
    ],
    answer: r`(a) $k = 250\Npm$; (b) $\Delta x = 4{,}8\un{cm}$.`,
    numeric: { value: 250, unit: 'N/m' },
    check: [
      { value: 20 / 0.08, expect: 250, label: 'k' },
      { value: D02[0][1] / (D02[0][0] / 100), expect: 250, label: 'k dari titik pertama' },
      { value: ((1.2 * g) / 250) * 100, expect: 4.8, label: 'Δx (cm)' },
    ],
    quick: r`Titik lain pada garis, $(4\un{cm};\ 10\un{N})$, memberi $10/0{,}04 = 250\Npm$ juga ✓. Beban $1{,}2\un{kg}$ ada di antara $1$ dan $1{,}5\un{kg}$, dan $4{,}8\un{cm}$ ada di antara $4$ dan $6\un{cm}$ ✓.`,
    mistakes: r`Menghitung $20/8 = 2{,}5$ lalu menulis $2{,}5\Npm$. Hasil itu bersatuan $\un{N/cm}$, jadi $2{,}5\un{N/cm} = 250\Npm$. Kesalahan lain: membalik kemiringan menjadi $\Delta x/F$.`,
  },
  {
    id: 'elastisitas-hooke-03',
    sub: 'hooke',
    lv: 2,
    form: 'IS',
    type: 'Kawat sebagai pegas, k = EA/L₀',
    q: r`Kawat baja sepanjang $2\un{m}$ dengan luas penampang $2\un{mm^2}$ dipakai untuk menggantung beban $40\un{kg}$. Modulus Young baja $2\times10^{11}\Pa$ (pendekatan). (a) Hitung konstanta pegas kawat itu. (b) Berapa pertambahan panjang kawat? ($g = 10\mss$)`,
    known: [
      [r`Panjang awal $L_0$`, r`$2\un{m}$`],
      [r`Luas penampang $A$`, r`$2\un{mm^2} = 2\times10^{-6}\un{m^2}$`],
      [r`Modulus Young $E$`, r`$2\times10^{11}\Pa$ (pendekatan)`],
      [r`Beban`, r`$m = 40\un{kg}$, $g = 10\mss$`],
    ],
    asked: [r`(a) $k$ kawat`, r`(b) $\Delta L$`],
    steps: [
      r`Selama masih elastis, kawat memenuhi $F = \dfrac{EA}{L_0}\,\Delta L$. Bentuk ini sama dengan $F = k\,\Delta x$, sehingga kawat berperilaku seperti pegas dengan $k = \dfrac{EA}{L_0}$.`,
      r`(a) $k = \dfrac{(2\times10^{11})(2\times10^{-6})}{2} = 2\times10^{5}\Npm$`,
      r`(b) $F = mg = 400\un{N}$, sehingga $\Delta L = \dfrac{F}{k} = \dfrac{400}{2\times10^{5}} = 2\times10^{-3}\un{m} = 2\un{mm}$.`,
    ],
    answer: r`(a) $k = 2\times10^{5}\Npm$; (b) $\Delta L = 2\un{mm}$.`,
    numeric: { value: 2e5, unit: 'N/m' },
    check: [
      { value: K03, expect: 2e5, label: 'k' },
      { value: ((40 * g) / K03) * 1000, expect: 2, label: 'ΔL (mm)' },
      { value: ((40 * g) / A03 / E03) * L03 * 1000, expect: 2, label: 'ΔL lewat FL₀/(AE) (mm)' },
    ],
    quick: r`Cara lain: $\Delta L = \dfrac{FL_0}{AE} = \dfrac{(400)(2)}{(2\times10^{-6})(2\times10^{11})} = 2\times10^{-3}\un{m}$ ✓. Kawat baja ribuan kali lebih kaku daripada pegas spiral biasa ($\sim 100\Npm$), wajar karena bahannya ditarik lurus.`,
    mistakes: r`Lupa mengubah $\un{mm^2}$ ke $\un{m^2}$ dengan faktor $10^{-6}$ (bukan $10^{-3}$), sehingga $k$ meleset ribuan kali.`,
  },
  {
    id: 'elastisitas-hooke-04',
    sub: 'hooke',
    lv: 2,
    form: 'DP',
    type: 'Data percobaan → k dengan regresi linear',
    q: r`Dalam percobaan hukum Hooke, sebuah pegas yang panjang mula-mulanya $15{,}0\un{cm}$ digantungi beban bermacam-macam. Panjang pegas diukur dengan mistar:
${tabel04}
(a) Hitung pertambahan panjang dan gaya tiap pengukuran. (b) Tentukan konstanta pegas dengan regresi linear $F = m\,\Delta x + b$. (c) Apa arti nilai $b$? ($g = 10\mss$)`,
    plot: {
      aria: 'Titik data gaya terhadap pertambahan panjang pegas beserta garis regresi linear yang hampir melalui titik asal',
      x: { label: r`\Delta x`, unit: 'cm', min: 0, max: 6 },
      y: { label: 'F', unit: 'N', min: 0, max: 3 },
      series: [
        { kind: 'scatter', pts: D04, label: 'data' },
        { kind: 'regression', pts: D04, label: 'regresi' },
      ],
    },
    known: [
      [r`Panjang awal $L_0$`, r`$15{,}0\un{cm}$`],
      [r`Data`, r`massa $50$–$250\un{g}$ dan panjang pegas $L$ pada tabel`],
      [r`$g$`, r`$10\mss$`],
    ],
    asked: [r`$\Delta x$ dan $F$ tiap data`, r`$k$ dari regresi`, r`Arti titik potong $b$`],
    steps: [
      r`(a) Pertambahan panjang $\Delta x = L - L_0$: $${DX04.map((x) => f1(x)).join(r`;\ `)}\un{cm}$. Gaya $F = mg$: $${F04.map((x) => f(x)).join(r`;\ `)}\un{N}$.`,
      r`(b) Ambil $x = \Delta x$ (cm) dan $y = F$ (N), $n = 5$: $\Sigma x = ${f(SX04)}$, $\Sigma y = ${f(SY04)}$, $\Sigma x^2 = ${f(SXX04, 4)}$, $\Sigma xy = ${f(SXY04, 4)}$.`,
      r`Kemiringan: $m = \dfrac{n\Sigma xy - \Sigma x\,\Sigma y}{n\Sigma x^2 - (\Sigma x)^2} = \dfrac{5(${f(SXY04, 4)}) - (${f(SX04)})(${f(SY04)})}{5(${f(SXX04, 4)}) - (${f(SX04)})^2} = \dfrac{${f(5 * SXY04 - SX04 * SY04, 4)}}{${f(5 * SXX04 - SX04 * SX04, 3)}} = ${f(FIT04.m)}\un{N/cm}$.`,
      r`Konstanta pegas = kemiringan: $k = ${f(FIT04.m)}\un{N/cm} = ${f(K04)}\Npm$.`,
      r`(c) $b = \dfrac{\Sigma y - m\Sigma x}{n} = ${f(FIT04.b, 2)}\un{N}$, hampir nol. Menurut hukum Hooke garis seharusnya melalui titik asal; nilai $b$ yang kecil ini berasal dari kesalahan acak pembacaan mistar (sekitar $\pm0{,}1\un{cm}$).`,
    ],
    answer: r`$k \approx ${f(K04)}\Npm$ (sekitar $51\Npm$); $b \approx ${f(FIT04.b, 2)}\un{N} \approx 0$, sesuai hukum Hooke dalam batas ketelitian.`,
    numeric: { value: K04, unit: 'N/m', tol: 0.03 },
    check: [
      { value: DX04[0], expect: 1.1, label: 'Δx₁ (cm)' },
      { value: F04[4], expect: 2.5, label: 'F₅' },
      { value: FIT04.m, expect: 0.514, label: 'kemiringan (N/cm)' },
      { value: K04, expect: 51.4, label: 'k' },
      { value: FIT04.b, expect: -0.041, tol: 0.05, label: 'b' },
    ],
    quick: r`Cek kasar dengan dua titik ujung: $\dfrac{2{,}5 - 0{,}5}{4{,}9 - 1{,}1} = 0{,}53\un{N/cm}$, dekat dengan hasil regresi ✓.`,
    tips: r`Regresi memakai semua titik sekaligus sehingga kesalahan acak tiap pembacaan saling meredam. Hasilnya lebih baik daripada rata-rata $F/\Delta x$ per titik.`,
    mistakes: r`Memakai panjang pegas $L$ (bukan pertambahan panjang $L - L_0$) sebagai $\Delta x$. Kemiringannya memang sama, tetapi $F/L$ per titik jelas salah dan titik potongnya menjadi tidak bermakna.`,
  },
  {
    id: 'elastisitas-hooke-05',
    sub: 'hooke',
    lv: 2,
    form: 'KO',
    type: 'Batas berlakunya hukum Hooke',
    q: r`Sebuah pegas ditarik makin lama makin jauh, dan gaya tariknya dicatat. Hasilnya seperti grafik. (a) Pada rentang $\Delta x$ berapa hukum Hooke berlaku, dan berapa konstanta pegasnya? (b) Raka menghitung $k = \dfrac{12\un{N}}{0{,}08\un{m}} = 150\Npm$ dari titik ujung grafik. Benarkah? (c) Apa yang mungkin terjadi bila pegas ditarik sampai $\Delta x = 7\un{cm}$ lalu dilepas?`,
    plot: {
      aria: 'Grafik F terhadap delta x: lurus dari titik asal sampai titik P (4 cm; 8 N), lalu melengkung landai sampai (8 cm; 12 N)',
      x: { label: r`\Delta x`, unit: 'cm', min: 0, max: 8 },
      y: { label: 'F', unit: 'N', min: 0, max: 14 },
      series: [{ kind: 'line', f: (x) => (x <= 4 ? 2 * x : 8 + 2 * (x - 4) - 0.25 * (x - 4) ** 2), n: 120 }],
      regions: [
        { x0: 0, x1: 4, label: 'lurus' },
        { x0: 4, x1: 8, label: 'melengkung', color: 'var(--fF)' },
      ],
      annots: [
        { x: 4, y: 8, label: 'P', dx: -14, dy: -14 },
        { x: 8, y: 12, label: r`(8;\ 12)`, dx: -24, dy: 22 },
      ],
    },
    known: [
      [r`Bagian lurus`, r`dari $(0;\ 0)$ sampai P$(4\un{cm};\ 8\un{N})$`],
      [r`Titik ujung`, r`$(8\un{cm};\ 12\un{N})$`],
    ],
    asked: [
      r`Daerah berlakunya hukum Hooke dan $k$`,
      r`Benar tidaknya $k = 150\Npm$`,
      r`Akibat menarik sampai $7\un{cm}$`,
    ],
    steps: [
      r`(a) Hukum Hooke $F = k\,\Delta x$ berarti $F$ <b>sebanding</b> dengan $\Delta x$: grafiknya garis lurus melalui titik asal. Itu hanya terjadi dari $0$ sampai P ($\Delta x \le 4\un{cm}$). Di situ $k = \dfrac{8\un{N}}{0{,}04\un{m}} = 200\Npm$.`,
      r`Titik P disebut <b>batas proporsional</b>. Setelah P grafik melengkung: tambahan gaya yang sama menghasilkan tambahan panjang yang makin besar, jadi perbandingan $F/\Delta x$ tidak lagi tetap.`,
      r`(b) Salah. Di luar daerah lurus, $F/\Delta x$ bukan konstanta pegas; $150\Npm$ hanya "kemiringan rata-rata" dari titik asal ke titik $(8;\ 12)$ dan berubah bila titik lain dipilih. Konstanta pegas hanya bermakna di daerah lurus.`,
      r`(c) Sedikit di atas P biasanya ada <b>batas elastis</b>. Bila tarikan sudah melewati batas elastis, lilitan pegas berubah bentuk secara permanen: setelah dilepas, pegas tidak kembali ke panjang semula (tetap sedikit lebih panjang) dan konstantanya bisa berubah. Pada $7\un{cm}$, jauh setelah P, hal ini sangat mungkin terjadi.`,
    ],
    answer: r`Hukum Hooke berlaku untuk $0 \le \Delta x \le 4\un{cm}$ dengan $k = 200\Npm$. Perhitungan $150\Npm$ salah karena titik $(8;\ 12)$ sudah di luar daerah lurus. Ditarik sampai $7\un{cm}$, pegas kemungkinan besar mengalami deformasi permanen.`,
    check: [
      { value: 8 / 0.04, expect: 200, label: 'k daerah lurus' },
      { value: 12 / 0.08, expect: 150, label: 'F/Δx di titik ujung' },
    ],
    quick: r`Di daerah melengkung, kemiringan setempat makin kecil (pegas makin "lunak"), sehingga $12/0{,}08 < 200\Npm$ memang masuk akal.`,
    mistakes: r`Menganggap hukum Hooke berlaku untuk semua tarikan. Hukum Hooke adalah pendekatan untuk deformasi kecil saja.`,
  },
  {
    id: 'elastisitas-hooke-06',
    sub: 'hooke',
    lv: 1,
    form: 'PG',
    type: 'Panjang akhir pegas, bukan pertambahan panjang',
    q: r`Sebuah pegas yang panjangnya $20\un{cm}$ digantung vertikal. Konstanta pegasnya $400\Npm$. Bila ujung bawahnya digantungi beban $2\un{kg}$, panjang pegas sekarang adalah … ($g = 10\mss$)`,
    opts: [r`$5\un{cm}$`, r`$15\un{cm}$`, r`$20{,}5\un{cm}$`, r`$25\un{cm}$`, r`$70\un{cm}$`],
    ans: 3,
    known: [
      [r`Panjang awal $L_0$`, r`$20\un{cm}$`],
      [r`$k$`, r`$400\Npm$`],
      [r`Beban`, r`$m = 2\un{kg}$, $g = 10\mss$`],
    ],
    asked: [r`Panjang akhir $L$`],
    steps: [
      r`Gaya yang meregangkan pegas = berat beban: $F = mg = (2)(10) = 20\un{N}$.`,
      r`Pertambahan panjang: $\Delta x = \dfrac{F}{k} = \dfrac{20}{400} = 0{,}05\un{m} = 5\un{cm}$.`,
      r`Yang ditanya adalah panjang <b>akhir</b>: $L = L_0 + \Delta x = 20 + 5 = 25\un{cm}$.`,
    ],
    answer: r`<b>D.</b> $25\un{cm}$`,
    check: [
      { value: ((2 * g) / 400) * 100, expect: 5, label: 'Δx (cm)' },
      { value: 20 + ((2 * g) / 400) * 100, expect: 25, label: 'L (cm)' },
    ],
    quick: r`Pegas ditarik, jadi panjang akhirnya harus lebih dari $20\un{cm}$ ✓.`,
    mistakes: r`A ($5\un{cm}$) hanya pertambahan panjang. B ($15\un{cm}$) mengurangkan seolah pegas ditekan. C ($20{,}5\un{cm}$) memakai massa sebagai gaya ($2/400$) tanpa dikalikan $g$. E ($70\un{cm}$) salah mengubah $0{,}05\un{m}$ menjadi $50\un{cm}$.`,
  },
  {
    id: 'elastisitas-hooke-07',
    sub: 'hooke',
    lv: 1,
    form: 'IS',
    type: 'Satuan k dan konversi N/cm → N/m',
    q: r`Pada kemasan sebuah pegas tertulis $k = 2{,}5\un{N/cm}$. (a) Nyatakan konstanta itu dalam satuan SI ($\un{N/m}$). (b) Berapa gaya yang diperlukan untuk meregangkan pegas sejauh $12\un{mm}$? (c) Nyatakan satuan $k$ dalam satuan pokok SI.`,
    known: [
      [r`$k$`, r`$2{,}5\un{N/cm}$`],
      [r`$\Delta x$`, r`$12\un{mm} = 0{,}012\un{m}$`],
    ],
    asked: [r`$k$ dalam $\un{N/m}$`, r`$F$`, r`Satuan pokok $k$`],
    steps: [
      r`(a) $1\un{cm} = 0{,}01\un{m}$, sehingga $2{,}5\un{N/cm} = \dfrac{2{,}5\un{N}}{0{,}01\un{m}} = 250\Npm$. Artinya, tiap $1\un{m}$ regangan butuh $250\un{N}$ (atau tiap $1\un{cm}$ butuh $2{,}5\un{N}$).`,
      r`(b) $F = k\,\Delta x = (250\Npm)(0{,}012\un{m}) = 3\un{N}$`,
      r`(c) $\un{N} = \un{kg\,m/s^2}$, jadi $\un{N/m} = \dfrac{\un{kg\,m/s^2}}{\un{m}} = \un{kg/s^2}$. Dimensinya $[M][T]^{-2}$.`,
    ],
    answer: r`(a) $k = 250\Npm$; (b) $F = 3\un{N}$; (c) $\un{kg/s^2}$.`,
    numeric: { value: 250, unit: 'N/m' },
    check: [
      { value: 2.5 / 0.01, expect: 250, label: 'k (N/m)' },
      { value: 250 * 0.012, expect: 3, label: 'F' },
      { value: 2.5 * 1.2, expect: 3, label: 'F lewat N/cm' },
    ],
    quick: r`Dengan satuan asli: $(2{,}5\un{N/cm})(1{,}2\un{cm}) = 3\un{N}$ ✓, sama dengan hasil (b).`,
    mistakes: r`Membagi dengan 100 sehingga mendapat $0{,}025\Npm$. Karena per <i>meter</i> berarti per jarak yang 100 kali lebih panjang, gayanya 100 kali lebih besar: kalikan 100.`,
  },
  {
    id: 'elastisitas-hooke-08',
    sub: 'hooke',
    lv: 3,
    form: 'KO',
    type: 'Pegas ditarik di kedua ujung: gaya pegas F, bukan 2F',
    q: r`Pegas dengan $k = 200\Npm$ diuji dengan dua cara. (a) Satu ujung diikat ke dinding dan ujung lain ditarik $10\un{N}$. (b) Pegas dilepas dari dinding, lalu kedua ujungnya ditarik berlawanan arah oleh dua orang, masing-masing $10\un{N}$. Dina berkata, "Pada (b) pegas ditarik total $20\un{N}$, jadi pertambahan panjangnya dua kali (a)." Benarkah? Jelaskan dan hitung pertambahan panjang pada kedua cara.`,
    scene: {
      aria: 'Atas: pegas diikat ke dinding dan ditarik 10 N ke kanan. Bawah: pegas yang sama ditarik 10 N ke kiri dan 10 N ke kanan di kedua ujungnya',
      items: [
        { t: 'wall', x: 0, y0: 0.9, y1: 2.1, side: 'left' },
        { t: 'spring', a: [3, 1.5], b: [0, 1.5], coils: 9, label: 'k' },
        { t: 'force', at: [3, 1.5], vec: [1.3, 0], kind: 'F', label: r`10\un{N}` },
        { t: 'label', p: [-2.3, 1.5], tex: '(a)' },
        { t: 'spring', a: [3, 0], b: [0, 0], coils: 9, label: 'k' },
        { t: 'force', at: [0, 0], vec: [-1.3, 0], kind: 'F', label: r`10\un{N}` },
        { t: 'force', at: [3, 0], vec: [1.3, 0], kind: 'F', label: r`10\un{N}` },
        { t: 'label', p: [-2.3, 0], tex: '(b)' },
      ],
    },
    known: [
      [r`$k$`, r`$200\Npm$`],
      [r`(a)`, r`dinding + tarikan $10\un{N}$`],
      [r`(b)`, r`tarikan $10\un{N}$ di tiap ujung`],
    ],
    asked: [r`Benar tidaknya pendapat Dina`, r`$\Delta x$ pada (a) dan (b)`],
    steps: [
      r`Pegas dianggap ringan (massanya diabaikan), jadi gaya total padanya harus nol: kedua ujung selalu ditarik oleh gaya yang <b>sama besar</b> dan berlawanan arah.`,
      r`Pada (a), dinding tidak diam saja: dinding menarik ujung kiri pegas dengan $10\un{N}$ ke kiri. Jadi keadaan (a) dan (b) <b>persis sama</b>: tiap ujung ditarik $10\un{N}$.`,
      r`"Gaya pegas" $F$ dalam $F = k\,\Delta x$ adalah tegangan pegas, yaitu gaya di <b>salah satu</b> ujungnya, bukan jumlah gaya di kedua ujung. Pada kedua cara $F = 10\un{N}$.`,
      r`$\Delta x = \dfrac{F}{k} = \dfrac{10}{200} = 0{,}05\un{m} = 5\un{cm}$ untuk (a) maupun (b). Pendapat Dina salah.`,
      r`Contoh serupa: neraca pegas yang kedua ujungnya digantungi beban $1\un{kg}$ lewat katrol menunjukkan $10\un{N}$, bukan $20\un{N}$.`,
    ],
    answer: r`Pendapat Dina salah. Pada kedua cara tegangan pegas $10\un{N}$ sehingga $\Delta x = 5\un{cm}$ untuk (a) dan (b).`,
    check: [{ value: (10 / 200) * 100, expect: 5, label: 'Δx (cm)' }],
    quick: r`Bayangkan titik tengah pegas sebagai "dinding": separuh kiri ditarik $10\un{N}$ dan separuh kanan ditarik $10\un{N}$, sama seperti (a) ✓.`,
    mistakes: r`Menjumlahkan gaya di kedua ujung ($20\un{N}$). Jumlah vektornya justru nol; yang meregangkan pegas adalah tegangan $10\un{N}$.`,
  },
  {
    id: 'elastisitas-hooke-09',
    sub: 'hooke',
    lv: 1,
    form: 'RK',
    type: 'Urutkan konstanta pegas dari grafik F–Δx',
    q: r`Grafik menunjukkan hubungan gaya $F$ dan pertambahan panjang $\Delta x$ untuk empat pegas A, B, C, dan D. Urutkan konstanta pegasnya dari yang <b>terbesar</b>.`,
    opts: [r`A`, r`B`, r`C`, r`D`],
    ans: [1, 3, 0, 2],
    plot: {
      aria: 'Empat garis lurus dari titik asal: A sampai (10; 20), B sampai (6; 30), C sampai (8; 10), D sampai (10; 40)',
      x: { label: r`\Delta x`, unit: 'cm', min: 0, max: 10 },
      y: { label: 'F', unit: 'N', min: 0, max: 40 },
      series: END09.map(([name, x, F]) => ({
        kind: 'line' as const,
        pts: [[0, 0] as Pt, [x, F] as Pt],
        label: name,
      })),
      annots: [
        { x: 10, y: 20, label: 'A', dx: -12, dy: -14 },
        { x: 6, y: 30, label: 'B', dx: 10, dy: -8 },
        { x: 8, y: 10, label: 'C', dx: 4, dy: -14 },
        { x: 10, y: 40, label: 'D', dx: -14, dy: 6 },
      ],
    },
    known: [[r`Titik ujung (cm; N)`, r`A $(10;\ 20)$, B $(6;\ 30)$, C $(8;\ 10)$, D $(10;\ 40)$`]],
    asked: [r`Urutan $k$ dari terbesar`],
    steps: [
      r`$k$ = kemiringan grafik $F$–$\Delta x$ = $F/\Delta x$ untuk setiap garis yang melalui titik asal. Panjang garis tidak penting.`,
      r`A: $\dfrac{20}{0{,}10} = 200\Npm$; B: $\dfrac{30}{0{,}06} = 500\Npm$.`,
      r`C: $\dfrac{10}{0{,}08} = 125\Npm$; D: $\dfrac{40}{0{,}10} = 400\Npm$.`,
      r`Urutan: B ($500$) > D ($400$) > A ($200$) > C ($125$).`,
    ],
    answer: r`B &gt; D &gt; A &gt; C`,
    check: [
      { value: K09[0], expect: 200, label: 'A' },
      { value: K09[1], expect: 500, label: 'B' },
      { value: K09[2], expect: 125, label: 'C' },
      { value: K09[3], expect: 400, label: 'D' },
    ],
    quick: r`Garis paling curam (B) paling kaku, garis paling landai (C) paling lunak ✓.`,
    mistakes: r`Mengurutkan berdasarkan gaya terbesar di ujung garis (D paling tinggi) atau panjang garis. Yang menentukan adalah <b>kemiringan</b>. Hati-hati juga bila sumbunya ditukar ($\Delta x$ di sumbu tegak): garis paling curam justru pegas paling lunak.`,
  },
  {
    id: 'elastisitas-hooke-10',
    sub: 'hooke',
    lv: 2,
    form: 'PB',
    type: 'Penurunan k = EA/L₀ dari modulus Young',
    q: r`(a) Turunkan rumus konstanta pegas sebuah batang atau kawat, $k = \dfrac{EA}{L_0}$, dari definisi modulus Young. (b) Apa akibatnya bila kawat yang sama dipotong menjadi setengah panjangnya? (c) Hitung $k$ untuk kawat tembaga sepanjang $1{,}1\un{m}$ dengan luas penampang $1\un{mm^2}$ ($E_\text{tembaga} = 1{,}1\times10^{11}\Pa$, pendekatan).`,
    known: [
      [
        r`Definisi`,
        r`$E = \dfrac{\sigma}{\varepsilon}$, $\sigma = \dfrac{F}{A}$, $\varepsilon = \dfrac{\Delta L}{L_0}$`,
      ],
      [r`Kawat (c)`, r`$L_0 = 1{,}1\un{m}$, $A = 1\un{mm^2} = 10^{-6}\un{m^2}$, $E = 1{,}1\times10^{11}\Pa$`],
    ],
    asked: [r`Bukti $k = EA/L_0$`, r`Pengaruh memotong kawat`, r`$k$ kawat tembaga`],
    steps: [
      r`(a) Selama di daerah elastis linear, $E = \dfrac{\sigma}{\varepsilon} = \dfrac{F/A}{\Delta L/L_0} = \dfrac{F\,L_0}{A\,\Delta L}$.`,
      r`Susun ulang untuk $F$: $F = \left(\dfrac{EA}{L_0}\right)\Delta L$.`,
      r`Untuk satu kawat tertentu, $E$, $A$, dan $L_0$ tetap, sehingga $F$ sebanding dengan $\Delta L$. Ini persis hukum Hooke $F = k\,\Delta x$ dengan $k = \dfrac{EA}{L_0}$. $\blacksquare$`,
      r`Perhatikan perbedaannya: $E$ adalah sifat <b>bahan</b> (sama untuk semua kawat tembaga), sedangkan $k$ adalah sifat <b>benda</b> (bergantung pada ukurannya).`,
      r`(b) $k \propto \dfrac{1}{L_0}$. Bila $L_0$ dijadikan setengahnya, $k$ menjadi <b>dua kali</b> semula: gaya yang sama meregangkan kawat pendek separuh dari kawat panjang.`,
      r`(c) $k = \dfrac{(1{,}1\times10^{11})(10^{-6})}{1{,}1} = 1\times10^{5}\Npm$.`,
    ],
    answer: r`$k = \dfrac{EA}{L_0}$; memotong kawat menjadi setengah membuat $k$ dua kali lipat; kawat tembaga pada (c) memiliki $k = 1\times10^{5}\Npm$.`,
    check: [
      { value: (bahan('tembaga').E * 1e-6) / 1.1, expect: 1e5, label: 'k tembaga' },
      {
        value: (bahan('tembaga').E * 1e-6) / 0.55 / ((bahan('tembaga').E * 1e-6) / 1.1),
        expect: 2,
        label: 'rasio k dipotong',
      },
    ],
    quick: r`Satuan: $\dfrac{\un{Pa}\cdot\un{m^2}}{\un{m}} = \dfrac{\un{N/m^2}\cdot\un{m^2}}{\un{m}} = \un{N/m}$ ✓.`,
    tips: r`Hasil (b) menjelaskan mengapa pegas yang dipotong menjadi lebih kaku ($k' = nk$); lihat subtopik susunan pegas.`,
    mistakes: r`Mengira $k$ sama untuk semua benda dari bahan yang sama. Yang sama hanya $E$; kawat yang lebih tebal atau lebih pendek lebih kaku.`,
  },
];
