/** Generator kuis keseimbangan · partikel. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { ANGLES, gen, n, r } from './common';

const G = 10;

export const GENS: Generator[] = [
  gen('partikel', 'partikel-simetris', 'Dua tali simetris', 2, (g) => {
    const m = g.step(1, 10, 0.5);
    const w = m * G;
    const a = g.pick(ANGLES);
    const ref = g.int(0, 1); // 0: sudut terhadap vertikal, 1: terhadap langit-langit (mendatar)
    const up = ref === 0 ? a.cos : a.sin; // komponen tegak per satuan tegangan
    const T = w / (2 * up);
    return {
      kind: 'num',
      q: r`Beban bermassa $${n(m)}\un{kg}$ digantung dengan dua tali sama panjang yang simetris. Setiap tali membentuk sudut $${a.deg}^\circ$ terhadap ${ref === 0 ? 'garis vertikal' : 'langit-langit (mendatar)'}${a.note}. Berapa tegangan setiap tali? ($g = 10\mss$)`,
      value: T,
      unit: 'N',
      explain: r`Komponen tegak kedua tali menahan berat: $2T${ref === 0 ? r`\cos` : r`\sin`} ${a.deg}^\circ = mg \Rightarrow T = \dfrac{${n(w)}}{2(${n(up, 3)})} = ${n(T)}\un{N}$. Perhatikan sudut diukur dari ${ref === 0 ? 'vertikal (pakai kosinus)' : 'mendatar (pakai sinus)'}.`,
      params: { w, sin: a.sin, cos: a.cos, ref },
    };
  }),
  gen('partikel', 'partikel-horizontal', 'Tali mendatar dan tali miring', 2, (g) => {
    const w = g.step(20, 200, 10);
    const a = g.pick(ANGLES);
    const ask = g.int(0, 1); // 0: tali miring, 1: tali mendatar
    const Tm = w / a.cos;
    const Th = (w * a.sin) / a.cos;
    const val = ask === 0 ? Tm : Th;
    const dis = ask === 0 ? [w * a.cos, w / a.sin, Th] : [(w * a.cos) / a.sin, w * a.sin, Tm];
    const o = numOptions(g, val, 'N', dis, 4, 3);
    return {
      kind: 'mc',
      q: r`Beban seberat $${n(w)}\un{N}$ tergantung pada simpul yang ditahan tali mendatar ke dinding dan tali miring ke langit-langit. Tali miring membentuk sudut $${a.deg}^\circ$ terhadap vertikal${a.note}. Besar tegangan tali ${ask === 0 ? 'miring' : 'mendatar'} adalah …`,
      ...o,
      explain: r`Tegak: $T_m\cos ${a.deg}^\circ = w \Rightarrow T_m = ${n(Tm, 4)}\un{N}$. Mendatar: $T_h = T_m\sin ${a.deg}^\circ = w\tan ${a.deg}^\circ = ${n(Th, 4)}\un{N}$.`,
      params: { w, sin: a.sin, cos: a.cos, ask },
    };
  }),
  gen('partikel', 'partikel-lami', 'Aturan Lami tiga tali', 3, (g) => {
    const w = g.step(50, 300, 10);
    const A = g.pick(ANGLES);
    const B = g.pick(ANGLES);
    const ask = g.int(0, 1); // 0: T1 (kiri), 1: T2 (kanan)
    const sAB = A.sin * B.cos + A.cos * B.sin; // sin(α + β)
    // Lami: T1/sin(90° + β) = T2/sin(90° + α) = w/sin(180° − α − β)
    const T1 = (w * B.cos) / sAB;
    const T2 = (w * A.cos) / sAB;
    const val = ask === 0 ? T1 : T2;
    const note = [...new Set([A.note, B.note].filter(Boolean))].join('');
    return {
      kind: 'num',
      q: r`Beban seberat $${n(w)}\un{N}$ digantung pada simpul tiga tali. Tali kiri membentuk sudut $\alpha = ${A.deg}^\circ$ dan tali kanan $\beta = ${B.deg}^\circ$ terhadap langit-langit (mendatar)${note}. Berapa tegangan tali ${ask === 0 ? 'kiri' : 'kanan'}?`,
      value: val,
      unit: 'N',
      explain: r`Sudut di hadapan $T_1$ adalah $90^\circ + \beta$, di hadapan $T_2$ adalah $90^\circ + \alpha$, di hadapan $w$ adalah $180^\circ - \alpha - \beta$. Lami: $T_${ask + 1} = \dfrac{w\cos ${ask === 0 ? B.deg : A.deg}^\circ}{\sin(\alpha + \beta)} = \dfrac{(${n(w)})(${n(ask === 0 ? B.cos : A.cos, 3)})}{${n(sAB, 3)}} = ${n(val)}\un{N}$.`,
      params: { w, sa: A.sin, ca: A.cos, sb: B.sin, cb: B.cos, ask },
    };
  }),
  gen('partikel', 'partikel-miring', 'Balok di bidang miring licin ditahan tali', 2, (g) => {
    const m = g.int(1, 10);
    const w = m * G;
    const a = g.pick(ANGLES);
    const mode = g.int(0, 1); // 0: tali sejajar bidang, 1: tali mendatar
    const ask = g.int(0, 1); // 0: T, 1: N
    const T = mode === 0 ? w * a.sin : (w * a.sin) / a.cos;
    const N = mode === 0 ? w * a.cos : w / a.cos;
    const val = ask === 0 ? T : N;
    return {
      kind: 'num',
      q: r`Balok kecil bermassa $${m}\un{kg}$ diam di bidang miring licin bersudut $${a.deg}^\circ$${a.note}, ditahan tali yang ${mode === 0 ? 'sejajar bidang miring' : 'mendatar'}. Berapa ${ask === 0 ? 'tegangan tali' : 'gaya normal bidang'}? ($g = 10\mss$)`,
      value: val,
      unit: 'N',
      explain:
        mode === 0
          ? r`Sumbu sejajar bidang: $T = mg\sin\theta = ${n(T)}\un{N}$. Tegak lurus bidang: $N = mg\cos\theta = ${n(N)}\un{N}$.`
          : r`Sejajar bidang: $T\cos\theta = mg\sin\theta \Rightarrow T = mg\tan\theta = ${n(T)}\un{N}$. Tegak lurus bidang: $N = mg\cos\theta + T\sin\theta = \dfrac{mg}{\cos\theta} = ${n(N)}\un{N}$.`,
      params: { w, sin: a.sin, cos: a.cos, mode, ask },
    };
  }),
  gen('partikel', 'partikel-urut', 'Urutkan tegangan tali simetris', 3, (g) => {
    const degs = g.shuffle([0, 30, 37, 45, 53, 60]).slice(0, 4);
    const w = g.step(20, 200, 20);
    const ans = degs.map((_, i) => i).sort((i, j) => degs[j] - degs[i]);
    return {
      kind: 'order',
      q: r`Beban yang sama ($${n(w)}\un{N}$) digantung dengan dua tali simetris pada empat susunan. Sudut setiap tali terhadap <b>vertikal</b> diberikan. Urutkan tegangan setiap tali dari yang <b>terbesar</b>.`,
      items: degs.map((d) => r`Sudut $${d}^\circ$`),
      ans,
      explain: r`$T = \dfrac{w}{2\cos\theta}$: makin besar sudut terhadap vertikal, makin kecil $\cos\theta$, makin besar tegangan. Pada $0^\circ$ setiap tali menahan setengah berat.`,
      params: { w, d0: degs[0], d1: degs[1], d2: degs[2], d3: degs[3] },
    };
  }),
];
