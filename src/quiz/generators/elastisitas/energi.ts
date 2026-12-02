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
      solution: {
        known: [
          [r`Konstanta pegas $k$`, r`$${n(k)}\Npm$`],
          [r`Simpangan $x$`, r`$${x}\un{cm} = ${n(x / 100)}\un{m}$`],
        ],
        asked: [r`Energi potensial pegas $E_p$`],
        steps: [
          r`Energi potensial pegas sama dengan luas di bawah grafik $F$–$x$ (segitiga): $E_p = \tfrac12 kx^2$.`,
          r`$E_p = \tfrac12(${n(k)}\Npm)(${n(x / 100)}\un{m})^2 = ${n(E, 4)}\J$`,
        ],
        answer: r`$E_p = ${n(E, 4)}\J$`,
        quick: r`Satuan: $\un{N/m}\cdot\un{m^2} = \un{N\,m} = \un{J}$ ✓.`,
        mistakes: r`Memasukkan $x = ${x}$ (cm) langsung sehingga hasilnya $10^{4}$ kali terlalu besar, atau lupa faktor $\tfrac12$.`,
      },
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
      solution: {
        known: [
          [r`Konstanta pegas $k$`, r`$${n(k)}\Npm$`],
          [r`Simpangan awal $x_1$`, r`$${x1}\un{cm} = ${n(a)}\un{m}$`],
          [r`Simpangan akhir $x_2$`, r`$${x2}\un{cm} = ${n(b)}\un{m}$`],
        ],
        asked: [r`Usaha $W$ untuk menarik pegas dari $x_1$ ke $x_2$`],
        steps: [
          r`Usaha yang diberikan tersimpan sebagai tambahan energi potensial pegas: $W = \Delta E_p = \tfrac12kx_2^2 - \tfrac12kx_1^2 = \tfrac12k(x_2^2 - x_1^2)$.`,
          r`$W = \tfrac12(${n(k)})\left[(${n(b)})^2 - (${n(a)})^2\right] = \tfrac12(${n(k)})(${n(b * b - a * a)}) = ${n(W, 3)}\J$`,
        ],
        answer: r`$W = ${n(W, 3)}\J$`,
        quick: r`$W$ lebih kecil daripada usaha dari keadaan kendur sampai $x_2$, yaitu $\tfrac12kx_2^2 = ${n(0.5 * k * b * b, 3)}\J$ ✓.`,
        mistakes: r`Menghitung $\tfrac12k(x_2 - x_1)^2 = ${n(0.5 * k * (b - a) ** 2, 3)}\J$. Itu salah karena gaya pegas sudah sebesar $kx_1$ sejak awal tarikan.`,
      },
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
      solution: {
        known: [
          [r`Massa balok $m$`, r`$${n(m)}\un{kg}$`],
          [r`Konstanta pegas $k$`, r`$${n(k)}\Npm$`],
          [r`Pemendekan $x$`, r`$${x}\un{cm} = ${n(x / 100)}\un{m}$`],
        ],
        asked: [r`Kelajuan balok saat lepas dari pegas $v$`],
        steps: [
          r`Lantai licin, jadi energi mekanik kekal: seluruh energi potensial pegas berubah menjadi energi kinetik balok.`,
          r`$\tfrac12kx^2 = \tfrac12mv^2 \Rightarrow v = x\sqrt{\dfrac{k}{m}}$`,
          r`$v = (${n(x / 100)}\un{m})\sqrt{\dfrac{${n(k)}\Npm}{${n(m)}\un{kg}}} = (${n(x / 100)})(${w}) = ${n(v, 3)}\ms$`,
        ],
        answer: r`$v = ${n(v, 3)}\ms$`,
        quick: r`Cek energi: $\tfrac12kx^2 = ${n(0.5 * k * (x / 100) ** 2, 3)}\J$ dan $\tfrac12mv^2 = ${n(0.5 * m * v * v, 3)}\J$, sama ✓.`,
        mistakes: r`Memakai $x$ dalam cm, atau lupa menarik akar sehingga menjawab $v^2$.`,
      },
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
      solution: {
        known: [
          [r`Massa benda $m$`, r`$${n(m)}\un{kg}$, sehingga $mg = ${n(mg)}\un{N}$`],
          [r`Tinggi jatuh di atas pegas $h$`, r`$${n(h)}\un{m}$`],
          [r`Konstanta pegas $k$`, r`$${n(k)}\Npm$`],
        ],
        asked: [r`Pemendekan maksimum pegas $x$`],
        steps: [
          r`Pada pemendekan maksimum benda diam sesaat. Dari dilepas sampai titik itu benda turun sejauh $h + x$, sehingga energi potensial gravitasi berubah menjadi energi pegas: $mg(h + x) = \tfrac12kx^2$.`,
          r`Susun persamaan kuadrat: $\tfrac12kx^2 - mgx - mgh = 0 \Rightarrow ${n(k / 2)}x^2 - ${n(mg)}x - ${n(mg * h)} = 0$.`,
          r`Ambil akar positif: $x = \dfrac{mg + \sqrt{(mg)^2 + 2k\,mgh}}{k} = \dfrac{${n(mg)} + \sqrt{${n(mg * mg)} + 2(${n(k)})(${n(mg * h)})}}{${n(k)}} = ${n(x, 3)}\un{m}$`,
        ],
        answer: r`$x = ${n(x, 3)}\un{m}$`,
        quick: r`Cek energi: $mg(h + x) = ${n(mg * (h + x), 3)}\J$ dan $\tfrac12kx^2 = ${n(0.5 * k * x * x, 3)}\J$, sama ✓.`,
        mistakes: r`Melupakan suku $mgx$ (benda masih turun saat menekan pegas) sehingga memperoleh $\sqrt{2mgh/k} = ${n(Math.sqrt((2 * mg * h) / k), 3)}\un{m}$.`,
      },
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
      solution: {
        known: [
          [r`Massa balok $m$`, r`$${n(m)}\un{kg}$, $g = 10\mss$`],
          [r`Konstanta pegas $k$`, r`$${n(k)}\Npm$`],
          [r`Pemendekan $x$`, r`$${n(x * 100)}\un{cm} = ${n(x)}\un{m}$`],
          [r`Koefisien gesek kinetis $\mu_k$`, r`$${n(mu)}$`],
        ],
        asked: [r`Jarak tempuh $s$ dari titik dilepas sampai berhenti`],
        steps: [
          r`Gesekan bekerja di seluruh lintasan, termasuk saat balok masih didorong pegas. Balok berhenti ketika seluruh energi pegas habis menjadi kalor gesekan: $\tfrac12kx^2 = f_k\,s$.`,
          r`$E_p = \tfrac12(${n(k)})(${n(x)})^2 = ${n(0.5 * k * x * x, 3)}\J$ dan $f_k = \mu_k mg = (${n(mu)})(${n(m)})(10) = ${n(f)}\un{N}$.`,
          r`$s = \dfrac{E_p}{f_k} = \dfrac{${n(0.5 * k * x * x, 3)}\J}{${n(f)}\un{N}} = ${n(d, 3)}\un{m}$`,
        ],
        answer: r`$s = ${n(d, 3)}\un{m}$`,
        quick: r`$s = ${n(d, 3)}\un{m}$ lebih besar daripada $x = ${n(x)}\un{m}$, jadi balok memang sempat lepas dari pegas ✓.`,
        mistakes: r`Mengurangi $x$ dari hasil (jarak diukur dari titik dilepas, bukan dari titik lepas pegas), atau mengabaikan gesekan selama balok masih didorong pegas.`,
      },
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
      solution: {
        known: [
          [r`Massa benda $m$`, r`$${n(m)}\un{kg}$, $g = 10\mss$`],
          [r`Tinggi jatuh di atas pegas $h$`, r`$${n(h)}\un{m}$`],
          [r`Konstanta pegas $k$`, r`$${n(k)}\Npm$`],
        ],
        asked: [r`Kelajuan maksimum $v_\text{maks}$`],
        steps: [
          r`Setelah menyentuh pegas, benda masih dipercepat selama berat lebih besar daripada gaya pegas. Kelajuan maksimum terjadi saat percepatan nol: $kx_0 = mg \Rightarrow x_0 = \dfrac{(${n(m)})(10)}{${n(k)}} = ${n(x0, 3)}\un{m}$.`,
          r`Kekekalan energi dari dilepas sampai titik itu (turun $h + x_0$): $mg(h + x_0) = \tfrac12kx_0^2 + \tfrac12mv^2$.`,
          r`$v_\text{maks} = \sqrt{2g(h + x_0) - \dfrac{kx_0^2}{m}} = \sqrt{2(10)(${n(h + x0, 3)}) - \dfrac{(${n(k)})(${n(x0, 3)})^2}{${n(m)}}} = ${n(v, 3)}\ms$`,
        ],
        answer: r`$v_\text{maks} = ${n(v, 3)}\ms$`,
        quick: r`Hasil sedikit lebih besar daripada kelajuan saat baru menyentuh pegas, $\sqrt{2gh} = ${n(Math.sqrt(2 * G * h), 3)}\ms$ ✓.`,
        mistakes: r`Menganggap kelajuan maksimum terjadi saat benda baru menyentuh pegas, padahal benda masih dipercepat sampai $kx = mg$.`,
      },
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
      explain: r`Hitung $E_p = \tfrac12kx^2$ dengan $x$ dalam meter: ${ps.map((q, i) => r`${ABCD[i]} $= \tfrac12(${n(q.k)})(${n(q.x / 100)})^2 = ${n(E(q), 3)}\J$`).join(', ')}. Jadi urutan dari yang terbesar: ${ans.map((i) => ABCD[i]).join(', ')}. Simpangan berpengaruh kuadrat, jadi pegas lunak yang ditarik jauh bisa menyimpan energi lebih besar daripada pegas kaku yang ditarik sedikit.`,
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
      explain: r`(1) $E_p = \tfrac12kx^2$ sebanding dengan $x^2$, jadi energi menjadi $(${f === 0.5 ? r`\tfrac12` : n(f)})^2$ = ${tx(f * f)} kali semula; pernyataan 1 ${c1 === f * f ? 'benar' : 'salah'}. (2) $F = kx$ sebanding dengan $x$, jadi gaya menjadi ${tx(f)} kali semula; pernyataan 2 ${c2 === f ? 'benar' : 'salah'}. (3) $k$ adalah sifat pegas (bahan, panjang, dan bentuknya), tidak bergantung simpangan, jadi pernyataan 3 benar.`,
      params: { f, c1, c2 },
    };
  }),
];
