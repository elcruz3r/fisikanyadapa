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
const solStrings = (it: GenItem): string[] => {
  const sl = it.solution;
  if (!sl) return [];
  return [...sl.known.flat(), ...sl.asked, ...sl.steps, sl.answer, sl.quick ?? '', sl.mistakes ?? '', sl.tips ?? ''];
};
const strings = (it: GenItem): string[] => {
  const xs = [it.q, it.explain, ...solStrings(it)];
  if (it.kind === 'mc' || it.kind === 'multi') xs.push(...it.opts);
  if (it.kind === 'bs') xs.push(...it.stmts);
  if (it.kind === 'order') xs.push(...it.items);
  return xs;
};

/** Semua angka di teks/TeX: 12.500 · 2{,}5 · 1{,}2\times10^{3} · 4\cdot10^{-2} (nilai mutlak). */
function numbersIn(s: string): number[] {
  const re = /(\d{1,3}(?:\.\d{3})+(?!\d)|\d+)(?:\{,\}(\d+))?(?:\s*(?:\times|\cdot)\s*10\^\{?(-?\d+)\}?)?/g;
  return [...s.matchAll(re)].map(
    (m) => Number(m[1].replace(/\./g, '') + (m[2] ? '.' + m[2] : '')) * 10 ** Number(m[3] ?? 0),
  );
}
/** Titik desimal gaya Inggris (2.5); pemisah ribuan 12.500 tetap boleh. */
const EN_DECIMAL = /(?<![\d.])\d+\.(?!\d{3}(?![\d]))\d/;
/** Soal berhitung: isian angka, atau PG dengan nilai opsi. */
const target = (it: GenItem): number | null =>
  it.kind === 'num' ? it.value : it.kind === 'mc' && it.optVals ? it.optVals[it.ans] : null;
const plain = (s: string) => s.replace(/\$[^$]*\$/g, 'x').replace(/<[^>]+>/g, '');

/**
 * Sementara (Fase 5B unit 4): subtopik yang pembahasan generatornya belum selesai.
 * Kosongkan lalu hapus setelah semua selesai. STRICT_SUBS=topik/sub,... memaksa cek ketat.
 */
const STRICT = new Set((process.env.STRICT_SUBS ?? '').split(',').filter(Boolean));
const PENDING = new Set(
  `
  rotasi/inersia rotasi/kinematika rotasi/newton rotasi/gelinding rotasi/energi rotasi/momentum rotasi/grafik
  keseimbangan/syarat keseimbangan/partikel keseimbangan/batang keseimbangan/engsel keseimbangan/tangga
  keseimbangan/guling keseimbangan/tuas keseimbangan/titikberat keseimbangan/jenis
  elastisitas/tegangan elastisitas/kurva elastisitas/hooke elastisitas/susunan elastisitas/khusus
  elastisitas/energi elastisitas/getaran elastisitas/pengayaan elastisitas/konteks
  `
    .split(/\s+/)
    .filter((x) => x && !STRICT.has(x)),
);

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
          const want = PENDING.has(g.topic + '/' + g.sub) ? undefined : target(it);
          if (want != null) {
            const sl = it.solution;
            expect(sl, `${g.id}: soal berhitung wajib punya solution`).toBeDefined();
            if (sl) {
              expect(sl.known.length, `${g.id} diketahui`).toBeGreaterThan(0);
              expect(sl.asked.length, `${g.id} ditanya`).toBeGreaterThan(0);
              expect(sl.steps.length, `${g.id} langkah`).toBeGreaterThan(0);
              const got = sl.answerValue !== undefined ? [Math.abs(sl.answerValue)] : numbersIn(sl.answer);
              expect(
                got.some((x) => isClose(x, Math.abs(want), 0.01)),
                `${g.id} seed ${s}: jawaban akhir "${sl.answer}" tidak memuat ${want}`,
              ).toBe(true);
            }
          } else if (want === null && s === 1) {
            // soal konseptual: penjelasan cukup kaya (bukan sekadar kunci)
            expect(plain(it.explain).length, `${g.id}: explain terlalu pendek`).toBeGreaterThanOrEqual(80);
          }
          for (const t of solStrings(it)) {
            expect(t, `${g.id} seed ${s}`).not.toMatch(/NaN|undefined|Infinity|\[object/);
            for (const p of texParts(t)) expect(p, `${g.id}: titik desimal di "${p}"`).not.toMatch(EN_DECIMAL);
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
