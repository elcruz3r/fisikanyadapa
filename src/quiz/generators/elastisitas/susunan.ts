/** Generator kuis elastisitas · susunan. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { gen, n, r } from './common';

const G = 10;
const seri = (...ks: number[]) => 1 / ks.reduce((s, k) => s + 1 / k, 0);

/** Susunan pegas identik k: deskripsi dan faktor k_tot/k (semua berbeda). */
const SUSUNAN = [
  { name: 'satu pegas saja', f: 1 },
  { name: 'dua pegas seri', f: 1 / 2 },
  { name: 'tiga pegas seri', f: 1 / 3 },
  { name: 'empat pegas seri', f: 1 / 4 },
  { name: 'dua pegas paralel', f: 2 },
  { name: 'tiga pegas paralel', f: 3 },
  { name: 'empat pegas paralel', f: 4 },
  { name: 'dua pegas paralel, lalu diseri dengan satu pegas', f: 2 / 3 },
  { name: 'tiga pegas paralel, lalu diseri dengan satu pegas', f: 3 / 4 },
] as const;

export const GENS: Generator[] = [
  gen('susunan', 'susunan-seri', 'Konstanta pengganti dua pegas seri', 1, (g) => {
    const k1 = g.step(100, 900, 50);
    const k2 = g.step(100, 900, 50);
    const ks = seri(k1, k2);
    const o = numOptions(g, ks, 'N/m', [k1 + k2, (k1 + k2) / 2, 1 / k1 + 1 / k2], 4, 3);
    return {
      kind: 'mc',
      q: r`Dua pegas dengan konstanta $${n(k1)}\Npm$ dan $${n(k2)}\Npm$ disusun seri. Konstanta pegas penggantinya adalah …`,
      ...o,
      explain: r`$\dfrac{1}{k_s} = \dfrac{1}{${n(k1)}} + \dfrac{1}{${n(k2)}}$, sehingga $k_s = \dfrac{k_1k_2}{k_1 + k_2} = ${n(ks, 3)}\Npm$. Susunan seri lebih lunak daripada pegas terlunaknya; jangan lupa membalik hasil penjumlahan $1/k$.`,
      solution: {
        known: [
          [r`$k_1$`, r`$${n(k1)}\Npm$`],
          [r`$k_2$`, r`$${n(k2)}\Npm$`],
          [r`Susunan`, r`seri`],
        ],
        asked: [r`Konstanta pegas pengganti $k_s$`],
        steps: [
          r`Pada susunan seri kedua pegas menahan gaya yang sama dan pertambahan panjangnya dijumlahkan, sehingga $\dfrac{1}{k_s} = \dfrac{1}{k_1} + \dfrac{1}{k_2}$, atau $k_s = \dfrac{k_1k_2}{k_1 + k_2}$.`,
          r`$k_s = \dfrac{(${n(k1)})(${n(k2)})}{${n(k1)} + ${n(k2)}} = \dfrac{${n(k1 * k2)}}{${n(k1 + k2)}} = ${n(ks, 3)}\Npm$`,
        ],
        answer: r`$k_s = ${n(ks, 3)}\Npm$`,
        quick: r`Susunan seri lebih lunak daripada pegas terlunaknya: $${n(ks, 3)} < ${n(Math.min(k1, k2))}\Npm$ ✓.`,
        mistakes: r`Menjumlahkan $k_1 + k_2$ (itu rumus paralel), atau berhenti di $\tfrac{1}{k_1} + \tfrac{1}{k_2}$ tanpa membaliknya.`,
      },
      params: { k1, k2 },
    };
  }),
  gen('susunan', 'susunan-paralel', 'Pertambahan panjang dua pegas paralel', 2, (g) => {
    const k1 = g.step(100, 600, 50);
    const k2 = g.step(100, 600, 50);
    const m = g.step(0.5, 6, 0.5);
    const dx = ((m * G) / (k1 + k2)) * 100;
    return {
      kind: 'num',
      q: r`Pegas $k_1 = ${n(k1)}\Npm$ dan $k_2 = ${n(k2)}\Npm$ disusun paralel pada batang ringan. Beban $${n(m)}\un{kg}$ digantung sehingga batang tetap mendatar. Berapa pertambahan panjang susunan dalam sentimeter? ($g = 10\mss$)`,
      value: dx,
      unit: 'cm',
      explain: r`$k_p = k_1 + k_2 = ${n(k1 + k2)}\Npm$, $F = mg = ${n(m * G)}\un{N}$, sehingga $\Delta x = \dfrac{F}{k_p} = ${n(dx / 100)}\un{m} = ${n(dx)}\un{cm}$.`,
      solution: {
        known: [
          [r`$k_1$, $k_2$ (paralel)`, r`$${n(k1)}\Npm$ dan $${n(k2)}\Npm$`],
          [r`Massa beban $m$`, r`$${n(m)}\un{kg}$, $g = 10\mss$`],
        ],
        asked: [r`Pertambahan panjang susunan $\Delta x$ (dalam cm)`],
        steps: [
          r`Pada susunan paralel kedua pegas meregang sama jauh dan gayanya dibagi, sehingga $k_p = k_1 + k_2 = ${n(k1)} + ${n(k2)} = ${n(k1 + k2)}\Npm$.`,
          r`Gaya yang ditahan susunan: $F = mg = (${n(m)})(10) = ${n(m * G)}\un{N}$.`,
          r`$\Delta x = \dfrac{F}{k_p} = \dfrac{${n(m * G)}\un{N}}{${n(k1 + k2)}\Npm} = ${n(dx / 100)}\un{m} = ${n(dx)}\un{cm}$`,
        ],
        answer: r`$\Delta x = ${n(dx)}\un{cm}$`,
        quick: r`Dengan satu pegas $k_1$ saja, $\Delta x$ akan $${n(((m * G) / k1) * 100)}\un{cm}$; susunan paralel lebih kaku sehingga $\Delta x$-nya lebih kecil ✓.`,
        mistakes: r`Memakai rumus seri $\tfrac{k_1k_2}{k_1 + k_2}$ untuk susunan paralel, atau lupa mengubah meter ke sentimeter.`,
      },
      params: { k1, k2, m },
    };
  }),
  gen('susunan', 'susunan-campuran', 'Campuran: paralel lalu seri', 2, (g) => {
    const k1 = g.step(100, 400, 50);
    const k2 = g.step(100, 400, 50);
    const k3 = g.step(100, 900, 100);
    const kt = seri(k1 + k2, k3);
    return {
      kind: 'num',
      q: r`Pegas $k_1 = ${n(k1)}\Npm$ dan $k_2 = ${n(k2)}\Npm$ disusun paralel, lalu susunan itu diseri dengan pegas $k_3 = ${n(k3)}\Npm$. Berapa konstanta pegas pengganti seluruh susunan (dalam $\un{N/m}$)?`,
      value: kt,
      unit: 'N/m',
      explain: r`Paralel dulu: $k_p = ${n(k1)} + ${n(k2)} = ${n(k1 + k2)}\Npm$. Lalu seri dengan $k_3$: $k = \dfrac{(${n(k1 + k2)})(${n(k3)})}{${n(k1 + k2)} + ${n(k3)}} = ${n(kt, 3)}\Npm$.`,
      solution: {
        known: [
          [r`$k_1$, $k_2$ (paralel)`, r`$${n(k1)}\Npm$ dan $${n(k2)}\Npm$`],
          [r`$k_3$ (seri dengan pasangan paralel)`, r`$${n(k3)}\Npm$`],
        ],
        asked: [r`Konstanta pegas pengganti seluruh susunan $k$`],
        steps: [
          r`Sederhanakan dari bagian paralel: $k_p = k_1 + k_2 = ${n(k1)} + ${n(k2)} = ${n(k1 + k2)}\Npm$.`,
          r`$k_p$ diseri dengan $k_3$: $k = \dfrac{k_pk_3}{k_p + k_3} = \dfrac{(${n(k1 + k2)})(${n(k3)})}{${n(k1 + k2)} + ${n(k3)}} = ${n(kt, 3)}\Npm$`,
        ],
        answer: r`$k = ${n(kt, 3)}\Npm$`,
        quick: r`Hasil seri harus lebih kecil daripada kedua bagiannya: $${n(kt, 3)} < ${n(Math.min(k1 + k2, k3))}\Npm$ ✓.`,
        mistakes: r`Menyeri $k_1$ dengan $k_2$ lebih dulu, atau menjumlahkan ketiganya langsung tanpa memperhatikan bagian mana yang paralel dan mana yang seri.`,
      },
      params: { k1, k2, k3 },
    };
  }),
  gen('susunan', 'susunan-potong', 'Pegas dipotong (dan disusun paralel)', 3, (g) => {
    const k = g.step(50, 400, 50);
    const nn = g.int(2, 5);
    const par = g.int(0, 1);
    const val = par ? nn * nn * k : nn * k;
    const o = numOptions(g, val, 'N/m', [k / nn, nn * k, nn * nn * k, k / (nn * nn), k], 4, 3);
    return {
      kind: 'mc',
      q: par
        ? r`Pegas dengan konstanta $${n(k)}\Npm$ dipotong menjadi ${nn} bagian sama panjang, lalu semua potongan disusun paralel. Konstanta pegas susunan itu adalah …`
        : r`Pegas dengan konstanta $${n(k)}\Npm$ dipotong menjadi ${nn} bagian sama panjang. Konstanta pegas setiap potongan adalah …`,
      ...o,
      explain: par
        ? r`Tiap potongan $k' = nk = ${n(nn * k)}\Npm$ (lebih pendek, lebih kaku). ${nn} potongan paralel: $k_p = n \cdot nk = n^2k = ${n(val)}\Npm$.`
        : r`Pegas utuh = ${nn} potongan identik seri, jadi $\dfrac{1}{k} = \dfrac{${nn}}{k'}$ dan $k' = ${nn}k = ${n(val)}\Npm$. Potongan yang lebih pendek lebih kaku.`,
      solution: {
        known: [
          [r`Konstanta pegas utuh $k$`, r`$${n(k)}\Npm$`],
          [r`Jumlah potongan $n$`, `${nn} bagian sama panjang`],
          ...(par ? [[r`Susunan`, `semua potongan paralel`] as [string, string]] : []),
        ],
        asked: [par ? r`Konstanta pegas susunan paralel $k_p$` : r`Konstanta pegas setiap potongan $k'$`],
        steps: [
          r`Pegas utuh sama dengan ${nn} potongan identik yang tersambung seri: $\dfrac{1}{k} = \dfrac{${nn}}{k'}$, sehingga $k' = ${nn}k = ${nn}(${n(k)}) = ${n(nn * k)}\Npm$.`,
          ...(par
            ? [r`${nn} potongan disusun paralel: $k_p = ${nn}k' = ${nn}(${n(nn * k)}) = ${n(val)}\Npm$ (yaitu $n^2k$).`]
            : []),
        ],
        answer: par ? r`$k_p = ${n(val)}\Npm$` : r`$k' = ${n(val)}\Npm$`,
        quick: par
          ? r`Potongan lebih pendek lebih kaku, dan paralel menambah kekakuan lagi, jadi $k_p$ jauh lebih besar daripada $k$ ✓.`
          : r`Potongan yang lebih pendek meregang lebih sedikit untuk gaya yang sama, jadi $k' > k$ ✓.`,
        mistakes: r`Mengira potongan pegas lebih lunak sehingga menulis $k' = k/n$.`,
      },
      params: { k, n: nn, par },
    };
  }),
  gen('susunan', 'susunan-dx-seri', 'Pertambahan panjang satu pegas dalam susunan seri', 3, (g) => {
    const k1 = g.step(100, 500, 50);
    let k2 = g.step(100, 500, 50);
    while (k2 === k1) k2 = g.step(100, 500, 50);
    const m = g.step(0.5, 4, 0.5);
    const dx1 = ((m * G) / k1) * 100;
    return {
      kind: 'num',
      q: r`Pegas $k_1 = ${n(k1)}\Npm$ disambung seri dengan pegas $k_2 = ${n(k2)}\Npm$, lalu digantungi beban $${n(m)}\un{kg}$. Berapa pertambahan panjang pegas $k_1$ saja (dalam cm)? ($g = 10\mss$)`,
      value: dx1,
      unit: 'cm',
      explain: r`Pada susunan seri setiap pegas menahan gaya penuh $F = mg = ${n(m * G)}\un{N}$. Maka $\Delta x_1 = \dfrac{F}{k_1} = ${n(dx1 / 100)}\un{m} = ${n(dx1)}\un{cm}$. Nilai $k_2$ tidak memengaruhi $\Delta x_1$.`,
      solution: {
        known: [
          [r`$k_1$`, r`$${n(k1)}\Npm$`],
          [r`$k_2$`, r`$${n(k2)}\Npm$ (seri dengan $k_1$)`],
          [r`Massa beban $m$`, r`$${n(m)}\un{kg}$, $g = 10\mss$`],
        ],
        asked: [r`Pertambahan panjang pegas $k_1$ saja, $\Delta x_1$ (dalam cm)`],
        steps: [
          r`Pada susunan seri setiap pegas menahan gaya penuh: $F_1 = F_2 = mg = (${n(m)})(10) = ${n(m * G)}\un{N}$.`,
          r`$\Delta x_1 = \dfrac{F}{k_1} = \dfrac{${n(m * G)}\un{N}}{${n(k1)}\Npm} = ${n(dx1 / 100)}\un{m} = ${n(dx1)}\un{cm}$`,
        ],
        answer: r`$\Delta x_1 = ${n(dx1)}\un{cm}$`,
        quick: r`Pertambahan panjang total susunan $\Delta x_1 + \Delta x_2 = ${n(dx1 + ((m * G) / k2) * 100)}\un{cm}$, lebih besar daripada $\Delta x_1$ ✓.`,
        mistakes: r`Membagi gaya menjadi dua untuk tiap pegas (itu terjadi pada paralel, bukan seri), atau menghitung $\Delta x$ total dengan $k_s$.`,
      },
      params: { k1, k2, m },
    };
  }),
  gen('susunan', 'susunan-urut', 'Urutkan konstanta pengganti susunan pegas identik', 3, (g) => {
    const k = g.step(100, 600, 100);
    const ids = g.shuffle(SUSUNAN.map((_, i) => i)).slice(0, 4);
    const vals = ids.map((i) => SUSUNAN[i].f * k);
    const ans = ids.map((_, i) => i).sort((a, b) => vals[b] - vals[a]);
    const p: Record<string, number> = { k };
    ids.forEach((id, i) => (p['c' + i] = id));
    return {
      kind: 'order',
      q: r`Setiap pegas identik dengan konstanta $${n(k)}\Npm$ (batang penghubung ringan). Urutkan konstanta pengganti susunan berikut dari yang <b>terbesar</b>.`,
      items: ids.map((i) => SUSUNAN[i].name),
      ans,
      explain: r`Paralel menjumlahkan $k$ ($n$ pegas identik: $nk$), seri menjumlahkan $1/k$ ($n$ pegas identik: $k/n$); pada susunan campuran, hitung bagian paralel dulu lalu seri. Dengan $k = ${n(k)}\Npm$: ${ids.map((id, i) => r`${SUSUNAN[id].name} $= ${n(vals[i], 3)}\Npm$`).join('; ')}. Jadi urutan dari yang terbesar: ${ans.map((i) => SUSUNAN[ids[i]].name).join(' → ')}.`,
      params: p,
    };
  }),
  gen('susunan', 'susunan-multi', 'Sifat susunan seri (PG kompleks)', 3, (g) => {
    const k1 = g.step(100, 600, 100);
    let k2 = g.step(100, 600, 100);
    while (k2 === k1) k2 = g.step(100, 600, 100);
    const fake = g.int(0, 1);
    const ks = seri(k1, k2);
    const shown = fake ? k1 + k2 : ks;
    const ok = [true, false, k1 < k2, !fake, true];
    return {
      kind: 'multi',
      q: r`Pegas $k_1 = ${n(k1)}\Npm$ dan $k_2 = ${n(k2)}\Npm$ disambung seri lalu diberi beban. Pilih <b>semua</b> pernyataan yang benar.`,
      opts: [
        r`Gaya yang ditahan $k_1$ sama dengan gaya yang ditahan $k_2$.`,
        r`Pertambahan panjang $k_1$ sama dengan pertambahan panjang $k_2$.`,
        r`Pegas $k_1$ bertambah panjang lebih banyak daripada pegas $k_2$.`,
        r`Konstanta pengganti susunan $${n(shown, 3)}\Npm$.`,
        r`Konstanta pengganti lebih kecil daripada $${n(Math.min(k1, k2))}\Npm$.`,
      ],
      ans: ok.map((v, i) => (v ? i : -1)).filter((i) => i >= 0),
      explain: r`(1) Pada susunan seri gaya diteruskan dari satu pegas ke pegas berikutnya, jadi gayanya sama: benar. (2) $\Delta x = F/k$ dan $k_1 \ne k_2$, jadi pertambahan panjangnya berbeda: salah. (3) Pegas yang lebih lunak (${k1 < k2 ? '$k_1$' : '$k_2$'}) bertambah panjang lebih banyak, jadi pernyataan 3 ${k1 < k2 ? 'benar' : 'salah'}. (4) $k_s = \dfrac{k_1k_2}{k_1 + k_2} = \dfrac{(${n(k1)})(${n(k2)})}{${n(k1 + k2)}} = ${n(ks, 3)}\Npm$, jadi pernyataan 4 ${fake ? r`salah ($${n(shown, 3)}\Npm$ adalah hasil rumus paralel)` : 'benar'}. (5) $k_s = ${n(ks, 3)}\Npm$ lebih kecil daripada pegas terlunak $${n(Math.min(k1, k2))}\Npm$: benar.`,
      params: { k1, k2, fake },
    };
  }),
];
