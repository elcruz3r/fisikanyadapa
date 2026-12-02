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
import { $, $$, coalesce, esc, onCleanup, toast } from '../core/dom';
import { icon } from '../core/icons';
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

type Tab = 'materi' | 'latihan';
const TAB_OF: Record<string, Tab> = {
  materi: 'materi',
  konsep: 'materi',
  rumus: 'materi',
  lab: 'materi',
  latihan: 'latihan',
  soal: 'latihan',
  acak: 'latihan',
  kuis: 'latihan',
};
const SECTION: Record<string, string> = {
  konsep: '#tp-konsep',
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

function buildPage(el: HTMLElement, t: TopicMeta, { content: c, labs, gens }: TopicBundle): Page {
  const subName = Object.fromEntries(c.subs.map((s) => [s.id, s.name]));
  const forms = new Set(c.examples.map((e) => e.form));
  const best = progress.bestScore(t.id);
  const konsepSubs = new Set(c.konsep.flatMap((k) => k.subs ?? []));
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
      ${secHead('Peta materi', 'Subtopik', 'Baca konsep tiap subtopik, lalu latih dengan soal-soalnya.')}
      <ul class="submap">${c.subs
        .map(
          (s) =>
            `<li class="subcard"><div class="sc-h">${s.icon ? icon(s.icon) : ''}<b>${esc(s.name)}</b><span class="n">${count(s.id)} soal</span></div><div class="sc-a">${
              konsepSubs.has(s.id)
                ? `<button class="btn text sm" type="button" data-konsep-sub="${s.id}">${icon('menu_book')}Baca konsep</button>`
                : ''
            }<button class="btn tonal sm" type="button" data-latihan-sub="${s.id}">${icon('edit_note')}Latihan subtopik ini</button></div></li>`,
        )
        .join('')}</ul>
    </section>

    <section class="sec" id="tp-konsep">
      ${secHead('Konsep inti', 'Pahami dulu idenya', c.konsepNote ?? 'Definisi, rumus utama, analogi translasi ↔ rotasi, contoh nyata, dan miskonsepsi yang sering muncul.')}
      <div class="grid g2">${c.konsep
        .map((k) => {
          const sub = k.subs?.[0];
          return `<article class="card kc"${k.subs ? ` data-subs="${k.subs.join(' ')}"` : ''}><div class="ic">${icon(k.icon)}</div><h3>${esc(k.title)}</h3>${rt(k.html)}${
            sub
              ? `<div class="kc-more"><button class="btn text sm" type="button" data-latihan-sub="${sub}">Latihan soal terkait${icon('arrow_forward')}</button></div>`
              : ''
          }</article>`;
        })
        .join('')}</div>
    </section>

    <section class="sec" id="tp-rumus">
      ${secHead('Tabel rumus', 'Semua rumus di satu tempat', 'Besaran, simbol, rumus, satuan SI, dan dimensi.')}
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th scope="col">Besaran</th><th scope="col">Simbol</th><th scope="col">Rumus</th><th scope="col">Satuan SI</th><th scope="col">Dimensi</th></tr></thead><tbody>${c.rumus
        .map(
          (r) =>
            `<tr>${r.map((x, i) => (i === 0 ? `<th scope="row">${rt(x)}</th>` : `<td>${rt(x)}</td>`)).join('')}</tr>`,
        )
        .join('')}</tbody></table></div>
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
      <button type="button" role="tab" id="tab-materi" aria-controls="pn-materi" data-tab="materi">${icon('menu_book')}<span>Materi</span></button>
      <button type="button" role="tab" id="tab-latihan" aria-controls="pn-latihan" data-tab="latihan">${icon('edit_note')}<span>Latihan</span></button>
      <span class="ind" aria-hidden="true"></span>
    </div>`;
  jumpSlot.innerHTML = `<nav class="jump" aria-label="Bagian tab Materi" data-for="materi">
      <a href="#tp-peta" data-jump>${icon('category')}Subtopik</a>
      <a href="#tp-konsep" data-jump>${icon('lightbulb')}Konsep</a>
      <a href="#tp-rumus" data-jump>${icon('function')}Rumus</a>
      <a href="#tp-lab" data-jump>${icon('science')}Lab</a>
    </nav>
    <nav class="jump" aria-label="Bagian tab Latihan" data-for="latihan" hidden>
      <a href="#tp-progres" data-jump>${icon('monitoring')}Progres</a>
      <a href="#tp-soal" data-jump>${icon('list_alt')}Bank soal</a>
      <a href="#tp-acak" data-jump>${icon('shuffle')}Acak</a>
      <a href="#tp-kuis" data-jump>${icon('quiz')}Kuis</a>
    </nav>`;
  const fab = $<HTMLElement>('.fab', el)!;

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
    $$<HTMLElement>('.jump[data-for]', bar).forEach((n) => (n.hidden = n.dataset.for !== next));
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
      window.scrollTo({ top: y != null && y > top ? y : Math.min(window.scrollY, top) });
    }
    updateFab();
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
  };
  const onScroll = () => {
    if (fabRaf) return;
    fabRaf = requestAnimationFrame(() => {
      fabRaf = 0;
      updateFab();
    });
  };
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
      onKonsep: (sub) => go(href(t.id, 'konsep'), () => showKonsep(sub)),
      onLab: (id) => go(href(t.id, 'lab', id)),
      mirip: (id) => c.mirip?.[id],
      onMirip: (genId) => go(href(t.id, 'acak', genId, String(randomSeed()))),
    });
    acak = mountAcak($('#acak', pn)!, {
      topic: t.id,
      gens,
      subs: c.subs,
      onKonsep: (sub) => go(href(t.id, 'konsep'), () => showKonsep(sub)),
    });
    mountQuiz($('#quiz', pn)!, {
      key: t.id,
      gens,
      subNames: subName,
      onSub: (sub) => go(href(t.id, 'konsep'), () => showKonsep(sub)),
    });
  };

  /* ---------- navigasi di dalam halaman ---------- */
  const scrollToSel = (sel: string) => {
    $(sel, el)?.scrollIntoView({ block: 'start' });
  };
  const showKonsep = (sub: string) => {
    const card = $$<HTMLElement>('.kc[data-subs]', el).find((k) => k.dataset.subs!.split(' ').includes(sub));
    if (!card) return scrollToSel('#tp-konsep');
    card.scrollIntoView({ block: 'start' });
    card.classList.remove('flash');
    void card.offsetWidth;
    card.classList.add('flash');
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
    const k = target.closest<HTMLElement>('[data-konsep-sub]');
    if (k) {
      showKonsep(k.dataset.konsepSub!);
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
