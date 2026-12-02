/** Generator kuis keseimbangan · partikel. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { ANGLES, gen, n, r } from './common';

const G = 10;
/** cos sudut "buku" untuk penjelasan urutan tegangan. */
const COS: Record<number, number> = { 0: 1, 30: Math.sqrt(3) / 2, 37: 0.8, 45: Math.SQRT1_2, 53: 0.6, 60: 0.5 };

export const GENS: Generator[] = [
  gen('partikel', 'partikel-simetris', 'Dua tali simetris', 2, (g) => {
    const m = g.step(1, 10, 0.5);
    const w = m * G;
    const a = g.pick(ANGLES);
    const ref = g.int(0, 1); // 0: sudut terhadap vertikal, 1: terhadap langit-langit (mendatar)
    const up = ref === 0 ? a.cos : a.sin; // komponen tegak per satuan tegangan
    const T = w / (2 * up);
    const fn = ref === 0 ? r`\cos` : r`\sin`;
    return {
      kind: 'num',
      q: r`Beban bermassa $${n(m)}\un{kg}$ digantung dengan dua tali sama panjang yang simetris. Setiap tali membentuk sudut $${a.deg}^\circ$ terhadap ${ref === 0 ? 'garis vertikal' : 'langit-langit (mendatar)'}${a.note}. Berapa tegangan setiap tali? ($g = 10\mss$)`,
      value: T,
      unit: 'N',
      explain: r`Komponen tegak kedua tali menahan berat: $2T${ref === 0 ? r`\cos` : r`\sin`} ${a.deg}^\circ = mg \Rightarrow T = \dfrac{${n(w)}}{2(${n(up, 3)})} = ${n(T)}\un{N}$. Perhatikan sudut diukur dari ${ref === 0 ? 'vertikal (pakai kosinus)' : 'mendatar (pakai sinus)'}.`,
      solution: {
        known: [
          [r`Massa $m$`, r`$${n(m)}\un{kg}$ → $w = mg = ${n(w)}\un{N}$`],
          [r`Sudut tiap tali`, r`$${a.deg}^\circ$ terhadap ${ref === 0 ? 'vertikal' : 'mendatar'}`],
          [r`$g$`, r`$10\mss$`],
        ],
        asked: [r`Tegangan setiap tali $T$`],
        steps: [
          r`Tinjau beban sebagai partikel. Karena susunannya simetris, kedua tegangan sama besar dan komponen mendatarnya saling meniadakan.`,
          r`Sudut diukur dari ${ref === 0 ? 'vertikal' : 'mendatar'}, jadi komponen tegak tiap tali $T${fn} ${a.deg}^\circ$. $\Sigma F_y = 0$: $2T${fn} ${a.deg}^\circ = w$`,
          r`$T = \dfrac{w}{2${fn} ${a.deg}^\circ} = \dfrac{${n(w)}\un{N}}{2(${n(up, 3)})} = ${n(T)}\un{N}$`,
        ],
        answer: r`$T = ${n(T)}\un{N}$`,
        quick: r`Bila kedua tali tegak, tiap tali cukup menahan $w/2 = ${n(w / 2)}\un{N}$. Tali miring harus lebih tegang, dan memang $${n(T)}\un{N} > ${n(w / 2)}\un{N}$ ✓.`,
        mistakes: r`Memakai ${ref === 0 ? 'sinus' : 'kosinus'} padahal sudut diukur dari ${ref === 0 ? 'vertikal' : 'mendatar'}, atau lupa faktor 2 sehingga satu tali dianggap menahan seluruh berat.`,
      },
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
      solution: {
        known: [
          [r`Berat $w$`, r`$${n(w)}\un{N}$`],
          [r`Sudut tali miring $\theta$`, r`$${a.deg}^\circ$ terhadap vertikal`],
        ],
        asked: [ask === 0 ? r`Tegangan tali miring $T_m$` : r`Tegangan tali mendatar $T_h$`],
        steps: [
          r`Tinjau simpul. Gaya yang bekerja: $w$ ke bawah, $T_h$ mendatar, dan $T_m$ miring. Karena $\theta$ diukur dari vertikal, komponen tegak $T_m$ adalah $T_m\cos\theta$ dan komponen mendatarnya $T_m\sin\theta$.`,
          r`$\Sigma F_y = 0$: $T_m\cos ${a.deg}^\circ = w \Rightarrow T_m = \dfrac{${n(w)}\un{N}}{${n(a.cos, 3)}} = ${n(Tm, 4)}\un{N}$`,
          r`$\Sigma F_x = 0$: $T_h = T_m\sin ${a.deg}^\circ = w\tan ${a.deg}^\circ = ${n(Th, 4)}\un{N}$`,
        ],
        answer: ask === 0 ? r`$T_m = ${n(Tm, 4)}\un{N}$` : r`$T_h = ${n(Th, 4)}\un{N}$`,
        quick: r`Tali miring menahan seluruh berat lewat komponen tegaknya, jadi $T_m > w$ ($${n(Tm, 4)} > ${n(w)}$) ✓. Ketiga gaya membentuk segitiga siku-siku dengan $T_m$ sebagai sisi miring: $T_m^2 = T_h^2 + w^2$.`,
        mistakes: r`Memakai $\sin\theta$ untuk komponen tegak padahal sudut diukur dari vertikal, sehingga tegangan tertukar dengan nilai $w/\sin\theta$ atau $w\cot\theta$.`,
      },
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
      solution: {
        known: [
          [r`Berat $w$`, r`$${n(w)}\un{N}$`],
          [r`Tali kiri`, r`$\alpha = ${A.deg}^\circ$ terhadap mendatar`],
          [r`Tali kanan`, r`$\beta = ${B.deg}^\circ$ terhadap mendatar`],
        ],
        asked: [ask === 0 ? r`Tegangan tali kiri $T_1$` : r`Tegangan tali kanan $T_2$`],
        steps: [
          r`Tiga gaya pada simpul seimbang, jadi berlaku aturan Lami: tiap gaya sebanding dengan sinus sudut di hadapannya (sudut antara dua gaya lainnya).`,
          r`Sudut di hadapan $T_1$: $90^\circ + \beta$; di hadapan $T_2$: $90^\circ + \alpha$; di hadapan $w$: $180^\circ - (\alpha + \beta)$. Karena $\sin(90^\circ + x) = \cos x$ dan $\sin(180^\circ - x) = \sin x$, diperoleh $\dfrac{T_${ask + 1}}{\cos ${ask === 0 ? B.deg : A.deg}^\circ} = \dfrac{w}{\sin(\alpha + \beta)}$.`,
          r`$\sin(\alpha + \beta) = \sin\alpha\cos\beta + \cos\alpha\sin\beta = ${n(sAB, 3)}$`,
          r`$T_${ask + 1} = \dfrac{(${n(w)}\un{N})(${n(ask === 0 ? B.cos : A.cos, 3)})}{${n(sAB, 3)}} = ${n(val)}\un{N}$`,
        ],
        answer: r`$T_${ask + 1} = ${n(val)}\un{N}$`,
        quick: r`Cek $\Sigma F_x = 0$: $T_1\cos\alpha = T_2\cos\beta = ${n(T1 * A.cos)}\un{N}$ ✓. Tali yang lebih curam (sudut terhadap mendatar lebih besar) menanggung tegangan lebih besar.`,
        mistakes: r`Memakai $\alpha$ atau $\beta$ langsung sebagai sudut di hadapan gaya. Pada aturan Lami, yang dipakai adalah sudut antara dua gaya lainnya.`,
      },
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
      solution: {
        known: [
          [r`Massa $m$`, r`$${m}\un{kg}$ → $w = mg = ${n(w)}\un{N}$`],
          [r`Sudut bidang $\theta$`, r`$${a.deg}^\circ$, bidang licin`],
          [r`Arah tali`, mode === 0 ? 'sejajar bidang miring' : 'mendatar'],
        ],
        asked: [ask === 0 ? r`Tegangan tali $T$` : r`Gaya normal $N$`],
        steps:
          mode === 0
            ? [
                r`Pakai sumbu sejajar dan tegak lurus bidang. Berat diuraikan: $w\sin\theta$ menuruni bidang dan $w\cos\theta$ menekan bidang.`,
                r`Sejajar bidang: $T = w\sin ${a.deg}^\circ = (${n(w)}\un{N})(${n(a.sin, 3)}) = ${n(T)}\un{N}$`,
                r`Tegak lurus bidang: $N = w\cos ${a.deg}^\circ = (${n(w)}\un{N})(${n(a.cos, 3)}) = ${n(N)}\un{N}$`,
              ]
            : [
                r`Pakai sumbu sejajar dan tegak lurus bidang. Tali mendatar juga diuraikan: $T\cos\theta$ mendaki bidang dan $T\sin\theta$ menekan bidang.`,
                r`Sejajar bidang: $T\cos\theta = w\sin\theta \Rightarrow T = w\tan ${a.deg}^\circ = ${n(T)}\un{N}$`,
                r`Tegak lurus bidang: $N = w\cos\theta + T\sin\theta = \dfrac{w}{\cos\theta} = \dfrac{${n(w)}\un{N}}{${n(a.cos, 3)}} = ${n(N)}\un{N}$`,
              ],
        answer: ask === 0 ? r`$T = ${n(T)}\un{N}$` : r`$N = ${n(N)}\un{N}$`,
        quick:
          mode === 0
            ? r`$T$ dan $N$ adalah dua komponen tegak lurus dari berat, jadi $T^2 + N^2 = w^2$ dan keduanya lebih kecil dari $w = ${n(w)}\un{N}$ ✓.`
            : r`Arah vertikal: hanya $N$ yang punya komponen tegak, jadi $N\cos\theta = w$ ✓. Tali mendatar membuat $N > w$, tidak seperti biasanya.`,
        mistakes:
          mode === 0
            ? r`Tertukar sinus dan kosinus: komponen berat yang sejajar bidang adalah $w\sin\theta$, bukan $w\cos\theta$.`
            : r`Menganggap $N = w\cos\theta$ seperti biasa, padahal tali mendatar ikut menekan balok ke bidang dengan $T\sin\theta$.`,
      },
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
      explain: r`Untuk dua tali simetris berlaku $2T\cos\theta = w$, jadi $T = \dfrac{w}{2\cos\theta}$. Makin besar sudut terhadap vertikal, makin kecil $\cos\theta$, sehingga tegangan makin besar. Pada $0^\circ$ setiap tali menahan tepat setengah berat. Nilainya dari terbesar: ${ans.map((i) => r`$${degs[i]}^\circ$: $T = ${n(w / (2 * COS[degs[i]]), 3)}\un{N}$`).join('; ')}.`,
      params: { w, d0: degs[0], d1: degs[1], d2: degs[2], d3: degs[3] },
    };
  }),
];
