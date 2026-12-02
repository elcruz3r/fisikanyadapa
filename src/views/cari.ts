/**
 * Pencarian global #/cari[/<kata kunci>]: soal bank, konsep, rumus, istilah, dan lab
 * ketiga materi. Hasil dikelompokkan per jenis, kata kunci disorot (di luar rumus
 * KaTeX), dan kata kunci tersimpan di URL agar bisa dibagikan.
 */
import { GLOSARIUM } from '../content/glosarium';
import { loadSearch } from '../content';
import { TOPICS, topicById, type TopicId } from '../content/topics';
import { $, esc } from '../core/dom';
import { icon, type IconName } from '../core/icons';
import { rt } from '../core/tex';
import { href } from '../router';
import { SOAL } from '../search/soal.gen';
import { buildIndex, KIND_NAME, queryWords, search, type Entry, type Hit, type Kind } from '../search';

const KIND_ICON: Record<Kind, IconName> = {
  soal: 'quiz',
  konsep: 'lightbulb',
  rumus: 'function',
  istilah: 'dictionary',
  lab: 'science',
};
const ORDER: Kind[] = ['soal', 'konsep', 'rumus', 'istilah', 'lab'];
const PREVIEW = 6;
const SARAN = ['katrol', 'yo-yo', 'tangga', 'pegas seri', 'titik berat', 'momentum sudut', 'modulus young'];

let cache: Promise<Entry[]> | null = null;
// Soal bank dari ringkasan (soal.gen.ts), bukan isi lengkap: jauh lebih kecil diunduh.
const getIndex = () =>
  (cache ??= Promise.all(
    TOPICS.map(async (t) => {
      const { content, labs } = await loadSearch(t.id);
      return { id: t.id, content: { ...content, examples: SOAL[t.id] }, labs };
    }),
  ).then((src) => buildIndex(src, GLOSARIUM)));

/**
 * Cuplikan di sekitar kecocokan pertama tanpa memotong rumus `$…$`
 * (rumus utuh tetap dirender KaTeX).
 */
export function snippet(body: string, words: string[], max = 180): string {
  const text = body
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const parts = text.split(/(\$[^$]*\$)/).filter(Boolean);
  const low = parts.map((p) => (p.startsWith('$') ? '' : p.toLowerCase()));
  let at = low.findIndex((p) => words.some((w) => p.includes(w)));
  if (at < 0) at = 0;
  let out = '';
  let i = at;
  // satu bagian sebelum kecocokan sebagai konteks
  if (i > 0 && !parts[i - 1].startsWith('$') && parts[i - 1].length < 60) i--;
  const lead = i > 0 ? '… ' : '';
  for (; i < parts.length && out.length < max; i++) {
    const p = parts[i];
    if (p.startsWith('$')) {
      if (p.length > 80 && out) break;
      out += p;
    } else out += p.length + out.length > max ? p.slice(0, max - out.length).replace(/\s\S*$/, '') + ' …' : p;
  }
  return lead + out.trim();
}

/** Sorot kata kunci di node teks, kecuali di dalam KaTeX. */
function highlight(root: HTMLElement, words: string[]): void {
  if (!words.length) return;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest('.katex, mark') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const n of nodes) {
    const s = n.data;
    re.lastIndex = 0;
    if (!re.test(s)) continue;
    const frag = document.createDocumentFragment();
    let last = 0;
    s.replace(re, (m, _g, off: number) => {
      frag.append(s.slice(last, off));
      const mk = document.createElement('mark');
      mk.textContent = m;
      frag.append(mk);
      last = off + m.length;
      return m;
    });
    frag.append(s.slice(last));
    n.replaceWith(frag);
  }
}

function hitHtml(h: Hit, words: string[]): string {
  const e = h.e;
  const t = e.topic === 'umum' ? null : topicById(e.topic as TopicId);
  return `<li><a class="cr-hit ${t ? 't-' + t.key : 't-glo'}" href="${e.href}">
    <span class="cr-ic" aria-hidden="true">${icon(KIND_ICON[e.kind])}</span>
    <span class="cr-tx"><b class="cr-t">${rt(e.title)}</b><span class="cr-s">${rt(snippet(e.body, words))}</span>
    <span class="cr-m"><span class="tag c">${t ? esc(t.short) : 'Umum'}</span>${e.meta
      .filter(Boolean)
      .slice(0, 3)
      .map((m) => `<span class="tag">${esc(m)}</span>`)
      .join('')}</span></span>
  </a></li>`;
}

export async function render(el: HTMLElement, path: string[]): Promise<void> {
  const q0 = path[1] ?? '';
  el.innerHTML = `
    <section class="sec cr-top">
      <div><div class="eyebrow">Pencarian</div><h1 class="cr-h1">Cari di Lab Fisika</h1></div>
      <label class="search cr-search">${icon('search')}<input type="search" id="cr-q" placeholder="Cari soal, konsep, rumus, istilah, atau lab" aria-label="Kata kunci" autocomplete="off" value="${esc(q0)}"></label>
      <div class="chips" id="cr-kinds" role="group" aria-label="Jenis hasil"></div>
      <p class="muted" id="cr-status" aria-live="polite">Memuat indeks…</p>
    </section>
    <section class="sec" id="cr-res" aria-label="Hasil pencarian"></section>`;
  const input = $<HTMLInputElement>('#cr-q', el)!;
  input.focus({ preventScroll: true });
  const index = await getIndex();
  if (!input.isConnected) return;
  let kind: Kind | '' = '';
  let timer = 0;

  const paint = () => {
    const q = input.value.trim();
    const words = queryWords(q);
    const hits = search(index, q);
    const by = new Map<Kind, Hit[]>(ORDER.map((k) => [k, []]));
    for (const h of hits) by.get(h.e.kind)!.push(h);
    $('#cr-kinds', el)!.innerHTML = words.length
      ? [
          `<button class="chip" type="button" data-kind="" aria-pressed="${kind === ''}">Semua <span class="n">${hits.length}</span></button>`,
          ...ORDER.filter((k) => by.get(k)!.length).map(
            (k) =>
              `<button class="chip" type="button" data-kind="${k}" aria-pressed="${kind === k}">${icon(KIND_ICON[k])}${KIND_NAME[k]} <span class="n">${by.get(k)!.length}</span></button>`,
          ),
        ].join('')
      : '';
    const status = $('#cr-status', el)!;
    const res = $('#cr-res', el)!;
    if (!words.length) {
      status.textContent = `${index.length} entri: ${index.filter((e) => e.kind === 'soal').length} soal, konsep, rumus, istilah, dan lab dari ketiga materi.`;
      res.innerHTML = `<p class="cr-saran"><span class="muted">Coba:</span> ${SARAN.map(
        (s) => `<a class="chip" href="${href('cari', s)}" data-saran="${esc(s)}">${esc(s)}</a>`,
      ).join('')}</p>`;
      return;
    }
    status.textContent = hits.length
      ? `${hits.length} hasil untuk “${q}”.`
      : `Tidak ada hasil untuk “${q}”. Periksa ejaan atau pakai kata yang lebih umum.`;
    const kinds = kind ? [kind] : ORDER;
    res.innerHTML = kinds
      .filter((k) => by.get(k)!.length)
      .map((k) => {
        const list = by.get(k)!;
        const shown = kind ? list : list.slice(0, PREVIEW);
        return `<div class="cr-grp"><h2 class="cr-gh">${icon(KIND_ICON[k])}${KIND_NAME[k]} <span class="muted">${list.length}</span></h2>
          <ul class="cr-list">${shown.map((h) => hitHtml(h, words)).join('')}</ul>
          ${!kind && list.length > PREVIEW ? `<button class="linkbtn" type="button" data-more="${k}">Lihat semua ${KIND_NAME[k].toLowerCase()} (${list.length})${icon('arrow_forward')}</button>` : ''}</div>`;
      })
      .join('');
    highlight(res, words);
  };

  const syncUrl = () =>
    history.replaceState(null, '', href('cari', ...(input.value.trim() ? [input.value.trim()] : [])));
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      kind = '';
      paint();
      syncUrl();
    }, 120);
  });
  el.addEventListener('click', (e) => {
    const t = e.target as Element;
    const chip = t.closest<HTMLElement>('#cr-kinds [data-kind]');
    if (chip) {
      kind = (chip.dataset.kind as Kind) || '';
      paint();
      return;
    }
    const more = t.closest<HTMLElement>('[data-more]');
    if (more) {
      kind = more.dataset.more as Kind;
      paint();
      $<HTMLElement>(`#cr-kinds [data-kind="${kind}"]`, el)?.focus();
      window.scrollTo({ top: 0 });
      return;
    }
    const saran = t.closest<HTMLElement>('[data-saran]');
    if (saran) {
      e.preventDefault();
      input.value = saran.dataset.saran!;
      paint();
      syncUrl();
    }
  });
  paint();
}

export function update(el: HTMLElement, path: string[]): boolean {
  const input = $<HTMLInputElement>('#cr-q', el);
  if (!input) return false;
  input.value = path[1] ?? '';
  input.dispatchEvent(new Event('input'));
  input.focus();
  return true;
}
