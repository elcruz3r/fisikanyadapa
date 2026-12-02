/**
 * "Arti simbol" (revisi #5 §B1): daftar ringkas `simbol — nama (satuan)` dari kamus
 * src/content/simbol.ts.
 * - Di bawah kotak rumus kartu konsep: panel buka-tutup (bawaan tertutup); status buka
 *   diingat di progres `ui.sym` dan berlaku untuk semua panel.
 * - Di baris tabel rumus: tombol ⓘ membuka baris arti simbol tepat di bawahnya.
 */
import { simbol } from '../content/simbol';
import type { TopicId } from '../content/topics';
import { $$ } from '../core/dom';
import { icon } from '../core/icons';
import { rt, tex } from '../core/tex';
import { progress } from '../progress';

let uid = 0;

/** satuan di dalam kurung: macro satuan diawali spasi tipis (\,) yang dibatalkan \! */
const unit = (u: string) => (u.startsWith('^') ? u : `\\!${u}`);

/** daftar dua kolom simbol — nama (satuan) */
export function symList(keys: string[], topic?: TopicId): string {
  const rows = keys
    .map((k) => simbol(k, topic))
    .filter((s) => !!s)
    .map(
      (s) =>
        `<div class="sym-it"><dt>${tex(s.tex)}</dt><dd>${rt(s.nama)}${s.satuan ? ` <span class="sym-u">(${tex(unit(s.satuan))})</span>` : ''}${s.catatan ? `<small>${rt(s.catatan)}</small>` : ''}</dd></div>`,
    )
    .join('');
  return `<dl class="sym-list">${rows}</dl>`;
}

/** panel buka-tutup di bawah kotak rumus */
export function symPanel(keys: string[] | undefined, topic?: TopicId): string {
  if (!keys?.length) return '';
  const id = `sym-${++uid}`;
  const open = progress.data.ui.sym;
  return `<div class="sym${open ? ' open' : ''}"><button class="sym-h" type="button" aria-expanded="${open}" aria-controls="${id}">${icon('info')}<span>Arti simbol</span>${icon('keyboard_arrow_down', { cls: 'sym-chev' })}</button><div class="sym-b" id="${id}"${open ? '' : ' hidden'}>${symList(keys, topic)}</div></div>`;
}

/** sisipkan panel tepat setelah kotak rumus pertama di HTML kartu (yang sudah dirender) */
export function withSymPanel(html: string, keys: string[] | undefined, topic?: TopicId): string {
  const panel = symPanel(keys, topic);
  if (!panel) return html;
  const i = html.indexOf('<div class="formula">');
  if (i < 0) return html + panel;
  const j = html.indexOf('</div>', i);
  return html.slice(0, j + 6) + panel + html.slice(j + 6);
}

/** tombol ⓘ untuk sel besaran sebuah baris tabel rumus */
export const symBtn = (besaran: string, keys: string[] | undefined): string =>
  keys?.length
    ? `<button class="sym-i" type="button" aria-expanded="false" aria-label="Arti simbol: ${besaran.replace(/"/g, '&quot;')}" data-syms="${keys.join(' ')}">${icon('info')}</button>`
    : '';

/**
 * Pasang perilaku buka-tutup pada akar (delegasi, sekali per akar). Panel kartu: semua
 * ikut status yang sama (diingat). Tombol ⓘ: baris arti simbol di bawah baris tabel.
 */
export function wireSym(root: HTMLElement, topic?: TopicId | ((btn: HTMLElement) => TopicId | undefined)): void {
  if (root.dataset.symWired) return;
  root.dataset.symWired = '1';
  root.addEventListener('click', (e) => {
    const h = (e.target as Element).closest<HTMLElement>('.sym-h');
    if (h && root.contains(h)) {
      const open = h.getAttribute('aria-expanded') !== 'true';
      progress.update((d) => {
        d.ui.sym = open;
      });
      for (const p of $$<HTMLElement>('.sym', root)) {
        p.classList.toggle('open', open);
        p.querySelector('.sym-h')!.setAttribute('aria-expanded', String(open));
        (p.querySelector('.sym-b') as HTMLElement).hidden = !open;
      }
      return;
    }
    const b = (e.target as Element).closest<HTMLElement>('.sym-i');
    if (!b || !root.contains(b)) return;
    const tr = b.closest('tr')!;
    const next = tr.nextElementSibling as HTMLElement | null;
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    if (next?.classList.contains('sym-row')) {
      next.hidden = !open;
      return;
    }
    if (!open) return;
    const row = document.createElement('tr');
    row.className = 'sym-row';
    const id = `sym-${++uid}`;
    row.id = id;
    b.setAttribute('aria-controls', id);
    const t = typeof topic === 'function' ? topic(b) : topic;
    row.innerHTML = `<td colspan="${tr.children.length}">${symList(b.dataset.syms!.split(' '), t)}</td>`;
    tr.after(row);
  });
}

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** bagian matematika (`$…$`) dari teks */
const mathOf = (s: string) =>
  [...s.matchAll(/\$([^$]+)\$/g)]
    .map((m) => m[1])
    .join(' ')
    // teks & satuan bukan simbol besaran
    .replace(/\\(?:text|un|mathrm|operatorname)\{[^}]*\}/g, ' ');

/**
 * Legenda pembahasan (revisi #5 §B1): dari simbol rumus/konsep subtopik soal (`syms`
 * eksplisit), ambil yang dipakai di langkah Jawab tetapi belum dijelaskan di Diketahui.
 */
export function legendKeys(
  p: { known: [string, string][]; steps: string[] },
  candidates: string[],
  topic?: TopicId,
): string[] {
  const steps = mathOf(p.steps.join(' '));
  const known = mathOf(p.known.map(([k]) => k).join(' '));
  const seen = new Set<string>();
  return [...new Set(candidates)].filter((k) => {
    const s = simbol(k, topic);
    if (!s || s.tex.includes(',') || seen.has(s.tex)) return false;
    // bukan bagian nama perintah TeX (\alpha memuat "a"), dan bukan simbol bersubskrip lain
    const pre = s.tex.startsWith('\\') ? '' : '(?<!\\\\[A-Za-z]*)';
    const re = new RegExp(`${pre}${escRe(s.tex)}(?![A-Za-z_])`);
    if (!re.test(steps) || re.test(known)) return false;
    seen.add(s.tex);
    return true;
  });
}
