/**
 * Halaman materi (dipakai ketiga materi): hero + dua tab.
 *   Materi  : peta subtopik → konsep → rumus → lab
 *   Latihan : ringkasan progres → bank soal → latihan acak → kuis (dirender saat pertama dibuka)
 *
 * URL (tautan lama tetap jalan):
 *   #/rotasi                  tab terakhir (bawaan Materi)
 *   #/rotasi/materi           #/rotasi/konsep · #/rotasi/rumus · #/rotasi/lab/<id>
 *   #/rotasi/latihan          #/rotasi/soal · #/rotasi/soal/<id> · #/rotasi/kuis
 *                             #/rotasi/acak · #/rotasi/acak/<genId>/<seed>
 */
import { loadTopic, type TopicBundle } from '../content';
import { topicById, type TopicId, type TopicMeta } from '../content/topics';
import { FORMAT_NAME, type LabDef } from '../content/types';
import { $, $$, coalesce, esc, onCleanup, reducedMotion, toast } from '../core/dom';
import { icon, type IconName } from '../core/icons';
import { lens } from '../core/lens';
import { pillLayout } from '../core/barlayout';
import { HOLD } from '../core/gesture';
import { shapeSVG } from '../core/shapes';
import { rt } from '../core/tex';
import { secHead } from '../core/ui';
import { progress } from '../progress';
import { randomSeed } from '../quiz/rng';
import { href, parseHash } from '../router';
import { mountAcak, type AcakController } from './acak';
import { mountBank, type BankController } from './bank';
import { subStats, subSummaryHtml } from './progsum';
import { mountQuiz } from './quizrun';
import { holdChrome, syncChrome } from './shell';
import { swapJump } from './jumpnav';
import { symBtn, wireSym, withSymPanel } from './simbol';
import { turunanList, wireTurunan } from './turunan';

type Tab = 'materi' | 'latihan';
const TAB_OF: Record<string, Tab> = {
  materi: 'materi',
  konsep: 'materi',
  rumus: 'materi',
  lab: 'materi',
  turunan: 'materi',
  latihan: 'latihan',
  soal: 'latihan',
  acak: 'latihan',
  kuis: 'latihan',
};
const SECTION: Record<string, string> = {
  konsep: '#tp-peta',
  rumus: '#tp-rumus',
  lab: '#tp-lab',
  soal: '#tp-soal',
  acak: '#tp-acak',
  kuis: '#tp-kuis',
};

interface Page {
  /** Tangani path; kembalikan true bila posisi scroll sudah diatur. */
  handle(path: string[], fresh: boolean): boolean;
}
let page: Page | null = null;

export async function render(el: HTMLElement, path: string[]): Promise<boolean> {
  const t = topicById(path[0])!;
  el.innerHTML = `<p class="empty">${icon('autorenew', { cls: 'spin' })}<br>Memuat materi…</p>`;
  const bundle = await loadTopic(t.id as TopicId);
  page = buildPage(el, t, bundle);
  onCleanup(() => {
    page = null;
    delete el.dataset.topic;
    delete el.dataset.tab;
  });
  return page.handle(path, true);
}

export function update(el: HTMLElement, path: string[]): boolean {
  if (el.dataset.topic !== path[0] || !page) return false;
  if (!page.handle(path, false)) window.scrollTo({ top: 0 });
  return true;
}

/** Kunci item accordion tabel rumus lengkap (bukan subtopik). */
const RUMUS_ITEM = '_rumus';

/** Satu item accordion: header berupa tombol, panel region yang isinya dirender saat pertama dibuka. */
function accItem(id: string, ic: IconName, title: string, meta: string): string {
  return `<div class="acc-item" data-acc="${id}" id="acc-${id}">
    <h3 class="acc-h"><button type="button" id="acc-b-${id}" aria-expanded="false" aria-controls="acc-p-${id}">
      <span class="acc-ic">${icon(ic)}</span><span class="acc-t"><b>${title}</b><span class="acc-m">${meta}</span></span><span class="acc-chev">${icon('keyboard_arrow_down')}</span>
    </button></h3>
    <div class="acc-p" id="acc-p-${id}" role="region" aria-labelledby="acc-b-${id}"><div class="acc-in"></div></div>
  </div>`;
}

function buildPage(el: HTMLElement, t: TopicMeta, { content: c, labs, gens }: TopicBundle): Page {
  const subName = Object.fromEntries(c.subs.map((s) => [s.id, s.name]));
  const forms = new Set(c.examples.map((e) => e.form));
  const best = progress.bestScore(t.id);
  const konsepSubs = new Set(c.konsep.map((k) => k.sub));
  const labOf = (sub: string) => labs.find((l) => l.subs?.includes(sub));
  const count = (sub: string) => c.examples.filter((e) => e.sub === sub).length;

  el.dataset.topic = t.id;
  el.innerHTML = `
  <section class="hero">
    <div>
      <div class="eyebrow">Materi ${t.no} · Fase F</div>
      <h1>${esc(t.name)}</h1>
      <p class="sub">${rt(c.intro)}</p>
      <div class="row hero-stats">
        <div class="stat"><b>${c.examples.length}</b><span>contoh soal</span></div>
        <div class="stat"><b>${c.subs.length}</b><span>subtopik</span></div>
        <div class="stat"><b>${labs.length}</b><span>lab interaktif</span></div>
        <div class="stat"><b>${forms.size}</b><span>format soal</span></div>
        ${best != null ? `<div class="stat"><b>${best}</b><span>skor kuis terbaik</span></div>` : ''}
      </div>
      <div class="row hero-cta">
        <a class="btn fill" href="${href(t.id, 'konsep')}" data-in>${icon('menu_book')}Mulai dari konsep</a>
        <a class="btn tonal" href="${href(t.id, 'latihan')}" data-in>${icon('edit_note')}Latihan soal</a>
      </div>
    </div>
    <div class="hero-art">${shapeSVG(t.shape)}<div class="hero-ic">${icon(t.icon)}</div></div>
  </section>

  <div class="tp-panel" role="tabpanel" id="pn-materi" aria-labelledby="tab-materi">
    <section class="sec" id="tp-peta">
      <div class="sec-h acc-head"><div><div class="eyebrow">Peta materi</div><h2>Subtopik</h2></div><p>Buka subtopik untuk membaca konsep, rumus terkait, dan lab, lalu latih dengan soal-soalnya.</p><button class="btn text sm" type="button" id="acc-all">${icon('unfold_more')}<span>Buka semua</span></button></div>
      <div class="acc" id="acc">${c.subs.map((s) => accItem(s.id, s.icon ?? 'category', esc(s.name), `<span>${count(s.id)} soal</span><span class="acc-st" data-st="${s.id}"></span>`)).join('')}</div>
    </section>

    <section class="sec" id="tp-rumus">
      ${secHead('Tabel rumus', 'Semua rumus di satu tempat', 'Besaran, simbol, rumus, satuan SI, dan dimensi. Rumus tiap subtopik juga ada di dalam accordion di atas.')}
      <div class="acc">${accItem(RUMUS_ITEM, 'function', `Semua rumus (${c.rumus.length})`, `<span>Besaran, simbol, rumus, satuan SI, dimensi</span>`)}</div>
    </section>

    <section class="sec" id="tp-lab">
      ${secHead('Lab interaktif', 'Coba sendiri', 'Seret, geser slider, jalankan simulasi. Angka di panel rumus ikut berubah.')}
      <div class="labtabs" role="tablist" aria-label="Pilih lab">${labs
        .map(
          (l, i) =>
            `<button type="button" role="tab" id="labtab-${l.id}" aria-controls="lab-host" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-lab="${l.id}">${icon(l.icon)}<span>${esc(l.title)}</span></button>`,
        )
        .join('')}</div>
      <p class="lab-desc" id="lab-desc"></p>
      <div id="lab-host" role="tabpanel" aria-live="off"><p class="empty">${icon('science')}<br>Lab dimuat saat bagian ini terlihat.</p></div>
    </section>

    <section class="card tp-next">
      <div><h3>Siap berlatih?</h3><p>Kerjakan soal bank dengan pembahasan lengkap atau uji dirimu dengan kuis. Progres tersimpan otomatis.</p></div>
      <a class="btn fill" href="${href(t.id, 'latihan')}" data-in>${icon('edit_note')}Buka tab Latihan</a>
    </section>
    <a class="fab" href="${href(t.id, 'latihan')}" data-in hidden>${icon('edit_note')}<span>Latihan</span></a>
  </div>

  <div class="tp-panel" role="tabpanel" id="pn-latihan" aria-labelledby="tab-latihan" hidden></div>`;

  /* ---------- tab (segmented + lompat bagian ada di top bar shell) ---------- */
  let tab: Tab | null = null;
  const scrollOf: Partial<Record<Tab, number>> = {};
  const bar = $('#appbar')!;
  const tabsSlot = $('#ab-tabs', bar)!;
  const jumpSlot = $('#ab-jump', bar)!;
  tabsSlot.innerHTML = `<div class="tp-tabs" role="tablist" aria-label="Bagian materi">
      <button type="button" role="tab" id="tab-materi" aria-controls="pn-materi" data-tab="materi" data-lens-item="materi" aria-label="Materi">${icon('menu_book')}<span>Materi</span></button>
      <button type="button" role="tab" id="tab-latihan" aria-controls="pn-latihan" data-tab="latihan" data-lens-item="latihan" aria-label="Latihan">${icon('edit_note')}<span>Latihan</span></button>
    </div>`;
  jumpSlot.innerHTML = `<nav class="jump" aria-label="Lompat ke bagian" data-for="materi">
      <a href="#tp-peta" data-jump data-lens-item="tp-peta" aria-label="Subtopik">${icon('category')}<span class="jl">Subtopik</span></a>
      <a href="#tp-rumus" data-jump data-lens-item="tp-rumus" aria-label="Rumus">${icon('function')}<span class="jl">Rumus</span></a>
      <a href="#tp-lab" data-jump data-lens-item="tp-lab" aria-label="Lab">${icon('science')}<span class="jl">Lab</span></a>
    </nav>
    <nav class="jump" aria-label="Lompat ke bagian" data-for="latihan" hidden>
      <a href="#tp-progres" data-jump data-lens-item="tp-progres" aria-label="Progres">${icon('monitoring')}<span class="jl">Progres</span></a>
      <a href="#tp-soal" data-jump data-lens-item="tp-soal" aria-label="Bank soal">${icon('list_alt')}<span class="jl">Bank soal</span></a>
      <a href="#tp-acak" data-jump data-lens-item="tp-acak" aria-label="Acak">${icon('shuffle')}<span class="jl">Acak</span></a>
      <a href="#tp-kuis" data-jump data-lens-item="tp-kuis" aria-label="Kuis">${icon('quiz')}<span class="jl">Kuis</span></a>
    </nav>`;
  // pulau 1: lensa geser di segmented. Pulau 2 (link bagian, revisi #4 §3b): kaca + lensa
  // yang sama, digerakkan scroll-spy (aria-current); ketuk/seret lensa = lompat ke bagian
  const lenses = [
    ...$$<HTMLElement>('.jump[data-for]', bar).map((nav) =>
      lens(nav, {
        activeId: () => nav.querySelector('a[aria-current]')?.getAttribute('data-lens-item') ?? null,
        drag: () => true,
        pick: (a) => scrollToSel(a.getAttribute('href')!),
        attrs: ['aria-current', 'hidden'],
        lean: true,
      }),
    ),
    lens($('.tp-tabs', bar)!, {
      activeId: () => bar.querySelector<HTMLElement>('.tp-tabs [aria-selected="true"]')?.dataset.tab ?? null,
      drag: () => true,
      pick: (b) => b.click(),
      attrs: ['aria-selected'],
      lean: true,
    }),
  ];
  wireSym(el, t.id);
  const openTurunan = wireTurunan(el, (id) => c.turunan.find((d) => d.id === id));
  const fab = $<HTMLElement>('.fab', el)!;
  void document.fonts?.ready.then(() => pills());

  /* tekan lama pada segmented ikon (ringkas HP): tooltip kaca berisi nama tab di bawah jari */
  const tabsEl = $<HTMLElement>('.tp-tabs', bar)!;
  let tip: HTMLElement | null = null;
  let tipT = 0;
  const tipOff = () => {
    clearTimeout(tipT);
    tip?.remove();
    tip = null;
  };
  const tipAt = (b: HTMLElement | null) => {
    if (!b) return;
    tip ??= Object.assign(document.createElement('div'), { className: 'ab-tip glass lg-thick' });
    tip.setAttribute('aria-hidden', 'true');
    tip.textContent = b.getAttribute('aria-label') ?? '';
    const r = b.getBoundingClientRect();
    Object.assign(tip.style, { left: `${r.left + r.width / 2}px`, top: `${r.bottom + 8}px` });
    if (!tip.isConnected) document.body.append(tip);
  };
  tabsEl.addEventListener('pointerdown', (e) => {
    if (!bar.classList.contains('mini') || e.pointerType === 'mouse') return;
    const b = (e.target as Element).closest<HTMLElement>('[role=tab]');
    tipT = window.setTimeout(() => tipAt(tabsEl.querySelector<HTMLElement>('[role=tab].lg-over') ?? b), HOLD);
  });
  tabsEl.addEventListener('pointermove', () => {
    if (tip) tipAt(tabsEl.querySelector<HTMLElement>('[role=tab].lg-over'));
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) tabsEl.addEventListener(ev, tipOff);
  onCleanup(tipOff);

  /** Tinggi top bar (lihat shell.ts). */
  const appbarH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--appbar-h')) || 0;
  const barTop = () => {
    // posisi scroll saat awal panel tepat di bawah top bar
    const hero = $('.hero', el)!;
    return Math.max(0, hero.getBoundingClientRect().bottom + window.scrollY - appbarH());
  };

  const setTab = (next: Tab, opts: { focus?: boolean; restore?: boolean; user?: boolean } = {}) => {
    if (next === tab) return;
    const prev = tab;
    if (prev) scrollOf[prev] = window.scrollY;
    tab = next;
    el.dataset.tab = next;
    bar.dataset.tab = next;
    $$<HTMLButtonElement>('[role=tab][data-tab]', bar).forEach((b) => {
      const on = b.dataset.tab === next;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && opts.focus) b.focus();
    });
    // pulau 2: set link berganti dengan transisi lebar kapsul
    swapJump(
      jumpSlot,
      prev ? $<HTMLElement>(`.jump[data-for="${prev}"]`, bar) : null,
      $<HTMLElement>(`.jump[data-for="${next}"]`, bar)!,
      next === 'latihan' ? 1 : -1,
    );
    for (const id of ['materi', 'latihan'] as const) {
      const pn = $<HTMLElement>('#pn-' + id, el)!;
      pn.hidden = id !== next;
      pn.classList.remove('in-l', 'in-r');
      if (id === next && prev) {
        void pn.offsetWidth;
        pn.classList.add(next === 'latihan' ? 'in-r' : 'in-l');
      }
    }
    if (next === 'latihan') ensureLatihan();
    progress.update((d) => {
      d.ui.tab[t.id] = next;
    });
    if (opts.user) history.replaceState(null, '', href(t.id, next));
    if (opts.restore && prev) {
      const y = scrollOf[next];
      const top = barTop();
      // tab yang belum dikunjungi: tepat di bawah hero (atau tetap, bila belum melewatinya).
      // pakai posisi yang dicatat sebelum panel ditukar: setelah ditukar, halaman bisa
      // memendek sesaat dan browser sudah menjepit scrollY
      window.scrollTo({ top: y != null && y > top ? y : Math.min(scrollOf[prev] ?? 0, top), behavior: 'instant' });
    }
    // gulir dipulihkan dulu, baru status ringkas dihitung ulang dari posisi itu (bukan dari
    // arah lompatannya): Materi → Latihan → Materi selalu kembali ke bentuk bar yang sama
    syncChrome();
    // baca posisi di frame berikutnya: tidak memaksa layout saat tab sedang dirender
    requestAnimationFrame(() => {
      updateFab();
      watchSpy();
      pills();
    });
  };

  const onBarClick = (e: Event) => {
    const target = e.target as Element;
    const b = target.closest<HTMLButtonElement>('[role=tab][data-tab]');
    if (b) setTab(b.dataset.tab as Tab, { restore: true, user: true });
    const j = target.closest<HTMLAnchorElement>('a[data-jump]');
    if (j) {
      e.preventDefault();
      scrollToSel(j.getAttribute('href')!);
    }
  };
  bar.addEventListener('click', onBarClick);
  onCleanup(() => {
    bar.removeEventListener('click', onBarClick);
    lenses.forEach((l) => l.destroy());
    tabsSlot.innerHTML = '';
    jumpSlot.innerHTML = '';
    delete bar.dataset.tab;
  });
  $('.tp-tabs', bar)!.addEventListener('keydown', (e) => {
    const order: Tab[] = ['materi', 'latihan'];
    const i = order.indexOf(tab ?? 'materi');
    const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: 1 }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    setTab(order[(k + 2) % 2], { focus: true, restore: true, user: true });
  });

  /* ---------- FAB "Latihan" di akhir tab Materi (HP) ---------- */
  let fabRaf = 0;
  const updateFab = () => {
    const lab = $('#tp-lab', el);
    fab.hidden = !(tab === 'materi' && lab && lab.getBoundingClientRect().top < window.innerHeight * 0.6);
    // kontrol lab (kapsul kaca menempel) naik di atas FAB; kelas, bukan :has() yang mahal
    el.classList.toggle('fab-on', !fab.hidden);
  };
  /**
   * Scroll-spy (IntersectionObserver): pita 1 px tepat di bawah top bar. Bagian yang
   * memotong pita = bagian yang sedang dibaca → aria-current + titik aksen di pulau 2.
   * Bagian yang turun melewati pita (gulir ke atas) menyerahkan tanda ke bagian sebelumnya.
   * Di ujung halaman, bagian terakhir yang terlihat yang ditandai.
   */
  const navOf = (k: Tab | null) => (k ? $<HTMLElement>(`.jump[data-for="${k}"]`, bar) : null);
  const linksOf = (nav: HTMLElement) => $$<HTMLAnchorElement>('a[data-jump]', nav);
  const setCur = (nav: HTMLElement, cur: HTMLAnchorElement | null) => {
    if (cur === nav.querySelector('a[aria-current]')) return;
    for (const a of linksOf(nav)) {
      if (a === cur) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
    pills();
  };
  /**
   * Mode ringkas HP (revisi #4 §3b): lebar teks tiap link (--tw), teks yang muat di pil aktif
   * (--ta), dan lebar kapsul ringkas (--jw) dari pillLayout(); CSS menginterpolasi dengan --pw.
   */
  const pills = () => {
    const nav = navOf(tab);
    if (!nav || !nav.offsetWidth) return;
    const links = linksOf(nav);
    // lebar teks asli (Range, bukan kotak yang sedang dibatasi max-width), dibulatkan ke atas
    // supaya teks subpiksel tidak terpotong elipsis
    const range = document.createRange();
    const items = links.map((a) => {
      const j = a.querySelector('.jl');
      if (!j) return { tw: 0 };
      range.selectNodeContents(j);
      return { tw: Math.ceil(range.getBoundingClientRect().width) };
    });
    const cs = getComputedStyle(bar);
    const inner = bar.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const l = pillLayout(
      items,
      links.findIndex((a) => a.hasAttribute('aria-current')),
      inner - 92 - 8,
    );
    links.forEach((a, i) => {
      a.style.setProperty('--tw', `${items[i].tw}px`);
      a.style.setProperty('--ta', `${l.text[i]}px`);
    });
    jumpSlot.style.setProperty('--jw', `${l.total}px`);
  };
  /**
   * Lompatan gulir sedang berjalan: lensa langsung ke link tujuan, scroll-spy diabaikan
   * sampai gulir selesai (tanpa bolak-balik melewati bagian di antaranya), lalu dihitung ulang.
   */
  let spyHold = 0;
  let holdT = 0;
  const releaseSpy = () => {
    if (!spyHold) return;
    spyHold = 0;
    clearTimeout(holdT);
    removeEventListener('scrollend', releaseSpy);
    watchSpy();
  };
  const holdSpy = (sel: string) => {
    const nav = navOf(tab);
    const a = nav && linksOf(nav).find((x) => x.getAttribute('href') === sel);
    if (!nav || !a) return;
    setCur(nav, a);
    spyHold = 1;
    clearTimeout(holdT);
    holdT = window.setTimeout(releaseSpy, 1200);
    addEventListener('scrollend', releaseSpy, { once: true });
  };
  onCleanup(() => {
    clearTimeout(holdT);
    removeEventListener('scrollend', releaseSpy);
  });
  const linkFor = new Map<Element, HTMLAnchorElement>();
  let io: IntersectionObserver | null = null;
  const watchSpy = () => {
    io?.disconnect();
    linkFor.clear();
    if (typeof IntersectionObserver === 'undefined') return;
    const lim = Math.round(appbarH() + 32);
    io = new IntersectionObserver(
      (ents) => {
        const nav = navOf(tab);
        if (!nav || spyHold) return;
        for (const e of ents) {
          const a = linkFor.get(e.target);
          if (!a || !nav.contains(a)) continue;
          if (e.isIntersecting) setCur(nav, a);
          else if (a.hasAttribute('aria-current') && e.boundingClientRect.top > lim) {
            const ls = linksOf(nav);
            setCur(nav, ls[ls.indexOf(a) - 1] ?? null);
          }
        }
      },
      { rootMargin: `-${lim}px 0px -${Math.max(0, window.innerHeight - lim - 1)}px 0px` },
    );
    const nav = navOf(tab);
    if (!nav) return;
    for (const a of linksOf(nav)) {
      const sec = $(a.getAttribute('href')!, el);
      if (!sec) continue;
      linkFor.set(sec, a);
      io.observe(sec);
    }
  };
  let atEnd = false;
  const spyEnd = () => {
    if (spyHold) return;
    const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (end === atEnd) return;
    atEnd = end;
    const nav = navOf(tab);
    if (!nav) return;
    if (!end) return watchSpy(); // keluar dari ujung: hitung ulang dari pita
    let last: HTMLAnchorElement | null = null;
    for (const a of linksOf(nav)) {
      const top = $(a.getAttribute('href')!, el)?.getBoundingClientRect().top;
      if (top !== undefined && top < window.innerHeight) last = a;
    }
    if (last) setCur(nav, last);
  };
  const onScroll = () => {
    if (fabRaf) return;
    fabRaf = requestAnimationFrame(() => {
      fabRaf = 0;
      updateFab();
      spyEnd();
    });
  };
  // pita mengikuti tinggi top bar (normal ↔ ringkas) & ukuran jendela
  const respy = () =>
    requestAnimationFrame(() => {
      watchSpy();
      pills();
    });
  document.addEventListener('lg:bar', respy);
  window.addEventListener('resize', respy, { passive: true });
  const moreRo =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver((ents) => {
          for (const e of ents) {
            const nav = e.target as HTMLElement;
            // HP mode besar: link yang tidak muat digulir mendatar, tepi kanan memudar;
            // gulir cepat = gulir baris, tahan dulu = seret lensa (gesture.ts)
            const more = nav.scrollWidth > nav.clientWidth + 1;
            nav.classList.toggle('more', more);
            nav.classList.toggle('lg-scroll-x', more);
          }
        })
      : null;
  $$<HTMLElement>('.jump[data-for]', bar).forEach((n) => moreRo?.observe(n));
  onCleanup(() => {
    io?.disconnect();
    moreRo?.disconnect();
    document.removeEventListener('lg:bar', respy);
    window.removeEventListener('resize', respy);
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  onCleanup(() => {
    window.removeEventListener('scroll', onScroll);
    cancelAnimationFrame(fabRaf);
  });

  /* ---------- tab Latihan (dirender malas) ---------- */
  let bank: BankController | null = null;
  let acak: AcakController | null = null;
  const ensureLatihan = () => {
    if (bank) return;
    const pn = $('#pn-latihan', el)!;
    pn.innerHTML = `
    <section class="sec" id="tp-progres">
      ${secHead('Progres', 'Sejauh mana kamu?', 'Dihitung dari soal bank yang kamu coba dan jawaban kuis. Data hanya tersimpan di browser ini.')}
      <div class="card ps" id="ps-box"></div>
    </section>
    <section class="sec" id="tp-soal">
      ${secHead('Bank soal', 'Semua bentuk soal', `${c.examples.length} contoh dengan pembahasan lengkap gaya buku: Diketahui → Ditanya → Gambar → Jawab → Jawaban akhir → Cek cepat. Format: ${[...forms].map((f) => FORMAT_NAME[f]).join(', ')}.`)}
      <div id="bank"></div>
    </section>
    <section class="sec" id="tp-acak">
      ${secHead('Latihan acak', 'Satu soal, angka baru setiap kali', `${gens.length} jenis soal dengan angka acak, tanpa batas. Pilih subtopik dan level, periksa jawaban, lalu lanjut dengan soal baru (tombol N).`)}
      <div id="acak"></div>
    </section>
    <section class="sec" id="tp-kuis">
      ${secHead('Kuis', `Uji pemahaman ${esc(t.short.toLowerCase())}`, 'Soal dibuat acak dari generator. Jawaban diperiksa otomatis dengan toleransi ±1%.')}
      <div id="quiz"></div>
    </section>`;
    const psBox = $('#ps-box', pn)!;
    const paintSummary = () => (psBox.innerHTML = subSummaryHtml(subStats(c, gens, progress.data)));
    paintSummary();
    const paintSoon = coalesce(paintSummary);
    const off = progress.on('change', paintSoon);
    onCleanup(() => {
      off();
      paintSoon.cancel();
    });
    bank = mountBank($('#bank', pn)!, c, {
      hasKonsep: (sub) => konsepSubs.has(sub),
      labFor: labOf,
      onKonsep: (sub) => go(href(t.id, 'konsep', sub)),
      onLab: (id) => go(href(t.id, 'lab', id)),
      mirip: (id) => c.mirip?.[id],
      onMirip: (genId) => go(href(t.id, 'acak', genId, String(randomSeed()))),
    });
    acak = mountAcak($('#acak', pn)!, {
      topic: t.id,
      gens,
      subs: c.subs,
      onKonsep: (sub) => go(href(t.id, 'konsep', sub)),
    });
    mountQuiz($('#quiz', pn)!, {
      key: t.id,
      gens,
      subNames: subName,
      onSub: (sub) => go(href(t.id, 'konsep', sub)),
    });
  };

  /* ---------- accordion subtopik ---------- */
  const panelHtml = (sub: string): string => {
    if (sub === RUMUS_ITEM)
      return `<a class="acc-lab" href="${href('rumus')}">${icon('print')}Ringkasan rumus ketiga materi, siap cetak${icon('arrow_forward')}</a><div class="tbl-wrap"><table class="tbl"><thead><tr><th scope="col">Besaran</th><th scope="col">Simbol</th><th scope="col">Rumus</th><th scope="col">Satuan SI</th><th scope="col">Dimensi</th></tr></thead><tbody>${c.rumus
        .map(
          (r) =>
            `<tr>${r.map((x, i) => (i === 0 ? `<th scope="row">${rt(x)}${symBtn(x, c.rumusSyms[x])}</th>` : `<td>${rt(x)}</td>`)).join('')}</tr>`,
        )
        .join('')}</tbody></table></div>`;
    const ks = c.konsep.filter((k) => k.sub === sub);
    const rows = c.rumus.filter((r) => c.rumusSub[r[0]] === sub);
    const lab = labOf(sub);
    return `<div class="acc-ks">${ks
      .map(
        (k) =>
          `<article class="kc kc-in"><div class="ic">${icon(k.icon)}</div><h4>${esc(k.title)}</h4>${withSymPanel(rt(k.html), k.syms, t.id)}</article>`,
      )
      .join('')}</div>
      ${turunanList(c.turunan.filter((d) => d.sub === sub))}
      ${
        rows.length
          ? `<div class="acc-rumus"><h4>${icon('function')}Rumus terkait</h4><div class="tbl-wrap"><table class="tbl tbl-mini"><thead><tr><th scope="col">Besaran</th><th scope="col">Rumus</th><th scope="col">Satuan</th></tr></thead><tbody>${rows
              .map(
                (r) =>
                  `<tr><th scope="row">${rt(r[0])}${symBtn(r[0], c.rumusSyms[r[0]])}</th><td>${rt(r[2])}</td><td>${rt(r[3])}</td></tr>`,
              )
              .join('')}</tbody></table></div></div>`
          : ''
      }
      <div class="acc-foot">
        ${lab ? `<a class="acc-lab" href="${href(t.id, 'lab', lab.id)}" data-in>${icon('science')}Coba di lab: ${esc(lab.title)}${icon('arrow_forward')}</a>` : '<span></span>'}
        <button class="btn tonal" type="button" data-latihan-sub="${sub}">${icon('edit_note')}Latihan soal subtopik ini (${count(sub)})${icon('arrow_forward')}</button>
      </div>`;
  };
  const items = () => $$<HTMLElement>('.acc-item', el);
  const subItems = () => items().filter((x) => x.dataset.acc !== RUMUS_ITEM);
  const isOpen = (it: HTMLElement) => it.classList.contains('open');
  const saveOpen = () =>
    progress.update((d) => {
      d.ui.open[t.id] = items()
        .filter(isOpen)
        .map((x) => x.dataset.acc!);
    });
  const paintAll = () => {
    const all = subItems();
    const anyClosed = all.some((x) => !isOpen(x));
    const b = $('#acc-all', el)!;
    b.innerHTML = `${icon(anyClosed ? 'unfold_more' : 'unfold_less')}<span>${anyClosed ? 'Buka semua' : 'Tutup semua'}</span>`;
  };
  const setOpen = (it: HTMLElement, open: boolean, o: { save?: boolean; reveal?: boolean } = {}) => {
    const inner = $('.acc-in', it)!;
    if (open && !inner.dataset.ready) {
      inner.innerHTML = `<div class="acc-body">${panelHtml(it.dataset.acc!)}</div>`;
      inner.dataset.ready = '1';
    }
    it.classList.toggle('open', open);
    $('.acc-h button', it)!.setAttribute('aria-expanded', String(open));
    if (o.save !== false) saveOpen();
    paintAll();
    if (open && o.reveal) {
      const top = $('.acc-h', it)!.getBoundingClientRect().top;
      if (top < appbarH() || top > window.innerHeight * 0.55) it.scrollIntoView({ block: 'start' });
    }
  };
  const paintStudied = () => {
    const st = new Set(progress.data.studied);
    for (const s of c.subs) {
      const ex = c.examples.filter((e) => e.sub === s.id);
      const n = ex.filter((e) => st.has(e.id)).length;
      const box = $(`[data-st="${s.id}"]`, el);
      if (box) box.textContent = n ? `${n}/${ex.length} dipelajari` : '';
    }
  };
  paintStudied();
  const paintStudiedSoon = coalesce(paintStudied);
  const offStudied = progress.on('change', paintStudiedSoon);
  onCleanup(() => {
    offStudied();
    paintStudiedSoon.cancel();
  });
  for (const id of progress.data.ui.open[t.id] ?? []) {
    const it = $<HTMLElement>(`.acc-item[data-acc="${CSS.escape(id)}"]`, el);
    if (it) setOpen(it, true, { save: false });
  }
  paintAll();
  $('#acc-all', el)!.addEventListener('click', () => {
    const all = subItems();
    const open = all.some((x) => !isOpen(x));
    all.forEach((x) => setOpen(x, open, { save: false }));
    saveOpen();
  });

  /* ---------- navigasi di dalam halaman ---------- */
  const scrollToSel = (sel: string) => {
    holdChrome();
    holdSpy(sel);
    $(sel, el)?.scrollIntoView({ block: 'start' });
  };
  const showKonsep = (sub: string) => {
    const it = $<HTMLElement>(`.acc-item[data-acc="${CSS.escape(sub)}"]`, el);
    if (!it) return scrollToSel('#tp-peta');
    if (!isOpen(it)) setOpen(it, true);
    holdChrome();
    it.scrollIntoView({ block: 'start' });
    it.classList.remove('flash');
    void it.offsetWidth;
    it.classList.add('flash');
  };
  const practiceSub = (sub: string) => {
    go(href(t.id, 'soal'), () => {
      bank?.setSub(sub);
      scrollToSel('#tp-soal');
    });
  };
  /** Pindah ke URL dalam halaman (masuk riwayat, tombol Kembali tetap jalan). */
  const go = (h: string, after?: () => void) => {
    if (location.hash !== h) history.pushState(null, '', h);
    handle(parseHash(h), false);
    after?.();
  };

  el.addEventListener('click', (e) => {
    const target = e.target as Element;
    const j = target.closest<HTMLAnchorElement>('a[data-jump]');
    if (j) {
      e.preventDefault();
      scrollToSel(j.getAttribute('href')!);
      return;
    }
    const a = target.closest<HTMLAnchorElement>('a[data-in]');
    if (a) {
      e.preventDefault();
      go(a.getAttribute('href')!);
      return;
    }
    const h = target.closest<HTMLButtonElement>('.acc-h button');
    if (h) {
      const it = h.closest<HTMLElement>('.acc-item')!;
      setOpen(it, !isOpen(it), { reveal: true });
      return;
    }
    const l = target.closest<HTMLElement>('[data-latihan-sub]');
    if (l) practiceSub(l.dataset.latihanSub!);
  });

  const selectLab = setupLabs(el, t.id, labs);

  const handle = (path: string[], fresh: boolean): boolean => {
    const [, kind, id] = path;
    const want: Tab = kind ? (TAB_OF[kind] ?? 'materi') : (progress.data.ui.tab[t.id] ?? 'materi');
    const tabUrl = kind === 'materi' || kind === 'latihan';
    setTab(want, { restore: !fresh && tabUrl });
    if (kind === 'soal' && id) {
      bank?.open(id);
      return true;
    }
    if (kind === 'konsep' && id) {
      showKonsep(id);
      return true;
    }
    if (kind === 'turunan' && id) {
      const d = c.turunan.find((x) => x.id === id);
      if (!d) {
        toast('Penurunan rumus pada tautan ini tidak ditemukan.');
        return false;
      }
      showKonsep(d.sub);
      const item = openTurunan(id);
      // gulir setelah akordeon selesai membuka (transisi 0,35 s): sebelum itu halaman belum
      // cukup tinggi untuk menaruh panel di atas
      if (item) {
        const to = () => item.scrollIntoView({ block: 'start' });
        to();
        setTimeout(to, reducedMotion() ? 0 : 420);
      }
      return true;
    }
    if (kind === 'lab' && id) selectLab(id);
    if (kind === 'acak' && id && !acak?.open(id, Number(path[3]))) toast('Soal pada tautan ini tidak ditemukan.');
    const sec = SECTION[kind ?? ''];
    if (sec) {
      scrollToSel(sec);
      return true;
    }
    // #/rotasi → ke atas; #/rotasi/materi|latihan dari dalam halaman → posisi diatur setTab
    return !fresh && tabUrl;
  };

  return { handle };
}

function setupLabs(el: HTMLElement, topic: string, labs: LabDef[]): (id: string) => void {
  const hostEl = $('#lab-host', el)!;
  const tabs = $('.labtabs', el)!;
  let cur = '';
  let dispose: (() => void) | void;
  let reqToken = 0;
  const select = async (id: string, focus = false, remember = true) => {
    const lab = labs.find((l) => l.id === id);
    if (!lab || id === cur) return;
    cur = id;
    const my = ++reqToken;
    $$<HTMLButtonElement>('[role=tab]', tabs).forEach((b) => {
      const on = b.dataset.lab === id;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    hostEl.setAttribute('aria-labelledby', 'labtab-' + id);
    $('#lab-desc', el)!.innerHTML = rt(lab.desc);
    try {
      const mod = await lab.load();
      if (my !== reqToken) return;
      dispose?.();
      // Elemen baru per lab: listener yang dipasang lab lama ikut terbuang.
      const box = document.createElement('div');
      hostEl.replaceChildren(box);
      dispose = mod.mount(box);
      if (remember) {
        history.replaceState(null, '', href(topic, 'lab', id));
        progress.update((d) => {
          d.ui.lab[topic] = id;
        });
      }
    } catch (e) {
      console.error(e);
      toast('Lab gagal dimuat.');
    }
  };
  tabs.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-lab]');
    if (b) void select(b.dataset.lab!);
  });
  tabs.addEventListener('keydown', (e) => {
    const i = labs.findIndex((l) => l.id === cur);
    const k = { ArrowRight: 1, ArrowLeft: -1, Home: -i, End: labs.length - 1 - i }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    void select(labs[(i + k + labs.length) % labs.length].id, true);
  });
  // muat lab (terakhir dipakai, atau yang pertama) saat bagian lab mendekati layar
  const initial = () => {
    const last = progress.data.ui.lab[topic];
    return labs.some((l) => l.id === last) ? last : labs[0].id;
  };
  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (ents) => {
        if (ents.some((x) => x.isIntersecting)) {
          io.disconnect();
          if (!cur) void select(initial(), false, false);
        }
      },
      { rootMargin: '300px 0px' },
    );
    io.observe(hostEl);
    onCleanup(() => io.disconnect());
  } else void select(initial(), false, false);
  onCleanup(() => dispose?.());
  return (id) => void select(id);
}
