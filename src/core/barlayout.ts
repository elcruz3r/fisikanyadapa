/**
 * Top bar HP besar ↔ ringkas (revisi #4 §3, §3f), fungsi murni.
 *
 * Satu progres p ∈ [0, 1] (0 = besar 3 baris, 1 = ringkas 2 baris) digerakkan gulir di
 * rentang BAR_RANGE, lalu di-snap dengan pegas saat gulir berhenti. Dari p diturunkan tiga
 * fase supaya teks hilang dulu sebelum lebar menyusut, dan baris 3 baru naik setelah kedua
 * pulau cukup sempit untuk berdampingan (tanpa tumpang tindih):
 * - t (teks memudar)   : p 0 → 0,4
 * - w (lebar menyusut) : p 0,3 → 0,8
 * - r (baris 3 naik)   : p 0,75 → 1
 */
export interface Range {
  start: number;
  end: number;
}
export const BAR_RANGE: Range = { start: 40, end: 140 };

const unit = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => unit((p - a) / (b - a));

/** progres dari posisi gulir saja (mengikuti jari di dalam rentang) */
export const barProgress = (scrollY: number, r: Range = BAR_RANGE): number => seg(scrollY, r.start, r.end);

export interface BarPhases {
  t: number;
  w: number;
  r: number;
}
export const barPhases = (p: number): BarPhases => ({ t: seg(p, 0, 0.4), w: seg(p, 0.3, 0.8), r: seg(p, 0.75, 1) });

/** ke mana p di-snap saat gulir berhenti di tengah transisi */
export function snapTarget(p: number, dir: 'up' | 'down' | 'none'): 0 | 1 {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  if (dir === 'down') return p > 0.2 ? 1 : 0;
  if (dir === 'up') return p < 0.8 ? 0 : 1;
  return p >= 0.5 ? 1 : 0;
}

/**
 * Satu langkah gulir. Di dalam rentang p mengikuti jari secara relatif (tanpa loncat
 * setelah snap); di luar rentang status ditentukan histeresis (nextCompact) dan dicapai
 * dengan pegas (`spring`).
 */
export function barStep(
  p: number,
  y: number,
  lastY: number,
  compactRule: boolean,
  r: Range = BAR_RANGE,
): { p: number; spring?: 0 | 1 } {
  if (y <= r.start) return p > 0 && lastY > r.start + 1 ? { p, spring: 0 } : { p: 0 };
  const cl = (v: number) => Math.min(r.end, Math.max(r.start, v));
  if (y < r.end || lastY < r.end) {
    const next = unit(p + (cl(y) - cl(lastY)) / (r.end - r.start));
    if (y < r.end) return { p: next };
    // keluar rentang di bawah: lanjut ke status histeresis
    return next === (compactRule ? 1 : 0) ? { p: next } : { p: next, spring: compactRule ? 1 : 0 };
  }
  const want = compactRule ? 1 : 0;
  return p === want ? { p } : { p, spring: want };
}

export interface PillItem {
  /** lebar teks label (px) */
  tw: number;
}
export const PILL = { circle: 44, pad: 2, gapText: 4, extra: 4, maxText: 110 } as const;

/**
 * Lebar pulau link bagian di mode ringkas: link tidak aktif = lingkaran 44 px, link aktif =
 * pil ikon + teks (teks ≤ 110 px, dipotong elipsis bila ruang `available` tidak cukup).
 * Mengembalikan teks yang muat per item dan lebar total kapsul (termasuk padding 2 × 2).
 */
export function pillLayout(
  items: PillItem[],
  active: number,
  available: number,
): { text: number[]; widths: number[]; total: number } {
  const n = items.length;
  const base = 2 * PILL.pad + n * PILL.circle;
  const text = items.map(() => 0);
  if (active >= 0 && active < n) {
    const room = Math.max(0, available - base - PILL.extra);
    text[active] = Math.max(0, Math.min(items[active].tw, PILL.maxText, room));
  }
  const widths = text.map((t, i) => PILL.circle + (i === active && t > 0 ? PILL.extra + t : 0));
  return { text, widths, total: widths.reduce((a, b) => a + b, 2 * PILL.pad) };
}
