/** Pemuat konten per materi (dipisah per chunk agar halaman awal ringan). */
import type { Generator, LabDef, Subtopic, TopicContent } from './types';
import type { TopicId } from './topics';

export interface TopicBundle {
  content: TopicContent;
  labs: LabDef[];
  gens: Generator[];
}

/** Bagian ringan untuk kuis: generator + nama subtopik, tanpa ratusan soal bank dan lab. */
export interface QuizBundle {
  subs: Subtopic[];
  gens: Generator[];
}

/** Simpan janji pemuatan; bila gagal (mis. offline) dihapus agar bisa dicoba lagi. */
function memo<T>(load: (id: TopicId) => Promise<T>): (id: TopicId) => Promise<T> {
  const cache = new Map<TopicId, Promise<T>>();
  return (id) => {
    let p = cache.get(id);
    if (!p) {
      p = load(id);
      cache.set(id, p);
      p.catch(() => cache.delete(id));
    }
    return p;
  };
}

/**
 * Muat konten satu materi. Hasilnya disimpan sehingga router bisa mulai mengunduh
 * konten bersamaan dengan modul halamannya (satu putaran jaringan lebih sedikit).
 */
export const loadTopic = memo(fetchTopic);

/** Muat generator kuis + subtopik satu materi (untuk kuis campuran). */
export const loadQuiz = memo(async (id: TopicId): Promise<QuizBundle> => {
  switch (id) {
    case 'rotasi': {
      const [k, g] = await Promise.all([import('./rotasi/konsep'), import('../quiz/generators/rotasi/index')]);
      return { subs: k.SUBS, gens: g.GENS };
    }
    case 'keseimbangan': {
      const [k, g] = await Promise.all([
        import('./keseimbangan/konsep'),
        import('../quiz/generators/keseimbangan/index'),
      ]);
      return { subs: k.SUBS, gens: g.GENS };
    }
    case 'elastisitas': {
      const [k, g] = await Promise.all([
        import('./elastisitas/konsep'),
        import('../quiz/generators/elastisitas/index'),
      ]);
      return { subs: k.SUBS, gens: g.GENS };
    }
    default:
      throw new Error('Materi belum tersedia: ' + id);
  }
});

/** Bagian kecil untuk indeks pencarian: subtopik, konsep, rumus, dan daftar lab (soal dari soal.gen.ts). */
export interface SearchBundle {
  content: Pick<TopicContent, 'subs' | 'konsep' | 'rumus' | 'rumusSub'>;
  labs: LabDef[];
}

export const loadSearch = memo(async (id: TopicId): Promise<SearchBundle> => {
  const [k, l] = await (id === 'rotasi'
    ? Promise.all([import('./rotasi/konsep'), import('../labs/rotasi')])
    : id === 'keseimbangan'
      ? Promise.all([import('./keseimbangan/konsep'), import('../labs/keseimbangan')])
      : Promise.all([import('./elastisitas/konsep'), import('../labs/elastisitas')]));
  return { content: { subs: k.SUBS, konsep: k.KONSEP, rumus: k.RUMUS, rumusSub: k.RUMUS_SUB }, labs: l.LABS };
});

async function fetchTopic(id: TopicId): Promise<TopicBundle> {
  switch (id) {
    case 'rotasi': {
      const [c, l, g] = await Promise.all([
        import('./rotasi'),
        import('../labs/rotasi'),
        import('../quiz/generators/rotasi/index'),
      ]);
      return { content: c.content, labs: l.LABS, gens: g.GENS };
    }
    case 'keseimbangan': {
      const [c, l, g] = await Promise.all([
        import('./keseimbangan'),
        import('../labs/keseimbangan'),
        import('../quiz/generators/keseimbangan/index'),
      ]);
      return { content: c.content, labs: l.LABS, gens: g.GENS };
    }
    case 'elastisitas': {
      const [c, l, g] = await Promise.all([
        import('./elastisitas'),
        import('../labs/elastisitas'),
        import('../quiz/generators/elastisitas/index'),
      ]);
      return { content: c.content, labs: l.LABS, gens: g.GENS };
    }
    default:
      throw new Error('Materi belum tersedia: ' + id);
  }
}
