/**
 * Dropdown/menu kaca dengan pola ARIA listbox. Panel tumbuh dari tombolnya (morph
 * Liquid Glass, src/core/morph.ts) dan menyusut kembali saat ditutup.
 * Item: centang (pilihan aktif) · ikon · nama · keterangan kanan (mis. progres "3/17").
 * Layar < 600 px: menu tampil sebagai bottom sheet yang juga tumbuh dari tombol.
 * Keyboard: ↑/↓/Home/End memindah sorotan, Enter/Spasi memilih, Esc/Tab menutup
 * (fokus kembali ke tombol), ketik huruf untuk lompat ke item berawalan huruf itu.
 */
import { esc, onCleanup } from '../core/dom';
import { icon, type IconName } from '../core/icons';
import { fade, morphDrop, morphIn, morphOut } from '../core/morph';
import { gMove, gStart, gTick, gUp, HOLD, type Gesture } from '../core/gesture';

export interface DdOption {
  value: string;
  label: string;
  icon?: IconName;
  /** Teks kecil rata kanan (angka progres/jumlah). */
  meta?: string;
}

export interface DropdownOpts {
  id: string;
  /** Nama filter, tampil di tombol ("Subtopik: Semua") dan judul bottom sheet. */
  label: string;
  options: DdOption[];
  value: string;
  onChange(value: string): void;
  /** Tombol pemicu yang sudah ada (mis. lingkaran tema). Default: tombol .dd-btn baru. */
  trigger?: HTMLButtonElement;
  /** Menggambar tombol pemicu kustom sesuai pilihan saat ini. */
  paint?(btn: HTMLButtonElement, cur: DdOption | undefined): void;
  /** Elemen asal morph (mis. kapsul grup tombol). Default: tombol pemicu. */
  from?(): HTMLElement;
  /** true = selalu bottom sheet, false = tidak pernah; default: layar < 600 px. */
  sheet?: boolean;
  /** Tutup otomatis saat halaman berganti (default true; false untuk kontrol shell). */
  scoped?: boolean;
}

export interface Dropdown {
  readonly el: HTMLElement;
  readonly value: string;
  /** Ganti pilihan tanpa memanggil onChange. */
  set(value: string): void;
  /** Ganti daftar opsi (mis. angka progres berubah). */
  setOptions(options: DdOption[]): void;
  close(): void;
}

const SHEET = '(max-width: 599.98px)';

export function dropdown(o: DropdownOpts): Dropdown {
  let options = o.options;
  let value = o.value;
  let active = 0;
  let menu: HTMLElement | null = null;
  let scrim: HTMLElement | null = null;
  let typed = '';
  let typedAt = 0;

  let el: HTMLElement;
  let btn: HTMLButtonElement;
  if (o.trigger) {
    el = btn = o.trigger;
    btn.id ||= o.id;
  } else {
    el = document.createElement('div');
    el.className = 'dd';
    el.innerHTML = `<button type="button" class="dd-btn" id="${o.id}"><span class="dd-l">${esc(o.label)}</span><b class="dd-v"></b>${icon('keyboard_arrow_down')}</button>`;
    btn = el.querySelector<HTMLButtonElement>('button')!;
  }
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', `${o.id}-list`);
  const src = () => o.from?.() ?? btn;

  const cur = () => options.find((x) => x.value === value) ?? options[0];
  const paintBtn = () => {
    const c = cur();
    btn.setAttribute('aria-label', `${o.label}: ${c?.label ?? ''}`);
    if (o.paint) return o.paint(btn, c);
    btn.querySelector('.dd-v')!.textContent = c?.label ?? '';
    btn.classList.toggle('on', !!value && value !== options[0]?.value);
  };
  paintBtn();

  const optId = (i: number) => `${o.id}-o${i}`;
  const listHtml = () =>
    options
      .map(
        (x, i) =>
          `<li role="option" class="lg-item" id="${optId(i)}" data-i="${i}" aria-selected="${x.value === value}"><span class="dd-ck">${icon('check')}</span>${x.icon ? `<span class="dd-ic">${icon(x.icon)}</span>` : ''}<span class="dd-t">${esc(x.label)}</span>${x.meta ? `<span class="dd-m">${esc(x.meta)}</span>` : ''}</li>`,
      )
      .join('');

  const list = () => menu?.querySelector<HTMLElement>('[role="listbox"]') ?? null;
  /** lensa kecil penyorot item: meluncur (pegas lensa) ke item yang ditunjuk / aktif */
  const lensOf = (ul: HTMLElement) => {
    let l = ul.querySelector<HTMLElement>(':scope > .dd-lens');
    if (!l) {
      l = document.createElement('li');
      l.className = 'dd-lens';
      l.setAttribute('role', 'none');
      l.setAttribute('aria-hidden', 'true');
      ul.prepend(l);
    }
    return l;
  };
  const moveLens = (ul: HTMLElement, li: HTMLElement) => {
    const l = lensOf(ul);
    const first = !l.classList.contains('on');
    if (first) l.style.transition = 'opacity 0.2s';
    // kotak item menyusut 3 px di semua sisi (kiri/kanan lewat CSS)
    l.style.transform = `translateY(${li.offsetTop + 3}px)`;
    l.style.height = `${li.offsetHeight - 6}px`;
    l.classList.add('on');
    if (first) requestAnimationFrame(() => (l.style.transition = ''));
  };
  /** tanpa scrollbar terlihat: gradien pudar di tepi yang masih bisa digulir */
  const edges = (ul: HTMLElement) => {
    const more = ul.scrollHeight - ul.clientHeight > 2;
    ul.classList.toggle('scrolls', more);
    ul.classList.toggle('fade-t', more && ul.scrollTop > 2);
    ul.classList.toggle('fade-b', more && ul.scrollTop + ul.clientHeight < ul.scrollHeight - 2);
  };
  const highlight = (i: number, scroll = true) => {
    const ul = list();
    if (!ul || !options.length) return;
    active = (i + options.length) % options.length;
    ul.querySelectorAll('.act').forEach((x) => x.classList.remove('act'));
    const li = ul.querySelector<HTMLElement>(`#${CSS.escape(optId(active))}`)!;
    li.classList.add('act');
    ul.setAttribute('aria-activedescendant', li.id);
    if (scroll) li.scrollIntoView({ block: 'nearest' });
    moveLens(ul, li);
  };

  const place = () => {
    if (!menu || menu.classList.contains('sheet') || menu.classList.contains('lg-morph')) return;
    // panel menutupi tombol asalnya (tombol "berubah menjadi" panel), tumbuh ke bawah
    // atau ke atas bila ruang di bawah sempit
    const r = src().getBoundingClientRect();
    const below = window.innerHeight - r.top - 16;
    const up = below < 260 && r.bottom > below;
    menu.style.minWidth = `${Math.max(r.width, 240)}px`;
    // rata kiri dengan tombol; rata kanan bila tombol dekat tepi kanan layar
    const w = menu.offsetWidth;
    const left = r.left + w > window.innerWidth - 8 ? r.right - w : r.left;
    menu.style.left = `${Math.max(8, Math.min(left, window.innerWidth - w - 8))}px`;
    menu.style.maxHeight = `${Math.max(160, (up ? r.bottom : below) - 8)}px`;
    if (up) {
      menu.style.top = '';
      menu.style.bottom = `${window.innerHeight - r.bottom}px`;
    } else {
      menu.style.bottom = '';
      menu.style.top = `${r.top}px`;
    }
  };

  const onDoc = (e: PointerEvent) => {
    const t = e.target as Node;
    if (menu?.contains(t) || el.contains(t)) return;
    close(false);
  };
  const onWin = () => place();

  function open(at?: 'first' | 'last') {
    if (menu) return;
    const sheet = o.sheet ?? matchMedia(SHEET).matches;
    if (sheet) {
      scrim = document.createElement('div');
      scrim.className = 'dd-scrim';
      scrim.addEventListener('click', () => close());
      document.body.append(scrim);
      void fade(scrim, true);
    }
    menu = document.createElement('div');
    menu.className = `dd-menu glass lg-thick${sheet ? ' sheet' : ''}`;
    menu.innerHTML = `<div class="dd-in">${sheet ? `<div class="dd-sh"><span class="dd-grip" aria-hidden="true"></span><b id="${o.id}-ttl">${esc(o.label)}</b></div>` : ''}<ul role="listbox" id="${o.id}-list" tabindex="-1" aria-labelledby="${sheet ? `${o.id}-ttl` : btn.id}">${listHtml()}</ul></div>`;
    document.body.append(menu);
    const ul = list()!;
    ul.addEventListener('keydown', onKey);
    ul.addEventListener('click', (e) => {
      const li = (e.target as Element).closest<HTMLElement>('[role="option"]');
      if (li) pick(Number(li.dataset.i));
    });
    // lensa mengikuti pointer; menekan lalu menyeret di dalam menu memilih saat dilepas
    // gestur (gesture.ts, revisi #4 §3d): sentuh — geser cepat = gulir daftar, tahan dulu = seret
    // lensa lalu pilih saat dilepas; mouse — tekan lalu seret langsung
    let press: { id: number; g: Gesture; mouse: boolean; t?: ReturnType<typeof setTimeout> } | null = null;
    const under = (e: PointerEvent) =>
      (press ? document.elementFromPoint(e.clientX, e.clientY) : (e.target as Element))?.closest<HTMLElement>(
        '[role="option"]',
      );
    const hover = (e: PointerEvent) => {
      const li = under(e);
      if (li && ul.contains(li) && Number(li.dataset.i) !== active) highlight(Number(li.dataset.i), false);
    };
    const release = () => {
      clearTimeout(press?.t);
      press = null;
    };
    ul.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      const mouse = e.pointerType === 'mouse';
      const p = { id: e.pointerId, g: gStart(e.clientX, e.clientY, performance.now()), mouse };
      press = p;
      hover(e);
      if (!mouse) {
        press.t = setTimeout(() => {
          if (press !== p) return;
          p.g = gTick(p.g, performance.now());
          if (p.g.held) navigator.vibrate?.(8);
        }, HOLD);
      }
    });
    ul.addEventListener('pointermove', (e) => {
      if (press?.id === e.pointerId && press.g.phase === 'pressed') {
        press.g = gMove(press.g, e.clientX, e.clientY, performance.now(), {
          // daftar yang tidak bisa digulir (touch-action: none): seret langsung ke segala arah
          mouse: press.mouse || !ul.classList.contains('scrolls'),
        });
        if (press.g.phase === 'scrolling') return release();
      }
      if (!press || press.g.phase === 'dragging' || e.pointerType === 'mouse') hover(e);
    });
    // lensa aktif: daftar tidak ikut tergulir
    ul.addEventListener(
      'touchmove',
      (e) => {
        if (press?.g.phase === 'dragging' && e.cancelable) e.preventDefault();
      },
      { passive: false },
    );
    ul.addEventListener('contextmenu', (e) => e.preventDefault());
    ul.addEventListener('pointerup', (e) => {
      if (press?.id !== e.pointerId) return;
      const dragged = gUp(press.g).phase === 'drop';
      release();
      if (!dragged) return; // ketukan biasa: ditangani click
      const li = under(e) ?? document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[role="option"]');
      if (li && ul.contains(li)) {
        e.preventDefault();
        pick(Number(li.dataset.i));
      }
    });
    ul.addEventListener('pointercancel', release);
    ul.addEventListener('scroll', () => edges(ul), { passive: true });
    btn.setAttribute('aria-expanded', 'true');
    place();
    const sel = Math.max(
      0,
      options.findIndex((x) => x.value === value),
    );
    highlight(at === 'first' ? 0 : at === 'last' ? options.length - 1 : sel);
    ul.focus({ preventScroll: true });
    edges(ul);
    const m = menu;
    void morphIn(m, src(), m.querySelector<HTMLElement>('.dd-in')!, [
      ...m.querySelectorAll<HTMLElement>('.dd-sh, [role="option"]'),
    ]).then(() => {
      place();
      if (menu === m) edges(ul);
    });
    document.addEventListener('pointerdown', onDoc, true);
    window.addEventListener('resize', onWin);
    window.addEventListener('scroll', onWin, true);
  }

  /** `instant`: tanpa animasi (halaman berganti). */
  function close(refocus = true, instant = false) {
    if (!menu) return;
    const m = menu;
    const s = scrim;
    menu = scrim = null;
    btn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onDoc, true);
    window.removeEventListener('resize', onWin);
    window.removeEventListener('scroll', onWin, true);
    // panel yang sedang menutup bukan lagi bagian dari halaman (id bebas dipakai panel baru)
    m.inert = true;
    m.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    if (refocus) btn.focus({ preventScroll: true });
    if (instant) {
      morphDrop(m, src());
      m.remove();
      s?.remove();
      return;
    }
    void morphOut(m, src(), m.querySelector<HTMLElement>('.dd-in')!).then(() => m.remove());
    if (s) void fade(s, false).then(() => s.remove());
  }

  function pick(i: number) {
    const v = options[i]?.value;
    close();
    if (v === undefined || v === value) return;
    value = v;
    paintBtn();
    o.onChange(v);
  }

  function onKey(e: KeyboardEvent) {
    const k = e.key;
    if (k === 'ArrowDown') highlight(active + 1);
    else if (k === 'ArrowUp') highlight(active - 1);
    else if (k === 'Home' || k === 'PageUp') highlight(0);
    else if (k === 'End' || k === 'PageDown') highlight(options.length - 1);
    else if (k === 'Enter' || k === ' ') pick(active);
    else if (k === 'Escape') close();
    else if (k === 'Tab') {
      close();
      return; // biarkan Tab berpindah fokus seperti biasa
    } else if (k.length === 1 && /\S/.test(k) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now();
      typed = now - typedAt < 700 ? typed + k.toLowerCase() : k.toLowerCase();
      typedAt = now;
      const n = options.length;
      const from = typed.length > 1 ? active : active + 1;
      for (let j = 0; j < n; j++) {
        const i = (from + j) % n;
        if (options[i].label.toLowerCase().startsWith(typed)) {
          highlight(i);
          break;
        }
      }
    } else return;
    e.preventDefault();
  }

  btn.addEventListener('click', () => (menu ? close() : open()));
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      open(e.key === 'ArrowDown' ? undefined : 'last');
    }
  });
  if (o.scoped !== false) onCleanup(() => close(false, true));

  return {
    el,
    get value() {
      return value;
    },
    set(v) {
      value = v;
      paintBtn();
      const ul = list();
      if (ul) {
        ul.innerHTML = listHtml();
        highlight(active, false);
      }
    },
    setOptions(opts) {
      options = opts;
      paintBtn();
      const ul = list();
      if (ul) {
        ul.innerHTML = listHtml();
        highlight(Math.min(active, options.length - 1), false);
      }
    },
    close: () => close(false),
  };
}
