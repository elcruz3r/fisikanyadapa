/** Generator kuis elastisitas · khusus (pegas vertikal, bidang miring, lift, neraca). */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { ANGLES } from '../rotasi/common';
import { gen, n, r } from './common';

const G = 10;

/** Keadaan gerak lift; `s` = arah percepatan (+1 ke atas, −1 ke bawah, 0 tanpa percepatan). */
const GERAK = [
  { txt: 'bergerak ke atas dengan percepatan', s: 1, why: 'naik makin cepat', rel: 'searah' },
  { txt: 'bergerak ke atas dan diperlambat', s: -1, why: 'naik makin lambat', rel: 'berlawanan arah' },
  { txt: 'bergerak ke bawah dengan percepatan', s: -1, why: 'turun makin cepat', rel: 'searah' },
  { txt: 'bergerak ke bawah dan diperlambat', s: 1, why: 'turun makin lambat', rel: 'berlawanan arah' },
] as const;

/** Keadaan lift untuk soal pilih-semua (tanpa angka percepatan). */
const KEADAAN = [
  { txt: 'Lift diam di lantai 3.', s: 0 },
  { txt: 'Lift mulai bergerak naik dari lantai dasar.', s: 1 },
  { txt: 'Lift bergerak naik dengan kecepatan tetap.', s: 0 },
  { txt: 'Lift yang sedang naik mulai melambat untuk berhenti.', s: -1 },
  { txt: 'Lift mulai bergerak turun dari lantai atas.', s: -1 },
  { txt: 'Lift yang sedang turun mulai melambat untuk berhenti.', s: 1 },
  { txt: 'Lift bergerak turun dengan kecepatan tetap.', s: 0 },
] as const;

const arahA = (s: number) => (s > 0 ? 'ke atas' : 'ke bawah');

export const GENS: Generator[] = [
  gen('khusus', 'khusus-vertikal', 'Pegas vertikal berbeban: panjang akhir', 2, (g) => {
    const m = g.step(0.1, 2, 0.1);
    const k = g.step(50, 500, 25);
    const L0 = g.int(10, 30);
    const dx = ((m * G) / k) * 100;
    const L = L0 + dx;
    return {
      kind: 'num',
      q: r`Pegas dengan panjang mula-mula $${L0}\un{cm}$ dan konstanta $${n(k)}\Npm$ digantung vertikal, lalu ujung bawahnya diberi beban $${n(m)}\un{kg}$. Berapa panjang pegas saat beban diam? ($g = 10\mss$)`,
      value: L,
      unit: 'cm',
      explain: r`$\Delta x = \dfrac{mg}{k} = \dfrac{(${n(m)})(10)}{${n(k)}} = ${n(dx / 100, 3)}\un{m} = ${n(dx, 3)}\un{cm}$, jadi $L = ${L0} + ${n(dx, 3)} = ${n(L, 4)}\un{cm}$. Ingat: yang ditanya panjang akhir, bukan pertambahan panjang.`,
      solution: {
        known: [
          [r`Panjang mula-mula $L_0$`, r`$${L0}\un{cm}$`],
          [r`Konstanta pegas $k$`, r`$${n(k)}\Npm$`],
          [r`Massa beban $m$`, r`$${n(m)}\un{kg}$, $g = 10\mss$`],
        ],
        asked: [r`Panjang pegas saat beban diam $L$`],
        steps: [
          r`Beban diam berarti gaya pegas ke atas sama dengan berat: $k\,\Delta x = mg$.`,
          r`$\Delta x = \dfrac{mg}{k} = \dfrac{(${n(m)})(10)}{${n(k)}} = ${n(dx / 100, 3)}\un{m} = ${n(dx, 3)}\un{cm}$`,
          r`$L = L_0 + \Delta x = ${L0}\un{cm} + ${n(dx, 3)}\un{cm} = ${n(L, 4)}\un{cm}$`,
        ],
        answer: r`$L = ${n(L, 4)}\un{cm}$`,
        quick: r`Pegas teregang, jadi $L$ harus lebih dari $${L0}\un{cm}$ ✓.`,
        mistakes: r`Menjawab pertambahan panjang $\Delta x$ sebagai panjang akhir, atau menjumlahkan cm dengan meter.`,
      },
      params: { m, k, L0 },
    };
  }),
  gen('khusus', 'khusus-miring', 'Pegas di bidang miring licin', 2, (g) => {
    const m = g.step(0.5, 5, 0.5);
    const k = g.step(100, 1000, 50);
    const a = g.pick(ANGLES);
    const dx = ((m * G * a.sin) / k) * 100;
    const o = numOptions(g, dx, 'cm', [((m * G * a.cos) / k) * 100, ((m * G) / k) * 100, ((m * G * a.sin) / k) * 50]);
    return {
      kind: 'mc',
      q: r`Balok $${n(m)}\un{kg}$ diam di bidang miring licin bersudut $${a.deg}^\circ$${a.note}, ditahan pegas ($k = ${n(k)}\Npm$) yang sejajar bidang dan terikat di puncak bidang. Pertambahan panjang pegas adalah … ($g = 10\mss$)`,
      ...o,
      explain: r`Sepanjang bidang: $k\,\Delta x = mg\sin\theta \Rightarrow \Delta x = \dfrac{(${n(m)})(10)\sin ${a.deg}^\circ}{${n(k)}} = ${n(dx, 3)}\un{cm}$. Komponen $mg\cos\theta$ diimbangi gaya normal, bukan oleh pegas.`,
      solution: {
        known: [
          [r`Massa balok $m$`, r`$${n(m)}\un{kg}$, $g = 10\mss$`],
          [r`Konstanta pegas $k$`, r`$${n(k)}\Npm$`],
          [r`Sudut bidang $\theta$`, r`$${a.deg}^\circ$, $\sin\theta = ${n(a.sin, 3)}$`],
        ],
        asked: [r`Pertambahan panjang pegas $\Delta x$`],
        steps: [
          r`Uraikan berat: komponen $mg\cos\theta$ tegak lurus bidang diimbangi gaya normal, sedangkan komponen $mg\sin\theta$ sejajar bidang ditahan pegas (bidang licin, tanpa gesekan).`,
          r`$k\,\Delta x = mg\sin\theta \Rightarrow \Delta x = \dfrac{(${n(m)})(10)(${n(a.sin, 3)})}{${n(k)}} = ${n(dx / 100, 3)}\un{m}$`,
          r`$\Delta x = ${n(dx, 3)}\un{cm}$`,
        ],
        answer: r`$\Delta x = ${n(dx, 3)}\un{cm}$`,
        quick: r`Karena $\sin\theta < 1$, hasilnya lebih kecil daripada bila balok digantung tegak ($mg/k = ${n(((m * G) / k) * 100, 3)}\un{cm}$) ✓.`,
        mistakes: r`Memakai $mg\cos\theta$ (komponen yang tegak lurus bidang) atau seluruh berat $mg$ untuk pegas.`,
      },
      params: { m, k, sin: a.sin },
    };
  }),
  gen('khusus', 'khusus-lift', 'Pegas dalam lift dipercepat', 3, (g) => {
    const m = g.step(0.5, 3, 0.5);
    const k = g.step(100, 500, 50);
    const a = g.step(1, 4, 0.5);
    const c = g.pick(GERAK);
    const s = c.s;
    const dx = ((m * (G + s * a)) / k) * 100;
    const o = numOptions(g, dx, 'cm', [((m * (G - s * a)) / k) * 100, ((m * G) / k) * 100, ((m * a) / k) * 100]);
    return {
      kind: 'mc',
      q: r`Beban $${n(m)}\un{kg}$ digantung pada pegas ($k = ${n(k)}\Npm$) di langit-langit lift. Lift ${c.txt} $${n(a)}\mss$. Pertambahan panjang pegas saat beban diam relatif terhadap lift adalah … ($g = 10\mss$)`,
      ...o,
      explain: r`Percepatan lift mengarah ${arahA(s)}, jadi $k\,\Delta x = m(g ${s > 0 ? '+' : '-'} a)$: $\Delta x = \dfrac{${n(m)}(${n(G + s * a)})}{${n(k)}} = ${n(dx, 3)}\un{cm}$. Yang menentukan arah percepatan, bukan arah gerak.`,
      solution: {
        known: [
          [r`Massa beban $m$`, r`$${n(m)}\un{kg}$, $g = 10\mss$`],
          [r`Konstanta pegas $k$`, r`$${n(k)}\Npm$`],
          [r`Percepatan lift $a$`, r`$${n(a)}\mss$ ${arahA(s)} (lift ${c.why})`],
        ],
        asked: [r`Pertambahan panjang pegas $\Delta x$`],
        steps: [
          r`Lift ${c.why}, jadi percepatannya ${c.rel} gerak, yaitu ${arahA(s)}. Beban diam relatif terhadap lift sehingga ikut berpercepatan $${n(a)}\mss$ ${arahA(s)}.`,
          r`Hukum II Newton (positif ke atas): $k\,\Delta x - mg = m(${s > 0 ? '+' : '-'}a) \Rightarrow k\,\Delta x = m(g ${s > 0 ? '+' : '-'} a)$.`,
          r`$\Delta x = \dfrac{(${n(m)})(10 ${s > 0 ? '+' : '-'} ${n(a)})}{${n(k)}} = \dfrac{(${n(m)})(${n(G + s * a)})}{${n(k)}} = ${n(dx / 100, 3)}\un{m} = ${n(dx, 3)}\un{cm}$`,
        ],
        answer: r`$\Delta x = ${n(dx, 3)}\un{cm}$`,
        quick: r`Saat lift diam, $\Delta x = mg/k = ${n(((m * G) / k) * 100, 3)}\un{cm}$. Percepatan ${arahA(s)} membuat pegas ${s > 0 ? 'lebih' : 'kurang'} teregang, jadi hasilnya ${s > 0 ? 'lebih besar' : 'lebih kecil'} ✓.`,
        mistakes: r`Menentukan tanda dari arah gerak lift, padahal yang menentukan adalah arah percepatan: lift yang ${c.why} berpercepatan ${arahA(s)}.`,
      },
      params: { m, k, a, s },
    };
  }),
  gen('khusus', 'khusus-neraca', 'Bacaan neraca pegas di lift', 3, (g) => {
    const m = g.step(1, 10, 0.5);
    const a = g.step(0.5, 3, 0.5);
    const tetap = g.int(0, 4) === 0;
    const c = g.pick(GERAK);
    const s = tetap ? 0 : c.s;
    const F = m * (G + s * a);
    const gerak = tetap
      ? r`bergerak ke ${c.s > 0 ? 'atas' : 'bawah'} dengan kecepatan tetap $${n(a)}\ms$`
      : r`${c.txt} $${n(a)}\mss$`;
    return {
      kind: 'num',
      q: r`Tas bermassa $${n(m)}\un{kg}$ digantung pada neraca pegas (skala dalam newton) di dalam lift yang ${gerak}. Berapa angka yang ditunjukkan neraca? ($g = 10\mss$)`,
      value: F,
      unit: 'N',
      explain: tetap
        ? r`Kecepatan tetap berarti $a = 0$, jadi neraca menunjukkan berat sebenarnya: $F = mg = ${n(F)}\un{N}$.`
        : r`Percepatan ${arahA(s)}: $F = m(g ${s > 0 ? '+' : '-'} a) = ${n(m)}(${n(G + s * a)}) = ${n(F)}\un{N}$ (berat semu).`,
      solution: {
        known: [
          [r`Massa tas $m$`, r`$${n(m)}\un{kg}$, $g = 10\mss$`],
          tetap
            ? [r`Gerak lift`, r`kecepatan tetap $${n(a)}\ms$, jadi percepatan $a = 0$`]
            : [r`Percepatan lift $a$`, r`$${n(a)}\mss$ ${arahA(s)} (lift ${c.why})`],
        ],
        asked: [r`Angka yang ditunjukkan neraca $F$`],
        steps: tetap
          ? [
              r`Neraca menunjukkan gaya tegangan pegasnya. Kecepatan tetap berarti percepatan nol, sehingga $\Sigma F = 0$.`,
              r`$F - mg = 0 \Rightarrow F = mg = (${n(m)})(10) = ${n(F)}\un{N}$`,
            ]
          : [
              r`Neraca menunjukkan gaya tegangan pegasnya. Lift ${c.why}, jadi percepatannya ${c.rel} gerak, yaitu ${arahA(s)}.`,
              r`Hukum II Newton (positif ke atas): $F - mg = m(${s > 0 ? '+' : '-'}a) \Rightarrow F = m(g ${s > 0 ? '+' : '-'} a)$.`,
              r`$F = (${n(m)})(10 ${s > 0 ? '+' : '-'} ${n(a)}) = (${n(m)})(${n(G + s * a)}) = ${n(F)}\un{N}$`,
            ],
        answer: r`$F = ${n(F)}\un{N}$`,
        quick: tetap
          ? r`Gerak dengan kecepatan tetap tidak mengubah bacaan; neraca sama dengan berat sebenarnya ✓.`
          : r`Berat sebenarnya $mg = ${n(m * G)}\un{N}$. Percepatan ${arahA(s)} membuat bacaan ${s > 0 ? 'lebih besar' : 'lebih kecil'} dari berat ✓.`,
        mistakes: tetap
          ? r`Mengira lift yang bergerak selalu mengubah bacaan neraca; yang berpengaruh hanya percepatan, bukan kecepatan.`
          : r`Menentukan tanda dari arah gerak lift, padahal yang menentukan adalah arah percepatan.`,
      },
      params: { m, a, s },
    };
  }),
  gen('khusus', 'khusus-lebih-berat', 'Kapan neraca menunjukkan lebih dari berat', 3, (g) => {
    let pick = g.shuffle(KEADAAN.map((_, i) => i)).slice(0, 5);
    const want = g.sign();
    const count = (p: number[]) => p.filter((i) => KEADAAN[i].s === want).length;
    for (let t = 0; t < 50 && (count(pick) < 1 || count(pick) > 4); t++)
      pick = g.shuffle(KEADAAN.map((_, i) => i)).slice(0, 5);
    const ans = pick.map((i, j) => (KEADAAN[i].s === want ? j : -1)).filter((j) => j >= 0);
    return {
      kind: 'multi',
      q: r`Seorang siswa berdiri di atas timbangan badan di dalam lift. Pilih <b>semua</b> keadaan ketika timbangan menunjukkan angka <b>${want > 0 ? 'lebih besar' : 'lebih kecil'}</b> daripada saat lift diam.`,
      opts: pick.map((i) => KEADAAN[i].txt),
      ans,
      explain: r`Bacaan timbangan $N = m(g + a)$ dengan $a$ positif ke atas. Angka ${want > 0 ? 'lebih besar' : 'lebih kecil'} bila percepatan lift mengarah ${want > 0 ? 'ke atas (mulai naik, atau turun lalu melambat)' : 'ke bawah (mulai turun, atau naik lalu melambat)'}. Kecepatan tetap atau diam: angkanya sama dengan berat sebenarnya. Cek tiap pilihan: ${pick
        .map((i, j) => {
          const s = KEADAAN[i].s;
          const hasil = s > 0 ? 'lebih besar' : s < 0 ? 'lebih kecil' : 'sama dengan berat';
          return `(${j + 1}) percepatan ${s === 0 ? 'nol' : arahA(s)}, angka ${hasil} — ${s === want ? 'dipilih' : 'tidak dipilih'}`;
        })
        .join('; ')}.`,
      params: { want, o0: pick[0], o1: pick[1], o2: pick[2], o3: pick[3], o4: pick[4] },
    };
  }),
  gen('khusus', 'khusus-dua-beban', 'Dua beban dan dua pegas digantung', 3, (g) => {
    const k1 = g.step(100, 500, 50);
    const k2 = g.step(100, 500, 50);
    const m1 = g.step(0.5, 3, 0.5);
    const m2 = g.step(0.5, 3, 0.5);
    const d1 = (((m1 + m2) * G) / k1) * 100;
    const d2 = ((m2 * G) / k2) * 100;
    const y = d1 + d2;
    return {
      kind: 'num',
      q: r`Pegas 1 ($k_1 = ${n(k1)}\Npm$) digantung di langit-langit dengan beban $m_1 = ${n(m1)}\un{kg}$ di ujungnya. Di bawah $m_1$ digantung pegas 2 ($k_2 = ${n(k2)}\Npm$) dengan beban $m_2 = ${n(m2)}\un{kg}$. Berapa sentimeter beban $m_2$ turun dibanding saat kedua pegas belum teregang? ($g = 10\mss$)`,
      value: y,
      unit: 'cm',
      explain: r`Pegas 1 menahan kedua beban: $\Delta x_1 = \dfrac{(${n(m1)} + ${n(m2)})(10)}{${n(k1)}} = ${n(d1, 3)}\un{cm}$. Pegas 2 hanya menahan $m_2$: $\Delta x_2 = \dfrac{(${n(m2)})(10)}{${n(k2)}} = ${n(d2, 3)}\un{cm}$. $m_2$ turun $\Delta x_1 + \Delta x_2 = ${n(y, 3)}\un{cm}$.`,
      solution: {
        known: [
          [r`Pegas 1`, r`$k_1 = ${n(k1)}\Npm$, beban $m_1 = ${n(m1)}\un{kg}$`],
          [r`Pegas 2`, r`$k_2 = ${n(k2)}\Npm$, beban $m_2 = ${n(m2)}\un{kg}$`],
          [r`$g$`, r`$10\mss$ (pegas dianggap ringan)`],
        ],
        asked: [r`Turunnya beban $m_2$ (dalam cm)`],
        steps: [
          r`Pegas 1 menahan semua yang tergantung di bawahnya, yaitu $m_1$ dan $m_2$: $\Delta x_1 = \dfrac{(m_1 + m_2)g}{k_1} = \dfrac{(${n(m1)} + ${n(m2)})(10)}{${n(k1)}} = ${n(d1 / 100, 3)}\un{m} = ${n(d1, 3)}\un{cm}$.`,
          r`Pegas 2 hanya menahan $m_2$: $\Delta x_2 = \dfrac{m_2g}{k_2} = \dfrac{(${n(m2)})(10)}{${n(k2)}} = ${n(d2 / 100, 3)}\un{m} = ${n(d2, 3)}\un{cm}$.`,
          r`$m_2$ turun karena kedua pegas teregang: $y = \Delta x_1 + \Delta x_2 = ${n(d1, 3)} + ${n(d2, 3)} = ${n(y, 3)}\un{cm}$`,
        ],
        answer: r`$y = ${n(y, 3)}\un{cm}$`,
        quick: r`$y$ harus lebih besar daripada regangan masing-masing pegas ✓; $m_1$ sendiri hanya turun $\Delta x_1 = ${n(d1, 3)}\un{cm}$.`,
        mistakes: r`Menganggap pegas 1 hanya menahan $m_1$, atau hanya menjawab regangan pegas 2.`,
      },
      params: { k1, k2, m1, m2 },
    };
  }),
];
