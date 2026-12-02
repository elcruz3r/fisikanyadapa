/**
 * Bank soal: daftar contoh soal dengan dropdown filter subtopik/level/format/status, pencarian,
 * "Buka semua", area jawaban langsung di kartu (komponen bersama kuis), kotak centang
 * "sudah dipelajari", dan tautan per soal. Isi kartu (KaTeX, diagram) dirender malas.
 */
import { FORMAT_NAME, type Example, type Format, type TopicContent } from '../content/types';
import { LEVELS } from '../content/topics';
import { $, $$, coalesce, copyText, esc, onCleanup, toast } from '../core/dom';
import { icon, type IconName } from '../core/icons';
import { mountPlot } from '../core/plot';
import { mountScene, type SceneController } from '../core/scene/mount';
import { BADGE_SHAPES, shapeSVG } from '../core/shapes';
import { rt } from '../core/tex';
import { parseNum } from '../core/units';
import { checkItem, exampleItem, jdOrder, type AnswerItem } from '../quiz/exampleItem';
import { progress } from '../progress';
import { studied } from '../store';
import { href } from '../router';
import { pembahasanHtml } from './pembahasan';
import { legendKeys } from './simbol';
import { dropdown, type DdOption } from './dropdown';
import { answerUi, lockAnswer, readResponse, wireAnswer } from './answer';

export { jdOrder };

/** Teks polos untuk pencarian (tanpa tag HTML dan perintah TeX). */
const plain = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[${}^_\\]/g, ' ')
    .toLowerCase();

/** Daftar opsi di badan soal, hanya bila tidak tampil sebagai area jawaban (mis. menjodohkan). */
function optionsHtml(ex: Example, item: AnswerItem | null): string {
  if (ex.form === 'JD' && ex.pairs) {
    const order = jdOrder(ex);
    return `<div class="jd"><ol>${ex.pairs.map(([l]) => `<li>${rt(l)}</li>`).join('')}</ol><ol type="A">${order
      .map((i) => `<li>${rt(ex.pairs![i][1])}</li>`)
      .join('')}</ol></div>`;
  }
  if (!ex.opts || item) return '';
  if (ex.form === 'BS') return `<ol class="stmts">${ex.opts.map((o) => `<li>${rt(o)}</li>`).join('')}</ol>`;
  return `<ol class="opts" type="A">${ex.opts.map((o) => `<li>${rt(o)}</li>`).join('')}</ol>`;
}

function statusHtml(id: string): string {
  const a = progress.data.attempts[id];
  const parts: string[] = [];
  if (a)
    parts.push(
      `<span class="tag ${a.last ? 'st-ok' : 'st-bad'}">${icon(a.last ? 'check_circle' : 'cancel')}${a.last ? 'Benar' : 'Salah'}${a.n > 1 ? ` · ${a.ok}/${a.n}` : ''}</span>`,
    );
  if (progress.isFlagged(id))
    parts.push(`<span class="tag st-flag">${icon('bookmark', { filled: true })}Ditandai</span>`);
  return parts.join('');
}

/** Label tombol pembahasan; di HP sempit cukup "Pembahasan" (status lewat ikon + aria-expanded). */
function openLabel(on: boolean): string {
  return `${icon(on ? 'visibility_off' : 'visibility')}<span class="lb-l">${on ? 'Tutup' : 'Lihat'} pembahasan</span><span class="lb-s">Pembahasan</span>`;
}

function doneBox(on: boolean): string {
  return `<button class="donebox" type="button" role="checkbox" data-act="done" aria-checked="${on}" aria-label="Tandai sudah dipelajari" title="Tandai sudah dipelajari"><span class="db-box">${icon('check')}</span><span class="db-txt" aria-hidden="true"><span class="db-l">Sudah dipelajari</span><span class="db-s">Dipelajari</span></span></button>`;
}

function headHtml(ex: Example, no: number, subName: string, done: boolean, item: AnswerItem | null): string {
  const hasFig = !!(ex.scene || ex.plot);
  return `<article class="ex${done ? ' done' : ''}" id="ex-${ex.id}" data-id="${ex.id}">
    <div class="ex-head">
      <div class="badge${done ? ' done' : ''}" aria-hidden="true">${shapeSVG(BADGE_SHAPES[no % BADGE_SHAPES.length])}<span>${no}</span></div>
      <div>
        <div class="ex-meta"><span class="tag c">${esc(subName)}</span><span class="tag lv-${ex.lv}">${LEVELS[ex.lv]}</span><span class="tag">${FORMAT_NAME[ex.form]}</span>${ex.src ? `<span class="tag">${ex.src}</span>` : ''}<span class="ex-st">${statusHtml(ex.id)}</span></div>
        <h3 class="ex-type">${esc(ex.type)}</h3>
        <div class="ex-qwrap${hasFig ? ' fig' : ''}"><div class="ex-q" data-lazy></div>${hasFig ? '<div class="ex-fig"></div>' : ''}</div>
        ${item ? `<div class="ex-ans" role="group" aria-label="Jawab soal ${no}"><div class="ans-ui"></div><p class="ans-fb" aria-live="polite"></p><div class="ans-act"></div></div>` : ''}
      </div>
    </div>
    <div class="ex-actions">
      <button class="btn tonal sm" type="button" data-act="open" aria-expanded="false" aria-controls="exb-${ex.id}">${openLabel(false)}</button>
      ${doneBox(done)}
      <span class="sr-only" aria-live="polite" data-live></span>
    </div>
    <div class="ex-body noviz" id="exb-${ex.id}" role="region" aria-label="Pembahasan"></div>
  </article>`;
}

function bodyHtml(ex: Example, fbdReveal: boolean, c: TopicContent): string {
  // kandidat legenda: simbol eksplisit (syms) konsep & rumus subtopik soal ini
  const cand = [
    ...c.konsep.filter((k) => k.sub === ex.sub).flatMap((k) => k.syms ?? []),
    ...c.rumus.filter((r) => c.rumusSub[r[0]] === ex.sub).flatMap((r) => c.rumusSyms[r[0]] ?? []),
  ];
  return pembahasanHtml(ex, fbdReveal ? 'reveal' : undefined, { keys: legendKeys(ex, cand, c.topic), topic: c.topic });
}

/* ---------- pengendali bank ---------- */

export interface BankController {
  open(id: string, scroll?: boolean): void;
  setSub(sub: string): void;
}

/** Tautan silang dari kartu soal ke tab Materi (konsep dan lab). */
export interface BankLinks {
  hasKonsep?: (sub: string) => boolean;
  labFor?: (sub: string) => { id: string; title: string } | undefined;
  onKonsep?: (sub: string) => void;
  onLab?: (id: string) => void;
  /** Generator dengan bentuk soal serupa (pemetaan eksplisit). */
  mirip?: (exId: string) => string | undefined;
  onMirip?: (genId: string) => void;
}

/** Tautan teks kecil di akhir pembahasan (konsep, lab, soal mirip, tandai, salin tautan). */
function moreHtml(ex: Example, l: BankLinks): string {
  const out: string[] = [];
  if (l.hasKonsep?.(ex.sub))
    out.push(`<button class="linkbtn" type="button" data-act="konsep">${icon('menu_book')}Baca konsepnya</button>`);
  const lab = l.labFor?.(ex.sub);
  if (lab)
    out.push(
      `<button class="linkbtn" type="button" data-act="lab" data-lab="${lab.id}">${icon('science')}Buka di lab: ${esc(lab.title)}</button>`,
    );
  if (l.mirip?.(ex.id))
    out.push(`<button class="linkbtn" type="button" data-act="mirip">${icon('shuffle')}Coba soal mirip</button>`);
  const fl = progress.isFlagged(ex.id);
  out.push(
    `<button class="linkbtn" type="button" data-act="flag" aria-pressed="${fl}">${icon(fl ? 'bookmark' : 'bookmark_add', { filled: fl })}<span>${fl ? 'Ditandai untuk diulang' : 'Tandai untuk diulang'}</span></button>`,
  );
  out.push(`<button class="linkbtn" type="button" data-act="link">${icon('link')}Salin tautan soal</button>`);
  return `<nav class="ex-more" aria-label="Tautan soal ini">${out.join('')}</nav>`;
}

/** Pilihan filter status (nilai kosong = semua). */
const ST: { value: string; label: string; icon: IconName }[] = [
  { value: 'belum', label: 'Belum dikerjakan', icon: 'radio_button_unchecked' },
  { value: 'salah', label: 'Salah', icon: 'cancel' },
  { value: 'dipelajari', label: 'Sudah dipelajari', icon: 'task_alt' },
  { value: 'tandai', label: 'Ditandai', icon: 'bookmark' },
];

export function mountBank(host: HTMLElement, content: TopicContent, links: BankLinks = {}): BankController {
  const { examples, subs, topic } = content;
  const subName = Object.fromEntries(subs.map((s) => [s.id, s.name]));
  const byId = new Map(examples.map((e) => [e.id, e]));
  const items = new Map(examples.map((e) => [e.id, exampleItem(e)]));
  const index = new Map(
    examples.map((e) => [e.id, plain(`${e.type} ${e.q} ${subName[e.sub]} ${(e.tags ?? []).join(' ')}`)]),
  );
  const forms = [...new Set(examples.map((e) => e.form))] as Format[];
  const done = studied.all();
  const filt = { sub: '', lv: 0, form: '', st: '', q: '' };
  // filter terakhir (kecuali kata kunci) dipulihkan dari progres
  const saved = progress.data.ui.bank[topic] ?? {};
  if (typeof saved.sub === 'string' && subs.some((x) => x.id === saved.sub)) filt.sub = saved.sub;
  if (typeof saved.lv === 'number' && [1, 2, 3, 4].includes(saved.lv)) filt.lv = saved.lv;
  if (typeof saved.form === 'string' && forms.includes(saved.form as Format)) filt.form = saved.form;
  if (typeof saved.st === 'string' && ST.some((x) => x.value === saved.st)) filt.st = saved.st;
  const save = () =>
    progress.update((d) => {
      d.ui.bank[topic] = { sub: filt.sub, lv: filt.lv, form: filt.form, st: filt.st };
    });
  const figs = new Map<string, SceneController | null>();

  host.innerHTML = `
    <div class="bk-bar" id="bk-bar">
      <div class="bk-dds"></div>
      <label class="search bk-search" id="bk-search">${icon('search')}<input type="search" id="bk-q" placeholder="Cari soal, mis. katrol, yo-yo" aria-label="Cari soal"></label>
      <div class="bk-ic">
        <button class="iconbtn bk-qbtn" type="button" id="bk-qbtn" aria-expanded="false" aria-controls="bk-search" aria-label="Cari soal" title="Cari soal">${icon('search')}</button>
        <button class="iconbtn" type="button" id="bk-all" aria-pressed="false" aria-label="Buka semua pembahasan" title="Buka semua pembahasan">${icon('unfold_more')}</button>
      </div>
    </div>
    <div class="bk-sum">
      <p><span id="bk-count" aria-live="polite"></span><button class="linkbtn" type="button" id="bk-clear" hidden>${icon('close')}Hapus filter</button></p>
      <div class="progress thin" aria-hidden="true"><i></i></div>
    </div>
    <div class="exlist">${examples.map((e, i) => headHtml(e, i + 1, subName[e.sub] ?? e.sub, done.has(e.id), items.get(e.id)!)).join('')}</div>
    <p class="empty" id="bk-empty" hidden>${icon('search')}<br>Tidak ada soal yang cocok. Coba kata kunci atau filter lain.</p>`;

  const list = $('.exlist', host)!;
  const cards = new Map([...list.children].map((c) => [(c as HTMLElement).dataset.id!, c as HTMLElement]));
  const bar = $('#bk-bar', host)!;

  /** Lolos semua filter, kecuali dimensi `skip` (untuk angka faset di dropdown). */
  const pass = (e: Example, skip = ''): boolean =>
    (skip === 'sub' || !filt.sub || e.sub === filt.sub) &&
    (skip === 'lv' || !filt.lv || e.lv === filt.lv) &&
    (skip === 'form' || !filt.form || e.form === filt.form) &&
    (skip === 'st' || stOk(e.id, filt.st)) &&
    (!filt.q || filt.q.split(/\s+/).every((w) => index.get(e.id)!.includes(w)));
  const facet = (skip: string, ok: (e: Example) => boolean) =>
    String(examples.filter((e) => ok(e) && pass(e, skip)).length);

  const subOpts = (): DdOption[] => {
    const d = studied.all();
    const k = examples.filter((e) => d.has(e.id)).length;
    return [
      { value: '', label: 'Semua', icon: 'category', meta: `${k}/${examples.length}` },
      ...subs.map((x) => {
        const xs = examples.filter((e) => e.sub === x.id);
        return {
          value: x.id,
          label: x.name,
          icon: x.icon ?? 'category',
          meta: `${xs.filter((e) => d.has(e.id)).length}/${xs.length}`,
        };
      }),
    ];
  };
  const lvOpts = (): DdOption[] => [
    { value: '', label: 'Semua', meta: facet('lv', () => true) },
    ...([1, 2, 3, 4] as const).map((l) => ({
      value: String(l),
      label: LEVELS[l],
      meta: facet('lv', (e) => e.lv === l),
    })),
  ];
  const formOpts = (): DdOption[] => [
    { value: '', label: 'Semua', meta: facet('form', () => true) },
    ...forms.map((f) => ({ value: f, label: FORMAT_NAME[f], meta: facet('form', (e) => e.form === f) })),
  ];
  const stOpts = (): DdOption[] => [
    { value: '', label: 'Semua', meta: facet('st', () => true) },
    ...ST.map((x) => ({ ...x, meta: facet('st', (e) => stOk(e.id, x.value)) })),
  ];

  const changed = () => {
    apply();
    save();
  };
  const dd = {
    sub: dropdown({
      id: 'bk-sub',
      label: 'Subtopik',
      options: subOpts(),
      value: filt.sub,
      onChange: (v) => ((filt.sub = v), changed()),
    }),
    lv: dropdown({
      id: 'bk-lv',
      label: 'Level',
      options: lvOpts(),
      value: filt.lv ? String(filt.lv) : '',
      onChange: (v) => ((filt.lv = Number(v)), changed()),
    }),
    form: dropdown({
      id: 'bk-form',
      label: 'Format',
      options: formOpts(),
      value: filt.form,
      onChange: (v) => ((filt.form = v), changed()),
    }),
    st: dropdown({
      id: 'bk-st',
      label: 'Status',
      options: stOpts(),
      value: filt.st,
      onChange: (v) => ((filt.st = v), changed()),
    }),
  };
  $('.bk-dds', bar)!.append(dd.sub.el, dd.lv.el, dd.form.el, dd.st.el);

  /** Angka progres/faset di dropdown dan bar progres ringkas. */
  const paintCounts = () => {
    dd.sub.setOptions(subOpts());
    dd.lv.setOptions(lvOpts());
    dd.form.setOptions(formOpts());
    dd.st.setOptions(stOpts());
  };

  function stOk(id: string, st: string): boolean {
    if (!st) return true;
    const a = progress.data.attempts[id];
    if (st === 'belum') return !a && !progress.isStudied(id);
    if (st === 'salah') return !!a && !a.last;
    if (st === 'dipelajari') return progress.isStudied(id);
    return progress.isFlagged(id);
  }

  /** Perbarui lencana status (dipanggil saat progres berubah). */
  const refreshStatus = () => {
    for (const e of examples) {
      const card = cards.get(e.id);
      if (!card) continue;
      const st = statusHtml(e.id);
      const box = $('.ex-st', card)!;
      if (box.innerHTML !== st) box.innerHTML = st;
      const fb = $('[data-act="flag"]', card);
      const on = progress.isFlagged(e.id);
      if (fb && fb.getAttribute('aria-pressed') !== String(on)) {
        fb.setAttribute('aria-pressed', String(on));
        fb.innerHTML = `${icon(on ? 'bookmark' : 'bookmark_add', { filled: on })}<span>${on ? 'Ditandai untuk diulang' : 'Tandai untuk diulang'}</span>`;
      }
    }
  };
  const refreshSoon = coalesce(() => {
    refreshStatus();
    if (filt.st) apply();
    else paintCounts();
  });
  const offProg = progress.on('change', refreshSoon);
  onCleanup(() => {
    offProg();
    refreshSoon.cancel();
  });

  const apply = () => {
    let n = 0;
    let k = 0;
    for (const e of examples) {
      const ok = pass(e);
      cards.get(e.id)!.hidden = !ok;
      if (ok) {
        n++;
        if (progress.isStudied(e.id)) k++;
      }
    }
    $('#bk-count', host)!.textContent = `Menampilkan ${n} dari ${examples.length} soal · ${k} dipelajari`;
    $<HTMLElement>('.bk-sum .progress i', host)!.style.width = `${(100 * k) / Math.max(1, n)}%`;
    $('#bk-clear', host)!.hidden = !(filt.sub || filt.lv || filt.form || filt.st || filt.q);
    $('#bk-empty', host)!.hidden = n > 0;
    paintCounts();
  };
  const resetFilters = () => {
    Object.assign(filt, { sub: '', lv: 0, form: '', st: '', q: '' });
    Object.values(dd).forEach((x) => x.set(''));
    $<HTMLInputElement>('#bk-q', host)!.value = '';
    bar.classList.remove('q-open');
    $('#bk-qbtn', host)!.setAttribute('aria-expanded', 'false');
    apply();
  };

  /* isi malas */
  const fill = (card: HTMLElement) => {
    const q = $('.ex-q[data-lazy]', card);
    if (!q) return;
    const ex = byId.get(card.dataset.id!)!;
    q.removeAttribute('data-lazy');
    const item = items.get(ex.id)!;
    q.innerHTML = rt(ex.q) + optionsHtml(ex, item);
    if (item) {
      const box = $('.ex-ans', card)!;
      resetAnswer(box, ex, item);
      wireAnswer($('.ans-ui', box)!, item, () => check(card));
    }
    const fig = $('.ex-fig', card);
    if (fig && ex.scene)
      figs.set(ex.id, mountScene(fig, ex.scene, { fbdToggle: true, fbd: !ex.hideFbd, legend: true }));
    else if (fig && ex.plot) {
      mountPlot(fig, ex.plot);
      figs.set(ex.id, null);
    }
  };
  const io =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (ents) => {
            for (const en of ents)
              if (en.isIntersecting) {
                fill(en.target as HTMLElement);
                io?.unobserve(en.target);
              }
          },
          { rootMargin: '600px 0px' },
        )
      : null;
  $$('.ex', list).forEach((c) => (io ? io.observe(c) : fill(c)));
  onCleanup(() => io?.disconnect());

  /* ---------- area jawaban langsung ---------- */
  function resetAnswer(box: HTMLElement, ex: Example, item: AnswerItem) {
    $('.ans-ui', box)!.innerHTML = answerUi(item, 'ans-' + ex.id);
    $('.ans-act', box)!.innerHTML =
      item.kind === 'mc'
        ? ''
        : `<button class="btn fill sm" type="button" data-act="check">${icon('check')}Periksa</button>`;
    $('.ans-fb', box)!.innerHTML = '';
  }
  function check(card: HTMLElement) {
    const ex = byId.get(card.dataset.id!)!;
    const item = items.get(ex.id)!;
    const box = $('.ex-ans', card)!;
    const ui = $('.ans-ui', box)!;
    if (!item || $('[disabled]', ui)) return;
    const res = readResponse(item, ui);
    const fb = $('.ans-fb', box)!;
    if (res === null || (item.kind === 'num' && Number.isNaN(parseNum(String(res))))) {
      fb.innerHTML = `${icon('info')}<span>${item.kind === 'num' ? 'Tulis angka yang valid dulu.' : item.kind === 'bs' || item.kind === 'match' ? 'Lengkapi semua jawaban dulu.' : 'Pilih jawaban dulu.'}</span>`;
      fb.className = 'ans-fb';
      return;
    }
    const ok = checkItem(item, res);
    lockAnswer(ui, item, false);
    if (item.kind === 'num') $('.ansrow', ui)!.classList.add(ok ? 'right' : 'wrong');
    progress.recordAttempt(ex.id, ok);
    $('.ans-act', box)!.innerHTML = ok
      ? ''
      : `<button class="btn text sm" type="button" data-act="retry">${icon('replay')}Coba lagi</button>`;
    fb.className = `ans-fb ${ok ? 'ok' : 'no'}`;
    fb.innerHTML = ok
      ? `${icon('check_circle', { filled: true })}<span><b>Benar!</b> Cocokkan langkahmu dengan pembahasan.</span>`
      : `${icon('cancel', { filled: true })}<span><b>Belum tepat.</b> Coba lagi atau lihat pembahasan.</span>`;
  }

  const setOpen = (card: HTMLElement, on: boolean) => {
    const ex = byId.get(card.dataset.id!)!;
    fill(card);
    const body = $('.ex-body', card)!;
    if (on && !body.innerHTML) body.innerHTML = bodyHtml(ex, !!ex.hideFbd, content) + moreHtml(ex, links);
    card.classList.toggle('open', on);
    const btn = $('[data-act="open"]', card)!;
    btn.setAttribute('aria-expanded', String(on));
    btn.innerHTML = openLabel(on);
    if (on && ex.hideFbd) figs.get(ex.id)?.setFbd(true);
  };

  const popTimers = new WeakMap<HTMLElement, number>();
  onCleanup(() => $$('.donebox', list).forEach((b) => clearTimeout(popTimers.get(b))));
  const setDone = (card: HTMLElement, on: boolean, o: { undo?: boolean } = {}) => {
    const id = card.dataset.id!;
    if (studied.has(id) !== on) studied.toggle(id);
    card.classList.toggle('done', on);
    $('.badge', card)!.classList.toggle('done', on);
    const b = $('.donebox', card)!;
    b.setAttribute('aria-checked', String(on));
    clearTimeout(popTimers.get(b));
    b.classList.toggle('pop', on);
    if (on)
      popTimers.set(
        b,
        window.setTimeout(() => b.classList.remove('pop'), 1600),
      );
    $('[data-live]', card)!.textContent = on ? 'Ditandai sudah dipelajari' : '';
    if (!on && o.undo)
      toast('Tanda dipelajari dihapus', 5000, {
        label: 'Urungkan',
        run: () => setDone(card, true),
      });
    apply();
  };

  host.addEventListener('click', (ev) => {
    const t = ev.target as HTMLElement;
    const card = t.closest<HTMLElement>('.ex');
    if (!card) return;
    const ex = byId.get(card.dataset.id!)!;
    const act = t.closest<HTMLElement>('[data-act]')?.dataset.act;
    if (act === 'open') {
      const on = !card.classList.contains('open');
      setOpen(card, on);
      if (on) history.replaceState(null, '', href(topic, 'soal', ex.id));
    } else if (act === 'done') setDone(card, !studied.has(ex.id), { undo: true });
    else if (act === 'check') check(card);
    else if (act === 'retry') {
      const box = $('.ex-ans', card)!;
      resetAnswer(box, ex, items.get(ex.id)!);
      $<HTMLElement>('.ans-ui button, .ans-ui input, .ans-ui select', box)?.focus();
    } else if (act === 'konsep') links.onKonsep?.(ex.sub);
    else if (act === 'mirip') {
      const g = links.mirip?.(ex.id);
      if (g) links.onMirip?.(g);
    } else if (act === 'flag') toast(progress.toggleFlag(ex.id) ? 'Soal ditandai untuk diulang' : 'Tanda dihapus');
    else if (act === 'lab') links.onLab?.(t.closest<HTMLElement>('[data-lab]')!.dataset.lab!);
    else if (act === 'link') {
      const url = location.href.split('#')[0] + href(topic, 'soal', ex.id);
      void copyText(url).then((ok) => toast(ok ? 'Tautan soal disalin' : url));
    } else if (items.get(ex.id)?.kind === 'mc' && t.closest('.ans-ui [data-opt]')) {
      // PG: klik opsi = langsung dinilai (wireAnswer sudah menandai pilihan)
      check(card);
    }
  });
  $<HTMLInputElement>('#bk-q', host)!.addEventListener('input', (e) => {
    filt.q = plain((e.target as HTMLInputElement).value).trim();
    apply();
  });
  $('#bk-clear', host)!.addEventListener('click', () => {
    resetFilters();
    save();
    dd.sub.el.querySelector('button')!.focus();
  });
  const qBtn = $('#bk-qbtn', host)!;
  qBtn.addEventListener('click', () => {
    const on = !bar.classList.contains('q-open');
    bar.classList.toggle('q-open', on);
    qBtn.setAttribute('aria-expanded', String(on));
    if (on) $<HTMLInputElement>('#bk-q', host)!.focus();
  });
  const allBtn = $('#bk-all', host)!;
  allBtn.addEventListener('click', () => {
    const on = allBtn.getAttribute('aria-pressed') !== 'true';
    allBtn.setAttribute('aria-pressed', String(on));
    allBtn.innerHTML = icon(on ? 'unfold_less' : 'unfold_more');
    const lbl = on ? 'Tutup semua pembahasan' : 'Buka semua pembahasan';
    allBtn.setAttribute('aria-label', lbl);
    allBtn.title = lbl;
    $$('.ex:not([hidden])', list).forEach((c) => setOpen(c, on));
  });

  apply();

  return {
    open(id, scroll = true) {
      const card = cards.get(id);
      if (!card) return;
      if (card.hidden) resetFilters();
      setOpen(card, true);
      if (scroll) {
        card.scrollIntoView({ block: 'start' });
        $<HTMLElement>('[data-act="open"]', card)?.focus({ preventScroll: true });
      }
    },
    setSub(sub) {
      filt.sub = sub;
      dd.sub.set(sub);
      apply();
      save();
    },
  };
}
