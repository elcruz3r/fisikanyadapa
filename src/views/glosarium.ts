/**
 * Glosarium #/glosarium[/<id>]: istilah Indonesia–Inggris ketiga materi.
 * Pencarian (Indonesia atau Inggris, tanpa peka aksen), filter materi, indeks huruf,
 * tautan ke kartu konsep subtopik, dan istilah terkait. #/glosarium/<id> menyorot satu istilah.
 */
import { GLOSARIUM, type Istilah } from '../content/glosarium';
import { TOPICS, topicById } from '../content/topics';
import { $, $$, esc } from '../core/dom';
import { icon } from '../core/icons';
import { rt, tex } from '../core/tex';
import { href } from '../router';
import { pageHero } from './pagehero';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const plain = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/\$[^$]*\$/g, ' ');
const letterOf = (t: Istilah) =>
  norm(t.id_term)
    .replace(/[^a-z]/g, '')[0]
    ?.toUpperCase() ?? '#';
const nameOf = new Map(GLOSARIUM.map((t) => [t.id, t.id_term]));

function termHtml(t: Istilah): string {
  const topic = t.topic === 'umum' ? undefined : topicById(t.topic);
  const facts = [
    t.sym ? `<span><b>Simbol</b> ${tex(t.sym)}</span>` : '',
    t.satuan ? `<span><b>Satuan</b> ${tex(t.satuan)}</span>` : '',
  ].join('');
  return `<article class="card gl-term ${topic ? 't-' + topic.key : 't-glo'}" id="gl-${t.id}" data-id="${t.id}" data-topic="${t.topic}" data-q="${esc(norm(t.id_term + ' ' + t.en + ' ' + plain(t.def)))}" tabindex="-1">
    <header><h3>${esc(t.id_term)}</h3><span class="gl-en" lang="en"><i>${esc(t.en)}</i></span>${topic ? `<span class="tag c">${esc(topic.short)}</span>` : '<span class="tag">Umum</span>'}</header>
    <p>${rt(t.def)}</p>
    ${t.rumus ? `<div class="gl-rumus">${tex(t.rumus, { display: true })}</div>` : ''}
    ${facts ? `<p class="gl-facts">${facts}</p>` : ''}
    <div class="gl-links">
      ${topic && t.subs?.length ? `<a href="${href(topic.id, 'konsep', t.subs[0])}">${icon('menu_book')}Baca konsepnya</a>` : ''}
      ${(t.lihat ?? [])
        .filter((id) => nameOf.has(id))
        .map(
          (id) =>
            `<a href="${href('glosarium', id)}" data-term="${id}">${icon('north_east')}${esc(nameOf.get(id)!)}</a>`,
        )
        .join('')}
    </div>
  </article>`;
}

export function render(el: HTMLElement, path: string[]): boolean {
  const letters = [...new Set(GLOSARIUM.map(letterOf))];
  const groups = letters.map((L) => ({ L, items: GLOSARIUM.filter((t) => letterOf(t) === L) }));
  const counts = TOPICS.map((t) => GLOSARIUM.filter((x) => x.topic === t.id).length);

  el.innerHTML = `
    ${pageHero({
      eyebrow: 'Glosarium',
      title: 'Istilah & padanannya',
      sub: 'Istilah fisika di ketiga materi beserta padanan bahasa Inggrisnya, definisi singkat, simbol, dan satuan. Berguna saat membaca buku atau video berbahasa Inggris.',
      shape: 'soft6',
      icon: 'dictionary',
      stats: [[GLOSARIUM.length, 'istilah'], ...TOPICS.map((t, i) => [counts[i], t.short] as [number, string])],
    })}
    <section class="sec gl-tools">
      <label class="search">${icon('search')}<input type="search" id="gl-q" placeholder="Cari istilah, mis. torsi, stress, pegas" aria-label="Cari istilah (Indonesia atau Inggris)"></label>
      <div class="chips" id="gl-topics" role="group" aria-label="Tampilkan materi">${[
        ...TOPICS.map((t) => [t.id, t.short]),
        ['umum', 'Umum'],
      ]
        .map(
          ([id, n]) => `<button class="chip" type="button" data-topic="${id}" aria-pressed="true">${esc(n)}</button>`,
        )
        .join('')}</div>
      <nav class="gl-az" aria-label="Indeks huruf">${letters.map((L) => `<a href="#gl-h-${L}" data-jump>${L}</a>`).join('')}</nav>
      <p class="muted" id="gl-count" aria-live="polite"></p>
    </section>
    <section class="sec gl-list">
      ${groups
        .map(
          (g) =>
            `<div class="gl-grp" data-letter="${g.L}"><h2 class="gl-h" id="gl-h-${g.L}">${g.L}</h2><div class="gl-items">${g.items.map(termHtml).join('')}</div></div>`,
        )
        .join('')}
      <p class="empty" id="gl-none" hidden>${icon('search')}<br>Tidak ada istilah yang cocok.</p>
    </section>`;

  const on = new Set(['umum', ...TOPICS.map((t) => t.id as string)]);
  const q = $<HTMLInputElement>('#gl-q', el)!;
  const apply = () => {
    const words = norm(q.value).split(/\s+/).filter(Boolean);
    let n = 0;
    for (const g of $$<HTMLElement>('.gl-grp', el)) {
      let k = 0;
      for (const c of $$<HTMLElement>('.gl-term', g)) {
        const ok = on.has(c.dataset.topic!) && words.every((w) => c.dataset.q!.includes(w));
        c.hidden = !ok;
        if (ok) k++;
      }
      g.hidden = k === 0;
      n += k;
    }
    $('#gl-none', el)!.hidden = n > 0;
    $('#gl-count', el)!.textContent = n === GLOSARIUM.length ? '' : `${n} istilah ditampilkan`;
    $$<HTMLAnchorElement>('.gl-az a', el).forEach((a) => {
      const g = $<HTMLElement>(`.gl-grp[data-letter="${a.textContent}"]`, el);
      a.classList.toggle('off', !!g?.hidden);
    });
  };
  q.addEventListener('input', apply);
  $('#gl-topics', el)!.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-topic]');
    if (!b) return;
    const id = b.dataset.topic!;
    if (on.has(id) && on.size > 1) on.delete(id);
    else on.add(id);
    $$<HTMLElement>('#gl-topics .chip', el).forEach((x) =>
      x.setAttribute('aria-pressed', String(on.has(x.dataset.topic!))),
    );
    apply();
  });
  el.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-jump]');
    if (!a) return;
    e.preventDefault();
    $(a.getAttribute('href')!, el)?.scrollIntoView({ block: 'start' });
  });
  return focusTerm(el, path[1]);
}

/** Sorot satu istilah (#/glosarium/<id>); kembalikan true bila sudah menggulir. */
function focusTerm(el: HTMLElement, id: string | undefined): boolean {
  if (!id) return false;
  const c = $<HTMLElement>(`#gl-${CSS.escape(id)}`, el);
  if (!c) return false;
  // pastikan tidak tersembunyi oleh filter
  const q = $<HTMLInputElement>('#gl-q', el);
  if (q?.value) {
    q.value = '';
    q.dispatchEvent(new Event('input'));
  }
  c.scrollIntoView({ block: 'start' });
  c.classList.remove('flash');
  void c.offsetWidth;
  c.classList.add('flash');
  c.focus({ preventScroll: true });
  return true;
}

export function update(el: HTMLElement, path: string[]): boolean {
  if (!$('.gl-list', el)) return false;
  if (!focusTerm(el, path[1])) window.scrollTo({ top: 0 });
  return true;
}
