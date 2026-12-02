/**
 * Komponen pembahasan gaya buku (satu-satunya markup pembahasan, dipakai
 * bank soal dan Latihan Acak): Diketahui → Ditanya → Gambar → Jawab →
 * Jawaban akhir → Cek cepat → Kesalahan umum → Trik cepat.
 */
import type { SceneSpec } from '../core/scene';
import { icon } from '../core/icons';
import { mountScene } from '../core/scene/mount';
import { rt } from '../core/tex';
import { symPanel } from './simbol';
import type { TopicId } from '../content/topics';

export interface Pembahasan {
  known: [string, string][];
  asked: string[];
  steps: string[];
  answer: string;
  quick?: string;
  mistakes?: string;
  tips?: string;
}

/**
 * `gambar`:
 *  - 'reveal' : gaya-gaya muncul pada gambar soal (bank, FBD adalah bagian jawaban)
 *  - 'scene'  : wadah `.sol-fig` untuk gambar pembahasan (dipasang lewat mountSolutionFig)
 */
export function pembahasanHtml(
  p: Pembahasan,
  gambar?: 'reveal' | 'scene',
  legend?: { keys: string[]; topic?: TopicId },
): string {
  const parts: string[] = ['<div class="sol">'];
  if (p.known.length)
    parts.push(
      `<h5>Diketahui</h5><dl class="known">${p.known.map(([k, v]) => `<dt>${rt(k)}</dt><dd>${rt(v)}</dd>`).join('')}</dl>`,
    );
  if (p.asked.length)
    parts.push(`<h5>Ditanya</h5><ul class="asked">${p.asked.map((a) => `<li>${rt(a)}</li>`).join('')}</ul>`);
  if (gambar === 'reveal')
    parts.push(
      `<h5>Gambar</h5><p class="note">${icon('bolt')}<span>Gaya-gaya dan penanda jawaban kini ditampilkan pada gambar soal. Sembunyikan/tampilkan dengan tombol petir, perbesar dengan tombol lup.</span></p>`,
    );
  else if (gambar === 'scene') parts.push(`<h5>Gambar</h5><div class="sol-fig"></div>`);
  parts.push(
    `<h5>Jawab</h5><div class="steps">${p.steps.map((s) => `<div class="s"><div>${rt(s)}</div></div>`).join('')}</div>`,
  );
  // legenda simbol di langkah Jawab yang belum dijelaskan di Diketahui
  if (legend?.keys.length) parts.push(symPanel(legend.keys, legend.topic));
  parts.push(
    `<div class="ans">${icon('check_circle', { filled: true })}<div><b>Jawaban akhir.</b> ${rt(p.answer)}</div></div>`,
  );
  if (p.quick)
    parts.push(`<div class="note ok">${icon('fact_check')}<div><b>Cek cepat.</b> ${rt(p.quick)}</div></div>`);
  if (p.mistakes)
    parts.push(`<div class="note warn">${icon('warning')}<div><b>Kesalahan umum.</b> ${rt(p.mistakes)}</div></div>`);
  if (p.tips) parts.push(`<div class="note">${icon('lightbulb')}<div><b>Trik cepat.</b> ${rt(p.tips)}</div></div>`);
  parts.push('</div>');
  return parts.join('');
}

/** Pasang gambar pembahasan (bila ada) ke wadah `.sol-fig` di dalam `root`. */
export function mountSolutionFig(root: HTMLElement, scene: SceneSpec | undefined): void {
  const fig = root.querySelector<HTMLElement>('.sol-fig');
  if (fig && scene) mountScene(fig, scene, { fbdToggle: true, fbd: true, legend: true });
}
