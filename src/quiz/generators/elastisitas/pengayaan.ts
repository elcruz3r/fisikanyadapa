/** Generator kuis elastisitas · pengayaan (geser, bulk, termal, Poisson). */
import type { Generator } from '../../../content/types';
import { B_AIR } from '../../../content/elastisitas/bahan';
import { numOptions } from '../../checker';
import { bahan, gen, n, r } from './common';

const g = 10;
const MUAI = ['baja', 'besi', 'tembaga', 'kuningan', 'aluminium'] as const;

export const GENS: Generator[] = [
  gen('pengayaan', 'pengayaan-geser', 'Modulus geser', 3, (g_) => {
    const s = g_.step(10, 30, 5); // sisi permukaan (cm)
    const h = g_.int(2, 6); // tebal (cm)
    const F = g_.step(500, 5000, 500);
    const dx = g_.step(0.5, 3, 0.5); // mm
    const A = (s / 100) ** 2;
    const tau = F / A;
    const gam = dx / 1000 / (h / 100);
    const G = tau / gam / 1e6;
    return {
      kind: 'num',
      q: r`Balok karet dengan permukaan atas $${s}\un{cm} \times ${s}\un{cm}$ dan tebal $${h}\un{cm}$ alasnya dilem ke lantai. Gaya mendatar $${n(F)}\un{N}$ pada permukaan atas membuatnya bergeser $${n(dx)}\un{mm}$. Berapa modulus geser karet (dalam MPa)?`,
      value: G,
      unit: 'MPa',
      explain: r`$\dfrac{F}{A} = \dfrac{${n(F)}}{${n(A)}} = ${n(tau, 3)}\Pa$, $\dfrac{\Delta x}{h} = \dfrac{${n(dx / 1000)}}{${n(h / 100)}} = ${n(gam, 3)}$. $G = ${n(tau, 3)}/${n(gam, 3)} = ${n(G, 3)}\times10^6\Pa$.`,
      params: { s, h, F, dx },
    };
  }),
  gen('pengayaan', 'pengayaan-bulk', 'Modulus bulk: penyusutan air di kedalaman', 3, (g_) => {
    const d = g_.step(200, 4000, 200); // kedalaman (m)
    const V = g_.int(1, 10); // liter
    const dp = 1000 * g * d;
    const dV = (dp / B_AIR) * V * 1000; // mL
    return {
      kind: 'num',
      q: r`Wadah berisi $${V}\un{L}$ air diturunkan ke kedalaman $${n(d)}\un{m}$ sehingga air di dalamnya ikut mendapat tambahan tekanan $\rho g h$. Modulus bulk air $2{,}0\times10^9\Pa$ dan $\rho = 1000\un{kg/m^3}$ (nilai pendekatan). Berapa mililiter volume air berkurang? ($g = 10\mss$)`,
      value: dV,
      unit: 'mL',
      explain: r`$\Delta p = \rho g h = ${n(dp)}\Pa$; $\dfrac{\abs{\Delta V}}{V} = \dfrac{\Delta p}{B} = ${n(dp / B_AIR, 3)}$; $\abs{\Delta V} = ${n(dp / B_AIR, 3)} \times ${V * 1000}\un{mL} = ${n(dV, 3)}\un{mL}$.`,
      params: { d, V },
    };
  }),
  gen('pengayaan', 'pengayaan-termal', 'Tegangan termal batang dijepit', 4, (g_) => {
    const b = bahan(g_.pick(MUAI));
    const T1 = g_.step(20, 30, 5);
    const dT = g_.step(10, 40, 5);
    const T2 = T1 + dT;
    const sig = (b.E * b.alpha! * dT) / 1e6;
    const o = numOptions(
      g_,
      sig,
      'MPa',
      [(b.E * b.alpha! * T2) / 1e6, (b.E * b.alpha! * (T2 + 273)) / 1e6, sig / 2],
      4,
      3,
    );
    return {
      kind: 'mc',
      q: r`Batang ${b.nama.toLowerCase()} dijepit di kedua ujungnya pada suhu $${T1}^\circ\mathrm{C}$, kemudian dipanaskan sampai $${T2}^\circ\mathrm{C}$. Dengan $E = ${n(b.E)}\Pa$ dan $\alpha = ${n(b.alpha!)}\un{/K}$ (nilai pendekatan), tegangan termal pada batang adalah …`,
      ...o,
      explain: r`$\sigma = E\alpha\,\Delta T = (${n(b.E)})(${n(b.alpha!)})(${dT}) = ${n(sig, 3)}\times10^6\Pa$. Pakai <b>perubahan</b> suhu $\Delta T = ${dT}\un{K}$, bukan suhu akhir.`,
      params: { E: b.E, alpha: b.alpha!, T1, T2 },
    };
  }),
  gen('pengayaan', 'pengayaan-poisson', 'Rasio Poisson: penyusutan diameter kawat', 3, (g_) => {
    const baja = bahan('baja');
    const d = g_.step(1, 4, 0.5); // mm
    const m = g_.step(20, 200, 10); // kg
    const nu = g_.pick([0.25, 0.3, 0.35] as const);
    const F = m * g;
    const A = (Math.PI * (d / 1000) ** 2) / 4;
    const eps = F / (A * baja.E);
    const dd = nu * eps * d * 1000; // µm
    const o = numOptions(g_, dd, r`\mu m`, [dd / 4, eps * d * 1000, dd * 2], 4, 3);
    return {
      kind: 'mc',
      q: r`Kawat baja berdiameter $${n(d)}\un{mm}$ digantungi beban $${n(m)}\un{kg}$. Dengan $E = 2\times10^{11}\Pa$, rasio Poisson $\nu = ${n(nu)}$, dan $g = 10\mss$, diameter kawat berkurang sebesar …`,
      ...o,
      explain: r`$A = \tfrac14\pi d^2 = ${n(A, 3)}\un{m^2}$; $\varepsilon = \dfrac{F}{AE} = ${n(eps, 3)}$; $\abs{\Delta d} = \nu\varepsilon d = (${n(nu)})(${n(eps, 3)})(${n(d)}\un{mm}) = ${n(dd, 3)}\un{\mu m}$.`,
      params: { d, m, nu },
    };
  }),
];
