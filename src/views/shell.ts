/** Shell aplikasi: nav rail / bottom bar kapsul, top bar kaca mengambang, tombol tema. */
import { $, $$ } from '../core/dom';
import { COMPACT_LEAVE, nextCompact, type ScrollDir } from '../core/compact';
import { adapt, refract } from '../core/glass';
import { icon } from '../core/icons';
import { lens } from '../core/lens';
import { shapeSVG } from '../core/shapes';
import { href } from '../router';
import { store } from '../store';
import { dropdown, type DdOption } from './dropdown';
import { NAV, type ViewDef } from './routes';

type Theme = 'light' | 'dark';
type ThemePick = Theme | 'system';

const THEMES: DdOption[] = [
  { value: 'system', label: 'Ikuti sistem', icon: 'brightness_auto' },
  { value: 'light', label: 'Terang', icon: 'light_mode' },
  { value: 'dark', label: 'Gelap', icon: 'dark_mode' },
];

const themePick = (): ThemePick => {
  const t = document.documentElement.dataset.theme;
  return t === 'dark' || t === 'light' ? t : 'system';
};

function applyTheme(t: ThemePick): void {
  if (t === 'system') {
    delete document.documentElement.dataset.theme;
    store.remove('theme');
  } else {
    document.documentElement.dataset.theme = t;
    store.set('theme', t);
  }
  paintThemeMeta();
}

function paintThemeMeta(): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])');
  if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
}

export function mountShell(root: HTMLElement): void {
  const items = NAV.map(
    (n) =>
      `<a class="navbtn ${n.cls}${n.extra ? ' extra' : ''}" href="${href(...n.path)}" data-nav="${n.id}">` +
      `<span class="pill">${icon(n.icon)}</span><span>${n.label}</span></a>`,
  );
  // pemisah sebelum menu tambahan (desktop)
  const firstExtra = NAV.findIndex((n) => n.extra);
  if (firstExtra > 0) items.splice(firstExtra, 0, '<span class="sep" aria-hidden="true"></span>');

  // Pulau-pulau kaca mengambang (revisi UI #2): tombol kembali (HP), kapsul judul +
  // segmented + lompat bagian (desktop satu kapsul; HP dua kapsul), lingkaran cari & tema.
  root.innerHTML = `
    <a class="skip" href="#view">Lewati ke konten</a>
    <div class="app">
      <nav class="rail glass" id="rail" aria-label="Navigasi utama">
        <a class="brand" href="${href()}" aria-label="Lab Fisika, ke beranda">${shapeSVG('cookie12')}${icon('science', { filled: true })}</a>
        ${items.join('')}
      </nav>
      <div class="main">
        <header class="appbar" id="appbar">
          <a class="ab-back glass lg-btn lg-circle" id="backBtn" href="${href()}" aria-label="Kembali ke beranda" title="Kembali ke beranda" hidden>${icon('arrow_back')}</a>
          <div class="ab-center">
            <div class="ab-cap glass lg-cap" id="ab-cap">
              <div class="ab-title glass lg-cap"><div class="crumb" id="crumb"></div></div>
              <div class="ab-nav glass" id="ab-nav"><div class="ab-tabs" id="ab-tabs"></div></div>
            </div>
            <div class="ab-jump glass lg-cap" id="ab-jump"></div>
          </div>
          <div class="ab-act">
            <a class="glass lg-btn lg-circle" id="searchBtn" href="${href('cari')}" aria-label="Cari soal, konsep, rumus, istilah (tekan /)" title="Cari (/)">${icon('search')}</a>
            <button class="glass lg-btn lg-circle" id="themeBtn" type="button"></button>
          </div>
        </header>
        <main id="view" class="content" tabindex="-1"></main>
      </div>
    </div>
    <div class="toast glass lg-thick" id="toast" role="status" aria-live="polite"></div>`;

  // tombol tema = menu kaca yang tumbuh dari lingkarannya
  dropdown({
    id: 'themeMenu',
    label: 'Tema',
    options: THEMES,
    value: themePick(),
    trigger: $<HTMLButtonElement>('#themeBtn')!,
    sheet: false,
    scoped: false,
    paint(btn, c) {
      btn.innerHTML = icon(c?.icon ?? 'brightness_auto');
      btn.title = btn.getAttribute('aria-label')!;
    },
    onChange: (v) => applyTheme(v as ThemePick),
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', paintThemeMeta);
  paintThemeMeta();

  const bar = $('#appbar')!;
  const rail = $('#rail')!;
  watchAppbar(bar, rail);
  // kaca: refraksi tepi (Chromium) + tint pekat otomatis di atas latar terang/berwarna.
  // Toast sudah pekat (.lg-thick) dan jarang tampil: tanpa keduanya.
  for (const g of $$('.appbar .glass, #rail')) {
    adapt(g);
    if (!g.classList.contains('ab-cap')) refract(g, { bezel: 12, scale: 22 });
  }
  refract($('#ab-cap')!, { bezel: 14, scale: 26 });
  // lensa geser di rail (desktop: menutup ikon) / bottom bar HP (menutup ikon + label)
  const mobile = matchMedia(BOTTOM);
  lens(rail, {
    items: '.navbtn',
    active: (list) => list.find((b) => b.getAttribute('aria-current') === 'page') ?? null,
    part: (b) => (mobile.matches ? b : b.querySelector<HTMLElement>('.pill')!),
    drag: () => mobile.matches,
    pick: (b) => b.click(),
    arrows: true,
    attrs: ['aria-current'],
    // desktop: lensa = pil ikon persis; HP: kotak item menyusut 3 px, di dalam kapsul
    inset: () => (mobile.matches ? 3 : 0),
  });

  // Pintasan "/" → pencarian global (kecuali sedang mengetik).
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target as HTMLElement;
    if (t.closest('input, textarea, select, [contenteditable="true"], [role="listbox"]')) return;
    e.preventDefault();
    const q = $<HTMLInputElement>('#cr-q');
    if (q) q.focus();
    else location.hash = href('cari');
  });

  // Cetak selalu dengan tema terang: hemat tinta dan kontras di kertas.
  let before: string | undefined;
  window.addEventListener('beforeprint', () => {
    before = document.documentElement.dataset.theme;
    document.documentElement.dataset.theme = 'light';
  });
  window.addEventListener('afterprint', () => {
    if (before) document.documentElement.dataset.theme = before;
    else delete document.documentElement.dataset.theme;
  });
}

/** Lebar mulai tata letak top bar satu baris (desktop). */
export const WIDE = '(min-width: 840px)';
/** Lebar maksimum nav rail menjadi bottom bar kapsul mengambang. */
export const BOTTOM = '(max-width: 760px)';

/**
 * Top bar & bottom bar mengambang (position: fixed) di atas konten, sehingga isi terlihat
 * lewat kaca saat menggulir. Variabel CSS:
 * - --appbar-h: tepi bawah top bar saat ini (semua offset gulir memakainya);
 * - --appbar-h0 / --bottombar-h: ukuran saat melebar, untuk padding konten.
 * Di HP, menggulir ke bawah membuat kedua bar menyusut (.mini): judul mengecil, baris
 * lompat bagian menyatu ke kapsul segmented, label bottom bar disembunyikan. Menggulir
 * ke atas atau fokus keyboard di bar melebarkannya lagi.
 */
function watchAppbar(bar: HTMLElement, rail: HTMLElement): void {
  const root = document.documentElement;
  const wide = matchMedia(WIDE);
  const bottom = matchMedia(BOTTOM);
  let mini = false;
  const measure = () => {
    const h = Math.round(bar.getBoundingClientRect().bottom);
    root.style.setProperty('--appbar-h', h + 'px');
    if (!mini) root.style.setProperty('--appbar-h0', h + 'px');
    const bb = bottom.matches && !mini ? Math.round(innerHeight - rail.getBoundingClientRect().top) : 0;
    if (!mini || !bottom.matches) root.style.setProperty('--bottombar-h', bb + 'px');
  };
  const setMini = (on: boolean) => {
    if (on === mini) return;
    mini = on;
    bar.classList.toggle('mini', on);
    rail.classList.toggle('mini', on);
    // lensa di bar menghitung ulang posisinya (isi bar berubah ukuran)
    document.dispatchEvent(new Event('lg:bar'));
  };
  // pengamatan pertama ResizeObserver memberi ukuran awal tanpa memaksa layout
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    ro.observe(rail);
  } else measure();
  addEventListener('resize', measure, { passive: true });
  const reset = () => {
    setMini(false);
    measure();
  };
  wide.addEventListener?.('change', reset);
  bottom.addEventListener?.('change', reset);

  // gulir terprogram (lompat bagian): bentuk bar dibekukan supaya scroll-padding yang dihitung
  // di awal (--appbar-h) tetap benar saat gulir halus selesai
  let hold = 0;
  document.addEventListener('lg:hold', () => (hold = performance.now() + 1200));
  addEventListener('scrollend', () => (hold = 0), { passive: true });
  let lastY = window.scrollY;
  /** satu-satunya jalan mengubah status ringkas: dari posisi gulir (src/core/compact.ts) */
  const apply = (dir: ScrollDir) => {
    const y = window.scrollY;
    lastY = y;
    // desktop lebar tidak pernah ringkas; jangan menyusut saat fokus keyboard ada di bar
    if (wide.matches) return setMini(false);
    const next = nextCompact(mini, y, dir);
    if (next && !mini && kbFocusIn()) return;
    setMini(next);
  };
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      const dy = y - lastY;
      if (performance.now() < hold) {
        lastY = y;
        return;
      }
      if (y < COMPACT_LEAVE) return apply('none');
      if (Math.abs(dy) < 8) return;
      apply(dy > 0 ? 'down' : 'up');
    },
    { passive: true },
  );
  // setelah ganti tab / rute / pulihkan gulir: hitung ulang dari posisi saja (bukan arah)
  document.addEventListener('lg:sync', () => apply('none'));
  const kbFocusIn = () => {
    const a = document.activeElement;
    return !!a && (bar.contains(a) || rail.contains(a)) && a.matches(':focus-visible');
  };
  const onFocus = (e: FocusEvent) => {
    if ((e.target as Element).matches(':focus-visible')) setMini(false);
  };
  bar.addEventListener('focusin', onFocus);
  rail.addEventListener('focusin', onFocus);
}

/** Panggil tepat sebelum gulir terprogram ke suatu bagian: top bar tidak berubah bentuk. */
export function holdChrome(): void {
  document.dispatchEvent(new Event('lg:hold'));
}

/**
 * Minta shell menghitung ulang status ringkas dari posisi gulir sekarang (setelah ganti tab,
 * rute, atau gulir terprogram yang memulihkan posisi). Tidak ada kode lain yang men-set
 * status ringkas langsung.
 */
export function syncChrome(): void {
  document.dispatchEvent(new Event('lg:sync'));
}

export function setChrome(v: ViewDef): void {
  $$('.navbtn').forEach((b) => {
    if (b.dataset.nav === v.nav) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  document.body.className = v.cls;
  // rute baru biasanya mulai dari atas; posisi akhirnya baru pasti di frame berikutnya
  requestAnimationFrame(syncChrome);
  const back = $('#backBtn');
  if (back) back.hidden = v.nav === 'beranda';
  const crumb = $('#crumb');
  if (crumb) crumb.innerHTML = `${icon(v.icon, { filled: true })}<b>${v.title}</b>`;
  document.title = v.nav === 'beranda' ? 'Lab Fisika · Rotasi, Keseimbangan, Elastisitas' : `${v.title} · Lab Fisika`;
}
