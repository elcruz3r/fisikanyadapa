/**
 * Lensa kaca yang meluncur ke item aktif (segmented Materi | Latihan, bottom bar HP,
 * nav rail, lompat bagian). Di tengah perjalanan lensa memanjang searah gerak (squash &
 * stretch), lalu mengendap dengan pantulan pegas (SPRINGS.lens). Bisa diseret dengan jari:
 * item di bawah lensa dipilih saat dilepas. Fokus keyboard ikut dipratinjau lensa.
 *
 * Geometri (src/core/lensmath.ts): posisi dari kotak item relatif terhadap track, dijepit
 * di dalam padding track; saat diseret melewati ujung ada resistansi karet. Posisi dihitung
 * ulang bila track/item berubah ukuran, font selesai dimuat, bar berganti normal ↔ ringkas
 * (event `lg:bar`), atau transisi CSS di dalam track selesai.
 */
import { glassState, spring, SPRINGS } from './glass';
import { clampWithRubberBand, lensRect, nearestIndex, relRect, type LensBox } from './lensmath';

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

export interface Lens {
  sync(anim?: boolean): void;
  destroy(): void;
}

const same = (a: LensBox | null, b: LensBox | null) =>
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
  let cur: LensBox | null = null;
  let anim: Animation | null = null;

  /* ---- geometri: semua relatif terhadap track (box) ---- */
  const all = () => [...box.querySelectorAll<HTMLElement>(o.items)];
  const track = () => {
    const cs = getComputedStyle(box);
    return {
      w: box.clientWidth,
      h: box.clientHeight,
      px: parseFloat(cs.paddingLeft) || 0,
      py: parseFloat(cs.paddingTop) || 0,
    };
  };
  const visible = () =>
    all()
      .map((it) => ({ it, r: relRect(box, o.part?.(it) ?? it) }))
      .filter((x) => x.r.width > 0);
  const rect = (item: HTMLElement): LensBox | null => {
    const t = track();
    return lensRect([relRect(box, o.part?.(item) ?? item)], 0, t.w, t.px, t.h, t.py);
  };
  const frame = (t: LensBox) => ({
    transform: `translate(${t.x}px, ${t.y}px)`,
    width: `${t.w}px`,
    height: `${t.h}px`,
  });
  const set = (t: LensBox) => Object.assign(el.style, frame(t));

  const place = (t: LensBox | null, animate: boolean) => {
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
      // memanjang searah gerak di tengah jalan, sedikit memipih di sumbu lain; tetap di
      // dalam track (lebar tengah dijepit ke lebar isi track)
      const tr = track();
      const k = 0.45;
      const fx = from.x + from.w / 2;
      const fy = from.y + from.h / 2;
      const dx = t.x + t.w / 2 - fx;
      const dy = t.y + t.h / 2 - fy;
      const horiz = Math.abs(dx) >= Math.abs(dy);
      const w = ((from.w + t.w) / 2 + (horiz ? Math.abs(dx) * 0.35 : 0)) * (horiz ? 1 : 0.88);
      const h = ((from.h + t.h) / 2 + (horiz ? 0 : Math.abs(dy) * 0.35)) * (horiz ? 0.86 : 1);
      const mid =
        lensRect([{ left: fx + dx * k - w / 2, top: fy + dy * k - h / 2, width: w, height: h }], 0, tr.w, tr.px) ?? t;
      anim = el.animate([frame(from), { ...frame(mid), offset: k }, frame(t)], {
        duration: sp.duration,
        easing: sp.easing,
      });
    }
    cur = t;
  };

  const sync = (animate = true) => {
    if (dragging) return;
    const list = visible().map((x) => x.it);
    const a = o.active(list);
    place(a ? rect(a) : null, animate);
  };

  /* ---- seret ---- */
  let drag: { id: number; x0: number; y0: number; on: boolean } | null = null;
  let dragging = false;
  let hover: HTMLElement | null = null;
  let suppress = 0;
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
      const tr = track();
      const px = relRect(box, { getBoundingClientRect: () => ({ left: e.clientX, top: 0, width: 0, height: 0 }) }).left;
      const vis = visible();
      const best =
        vis[
          nearestIndex(
            vis.map((v) => v.r),
            px,
          )
        ];
      if (!best) return;
      hover = best.it;
      const t = lensRect([best.r], 0, tr.w, tr.px, tr.h, tr.py);
      if (!t) return;
      // mengikuti jari; lewat ujung ditahan karet (tetap di dalam kapsul yang di-clip)
      cur = { ...t, x: clampWithRubberBand(px - t.w / 2, tr.px, tr.w - tr.px - t.w) };
      set(cur);
      vis.forEach((v) => v.it.classList.toggle('lg-over', v.it === hover));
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
    all().forEach((it) => it.classList.remove('lg-over'));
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
  box.addEventListener('lostpointercapture', end, on);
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
        const list = visible().map((x) => x.it);
        const i = list.indexOf((e.target as Element).closest<HTMLElement>(o.items)!);
        if (i < 0) return;
        e.preventDefault();
        list[(i + step + list.length) % list.length].focus();
      },
      on,
    );
  }

  /* ---- ikuti perubahan aktif & ukuran ---- */
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => sync(false)) : null;
  const observe = () => {
    if (!ro) return;
    ro.disconnect();
    ro.observe(box);
    all().forEach((it) => ro.observe(o.part?.(it) ?? it));
  };
  const mo = new MutationObserver((recs) => {
    if (recs.some((r) => r.type === 'childList')) observe();
    sync(true);
  });
  mo.observe(box, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: o.attrs ?? ['aria-selected', 'aria-current', 'hidden'],
  });
  // posisi awal dari pengamatan pertama ResizeObserver (setelah layout frame berikutnya),
  // bukan getBoundingClientRect sinkron yang memaksa layout saat halaman sedang dibangun
  observe();
  if (!ro) sync(false);
  addEventListener('resize', () => sync(false), on);
  document.addEventListener('lg:bar', () => requestAnimationFrame(() => sync(false)), on);
  box.addEventListener('transitionend', () => sync(false), on);
  document.fonts?.ready.then(() => !ac.signal.aborted && sync(false));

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
