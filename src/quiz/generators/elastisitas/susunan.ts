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
      explain: r`Nilainya (sesuai urutan pilihan): ${vals.map((v) => r`$${n(v, 3)}\Npm$`).join(', ')}. Paralel menjumlahkan $k$, seri menjumlahkan $1/k$.`,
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
      explain: r`Pada susunan seri gayanya sama, sedangkan $\Delta x = F/k$ lebih besar pada pegas yang lebih lunak (${k1 < k2 ? '$k_1$' : '$k_2$'}). $k_s = \dfrac{k_1k_2}{k_1 + k_2} = ${n(ks, 3)}\Npm$, lebih kecil daripada pegas terlunak.`,
      params: { k1, k2, fake },
    };
  }),
];
