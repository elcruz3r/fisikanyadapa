/** Shell aplikasi: nav rail / bottom bar kapsul, top bar kaca mengambang, tombol tema. */
import { $, $$ } from '../core/dom';
import { barPhases, barStep, snapTarget } from '../core/barlayout';
import { BB_REST, BB_START, bbOpen, bottomBarState, type BBEvent } from '../core/bottombar';
import { nextCompact, type ScrollDir } from '../core/compact';
import { adapt, glassState, refract } from '../core/glass';
import { icon } from '../core/icons';
import { lens } from '../core/lens';
import { loadMotion, SPRING } from '../core/motion';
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
      `<a class="navbtn ${n.cls}${n.extra ? ' extra' : ''}" href="${href(...n.path)}" data-nav="${n.id}" data-lens-item="${n.id}">` +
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
  watchBottom(rail);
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
    // id rute aktif; bila itemnya tidak terlihat di bar ini (menu tambahan di HP) lensa
    // disembunyikan, bukan ditebak (revisi #5 §A2)
    activeId: () => rail.querySelector<HTMLElement>('.navbtn[aria-current="page"]')?.dataset.nav ?? null,
    part: (b) => (mobile.matches ? b : b.querySelector<HTMLElement>('.pill')!),
    drag: () => mobile.matches,
    pick: (b) => b.click(),
    arrows: true,
    attrs: ['aria-current'],
    // desktop: lensa = pil ikon persis; HP: kotak item menyusut 4 px (revisi #4 §3e)
    inset: () => (mobile.matches ? 4 : 0),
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
 * - --appbar-h: tepi bawah top bar mode besar (semua offset gulir memakainya). TIDAK
 *   berubah saat menggulir (revisi #4 §3f): konten lewat di balik kaca, halaman tidak goyang;
 * - --appbar-h0 / --bottombar-h: ukuran saat melebar, untuk padding konten.
 *
 * HP (revisi #4 §3, §3f): bentuk top bar = satu progres p ∈ [0, 1] (0 besar, 1 ringkas),
 * ditulis ke --p dan fasenya --pt/--pw/--pr (barlayout.ts) yang dipakai CSS untuk
 * opacity/lebar/transform pulau-pulau. Di rentang gulir 40 → 140 px p mengikuti jari; saat
 * gulir berhenti di tengah, p di-snap dengan pegas SPRING.bar. Di luar rentang status
 * ditentukan histeresis nextCompact() (gulir ke atas = besar) dan dicapai dengan pegas yang
 * sama. Lompatan terprogram tidak diinterpolasi. Reduced-motion: ganti keadaan + cross-fade
 * 120 ms. Fokus keyboard di bar = besar.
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
    // padding konten mengikuti bottom bar DIAM (48 px + margin + safe area); keadaan melebar
    // menumpuk di atas konten tanpa menggeser layout (revisi #4 §3e)
    const bb = bottom.matches
      ? Math.round(innerHeight - rail.getBoundingClientRect().top - (rail.offsetHeight - BB_REST))
      : 0;
    root.style.setProperty('--bottombar-h', bb + 'px');
  };
  const setMini = (on: boolean) => {
    if (on === mini) return;
    mini = on;
    bar.classList.toggle('mini', on);
    // lensa di bar menghitung ulang posisinya (isi bar berubah ukuran)
    document.dispatchEvent(new Event('lg:bar'));
  };

  /* ---- progres p ---- */
  let p = 0;
  let flight: { stop(): void } | null = null;
  let flightTo: 0 | 1 | null = null;
  const setP = (v: number) => {
    p = v;
    const ph = barPhases(Math.min(1, Math.max(0, v)));
    bar.style.setProperty('--p', v.toFixed(4));
    bar.style.setProperty('--pt', ph.t.toFixed(4));
    bar.style.setProperty('--pw', ph.w.toFixed(4));
    bar.style.setProperty('--pr', ph.r.toFixed(4));
    // keadaan diam (0/1): perubahan pil aktif boleh bertransisi CSS
    bar.classList.toggle('pinned', v === 0 || v === 1);
    setMini(v >= 0.5);
  };
  const stopFlight = () => {
    flight?.stop();
    flight = null;
    flightTo = null;
  };
  const springTo = (to: 0 | 1) => {
    if (flightTo === to) return;
    stopFlight();
    if (p === to) return;
    if (glassState().still) {
      setP(to);
      bar.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 120, easing: 'ease-out' });
      return;
    }
    flightTo = to;
    const from = p;
    void loadMotion().then((m) => {
      if (flightTo !== to) return;
      flight = m.animate(from, to, {
        type: 'spring',
        ...SPRING.bar,
        onUpdate: setP,
        onComplete: () => {
          flight = null;
          flightTo = null;
          setP(to);
        },
      });
    });
  };

  // pengamatan pertama ResizeObserver memberi ukuran awal tanpa memaksa layout
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    ro.observe(rail);
  } else measure();
  addEventListener('resize', measure, { passive: true });
  const reset = () => {
    stopFlight();
    setP(0);
    measure();
  };
  wide.addEventListener?.('change', reset);
  bottom.addEventListener?.('change', reset);

  /* ---- gulir ---- */
  // gulir terprogram (lompat bagian): bentuk bar dibekukan selama gulir, lalu langsung
  // dipegaskan ke keadaan akhir (tanpa interpolasi)
  let hold = 0;
  let lastY = window.scrollY;
  let ruleY = lastY;
  let rule = false;
  let lastDir: ScrollDir = 'none';
  let idle: ReturnType<typeof setTimeout> | undefined;
  const kbFocusIn = () => {
    const a = document.activeElement;
    return !!a && (bar.contains(a) || rail.contains(a)) && a.matches(':focus-visible');
  };
  /** histeresis revisi #3 (nextCompact): arah dihitung per ≥ 8 px */
  const ruleAt = (y: number, force = false): boolean => {
    const dy = y - ruleY;
    if (force || Math.abs(dy) >= 8 || y < 60) {
      rule = nextCompact(rule, y, force ? 'none' : dy > 0 ? 'down' : dy < 0 ? 'up' : 'none');
      ruleY = y;
    }
    return rule && !kbFocusIn();
  };
  /** hitung ulang dari posisi saja lalu pegaskan (ganti tab/rute, lompatan selesai) */
  const settle = () => {
    const y = window.scrollY;
    lastY = ruleY = y;
    if (wide.matches) return reset();
    springTo(ruleAt(y, true) ? 1 : 0);
  };
  const snap = () => {
    if (wide.matches || flight || performance.now() < hold) return;
    if (p > 0 && p < 1) springTo(snapTarget(p, lastDir));
  };
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      if (wide.matches) return;
      if (performance.now() < hold) {
        lastY = ruleY = y;
        return;
      }
      if (y !== lastY) lastDir = y > lastY ? 'down' : 'up';
      const want = ruleAt(y);
      if (glassState().still) {
        lastY = y;
        return springTo(want ? 1 : 0);
      }
      const s = barStep(p, y, lastY, want);
      lastY = y;
      if (s.spring !== undefined) springTo(s.spring);
      else if (s.p !== p) {
        stopFlight();
        setP(s.p);
      }
      clearTimeout(idle);
      idle = setTimeout(snap, 120);
    },
    { passive: true },
  );
  addEventListener(
    'scrollend',
    () => {
      if (hold) {
        hold = 0;
        return settle();
      }
      snap();
    },
    { passive: true },
  );
  document.addEventListener('lg:hold', () => (hold = performance.now() + 1200));
  document.addEventListener('lg:sync', settle);
  const onFocus = (e: FocusEvent) => {
    if ((e.target as Element).matches(':focus-visible')) springTo(0);
  };
  bar.addEventListener('focusin', onFocus);
  rail.addEventListener('focusin', onFocus);
  setP(0);
}

/**
 * Bottom bar HP gepeng ↔ melebar (revisi #4 §3e, src/core/bottombar.ts). --bb ∈ [0, 1]
 * menggerakkan tinggi kapsul 48 → 64 px (dan sedikit lebar), ikon 22 → 24 px, ruang label;
 * lensa ikut berubah ukuran pada frame yang sama (ResizeObserver item). Melebar: kapsul
 * dulu (pegas sedikit memantul), label menyusul (fade + naik 4 px, stagger 15 ms). Kembali
 * diam: label pudar dulu, baru kapsul menyusut. Reduced-motion: cross-fade 120 ms.
 */
function watchBottom(rail: HTMLElement): void {
  const bottom = matchMedia(BOTTOM);
  let st = BB_START;
  let v = 0;
  let flight: { stop(): void } | null = null;
  let tick: ReturnType<typeof setTimeout> | undefined;
  let shrink: ReturnType<typeof setTimeout> | undefined;
  const setV = (x: number) => {
    v = x;
    rail.style.setProperty('--bb', x.toFixed(4));
  };
  const go = (open: boolean) => {
    flight?.stop();
    flight = null;
    clearTimeout(shrink);
    const to = open ? 1 : 0;
    const run = () => {
      if (glassState().still) {
        setV(to);
        rail.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 120, easing: 'ease-out' });
        return;
      }
      void loadMotion().then((m) => {
        if (bbOpen(st) !== open) return;
        flight?.stop();
        flight = m.animate(v, to, {
          type: 'spring',
          ...(open ? SPRING.lens : SPRING.absorb),
          onUpdate: setV,
          onComplete: () => (flight = null),
        });
      });
    };
    rail.classList.toggle('labels', open);
    if (open || glassState().still) run();
    else shrink = setTimeout(run, 90); // label pudar dulu
  };
  const send = (ev: BBEvent) => {
    if (!bottom.matches) return;
    const was = bbOpen(st);
    st = bottomBarState(st, ev, performance.now());
    if (bbOpen(st) !== was) go(bbOpen(st));
    clearTimeout(tick);
    if (st.s === 'linger') tick = setTimeout(() => send('tick'), Math.max(0, st.until - performance.now()) + 5);
  };
  // melebar seketika saat disentuh: label sudah terlihat saat lensa diseret
  rail.addEventListener('pointerdown', () => send('down'), { capture: true });
  addEventListener('pointerup', () => st.s === 'active' && send('up'));
  addEventListener('pointercancel', () => st.s === 'active' && send('up'));
  rail.addEventListener('focusin', (e) => {
    if ((e.target as Element).matches(':focus-visible')) send('focus');
  });
  rail.addEventListener('focusout', (e) => {
    if (!rail.contains(e.relatedTarget as Node | null)) send('blur');
  });
  // urutan stagger label (15 ms per item)
  $$<HTMLElement>('.navbtn:not(.extra)', rail).forEach((b, i) => b.style.setProperty('--i', String(i)));
  bottom.addEventListener?.('change', () => {
    flight?.stop();
    clearTimeout(tick);
    clearTimeout(shrink);
    st = BB_START;
    rail.classList.remove('labels');
    setV(0);
  });
  setV(0);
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
