/**
 * Kuis parametrik: memilih generator secara acak, menampilkan soal satu per
 * satu dengan umpan balik langsung, lalu skor, ulasan per soal, rekomendasi
 * subtopik, dan skor terbaik (localStorage). Dipakai halaman materi dan kuis campuran.
 */
import type { GenItem, Generator } from '../content/types';
import { $, $$, esc } from '../core/dom';
import { icon } from '../core/icons';
import { rt } from '../core/tex';
import { checkAnswer, type Response } from '../quiz/checker';
import { randomSeed, rng } from '../quiz/rng';
import { progress } from '../progress';
import { answerUi, correctText, lockAnswer, readResponse, wireAnswer } from './quizitem';

export interface QuizOpts {
  /** Kunci skor terbaik (id materi atau 'campuran'). */
  key: string;
  gens: Generator[];
  /** Nama subtopik, berkunci `sub` atau `topik/sub` (wajib bila generator dari beberapa materi). */
  subNames: Record<string, string>;
  /** Kuis campuran: chip materi untuk memilih semua subtopik satu materi sekaligus. */
  topics?: { id: string; name: string }[];
  /** Dipanggil saat siswa memilih "pelajari lagi" untuk subtopik tertentu. */
  onSub?: (sub: string, topic: string) => void;
}

interface Played {
  gen: Generator;
  item: GenItem;
  res: Response;
  ok: boolean;
}

/** Kunci subtopik unik lintas materi (`energi` ada di rotasi dan elastisitas). */
const keyOf = (g: Generator) => g.topic + '/' + g.sub;

export function mountQuiz(host: HTMLElement, o: QuizOpts): void {
  let n = 10;
  let played: Played[] = [];
  let queue: { gen: Generator; item: GenItem }[] = [];
  const subs = [...new Set(o.gens.map(keyOf))];
  const subsOn = new Set(subs);
  const nameOf = (k: string) => o.subNames[k] ?? o.subNames[k.split('/')[1]] ?? k;
  const topicName = (id: string) => o.topics?.find((t) => t.id === id)?.name ?? id;
  const subsOf = (topic: string) => subs.filter((k) => k.startsWith(topic + '/'));
  const chip = (s: string) =>
    `<button class="chip" type="button" data-sub="${s}" aria-pressed="${subsOn.has(s)}">${esc(nameOf(s))}</button>`;
  const syncChips = () => {
    $$<HTMLElement>('#qz-subs .chip', host).forEach((x) =>
      x.setAttribute('aria-pressed', String(subsOn.has(x.dataset.sub!))),
    );
    $$<HTMLElement>('#qz-topics .chip', host).forEach((x) => {
      const ks = subsOf(x.dataset.topic!);
      const on = ks.filter((k) => subsOn.has(k)).length;
      x.setAttribute('aria-pressed', on === 0 ? 'false' : on === ks.length ? 'true' : 'mixed');
    });
    const c = $('#qz-count', host);
    if (c) c.textContent = `· ${o.gens.filter((g) => subsOn.has(keyOf(g))).length} jenis soal dipilih`;
  };

  const start = () => {
    const best = progress.bestScore(o.key);
    host.innerHTML = `<div class="qcard">
      <div><h3 class="qz-title">${icon('quiz')}Kuis parametrik</h3><p>Angka diacak setiap kali, jadi kamu bisa berlatih berulang kali. ${o.gens.length} jenis soal dari ${subs.length} subtopik.</p></div>
      <div class="field"><span class="lbl" id="qz-n-l">Jumlah soal</span><div class="seg" id="qz-n" role="group" aria-labelledby="qz-n-l">${[
        5, 10, 15,
      ]
        .map((k) => `<button type="button" data-v="${k}" aria-pressed="${k === n}">${k} soal</button>`)
        .join('')}</div></div>
      ${
        o.topics
          ? `<div class="field"><span class="lbl">Materi</span><div class="chips" id="qz-topics" role="group" aria-label="Pilih materi">${o.topics
              .map((t) => `<button class="chip" type="button" data-topic="${t.id}">${esc(t.name)}</button>`)
              .join('')}</div></div>`
          : ''
      }
      <div class="field" id="qz-subs"><span class="lbl">Subtopik <span class="muted" id="qz-count"></span></span>${
        o.topics
          ? o.topics
              .map(
                (t) =>
                  `<div class="qz-grp"><span class="qz-gl">${esc(t.name)}</span><div class="chips" role="group" aria-label="Subtopik ${esc(t.name)}">${subsOf(t.id).map(chip).join('')}</div></div>`,
              )
              .join('')
          : `<div class="chips" role="group" aria-label="Pilih subtopik">${subs.map(chip).join('')}</div>`
      }</div>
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
      syncChips();
    });
    $('#qz-topics', host)?.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>('[data-topic]');
      if (!b) return;
      const ks = subsOf(b.dataset.topic!);
      const all = ks.every((k) => subsOn.has(k));
      if (all && subsOn.size > ks.length) ks.forEach((k) => subsOn.delete(k));
      else ks.forEach((k) => subsOn.add(k));
      syncChips();
    });
    syncChips();
    $('#qz-start', host)!.addEventListener('click', () => begin());
  };

  const begin = () => {
    const pool = o.gens.filter((g) => subsOn.has(keyOf(g)));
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
      <div class="qz-top"><span class="tag c">${esc((o.topics ? topicName(gen.topic) + ' · ' : '') + nameOf(keyOf(gen)))}</span><span>Soal ${i + 1} dari ${queue.length}</span></div>
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${queue.length}" aria-valuenow="${i}" aria-label="Kemajuan kuis"><i style="width:${(100 * i) / queue.length}%"></i></div>
      <div class="qz-q">${rt(item.q)}</div>
      <div class="qz-ans">${answerUi(item, 'qz-in')}</div>
      <div class="qz-warn" aria-live="polite"></div>
      <div class="row"><button class="btn fill" type="button" id="qz-check">${icon('check')}Periksa</button></div>
      <div class="qz-fb" aria-live="polite"></div>
    </div>`;
    const box = $('.qz-ans', host)!;
    $<HTMLElement>('input, button', box)?.focus();
    wireAnswer(box, item, () => $<HTMLButtonElement>('#qz-check', host)?.click());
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
      lockAnswer(box, item);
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
      <div class="qz-score"><div class="big">${pct}</div><div><h3>${pct >= 80 ? 'Mantap!' : pct >= 60 ? 'Bagus, sedikit lagi' : 'Terus berlatih'}</h3><p>${right} dari ${played.length} soal benar.${record && pct > 0 ? ' Skor terbaik baru!' : ''}</p></div></div>
      ${
        weak.size
          ? `<div><h4 class="qz-h">${icon('school')}Pelajari lagi</h4><div class="chips">${[...weak.values()]
              .map(
                (w) =>
                  `<button class="chip" type="button" data-sub="${w.sub}" data-topic="${w.topic}">${icon('menu_book')}${esc(nameOf(w.topic + '/' + w.sub))}</button>`,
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

  start();
}
