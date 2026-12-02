/**
 * Gestur lensa "tekan-tahan lalu geser" seperti iOS (revisi #4 §3d), sebagai fungsi murni.
 *
 * idle → pressed → (tap | dragging | scrolling | cancelled); dragging → drop saat dilepas.
 * - tahan ≥ HOLD ms tanpa bergeser → dragging (lensa terangkat, getar halus)
 * - geser horizontal > SLOP lebih dulu dari vertikal → dragging, KECUALI baris bisa digulir
 *   horizontal: geser cepat = gulir baris (scrolling), seret lensa butuh tahan dulu
 * - geser dominan vertikal sebelum aktif → scrolling (halaman tergulir normal)
 * - mouse: seret langsung ke arah mana pun, tanpa tunda tahan
 * - pointercancel: pressed/dragging → cancelled (lensa kembali dengan pegas)
 */
export const HOLD = 180;
export const SLOP = 6;

export type GPhase = 'idle' | 'pressed' | 'tap' | 'dragging' | 'drop' | 'scrolling' | 'cancelled';

export interface Gesture {
  phase: GPhase;
  x0: number;
  y0: number;
  t0: number;
  /** dragging dicapai lewat tahan (→ getar) */
  held: boolean;
}

export interface GestureCfg {
  /** baris bisa digulir horizontal */
  scrollX?: boolean;
  mouse?: boolean;
  hold?: number;
  slop?: number;
}

export const gStart = (x: number, y: number, t: number): Gesture => ({
  phase: 'pressed',
  x0: x,
  y0: y,
  t0: t,
  held: false,
});

/** waktu berjalan tanpa gerak (timer tahan) */
export function gTick(g: Gesture, t: number, c: GestureCfg = {}): Gesture {
  if (g.phase !== 'pressed' || c.mouse || t - g.t0 < (c.hold ?? HOLD)) return g;
  return { ...g, phase: 'dragging', held: true };
}

export function gMove(g: Gesture, x: number, y: number, t: number, c: GestureCfg = {}): Gesture {
  if (g.phase !== 'pressed') return g;
  const held = gTick(g, t, c);
  if (held.phase === 'dragging') return held;
  const dx = Math.abs(x - g.x0);
  const dy = Math.abs(y - g.y0);
  if (Math.max(dx, dy) <= (c.slop ?? SLOP)) return g;
  if (c.mouse) return { ...g, phase: 'dragging' };
  if (dy > dx || c.scrollX) return { ...g, phase: 'scrolling' };
  return { ...g, phase: 'dragging' };
}

export function gUp(g: Gesture): Gesture {
  if (g.phase === 'pressed') return { ...g, phase: 'tap' };
  if (g.phase === 'dragging') return { ...g, phase: 'drop' };
  return g;
}

export function gCancel(g: Gesture): Gesture {
  return g.phase === 'pressed' || g.phase === 'dragging' ? { ...g, phase: 'cancelled' } : g;
}
