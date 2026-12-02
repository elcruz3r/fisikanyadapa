/**
 * Ringkasan progres per subtopik (tab Latihan dan halaman #/progres):
 * cakupan soal bank, akurasi gabungan bank + generator, dan status.
 */
import type { Generator, TopicContent } from '../content/types';
import { esc } from '../core/dom';
import { icon } from '../core/icons';
import type { ProgressData } from '../progress';

export type SubStatus = 0 | 1 | 2 | 3;
export const STATUS_NAME: Record<SubStatus, string> = {
  0: 'Belum mulai',
  1: 'Perlu latihan',
  2: 'Cukup',
  3: 'Kuasai',
};
const STATUS_ICON = { 0: 'radio_button_unchecked', 1: 'warning', 2: 'check_circle', 3: 'star' } as const;

export interface SubStat {
  sub: string;
  name: string;
  /** Soal bank di subtopik ini. */
  total: number;
  /** Soal bank yang sudah dicoba atau ditandai dipelajari. */
  covered: number;
  /** Jumlah jawaban (bank + generator) dan yang benar. */
  n: number;
  ok: number;
  acc: number | null;
  status: SubStatus;
}

/** Status dari jumlah jawaban dan akurasi (ambang sederhana, mudah dijelaskan ke siswa). */
export function statusOf(n: number, ok: number): SubStatus {
  if (n === 0) return 0;
  const acc = ok / n;
  if (acc < 0.6) return 1;
  if (acc >= 0.85 && n >= 8) return 3;
  return 2;
}

export function subStats(c: TopicContent, gens: Generator[], d: Readonly<ProgressData>): SubStat[] {
  const studied = new Set(d.studied);
  return c.subs.map((s) => {
    const ex = c.examples.filter((e) => e.sub === s.id);
    let n = 0;
    let ok = 0;
    let covered = 0;
    for (const e of ex) {
      const a = d.attempts[e.id];
      if (a) {
        n += a.n;
        ok += a.ok;
      }
      if (a || studied.has(e.id)) covered++;
    }
    for (const g of gens) {
      if (g.sub !== s.id) continue;
      const st = d.gen[g.id];
      if (st) {
        n += st.n;
        ok += st.ok;
      }
    }
    return {
      sub: s.id,
      name: s.name,
      total: ex.length,
      covered,
      n,
      ok,
      acc: n ? ok / n : null,
      status: statusOf(n, ok),
    };
  });
}

/** HTML ringkasan; tombol `data-latihan-sub` diserahkan ke pemanggil. */
export function subSummaryHtml(stats: SubStat[]): string {
  const n = stats.reduce((a, s) => a + s.n, 0);
  const ok = stats.reduce((a, s) => a + s.ok, 0);
  const cov = stats.reduce((a, s) => a + s.covered, 0);
  const tot = stats.reduce((a, s) => a + s.total, 0);
  const head = n
    ? `<p class="ps-head">${icon('monitoring')}<span><b>${n}</b> jawaban · akurasi <b>${Math.round((100 * ok) / n)}%</b> · <b>${cov}/${tot}</b> soal bank disentuh</span></p>`
    : `<p class="ps-head">${icon('flag')}<span>Belum ada latihan di materi ini. Mulai dari subtopik mana saja; progres tersimpan otomatis di browser ini.</span></p>`;
  return `${head}<ul class="ps-list">${stats
    .map(
      (s) =>
        `<li class="ps-row st-${s.status}">
          <div class="ps-name"><b>${esc(s.name)}</b><span class="tag ps-st">${icon(STATUS_ICON[s.status])}${STATUS_NAME[s.status]}</span></div>
          <div class="progress" role="img" aria-label="${s.covered} dari ${s.total} soal bank"><i style="width:${(100 * s.covered) / Math.max(1, s.total)}%"></i></div>
          <div class="ps-meta"><span>${s.covered}/${s.total} soal${s.acc != null ? ` · akurasi ${Math.round(100 * s.acc)}% (${s.ok}/${s.n})` : ''}</span><button class="btn text sm" type="button" data-latihan-sub="${s.sub}">${icon('edit_note')}Latihan</button></div>
        </li>`,
    )
    .join('')}</ul>`;
}
