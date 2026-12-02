/**
 * Geometri lensa geser (fungsi murni, diuji di tests/lens.test.ts).
 * Posisi lensa selalu dihitung dari kotak item relatif terhadap track-nya, lalu dijepit
 * di dalam padding track: lensa tidak pernah keluar kapsul.
 */

/** Kotak relatif terhadap track (px). */
export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Kotak lensa: posisi kiri-atas + ukuran, relatif terhadap track. */
export interface LensBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Jepit ke [min, max]; bila rentang terbalik (track lebih sempit dari lensa) pakai min. */
export function clamp(x: number, min: number, max: number): number {
  return max < min ? min : Math.max(min, Math.min(max, x));
}

/**
 * Seperti clamp, tetapi lewat batas masih bergerak dengan resistansi (`k` × kelebihan),
 * seperti karet. Dipakai saat lensa diseret melewati ujung; saat dilepas lensa memantul
 * kembali ke dalam batas.
 */
export function clampWithRubberBand(x: number, min: number, max: number, k = 0.25): number {
  if (max < min) max = min;
  if (x < min) return min - (min - x) * k;
  if (x > max) return max + (x - max) * k;
  return x;
}

/**
 * Kotak lensa untuk item ke-`active`. `pad` = padding track (sumbu x), `trackHeight` dan
 * `padY` opsional untuk track vertikal (nav rail). Lebar lensa tidak melebihi isi track.
 */
export function lensRect(
  items: Rect[],
  active: number,
  trackWidth: number,
  pad: number,
  trackHeight?: number,
  padY = 0,
): LensBox | null {
  const it = items[active];
  if (!it || it.width <= 0 || it.height <= 0) return null;
  const w = Math.min(it.width, Math.max(0, trackWidth - 2 * pad));
  const x = clamp(it.left, pad, trackWidth - pad - w);
  let h = it.height;
  let y = it.top;
  if (trackHeight !== undefined) {
    h = Math.min(h, Math.max(0, trackHeight - 2 * padY));
    y = clamp(y, padY, trackHeight - padY - h);
  }
  return { x, y, w, h };
}

/** Bagian elemen DOM yang dipakai untuk mengukur (mudah dipalsukan di test). */
export interface TrackLike {
  getBoundingClientRect(): { left: number; top: number; width: number; height: number };
  clientLeft: number;
  clientTop: number;
  scrollLeft: number;
  scrollTop: number;
}

/** Kotak `el` relatif terhadap sudut isi `track` (memperhitungkan border & gulir track). */
export function relRect(track: TrackLike, el: Pick<TrackLike, 'getBoundingClientRect'>): Rect {
  const b = track.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return {
    left: r.left - b.left - track.clientLeft + track.scrollLeft,
    top: r.top - b.top - track.clientTop + track.scrollTop,
    width: r.width,
    height: r.height,
  };
}

/** Indeks item yang pusatnya paling dekat dengan titik x (relatif track). */
export function nearestIndex(items: Rect[], x: number): number {
  let best = -1;
  let bd = Infinity;
  items.forEach((r, i) => {
    const d = Math.abs(r.left + r.width / 2 - x);
    if (r.width > 0 && d < bd) {
      bd = d;
      best = i;
    }
  });
  return best;
}
