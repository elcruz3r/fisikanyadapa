/**
 * Loop simulasi dengan langkah waktu tetap (default 1/240 s) dan sub-stepping:
 * fisika selalu maju dengan dt yang sama berapa pun frame rate layar, sehingga
 * hasilnya bisa dibandingkan dengan rumus analitik.
 */
import { onCleanup } from '../dom';

export interface SimOpts<S> {
  init: () => S;
  /** Majukan state satu langkah dt. Kembalikan `true` untuk berhenti (mis. benda sampai dasar). */
  step: (s: S, dt: number, t: number) => boolean | void;
  render: (s: S, t: number) => void;
  dt?: number;
  /** Berhenti otomatis setelah waktu simulasi ini (s). */
  maxTime?: number;
}

export interface Sim<S> {
  readonly state: S;
  readonly t: number;
  readonly running: boolean;
  readonly speed: number;
  readonly finished: boolean;
  play(): void;
  pause(): void;
  toggle(): void;
  reset(): void;
  /** Maju 1/60 s lalu berhenti (tombol "Langkah"). */
  stepOnce(): void;
  setSpeed(k: number): void;
  onChange(cb: () => void): void;
  destroy(): void;
}

export function createSim<S>(o: SimOpts<S>): Sim<S> {
  const dt = o.dt ?? 1 / 240;
  let state = o.init();
  let t = 0;
  let running = false;
  let finished = false;
  let speed = 1;
  let acc = 0;
  let last = 0;
  let raf = 0;
  const subs: (() => void)[] = [];
  const emit = () => subs.forEach((f) => f());

  const advance = (simTime: number) => {
    acc += simTime;
    while (acc >= dt - 1e-12) {
      acc -= dt;
      const stop = o.step(state, dt, t);
      t += dt;
      if (stop || (o.maxTime !== undefined && t >= o.maxTime - 1e-9)) {
        finished = true;
        running = false;
        acc = 0;
        break;
      }
    }
  };

  const frame = (now: number) => {
    if (!running) return;
    const real = Math.min((now - last) / 1000, 0.1); // cegah lonjakan saat tab tidak aktif
    last = now;
    advance(real * speed);
    o.render(state, t);
    if (running) raf = requestAnimationFrame(frame);
    else emit();
  };

  const sim: Sim<S> = {
    get state() {
      return state;
    },
    get t() {
      return t;
    },
    get running() {
      return running;
    },
    get speed() {
      return speed;
    },
    get finished() {
      return finished;
    },
    play() {
      if (running) return;
      if (finished) sim.reset();
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
      emit();
    },
    pause() {
      running = false;
      cancelAnimationFrame(raf);
      emit();
    },
    toggle() {
      if (running) sim.pause();
      else sim.play();
    },
    reset() {
      cancelAnimationFrame(raf);
      running = false;
      finished = false;
      state = o.init();
      t = 0;
      acc = 0;
      o.render(state, t);
      emit();
    },
    stepOnce() {
      if (running) sim.pause();
      if (finished) return;
      advance(1 / 60);
      o.render(state, t);
      emit();
    },
    setSpeed(k) {
      speed = k;
      emit();
    },
    onChange(cb) {
      subs.push(cb);
    },
    destroy() {
      cancelAnimationFrame(raf);
      running = false;
    },
  };
  o.render(state, t);
  if (typeof window !== 'undefined') onCleanup(() => sim.destroy());
  return sim;
}

/** Jalankan simulasi tanpa layar (untuk test): maju sampai berhenti atau `until`. */
export function runHeadless<S>(o: SimOpts<S>, until: number): { state: S; t: number } {
  const dt = o.dt ?? 1 / 240;
  const s = o.init();
  let t = 0;
  while (t < until - 1e-12) {
    const stop = o.step(s, dt, t);
    t += dt;
    if (stop) break;
  }
  return { state: s, t };
}
