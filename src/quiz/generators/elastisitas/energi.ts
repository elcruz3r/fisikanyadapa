/** Generator kuis elastisitas · energi (½kx², usaha x₁→x₂, pelontar, benda jatuh ke pegas). */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { gen, n, r } from './common';

const G = 10;
const ABCD = ['A', 'B', 'C', 'D'];
/** Kelipatan 0,01 (cm bulat bila satuan meter). */
const isCm = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9;

export const GENS: Generator[] = [
  gen('energi', 'energi-ep', 'Energi potensial pegas ½kx²', 1, (g) => {
    const k = g.step(50, 1000, 50);
    const x = g.int(2, 20);
    const E = 0.5 * k * (x / 100) ** 2;
    return {
      kind: 'num',
      q: r`Pegas dengan konstanta $${n(k)}\Npm$ diregangkan sejauh $${x}\un{cm}$. Berapa energi potensial yang tersimpan?`,
      value: E,
      unit: 'J',
      explain: r`$E_p = \tfrac12 kx^2 = \tfrac12(${n(k)})(${n(x / 100)})^2 = ${n(E, 4)}\J$. Ubah cm ke m sebelum dikuadratkan.`,
      params: { k, x },
    };
  }),
  gen('energi', 'energi-usaha', 'Usaha menarik pegas dari x₁ ke x₂', 2, (g) => {
    const k = g.step(100, 800, 50);
    const x1 = g.int(2, 10);
    const x2 = x1 + g.int(2, 10);
    const a = x1 / 100;
    const b = x2 / 100;
    const W = 0.5 * k * (b * b - a * a);
    const o = numOptions(g, W, 'J', [0.5 * k * (b - a) ** 2, 0.5 * k * b * b, k * (b * b - a * a)]);
    return {
      kind: 'mc',
      q: r`Pegas dengan konstanta $${n(k)}\Npm$ sudah bertambah panjang $${x1}\un{cm}$. Usaha yang diperlukan untuk menariknya sampai pertambahan panjangnya $${x2}\un{cm}$ adalah …`,
      ...o,
      explain: r`$W = \tfrac12 k(x_2^2 - x_1^2) = \tfrac12(${n(k)})(${n(b)}^2 - ${n(a)}^2) = ${n(W, 3)}\J$. Bukan $\tfrac12k(x_2 - x_1)^2 = ${n(0.5 * k * (b - a) ** 2, 3)}\J$: pegas sudah menarik balik sejak awal.`,
      params: { k, x1, x2 },
    };
  }),
  gen('energi', 'energi-pelontar', 'Pelontar pegas di lantai licin', 2, (g) => {
    const m = g.pick([0.1, 0.2, 0.25, 0.5, 1, 2]);
    const w = g.pick([10, 20, 30, 40].filter((v) => m * v * v >= 40 && m * v * v <= 3200));
    const k = m * w * w;
    const x = g.int(5, 25);
    const v = (x / 100) * w;
    return {
      kind: 'num',
      q: r`Balok $${n(m)}\un{kg}$ ditekankan pada pegas mendatar ($k = ${n(k)}\Npm$) sehingga pegas memendek $${x}\un{cm}$, lalu dilepas di lantai licin. Berapa kelajuan balok saat lepas dari pegas?`,
      value: v,
      unit: 'm/s',
      explain: r`$\tfrac12 kx^2 = \tfrac12 mv^2 \Rightarrow v = x\sqrt{\dfrac{k}{m}} = (${n(x / 100)})\sqrt{\dfrac{${n(k)}}{${n(m)}}} = (${n(x / 100)})(${w}) = ${n(v, 3)}\ms$.`,
      params: { m, k, x },
    };
  }),
  gen('energi', 'energi-jatuh', 'Benda jatuh ke pegas: kompresi maksimum', 3, (g) => {
    const draw = () => {
      const m = g.pick([0.5, 1, 2]);
      const k = g.step(100, 2000, 100);
      const x = g.step(0.05, 0.5, 0.05);
      return { m, k, x, h: (k * x * x) / (2 * m * G) - x };
    };
    const ok = (s: ReturnType<typeof draw>) => s.h >= 0.1 && s.h <= 3 && isCm(s.h);
    let s = draw();
    for (let t = 0; t < 300 && !ok(s); t++) s = draw();
    if (!ok(s)) s = { m: 2, k: 1000, x: 0.2, h: 0.8 };
    const { m, k, x, h } = s;
    const mg = m * G;
    const D = Math.sqrt(mg * mg + 2 * k * mg * h);
    const o = numOptions(g, x, 'm', [Math.sqrt((2 * mg * h) / k), (D - mg) / k, mg / k]);
    return {
      kind: 'mc',
      q: r`Benda $${n(m)}\un{kg}$ dilepas dari ketinggian $${n(h)}\un{m}$ di atas ujung pegas vertikal ($k = ${n(k)}\Npm$) yang berdiri di lantai. Pemendekan maksimum pegas adalah … ($g = 10\mss$)`,
      ...o,
      explain: r`Benda turun sejauh $h + x$: $mg(h + x) = \tfrac12kx^2 \Rightarrow ${n(k / 2)}x^2 - ${n(mg)}x - ${n(mg * h)} = 0$, sehingga $x = \dfrac{${n(mg)} + \sqrt{${n(mg * mg)} + 2(${n(k)})(${n(mg * h)})}}{${n(k)}} = ${n(x, 3)}\un{m}$. Melupakan suku $mgx$ memberi $\sqrt{2mgh/k} = ${n(Math.sqrt((2 * mg * h) / k), 3)}\un{m}$.`,
      params: { m, k, h },
    };
  }),
  gen('energi', 'energi-kasar', 'Pelontar pegas di lantai kasar', 3, (g) => {
    const draw = () => ({
      m: g.pick([0.5, 1, 2]),
      k: g.step(100, 1000, 50),
      x: g.step(0.05, 0.3, 0.05),
      mu: g.pick([0.1, 0.2, 0.25, 0.4, 0.5]),
    });
    // balok harus lepas dari pegas: ½kx² > μmg·x ⇔ kx > 2μmg
    const ok = (s: ReturnType<typeof draw>) => s.k * s.x > 2 * s.mu * s.m * G;
    let s = draw();
    for (let t = 0; t < 100 && !ok(s); t++) s = draw();
    if (!ok(s)) s = { m: 0.5, k: 200, x: 0.1, mu: 0.25 };
    const { m, k, x, mu } = s;
    const f = mu * m * G;
    const d = (0.5 * k * x * x) / f;
    return {
      kind: 'num',
      q: r`Balok $${n(m)}\un{kg}$ ditekankan pada pegas mendatar ($k = ${n(k)}\Npm$) sejauh $${n(x * 100)}\un{cm}$ lalu dilepas. Lantai kasar di seluruh lintasan dengan $\mu_k = ${n(mu)}$. Berapa jarak yang ditempuh balok dari titik dilepas sampai berhenti? ($g = 10\mss$)`,
      value: d,
      unit: 'm',
      explain: r`Seluruh energi pegas habis oleh gesekan: $\tfrac12kx^2 = \mu_k mg\,s \Rightarrow s = \dfrac{\tfrac12(${n(k)})(${n(x)})^2}{(${n(mu)})(${n(m)})(10)} = ${n(d, 3)}\un{m}$. Jarak ini diukur dari titik dilepas, termasuk $${n(x)}\un{m}$ saat masih didorong pegas.`,
      params: { m, k, x, mu },
    };
  }),
  gen('energi', 'energi-vmaks', 'Kelajuan maksimum benda yang jatuh ke pegas', 4, (g) => {
    const m = g.pick([0.5, 1, 2]);
    const k = g.step(100, 1000, 100);
    const h = g.step(0.2, 2, 0.1);
    const x0 = (m * G) / k;
    const v = Math.sqrt(2 * G * (h + x0) - (k * x0 * x0) / m);
    return {
      kind: 'num',
      q: r`Benda $${n(m)}\un{kg}$ dilepas dari ketinggian $${n(h)}\un{m}$ di atas ujung pegas vertikal ($k = ${n(k)}\Npm$). Berapa kelajuan <b>maksimum</b> benda selama gerakannya? ($g = 10\mss$)`,
      value: v,
      unit: 'm/s',
      explain: r`Kelajuan maksimum saat percepatan nol: $kx_0 = mg \Rightarrow x_0 = ${n(x0, 3)}\un{m}$. Energi: $\tfrac12mv^2 = mg(h + x_0) - \tfrac12kx_0^2 \Rightarrow v_\text{maks} = ${n(v, 3)}\ms$, sedikit lebih besar dari $\sqrt{2gh} = ${n(Math.sqrt(2 * G * h), 3)}\ms$ saat menyentuh pegas.`,
      params: { m, k, h },
    };
  }),
  gen('energi', 'energi-urut', 'Urutkan energi potensial empat pegas', 2, (g) => {
    const draw = () => [0, 1, 2, 3].map(() => ({ k: g.step(100, 500, 50), x: g.int(2, 12) }));
    const E = (p: { k: number; x: number }) => 0.5 * p.k * (p.x / 100) ** 2;
    const distinct = (ps: { k: number; x: number }[]) => {
      const es = ps.map(E).sort((a, b) => a - b);
      return es.every((e, i) => i === 0 || e > es[i - 1] * 1.05);
    };
    let ps = draw();
    for (let t = 0; t < 100 && !distinct(ps); t++) ps = draw();
    if (!distinct(ps))
      ps = [
        { k: 400, x: 4 },
        { k: 200, x: 8 },
        { k: 100, x: 14 },
        { k: 300, x: 7 },
      ];
    const ans = [0, 1, 2, 3].sort((a, b) => E(ps[b]) - E(ps[a]));
    const p: Record<string, number> = {};
    ps.forEach((q, i) => {
      p['k' + i] = q.k;
      p['x' + i] = q.x;
    });
    return {
      kind: 'order',
      q: r`Empat pegas diregangkan seperti berikut. Urutkan energi potensial yang tersimpan dari yang <b>terbesar</b>.`,
      items: ps.map((q, i) => r`Pegas ${ABCD[i]}: $k = ${n(q.k)}\Npm$, $x = ${q.x}\un{cm}$`),
      ans,
      explain: r`$E_p = \tfrac12kx^2$: ${ps.map((q, i) => r`${ABCD[i]} $${n(E(q), 3)}\J$`).join(', ')}. Simpangan berpengaruh kuadrat, jadi pegas lunak yang ditarik jauh bisa menyimpan energi lebih besar.`,
      params: p,
    };
  }),
  gen('energi', 'energi-faktor', 'Simpangan diubah: perubahan energi dan gaya', 2, (g) => {
    const f = g.pick([2, 3, 4, 0.5]);
    const c1 = g.pick([f, f * f]);
    const c2 = g.pick([f, f * f]);
    const tx = (v: number) => (v === 0.5 ? r`$\tfrac12$` : v === 0.25 ? r`$\tfrac14$` : r`$${n(v)}$`);
    return {
      kind: 'bs',
      q: r`Simpangan sebuah pegas ideal diubah menjadi ${tx(f)} kali semula (masih dalam batas elastis). Tentukan benar atau salah.`,
      stmts: [
        r`Energi potensial pegas menjadi ${tx(c1)} kali semula.`,
        r`Gaya pegas menjadi ${tx(c2)} kali semula.`,
        r`Konstanta pegas tidak berubah.`,
      ],
      ans: [c1 === f * f, c2 === f, true],
      explain: r`$E_p = \tfrac12kx^2$ sebanding $x^2$ → ${tx(f * f)} kali. $F = kx$ sebanding $x$ → ${tx(f)} kali. $k$ adalah sifat pegas, tidak bergantung simpangan.`,
      params: { f, c1, c2 },
    };
  }),
];
