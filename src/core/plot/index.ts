/**
 * Plot renderer: grafik garis, area (usaha/energi), titik data, garis regresi,
 * daerah berwarna, dan anotasi. Gaya M3, mendukung tema gelap.
 *
 *   plot({ x: { label: 't', unit: 's', max: 5 }, y: { label: '\\omega', unit: 'rad/s' },
 *          series: [{ kind: 'line', f: (t) => 2 + 3 * t, area: true }] })
 */
import { esc } from '../dom';
import { svgLabel } from '../scene';
import { fmt } from '../units';
import { linreg, niceTicks, type Pt } from './stats';

export type { Pt } from './stats';
export { linreg, niceTicks, trapz, mean } from './stats';

export interface Axis {
  /** Simbol besaran (TeX), mis. `\\omega` atau `F`. */
  label: string;
  /** Satuan (teks biasa untuk \\mathrm), mis. `rad/s`. */
  unit?: string;
  min?: number;
  max?: number;
}

export type Series =
  | {
      kind: 'line';
      pts?: Pt[];
      f?: (x: number) => number;
      n?: number;
      color?: string;
      label?: string;
      area?: boolean;
      dash?: boolean;
      width?: number;
    }
  | { kind: 'scatter'; pts: Pt[]; color?: string; label?: string }
  | { kind: 'regression'; pts: Pt[]; color?: string; label?: string; through0?: boolean };

export interface Annot {
  x: number;
  y: number;
  label: string;
  color?: string;
  /** Posisi label relatif terhadap titik (piksel). */
  dx?: number;
  dy?: number;
}

export interface Region {
  x0: number;
  x1: number;
  label?: string;
  color?: string;
}

export interface PlotSpec {
  x: Axis;
  y: Axis;
  series: Series[];
  annots?: Annot[];
  regions?: Region[];
  w?: number;
  h?: number;
  aria?: string;
  animate?: boolean;
  /** Tampilkan legenda (default: bila ada series berlabel). */
  legend?: boolean;
}

const PALETTE = ['var(--c)', 'var(--fN)', 'var(--fv)', 'var(--fF)', 'var(--fT)', 'var(--fa)'];
const f2 = (n: number) => (Math.round(n * 100) / 100).toString();

interface Layout {
  W: number;
  H: number;
  L: number;
  R: number;
  T: number;
  B: number;
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  px: (x: number) => number;
  py: (y: number) => number;
  lines: { color: string; pts: Pt[]; label?: string }[];
}

function sample(s: Extract<Series, { kind: 'line' }>, xmin: number, xmax: number): Pt[] {
  if (s.pts) return s.pts;
  if (!s.f) return [];
  const n = s.n ?? 200;
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const x = xmin + ((xmax - xmin) * i) / n;
    const y = s.f(x);
    if (Number.isFinite(y)) out.push([x, y]);
  }
  return out;
}

function layout(spec: PlotSpec): Layout {
  const W = spec.w ?? 480;
  const H = spec.h ?? 300;
  const L = 52;
  const R = 22;
  const T = 30;
  const B = 40;
  // jangkauan x
  const xs: number[] = [];
  const ys: number[] = [];
  for (const s of spec.series) if (s.pts) s.pts.forEach(([x, y]) => (xs.push(x), ys.push(y)));
  let xmin = spec.x.min ?? (xs.length ? Math.min(0, ...xs) : 0);
  let xmax = spec.x.max ?? (xs.length ? Math.max(...xs) : 1);
  if (!(xmax > xmin)) xmax = xmin + 1;
  const lines: Layout['lines'] = [];
  spec.series.forEach((s, i) => {
    const color = s.color ?? PALETTE[i % PALETTE.length];
    if (s.kind === 'line') {
      const pts = sample(s, xmin, xmax);
      pts.forEach(([, y]) => ys.push(y));
      lines.push({ color, pts, label: s.label });
    }
  });
  let ymin = spec.y.min ?? (ys.length ? Math.min(0, ...ys) : 0);
  let ymax = spec.y.max ?? (ys.length ? Math.max(...ys) : 1);
  if (spec.y.max === undefined) ymax += (ymax - ymin) * 0.08;
  if (!(ymax > ymin)) ymax = ymin + 1;
  if (spec.x.max === undefined && xs.length) xmax += (xmax - xmin) * 0.04;
  xmin = +xmin;
  ymin = +ymin;
  const px = (x: number) => L + ((x - xmin) / (xmax - xmin)) * (W - L - R);
  const py = (y: number) => H - B - ((y - ymin) / (ymax - ymin)) * (H - T - B);
  return { W, H, L, R, T, B, xmin, xmax, ymin, ymax, px, py, lines };
}

const axisTex = (a: Axis) => a.label + (a.unit ? `\\,(\\mathrm{${a.unit}})` : '');

let plotId = 0;

export function plot(spec: PlotSpec): string {
  const g = layout(spec);
  const { W, H, L, R, T, B, px, py } = g;
  const id = 'pl' + ++plotId;
  const xt = niceTicks(g.xmin, g.xmax, Math.max(3, Math.round((W - L - R) / 80)));
  const yt = niceTicks(g.ymin, g.ymax, Math.max(3, Math.round((H - T - B) / 55)));
  let grid = '';
  for (const v of xt) grid += `<line class="g1" x1="${f2(px(v))}" y1="${T}" x2="${f2(px(v))}" y2="${H - B}"/>`;
  for (const v of yt) grid += `<line class="g1" x1="${L}" y1="${f2(py(v))}" x2="${W - R}" y2="${f2(py(v))}"/>`;
  let ticks = '';
  for (const v of xt) ticks += `<text x="${f2(px(v))}" y="${H - B + 18}" text-anchor="middle">${fmt(v)}</text>`;
  for (const v of yt) ticks += `<text x="${L - 8}" y="${f2(py(v) + 4)}" text-anchor="end">${fmt(v)}</text>`;
  const x0 = px(Math.max(g.xmin, Math.min(0, g.xmax)));
  const y0 = py(Math.max(g.ymin, Math.min(0, g.ymax)));
  const axes =
    `<line class="ax" x1="${L}" y1="${f2(y0)}" x2="${W - R + 6}" y2="${f2(y0)}"/>` +
    `<path d="M${W - R + 12} ${f2(y0)}l-8 -4v8z" style="fill:var(--axis)"/>` +
    `<line class="ax" x1="${f2(x0)}" y1="${H - B}" x2="${f2(x0)}" y2="${T - 8}"/>` +
    `<path d="M${f2(x0)} ${T - 14}l-4 8h8z" style="fill:var(--axis)"/>`;
  const labels =
    svgLabel(x0 + 66, T - 16, axisTex(spec.y), 'var(--on)', 13.5) +
    svgLabel(W - R - 34, y0 - 16, axisTex(spec.x), 'var(--on)', 13.5);

  let regions = '';
  for (const r of spec.regions ?? []) {
    const a = px(Math.max(r.x0, g.xmin));
    const b = px(Math.min(r.x1, g.xmax));
    const col = r.color ?? 'var(--c)';
    regions += `<rect x="${f2(a)}" y="${T}" width="${f2(Math.max(0, b - a))}" height="${H - T - B}" style="fill:${col};opacity:.1"/>`;
    if (r.label)
      regions += `<text x="${f2((a + b) / 2)}" y="${T + 14}" text-anchor="middle" style="fill:${col};font-weight:800">${esc(r.label)}</text>`;
  }

  let body = '';
  const anim = spec.animate ? ' draw' : '';
  let li = 0;
  spec.series.forEach((s, i) => {
    const color = s.color ?? PALETTE[i % PALETTE.length];
    if (s.kind === 'line') {
      const pts = g.lines[li++].pts;
      if (!pts.length) return;
      const d = pts.map(([x, y], k) => (k ? 'L' : 'M') + f2(px(x)) + ' ' + f2(py(Math.max(g.ymin - 1e9, y)))).join('');
      if (s.area) {
        const yb = py(Math.max(g.ymin, Math.min(0, g.ymax)));
        const a =
          `M${f2(px(pts[0][0]))} ${f2(yb)}` + d.replace(/^M/, 'L') + `L${f2(px(pts[pts.length - 1][0]))} ${f2(yb)}Z`;
        body += `<path d="${a}" style="fill:${color};opacity:.18"/>`;
      }
      // garis putus-putus tidak dianimasikan (dasharray dipakai untuk animasi "tergambar")
      const cls = s.dash ? 'ln' : 'ln' + anim;
      // pathLength="1" hanya untuk animasi; pada garis putus-putus ia membuat pola 7/6 jadi garis penuh
      body += `<path class="${cls}"${s.dash ? ' stroke-dasharray="7 6"' : ' pathLength="1"'} d="${d}" style="stroke:${color};stroke-width:${s.width ?? 3}"/>`;
    } else if (s.kind === 'scatter') {
      for (const [x, y] of s.pts)
        body += `<circle cx="${f2(px(x))}" cy="${f2(py(y))}" r="5" style="fill:var(--surf);stroke:${color};stroke-width:2.5"/>`;
    } else {
      const fit = linreg(s.pts, s.through0);
      if (Number.isFinite(fit.m)) {
        const xa = g.xmin;
        const xb = g.xmax;
        body += `<line x1="${f2(px(xa))}" y1="${f2(py(fit.m * xa + fit.b))}" x2="${f2(px(xb))}" y2="${f2(py(fit.m * xb + fit.b))}" style="stroke:${color};stroke-width:2.2" stroke-dasharray="8 6"/>`;
      }
    }
  });
  let ann = '';
  for (const a of spec.annots ?? []) {
    const x = px(a.x);
    const y = py(a.y);
    const col = a.color ?? 'var(--on)';
    ann += `<circle cx="${f2(x)}" cy="${f2(y)}" r="5.5" style="fill:${col};stroke:var(--surf);stroke-width:2"/>`;
    ann += svgLabel(x + (a.dx ?? 0), y + (a.dy ?? -18), a.label, col, 13);
  }
  const aria = esc(spec.aria ?? `Grafik ${spec.y.label} terhadap ${spec.x.label}`);
  const clip = `<clipPath id="${id}c"><rect x="${L}" y="${T - 4}" width="${W - L - R + 4}" height="${H - T - B + 8}"/></clipPath>`;
  return (
    `<svg class="plot" id="${id}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}"><title>${aria}</title><defs>${clip}</defs>` +
    `<rect width="${W}" height="${H}" style="fill:var(--surf)"/>` +
    `<g>${regions}</g><g>${grid}</g><g clip-path="url(#${id}c)">${body}</g><g>${axes}</g><g>${ticks}</g>${labels}<g>${ann}</g><g class="tip-layer"></g></svg>`
  );
}

export function plotLegend(spec: PlotSpec): string {
  const items = spec.series
    .map((s, i) => ({ s, color: s.color ?? PALETTE[i % PALETTE.length] }))
    .filter(({ s }) => s.label);
  if (!items.length || spec.legend === false) return '';
  return `<div class="legend">${items
    .map(
      ({ s, color }) =>
        `<span><i class="${s.kind === 'scatter' ? 'dot' : s.kind === 'regression' || (s.kind === 'line' && s.dash) ? 'dash' : ''}" style="background:${color};color:${color}"></i>${esc(s.label!)}</span>`,
    )
    .join('')}</div>`;
}

export interface PlotController {
  update(spec: PlotSpec): void;
}

/** Grafik interaktif dengan tooltip (hover/sentuh) yang membaca nilai kurva terdekat. */
export function mountPlot(host: HTMLElement, spec: PlotSpec): PlotController {
  let cur = spec;
  let g = layout(cur);
  host.classList.add('viz');
  const render = () => {
    g = layout(cur);
    host.innerHTML = plot(cur) + plotLegend(cur);
  };
  render();
  const showTip = (clientX: number) => {
    const svg = host.querySelector<SVGSVGElement>('svg.plot');
    const layer = svg?.querySelector('.tip-layer');
    if (!svg || !layer) return;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const x = new DOMPoint(clientX, 0).matrixTransform(ctm.inverse()).x;
    if (x < g.L || x > g.W - g.R) {
      layer.innerHTML = '';
      return;
    }
    const xv = g.xmin + ((x - g.L) / (g.W - g.L - g.R)) * (g.xmax - g.xmin);
    // titik terdekat pada setiap kurva
    let best: { p: Pt; color: string } | null = null;
    let bestD = Infinity;
    for (const ln of g.lines) {
      for (const p of ln.pts) {
        const d = Math.abs(p[0] - xv);
        if (d < bestD) {
          bestD = d;
          best = { p, color: ln.color };
        }
      }
    }
    // titik data scatter juga bisa dibaca
    for (const s of cur.series)
      if (s.kind === 'scatter')
        for (const p of s.pts) {
          const d = Math.abs(p[0] - xv);
          if (d < bestD) {
            bestD = d;
            best = { p, color: s.color ?? 'var(--c)' };
          }
        }
    if (!best) return;
    const [bx, by] = [g.px(best.p[0]), g.py(best.p[1])];
    const txt = `${plainSym(cur.x.label)} = ${fmt(best.p[0])}${cur.x.unit ? ' ' + cur.x.unit : ''} · ${plainSym(cur.y.label)} = ${fmt(best.p[1])}${cur.y.unit ? ' ' + cur.y.unit : ''}`;
    const tw = txt.length * 6.6 + 16;
    const tx = Math.min(Math.max(bx - tw / 2, 4), g.W - tw - 4);
    const ty = by - 40 < 2 ? by + 14 : by - 40;
    layer.innerHTML =
      `<line class="xh" x1="${f2(bx)}" y1="${g.T}" x2="${f2(bx)}" y2="${g.H - g.B}"/>` +
      `<circle cx="${f2(bx)}" cy="${f2(by)}" r="6" style="fill:${best.color};stroke:var(--surf);stroke-width:2.5"/>` +
      `<g class="tip"><rect x="${f2(tx)}" y="${f2(ty)}" width="${f2(tw)}" height="26" rx="10"/><text x="${f2(tx + tw / 2)}" y="${f2(ty + 17)}" text-anchor="middle">${esc(txt)}</text></g>`;
  };
  host.addEventListener('pointermove', (e) => showTip(e.clientX));
  host.addEventListener('pointerdown', (e) => showTip(e.clientX));
  host.addEventListener('pointerleave', () => {
    const layer = host.querySelector('.tip-layer');
    if (layer) layer.innerHTML = '';
  });
  return {
    update(s) {
      cur = s;
      render();
    },
  };
}

/** Simbol TeX sederhana → teks (untuk tooltip). */
function plainSym(s: string): string {
  const map: Record<string, string> = {
    '\\omega': 'ω',
    '\\theta': 'θ',
    '\\tau': 'τ',
    '\\alpha': 'α',
    '\\Delta ': 'Δ',
    '\\Delta': 'Δ',
    '\\sigma': 'σ',
    '\\varepsilon': 'ε',
    '\\epsilon': 'ε',
  };
  let t = s;
  for (const [k, v] of Object.entries(map)) t = t.split(k).join(v);
  return t.replace(/\\[a-zA-Z]+/g, '').replace(/[{}_^]/g, '');
}
