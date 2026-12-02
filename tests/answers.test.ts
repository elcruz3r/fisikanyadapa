/**
 * Setiap contoh soal: struktur valid, id cocok dengan outline, dan setiap
 * `check` (nilai dihitung ulang dari Diketahui) cocok dengan jawaban akhir.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { content as rotasi } from '../src/content/rotasi';
import { content as keseimbangan } from '../src/content/keseimbangan';
import { content as elastisitas } from '../src/content/elastisitas';
import type { Example, TopicContent } from '../src/content/types';
import { isClose } from '../src/core/units';
import { tex } from '../src/core/tex';
import { scene } from '../src/core/scene';
import { plot } from '../src/core/plot';

const outline = readFileSync(resolve(__dirname, '../docs/outline-bank-soal.md'), 'utf8');
const outlineIds = new Set([...outline.matchAll(/`([a-z]+-[a-z]+-\d{2})`/g)].map((m) => m[1]));

const TOPICS: TopicContent[] = [rotasi, keseimbangan, elastisitas];

/** Semua potongan TeX ($…$) di dalam string. */
const texParts = (s: string) => [...s.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g)].map((m) => m[1] ?? m[2]);

function allText(e: Example): string[] {
  return [
    e.q,
    e.answer,
    ...(e.opts ?? []),
    ...(e.pairs ?? []).flat(),
    ...e.known.flat(),
    ...e.asked,
    ...e.steps,
    e.quick ?? '',
    e.mistakes ?? '',
    e.tips ?? '',
  ];
}

for (const T of TOPICS) {
  describe(`contoh soal ${T.topic}`, () => {
    const ids = T.examples.map((e) => e.id);
    const subs = new Set(T.subs.map((s) => s.id));

    it('id unik, terdaftar di outline, dan subtopik valid', () => {
      expect(new Set(ids).size).toBe(ids.length);
      for (const e of T.examples) {
        expect(outlineIds.has(e.id), `${e.id} tidak ada di outline`).toBe(true);
        expect(subs.has(e.sub), `${e.id}: subtopik ${e.sub}`).toBe(true);
        expect(e.id.startsWith(`${T.topic}-${e.sub}-`), `${e.id}: prefiks id`).toBe(true);
      }
    });

    it('semua bentuk soal yang dicentang di outline sudah ada', () => {
      const checked = [...outline.matchAll(/- \[x\] `([a-z]+-[a-z]+-\d{2})`/g)].map((m) => m[1]);
      for (const id of checked.filter((x) => x.startsWith(T.topic + '-'))) expect(ids, id).toContain(id);
    });

    it('pembahasan lengkap dan format jawaban konsisten', () => {
      for (const e of T.examples) {
        expect(e.steps.length, e.id).toBeGreaterThan(0);
        expect(e.answer.length, e.id).toBeGreaterThan(0);
        if (e.form === 'PG') {
          expect(e.opts?.length, e.id).toBeGreaterThanOrEqual(4);
          expect(typeof e.ans, e.id).toBe('number');
          expect((e.ans as number) < e.opts!.length, e.id).toBe(true);
        }
        if (e.form === 'PGK') {
          expect(Array.isArray(e.ans), e.id).toBe(true);
          expect(
            (e.ans as number[]).every((i) => i < e.opts!.length),
            e.id,
          ).toBe(true);
        }
        if (e.form === 'BS') {
          expect(Array.isArray(e.ans) && (e.ans as number[]).length === e.opts!.length, e.id).toBe(true);
        }
        if (e.form === 'JD') expect(e.pairs?.length, e.id).toBeGreaterThanOrEqual(3);
        if (e.form === 'RK') {
          const a = [...((e.ans as number[]) ?? [])].sort((x, y) => x - y);
          expect(a, e.id).toEqual(e.opts!.map((_, i) => i));
        }
        if (['IS', 'UR', 'SC', 'GR', 'DP'].includes(e.form) && !e.check?.length)
          throw new Error(`${e.id}: soal numerik wajib punya check`);
      }
    });

    it('setiap check cocok dengan jawaban akhir', () => {
      for (const e of T.examples)
        for (const c of e.check ?? []) {
          const ok = c.expect === 0 ? Math.abs(c.value) <= (c.tol ?? 1e-9) : isClose(c.value, c.expect, c.tol ?? 0.01);
          expect(ok, `${e.id} ${c.label ?? ''}: ${c.value} ≠ ${c.expect}`).toBe(true);
        }
    });

    it('nilai "Coba dulu" sama dengan salah satu check', () => {
      for (const e of T.examples) {
        if (!e.numeric) continue;
        const vals = (e.check ?? []).map((c) => c.expect);
        expect(
          vals.some((v) => isClose(e.numeric!.value, v, 0.01)),
          `${e.id}: numeric ${e.numeric.value}`,
        ).toBe(true);
      }
    });

    it('semua TeX dapat dirender', () => {
      for (const e of T.examples)
        for (const s of allText(e))
          for (const p of texParts(s)) expect(tex(p), `${e.id}: ${p}`).not.toContain('tex-err');
    });

    it('diagram dan grafik dirender tanpa NaN', () => {
      for (const e of T.examples) {
        if (e.scene) expect(scene(e.scene), e.id).not.toMatch(/NaN|undefined|tex-err/);
        if (e.plot) expect(plot(e.plot), e.id).not.toMatch(/NaN|undefined|tex-err/);
      }
    });

    it('konsep dan tabel rumus dapat dirender', () => {
      for (const k of T.konsep) for (const p of texParts(k.html)) expect(tex(p), p).not.toContain('tex-err');
      for (const row of T.rumus)
        for (const c of row) for (const p of texParts(c)) expect(tex(p), p).not.toContain('tex-err');
    });
  });
}
