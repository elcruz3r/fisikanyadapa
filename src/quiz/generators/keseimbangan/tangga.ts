/** Generator kuis keseimbangan · tangga (dinding licin, lantai kasar). */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { ANGLES, gen, n, r } from './common';

const G = 10;
/** Sudut tangga yang wajar (30°–60°), tan dari nilai sinus/kosinus buku. */
const LADDER = ANGLES;

export const GENS: Generator[] = [
  gen('tangga', 'tangga-mu', 'Koefisien gesek lantai minimum', 3, (g) => {
    const a = g.pick(LADDER);
    const L = g.step(3, 8, 0.5);
    const m = g.step(5, 25, 5);
    const tan = a.sin / a.cos;
    const mu = 1 / (2 * tan);
    return {
      kind: 'num',
      q: r`Tangga homogen sepanjang $${n(L)}\un{m}$ bermassa $${m}\un{kg}$ bersandar pada dinding licin dan membentuk sudut $${a.deg}^\circ$ terhadap lantai${a.note}. Berapa koefisien gesek statis lantai minimum agar tangga tidak tergelincir?`,
      value: mu,
      explain: r`$\Sigma\tau_\text{kaki} = 0$: $N_B L\sin\theta = w\tfrac{L}{2}\cos\theta$, sehingga $f = N_B = \dfrac{w}{2\tan\theta}$ dan $N_A = w$. Syarat $f \le \mu N_A$ memberi $\mu_\text{min} = \dfrac{1}{2\tan ${a.deg}^\circ} = ${n(mu, 3)}$. Massa dan panjang tidak berpengaruh.`,
      params: { sin: a.sin, cos: a.cos, L, m },
    };
  }),
  gen('tangga', 'tangga-sudut', 'Sudut minimum tangga', 3, (g) => {
    const mu = g.step(0.25, 1, 0.05);
    const tan = 1 / (2 * mu);
    const wrong = [1 / mu, 2 * mu, mu, 1 / (4 * mu)].filter((v) => Math.abs(v / tan - 1) > 0.05);
    const o = numOptions(g, tan, '', wrong, 4, 3);
    return {
      kind: 'mc',
      q: r`Tangga homogen bersandar pada dinding licin. Koefisien gesek statis lantai $\mu_s = ${n(mu)}$. Agar tangga tidak tergelincir, sudut tangga terhadap lantai $\theta$ harus memenuhi $\tan\theta \ge \ldots$`,
      ...o,
      explain: r`Tepat akan tergelincir: $\mu_s w = \dfrac{w}{2\tan\theta_\text{min}}$, jadi $\tan\theta_\text{min} = \dfrac{1}{2\mu_s} = ${n(tan, 3)}$. Pengecoh umum: lupa faktor 2 ($1/\mu_s$) atau memakai syarat balok di bidang miring ($\tan\theta = \mu_s$).`,
      params: { mu },
    };
  }),
  gen('tangga', 'tangga-orang', 'Posisi orang maksimum di tangga', 4, (g) => {
    const draw = () => {
      const a = g.pick(LADDER.filter((x) => x.deg >= 45));
      const L = g.int(3, 6);
      const mt = g.step(5, 20, 5);
      const mo = g.step(40, 80, 10);
      const mu = g.step(0.2, 0.8, 0.05);
      const tan = a.sin / a.cos;
      const x = (mu * (mt + mo) * L * tan - (mt * L) / 2) / mo;
      return { a, L, mt, mo, mu, x };
    };
    let d = draw();
    for (let i = 0; i < 300 && !(d.x > 0.2 * d.L && d.x < 0.9 * d.L); i++) d = draw();
    if (!(d.x > 0.2 * d.L && d.x < 0.9 * d.L)) {
      const a = LADDER[3];
      d = { a, L: 5, mt: 10, mo: 50, mu: 0.5, x: 3.5 };
    }
    const { a, L, mt, mo, mu, x } = d;
    return {
      kind: 'num',
      q: r`Tangga homogen sepanjang $${L}\un{m}$ bermassa $${mt}\un{kg}$ bersandar pada dinding licin dengan sudut $${a.deg}^\circ$ terhadap lantai${a.note}. Koefisien gesek statis lantai $${n(mu)}$. Seseorang bermassa $${mo}\un{kg}$ menaiki tangga. Sampai jarak berapa dari kaki tangga (diukur sepanjang tangga) ia dapat naik sebelum tangga tergelincir?`,
      value: x,
      unit: 'm',
      explain: r`$N_A = (m_t + m_o)g = ${n((mt + mo) * G)}\un{N}$, $f_\text{maks} = N_B = \mu N_A = ${n(mu * (mt + mo) * G)}\un{N}$. $\Sigma\tau_A = 0$: $N_B L\sin\theta = m_tg\tfrac{L}{2}\cos\theta + m_og\,x\cos\theta \Rightarrow x = ${n(x, 3)}\un{m}$.`,
      params: { L, sin: a.sin, cos: a.cos, mt, mo, mu },
    };
  }),
  gen('tangga', 'tangga-dinding', 'Gaya normal dinding pada tangga', 3, (g) => {
    const a = g.pick(LADDER);
    const m = g.step(10, 40, 5);
    const w = m * G;
    const tan = a.sin / a.cos;
    const NB = w / (2 * tan);
    const o = numOptions(g, NB, 'N', [(w * tan) / 2, w / tan, w / 2], 4, 3);
    return {
      kind: 'mc',
      q: r`Tangga homogen bermassa $${m}\un{kg}$ bersandar diam pada dinding licin dengan sudut $${a.deg}^\circ$ terhadap lantai kasar${a.note}. Besar gaya normal dinding pada tangga adalah … ($g = 10\mss$)`,
      ...o,
      explain: r`Torsi terhadap kaki tangga: $N_B L\sin\theta = w\tfrac{L}{2}\cos\theta \Rightarrow N_B = \dfrac{w}{2\tan\theta} = \dfrac{${n(w)}}{2\tan ${a.deg}^\circ} = ${n(NB, 3)}\un{N}$. Lengan momen $N_B$ adalah tinggi ujung atas, lengan berat adalah jarak mendatar ke tengah tangga.`,
      params: { m, sin: a.sin, cos: a.cos },
    };
  }),
  gen('tangga', 'tangga-bs', 'Gaya-gaya pada tangga (benar–salah)', 2, (g) => {
    const a = g.pick(LADDER);
    const m = g.step(10, 30, 5);
    const w = m * G;
    const tan = a.sin / a.cos;
    const NB = w / (2 * tan);
    const right = g.sign() > 0;
    const X = right ? NB : w / tan;
    return {
      kind: 'bs',
      q: r`Tangga homogen bermassa $${m}\un{kg}$ bersandar diam pada dinding licin dengan sudut $${a.deg}^\circ$ terhadap lantai kasar${a.note}. Tentukan benar atau salah. ($g = 10\mss$)`,
      stmts: [
        r`Gaya normal lantai pada tangga sebesar $${n(w)}\un{N}$.`,
        r`Gaya gesek lantai pada tangga sebesar $${n(X, 3)}\un{N}$.`,
        r`Bila tangga dibuat lebih tegak, koefisien gesek minimum yang dibutuhkan bertambah.`,
        r`Gaya gesek lantai mengarah ke dinding.`,
      ],
      ans: [true, right, false, true],
      explain: r`$N_A = w = ${n(w)}\un{N}$. $f = N_B = \dfrac{w}{2\tan\theta} = ${n(NB, 3)}\un{N}$, mengarah ke dinding (melawan kecenderungan kaki tangga bergeser menjauhi dinding). $\mu_\text{min} = \dfrac{1}{2\tan\theta}$ mengecil bila $\theta$ makin besar.`,
      params: { m, sin: a.sin, cos: a.cos, X },
    };
  }),
];
