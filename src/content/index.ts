/** Pemuat konten per materi (dipisah per chunk agar halaman awal ringan). */
import type { Generator, LabDef, TopicContent } from './types';
import type { TopicId } from './topics';

export interface TopicBundle {
  content: TopicContent;
  labs: LabDef[];
  gens: Generator[];
}

export async function loadTopic(id: TopicId): Promise<TopicBundle> {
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
