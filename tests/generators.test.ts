/**
 * Setiap generator kuis dijalankan 500× dengan benih acak: tidak ada
 * NaN/Infinity, opsi PG tidak kembar, dan jawaban cocok dengan rumus
 * independen yang ditulis ulang di sini (bukan disalin dari generator).
 */
import { describe, expect, it } from 'vitest';
import type { GenItem, Generator } from '../src/content/types';
import { tex } from '../src/core/tex';
import { isClose } from '../src/core/units';
import { checkAnswer } from '../src/quiz/checker';
import { GENS as ROT } from '../src/quiz/generators/rotasi/index';
import { GENS as KES } from '../src/quiz/generators/keseimbangan/index';
import { GENS as ELA } from '../src/quiz/generators/elastisitas/index';
import type { Indep } from './indep/types';
import { rng } from '../src/quiz/rng';

const mods = import.meta.glob<{ INDEP: Record<string, Indep> }>('./indep/*-*.ts', { eager: true });
const INDEP: Record<string, Indep> = Object.assign({}, ...Object.values(mods).map((m) => m.INDEP));

const texParts = (s: string) => [...s.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g)].map((m) => m[1] ?? m[2]);
const strings = (it: GenItem): string[] => {
  const xs = [it.q, it.explain];
  if (it.kind === 'mc' || it.kind === 'multi') xs.push(...it.opts);
  if (it.kind === 'bs') xs.push(...it.stmts);
  if (it.kind === 'order') xs.push(...it.items);
  return xs;
};

function run(all: Generator[], topic: string) {
  describe(`generator kuis ${topic}`, () => {
    it('minimal 4 generator per subtopik', () => {
      const per = new Map<string, number>();
      all.forEach((g) => per.set(g.sub, (per.get(g.sub) ?? 0) + 1));
      for (const [sub, k] of per) expect(k, sub).toBeGreaterThanOrEqual(4);
    });
    it('id unik dan punya rumus independen', () => {
      const ids = all.map((g) => g.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(INDEP[id], `rumus independen untuk ${id}`).toBeTypeOf('function');
    });
    it('setiap generator punya level 1–4, dan tiap subtopik punya lebih dari satu level', () => {
      for (const g of all) expect([1, 2, 3, 4], `${g.id} lv`).toContain(g.lv);
      const per = new Map<string, Set<number>>();
      all.forEach((g) => per.set(g.sub, (per.get(g.sub) ?? new Set()).add(g.lv)));
      for (const [sub, lvs] of per) expect(lvs.size, `${sub}: variasi level`).toBeGreaterThan(1);
    });
    for (const g of all) {
      it(`${g.id}: 500 soal acak valid`, () => {
        for (let s = 1; s <= 500; s++) {
          const it = g.make(rng(s * 2654435761));
          const truth = INDEP[g.id](it.params);
          for (const v of Object.values(it.params)) expect(Number.isFinite(v), `${g.id} param`).toBe(true);
          if (it.kind === 'num') {
            expect(Number.isFinite(it.value), `${g.id} seed ${s}`).toBe(true);
            expect(isClose(it.value, truth as number, 1e-6), `${g.id} seed ${s}: ${it.value} vs ${truth}`).toBe(true);
            // jawaban benar yang diketik siswa (dibulatkan 3 angka penting) diterima
            expect(checkAnswer(it, (truth as number).toPrecision(3)), `${g.id} seed ${s} toleransi`).toBe(true);
          } else if (it.kind === 'mc') {
            expect(it.ans).toBeGreaterThanOrEqual(0);
            expect(it.ans).toBeLessThan(it.opts.length);
            expect(new Set(it.opts).size, `${g.id} opsi kembar`).toBe(it.opts.length);
            if (it.optVals && typeof truth === 'number') {
              expect(isClose(it.optVals[it.ans], truth, 1e-6), `${g.id} seed ${s}`).toBe(true);
              it.optVals.forEach((v, i) => {
                expect(Number.isFinite(v)).toBe(true);
                if (i !== it.ans) expect(isClose(v, truth, 0.02), `${g.id} pengecoh terlalu dekat`).toBe(false);
              });
            }
          } else if (it.kind === 'bs') {
            if (truth) expect(it.ans).toEqual(truth);
            expect(it.ans.length).toBe(it.stmts.length);
          } else if (it.kind === 'multi') {
            expect(it.ans.every((i) => i >= 0 && i < it.opts.length)).toBe(true);
            if (Array.isArray(truth)) expect([...it.ans].sort()).toEqual([...(truth as number[])].sort());
          } else if (it.kind === 'order') {
            expect([...it.ans].sort((a, b) => a - b)).toEqual(it.items.map((_, i) => i));
            if (Array.isArray(truth)) expect(it.ans).toEqual(truth);
          }
          if (s <= 20)
            for (const t of strings(it))
              for (const p of texParts(t)) expect(tex(p), `${g.id}: ${p}`).not.toContain('tex-err');
        }
      });
    }
  });
}

run(ROT, 'rotasi');
run(KES, 'keseimbangan');
run(ELA, 'elastisitas');
