/**
 * Rumus independen untuk generator keseimbangan · titikberat.
 * Generator memakai rata-rata berbobot per bagian; di sini dihitung ulang dengan
 * cara lain: rumus shoelace poligon (lubang = poligon searah jarum jam),
 * diskretisasi kawat, dan integral irisan (Simpson) untuk bangun ruang.
 */
import type { Indep } from './types';

type P = [number, number];

/** Momen luas poligon bertanda: [A, Σ A·x, Σ A·y] (negatif bila searah jarum jam). */
function moments(pts: P[]): [number, number, number] {
  let A = 0;
  let mx = 0;
  let my = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    const k = x1 * y2 - x2 * y1;
    A += k / 2;
    mx += ((x1 + x2) * k) / 6;
    my += ((y1 + y2) * k) / 6;
  }
  return [A, mx, my];
}

/** Titik berat gabungan beberapa poligon (lubang ditulis searah jarum jam → luas negatif). */
function centroid(polys: P[][]): P {
  let A = 0;
  let mx = 0;
  let my = 0;
  for (const p of polys) {
    const [a, x, y] = moments(p);
    A += a;
    mx += x;
    my += y;
  }
  return [mx / A, my / A];
}

const circle = (cx: number, cy: number, rr: number, cw: boolean, N = 20000): P[] =>
  Array.from({ length: N }, (_, i) => {
    const t = ((cw ? -1 : 1) * 2 * Math.PI * i) / N;
    return [cx + rr * Math.cos(t), cy + rr * Math.sin(t)] as P;
  });

/** Titik berat kawat: diskretisasi setiap ruas menjadi banyak titik bermassa sama per panjang. */
function wire(segs: [P, P][], N = 400): P {
  let L = 0;
  let mx = 0;
  let my = 0;
  for (const [a, b] of segs) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let i = 0; i < N; i++) {
      const t = (i + 0.5) / N;
      mx += (a[0] + (b[0] - a[0]) * t) * (len / N);
      my += (a[1] + (b[1] - a[1]) * t) * (len / N);
    }
    L += len;
  }
  return [mx / L, my / L];
}

const simpson = (f: (x: number) => number, a: number, b: number, n = 200): number => {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
};

/**
 * Tinggi titik berat benda putar dari luas irisan ρ(y) per potongan [a, b].
 * Batas potongan di sambungan sehingga Simpson eksak untuk polinom ≤ derajat 3.
 */
function solid(parts: [(y: number) => number, number, number][]): number {
  let m = 0;
  let my = 0;
  for (const [rho, a, b] of parts) {
    m += simpson(rho, a, b);
    my += simpson((y) => y * rho(y), a, b);
  }
  return my / m;
}

/** Tinggi titik berat benda standar setinggi h (jenis sesuai daftar RUANG generator). */
function standard(type: number, h: number): number {
  switch (type) {
    case 0: // kerucut pejal: irisan ∝ (h − y)²
      return solid([[(y) => (h - y) ** 2, 0, h]]);
    case 1: // selimut kerucut: luas pita ∝ keliling ∝ (h − y)
      return solid([[(y) => h - y, 0, h]]);
    case 2: // setengah bola pejal, bidang datar di bawah: irisan ∝ R² − y²
      return solid([[(y) => h * h - y * y, 0, h]]);
    case 3: // kulit setengah bola: luas pita 2πR dy, sama di setiap ketinggian
      return solid([[() => 1, 0, h]]);
    case 4: // silinder pejal
      return solid([[() => 1, 0, h]]);
    default: // setengah bola pejal terbalik: irisan ∝ R² − (h − y)²
      return solid([[(y) => h * h - (h - y) ** 2, 0, h]]);
  }
}

export const INDEP: Record<string, Indep> = {
  'kes-titikberat-partikel': (p) => {
    const pts: [number, number, number][] = [
      [p.m0, p.x0, p.y0],
      [p.m1, p.x1, p.y1],
      [p.m2, p.x2, p.y2],
    ];
    const M = pts.reduce((s, [m]) => s + m, 0);
    const G = pts.reduce<P>((s, [m, x, y]) => [s[0] + (m * x) / M, s[1] + (m * y) / M], [0, 0]);
    return G[p.axis];
  },
  'kes-titikberat-kawat': (p) => {
    if (!p.U)
      return wire([
        [
          [0, 0],
          [p.a, 0],
        ],
        [
          [0, 0],
          [0, p.b],
        ],
      ])[0];
    return wire([
      [
        [0, 0],
        [p.b, 0],
      ],
      [
        [0, 0],
        [0, p.a],
      ],
      [
        [p.b, 0],
        [p.b, p.a],
      ],
    ])[1];
  },
  'kes-titikberat-bidang-lt': (p) => {
    if (!p.T) {
      const L: P[] = [
        [0, 0],
        [p.W, 0],
        [p.W, p.b],
        [p.a, p.b],
        [p.a, p.H],
        [0, p.H],
      ];
      return centroid([L])[p.axis];
    }
    const x0 = (p.W - p.a) / 2;
    const x1 = x0 + p.a;
    const T: P[] = [
      [x0, 0],
      [x1, 0],
      [x1, p.H],
      [p.W, p.H],
      [p.W, p.H + p.b],
      [0, p.H + p.b],
      [0, p.H],
      [x0, p.H],
    ];
    return centroid([T])[1];
  },
  'kes-titikberat-berlubang': (p) => {
    const plate: P[] = [
      [0, 0],
      [p.S, 0],
      [p.S, p.S],
      [0, p.S],
    ];
    const h = p.a / 2;
    // lubang searah jarum jam → luas negatif
    const hole: P[] = p.circ
      ? circle(p.px, p.py, h, true)
      : [
          [p.px - h, p.py - h],
          [p.px - h, p.py + h],
          [p.px + h, p.py + h],
          [p.px + h, p.py - h],
        ];
    return centroid([plate, hole])[p.axis];
  },
  'kes-titikberat-rumah': (p) => {
    const s = p.s;
    const top: P[] = p.semi ? circle(s / 2, s, s / 2, false).filter(([, y]) => y >= s - 1e-12) : [[s / 2, s + p.t]];
    // persegi lalu atap, berlawanan jarum jam
    const poly: P[] = [[0, 0], [s, 0], [s, s], ...(p.semi ? top.sort((u, v) => v[0] - u[0]) : top), [0, s]];
    return centroid([poly])[1];
  },
  'kes-titikberat-ruang': (p) => {
    const R2 = p.R * p.R;
    if (p.type === 0)
      return solid([
        [() => R2, 0, p.H],
        [(y) => (p.R * (1 - (y - p.H) / p.h)) ** 2, p.H, p.H + p.h],
      ]);
    if (p.type === 1)
      return solid([
        [() => R2, 0, p.H],
        [(y) => R2 - (y - p.H) ** 2, p.H, p.H + p.R],
      ]);
    return solid([
      [(y) => R2 - (p.R - y) ** 2, 0, p.R],
      [() => R2, p.R, p.R + p.H],
    ]);
  },
  'kes-titikberat-urut': (p) => {
    const ts = [p.t0, p.t1, p.t2, p.t3];
    const hs = [p.h0, p.h1, p.h2, p.h3];
    const ys = ts.map((t, i) => standard(t, hs[i]));
    return [0, 1, 2, 3].sort((i, j) => ys[j] - ys[i]);
  },
};
