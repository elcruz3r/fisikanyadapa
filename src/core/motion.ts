/**
 * Gerak kaca (revisi UI #3). SEMUA parameter pegas aplikasi ada di sini.
 *
 * - SPRING: pegas fisik {stiffness, damping, mass}. Dipakai dua cara:
 *   1. CSS/WAAPI lewat glass.ts → spring() (easing `linear(...)`, tanpa kecepatan awal);
 *   2. Motion (`motion`, vanilla `animate()`), dimuat malas lewat loadMotion() hanya saat
 *      interaksi yang butuh pegas berkecepatan (lepas seretan lensa, menu cair).
 * - Fungsi murni gerak lensa (stretch, project) diuji di tests/motion.test.ts.
 *
 * Library animasi: hanya Motion. GSAP hanya bila Motion tidak cukup (tidak keduanya);
 * Lenis dilarang (lihat CLAUDE.md, Aturan UI revisi #3).
 */

export interface SpringParams {
  stiffness: number;
  damping: number;
  mass: number;
}

/** ζ = damping / (2√(stiffness·mass)); < 1 = memantul. */
export const SPRING = {
  /** tombol kembali setelah ditekan, ζ ≈ 0,53 */
  press: { stiffness: 600, damping: 26, mass: 1 },
  /** lensa meluncur / dilepas dengan kecepatan jari, ζ ≈ 0,70 (overshoot kecil, jelly) */
  lens: { stiffness: 520, damping: 32, mass: 1 },
  /** lensa terangkat saat ditekan / turun saat dilepas, ζ ≈ 0,55 */
  lift: { stiffness: 700, damping: 29, mass: 1 },
  /** menu tumbuh dari tombol & diserap kembali, ζ ≈ 0,77 (overshoot ±3 %) */
  menu: { stiffness: 380, damping: 30, mass: 1 },
  /** gumpalan menu diserap tombol saat ditutup: teredam kritis (tanpa pantulan), ζ ≈ 1 */
  absorb: { stiffness: 380, damping: 39, mass: 1 },
  /** morph panel bawaan (dropdown/sheet tanpa Motion), ζ ≈ 0,87 */
  morph: { stiffness: 260, damping: 28, mass: 1 },
  /** top bar HP besar ↔ ringkas di-snap (revisi #4 §3f), ζ ≈ 0,76 (sedikit memantul) */
  bar: { stiffness: 420, damping: 31, mass: 1 },
} as const satisfies Record<string, SpringParams>;

export type SpringName = keyof typeof SPRING;

/** Rasio redaman pegas. */
export const zeta = (s: SpringParams): number => s.damping / (2 * Math.sqrt(s.stiffness * s.mass));

/* ------------------------------------------------------------ gerak lensa */

/** Faktor regang per (px/ms) kecepatan; regang maksimum. */
export const STRETCH_K = 0.12;
export const STRETCH_MAX = 0.35;
/** Proyeksi inersia: lensa yang dilempar mendarat di x + v·FLICK_T. */
export const FLICK_T = 0.15;
/** Lensa membesar saat ditekan (12–18 %). */
export const LIFT = 1.15;
/** Isi lensa diperbesar (magnifikasi) 1,12–1,2. */
export const MAGNIFY = 1.15;

/**
 * Regang lensa dari kecepatan horizontal v (px/ms): memanjang searah gerak, memipih di
 * sumbu lain dengan luas tetap (scaleY = 1/√scaleX).
 */
export function stretch(v: number, k = STRETCH_K, max = STRETCH_MAX): { sx: number; sy: number } {
  const sx = 1 + Math.min(Math.abs(v) * k, max);
  return { sx, sy: 1 / Math.sqrt(sx) };
}

/** Titik akhir lemparan: x + v (px/ms) × t (detik). */
export function project(x: number, v: number, t = FLICK_T): number {
  return x + v * 1000 * t;
}

/** Pelacak kecepatan (px/ms) dari beberapa sampel terakhir (≤ 80 ms). */
export function velocityTracker() {
  const pts: { x: number; t: number }[] = [];
  return {
    add(x: number, t: number) {
      pts.push({ x, t });
      while (pts.length > 2 && t - pts[0].t > 80) pts.shift();
    },
    get(): number {
      if (pts.length < 2) return 0;
      const a = pts[0];
      const b = pts[pts.length - 1];
      const dt = b.t - a.t;
      return dt > 0 ? (b.x - a.x) / dt : 0;
    },
    reset() {
      pts.length = 0;
    },
  };
}

/* ------------------------------------------------------------ Motion (malas) */

type MotionMod = typeof import('./motion-anim');
let mod: Promise<MotionMod> | null = null;

/**
 * Muat Motion sekali, saat pertama dibutuhkan (bukan di bundel awal). Panggil
 * warmMotion() pada pointerdown supaya siap ketika jari dilepas.
 */
export function loadMotion(): Promise<MotionMod> {
  return (mod ??= import('./motion-anim'));
}

/** Modul Motion bila sudah termuat (untuk jalur sinkron), selain itu null. */
let ready: MotionMod | null = null;
export function motionNow(): MotionMod | null {
  return ready;
}
export function warmMotion(): void {
  void loadMotion().then((m) => (ready = m));
}
