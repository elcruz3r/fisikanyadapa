/**
 * Pencarian global: indeks teks polos untuk soal bank, kartu konsep, rumus,
 * istilah glosarium, dan lab ketiga materi. Modul murni (tanpa DOM) agar bisa diuji.
 * Cocok bila SEMUA kata kunci muncul; skor lebih tinggi bila kata ada di judul.
 */
import type { Istilah } from '../content/glosarium';
import { FORMAT_NAME, type LabDef, type TopicContent } from '../content/types';
import { LEVELS, type TopicId } from '../content/topics';
import { href } from '../router';
import type { SoalRingkas } from './ringkas';

export type Kind = 'soal' | 'konsep' | 'rumus' | 'istilah' | 'lab';

export const KIND_NAME: Record<Kind, string> = {
  soal: 'Soal',
  konsep: 'Konsep',
  rumus: 'Rumus',
  istilah: 'Istilah',
  lab: 'Lab',
};

export interface Entry {
  kind: Kind;
  topic: TopicId | 'umum';
  /** Judul (HTML boleh berisi `$…$`). */
  title: string;
  /** Teks pendukung untuk cuplikan (HTML boleh berisi `$…$`). */
  body: string;
  /** Label kecil: subtopik, level, format. */
  meta: string[];
  href: string;
  /** Teks ternormalisasi untuk pencocokan. */
  nt: string;
  nb: string;
}

/** Huruf kecil tanpa aksen. */
export const norm = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Teks polos: tanpa tag HTML; perintah TeX disederhanakan (\tau → tau, \un{N} → N). */
export const plainText = (s: string): string =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/\\(?:text|mathrm|un|operatorname|textbf)\{([^}]*)\}/g, ' $1 ')
    .replace(/\\([a-zA-Z]+)/g, ' $1 ')
    .replace(/[${}^_\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const entry = (e: Omit<Entry, 'nt' | 'nb'>): Entry => ({
  ...e,
  nt: norm(plainText(e.title)),
  nb: norm(plainText(e.body + ' ' + e.meta.join(' '))),
});

/** Bahan indeks satu materi: isi lengkap atau ringkasan (soal.gen.ts + konsep + daftar lab). */
export interface TopicSource {
  id: TopicId;
  content: Pick<TopicContent, 'subs' | 'konsep' | 'rumus' | 'rumusSub'> & { examples: SoalRingkas[] };
  labs: Pick<LabDef, 'id' | 'title' | 'desc'>[];
}

export function buildIndex(topics: TopicSource[], glosarium: Istilah[]): Entry[] {
  const out: Entry[] = [];
  for (const { id, content: c, labs } of topics) {
    const subName = Object.fromEntries(c.subs.map((s) => [s.id, s.name]));
    for (const e of c.examples)
      out.push(
        entry({
          kind: 'soal',
          topic: id,
          title: e.type,
          body: `${e.q} ${(e.tags ?? []).join(' ')}`,
          meta: [subName[e.sub] ?? e.sub, LEVELS[e.lv], FORMAT_NAME[e.form], ...(e.src ? [e.src] : [])],
          href: href(id, 'soal', e.id),
        }),
      );
    for (const k of c.konsep)
      out.push(
        entry({
          kind: 'konsep',
          topic: id,
          title: k.title,
          body: k.html,
          meta: [subName[k.sub] ?? k.sub],
          href: href(id, 'konsep', k.sub),
        }),
      );
    for (const r of c.rumus)
      out.push(
        entry({
          kind: 'rumus',
          topic: id,
          title: r[0],
          body: `${r[2]} ${r[1]} ${r[3]}`,
          meta: [subName[c.rumusSub[r[0]]] ?? ''].filter(Boolean),
          href: href(id, 'konsep', c.rumusSub[r[0]] ?? ''),
        }),
      );
    for (const l of labs)
      out.push(entry({ kind: 'lab', topic: id, title: l.title, body: l.desc, meta: [], href: href(id, 'lab', l.id) }));
  }
  for (const t of glosarium)
    out.push(
      entry({
        kind: 'istilah',
        topic: t.topic,
        title: t.id_term,
        body: `${t.en} ${t.def}`,
        meta: [t.en],
        href: href('glosarium', t.id),
      }),
    );
  return out;
}

export interface Hit {
  e: Entry;
  score: number;
}

const KIND_W: Record<Kind, number> = { konsep: 4, rumus: 3, istilah: 3, lab: 2, soal: 1 };

/** Cari; kata kunci < 2 huruf diabaikan. Hasil terurut skor menurun (stabil). */
export function search(index: Entry[], q: string): Hit[] {
  const words = norm(plainText(q))
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2);
  if (!words.length) return [];
  const hits: Hit[] = [];
  for (const e of index) {
    let score = 0;
    let ok = true;
    for (const w of words) {
      const inT = e.nt.includes(w);
      if (!inT && !e.nb.includes(w)) {
        ok = false;
        break;
      }
      score += inT ? (e.nt.startsWith(w) || e.nt.includes(' ' + w) ? 12 : 8) : 2;
    }
    if (ok) hits.push({ e, score: score + KIND_W[e.kind] });
  }
  return hits.sort((a, b) => b.score - a.score);
}

/** Kata kunci ternormalisasi (untuk menyorot hasil). */
export const queryWords = (q: string): string[] =>
  norm(plainText(q))
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2);
