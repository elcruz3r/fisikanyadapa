/**
 * Tabel nilai: koefisien momen inersia dan titik berat dihitung ulang dengan
 * integrasi numerik (aturan titik tengah), independen dari rumus di tabel.
 */
import { describe, expect, it } from 'vitest';
import { INERSIA, TITIK_BERAT } from '../src/content/tabel';
import { loadTopic } from '../src/content';

const N = 400;
/** ∫₀¹ f(u) du dengan titik tengah. */
const int1 = (f: (u: number) => number) => {
  let s = 0;
  for (let i = 0; i < N; i++) s += f((i + 0.5) / N);
  return s / N;
};
/** ∫₀¹∫₀¹ f(u,v) du dv. */
const int2 = (f: (u: number, v: number) => number) => int1((u) => int1((v) => f(u, v)));

/** Rasio ∫ρ·g / ∫ρ (mis. Σm r² / M) pada parameter u,v ∈ [0,1]. */
const ratio2 = (w: (u: number, v: number) => number, g: (u: number, v: number) => number) =>
  int2((u, v) => w(u, v) * g(u, v)) / int2(w);

/** Koefisien momen inersia, ukuran (R atau L atau a) = 1. */
const INERSIA_NUM: Record<string, () => number> = {
  partikel: () => 1,
  // cincin: semua massa di r = 1
  cincin: () => 1,
  // cincin terhadap diameter: r_⊥ = |sin φ|
  'cincin-d': () => int1((u) => Math.sin(2 * Math.PI * u) ** 2),
  // piringan: elemen luas r dr dφ
  silinder: () =>
    ratio2(
      (u) => u,
      (u) => u * u,
    ),
  // bola pejal: r² sin θ dr dθ, jarak ke sumbu z = r sin θ
  bola: () =>
    ratio2(
      (u, v) => u * u * Math.sin(Math.PI * v),
      (u, v) => (u * Math.sin(Math.PI * v)) ** 2,
    ),
  // kulit bola: sin θ dθ di r = 1
  'bola-berongga': () =>
    int1((v) => Math.sin(Math.PI * v) * Math.sin(Math.PI * v) ** 2) / int1((v) => Math.sin(Math.PI * v)),
  'batang-pusat': () => int1((u) => (u - 0.5) ** 2),
  'batang-ujung': () => int1((u) => u * u),
  // pelat a × b, sumbu sejajar sisi b melalui pusat: jarak = |x − a/2|
  'pelat-sisi': () => int2((u) => (u - 0.5) ** 2),
};

/** Koefisien titik berat y₀ (ukuran t atau R = 1). */
const TB_NUM: Record<string, () => number> = {
  garis: () => int1((u) => u),
  'busur-setengah': () => int1((u) => Math.sin(Math.PI * u)),
  persegi: () => int2((_, v) => v),
  // segitiga: lebar ∝ (1 − y)
  segitiga: () => int1((y) => (1 - y) * y) / int1((y) => 1 - y),
  // setengah lingkaran: elemen r dr dφ, y = r sin φ
  'setengah-lingkaran': () =>
    ratio2(
      (u) => u,
      (u, v) => u * Math.sin(Math.PI * v),
    ),
  // selimut kerucut: keliling ∝ (1 − y), panjang miring sebanding
  'selimut-kerucut': () => int1((y) => (1 - y) * y) / int1((y) => 1 - y),
  'selimut-silinder': () => int1((y) => y),
  // kulit setengah bola: elemen sin θ dθ, y = cos θ, θ ∈ [0, π/2]
  'kulit-setengah-bola': () =>
    int1((v) => Math.sin((Math.PI / 2) * v) * Math.cos((Math.PI / 2) * v)) / int1((v) => Math.sin((Math.PI / 2) * v)),
  // kerucut pejal: luas penampang ∝ (1 − y)²
  kerucut: () => int1((y) => (1 - y) ** 2 * y) / int1((y) => (1 - y) ** 2),
  // setengah bola pejal: penampang ∝ 1 − y²
  'setengah-bola': () => int1((y) => (1 - y * y) * y) / int1((y) => 1 - y * y),
  'silinder-pejal': () => int1((y) => y),
};

describe('tabel nilai', () => {
  it('koefisien momen inersia cocok dengan integrasi numerik', () => {
    for (const row of INERSIA.filter((x) => x.k !== undefined)) {
      const f = INERSIA_NUM[row.id];
      expect(f, `integrasi untuk ${row.id}`).toBeDefined();
      expect(f(), row.id).toBeCloseTo(row.k!, 4);
    }
  });

  it('koefisien titik berat cocok dengan integrasi numerik', () => {
    for (const row of TITIK_BERAT.filter((x) => x.k !== undefined)) {
      const f = TB_NUM[row.id];
      expect(f, `integrasi untuk ${row.id}`).toBeDefined();
      expect(f(), row.id).toBeCloseTo(row.k!, 4);
    }
  });

  it('id unik dan lab yang dirujuk ada', async () => {
    const ids = [...INERSIA, ...TITIK_BERAT].map((x) => x.id);
    expect(new Set(INERSIA.map((x) => x.id)).size).toBe(INERSIA.length);
    expect(new Set(TITIK_BERAT.map((x) => x.id)).size).toBe(TITIK_BERAT.length);
    expect(ids.length).toBeGreaterThan(20);
    const { labs } = await loadTopic('rotasi');
    for (const row of INERSIA) if (row.lab) expect(labs.map((l) => l.id)).toContain(row.lab);
  });
});
