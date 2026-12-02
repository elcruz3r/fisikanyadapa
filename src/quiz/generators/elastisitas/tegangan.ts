/** Generator kuis elastisitas · tegangan (σ, ε, E, ΔL, perbandingan kawat, diameter minimum). */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { BAHAN, bahan, gen, n, r } from './common';

const G = 10;
/** Logam yang punya batas elastis di tabel (dipakai agar soal tetap di daerah Hooke). */
const LOGAM = ['baja', 'tembaga', 'kuningan', 'aluminium'].map(bahan);
/** Bahan untuk soal beban maksimum (tegangan patah). */
const PATAH = BAHAN.filter((b) => ['baja', 'besi', 'tembaga', 'kuningan', 'aluminium', 'nilon'].includes(b.id));
/** Sebutan benda tarik: tali untuk nilon, kawat untuk logam. */
const benda = (id: string) => (id === 'nilon' ? 'tali' : 'kawat');
/** Klaim faktor perubahan sebagai frasa. */
const jadi = (x: number) => (x === 1 ? 'tidak berubah' : r`menjadi $${fac(x)}$ kali semula`);

/** Luas penampang (m²) dari diameter dalam mm. */
const luasMm = (dmm: number) => (Math.PI * (dmm * 1e-3) ** 2) / 4;
const GPa = (pa: number) => pa / 1e9;
/** Faktor perbandingan sebagai TeX: 2 → `2`, 0,25 → `\tfrac14`. */
const fac = (x: number) => (x >= 1 ? n(x) : r`\tfrac{1}{${n(1 / x)}}`);
/** Kata kunci benar/salah untuk pembahasan. */
const bs = (ok: boolean) => (ok ? 'benar' : 'salah');

export const GENS: Generator[] = [
  gen('tegangan', 'tegangan-sigma', 'Tegangan kawat σ = F/A', 1, (g) => {
    const d = g.pick([1, 1.5, 2, 2.5, 3]);
    // beban dibatasi agar σ ≤ batas elastis baja (2,5 × 10⁸ Pa, pendekatan)
    const mmax = Math.floor((bahan('baja').luluh! * luasMm(d)) / G / 5) * 5;
    const m = g.step(5, mmax, 5);
    const F = m * G;
    const sigma = F / luasMm(d);
    const o = numOptions(g, sigma, 'Pa', [sigma / 4, sigma * 1e-6, sigma * 4], 4, 3);
    return {
      kind: 'mc',
      q: r`Kawat baja berdiameter $${n(d)}\un{mm}$ menahan beban bermassa $${n(m)}\un{kg}$ ($g = 10\mss$). Tegangan pada kawat adalah …`,
      ...o,
      explain: r`$F = mg = ${n(F)}\un{N}$, $A = \tfrac14\pi d^2 = \tfrac14\pi(${n(d)}\times10^{-3})^2 = ${n(luasMm(d), 3)}\un{m^2}$, sehingga $\sigma = F/A = ${n(sigma, 3)}\Pa$. Pakai jari-jari $r = d/2$ dan ubah $\un{mm^2}$ ke $\un{m^2}$ ($\times10^{-6}$).`,
      solution: {
        known: [
          [r`Diameter kawat $d$`, r`$${n(d)}\un{mm} = ${n(d)}\times10^{-3}\un{m}$`],
          [r`Massa beban $m$`, r`$${n(m)}\un{kg}$`],
          [r`Percepatan gravitasi $g$`, r`$10\mss$`],
        ],
        asked: [r`Tegangan $\sigma$ pada kawat`],
        steps: [
          r`Gaya tarik pada kawat sama dengan berat beban: $F = mg = (${n(m)}\un{kg})(10\mss) = ${n(F)}\un{N}$.`,
          r`Luas penampang lingkaran: $A = \tfrac14\pi d^2 = \tfrac14\pi(${n(d)}\times10^{-3}\un{m})^2 = ${n(luasMm(d), 3)}\un{m^2}$.`,
          r`Tegangan adalah gaya per satuan luas: $\sigma = \dfrac{F}{A} = \dfrac{${n(F)}\un{N}}{${n(luasMm(d), 3)}\un{m^2}} = ${n(sigma, 3)}\Pa$.`,
        ],
        answer: r`$\sigma = ${n(sigma, 3)}\Pa$`,
        quick: r`Satuan $\un{N/m^2} = \un{Pa}$ ✓. Nilainya tidak melebihi batas elastis baja, sekitar $${n(bahan('baja').luluh!)}\Pa$ (pendekatan), jadi kawat masih elastis.`,
        mistakes: r`Lupa mengubah $\un{mm}$ ke $\un{m}$ sehingga hasilnya $10^{6}$ kali terlalu kecil, atau memakai diameter sebagai jari-jari ($A = \pi d^2$) sehingga hasilnya 4 kali terlalu kecil.`,
      },
      params: { F, d },
    };
  }),
  gen('tegangan', 'tegangan-modulus', 'Modulus Young dari data tarik', 2, (g) => {
    const b = g.pick(LOGAM);
    const A = g.pick([1, 2, 4, 5]);
    const L0 = g.pick([1, 1.5, 2, 2.5, 3]);
    const Fmax = Math.max(50, Math.floor((0.8 * b.luluh! * A * 1e-6) / 10) * 10);
    const F = g.step(50, Fmax, 10);
    const dL = +(((F * L0) / (A * 1e-6 * b.E)) * 1e3).toPrecision(3); // mm, dibulatkan seperti hasil ukur
    const E = (F * L0) / (A * 1e-6 * dL * 1e-3);
    return {
      kind: 'num',
      q: r`Kawat sepanjang $${n(L0)}\un{m}$ dengan luas penampang $${n(A)}\un{mm^2}$ ditarik gaya $${n(F)}\un{N}$ sehingga bertambah panjang $${n(dL)}\un{mm}$. Berapa modulus Young kawat dalam GPa?`,
      value: GPa(E),
      unit: 'GPa',
      explain: r`$E = \dfrac{FL_0}{A\,\Delta L} = \dfrac{(${n(F)})(${n(L0)})}{(${n(A)}\times10^{-6})(${n(dL)}\times10^{-3})} = ${n(E, 3)}\Pa \approx ${n(GPa(E), 3)}\GPa$, mendekati nilai pendekatan ${b.nama.toLowerCase()} ($${n(GPa(b.E))}\GPa$).`,
      solution: {
        known: [
          [r`Panjang awal $L_0$`, r`$${n(L0)}\un{m}$`],
          [r`Luas penampang $A$`, r`$${n(A)}\un{mm^2} = ${n(A)}\times10^{-6}\un{m^2}$`],
          [r`Gaya tarik $F$`, r`$${n(F)}\un{N}$`],
          [r`Pertambahan panjang $\Delta L$`, r`$${n(dL)}\un{mm} = ${n(dL)}\times10^{-3}\un{m}$`],
        ],
        asked: [r`Modulus Young $E$ (dalam GPa)`],
        steps: [
          r`Modulus Young adalah perbandingan tegangan dan regangan: $E = \dfrac{\sigma}{\varepsilon} = \dfrac{F/A}{\Delta L/L_0} = \dfrac{FL_0}{A\,\Delta L}$.`,
          r`Tegangan: $\sigma = \dfrac{F}{A} = \dfrac{${n(F)}\un{N}}{${n(A)}\times10^{-6}\un{m^2}} = ${n(F / (A * 1e-6), 3)}\Pa$. Regangan: $\varepsilon = \dfrac{\Delta L}{L_0} = \dfrac{${n(dL)}\times10^{-3}\un{m}}{${n(L0)}\un{m}} = ${n((dL * 1e-3) / L0, 3)}$.`,
          r`$E = \dfrac{${n(F / (A * 1e-6), 3)}\Pa}{${n((dL * 1e-3) / L0, 3)}} = ${n(E, 3)}\Pa = ${n(GPa(E), 3)}\GPa$ (ingat $1\GPa = 10^{9}\Pa$).`,
        ],
        answer: r`$E \approx ${n(GPa(E), 3)}\GPa$`,
        quick: r`Regangan jauh lebih kecil dari 1, wajar untuk logam. Hasilnya mendekati nilai pendekatan ${b.nama.toLowerCase()}, $${n(GPa(b.E))}\GPa$ ✓.`,
        mistakes: r`Memakai $A$ dalam $\un{mm^2}$ tanpa dikali $10^{-6}$ (hasil $10^{6}$ kali terlalu besar) atau $\Delta L$ dalam mm tanpa dikali $10^{-3}$.`,
      },
      params: { F, L0, A, dL },
    };
  }),
  gen('tegangan', 'tegangan-dl', 'Pertambahan panjang ΔL = FL₀/(AE)', 2, (g) => {
    const b = g.pick(LOGAM);
    const d = g.pick([0.5, 1, 1.5, 2]);
    const L0 = g.pick([1.5, 2, 2.5, 3, 4]);
    const Fmax = Math.max(10, Math.floor((0.8 * b.luluh! * luasMm(d)) / 10) * 10);
    const F = g.step(10, Fmax, 10);
    const dL = ((F * L0) / (luasMm(d) * b.E)) * 1e3; // mm
    const o = numOptions(g, dL, 'mm', [dL / 4, dL / L0, dL * 4], 4, 3);
    return {
      kind: 'mc',
      q: r`Kawat ${b.nama.toLowerCase()} ($E = ${n(GPa(b.E))}\GPa$, nilai pendekatan) panjangnya $${n(L0)}\un{m}$ dan diameternya $${n(d)}\un{mm}$. Kawat ditarik gaya $${n(F)}\un{N}$. Pertambahan panjangnya adalah …`,
      ...o,
      explain: r`$A = \tfrac14\pi d^2 = ${n(luasMm(d), 3)}\un{m^2}$; $\Delta L = \dfrac{FL_0}{AE} = \dfrac{(${n(F)})(${n(L0)})}{(${n(luasMm(d), 3)})(${n(b.E)})} = ${n(dL / 1e3, 3)}\un{m} = ${n(dL, 3)}\un{mm}$.`,
      solution: {
        known: [
          [r`Modulus Young $E$`, r`$${n(GPa(b.E))}\GPa = ${n(b.E)}\Pa$ (pendekatan)`],
          [r`Panjang awal $L_0$`, r`$${n(L0)}\un{m}$`],
          [r`Diameter $d$`, r`$${n(d)}\un{mm} = ${n(d)}\times10^{-3}\un{m}$`],
          [r`Gaya tarik $F$`, r`$${n(F)}\un{N}$`],
        ],
        asked: [r`Pertambahan panjang $\Delta L$`],
        steps: [
          r`Luas penampang: $A = \tfrac14\pi d^2 = \tfrac14\pi(${n(d)}\times10^{-3}\un{m})^2 = ${n(luasMm(d), 3)}\un{m^2}$.`,
          r`Dari $E = \dfrac{FL_0}{A\,\Delta L}$ diperoleh $\Delta L = \dfrac{FL_0}{AE}$.`,
          r`$\Delta L = \dfrac{(${n(F)}\un{N})(${n(L0)}\un{m})}{(${n(luasMm(d), 3)}\un{m^2})(${n(b.E)}\Pa)} = ${n(dL / 1e3, 3)}\un{m} = ${n(dL, 3)}\un{mm}$`,
        ],
        answer: r`$\Delta L = ${n(dL, 3)}\un{mm}$`,
        quick: r`Regangan $\Delta L/L_0 = ${n(dL / 1e3 / L0, 3)} \ll 1$ ✓: kawat logam di daerah elastis hanya bertambah panjang sedikit sekali.`,
        mistakes: r`Memakai $A = \pi d^2$ (diameter dianggap jari-jari) sehingga $\Delta L$ menjadi 4 kali terlalu kecil, atau lupa mengubah hasil meter ke milimeter.`,
      },
      params: { F, L0, d, E: GPa(b.E) },
    };
  }),
  gen('tegangan', 'tegangan-dmin', 'Diameter minimum agar tetap elastis', 3, (g) => {
    const b = g.pick(LOGAM);
    const m = g.step(20, 500, 10);
    const F = m * G;
    const d = Math.sqrt((4 * F) / (Math.PI * b.luluh!)) * 1e3; // mm
    return {
      kind: 'num',
      q: r`Kawat ${b.nama.toLowerCase()} harus menahan beban $${n(m)}\un{kg}$ tanpa melampaui batas elastisnya, $${n(b.luluh!)}\Pa$ (nilai pendekatan). Berapa diameter minimum kawat dalam mm? ($g = 10\mss$)`,
      value: d,
      unit: 'mm',
      explain: r`$A_\text{min} = \dfrac{F}{\sigma_\text{elastis}} = \dfrac{${n(F)}}{${n(b.luluh!)}} = ${n(F / b.luluh!, 3)}\un{m^2}$, lalu $d = \sqrt{\dfrac{4A}{\pi}} = ${n(d / 1e3, 3)}\un{m} = ${n(d, 3)}\un{mm}$. Kawat yang dipilih harus berdiameter sama atau lebih besar.`,
      solution: {
        known: [
          [r`Massa beban $m$`, r`$${n(m)}\un{kg}$, sehingga $F = mg = ${n(F)}\un{N}$`],
          [r`Batas elastis $\sigma_\text{elastis}$`, r`$${n(b.luluh!)}\Pa$ (pendekatan)`],
        ],
        asked: [r`Diameter minimum kawat $d_\text{min}$ (dalam mm)`],
        steps: [
          r`Agar tetap elastis, tegangan tidak boleh melebihi batas elastis: $\sigma = \dfrac{F}{A} \le \sigma_\text{elastis}$, sehingga $A \ge \dfrac{F}{\sigma_\text{elastis}}$.`,
          r`$A_\text{min} = \dfrac{${n(F)}\un{N}}{${n(b.luluh!)}\Pa} = ${n(F / b.luluh!, 3)}\un{m^2}$`,
          r`Dari $A = \tfrac14\pi d^2$: $d_\text{min} = \sqrt{\dfrac{4A_\text{min}}{\pi}} = \sqrt{\dfrac{4(${n(F / b.luluh!, 3)})}{\pi}} = ${n(d / 1e3, 3)}\un{m} = ${n(d, 3)}\un{mm}$`,
        ],
        answer: r`$d_\text{min} = ${n(d, 3)}\un{mm}$`,
        quick: r`Cek balik: dengan $d = ${n(d, 3)}\un{mm}$, $\sigma = F/A$ tepat sama dengan batas elastis ✓. Kawat yang lebih tipis akan melewati batas itu.`,
        mistakes: r`Menghitung $\sqrt{A/\pi}$ lalu menganggapnya diameter, padahal itu jari-jari (hasilnya setengah dari diameter yang benar).`,
      },
      params: { F, sy: b.luluh! / 1e6 },
    };
  }),
  gen('tegangan', 'tegangan-bebanmaks', 'Beban maksimum dari tegangan patah', 2, (g) => {
    const b = g.pick(PATAH);
    const d = g.pick([0.5, 1, 1.5, 2, 3]);
    const mmax = (b.patah * luasMm(d)) / G;
    return {
      kind: 'num',
      q: r`Tegangan patah ${b.nama.toLowerCase()} sekitar $${n(b.patah)}\Pa$ (nilai pendekatan). Berapa massa beban terbesar (kg) yang dapat digantung pada ${benda(b.id)} ${b.nama.toLowerCase()} berdiameter $${n(d)}\un{mm}$ sebelum ${benda(b.id)} putus? ($g = 10\mss$)`,
      value: mmax,
      unit: 'kg',
      explain: r`$F_\text{maks} = \sigma_\text{patah}A = (${n(b.patah)})(${n(luasMm(d), 3)}) = ${n(mmax * G, 3)}\un{N}$, sehingga $m = F/g = ${n(mmax, 3)}\un{kg}$.`,
      solution: {
        known: [
          [r`Tegangan patah $\sigma_\text{patah}$`, r`$${n(b.patah)}\Pa$ (pendekatan)`],
          [r`Diameter $d$`, r`$${n(d)}\un{mm} = ${n(d)}\times10^{-3}\un{m}$`],
          [r`$g$`, r`$10\mss$`],
        ],
        asked: [r`Massa beban terbesar $m_\text{maks}$`],
        steps: [
          r`Luas penampang: $A = \tfrac14\pi d^2 = \tfrac14\pi(${n(d)}\times10^{-3}\un{m})^2 = ${n(luasMm(d), 3)}\un{m^2}$.`,
          r`${benda(b.id) === 'tali' ? 'Tali' : 'Kawat'} putus ketika tegangannya mencapai tegangan patah: $F_\text{maks} = \sigma_\text{patah}A = (${n(b.patah)}\Pa)(${n(luasMm(d), 3)}\un{m^2}) = ${n(mmax * G, 3)}\un{N}$.`,
          r`Gaya itu adalah berat beban: $m_\text{maks} = \dfrac{F_\text{maks}}{g} = \dfrac{${n(mmax * G, 3)}\un{N}}{10\mss} = ${n(mmax, 3)}\un{kg}$.`,
        ],
        answer: r`$m_\text{maks} = ${n(mmax, 3)}\un{kg}$`,
        quick: r`Satuan: $\un{Pa}\cdot\un{m^2} = \un{N}$, lalu $\un{N}/(\un{m/s^2}) = \un{kg}$ ✓.`,
        mistakes: r`Berhenti di $F_\text{maks}$ (newton) tanpa membagi $g$, atau memakai diameter sebagai jari-jari sehingga luasnya 4 kali terlalu besar.`,
      },
      params: { sp: b.patah / 1e6, d },
    };
  }),
  gen('tegangan', 'tegangan-rasio', 'Perbandingan pertambahan panjang dua kawat', 3, (g) => {
    let nL = 1;
    let nd = 1;
    let nE = 1;
    while (nL === 1 && nd === 1 && nE === 1) {
      nL = g.pick([1, 2, 3]);
      nd = g.pick([1, 2, 3]);
      nE = g.pick([1, 2]);
    }
    // ΔL_A / ΔL_B dengan kawat B: L × nL, d × nd, E × nE
    const ratio = (nd * nd * nE) / nL;
    const o = numOptions(g, ratio, '', [(nd * nE) / nL, nL / (nd * nd * nE), (nd * nd) / nL], 4, 3);
    const parts = [
      nL > 1 ? `${nL} kali lebih panjang` : 'sama panjang',
      nd > 1 ? `diameternya ${nd} kali` : 'diameternya sama',
      nE > 1 ? `modulus Young-nya ${nE} kali` : 'bahannya sama',
    ];
    return {
      kind: 'mc',
      q: r`Kawat A dan B ditarik gaya yang sama. Dibandingkan kawat A, kawat B ${parts.join(', ')}. Nilai $\Delta L_A/\Delta L_B$ adalah …`,
      ...o,
      explain: r`$\Delta L \propto \dfrac{L_0}{d^2E}$, sehingga $\dfrac{\Delta L_A}{\Delta L_B} = \dfrac{L_A}{L_B}\cdot\dfrac{d_B^2}{d_A^2}\cdot\dfrac{E_B}{E_A} = \dfrac{1}{${nL}}\cdot ${nd * nd}\cdot ${nE} = ${n(ratio, 3)}$. Jangan lupa diameter dikuadratkan.`,
      solution: {
        known: [
          [r`Gaya tarik`, r`sama: $F_A = F_B$`],
          [r`Panjang`, r`$L_B = ${nL}L_A$`],
          [r`Diameter`, r`$d_B = ${nd}d_A$`],
          [r`Modulus Young`, r`$E_B = ${nE}E_A$`],
        ],
        asked: [r`Perbandingan $\Delta L_A/\Delta L_B$`],
        steps: [
          r`$\Delta L = \dfrac{FL_0}{AE}$ dengan $A = \tfrac14\pi d^2$. Gaya sama, jadi $\Delta L \propto \dfrac{L_0}{d^2E}$.`,
          r`$\dfrac{\Delta L_A}{\Delta L_B} = \dfrac{L_A}{L_B}\cdot\left(\dfrac{d_B}{d_A}\right)^2\cdot\dfrac{E_B}{E_A} = \dfrac{1}{${nL}}\cdot ${nd}^2\cdot ${nE}$`,
          r`$\dfrac{\Delta L_A}{\Delta L_B} = ${n(ratio, 3)}$`,
        ],
        answer: r`$\Delta L_A/\Delta L_B = ${n(ratio, 3)}$`,
        quick:
          ratio > 1
            ? r`Hasil lebih dari 1: kawat B yang lebih tebal atau lebih kaku meregang lebih sedikit daripada A ✓.`
            : ratio < 1
              ? r`Hasil kurang dari 1: kawat B yang lebih panjang meregang lebih banyak daripada A ✓.`
              : r`Pengaruh panjang dan modulus Young saling meniadakan, jadi kedua kawat meregang sama ✓.`,
        mistakes: r`Lupa mengkuadratkan perbandingan diameter, atau membalik perbandingan sehingga yang dihitung $\Delta L_B/\Delta L_A$.`,
      },
      params: { nL, nd, nE },
    };
  }),
  gen('tegangan', 'tegangan-bs', 'Pengaruh ukuran kawat (benar–salah)', 2, (g) => {
    const v = g.int(0, 2); // 0: panjang, 1: diameter, 2: gaya
    const k = g.pick([2, 3]);
    const what = ['panjang awal kawat', 'diameter kawat', 'gaya tarik'][v];
    // faktor sebenarnya untuk ΔL, σ, ε
    const tDL = [k, 1 / (k * k), k][v];
    const tS = [1, 1 / (k * k), k][v];
    const tE = tS; // ε = σ/E
    // faktor yang diklaim: benar atau pengecoh dari kesalahan umum
    const wDL = [1 / k, 1 / k, k * k][v];
    const wS = [k, 1 / k, k * k][v];
    const wE = [k, 1 / k, 1][v];
    const c1 = g.sign() > 0 ? tDL : wDL;
    const c2 = g.sign() > 0 ? tS : wS;
    const c3 = g.sign() > 0 ? 1 : 0; // 1: "E tetap", 0: "E berubah"
    const c4 = g.sign() > 0 ? tE : wE;
    return {
      kind: 'bs',
      q: r`Sebuah kawat logam ditarik dan masih dalam batas elastis. Kemudian ${what} dijadikan $${k}$ kali, sedangkan besaran lain (bahan, ${['diameter, gaya', 'panjang, gaya', 'panjang, diameter'][v]}) tetap. Tentukan benar atau salah.`,
      stmts: [
        `Pertambahan panjang kawat ${jadi(c1)}.`,
        `Tegangan pada kawat ${jadi(c2)}.`,
        `Modulus Young kawat ${jadi(c3 ? 1 : k)}.`,
        `Regangan kawat ${jadi(c4)}.`,
      ],
      ans: [c1 === tDL, c2 === tS, c3 === 1, c4 === tE],
      explain: r`Pakai $\Delta L = \dfrac{FL_0}{AE}$ dengan $A = \tfrac14\pi d^2$, $\sigma = F/A$, dan $\varepsilon = \sigma/E$. (1) ${
        [
          r`$\Delta L$ sebanding dengan $L_0$`,
          r`$\Delta L$ berbanding terbalik dengan $A$, sedangkan $A$ sebanding $d^2$`,
          r`$\Delta L$ sebanding dengan $F$`,
        ][v]
      }, jadi pertambahan panjang ${jadi(tDL)}: pernyataan 1 ${bs(c1 === tDL)}. (2) ${
        [
          r`$\sigma = F/A$ tidak memuat panjang kawat`,
          r`$\sigma = F/A$ dan luas penampang menjadi $${k * k}$ kali`,
          r`$\sigma = F/A$ sebanding dengan $F$`,
        ][v]
      }, jadi tegangan ${jadi(tS)}: pernyataan 2 ${bs(c2 === tS)}. (3) Modulus Young adalah sifat bahan, tidak bergantung ukuran kawat atau gaya, jadi tetap: pernyataan 3 ${bs(c3 === 1)}. (4) Karena $E$ tetap, regangan $\varepsilon = \sigma/E$ berubah sama seperti tegangan, yaitu ${jadi(tE)}: pernyataan 4 ${bs(c4 === tE)}.`,
      params: { v, k, c1, c2, c3, c4 },
    };
  }),
  gen('tegangan', 'tegangan-urut', 'Urutkan pertambahan panjang kawat', 3, (g) => {
    const draw = () =>
      [0, 1, 2, 3].map(() => {
        const b = g.pick(LOGAM);
        const L = g.pick([1, 1.5, 2, 3, 4]);
        const d = g.pick([0.5, 1, 1.5, 2]);
        return { b, L, d, s: L / (d * d * GPa(b.E)) };
      });
    const distinct = (xs: { s: number }[]) =>
      xs.every((x, i) => xs.every((y, j) => i === j || Math.abs(x.s - y.s) > 0.1 * Math.max(x.s, y.s)));
    let ws = draw();
    for (let t = 0; t < 300 && !distinct(ws); t++) ws = draw();
    const names = ['P', 'Q', 'R', 'S'];
    const ans = ws.map((_, i) => i).sort((i, j) => ws[j].s - ws[i].s);
    return {
      kind: 'order',
      q: r`Empat kawat berikut ditarik gaya yang sama dan masih elastis. Urutkan pertambahan panjangnya dari yang <b>terbesar</b>. (Modulus Young, nilai pendekatan: baja $200\GPa$, tembaga $110\GPa$, kuningan $100\GPa$, aluminium $70\GPa$.)`,
      items: ws.map(
        (w, i) => r`Kawat ${names[i]}: ${w.b.nama.toLowerCase()}, $L_0 = ${n(w.L)}\un{m}$, $d = ${n(w.d)}\un{mm}$`,
      ),
      ans,
      explain: r`Untuk gaya sama, $\Delta L = \dfrac{FL_0}{AE} \propto \dfrac{L_0}{d^2E}$. Hitung $\dfrac{L_0}{d^2E}$ ($L_0$ dalam m, $d$ dalam mm, $E$ dalam GPa, dikali 1000): ${ws.map((w, i) => `${names[i]} $= ${n(w.s * 1e3, 3)}$`).join(', ')} (satuan relatif). Makin besar nilainya, makin besar $\Delta L$, jadi urutan dari yang terbesar: ${ans.map((i) => names[i]).join(', ')}. Kawat yang panjang, tipis, dan bermodulus Young kecil paling mudah meregang; ingat diameter berpengaruh kuadrat.`,
      params: Object.fromEntries(
        ws.flatMap((w, i) => [
          ['L' + i, w.L],
          ['d' + i, w.d],
          ['E' + i, GPa(w.b.E)],
        ]),
      ),
    };
  }),
];
