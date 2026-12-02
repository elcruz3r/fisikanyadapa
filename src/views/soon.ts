/** Halaman sementara untuk bagian yang belum dibangun. */
import { icon } from '../core/icons';
import { shapeSVG } from '../core/shapes';
import { topicById } from '../content/topics';
import { href } from '../router';
import { NAV } from './routes';

const PHASE: Record<string, string> = {
  rotasi: 'Fase 3',
  keseimbangan: 'Fase 4',
  elastisitas: 'Fase 5',
  kuis: 'Fase 6',
  rumus: 'Fase 6',
  glosarium: 'Fase 6',
  tabel: 'Fase 6',
};

export function render(el: HTMLElement, path: string[]): void {
  const id = path[0];
  const t = topicById(id);
  const n = NAV.find((x) => x.id === id);
  const name = t?.name ?? n?.label ?? id;
  el.innerHTML = `
    <section class="hero">
      <div>
        <div class="eyebrow">${t ? 'Materi ' + t.no : 'Segera hadir'}</div>
        <h1>${name}</h1>
        <p class="sub">${t?.desc ?? 'Bagian ini sedang disiapkan.'}</p>
        <div class="row"><div class="stat"><b>${PHASE[id] ?? '—'}</b><span>dibangun pada</span></div></div>
        <div class="row"><a class="btn fill" href="${href()}">${icon('arrow_back')}Kembali ke beranda</a></div>
      </div>
      <div class="hero-art">${shapeSVG(t?.shape ?? 'cookie9')}</div>
    </section>`;
}
