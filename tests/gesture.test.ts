import { describe, expect, it } from 'vitest';
import { gCancel, gMove, gStart, gTick, gUp, HOLD } from '../src/core/gesture';

describe('gestur lensa tekan-tahan-geser (revisi #4 §3d)', () => {
  it('ketuk cepat → tap (klik biasa)', () => {
    let g = gStart(100, 20, 0);
    g = gMove(g, 102, 21, 60);
    g = gTick(g, 90);
    expect(gUp(g).phase).toBe('tap');
  });

  it('tahan lalu geser → dragging (held), dilepas → drop', () => {
    let g = gTick(gStart(100, 20, 0), HOLD);
    expect(g.phase).toBe('dragging');
    expect(g.held).toBe(true);
    // setelah aktif, gerak vertikal pun tetap seret (bukan gulir halaman)
    g = gMove(g, 100, 80, HOLD + 40);
    expect(g.phase).toBe('dragging');
    expect(gUp(g).phase).toBe('drop');
  });

  it('timer belum jalan tetapi gerak pertama sesudah tahan → dragging', () => {
    expect(gMove(gStart(0, 0, 0), 0, 40, HOLD + 5).phase).toBe('dragging');
  });

  it('geser vertikal sebelum aktif → scrolling (batal, halaman tergulir)', () => {
    const g = gMove(gStart(100, 20, 0), 103, 40, 50);
    expect(g.phase).toBe('scrolling');
    expect(gUp(g).phase).toBe('scrolling');
    expect(gTick(g, 500).phase).toBe('scrolling');
  });

  it('flick horizontal cepat di bar tetap → dragging langsung tanpa tahan', () => {
    const g = gMove(gStart(100, 20, 0), 120, 22, 30);
    expect(g.phase).toBe('dragging');
    expect(g.held).toBe(false);
  });

  it('baris yang bisa digulir: geser cepat = gulir baris, tahan dulu = seret lensa', () => {
    const c = { scrollX: true };
    expect(gMove(gStart(100, 20, 0), 130, 20, 40, c).phase).toBe('scrolling');
    let g = gTick(gStart(100, 20, 0), HOLD, c);
    g = gMove(g, 160, 20, HOLD + 30, c);
    expect(g.phase).toBe('dragging');
  });

  it('pointercancel → cancelled (pressed maupun dragging)', () => {
    expect(gCancel(gStart(0, 0, 0)).phase).toBe('cancelled');
    expect(gCancel(gTick(gStart(0, 0, 0), HOLD)).phase).toBe('cancelled');
    expect(gCancel(gUp(gStart(0, 0, 0))).phase).toBe('tap');
  });

  it('mouse: seret langsung ke arah mana pun, tanpa tunda tahan', () => {
    const c = { mouse: true };
    expect(gTick(gStart(0, 0, 0), 1000, c).phase).toBe('pressed');
    expect(gMove(gStart(0, 0, 0), 0, 10, 20, c).phase).toBe('dragging');
  });
});
