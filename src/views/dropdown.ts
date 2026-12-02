/**
 * Dropdown custom bergaya menu M3 (latar .glass) dengan pola ARIA listbox.
 * Item: centang (pilihan aktif) · ikon · nama · keterangan kanan (mis. progres "3/17").
 * Layar < 600 px: menu tampil sebagai bottom sheet.
 * Keyboard: ↑/↓/Home/End memindah sorotan, Enter/Spasi memilih, Esc/Tab menutup
 * (fokus kembali ke tombol), ketik huruf untuk lompat ke item berawalan huruf itu.
 */
import { esc, onCleanup } from '../core/dom';
import { icon, type IconName } from '../core/icons';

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

  const el = document.createElement('div');
  el.className = 'dd';
  el.innerHTML = `<button type="button" class="dd-btn" id="${o.id}" aria-haspopup="listbox" aria-expanded="false" aria-controls="${o.id}-list"><span class="dd-l">${esc(o.label)}</span><b class="dd-v"></b>${icon('keyboard_arrow_down')}</button>`;
  const btn = el.querySelector<HTMLButtonElement>('button')!;

  const cur = () => options.find((x) => x.value === value) ?? options[0];
  const paintBtn = () => {
    const c = cur();
    btn.querySelector('.dd-v')!.textContent = c?.label ?? '';
    btn.classList.toggle('on', !!value && value !== options[0]?.value);
    btn.setAttribute('aria-label', `${o.label}: ${c?.label ?? ''}`);
  };
  paintBtn();

  const optId = (i: number) => `${o.id}-o${i}`;
  const listHtml = () =>
    options
      .map(
        (x, i) =>
          `<li role="option" id="${optId(i)}" data-i="${i}" aria-selected="${x.value === value}"><span class="dd-ck">${icon('check')}</span>${x.icon ? `<span class="dd-ic">${icon(x.icon)}</span>` : ''}<span class="dd-t">${esc(x.label)}</span>${x.meta ? `<span class="dd-m">${esc(x.meta)}</span>` : ''}</li>`,
      )
      .join('');

  const list = () => menu?.querySelector<HTMLElement>('[role="listbox"]') ?? null;
  const highlight = (i: number, scroll = true) => {
    const ul = list();
    if (!ul || !options.length) return;
    active = (i + options.length) % options.length;
    ul.querySelectorAll('.act').forEach((x) => x.classList.remove('act'));
    const li = ul.querySelector<HTMLElement>(`#${CSS.escape(optId(active))}`)!;
    li.classList.add('act');
    ul.setAttribute('aria-activedescendant', li.id);
    if (scroll) li.scrollIntoView({ block: 'nearest' });
  };

  const place = () => {
    if (!menu || menu.classList.contains('sheet')) return;
    const r = btn.getBoundingClientRect();
    const below = window.innerHeight - r.bottom - 16;
    const up = below < 220 && r.top > below;
    menu.style.minWidth = `${Math.max(r.width, 240)}px`;
    menu.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - menu.offsetWidth - 8))}px`;
    menu.style.maxHeight = `${Math.max(160, (up ? r.top : window.innerHeight - r.bottom) - 22)}px`;
    if (up) {
      menu.style.top = '';
      menu.style.bottom = `${window.innerHeight - r.top + 6}px`;
    } else {
      menu.style.bottom = '';
      menu.style.top = `${r.bottom + 6}px`;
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
    const sheet = matchMedia(SHEET).matches;
    if (sheet) {
      scrim = document.createElement('div');
      scrim.className = 'dd-scrim';
      scrim.addEventListener('click', () => close());
      document.body.append(scrim);
    }
    menu = document.createElement('div');
    menu.className = `dd-menu glass lg-thick${sheet ? ' sheet' : ''}`;
    menu.innerHTML = `${sheet ? `<div class="dd-sh"><span class="dd-grip" aria-hidden="true"></span><b id="${o.id}-ttl">${esc(o.label)}</b></div>` : ''}<ul role="listbox" id="${o.id}-list" tabindex="-1" aria-labelledby="${sheet ? `${o.id}-ttl` : o.id}">${listHtml()}</ul>`;
    document.body.append(menu);
    const ul = list()!;
    ul.addEventListener('keydown', onKey);
    ul.addEventListener('click', (e) => {
      const li = (e.target as Element).closest<HTMLElement>('[role="option"]');
      if (li) pick(Number(li.dataset.i));
    });
    ul.addEventListener('pointermove', (e) => {
      const li = (e.target as Element).closest<HTMLElement>('[role="option"]');
      if (li && Number(li.dataset.i) !== active) highlight(Number(li.dataset.i), false);
    });
    btn.setAttribute('aria-expanded', 'true');
    place();
    const sel = Math.max(
      0,
      options.findIndex((x) => x.value === value),
    );
    highlight(at === 'first' ? 0 : at === 'last' ? options.length - 1 : sel);
    ul.focus({ preventScroll: true });
    document.addEventListener('pointerdown', onDoc, true);
    window.addEventListener('resize', onWin);
    window.addEventListener('scroll', onWin, true);
  }

  function close(refocus = true) {
    if (!menu) return;
    menu.remove();
    scrim?.remove();
    menu = scrim = null;
    btn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onDoc, true);
    window.removeEventListener('resize', onWin);
    window.removeEventListener('scroll', onWin, true);
    if (refocus) btn.focus({ preventScroll: true });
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
  onCleanup(() => close(false));

  return {
    el,
    get value() {
      return value;
    },
    set(v) {
      value = v;
      paintBtn();
      const ul = list();
      if (ul) ul.innerHTML = listHtml();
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
