/**
 * Halaman materi (dipakai ketiga materi): hero + statistik, peta subtopik,
 * konsep inti, tabel rumus, lab interaktif, bank soal, dan kuis.
 * URL: #/rotasi · #/rotasi/soal/<id> · #/rotasi/lab/<id> · #/rotasi/kuis
 */
import { loadTopic } from '../content';
import { topicById, type TopicId } from '../content/topics';
import { FORMAT_NAME, type LabDef } from '../content/types';
import { $, $$, esc, onCleanup, toast } from '../core/dom';
import { icon } from '../core/icons';
import { shapeSVG } from '../core/shapes';
import { rt } from '../core/tex';
import { secHead } from '../core/ui';
import { href } from '../router';
import { bestScore } from '../store';
import { mountBank, type BankController } from './bank';
import { mountQuiz } from './quizrun';

let bank: BankController | null = null;
let selectLab: ((id: string, focus?: boolean) => void) | null = null;

function handle(el: HTMLElement, path: string[]): void {
  const [, kind, id] = path;
  if (kind === 'soal' && id) {
    bank?.open(id);
    return;
  }
  if (kind === 'lab' && id) {
    selectLab?.(id);
    $('#tp-lab', el)?.scrollIntoView({ block: 'start' });
    return;
  }
  const target = { kuis: '#tp-kuis', konsep: '#tp-konsep', rumus: '#tp-rumus', soal: '#tp-soal' }[kind ?? ''];
  if (target) $(target, el)?.scrollIntoView({ block: 'start' });
}

export async function render(el: HTMLElement, path: string[]): Promise<void> {
  const t = topicById(path[0])!;
  el.innerHTML = `<p class="empty">${icon('autorenew', { cls: 'spin' })}<br>Memuat materi…</p>`;
  const { content: c, labs, gens } = await loadTopic(t.id as TopicId);
  const subName = Object.fromEntries(c.subs.map((s) => [s.id, s.name]));
  const forms = new Set(c.examples.map((e) => e.form));
  const best = bestScore.get(t.id);

  el.dataset.topic = t.id;
  el.innerHTML = `
  <section class="hero">
    <div>
      <div class="eyebrow">Materi ${t.no} · Fase F</div>
      <h1>${esc(t.name)}</h1>
      <p class="sub">${rt(c.intro)}</p>
      <div class="row">
        <div class="stat"><b>${c.examples.length}</b><span>contoh soal</span></div>
        <div class="stat"><b>${c.subs.length}</b><span>subtopik</span></div>
        <div class="stat"><b>${labs.length}</b><span>lab interaktif</span></div>
        <div class="stat"><b>${forms.size}</b><span>format soal</span></div>
        ${best != null ? `<div class="stat"><b>${best}</b><span>skor kuis terbaik</span></div>` : ''}
      </div>
      <div class="row">
        <a class="btn fill" href="#tp-konsep" data-jump>${icon('menu_book')}Mulai dari konsep</a>
        <a class="btn tonal" href="#tp-lab" data-jump>${icon('science')}Buka lab</a>
      </div>
    </div>
    <div class="hero-art">${shapeSVG(t.shape)}<div class="hero-ic">${icon(t.icon)}</div></div>
  </section>

  <nav class="jump" aria-label="Bagian halaman">
    <a href="#tp-peta" data-jump>${icon('category')}Subtopik</a>
    <a href="#tp-konsep" data-jump>${icon('lightbulb')}Konsep</a>
    <a href="#tp-rumus" data-jump>${icon('function')}Rumus</a>
    <a href="#tp-lab" data-jump>${icon('science')}Lab</a>
    <a href="#tp-soal" data-jump>${icon('list_alt')}Bank soal</a>
    <a href="#tp-kuis" data-jump>${icon('quiz')}Kuis</a>
  </nav>

  <section class="sec" id="tp-peta">
    ${secHead('Peta materi', 'Subtopik', 'Klik subtopik untuk melihat contoh soalnya di bank soal.')}
    <div class="chips subtopic-map">${c.subs
      .map(
        (s) =>
          `<button class="chip" type="button" data-goto-sub="${s.id}">${s.icon ? icon(s.icon) : ''}${esc(s.name)}<span class="n">${c.examples.filter((e) => e.sub === s.id).length}</span></button>`,
      )
      .join('')}</div>
  </section>

  <section class="sec" id="tp-konsep">
    ${secHead('Konsep inti', 'Pahami dulu idenya', c.konsepNote ?? 'Definisi, rumus utama, analogi translasi ↔ rotasi, contoh nyata, dan miskonsepsi yang sering muncul.')}
    <div class="grid g2">${c.konsep
      .map(
        (k) =>
          `<article class="card kc"><div class="ic">${icon(k.icon)}</div><h3>${esc(k.title)}</h3>${rt(k.html)}</article>`,
      )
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

  <section class="sec" id="tp-soal">
    ${secHead('Bank soal', 'Semua bentuk soal', `${c.examples.length} contoh dengan pembahasan lengkap gaya buku: Diketahui → Ditanya → Gambar → Jawab → Jawaban akhir → Cek cepat. Format: ${[...forms].map((f) => FORMAT_NAME[f]).join(', ')}.`)}
    <div id="bank"></div>
  </section>

  <section class="sec" id="tp-kuis">
    ${secHead('Kuis', `Uji pemahaman ${esc(t.short.toLowerCase())}`, 'Soal dibuat acak dari generator. Jawaban diperiksa otomatis dengan toleransi ±1%.')}
    <div id="quiz"></div>
  </section>`;

  // lompat antarbagian tanpa mengubah hash (hash dipakai router)
  el.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-jump]');
    if (a) {
      e.preventDefault();
      $(a.getAttribute('href')!, el)?.scrollIntoView({ block: 'start' });
      return;
    }
    const s = (e.target as Element).closest<HTMLElement>('[data-goto-sub]');
    if (s) {
      bank?.setSub(s.dataset.gotoSub!);
      $('#tp-soal', el)?.scrollIntoView({ block: 'start' });
    }
  });

  bank = mountBank($('#bank', el)!, c);
  mountQuiz($('#quiz', el)!, {
    key: t.id,
    gens,
    subNames: subName,
    onSub: (sub) => {
      bank?.setSub(sub);
      $('#tp-soal', el)?.scrollIntoView({ block: 'start' });
    },
  });
  setupLabs(el, t.id, labs);
  onCleanup(() => {
    bank = null;
    selectLab = null;
  });
  handle(el, path);
}

function setupLabs(el: HTMLElement, topic: string, labs: LabDef[]): void {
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
      if (remember) history.replaceState(null, '', href(topic, 'lab', id));
    } catch (e) {
      console.error(e);
      toast('Lab gagal dimuat.');
    }
  };
  selectLab = (id, focus) => void select(id, focus);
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
  // muat lab pertama saat bagian lab mendekati layar
  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (ents) => {
        if (ents.some((x) => x.isIntersecting)) {
          io.disconnect();
          if (!cur) void select(labs[0].id, false, false);
        }
      },
      { rootMargin: '300px 0px' },
    );
    io.observe(hostEl);
    onCleanup(() => io.disconnect());
  } else void select(labs[0].id, false, false);
  onCleanup(() => dispose?.());
}

export function update(el: HTMLElement, path: string[]): boolean {
  if (el.dataset.topic !== path[0] || !bank) return false;
  handle(el, path);
  return true;
}
