/** Generator kuis elastisitas · getaran. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { gen, n, r } from './common';

const TWO_PI = 2 * Math.PI;

/** Faktor pengali "bersih" beserta teksnya. */
const FACTORS = [
  { v: 0.25, tex: r`\tfrac14` },
  { v: 0.5, tex: r`\tfrac12` },
  { v: 2, tex: '2' },
  { v: 3, tex: '3' },
  { v: 4, tex: '4' },
  { v: 9, tex: '9' },
] as const;

export const GENS: Generator[] = [
  gen('getaran', 'getaran-periode', 'Periode dan frekuensi getaran pegas', 1, (g) => {
    const m = g.step(0.1, 2, 0.1);
    const k = g.step(10, 400, 10);
    const T = TWO_PI * Math.sqrt(m / k);
    const askF = g.sign() > 0;
    const value = askF ? 1 / T : T;
    return {
      kind: 'num',
      q: r`Beban bermassa $${n(m * 1000)}\un{g}$ digantung pada pegas dengan konstanta $${n(k)}\Npm$ lalu digetarkan. Berapa ${askF ? 'frekuensi' : 'periode'} getarannya?`,
      value,
      unit: askF ? 'Hz' : 's',
      explain: r`$T = 2\pi\sqrt{m/k} = 2\pi\sqrt{${n(m)}/${n(k)}} = ${n(T, 3)}\un{s}$${askF ? r`, sehingga $f = 1/T = ${n(1 / T, 3)}\un{Hz}$` : ''}. Massa diubah ke kilogram dulu.`,
      solution: {
        known: [
          [r`Massa beban $m$`, r`$${n(m * 1000)}\un{g} = ${n(m)}\un{kg}$`],
          [r`Konstanta pegas $k$`, r`$${n(k)}\Npm$`],
        ],
        asked: [askF ? r`Frekuensi getaran $f$` : r`Periode getaran $T$`],
        steps: [
          r`Periode getaran beban pada pegas: $T = 2\pi\sqrt{\dfrac{m}{k}}$ (massa dalam kg).`,
          r`$T = 2\pi\sqrt{\dfrac{${n(m)}\un{kg}}{${n(k)}\Npm}} = 2\pi(${n(Math.sqrt(m / k), 3)}\un{s}) = ${n(T, 3)}\un{s}$`,
          ...(askF
            ? [
                r`Frekuensi adalah kebalikan periode: $f = \dfrac{1}{T} = \dfrac{1}{${n(T, 3)}\un{s}} = ${n(1 / T, 3)}\un{Hz}$`,
              ]
            : []),
        ],
        answer: askF ? r`$f = ${n(1 / T, 3)}\un{Hz}$` : r`$T = ${n(T, 3)}\un{s}$`,
        quick: r`Satuan: $\sqrt{\un{kg}/(\un{N/m})} = \sqrt{\un{s^2}} = \un{s}$ ✓.${askF ? r` Cek $fT = 1$.` : ''}`,
        mistakes: r`Memasukkan massa dalam gram sehingga $T$ menjadi $\sqrt{1000} \approx 31{,}6$ kali terlalu besar, atau lupa menarik akar.`,
      },
      params: { m, k, askF: askF ? 1 : 0 },
    };
  }),
  gen('getaran', 'getaran-susunan', 'Periode beban pada susunan pegas', 2, (g) => {
    const k1 = g.step(20, 200, 10);
    const k2 = g.step(20, 200, 10);
    const m = g.step(0.2, 2, 0.1);
    const seri = g.sign() > 0;
    const ks = (k1 * k2) / (k1 + k2);
    const kp = k1 + k2;
    const T = TWO_PI * Math.sqrt(m / (seri ? ks : kp));
    const other = TWO_PI * Math.sqrt(m / (seri ? kp : ks));
    const noRoot = (TWO_PI * m) / (seri ? ks : kp);
    const o = numOptions(g, T, 's', [other, noRoot, TWO_PI * Math.sqrt(m / k1)], 4, 3);
    return {
      kind: 'mc',
      q: r`Dua pegas $k_1 = ${n(k1)}\Npm$ dan $k_2 = ${n(k2)}\Npm$ disusun <b>${seri ? 'seri' : 'paralel'}</b> lalu digantungi beban $${n(m)}\un{kg}$. Periode getaran beban adalah …`,
      ...o,
      explain: r`${seri ? r`Seri: $k_s = \dfrac{k_1k_2}{k_1 + k_2} = ${n(ks, 4)}\Npm$` : r`Paralel: $k_p = k_1 + k_2 = ${n(kp)}\Npm$`}. $T = 2\pi\sqrt{m/k} = ${n(T, 3)}\un{s}$.`,
      solution: {
        known: [
          [r`$k_1$, $k_2$`, r`$${n(k1)}\Npm$ dan $${n(k2)}\Npm$, disusun ${seri ? 'seri' : 'paralel'}`],
          [r`Massa beban $m$`, r`$${n(m)}\un{kg}$`],
        ],
        asked: [r`Periode getaran $T$`],
        steps: [
          seri
            ? r`Konstanta pengganti seri: $k_s = \dfrac{k_1k_2}{k_1 + k_2} = \dfrac{(${n(k1)})(${n(k2)})}{${n(k1 + k2)}} = ${n(ks, 4)}\Npm$.`
            : r`Konstanta pengganti paralel: $k_p = k_1 + k_2 = ${n(k1)} + ${n(k2)} = ${n(kp)}\Npm$.`,
          r`$T = 2\pi\sqrt{\dfrac{m}{k}} = 2\pi\sqrt{\dfrac{${n(m)}\un{kg}}{${n(seri ? ks : kp, 4)}\Npm}} = ${n(T, 3)}\un{s}$`,
        ],
        answer: r`$T = ${n(T, 3)}\un{s}$`,
        quick: seri
          ? r`Susunan seri lebih lunak daripada paralel, jadi periodenya lebih lama daripada bila disusun paralel ($${n(other, 3)}\un{s}$) ✓.`
          : r`Susunan paralel lebih kaku daripada seri, jadi periodenya lebih singkat daripada bila disusun seri ($${n(other, 3)}\un{s}$) ✓.`,
        mistakes: r`Tertukar rumus seri dan paralel, atau lupa menarik akar ($2\pi m/k$).`,
      },
      params: { k1, k2, m, seri: seri ? 1 : 0 },
    };
  }),
  gen('getaran', 'getaran-rasio', 'Perbandingan periode bila m dan k diubah', 2, (g) => {
    const fm = g.pick(FACTORS);
    let fk = g.pick(FACTORS);
    while (fk.v === fm.v) fk = g.pick(FACTORS);
    const ratio = Math.sqrt(fm.v / fk.v);
    const o = numOptions(g, ratio, '', [fm.v / fk.v, Math.sqrt(fk.v / fm.v), fk.v / fm.v], 4, 3);
    return {
      kind: 'mc',
      q: r`Beban $m$ pada pegas $k$ bergetar dengan periode $T$. Massa beban dijadikan $${fm.tex}m$ dan pegas diganti pegas lain yang konstantanya $${fk.tex}k$. Periode baru $T' = c\,T$ dengan $c$ sama dengan …`,
      ...o,
      explain: r`$\dfrac{T'}{T} = \sqrt{\dfrac{m'/m}{k'/k}} = \sqrt{\dfrac{${fm.tex}}{${fk.tex}}} = ${n(ratio, 3)}$. Periode sebanding dengan akar massa dan berbanding terbalik dengan akar $k$.`,
      solution: {
        known: [
          [r`Massa baru`, r`$m' = ${fm.tex}m$`],
          [r`Konstanta pegas baru`, r`$k' = ${fk.tex}k$`],
        ],
        asked: [r`Faktor $c = T'/T$`],
        steps: [
          r`$T = 2\pi\sqrt{m/k}$, jadi $T \propto \sqrt{\dfrac{m}{k}}$ dan $2\pi$ saling menghilangkan saat dibandingkan.`,
          r`$\dfrac{T'}{T} = \sqrt{\dfrac{m'/m}{k'/k}} = \sqrt{\dfrac{${fm.tex}}{${fk.tex}}} = \sqrt{${n(fm.v / fk.v, 4)}} = ${n(ratio, 3)}$`,
        ],
        answer: r`$c = ${n(ratio, 3)}$`,
        quick: r`Massa lebih besar memperlambat getaran, pegas lebih kaku mempercepatnya. Di sini $m'/k'$ ${fm.v > fk.v ? 'bertambah' : 'berkurang'}, jadi $c ${fm.v > fk.v ? '>' : '<'} 1$ ✓.`,
        mistakes: r`Lupa menarik akar sehingga menjawab $${n(fm.v / fk.v, 3)}$, atau membalik perbandingan menjadi $\sqrt{k'/m'}$.`,
      },
      params: { fm: fm.v, fk: fk.v },
    };
  }),
  gen('getaran', 'getaran-potong', 'Pegas dipotong: periode baru', 3, (g) => {
    const T0 = g.step(0.4, 2.4, 0.2);
    const N = g.int(2, 6);
    const par = g.sign() > 0;
    // satu potongan: k' = Nk; semua potongan paralel: k' = N²k
    const T = par ? T0 / N : T0 / Math.sqrt(N);
    return {
      kind: 'num',
      q: r`Beban yang digantung pada sebuah pegas bergetar dengan periode $${n(T0)}\un{s}$. Pegas dipotong menjadi ${N} bagian sama panjang, lalu ${par ? `<b>semua</b> potongan disusun paralel` : `<b>satu</b> potongan dipakai`} untuk menggantung beban yang sama. Berapa periode getarannya sekarang?`,
      value: T,
      unit: 's',
      explain: par
        ? r`Tiap potongan $k' = ${N}k$; ${N} potongan paralel: $k_p = ${N}\cdot${N}k = ${N * N}k$. $T = T_0/\sqrt{${N * N}} = ${n(T, 3)}\un{s}$.`
        : r`Satu potongan $k' = ${N}k$ (lebih kaku). $T = T_0/\sqrt{${N}} = ${n(T, 3)}\un{s}$.`,
      solution: {
        known: [
          [r`Periode awal $T_0$`, r`$${n(T0)}\un{s}$`],
          [r`Pegas dipotong`, `${N} bagian sama panjang`],
          [r`Yang dipakai`, par ? `semua potongan, paralel` : `satu potongan`],
        ],
        asked: [r`Periode baru $T$`],
        steps: [
          r`Pegas utuh = ${N} potongan identik tersusun seri, jadi tiap potongan $k' = ${N}k$ (lebih pendek, lebih kaku).`,
          ...(par ? [r`${N} potongan paralel: $k_\text{baru} = ${N}k' = ${N * N}k$.`] : []),
          r`Massa tetap, $T \propto \dfrac{1}{\sqrt{k}}$: $T = \dfrac{T_0}{\sqrt{${par ? N * N : N}}} = \dfrac{${n(T0)}\un{s}}{${n(Math.sqrt(par ? N * N : N), 3)}} = ${n(T, 3)}\un{s}$`,
        ],
        answer: r`$T = ${n(T, 3)}\un{s}$`,
        quick: r`Pegas baru lebih kaku daripada pegas utuh, jadi periodenya harus lebih singkat dari $${n(T0)}\un{s}$ ✓.`,
        mistakes: r`Mengira potongan pegas lebih lunak ($k/${N}$) sehingga periodenya justru membesar.`,
      },
      params: { T0, N, par: par ? 1 : 0 },
    };
  }),
  gen('getaran', 'getaran-konsep', 'Faktor yang memengaruhi periode (benar–salah)', 2, (g) => {
    const a = g.int(2, 4);
    const b = g.pick([4, 9, 16] as const);
    const wrongMass = g.sign() > 0;
    const shown = wrongMass ? b : Math.sqrt(b);
    return {
      kind: 'bs',
      q: r`Sebuah beban bergetar pada ujung pegas vertikal. Tentukan benar atau salah setiap pernyataan.`,
      stmts: [
        r`Jika simpangan awal dijadikan ${a} kali, periodenya juga menjadi ${a} kali.`,
        r`Jika percobaan yang sama dilakukan di Bulan ($g$ lebih kecil), periodenya tetap.`,
        r`Jika massa beban dijadikan ${b} kali, periodenya menjadi ${shown} kali.`,
        r`Jika pegas diganti pegas yang lebih kaku, frekuensinya bertambah.`,
      ],
      ans: [false, true, !wrongMass, true],
      explain: r`Gunakan $T = 2\pi\sqrt{m/k}$. (1) Rumus ini tidak memuat simpangan (amplitudo), jadi periodenya tetap: pernyataan 1 salah. (2) Rumus ini juga tidak memuat $g$; gravitasi hanya menggeser posisi setimbang beban, jadi di Bulan periodenya sama: pernyataan 2 benar. (3) Massa ${b} kali membuat periode $\sqrt{${b}} = ${Math.sqrt(b)}$ kali, jadi pernyataan 3 ${wrongMass ? 'salah' : 'benar'}. (4) Pegas lebih kaku ($k$ besar) membuat $T$ lebih kecil sehingga $f = 1/T$ bertambah: pernyataan 4 benar.`,
      params: { a, b, wrongMass: wrongMass ? 1 : 0 },
    };
  }),
];
