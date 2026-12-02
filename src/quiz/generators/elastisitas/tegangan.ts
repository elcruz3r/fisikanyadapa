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
      explain: r`$\Delta L = \dfrac{FL_0}{AE}$ dengan $A \propto d^2$; $\sigma = F/A$; $\varepsilon = \sigma/E$. Mengubah ${what} $${k}$ kali membuat $\Delta L$ menjadi $${fac(tDL)}$ kali, $\sigma$ menjadi $${fac(tS)}$ kali, dan $\varepsilon$ menjadi $${fac(tE)}$ kali. Modulus Young adalah sifat bahan, jadi tetap.`,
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
      explain: r`Untuk gaya sama, $\Delta L \propto \dfrac{L_0}{d^2E}$: ${ws.map((w, i) => `${names[i]} $= ${n(w.s * 1e3, 3)}$`).join(', ')} (satuan relatif). Makin besar nilainya, makin besar $\Delta L$.`,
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
