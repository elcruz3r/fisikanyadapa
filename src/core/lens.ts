/**
 * Lensa kaca yang meluncur ke item aktif (segmented Materi | Latihan, bottom bar HP,
 * nav rail). Ketuk: lensa meluncur dengan squash & stretch dan mengendap dengan pegas.
 *
 * Lensa yang bisa diseret (opsi `drag`, revisi UI #3 §2) berperilaku seperti iOS:
 * - ditekan → terangkat (LIFT, 12–18 %), menjadi kaca bening di atas item; boleh menonjol
 *   vertikal, horizontal tetap di dalam kapsul (track overflow-x: clip);
 * - diseret 1:1 dengan jari, memanjang sesuai kecepatan (stretch(): sx = 1 + min(|v|·k, 0,35),
 *   sy = 1/√sx); rim specular bergeser searah gerak;
 * - di dalamnya salinan baris ikon (inert, aria-hidden) diperbesar MAGNIFY & diwarnai aksen;
 *   di Chromium latar di bawah lensa dibiaskan (refract(): backdrop-filter url(#…));
 * - dilepas → pegas Motion (SPRING.lens) yang membawa kecepatan jari, mendarat di item
 *   terdekat dari proyeksi lemparan (x + v·0,15 s), lalu bergoyang seperti jeli (SPRING.lift).
 * Motion dimuat malas (motion.ts); sebelum termuat, jalur WAAPI/CSS yang sama dipakai.
 * Reduced-motion: geser polos tanpa angkat/regang. Reduced-transparency: lensa tonal padat.
 *
 * Geometri (lensmath.ts): posisi dari kotak item relatif terhadap track, dijepit di dalam
 * padding track; saat diseret melewati ujung ada resistansi karet. Posisi dihitung ulang
 * bila track/item berubah ukuran, font selesai dimuat, bar berganti normal ↔ ringkas
 * (event `lg:bar`), atau transisi CSS di dalam track selesai.
 */
import { glassState, refract, spring, SPRINGS } from './glass';
import { clamp, clampWithRubberBand, lensRect, nearestIndex, relRect, type LensBox } from './lensmath';
import { LIFT, MAGNIFY, motionNow, project, SPRING, stretch, velocityTracker, warmMotion } from './motion';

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
  /** hover (mouse): lensa condong 3 px ke item yang ditunjuk */
  lean?: boolean;
  /**
   * Jarak lensa diam dari tepi item & kapsul (px, default 3). Lensa tidak pernah dipotong
   * overflow: seluruhnya selalu di dalam kapsul lewat geometri (revisi #4 §3c).
   */
  inset?: number | (() => number);
}

export interface Lens {
  sync(anim?: boolean): void;
  destroy(): void;
}

interface Stoppable {
  stop(): void;
}

const same = (a: LensBox | null, b: LensBox | null) =>
  !!a && !!b && Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.w - b.w) < 0.5;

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
  let cur: LensBox | null = null;
  let anim: Animation | null = null;

  /* ---- geometri: semua relatif terhadap track (box) ---- */
  const all = () => [...box.querySelectorAll<HTMLElement>(o.items)].filter((it) => !el.contains(it));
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
  const ins = () => (typeof o.inset === 'function' ? o.inset() : (o.inset ?? 3));
  const rect = (item: HTMLElement): LensBox | null => {
    const t = track();
    return lensRect([relRect(box, o.part?.(item) ?? item)], 0, t.w, t.px, t.h, t.py, ins());
  };
  const frame = (t: LensBox) => ({
    transform: `translate(${t.x}px, ${t.y}px)`,
    width: `${t.w}px`,
    height: `${t.h}px`,
  });
  const set = (t: LensBox) => Object.assign(el.style, frame(t));
  const still = () => glassState().still;

  /* ---- angkat, regang, magnifikasi (hanya lensa yang bisa diseret) ---- */
  let lift = 1;
  let sx = 1;
  let mag: HTMLElement | null = null;
  let flights: Stoppable[] = [];
  let flyTo: LensBox | null = null;
  const stopFlight = () => {
    flights.forEach((f) => f.stop());
    flights = [];
    flyTo = null;
  };
  const paint = () => {
    if (!cur) return;
    set(cur);
    const a = lift * sx;
    const b = lift / Math.sqrt(sx);
    el.style.scale = Math.abs(a - 1) < 1e-3 && Math.abs(b - 1) < 1e-3 ? '' : `${a} ${b}`;
    if (mag) {
      // salinan baris ikon diperbesar seragam m di sekitar pusat lensa (regang lensa dibatalkan)
      const m = 1 + ((MAGNIFY - 1) * (lift - 1)) / (LIFT - 1);
      const cx = cur.x + cur.w / 2;
      const cy = cur.y + cur.h / 2;
      mag.style.transform =
        `translate(${-cur.x}px, ${-cur.y}px) translate(${cx}px, ${cy}px) ` +
        `scale(${m / a}, ${m / b}) translate(${-cx}px, ${-cy}px)`;
    }
  };
  const buildMag = () => {
    mag?.remove();
    mag = document.createElement('span');
    mag.className = 'lg-mag';
    mag.setAttribute('aria-hidden', 'true');
    mag.inert = true;
    for (const it of all()) {
      const r = relRect(box, it);
      if (!r.width) continue;
      const c = it.cloneNode(true) as HTMLElement;
      // salinan murni tampilan: tanpa id/role/data-*/href supaya tidak ikut ditemukan
      // selektor aplikasi (aria-current/aria-selected dibiarkan untuk gaya ikon terisi)
      for (const n of [c, ...c.querySelectorAll('*')]) {
        for (const a of [...n.attributes]) {
          // href hanya dari tautan: <use href> ikon sprite harus tetap ada
          if (/^(id|role|tabindex|data-)/.test(a.name) || (a.name === 'href' && n instanceof HTMLAnchorElement)) {
            n.removeAttribute(a.name);
          }
        }
      }
      c.classList.remove('lg-over', 'lg-press');
      Object.assign(c.style, {
        position: 'absolute',
        left: `${r.left}px`,
        top: `${r.top}px`,
        width: `${r.width}px`,
        height: `${r.height}px`,
        margin: '0',
      });
      mag.append(c);
    }
    el.append(mag);
  };
  const dropMag = () => {
    mag?.remove();
    mag = null;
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
    const m = motionNow();
    if (!m) return false;
    flights.push(
      m.animate(from, to, {
        type: 'spring',
        stiffness: s.stiffness,
        damping: s.damping,
        mass: s.mass,
        velocity,
        onUpdate: (v: number) => {
          upd(v);
          paint();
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
    buildMag();
    el.classList.add('lg-drag');
    if (motionNow()) {
      el.classList.add('lg-js');
      tween(lift, LIFT, SPRING.lift, 0, (v) => (lift = v));
    } else {
      lift = LIFT;
      paint();
    }
  };
  const rest = () => {
    lift = 1;
    sx = 1;
    paint();
    dropMag();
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
      stopFlight();
      el.style.opacity = '0';
      cur = null;
      return;
    }
    if (flyTo ? same(flyTo, t) : same(cur, t)) return; // sudah di sana / sedang mendarat ke sana
    const from = cur;
    stopFlight();
    anim?.cancel();
    cur = t;
    // pendaratan pegas diputus (mis. rute berganti): kembali bulat, tanpa salinan magnifikasi
    if (!el.classList.contains('lg-drag')) {
      lift = 1;
      sx = 1;
      el.style.scale = '';
      dropMag();
      el.classList.remove('lg-js');
    }
    set(t);
    el.style.opacity = '1';
    if (animate && from && !still()) {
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
        lensRect(
          [{ left: fx + dx * k - w / 2, top: fy + dy * k - h / 2, width: w, height: h }],
          0,
          tr.w,
          Math.max(tr.px, ins()),
        ) ?? t;
      anim = el.animate([frame(from), { ...frame(mid), offset: k }, frame(t)], {
        duration: sp.duration,
        easing: sp.easing,
      });
    }
  };

  /** item yang baru dipilih lewat seretan: abaikan item aktif lama sampai aplikasi menyusul */
  let pending: { item: HTMLElement; until: number } | null = null;
  let dragging = false;
  const sync = (animate = true) => {
    if (dragging) return;
    const list = visible().map((x) => x.it);
    const a = o.active(list);
    if (pending) {
      if (a !== pending.item && performance.now() < pending.until) return;
      pending = null;
    }
    place(a ? rect(a) : null, animate);
  };

  /* ---- seret ---- */
  let drag: { id: number; x0: number; y0: number; on: boolean; off: number } | null = null;
  let suppress = 0;
  let raf = 0;
  let lastMove = 0;
  const vt = velocityTracker();
  const pointerX = (clientX: number) =>
    relRect(box, { getBoundingClientRect: () => ({ left: clientX, top: 0, width: 0, height: 0 }) }).left;

  /** selama diseret: regang mengikuti kecepatan, kembali bulat saat jari berhenti */
  const loop = () => {
    raf = 0;
    if (!dragging) return;
    const v = performance.now() - lastMove > 60 ? 0 : vt.get();
    sx += ((still() ? 1 : stretch(v).sx) - sx) * 0.3;
    // rim specular condong ke arah gerak
    el.style.setProperty('--lg-rx', `${50 + clamp(v * 30, -30, 30)}%`);
    paint();
    raf = requestAnimationFrame(loop);
  };

  box.addEventListener(
    'pointerdown',
    (e) => {
      if (!o.drag?.() || e.button > 0 || !cur) return;
      warmMotion();
      const px = pointerX(e.clientX);
      const inside = px >= cur.x && px <= cur.x + cur.w;
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false, off: inside ? px - cur.x : cur.w / 2 };
      vt.reset();
      vt.add(px, e.timeStamp);
      // menekan lensa langsung mengangkatnya
      if (inside) liftUp();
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
          liftDown();
          return;
        }
        drag.on = dragging = true;
        box.setPointerCapture(e.pointerId);
        anim?.cancel();
        liftUp();
        if (!raf) raf = requestAnimationFrame(loop);
      }
      const tr = track();
      const px = pointerX(e.clientX);
      vt.add(px, e.timeStamp);
      lastMove = performance.now();
      const vis = visible();
      const best =
        vis[
          nearestIndex(
            vis.map((v) => v.r),
            px,
          )
        ];
      if (!best) return;
      const t = lensRect([best.r], 0, tr.w, tr.px, tr.h, tr.py, ins());
      if (!t) return;
      // mengikuti jari 1:1 (titik yang dipegang tetap di bawah jari); lewat ujung ditahan karet
      const off = Math.min(drag.off, t.w);
      const ex = Math.max(tr.px, ins());
      cur = { ...t, x: clampWithRubberBand(px - off, ex, tr.w - ex - t.w) };
      paint();
      vis.forEach((v) => v.it.classList.toggle('lg-over', v.it === best.it));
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
      tween(lift, 1, SPRING.lift, 0, (l) => (lift = l));
      tween(sx, 1, SPRING.lift, 0, (k) => (sx = k));
      flyTo = t;
    } else {
      rest();
      place(t, true);
    }
  };
  const end = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const was = drag.on;
    drag = null;
    if (!was) {
      liftDown(); // ketukan: klik bawaan yang memilih
      return;
    }
    dragging = false;
    cancelAnimationFrame(raf);
    raf = 0;
    all().forEach((it) => it.classList.remove('lg-over'));
    // klik bawaan setelah seretan diabaikan; pilihan lewat pick()
    suppress = performance.now() + 400;
    const v = performance.now() - lastMove > 80 ? 0 : vt.get();
    if (!cur) return fly(null, 0);
    // lemparan: mendarat di item terdekat dari titik proyeksi
    const vis = visible();
    const tr = track();
    const land = clamp(project(cur.x + cur.w / 2, v), tr.px, tr.w - tr.px);
    const target =
      e.type === 'pointerup'
        ? vis[
            nearestIndex(
              vis.map((x) => x.r),
              land,
            )
          ]?.it
        : undefined;
    const dest = target ?? o.active(vis.map((x) => x.it));
    if (target) {
      pending = { item: target, until: performance.now() + 900 };
      o.pick?.(target);
    }
    fly(dest ? rect(dest) : null, v);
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

  /* ---- hover (mouse): lensa condong ke item yang ditunjuk ---- */
  if (o.lean) {
    box.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse' || dragging || !cur || !finePointer() || still()) return;
        const it = (e.target as Element).closest<HTMLElement>(o.items);
        let off = 0;
        if (it && box.contains(it) && !el.contains(it)) {
          const r = relRect(box, it);
          const mid = r.left + r.width / 2;
          if (mid < cur.x || mid > cur.x + cur.w) off = Math.sign(mid - (cur.x + cur.w / 2)) * 3;
        }
        el.style.translate = off ? `${off}px 0` : '';
      },
      on,
    );
    box.addEventListener('pointerleave', () => (el.style.translate = ''), on);
  }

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
    // perubahan di dalam lensa sendiri (salinan magnifikasi) tidak dihitung
    const outside = recs.filter((r) => !el.contains(r.target) && r.target !== el);
    if (!outside.length) return;
    if (outside.some((r) => r.type === 'childList')) observe();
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
      unrefract();
      el.remove();
      box.classList.remove('has-lens', 'lg-draggable');
    },
  };
}
