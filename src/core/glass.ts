/**
 * Liquid Glass ala iOS 26 untuk lapisan kontrol mengambang (top bar, bottom bar, tombol
 * bulat, menu, sheet, toast). Konten tetap kartu tonal M3. Pasangannya: styles/glass.css.
 *
 * - spring(): easing CSS `linear(...)` dari simulasi pegas teredam. Semua animasi kaca
 *   memakai pegas yang sama lewat --lg-ease-* / --lg-d-*.
 * - initGlass(): kelas preferensi di <html> (lg-solid, lg-still, lg-hc, lg-refract),
 *   efek tekan (membesar + terang), dan kilap specular yang mengikuti pointer.
 * - refract(el): peningkatan progresif Chromium. Filter SVG feDisplacementMap lewat
 *   `backdrop-filter: url(#…)` agar tepi kaca membiaskan latar (tengah tetap jernih).
 * - adapt(el): cicip latar di bawah kaca; bila kontras teks < 4,5 → tint pekat (.lg-dense).
 *
 * Fungsi murni (spring, displacementMap, kontras) tidak menyentuh DOM dan diuji di
 * tests/glass.test.ts + tests/contrast.test.ts.
 */

import { SPRING, type SpringParams } from './motion';
export type RGB = [number, number, number];
type RGBA = [number, number, number, number];

/* ------------------------------------------------------------------ pegas */

/** Pegas teredam x'' = (−k(x−1) − c·x') / m dari 0 (diam) sampai mengendap di 1. Langkah 1 ms. */
export function springCurve(stiffness: number, damping: number, mass = 1): number[] {
  const dt = 1 / 1000;
  let x = 0;
  let v = 0;
  const xs = [0];
  for (let t = dt; t < 4; t += dt) {
    v += ((-stiffness * (x - 1) - damping * v) / mass) * dt;
    x += v * dt;
    xs.push(x);
    if (t > 0.05 && Math.abs(x - 1) < 1e-3 && Math.abs(v) < 1e-2) break;
  }
  return xs;
}

export interface Spring {
  /** nilai untuk transition/animation-timing-function */
  easing: string;
  /** lama sampai mengendap, ms */
  duration: number;
}

/** Easing `linear(...)` dari pegas (kekakuan, redaman, massa). Titik dicuplik merata terhadap waktu. */
export function spring(stiffness = 300, damping = 24, mass = 1): Spring {
  const xs = springCurve(stiffness, damping, mass);
  const T = (xs.length - 1) / 1000;
  const n = Math.min(64, Math.max(16, Math.round(T * 60)));
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const v = i === n ? 1 : xs[Math.round((i / n) * (xs.length - 1))];
    pts.push(String(Math.round(v * 1000) / 1000));
  }
  return { easing: `linear(${pts.join(', ')})`, duration: Math.round(T * 1000) };
}

const pair = (s: SpringParams) => [s.stiffness, s.damping, s.mass] as const;
/** Preset pegas kaca untuk CSS/WAAPI: [kekakuan, redaman, massa], dari SPRING (motion.ts). */
export const SPRINGS = {
  press: pair(SPRING.press),
  lens: pair(SPRING.lens),
  morph: pair(SPRING.morph),
} as const;

/* ---------------------------------------------------------------- kontras */

const lin = (c: number): number => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
export const luminance = ([r, g, b]: RGB): number => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export function contrast(a: RGB, b: RGB): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
/** Campur dua warna di ruang sRGB: `wa` bagian a (seperti color-mix in srgb). */
export const mixRGB = (a: RGB, b: RGB, wa: number): RGB => a.map((v, i) => Math.round(v * wa + b[i] * (1 - wa))) as RGB;

/** Efek backdrop-filter `saturate(s) brightness(b)` pada satu warna (ruang sRGB, dijepit 0–1). */
export function backdropTone([r, g, b]: RGB, s = 1.8, br = 1.05): RGB {
  const c = [r / 255, g / 255, b / 255];
  const m = [
    [0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s],
    [0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s],
    [0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s],
  ];
  const cl = (v: number) => Math.min(1, Math.max(0, v));
  return m.map((row) => Math.round(cl(cl(row[0] * c[0] + row[1] * c[1] + row[2] * c[2]) * br) * 255)) as RGB;
}

/** Warna kaca yang terlihat: tint (alfa 0–1) di atas latar yang sudah difilter backdrop. */
export const glassOver = (under: RGB, tint: RGB, alpha: number): RGB => mixRGB(tint, backdropTone(under), alpha);

/** Kontras terburuk antara teks-teks dan kaca, untuk setiap kandidat latar di bawahnya. */
export function worstContrast(texts: RGB[], unders: RGB[], tint: RGB, alpha: number): number {
  let min = Infinity;
  for (const u of unders) {
    const g = glassOver(u, tint, alpha);
    for (const t of texts) min = Math.min(min, contrast(t, g));
  }
  return min;
}

/* ------------------------------------------------------------ refraksi */

/**
 * Peta perpindahan RGBA untuk kotak membulat w×h berjari-jari r. Di pita tepi selebar
 * `bezel`, vektor menunjuk ke dalam (R = x, G = y, 128 = diam) dan menguat ke arah tepi,
 * sehingga tepi kaca menampilkan latar yang "ditarik" dari dalam seperti lensa tebal.
 * `ax`/`ay` (≤ 1) mengecilkan komponen x/y: filter memakai satuan objectBoundingBox, jadi
 * skala x sebanding lebar dan skala y sebanding tinggi; faktor ini menyamakan keduanya.
 */
export function displacementMap(
  w: number,
  h: number,
  r: number,
  bezel: number,
  ax = 1,
  ay = 1,
): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(w * h * 4);
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  const hx = w / 2 - rad;
  const hy = h / 2 - rad;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const px = i + 0.5 - w / 2;
      const py = j + 0.5 - h / 2;
      const qx = Math.abs(px) - hx;
      const qy = Math.abs(py) - hy;
      // n = normal keluar, d = jarak ke tepi (positif di dalam)
      let nx = 0;
      let ny = 0;
      let d: number;
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy);
        d = rad - l;
        nx = (qx / l) * Math.sign(px);
        ny = (qy / l) * Math.sign(py);
      } else if (qx > qy) {
        d = rad - qx;
        nx = Math.sign(px);
      } else {
        d = rad - qy;
        ny = Math.sign(py);
      }
      const t = d < 0 || d >= bezel ? 0 : 1 - d / bezel;
      const m = t * t;
      const k = (j * w + i) * 4;
      out[k] = Math.round(128 - nx * m * ax * 127);
      out[k + 1] = Math.round(128 - ny * m * ay * 127);
      out[k + 2] = 128;
      out[k + 3] = 255;
    }
  }
  return out;
}

/* ------------------------------------------------------------------ DOM */

const MQ = {
  still: '(prefers-reduced-motion: reduce)',
  solid: '(prefers-reduced-transparency: reduce)',
  hc: '(prefers-contrast: more)',
};
const mm = (q: string): MediaQueryList | null => (typeof matchMedia === 'function' ? matchMedia(q) : null);
const html = (): HTMLElement => document.documentElement;

export interface GlassState {
  still: boolean;
  solid: boolean;
  hc: boolean;
  refract: boolean;
  /** alasan refraksi mati/aktif, untuk halaman uji */
  why: string;
}

/** simulasi halaman uji: undefined = ikuti sistem, true/false = paksa */
const sim: { still?: boolean; solid?: boolean } = {};
let fpsLow = false;
let state: GlassState = { still: false, solid: false, hc: false, refract: false, why: '' };
const subs = new Set<(s: GlassState) => void>();

export const supportsBackdrop = (): boolean =>
  typeof CSS !== 'undefined' &&
  (CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)'));

/** Refraksi SVG lewat backdrop-filter hanya dirender Chromium; Safari/Firefox cukup blur. */
function refractBlock(): string {
  const nav = navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } };
  const chromium = nav.userAgentData?.brands?.some((b) => /Chromium/i.test(b.brand)) ?? false;
  if (!chromium || !CSS.supports('backdrop-filter', 'url(#a) blur(1px)')) return 'bukan Chromium';
  if ((navigator.hardwareConcurrency ?? 0) <= 4) return 'perangkat ≤ 4 inti';
  if (fpsLow) return 'FPS turun';
  return '';
}

function apply(): void {
  const still = sim.still ?? !!mm(MQ.still)?.matches;
  const solid = (sim.solid ?? !!mm(MQ.solid)?.matches) || !supportsBackdrop();
  const hc = !!mm(MQ.hc)?.matches;
  const block = solid ? 'kaca padat' : refractBlock();
  state = { still, solid, hc, refract: !block, why: block || 'aktif' };
  const cl = html().classList;
  cl.add('lg-on');
  cl.toggle('lg-still', still);
  cl.toggle('lg-solid', solid);
  cl.toggle('lg-hc', hc);
  cl.toggle('lg-refract', state.refract);
  live.forEach((_, el) => queueRefract(el));
  scheduleAdapt();
  subs.forEach((f) => f(state));
}

export const glassState = (): GlassState => state;

/** Berlangganan perubahan preferensi kaca; mengembalikan fungsi berhenti. */
export function onGlassChange(f: (s: GlassState) => void): () => void {
  subs.add(f);
  return () => subs.delete(f);
}

/** Simulasi preferensi untuk halaman uji (#/dev/kitchen-sink). */
export function simulate(o: typeof sim): void {
  Object.assign(sim, o);
  apply();
}

function setSprings(): void {
  if (!CSS.supports('transition-timing-function', 'linear(0, 1)')) return;
  const st = html().style;
  for (const [k, [s, d]] of Object.entries(SPRINGS)) {
    const sp = spring(s, d);
    st.setProperty(`--lg-ease-${k}`, sp.easing);
    st.setProperty(`--lg-d-${k}`, `${sp.duration}ms`);
  }
}

/* ---------------------------------------------- tekan + kilap mengikuti pointer */

const PRESS = '.lg-btn, .lg-item';

/** Posisikan kilap specular (--lg-x/--lg-y) di kaca terdekat. */
function light(el: Element, x: number, y: number): void {
  if (state.still) return;
  const g = el.closest<HTMLElement>('.glass');
  if (!g) return;
  const r = g.getBoundingClientRect();
  if (!r.width || !r.height) return;
  g.style.setProperty('--lg-x', `${(((x - r.left) / r.width) * 100).toFixed(1)}%`);
  g.style.setProperty('--lg-y', `${(((y - r.top) / r.height) * 100).toFixed(1)}%`);
}

function wirePress(): void {
  let cur: HTMLElement | null = null;
  let t0 = 0;
  const release = () => {
    const el = cur;
    if (!el) return;
    cur = null;
    // ketukan cepat tetap sempat terlihat membesar
    setTimeout(() => el.classList.remove('lg-press'), Math.max(0, 130 - (performance.now() - t0)));
  };
  const press = (el: HTMLElement) => {
    if (cur && cur !== el) cur.classList.remove('lg-press');
    cur = el;
    t0 = performance.now();
    el.classList.add('lg-press');
  };
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button > 0) return;
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(PRESS);
      if (!el || el.matches(':disabled, [aria-disabled="true"]')) return;
      light(el, e.clientX, e.clientY);
      press(el);
    },
    { passive: true },
  );
  for (const ev of ['pointerup', 'pointercancel', 'dragstart', 'keyup', 'blur']) {
    addEventListener(ev, release, { passive: true });
  }
  document.addEventListener('keydown', (e) => {
    if ((e.key !== ' ' && e.key !== 'Enter') || e.repeat) return;
    const el = (e.target as Element | null)?.closest?.<HTMLElement>(PRESS);
    if (el && !el.matches(':disabled')) press(el);
  });
}

function wireShine(): void {
  let raf = 0;
  let last: HTMLElement | null = null;
  let ev: PointerEvent | null = null;
  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || state.still) return;
      ev = e;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const g = (ev?.target as Element | null)?.closest?.<HTMLElement>('.glass') ?? null;
        if (last && last !== g) {
          last.style.removeProperty('--lg-x');
          last.style.removeProperty('--lg-y');
        }
        last = g;
        if (g && ev) light(g, ev.clientX, ev.clientY);
      });
    },
    { passive: true },
  );
}

/** Refraksi terlalu berat bila FPS saat menggulir turun (< ±35 fps) dua kali berturut-turut. */
function watchFps(): void {
  let busy = false;
  let strikes = 0;
  let last = -1e9;
  addEventListener(
    'scroll',
    () => {
      const now = performance.now();
      if (busy || fpsLow || !state.refract || now - last < 8000) return;
      busy = true;
      last = now;
      const d: number[] = [];
      let prev = 0;
      const step = (t: number) => {
        if (prev && t - prev < 250) d.push(t - prev); // abaikan jeda tab tersembunyi
        prev = t;
        if (d.length < 45) return void requestAnimationFrame(step);
        busy = false;
        d.sort((a, b) => a - b);
        strikes = d[Math.floor(d.length * 0.75)] > 28 ? strikes + 1 : 0;
        if (strikes >= 2) {
          fpsLow = true;
          apply();
        }
      };
      requestAnimationFrame(step);
    },
    { passive: true },
  );
}

/* ------------------------------------------------------- refraksi (DOM) */

const SVGNS = 'http://www.w3.org/2000/svg';

interface Deadline {
  timeRemaining(): number;
  didTimeout?: boolean;
}
/**
 * Kerja kaca yang tidak mendesak (peta refraksi, tint adaptif) dijalankan saat browser
 * senggang dan dipecah per elemen, supaya tidak menjadi long task saat halaman dimuat.
 */
function idle(fn: (d: Deadline) => void): void {
  if (typeof requestIdleCallback === 'function') requestIdleCallback(fn, { timeout: 600 });
  else window.setTimeout(() => fn({ timeRemaining: () => 8 }), 16);
}
/** Jalankan job untuk tiap item antrean selama sisa waktu senggang masih ada. */
function drain<T>(q: Set<T>, job: (x: T) => void, done?: () => void): void {
  idle(function step(d) {
    for (const x of q) {
      q.delete(x);
      job(x);
      if (d.timeRemaining() < 4) break;
    }
    if (q.size) idle(step);
    else done?.();
  });
}
interface RefractRec {
  id: string;
  filter: SVGFilterElement;
  img: SVGFEImageElement;
  map: SVGFEDisplacementMapElement;
  bezel: number;
  scale: number;
  key: string;
  ro?: ResizeObserver;
}
const live = new Map<HTMLElement, RefractRec>();
let defs: SVGDefsElement | null = null;
let seq = 0;
let canvas: HTMLCanvasElement | null = null;

function ensureDefs(): SVGDefsElement {
  if (defs?.isConnected) return defs;
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  defs = document.createElementNS(SVGNS, 'defs');
  svg.append(defs);
  document.body.append(svg);
  return defs;
}

const refractQ = new Set<HTMLElement>();
let refractRun = false;
function queueRefract(el: HTMLElement): void {
  refractQ.add(el);
  if (refractRun) return;
  refractRun = true;
  drain(refractQ, paintRefract, () => (refractRun = false));
}
/** peta perpindahan per ukuran kaca (lingkaran-lingkaran identik memakai satu peta) */
const mapCache = new Map<string, string>();

function paintRefract(el: HTMLElement): void {
  const rec = live.get(el);
  if (!rec) return;
  if (!state.refract || !el.isConnected) {
    el.removeAttribute('data-lg-refract');
    return;
  }
  const w = Math.round(el.offsetWidth);
  const h = Math.round(el.offsetHeight);
  if (!w || !h) return;
  const rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
  const key = `${w}x${h}r${rad}b${rec.bezel}`;
  if (key !== rec.key) {
    rec.key = key;
    const cached = mapCache.get(key);
    // resolusi peta dibatasi; feImage menskalakannya ke ukuran elemen
    const k = Math.min(1, Math.sqrt(90000 / (w * h)));
    const mw = Math.max(2, Math.round(w * k));
    const mh = Math.max(2, Math.round(h * k));
    const short = Math.min(w, h);
    const bezel = Math.min(rec.bezel, short / 2);
    let url = cached;
    if (!url) {
      canvas ??= document.createElement('canvas');
      canvas.width = mw;
      canvas.height = mh;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const data = displacementMap(mw, mh, rad * k, bezel * k, short / w, short / h);
      ctx.putImageData(new ImageData(data, mw, mh), 0, 0);
      url = canvas.toDataURL();
      mapCache.set(key, url);
      if (mapCache.size > 24) mapCache.delete(mapCache.keys().next().value!);
    }
    rec.img.setAttribute('href', url);
    // satuan objectBoundingBox: perpindahan maksimum = scale/2 px pada sisi terpendek
    rec.map.setAttribute('scale', (rec.scale / short).toFixed(4));
  }
  el.style.setProperty('--lg-refract', `url(#${rec.id})`);
  el.setAttribute('data-lg-refract', '');
}

/**
 * Daftarkan elemen kaca untuk refraksi tepi (Chromium). Aman dipanggil di browser lain:
 * filter hanya dibuat bila <html> punya .lg-refract. Jangan dipakai di daftar panjang.
 * Mengembalikan fungsi pelepas.
 */
export function refract(el: HTMLElement, o: { bezel?: number; scale?: number } = {}): () => void {
  if (live.has(el) || typeof document === 'undefined') return () => {};
  const id = `lg-r${++seq}`;
  const filter = document.createElementNS(SVGNS, 'filter');
  filter.id = id;
  // seluruh filter dalam satuan kotak elemen (0–1): peta selalu pas dengan kaca, apa pun
  // ruang koordinat backdrop yang dipakai browser (userSpaceOnUse meleset di Chromium)
  for (const [a, v] of [
    ['x', '0'],
    ['y', '0'],
    ['width', '1'],
    ['height', '1'],
    ['primitiveUnits', 'objectBoundingBox'],
    ['color-interpolation-filters', 'sRGB'],
  ]) {
    filter.setAttribute(a, v);
  }
  const img = document.createElementNS(SVGNS, 'feImage');
  for (const [a, v] of [
    ['x', '0'],
    ['y', '0'],
    ['width', '1'],
    ['height', '1'],
  ]) {
    img.setAttribute(a, v);
  }
  img.setAttribute('preserveAspectRatio', 'none');
  img.setAttribute('result', 'map');
  const map = document.createElementNS(SVGNS, 'feDisplacementMap');
  map.setAttribute('in', 'SourceGraphic');
  map.setAttribute('in2', 'map');
  map.setAttribute('xChannelSelector', 'R');
  map.setAttribute('yChannelSelector', 'G');
  filter.append(img, map);
  ensureDefs().append(filter);
  const rec: RefractRec = { id, filter, img, map, bezel: o.bezel ?? 14, scale: o.scale ?? 26, key: '' };
  live.set(el, rec);
  if (typeof ResizeObserver !== 'undefined') {
    rec.ro = new ResizeObserver(() => queueRefract(el));
    rec.ro.observe(el);
  } else queueRefract(el);
  return () => {
    rec.ro?.disconnect();
    refractQ.delete(el);
    filter.remove();
    live.delete(el);
    el.removeAttribute('data-lg-refract');
    el.style.removeProperty('--lg-refract');
  };
}

/* --------------------------------------------------- tint adaptif (DOM) */

const colorCache = new Map<string, RGBA | null>();
let cctx: CanvasRenderingContext2D | null = null;

/** Warna CSS apa pun (hasil getComputedStyle: rgb(), oklab(), color(), hex) → RGBA 0–255, alfa 0–1. */
export function parseColor(input: string): RGBA | null {
  const s = input.trim();
  if (!s) return null;
  const hex = /^#([\da-f]{3,8})$/i.exec(s)?.[1];
  if (hex && (hex.length === 3 || hex.length === 6 || hex.length === 8)) {
    const h = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
  }
  const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/.exec(s);
  if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : m[5] ? +m[4] / 100 : +m[4]];
  if (colorCache.has(s)) return colorCache.get(s)!;
  let out: RGBA | null = null;
  if (typeof document !== 'undefined') {
    if (!cctx) {
      const c = document.createElement('canvas');
      c.width = c.height = 1;
      cctx = c.getContext('2d', { willReadFrequently: true });
    }
    if (cctx) {
      cctx.clearRect(0, 0, 1, 1);
      cctx.fillStyle = '#010203';
      cctx.fillStyle = s;
      if (cctx.fillStyle !== '#010203') {
        cctx.fillRect(0, 0, 1, 1);
        const d = cctx.getImageData(0, 0, 1, 1).data;
        out = [d[0], d[1], d[2], d[3] / 255];
      }
    }
  }
  colorCache.set(s, out);
  return out;
}

const BUSY: RGB[] = [
  [255, 255, 255],
  [0, 0, 0],
];

/** Kandidat warna satu elemen di bawah kaca (bisa beberapa untuk gradien), atau null bila transparan. */
/** cat elemen per putaran pemeriksaan: elemen yang sama sering ada di bawah banyak kaca */
const paintMemo = new Map<Element, RGBA[] | 'busy' | null>();
function paintOf(n: Element): RGBA[] | 'busy' | null {
  let p = paintMemo.get(n);
  if (p === undefined) paintMemo.set(n, (p = paintOfRaw(n)));
  return p;
}
function paintOfRaw(n: Element): RGBA[] | 'busy' | null {
  if (n instanceof HTMLImageElement || n instanceof HTMLVideoElement) return 'busy';
  if (n instanceof SVGElement) {
    // bentuk geometri & <use> (bentuk M3, ikon besar); teks dan garis tipis larut oleh blur
    if (!(n instanceof SVGGeometryElement || n instanceof SVGUseElement)) return null;
    const cs = getComputedStyle(n);
    const c = parseColor(cs.fill);
    const a = (parseFloat(cs.fillOpacity) || 0) * (parseFloat(cs.opacity) || 0);
    const r = n.getBoundingClientRect();
    if (!c || a * c[3] < 0.25 || r.width < 24 || r.height < 24) return null;
    return [[c[0], c[1], c[2], a * c[3]]];
  }
  const cs = getComputedStyle(n);
  const img = cs.backgroundImage;
  if (img && img !== 'none') {
    if (img.includes('url(')) return 'busy';
    // pola berulang (garis kisi, arsiran) larut oleh blur: abaikan, pakai warna latarnya
    if (/^repeating-/.test(img)) {
      const bg = parseColor(cs.backgroundColor);
      return bg && bg[3] > 0.02 ? [bg] : null;
    }
    const stops = img.match(/(?:rgba?|oklab|oklch|lab|lch|hsla?|color)\([^()]*\)|#[\da-f]{3,8}\b/gi) ?? [];
    const cols = stops.map(parseColor).filter((c): c is RGBA => !!c && c[3] > 0.02);
    if (cols.length) return cols;
  }
  const bg = parseColor(cs.backgroundColor);
  return bg && bg[3] > 0.02 ? [bg] : null;
}

/** Warna latar efektif di titik (x, y) tanpa lapisan kaca, sebagai kandidat terburuk. */
function backdropAt(x: number, y: number): RGB[] {
  const layers: RGBA[][] = [];
  for (const n of document.elementsFromPoint(x, y)) {
    if (n.closest('.glass, [data-lg-layer]')) continue;
    const p = paintOf(n);
    if (p === 'busy') return BUSY;
    if (!p) continue;
    layers.push(p);
    if (p.every((c) => c[3] > 0.99)) break;
  }
  const last = layers[layers.length - 1];
  const bp = paintOf(document.body);
  const body = bp && bp !== 'busy' ? bp[0] : null;
  let base: RGB[] = last?.every((c) => c[3] > 0.99)
    ? layers.pop()!.map((c) => [c[0], c[1], c[2]] as RGB)
    : [body ? [body[0], body[1], body[2]] : [255, 255, 255]];
  for (let i = layers.length - 1; i >= 0; i--) {
    const next: RGB[] = [];
    for (const c of layers[i]) for (const u of base) next.push(mixRGB([c[0], c[1], c[2]], u, c[3]));
    base = next.slice(0, 8);
  }
  return base;
}

const adapted = new Set<HTMLElement>();
let adaptT = 0;
let adaptLast = 0;

const adaptQ = new Set<HTMLElement>();
let adaptRun = false;
/** Periksa semua kaca adaptif, dipecah per elemen di waktu senggang. */
function checkAdapt(): void {
  paintMemo.clear();
  adapted.forEach((el) => adaptQ.add(el));
  if (adaptRun) return;
  adaptRun = true;
  drain(adaptQ, checkOne, () => {
    adaptRun = false;
    paintMemo.clear();
  });
}

function checkOne(el: HTMLElement): void {
  if (!el.isConnected || state.solid || state.hc) {
    el.classList.remove('lg-dense');
    return;
  }
  const r = el.getBoundingClientRect();
  if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
  const cs = getComputedStyle(el);
  const rgb = (v: string): RGB | null => {
    const c = parseColor(v);
    return c ? [c[0], c[1], c[2]] : null;
  };
  const texts = [rgb(cs.color), rgb(cs.getPropertyValue('--onv'))].filter((c): c is RGB => !!c);
  const surf = rgb(cs.getPropertyValue('--surf'));
  const acc = rgb(cs.getPropertyValue('--c')) ?? rgb(cs.getPropertyValue('--home'));
  const alpha = parseFloat(cs.getPropertyValue('--lg-a')) / 100;
  const share = parseFloat(cs.getPropertyValue('--lg-c')) / 100 || 0;
  if (!texts.length || !surf || !acc || !(alpha > 0)) return;
  const unders: RGB[] = [];
  const y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
  // tombol bulat cukup satu titik; kapsul lebar lima titik
  const fx = r.width <= 64 ? [0.5] : r.width <= 220 ? [0.2, 0.5, 0.8] : [0.1, 0.3, 0.5, 0.7, 0.9];
  for (const f of fx) {
    const x = r.left + r.width * f;
    if (x >= 0 && x < innerWidth) unders.push(...backdropAt(x, y));
  }
  if (!unders.length) return;
  const c = worstContrast(texts, unders, mixRGB(acc, surf, share), alpha);
  // histeresis kecil agar tidak berkedip di batas
  const dense = el.classList.contains('lg-dense');
  if (!dense && c < 4.5) el.classList.add('lg-dense');
  else if (dense && c >= 4.8) el.classList.remove('lg-dense');
}

function scheduleAdapt(): void {
  if (adaptT || !adapted.size) return;
  adaptT = window.setTimeout(
    () => {
      adaptT = 0;
      adaptLast = performance.now();
      checkAdapt();
    },
    Math.max(0, 120 - (performance.now() - adaptLast)),
  );
}

/** Tint kaca menjadi pekat otomatis (.lg-dense) bila latar di bawahnya membuat kontras < 4,5. */
export function adapt(el: HTMLElement): () => void {
  adapted.add(el);
  scheduleAdapt();
  return () => {
    adapted.delete(el);
    el.classList.remove('lg-dense');
  };
}
/** Minta cek ulang tint adaptif (mis. setelah isi halaman berganti). */
export const recheckGlass = (): void => scheduleAdapt();

function watchAdapt(): void {
  addEventListener('scroll', scheduleAdapt, { passive: true, capture: true });
  addEventListener('resize', scheduleAdapt, { passive: true });
  const mo = new MutationObserver(scheduleAdapt);
  mo.observe(html(), { attributes: true, attributeFilter: ['data-theme', 'class'] });
  mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  mm('(prefers-color-scheme: dark)')?.addEventListener?.('change', scheduleAdapt);
}

/** Jumlah elemen ber-backdrop-filter yang terlihat (anggaran ±6). */
export function glassOnScreen(): number {
  return [...document.querySelectorAll<HTMLElement>('.glass')].filter((g) => {
    const r = g.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(g).backdropFilter !== 'none';
  }).length;
}

let inited = false;
/** Pasang sekali saat start: preferensi, pegas, tekan, kilap, pemantau FPS, tint adaptif. */
export function initGlass(): void {
  if (inited || typeof document === 'undefined') return;
  inited = true;
  setSprings();
  for (const q of Object.values(MQ)) mm(q)?.addEventListener?.('change', apply);
  apply();
  wirePress();
  wireShine();
  watchFps();
  watchAdapt();
}
