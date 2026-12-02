// Membuat src/search/soal.gen.ts: ringkasan soal bank ketiga materi untuk #/cari.
// Jalankan `npm run search` setiap kali soal bank ditambah/diubah
// (tests/search.test.ts gagal bila berkas ini tertinggal dari isi).
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as prettier from 'prettier';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { loadTopic } = await server.ssrLoadModule('/src/content/index.ts');
  const { ringkas } = await server.ssrLoadModule('/src/search/ringkas.ts');
  const data = {};
  for (const id of ['rotasi', 'keseimbangan', 'elastisitas']) {
    const { content } = await loadTopic(id);
    data[id] = content.examples.map(ringkas);
  }
  const file = resolve('src/search/soal.gen.ts');
  const src = `// Dibuat oleh scripts/gen-search.mjs. Jangan diedit manual: jalankan \`npm run search\`.
import type { TopicId } from '../content/topics';
import type { SoalRingkas } from './ringkas';

export const SOAL: Record<TopicId, SoalRingkas[]> = ${JSON.stringify(data)};
`;
  const opts = (await prettier.resolveConfig(file)) ?? {};
  writeFileSync(file, await prettier.format(src, { ...opts, filepath: file }));
  const n = Object.values(data).reduce((s, a) => s + a.length, 0);
  console.log(`soal.gen.ts: ${n} soal`);
} finally {
  await server.close();
}
