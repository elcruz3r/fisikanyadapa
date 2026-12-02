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
      solution: {
        known: [
          [r`Gaya $F$`, r`$${n(F)}\un{N}$, tegak lurus kunci`],
          [r`Lengan $r$`, r`$${n(rr * 100)}\un{cm} = ${n(rr)}\un{m}$`],
        ],
        asked: [r`Torsi $\tau$ terhadap mur`],
        steps: [
          r`Gaya tegak lurus lengan, jadi $\sin 90^\circ = 1$ dan lengan momen sama dengan panjang kunci.`,
          r`$\tau = rF\sin\theta = (${n(rr)}\un{m})(${n(F)}\un{N})(1) = ${n(tau)}\Nm$`,
        ],
        answer: r`$\tau = ${n(tau)}\Nm$`,
        quick: r`Satuan $\un{m}\cdot\un{N} = \Nm$ ✓. Lengan kurang dari 1 m, jadi angka $\tau$ lebih kecil dari angka $F$.`,
        mistakes: r`Memakai $r = ${n(rr * 100)}$ (cm) langsung sehingga hasilnya 100 kali terlalu besar.`,
      },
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
      solution: {
        known: [
          [r`Gaya $F$`, r`$${n(F)}\un{N}$`],
          [r`Panjang batang $r$`, r`$${n(rr)}\un{m}$`],
          [r`Sudut gaya–batang $\theta$`, r`$${a.deg}^\circ$, $\sin\theta = ${n(a.sin, 3)}$`],
        ],
        asked: [r`Besar torsi $\tau$ terhadap poros`],
        steps: [
          r`Hanya komponen gaya yang tegak lurus batang yang memutar: $F_\perp = F\sin\theta$.`,
          r`$\tau = rF\sin\theta = (${n(rr)}\un{m})(${n(F)}\un{N})(${n(a.sin, 3)})$`,
          r`$\tau = ${n(tau, 3)}\Nm$`,
        ],
        answer: r`$\tau = ${n(tau, 3)}\Nm$`,
        quick: r`Torsi harus lebih kecil dari $rF = ${n(rr * F)}\Nm$ (nilai saat gaya tegak lurus) ✓.`,
        mistakes: r`Memakai $\cos\theta$ karena tertukar: $\theta$ di sini sudut antara gaya dan batang, jadi komponen yang tegak lurus batang adalah $F\sin\theta$.`,
      },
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
      solution: {
        known: [
          [r`$F_1$`, r`$${n(F1)}\un{N}$ ${dir(s1)}, $r_1 = ${x1}\un{m}$`],
          [r`$F_2$`, r`$${n(F2)}\un{N}$ ${dir(s2)}, $r_2 = ${L}\un{m}$`],
          [r`Perjanjian tanda`, r`berlawanan jarum jam $(+)$`],
        ],
        asked: [r`Torsi resultan $\Sigma\tau$ terhadap poros`],
        steps: [
          r`Kedua gaya berada di kanan poros. Gaya ke atas memutar berlawanan jarum jam $(+)$, gaya ke bawah searah jarum jam $(-)$.`,
          r`$\tau_1 = ${s1 > 0 ? '+' : '-'}(${x1}\un{m})(${n(F1)}\un{N}) = ${n(s1 * x1 * F1)}\Nm$`,
          r`$\tau_2 = ${s2 > 0 ? '+' : '-'}(${L}\un{m})(${n(F2)}\un{N}) = ${n(s2 * L * F2)}\Nm$`,
          r`$\Sigma\tau = \tau_1 + \tau_2 = ${n(tau)}\Nm$`,
        ],
        answer: r`$\Sigma\tau = ${n(tau)}\Nm$ (${tau > 0 ? 'berlawanan arah jarum jam' : tau < 0 ? 'searah jarum jam' : 'batang tidak berputar'})`,
        quick: r`Besar $\Sigma\tau$ tidak mungkin melebihi $|\tau_1| + |\tau_2| = ${n(x1 * F1 + L * F2)}\Nm$ ✓.`,
        mistakes: r`Menjumlahkan besar torsi tanpa memperhatikan arah putar, atau memakai jarak antargaya alih-alih jarak ke poros.`,
      },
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
      solution: {
        known: [
          [r`$F_1$`, r`$${n(F1)}\un{N}$ ke bawah, $r_1 = ${n(r1)}\un{m}$ di kiri poros`],
          [r`$r_2$`, r`$${n(r2)}\un{m}$ di kanan poros`],
        ],
        asked: [r`Gaya $F_2$ agar $\Sigma\tau = 0$`],
        steps: [
          r`$F_1$ di kiri memutar berlawanan jarum jam, $F_2$ di kanan memutar searah jarum jam. Agar seimbang, kedua torsi sama besar.`,
          r`$\Sigma\tau = 0 \Rightarrow F_1 r_1 = F_2 r_2$`,
          r`$F_2 = \dfrac{F_1 r_1}{r_2} = \dfrac{(${n(F1)}\un{N})(${n(r1)}\un{m})}{${n(r2)}\un{m}} = ${n(F2, 3)}\un{N}$`,
        ],
        answer: r`$F_2 = ${n(F2, 3)}\un{N}$`,
        quick:
          r2 > r1
            ? r`Lengan kanan lebih panjang, jadi $F_2 < F_1$ ✓.`
            : r2 < r1
              ? r`Lengan kanan lebih pendek, jadi $F_2 > F_1$ ✓.`
              : r`Lengan sama panjang, jadi $F_2 = F_1$ ✓.`,
        mistakes: r`Membalik perbandingan menjadi $F_2 = F_1 r_2 / r_1$. Ingat: lengan lebih panjang butuh gaya lebih kecil.`,
      },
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
      explain: r`(1) Gaya ${up ? 'ke atas' : 'ke bawah'} di ujung ${right ? 'kanan' : 'kiri'} poros memutar batang ${ccw ? 'berlawanan' : 'searah'} jarum jam, jadi pernyataan 1 ${ccw ? 'benar' : 'salah'}. (2) Kaidah tangan kanan: jari melingkar mengikuti arah putar dan ibu jari menunjuk arah $\vb{\tau}$, yaitu ${ccw ? 'keluar' : 'masuk'} bidang gambar, jadi pernyataan 2 ${ccw ? 'benar' : 'salah'}. (3) Gaya tepat di poros punya lengan momen $d = 0$, sehingga $\tau = Fd = 0$: benar.`,
      params: { up: up ? 1 : 0, right: right ? 1 : 0 },
    };
  }),
];
