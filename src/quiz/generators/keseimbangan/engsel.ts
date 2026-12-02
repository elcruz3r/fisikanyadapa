/** Generator kuis keseimbangan · engsel. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { ANGLES, gen, n, r } from './common';

const G = 10;
/** Sudut tali yang dipakai (30°, 37°, 53°, 60°). */
const ROPE = ANGLES.filter((a) => a.deg !== 45);

export const GENS: Generator[] = [
  gen('engsel', 'engsel-tali', 'Tegangan tali batang berengsel', 2, (g) => {
    const L = g.step(1, 5, 0.5);
    const mb = g.step(2, 20, 2);
    const m = g.step(5, 40, 5);
    const a = g.pick(ROPE);
    const T = (mb * G * (L / 2) + m * G * L) / (L * a.sin);
    return {
      kind: 'num',
      q: r`Batang homogen sepanjang $${n(L)}\un{m}$ bermassa $${n(mb)}\un{kg}$ dipasang mendatar dengan engsel di dinding. Ujung bebasnya diikat tali ke dinding sehingga tali membentuk sudut $${a.deg}^\circ$ dengan batang${a.note}, dan pada ujung itu digantungkan beban $${n(m)}\un{kg}$. Berapa tegangan tali? ($g = 10\mss$)`,
      value: T,
      unit: 'N',
      explain: r`Poros di engsel: $T\sin ${a.deg}^\circ\,(${n(L)}) = ${n(mb * G)}(${n(L / 2)}) + ${n(m * G)}(${n(L)}) \Rightarrow T = ${n(T)}\un{N}$. Hanya komponen tali yang tegak lurus batang yang berlengan momen.`,
      solution: {
        known: [
          [r`Batang`, r`$L = ${n(L)}\un{m}$, $m_b = ${n(mb)}\un{kg}$ → $w_b = ${n(mb * G)}\un{N}$ di tengah`],
          [r`Beban di ujung`, r`$${n(m)}\un{kg}$ → $w = ${n(m * G)}\un{N}$`],
          [r`Sudut tali–batang $\theta$`, r`$${a.deg}^\circ$, $\sin\theta = ${n(a.sin, 3)}$`],
        ],
        asked: [r`Tegangan tali $T$`],
        steps: [
          r`Pilih poros di engsel: gaya engsel yang belum diketahui besar dan arahnya tidak muncul di persamaan torsi.`,
          r`Hanya komponen tali yang tegak lurus batang, $T\sin\theta$, yang berlengan momen $L$. Berat batang berlengan $${n(L / 2)}\un{m}$, beban berlengan $${n(L)}\un{m}$.`,
          r`$\Sigma\tau_{\text{engsel}} = 0$: $T\sin ${a.deg}^\circ\,(${n(L)}) = (${n(mb * G)})(${n(L / 2)}) + (${n(m * G)})(${n(L)}) = ${n(mb * G * (L / 2) + m * G * L)}\Nm$`,
          r`$T = \dfrac{${n(mb * G * (L / 2) + m * G * L)}\Nm}{(${n(L)}\un{m})(${n(a.sin, 3)})} = ${n(T)}\un{N}$`,
        ],
        answer: r`$T = ${n(T)}\un{N}$`,
        quick: r`$L$ sebenarnya saling coret: $T = \dfrac{\tfrac12 w_b + w}{\sin\theta} = \dfrac{${n((mb * G) / 2 + m * G)}}{${n(a.sin, 3)}} = ${n(T)}\un{N}$ ✓. Karena $\sin\theta < 1$, $T$ lebih besar dari $\tfrac12 w_b + w$.`,
        mistakes: r`Mengalikan $T$ langsung dengan $L$ tanpa menguraikannya, atau memakai $\cos\theta$. Hanya komponen tegak lurus batang ($T\sin\theta$) yang menghasilkan torsi.`,
      },
      params: { L, mb, m, sin: a.sin, cos: a.cos },
    };
  }),
  gen('engsel', 'engsel-gaya', 'Besar gaya engsel', 3, (g) => {
    const L = g.step(1, 5, 0.5);
    const mb = g.step(2, 20, 2);
    const m = g.step(5, 40, 5);
    const a = g.pick(ROPE);
    const wb = mb * G;
    const w = m * G;
    const T = (wb / 2 + w) / a.sin;
    const H = T * a.cos;
    const V = wb + w - T * a.sin;
    const R = Math.hypot(H, V);
    const o = numOptions(g, R, 'N', [H, Math.hypot(H, wb + w), T, H + V], 4, 3);
    return {
      kind: 'mc',
      q: r`Batang homogen sepanjang $${n(L)}\un{m}$ bermassa $${n(mb)}\un{kg}$ berengsel di dinding dan ditahan mendatar oleh tali dari ujung bebasnya ke dinding. Tali membentuk sudut $${a.deg}^\circ$ dengan batang${a.note}, dan beban $${n(m)}\un{kg}$ tergantung di ujung bebas. Besar gaya engsel adalah … ($g = 10\mss$)`,
      ...o,
      explain: r`$T = \dfrac{\tfrac12 w_b + w}{\sin ${a.deg}^\circ} = ${n(T)}\un{N}$, lalu $H = T\cos ${a.deg}^\circ = ${n(H)}\un{N}$ dan $V = w_b + w - T\sin ${a.deg}^\circ = ${n(V)}\un{N}$. $R = \sqrt{H^2 + V^2} = ${n(R, 3)}\un{N}$. Komponen tegak engsel bukan berat total.`,
      solution: {
        known: [
          [r`Batang`, r`$L = ${n(L)}\un{m}$, $w_b = ${n(wb)}\un{N}$ di tengah`],
          [r`Beban di ujung`, r`$w = ${n(w)}\un{N}$`],
          [r`Sudut tali–batang $\theta$`, r`$${a.deg}^\circ$`],
        ],
        asked: [r`Besar gaya engsel $R$`],
        steps: [
          r`Poros di engsel: $T\sin\theta\,L = w_b\tfrac{L}{2} + wL \Rightarrow T = \dfrac{\tfrac12 w_b + w}{\sin ${a.deg}^\circ} = \dfrac{${n(wb / 2 + w)}\un{N}}{${n(a.sin, 3)}} = ${n(T)}\un{N}$`,
          r`$\Sigma F_x = 0$: komponen mendatar engsel mengimbangi $T\cos\theta$, jadi $H = (${n(T)})(${n(a.cos, 3)}) = ${n(H)}\un{N}$`,
          r`$\Sigma F_y = 0$: $V = w_b + w - T\sin\theta = ${n(wb + w)} - ${n(T * a.sin)} = ${n(V)}\un{N}$`,
          r`$R = \sqrt{H^2 + V^2} = \sqrt{(${n(H)})^2 + (${n(V)})^2} = ${n(R, 3)}\un{N}$`,
        ],
        answer: r`$R = ${n(R, 3)}\un{N}$`,
        quick: r`Komponen tegak engsel ternyata $V = \tfrac12 w_b = ${n(wb / 2)}\un{N}$: tali menahan seluruh beban ditambah setengah berat batang, engsel menahan sisanya ✓.`,
        mistakes: r`Menganggap komponen tegak engsel sama dengan berat total ($${n(wb + w)}\un{N}$), atau menjawab $H$ saja tanpa menggabungkannya dengan $V$.`,
      },
      params: { L, mb, m, sin: a.sin, cos: a.cos },
    };
  }),
  gen('engsel', 'engsel-bisep', 'Gaya otot bisep', 2, (g) => {
    const dF = g.step(0.03, 0.06, 0.01);
    const ml = g.step(1, 2.5, 0.5);
    const dl = g.step(0.12, 0.18, 0.01);
    const mb = g.step(1, 8, 1);
    const db = g.step(0.28, 0.36, 0.01);
    const F = (ml * G * dl + mb * G * db) / dF;
    const cm = (x: number) => n(x * 100);
    return {
      kind: 'num',
      q: r`Lengan bawah mendatar memegang beban $${n(mb)}\un{kg}$ di telapak tangan, $${cm(db)}\un{cm}$ dari siku. Massa lengan bawah $${n(ml)}\un{kg}$ dengan titik berat $${cm(dl)}\un{cm}$ dari siku. Otot bisep menempel $${cm(dF)}\un{cm}$ dari siku dan menarik tegak ke atas. Berapa gaya otot bisep? ($g = 10\mss$)`,
      value: F,
      unit: 'N',
      explain: r`Poros di siku: $F(${n(dF)}) = ${n(ml * G)}(${n(dl)}) + ${n(mb * G)}(${n(db)}) \Rightarrow F = ${n(F)}\un{N}$, jauh lebih besar dari berat beban karena lengan momen otot sangat pendek (tuas jenis III).`,
      solution: {
        known: [
          [r`Beban`, r`$${n(mb)}\un{kg}$ → $${n(mb * G)}\un{N}$, $${cm(db)}\un{cm} = ${n(db)}\un{m}$ dari siku`],
          [r`Lengan bawah`, r`$${n(ml)}\un{kg}$ → $${n(ml * G)}\un{N}$, $${cm(dl)}\un{cm} = ${n(dl)}\un{m}$ dari siku`],
          [r`Otot bisep`, r`$${cm(dF)}\un{cm} = ${n(dF)}\un{m}$ dari siku, menarik tegak ke atas`],
        ],
        asked: [r`Gaya otot bisep $F$`],
        steps: [
          r`Lengan bawah adalah tuas dengan poros di siku. Gaya sendi siku tidak muncul bila torsi dihitung terhadap siku.`,
          r`$\Sigma\tau_{\text{siku}} = 0$: $F(${n(dF)}) = (${n(ml * G)})(${n(dl)}) + (${n(mb * G)})(${n(db)}) = ${n(ml * G * dl + mb * G * db)}\Nm$`,
          r`$F = \dfrac{${n(ml * G * dl + mb * G * db)}\Nm}{${n(dF)}\un{m}} = ${n(F)}\un{N}$`,
        ],
        answer: r`$F = ${n(F)}\un{N}$`,
        quick: r`Gaya otot jauh lebih besar dari berat beban ($${n(mb * G)}\un{N}$) karena lengan otot hanya $${cm(dF)}\un{cm}$. Ini ciri tuas jenis III: gaya besar ditukar dengan gerak ujung tangan yang cepat ✓.`,
        mistakes: r`Lupa torsi berat lengan bawah sendiri, atau mencampur satuan cm dan m dalam satu persamaan torsi.`,
      },
      params: { dF, ml, dl, mb, db },
    };
  }),
  gen('engsel', 'engsel-tmax', 'Posisi beban terjauh sebelum tali putus', 3, (g) => {
    const draw = () => {
      const L = g.int(2, 5);
      const mb = g.step(4, 12, 2);
      const m = g.step(10, 40, 5);
      const a = g.pick(ROPE);
      const f = g.step(0.3, 0.8, 0.1);
      const Tm = Math.round((G * (mb / 2 + m * f)) / a.sin / 10) * 10;
      const x = (Tm * a.sin * L - mb * G * (L / 2)) / (m * G);
      return { L, mb, m, a, Tm, x };
    };
    let s = draw();
    for (let t = 0; t < 100 && !(s.x > 0.1 * s.L && s.x < 0.9 * s.L); t++) s = draw();
    if (!(s.x > 0.1 * s.L && s.x < 0.9 * s.L)) s = { L: 4, mb: 10, m: 30, a: ROPE[0], Tm: 400, x: 2 };
    const { L, mb, m, a, Tm, x } = s;
    return {
      kind: 'num',
      q: r`Batang homogen sepanjang $${L}\un{m}$ bermassa $${n(mb)}\un{kg}$ berengsel di dinding dan ditahan mendatar oleh tali dari ujung bebasnya, membentuk sudut $${a.deg}^\circ$ dengan batang${a.note}. Tali putus bila tegangannya melebihi $${n(Tm)}\un{N}$. Kotak $${n(m)}\un{kg}$ digeser dari engsel ke arah ujung. Berapa jarak terjauh kotak dari engsel sebelum tali putus? ($g = 10\mss$)`,
      value: x,
      unit: 'm',
      explain: r`$T_\text{maks}\sin ${a.deg}^\circ\,L = w_b\tfrac{L}{2} + w\,x \Rightarrow x = \dfrac{(${n(Tm)})(${n(a.sin, 3)})(${L}) - (${n(mb * G)})(${n(L / 2)})}{${n(m * G)}} = ${n(x)}\un{m}$.`,
      solution: {
        known: [
          [r`Batang`, r`$L = ${L}\un{m}$, $w_b = ${n(mb * G)}\un{N}$ di tengah`],
          [r`Kotak`, r`$w = ${n(m * G)}\un{N}$, berjarak $x$ dari engsel`],
          [r`Tali`, r`$\theta = ${a.deg}^\circ$ terhadap batang, $T_\text{maks} = ${n(Tm)}\un{N}$`],
        ],
        asked: [r`Jarak terjauh $x$ kotak dari engsel`],
        steps: [
          r`Makin jauh kotak dari engsel, makin besar torsinya sehingga tegangan tali naik. Jarak terjauh dicapai saat $T = T_\text{maks}$.`,
          r`Poros di engsel: $T_\text{maks}\sin\theta\,L = w_b\tfrac{L}{2} + w\,x$`,
          r`$(${n(Tm)})(${n(a.sin, 3)})(${L}) = (${n(mb * G)})(${n(L / 2)}) + (${n(m * G)})\,x$`,
          r`$x = \dfrac{${n(Tm * a.sin * L)} - ${n(mb * G * (L / 2))}}{${n(m * G)}} = ${n(x)}\un{m}$`,
        ],
        answer: r`$x = ${n(x)}\un{m}$ dari engsel`,
        quick: r`$0 < x = ${n(x)}\un{m} < L = ${L}\un{m}$, jadi kotak masih berada di atas batang ✓. Satuan: $\Nm / \un{N} = \un{m}$.`,
        mistakes: r`Lupa torsi berat batang sendiri, atau memakai $T_\text{maks}$ tanpa dikalikan $\sin\theta$.`,
      },
      params: { L, mb, m, sin: a.sin, Tm },
    };
  }),
  gen('engsel', 'engsel-pintu', 'Gaya mendatar engsel pintu', 3, (g) => {
    const b = g.step(0.7, 1, 0.1);
    const m = g.step(15, 40, 1);
    const h = g.step(1.2, 1.9, 0.1);
    const H = (m * G * (b / 2)) / h;
    const o = numOptions(g, H, 'N', [(m * G * b) / h, (m * G) / 2, (m * G * h) / (2 * b)], 4, 3);
    return {
      kind: 'mc',
      q: r`Pintu homogen selebar $${n(b)}\un{m}$ bermassa $${n(m)}\un{kg}$ dipasang dengan dua engsel yang berjarak $${n(h)}\un{m}$ satu sama lain. Besar gaya mendatar pada engsel atas adalah … ($g = 10\mss$)`,
      ...o,
      explain: r`Poros di engsel bawah: $H\,(${n(h)}) = w\,\tfrac{b}{2} = ${n(m * G)}(${n(b / 2)}) \Rightarrow H = ${n(H, 3)}\un{N}$. Titik berat pintu berada di tengah lebarnya, bukan di tepi.`,
      solution: {
        known: [
          [r`Pintu`, r`lebar $b = ${n(b)}\un{m}$, $m = ${n(m)}\un{kg}$ → $w = ${n(m * G)}\un{N}$`],
          [r`Jarak antarengsel $h$`, r`$${n(h)}\un{m}$`],
        ],
        asked: [r`Gaya mendatar $H$ pada engsel atas`],
        steps: [
          r`Berat pintu bekerja di tengah lebarnya, $\tfrac{b}{2} = ${n(b / 2)}\un{m}$ dari garis engsel, sehingga cenderung memutar pintu menjauhi dinding di bagian atas.`,
          r`Pilih poros di engsel bawah agar gaya engsel bawah tidak muncul. Gaya mendatar engsel atas berlengan $h$.`,
          r`$\Sigma\tau = 0$: $H(${n(h)}) = (${n(m * G)})(${n(b / 2)}) \Rightarrow H = ${n(H, 3)}\un{N}$`,
        ],
        answer: r`$H = ${n(H, 3)}\un{N}$`,
        quick: r`$\Sigma F_x = 0$, jadi engsel bawah juga menerima gaya mendatar $${n(H, 3)}\un{N}$ tetapi berlawanan arah ✓. Makin jauh jarak kedua engsel, makin kecil gaya ini.`,
        mistakes: r`Memakai lebar penuh $b$ sebagai lengan berat, padahal titik berat pintu ada di tengah lebarnya.`,
      },
      params: { b, m, h },
    };
  }),
  gen('engsel', 'engsel-pernyataan', 'Arah gaya engsel (B–S)', 3, (g) => {
    const half = g.int(0, 1); // 1: tali diikat di tengah batang, 0: di ujung
    const light = g.int(0, 1); // 1: batang ringan
    const a = g.pick(ROPE);
    const mb = light ? 0 : g.step(2, 20, 2);
    const p = half ? 0.5 : 1;
    // hindari T tepat sama dengan berat total (pernyataan ketiga jadi ambigu)
    let m = g.step(5, 30, 5);
    while (Math.abs((mb * G * 0.5 + m * G) / p / a.sin - (mb + m) * G) < 1) m += 5;
    const Ty = (mb * G * 0.5 + m * G) / p;
    const T = Ty / a.sin;
    const V = mb * G + m * G - Ty;
    const big = T > (mb + m) * G;
    const v0 = Math.abs(V) < 1e-9;
    const vneg = V < -1e-9;
    return {
      kind: 'bs',
      q: r`Batang ${light ? 'ringan (massanya diabaikan)' : r`homogen bermassa $${n(mb)}\un{kg}$`} dipasang mendatar dengan engsel di dinding. Beban $${n(m)}\un{kg}$ digantung di ujung bebas, dan tali diikat di <b>${half ? 'tengah batang' : 'ujung bebas'}</b> menuju dinding dengan sudut $${a.deg}^\circ$ terhadap batang${a.note}. Tentukan benar atau salah.`,
      stmts: [
        r`Gaya engsel searah batang (mendatar).`,
        r`Komponen tegak gaya engsel mengarah ke bawah.`,
        r`Tegangan tali lebih besar daripada berat total batang dan beban.`,
        r`Dengan memilih engsel sebagai poros, gaya engsel tidak muncul dalam persamaan torsi.`,
      ],
      ans: [v0, vneg, big, true],
      explain: r`Poros di engsel: $T_y\,${half ? r`\tfrac{L}{2}` : 'L'} = w_b\tfrac{L}{2} + w\,L$, sehingga $T_y = ${n(Ty)}\un{N}$ dan $T = T_y/\sin ${a.deg}^\circ = ${n(T)}\un{N}$. Dari $\Sigma F_y = 0$: $V = w_\text{total} - T_y = ${n((mb + m) * G)} - ${n(Ty)} = ${n(V)}\un{N}$. (1) Gaya engsel searah batang hanya bila $V = 0$${v0 ? ' (terjadi di sini: batang ringan, tali dan beban di ujung yang sama)' : ''}, jadi pernyataan 1 ${v0 ? 'benar' : 'salah'}. (2) ${vneg ? r`$V < 0$ berarti engsel menarik batang ke bawah` : v0 ? r`$V = 0$, tidak ada komponen tegak` : r`$V > 0$ berarti engsel menahan batang ke atas`}, jadi pernyataan 2 ${vneg ? 'benar' : 'salah'}. (3) $T = ${n(T)}\un{N} ${big ? '>' : '<'} w_\text{total} = ${n((mb + m) * G)}\un{N}$, jadi pernyataan 3 ${big ? 'benar' : 'salah'}. (4) Gaya engsel bekerja tepat di poros sehingga lengannya nol: benar.`,
      params: { half, light, mb, m, sin: a.sin },
    };
  }),
  gen('engsel', 'engsel-sudut-aman', 'Sudut tali yang aman (PG kompleks)', 4, (g) => {
    const draw = () => {
      const mb = g.step(4, 20, 2);
      const m = g.step(10, 40, 5);
      const Tmax = g.step(100, 1200, 50);
      const need = (mb * G) / 2 + m * G; // T sin θ yang diperlukan
      const Ts = ROPE.map((a) => need / a.sin);
      return { mb, m, Tmax, Ts };
    };
    const ok = (s: ReturnType<typeof draw>) =>
      s.Ts.some((T) => T <= s.Tmax) &&
      s.Ts.some((T) => T > s.Tmax) &&
      s.Ts.every((T) => Math.abs(T - s.Tmax) > 0.03 * s.Tmax);
    let s = draw();
    for (let t = 0; t < 200 && !ok(s); t++) s = draw();
    if (!ok(s)) s = { mb: 10, m: 20, Tmax: 400, Ts: ROPE.map((a) => 250 / a.sin) };
    const { mb, m, Tmax, Ts } = s;
    const ans = Ts.map((T, i) => (T <= Tmax ? i : -1)).filter((i) => i >= 0);
    return {
      kind: 'multi',
      q: r`Batang homogen bermassa $${n(mb)}\un{kg}$ dipasang mendatar dengan engsel di dinding, dan beban $${n(m)}\un{kg}$ digantung di ujung bebasnya. Ujung bebas diikat tali ke dinding; tali hanya kuat menahan $${n(Tmax)}\un{N}$. Pilih <b>semua</b> sudut tali terhadap batang yang aman (tali tidak putus). ($g = 10\mss$, $\sin 37^\circ = 0{,}6$, $\sin 53^\circ = 0{,}8$)`,
      opts: ROPE.map((a) => r`$${a.deg}^\circ$`),
      ans,
      explain: r`Poros di engsel: $T\sin\theta\,L = w_b\tfrac{L}{2} + wL$, sehingga $T = \dfrac{\tfrac12 w_b + w}{\sin\theta} = \dfrac{${n((mb * G) / 2 + m * G)}\un{N}}{\sin\theta}$. Untuk tiap sudut: ${ROPE.map((a, i) => r`$${a.deg}^\circ$: $${n(Ts[i], 3)}\un{N}$ (${Ts[i] <= Tmax ? 'aman' : 'putus'})`).join('; ')}. Batas kekuatan tali $${n(Tmax)}\un{N}$. Makin besar sudut, makin besar $\sin\theta$ dan makin kecil tegangan tali, jadi sudut besar lebih aman.`,
      params: { mb, m, Tmax },
    };
  }),
];
