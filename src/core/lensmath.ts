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
export function clampWithRubberBand(x: number, min: number, max: number, k = 0.25, limit = Infinity): number {
  if (max < min) max = min;
  // lewat batas: kemiringan awal k, jenuh di `limit` px (seperti karet iOS)
  const over = (d: number) => (limit === Infinity ? d * k : limit * (1 - Math.exp((-d * k) / limit)));
  if (x < min) return min - over(min - x);
  if (x > max) return max + over(x - max);
  return x;
}

/* ---- revisi #5 §A2: satu geometri, diukur dari DOM, dicari berdasarkan id ---- */

/** Item yang terukur di track: id dari `data-lens-item`, kotak relatif track. */
export interface LensItem {
  id: string;
  rect: Rect;
}

/** Kotak item ber-id `id`; null bila item itu tidak ada/tidak terlihat di bar ini. */
export function activeRect(items: LensItem[], id: string | null | undefined): Rect | null {
  if (!id) return null;
  const it = items.find((i) => i.id === id);
  return it && it.rect.width > 0 && it.rect.height > 0 ? it.rect : null;
}

/**
 * Kotak visual sumbu x dari lensa selebar `w` di `x` yang di-scale `s` dengan
 * transform-origin di tengah (`transform: translate(x) scale(s)`).
 */
export function visualBox(x: number, w: number, s: number): [number, number] {
  return [x + (w * (1 - s)) / 2, x + (w * (1 + s)) / 2];
}

/**
 * Jepit x supaya kotak VISUAL (setelah scale s) berada di [lo, hi]. `rubber` > 0: lewat
 * batas masih bergerak dengan resistansi, maksimal `rubber` px.
 */
export function clampLens(x: number, w: number, s: number, lo: number, hi: number, rubber = 0): number {
  const shift = (w * (1 - s)) / 2; // kiri visual = x + shift
  const vmin = lo;
  const vmax = hi - w * s;
  const v = x + shift;
  const cv = rubber > 0 ? clampWithRubberBand(v, vmin, vmax, 0.25, rubber) : clamp(v, vmin, vmax);
  return cv - shift;
}

/**
 * Transform salinan baris di dalam lensa (koordinat lokal lensa, transform-origin 0 0).
 * Lensa = `translate(x, y) scale(sx, sy)` dengan origin di tengahnya; salinan diposisikan
 * dalam koordinat track. Hasil: titik track p tampil di C + m·(p − C), C = pusat lensa,
 * yaitu pembesaran m murni di sekitar pusat lensa (regang/angkat lensa dibatalkan).
 */
export function cloneTransform(
  x: number,
  y: number,
  w: number,
  h: number,
  sx: number,
  sy: number,
  m: number,
): { tx: number; ty: number; kx: number; ky: number; cx: number; cy: number } {
  return { tx: w / 2, ty: h / 2, kx: m / sx, ky: m / sy, cx: x + w / 2, cy: y + h / 2 };
}

/** Titik track p → layar (koordinat track) melalui lensa + salinan; untuk test. */
export function cloneToTrack(
  p: { x: number; y: number },
  lens: { x: number; y: number; w: number; h: number; sx: number; sy: number },
  m: number,
): { x: number; y: number } {
  const c = cloneTransform(lens.x, lens.y, lens.w, lens.h, lens.sx, lens.sy, m);
  // lokal lensa: q = t + k·(p − c)
  const qx = c.tx + c.kx * (p.x - c.cx);
  const qy = c.ty + c.ky * (p.y - c.cy);
  // lokal lensa → track: x + w/2 + sx·(q − w/2)
  return { x: lens.x + lens.w / 2 + lens.sx * (qx - lens.w / 2), y: lens.y + lens.h / 2 + lens.sy * (qy - lens.h / 2) };
}

/**
 * Kotak lensa DIAM untuk item ke-`active`. `pad` = padding track (sumbu x), `trackHeight`
 * dan `padY` opsional untuk sumbu y. `inset` (revisi #4 §3c): lensa = kotak item yang
 * menyusut `inset` px di semua sisi, dan tidak pernah lebih dekat dari `inset` px ke tepi
 * kapsul. Jadi seluruh lensa (rim, sudut, bayangan) selalu di dalam kapsul tanpa perlu
 * dipotong overflow: batas posisi lewat geometri, bukan pemotongan.
 */
export function lensRect(
  items: Rect[],
  active: number,
  trackWidth: number,
  pad: number,
  trackHeight?: number,
  padY = 0,
  inset = 0,
): LensBox | null {
  const it = items[active];
  if (!it || it.width <= 0 || it.height <= 0) return null;
  const ex = Math.max(pad, inset);
  const w = Math.min(Math.max(0, it.width - 2 * inset), Math.max(0, trackWidth - 2 * ex));
  const x = clamp(it.left + inset, ex, trackWidth - ex - w);
  let h = Math.max(0, it.height - 2 * inset);
  let y = it.top + inset;
  if (trackHeight !== undefined) {
    const ey = Math.max(padY, inset);
    h = Math.min(h, Math.max(0, trackHeight - 2 * ey));
    y = clamp(y, ey, trackHeight - ey - h);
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
