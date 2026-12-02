/** C4. Susunan pegas — 15 bentuk soal (docs/outline-bank-soal.md). */
import { linreg, type Pt } from '../../../core/plot';
import type { SceneItem } from '../../../core/scene';
import { fmtTex } from '../../../core/units';
import type { Example } from '../../types';

const r = String.raw;
const g = 10;
const f = (x: number, sig = 3) => fmtTex(x, { sig, trim: true });
/** Hasil ukur mistar: selalu satu angka desimal. */
const f1 = (x: number) => x.toFixed(1).replace('.', '{,}');

/* ---------- helper gambar susunan pegas (koordinat dunia, y ke atas) ---------- */

/** Pegas tegak dari y0 (atas) ke y1 (bawah). Label di kiri (default) atau kanan. */
const sp = (x: number, y0: number, y1: number, label?: string, side: 'kiri' | 'kanan' = 'kiri'): SceneItem =>
  side === 'kiri'
    ? { t: 'spring', a: [x, y0], b: [x, y1], coils: 7, width: 9, label }
    : { t: 'spring', a: [x, y1], b: [x, y0], coils: 7, width: 9, label };
/** Batang ringan mendatar. */
const bar = (x0: number, x1: number, y: number): SceneItem => ({ t: 'rod', a: [x0, y], b: [x1, y], w: 5 });
/** Balok beban yang sisi atasnya di yTop. */
const blk = (x: number, yTop: number, label?: string, w = 0.8, h = 0.6): SceneItem => ({
  t: 'block',
  c: [x, yTop - h / 2],
  w,
  h,
  label,
});
/** Sambungan antarpegas seri. */
const joint = (x: number, y: number): SceneItem => ({ t: 'point', p: [x, y] });

/** Rantai pegas seri tegak dari y0 ke bawah, tiap pegas sepanjang len. */
function seri(x: number, y0: number, n: number, len: number, labels: (string | undefined)[] = []): SceneItem[] {
  const out: SceneItem[] = [];
  for (let i = 0; i < n; i++) {
    out.push(sp(x, y0 - i * len, y0 - (i + 1) * len, labels[i]));
    if (i > 0) out.push(joint(x, y0 - i * len));
  }
  return out;
}

/** Pegas paralel di posisi xs, dari y0 turun sepanjang len, berakhir pada batang ringan. */
function paralel(xs: number[], y0: number, len: number, labels: (string | undefined)[] = []): SceneItem[] {
  const out: SceneItem[] = xs.map((x, i) =>
    sp(x, y0, y0 - len, labels[i], i === xs.length - 1 && xs.length > 1 ? 'kanan' : 'kiri'),
  );
  out.push(bar(Math.min(...xs) - 0.2, Math.max(...xs) + 0.2, y0 - len));
  return out;
}

// susunan-15: data percobaan (F = 1–5 N), Δx dalam cm
const F15 = [1, 2, 3, 4, 5];
const X15 = {
  tunggal: [2.1, 3.9, 6.0, 8.1, 9.9],
  seri: [4.0, 8.2, 11.9, 16.1, 19.8],
  paralel: [1.0, 2.1, 2.9, 4.0, 5.1],
};
const pts15 = (xs: number[]): Pt[] => xs.map((x, i) => [x, F15[i]]);
const K15 = {
  tunggal: linreg(pts15(X15.tunggal)).m * 100,
  seri: linreg(pts15(X15.seri)).m * 100,
  paralel: linreg(pts15(X15.paralel)).m * 100,
};
const row15 = (name: string, xs: number[]) =>
  `<tr><td>${name}</td>${xs.map((x) => `<td>$${f1(x)}$</td>`).join('')}</tr>`;
const tabel15 = `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>$F$ (N)</th>${F15.map(
  (F) => `<th>${F}</th>`,
).join(
  '',
)}</tr></thead><tbody>${row15('$\\Delta x$ tunggal (cm)', X15.tunggal)}${row15('$\\Delta x$ seri (cm)', X15.seri)}${row15(
  '$\\Delta x$ paralel (cm)',
  X15.paralel,
)}</tbody></table></div>`;

// susunan-10: batang bermassa pada dua pegas berbeda
const K1_10 = 1000;
const K2_10 = 3000;
const WB10 = 2 * g;
const W10 = 10 * g;
const D10 = (WB10 + W10) / (K1_10 + K2_10);
const X10 = (K2_10 * D10 * 1 - WB10 * 0.5) / W10;

// susunan-12: susunan dari pegas identik k = 300 N/m
const K12 = 300;
const ser = (...ks: number[]) => 1 / ks.reduce((s, k) => s + 1 / k, 0);
const VAL12 = [ser(2 * K12, K12), 2 * K12, ser(K12, K12, K12), ser(3 * K12, K12)];

export const SOAL: Example[] = [
  {
    id: 'elastisitas-susunan-01',
    sub: 'susunan',
    lv: 1,
    form: 'IS',
    type: 'Dua pegas seri',
    q: r`Dua pegas dengan konstanta $k_1 = 300\Npm$ dan $k_2 = 600\Npm$ disambung seri, lalu ujung bawahnya digantungi beban $2\un{kg}$ seperti gambar. Tentukan (a) konstanta pegas pengganti dan (b) pertambahan panjang total susunan. ($g = 10\mss$)`,
    scene: {
      r: [-2.4, 2.4, -3.5, 0.4],
      aria: 'Pegas k1 tergantung dari langit-langit, pegas k2 disambung di bawahnya, beban 2 kg di ujung bawah',
      items: [{ t: 'ceiling', y: 0, x0: -1, x1: 1 }, ...seri(0, 0, 2, 1.3, ['k_1', 'k_2']), blk(0, -2.6, r`2\un{kg}`)],
    },
    known: [
      [r`$k_1$, $k_2$`, r`$300\Npm$ dan $600\Npm$, seri`],
      [r`Beban`, r`$m = 2\un{kg}$, $g = 10\mss$, sehingga $F = 20\un{N}$`],
    ],
    asked: [r`(a) $k_s$`, r`(b) $\Delta x$ total`],
    steps: [
      r`Pada susunan seri, kedua pegas menahan gaya yang sama ($20\un{N}$) dan pertambahan panjangnya dijumlahkan, sehingga $\dfrac{1}{k_s} = \dfrac{1}{k_1} + \dfrac{1}{k_2}$.`,
      r`(a) $\dfrac{1}{k_s} = \dfrac{1}{300} + \dfrac{1}{600} = \dfrac{2 + 1}{600} = \dfrac{3}{600} \Rightarrow k_s = 200\Npm$`,
      r`Untuk dua pegas bisa juga: $k_s = \dfrac{k_1k_2}{k_1 + k_2} = \dfrac{(300)(600)}{900} = 200\Npm$.`,
      r`(b) $\Delta x = \dfrac{F}{k_s} = \dfrac{20}{200} = 0{,}1\un{m} = 10\un{cm}$`,
    ],
    answer: r`(a) $k_s = 200\Npm$; (b) $\Delta x = 10\un{cm}$.`,
    numeric: { value: 200, unit: 'N/m' },
    check: [
      { value: 1 / (1 / 300 + 1 / 600), expect: 200, label: 'k_s' },
      { value: (20 / 300 + 20 / 600) * 100, expect: 10, label: 'Δx = Δx₁ + Δx₂ (cm)' },
    ],
    quick: r`Per pegas: $\Delta x_1 = 20/300 = 6{,}67\un{cm}$ dan $\Delta x_2 = 20/600 = 3{,}33\un{cm}$; jumlahnya $10\un{cm}$ ✓. Selain itu $k_s$ harus lebih kecil daripada pegas terlemah ($300\Npm$) ✓.`,
    mistakes: r`Menjumlahkan konstanta ($900\Npm$) seperti susunan paralel. Susunan seri justru lebih lunak daripada tiap pegasnya.`,
  },
  {
    id: 'elastisitas-susunan-02',
    sub: 'susunan',
    lv: 1,
    form: 'IS',
    type: 'Dua pegas paralel',
    q: r`Dua pegas $k_1 = 200\Npm$ dan $k_2 = 300\Npm$ yang sama panjang digantung berdampingan. Ujung bawah keduanya diikat pada batang ringan, lalu beban $5\un{kg}$ digantung pada batang di titik yang membuat batang tetap mendatar. Tentukan (a) konstanta pegas pengganti dan (b) pertambahan panjang susunan. ($g = 10\mss$)`,
    scene: {
      r: [-2.6, 2.6, -2.9, 0.4],
      aria: 'Dua pegas paralel k1 dan k2 dari langit-langit ke batang ringan mendatar; beban 5 kg digantung lebih dekat ke k2',
      items: [
        { t: 'ceiling', y: 0, x0: -1.6, x1: 1.6 },
        ...paralel([-1, 1], 0, 1.5, ['k_1', 'k_2']),
        {
          t: 'rope',
          pts: [
            [0.2, -1.5],
            [0.2, -1.9],
          ],
        },
        blk(0.2, -1.9, r`5\un{kg}`),
      ],
    },
    known: [
      [r`$k_1$, $k_2$`, r`$200\Npm$ dan $300\Npm$, paralel`],
      [r`Beban`, r`$m = 5\un{kg}$, $F = mg = 50\un{N}$; batang tetap mendatar`],
    ],
    asked: [r`(a) $k_p$`, r`(b) $\Delta x$`],
    steps: [
      r`Karena batang tetap mendatar, kedua pegas bertambah panjang <b>sama</b> $\Delta x$. Gaya beban dibagi: $F = k_1\Delta x + k_2\Delta x = (k_1 + k_2)\Delta x$.`,
      r`(a) $k_p = k_1 + k_2 = 200 + 300 = 500\Npm$`,
      r`(b) $\Delta x = \dfrac{F}{k_p} = \dfrac{50}{500} = 0{,}1\un{m} = 10\un{cm}$`,
    ],
    answer: r`(a) $k_p = 500\Npm$; (b) $\Delta x = 10\un{cm}$.`,
    numeric: { value: 500, unit: 'N/m' },
    check: [
      { value: 200 + 300, expect: 500, label: 'k_p' },
      { value: (50 / 500) * 100, expect: 10, label: 'Δx (cm)' },
      { value: 200 * 0.1 + 300 * 0.1, expect: 50, label: 'F₁ + F₂' },
    ],
    quick: r`Pegas 1 menahan $200(0{,}1) = 20\un{N}$ dan pegas 2 menahan $30\un{N}$; jumlahnya $50\un{N}$ = berat beban ✓.`,
    tips: r`Beban harus digantung lebih dekat ke pegas yang lebih kaku ($k_2$), tepat pada $\tfrac{k_2}{k_1 + k_2} = \tfrac35$ jarak antarpegas dari $k_1$. Di titik lain batang akan miring (lihat soal susunan-10).`,
    mistakes: r`Memakai rumus seri ($120\Npm$) atau mengira tiap pegas menahan separuh beban. Pegas yang lebih kaku menahan gaya lebih besar.`,
  },
  {
    id: 'elastisitas-susunan-03',
    sub: 'susunan',
    lv: 2,
    form: 'UR',
    type: 'Campuran: paralel lalu seri',
    src: 'SNBT',
    q: r`Pegas $k_1$ dan $k_2$ disusun paralel dan ujung bawahnya diikat pada batang ringan. Di tengah batang digantungkan pegas $k_3$, dan beban $3\un{kg}$ digantung di ujung bawah $k_3$. Diketahui $k_1 = k_2 = 300\Npm$ dan $k_3 = 600\Npm$. Tentukan (a) konstanta pengganti seluruh susunan, (b) pertambahan panjang total, (c) gaya dan pertambahan panjang setiap pegas. ($g = 10\mss$)`,
    scene: {
      r: [-2.6, 2.6, -3.6, 0.4],
      aria: 'Pegas k1 dan k2 paralel ke batang ringan, lalu pegas k3 di tengah batang, beban 3 kg di bawahnya',
      items: [
        { t: 'ceiling', y: 0, x0: -1.6, x1: 1.6 },
        ...paralel([-0.9, 0.9], 0, 1.3, ['k_1', 'k_2']),
        sp(0, -1.3, -2.6, 'k_3', 'kanan'),
        blk(0, -2.6, r`3\un{kg}`),
      ],
    },
    known: [
      [r`$k_1 = k_2$`, r`$300\Npm$ (paralel)`],
      [r`$k_3$`, r`$600\Npm$ (seri dengan pasangan paralel)`],
      [r`Beban`, r`$F = mg = 30\un{N}$`],
    ],
    asked: [r`(a) $k_\text{tot}$`, r`(b) $\Delta x$ total`, r`(c) $F$ dan $\Delta x$ tiap pegas`],
    steps: [
      r`Selesaikan dari bagian yang paling "dalam". Pasangan paralel: $k_p = k_1 + k_2 = 600\Npm$.`,
      r`(a) $k_p$ seri dengan $k_3$: $\dfrac{1}{k_\text{tot}} = \dfrac{1}{600} + \dfrac{1}{600} \Rightarrow k_\text{tot} = 300\Npm$.`,
      r`(b) $\Delta x = \dfrac{F}{k_\text{tot}} = \dfrac{30}{300} = 0{,}1\un{m} = 10\un{cm}$.`,
      r`(c) $k_3$ menahan seluruh beban: $F_3 = 30\un{N}$, $\Delta x_3 = \dfrac{30}{600} = 0{,}05\un{m} = 5\un{cm}$.`,
      r`Batang ditahan $k_1$ dan $k_2$ yang identik dengan beban di tengah, jadi masing-masing menahan $15\un{N}$: $\Delta x_1 = \Delta x_2 = \dfrac{15}{300} = 0{,}05\un{m} = 5\un{cm}$.`,
    ],
    answer: r`(a) $k_\text{tot} = 300\Npm$; (b) $\Delta x = 10\un{cm}$; (c) $k_1$ dan $k_2$: $15\un{N}$, $5\un{cm}$; $k_3$: $30\un{N}$, $5\un{cm}$.`,
    numeric: { value: 300, unit: 'N/m' },
    check: [
      { value: 1 / (1 / (300 + 300) + 1 / 600), expect: 300, label: 'k_tot' },
      { value: (30 / 300) * 100, expect: 10, label: 'Δx (cm)' },
      { value: (15 / 300) * 100 + (30 / 600) * 100, expect: 10, label: 'Δx₁ + Δx₃ (cm)' },
    ],
    quick: r`Pertambahan panjang total = bagian paralel + $k_3$ = $5 + 5 = 10\un{cm}$ ✓, sama dengan hasil (b).`,
    mistakes: r`Menganggap $k_3$ hanya menahan separuh beban, atau menjumlahkan ketiga konstanta ($1200\Npm$). Pegas yang seri dengan bagian lain selalu menahan gaya penuh.`,
  },
  {
    id: 'elastisitas-susunan-04',
    sub: 'susunan',
    lv: 3,
    form: 'UR',
    type: 'Campuran kompleks lima pegas',
    q: r`Lima pegas disusun seperti gambar: $k_1$ dan $k_2$ paralel ke batang ringan pertama, $k_3$ menghubungkan tengah batang pertama ke tengah batang kedua, lalu $k_4$ dan $k_5$ paralel dari batang kedua ke batang ketiga. Beban $3\un{kg}$ digantung di tengah batang ketiga. Diketahui $k_1 = k_2 = 150\Npm$, $k_3 = 600\Npm$, dan $k_4 = k_5 = 300\Npm$. Tentukan konstanta pengganti, pertambahan panjang total, dan pertambahan panjang tiap bagian. ($g = 10\mss$)`,
    scene: {
      r: [-3.2, 3.2, -4.7, 0.4],
      aria: 'Lima pegas: k1 dan k2 paralel, k3 tunggal di tengah, k4 dan k5 paralel, lalu beban 3 kg',
      items: [
        { t: 'ceiling', y: 0, x0: -1.6, x1: 1.6 },
        ...paralel([-0.9, 0.9], 0, 1.2, ['k_1', 'k_2']),
        sp(0, -1.2, -2.4, 'k_3', 'kanan'),
        ...paralel([-0.9, 0.9], -2.4, 1.2, ['k_4', 'k_5']),
        {
          t: 'rope',
          pts: [
            [0, -3.6],
            [0, -3.85],
          ],
        },
        blk(0, -3.85, r`3\un{kg}`),
      ],
    },
    known: [
      [r`$k_1 = k_2$`, r`$150\Npm$ (paralel)`],
      [r`$k_3$`, r`$600\Npm$`],
      [r`$k_4 = k_5$`, r`$300\Npm$ (paralel)`],
      [r`Beban`, r`$F = mg = 30\un{N}$`],
    ],
    asked: [r`$k_\text{tot}$`, r`$\Delta x$ total`, r`$\Delta x$ tiap bagian`],
    steps: [
      r`Kelompokkan: bagian atas $k_A = k_1 + k_2 = 300\Npm$; bagian tengah $k_B = k_3 = 600\Npm$; bagian bawah $k_C = k_4 + k_5 = 600\Npm$. Ketiga bagian tersusun seri.`,
      r`$\dfrac{1}{k_\text{tot}} = \dfrac{1}{300} + \dfrac{1}{600} + \dfrac{1}{600} = \dfrac{2 + 1 + 1}{600} = \dfrac{4}{600} \Rightarrow k_\text{tot} = 150\Npm$`,
      r`$\Delta x_\text{tot} = \dfrac{F}{k_\text{tot}} = \dfrac{30}{150} = 0{,}2\un{m} = 20\un{cm}$`,
      r`Setiap bagian seri menahan gaya penuh $30\un{N}$: $\Delta x_A = \dfrac{30}{300} = 10\un{cm}$, $\Delta x_B = \dfrac{30}{600} = 5\un{cm}$, $\Delta x_C = \dfrac{30}{600} = 5\un{cm}$.`,
      r`Di dalam bagian paralel yang simetris, tiap pegas menahan setengahnya: $k_1$, $k_2$ masing-masing $15\un{N}$ ($15/150 = 10\un{cm}$), $k_4$, $k_5$ masing-masing $15\un{N}$ ($15/300 = 5\un{cm}$).`,
    ],
    answer: r`$k_\text{tot} = 150\Npm$, $\Delta x_\text{tot} = 20\un{cm}$; bagian atas $10\un{cm}$, $k_3$ $5\un{cm}$, bagian bawah $5\un{cm}$.`,
    numeric: { value: 150, unit: 'N/m' },
    check: [
      { value: 1 / (1 / (150 + 150) + 1 / 600 + 1 / (300 + 300)), expect: 150, label: 'k_tot' },
      { value: (30 / 150) * 100, expect: 20, label: 'Δx (cm)' },
      { value: (15 / 150 + 30 / 600 + 15 / 300) * 100, expect: 20, label: 'jumlah Δx tiap bagian (cm)' },
    ],
    quick: r`$10 + 5 + 5 = 20\un{cm}$ ✓. Hasil $k_\text{tot} = 150\Npm$ lebih kecil daripada bagian terlemah ($300\Npm$), sesuai sifat susunan seri ✓.`,
    tips: r`Strategi umum: ganti setiap kelompok paralel dengan satu pegas setara, lalu gabungkan rantai seri. Ulangi sampai tersisa satu pegas.`,
    mistakes: r`Menganggap $k_1$ seri dengan $k_2$ karena posisinya "berurutan" di gambar. Yang menentukan adalah sambungannya: dua pegas yang ujung atas dan ujung bawahnya terhubung ke titik yang sama adalah paralel.`,
  },
  {
    id: 'elastisitas-susunan-05',
    sub: 'susunan',
    lv: 1,
    form: 'PG',
    type: 'n pegas identik seri vs paralel',
    q: r`Tiga pegas identik, masing-masing berkonstanta $k$, disusun seri seperti gambar (a), lalu disusun paralel seperti gambar (b). Beban yang sama digantungkan pada kedua susunan. Perbandingan pertambahan panjang susunan (a) dan (b) adalah …`,
    opts: [r`$1 : 9$`, r`$1 : 3$`, r`$3 : 1$`, r`$9 : 1$`, r`$1 : 1$`],
    ans: 3,
    scene: {
      aria: 'Kiri: tiga pegas identik disambung seri dengan beban. Kanan: tiga pegas identik paralel ke batang ringan dengan beban yang sama',
      items: [
        { t: 'ceiling', y: 0, x0: -0.9, x1: 0.9 },
        ...seri(0, 0, 3, 1, ['k', 'k', 'k']),
        blk(0, -3, 'm', 0.7, 0.5),
        { t: 'label', p: [0, -3.9], tex: '(a)' },
        { t: 'ceiling', y: 0, x0: 1.8, x1: 4.2 },
        ...paralel([2.2, 3, 3.8], 0, 1),
        blk(3, -1, 'm', 0.7, 0.5),
        { t: 'label', p: [3, -3.9], tex: '(b)' },
      ],
    },
    known: [
      [r`Pegas`, r`tiga pegas identik, masing-masing $k$`],
      [r`Beban`, r`sama, $F$`],
    ],
    asked: [r`$\Delta x_a : \Delta x_b$`],
    steps: [
      r`Seri $n$ pegas identik: $\dfrac{1}{k_s} = \dfrac{n}{k} \Rightarrow k_s = \dfrac{k}{3}$.`,
      r`Paralel $n$ pegas identik: $k_p = nk = 3k$.`,
      r`$\Delta x = F/k_\text{tot}$, jadi $\dfrac{\Delta x_a}{\Delta x_b} = \dfrac{k_p}{k_s} = \dfrac{3k}{k/3} = 9$.`,
    ],
    answer: r`<b>D.</b> $9 : 1$`,
    check: [{ value: 1 / (1 / 3) / (1 / 3), expect: 9, label: 'Δx_a/Δx_b' }],
    quick: r`Seri: tiap pegas meregang $F/k$, total $3F/k$. Paralel: tiap pegas menahan $F/3$, meregang $F/(3k)$. Perbandingannya $9$ ✓.`,
    mistakes: r`Menjawab $3 : 1$ karena hanya memperhitungkan salah satu susunan, atau $1 : 9$ karena membalik perbandingan ($\Delta x$ berbanding terbalik dengan $k$).`,
  },
  {
    id: 'elastisitas-susunan-06',
    sub: 'susunan',
    lv: 2,
    form: 'IS',
    type: 'Pegas dipotong menjadi n bagian sama',
    q: r`Sebuah pegas sepanjang $30\un{cm}$ memiliki konstanta $120\Npm$. Pegas dipotong menjadi tiga bagian yang sama panjang. (a) Berapa konstanta setiap potongan? (b) Bila satu potongan digantungi beban $1{,}8\un{kg}$, berapa pertambahan panjangnya, dan bandingkan dengan pegas utuh yang diberi beban sama. ($g = 10\mss$)`,
    known: [
      [r`$k$ pegas utuh`, r`$120\Npm$, panjang $30\un{cm}$`],
      [r`Jumlah potongan $n$`, r`$3$ (masing-masing $10\un{cm}$)`],
      [r`Beban`, r`$F = mg = 18\un{N}$`],
    ],
    asked: [r`(a) $k'$ potongan`, r`(b) $\Delta x$ potongan vs pegas utuh`],
    steps: [
      r`Pegas utuh dapat dipandang sebagai tiga potongan identik yang tersusun seri: $\dfrac{1}{k} = \dfrac{3}{k'}$.`,
      r`(a) $k' = 3k = 3(120) = 360\Npm$. Secara umum, potongan $1/n$ panjang memiliki $k' = nk$ (sesuai $k = EA/L_0$: $L_0$ makin pendek, $k$ makin besar).`,
      r`(b) Potongan: $\Delta x' = \dfrac{18}{360} = 0{,}05\un{m} = 5\un{cm}$. Pegas utuh: $\Delta x = \dfrac{18}{120} = 0{,}15\un{m} = 15\un{cm}$.`,
      r`Setiap lilitan meregang sama banyak; potongan hanya punya sepertiga lilitan, jadi pertambahan panjangnya sepertiga.`,
    ],
    answer: r`(a) $k' = 360\Npm$; (b) potongan bertambah panjang $5\un{cm}$, sepertiga dari pegas utuh ($15\un{cm}$).`,
    numeric: { value: 360, unit: 'N/m' },
    check: [
      { value: 1 / (1 / 120 / 3), expect: 360, label: "k'" },
      { value: (18 / 360) * 100, expect: 5, label: "Δx' (cm)" },
      { value: (18 / 120) * 100, expect: 15, label: 'Δx utuh (cm)' },
    ],
    quick: r`Tiga potongan disambung seri lagi: $\dfrac{1}{1/360 + 1/360 + 1/360} = 120\Npm$, kembali ke pegas semula ✓.`,
    mistakes: r`Mengira $k$ potongan menjadi $k/3 = 40\Npm$ karena "pegasnya lebih kecil". Pegas yang lebih pendek justru lebih kaku.`,
  },
  {
    id: 'elastisitas-susunan-07',
    sub: 'susunan',
    lv: 3,
    form: 'UR',
    type: 'Pegas dipotong lalu disusun paralel',
    q: r`Pegas dengan konstanta $300\Npm$ dipotong menjadi tiga bagian sama panjang. Ketiga potongan disusun paralel dan menahan beban $5{,}4\un{kg}$ melalui batang ringan, seperti gambar (b). Tentukan (a) konstanta pengganti susunan baru, (b) pertambahan panjangnya, dan (c) perbandingannya dengan pertambahan panjang pegas utuh yang diberi beban sama (gambar a). ($g = 10\mss$)`,
    scene: {
      aria: 'Kiri: pegas utuh panjang dengan beban. Kanan: tiga potongan pendek disusun paralel ke batang ringan dengan beban yang sama',
      items: [
        { t: 'ceiling', y: 0, x0: -0.9, x1: 0.9 },
        { t: 'spring', a: [0, 0], b: [0, -2.7], coils: 15, width: 9, label: 'k' },
        blk(0, -2.7, r`5{,}4\un{kg}`, 0.9, 0.55),
        { t: 'label', p: [0, -3.65], tex: '(a)' },
        { t: 'ceiling', y: 0, x0: 1.8, x1: 4.2 },
        ...paralel([2.2, 3, 3.8], 0, 0.9, ["{k'}", undefined, "{k'}"]),
        blk(3, -0.9, r`5{,}4\un{kg}`, 0.9, 0.55),
        { t: 'label', p: [3, -3.65], tex: '(b)' },
      ],
    },
    known: [
      [r`$k$ pegas utuh`, r`$300\Npm$`],
      [r`$n$`, r`$3$ potongan, disusun paralel`],
      [r`Beban`, r`$F = mg = 54\un{N}$`],
    ],
    asked: [r`(a) $k_p$`, r`(b) $\Delta x$ baru`, r`(c) perbandingan dengan pegas utuh`],
    steps: [
      r`Tiap potongan: $k' = nk = 3(300) = 900\Npm$.`,
      r`(a) Tiga potongan paralel: $k_p = 3k' = 2700\Npm$. Secara umum $k_p = n(nk) = n^2k = 9k$.`,
      r`(b) $\Delta x_p = \dfrac{54}{2700} = 0{,}02\un{m} = 2\un{cm}$.`,
      r`(c) Pegas utuh: $\Delta x = \dfrac{54}{300} = 0{,}18\un{m} = 18\un{cm}$. Perbandingan $\Delta x_p : \Delta x = 2 : 18 = 1 : 9$.`,
    ],
    answer: r`(a) $k_p = 2700\Npm$ ($= 9k$); (b) $\Delta x = 2\un{cm}$; (c) sembilan kali lebih kecil daripada pegas utuh ($18\un{cm}$).`,
    numeric: { value: 2700, unit: 'N/m' },
    check: [
      { value: 3 * (3 * 300), expect: 2700, label: 'k_p' },
      { value: (54 / 2700) * 100, expect: 2, label: 'Δx_p (cm)' },
      { value: (54 / 300) * 100, expect: 18, label: 'Δx utuh (cm)' },
    ],
    quick: r`Dua efek bekerja bersama: memotong membuat tiap potongan $3\times$ lebih kaku, dan memasang paralel membuat beban terbagi tiga. Total $3 \times 3 = 9$ ✓.`,
    mistakes: r`Hanya memperhitungkan susunan paralel ($3 \times 300 = 900\Npm$) dan lupa bahwa tiap potongan sudah lebih kaku daripada pegas semula.`,
  },
  {
    id: 'elastisitas-susunan-08',
    sub: 'susunan',
    lv: 2,
    form: 'UR',
    type: 'Pertambahan panjang tiap pegas dalam susunan seri',
    q: r`Tiga pegas $k_1 = 100\Npm$, $k_2 = 200\Npm$, dan $k_3 = 400\Npm$ disambung seri dan digantungi beban $2\un{kg}$. Massa pegas diabaikan. Tentukan pertambahan panjang setiap pegas, pertambahan panjang total, dan konstanta pengganti. ($g = 10\mss$)`,
    scene: {
      r: [-2.8, 2.8, -4.3, 0.4],
      aria: 'Tiga pegas k1, k2, k3 disambung seri dari langit-langit dengan beban 2 kg di ujung bawah',
      items: [
        { t: 'ceiling', y: 0, x0: -1, x1: 1 },
        ...seri(0, 0, 3, 1.1, ['k_1', 'k_2', 'k_3']),
        blk(0, -3.3, r`2\un{kg}`),
      ],
    },
    known: [
      [r`$k_1, k_2, k_3$`, r`$100$, $200$, $400\Npm$ (seri)`],
      [r`Beban`, r`$F = mg = 20\un{N}$`],
    ],
    asked: [r`$\Delta x_1, \Delta x_2, \Delta x_3$`, r`$\Delta x$ total`, r`$k_s$`],
    steps: [
      r`Pegas ringan: setiap titik sambungan seimbang, jadi ketiga pegas menahan gaya yang <b>sama</b>, $F = 20\un{N}$.`,
      r`$\Delta x_1 = \dfrac{20}{100} = 0{,}20\un{m}$, $\quad\Delta x_2 = \dfrac{20}{200} = 0{,}10\un{m}$, $\quad\Delta x_3 = \dfrac{20}{400} = 0{,}05\un{m}$.`,
      r`$\Delta x_\text{tot} = 20 + 10 + 5 = 35\un{cm}$.`,
      r`$k_s = \dfrac{F}{\Delta x_\text{tot}} = \dfrac{20}{0{,}35} \approx 57{,}1\Npm$. Cocok dengan $\dfrac{1}{k_s} = \dfrac{1}{100} + \dfrac{1}{200} + \dfrac{1}{400} = \dfrac{7}{400}$.`,
    ],
    answer: r`$\Delta x_1 = 20\un{cm}$, $\Delta x_2 = 10\un{cm}$, $\Delta x_3 = 5\un{cm}$; total $35\un{cm}$; $k_s = \tfrac{400}{7} \approx 57{,}1\Npm$.`,
    numeric: { value: 35, unit: 'cm' },
    check: [
      { value: (20 / 100) * 100, expect: 20, label: 'Δx₁ (cm)' },
      { value: (20 / 200) * 100, expect: 10, label: 'Δx₂ (cm)' },
      { value: (20 / 400) * 100, expect: 5, label: 'Δx₃ (cm)' },
      { value: (20 / (1 / (1 / 100 + 1 / 200 + 1 / 400))) * 100, expect: 35, label: 'Δx total (cm)' },
      { value: 1 / (1 / 100 + 1 / 200 + 1 / 400), expect: 57.14, label: 'k_s' },
    ],
    quick: r`Pegas paling lunak ($k_1$) meregang paling jauh, dan $\Delta x_1 : \Delta x_2 : \Delta x_3 = 4 : 2 : 1$, kebalikan dari perbandingan $k$ ✓.`,
    mistakes: r`Membagi beban di antara ketiga pegas (misalnya $20/3\un{N}$ per pegas). Itu ciri susunan paralel; pada susunan seri gayanya sama, pertambahan panjangnya yang dijumlahkan.`,
  },
  {
    id: 'elastisitas-susunan-09',
    sub: 'susunan',
    lv: 2,
    form: 'UR',
    type: 'Gaya pada tiap pegas dalam susunan paralel',
    q: r`Pegas $k_1 = 100\Npm$ dan $k_2 = 300\Npm$ yang sama panjang digantung berjarak $40\un{cm}$ dan ujung bawahnya diikat pada batang ringan. Beban $6\un{kg}$ digantung pada batang sehingga batang tetap mendatar. Tentukan (a) pertambahan panjang pegas, (b) gaya yang ditahan setiap pegas, dan (c) jarak titik gantung beban dari pegas $k_1$. ($g = 10\mss$)`,
    scene: {
      r: [-2.6, 2.6, -2.9, 0.4],
      aria: 'Dua pegas paralel k1 dan k2 berjarak 40 cm, batang ringan mendatar, beban 6 kg digantung lebih dekat ke k2',
      items: [
        { t: 'ceiling', y: 0, x0: -1.6, x1: 1.6 },
        ...paralel([-1, 1], 0, 1.5, ['k_1', 'k_2']),
        {
          t: 'rope',
          pts: [
            [0.5, -1.5],
            [0.5, -1.9],
          ],
        },
        blk(0.5, -1.9, r`6\un{kg}`),
        { t: 'dim', a: [-1, -1.5], b: [1, -1.5], off: 30, label: r`40\un{cm}` },
      ],
    },
    known: [
      [r`$k_1$, $k_2$`, r`$100\Npm$ dan $300\Npm$ (paralel), jarak $d = 0{,}4\un{m}$`],
      [r`Beban`, r`$F = mg = 60\un{N}$, batang mendatar`],
    ],
    asked: [r`(a) $\Delta x$`, r`(b) $F_1$ dan $F_2$`, r`(c) jarak beban dari $k_1$`],
    steps: [
      r`Batang mendatar berarti kedua pegas bertambah panjang sama: $F = (k_1 + k_2)\Delta x$.`,
      r`(a) $\Delta x = \dfrac{60}{100 + 300} = 0{,}15\un{m} = 15\un{cm}$.`,
      r`(b) $F_1 = k_1\Delta x = (100)(0{,}15) = 15\un{N}$; $\quad F_2 = k_2\Delta x = (300)(0{,}15) = 45\un{N}$. Gaya terbagi sebanding dengan $k$.`,
      r`(c) Batang ringan seimbang. Torsi terhadap titik ikat $k_1$: $F_2\,d = F\,x \Rightarrow x = \dfrac{(45)(0{,}4)}{60} = 0{,}3\un{m} = 30\un{cm}$.`,
    ],
    answer: r`(a) $\Delta x = 15\un{cm}$; (b) $F_1 = 15\un{N}$, $F_2 = 45\un{N}$; (c) beban $30\un{cm}$ dari $k_1$ ($10\un{cm}$ dari $k_2$).`,
    numeric: { value: 45, unit: 'N' },
    check: [
      { value: (60 / 400) * 100, expect: 15, label: 'Δx (cm)' },
      { value: (100 * 60) / 400, expect: 15, label: 'F₁' },
      { value: (300 * 60) / 400, expect: 45, label: 'F₂' },
      { value: (300 / 400) * 0.4 * 100, expect: 30, label: 'x (cm)' },
    ],
    quick: r`$F_1 + F_2 = 60\un{N}$ ✓. Torsi terhadap titik beban: $F_1(0{,}3) = 4{,}5 = F_2(0{,}1)$ ✓.`,
    mistakes: r`Mengira kedua pegas menahan $30\un{N}$. Itu hanya benar bila $k_1 = k_2$ dan beban di tengah.`,
  },
  {
    id: 'elastisitas-susunan-10',
    sub: 'susunan',
    lv: 4,
    form: 'UR',
    type: 'Paralel dengan beban tidak di tengah: posisi beban agar batang mendatar',
    src: 'OSN-K',
    q: r`Batang homogen sepanjang $1\un{m}$ bermassa $2\un{kg}$ digantung mendatar pada dua pegas yang sama panjang: $k_1 = 1000\Npm$ di ujung kiri dan $k_2 = 3000\Npm$ di ujung kanan. Beban $10\un{kg}$ akan digantung pada jarak $x$ dari ujung kiri. (a) Tentukan $x$ agar batang tetap mendatar dan pertambahan panjang pegas pada keadaan itu. (b) Bila beban justru digantung di tengah batang, berapa pertambahan panjang tiap pegas dan ujung mana yang lebih rendah? ($g = 10\mss$)`,
    scene: {
      aria: 'Batang homogen 1 m digantung pada pegas k1 di kiri dan k2 di kanan; beban 10 kg digantung pada jarak x dari ujung kiri',
      items: [
        { t: 'ceiling', y: 0, x0: -0.8, x1: 4.8 },
        sp(0, 0, -1.6, 'k_1'),
        sp(4, 0, -1.6, 'k_2', 'kanan'),
        { t: 'rod', a: [0, -1.6], b: [4, -1.6], w: 10, mass: true },
        {
          t: 'rope',
          pts: [
            [3.2, -1.6],
            [3.2, -2.1],
          ],
        },
        blk(3.2, -2.1, r`10\un{kg}`, 0.9, 0.7),
        { t: 'dim', a: [0, -1.6], b: [3.2, -1.6], off: 28, label: 'x' },
        { t: 'force', at: [2, -1.6], vec: [0, -0.7], kind: 'w', label: r`w_b` },
        { t: 'force', at: [3.2, -2.8], vec: [0, -0.8], kind: 'w', label: 'w' },
      ],
    },
    hideFbd: true,
    known: [
      [r`Batang`, r`$L = 1\un{m}$, $w_b = 20\un{N}$ di tengah`],
      [r`Pegas`, r`$k_1 = 1000\Npm$ (kiri), $k_2 = 3000\Npm$ (kanan), panjang awal sama`],
      [r`Beban`, r`$w = 100\un{N}$ pada jarak $x$ dari kiri`],
    ],
    asked: [r`(a) $x$ dan $\Delta x$`, r`(b) $\Delta x_1$, $\Delta x_2$ bila beban di tengah`],
    steps: [
      r`(a) Batang mendatar ⇔ kedua ujung turun sama jauh ⇔ $\Delta x_1 = \Delta x_2 = \Delta x$. Maka $F_1 = k_1\Delta x$ dan $F_2 = k_2\Delta x$.`,
      r`$\Sigma F_y = 0$: $(k_1 + k_2)\Delta x = w_b + w = 120\un{N} \Rightarrow \Delta x = \dfrac{120}{4000} = 0{,}03\un{m} = 3\un{cm}$.`,
      r`Sehingga $F_1 = 1000(0{,}03) = 30\un{N}$ dan $F_2 = 3000(0{,}03) = 90\un{N}$.`,
      r`$\Sigma\tau = 0$ terhadap ujung kiri: $F_2(1) = w_b(0{,}5) + w\,x \Rightarrow 90 = 10 + 100x \Rightarrow x = 0{,}8\un{m}$.`,
      r`(b) Beban di tengah: semua berat bekerja di tengah, sehingga $F_1 = F_2 = 60\un{N}$ (simetris, torsi terhadap tengah).`,
      r`$\Delta x_1 = \dfrac{60}{1000} = 6\un{cm}$ dan $\Delta x_2 = \dfrac{60}{3000} = 2\un{cm}$. Ujung kiri (pegas lunak) turun $4\un{cm}$ lebih jauh; batang miring sekitar $\arctan(0{,}04/1) \approx 2{,}3^\circ$.`,
    ],
    answer: r`(a) $x = 0{,}8\un{m}$ dari ujung kiri, kedua pegas bertambah panjang $3\un{cm}$; (b) $\Delta x_1 = 6\un{cm}$ dan $\Delta x_2 = 2\un{cm}$, ujung kiri lebih rendah.`,
    numeric: { value: 0.8, unit: 'm' },
    check: [
      { value: D10 * 100, expect: 3, label: 'Δx (cm)' },
      { value: X10, expect: 0.8, label: 'x' },
      {
        value: ((WB10 * 0.5 + W10 * X10) / (WB10 + W10)) * (K1_10 + K2_10),
        expect: K2_10,
        label: 'titik berat gabungan di k₂L/(k₁+k₂)',
      },
      { value: (60 / K1_10) * 100, expect: 6, label: 'Δx₁ beban di tengah (cm)' },
      { value: (60 / K2_10) * 100, expect: 2, label: 'Δx₂ beban di tengah (cm)' },
    ],
    quick: r`Titik berat gabungan batang + beban: $\dfrac{20(0{,}5) + 100(0{,}8)}{120} = 0{,}75\un{m}$, tepat $\dfrac{k_2}{k_1 + k_2}L = \tfrac34\un{m}$ ✓. Artinya, yang harus berada di titik itu adalah <b>titik berat total</b>, bukan beban saja.`,
    tips: r`Untuk batang ringan berlaku $x = \dfrac{k_2}{k_1 + k_2}L$: beban lebih dekat ke pegas yang lebih kaku. Berat batang sendiri menggeser jawaban lebih jauh ke arah pegas kaku.`,
    mistakes: r`Memakai $x = \tfrac34\un{m}$ langsung dan melupakan berat batang, atau menganggap beban di tengah membuat batang mendatar karena "simetris". Simetri hilang begitu $k_1 \ne k_2$.`,
  },
  {
    id: 'elastisitas-susunan-11',
    sub: 'susunan',
    lv: 2,
    form: 'JD',
    type: 'Menjodohkan gambar susunan dengan k totalnya',
    q: r`Semua pegas pada gambar identik dengan konstanta $k$, dan batang penghubungnya ringan. Jodohkan setiap susunan (kiri) dengan konstanta penggantinya (kanan).`,
    scene: {
      aria: 'Empat susunan pegas identik: A dua seri; B dua paralel; C dua paralel lalu satu seri; D dua paralel lalu dua paralel lagi',
      r: [-0.9, 10.2, -3.9, 0.9],
      items: [
        { t: 'ceiling', y: 0, x0: -0.7, x1: 9.9 },
        ...seri(0, 0, 2, 1.3),
        blk(0, -2.6, undefined, 0.6, 0.45),
        { t: 'label', p: [0, -3.5], tex: 'A' },
        ...paralel([2.5, 3.5], 0, 1.3),
        blk(3, -1.3, undefined, 0.6, 0.45),
        { t: 'label', p: [3, -3.5], tex: 'B' },
        ...paralel([5.5, 6.5], 0, 1.3),
        sp(6, -1.3, -2.6),
        blk(6, -2.6, undefined, 0.6, 0.45),
        { t: 'label', p: [6, -3.5], tex: 'C' },
        ...paralel([8.5, 9.5], 0, 1.3),
        ...paralel([8.5, 9.5], -1.3, 1.3),
        blk(9, -2.6, undefined, 0.6, 0.45),
        { t: 'label', p: [9, -3.5], tex: 'D' },
      ],
    },
    pairs: [
      [r`Susunan A (dua seri)`, r`$\tfrac12 k$`],
      [r`Susunan B (dua paralel)`, r`$2k$`],
      [r`Susunan C (dua paralel, lalu satu seri)`, r`$\tfrac23 k$`],
      [r`Susunan D (dua paralel, lalu dua paralel lagi)`, r`$k$`],
    ],
    known: [[r`Setiap pegas`, r`konstanta $k$`]],
    asked: [r`Pasangan susunan dan $k_\text{tot}$`],
    steps: [
      r`A: seri, $\dfrac{1}{k_A} = \dfrac{1}{k} + \dfrac{1}{k} \Rightarrow k_A = \tfrac12 k$.`,
      r`B: paralel, $k_B = k + k = 2k$.`,
      r`C: $2k$ seri dengan $k$: $k_C = \dfrac{(2k)(k)}{2k + k} = \tfrac23 k$.`,
      r`D: $2k$ seri dengan $2k$: $k_D = \dfrac{(2k)(2k)}{4k} = k$. Empat pegas, tetapi setara dengan satu pegas!`,
    ],
    answer: r`A → $\tfrac12 k$, B → $2k$, C → $\tfrac23 k$, D → $k$.`,
    check: [
      { value: 1 / (1 + 1), expect: 0.5, label: 'A (×k)' },
      { value: 1 + 1, expect: 2, label: 'B (×k)' },
      { value: 1 / (1 / 2 + 1), expect: 2 / 3, label: 'C (×k)' },
      { value: 1 / (1 / 2 + 1 / 2), expect: 1, label: 'D (×k)' },
    ],
    quick: r`Urutan kekakuan B > D > C > A masuk akal: B paling "pendek dan lebar", A paling "panjang dan sempit".`,
    tips: r`Trik cepat: dua bagian identik seri → setengahnya; dua bagian identik paralel → dua kalinya.`,
    mistakes: r`Menghitung jumlah pegas saja ("empat pegas pasti paling kaku"). Cara pegas disambung lebih menentukan daripada banyaknya.`,
  },
  {
    id: 'elastisitas-susunan-12',
    sub: 'susunan',
    lv: 2,
    form: 'RK',
    type: 'Urutkan k total beberapa susunan',
    q: r`Setiap pegas pada susunan P, Q, R, dan S memiliki konstanta $300\Npm$; batang penghubung ringan. Urutkan konstanta pengganti keempat susunan dari yang <b>terbesar</b>.`,
    opts: [r`P`, r`Q`, r`R`, r`S`],
    ans: [1, 3, 0, 2],
    scene: {
      aria: 'P: dua paralel lalu satu seri. Q: dua paralel. R: tiga seri. S: tiga paralel lalu satu seri',
      r: [-1.2, 10.4, -4.9, 0.9],
      items: [
        { t: 'ceiling', y: 0, x0: -1, x1: 10.2 },
        ...paralel([-0.5, 0.5], 0, 1.2),
        sp(0, -1.2, -2.4),
        blk(0, -2.4, undefined, 0.6, 0.45),
        { t: 'label', p: [0, -4.5], tex: 'P' },
        ...paralel([2.5, 3.5], 0, 1.2),
        blk(3, -1.2, undefined, 0.6, 0.45),
        { t: 'label', p: [3, -4.5], tex: 'Q' },
        ...seri(6, 0, 3, 1.2),
        blk(6, -3.6, undefined, 0.6, 0.45),
        { t: 'label', p: [6, -4.5], tex: 'R' },
        ...paralel([8.4, 9.1, 9.8], 0, 1.2),
        sp(9.1, -1.2, -2.4),
        blk(9.1, -2.4, undefined, 0.6, 0.45),
        { t: 'label', p: [9.1, -4.5], tex: 'S' },
      ],
    },
    known: [[r`Setiap pegas`, r`$k = 300\Npm$`]],
    asked: [r`Urutan $k_\text{tot}$ dari terbesar`],
    steps: [
      r`P: $600$ seri $300$: $k_P = \dfrac{(600)(300)}{900} = 200\Npm$.`,
      r`Q: dua paralel: $k_Q = 600\Npm$.`,
      r`R: tiga seri: $k_R = \dfrac{300}{3} = 100\Npm$.`,
      r`S: $900$ seri $300$: $k_S = \dfrac{(900)(300)}{1200} = 225\Npm$.`,
      r`Urutan: Q ($600$) > S ($225$) > P ($200$) > R ($100$).`,
    ],
    answer: r`Q &gt; S &gt; P &gt; R`,
    check: [
      { value: VAL12[0], expect: 200, label: 'P' },
      { value: VAL12[1], expect: 600, label: 'Q' },
      { value: VAL12[2], expect: 100, label: 'R' },
      { value: VAL12[3], expect: 225, label: 'S' },
    ],
    quick: r`P dan S sama-sama diakhiri satu pegas seri, jadi keduanya pasti di bawah $300\Npm$; S sedikit lebih kaku karena bagian paralelnya lebih kaku ✓.`,
    mistakes: r`Mengira S jauh lebih kaku daripada P karena punya satu pegas lebih banyak. Pegas seri tunggal $300\Npm$ di bawahnya "membatasi" kekakuan keduanya.`,
  },
  {
    id: 'elastisitas-susunan-13',
    sub: 'susunan',
    lv: 2,
    form: 'PB',
    type: 'Pembuktian rumus seri',
    q: r`(a) Buktikan bahwa dua pegas $k_1$ dan $k_2$ yang disusun seri setara dengan satu pegas $k_s$ yang memenuhi $\dfrac{1}{k_s} = \dfrac{1}{k_1} + \dfrac{1}{k_2}$. Sebutkan anggapan yang dipakai. (b) Tunjukkan bahwa $k_s$ selalu lebih kecil daripada $k_1$ maupun $k_2$. (c) Hitung $k_s$ untuk $k_1 = 300\Npm$ dan $k_2 = 600\Npm$.`,
    known: [
      [r`Susunan`, r`$k_1$ di atas, $k_2$ di bawah, beban memberi gaya $F$`],
      [r`Anggapan`, r`pegas ringan (massa diabaikan), keduanya dalam batas hukum Hooke`],
    ],
    asked: [r`Bukti rumus seri`, r`$k_s < k_1$ dan $k_s < k_2$`, r`$k_s$ numerik`],
    steps: [
      r`(a) Tinjau titik sambungan antara $k_1$ dan $k_2$. Titik itu tidak bermassa dan diam, jadi gaya ke atas dari $k_1$ sama dengan gaya ke bawah dari $k_2$. Pegas $k_2$ menahan beban $F$, sehingga $k_1$ juga menahan $F$: <b>gaya pada pegas seri sama</b>.`,
      r`Masing-masing meregang: $\Delta x_1 = \dfrac{F}{k_1}$ dan $\Delta x_2 = \dfrac{F}{k_2}$.`,
      r`Ujung bawah turun sejauh jumlahnya: $\Delta x = \Delta x_1 + \Delta x_2 = F\left(\dfrac{1}{k_1} + \dfrac{1}{k_2}\right)$.`,
      r`Pegas pengganti didefinisikan oleh $F = k_s\Delta x$, yaitu $\Delta x = \dfrac{F}{k_s}$. Bandingkan: $\dfrac{1}{k_s} = \dfrac{1}{k_1} + \dfrac{1}{k_2}$. $\blacksquare$ (Untuk $n$ pegas, jumlahkan $n$ suku.)`,
      r`(b) Karena $\dfrac{1}{k_2} > 0$, maka $\dfrac{1}{k_s} > \dfrac{1}{k_1}$, sehingga $k_s < k_1$. Dengan cara yang sama $k_s < k_2$. Susunan seri lebih lunak daripada pegas terlunaknya.`,
      r`(c) $k_s = \dfrac{k_1k_2}{k_1 + k_2} = \dfrac{(300)(600)}{900} = 200\Npm$.`,
    ],
    answer: r`Gaya pada kedua pegas sama dan pertambahan panjangnya dijumlahkan, sehingga $\dfrac{1}{k_s} = \dfrac{1}{k_1} + \dfrac{1}{k_2}$; $k_s$ lebih kecil daripada setiap $k$; untuk (c) $k_s = 200\Npm$.`,
    check: [{ value: 1 / (1 / 300 + 1 / 600), expect: 200, label: 'k_s' }],
    quick: r`Kasus batas: bila $k_2 \to \infty$ (pegas kedua kaku sekali), $k_s \to k_1$ ✓. Bila $k_1 = k_2 = k$, $k_s = \tfrac12 k$ ✓.`,
    tips: r`Bandingkan dengan paralel: di sana <b>pertambahan panjang</b> yang sama dan <b>gaya</b> yang dijumlahkan, sehingga $k_p = k_1 + k_2$. Rumus seri pegas mirip rumus paralel hambatan listrik, dan sebaliknya.`,
    mistakes: r`Memakai $k_s = \dfrac{k_1k_2}{k_1 + k_2}$ untuk tiga pegas sekaligus. Bentuk "kali per jumlah" hanya berlaku untuk dua pegas.`,
  },
  {
    id: 'elastisitas-susunan-14',
    sub: 'susunan',
    lv: 3,
    form: 'KO',
    type: 'Benda di antara dua pegas ke dinding: setara paralel',
    q: r`Balok di atas lantai licin dihubungkan ke dinding kiri oleh pegas $k_1 = 100\Npm$ dan ke dinding kanan oleh pegas $k_2 = 300\Npm$. Mula-mula balok diam di posisi setimbang, lalu digeser $5\un{cm}$ ke kanan. Sekilas kedua pegas tampak "berurutan" seperti susunan seri. (a) Hitung gaya total pada balok. (b) Jelaskan mengapa susunan ini setara dengan susunan <b>paralel</b>, bukan seri.`,
    scene: {
      aria: 'Balok di lantai licin di antara dua dinding, pegas k1 ke dinding kiri dan pegas k2 ke dinding kanan; balok digeser x ke kanan dari posisi setimbang',
      items: [
        { t: 'floor', y: 0, x0: -0.2, x1: 6.2 },
        { t: 'wall', x: 0, y0: 0, y1: 1.7, side: 'left' },
        { t: 'wall', x: 6, y0: 0, y1: 1.7, side: 'right' },
        { t: 'spring', a: [3.1, 0.25], b: [0, 0.25], coils: 9, width: 7, label: 'k_1' },
        { t: 'spring', a: [6, 0.25], b: [3.9, 0.25], coils: 7, width: 7, label: 'k_2' },
        { t: 'block', c: [3.5, 0.65], w: 0.8, h: 1.3, label: 'm' },
        { t: 'line', a: [3, 0], b: [3, 1.6], dash: true },
        { t: 'dim', a: [3, 1.45], b: [3.5, 1.45], off: 6, label: 'x' },
        { t: 'force', at: [3.1, 0.92], vec: [-0.45, 0], kind: 'F', label: r`F_1` },
        { t: 'force', at: [3.1, 1.2], vec: [-1.35, 0], kind: 'F', label: r`F_2` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$k_1$, $k_2$`, r`$100\Npm$ (kiri), $300\Npm$ (kanan)`],
      [r`Simpangan $x$`, r`$5\un{cm} = 0{,}05\un{m}$ ke kanan`],
    ],
    asked: [r`Gaya total pada balok`, r`Alasan setara paralel`],
    steps: [
      r`(a) Balok bergeser $x$ ke kanan: pegas kiri <b>teregang</b> $x$ dan menarik balok ke kiri, $F_1 = k_1x = 5\un{N}$. Pegas kanan <b>tertekan</b> $x$ dan mendorong balok ke kiri, $F_2 = k_2x = 15\un{N}$.`,
      r`Keduanya searah (ke kiri, menuju posisi setimbang): $F_\text{tot} = -(k_1 + k_2)x = -(400)(0{,}05) = -20\un{N}$.`,
      r`(b) Ciri susunan <b>paralel</b>: kedua pegas mengalami <b>deformasi yang sama</b> (sama-sama $x$) dan gayanya <b>dijumlahkan</b> pada benda. Itu persis yang terjadi di sini, sehingga $k_\text{ef} = k_1 + k_2 = 400\Npm$.`,
      r`Ciri susunan <b>seri</b>: gaya yang sama melewati kedua pegas dan deformasinya dijumlahkan. Di sini gayanya berbeda ($5\un{N}$ dan $15\un{N}$), dan balok tidak "meneruskan" gaya dari satu pegas ke pegas lain karena balok sendiri yang dipercepat. Jadi bukan seri.`,
      r`Bila kedua pegas sudah teregang (atau tertekan) sejak awal, gaya awalnya saling meniadakan di posisi setimbang; <b>perubahan</b> gayanya tetap $-(k_1 + k_2)x$. Hasilnya tidak berubah.`,
    ],
    answer: r`$F_\text{tot} = 20\un{N}$ ke kiri (menuju posisi setimbang). Kedua pegas berubah panjang sama besar $x$ dan gayanya dijumlahkan, sehingga setara paralel dengan $k_\text{ef} = k_1 + k_2 = 400\Npm$.`,
    check: [
      { value: (100 + 300) * 0.05, expect: 20, label: 'F_tot' },
      { value: 100 * 0.05, expect: 5, label: 'F₁' },
      { value: 300 * 0.05, expect: 15, label: 'F₂' },
    ],
    quick: r`Bila $k_2 = 0$ (pegas kanan dilepas), hasilnya kembali ke satu pegas $k_1$ ✓. Untuk getaran, periode balok $T = 2\pi\sqrt{m/(k_1 + k_2)}$, bukan dengan $k_s$.`,
    tips: r`Jangan menilai seri/paralel dari letak gambar. Tanyakan: "Apakah kedua pegas mengalami pertambahan panjang yang sama (paralel) atau gaya yang sama (seri)?"`,
    mistakes: r`Memakai $k_s = \dfrac{k_1k_2}{k_1 + k_2} = 75\Npm$ karena pegas tampak berderet. Itu hanya benar bila kedua pegas disambung langsung satu sama lain, lalu ditarik di ujungnya.`,
  },
  {
    id: 'elastisitas-susunan-15',
    sub: 'susunan',
    lv: 3,
    form: 'DP',
    type: 'Data pegas tunggal, seri, paralel → bandingkan k',
    q: r`Dua pegas identik diuji dalam tiga cara: satu pegas saja (tunggal), keduanya seri, dan keduanya paralel (dengan batang ringan, beban di tengah). Gaya beban dan pertambahan panjang yang terukur:
${tabel15}
(a) Tentukan konstanta pegas setiap susunan dengan regresi linear. (b) Apakah hasilnya sesuai dengan teori $k_s = \tfrac12 k$ dan $k_p = 2k$? Hitung persentase penyimpangannya.`,
    plot: {
      aria: 'Tiga set titik data F terhadap delta x dengan garis regresi: paralel paling curam, tunggal di tengah, seri paling landai',
      x: { label: r`\Delta x`, unit: 'cm', min: 0, max: 22 },
      y: { label: 'F', unit: 'N', min: 0, max: 6 },
      series: [
        { kind: 'scatter', pts: pts15(X15.paralel), color: 'var(--fN)' },
        { kind: 'scatter', pts: pts15(X15.tunggal), color: 'var(--c)' },
        { kind: 'scatter', pts: pts15(X15.seri), color: 'var(--fF)' },
        { kind: 'regression', pts: pts15(X15.paralel), color: 'var(--fN)', label: 'paralel' },
        { kind: 'regression', pts: pts15(X15.tunggal), color: 'var(--c)', label: 'tunggal' },
        { kind: 'regression', pts: pts15(X15.seri), color: 'var(--fF)', label: 'seri' },
      ],
    },
    known: [
      [r`Beban`, r`$F = 1$ sampai $5\un{N}$`],
      [r`Data $\Delta x$`, r`tabel, dalam $\un{cm}$`],
    ],
    asked: [r`$k$ tunggal, seri, paralel`, r`Perbandingan dengan teori`],
    steps: [
      r`(a) Untuk tiap susunan, regresi $F$ terhadap $\Delta x$ (cm) memberi kemiringan dalam $\un{N/cm}$; kalikan 100 untuk $\un{N/m}$.`,
      r`Tunggal: $k \approx ${f(K15.tunggal)}\Npm$. Seri: $k_s \approx ${f(K15.seri)}\Npm$. Paralel: $k_p \approx ${f(K15.paralel)}\Npm$.`,
      r`(b) Teori dari $k$ tunggal: $k_s = \tfrac12(${f(K15.tunggal)}) = ${f(K15.tunggal / 2)}\Npm$ dan $k_p = 2(${f(K15.tunggal)}) = ${f(2 * K15.tunggal)}\Npm$.`,
      r`Penyimpangan seri: $\dfrac{${f(K15.seri)} - ${f(K15.tunggal / 2)}}{${f(K15.tunggal / 2)}} \approx ${f((K15.seri / (K15.tunggal / 2) - 1) * 100, 2)}\%$. Penyimpangan paralel: $\dfrac{${f(K15.paralel)} - ${f(2 * K15.tunggal)}}{${f(2 * K15.tunggal)}} \approx ${f((K15.paralel / (2 * K15.tunggal) - 1) * 100, 2)}\%$.`,
      r`Keduanya di bawah $3\%$, sebanding dengan ketelitian mistar ($\pm0{,}1\un{cm}$ pada pertambahan panjang beberapa cm). Data mendukung teori.`,
    ],
    answer: r`$k \approx ${f(K15.tunggal)}\Npm$, $k_s \approx ${f(K15.seri)}\Npm$ ($\approx \tfrac12 k$), $k_p \approx ${f(K15.paralel)}\Npm$ ($\approx 2k$). Penyimpangan di bawah $3\%$, sesuai teori.`,
    numeric: { value: K15.paralel, unit: 'N/m', tol: 0.03 },
    check: [
      { value: K15.tunggal, expect: 50.5, label: 'k tunggal' },
      { value: K15.seri, expect: 25.3, label: 'k seri' },
      { value: K15.paralel, expect: 98.7, label: 'k paralel' },
      { value: K15.seri / K15.tunggal, expect: 0.501, label: 'k_s/k' },
      { value: K15.paralel / K15.tunggal, expect: 1.957, label: 'k_p/k' },
    ],
    quick: r`Cek kasar pada $F = 5\un{N}$: $5/0{,}099 \approx 50$, $5/0{,}198 \approx 25$, $5/0{,}051 \approx 98\Npm$ ✓.`,
    mistakes: r`Membaca garis paling panjang sebagai pegas paling kaku. Pada grafik $F$–$\Delta x$, yang paling kaku adalah yang paling <b>curam</b> (paralel).`,
  },
];
