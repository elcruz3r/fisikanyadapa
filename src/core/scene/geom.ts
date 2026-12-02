/** Geometri 2D kecil untuk diagram (koordinat dunia, sumbu y ke atas). */
export type V2 = [number, number];

export const add = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: V2, k: number): V2 => [a[0] * k, a[1] * k];
export const len = (a: V2): number => Math.hypot(a[0], a[1]);
export const unit = (a: V2): V2 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l];
};
export const perp = (a: V2): V2 => [-a[1], a[0]];
export const dot = (a: V2, b: V2): number => a[0] * b[0] + a[1] * b[1];
export const cross = (a: V2, b: V2): number => a[0] * b[1] - a[1] * b[0];
export const lerp = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const DEG = Math.PI / 180;
/** Vektor satuan dari sudut (derajat, berlawanan jarum jam dari +x). */
export const dir = (deg: number): V2 => [Math.cos(deg * DEG), Math.sin(deg * DEG)];
export const polar = (r: number, deg: number): V2 => mul(dir(deg), r);
export const rotate = (p: V2, deg: number, c: V2 = [0, 0]): V2 => {
  const s = Math.sin(deg * DEG);
  const co = Math.cos(deg * DEG);
  const d = sub(p, c);
  return [c[0] + d[0] * co - d[1] * s, c[1] + d[0] * s + d[1] * co];
};

/** Titik kaki tegak lurus dari p ke garis melalui a dan b. */
export function footOnLine(p: V2, a: V2, b: V2): V2 {
  const ab = sub(b, a);
  const t = dot(sub(p, a), ab) / (dot(ab, ab) || 1);
  return add(a, mul(ab, t));
}

/** Jarak tegak lurus titik p ke garis ab (lengan momen). */
export const distToLine = (p: V2, a: V2, b: V2): number => len(sub(p, footOnLine(p, a, b)));

/** Titik-titik busur lingkaran (untuk bangun setengah lingkaran, juring, dll.). */
export function arcPts(c: V2, r: number, deg0: number, deg1: number, n = 48): V2[] {
  const out: V2[] = [];
  for (let i = 0; i <= n; i++) out.push(add(c, polar(r, deg0 + ((deg1 - deg0) * i) / n)));
  return out;
}

export const rectPts = (x: number, y: number, w: number, h: number): V2[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

/** Luas bertanda & titik berat poligon sederhana. */
export function polyCentroid(pts: V2[]): { area: number; c: V2 } {
  let A = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    const k = x0 * y1 - x1 * y0;
    A += k;
    cx += (x0 + x1) * k;
    cy += (y0 + y1) * k;
  }
  A /= 2;
  if (Math.abs(A) < 1e-12) return { area: 0, c: pts[0] ?? [0, 0] };
  return { area: Math.abs(A), c: [cx / (6 * A), cy / (6 * A)] };
}

/** Geometri bidang miring: alas mulai di `a`, panjang alas `base`, sudut `angle` (derajat). */
export function inclineGeom(a: V2, base: number, angle: number, flip = false) {
  const h = base * Math.tan(angle * DEG);
  const top: V2 = flip ? [a[0], a[1] + h] : [a[0] + base, a[1] + h];
  const low: V2 = flip ? [a[0] + base, a[1]] : a;
  const corner: V2 = flip ? a : [a[0] + base, a[1]];
  const along = unit(sub(top, low));
  const normal = flip ? perp(along).map((v) => -v) : perp(along);
  return {
    low,
    top,
    corner,
    h,
    along,
    normal: normal as V2,
    /** Titik di permukaan sejauh s dari kaki bidang, terangkat `off` searah normal. */
    at: (s: number, off = 0): V2 => add(add(low, mul(along, s)), mul(normal as V2, off)),
  };
}
