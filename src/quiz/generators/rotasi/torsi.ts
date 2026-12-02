/** Generator kuis subtopik `torsi`. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { ANGLES, gen, n, r } from './common';

export const GENS: Generator[] = [
  gen('torsi', 'torsi-tegak', 'Torsi gaya tegak lurus', 1, (g) => {
    const rr = g.step(0.1, 0.6, 0.05);
    const F = g.step(10, 120, 5);
    const tau = rr * F;
    return {
      kind: 'num',
      q: r`Gaya $${n(F)}\un{N}$ bekerja tegak lurus pada ujung kunci pas sepanjang $${n(rr * 100)}\un{cm}$. Berapa besar torsi terhadap mur?`,
      value: tau,
      unit: r`N\,m`,
      explain: r`$\tau = rF = (${n(rr)}\un{m})(${n(F)}\un{N}) = ${n(tau)}\Nm$. Ubah cm ke m dulu.`,
      params: { r: rr, F },
    };
  }),
  gen('torsi', 'torsi-sudut', 'Torsi gaya bersudut', 1, (g) => {
    const rr = g.step(0.2, 1.5, 0.1);
    const F = g.step(10, 100, 10);
    const a = g.pick(ANGLES);
    const tau = rr * F * a.sin;
    const o = numOptions(g, tau, r`N\,m`, [rr * F * a.cos, rr * F, (rr * F) / 2], 4, 3);
    return {
      kind: 'mc',
      q: r`Gaya $F = ${n(F)}\un{N}$ bekerja di ujung batang sepanjang $${n(rr)}\un{m}$ yang berporos di ujung lain. Gaya membentuk sudut $${a.deg}^\circ$ terhadap batang${a.note}. Besar torsinya adalah …`,
      ...o,
      explain: r`$\tau = rF\sin\theta = (${n(rr)})(${n(F)})\sin ${a.deg}^\circ = ${n(tau, 3)}\Nm$. Sudut diukur antara batang dan gaya, jadi pakai sinus.`,
      params: { r: rr, F, sin: a.sin },
    };
  }),
  gen('torsi', 'torsi-resultan', 'Torsi resultan pada batang', 2, (g) => {
    const L = g.int(3, 6);
    const x1 = g.int(1, L - 1);
    const F1 = g.step(10, 40, 5);
    const F2 = g.step(10, 40, 5);
    const s1 = g.sign();
    const s2 = g.sign();
    const tau = s1 * x1 * F1 + s2 * L * F2;
    const dir = (s: number) => (s > 0 ? 'ke atas' : 'ke bawah');
    return {
      kind: 'num',
      q: r`Batang ringan sepanjang $${L}\un{m}$ berporos di ujung kiri. Gaya $${n(F1)}\un{N}$ ${dir(s1)} bekerja $${x1}\un{m}$ dari poros dan gaya $${n(F2)}\un{N}$ ${dir(s2)} bekerja di ujung kanan, keduanya tegak lurus batang. Berapa torsi resultan terhadap poros? (Berlawanan jarum jam positif; tulis tanda minus bila searah jarum jam.)`,
      value: tau,
      unit: r`N\,m`,
      tol: 0.01,
      explain: r`$\Sigma\tau = (${s1 > 0 ? '+' : '-'})(${x1})(${n(F1)}) + (${s2 > 0 ? '+' : '-'})(${L})(${n(F2)}) = ${n(tau)}\Nm$. Gaya ke atas di kanan poros memutar berlawanan arah jarum jam.`,
      params: { L, x1, F1, F2, s1, s2 },
    };
  }),
  gen('torsi', 'torsi-setimbang', 'Gaya agar torsi resultan nol', 2, (g) => {
    const r1 = g.step(0.5, 2, 0.1);
    const r2 = g.step(0.5, 2, 0.1);
    const F1 = g.step(20, 200, 10);
    const F2 = (F1 * r1) / r2;
    return {
      kind: 'num',
      q: r`Pada jungkat-jungkit ringan, gaya $${n(F1)}\un{N}$ ke bawah bekerja $${n(r1)}\un{m}$ di kiri poros. Berapa gaya ke bawah yang diperlukan $${n(r2)}\un{m}$ di kanan poros agar torsi resultan nol?`,
      value: F2,
      unit: 'N',
      explain: r`$F_1r_1 = F_2r_2 \Rightarrow F_2 = \dfrac{(${n(F1)})(${n(r1)})}{${n(r2)}} = ${n(F2, 3)}\un{N}$.`,
      params: { F1, r1, r2 },
    };
  }),
  gen('torsi', 'torsi-arah', 'Arah torsi (benar–salah)', 2, (g) => {
    const up = g.sign() > 0;
    const right = g.sign() > 0;
    // torsi + (berlawanan jarum jam) bila gaya ke atas di kanan atau ke bawah di kiri
    const ccw = up === right;
    return {
      kind: 'bs',
      q: r`Batang berporos di tengah. Gaya tegak lurus ${up ? 'ke atas' : 'ke bawah'} bekerja di ujung ${right ? 'kanan' : 'kiri'}. Tentukan benar atau salah.`,
      stmts: [
        r`Batang berputar berlawanan arah jarum jam.`,
        r`Vektor torsinya keluar bidang gambar.`,
        r`Bila gaya digeser ke poros, torsinya nol.`,
      ],
      ans: [ccw, ccw, true],
      explain: r`Gaya ${up ? 'ke atas' : 'ke bawah'} di ${right ? 'kanan' : 'kiri'} poros memutar ${ccw ? 'berlawanan' : 'searah'} jarum jam, sehingga $\vb{\tau}$ ${ccw ? 'keluar' : 'masuk'} bidang (kaidah tangan kanan). Gaya di poros punya lengan momen nol.`,
      params: { up: up ? 1 : 0, right: right ? 1 : 0 },
    };
  }),
];
