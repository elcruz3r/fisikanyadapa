/**
 * Bank soal: daftar contoh soal dengan filter subtopik/level/format, pencarian,
 * "Buka semua", mode "Coba dulu", tanda sudah dipelajari, dan tautan per soal.
 * Isi kartu (KaTeX, diagram) dirender malas saat kartu terlihat/dibuka.
 */
import { FORMAT_NAME, type Example, type Format, type TopicContent } from '../content/types';
import { LEVELS } from '../content/topics';
import { $, $$, coalesce, copyText, esc, onCleanup, toast } from '../core/dom';
import { icon } from '../core/icons';
import { mountPlot } from '../core/plot';
import { mountScene, type SceneController } from '../core/scene/mount';
import { BADGE_SHAPES, shapeSVG } from '../core/shapes';
import { rt } from '../core/tex';
import { isClose, parseNum } from '../core/units';
import { rng } from '../quiz/rng';
import { progress } from '../progress';
import { studied } from '../store';
import { href } from '../router';
import { pembahasanHtml } from './pembahasan';

const LETTER = 'ABCDEFGHIJ';

/** Hash string sederhana untuk benih acak deterministik (urutan menjodohkan). */
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

/** Teks polos untuk pencarian (tanpa tag HTML dan perintah TeX). */
const plain = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[${}^_\\]/g, ' ')
    .toLowerCase();

/** Urutan kanan untuk soal menjodohkan (diacak tetap per soal). */
export function jdOrder(ex: Example): number[] {
  const n = ex.pairs?.length ?? 0;
  const r = rng(hash(ex.id));
  let order = r.shuffle([...Array(n).keys()]);
  // hindari urutan identik dengan kunci
  if (n > 1 && order.every((v, i) => v === i)) order = [...order.slice(1), order[0]];
  return order;
}

function optionsHtml(ex: Example): string {
  if (ex.form === 'JD' && ex.pairs) {
    const order = jdOrder(ex);
    return `<div class="jd"><ol>${ex.pairs.map(([l]) => `<li>${rt(l)}</li>`).join('')}</ol><ol type="A">${order
      .map((i) => `<li>${rt(ex.pairs![i][1])}</li>`)
      .join('')}</ol></div>`;
  }
  if (!ex.opts) return '';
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

function flagBtn(on: boolean): string {
  return `${icon(on ? 'bookmark' : 'bookmark_add', { filled: on })}`;
}

function headHtml(ex: Example, no: number, subName: string, done: boolean, links: string): string {
  const flagged = progress.isFlagged(ex.id);
  const hasFig = !!(ex.scene || ex.plot);
  const tryable = !!(ex.numeric || (ex.opts && ['PG', 'PGK', 'BS'].includes(ex.form)));
  return `<article class="ex" id="ex-${ex.id}" data-id="${ex.id}">
    <div class="ex-head">
      <div class="badge${done ? ' done' : ''}" aria-hidden="true">${shapeSVG(BADGE_SHAPES[no % BADGE_SHAPES.length])}<span>${no}</span></div>
      <div>
        <div class="ex-meta"><span class="tag c">${esc(subName)}</span><span class="tag lv-${ex.lv}">${LEVELS[ex.lv]}</span><span class="tag">${FORMAT_NAME[ex.form]}</span>${ex.src ? `<span class="tag">${ex.src}</span>` : ''}${done ? `<span class="tag" data-done>${icon('task_alt')}Dipelajari</span>` : ''}<span class="ex-st">${statusHtml(ex.id)}</span></div>
        <h3 class="ex-type">${esc(ex.type)}</h3>
        <div class="ex-qwrap${hasFig ? ' fig' : ''}"><div class="ex-q" data-lazy></div>${hasFig ? '<div class="ex-fig"></div>' : ''}</div>
        <div class="ex-try" hidden></div>
      </div>
    </div>
    <div class="ex-actions">
      ${tryable ? `<button class="btn tonal sm" type="button" data-act="try">${icon('edit_note')}Coba dulu</button>` : ''}
      <button class="btn fill sm" type="button" data-act="open" aria-expanded="false" aria-controls="exb-${ex.id}">${icon('visibility')}<span>Lihat pembahasan</span></button>
      <button class="btn text sm" type="button" data-act="done" aria-pressed="${done}">${icon('task_alt', { filled: done })}<span>${done ? 'Sudah dipelajari' : 'Tandai dipelajari'}</span></button>
      <button class="iconbtn" type="button" data-act="link" aria-label="Salin tautan soal ini" title="Salin tautan">${icon('link')}</button>
      <button class="iconbtn" type="button" data-act="flag" aria-pressed="${flagged}" aria-label="Tandai untuk diulang" title="Tandai untuk diulang">${flagBtn(flagged)}</button>
      ${links}
    </div>
    <div class="ex-body noviz" id="exb-${ex.id}" role="region" aria-label="Pembahasan"></div>
  </article>`;
}

function bodyHtml(ex: Example, fbdReveal: boolean): string {
  return pembahasanHtml(ex, fbdReveal ? 'reveal' : undefined);
}

/* ---------- mode "Coba dulu" ---------- */

function tryHtml(ex: Example): string {
  if (ex.numeric) {
    return `<div class="ansrow"><label for="try-${ex.id}">Jawabanmu</label><input class="num" id="try-${ex.id}" inputmode="decimal" autocomplete="off" placeholder="mis. 2,5">${ex.numeric.unit ? `<span>${rt('$\\un{' + ex.numeric.unit + '}$')}</span>` : ''}<button class="btn fill sm" type="button" data-act="check">${icon('check')}Periksa</button></div><p class="hint">${icon('info')}Boleh koma atau titik desimal, pecahan (3/4), atau notasi ilmiah (2,5×10^5). Toleransi ±${Math.round((ex.numeric.tol ?? 0.01) * 100)}%.</p><div class="try-fb" aria-live="polite"></div>`;
  }
  const opts = ex.opts ?? [];
  if (ex.form === 'BS') {
    return `<div class="bs">${opts
      .map(
        (o, i) =>
          `<div class="bs-row"><div>${i + 1}. ${rt(o)}</div><div class="seg" role="group" aria-label="Pernyataan ${i + 1}"><button type="button" data-bs="${i}" data-v="1" aria-pressed="false">Benar</button><button type="button" data-bs="${i}" data-v="0" aria-pressed="false">Salah</button></div></div>`,
      )
      .join(
        '',
      )}</div><button class="btn fill sm" type="button" data-act="check">${icon('check')}Periksa</button><div class="try-fb" aria-live="polite"></div>`;
  }
  const multi = ex.form === 'PGK';
  return `${multi ? `<p class="hint">${icon('info')}Pilih semua jawaban yang benar.</p>` : ''}<div class="mc">${opts
    .map(
      (o, i) =>
        `<button type="button" data-opt="${i}" aria-pressed="false"><b>${LETTER[i]}</b><span>${rt(o)}</span></button>`,
    )
    .join(
      '',
    )}</div><button class="btn fill sm" type="button" data-act="check">${icon('check')}Periksa</button><div class="try-fb" aria-live="polite"></div>`;
}

function checkTry(ex: Example, box: HTMLElement): boolean | null {
  if (ex.numeric) {
    const v = parseNum($<HTMLInputElement>('input', box)!.value);
    if (Number.isNaN(v)) return null;
    return isClose(v, ex.numeric.value, ex.numeric.tol ?? 0.01);
  }
  const ans = ex.ans;
  if (ex.form === 'BS' && Array.isArray(ans)) {
    const picked = ans.map((_, i) => $(`[data-bs="${i}"][aria-pressed="true"]`, box)?.dataset.v ?? null);
    if (picked.some((p) => p === null)) return null;
    return picked.every((p, i) => Number(p) === ans[i]);
  }
  const sel = $$('[data-opt][aria-pressed="true"]', box).map((b) => Number(b.dataset.opt));
  if (!sel.length) return null;
  const want = (Array.isArray(ans) ? ans : [ans]).slice().sort();
  const ok = sel.length === want.length && sel.sort().every((v, i) => v === want[i]);
  // tandai benar/salah pada pilihan
  $$<HTMLButtonElement>('[data-opt]', box).forEach((b) => {
    const i = Number(b.dataset.opt);
    b.classList.toggle('right', want.includes(i));
    b.classList.toggle('wrong', b.getAttribute('aria-pressed') === 'true' && !want.includes(i));
  });
  return ok;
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

function linksHtml(ex: Example, l: BankLinks): string {
  const out: string[] = [];
  if (l.hasKonsep?.(ex.sub))
    out.push(
      `<button class="btn text sm" type="button" data-act="konsep">${icon('menu_book')}<span>Baca konsepnya</span></button>`,
    );
  const lab = l.labFor?.(ex.sub);
  if (lab)
    out.push(
      `<button class="btn text sm" type="button" data-act="lab" data-lab="${lab.id}" title="${esc(lab.title)}">${icon('science')}<span>Buka di lab</span></button>`,
    );
  if (l.mirip?.(ex.id))
    out.push(
      `<button class="btn text sm" type="button" data-act="mirip">${icon('shuffle')}<span>Coba soal mirip</span></button>`,
    );
  return out.length ? `<span class="ex-links">${out.join('')}</span>` : '';
}

export function mountBank(host: HTMLElement, content: TopicContent, links: BankLinks = {}): BankController {
  const { examples, subs, topic } = content;
  const subName = Object.fromEntries(subs.map((s) => [s.id, s.name]));
  const byId = new Map(examples.map((e) => [e.id, e]));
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
  if (typeof saved.st === 'string' && ['belum', 'salah', 'tandai'].includes(saved.st)) filt.st = saved.st;
  const save = () =>
    progress.update((d) => {
      d.ui.bank[topic] = { sub: filt.sub, lv: filt.lv, form: filt.form, st: filt.st };
    });
  const figs = new Map<string, SceneController | null>();

  host.innerHTML = `
    <div class="ex-tools">
      <label class="search">${icon('search')}<input type="search" id="bk-q" placeholder="Cari soal, mis. katrol, yo-yo" aria-label="Cari soal"></label>
      <div class="row">
        <label><span class="sr-only">Level</span><select class="sel" id="bk-lv"><option value="0">Semua level</option>${(
          [1, 2, 3, 4] as const
        )
          .map((l) => `<option value="${l}">${LEVELS[l]}</option>`)
          .join('')}</select></label>
        <label><span class="sr-only">Format</span><select class="sel" id="bk-form"><option value="">Semua format</option>${forms
          .map((f) => `<option value="${f}">${FORMAT_NAME[f]}</option>`)
          .join('')}</select></label>
        <label><span class="sr-only">Status</span><select class="sel" id="bk-st"><option value="">Semua status</option><option value="belum">Belum dikerjakan</option><option value="salah">Salah</option><option value="tandai">Ditandai</option></select></label>
        <button class="btn out sm" type="button" id="bk-all" aria-pressed="false">${icon('unfold_more')}<span>Buka semua</span></button>
      </div>
    </div>
    <div class="chips subchips" role="group" aria-label="Filter subtopik"></div>
    <div class="bk-prog"><div class="progress" aria-hidden="true"><i></i></div><p id="bk-count" aria-live="polite"></p></div>
    <div class="exlist">${examples.map((e, i) => headHtml(e, i + 1, subName[e.sub] ?? e.sub, done.has(e.id), linksHtml(e, links))).join('')}</div>
    <p class="empty" id="bk-empty" hidden>${icon('search')}<br>Tidak ada soal yang cocok. Coba kata kunci atau filter lain.</p>`;

  const list = $('.exlist', host)!;
  const chipsEl = $('.subchips', host)!;

  const renderChips = () => {
    const d = studied.all();
    const total = examples.filter((e) => d.has(e.id)).length;
    chipsEl.innerHTML =
      `<button class="chip" type="button" data-sub="" aria-pressed="${filt.sub === ''}">Semua <span class="n">${total}/${examples.length}</span></button>` +
      subs
        .map((s) => {
          const xs = examples.filter((e) => e.sub === s.id);
          const k = xs.filter((e) => d.has(e.id)).length;
          return `<button class="chip" type="button" data-sub="${s.id}" aria-pressed="${filt.sub === s.id}">${s.icon ? icon(s.icon) : ''}${esc(s.name)} <span class="n">${k}/${xs.length}</span></button>`;
        })
        .join('');
    $<HTMLElement>('.bk-prog .progress i', host)!.style.width = `${(100 * total) / Math.max(1, examples.length)}%`;
  };

  const stOk = (id: string): boolean => {
    if (!filt.st) return true;
    const a = progress.data.attempts[id];
    if (filt.st === 'belum') return !a && !progress.isStudied(id);
    if (filt.st === 'salah') return !!a && !a.last;
    return progress.isFlagged(id);
  };

  /** Perbarui lencana status (dipanggil saat progres berubah). */
  const refreshStatus = () => {
    for (const e of examples) {
      const card = $('#ex-' + CSS.escape(e.id), list);
      if (!card) continue;
      const st = statusHtml(e.id);
      const box = $('.ex-st', card)!;
      if (box.innerHTML !== st) box.innerHTML = st;
      const fb = $('[data-act="flag"]', card)!;
      const on = progress.isFlagged(e.id);
      if (fb.getAttribute('aria-pressed') !== String(on)) {
        fb.setAttribute('aria-pressed', String(on));
        fb.innerHTML = flagBtn(on);
      }
    }
  };
  const refreshSoon = coalesce(refreshStatus);
  const offProg = progress.on('change', refreshSoon);
  onCleanup(() => {
    offProg();
    refreshSoon.cancel();
  });

  const apply = () => {
    let n = 0;
    for (const e of examples) {
      const ok =
        (!filt.sub || e.sub === filt.sub) &&
        (!filt.lv || e.lv === filt.lv) &&
        (!filt.form || e.form === filt.form) &&
        stOk(e.id) &&
        (!filt.q || filt.q.split(/\s+/).every((w) => index.get(e.id)!.includes(w)));
      $('#ex-' + CSS.escape(e.id), list)!.hidden = !ok;
      if (ok) n++;
    }
    $('#bk-count', host)!.textContent = `Menampilkan ${n} dari ${examples.length} soal`;
    $('#bk-empty', host)!.hidden = n > 0;
  };

  /* isi malas */
  const fill = (card: HTMLElement) => {
    const q = $('.ex-q[data-lazy]', card);
    if (!q) return;
    const ex = byId.get(card.dataset.id!)!;
    q.removeAttribute('data-lazy');
    q.innerHTML = rt(ex.q) + optionsHtml(ex);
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

  const setOpen = (card: HTMLElement, on: boolean) => {
    const ex = byId.get(card.dataset.id!)!;
    fill(card);
    const body = $('.ex-body', card)!;
    if (on && !body.innerHTML) body.innerHTML = bodyHtml(ex, !!ex.hideFbd);
    card.classList.toggle('open', on);
    const btn = $('[data-act="open"]', card)!;
    btn.setAttribute('aria-expanded', String(on));
    btn.innerHTML = `${icon(on ? 'visibility_off' : 'visibility')}<span>${on ? 'Tutup pembahasan' : 'Lihat pembahasan'}</span>`;
    if (on && ex.hideFbd) figs.get(ex.id)?.setFbd(true);
  };

  const setDone = (card: HTMLElement, on: boolean) => {
    $('.badge', card)!.classList.toggle('done', on);
    const b = $('[data-act="done"]', card)!;
    b.setAttribute('aria-pressed', String(on));
    b.innerHTML = `${icon('task_alt', { filled: on })}<span>${on ? 'Sudah dipelajari' : 'Tandai dipelajari'}</span>`;
    const meta = $('.ex-meta', card)!;
    $('[data-done]', meta)?.remove();
    if (on) meta.insertAdjacentHTML('beforeend', `<span class="tag" data-done>${icon('task_alt')}Dipelajari</span>`);
    renderChips();
  };

  host.addEventListener('click', (ev) => {
    const t = ev.target as HTMLElement;
    const chip = t.closest<HTMLElement>('.subchips .chip');
    if (chip) {
      filt.sub = chip.dataset.sub ?? '';
      renderChips();
      apply();
      save();
      return;
    }
    const card = t.closest<HTMLElement>('.ex');
    if (!card) return;
    const ex = byId.get(card.dataset.id!)!;
    const act = t.closest<HTMLElement>('[data-act]')?.dataset.act;
    const box = $('.ex-try', card)!;
    if (act === 'open') {
      const on = !card.classList.contains('open');
      setOpen(card, on);
      if (on) history.replaceState(null, '', href(topic, 'soal', ex.id));
    } else if (act === 'done') setDone(card, studied.toggle(ex.id));
    else if (act === 'konsep') links.onKonsep?.(ex.sub);
    else if (act === 'mirip') {
      const g = links.mirip?.(ex.id);
      if (g) links.onMirip?.(g);
    } else if (act === 'flag') toast(progress.toggleFlag(ex.id) ? 'Soal ditandai untuk diulang' : 'Tanda dihapus');
    else if (act === 'lab') links.onLab?.(t.closest<HTMLElement>('[data-lab]')!.dataset.lab!);
    else if (act === 'link') {
      const url = location.href.split('#')[0] + href(topic, 'soal', ex.id);
      void copyText(url).then((ok) => toast(ok ? 'Tautan soal disalin' : url));
    } else if (act === 'try') {
      fill(card);
      if (box.hidden) {
        box.innerHTML = tryHtml(ex);
        box.hidden = false;
        $<HTMLElement>('input, button', box)?.focus();
      } else box.hidden = true;
    } else if (act === 'check') {
      const res = checkTry(ex, box);
      const fb = $('.try-fb', box)!;
      if (res === null) {
        fb.innerHTML = `<p class="note warn">${icon('warning')}<span>${ex.numeric ? 'Tulis angka yang valid dulu.' : 'Pilih jawaban dulu.'}</span></p>`;
        return;
      }
      progress.recordAttempt(ex.id, res);
      fb.innerHTML = `<div class="note ${res ? 'ok' : 'warn'}">${icon(res ? 'celebration' : 'error')}<div><b>${res ? 'Benar!' : 'Belum tepat.'}</b> ${res ? 'Cocokkan langkahmu dengan pembahasan.' : 'Coba lagi atau buka pembahasan.'} <button class="btn text sm" type="button" data-act="open">${icon('visibility')}Lihat pembahasan</button></div></div>`;
    } else {
      const opt = t.closest<HTMLButtonElement>('[data-opt]');
      if (opt) {
        if (ex.form !== 'PGK')
          $$('[data-opt]', box).forEach((b) => b !== opt && b.setAttribute('aria-pressed', 'false'));
        opt.setAttribute('aria-pressed', String(opt.getAttribute('aria-pressed') !== 'true'));
        return;
      }
      const bs = t.closest<HTMLButtonElement>('[data-bs]');
      if (bs) {
        $$(`[data-bs="${bs.dataset.bs}"]`, box).forEach((b) => b.setAttribute('aria-pressed', String(b === bs)));
      }
    }
  });
  host.addEventListener('keydown', (ev) => {
    const t = ev.target as HTMLElement;
    if (ev.key === 'Enter' && t.matches('.ex-try input'))
      $<HTMLButtonElement>('[data-act="check"]', t.closest('.ex-try')!)?.click();
  });

  $<HTMLInputElement>('#bk-q', host)!.addEventListener('input', (e) => {
    filt.q = plain((e.target as HTMLInputElement).value).trim();
    apply();
  });
  $<HTMLSelectElement>('#bk-lv', host)!.addEventListener('change', (e) => {
    filt.lv = Number((e.target as HTMLSelectElement).value);
    apply();
    save();
  });
  $<HTMLSelectElement>('#bk-form', host)!.addEventListener('change', (e) => {
    filt.form = (e.target as HTMLSelectElement).value;
    apply();
    save();
  });
  $<HTMLSelectElement>('#bk-st', host)!.addEventListener('change', (e) => {
    filt.st = (e.target as HTMLSelectElement).value;
    apply();
    save();
  });
  const allBtn = $('#bk-all', host)!;
  allBtn.addEventListener('click', () => {
    const on = allBtn.getAttribute('aria-pressed') !== 'true';
    allBtn.setAttribute('aria-pressed', String(on));
    allBtn.innerHTML = `${icon(on ? 'unfold_less' : 'unfold_more')}<span>${on ? 'Tutup semua' : 'Buka semua'}</span>`;
    $$('.ex:not([hidden])', list).forEach((c) => setOpen(c, on));
  });

  $<HTMLSelectElement>('#bk-lv', host)!.value = String(filt.lv);
  $<HTMLSelectElement>('#bk-form', host)!.value = filt.form;
  $<HTMLSelectElement>('#bk-st', host)!.value = filt.st;
  renderChips();
  apply();

  return {
    open(id, scroll = true) {
      const card = $('#ex-' + CSS.escape(id), list);
      if (!card) return;
      if (card.hidden) {
        Object.assign(filt, { sub: '', lv: 0, form: '', st: '', q: '' });
        $<HTMLSelectElement>('#bk-st', host)!.value = '';
        $<HTMLInputElement>('#bk-q', host)!.value = '';
        $<HTMLSelectElement>('#bk-lv', host)!.value = '0';
        $<HTMLSelectElement>('#bk-form', host)!.value = '';
        renderChips();
        apply();
      }
      setOpen(card, true);
      if (scroll) {
        card.scrollIntoView({ block: 'start' });
        $<HTMLElement>('[data-act="open"]', card)?.focus({ preventScroll: true });
      }
    },
    setSub(sub) {
      filt.sub = sub;
      renderChips();
      apply();
      save();
    },
  };
}
