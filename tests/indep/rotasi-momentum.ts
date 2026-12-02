/** Rumus independen untuk generator subtopik momentum. */
import type { Indep } from './types';

export const INDEP: Record<string, Indep> = {
  'rot-momentum-skater': (p) => {
    const L = p.I1 * p.w1;
    return L / p.I2;
  },
  'rot-momentum-kopling': (p) => {
    const L = p.IA * p.wA + p.IB * p.wB;
    return L / (p.IA + p.IB);
  },
  'rot-momentum-jatuh': (p) => {
    const L = p.I0 * p.w0;
    const Itot = p.I0 + p.m * p.r * p.r;
    return L / Itot;
  },
  // α = τ/I lalu t = ω0/α
  'rot-momentum-impuls': (p) => p.w0 / (p.tau / p.I),
  // L = r × p dengan vektor: posisi (r cosθ, r sinθ) relatif arah kecepatan sepanjang x
  'rot-momentum-partikel': (p) => {
    const cos = Math.sqrt(1 - p.sin * p.sin);
    const rx = p.r * cos;
    const ry = p.r * p.sin;
    const px = p.m * p.v;
    const py = 0;
    return Math.abs(rx * py - ry * px);
  },
  'rot-momentum-bs': (p) => {
    const inward = p.pullIn === 1;
    return [inward, true, inward, !inward];
  },
};
