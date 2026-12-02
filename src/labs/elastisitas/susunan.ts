/**
 * Lab susunan pegas: pilih bentuk susunan (seri, paralel, campuran sampai
 * 5 pegas), atur k tiap pegas dan massa beban. Susunan dimodelkan sebagai
 * TINGKAT-tingkat yang disambung seri; tiap tingkat berisi cabang-cabang
 * paralel (dihubungkan batang kaku yang tetap mendatar); tiap cabang berisi
 * 1–2 pegas seri.
 *   k_cabang = 1/Σ(1/k_i), k_tingkat = Σ k_cabang, k_total = 1/Σ(1/k_tingkat).
 * Setiap tingkat menahan berat penuh W; di dalam tingkat, gaya terbagi
 * sebanding k_cabang (Δx semua cabang sama).
 */
import { $, reducedMotion } from '../../core/dom';
import { icon } from '../../core/icons';
import type { SceneItem } from '../../core/scene';
import { mountScene } from '../../core/scene/mount';
import { tex } from '../../core/tex';
import { bindSliders, ctrlCard, readRow, setSlider, slider } from '../../core/ui';
import { fmt, fmtTex } from '../../core/units';
import { formula, labLayout, put } from '../common';

const r = String.raw;

/** Lebar viewBox mengikuti lebar wadah agar label tetap terbaca di layar 360 px. */
const vw = (el: HTMLElement | null) => Math.round(Math.max(300, Math.min(640, (el?.clientWidth ?? 500) - 22)));

/** Gambar ulang hanya bila lebar wadah berubah. */
function onWidth(el: HTMLElement, cb: () => void): () => void {
  if (typeof ResizeObserver === 'undefined') return () => {};
  let last = el.clientWidth;
  const ro = new ResizeObserver(() => {
    if (Math.abs(el.clientWidth - last) < 2) return;
    last = el.clientWidth;
    cb();
  });
  ro.observe(el);
  return () => ro.disconnect();
}
const g = 10;
const NK = 5;
const ROMAN = ['I', 'II', 'III', 'IV'];

/** Tingkat (seri) → cabang (paralel) → indeks pegas (seri di dalam cabang). */
type Topo = number[][][];

const TOPOS: { id: string; name: string; L: Topo }[] = [
  { id: 'tunggal', name: 'Pegas tunggal', L: [[[0]]] },
  { id: 'seri2', name: 'Seri 2 pegas', L: [[[0]], [[1]]] },
  { id: 'seri3', name: 'Seri 3 pegas', L: [[[0]], [[1]], [[2]]] },
  { id: 'par2', name: 'Paralel 2 pegas', L: [[[0], [1]]] },
  { id: 'par3', name: 'Paralel 3 pegas', L: [[[0], [1], [2]]] },
  { id: 'p2s1', name: 'Campuran: paralel 2, lalu seri 1', L: [[[0], [1]], [[2]]] },
  { id: 's1p2', name: 'Campuran: 1, lalu paralel 2', L: [[[0]], [[1], [2]]] },
  { id: 'p3s1', name: 'Campuran: paralel 3, lalu seri 1', L: [[[0], [1], [2]], [[3]]] },
  {
    id: 'p2p2',
    name: 'Campuran: paralel 2, lalu paralel 2',
    L: [
      [[0], [1]],
      [[2], [3]],
    ],
  },
  { id: 's2p1', name: 'Campuran: (2 seri) sejajar 1', L: [[[0, 1], [2]]] },
  { id: 'p2s1p2', name: 'Campuran 5: paralel 2, seri 1, paralel 2', L: [[[0], [1]], [[2]], [[3], [4]]] },
  { id: 'p3s2', name: 'Campuran 5: paralel 3, lalu seri 2', L: [[[0], [1], [2]], [[3]], [[4]]] },
  {
    id: 'ss2s1',
    name: 'Campuran 5: (2 seri) sejajar (2 seri), lalu 1',
    L: [
      [
        [0, 1],
        [2, 3],
      ],
      [[4]],
    ],
  },
];

interface Cfg {
  topo: string;
  k: number[];
  m: number;
}

/** Nama setara: k₁₂ untuk gabungan pegas 1 dan 2. */
const kName = (idx: number[]) => `k_{${idx.map((i) => i + 1).join('')}}`;

export function mount(outer: HTMLElement): () => void {
  const host = document.createElement('div');
  outer.append(host);

  let topo = TOPOS[5];
  let shown: number[] = [];
  let from: number[] = [];
  let to: number[] = [];
  let t0 = 0;
  let raf = 0;
  let quiet = false;

  labLayout(host, {
    stage: `<div id="sp-scene"></div>
      <div class="simbar" role="group" aria-label="Beban">
        <button class="btn tonal sm" type="button" id="sp-hang">${icon('replay')}Gantung ulang beban</button>
        <button class="btn text sm" type="button" id="sp-same">${icon('swap_horiz')}Samakan semua k dengan k₁</button>
      </div>
      <div class="lab-status" id="sp-status" aria-live="polite"></div>
      <div id="sp-table" style="margin-top:10px"></div>
      <p class="hint">${icon('info')}<span>Pertambahan panjang di gambar dibesar-besarkan (tidak berskala). Batang penghubung dianggap kaku, ringan, dan tetap mendatar; massa pegas diabaikan.</span></p>`,
    panel:
      ctrlCard(
        'linear_scale',
        'Susunan',
        `<div class="field"><label for="sp-topo"><span>Bentuk susunan</span></label><select class="sel" id="sp-topo">${TOPOS.map(
          (t) => `<option value="${t.id}"${t === topo ? ' selected' : ''}>${t.name}</option>`,
        ).join('')}</select></div>`,
      ) +
      ctrlCard(
        'tune',
        'Konstanta pegas',
        Array.from(
          { length: NK },
          (_, i) =>
            `<div id="sp-k${i}-wrap">${slider({
              id: 'sp-k' + i,
              label: `Pegas ${i + 1} ${tex(`k_${i + 1}`)}`,
              aria: `Konstanta pegas ${i + 1}`,
              min: 10,
              max: 1000,
              step: 10,
              value: [200, 200, 400, 300, 600][i],
              unit: 'N/m',
            })}</div>`,
        ).join(''),
      ) +
      ctrlCard(
        'weight',
        'Beban',
        slider({
          id: 'sp-m',
          label: `Massa beban ${tex('m')}`,
          aria: 'Massa beban',
          min: 0,
          max: 30,
          step: 0.1,
          value: 4,
          unit: 'kg',
        }),
      ) +
      `<div class="ctrl"><h4>${icon('calculate')}Perhitungan</h4><div id="sp-read" class="readout"></div></div>`,
    observe: [
      r`Susun dua pegas identik seri, lalu paralel. Berapa kali $k$ total berubah, dan berapa kali pertambahan panjangnya?`,
      r`Pada susunan seri dengan $k$ berbeda, pegas mana yang paling panjang bertambah? Apakah gaya pada tiap pegas sama?`,
      r`Pada susunan paralel, pegas mana yang menahan gaya paling besar? Mengapa batang penghubung harus tetap mendatar?`,
    ],
    presets: [
      {
        label: 'Contoh susunan-01: dua pegas seri',
        ex: 'elastisitas-susunan-01',
        apply: () => preset({ topo: 'seri2', k: [300, 600], m: 2 }),
      },
      {
        label: 'Contoh susunan-02: dua pegas paralel',
        ex: 'elastisitas-susunan-02',
        apply: () => preset({ topo: 'par2', k: [200, 300], m: 5 }),
      },
      {
        label: 'Contoh susunan-03: paralel lalu seri',
        ex: 'elastisitas-susunan-03',
        apply: () => preset({ topo: 'p2s1', k: [300, 300, 600], m: 3 }),
      },
      {
        label: 'Contoh susunan-04: campuran 5 pegas',
        ex: 'elastisitas-susunan-04',
        apply: () => preset({ topo: 'p2s1p2', k: [150, 150, 600, 300, 300], m: 3 }),
      },
      {
        label: 'Contoh susunan-08: Δx tiap pegas seri',
        ex: 'elastisitas-susunan-08',
        apply: () => preset({ topo: 'seri3', k: [100, 200, 400], m: 2 }),
      },
    ],
    reset: () => preset({ topo: 'p2s1', k: [200, 200, 400, 300, 600], m: 4 }),
  });

  const sc = mountScene($('#sp-scene', host)!, { items: [] }, { fbdToggle: true, zoom: true });
  const sel = $<HTMLSelectElement>('#sp-topo', host)!;
  const read = bindSliders(host, () => {
    if (!quiet) animateTo(false);
  });
  sel.addEventListener('change', () => {
    topo = TOPOS.find((t) => t.id === sel.value) ?? TOPOS[0];
    syncUi();
    animateTo(true);
  });
  $('#sp-hang', host)!.addEventListener('click', () => animateTo(true));
  $('#sp-same', host)!.addEventListener('click', () => {
    const k1 = read()['sp-k0'];
    quiet = true;
    for (let i = 1; i < NK; i++) setSlider(host, 'sp-k' + i, k1);
    quiet = false;
    animateTo(false);
  });

  const used = () => topo.L.flat(2);

  function syncUi() {
    const u = new Set(used());
    for (let i = 0; i < NK; i++) ($(`#sp-k${i}-wrap`, host) as HTMLElement).hidden = !u.has(i);
    sel.value = topo.id;
  }

  function preset(c: Cfg) {
    topo = TOPOS.find((t) => t.id === c.topo) ?? TOPOS[0];
    quiet = true;
    c.k.forEach((v, i) => setSlider(host, 'sp-k' + i, v));
    setSlider(host, 'sp-m', c.m);
    quiet = false;
    syncUi();
    animateTo(true);
  }

  function physics() {
    const v = read();
    const k = Array.from({ length: NK }, (_, i) => v['sp-k' + i]);
    const m = v['sp-m'];
    const W = m * g;
    const levels = topo.L.map((lv) => {
      const branches = lv.map((br) => ({ idx: br, kb: 1 / br.reduce((s, i) => s + 1 / k[i], 0) }));
      const kl = branches.reduce((s, b) => s + b.kb, 0);
      return { branches, kl, idx: lv.flat(), dx: W / kl };
    });
    const ktot = 1 / levels.reduce((s, l) => s + 1 / l.kl, 0);
    const springs = new Map<number, { F: number; dx: number }>();
    for (const l of levels)
      for (const b of l.branches) {
        const Fb = (W * b.kb) / l.kl;
        for (const i of b.idx) springs.set(i, { F: Fb, dx: Fb / k[i] });
      }
    return { k, m, W, levels, ktot, dx: W / ktot, springs };
  }

  /* ---------- animasi regangan ---------- */

  function animateTo(fromZero: boolean) {
    cancelAnimationFrame(raf);
    raf = 0;
    const p = physics();
    to = p.levels.map((l) => l.dx);
    from = fromZero || shown.length !== to.length ? to.map(() => 0) : shown.slice();
    if (reducedMotion()) {
      shown = to.slice();
      draw();
      return;
    }
    t0 = performance.now();
    raf = requestAnimationFrame(tick);
    paintRead(p);
  }

  function tick(now: number) {
    raf = 0;
    const t = (now - t0) / 1000;
    const done = t > 1.6;
    const q = done ? 1 : 1 - Math.exp(-3.5 * t) * Math.cos(8 * t);
    shown = to.map((v, i) => from[i] + (v - from[i]) * q);
    draw(false);
    if (!done) raf = requestAnimationFrame(tick);
  }

  /** Panjang regangan di gambar (dibesar-besarkan, jenuh untuk nilai besar). */
  const VMAX = 0.7;
  const vis = (x: number) => VMAX * Math.tanh((x * 3.5) / VMAX);

  function draw(withRead = true) {
    const p = physics();
    const items: SceneItem[] = [];
    const H0 = 0.8;
    const gap = 0.8;
    const xs = (nb: number, j: number) => (j - (nb - 1) / 2) * gap;
    const maxNb = Math.max(...topo.L.map((l) => l.length));
    const half = Math.max(0.5, ((maxNb - 1) / 2) * gap + 0.35);
    items.push({ t: 'ceiling', y: 0, x0: -half - 0.1, x1: half + 0.1 });
    let y = 0;
    p.levels.forEach((l, li) => {
      const nb = l.branches.length;
      const prevNb = li ? p.levels[li - 1].branches.length : 0;
      // batang atas tingkat (bila tingkat sebelumnya/tingkat ini bercabang)
      if (li > 0 && (nb > 1 || prevNb > 1)) {
        const w = (Math.max(nb, prevNb) - 1) / 2;
        items.push({ t: 'rod', a: [-w * gap - 0.08, y], b: [w * gap + 0.08, y], w: 7 });
      }
      const V = vis(Math.max(0, shown[li] ?? 0));
      const yBot = y - H0 - V;
      l.branches.forEach((b, j) => {
        const x = nb > 1 ? xs(nb, j) : 0;
        let yy = y;
        const hNat = H0 / b.idx.length;
        b.idx.forEach((i, s) => {
          const sp = p.springs.get(i)!;
          const frac = l.dx > 0 ? sp.dx / l.dx : 1 / b.idx.length;
          const h = hNat + V * frac;
          const yb = s === b.idx.length - 1 ? yBot : yy - h;
          items.push({
            t: 'spring',
            a: [x, yy],
            b: [x, yb],
            coils: b.idx.length > 1 ? 6 : 9,
            width: 10,
          });
          // label di sisi luar: kiri untuk cabang kiri/tengah, kanan untuk cabang kanan
          const side = nb > 1 && j >= nb / 2 ? 1 : -1;
          items.push({ t: 'label', p: [x + side * 0.24, (yy + yb) / 2], tex: `k_${i + 1}`, size: 15 });
          if (s < b.idx.length - 1) items.push({ t: 'point', p: [x, yb], color: 'var(--onv)' });
          yy = yb;
        });
      });
      if (nb > 1) {
        const w = (nb - 1) / 2;
        items.push({ t: 'rod', a: [-w * gap - 0.08, yBot], b: [w * gap + 0.08, yBot], w: 7 });
      }
      y = yBot;
    });
    // beban
    const bs = 0.3 + 0.12 * Math.cbrt(Math.max(p.m, 0.1) / 4);
    const hook = y - 0.16;
    if (p.m > 0) {
      items.push({
        t: 'rope',
        pts: [
          [0, y],
          [0, hook],
        ],
      });
      items.push({ t: 'block', c: [0, hook - bs / 2], w: bs * 1.2, h: bs, label: '{m}' });
      items.push({
        t: 'force',
        at: [0, hook - bs],
        vec: [0, -0.25 - 0.35 * Math.min(1, p.W / 300)],
        kind: 'w',
        label: '{W}',
      });
    }
    // garis ukuran panjang total & pertambahan
    const nat = -H0 * p.levels.length;
    const xr = half + 0.3;
    items.push({ t: 'line', a: [-half, nat], b: [half + 0.35, nat], dash: true, color: 'var(--ol)', width: 1.2 });
    if (y < nat - 0.03) items.push({ t: 'dim', a: [xr, nat], b: [xr, y], label: r`\Delta x`, off: -6 });
    // jangkauan tetap per susunan (ruang untuk regangan maksimum) supaya skala tidak melompat
    const yLow = Math.min(y - bs - 0.8, -(H0 + VMAX) * p.levels.length - bs - 0.8);
    const wMin = (($('#sp-scene', host)?.clientWidth ?? 600) < 520 ? 0.62 : 0.95) * (0.55 - yLow);
    const cx = 0.2;
    const hw = Math.max(half + 0.65, wMin / 2);
    sc.update({
      w: vw($('#sp-scene', host)),
      r: [cx - hw, cx + hw, yLow, 0.55],
      aria: `Susunan ${topo.name.toLowerCase()} dengan ${used().length} pegas, beban ${fmt(p.m)} kilogram; k total ${fmt(p.ktot)} newton per meter, pertambahan panjang total ${fmt(p.dx * 100)} sentimeter`,
      items,
    });
    if (withRead) paintRead(p);
  }

  function seriesTex(names: string[], vals: number[], res: number, outName: string): string {
    if (vals.length === 2)
      return r`${outName} = \dfrac{${names[0]}\,${names[1]}}{${names[0]} + ${names[1]}} = \dfrac{(${fmtTex(vals[0])})(${fmtTex(vals[1])})}{${fmtTex(vals[0])} + ${fmtTex(vals[1])}} = ${fmtTex(res)}\Npm`;
    return (
      r`\dfrac{1}{${outName}} = ${names.map((n) => `\\dfrac{1}{${n}}`).join(' + ')} = ${vals.map((v) => `\\dfrac{1}{${fmtTex(v)}}`).join(' + ')}` +
      r` \;\Rightarrow\; ${outName} = ${fmtTex(res)}\Npm`
    );
  }

  function paintRead(p: ReturnType<typeof physics>) {
    const lines: string[] = [];
    const lvName: string[] = [];
    p.levels.forEach((l) => {
      // cabang seri di dalam tingkat
      const bNames = l.branches.map((b) => {
        if (b.idx.length === 1) return `k_${b.idx[0] + 1}`;
        const nm = kName(b.idx);
        lines.push(
          formula(
            seriesTex(
              b.idx.map((i) => `k_${i + 1}`),
              b.idx.map((i) => p.k[i]),
              b.kb,
              nm,
            ),
          ),
        );
        return nm;
      });
      if (l.branches.length > 1) {
        const nm = p.levels.length === 1 ? r`k_\text{total}` : kName(l.idx);
        lines.push(
          formula(
            r`${nm} = ${bNames.join(' + ')} = ${l.branches.map((b) => fmtTex(b.kb)).join(' + ')} = ${fmtTex(l.kl)}\Npm`,
          ),
        );
        lvName.push(nm);
      } else lvName.push(bNames[0]);
    });
    if (p.levels.length > 1)
      lines.push(
        formula(
          seriesTex(
            lvName,
            p.levels.map((l) => l.kl),
            p.ktot,
            r`k_\text{total}`,
          ),
        ),
      );
    else if (p.levels[0].branches.length === 1 && p.levels[0].branches[0].idx.length === 1)
      lines.push(formula(r`k_\text{total} = k_1 = ${fmtTex(p.ktot)}\Npm`));
    lines.push(
      formula(
        r`\Delta x = \dfrac{W}{k_\text{total}} = \dfrac{(${fmtTex(p.m)})(10)}{${fmtTex(p.ktot)}} = ${fmtTex(p.dx)}\m = ${fmtTex(p.dx * 100)}\un{cm}`,
      ),
    );
    put(
      host,
      '#sp-read',
      lines.join('') +
        readRow('Berat beban W = mg', fmt(p.W) + ' N') +
        readRow('k total', fmt(p.ktot) + ' N/m') +
        readRow('Pertambahan panjang total', fmt(p.dx * 100) + ' cm') +
        (p.levels.length > 1
          ? readRow('Δx tiap tingkat (seri)', p.levels.map((l, i) => `${ROMAN[i]}: ${fmt(l.dx * 100)} cm`).join(' · '))
          : ''),
    );

    const rows = used()
      .slice()
      .sort((a, b) => a - b)
      .map((i) => {
        const s = p.springs.get(i)!;
        return `<tr><td>Pegas ${i + 1}</td><td>${fmt(p.k[i])}</td><td>${fmt(s.F)}</td><td>${fmt(s.dx * 100)}</td></tr>`;
      })
      .join('');
    put(
      host,
      '#sp-table',
      `<div class="tbl-wrap tb-tbl"><table class="tbl compact"><caption class="sr-only">Gaya dan pertambahan panjang tiap pegas</caption><thead><tr><th scope="col">Pegas</th><th scope="col">${tex(r`k\,(\mathrm{N/m})`)}</th><th scope="col">${tex(r`F\,(\mathrm{N})`)}</th><th scope="col">${tex(r`\Delta x\,(\mathrm{cm})`)}</th></tr></thead><tbody>${rows}<tr><td>Total</td><td>${fmt(p.ktot)}</td><td>${fmt(p.W)}</td><td>${fmt(p.dx * 100)}</td></tr></tbody></table></div>`,
    );
    const st = $('#sp-status', host)!;
    st.className = 'lab-status ok';
    const n = used().length;
    const ks = used().map((i) => p.k[i]);
    const same = ks.every((v) => v === ks[0]);
    const isSeri = topo.L.every((l) => l.length === 1 && l[0].length === 1) && n > 1;
    const isPar = topo.L.length === 1 && topo.L[0].every((b) => b.length === 1) && n > 1;
    st.innerHTML = `${icon('check_circle')}<span>${
      same && isSeri
        ? `${n} pegas identik seri: k total = k/${n}, Δx ${n} kali pegas tunggal.`
        : same && isPar
          ? `${n} pegas identik paralel: k total = ${n}k, Δx 1/${n} kali pegas tunggal.`
          : isSeri
            ? 'Seri: gaya pada setiap pegas sama dengan W; pegas paling lunak bertambah panjang paling banyak.'
            : isPar
              ? 'Paralel: Δx semua pegas sama; pegas paling kaku menahan gaya paling besar.'
              : 'Campuran: hitung dulu bagian paralel/seri terdalam, lalu gabungkan.'
    }</span>`;
  }

  syncUi();
  animateTo(true);
  const unRO = onWidth(host, () => draw());
  return () => {
    unRO();
    cancelAnimationFrame(raf);
    host.remove();
  };
}
