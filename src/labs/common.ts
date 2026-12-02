/** Kerangka lab bersama: panggung, panel kontrol, preset contoh soal, dan "Coba amati". */
import { $ } from '../core/dom';
import { icon } from '../core/icons';
import { rt, tex } from '../core/tex';
import { href } from '../router';

export interface Preset {
  label: string;
  /** id contoh soal di bank soal (untuk tautan). */
  ex?: string;
  apply: () => void;
}

export interface LabLayout {
  stage: string;
  panel: string;
  observe: string[];
  presets?: Preset[];
  /** Dipanggil oleh tombol Reset. */
  reset?: () => void;
}

/** Pasang kerangka lab ke host dan hubungkan tombol preset/reset. */
export function labLayout(host: HTMLElement, o: LabLayout): void {
  const topic = location.hash.split('/')[1] || 'rotasi';
  const pre = o.presets?.length
    ? `<div class="ctrl"><h4>${icon('bookmark')}Preset contoh soal</h4><div class="presets">${o.presets
        .map(
          (p, i) =>
            `<div class="preset"><button class="btn tonal sm" type="button" data-preset="${i}">${icon('play_arrow')}${p.label}</button>${p.ex ? `<a class="iconbtn" href="${href(topic, 'soal', p.ex)}" aria-label="Buka soal ${p.ex}" title="Buka soalnya">${icon('open_in_new')}</a>` : ''}</div>`,
        )
        .join(
          '',
        )}</div>${o.reset ? `<button class="btn text sm" type="button" data-reset>${icon('replay')}Reset semua</button>` : ''}</div>`
    : o.reset
      ? `<button class="btn text sm" type="button" data-reset>${icon('replay')}Reset semua</button>`
      : '';
  host.innerHTML = `<div class="lab">
    <div class="stage">${o.stage}</div>
    <div class="panel">${o.panel}${pre}<div class="observe"><h4>${icon('psychology')}Coba amati</h4><ol>${o.observe
      .map((q) => `<li>${rt(q)}</li>`)
      .join('')}</ol></div></div>
  </div>`;
  host.addEventListener('click', (e) => {
    const t = e.target as Element;
    const p = t.closest<HTMLElement>('[data-preset]');
    if (p) o.presets?.[Number(p.dataset.preset)].apply();
    if (t.closest('[data-reset]')) o.reset?.();
  });
}

/** Kotak rumus dengan substitusi angka (KaTeX). */
export const formula = (src: string): string => `<div class="formula lab-f">${tex(src)}</div>`;

/** Isi elemen bila ada. */
export function put(host: HTMLElement, sel: string, html: string): void {
  const el = $(sel, host);
  if (el) el.innerHTML = html;
}

/** Bar energi horizontal (nilai relatif terhadap total). */
export function energyBars(rows: { label: string; value: number; color: string }[], total: number): string {
  return `<div class="ebars">${rows
    .map(
      (r) =>
        `<div class="ebar"><span class="el">${r.label}</span><span class="et"><i style="width:${Math.max(0, Math.min(100, (100 * r.value) / (total || 1)))}%;background:${r.color}"></i></span><b>${r.value.toFixed(1).replace('.', ',')} J</b></div>`,
    )
    .join('')}</div>`;
}
