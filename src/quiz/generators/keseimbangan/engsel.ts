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
    return {
      kind: 'bs',
      q: r`Batang ${light ? 'ringan (massanya diabaikan)' : r`homogen bermassa $${n(mb)}\un{kg}$`} dipasang mendatar dengan engsel di dinding. Beban $${n(m)}\un{kg}$ digantung di ujung bebas, dan tali diikat di <b>${half ? 'tengah batang' : 'ujung bebas'}</b> menuju dinding dengan sudut $${a.deg}^\circ$ terhadap batang${a.note}. Tentukan benar atau salah.`,
      stmts: [
        r`Gaya engsel searah batang (mendatar).`,
        r`Komponen tegak gaya engsel mengarah ke bawah.`,
        r`Tegangan tali lebih besar daripada berat total batang dan beban.`,
        r`Dengan memilih engsel sebagai poros, gaya engsel tidak muncul dalam persamaan torsi.`,
      ],
      ans: [Math.abs(V) < 1e-9, V < -1e-9, big, true],
      explain: r`Poros di engsel: $T_y = ${n(Ty)}\un{N}$, sehingga $V = w_\text{total} - T_y = ${n(V)}\un{N}$ dan $T = T_y/\sin ${a.deg}^\circ = ${n(T)}\un{N}$. Gaya engsel searah batang hanya bila $V = 0$ (batang ringan, tali dan beban di ujung yang sama); $V < 0$ berarti engsel menarik batang ke bawah.`,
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
      explain: r`$T = \dfrac{\tfrac12 w_b + w}{\sin\theta} = \dfrac{${n((mb * G) / 2 + m * G)}}{\sin\theta}$: ${ROPE.map((a, i) => r`$${a.deg}^\circ$: $${n(Ts[i], 3)}\un{N}$`).join(', ')}. Makin besar sudut, makin kecil tegangan tali.`,
      params: { mb, m, Tmax },
    };
  }),
];
