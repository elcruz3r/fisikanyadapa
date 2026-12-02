import { describe, expect, it } from 'vitest';
import { BB_INSET, BB_OPEN, BB_REST, BB_START, bbOpen, bottomBarState, LINGER } from '../src/core/bottombar';
import { lensRect } from '../src/core/lensmath';

describe('bottomBarState (revisi #4 §3e)', () => {
  it('diam → interaksi seketika saat ditekan', () => {
    const s = bottomBarState(BB_START, 'down', 100);
    expect(s.s).toBe('active');
    expect(bbOpen(s)).toBe(true);
  });

  it('dilepas → tunda 1,2 s → diam', () => {
    let s = bottomBarState(bottomBarState(BB_START, 'down', 0), 'up', 500);
    expect(s).toEqual({ s: 'linger', until: 500 + LINGER });
    expect(bbOpen(bottomBarState(s, 'tick', 1600))).toBe(true);
    s = bottomBarState(s, 'tick', 500 + LINGER);
    expect(s.s).toBe('rest');
  });

  it('ditekan lagi selama tunda → tetap interaksi (tidak berkedip)', () => {
    const s = bottomBarState(bottomBarState(BB_START, 'up', 0), 'down', 0);
    expect(s.s).toBe('active');
    const l = bottomBarState(bottomBarState(s, 'up', 100), 'down', 900);
    expect(bottomBarState(l, 'tick', 2000).s).toBe('active');
  });

  it('fokus keyboard = interaksi; dilepas tanpa ditekan tidak mengubah diam', () => {
    expect(bottomBarState(BB_START, 'focus', 0).s).toBe('active');
    expect(bottomBarState(BB_START, 'up', 0)).toBe(BB_START);
    expect(bottomBarState(BB_START, 'blur', 0)).toBe(BB_START);
  });
});

describe('lensa bottom bar selalu di dalam kapsul', () => {
  const W = 336;
  for (const H of [BB_REST, BB_OPEN]) {
    it(`kapsul ${H} px: lensa = item − 8, inset 4 px, item pertama & terakhir`, () => {
      const items = Array.from({ length: 6 }, (_, i) => ({ left: i * (W / 6), top: 0, width: W / 6, height: H }));
      for (const i of [0, 5]) {
        const r = lensRect(items, i, W, 0, H, 0, BB_INSET)!;
        expect(r.h).toBe(H - 8);
        expect(r.w).toBeCloseTo(W / 6 - 8);
        expect(r.x).toBeGreaterThanOrEqual(4);
        expect(r.y).toBe(4);
        expect(r.x + r.w).toBeLessThanOrEqual(W - 4);
        expect(r.y + r.h).toBeLessThanOrEqual(H - 4);
      }
    });
  }
});
