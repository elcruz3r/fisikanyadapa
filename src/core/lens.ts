/**
 * Lensa kaca yang meluncur ke item aktif (segmented Materi | Latihan, pulau link bagian,
 * bottom bar HP, nav rail). Satu modul, satu geometri (revisi #5 §A2):
 *
 * - measure(): HANYA item yang terlihat di track ini, diambil dari DOM
 *   (`[data-lens-item]`), kotaknya relatif terhadap track. Lensa adalah anak track
 *   (absolute, left/top 0), jadi lensa dan item satu sistem koordinat.
 * - Item aktif dicari berdasarkan id (`activeId()` ↔ `data-lens-item`), tidak pernah
 *   indeks. Rute tanpa item di bar ini (Glosarium, Tabel, Progres di bottom bar) → lensa
 *   disembunyikan (fade), tidak menebak posisi.
 * - Lensa diam = kotak item dengan inset; clamp dihitung pada kotak VISUAL setelah scale
 *   (angkat/regang) dengan `transform: translate(x, y) scale(a, b)` dan origin di tengah.
 *   Dulu skala memakai properti CSS `scale` terpisah, yang ikut menskalakan offset
 *   translate (x·(skala − 1)): lensa terangkat di item kanan meleset satu slot ke luar
 *   kapsul (gambar 01/02).
 * - render() menulis transform lensa, salinan isi, dan mask item asli dalam frame yang sama.
 *
 * Isi lensa terangkat (revisi #5 §A3): salinan item (inert, aria-hidden, gaya teks identik)
 * diposisikan ulang dari ukuran SAAT INI setiap render (bar bisa sedang melebar 48 → 64 px),
 * diperbesar m murni di sekitar pusat lensa (regang lensa dibatalkan, cloneTransform());
 * item asli yang tertutup lensa disembunyikan dengan mask "lubang". Jadi di dalam lensa
 * hanya salinan, di luar hanya asli: tidak ada isi dobel (gambar 03).
 *
 * Perilaku: ditekan/ditahan → terangkat (LIFT), diseret 1:1 + memanjang sesuai kecepatan +
 * karet di ujung (≤ 12 px), dilepas → pegas Motion membawa kecepatan jari ke item terdekat
 * dari proyeksi lemparan. Gestur: gesture.ts. Reduced-motion: geser polos tanpa angkat.
 */
import { gCancel, gMove, gStart, gTick, gUp, HOLD, type Gesture, type GestureCfg } from './gesture';
import { glassState, refract, spring, SPRINGS } from './glass';
import {
  activeRect,
  clamp,
  clampLens,
  cloneTransform,
  lensRect,
  nearestIndex,
  relRect,
  visualBox,
  type LensBox,
  type Rect,
} from './lensmath';
import { LIFT, MAGNIFY, motionNow, project, SPRING, stretch, velocityTracker, warmMotion } from './motion';

/** atribut penanda item lensa; nilainya = id item */
export const LENS_ITEM = 'data-lens-item';
const ITEM_SEL = `[${LENS_ITEM}]`;
/** batas karet saat diseret melewati ujung (px) */
const RUBBER = 12;

export interface LensOpts {
  /** id item aktif (nilai `data-lens-item`); null = tidak ada → lensa disembunyikan */
  activeId: () => string | null;
  /** bagian item yang ditutup lensa (default: item itu sendiri) */
  part?: (item: HTMLElement) => HTMLElement;
  /** boleh diseret sekarang? (mis. hanya di HP) */
  drag?: () => boolean;
  /** dipanggil saat seretan dilepas di atas sebuah item */
  pick?: (item: HTMLElement) => void;
  /** panah kiri/kanan (dan atas/bawah) memindah fokus antar-item */
  arrows?: boolean;
  /** atribut penanda aktif yang diamati */
  attrs?: string[];
  /** hover (mouse): lensa condong 3 px ke item yang ditunjuk */
  lean?: boolean;
  /** jarak lensa diam dari tepi item & kapsul (px, default 3) */
  inset?: number | (() => number);
}

export interface Lens {
  sync(anim?: boolean): void;
  destroy(): void;
}

interface Stoppable {
  stop(): void;
}

interface Measured {
  /** lebar & tinggi isi track */
  W: number;
  H: number;
  px: number;
  py: number;
  items: { id: string; it: HTMLElement; rect: Rect }[];
}

const same = (a: LensBox | null, b: LensBox | null) =>
  !!a &&
  !!b &&
  Math.abs(a.x - b.x) < 0.5 &&
  Math.abs(a.y - b.y) < 0.5 &&
  Math.abs(a.w - b.w) < 0.5 &&
  Math.abs(a.h - b.h) < 0.5;

const finePointer = () => typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;

export function lens(box: HTMLElement, o: LensOpts): Lens {
  const el = document.createElement('span');
  el.className = 'lg-lens';
  el.setAttribute('aria-hidden', 'true');
  box.prepend(el);
  box.classList.add('has-lens');
  // geser horizontal milik lensa; gulir vertikal tetap milik halaman
  if (o.drag) box.classList.add('lg-draggable');
  const unrefract = o.drag ? refract(el, { bezel: 10, scale: 18 }) : () => {};
  const ac = new AbortController();
  const on = { signal: ac.signal };
  const sp = spring(...SPRINGS.lens);
  const still = () => glassState().still;
  const ins = () => (typeof o.inset === 'function' ? o.inset() : (o.inset ?? 3));

  /* ---- ukur: hanya item terlihat di track ini, relatif track ---- */
  const all = () => [...box.querySelectorAll<HTMLElement>(ITEM_SEL)].filter((it) => !el.contains(it));
  const measure = (): Measured => {
    const cs = getComputedStyle(box);
    const items = all()
      .map((it) => ({ id: it.getAttribute(LENS_ITEM) ?? '', it, rect: relRect(box, o.part?.(it) ?? it) }))
      .filter((x) => x.id && x.rect.width > 0 && x.rect.height > 0);
    return {
      W: box.clientWidth,
      H: box.clientHeight,
      px: parseFloat(cs.paddingLeft) || 0,
      py: parseFloat(cs.paddingTop) || 0,
      items,
    };
  };
  /** kotak lensa diam untuk sebuah kotak item */
  const restBox = (m: Measured, r: Rect | null): LensBox | null =>
    r ? lensRect([r], 0, m.W, m.px, m.H, m.py, ins()) : null;

  /* ---- keadaan & render ---- */
  let cur: LensBox | null = null;
  let anim: Animation | null = null;
  let lift = 1;
  let sx = 1;
  let mag: HTMLElement | null = null;
  let magItems: { it: HTMLElement; c: HTMLElement }[] = [];
  let holes: HTMLElement[] = [];
  let flights: Stoppable[] = [];
  let flyTo: LensBox | null = null;
  const scaleX = () => lift * sx;
  const scaleY = () => lift / Math.sqrt(sx);
  const stopFlight = () => {
    flights.forEach((f) => f.stop());
    flights = [];
    flyTo = null;
  };
  const frame = (t: LensBox, a = 1, b = 1) => ({
    transform:
      `translate(${t.x}px, ${t.y}px)` + (Math.abs(a - 1) > 1e-3 || Math.abs(b - 1) > 1e-3 ? ` scale(${a}, ${b})` : ''),
    width: `${t.w}px`,
    height: `${t.h}px`,
  });
  const clearHoles = () => {
    for (const it of holes) {
      it.classList.remove('lg-hole');
      it.style.removeProperty('--hole-l');
      it.style.removeProperty('--hole-r');
    }
    holes = [];
  };
  /** satu-satunya penulis tampilan lensa: transform lensa, salinan isi, mask asli */
  const render = () => {
    if (!cur) return;
    const a = scaleX();
    const b = scaleY();
    Object.assign(el.style, frame(cur, a, b));
    if (!mag) return;
    // salinan diposisikan dari ukuran SAAT INI (bar bisa sedang berubah ukuran)
    const next: HTMLElement[] = [];
    const [vl, vr] = visualBox(cur.x, cur.w, a);
    for (const { it, c } of magItems) {
      const r = relRect(box, it);
      Object.assign(c.style, {
        left: `${r.left}px`,
        top: `${r.top}px`,
        width: `${r.width}px`,
        height: `${r.height}px`,
      });
      c.hidden = r.width <= 0;
      // asli yang tertutup lensa disembunyikan (mask lubang selebar kotak visual lensa)
      if (r.width > 0 && vr > r.left && vl < r.left + r.width) {
        next.push(it);
        it.classList.add('lg-hole');
        // item yang tertutup penuh: dilubangi utuh, termasuk label yang meluber keluar slotnya
        // (di HP sempit "Elastisitas" lebih lebar dari slot) supaya ekor label asli tidak
        // tampak di samping salinan
        const full = Math.min(vr, r.left + r.width) - Math.max(vl, r.left) >= 0.9 * r.width;
        it.style.setProperty('--hole-l', full ? '-100vw' : `${(vl - r.left).toFixed(2)}px`);
        it.style.setProperty('--hole-r', full ? '100vw' : `${(vr - r.left).toFixed(2)}px`);
      }
    }
    for (const it of holes) {
      if (!next.includes(it)) {
        it.classList.remove('lg-hole');
        it.style.removeProperty('--hole-l');
        it.style.removeProperty('--hole-r');
      }
    }
    holes = next;
    const m = 1 + ((MAGNIFY - 1) * (lift - 1)) / (LIFT - 1);
    const t = cloneTransform(cur.x, cur.y, cur.w, cur.h, a, b, m);
    mag.style.width = `${box.clientWidth}px`;
    mag.style.height = `${box.clientHeight}px`;
    mag.style.transform = `translate(${t.tx}px, ${t.ty}px) scale(${t.kx}, ${t.ky}) translate(${-t.cx}px, ${-t.cy}px)`;
  };
  const buildMag = () => {
    dropMag();
    mag = document.createElement('span');
    mag.className = 'lg-mag';
    mag.setAttribute('aria-hidden', 'true');
    mag.inert = true;
    for (const it of all()) {
      const c = it.cloneNode(true) as HTMLElement;
      // salinan murni tampilan: tanpa id/role/tabindex/data-*/href tautan supaya tidak ikut
      // ditemukan selektor aplikasi (aria-current/aria-selected dibiarkan untuk gaya aktif;
      // <use href> ikon sprite tetap ada)
      for (const n of [c, ...c.querySelectorAll('*')]) {
        for (const at of [...n.attributes]) {
          if (/^(id|role|tabindex|data-)/.test(at.name) || (at.name === 'href' && n instanceof HTMLAnchorElement)) {
            n.removeAttribute(at.name);
          }
        }
      }
      c.classList.remove('lg-over', 'lg-press', 'lg-hole');
      c.style.removeProperty('--hole-l');
      c.style.removeProperty('--hole-r');
      Object.assign(c.style, { position: 'absolute', margin: '0', flex: 'none', maxWidth: 'none' });
      mag.append(c);
      magItems.push({ it, c });
    }
    el.append(mag);
  };
  const dropMag = () => {
    mag?.remove();
    mag = null;
    magItems = [];
    clearHoles();
  };

  /** animasi nilai dengan pegas Motion (bila sudah termuat); false = pakai jalur CSS/WAAPI */
  const tween = (
    from: number,
    to: number,
    s: (typeof SPRING)[keyof typeof SPRING],
    velocity: number,
    upd: (v: number) => void,
    done?: () => void,
  ): boolean => {
    const mo = motionNow();
    if (!mo) return false;
    flights.push(
      mo.animate(from, to, {
        type: 'spring',
        stiffness: s.stiffness,
        damping: s.damping,
        mass: s.mass,
        velocity,
        onUpdate: (v: number) => {
          upd(v);
          render();
        },
        onComplete: done,
      }),
    );
    return true;
  };
  const liftUp = () => {
    if (!o.drag || still() || el.classList.contains('lg-drag')) return;
    stopFlight();
    anim?.cancel();
    anim = null;
    buildMag();
    el.classList.add('lg-drag');
    if (motionNow()) {
      el.classList.add('lg-js');
      tween(lift, LIFT, SPRING.lift, 0, (v) => (lift = v));
    } else {
      lift = LIFT;
      render();
    }
  };
  const rest = () => {
    lift = 1;
    sx = 1;
    dropMag();
    render();
    el.classList.remove('lg-js');
  };
  /** turun & kembali bulat di tempat (ketukan tanpa seretan, atau seretan dibatalkan) */
  const liftDown = () => {
    if (!el.classList.contains('lg-drag')) return;
    el.classList.remove('lg-drag');
    el.style.removeProperty('--lg-rx');
    const end = () => {
      if (!el.classList.contains('lg-drag')) rest();
    };
    if (tween(lift, 1, SPRING.lift, 0, (v) => (lift = v), end)) tween(sx, 1, SPRING.lift, 0, (v) => (sx = v));
    else end();
  };

  const place = (t: LensBox | null, animate: boolean) => {
    if (!t) {
      // rute tanpa item di bar ini: lensa memudar, tidak menebak posisi
      stopFlight();
      anim?.cancel();
      anim = null;
      if (el.classList.contains('lg-drag')) el.classList.remove('lg-drag', 'lg-js');
      lift = 1;
      sx = 1;
      dropMag();
      el.style.opacity = '0';
      cur = null;
      return;
    }
    if (flyTo ? same(flyTo, t) : same(cur, t) && el.style.opacity === '1') return;
    const from = cur;
    stopFlight();
    anim?.cancel();
    anim = null;
    cur = t;
    // pendaratan pegas diputus (mis. rute berganti): kembali bulat, tanpa salinan
    if (!el.classList.contains('lg-drag')) {
      lift = 1;
      sx = 1;
      dropMag();
      el.classList.remove('lg-js');
    }
    render();
    el.style.opacity = '1';
    if (animate && from && !still() && !el.classList.contains('lg-drag')) {
      // memanjang searah gerak di tengah jalan, sedikit memipih di sumbu lain; kotak tengah
      // juga dijepit di dalam kapsul
      const m = measure();
      const k = 0.45;
      const fx = from.x + from.w / 2;
      const fy = from.y + from.h / 2;
      const dx = t.x + t.w / 2 - fx;
      const dy = t.y + t.h / 2 - fy;
      const horiz = Math.abs(dx) >= Math.abs(dy);
      const w = ((from.w + t.w) / 2 + (horiz ? Math.abs(dx) * 0.35 : 0)) * (horiz ? 1 : 0.88);
      const h = ((from.h + t.h) / 2 + (horiz ? 0 : Math.abs(dy) * 0.35)) * (horiz ? 0.86 : 1);
      const mid =
        lensRect(
          [{ left: fx + dx * k - w / 2, top: fy + dy * k - h / 2, width: w, height: h }],
          0,
          m.W,
          Math.max(m.px, ins()),
        ) ?? t;
      anim = el.animate([frame(from), { ...frame(mid), offset: k }, frame(t)], {
        duration: sp.duration,
        easing: sp.easing,
      });
    }
  };

  /** item yang baru dipilih lewat seretan: abaikan id aktif lama sampai aplikasi menyusul */
  let pending: { id: string; until: number } | null = null;
  let dragging = false;
  const sync = (animate = true) => {
    if (dragging) return;
    const id = o.activeId();
    if (pending) {
      if (id !== pending.id && performance.now() < pending.until) return;
      pending = null;
    }
    const m = measure();
    place(restBox(m, activeRect(m.items, id)), animate);
  };

  /* ---- gestur tekan-tahan-geser (gesture.ts) ---- */
  let g: Gesture | null = null;
  let gid = -1;
  let gcfg: GestureCfg = {};
  let holdT: ReturnType<typeof setTimeout> | undefined;
  /** titik lensa yang dipegang jari (px dari tepi kiri lensa) */
  let off = 0;
  /** posisi jari terakhir (relatif track) */
  let fingerX = 0;
  /** saat `catching` lensa meluncur menyusul ke bawah jari */
  let catching = false;
  let suppress = false;
  let suppressT: ReturnType<typeof setTimeout> | undefined;
  let raf = 0;
  let lastMove = 0;
  const vt = velocityTracker();
  const pointerX = (clientX: number) =>
    relRect(box, { getBoundingClientRect: () => ({ left: clientX, top: 0, width: 0, height: 0 }) }).left;

  /**
   * Lensa mengikuti jari (titik yang dipegang tetap di bawah jari). Diukur ulang setiap
   * panggilan (dan tiap frame dari loop), jadi ikut bila bar sedang melebar/menyusut.
   */
  const follow = () => {
    const m = measure();
    const best =
      m.items[
        nearestIndex(
          m.items.map((x) => x.rect),
          fingerX,
        )
      ];
    if (!best || !cur) return;
    const t = restBox(m, best.rect);
    if (!t) return;
    const ex = Math.max(m.px, ins());
    const want = clampLens(fingerX - Math.min(off, t.w), t.w, scaleX(), ex, m.W - ex, RUBBER);
    let x = want;
    if (catching) {
      x = cur.x + (want - cur.x) * 0.35;
      if (Math.abs(want - x) < 0.5) catching = false;
      x = catching ? x : want;
    }
    cur = { ...t, x };
    render();
    m.items.forEach((v) => v.it.classList.toggle('lg-over', v.it === best.it));
  };

  /** selama diseret: ikuti jari & ukuran bar, regang mengikuti kecepatan */
  const loop = () => {
    raf = 0;
    if (!dragging) return;
    const v = performance.now() - lastMove > 60 ? 0 : vt.get();
    sx += ((still() ? 1 : stretch(v).sx) - sx) * 0.3;
    // rim specular condong ke arah gerak
    el.style.setProperty('--lg-rx', `${50 + clamp(v * 30, -30, 30)}%`);
    follow();
    raf = requestAnimationFrame(loop);
  };

  const clearHold = () => {
    clearTimeout(holdT);
    holdT = undefined;
  };
  /** gestur aktif: angkat, getar halus (bila lewat tahan), lensa meluncur ke bawah jari */
  const begin = (held: boolean) => {
    clearHold();
    dragging = true;
    try {
      box.setPointerCapture(gid);
    } catch {
      /* pointer sudah dilepas */
    }
    anim?.cancel();
    anim = null;
    if (held) navigator.vibrate?.(8);
    if (!cur) {
      // belum ada item aktif (mis. pulau link bagian di puncak halaman): lensa muncul di
      // bawah jari, bukan menolak seretan
      const m = measure();
      const near =
        m.items[
          nearestIndex(
            m.items.map((x) => x.rect),
            fingerX,
          )
        ];
      const t = near && restBox(m, near.rect);
      if (!t) return;
      cur = t;
      el.style.opacity = '1';
    }
    const [vl, vr] = visualBox(cur.x, cur.w, scaleX());
    const inside = fingerX >= vl && fingerX <= vr;
    off = inside ? fingerX - cur.x : cur.w / 2;
    catching = !inside && !still();
    liftUp();
    follow();
    if (!raf) raf = requestAnimationFrame(loop);
  };
  /** gestur selesai tanpa seretan (ketuk / batal sebelum aktif / gulir) */
  const drop = () => {
    clearHold();
    g = null;
    liftDown();
  };
  const step = (n: Gesture) => {
    const was = g?.phase;
    g = n;
    if (was === 'pressed' && n.phase === 'dragging') begin(n.held);
    else if (n.phase === 'scrolling' || n.phase === 'cancelled') drop();
  };

  box.addEventListener(
    'pointerdown',
    (e) => {
      if (!o.drag?.() || e.button > 0 || g) return;
      warmMotion();
      gid = e.pointerId;
      gcfg = { mouse: e.pointerType === 'mouse', scrollX: box.scrollWidth > box.clientWidth + 1 };
      g = gStart(e.clientX, e.clientY, performance.now());
      fingerX = pointerX(e.clientX);
      vt.reset();
      vt.add(fingerX, e.timeStamp);
      // menekan lensa langsung mengangkatnya; di tempat lain lensa terangkat setelah ditahan
      if (cur && fingerX >= cur.x && fingerX <= cur.x + cur.w) liftUp();
      if (!gcfg.mouse) {
        holdT = setTimeout(() => {
          if (g) step(gTick(g, performance.now(), gcfg));
        }, HOLD);
      }
    },
    on,
  );
  box.addEventListener(
    'pointermove',
    (e) => {
      if (!g || e.pointerId !== gid) return;
      fingerX = pointerX(e.clientX);
      if (g.phase === 'pressed') step(gMove(g, e.clientX, e.clientY, performance.now(), gcfg));
      if (g?.phase !== 'dragging') return;
      vt.add(fingerX, e.timeStamp);
      lastMove = performance.now();
      follow();
    },
    on,
  );
  // setelah lensa aktif: halaman & baris tidak ikut tergulir (pan-y/pan-x milik browser)
  box.addEventListener(
    'touchmove',
    (e) => {
      if (dragging && e.cancelable) e.preventDefault();
    },
    { passive: false, signal: ac.signal },
  );
  // tekan lama: tanpa menu konteks / callout di dalam bar
  box.addEventListener(
    'contextmenu',
    (e) => {
      if (o.drag?.()) e.preventDefault();
    },
    on,
  );

  /** lepas: pegas membawa kecepatan jari ke t, regang & angkat kembali dengan goyang jeli */
  const fly = (t: LensBox | null, v: number) => {
    el.classList.remove('lg-drag');
    el.style.removeProperty('--lg-rx');
    if (!t || !cur) {
      rest();
      return sync(true);
    }
    stopFlight();
    anim?.cancel();
    anim = null;
    if (motionNow() && !still()) {
      el.classList.add('lg-js');
      const from = { ...cur };
      const settle = () => {
        if (dragging) return;
        flyTo = null;
        cur = t;
        rest();
      };
      tween(from.x, t.x, SPRING.lens, v * 1000, (x) => cur && (cur.x = x), settle);
      tween(from.w, t.w, SPRING.lens, 0, (w) => cur && (cur.w = w));
      tween(from.y, t.y, SPRING.lens, 0, (y) => cur && (cur.y = y));
      tween(from.h, t.h, SPRING.lens, 0, (h) => cur && (cur.h = h));
      tween(lift, 1, SPRING.lift, 0, (l) => (lift = l));
      tween(sx, 1, SPRING.lift, 0, (k) => (sx = k));
      flyTo = t;
    } else {
      rest();
      place(t, true);
    }
  };
  const end = (e: PointerEvent) => {
    if (!g || e.pointerId !== gid) return;
    // pelepasan capture implisit sentuhan (anak → box) bukan akhir gestur
    if (e.type === 'lostpointercapture' && e.target !== box) return;
    const n = e.type === 'pointerup' ? gUp(g) : gCancel(g);
    if (!dragging) {
      drop(); // ketukan (klik bawaan yang memilih) atau batal sebelum aktif
      return;
    }
    g = null;
    clearHold();
    dragging = false;
    catching = false;
    cancelAnimationFrame(raf);
    raf = 0;
    all().forEach((it) => it.classList.remove('lg-over'));
    // klik bawaan sesudah seretan diabaikan (tidak ada navigasi ganda); pilihan lewat pick()
    suppress = true;
    clearTimeout(suppressT);
    suppressT = setTimeout(() => (suppress = false), 500);
    const v = performance.now() - lastMove > 80 ? 0 : vt.get();
    if (!cur) return fly(null, 0);
    // lemparan: mendarat di item terdekat dari titik proyeksi; dibatalkan → kembali ke aktif
    const m = measure();
    const land = clamp(project(cur.x + cur.w / 2, v), m.px, m.W - m.px);
    const target =
      n.phase === 'drop'
        ? m.items[
            nearestIndex(
              m.items.map((x) => x.rect),
              land,
            )
          ]
        : undefined;
    const destRect = target ? target.rect : activeRect(m.items, o.activeId());
    if (target) {
      pending = { id: target.id, until: performance.now() + 900 };
      o.pick?.(target.it);
    }
    fly(restBox(m, destRect), n.phase === 'drop' ? v : 0);
  };
  // tautan & gambar punya seret bawaan (drag-and-drop) yang membatalkan pointer
  box.addEventListener(
    'dragstart',
    (e) => {
      if (o.drag?.()) e.preventDefault();
    },
    on,
  );
  box.addEventListener('pointerup', end, on);
  box.addEventListener('pointercancel', end, on);
  box.addEventListener('lostpointercapture', end, on);
  box.addEventListener(
    'click',
    (e) => {
      if (e.isTrusted && suppress) {
        e.preventDefault();
        e.stopPropagation();
      }
      suppress = false;
    },
    { capture: true, signal: ac.signal },
  );

  /* ---- hover (mouse): lensa condong ke item yang ditunjuk ---- */
  if (o.lean) {
    box.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse' || dragging || !cur || !finePointer() || still()) return;
        const it = (e.target as Element).closest<HTMLElement>(ITEM_SEL);
        let lean = 0;
        if (it && box.contains(it) && !el.contains(it)) {
          const r = relRect(box, it);
          const mid = r.left + r.width / 2;
          if (mid < cur.x || mid > cur.x + cur.w) lean = Math.sign(mid - (cur.x + cur.w / 2)) * 3;
        }
        el.style.translate = lean ? `${lean}px 0` : '';
      },
      on,
    );
    box.addEventListener('pointerleave', () => (el.style.translate = ''), on);
  }

  /* ---- keyboard: lensa mempratinjau item yang difokus ---- */
  box.addEventListener(
    'focusin',
    (e) => {
      const it = (e.target as Element).closest<HTMLElement>(ITEM_SEL);
      if (!it || !it.matches(':focus-visible')) return;
      const m = measure();
      place(restBox(m, activeRect(m.items, it.getAttribute(LENS_ITEM))), true);
    },
    on,
  );
  box.addEventListener(
    'focusout',
    () =>
      setTimeout(() => {
        if (!box.contains(document.activeElement)) sync(true);
      }),
    on,
  );
  if (o.arrows) {
    box.addEventListener(
      'keydown',
      (e) => {
        const stepK = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!stepK) return;
        const list = measure().items.map((x) => x.it);
        const i = list.indexOf((e.target as Element).closest<HTMLElement>(ITEM_SEL)!);
        if (i < 0) return;
        e.preventDefault();
        list[(i + stepK + list.length) % list.length].focus();
      },
      on,
    );
  }

  /* ---- ikuti perubahan aktif & ukuran ---- */
  // bar yang sedang berubah ukuran (diam ↔ interaksi, besar ↔ ringkas): ResizeObserver
  // terpanggil tiap frame, jadi lensa terikat ke progres animasi yang sama (tidak ada
  // ukuran tengah transisi yang disimpan)
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => sync(false)) : null;
  const observe = () => {
    if (!ro) return;
    ro.disconnect();
    ro.observe(box);
    all().forEach((it) => ro.observe(o.part?.(it) ?? it));
  };
  // tekan lama pada tautan/gambar tidak memulai seret bawaan
  const noNativeDrag = () => {
    if (o.drag) box.querySelectorAll('a, img, svg').forEach((n) => n.setAttribute('draggable', 'false'));
  };
  const mo = new MutationObserver((recs) => {
    // perubahan di dalam lensa sendiri (salinan) dan mask lubang tidak dihitung
    const outside = recs.filter((r) => !el.contains(r.target) && r.target !== el);
    if (!outside.length) return;
    if (outside.some((r) => r.type === 'childList')) {
      observe();
      noNativeDrag();
    }
    sync(true);
  });
  mo.observe(box, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: o.attrs ?? ['aria-selected', 'aria-current', 'hidden'],
  });
  // posisi awal dari pengamatan pertama ResizeObserver (setelah layout frame berikutnya)
  observe();
  noNativeDrag();
  if (!ro) sync(false);
  addEventListener('resize', () => sync(false), on);
  addEventListener('hashchange', () => requestAnimationFrame(() => sync(true)), on);
  document.addEventListener('lg:bar', () => requestAnimationFrame(() => sync(false)), on);
  box.addEventListener(
    'transitionend',
    (e) => {
      if (e.target !== el && !el.contains(e.target as Node)) sync(false);
    },
    on,
  );
  document.fonts?.ready.then(() => !ac.signal.aborted && sync(false));

  return {
    sync,
    destroy() {
      ac.abort();
      mo.disconnect();
      ro?.disconnect();
      anim?.cancel();
      stopFlight();
      cancelAnimationFrame(raf);
      clearTimeout(holdT);
      clearTimeout(suppressT);
      dropMag();
      unrefract();
      el.remove();
      box.classList.remove('has-lens', 'lg-draggable');
    },
  };
}
