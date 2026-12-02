/** Revisi UI #3 §3: status ringkas = fungsi posisi gulir tab aktif (histeresis 120/60). */
import { describe, expect, it } from 'vitest';
import { COMPACT_ENTER, COMPACT_LEAVE, nextCompact, type ScrollDir } from '../src/core/compact';

describe('nextCompact', () => {
  it('masuk ringkas hanya saat turun melewati 120 px', () => {
    expect(nextCompact(false, 100, 'down')).toBe(false);
    expect(nextCompact(false, COMPACT_ENTER + 1, 'down')).toBe(true);
  });

  it('kembali besar di bawah 60 px atau saat menggulir ke atas', () => {
    expect(nextCompact(true, COMPACT_LEAVE - 1, 'down')).toBe(false);
    expect(nextCompact(true, 80, 'down')).toBe(true); // zona histeresis: tetap
    expect(nextCompact(true, 900, 'up')).toBe(false);
  });

  it('hitung ulang tanpa arah: murni dari posisi, zona antara mempertahankan status', () => {
    expect(nextCompact(false, 900, 'none')).toBe(true);
    expect(nextCompact(true, 10, 'none')).toBe(false);
    expect(nextCompact(true, 90, 'none')).toBe(true);
    expect(nextCompact(false, 90, 'none')).toBe(false);
  });
});

/** Model kecil topic.ts + shell.ts: gulir per tab, ganti tab = pulihkan lalu hitung ulang. */
function page(heroBottom: number) {
  const scrollOf: Record<string, number | undefined> = {};
  let tab = 'materi';
  let y = 0;
  let compact = false;
  const scroll = (to: number) => {
    const dir: ScrollDir = to > y ? 'down' : to < y ? 'up' : 'none';
    y = to;
    compact = nextCompact(compact, y, dir);
  };
  const setTab = (next: string) => {
    scrollOf[tab] = y;
    tab = next;
    const saved = scrollOf[next];
    y = saved != null && saved > heroBottom ? saved : Math.min(y, heroBottom);
    compact = nextCompact(compact, y, 'none');
  };
  return { scroll, setTab, state: () => ({ tab, y, compact }) };
}

describe('Materi → Latihan → Materi simetris', () => {
  it('dari dalam isi: bentuk bar sama saat kembali', () => {
    const p = page(320);
    p.scroll(1400);
    const before = p.state();
    expect(before.compact).toBe(true);
    p.setTab('latihan');
    expect(p.state()).toEqual({ tab: 'latihan', y: 320, compact: true }); // tepat di bawah hero
    p.setTab('materi');
    expect(p.state()).toEqual(before);
  });

  it('dari atas halaman: tetap besar di kedua tab', () => {
    const p = page(320);
    p.setTab('latihan');
    expect(p.state().compact).toBe(false);
    p.setTab('materi');
    expect(p.state()).toEqual({ tab: 'materi', y: 0, compact: false });
  });

  it('kembali ke posisi lebih atas tidak dianggap gulir ke atas', () => {
    const p = page(320);
    p.setTab('latihan');
    p.scroll(3000);
    p.setTab('materi'); // Materi belum melewati hero → tepat di bawah hero
    p.setTab('latihan');
    expect(p.state()).toEqual({ tab: 'latihan', y: 3000, compact: true });
  });
});
