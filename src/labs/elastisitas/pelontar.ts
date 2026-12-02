/**
 * Lab pelontar pegas: balok ditekan ke pegas sejauh x lalu dilepas. Balok lepas
 * dari pegas saat pegas kembali ke panjang alami.
 *  - Lantai licin: ½kx² = ½mv² → v = x√(k/m).
 *  - Lantai kasar (μ): ½kx² = μmg·d (d diukur dari titik pelepasan) bila seluruh
 *    lantai kasar; bila bagian di bawah pegas licin: s = v²/(2μg) setelah lepas.
 *  - Bidang miring (θ, μ opsional): ½kx² = mg·s(sinθ + μcosθ), h = s sinθ.
 * Simulasi: RK4 dengan 4 sub-langkah per langkah 1/240 s. Gesek kinetik selalu
 * berlawanan arah gerak; saat v = 0 balok tetap diam bila |F| ≤ μN (μs dianggap = μk).
 */
import { $ } from '../../core/dom';
import { icon } from '../../core/icons';
import type { SceneItem, V2 } from '../../core/scene';
import { mountScene } from '../../core/scene/mount';
import { simControls } from '../../core/sim/controls';
import { createSim, type Sim } from '../../core/sim/loop';
import { tex } from '../../core/tex';
import { bindSeg, bindSliders, ctrlCard, readRow, seg, setSlider, slider, toggle } from '../../core/ui';
import { fmt, fmtTex } from '../../core/units';
import { formula, labLayout, put } from '../common';

const r = String.raw;
/** Persen selisih; di bawah 0,01% cukup ditulis "< 0,01%". */
const pct = (e: number) => (e < 0.005 ? '< 0,01%' : fmt(e, { dec: 2 }) + '%');
/** Teks selisih simulasi terhadap teori. */
const errTxt = (simV: number, th: number) =>
  Math.abs(th) < 1e-12 ? '' : ` <small>(selisih ${pct((100 * Math.abs(simV - th)) / Math.abs(th))})</small>`;
const g = 10;
const DEG = Math.PI / 180;
/** Panjang lintasan datar (licin) dari panjang alami pegas sampai kaki bidang miring (m). */
const D = 0.6;
/** Sub-langkah RK4 per langkah simulasi. */
const SUB = 4;
/** Kelipatan kecepatan untuk tombol "Hasil instan". */
const FAST = 50;

type Mode = 'licin' | 'kasar' | 'miring';

interface St {
  /** Posisi muka kiri balok (= ujung pegas saat menempel); 0 = panjang alami, negatif = pegas tertekan. */
  s: number;
  v: number;
  /** Kalor akibat gesekan (J). */
  Q: number;
  /** Kecepatan saat lepas dari pegas (terukur). */
  vL: number | null;
  /** Posisi saat pertama kali berhenti sesaat di bidang miring. */
  top: number | null;
  sMax: number;
  rest: boolean;
}

interface Par {
  mode: Mode;
  m: number;
  k: number;
  x: number;
  mu: number;
  th: number;
  thDeg: number;
  /** Mode kasar: lantai di bawah pegas juga kasar. */
  under: boolean;
  E0: number;
  /** Teori: apakah balok bergerak, lepas dari pegas, kecepatan lepas, posisi berhenti, jarak dari titik lepas. */
  moves: boolean;
  leaves: boolean;
  vL: number;
  sStop: number;
  d: number;
  /** Mode miring: jarak & tinggi maksimum di bidang, dan apakah balok meluncur kembali. */
  sInc: number;
  h: number;
  back: boolean;
}

export function mount(host: HTMLElement): () => void {
  let mode: Mode = 'licin';
  let under = true;
  let fast = false;
  let fKey = '';
  let statusTxt = '';

  labLayout(host, {
    stage: `<div id="pl-scene"></div><div id="pl-bar"></div><div class="simbar"><button class="btn tonal sm" type="button" id="pl-fast">${icon('speed')}Hasil instan</button><span class="hint" id="pl-hint"></span></div><div class="lab-status" id="pl-status" aria-live="polite"></div><div id="pl-energy" style="margin-top:12px"></div>`,
    panel:
      ctrlCard(
        'category',
        'Permukaan',
        seg(
          'pl-mode',
          'Jenis lintasan',
          [
            { value: 'licin', label: 'Lantai licin' },
            { value: 'kasar', label: 'Lantai kasar' },
            { value: 'miring', label: 'Bidang miring' },
          ],
          mode,
        ) +
          `<div id="pl-kasar" hidden>${slider({ id: 'pl-mu', label: `Koefisien gesek kinetik ${tex('\\mu_k')}`, aria: 'Koefisien gesek kinetik lantai', min: 0.05, max: 0.8, step: 0.05, value: 0.2, unit: '' })}${toggle('pl-under', 'Lantai di bawah pegas juga kasar', under)}</div>` +
          `<div id="pl-miring" hidden>${slider({ id: 'pl-th', label: `Sudut bidang ${tex('\\theta')}`, aria: 'Sudut bidang miring', min: 10, max: 60, step: 1, value: 30, unit: '°' })}${slider({ id: 'pl-mui', label: `Gesek bidang miring ${tex('\\mu_k')}`, aria: 'Koefisien gesek kinetik bidang miring', min: 0, max: 0.6, step: 0.05, value: 0, unit: '' })}<p class="hint">${icon('info')}Lantai datar sebelum bidang miring licin.</p></div>`,
      ) +
      ctrlCard(
        'tune',
        'Pegas & balok',
        slider({
          id: 'pl-k',
          label: `Konstanta pegas ${tex('k')}`,
          aria: 'Konstanta pegas',
          min: 10,
          max: 1000,
          step: 10,
          value: 200,
          unit: 'N/m',
        }) +
          slider({
            id: 'pl-m',
            label: `Massa balok ${tex('m')}`,
            aria: 'Massa balok',
            min: 0.1,
            max: 5,
            step: 0.1,
            value: 0.5,
            unit: 'kg',
          }) +
          slider({
            id: 'pl-x',
            label: `Pegas ditekan ${tex('x')}`,
            aria: 'Pemendekan pegas',
            min: 1,
            max: 40,
            step: 1,
            value: 10,
            unit: 'cm',
          }) +
          `<p class="hint">${icon('touch_app')}Seret ujung pegas di gambar (atau fokuskan lalu tekan panah kiri/kanan) untuk menekan pegas.</p>`,
      ) +
      `<div class="ctrl"><h4>${icon('calculate')}Rumus</h4><div id="pl-f" class="readout"></div></div>` +
      `<div class="ctrl"><h4>${icon('science')}Simulasi vs teori</h4><div id="pl-live" class="readout"></div></div>`,
    observe: [
      r`Gandakan tekanan $x$ di lantai licin. Berapa kali kecepatan lepasnya? Berapa kali energinya?`,
      r`Di lantai kasar, bandingkan jarak berhenti bila $m$ digandakan. Mengapa jaraknya tidak sama?`,
      r`Di bidang miring licin, ubah sudut $\theta$. Apakah tinggi maksimum $h$ berubah? Bagaimana dengan jarak $s$ di sepanjang bidang?`,
    ],
    presets: [
      {
        label: 'Contoh 06: lantai licin, x = 10 cm',
        ex: 'elastisitas-energi-06',
        apply: () => preset('licin', { k: 200, m: 0.5, x: 10 }),
      },
      {
        label: 'Contoh 07: bidang miring licin 30°',
        ex: 'elastisitas-energi-07',
        apply: () => preset('miring', { k: 200, m: 0.5, x: 20, th: 30, mui: 0 }),
      },
      {
        label: 'Contoh 09: lantai kasar μ = 0,25',
        ex: 'elastisitas-energi-09',
        apply: () => preset('kasar', { k: 200, m: 0.5, x: 10, mu: 0.25, under: true }),
      },
    ],
    reset: () => preset('licin', { k: 200, m: 0.5, x: 10 }),
  });

  const sc = mountScene($('#pl-scene', host)!, { items: [] }, { fbdToggle: true, zoom: false, keyStep: 0.01, onDrag });

  let simRef: Sim<St> | null = null;
  const read = bindSliders(host, () => {
    par = params();
    simRef?.reset();
  });

  bindSeg(host, 'pl-mode', (v) => {
    mode = v as Mode;
    showMode();
    par = params();
    simRef?.reset();
  });
  $<HTMLInputElement>('#pl-under', host)!.addEventListener('change', (e) => {
    under = (e.target as HTMLInputElement).checked;
    par = params();
    simRef?.reset();
  });

  function showMode() {
    $('#pl-kasar', host)!.hidden = mode !== 'kasar';
    $('#pl-miring', host)!.hidden = mode !== 'miring';
  }

  /** Parameter (SI) dan hasil teori. */
  function params(): Par {
    const v = read();
    const m = v['pl-m'];
    const k = v['pl-k'];
    const x = v['pl-x'] / 100;
    const mu = mode === 'kasar' ? v['pl-mu'] : mode === 'miring' ? v['pl-mui'] : 0;
    const thDeg = v['pl-th'];
    const th = thDeg * DEG;
    const E0 = 0.5 * k * x * x;
    const p: Par = {
      mode,
      m,
      k,
      x,
      mu,
      th,
      thDeg,
      under,
      E0,
      moves: true,
      leaves: true,
      vL: x * Math.sqrt(k / m),
      sStop: NaN,
      d: NaN,
      sInc: NaN,
      h: NaN,
      back: false,
    };
    if (mode === 'kasar') {
      const fk = mu * m * g;
      if (under) {
        p.moves = k * x > fk;
        const v2 = (k * x * x - 2 * fk * x) / m;
        p.leaves = v2 > 0;
        p.vL = p.leaves ? Math.sqrt(v2) : 0;
        if (!p.moves) p.sStop = -x;
        else p.sStop = p.leaves ? (k * x * x) / (2 * fk) - x : x - (2 * fk) / k;
      } else {
        p.sStop = (k * x * x) / (2 * fk);
      }
      p.d = p.sStop + x;
    } else if (mode === 'miring') {
      p.sInc = (k * x * x) / (2 * m * g * (Math.sin(th) + mu * Math.cos(th)));
      p.h = p.sInc * Math.sin(th);
      p.back = Math.tan(th) > mu + 1e-12;
    }
    return p;
  }

  /**
   * Gaya per satuan massa tanpa gesek (F), gaya normal per satuan massa (N), dan μ di posisi s.
   * `ref` menentukan daerah lintasan (datar/kasar/miring) sehingga satu sub-langkah tidak
   * pernah mencampur dua daerah; batas daerah dipotong tepat oleh `sub`.
   */
  function forces(p: Par, s: number, ref = s) {
    let F = 0;
    let N = g;
    let mu = 0;
    if (s < 0) F -= (p.k * s) / p.m;
    if (p.mode === 'miring' && ref >= D) {
      F -= g * Math.sin(p.th);
      N = g * Math.cos(p.th);
      mu = p.mu;
    } else if (p.mode === 'kasar' && (p.under || ref >= 0)) mu = p.mu;
    return { F, N, mu };
  }

  /** Batas daerah lintasan tempat gaya berubah mendadak. */
  const bounds = (p: Par) => (p.mode === 'miring' ? [0, D] : [0]);

  /** RK4 untuk (s, v, Q) dengan daerah dan arah gesek tetap. */
  function rk4(st: St, p: Par, h: number, ref: number, sg: number): [number, number, number] {
    const der = (s: number, v: number): [number, number, number] => {
      const f = forces(p, s, ref);
      return [v, f.F - sg * f.mu * f.N, p.m * f.mu * f.N * sg * v];
    };
    const k1 = der(st.s, st.v);
    const k2 = der(st.s + (h / 2) * k1[0], st.v + (h / 2) * k1[1]);
    const k3 = der(st.s + (h / 2) * k2[0], st.v + (h / 2) * k2[1]);
    const k4 = der(st.s + h * k3[0], st.v + h * k3[1]);
    return [
      st.s + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
      st.v + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
      st.Q + (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
    ];
  }

  /**
   * Satu sub-langkah. Langkah dipotong tepat di batas daerah dan tepat saat v = 0
   * (gesek berganti arah atau balok berhenti). Kembalikan true bila balok diam
   * dan tertahan gesek statis.
   */
  function sub(st: St, p: Par, h: number, depth = 0): boolean {
    let sg = Math.sign(st.v);
    const ref0 = st.s + (sg || 1) * 1e-12;
    if (sg === 0) {
      const f = forces(p, st.s, ref0);
      if (Math.abs(f.F) <= f.mu * f.N + 1e-9) {
        st.rest = true;
        return true;
      }
      sg = Math.sign(f.F);
    }
    const ref = st.s + sg * 1e-12;
    let [s1, v1, Q1] = rk4(st, p, h, ref, sg);
    let used = h;
    // melewati batas daerah? potong langkah tepat di batas
    if (depth < 4) {
      for (const b of bounds(p)) {
        if (st.s !== b && st.s < b !== s1 < b) {
          used = (h * (b - st.s)) / (s1 - st.s);
          [s1, v1, Q1] = rk4(st, p, used, ref, sg);
          if (Math.abs(s1 - b) < 1e-6) s1 = b;
          break;
        }
      }
    }
    if (Math.sign(v1) !== sg) {
      // berhenti sesaat di dalam langkah: ulangi sampai tepat v = 0
      const fr = st.v === v1 ? 1 : st.v / (st.v - v1);
      used *= fr;
      [s1, , Q1] = rk4(st, p, used, ref, sg);
      v1 = 0;
      if (p.mode === 'miring' && s1 >= D && st.top === null) st.top = s1;
    }
    if (st.vL === null && st.s < 0 && s1 >= 0 && v1 > 0) {
      const fr = -st.s / (s1 - st.s);
      st.vL = st.v + fr * (v1 - st.v);
    }
    st.s = s1;
    st.v = v1;
    st.Q = Q1;
    if (s1 > st.sMax) st.sMax = s1;
    // sisa waktu sub-langkah (setelah batas atau setelah berhenti sesaat)
    if (h - used > 1e-12 && depth < 4) return sub(st, p, h - used, depth + 1);
    return false;
  }

  let par = params();

  /** Geometri gambar (tetap selama satu percobaan). */
  function view(p: Par) {
    let xr: number;
    let yTop = 0;
    let Linc = 0;
    if (p.mode === 'licin') xr = 1.9;
    else if (p.mode === 'kasar') xr = Math.max(1.4, p.sStop + 0.45);
    else {
      Linc = Math.max(0.9, p.sInc * 1.15 + 0.25);
      xr = D + Linc * Math.cos(p.th) + 0.35;
      yTop = Linc * Math.sin(p.th);
    }
    const span = Math.max(xr, yTop * 1.4);
    const L0 = Math.max(0.55, 0.16 * span);
    const bw = Math.max(0.14, 0.085 * (span + L0));
    xr = Math.max(xr, D + bw + 0.4);
    if (p.mode === 'miring') xr = D + bw / 2 + Linc * Math.cos(p.th) + 0.3;
    return { xr, yTop, Linc, L0, bw, bh: bw * 0.8, F: D + bw / 2 };
  }

  const sim = createSim<St>({
    init: () => {
      const p = par;
      return { s: -p.x, v: 0, Q: 0, vL: null, top: null, sMax: -p.x, rest: false };
    },
    step: (st) => {
      const p = par;
      const h = 1 / 240 / SUB;
      for (let i = 0; i < SUB; i++) if (sub(st, p, h)) return true;
      if (p.mode === 'licin' && st.s > view(p).xr - view(p).bw * 1.2) return true;
      if (fast && p.mode === 'licin' && st.vL !== null) return true;
      if (fast && p.mode === 'miring' && st.top !== null) return true;
      return false;
    },
    render: (st) => paint(st),
    maxTime: 60,
  });
  simRef = sim;
  simControls($('#pl-bar', host)!, sim);
  sim.onChange(() => {
    if (fast && !sim.running) {
      fast = false;
      sim.setSpeed(1);
    }
    paint(sim.state);
  });
  $('#pl-fast', host)!.addEventListener('click', () => {
    if (sim.t > 0 || sim.finished) sim.reset();
    fast = true;
    sim.setSpeed(FAST);
    sim.play();
  });

  function onDrag(id: string, pt: V2) {
    if (id !== 'end') return;
    const x = Math.min(40, Math.max(1, Math.round(-pt[0] * 100)));
    setSlider(host, 'pl-x', x);
  }

  function preset(
    m: Mode,
    o: { k: number; m: number; x: number; mu?: number; under?: boolean; th?: number; mui?: number },
  ) {
    if (m !== mode) $<HTMLButtonElement>(`#pl-mode button[data-v="${m}"]`, host)?.click();
    if (o.under !== undefined) {
      under = o.under;
      $<HTMLInputElement>('#pl-under', host)!.checked = o.under;
    }
    setSlider(host, 'pl-k', o.k);
    setSlider(host, 'pl-m', o.m);
    setSlider(host, 'pl-x', o.x);
    if (o.mu !== undefined) setSlider(host, 'pl-mu', o.mu);
    if (o.th !== undefined) setSlider(host, 'pl-th', o.th);
    if (o.mui !== undefined) setSlider(host, 'pl-mui', o.mui);
    par = params();
    sim.reset();
  }

  /* ---------- gambar ---------- */

  function paint(st: St) {
    const p = par;
    const V = view(p);
    const { L0, bw, bh, F } = V;
    const yc = bh / 2;
    const items: SceneItem[] = [{ t: 'wall', x: -L0, y0: 0, y1: Math.max(bh * 2.2, 0.4), side: 'left' }];
    if (p.mode === 'kasar' && !p.under) {
      items.push({ t: 'floor', y: 0, x0: -L0, x1: 0 }, { t: 'floor', y: 0, x0: 0, x1: V.xr, rough: true });
    } else if (p.mode === 'miring') {
      items.push(
        { t: 'floor', y: 0, x0: -L0, x1: F + V.Linc * Math.cos(p.th) },
        {
          t: 'incline',
          a: [F, 0],
          base: V.Linc * Math.cos(p.th),
          angle: p.thDeg,
          rough: p.mu > 0,
        },
      );
    } else items.push({ t: 'floor', y: 0, x0: -L0, x1: V.xr, rough: p.mode === 'kasar' });

    // penanda panjang alami
    items.push({ t: 'line', a: [0, -0.02], b: [0, bh * 2.3], dash: true, color: 'var(--ol)', width: 1.4 });
    items.push({ t: 'label', p: [0, bh * 2.6], tex: 'panjang alami', color: 'var(--onv)', size: 12 });
    // pegas: ujungnya ikut balok selama tertekan
    items.push({ t: 'spring', a: [-L0, yc], b: [Math.min(st.s, 0), yc], coils: 11, width: Math.min(10, 8 + bh) });

    // balok
    const c = st.s + bw / 2; // koordinat lintasan titik tengah alas
    let ctr: V2;
    let rot = 0;
    let along: V2 = [1, 0];
    if (p.mode === 'miring' && c > F) {
      along = [Math.cos(p.th), Math.sin(p.th)];
      const base: V2 = [F + (c - F) * along[0], (c - F) * along[1]];
      ctr = [base[0] - (bh / 2) * along[1], base[1] + (bh / 2) * along[0]];
      rot = p.thDeg;
    } else ctr = [c, bh / 2];
    items.push({ t: 'block', c: ctr, w: bw, h: bh, rot, label: 'm' });

    if (st.s < -0.004) items.push({ t: 'dim', a: [st.s, bh], b: [0, bh], label: 'x', off: 14 });
    if (p.mode === 'kasar' && p.moves) {
      // posisi berhenti teori (muka kiri balok)
      items.push(
        { t: 'line', a: [p.sStop, 0], b: [p.sStop, bh * 1.5], dash: true, color: 'var(--fv)', width: 1.4 },
        { t: 'label', p: [p.sStop, bh * 1.75], tex: 'berhenti', color: 'var(--fv)', size: 12 },
      );
    }
    if (p.mode === 'miring') {
      // tinggi maksimum teori (alas balok), untuk dibandingkan dengan gerak balok
      const xe = F + V.Linc * Math.cos(p.th) + 0.12;
      items.push(
        { t: 'line', a: [F + p.sInc * Math.cos(p.th), p.h], b: [xe, p.h], dash: true, color: 'var(--fv)', width: 1.4 },
        { t: 'dim', a: [xe, 0], b: [xe, p.h], label: 'h', off: -12 },
      );
    }

    // gaya & kecepatan (lapisan FBD)
    const U = 2.2 * bw;
    const Fmax = p.k * p.x;
    if (st.s < 0) {
      const Fs = -p.k * st.s;
      items.push({ t: 'force', at: [st.s + bw, yc], vec: [(U * Fs) / Fmax, 0], kind: 'F', label: r`F_\text{pegas}` });
    }
    const f = forces(p, st.s);
    if (f.mu > 0 && Math.abs(st.v) > 1e-6) {
      const fl = Math.min(U, Math.max(0.6 * bw, (U * p.m * f.mu * f.N) / Math.max(Fmax, 1e-9)));
      const bot: V2 = [ctr[0] + (bh / 2) * along[1], ctr[1] - (bh / 2) * along[0]];
      const sg = -Math.sign(st.v);
      items.push({ t: 'force', at: bot, vec: [sg * fl * along[0], sg * fl * along[1]], kind: 'f', label: r`f_k` });
    }
    const vMax = Math.max(p.vL, 1e-6);
    if (Math.abs(st.v) > 1e-4) {
      const vl = (U * st.v) / vMax;
      const topP: V2 = [ctr[0] - bh * 0.9 * along[1], ctr[1] + bh * 0.9 * along[0]];
      items.push({ t: 'force', at: topP, vec: [vl * along[0], vl * along[1]], kind: 'v', label: r`\va{v}` });
    }

    const ys = [bh * 3.1, V.yTop + bh * 1.5];
    const y1 = Math.max(...ys);
    const running = simRef ? simRef.running || simRef.t > 0 : false;
    sc.update({
      r: [-L0 - 0.25, V.xr + 0.1, -bh * 0.7, y1],
      aria: `Pegas k ${fmt(p.k)} newton per meter ditekan ${fmt(p.x * 100)} cm oleh balok ${fmt(p.m)} kg; ${modeText(p)}; balok ${st.s < 0 ? 'masih menempel pada pegas' : 'sudah lepas dari pegas'}, kecepatan ${fmt(Math.abs(st.v), { sig: 3 })} meter per sekon`,
      items,
      handles: running
        ? []
        : [{ id: 'end', p: [st.s, yc], label: 'Ujung pegas: geser ke kiri untuk menekan pegas lebih jauh' }],
    });

    paintFormula(p);
    paintLive(st, p);
  }

  function modeText(p: Par): string {
    if (p.mode === 'licin') return 'lantai licin';
    if (p.mode === 'kasar') return `lantai kasar dengan koefisien gesek ${fmt(p.mu)}`;
    return `bidang miring ${fmt(p.thDeg)} derajat${p.mu > 0 ? ` dengan koefisien gesek ${fmt(p.mu)}` : ' licin'}`;
  }

  /** Panel rumus (hanya dirender ulang bila parameter berubah). */
  function paintFormula(p: Par) {
    const key = JSON.stringify([p.mode, p.m, p.k, p.x, p.mu, p.thDeg, p.under]);
    if (key === fKey) return;
    fKey = key;
    const n = (v: number) => fmtTex(v);
    const q = (v: number) => fmtTex(v, { sig: 3, trim: true });
    const k = n(p.k);
    const m = n(p.m);
    const x = n(p.x);
    let html = formula(r`E_p = \tfrac12 kx^2 = \tfrac12(${k})(${x})^2 = ${q(p.E0)}\J`);
    const vLaunch = r`v = x\sqrt{\dfrac{k}{m}} = (${x})\sqrt{\dfrac{${k}}{${m}}} = ${q(p.x * Math.sqrt(p.k / p.m))}\ms`;
    if (p.mode === 'licin') {
      html += formula(vLaunch);
    } else if (p.mode === 'kasar') {
      const mu = n(p.mu);
      if (p.under) {
        if (!p.moves) {
          html += formula(
            r`kx = (${k})(${x}) = ${q(p.k * p.x)}\N \le \mu_k mg = (${mu})(${m})(10) = ${q(p.mu * p.m * g)}\N`,
          );
        } else if (p.leaves) {
          const fk = q(p.mu * p.m * g);
          html +=
            formula(r`f_k = \mu_k mg = (${mu})(${m})(10) = ${fk}\N`) +
            formula(
              r`v_\text{lepas} = \sqrt{\dfrac{kx^2 - 2f_k x}{m}} = \sqrt{\dfrac{(${k})(${x})^2 - 2(${fk})(${x})}{${m}}} = ${q(p.vL)}\ms`,
            ) +
            formula(
              r`d = \dfrac{\tfrac12 mv_\text{lepas}^2}{f_k} = \dfrac{${q(0.5 * p.m * p.vL ** 2)}}{${fk}} = ${q(p.sStop)}\m\ \text{(setelah lepas)}`,
            ) +
            formula(
              r`x + d = \dfrac{kx^2}{2f_k} = \dfrac{(${k})(${x})^2}{2(${fk})} = ${q(p.d)}\m\ \text{(dari titik dilepas)}`,
            );
        } else {
          html += formula(
            r`\tfrac12 k\bigl(x^2 - x'^2\bigr) = \mu_k mg\,(x - x') \;\Rightarrow\; x' = \dfrac{2\mu_k mg}{k} - x = ${q(-p.sStop)}\m`,
          );
        }
      } else {
        html +=
          formula(vLaunch) +
          formula(
            r`d = \dfrac{v^2}{2\mu_k g} = \dfrac{kx^2}{2\mu_k mg} = \dfrac{(${k})(${x})^2}{2(${mu})(${m})(10)} = ${q(p.sStop)}\m`,
          );
      }
    } else {
      const th = n(p.thDeg);
      const mu = n(p.mu);
      html +=
        formula(vLaunch) +
        (p.mu > 0
          ? formula(r`\tfrac12 kx^2 = mg\,s\,(\sin\theta + \mu_k\cos\theta)`) +
            formula(
              r`s = \dfrac{(${k})(${x})^2}{2(${m})(10)(\sin ${th}^\circ + ${mu}\cos ${th}^\circ)} = ${q(p.sInc)}\m`,
            )
          : formula(
              r`\tfrac12 kx^2 = mgh \;\Rightarrow\; h = \dfrac{kx^2}{2mg} = \dfrac{(${k})(${x})^2}{2(${m})(10)} = ${q(p.h)}\m`,
            )) +
        formula(
          p.mu > 0
            ? r`h = s\sin\theta = (${q(p.sInc)})\sin ${th}^\circ = ${q(p.h)}\m`
            : r`s = \dfrac{h}{\sin\theta} = \dfrac{${q(p.h)}}{\sin ${th}^\circ} = ${q(p.sInc)}\m`,
        );
    }
    html += `<p class="hint">${icon('info')}${tex('g = 10\\mss')}; pegas dan gesekan udara diabaikan massanya/pengaruhnya.</p>`;
    put(host, '#pl-f', html);
  }

  function cmp(label: string, simV: number | null, thV: number, unit: string): string {
    const s = simV === null ? '— (jalankan dulu)' : `${fmt(simV, { sig: 4 })} ${unit}${errTxt(simV, thV)}`;
    return readRow(`${label} · simulasi`, s) + readRow(`${label} · teori`, `${fmt(thV, { sig: 4 })} ${unit}`);
  }

  function paintLive(st: St, p: Par) {
    const t = simRef?.t ?? 0;
    const Ep = st.s < 0 ? 0.5 * p.k * st.s * st.s : 0;
    const Ek = 0.5 * p.m * st.v * st.v;
    const Eg = p.mode === 'miring' && st.s > D ? p.m * g * (st.s - D) * Math.sin(p.th) : 0;
    const rows = [
      { label: 'EP pegas', value: Ep, color: 'var(--c)' },
      { label: 'EK', value: Ek, color: 'var(--fv)' },
      ...(p.mode === 'miring' ? [{ label: 'EP gravitasi', value: Eg, color: 'var(--fW)' }] : []),
      ...(p.mu > 0 ? [{ label: 'Kalor (gesek)', value: st.Q, color: 'var(--ff)' }] : []),
    ];
    const tot = Ep + Ek + Eg + st.Q;
    put(
      host,
      '#pl-energy',
      `<div class="ebars" role="img" aria-label="Bar energi: ${rows.map((x) => `${x.label} ${fmt(x.value, { sig: 3 })} joule`).join(', ')}">${rows
        .map(
          (x) =>
            `<div class="ebar"><span class="el">${x.label}</span><span class="et"><i style="width:${Math.max(0, Math.min(100, (100 * x.value) / (p.E0 || 1)))}%;background:${x.color}"></i></span><b>${fmt(x.value, { sig: 3 })} J</b></div>`,
        )
        .join(
          '',
        )}<div class="ebar"><span class="el"><b>Jumlah</b></span><span class="et"><i style="width:${Math.min(100, (100 * tot) / (p.E0 || 1))}%;background:var(--onv)"></i></span><b>${fmt(tot, { sig: 3 })} J</b></div></div>`,
    );

    let html = readRow('Kecepatan sekarang', `${fmt(Math.abs(st.v), { sig: 3 })} m/s`);
    if (p.mode === 'licin') {
      html += cmp('v lepas', st.vL, p.vL, 'm/s');
    } else if (p.mode === 'kasar') {
      if (p.leaves && p.moves) html += cmp('v lepas', st.vL, p.vL, 'm/s');
      const done = st.rest && t > 0;
      if (p.leaves && p.moves) html += cmp('d setelah lepas', done ? st.s : null, p.sStop, 'm');
      html += cmp('Jarak dari titik dilepas', done ? st.s + p.x : null, p.d, 'm');
    } else {
      html += cmp('v lepas', st.vL, p.vL, 'm/s');
      html += cmp('s maks di bidang', st.top === null ? null : st.top - D, p.sInc, 'm');
      html += cmp('h maks', st.top === null ? null : (st.top - D) * Math.sin(p.th), p.h, 'm');
    }
    html += readRow('Energi awal ½kx²', `${fmt(p.E0, { sig: 4 })} J`);
    put(host, '#pl-live', html);

    // status
    let msg: string;
    let cls = '';
    if (p.mode === 'kasar' && !p.moves) {
      msg = `${icon('cancel')}Balok tidak bergerak: gaya pegas kx = ${fmt(p.k * p.x, { sig: 3 })} N tidak melebihi gesek μmg = ${fmt(p.mu * p.m * g, { sig: 3 })} N.`;
      cls = 'bad';
    } else if (!simRef || simRef.t === 0) {
      msg = `${icon('touch_app')}Tekan Jalankan untuk melepas balok.`;
    } else if (st.rest) {
      if (p.mode === 'kasar')
        msg = p.leaves
          ? `${icon('check_circle')}Balok berhenti d = ${fmt(st.s, { sig: 3 })} m setelah lepas dari pegas (${fmt(st.s + p.x, { sig: 3 })} m dari titik dilepas); semua energi pegas menjadi kalor.`
          : `${icon('check_circle')}Balok berhenti sebelum lepas dari pegas (pegas masih tertekan ${fmt(-st.s * 100, { sig: 3 })} cm).`;
      else msg = `${icon('check_circle')}Balok diam di bidang miring (gesek statis menahannya).`;
      cls = 'ok';
    } else if (p.mode === 'miring' && st.top !== null) {
      msg = `${icon('flag')}Tinggi maksimum ${fmt((st.top - D) * Math.sin(p.th), { sig: 3 })} m tercapai${p.back ? '; balok meluncur turun kembali.' : '.'}`;
      cls = 'ok';
    } else if (st.vL !== null) {
      msg = `${icon('arrow_forward')}Balok lepas dari pegas dengan v = ${fmt(st.vL, { sig: 3 })} m/s.`;
      cls = 'ok';
    } else msg = `${icon('compress')}Pegas mendorong balok…`;
    if (msg !== statusTxt) {
      statusTxt = msg;
      const el = $('#pl-status', host)!;
      el.className = 'lab-status ' + cls;
      el.innerHTML = msg;
    }
    put(
      host,
      '#pl-hint',
      simRef?.finished && t >= 60 - 1e-6 ? 'Simulasi berhenti setelah 60 s.' : fast ? 'Mempercepat…' : '',
    );
  }

  showMode();
  sim.reset();
  return () => sim.destroy();
}
