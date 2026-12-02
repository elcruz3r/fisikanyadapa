/** Generator kuis elastisitas · hooke. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { BAHAN, gen, n, r } from './common';

const G = 10;

export const GENS: Generator[] = [
  gen('hooke', 'hooke-dx', 'Pertambahan panjang dari F = kΔx', 1, (g) => {
    const k = g.step(100, 800, 50);
    const F = g.step(5, 60, 5);
    const dx = (F / k) * 100; // cm
    return {
      kind: 'num',
      q: r`Pegas dengan konstanta $${n(k)}\Npm$ ditarik gaya $${n(F)}\un{N}$. Berapa pertambahan panjangnya dalam sentimeter?`,
      value: dx,
      unit: 'cm',
      explain: r`$\Delta x = \dfrac{F}{k} = \dfrac{${n(F)}}{${n(k)}} = ${n(dx / 100)}\un{m} = ${n(dx)}\un{cm}$. Hasil dalam meter lalu dikali 100.`,
      params: { k, F },
    };
  }),
  gen('hooke', 'hooke-grafik', 'Konstanta pegas dari titik pada grafik F–Δx', 1, (g) => {
    const k = g.step(50, 600, 25);
    const dx = g.int(2, 10); // cm
    const F = (k * dx) / 100;
    const o = numOptions(g, k, 'N/m', [F / dx, dx / F, F * dx], 4, 3);
    return {
      kind: 'mc',
      q: r`Grafik gaya $F$ terhadap pertambahan panjang $\Delta x$ sebuah pegas berupa garis lurus melalui titik asal dan titik $(${dx}\un{cm};\ ${n(F)}\un{N})$. Konstanta pegasnya adalah …`,
      ...o,
      explain: r`$k$ = kemiringan = $\dfrac{F}{\Delta x} = \dfrac{${n(F)}\un{N}}{${n(dx / 100)}\un{m}} = ${n(k)}\Npm$. Jangan lupa mengubah cm ke m; $\Delta x/F$ adalah kebalikannya.`,
      params: { F, dx },
    };
  }),
  gen('hooke', 'hooke-kawat', 'Kawat sebagai pegas, k = EA/L₀', 3, (g) => {
    const b = g.pick(BAHAN.filter((x) => ['baja', 'tembaga', 'aluminium', 'kuningan'].includes(x.id)));
    const A = g.step(0.5, 4, 0.5); // mm²
    const L = g.step(0.5, 4, 0.5); // m
    const k = (b.E * A * 1e-6) / L / 1000; // kN/m
    return {
      kind: 'num',
      q: r`Kawat ${b.nama.toLowerCase()} sepanjang $${n(L)}\un{m}$ dengan luas penampang $${n(A)}\un{mm^2}$ dianggap sebagai pegas. Modulus Young ${b.nama.toLowerCase()} $${n(b.E / 1e9)}\GPa$ (pendekatan). Berapa konstanta pegasnya dalam $\un{kN/m}$?`,
      value: k,
      unit: 'kN/m',
      explain: r`$k = \dfrac{EA}{L_0} = \dfrac{(${n(b.E / 1e9)}\times10^{9})(${n(A)}\times10^{-6})}{${n(L)}} = ${n(k * 1000)}\Npm = ${n(k)}\un{kN/m}$. Ingat $1\un{mm^2} = 10^{-6}\un{m^2}$.`,
      params: { E: b.E, A, L },
    };
  }),
  gen('hooke', 'hooke-panjang', 'Panjang akhir pegas', 1, (g) => {
    const L0 = g.step(10, 40, 5); // cm
    const k = g.step(100, 500, 50);
    const m = g.step(0.2, 3, 0.2);
    const dx = ((m * G) / k) * 100;
    const Lf = L0 + dx;
    const o = numOptions(g, Lf, 'cm', [dx, ...(L0 - dx > 0 ? [L0 - dx] : []), L0 + (m / k) * 100], 4, 3);
    return {
      kind: 'mc',
      q: r`Pegas yang panjangnya $${n(L0)}\un{cm}$ dan konstantanya $${n(k)}\Npm$ digantung vertikal, lalu diberi beban $${n(m)}\un{kg}$. Panjang pegas sekarang adalah … ($g = 10\mss$)`,
      ...o,
      explain: r`$\Delta x = \dfrac{mg}{k} = \dfrac{${n(m * G)}}{${n(k)}} = ${n(dx)}\un{cm}$, jadi $L = L_0 + \Delta x = ${n(Lf)}\un{cm}$. Yang ditanya panjang akhir, bukan pertambahan panjang.`,
      params: { L0, k, m },
    };
  }),
  gen('hooke', 'hooke-konversi', 'Konversi N/cm → N/m lalu hitung gaya', 2, (g) => {
    const kc = g.step(0.5, 8, 0.5); // N/cm
    const dmm = g.step(5, 60, 5); // mm
    const F = kc * 100 * (dmm / 1000);
    return {
      kind: 'num',
      q: r`Konstanta sebuah pegas $${n(kc)}\un{N/cm}$. Berapa gaya yang diperlukan untuk meregangkannya sejauh $${n(dmm)}\un{mm}$?`,
      value: F,
      unit: 'N',
      explain: r`$k = ${n(kc)}\un{N/cm} = ${n(kc * 100)}\Npm$ dan $\Delta x = ${n(dmm / 1000)}\un{m}$, sehingga $F = k\,\Delta x = ${n(F)}\un{N}$.`,
      params: { kc, dmm },
    };
  }),
  gen('hooke', 'hooke-bs', 'Membandingkan dua pegas (benar–salah)', 2, (g) => {
    const kA = g.step(100, 600, 50);
    let kB = g.step(100, 600, 50);
    while (kA === kB) kB = g.step(100, 600, 50);
    const dxA = g.int(2, 8);
    const dxB = g.int(2, 8);
    const FA = (kA * dxA) / 100;
    const FB = (kB * dxB) / 100;
    const aStiffer = kA > kB;
    return {
      kind: 'bs',
      q: r`Pegas A bertambah panjang $${dxA}\un{cm}$ ketika ditarik $${n(FA)}\un{N}$, sedangkan pegas B bertambah panjang $${dxB}\un{cm}$ ketika ditarik $${n(FB)}\un{N}$. Keduanya masih dalam batas hukum Hooke. Tentukan benar atau salah.`,
      stmts: [
        r`Konstanta pegas A lebih besar daripada pegas B.`,
        r`Pada gaya yang sama, pegas A bertambah panjang lebih banyak daripada pegas B.`,
        r`Bila gaya pada pegas A dijadikan dua kali, konstanta pegas A juga menjadi dua kali.`,
        r`Grafik $F$–$\Delta x$ pegas A lebih curam daripada grafik pegas B.`,
      ],
      ans: [aStiffer, !aStiffer, false, aStiffer],
      explain: r`$k_A = \dfrac{${n(FA)}}{${n(dxA / 100)}} = ${n(kA)}\Npm$ dan $k_B = \dfrac{${n(FB)}}{${n(dxB / 100)}} = ${n(kB)}\Npm$. Pegas ${aStiffer ? 'A' : 'B'} lebih kaku: grafiknya lebih curam dan meregang lebih sedikit pada gaya yang sama. $k$ adalah sifat pegas, tidak berubah karena gaya diubah.`,
      params: { FA, dxA, FB, dxB },
    };
  }),
];
