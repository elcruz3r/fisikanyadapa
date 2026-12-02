/** Hero ringkas untuk halaman global (kuis campuran, rumus, glosarium, tabel, pencarian). */
import { esc } from '../core/dom';
import { icon, type IconName } from '../core/icons';
import { shapeSVG, type ShapeName } from '../core/shapes';

export interface PageHero {
  eyebrow: string;
  title: string;
  /** HTML (sudah diproses rt() bila perlu). */
  sub: string;
  shape: ShapeName;
  icon: IconName;
  stats?: [number | string, string][];
  /** HTML tambahan di bawah statistik (tombol, dsb.). */
  extra?: string;
}

export function pageHero(h: PageHero): string {
  return `<section class="hero compact">
    <div>
      <div class="eyebrow">${esc(h.eyebrow)}</div>
      <h1>${esc(h.title)}</h1>
      <p class="sub">${h.sub}</p>
      ${
        h.stats?.length
          ? `<div class="row hero-stats">${h.stats.map(([b, s]) => `<div class="stat"><b>${b}</b><span>${esc(s)}</span></div>`).join('')}</div>`
          : ''
      }
      ${h.extra ?? ''}
    </div>
    <div class="hero-art">${shapeSVG(h.shape)}<div class="hero-ic">${icon(h.icon)}</div></div>
  </section>`;
}
