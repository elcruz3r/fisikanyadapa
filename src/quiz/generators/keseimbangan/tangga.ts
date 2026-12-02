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
      solution: {
        known: [
          [r`Tangga`, r`$L = ${n(L)}\un{m}$, $m = ${m}\un{kg}$, homogen`],
          [r`Sudut terhadap lantai $\theta$`, r`$${a.deg}^\circ$, $\tan\theta = ${n(tan, 3)}$`],
          [r`Dinding`, r`licin (hanya gaya normal mendatar $N_B$)`],
        ],
        asked: [r`Koefisien gesek statis minimum $\mu_\text{min}$`],
        steps: [
          r`Gaya pada tangga: berat $w$ di tengah, $N_B$ mendatar dari dinding, serta $N_A$ (ke atas) dan gesekan $f$ (ke arah dinding) di kaki tangga.`,
          r`$\Sigma F_y = 0 \Rightarrow N_A = w$. $\;\Sigma F_x = 0 \Rightarrow f = N_B$.`,
          r`Poros di kaki tangga agar $N_A$ dan $f$ hilang: $N_B L\sin\theta = w\tfrac{L}{2}\cos\theta \Rightarrow N_B = \dfrac{w}{2\tan\theta}$`,
          r`Tidak tergelincir bila $f \le \mu N_A$: $\dfrac{w}{2\tan\theta} \le \mu w \Rightarrow \mu_\text{min} = \dfrac{1}{2\tan ${a.deg}^\circ} = \dfrac{1}{2(${n(tan, 3)})} = ${n(mu, 3)}$`,
        ],
        answer: r`$\mu_\text{min} = ${n(mu, 3)}$`,
        quick: r`Massa ($${m}\un{kg}$) dan panjang ($${n(L)}\un{m}$) saling coret, jadi tidak memengaruhi $\mu_\text{min}$ ✓. Tangga yang lebih tegak butuh $\mu$ lebih kecil.`,
        mistakes: r`Memakai syarat balok di bidang miring ($\mu = \tan\theta$), atau lupa faktor 2 padahal berat bekerja di tengah tangga.`,
      },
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
      solution: {
        known: [
          [r`Koefisien gesek lantai`, r`$\mu_s = ${n(mu)}$`],
          [r`Dinding`, r`licin`],
        ],
        asked: [r`Batas bawah $\tan\theta$ agar tangga tidak tergelincir`],
        steps: [
          r`$\Sigma F_y = 0 \Rightarrow N_A = w$, dan $\Sigma F_x = 0 \Rightarrow f = N_B$. Torsi terhadap kaki tangga memberi $N_B = \dfrac{w}{2\tan\theta}$.`,
          r`Tidak tergelincir bila $f \le \mu_s N_A$: $\dfrac{w}{2\tan\theta} \le \mu_s w$`,
          r`$\tan\theta \ge \dfrac{1}{2\mu_s} = \dfrac{1}{2(${n(mu)})} = ${n(tan, 3)}$`,
        ],
        answer: r`$\tan\theta \ge ${n(tan, 3)}$`,
        quick: r`Makin licin lantai ($\mu_s$ kecil), makin besar $\tan\theta$ yang diperlukan: tangga harus dipasang lebih tegak ✓.`,
        mistakes: r`Lupa faktor 2 sehingga menjawab $1/\mu_s = ${n(1 / mu, 3)}$, atau memakai syarat balok di bidang miring $\tan\theta = \mu_s$.`,
      },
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
      solution: {
        known: [
          [
            r`Tangga`,
            r`$L = ${L}\un{m}$, $m_t = ${mt}\un{kg}$, $\theta = ${a.deg}^\circ$ ($\tan\theta = ${n(a.sin / a.cos, 3)}$)`,
          ],
          [r`Orang`, r`$m_o = ${mo}\un{kg}$, berjarak $x$ dari kaki tangga`],
          [r`Lantai`, r`$\mu_s = ${n(mu)}$; dinding licin`],
        ],
        asked: [r`Jarak terjauh $x$ sepanjang tangga`],
        steps: [
          r`Saat tepat akan tergelincir, gesekan lantai maksimum. $\Sigma F_y = 0$: $N_A = (m_t + m_o)g = ${n((mt + mo) * G)}\un{N}$. $\Sigma F_x = 0$: $N_B = f_\text{maks} = \mu N_A = ${n(mu * (mt + mo) * G)}\un{N}$.`,
          r`Poros di kaki tangga A. Lengan $N_B$ adalah tinggi ujung atas $L\sin\theta$; lengan tiap berat adalah jarak mendatarnya, yaitu jarak sepanjang tangga dikali $\cos\theta$.`,
          r`$\Sigma\tau_A = 0$: $N_B L\sin\theta = m_tg\tfrac{L}{2}\cos\theta + m_og\,x\cos\theta$`,
          r`Bagi dengan $\cos\theta$: $x = \dfrac{N_B L\tan\theta - m_tg\tfrac{L}{2}}{m_og} = \dfrac{(${n(mu * (mt + mo) * G)})(${L})(${n(a.sin / a.cos, 3)}) - (${n(mt * G)})(${n(L / 2)})}{${n(mo * G)}} = ${n(x, 3)}\un{m}$`,
        ],
        answer: r`$x = ${n(x, 3)}\un{m}$ dari kaki tangga`,
        quick: r`$x = ${n(x, 3)}\un{m}$ lebih kecil dari panjang tangga $${L}\un{m}$ ✓. Makin tinggi orang naik, makin besar $N_B$ (dan gesekan) yang diperlukan.`,
        mistakes: r`Memakai $N_A = m_og$ saja (lupa berat tangga), atau memakai lengan $L$ untuk $N_B$ alih-alih tinggi $L\sin\theta$.`,
      },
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
      solution: {
        known: [
          [r`Tangga`, r`$m = ${m}\un{kg}$ → $w = ${n(w)}\un{N}$, homogen`],
          [r`Sudut terhadap lantai $\theta$`, r`$${a.deg}^\circ$, $\tan\theta = ${n(tan, 3)}$`],
          [r`Dinding`, r`licin`],
        ],
        asked: [r`Gaya normal dinding $N_B$`],
        steps: [
          r`Gaya pada tangga: $w$ di tengah, $N_B$ mendatar dari dinding, serta $N_A$ dan gesekan $f$ di kaki tangga. Poros di kaki tangga menghilangkan $N_A$ dan $f$.`,
          r`Lengan $N_B$ adalah tinggi ujung atas, $L\sin\theta$; lengan $w$ adalah jarak mendatar ke tengah tangga, $\tfrac{L}{2}\cos\theta$.`,
          r`$N_B L\sin\theta = w\tfrac{L}{2}\cos\theta \Rightarrow N_B = \dfrac{w}{2\tan\theta} = \dfrac{${n(w)}\un{N}}{2(${n(tan, 3)})} = ${n(NB, 3)}\un{N}$`,
        ],
        answer: r`$N_B = ${n(NB, 3)}\un{N}$`,
        quick: r`$\Sigma F_x = 0$: gesekan lantai juga $${n(NB, 3)}\un{N}$, mengarah ke dinding ✓. ${a.deg > 45 ? r`Tangga cukup tegak, jadi $N_B < \tfrac12 w$.` : a.deg < 45 ? r`Tangga cukup landai, jadi $N_B > \tfrac12 w$.` : r`Pada $45^\circ$, $N_B = \tfrac12 w$.`}`,
        mistakes: r`Tertukar sinus dan kosinus pada lengan momen sehingga diperoleh $\tfrac12 w\tan\theta$, atau memakai panjang $L$ sebagai lengan $N_B$.`,
      },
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
      explain: r`(1) Dinding licin tidak memberi gaya tegak, jadi $\Sigma F_y = 0$ memberi $N_A = w = ${n(w)}\un{N}$: benar. (2) Torsi terhadap kaki tangga: $N_B L\sin\theta = w\tfrac{L}{2}\cos\theta$, sehingga $f = N_B = \dfrac{w}{2\tan\theta} = ${n(NB, 3)}\un{N}$; ${right ? 'pernyataan 2 benar' : r`nilai $${n(X, 3)}\un{N}$ muncul bila faktor 2 terlupa, jadi pernyataan 2 salah`}. (3) $\mu_\text{min} = \dfrac{1}{2\tan\theta}$ mengecil bila $\theta$ makin besar, jadi tangga yang lebih tegak justru butuh gesekan lebih kecil: salah. (4) Dinding mendorong ujung atas menjauhi dinding, sehingga kaki tangga cenderung bergeser menjauhi dinding; gesekan melawannya dan mengarah ke dinding: benar.`,
      params: { m, sin: a.sin, cos: a.cos, X },
    };
  }),
];
