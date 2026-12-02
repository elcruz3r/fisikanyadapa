/** Generator kuis subtopik `gelinding` (menggelinding tanpa slip). */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { ANGLES, BODIES, gen, n, r } from './common';

const G = 10;

/** Peserta balapan: indeks 0–3 = BODIES, 4 = balok di lintasan licin (k = 0). */
const RACERS = [...BODIES.map((b) => ({ name: b.name, k: b.k as number })), { name: 'balok (lintasan licin)', k: 0 }];

export const GENS: Generator[] = [
  gen('gelinding', 'gelinding-a', 'Percepatan menggelinding di bidang miring', 2, (g) => {
    const body = g.int(0, BODIES.length - 1);
    const b = BODIES[body];
    const ang = g.pick(ANGLES);
    const a = (G * ang.sin) / (1 + b.k);
    return {
      kind: 'num',
      q: r`Sebuah ${b.name} dilepas dari diam dan menggelinding tanpa slip menuruni bidang miring bersudut $${ang.deg}^\circ$${ang.note}. Berapa percepatan pusat massanya? ($g = 10\mss$)`,
      value: a,
      unit: r`m/s^2`,
      explain: r`$mg\sin\theta - f_s = ma$ dan $f_sR = kmR^2\dfrac{a}{R}$ memberi $a = \dfrac{g\sin\theta}{1+k} = \dfrac{(10)(${n(ang.sin, 3)})}{1 + ${b.tex}} = ${n(a)}\mss$.`,
      params: { k: b.k, sin: ang.sin },
    };
  }),
  gen('gelinding', 'gelinding-f', 'Gaya gesek statis saat menggelinding', 3, (g) => {
    const body = g.int(0, BODIES.length - 1);
    const b = BODIES[body];
    const ang = g.pick(ANGLES);
    const m = g.int(1, 10);
    const W = m * G * ang.sin;
    const f = (b.k / (1 + b.k)) * W;
    const o = numOptions(g, f, 'N', [W, W / (1 + b.k), b.k * W, m * G * ang.cos * (b.k / (1 + b.k))], 4, 3);
    return {
      kind: 'mc',
      q: r`Sebuah ${b.name} bermassa $${m}\un{kg}$ menggelinding tanpa slip menuruni bidang miring bersudut $${ang.deg}^\circ$${ang.note}. Besar gaya gesek statis pada benda adalah … ($g = 10\mss$)`,
      ...o,
      explain: r`Dari $mg\sin\theta - f_s = ma$ dan $f_s = kma$: $f_s = \dfrac{k}{1+k}mg\sin\theta = \dfrac{${b.tex}}{1 + ${b.tex}}(${n(W, 3)}) = ${n(f, 3)}\un{N}$, arahnya ke atas bidang.`,
      params: { m, k: b.k, sin: ang.sin, cos: ang.cos },
    };
  }),
  gen('gelinding', 'gelinding-mu', 'Koefisien gesek minimum agar tidak slip', 3, (g) => {
    const body = g.int(0, BODIES.length - 1);
    const b = BODIES[body];
    const ang = g.pick(ANGLES);
    const tan = ang.sin / ang.cos;
    const mu = (b.k / (1 + b.k)) * tan;
    return {
      kind: 'num',
      q: r`Sebuah ${b.name} diletakkan di bidang miring bersudut $${ang.deg}^\circ$${ang.note}. Berapa koefisien gesek statis minimum agar benda menggelinding tanpa slip?`,
      value: mu,
      explain: r`$f_s = \dfrac{k}{1+k}mg\sin\theta \le \mu_s mg\cos\theta \Rightarrow \mu_s \ge \dfrac{k}{1+k}\tan\theta = \dfrac{${b.tex}}{1 + ${b.tex}}(${n(tan, 3)}) = ${n(mu, 3)}$.`,
      params: { k: b.k, sin: ang.sin, cos: ang.cos },
    };
  }),
  gen('gelinding', 'gelinding-waktu', 'Waktu tempuh menggelinding', 3, (g) => {
    const body = g.int(0, BODIES.length - 1);
    const b = BODIES[body];
    const ang = g.pick(ANGLES);
    const L = g.step(1, 10, 0.5);
    const a = (G * ang.sin) / (1 + b.k);
    const t = Math.sqrt((2 * L) / a);
    return {
      kind: 'num',
      q: r`Sebuah ${b.name} dilepas dari diam di puncak lintasan miring sepanjang $${n(L)}\un{m}$ bersudut $${ang.deg}^\circ$${ang.note} dan menggelinding tanpa slip. Berapa waktu yang dibutuhkan untuk mencapai dasar? ($g = 10\mss$)`,
      value: t,
      unit: 's',
      explain: r`$a = \dfrac{g\sin\theta}{1+k} = ${n(a)}\mss$, lalu $L = \tfrac12 at^2 \Rightarrow t = \sqrt{\dfrac{2L}{a}} = \sqrt{\dfrac{2(${n(L)})}{${n(a)}}} = ${n(t)}\un{s}$.`,
      params: { k: b.k, sin: ang.sin, L },
    };
  }),
  gen('gelinding', 'gelinding-tarik', 'Silinder ditarik gaya mendatar', 4, (g) => {
    const body = g.int(0, 2);
    const b = BODIES[body];
    const m = g.int(1, 10);
    const F = g.step(5, 60, 5);
    const top = g.int(0, 1);
    const a = (F * (1 + top)) / (m * (1 + b.k));
    return {
      kind: 'num',
      q: r`Sebuah ${b.name} bermassa $${m}\un{kg}$ berada di lantai kasar. Gaya mendatar $${n(F)}\un{N}$ bekerja ${top ? 'di titik puncaknya (lewat pita yang dililitkan)' : 'pada porosnya (pusat benda)'} sehingga benda menggelinding tanpa slip. Berapa percepatan pusat benda?`,
      value: a,
      unit: r`m/s^2`,
      explain: top
        ? r`Misalkan gesekan $f$ ke depan: $F + f = ma$ dan $(F - f)R = kmR^2\dfrac{a}{R}$. Jumlahkan: $2F = (1+k)ma \Rightarrow a = \dfrac{2F}{(1+k)m} = ${n(a)}\mss$.`
        : r`$F - f = ma$ dan $fR = kmR^2\dfrac{a}{R}$. Jumlahkan: $F = (1+k)ma \Rightarrow a = \dfrac{F}{(1+k)m} = ${n(a)}\mss$; gesekan ke belakang.`,
      params: { m, F, k: b.k, top },
    };
  }),
  gen('gelinding', 'gelinding-titik', 'Kecepatan titik-titik roda (benar–salah)', 3, (g) => {
    const v = g.step(2, 20, 1);
    const Rcm = g.step(10, 50, 5);
    const R = Rcm / 100;
    const w = v / R;
    const sW = g.sign() > 0 ? w : v / (2 * R);
    const sTop = g.sign() > 0 ? 2 * v : v;
    const sFront = g.sign() > 0 ? v * Math.SQRT2 : 2 * v;
    return {
      kind: 'bs',
      q: r`Roda berjari-jari $${n(Rcm)}\un{cm}$ menggelinding tanpa slip di jalan datar dengan kecepatan pusat $${n(v)}\ms$. Tentukan benar atau salah (kecepatan relatif terhadap tanah).`,
      stmts: [
        r`Kecepatan sudut roda $${n(sW)}\rads$.`,
        r`Titik paling atas roda bergerak $${n(sTop)}\ms$.`,
        r`Titik roda yang menyentuh jalan sesaat diam.`,
        r`Titik paling depan roda (setinggi pusat) bergerak dengan kelajuan $${n(sFront)}\ms$.`,
      ],
      ans: [sW === w, sTop === 2 * v, true, sFront === v * Math.SQRT2],
      explain: r`$\omega = v/R = ${n(w)}\rads$. Kecepatan titik = $v$ pusat + $\omega R$ menyinggung: puncak $2v = ${n(2 * v)}\ms$, titik kontak $0$, titik depan $\sqrt{v^2 + (\omega R)^2} = v\sqrt2 \approx ${n(v * Math.SQRT2)}\ms$.`,
      params: { v, R, sW, sTop, sFront },
    };
  }),
  gen('gelinding', 'gelinding-balapan', 'Urutan balapan di bidang miring', 4, (g) => {
    const order = g.shuffle([0, 1, 2, 3, 4]);
    const ang = g.pick(ANGLES);
    const L = g.step(2, 10, 1);
    const time = (i: number) => Math.sqrt((2 * L * (1 + RACERS[i].k)) / (G * ang.sin));
    const ans = order.map((_, i) => i).sort((i, j) => time(order[i]) - time(order[j]));
    return {
      kind: 'order',
      q: r`Lima benda dilepas bersamaan dari puncak lintasan miring identik (panjang $${L}\un{m}$, sudut $${ang.deg}^\circ$). Semua benda bulat menggelinding tanpa slip. Urutkan dari yang <b>pertama</b> tiba di dasar.`,
      items: order.map((i) => RACERS[i].name),
      ans,
      explain: r`$t = \sqrt{\dfrac{2L(1+k)}{g\sin\theta}}$: makin kecil $k$, makin cepat. Urutan $k$: balok licin $0$, bola pejal $\tfrac25$, silinder pejal $\tfrac12$, bola berongga $\tfrac23$, cincin $1$.`,
      params: { L, sin: ang.sin, p0: order[0], p1: order[1], p2: order[2], p3: order[3], p4: order[4] },
    };
  }),
  gen('gelinding', 'gelinding-slip', 'Benda mana yang tidak slip', 4, (g) => {
    const angs = ANGLES.filter((x) => x.deg <= 45);
    // hindari μ yang terlalu dekat dengan nilai batas, dan pastikan ada benda yang slip maupun tidak
    const draw = () => {
      const ang = g.pick(angs);
      const mu = g.step(0.05, 0.6, 0.05);
      const req = BODIES.map((b) => ((b.k / (1 + b.k)) * ang.sin) / ang.cos);
      return { ang, mu, req };
    };
    const bad = (d: ReturnType<typeof draw>) =>
      d.req.some((q) => Math.abs(q - d.mu) < 0.015) || d.req.every((q) => q <= d.mu) || d.req.every((q) => q > d.mu);
    let d = draw();
    for (let tries = 0; tries < 100 && bad(d); tries++) d = draw();
    const { ang, mu, req } = d;
    const ans = req.map((q, i) => (mu >= q ? i : -1)).filter((i) => i >= 0);
    return {
      kind: 'multi',
      q: r`Bidang miring bersudut $${ang.deg}^\circ$${ang.note} memiliki koefisien gesek statis $\mu_s = ${n(mu)}$. Benda-benda berikut dilepas dari diam. Pilih <b>semua</b> benda yang dapat menggelinding <b>tanpa slip</b>.`,
      opts: BODIES.map((b) => b.name),
      ans,
      explain: r`Syarat: $\mu_s \ge \dfrac{k}{1+k}\tan\theta$. Nilai minimum: ${BODIES.map((b, i) => `${b.name} $${n(req[i], 3)}$`).join(', ')}.`,
      params: { mu, sin: ang.sin, cos: ang.cos },
    };
  }),
];
