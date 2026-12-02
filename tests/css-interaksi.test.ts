/**
 * Penjaga revisi UI #2 §1: tidak boleh ada kotak sorotan saat elemen disentuh.
 * - ring fokus hanya lewat :focus-visible (bukan :focus polos),
 * - gaya :hover hanya di dalam @media (hover: hover) and (pointer: fine),
 * - tap highlight dimatikan global.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIR = resolve(__dirname, '../src/styles');
const FILES = readdirSync(DIR).filter((f) => f.endsWith('.css'));

interface Rule {
  file: string;
  line: number;
  selector: string;
  /** prelude semua at-rule yang membungkus aturan ini, dari luar ke dalam */
  at: string[];
}

/** Pengurai kecil: cukup untuk memetakan setiap selektor ke at-rule pembungkusnya. */
function rules(css: string, file = ''): Rule[] {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  const out: Rule[] = [];
  const stack: { at: boolean; prelude: string }[] = [];
  let buf = '';
  let line = 1;
  let quote = '';
  for (const ch of src) {
    if (ch === '\n') line++;
    if (quote) {
      if (ch === quote) quote = '';
      buf += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
    } else if (ch === '{') {
      const prelude = buf.trim().replace(/\s+/g, ' ');
      const at = prelude.startsWith('@');
      if (!at) {
        out.push({ file, line, selector: prelude, at: stack.filter((s) => s.at).map((s) => s.prelude) });
      }
      stack.push({ at, prelude });
      buf = '';
    } else if (ch === '}') {
      stack.pop();
      buf = '';
    } else if (ch === ';') {
      buf = '';
    } else buf += ch;
  }
  return out;
}

const ALL = FILES.flatMap((f) => rules(readFileSync(resolve(DIR, f), 'utf8'), f));
const where = (r: Rule) => `${r.file}:${r.line} ${r.selector}`;

describe('CSS interaksi: tanpa kotak sorotan sentuh', () => {
  it('pengurai menemukan aturan & at-rule pembungkus', () => {
    const r = rules('@media (x) { a:hover, b { c: d } } e { f: g }');
    expect(r).toEqual([
      { file: '', line: 1, selector: 'a:hover, b', at: ['@media (x)'] },
      { file: '', line: 1, selector: 'e', at: [] },
    ]);
    expect(ALL.length).toBeGreaterThan(500);
  });

  it('tidak ada :focus polos (pakai :focus-visible / :focus-within)', () => {
    const bad = ALL.filter((r) =>
      r.selector.split(',').some((s) => /:focus(?![-\w])/.test(s.replace(/:focus:not\(:focus-visible\)/g, ''))),
    );
    expect(bad.map(where)).toEqual([]);
  });

  it('semua :hover di dalam @media (hover: hover) and (pointer: fine)', () => {
    const bad = ALL.filter(
      (r) => r.selector.includes(':hover') && !r.at.some((a) => /@media.*hover:\s*hover.*pointer:\s*fine/.test(a)),
    );
    expect(bad.map(where)).toEqual([]);
  });

  it('tap highlight dimatikan global & ring keyboard tetap ada', () => {
    const base = readFileSync(resolve(DIR, 'base.css'), 'utf8');
    expect(base).toMatch(/\*,\s*\*::before,\s*\*::after\s*\{\s*-webkit-tap-highlight-color:\s*transparent/);
    expect(base).toMatch(/:focus:not\(:focus-visible\)\s*\{\s*outline:\s*none/);
    expect(base).toMatch(/:focus-visible\s*\{\s*outline:\s*3px solid/);
    expect(base).toMatch(/touch-action:\s*manipulation/);
  });
});
