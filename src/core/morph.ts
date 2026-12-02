/**
 * Morph kaca cair: tombol "meleleh" menjadi panel menu/sheet dan kembali lagi
 * (docs/referensi/liquid-glass/lg-01..03, revisi UI #3 §7). FLIP manual dengan Web
 * Animations API: satu elemen kaca dianimasikan dari kotak tombol ke kotak panel
 * (translate, width, height, border-radius lingkaran → 28 px) memakai pegas SPRING.menu
 * (overshoot ±3 %). Buka: tombol terangkat ±10 % lalu melebur ke panel; item masuk satu
 * per satu (jeda 20 ms) dari blur(10px) + transparan + scale(.92). Tutup: isi memburam
 * dulu (80 ms), panel menjadi gumpalan lonjong yang diserap tombol, tombol memantul
 * 1,06 → 1. Selama animasi panel memotong isinya (overflow: clip). Reduced motion
 * (glassState().still) cukup fade cepat.
 *
 * Panel boleh berjangkar apa pun (top/left, bottom, inset sheet): posisi awal diukur
 * dengan memberi panel ukuran tombol sesaat, sehingga translate selalu tepat.
 */
import { glassState, spring } from './glass';
import { SPRING } from './motion';

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

const FADE_MS = 140;

/** panel yang sedang "memakai" tombol asal; tombol muncul lagi hanya bila panel ini selesai */
const owner = new WeakMap<HTMLElement, HTMLElement>();
const hidden = new WeakMap<HTMLElement, Animation>();
/** panel yang sedang ditutup: sisa animasi buka tidak boleh membereskan gayanya */
const closing = new WeakSet<HTMLElement>();

const canAnimate = (el: Element) => typeof el.animate === 'function';

function visible(b: DOMRect): boolean {
  return b.width > 0 && b.height > 0 && b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth;
}

/** radius sudut tombol asal (999px → setengah sisi terpendek) */
function radiusOf(el: HTMLElement, b: Box): string {
  const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
  return `${Math.min(r, b.width / 2, b.height / 2)}px`;
}

/** keyframe yang menempatkan panel tepat di kotak `b`, apa pun jangkarnya */
function frameAt(panel: HTMLElement, b: Box): Keyframe {
  const s = panel.style;
  const w = s.width;
  const h = s.height;
  s.width = `${b.width}px`;
  s.height = `${b.height}px`;
  const r = panel.getBoundingClientRect();
  s.width = w;
  s.height = h;
  return {
    transform: `translate(${b.left - r.left}px, ${b.top - r.top}px)`,
    width: `${b.width}px`,
    height: `${b.height}px`,
  };
}

/** tombol asal terangkat ±10 % lalu menghilang ke dalam panel */
function hideSrc(src: HTMLElement): void {
  if (hidden.has(src) || !canAnimate(src)) return;
  const k = glassState().still
    ? [{ opacity: 1 }, { opacity: 0 }]
    : [
        { opacity: 1, scale: 1 },
        { opacity: 1, scale: 1.1, offset: 0.45 },
        { opacity: 0, scale: 1.1 },
      ];
  hidden.set(src, src.animate(k, { duration: glassState().still ? 110 : 170, easing: 'ease-out', fill: 'forwards' }));
}

/** tombol muncul lagi setelah menyerap gumpalan: memantul 1,06 → 1 */
function showSrc(src: HTMLElement): void {
  const a = hidden.get(src);
  if (!a) return;
  hidden.delete(src);
  a.cancel();
  if (glassState().still) return;
  src.animate(
    [
      { opacity: 0, scale: 0.94 },
      { opacity: 1, scale: 1.06, offset: 0.4 },
      { opacity: 1, scale: 1 },
    ],
    { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' },
  );
}

const menuSpring = () => spring(SPRING.menu.stiffness, SPRING.menu.damping, SPRING.menu.mass);

/** Isi panel dipatok ke ukuran akhirnya supaya tidak mengalir ulang saat kotak panel berubah. */
function pin(inner: HTMLElement): () => void {
  inner.style.width = `${inner.offsetWidth}px`;
  inner.style.height = `${inner.offsetHeight}px`;
  return () => {
    inner.style.width = '';
    inner.style.height = '';
  };
}

const settle = (a: Animation) =>
  a.finished.then(
    () => undefined,
    () => undefined,
  );

/**
 * Buka: `panel` sudah ditempatkan di posisi akhirnya (di DOM, terlihat). `inner` adalah
 * pembungkus isi panel. Selesai saat animasi selesai (atau langsung bila tanpa animasi).
 */
export function morphIn(
  panel: HTMLElement,
  src: HTMLElement,
  inner: HTMLElement,
  items: HTMLElement[] = [],
): Promise<void> {
  owner.set(src, panel);
  if (!canAnimate(panel)) return Promise.resolve();
  const b = src.getBoundingClientRect();
  if (glassState().still || !visible(b)) {
    hideSrc(src);
    return settle(panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: 'ease-out' }));
  }
  // ukur kotak akhir sebelum .lg-morph melepas min-width/max-height
  const unpin = pin(inner);
  const p = panel.getBoundingClientRect();
  panel.classList.add('lg-morph');
  const sp = menuSpring();
  const endR = getComputedStyle(panel).borderRadius;
  const ir = inner.getBoundingClientRect();
  inner.style.transformOrigin = `${b.left + b.width / 2 - ir.left}px ${b.top + b.height / 2 - ir.top}px`;
  hideSrc(src);
  const a = panel.animate(
    [
      { ...frameAt(panel, b), borderRadius: radiusOf(src, b) },
      { ...frameAt(panel, p), borderRadius: endR },
    ],
    { duration: sp.duration, easing: sp.easing },
  );
  if (items.length) {
    // item masuk bertahap dari blur(10px) + transparan + scale(.92); hanya yang terlihat
    items.slice(0, 14).forEach((it, i) =>
      it.animate(
        [
          { filter: 'blur(10px)', opacity: 0, transform: 'scale(.92)' },
          { filter: 'blur(0px)', opacity: 1, transform: 'none' },
        ],
        { duration: 320, delay: 50 + i * 20, easing: 'cubic-bezier(.2, 0, 0, 1)', fill: 'backwards' },
      ),
    );
  } else {
    inner.animate(
      [
        { filter: 'blur(10px)', opacity: 0, transform: 'scale(.92)' },
        { filter: 'blur(10px)', opacity: 0, transform: 'scale(.92)', offset: 0.12 },
        { filter: 'blur(0px)', opacity: 1, transform: 'none' },
      ],
      { duration: Math.round(sp.duration * 0.75), easing: 'cubic-bezier(.2, 0, 0, 1)' },
    );
  }
  return settle(a).then(() => {
    if (!panel.isConnected || closing.has(panel)) return;
    panel.classList.remove('lg-morph');
    unpin();
    inner.style.transformOrigin = '';
  });
}

/**
 * Tutup: isi memburam dulu, lalu panel menyusut menjadi gumpalan seukuran tombol dan
 * tombol muncul lagi. Panel tidak dihapus; pemanggil menghapusnya setelah Promise selesai.
 */
export function morphOut(panel: HTMLElement, src: HTMLElement, inner: HTMLElement): Promise<void> {
  const done = () => {
    if (owner.get(src) === panel) {
      owner.delete(src);
      showSrc(src);
    }
  };
  if (!canAnimate(panel)) {
    done();
    return Promise.resolve();
  }
  closing.add(panel);
  panel.style.pointerEvents = 'none';
  const b = src.isConnected ? src.getBoundingClientRect() : null;
  // lanjut dari keadaan saat ini bila animasi buka belum selesai
  const now = panel.getBoundingClientRect();
  const r = getComputedStyle(panel).borderRadius;
  panel.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  if (glassState().still || !b || !visible(b)) {
    const a = panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, fill: 'forwards' });
    return settle(a).then(done);
  }
  panel.classList.add('lg-morph');
  pin(inner);
  const sp = spring(SPRING.absorb.stiffness, SPRING.absorb.damping, SPRING.absorb.mass);
  // 1) isi memburam dulu (80 ms)
  inner.animate(
    [
      { filter: 'blur(0px)', opacity: 1, transform: 'none' },
      { filter: 'blur(8px)', opacity: 0, transform: 'scale(.96)' },
    ],
    { duration: 80, easing: 'cubic-bezier(.3, 0, 1, 1)', fill: 'forwards' },
  );
  // 2) panel menyusut menjadi gumpalan lonjong (radius 50 %) yang diserap tombol
  const k = 0.55;
  const mw = b.width + (now.width - b.width) * 0.38;
  const mh = b.height + (now.height - b.height) * 0.26;
  const cx = now.left + now.width / 2 + (b.left + b.width / 2 - now.left - now.width / 2) * k;
  const cy = now.top + now.height / 2 + (b.top + b.height / 2 - now.top - now.height / 2) * k;
  const blob = { left: cx - mw / 2, top: cy - mh / 2, width: mw, height: mh };
  const a = panel.animate(
    [
      { ...frameAt(panel, now), borderRadius: r },
      { ...frameAt(panel, blob), borderRadius: '50%', offset: k },
      { ...frameAt(panel, b), borderRadius: radiusOf(src, b) },
    ],
    { duration: sp.duration, easing: sp.easing, delay: 70, fill: 'forwards' },
  );
  return settle(a).then(() => {
    done();
    // gumpalan melebur ke tombol yang muncul lagi
    if (panel.isConnected)
      return settle(panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }));
  });
}

/** Tutup seketika (mis. saat pindah halaman): tanpa animasi, tombol langsung kembali. */
export function morphDrop(panel: HTMLElement, src: HTMLElement): void {
  panel.getAnimations?.().forEach((a) => a.cancel());
  if (owner.get(src) === panel) {
    owner.delete(src);
    const a = hidden.get(src);
    hidden.delete(src);
    a?.cancel();
  }
}

/** Fade sederhana untuk scrim sheet. */
export function fade(el: HTMLElement, show: boolean): Promise<void> {
  if (!canAnimate(el)) return Promise.resolve();
  const k = [{ opacity: 0 }, { opacity: 1 }];
  return settle(
    el.animate(show ? k : k.reverse(), { duration: show ? 200 : 180, easing: 'ease-out', fill: 'forwards' }),
  );
}
