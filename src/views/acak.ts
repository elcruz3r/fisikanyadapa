/**
 * Latihan Acak: satu soal generator per layar, tanpa batas jumlah.
 * Filter subtopik/level/jenis jawaban, mode Acak atau Pintar, umpan balik +
 * pembahasan, Lewati, Tandai untuk diulang, dan tautan berbagi
 * `#/<topik>/acak/<genId>/<seed>` yang selalu membuka soal yang sama.
 */
import type { GenItem, Generator, Level, QuizItem } from '../content/types';
import { LEVELS } from '../content/topics';
import { $, $$, copyText, esc, onCleanup, toast } from '../core/dom';
import { icon } from '../core/icons';
import { rt } from '../core/tex';
import { progress } from '../progress';
import { checkAnswer } from '../quiz/checker';
import { pickGen, type AcakMode } from '../quiz/pick';
import { randomSeed, rng } from '../quiz/rng';
import { href } from '../router';
import { mountSolutionFig, pembahasanHtml } from './pembahasan';
import { answerUi, correctText, lockAnswer, readResponse, wireAnswer } from './quizitem';

type Kind = QuizItem['kind'];
const KIND_NAME: Record<Kind, string> = {
  num: 'Angka',
  mc: 'Pilihan ganda',
  multi: 'PG kompleks',
  bs: 'Benar–salah',
  order: 'Mengurutkan',
};
const LVS: Level[] = [1, 2, 3, 4];

export interface AcakOpts {
  topic: string;
  gens: Generator[];
  subs: { id: string; name: string }[];
  /** Tombol "Baca konsep" setelah menjawab. */
  onKonsep?: (sub: string) => void;
}

export interface AcakController {
  /** Buka soal tertentu (dari tautan berbagi); abaikan filter. */
  open(genId: string, seed: number): boolean;
}

interface Saved {
  subs?: string[];
  lv?: number[];
  kinds?: string[];
  mode?: AcakMode;
}

export function mountAcak(host: HTMLElement, o: AcakOpts): AcakController {
  const subName = Object.fromEntries(o.subs.map((s) => [s.id, s.name]));
  // jenis jawaban tiap generator (tetap untuk semua benih)
  const kindOf = new Map(o.gens.map((g) => [g.id, g.make(rng(1)).kind] as const));
  const kinds = (Object.keys(KIND_NAME) as Kind[]).filter((k) => [...kindOf.values()].includes(k));
  const saved = (progress.data.ui.acak[o.topic] ?? {}) as Saved;
  const pick = <T>(all: T[], want: unknown[] | undefined): Set<T> => {
    const s = new Set(all.filter((x) => want?.includes(x)));
    return s.size ? s : new Set(all);
  };
  const filt = {
    subs: pick(
      o.subs.map((s) => s.id),
      saved.subs,
    ),
    lv: pick(LVS, saved.lv),
    kinds: pick(kinds, saved.kinds),
  };
  const hasData = o.gens.some((g) => progress.data.gen[g.id]);
  let mode: AcakMode = saved.mode ?? (hasData ? 'pintar' : 'acak');
  const r = rng(randomSeed());
  const seen = new Set<string>();
  const sess = { done: 0, right: 0, streak: 0 };
  let cur: { gen: Generator; seed: number; item: GenItem; checked: boolean } | null = null;

  const chips = (id: string, label: string, items: { v: string; t: string }[], on: (v: string) => boolean) =>
    `<div class="field"><span class="lbl" id="${id}-l">${label}</span><div class="chips" id="${id}" role="group" aria-labelledby="${id}-l">${items
      .map((x) => `<button class="chip" type="button" data-v="${x.v}" aria-pressed="${on(x.v)}">${esc(x.t)}</button>`)
      .join('')}</div></div>`;

  host.innerHTML = `
    <details class="card ak-filters">
      <summary><span>${icon('tune')}<b>Filter &amp; mode</b></span><span class="ak-sum" aria-live="polite"></span></summary>
      <div class="ak-fbody">
        <div class="field"><span class="lbl" id="ak-mode-l">Mode</span><div class="seg" id="ak-mode" role="group" aria-labelledby="ak-mode-l"><button type="button" data-v="acak">${icon('shuffle')}Acak</button><button type="button" data-v="pintar">${icon('school')}Pintar</button></div>
        <p class="hint">${icon('info')}Pintar lebih sering memunculkan jenis soal yang akurasimu masih rendah atau sudah lama tidak dilatih.</p></div>
        ${chips(
          'ak-subs',
          'Subtopik',
          o.subs.map((s) => ({ v: s.id, t: s.name })),
          (v) => filt.subs.has(v),
        )}
        ${chips(
          'ak-lv',
          'Level',
          LVS.map((l) => ({ v: String(l), t: LEVELS[l] })),
          (v) => filt.lv.has(Number(v) as Level),
        )}
        ${chips(
          'ak-kind',
          'Jenis jawaban',
          kinds.map((k) => ({ v: k, t: KIND_NAME[k] })),
          (v) => filt.kinds.has(v as Kind),
        )}
      </div>
    </details>
    <div class="qcard ak-card" id="ak-card"></div>`;

  const card = $('#ak-card', host)!;
  const pool = () =>
    o.gens.filter((g) => filt.subs.has(g.sub) && filt.lv.has(g.lv) && filt.kinds.has(kindOf.get(g.id)!));

  const paintFilters = () => {
    $$('#ak-mode button', host).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === mode)));
    const n = pool().length;
    const part = (k: number, all: number, w: string) => (k === all ? `semua ${w}` : `${k} ${w}`);
    $('.ak-sum', host)!.textContent =
      `${mode === 'pintar' ? 'Pintar' : 'Acak'} · ${part(filt.subs.size, o.subs.length, 'subtopik')} · ${part(filt.lv.size, 4, 'level')} · ${n} jenis soal`;
  };
  const save = () =>
    progress.update((d) => {
      d.ui.acak[o.topic] = { subs: [...filt.subs], lv: [...filt.lv], kinds: [...filt.kinds], mode };
    });

  const statText = () => `${sess.done} dikerjakan · ${sess.right} benar · runtun ${sess.streak}`;

  const show = (gen: Generator, seed: number, push: boolean) => {
    const item = gen.make(rng(seed));
    cur = { gen, seed, item, checked: false };
    seen.add(gen.id + '/' + seed);
    if (push) history.replaceState(null, '', href(o.topic, 'acak', gen.id, String(seed)));
    const flagged = progress.isFlagged(gen.id + '/' + seed);
    card.innerHTML = `
      <div class="ak-top"><div class="ex-meta"><span class="tag c">${esc(subName[gen.sub] ?? gen.sub)}</span><span class="tag lv-${gen.lv}">${LEVELS[gen.lv]}</span><span class="tag">${KIND_NAME[item.kind]}</span></div><span class="ak-stat" aria-live="polite">${statText()}</span></div>
      <h3 class="ak-name">${esc(gen.name)}</h3>
      <div class="qz-q">${rt(item.q)}</div>
      <div class="qz-ans">${answerUi(item, 'ak-in')}</div>
      <div class="qz-warn" aria-live="polite"></div>
      <div class="row ak-act">
        <button class="btn fill" type="button" data-ak="check">${icon('check')}Periksa</button>
        <button class="btn text" type="button" data-ak="skip">${icon('skip_next')}Lewati</button>
        <span class="grow"></span>
        <button class="btn text sm" type="button" data-ak="flag" aria-pressed="${flagged}">${icon(flagged ? 'bookmark' : 'bookmark_add', { filled: flagged })}<span>${flagged ? 'Ditandai' : 'Tandai untuk diulang'}</span></button>
        <button class="iconbtn" type="button" data-ak="share" aria-label="Bagikan soal ini (salin tautan)" title="Bagikan soal ini">${icon('share')}</button>
      </div>
      <div class="qz-fb" aria-live="polite"></div>`;
    const box = $('.qz-ans', card)!;
    wireAnswer(box, item, check);
  };

  const showEmpty = () => {
    cur = null;
    card.innerHTML = `<p class="empty">${icon('tune')}<br>Tidak ada jenis soal yang cocok dengan filter ini. Tambah subtopik, level, atau jenis jawaban.</p>`;
  };

  const next = (push = true) => {
    const p = pool();
    if (!p.length) return showEmpty();
    const gen = pickGen(p, r, { mode, stats: progress.data.gen, now: Date.now(), last: cur?.gen.id });
    let seed = randomSeed();
    while (seen.has(gen.id + '/' + seed)) seed = randomSeed();
    show(gen, seed, push);
    if (push) $<HTMLElement>('.qz-ans input, .qz-ans button', card)?.focus();
  };

  function check(): void {
    if (!cur || cur.checked) return;
    const { gen, item } = cur;
    const box = $('.qz-ans', card)!;
    const res = readResponse(item, box);
    if (res === null) {
      $('.qz-warn', card)!.innerHTML =
        `<p class="note warn">${icon('warning')}<span>${item.kind === 'num' ? 'Isi jawaban dulu.' : 'Lengkapi pilihanmu dulu.'}</span></p>`;
      return;
    }
    $('.qz-warn', card)!.innerHTML = '';
    const ok = checkAnswer(item, res);
    cur.checked = true;
    sess.done++;
    if (ok) {
      sess.right++;
      sess.streak++;
    } else sess.streak = 0;
    progress.recordGen(gen.id, ok);
    lockAnswer(box, item);
    $('.ak-stat', card)!.textContent = statText();
    $('[data-ak="check"]', card)?.remove();
    $('[data-ak="skip"]', card)?.remove();
    const sol = item.solution ? pembahasanHtml(item.solution, item.solution.scene ? 'scene' : undefined) : null;
    $('.qz-fb', card)!.innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}">
        <div><h4>${icon(ok ? 'celebration' : 'error', { filled: true })}${ok ? 'Benar!' : 'Belum tepat'}</h4><p>Jawaban benar: ${correctText(item)}</p></div>
        <div class="qz-exp">${rt(item.explain)}</div>
      </div>
      ${sol ? `<div class="ak-sol"><h4 class="qz-h">${icon('menu_book')}Pembahasan lengkap</h4>${sol}</div>` : ''}
      <div class="row">
        <button class="btn fill" type="button" data-ak="next">${icon('arrow_forward')}Soal baru <kbd>N</kbd></button>
        ${o.onKonsep ? `<button class="btn text" type="button" data-ak="konsep">${icon('menu_book')}Baca konsep ${esc(subName[gen.sub] ?? '')}</button>` : ''}
      </div>`;
    if (item.solution) mountSolutionFig(card, item.solution.scene);
    $<HTMLElement>('[data-ak="next"]', card)!.focus();
  }

  card.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-ak]');
    if (!b || !cur) return;
    const act = b.dataset.ak;
    const key = cur.gen.id + '/' + cur.seed;
    if (act === 'check') check();
    else if (act === 'skip' || act === 'next') next();
    else if (act === 'konsep') o.onKonsep?.(cur.gen.sub);
    else if (act === 'flag') {
      const on = progress.toggleFlag(key);
      b.setAttribute('aria-pressed', String(on));
      b.innerHTML = `${icon(on ? 'bookmark' : 'bookmark_add', { filled: on })}<span>${on ? 'Ditandai' : 'Tandai untuk diulang'}</span>`;
      toast(on ? 'Soal ditandai untuk diulang' : 'Tanda dihapus');
    } else if (act === 'share') {
      const url = location.href.split('#')[0] + href(o.topic, 'acak', cur.gen.id, String(cur.seed));
      void copyText(url).then((ok) => toast(ok ? 'Tautan soal disalin' : url));
    }
  });

  // pintasan N = soal baru (setelah menjawab), hanya saat kartu terlihat
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'n' && e.key !== 'N') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target as HTMLElement;
    if (t.closest('input, textarea, select, [contenteditable]')) return;
    if (!cur?.checked || !card.offsetParent) return;
    const rc = card.getBoundingClientRect();
    if (rc.bottom < 0 || rc.top > window.innerHeight) return;
    e.preventDefault();
    next();
  };
  window.addEventListener('keydown', onKey);
  onCleanup(() => window.removeEventListener('keydown', onKey));

  const toggle = <T>(set: Set<T>, v: T) => {
    if (set.has(v) && set.size > 1) set.delete(v);
    else set.add(v);
  };
  $('.ak-fbody', host)!.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-v]');
    if (!b) return;
    const grp = b.parentElement!.id;
    const v = b.dataset.v!;
    if (grp === 'ak-mode') mode = v as AcakMode;
    else if (grp === 'ak-subs') toggle(filt.subs, v);
    else if (grp === 'ak-lv') toggle(filt.lv, Number(v) as Level);
    else if (grp === 'ak-kind') toggle(filt.kinds, v as Kind);
    else return;
    if (grp !== 'ak-mode')
      $$('[data-v]', b.parentElement!).forEach((x) => {
        const on =
          grp === 'ak-subs'
            ? filt.subs.has(x.dataset.v!)
            : grp === 'ak-lv'
              ? filt.lv.has(Number(x.dataset.v) as Level)
              : filt.kinds.has(x.dataset.v as Kind);
        x.setAttribute('aria-pressed', String(on));
      });
    paintFilters();
    save();
    // soal yang belum dijawab dan tidak lagi cocok diganti
    if (!cur) next(false);
    else if (!cur.checked && !pool().includes(cur.gen)) next(false);
  });

  paintFilters();
  next(false);

  return {
    open(genId, seed) {
      const gen = o.gens.find((g) => g.id === genId);
      if (!gen || !Number.isFinite(seed)) return false;
      if (cur && cur.gen.id === genId && cur.seed === seed) return true;
      show(gen, seed >>> 0, false);
      return true;
    },
  };
}
