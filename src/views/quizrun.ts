/**
 * Kuis parametrik: memilih generator secara acak, menampilkan soal satu per
 * satu dengan umpan balik langsung, lalu skor, ulasan per soal, rekomendasi
 * subtopik, dan skor terbaik (localStorage). Dipakai halaman materi dan kuis campuran.
 */
import type { GenItem, Generator } from '../content/types';
import { $, $$, esc } from '../core/dom';
import { icon } from '../core/icons';
import { rt } from '../core/tex';
import { fmtTex } from '../core/units';
import { checkAnswer, type Response } from '../quiz/checker';
import { randomSeed, rng } from '../quiz/rng';
import { progress } from '../progress';

const LETTER = 'ABCDEFGHIJ';

export interface QuizOpts {
  /** Kunci skor terbaik (id materi atau 'campuran'). */
  key: string;
  gens: Generator[];
  subNames: Record<string, string>;
  /** Dipanggil saat siswa memilih "pelajari lagi" untuk subtopik tertentu. */
  onSub?: (sub: string, topic: string) => void;
}

interface Played {
  gen: Generator;
  item: GenItem;
  res: Response;
  ok: boolean;
}

function correctText(item: GenItem): string {
  switch (item.kind) {
    case 'num':
      return rt(`$${fmtTex(item.value, { sig: 3 })}${item.unit ? `\\un{${item.unit}}` : ''}$`);
    case 'mc':
      return `<b>${LETTER[item.ans]}.</b> ${rt(item.opts[item.ans])}`;
    case 'multi':
      return item.ans.map((i) => `<b>${LETTER[i]}</b>`).join(', ');
    case 'bs':
      return item.ans.map((v, i) => `${i + 1}: <b>${v ? 'Benar' : 'Salah'}</b>`).join(' · ');
    case 'order':
      return item.ans.map((i) => rt(item.items[i])).join(' → ');
  }
}

function answerUi(item: GenItem): string {
  switch (item.kind) {
    case 'num':
      return `<div class="ansrow"><label for="qz-in">Jawaban</label><input class="num" id="qz-in" inputmode="decimal" autocomplete="off" placeholder="mis. 2,5">${item.unit ? `<span>${rt(`$\\un{${item.unit}}$`)}</span>` : ''}</div><p class="hint">${icon('info')}Koma atau titik desimal, pecahan (3/4), atau notasi ilmiah (2,5×10^5). Toleransi ±${Math.round((item.tol ?? 0.01) * 100)}%.</p>`;
    case 'mc':
    case 'multi':
      return `${item.kind === 'multi' ? `<p class="hint">${icon('info')}Pilih semua jawaban yang benar.</p>` : ''}<div class="mc" role="group" aria-label="Pilihan jawaban">${item.opts
        .map(
          (o, i) =>
            `<button type="button" data-opt="${i}" aria-pressed="false"><b>${LETTER[i]}</b><span>${rt(o)}</span></button>`,
        )
        .join('')}</div>`;
    case 'bs':
      return `<div class="bs">${item.stmts
        .map(
          (s, i) =>
            `<div class="bs-row"><div>${i + 1}. ${rt(s)}</div><div class="seg" role="group" aria-label="Pernyataan ${i + 1}"><button type="button" data-bs="${i}" data-v="1" aria-pressed="false">Benar</button><button type="button" data-bs="${i}" data-v="0" aria-pressed="false">Salah</button></div></div>`,
        )
        .join('')}</div>`;
    case 'order':
      return `<p class="hint">${icon('info')}Atur urutan dengan tombol panah (paling atas = urutan pertama).</p><ol class="order">${item.items
        .map(
          (s, i) =>
            `<li data-i="${i}"><span>${rt(s)}</span><span class="ob"><button class="iconbtn" type="button" data-mv="-1" aria-label="Naikkan">${icon('keyboard_arrow_up')}</button><button class="iconbtn" type="button" data-mv="1" aria-label="Turunkan">${icon('keyboard_arrow_down')}</button></span></li>`,
        )
        .join('')}</ol>`;
  }
}

function readResponse(item: GenItem, box: HTMLElement): Response {
  switch (item.kind) {
    case 'num': {
      const v = $<HTMLInputElement>('#qz-in', box)!.value.trim();
      return v || null;
    }
    case 'mc': {
      const b = $('[data-opt][aria-pressed="true"]', box);
      return b ? Number(b.dataset.opt) : null;
    }
    case 'multi': {
      const s = $$('[data-opt][aria-pressed="true"]', box).map((b) => Number(b.dataset.opt));
      return s.length ? s : null;
    }
    case 'bs': {
      const r = item.stmts.map((_, i) => $(`[data-bs="${i}"][aria-pressed="true"]`, box)?.dataset.v ?? null);
      return r.some((x) => x === null) ? null : r.map((x) => x === '1');
    }
    case 'order':
      return $$('.order li', box).map((li) => Number(li.dataset.i));
  }
}

export function mountQuiz(host: HTMLElement, o: QuizOpts): void {
  let n = 10;
  let subsOn = new Set(o.gens.map((g) => g.sub));
  let played: Played[] = [];
  let queue: { gen: Generator; item: GenItem }[] = [];
  const subs = [...new Set(o.gens.map((g) => g.sub))];

  const start = () => {
    const best = progress.bestScore(o.key);
    host.innerHTML = `<div class="qcard">
      <div><h3 class="qz-title">${icon('quiz')}Kuis parametrik</h3><p>Angka diacak setiap kali, jadi kamu bisa berlatih berulang kali. ${o.gens.length} jenis soal dari ${subs.length} subtopik.</p></div>
      <div class="field"><span class="lbl" id="qz-n-l">Jumlah soal</span><div class="seg" id="qz-n" role="group" aria-labelledby="qz-n-l">${[
        5, 10, 15,
      ]
        .map((k) => `<button type="button" data-v="${k}" aria-pressed="${k === n}">${k} soal</button>`)
        .join('')}</div></div>
      <div class="field"><span class="lbl">Subtopik</span><div class="chips" id="qz-subs" role="group" aria-label="Pilih subtopik">${subs
        .map(
          (s) =>
            `<button class="chip" type="button" data-sub="${s}" aria-pressed="${subsOn.has(s)}">${esc(o.subNames[s] ?? s)}</button>`,
        )
        .join('')}</div></div>
      <div class="row qz-go"><button class="btn fill lg" type="button" id="qz-start">${icon('play_arrow')}Mulai kuis</button>${best != null ? `<span class="tag">${icon('star', { filled: true })}Skor terbaik ${best}</span>` : ''}</div>
    </div>`;
    $('#qz-n', host)!.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>('button[data-v]');
      if (!b) return;
      n = Number(b.dataset.v);
      $$('#qz-n button', host).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
    $('#qz-subs', host)!.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>('[data-sub]');
      if (!b) return;
      const s = b.dataset.sub!;
      if (subsOn.has(s) && subsOn.size > 1) subsOn.delete(s);
      else subsOn.add(s);
      $$('#qz-subs .chip', host).forEach((x) => x.setAttribute('aria-pressed', String(subsOn.has(x.dataset.sub!))));
    });
    $('#qz-start', host)!.addEventListener('click', () => begin());
  };

  const begin = () => {
    const pool = o.gens.filter((g) => subsOn.has(g.sub));
    const seed = randomSeed();
    const r = rng(seed);
    queue = [];
    let bag: Generator[] = [];
    for (let i = 0; i < n; i++) {
      if (!bag.length) bag = r.shuffle(pool);
      const gen = bag.pop()!;
      queue.push({ gen, item: gen.make(rng(seed + 7919 * (i + 1))) });
    }
    played = [];
    ask(0);
  };

  const ask = (i: number) => {
    const { gen, item } = queue[i];
    host.innerHTML = `<div class="qcard">
      <div class="qz-top"><span class="tag c">${esc(o.subNames[gen.sub] ?? gen.sub)}</span><span>Soal ${i + 1} dari ${queue.length}</span></div>
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${queue.length}" aria-valuenow="${i}" aria-label="Kemajuan kuis"><i style="width:${(100 * i) / queue.length}%"></i></div>
      <div class="qz-q">${rt(item.q)}</div>
      <div class="qz-ans">${answerUi(item)}</div>
      <div class="qz-warn" aria-live="polite"></div>
      <div class="row"><button class="btn fill" type="button" id="qz-check">${icon('check')}Periksa</button></div>
      <div class="qz-fb" aria-live="polite"></div>
    </div>`;
    const box = $('.qz-ans', host)!;
    $<HTMLElement>('input, button', box)?.focus();
    box.addEventListener('click', (e) => {
      const t = e.target as Element;
      const opt = t.closest<HTMLButtonElement>('[data-opt]');
      if (opt && !opt.disabled) {
        if (item.kind === 'mc')
          $$('[data-opt]', box).forEach((b) => b !== opt && b.setAttribute('aria-pressed', 'false'));
        opt.setAttribute('aria-pressed', String(opt.getAttribute('aria-pressed') !== 'true'));
      }
      const bs = t.closest<HTMLButtonElement>('[data-bs]');
      if (bs && !bs.disabled)
        $$(`[data-bs="${bs.dataset.bs}"]`, box).forEach((b) => b.setAttribute('aria-pressed', String(b === bs)));
      const mv = t.closest<HTMLButtonElement>('[data-mv]');
      if (mv && !mv.disabled) {
        const li = mv.closest('li')!;
        const d = Number(mv.dataset.mv);
        const sib = d < 0 ? li.previousElementSibling : li.nextElementSibling;
        if (sib) {
          if (d < 0) sib.before(li);
          else sib.after(li);
          mv.focus();
        }
      }
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.target as Element).matches('input')) $<HTMLButtonElement>('#qz-check', host)?.click();
    });
    $('#qz-check', host)!.addEventListener('click', () => {
      const res = readResponse(item, box);
      if (res === null) {
        $('.qz-warn', host)!.innerHTML =
          `<p class="note warn">${icon('warning')}<span>${item.kind === 'num' ? 'Isi jawaban dulu.' : 'Lengkapi pilihanmu dulu.'}</span></p>`;
        return;
      }
      $('.qz-warn', host)!.innerHTML = '';
      const ok = checkAnswer(item, res);
      played.push({ gen, item, res, ok });
      progress.recordGen(gen.id, ok);
      $$<HTMLButtonElement | HTMLInputElement>('button, input', box).forEach((b) => (b.disabled = true));
      if (item.kind === 'mc' || item.kind === 'multi') {
        const want = Array.isArray(item.ans) ? item.ans : [item.ans];
        $$('[data-opt]', box).forEach((b) => {
          const k = Number(b.dataset.opt);
          b.classList.toggle('right', want.includes(k));
          b.classList.toggle('wrong', b.getAttribute('aria-pressed') === 'true' && !want.includes(k));
        });
      }
      const last = i === queue.length - 1;
      $('#qz-check', host)!.remove();
      $('.qz-fb', host)!.innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}">
        <div><h4>${icon(ok ? 'celebration' : 'error', { filled: true })}${ok ? 'Benar!' : 'Belum tepat'}</h4><p>Jawaban benar: ${correctText(item)}</p></div>
        <div class="qz-exp">${rt(item.explain)}</div>
      </div>
      <div class="row"><button class="btn fill" type="button" id="qz-next">${icon(last ? 'flag' : 'arrow_forward')}${last ? 'Lihat hasil' : 'Soal berikutnya'}</button></div>`;
      const nx = $<HTMLButtonElement>('#qz-next', host)!;
      nx.focus();
      nx.addEventListener('click', () => (last ? result() : ask(i + 1)));
    });
  };

  const result = () => {
    const right = played.filter((p) => p.ok).length;
    const pct = Math.round((100 * right) / played.length);
    const subs: Record<string, [number, number]> = {};
    for (const p of played) {
      const k = p.gen.topic + '/' + p.gen.sub;
      const s = (subs[k] ??= [0, 0]);
      s[0] += p.ok ? 1 : 0;
      s[1] += 1;
    }
    const record = progress.addQuiz({ key: o.key, pct, n: played.length, subs });
    const weak = new Map<string, { sub: string; topic: string }>();
    played
      .filter((p) => !p.ok)
      .forEach((p) => weak.set(p.gen.topic + p.gen.sub, { sub: p.gen.sub, topic: p.gen.topic }));
    host.innerHTML = `<div class="qcard">
      <div class="qz-score"><div class="big">${pct}</div><div><h3>${pct >= 80 ? 'Mantap!' : pct >= 60 ? 'Bagus, sedikit lagi' : 'Terus berlatih'}</h3><p>${right} dari ${played.length} soal benar.${record ? ' Skor terbaik baru!' : ''}</p></div></div>
      ${
        weak.size
          ? `<div><h4 class="qz-h">${icon('school')}Pelajari lagi</h4><div class="chips">${[...weak.values()]
              .map(
                (w) =>
                  `<button class="chip" type="button" data-sub="${w.sub}" data-topic="${w.topic}">${icon('menu_book')}${esc(o.subNames[w.sub] ?? w.sub)}</button>`,
              )
              .join('')}</div></div>`
          : ''
      }
      <div><h4 class="qz-h">${icon('fact_check')}Ulasan</h4><ol class="qz-review">${played
        .map(
          (p) =>
            `<li class="${p.ok ? 'ok' : 'no'}">${icon(p.ok ? 'check_circle' : 'cancel', { filled: true })}<div><div class="qz-rq">${rt(p.item.q)}</div><div class="qz-ra">Jawaban benar: ${correctText(p.item)}</div></div></li>`,
        )
        .join('')}</ol></div>
      <div class="row"><button class="btn fill" type="button" id="qz-again">${icon('replay')}Kuis baru</button><button class="btn tonal" type="button" id="qz-setup">${icon('tune')}Ubah pengaturan</button></div>
    </div>`;
    $('#qz-again', host)!.addEventListener('click', begin);
    $('#qz-setup', host)!.addEventListener('click', start);
    host
      .querySelectorAll<HTMLElement>('[data-sub][data-topic]')
      .forEach((b) => b.addEventListener('click', () => o.onSub?.(b.dataset.sub!, b.dataset.topic!)));
    $<HTMLElement>('.qz-score', host)?.scrollIntoView({ block: 'nearest' });
  };

  subsOn = new Set(subs);
  start();
}
