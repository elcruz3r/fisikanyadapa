/** Tautan silang materi ↔ latihan: setiap id subtopik yang dirujuk harus ada. */
import { describe, expect, it } from 'vitest';
import { loadTopic } from '../src/content';
import type { TopicId } from '../src/content/topics';

const TOPICS: TopicId[] = ['rotasi', 'keseimbangan', 'elastisitas'];

describe.each(TOPICS)('tautan silang %s', (id) => {
  it('subs di kartu konsep dan lab merujuk subtopik yang ada', async () => {
    const { content, labs } = await loadTopic(id);
    const subs = new Set(content.subs.map((s) => s.id));
    for (const k of content.konsep) for (const s of k.subs ?? []) expect(subs, `${k.title} → ${s}`).toContain(s);
    for (const l of labs) {
      expect(l.subs?.length, `lab ${l.id} tanpa subs`).toBeGreaterThan(0);
      for (const s of l.subs ?? []) expect(subs, `lab ${l.id} → ${s}`).toContain(s);
    }
    // setiap subtopik punya minimal satu kartu konsep untuk "Baca konsep"
    const covered = new Set(content.konsep.flatMap((k) => k.subs ?? []));
    for (const s of subs) expect(covered, `subtopik ${s} tanpa kartu konsep`).toContain(s);
  });

  it('pemetaan "Coba soal mirip" merujuk soal bank dan generator yang ada', async () => {
    const { content, gens } = await loadTopic(id);
    const ex = new Set(content.examples.map((e) => e.id));
    const gid = new Set(gens.map((g) => g.id));
    const m = Object.entries(content.mirip ?? {});
    expect(m.length).toBeGreaterThan(30);
    for (const [e, g] of m) {
      expect(ex, `soal ${e}`).toContain(e);
      expect(gid, `generator ${g} (dari ${e})`).toContain(g);
    }
  });
});
