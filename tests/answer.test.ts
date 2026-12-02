/** Kartu bank memakai item jawaban bersama kuis: setiap soal berkunci harus bisa dinilai benar. */
import { describe, expect, it } from 'vitest';
import { loadTopic } from '../src/content';
import type { TopicId } from '../src/content/topics';
import type { Response } from '../src/quiz/checker';
import { checkItem, exampleItem, type AnswerItem } from '../src/quiz/exampleItem';

const TOPICS: TopicId[] = ['rotasi', 'keseimbangan', 'elastisitas'];
const OBJECTIVE = ['PG', 'PGK', 'BS', 'RK', 'JD'];

/** Jawaban benar dalam bentuk Response yang dibaca dari UI. */
function correct(it: AnswerItem): Response {
  switch (it.kind) {
    case 'num':
      return String(it.value);
    case 'mc':
      return it.ans;
    case 'multi':
      return [...it.ans].reverse();
    case 'bs':
      return it.ans;
    case 'order':
    case 'match':
      return it.ans;
  }
}

/** Satu jawaban salah yang masuk akal. */
function wrong(it: AnswerItem): Response {
  switch (it.kind) {
    case 'num':
      return String(it.value * 1.5 + 1);
    case 'mc':
      return (it.ans + 1) % it.opts.length;
    case 'multi':
      return it.ans.length === it.opts.length ? it.ans.slice(1) : [...Array(it.opts.length).keys()];
    case 'bs':
      return it.ans.map((v, i) => (i === 0 ? !v : v));
    case 'order':
    case 'match':
      return [...it.ans.slice(1), it.ans[0]];
  }
}

describe.each(TOPICS)('jawaban langsung bank %s', (id) => {
  it('soal objektif dan soal ber-angka punya item jawaban yang menilai dengan benar', async () => {
    const { content } = await loadTopic(id);
    let n = 0;
    for (const ex of content.examples) {
      const item = exampleItem(ex);
      if (OBJECTIVE.includes(ex.form) || ex.numeric) expect(item, `${ex.id} (${ex.form}) tanpa item`).not.toBeNull();
      if (!item) continue;
      n++;
      expect(checkItem(item, correct(item)), `${ex.id} kunci`).toBe(true);
      expect(checkItem(item, wrong(item)), `${ex.id} jawaban salah`).toBe(false);
      if (item.kind === 'match') {
        expect([...item.ans].sort(), `${ex.id} pasangan`).toEqual([...item.right.keys()]);
        expect(
          item.ans.every((v, i) => v === i),
          `${ex.id} urutan kanan sama dengan kunci`,
        ).toBe(false);
      }
      if (item.kind === 'order') expect([...item.ans].sort(), `${ex.id} urutan`).toEqual([...item.items.keys()]);
    }
    expect(n).toBeGreaterThan(40);
  });
});
