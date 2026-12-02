/**
 * Ringkasan semua rumus #/rumus: tabel rumus ketiga materi dalam satu halaman,
 * dengan pencarian, filter materi, dan tombol cetak (CSS @media print; cetak
 * selalu memakai tema terang, lihat shell.ts).
 */
import { TOPICS, type TopicId } from '../content/topics';
import type { RumusRow } from '../content/types';
import { $, $$, esc } from '../core/dom';
import { icon } from '../core/icons';
import { rt } from '../core/tex';
import { href } from '../router';
import { pageHero } from './pagehero';
import { symBtn, wireSym } from './simbol';

const LOAD: Record<TopicId, () => Promise<{ RUMUS: RumusRow[]; RUMUS_SYMS: Record<string, string[]> }>> = {
  rotasi: () => import('../content/rotasi/konsep'),
  keseimbangan: () => import('../content/keseimbangan/konsep'),
  elastisitas: () => import('../content/elastisitas/konsep'),
};

/** Teks polos untuk pencarian: tanpa tag, TeX disederhanakan (\tau → tau). */
export const plainOf = (s: string): string =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\(?:text|mathrm|un|operatorname)\{([^}]*)\}/g, ' $1 ')
    .replace(/\\([a-zA-Z]+)/g, ' $1 ')
    .replace(/[${}^_\\]/g, ' ')
    .toLowerCase();

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export async function render(el: HTMLElement): Promise<void> {
  el.innerHTML = `<p class="empty">${icon('autorenew', { cls: 'spin' })}<br>Memuat rumus…</p>`;
  const data = await Promise.all(
    TOPICS.map(async (t) => {
      const m = await LOAD[t.id]();
      return { t, rows: m.RUMUS, syms: m.RUMUS_SYMS };
    }),
  );
  const total = data.reduce((n, d) => n + d.rows.length, 0);

  el.innerHTML = `
    ${pageHero({
      eyebrow: 'Ringkasan rumus',
      title: 'Semua rumus, satu halaman',
      sub: 'Rumus dinamika rotasi, keseimbangan benda tegar, dan elastisitas lengkap dengan simbol, satuan SI, dan dimensi. Bisa dicetak atau disimpan sebagai PDF untuk belajar menjelang ujian.',
      shape: 'clover8',
      icon: 'function',
      stats: [
        [total, 'rumus'],
        [data.length, 'materi'],
      ],
      extra: `<div class="row"><button class="btn fill" type="button" id="rm-print">${icon('print')}Cetak / simpan PDF</button></div>`,
    })}
    <section class="sec rm-tools no-print">
      <label class="search">${icon('search')}<input type="search" id="rm-q" placeholder="Cari rumus, mis. torsi, inersia, pegas" aria-label="Cari rumus"></label>
      <div class="chips" id="rm-topics" role="group" aria-label="Tampilkan materi">${data
        .map(
          ({ t }) =>
            `<button class="chip" type="button" data-topic="${t.id}" aria-pressed="true">${esc(t.short)}</button>`,
        )
        .join('')}</div>
      <p class="muted" id="rm-count" aria-live="polite"></p>
    </section>
    ${data
      .map(
        ({ t, rows, syms }) => `<section class="sec rm-sec t-${t.key}" data-topic="${t.id}">
        <div class="sec-h"><div><div class="eyebrow">Materi ${t.no}</div><h2>${esc(t.name)}</h2></div><p class="no-print"><a href="${href(t.id, 'rumus')}">${icon('arrow_forward')}Buka di halaman materi</a></p></div>
        <div class="tbl-wrap"><table class="tbl rm-tbl"><caption class="sr-only">Rumus ${esc(t.name)}</caption><thead><tr><th scope="col">Besaran</th><th scope="col">Simbol</th><th scope="col">Rumus</th><th scope="col">Satuan SI</th><th scope="col">Dimensi</th></tr></thead><tbody>${rows
          .map(
            (r) =>
              `<tr data-q="${esc(norm(plainOf(r[0] + ' ' + r[1] + ' ' + r[2])))}">${r
                .map((x, i) => (i === 0 ? `<th scope="row">${rt(x)}${symBtn(x, syms[x])}</th>` : `<td>${rt(x)}</td>`))
                .join('')}</tr>`,
          )
          .join('')}</tbody></table></div>
        <p class="empty rm-none" hidden>Tidak ada rumus ${esc(t.short.toLowerCase())} yang cocok.</p>
      </section>`,
      )
      .join('')}
    <section class="sec">
      <p class="note">${icon('info')}<span>${rt('Nilai yang dipakai di seluruh aplikasi: $g = 10\\mss$ (kecuali soal menyebut $9{,}8\\mss$). Lambang $k$ pada $I = kMR^2$ bergantung pada bentuk benda; lihat <a href="#/tabel">Tabel nilai</a>.')}</span></p>
    </section>`;

  const on = new Set(TOPICS.map((t) => t.id as string));
  const q = $<HTMLInputElement>('#rm-q', el)!;
  const apply = () => {
    const words = norm(q.value).split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const sec of $$<HTMLElement>('.rm-sec', el)) {
      const vis = on.has(sec.dataset.topic!);
      sec.hidden = !vis;
      let n = 0;
      for (const tr of $$<HTMLElement>('tbody tr[data-q]', sec)) {
        const ok = words.every((w) => tr.dataset.q!.includes(w));
        tr.hidden = !ok;
        if (ok) n++;
        // baris arti simbol ikut barisnya
        const sr = tr.nextElementSibling as HTMLElement | null;
        if (sr?.classList.contains('sym-row'))
          sr.hidden = !ok || tr.querySelector('.sym-i')?.getAttribute('aria-expanded') !== 'true';
      }
      $('.tbl-wrap', sec)!.hidden = n === 0;
      $('.rm-none', sec)!.hidden = n > 0;
      if (vis) shown += n;
    }
    $('#rm-count', el)!.textContent = words.length ? `${shown} rumus cocok` : '';
  };
  wireSym(el, (b) => b.closest<HTMLElement>('.rm-sec')?.dataset.topic as TopicId | undefined);
  q.addEventListener('input', apply);
  $('#rm-topics', el)!.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-topic]');
    if (!b) return;
    const id = b.dataset.topic!;
    if (on.has(id) && on.size > 1) on.delete(id);
    else on.add(id);
    $$<HTMLElement>('#rm-topics .chip', el).forEach((x) =>
      x.setAttribute('aria-pressed', String(on.has(x.dataset.topic!))),
    );
    apply();
  });
  $('#rm-print', el)!.addEventListener('click', () => window.print());
}
