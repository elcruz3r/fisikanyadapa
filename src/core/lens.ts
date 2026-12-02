/**
 * Lensa kaca yang meluncur ke item aktif (segmented Materi | Latihan, bottom bar HP,
 * nav rail, lompat bagian). Di tengah perjalanan lensa memanjang searah gerak (squash &
 * stretch), lalu mengendap dengan pantulan pegas (SPRINGS.lens). Bisa diseret dengan jari:
 * item di bawah lensa dipilih saat dilepas. Fokus keyboard ikut dipratinjau lensa.
 */
import { glassState, spring, SPRINGS } from './glass';

export interface LensOpts {
  /** selektor item di dalam wadah */
  items: string;
  /** item aktif saat ini; null = lensa disembunyikan */
  active: (items: HTMLElement[]) => HTMLElement | null;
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
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Lens {
  sync(anim?: boolean): void;
  destroy(): void;
}

const same = (a: Box | null, b: Box | null) =>
  !!a && !!b && Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.w - b.w) < 0.5;

export function lens(box: HTMLElement, o: LensOpts): Lens {
  const el = document.createElement('span');
  el.className = 'lg-lens';
  el.setAttribute('aria-hidden', 'true');
  box.prepend(el);
  box.classList.add('has-lens');
  // geser horizontal milik lensa; gulir vertikal tetap milik halaman
  if (o.drag) box.classList.add('lg-draggable');
  const ac = new AbortController();
  const on = { signal: ac.signal };
  const sp = spring(...SPRINGS.lens);
  let cur: Box | null = null;
  let anim: Animation | null = null;

  const items = () => [...box.querySelectorAll<HTMLElement>(o.items)].filter((i) => i.offsetWidth > 0);
  const rect = (item: HTMLElement): Box | null => {
    const p = o.part?.(item) ?? item;
    const r = p.getBoundingClientRect();
    if (!r.width) return null;
    const b = box.getBoundingClientRect();
    return {
      x: r.left - b.left - box.clientLeft + box.scrollLeft,
      y: r.top - b.top - box.clientTop + box.scrollTop,
      w: r.width,
      h: r.height,
    };
  };
  const frame = (t: Box) => ({
    transform: `translate(${t.x}px, ${t.y}px)`,
    width: `${t.w}px`,
    height: `${t.h}px`,
  });
  const set = (t: Box) => Object.assign(el.style, frame(t));

  const place = (t: Box | null, animate: boolean) => {
    if (!t) {
      el.style.opacity = '0';
      cur = null;
      return;
    }
    if (same(cur, t)) return;
    const from = cur;
    anim?.cancel();
    set(t);
    el.style.opacity = '1';
    if (animate && from && !glassState().still) {
      // memanjang searah gerak di tengah jalan, sedikit memipih di sumbu lain
      const k = 0.45;
      const fx = from.x + from.w / 2;
      const fy = from.y + from.h / 2;
      const dx = t.x + t.w / 2 - fx;
      const dy = t.y + t.h / 2 - fy;
      const horiz = Math.abs(dx) >= Math.abs(dy);
      const w = ((from.w + t.w) / 2 + (horiz ? Math.abs(dx) * 0.35 : 0)) * (horiz ? 1 : 0.88);
      const h = ((from.h + t.h) / 2 + (horiz ? 0 : Math.abs(dy) * 0.35)) * (horiz ? 0.86 : 1);
      const mid: Box = { x: fx + dx * k - w / 2, y: fy + dy * k - h / 2, w, h };
      anim = el.animate([frame(from), { ...frame(mid), offset: k }, frame(t)], {
        duration: sp.duration,
        easing: sp.easing,
      });
    }
    cur = t;
  };

  const sync = (animate = true) => {
    if (dragging) return;
    const a = o.active(items());
    place(a ? rect(a) : null, animate);
  };

  /* ---- seret ---- */
  let drag: { id: number; x0: number; y0: number; on: boolean } | null = null;
  let dragging = false;
  let hover: HTMLElement | null = null;
  let suppress = 0;
  const nearest = (cx: number, cy: number): HTMLElement | null => {
    let best: HTMLElement | null = null;
    let bd = Infinity;
    for (const it of items()) {
      const r = it.getBoundingClientRect();
      const d = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy);
      if (d < bd) {
        bd = d;
        best = it;
      }
    }
    return best;
  };
  box.addEventListener(
    'pointerdown',
    (e) => {
      if (!o.drag?.() || e.button > 0 || !cur) return;
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false };
    },
    on,
  );
  box.addEventListener(
    'pointermove',
    (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      if (!drag.on) {
        if (Math.abs(dx) < 8) return;
        if (Math.abs(e.clientY - drag.y0) > Math.abs(dx)) {
          drag = null; // gerak vertikal: biarkan halaman menggulir
          return;
        }
        drag.on = dragging = true;
        box.setPointerCapture(e.pointerId);
        el.classList.add('lg-drag');
        anim?.cancel();
      }
      hover = nearest(e.clientX, e.clientY);
      const t = hover && rect(hover);
      if (!t) return;
      const b = box.getBoundingClientRect();
      const x = e.clientX - b.left - box.clientLeft + box.scrollLeft - t.w / 2;
      const max = box.scrollWidth - t.w;
      cur = { ...t, x: Math.max(0, Math.min(max, x)) };
      set(cur);
      items().forEach((it) => it.classList.toggle('lg-over', it === hover));
    },
    on,
  );
  const end = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const was = drag.on;
    drag = null;
    if (!was) return;
    dragging = false;
    el.classList.remove('lg-drag');
    items().forEach((it) => it.classList.remove('lg-over'));
    // klik bawaan setelah seretan diabaikan; pilihan lewat pick()
    suppress = performance.now() + 400;
    if (e.type === 'pointerup' && hover) o.pick?.(hover);
    hover = null;
    // lensa kembali ke item aktif dari posisi terakhir di bawah jari
    sync(true);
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
  box.addEventListener(
    'click',
    (e) => {
      if (e.isTrusted && performance.now() < suppress) {
        e.preventDefault();
        e.stopPropagation();
      }
      suppress = 0;
    },
    { capture: true, signal: ac.signal },
  );

  /* ---- keyboard: lensa mempratinjau item yang difokus ---- */
  box.addEventListener(
    'focusin',
    (e) => {
      const it = (e.target as Element).closest<HTMLElement>(o.items);
      if (it && it.matches(':focus-visible')) place(rect(it), true);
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
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        const list = items();
        const i = list.indexOf((e.target as Element).closest<HTMLElement>(o.items)!);
        if (i < 0) return;
        e.preventDefault();
        list[(i + step + list.length) % list.length].focus();
      },
      on,
    );
  }

  /* ---- ikuti perubahan aktif & ukuran ---- */
  const mo = new MutationObserver(() => sync(true));
  mo.observe(box, {
    subtree: true,
    attributes: true,
    attributeFilter: o.attrs ?? ['aria-selected', 'aria-current', 'hidden'],
  });
  // posisi awal dari pengamatan pertama ResizeObserver (setelah layout frame berikutnya),
  // bukan getBoundingClientRect sinkron yang memaksa layout saat halaman sedang dibangun
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => sync(false)) : null;
  ro?.observe(box);
  addEventListener('resize', () => sync(false), on);
  if (!ro) sync(false);

  return {
    sync,
    destroy() {
      ac.abort();
      mo.disconnect();
      ro?.disconnect();
      anim?.cancel();
      el.remove();
      box.classList.remove('has-lens', 'lg-draggable');
    },
  };
}
