/**
 * Jembatan soal bank (Example) → item jawaban bersama kuis (QuizItem + menjodohkan),
 * supaya kartu bank memakai komponen jawaban dan pemeriksa yang sama dengan kuis.
 * Modul murni (tanpa DOM) agar bisa diuji.
 */
import type { Example, QuizItem } from '../content/types';
import { checkAnswer, type Response } from './checker';
import { rng } from './rng';

/** Menjodohkan: `ans[i]` = indeks opsi kanan (urutan tampil) untuk butir kiri ke-i. */
export interface MatchItem {
  kind: 'match';
  q: string;
  explain: string;
  left: string[];
  right: string[];
  ans: number[];
}

export type AnswerItem = QuizItem | MatchItem;

/** Hash string sederhana untuk benih acak deterministik (urutan menjodohkan). */
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

/** Urutan kanan untuk soal menjodohkan (diacak tetap per soal). */
export function jdOrder(ex: Example): number[] {
  const n = ex.pairs?.length ?? 0;
  const r = rng(hash(ex.id));
  let order = r.shuffle([...Array(n).keys()]);
  // hindari urutan identik dengan kunci
  if (n > 1 && order.every((v, i) => v === i)) order = [...order.slice(1), order[0]];
  return order;
}

/**
 * Item jawaban untuk soal bank, atau null bila soal tidak punya kunci otomatis
 * (uraian, konseptual, penurunan rumus tanpa jawaban angka).
 */
export function exampleItem(ex: Example): AnswerItem | null {
  const base = { q: ex.q, explain: '' };
  const ans = ex.ans;
  if (ex.form === 'JD' && ex.pairs?.length) {
    const order = jdOrder(ex);
    return {
      ...base,
      kind: 'match',
      left: ex.pairs.map((p) => p[0]),
      right: order.map((i) => ex.pairs![i][1]),
      ans: ex.pairs.map((_, i) => order.indexOf(i)),
    };
  }
  if (ex.opts && ans !== undefined) {
    if (ex.form === 'PG' && typeof ans === 'number') return { ...base, kind: 'mc', opts: ex.opts, ans };
    if (ex.form === 'PGK') return { ...base, kind: 'multi', opts: ex.opts, ans: Array.isArray(ans) ? ans : [ans] };
    if (ex.form === 'BS' && Array.isArray(ans))
      return { ...base, kind: 'bs', stmts: ex.opts, ans: ans.map((v) => v === 1) };
    if (ex.form === 'RK' && Array.isArray(ans)) return { ...base, kind: 'order', items: ex.opts, ans };
  }
  if (ex.numeric) return { ...base, kind: 'num', ...ex.numeric };
  return null;
}

export function checkItem(item: AnswerItem, res: Response): boolean {
  if (item.kind === 'match')
    return Array.isArray(res) && res.length === item.ans.length && item.ans.every((v, i) => res[i] === v);
  return checkAnswer(item, res);
}
