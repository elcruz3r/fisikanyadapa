/**
 * Modul progres: migrasi kunci lama, JSON rusak, storage mati, batas ukuran,
 * ekspor → impor identik, merge, debounce, versi lebih baru, dan pemberitahuan.
 * Memakai storage palsu di memori (tanpa jsdom).
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createProgress, KEY, KEY_CORRUPT, LEGACY, parseExport, type StorageLike } from '../src/progress/core';
import { emptyProgress, LIMITS, merge, normalize, type ProgressData } from '../src/progress/schema';
import { lastDays, streakOf } from '../src/progress/stats';

class MemStorage implements StorageLike {
  m = new Map<string, string>();
  writes = 0;
  getItem(k: string) {
    return this.m.has(k) ? this.m.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.writes++;
    this.m.set(k, String(v));
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
}

class BrokenStorage implements StorageLike {
  getItem(): string | null {
    throw new Error('SecurityError');
  }
  setItem(): void {
    throw new Error('SecurityError');
  }
  removeItem(): void {
    throw new Error('SecurityError');
  }
}

/** Storage yang bisa dibaca dan lolos uji awal, tetapi penuh untuk data besar. */
class QuotaStorage extends MemStorage {
  setItem(k: string, v: string) {
    if (v.length > 50) throw new Error('QuotaExceededError');
    super.setItem(k, v);
  }
}

afterEach(() => {
  vi.useRealTimers();
});

describe('progres: muat dan migrasi', () => {
  it('migrasi dari lf_studied dan lf_best tanpa kehilangan data', () => {
    const s = new MemStorage();
    s.setItem(LEGACY.studied, JSON.stringify(['rotasi-torsi-01', 'rotasi-torsi-02']));
    s.setItem(LEGACY.best, JSON.stringify({ rotasi: 80, campuran: 60 }));
    const p = createProgress(s);
    expect(p.data.studied).toEqual(['rotasi-torsi-01', 'rotasi-torsi-02']);
    expect(p.data.best).toEqual({ rotasi: 80, campuran: 60 });
    // langsung ditulis ke kunci baru; kunci lama dibersihkan
    expect(JSON.parse(s.getItem(KEY)!).studied).toHaveLength(2);
    expect(s.getItem(LEGACY.studied)).toBeNull();
    expect(s.getItem(LEGACY.best)).toBeNull();
    // muat ulang dari kunci baru memberi data yang sama
    expect(createProgress(s).data.best.rotasi).toBe(80);
  });

  it('kunci lama yang muncul lagi (tab versi lama) digabung ke data baru', () => {
    const s = new MemStorage();
    const a = createProgress(s);
    a.toggleStudied('baru');
    a.flush();
    s.setItem(LEGACY.studied, JSON.stringify(['lama']));
    s.setItem(LEGACY.best, JSON.stringify({ rotasi: 50 }));
    const b = createProgress(s);
    expect([...b.data.studied].sort()).toEqual(['baru', 'lama']);
    expect(b.data.best.rotasi).toBe(50);
    expect(s.getItem(LEGACY.studied)).toBeNull();
  });

  it('flush tanpa perubahan tidak menulis', () => {
    const s = new MemStorage();
    const p = createProgress(s);
    const w = s.writes;
    p.flush();
    expect(s.writes).toBe(w);
  });

  it('kunci lama yang rusak tidak membuat crash', () => {
    const s = new MemStorage();
    s.setItem(LEGACY.studied, '[oops');
    s.setItem(LEGACY.best, JSON.stringify({ rotasi: 'x', keseimbangan: 70 }));
    const p = createProgress(s);
    expect(p.data.studied).toEqual([]);
    expect(p.data.best).toEqual({ keseimbangan: 70 });
  });

  it('JSON rusak dicadangkan lalu mulai dari kosong', () => {
    const s = new MemStorage();
    s.setItem(KEY, '{"v":1,"studied":[');
    const p = createProgress(s);
    expect(p.data).toEqual(emptyProgress());
    expect(s.getItem(KEY_CORRUPT)).toBe('{"v":1,"studied":[');
    expect(normalize(JSON.parse(s.getItem(KEY)!))).toEqual(emptyProgress());
  });

  it('bentuk data asing dianggap rusak, medan rusak dibersihkan', () => {
    const s = new MemStorage();
    s.setItem(KEY, JSON.stringify({ hello: 'world' }));
    expect(createProgress(s).data).toEqual(emptyProgress());
    const d = normalize({
      v: 1,
      studied: ['a', 3, 'a'],
      gen: { g: { n: 2, ok: 9 } },
      days: ['2026-01-02', 'kemarin'],
    })!;
    expect(d.studied).toEqual(['a']);
    expect(d.gen.g).toEqual({ n: 2, ok: 2, streak: 0, t: 0 });
    expect(d.days).toEqual(['2026-01-02']);
  });

  it('storage tidak tersedia: tetap jalan di memori', () => {
    const p = createProgress(new BrokenStorage());
    expect(p.persistent).toBe(false);
    expect(p.toggleStudied('x')).toBe(true);
    p.recordGen('rot-torsi-tegak', true);
    p.flush();
    expect(p.isStudied('x')).toBe(true);
    expect(p.data.gen['rot-torsi-tegak'].n).toBe(1);
    expect(createProgress(null).persistent).toBe(false);
  });

  it('kuota penuh: onFail dipanggil sekali, aplikasi tetap jalan', () => {
    const onFail = vi.fn();
    const p = createProgress(new QuotaStorage(), { onFail });
    expect(p.persistent).toBe(true);
    for (let i = 0; i < 5; i++) {
      p.recordAttempt('soal-' + i, true);
      p.flush();
    }
    expect(onFail).toHaveBeenCalledTimes(1);
    expect(p.persistent).toBe(false);
    expect(Object.keys(p.data.attempts)).toHaveLength(5);
  });
});

describe('progres: perekaman, debounce, pemberitahuan', () => {
  it('menulis dengan debounce ±300 ms', () => {
    vi.useFakeTimers();
    const s = new MemStorage();
    const p = createProgress(s);
    const before = s.writes;
    p.toggleStudied('a');
    p.toggleStudied('b');
    p.recordAttempt('a', false);
    expect(s.writes).toBe(before);
    vi.advanceTimersByTime(299);
    expect(s.writes).toBe(before);
    vi.advanceTimersByTime(2);
    expect(s.writes).toBe(before + 1);
    expect(JSON.parse(s.getItem(KEY)!).studied).toEqual(['a', 'b']);
  });

  it('statistik generator, runtun, kuis, skor terbaik, hari aktif', () => {
    let t = new Date(2026, 11, 2, 9).getTime();
    const p = createProgress(new MemStorage(), { now: () => t });
    p.recordGen('g', true);
    p.recordGen('g', true);
    p.recordGen('g', false);
    p.recordGen('g', true);
    expect(p.data.gen.g).toMatchObject({ n: 4, ok: 3, streak: 1 });
    expect(p.addQuiz({ key: 'rotasi', pct: 70, n: 10, subs: { 'rotasi/torsi': [7, 10] } })).toBe(true);
    expect(p.addQuiz({ key: 'rotasi', pct: 60, n: 10, subs: {} })).toBe(false);
    expect(p.bestScore('rotasi')).toBe(70);
    t += 86_400_000;
    p.recordAttempt('rotasi-torsi-01', true);
    expect(p.data.days).toEqual(['2026-12-02', '2026-12-03']);
    expect(p.data.attempts['rotasi-torsi-01']).toMatchObject({ n: 1, ok: 1, last: true });
  });

  it('on("change") memberi tahu pelanggan dan bisa dilepas', () => {
    const p = createProgress(new MemStorage());
    const f = vi.fn();
    const off = p.on('change', f);
    p.toggleFlag('rot-torsi-tegak/123');
    expect(f).toHaveBeenCalledTimes(1);
    expect(p.isFlagged('rot-torsi-tegak/123')).toBe(true);
    off();
    p.toggleFlag('rot-torsi-tegak/123');
    expect(f).toHaveBeenCalledTimes(1);
    expect(p.isFlagged('rot-torsi-tegak/123')).toBe(false);
  });

  it('reload mengambil perubahan dari tab lain', () => {
    const s = new MemStorage();
    const a = createProgress(s);
    const b = createProgress(s);
    a.toggleStudied('dari-tab-a');
    a.flush();
    const f = vi.fn();
    b.on('change', f);
    b.reload();
    expect(b.isStudied('dari-tab-a')).toBe(true);
    expect(f).toHaveBeenCalled();
  });
});

describe('progres: runtun harian', () => {
  const now = new Date(2026, 11, 2, 10);
  it('menghitung runtun berjalan, terpanjang, dan total', () => {
    const days = ['2026-11-20', '2026-11-21', '2026-11-22', '2026-11-23', '2026-11-30', '2026-12-01', '2026-12-02'];
    expect(streakOf(days, now)).toEqual({ current: 3, best: 4, total: 7, today: true });
  });
  it('runtun tetap berjalan bila terakhir aktif kemarin, putus bila dua hari lalu', () => {
    expect(streakOf(['2026-11-30', '2026-12-01'], now)).toMatchObject({ current: 2, today: false });
    expect(streakOf(['2026-11-29', '2026-11-30'], now)).toMatchObject({ current: 0, best: 2 });
    expect(streakOf([], now)).toEqual({ current: 0, best: 0, total: 0, today: false });
  });
  it('melewati pergantian bulan dan tahun', () => {
    expect(streakOf(['2025-12-31', '2026-01-01'], new Date(2026, 0, 1))).toMatchObject({ current: 2 });
    expect(lastDays(new Date(2026, 2, 1), 3)).toEqual(['2026-02-27', '2026-02-28', '2026-03-01']);
  });
});

describe('progres: batas ukuran', () => {
  it('riwayat kuis dan hari aktif dipotong; ukuran realistis < 200 KB', () => {
    let t = new Date(2025, 0, 1).getTime();
    const p = createProgress(new MemStorage(), { now: () => t });
    for (let i = 0; i < 50; i++) p.addQuiz({ key: 'rotasi', pct: i, n: 10, subs: { 'rotasi/torsi': [1, 2] } });
    expect(p.data.quizHistory).toHaveLength(LIMITS.quizHistory);
    expect(p.data.quizHistory.at(-1)!.pct).toBe(49);
    for (let i = 0; i < 500; i++) {
      t += 86_400_000;
      p.recordGen('g' + (i % 160), i % 3 > 0);
    }
    expect(p.data.days).toHaveLength(LIMITS.days);
    for (let i = 0; i < 310; i++) {
      p.recordAttempt(`elastisitas-konteks-${String(i).padStart(3, '0')}`, true);
      if (i % 2) p.toggleStudied(`elastisitas-konteks-${String(i).padStart(3, '0')}`);
      if (i % 5 === 0) p.toggleFlag(`ela-konteks-kabel/${1_000_000_000 + i}`);
    }
    expect(JSON.stringify(p.data).length).toBeLessThan(200_000);
  });
});

describe('progres: ekspor, impor, gabung, hapus', () => {
  const sample = (): ProgressData => {
    const d = emptyProgress();
    d.studied = ['a', 'b'];
    d.attempts = { a: { n: 2, ok: 1, last: true, t: 100 } };
    d.gen = { g: { n: 5, ok: 4, streak: 2, t: 200 } };
    d.flags = { a: 50 };
    d.quizHistory = [{ t: 300, key: 'rotasi', pct: 80, n: 10, subs: { 'rotasi/torsi': [8, 10] } }];
    d.best = { rotasi: 80 };
    d.days = ['2026-12-01'];
    return d;
  };

  it('ekspor → impor (ganti) menghasilkan data identik', () => {
    const a = createProgress(new MemStorage());
    a.importData(sample(), 'replace');
    const text = a.exportJson();
    const r = parseExport(text);
    expect(r.ok).toBe(true);
    const b = createProgress(new MemStorage());
    if (r.ok) b.importData(r.data, 'replace');
    expect(b.data).toEqual(a.data);
    expect(b.data).toEqual(sample());
  });

  it('gabung mengambil nilai terbaik/terbaru per entri', () => {
    const base = sample();
    const inc = emptyProgress();
    inc.studied = ['b', 'c'];
    inc.attempts = { a: { n: 1, ok: 1, last: false, t: 150 }, z: { n: 1, ok: 0, last: false, t: 1 } };
    inc.gen = { g: { n: 3, ok: 3, streak: 3, t: 100 } };
    inc.flags = { a: 70, b: 10 };
    inc.quizHistory = [
      { t: 300, key: 'rotasi', pct: 80, n: 10, subs: {} },
      { t: 400, key: 'elastisitas', pct: 90, n: 5, subs: {} },
    ];
    inc.best = { rotasi: 60, elastisitas: 90 };
    inc.days = ['2026-11-30', '2026-12-01'];
    const m = merge(base, inc);
    expect(m.studied.sort()).toEqual(['a', 'b', 'c']);
    // jumlah: maksimum; hasil terakhir: dari yang lebih baru (t 150 > 100)
    expect(m.attempts.a).toEqual({ n: 2, ok: 1, last: false, t: 150 });
    expect(m.attempts.z).toBeDefined();
    // runtun dari entri terbaru (t 200 milik base)
    expect(m.gen.g).toEqual({ n: 5, ok: 4, streak: 2, t: 200 });
    expect(m.flags).toEqual({ a: 70, b: 10 });
    expect(m.quizHistory.map((q) => q.t)).toEqual([300, 400]);
    expect(m.best).toEqual({ rotasi: 80, elastisitas: 90 });
    expect(m.days).toEqual(['2026-11-30', '2026-12-01']);
    // argumen tidak berubah
    expect(base.studied).toEqual(['a', 'b']);
  });

  it('impor menolak file asing dan versi yang lebih baru', () => {
    expect(parseExport('bukan json').ok).toBe(false);
    expect(parseExport(JSON.stringify({ foo: 1 })).ok).toBe(false);
    const r = parseExport(JSON.stringify({ app: 'lab-fisika', progress: { ...emptyProgress(), v: 9 } }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/lebih baru/);
    // data progres "telanjang" (tanpa pembungkus) juga diterima
    expect(parseExport(JSON.stringify(sample())).ok).toBe(true);
  });

  it('migrasi v1 → v2: data lama tetap utuh, ui.open bawaan kosong', () => {
    const s = new MemStorage();
    const v1 = {
      v: 1,
      studied: ['rotasi-torsi-01'],
      attempts: { 'rotasi-torsi-02': { n: 2, ok: 1, last: true, t: 5 } },
      gen: {},
      flags: { 'rotasi-torsi-03': 7 },
      quizHistory: [],
      best: { rotasi: 80 },
      ui: { tab: { rotasi: 'latihan' }, lab: {}, bank: {}, acak: {} },
      days: ['2026-11-30'],
    };
    s.setItem(KEY, JSON.stringify(v1));
    const d = createProgress(s).data;
    expect(d.v).toBe(3);
    expect(d.ui.open).toEqual({});
    expect(d.ui.sym).toBe(false);
    expect(d.studied).toEqual(['rotasi-torsi-01']);
    expect(d.attempts['rotasi-torsi-02'].ok).toBe(1);
    expect(d.ui.tab.rotasi).toBe('latihan');
    expect(d.best.rotasi).toBe(80);
    // impor file ekspor v1 juga diterima
    const r = parseExport(JSON.stringify({ app: 'lab-fisika', progress: v1 }));
    expect(r.ok && r.data.v).toBe(3);
  });

  it('ui.open v2 tersimpan dan dibersihkan', () => {
    const d = normalize({
      v: 2,
      ui: { open: { rotasi: ['torsi', 'torsi', 3, 'inersia'], keseimbangan: 'rusak' } },
    })!;
    expect(d.ui.open).toEqual({ rotasi: ['torsi', 'inersia'] });
  });

  it('migrasi v2 → v3: ui.sym bawaan tertutup, nilai tersimpan dipertahankan, data lain utuh', () => {
    const v2 = { v: 2, studied: ['rotasi-torsi-01'], ui: { open: { rotasi: ['torsi'] } } };
    const d = normalize(v2)!;
    expect(d.v).toBe(3);
    expect(d.ui.sym).toBe(false);
    expect(d.ui.open).toEqual({ rotasi: ['torsi'] });
    expect(d.studied).toEqual(['rotasi-torsi-01']);
    expect(normalize({ v: 3, ui: { sym: true } })!.ui.sym).toBe(true);
    expect(normalize({ v: 3, ui: { sym: 'ya' } })!.ui.sym).toBe(false);
  });

  it('hapus semua juga membersihkan kunci lama', () => {
    const s = new MemStorage();
    const p = createProgress(s);
    p.toggleStudied('a');
    p.flush();
    s.setItem(LEGACY.studied, JSON.stringify(['lama']));
    p.clearAll();
    expect(p.data).toEqual(emptyProgress());
    expect(s.getItem(KEY)).toBeNull();
    expect(createProgress(s).data.studied).toEqual([]);
  });
});
