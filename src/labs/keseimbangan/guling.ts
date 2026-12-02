/**
 * Lab tergelincir vs terguling.
 * Mode "Bidang miring": kotak homogen (lebar b, tinggi h, μ) di bidang miring
 * yang sudutnya dinaikkan. θ_gelincir = arctan μ, θ_guling = arctan(b/h); yang
 * lebih kecil terjadi lebih dulu. Garis kerja gaya normal bergeser ke tepi bawah
 * sejauh e = (h/2) tan θ dari tengah alas.
 * Mode "Didorong mendatar": dorongan F setinggi y; terguling dulu bila y > b/(2μ).
 */
import { $ } from '../../core/dom';
import { icon } from '../../core/icons';
import { geom, type SceneItem, type V2 } from '../../core/scene';
import { mountScene } from '../../core/scene/mount';
import { createSim } from '../../core/sim/loop';
import { tex } from '../../core/tex';
import { bindSeg, bindSliders, ctrlCard, readRow, seg, slider } from '../../core/ui';
import { fmt, fmtTex } from '../../core/units';
import { formula, labLayout, put } from '../common';

const r = String.raw;
const g = 10;
const DEG = Math.PI / 180;
const { add, mul, rotate } = geom;

/** Panjang permukaan bidang miring (m). */
const LS = 2.4;
const TH_MAX = 75;
/** Laju kenaikan sudut (°/s) saat "naikkan sudut perlahan". */
const TH_RATE = 4;
/** Panjang lantai mode dorong (m). */
const FLOOR = 2.8;
const X0 = 0.4;

type Mode = 'miring' | 'dorong';
type Phase = 'diam' | 'geser' | 'guling';

interface St {
  /** Sudut bidang (°) atau gaya dorong (N). */
  q: number;
  /** Mode miring: jarak tepi bawah kotak dari kaki bidang; mode dorong: posisi tepi kiri. */
  s: number;
  v: number;
  /** Sudut guling (rad, ke arah guling). */
  psi: number;
  om: number;
  phase: Phase;
  /** Nilai q saat peristiwa mulai. */
  ev: number | null;
  done: boolean;
}

export function mount(host: HTMLElement): () => void {
  /* labLayout & bindSliders memasang listener di host bersama; setelah lab diganti
     listener lama tetap ada, jadi semua handler di host dijaga dengan `alive`. */
  let alive = true;
  const on =
    <A extends unknown[]>(f: (...a: A) => void) =>
    (...a: A) => {
      if (alive) f(...a);
    };
  let mode: Mode = 'miring';
  let raising = false;
  let rateF = 10;

  labLayout(host, {
    stage: `<div id="gl-scene"></div><div class="simbar"><button class="btn fill sm" type="button" id="gl-raise"></button><button class="btn tonal sm" type="button" id="gl-again">${icon('replay')}Ulang</button></div><div class="lab-status" id="gl-status" aria-live="polite"></div>`,
    panel:
      ctrlCard(
        'category',
        'Mode',
        seg(
          'gl-mode',
          'Mode lab',
          [
            { value: 'miring', label: 'Bidang miring' },
            { value: 'dorong', label: 'Didorong mendatar' },
          ],
          mode,
        ),
      ) +
      ctrlCard(
        'tune',
        'Kotak homogen',
        slider({
          id: 'gl-b',
          label: `Lebar alas ${tex('b')}`,
          aria: 'Lebar alas kotak',
          min: 10,
          max: 100,
          step: 5,
          value: 40,
          unit: 'cm',
        }) +
          slider({
            id: 'gl-h',
            label: `Tinggi ${tex('h')}`,
            aria: 'Tinggi kotak',
            min: 10,
            max: 150,
            step: 5,
            value: 80,
            unit: 'cm',
          }) +
          slider({
            id: 'gl-mu',
            label: `Koefisien gesek statis ${tex('\\mu')}`,
            aria: 'Koefisien gesek statis',
            min: 0.1,
            max: 1.2,
            step: 0.05,
            value: 0.6,
            unit: '',
          }) +
          `<div id="gl-miring">${slider({ id: 'gl-th', label: `Sudut bidang ${tex('\\theta')}`, aria: 'Sudut bidang miring', min: 0, max: TH_MAX, step: 0.5, value: 15, unit: '°' })}</div>` +
          `<div id="gl-dorong" hidden>${slider({ id: 'gl-m', label: `Massa ${tex('m')}`, aria: 'Massa kotak', min: 5, max: 100, step: 5, value: 20, unit: 'kg' })}${slider({ id: 'gl-y', label: `Tinggi titik dorong ${tex('y')}`, aria: 'Tinggi titik dorong dari lantai', min: 0, max: 80, step: 5, value: 60, unit: 'cm' })}${slider({ id: 'gl-F', label: `Gaya dorong ${tex('F')}`, aria: 'Gaya dorong mendatar', min: 0, max: 1500, step: 5, value: 30, unit: 'N' })}</div>`,
      ) +
      `<div class="ctrl"><h4>${icon('calculate')}Perhitungan</h4><div id="gl-read" class="readout"></div></div>`,
    observe: [
      r`Buat kotak tinggi dan ramping ($h$ besar, $b$ kecil). Mana yang terjadi lebih dulu saat sudut dinaikkan?`,
      r`Perhatikan titik tangkap gaya normal saat $\theta$ naik. Di mana letaknya tepat sebelum kotak terguling?`,
      r`Pada mode dorong, cari tinggi dorong $y$ yang membuat kotak tepat tergelincir dan terguling bersamaan. Bandingkan dengan $\tfrac{b}{2\mu}$.`,
    ],
    presets: [
      {
        label: 'Contoh 01: lemari didorong',
        ex: 'keseimbangan-guling-01',
        apply: on(() => preset('dorong', { b: 80, h: 150, mu: 0.4, m: 40, y: 100, F: 0 })),
      },
      {
        label: 'Contoh 02: kotak 30×40, μ 0,6',
        ex: 'keseimbangan-guling-02',
        apply: on(() => preset('miring', { b: 30, h: 40, mu: 0.6, th: 0 })),
      },
      {
        label: 'Contoh 02c: papan karet μ 0,9',
        ex: 'keseimbangan-guling-02',
        apply: on(() => preset('miring', { b: 30, h: 40, mu: 0.9, th: 0 })),
      },
      {
        label: 'Contoh 07: kotak A (20×40, μ 0,8)',
        ex: 'keseimbangan-guling-07',
        apply: on(() => preset('miring', { b: 20, h: 40, mu: 0.8, th: 0 })),
      },
      {
        label: 'Contoh 07: kotak B (30×30, μ 0,6)',
        ex: 'keseimbangan-guling-07',
        apply: on(() => preset('miring', { b: 30, h: 30, mu: 0.6, th: 0 })),
      },
      {
        label: 'Contoh 07: kotak C (20×50, μ 0,7)',
        ex: 'keseimbangan-guling-07',
        apply: on(() => preset('miring', { b: 20, h: 50, mu: 0.7, th: 0 })),
      },
      {
        label: 'Contoh 07: kotak D (40×50, μ 0,9)',
        ex: 'keseimbangan-guling-07',
        apply: on(() => preset('miring', { b: 40, h: 50, mu: 0.9, th: 0 })),
      },
    ],
    reset: on(() => preset('miring', { b: 40, h: 80, mu: 0.6, th: 15 })),
  });

  const sc = mountScene($('#gl-scene', host)!, { items: [] }, { fbdToggle: true, zoom: false });
  const read = bindSliders(
    host,
    on((_v: Record<string, number>, id?: string) => {
      if (id === 'gl-h') clampY();
      raising = false;
      restart();
    }),
  );

  bindSeg(host, 'gl-mode', (v) => {
    mode = v as Mode;
    $('#gl-miring', host)!.hidden = mode !== 'miring';
    $('#gl-dorong', host)!.hidden = mode !== 'dorong';
    raising = false;
    restart();
  });

  /** Besaran turunan dari slider (SI). */
  const P = () => {
    const v = read();
    const b = v['gl-b'] / 100;
    const h = v['gl-h'] / 100;
    const mu = v['gl-mu'];
    const m = v['gl-m'];
    const y = Math.min(v['gl-y'], v['gl-h']) / 100;
    const thS = Math.atan(mu) / DEG;
    const thT = Math.atan(b / h) / DEG;
    const FS = mu * m * g;
    const FT = y > 1e-9 ? (m * g * b) / (2 * y) : Infinity;
    const first: 'geser' | 'guling' =
      mode === 'miring' ? (thT <= thS + 1e-9 ? 'guling' : 'geser') : FT <= FS + 1e-9 ? 'guling' : 'geser';
    const crit = mode === 'miring' ? Math.min(thS, thT) : Math.min(FS, FT);
    return { b, h, mu, m, y, thS, thT, FS, FT, first, crit, v };
  };

  function clampY() {
    const inp = $<HTMLInputElement>('#gl-y', host)!;
    inp.max = String(read()['gl-h']);
    read();
  }

  /** Tampilkan nilai slider tanpa memicu reset. */
  function showSlider(id: string, val: number) {
    const inp = $<HTMLInputElement>('#' + id, host);
    if (!inp) return;
    inp.value = String(val);
    read();
  }

  const sim = createSim<St>({
    init: () => {
      const p = P();
      const q = mode === 'miring' ? p.v['gl-th'] : p.v['gl-F'];
      const st: St = {
        q,
        s: mode === 'miring' ? LS - p.b - 0.25 : X0,
        v: 0,
        psi: 0,
        om: 0,
        phase: 'diam',
        ev: null,
        done: false,
      };
      if (q >= p.crit - 1e-9) start(st, p.first);
      return st;
    },
    step: (st, dt) => {
      const p = P();
      if (raising) {
        if (mode === 'miring') st.q = Math.min(TH_MAX, st.q + TH_RATE * dt);
        else st.q = Math.min(1500, st.q + rateF * dt);
      }
      if (st.phase === 'diam') {
        if (st.q >= p.crit - 1e-9) start(st, p.first);
        else if (!raising || st.q >= (mode === 'miring' ? TH_MAX : 1500)) {
          raising = false;
          return true;
        }
        return false;
      }
      if (mode === 'miring') {
        const th = st.q * DEG;
        if (st.phase === 'geser') {
          const a = Math.max(0, g * (Math.sin(th) - p.mu * Math.cos(th)));
          if (!raising && a < 1e-9 && st.v < 1e-9) return true; // tepat di ambang
          st.v += a * dt;
          st.s -= st.v * dt;
          if (st.s <= 0) return finish(st, () => (st.s = 0));
        } else {
          // guling di tepi bawah: I = m(b² + h²)/3, τ = −m g r_x
          const along: V2 = [Math.cos(th), Math.sin(th)];
          const nrm: V2 = [-Math.sin(th), Math.cos(th)];
          const r0 = add(mul(along, p.b / 2), mul(nrm, p.h / 2));
          const rr = rotate(r0, st.psi / DEG);
          st.om += ((-3 * g * rr[0]) / (p.b ** 2 + p.h ** 2)) * dt;
          st.psi = Math.max(0, st.psi + st.om * dt);
          if (st.psi >= Math.PI / 2) return finish(st, () => (st.psi = Math.PI / 2));
        }
      } else {
        const F = st.q;
        if (st.phase === 'geser') {
          const a = Math.max(0, (F - p.mu * p.m * g) / p.m);
          if (!raising && a < 1e-9 && st.v < 1e-9) return true; // tepat di ambang
          st.v += a * dt;
          st.s += st.v * dt;
          if (st.s >= FLOOR - p.b - 0.2) return finish(st, () => (st.s = FLOOR - p.b - 0.2));
        } else {
          // guling di tepi depan (kanan bawah), ψ searah jarum jam
          const rg = rotate([-p.b / 2, p.h / 2], -st.psi / DEG);
          const rf = rotate([-p.b, p.y], -st.psi / DEG);
          const tauCW = F * rf[1] + p.m * g * rg[0];
          st.om += (tauCW / ((p.m * (p.b ** 2 + p.h ** 2)) / 3)) * dt;
          st.psi = Math.max(0, st.psi + st.om * dt);
          if (st.psi >= Math.PI / 2) return finish(st, () => (st.psi = Math.PI / 2));
        }
      }
      return false;
    },
    render: (st) => paint(st),
  });

  /** Mulai peristiwa; dorongan kecil agar guling tepat di sudut kritis tidak macet. */
  function start(st: St, ph: Phase) {
    st.phase = ph;
    st.ev = st.q;
    if (ph === 'guling') st.om = 1e-3;
  }

  function finish(st: St, fix: () => void): boolean {
    fix();
    st.done = true;
    raising = false;
    return true;
  }

  sim.onChange(() => paintButton());

  function restart() {
    sim.reset();
    if (sim.state.phase !== 'diam') sim.play();
    paintButton();
  }

  $('#gl-raise', host)!.addEventListener('click', () => {
    if (sim.running && raising) {
      raising = false;
      sim.pause();
      return;
    }
    const p = P();
    if (sim.state.phase !== 'diam' || sim.state.q >= p.crit) {
      showSlider(mode === 'miring' ? 'gl-th' : 'gl-F', 0);
      sim.reset();
    }
    rateF = Math.max(5, Math.min(p.FS, p.FT) / 4);
    raising = true;
    sim.play();
    paintButton();
  });
  $('#gl-again', host)!.addEventListener('click', () => {
    raising = false;
    showSlider(mode === 'miring' ? 'gl-th' : 'gl-F', 0);
    restart();
  });

  function paintButton() {
    const b = $('#gl-raise', host)!;
    const on = sim.running && raising;
    b.innerHTML = on
      ? `${icon('pause')}Jeda`
      : `${icon('trending_up')}${mode === 'miring' ? 'Naikkan sudut perlahan' : 'Dorong makin kuat'}`;
    b.setAttribute('aria-pressed', String(on));
  }

  function preset(m: Mode, o: { b: number; h: number; mu: number; th?: number; m?: number; y?: number; F?: number }) {
    raising = false;
    const mb = $<HTMLButtonElement>(`#gl-mode button[data-v="${m}"]`, host);
    if (m !== mode) mb?.click();
    showSlider('gl-b', o.b);
    showSlider('gl-h', o.h);
    clampY();
    showSlider('gl-mu', o.mu);
    if (o.th !== undefined) showSlider('gl-th', o.th);
    if (o.m !== undefined) showSlider('gl-m', o.m);
    if (o.y !== undefined) showSlider('gl-y', o.y);
    if (o.F !== undefined) showSlider('gl-F', o.F);
    restart();
  }

  /* ---------- gambar ---------- */

  function paint(st: St) {
    const p = P();
    if (raising) showSlider(mode === 'miring' ? 'gl-th' : 'gl-F', Math.round(st.q * 2) / 2);
    if (mode === 'miring') paintIncline(st, p);
    else paintPush(st, p);
    paintRead(st, p);
  }

  function paintIncline(st: St, p: ReturnType<typeof P>) {
    const th = st.q * DEG;
    const along: V2 = [Math.cos(th), Math.sin(th)];
    const nrm: V2 = [-Math.sin(th), Math.cos(th)];
    const Q = mul(along, st.s); // tepi bawah (pojok kiri bawah kotak)
    const W = (ca: number, cn: number): V2 => add(Q, rotate(add(mul(along, ca), mul(nrm, cn)), st.psi / DEG));
    const box = [W(0, 0), W(p.b, 0), W(p.b, p.h), W(0, p.h)];
    const G = W(p.b / 2, p.h / 2);
    const base = LS * Math.cos(th);
    const items: SceneItem[] = [
      { t: 'floor', y: 0, x0: -0.5, x1: base + 0.25 },
      {
        t: 'incline',
        a: [0, 0],
        base: Math.max(base, 1e-3),
        angle: Math.max(st.q, 0.01),
        rough: p.mu > 0,
        showAngle: st.q > 2,
      },
      { t: 'shape', pts: box },
    ];
    // garis kerja berat (tegak) sampai permukaan
    const ys = G[0] * Math.tan(th);
    items.push({ t: 'line', a: G, b: [G[0], Math.min(ys, G[1]) - 0.12], dash: true, color: 'var(--fW)', width: 1.6 });
    items.push({ t: 'point', p: Q, color: 'var(--onv)' });
    const L = 0.55;
    if (st.phase !== 'guling') {
      const slip = st.phase === 'geser';
      const e = slip ? (p.mu * p.h) / 2 : (p.h / 2) * Math.tan(th);
      const at = add(Q, mul(along, p.b / 2 - Math.min(e, p.b / 2)));
      items.push(
        { t: 'force', at: G, vec: [0, -L], kind: 'w', label: r`\va{w}` },
        { t: 'force', at, vec: mul(nrm, L * Math.cos(th)), kind: 'N', label: r`\va{N}` },
      );
      const fmag = slip ? p.mu * L * Math.cos(th) : L * Math.sin(th);
      if (fmag > 0.02) items.push({ t: 'force', at, vec: mul(along, fmag), kind: 'f', label: r`\va{f}` });
    } else {
      items.push({ t: 'force', at: G, vec: [0, -L], kind: 'w', label: r`\va{w}` }, { t: 'pivot', p: Q, kind: 'poros' });
    }
    const pts = [...box, [0, 0] as V2, [base, LS * Math.sin(th)] as V2, [-0.5, 0] as V2];
    const ys2 = pts.map((q) => q[1]);
    sc.update({
      r: [-0.5, LS + 0.3, -0.3, Math.max(1.2, Math.max(...ys2) + 0.35)],
      aria: `Kotak lebar ${fmt(p.b * 100)} cm dan tinggi ${fmt(p.h * 100)} cm di bidang miring ${fmt(st.q, { dec: 1 })} derajat; ${phaseText(st)}`,
      items,
    });
  }

  function paintPush(st: St, p: ReturnType<typeof P>) {
    const F = st.q;
    const Q: V2 = [st.s + p.b, 0]; // tepi depan (kanan bawah)
    const W = (x: number, y: number): V2 => add(Q, rotate([x, y], -st.psi / DEG));
    const box = [W(-p.b, 0), W(0, 0), W(0, p.h), W(-p.b, p.h)];
    const G = W(-p.b / 2, p.h / 2);
    const pf = W(-p.b, p.y);
    const k = 0.7 / (p.m * g); // m per N
    const Fl = Math.min(1.3, F * k);
    const items: SceneItem[] = [
      { t: 'floor', y: 0, x0: -0.9, x1: FLOOR + 0.4, rough: p.mu > 0 },
      { t: 'shape', pts: box },
    ];
    items.push({ t: 'dim', a: [st.s - 0.02, 0], b: [st.s - 0.02, p.y], label: 'y', off: 18 });
    if (F > 0.01) items.push({ t: 'force', at: add(pf, [-Fl, 0]), vec: [Fl, 0], kind: 'F', label: r`\va{F}` });
    items.push({ t: 'force', at: G, vec: [0, -0.7], kind: 'w', label: r`\va{w}` });
    if (st.phase !== 'guling') {
      const fr = st.phase === 'geser' ? p.mu * p.m * g : F;
      const e = (F * (p.y - p.h / 2) + (fr * p.h) / 2) / (p.m * g);
      const at: V2 = [st.s + p.b / 2 + Math.min(e, p.b / 2), 0];
      items.push({ t: 'force', at, vec: [0, 0.7], kind: 'N', label: r`\va{N}` });
      if (fr * k > 0.02) items.push({ t: 'force', at, vec: [-Math.min(1.3, fr * k), 0], kind: 'f', label: r`\va{f}` });
    } else items.push({ t: 'pivot', p: Q, kind: 'poros' });
    items.push({ t: 'point', p: [st.s + p.b, 0], color: 'var(--onv)' });
    sc.update({
      r: [-0.9, FLOOR + 0.4, -0.3, Math.max(1.2, p.h + 0.4)],
      aria: `Kotak lebar ${fmt(p.b * 100)} cm dan tinggi ${fmt(p.h * 100)} cm didorong ${fmt(F)} newton pada ketinggian ${fmt(p.y * 100)} cm; ${phaseText(st)}`,
      items,
    });
  }

  function phaseText(st: St): string {
    if (st.phase === 'diam') return 'kotak diam';
    return st.phase === 'geser' ? 'kotak tergelincir' : 'kotak terguling';
  }

  function paintRead(st: St, p: ReturnType<typeof P>) {
    const d1 = (x: number) => fmtTex(x, { dec: 1 });
    const n = (x: number) => fmtTex(x, { dec: 2, trim: true });
    let html: string;
    let msg: string;
    let cls: string;
    if (mode === 'miring') {
      const th = st.q * DEG;
      const e = st.phase === 'geser' ? (p.mu * p.h) / 2 : (p.h / 2) * Math.tan(th);
      html =
        formula(r`\theta_\text{gelincir} = \arctan\mu = \arctan(${n(p.mu)}) = ${d1(p.thS)}^\circ`) +
        formula(
          r`\theta_\text{guling} = \arctan\dfrac{b}{h} = \arctan\dfrac{${n(p.b)}}{${n(p.h)}} = ${d1(p.thT)}^\circ`,
        ) +
        (st.phase === 'guling'
          ? readRow('Gaya normal', 'di tepi bawah (poros guling)')
          : formula(
              st.phase === 'geser'
                ? r`e = \tfrac{\mu h}{2} = \tfrac{(${n(p.mu)})(${n(p.h)})}{2} = ${n(e * 100)}\un{cm} < \tfrac{b}{2} = ${n((p.b / 2) * 100)}\un{cm}`
                : r`e = \tfrac{h}{2}\tan\theta = (${n(p.h / 2)})\tan ${d1(st.q)}^\circ = ${n(e * 100)}\un{cm}\ \text{dari }${n((p.b / 2) * 100)}\un{cm}`,
            )) +
        readRow('Sudut sekarang θ', fmt(st.q, { dec: 1 }) + '°') +
        readRow(
          'Yang lebih dulu',
          Math.abs(p.thS - p.thT) < 1e-6
            ? 'bersamaan (θ_guling = θ_gelincir)'
            : p.first === 'guling'
              ? 'terguling (θ_guling lebih kecil)'
              : 'tergelincir (θ_gelincir lebih kecil)',
        );
      const thFirst = p.first === 'guling' ? p.thT : p.thS;
      if (st.phase === 'diam') {
        msg = `${icon('check_circle')}Diam: θ = ${fmt(st.q, { dec: 1 })}° < ${fmt(thFirst, { dec: 1 })}°. Normal bergeser ${fmt(e * 100, { dec: 1 })} cm ke tepi bawah.`;
        cls = 'ok';
      } else {
        msg =
          (p.first === 'guling'
            ? `${icon('rotate_right')}Terguling di tepi bawah pada θ = ${fmt(p.thT, { dec: 1 })}° (sebelum tergelincir di ${fmt(p.thS, { dec: 1 })}°).`
            : `${icon('warning')}Tergelincir pada θ = ${fmt(p.thS, { dec: 1 })}° (sebelum terguling di ${fmt(p.thT, { dec: 1 })}°).`) +
          (Math.abs(p.thS - p.thT) < 0.05 ? ' Kedua sudut kritis hampir sama.' : '');
        cls = 'bad';
      }
    } else {
      const F = st.q;
      const fr = st.phase === 'geser' ? p.mu * p.m * g : F;
      const e = (F * (p.y - p.h / 2) + (fr * p.h) / 2) / (p.m * g);
      const ymax = p.b / (2 * p.mu);
      html =
        formula(r`F_\text{geser} = \mu m g = (${n(p.mu)})(${n(p.m)})(10) = ${n(p.FS)}\un{N}`) +
        formula(
          p.y > 1e-9
            ? r`F_\text{guling} = \dfrac{m g\,b}{2y} = \dfrac{(${n(p.m)})(10)(${n(p.b)})}{2(${n(p.y)})} = ${n(p.FT)}\un{N}`
            : r`F_\text{guling} = \dfrac{m g\,b}{2y} \to \infty \quad (y = 0)`,
        ) +
        formula(r`y_\text{maks} = \dfrac{b}{2\mu} = \dfrac{${n(p.b)}}{2(${n(p.mu)})} = ${n(ymax * 100)}\un{cm}`) +
        (st.phase === 'guling'
          ? readRow('Gaya normal', 'di tepi depan (poros guling)')
          : readRow('Geser normal ke depan e', `${fmt(e * 100, { dec: 1 })} cm (tepi: ${fmt((p.b / 2) * 100)} cm)`)) +
        readRow('Gaya dorong sekarang F', fmt(F, { dec: 1 }) + ' N') +
        readRow(
          'Yang lebih dulu',
          Math.abs(p.FS - p.FT) < 1e-6
            ? `bersamaan (y = y_maks)`
            : p.first === 'guling'
              ? `terguling (y > ${fmt(ymax * 100, { dec: 1 })} cm)`
              : `tergelincir (y < ${fmt(ymax * 100, { dec: 1 })} cm)`,
        );
      if (st.phase === 'diam') {
        msg = `${icon('check_circle')}Diam: F = ${fmt(F, { dec: 1 })} N < ${fmt(p.crit, { dec: 1 })} N.`;
        cls = 'ok';
      } else {
        msg =
          p.first === 'guling'
            ? `${icon('rotate_right')}Terguling di tepi depan saat F = ${fmt(p.FT, { dec: 1 })} N (belum cukup untuk menggeser: ${fmt(p.FS, { dec: 1 })} N).`
            : `${icon('warning')}Tergelincir saat F = ${fmt(p.FS, { dec: 1 })} N (belum cukup untuk menggulingkan: ${Number.isFinite(p.FT) ? fmt(p.FT, { dec: 1 }) + ' N' : 'tak hingga'}).`;
        if (Math.abs(p.FS - p.FT) < 1e-6)
          msg = `${icon('rotate_right')}Tepat di batas: pada F = ${fmt(p.FS, { dec: 1 })} N lemari mulai bergeser sekaligus mulai terguling (y = y_maks). Turunkan y sedikit agar aman.`;
        cls = 'bad';
      }
    }
    put(host, '#gl-read', html);
    const s = $('#gl-status', host)!;
    s.className = 'lab-status ' + cls;
    s.innerHTML = msg;
  }

  sim.reset();
  paintButton();
  return () => {
    alive = false;
    sim.destroy();
  };
}
