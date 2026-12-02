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
      solution: {
        known: [
          [r`Konstanta pegas $k$`, r`$${n(k)}\Npm$`],
          [r`Gaya tarik $F$`, r`$${n(F)}\un{N}$`],
        ],
        asked: [r`Pertambahan panjang $\Delta x$ (dalam cm)`],
        steps: [
          r`Hukum Hooke: $F = k\,\Delta x$, sehingga $\Delta x = \dfrac{F}{k}$.`,
          r`$\Delta x = \dfrac{${n(F)}\un{N}}{${n(k)}\Npm} = ${n(dx / 100)}\un{m}$`,
          r`Ubah ke sentimeter: $${n(dx / 100)}\un{m} \times 100 = ${n(dx)}\un{cm}$`,
        ],
        answer: r`$\Delta x = ${n(dx)}\un{cm}$`,
        quick: r`Cek balik: $k\,\Delta x = (${n(k)})(${n(dx / 100)}) \approx ${n(F)}\un{N}$ ✓. Satuan $\un{N}/(\un{N/m}) = \un{m}$.`,
        mistakes: r`Mengalikan $F$ dengan $k$ atau menghitung $k/F$, dan lupa bahwa hasil $F/k$ masih dalam meter.`,
      },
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
      solution: {
        known: [[r`Titik pada grafik`, r`$\Delta x = ${dx}\un{cm} = ${n(dx / 100)}\un{m}$, $F = ${n(F)}\un{N}$`]],
        asked: [r`Konstanta pegas $k$`],
        steps: [
          r`Grafik lurus melalui titik asal berarti $F = k\,\Delta x$; konstanta pegas adalah kemiringan grafik.`,
          r`$k = \dfrac{F}{\Delta x} = \dfrac{${n(F)}\un{N}}{${n(dx / 100)}\un{m}} = ${n(k)}\Npm$`,
        ],
        answer: r`$k = ${n(k)}\Npm$`,
        quick: r`Satuan $\un{N}/\un{m}$ ✓. Cek balik: $k\,\Delta x = (${n(k)})(${n(dx / 100)}) = ${n(F)}\un{N}$.`,
        mistakes: r`Memakai $\Delta x = ${dx}$ (cm) langsung sehingga $k$ 100 kali terlalu kecil, atau membalik menjadi $\Delta x/F$.`,
      },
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
      solution: {
        known: [
          [r`Modulus Young $E$`, r`$${n(b.E / 1e9)}\GPa = ${n(b.E / 1e9)}\times10^{9}\Pa$ (pendekatan)`],
          [r`Luas penampang $A$`, r`$${n(A)}\un{mm^2} = ${n(A)}\times10^{-6}\un{m^2}$`],
          [r`Panjang $L_0$`, r`$${n(L)}\un{m}$`],
        ],
        asked: [r`Konstanta pegas kawat $k$ (dalam $\un{kN/m}$)`],
        steps: [
          r`Dari $E = \dfrac{F/A}{\Delta L/L_0}$ diperoleh $F = \left(\dfrac{EA}{L_0}\right)\Delta L$. Bentuknya sama dengan $F = k\,\Delta x$, jadi $k = \dfrac{EA}{L_0}$.`,
          r`$k = \dfrac{(${n(b.E / 1e9)}\times10^{9}\Pa)(${n(A)}\times10^{-6}\un{m^2})}{${n(L)}\un{m}} = ${n(k * 1000)}\Npm$`,
          r`$k = ${n(k * 1000)}\Npm \div 1000 = ${n(k)}\un{kN/m}$`,
        ],
        answer: r`$k = ${n(k)}\un{kN/m}$`,
        quick: r`Kawat logam sangat kaku: $k$ ribuan kali lebih besar daripada pegas spiral biasa (ratusan $\un{N/m}$) ✓.`,
        mistakes: r`Lupa $1\un{mm^2} = 10^{-6}\un{m^2}$, atau lupa membagi 1000 saat mengubah $\un{N/m}$ ke $\un{kN/m}$.`,
      },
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
      solution: {
        known: [
          [r`Panjang awal $L_0$`, r`$${n(L0)}\un{cm}$`],
          [r`Konstanta pegas $k$`, r`$${n(k)}\Npm$`],
          [r`Massa beban $m$`, r`$${n(m)}\un{kg}$, $g = 10\mss$`],
        ],
        asked: [r`Panjang pegas setelah diberi beban $L$`],
        steps: [
          r`Saat beban diam, gaya pegas mengimbangi berat: $k\,\Delta x = mg = (${n(m)})(10) = ${n(m * G)}\un{N}$.`,
          r`$\Delta x = \dfrac{mg}{k} = \dfrac{${n(m * G)}\un{N}}{${n(k)}\Npm} = ${n(dx / 100)}\un{m} = ${n(dx)}\un{cm}$`,
          r`$L = L_0 + \Delta x = ${n(L0)}\un{cm} + ${n(dx)}\un{cm} = ${n(Lf)}\un{cm}$`,
        ],
        answer: r`$L = ${n(Lf)}\un{cm}$`,
        quick: r`Pegas teregang, jadi panjang akhir harus lebih besar dari $${n(L0)}\un{cm}$ ✓.`,
        mistakes: r`Menjawab pertambahan panjang $\Delta x$ saja, atau menjumlahkan $L_0$ dalam cm dengan $\Delta x$ yang masih dalam meter.`,
      },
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
      solution: {
        known: [
          [r`Konstanta pegas $k$`, r`$${n(kc)}\un{N/cm} = ${n(kc * 100)}\Npm$`],
          [r`Regangan pegas $\Delta x$`, r`$${n(dmm)}\un{mm} = ${n(dmm / 1000)}\un{m}$`],
        ],
        asked: [r`Gaya $F$ yang diperlukan`],
        steps: [
          r`Samakan satuan: $1\un{N/cm} = 100\Npm$ (1 m = 100 cm), jadi $k = ${n(kc * 100)}\Npm$; $\Delta x = ${n(dmm)}\un{mm} = ${n(dmm / 1000)}\un{m}$.`,
          r`Hukum Hooke: $F = k\,\Delta x = (${n(kc * 100)}\Npm)(${n(dmm / 1000)}\un{m}) = ${n(F)}\un{N}$`,
        ],
        answer: r`$F = ${n(F)}\un{N}$`,
        quick: r`Cara lain dengan sentimeter: $\Delta x = ${n(dmm / 10)}\un{cm}$, $F = (${n(kc)}\un{N/cm})(${n(dmm / 10)}\un{cm}) = ${n(F)}\un{N}$ ✓.`,
        mistakes: r`Mengubah $\un{N/cm}$ ke $\un{N/m}$ dengan membagi 100 (seharusnya dikali 100), atau memakai $\Delta x$ dalam mm.`,
      },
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
      explain: r`Hitung dulu $k = F/\Delta x$: $k_A = \dfrac{${n(FA)}}{${n(dxA / 100)}} = ${n(kA)}\Npm$ dan $k_B = \dfrac{${n(FB)}}{${n(dxB / 100)}} = ${n(kB)}\Npm$. (1) $k_A ${aStiffer ? '>' : '<'} k_B$, jadi pernyataan 1 ${aStiffer ? 'benar' : 'salah'}. (2) Pada gaya sama $\Delta x = F/k$, sehingga pegas yang $k$-nya lebih kecil (pegas ${aStiffer ? 'B' : 'A'}) meregang lebih banyak: pernyataan 2 ${aStiffer ? 'salah' : 'benar'}. (3) $k$ adalah sifat pegas; menggandakan gaya hanya menggandakan $\Delta x$, jadi pernyataan 3 salah. (4) Kemiringan grafik $F$–$\Delta x$ sama dengan $k$, jadi grafik pegas ${aStiffer ? 'A' : 'B'} lebih curam: pernyataan 4 ${aStiffer ? 'benar' : 'salah'}.`,
      params: { FA, dxA, FB, dxB },
    };
  }),
];
