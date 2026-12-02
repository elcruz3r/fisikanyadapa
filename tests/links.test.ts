/** Tautan silang materi ↔ latihan: setiap id subtopik yang dirujuk harus ada. */
import { describe, expect, it } from 'vitest';
import { loadQuiz, loadTopic } from '../src/content';
import { topicById, type TopicId } from '../src/content/topics';

const TOPICS: TopicId[] = ['rotasi', 'keseimbangan', 'elastisitas'];

describe.each(TOPICS)('tautan silang %s', (id) => {
  it('subs di kartu konsep dan lab merujuk subtopik yang ada', async () => {
    const { content, labs } = await loadTopic(id);
    const subs = new Set(content.subs.map((s) => s.id));
    for (const k of content.konsep) expect(subs, `${k.title} → ${k.sub}`).toContain(k.sub);
    for (const l of labs) {
      expect(l.subs?.length, `lab ${l.id} tanpa subs`).toBeGreaterThan(0);
      for (const s of l.subs ?? []) expect(subs, `lab ${l.id} → ${s}`).toContain(s);
    }
    // setiap subtopik punya minimal satu kartu konsep untuk "Baca konsep"
    const covered = new Set(content.konsep.map((k) => k.sub));
    for (const s of subs) expect(covered, `subtopik ${s} tanpa kartu konsep`).toContain(s);
  });

  it('loadQuiz (kuis campuran) sama dengan bagian dari loadTopic', async () => {
    const [full, quiz] = await Promise.all([loadTopic(id), loadQuiz(id)]);
    expect(quiz.subs).toEqual(full.content.subs);
    expect(quiz.gens.map((g) => g.id)).toEqual(full.gens.map((g) => g.id));
    expect(loadTopic(id)).toBe(loadTopic(id)); // disimpan, tidak diunduh ulang
  });

  it('jumlah soal dan lab di TopicMeta sesuai isi', async () => {
    const { content, labs } = await loadTopic(id);
    expect(topicById(id)!.soal).toBe(content.examples.length);
    expect(topicById(id)!.lab).toBe(labs.length);
  });

  it('setiap baris tabel rumus terpetakan ke subtopik yang ada', async () => {
    const { content } = await loadTopic(id);
    const subs = new Set(content.subs.map((s) => s.id));
    const names = content.rumus.map((r) => r[0]);
    for (const n of names) {
      expect(content.rumusSub[n], `rumus "${n}" tanpa subtopik`).toBeDefined();
      expect(subs, `rumus "${n}"`).toContain(content.rumusSub[n]);
    }
    for (const k of Object.keys(content.rumusSub)) expect(names, `kunci RUMUS_SUB "${k}"`).toContain(k);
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
