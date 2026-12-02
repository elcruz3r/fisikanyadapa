/**
 * Panel "Lihat penurunan rumus" (revisi #5 §B2) di dalam accordion subtopik:
 * bekal (chip) → langkah bernomor (rumus + alasan) → "Intinya" → cek dimensi, dengan versi
 * kalkulus di sub-panel "Pengayaan (pakai kalkulus)" yang tertutup.
 * Di HP bawaan "satu langkah per ketukan" (tombol "Langkah berikutnya" + "Tampilkan semua");
 * di layar lebar semua langkah langsung tampil.
 * Tautan langsung: #/<materi>/turunan/<id>.
 */
import type { Turunan } from '../content/types';
import { $, $$, esc } from '../core/dom';
import { icon } from '../core/icons';
import { rt, texBlock } from '../core/tex';

const phone = () => typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches;

const steps = (ls: Turunan['langkah']) =>
  ls.map((l) => `<li><div class="tr-eq">${texBlock(l.tex)}</div><p>${rt(esc(l.ket))}</p></li>`).join('');

function body(t: Turunan): string {
  return `<div class="tr-pre"><span class="tr-lbl">Bekal</span><ul>${t.prasyarat.map((p) => `<li>${rt(p)}</li>`).join('')}</ul></div>
    <ol class="tr-steps" aria-live="polite">${steps(t.langkah)}</ol>
    <div class="tr-ctl" hidden><button class="btn tonal sm" type="button" data-tr-next>${icon('skip_next')}<span>Langkah berikutnya</span></button><button class="btn text sm" type="button" data-tr-all>${icon('unfold_more')}<span>Tampilkan semua</span></button></div>
    <div class="tr-end">
      <div class="note tr-intinya">${icon('lightbulb')}<div><b>Intinya</b><p>${rt(t.intuisi)}</p></div></div>
      <p class="tr-dim"><b>Cek dimensi:</b> ${rt(t.cekDimensi)}</p>
      ${
        t.kalkulus?.length
          ? `<details class="tr-calc"><summary>${icon('functions')}Pengayaan (pakai kalkulus)</summary><ol class="tr-steps">${steps(t.kalkulus)}</ol></details>`
          : ''
      }
    </div>`;
}

/** daftar penurunan untuk satu subtopik (tertutup; isi dirender saat dibuka) */
export function turunanList(list: Turunan[]): string {
  if (!list.length) return '';
  return `<div class="acc-tr"><h4>${icon('functions')}Penurunan rumus</h4>${list
    .map(
      (t) =>
        `<div class="tr-item" data-tr="${t.id}" id="tr-${t.id}"><button class="tr-h" type="button" aria-expanded="false" aria-controls="trb-${t.id}"><span class="tr-k">Lihat penurunan rumus</span><span class="tr-t">${rt(t.judul)}</span>${icon('keyboard_arrow_down', { cls: 'tr-chev' })}</button><div class="tr" id="trb-${t.id}" hidden></div></div>`,
    )
    .join('')}</div>`;
}

/** tampilkan n langkah pertama (mode langkah); n ≥ jumlah → semua + penutup */
function show(item: HTMLElement, n: number) {
  const lis = $$<HTMLElement>(':scope > .tr > .tr-steps > li', item);
  const all = n >= lis.length;
  lis.forEach((li, i) => (li.hidden = i >= n));
  $('.tr-end', item)!.hidden = !all;
  const ctl = $('.tr-ctl', item)!;
  ctl.hidden = all;
  item.dataset.n = String(n);
  const nb = $('[data-tr-next] span', item);
  if (nb) nb.textContent = `Langkah berikutnya (${Math.min(n + 1, lis.length)}/${lis.length})`;
}

export function setTurunan(item: HTMLElement, open: boolean): void {
  const panel = $<HTMLElement>('.tr', item)!;
  item.classList.toggle('open', open);
  $('.tr-h', item)!.setAttribute('aria-expanded', String(open));
  panel.hidden = !open;
}

/**
 * Pasang perilaku (delegasi) pada akar. `get(id)` mengembalikan data penurunan.
 * Mengembalikan fungsi untuk membuka satu penurunan (tautan langsung).
 */
export function wireTurunan(
  root: HTMLElement,
  get: (id: string) => Turunan | undefined,
): (id: string) => HTMLElement | null {
  const open = (item: HTMLElement, on: boolean) => {
    const panel = $<HTMLElement>('.tr', item)!;
    if (on && !panel.dataset.ready) {
      const t = get(item.dataset.tr!);
      if (!t) return;
      panel.innerHTML = body(t);
      panel.dataset.ready = '1';
      show(item, phone() ? 1 : Infinity);
    }
    setTurunan(item, on);
  };
  root.addEventListener('click', (e) => {
    const el = e.target as Element;
    const h = el.closest<HTMLElement>('.tr-h');
    if (h && root.contains(h)) {
      const item = h.closest<HTMLElement>('.tr-item')!;
      open(item, !item.classList.contains('open'));
      return;
    }
    const item = el.closest<HTMLElement>('.tr-item');
    if (!item) return;
    if (el.closest('[data-tr-next]')) {
      const n = Number(item.dataset.n) + 1;
      show(item, n);
      // langkah baru diumumkan (aria-live) & digulir ke dalam pandangan
      const li = $$<HTMLElement>(':scope > .tr > .tr-steps > li', item)[n - 1];
      li?.scrollIntoView({ block: 'nearest' });
    } else if (el.closest('[data-tr-all]')) show(item, Infinity);
  });
  return (id: string) => {
    const item = $<HTMLElement>(`.tr-item[data-tr="${CSS.escape(id)}"]`, root);
    if (item) open(item, true);
    return item;
  };
}
