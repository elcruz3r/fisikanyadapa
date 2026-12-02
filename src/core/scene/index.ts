/**
 * Scene renderer: DSL deklaratif → SVG untuk diagram fisika.
 * Koordinat dunia (meter, sumbu y ke atas); ketebalan garis dan ukuran label
 * dalam piksel layar supaya konsisten di semua skala.
 *
 *   scene({ items: [
 *     { t: 'rod', a: [0, 0], b: [4, 0], mass: true },
 *     { t: 'pivot', p: [0, 0], kind: 'engsel' },
 *     { t: 'force', at: [4, 0], vec: [0, -1.5], kind: 'F', label: '\\va{F}' },
 *   ]})
 *
 * Gaya, lengan momen, dan busur torsi masuk lapisan FBD (`.fbd`) yang bisa
 * disembunyikan/ditampilkan tanpa render ulang.
 */
import { tex } from '../tex';
import { esc } from '../dom';
import { add, DEG, dir, footOnLine, len, mul, perp, sub, unit, inclineGeom, type V2 } from './geom';

export type { V2 } from './geom';
export * as geom from './geom';

export type ForceKind = 'F' | 'w' | 'N' | 'f' | 'T' | 'v' | 'a';

export type SceneItem =
  | { t: 'rod'; a: V2; b: V2; w?: number; mass?: boolean; label?: string; tint?: boolean }
  | { t: 'pivot'; p: V2; kind?: 'engsel' | 'tumpu' | 'poros'; label?: string }
  | { t: 'floor'; y: number; x0?: number; x1?: number; rough?: boolean; label?: string }
  | { t: 'ceiling'; y: number; x0?: number; x1?: number }
  | { t: 'wall'; x: number; y0?: number; y1?: number; side?: 'left' | 'right'; rough?: boolean }
  | { t: 'incline'; a: V2; base: number; angle: number; flip?: boolean; rough?: boolean; showAngle?: boolean }
  | { t: 'pulley'; c: V2; r: number; kind?: 'pejal' | 'cincin'; rot?: number; hang?: V2; label?: string }
  | { t: 'rope'; pts: V2[]; label?: string }
  | { t: 'block'; c: V2; w: number; h: number; rot?: number; label?: string; tint?: boolean }
  | {
      t: 'disk';
      c: V2;
      r: number;
      kind?: 'silinder' | 'cincin' | 'bola' | 'bola-berongga';
      rot?: number;
      label?: string;
    }
  | { t: 'spring'; a: V2; b: V2; coils?: number; width?: number; label?: string }
  | { t: 'force'; at: V2; vec: V2; kind?: ForceKind; label?: string; dashed?: boolean; tail?: boolean }
  | { t: 'moment-arm'; pivot: V2; line: [V2, V2]; label?: string }
  | { t: 'torque-arc'; c: V2; r: number; dir: 1 | -1; label?: string; start?: number; sweep?: number }
  | { t: 'angle'; c: V2; from: number | V2; to: number | V2; label?: string; r?: number }
  | { t: 'dim'; a: V2; b: V2; label?: string; off?: number }
  | { t: 'cg'; p: V2; label?: string }
  | { t: 'shape'; pts?: V2[]; circle?: [V2, number]; hole?: boolean; tint?: boolean; label?: string }
  | { t: 'point'; p: V2; label?: string; color?: string }
  | { t: 'line'; a: V2; b: V2; dash?: boolean; color?: string; width?: number }
  | { t: 'label'; p: V2; tex: string; color?: string; size?: number }
  | { t: 'person'; p: V2; h: number; label?: string };

export interface SceneHandle {
  id: string;
  p: V2;
  label: string;
}

export interface SceneSpec {
  items: SceneItem[];
  /** Jangkauan dunia [x0, x1, y0, y1]; otomatis bila kosong. */
  r?: [number, number, number, number];
  /** Lebar viewBox dalam piksel (default 480). */
  w?: number;
  aria?: string;
  grid?: boolean;
  handles?: SceneHandle[];
}

export const FORCE_COLOR: Record<ForceKind | 'tau' | 'arm', string> = {
  F: 'var(--fF)',
  w: 'var(--fW)',
  N: 'var(--fN)',
  f: 'var(--ff)',
  T: 'var(--fT)',
  v: 'var(--fv)',
  a: 'var(--fa)',
  tau: 'var(--c)',
  arm: 'var(--arm)',
};

export const FORCE_NAME: Record<ForceKind | 'tau' | 'arm', string> = {
  F: 'Gaya',
  w: 'Gaya berat',
  N: 'Gaya normal',
  f: 'Gaya gesek',
  T: 'Tegangan tali',
  v: 'Kecepatan',
  a: 'Percepatan',
  tau: 'Torsi',
  arm: 'Lengan momen',
};

interface Ctx {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  u: number;
  W: number;
  H: number;
  sx: (x: number) => number;
  sy: (y: number) => number;
  P: (p: V2) => [number, number];
}

const f2 = (n: number) => (Math.round(n * 100) / 100).toString();

/* ---------- primitif SVG ---------- */

/** Label: KaTeX lewat foreignObject; teks biasa bila label tidak berisi perintah TeX. */
export function svgLabel(x: number, y: number, src: string, color = 'var(--on)', size = 15): string {
  const isTex = /[\\^_{}]/.test(src);
  if (!isTex) {
    return `<text x="${f2(x)}" y="${f2(y + size * 0.35)}" text-anchor="middle" style="fill:${color};font-size:${size}px">${esc(src)}</text>`;
  }
  const W = 200;
  const H = 48;
  return (
    `<foreignObject class="lab-fo" x="${f2(x - W / 2)}" y="${f2(y - H / 2)}" width="${W}" height="${H}">` +
    `<div xmlns="http://www.w3.org/1999/xhtml" class="lab-in" style="color:${color};font-size:${size}px"><span>${tex(src)}</span></div>` +
    `</foreignObject>`
  );
}

/** Panah dari (x1,y1) ke (x2,y2) dalam piksel. */
export function svgArrow(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  sw = 3,
  head = 12,
  dash = false,
): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const L = Math.hypot(dx, dy);
  if (L < 1) return '';
  const ux = dx / L;
  const uy = dy / L;
  const h = Math.min(head, L * 0.6);
  const bx = x2 - ux * h;
  const by = y2 - uy * h;
  const hw = h * 0.42;
  const da = dash ? ' stroke-dasharray="7 5"' : '';
  return (
    `<line x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(bx + ux * 1.5)}" y2="${f2(by + uy * 1.5)}" style="stroke:${color};stroke-width:${sw}" stroke-linecap="round"${da}/>` +
    `<path d="M${f2(x2)} ${f2(y2)}L${f2(bx - uy * hw)} ${f2(by + ux * hw)}L${f2(bx + uy * hw)} ${f2(by - ux * hw)}Z" style="fill:${color}"/>`
  );
}

function hatchAlong(c: Ctx, a: V2, b: V2, side: V2, step = 11, lenPx = 9): string {
  // garis arsir miring di sisi `side` (vektor satuan dunia) sepanjang a→b
  const [ax, ay] = c.P(a);
  const [bx, by] = c.P(b);
  const L = Math.hypot(bx - ax, by - ay);
  const n = Math.max(1, Math.floor(L / step));
  const ux = (bx - ax) / L;
  const uy = (by - ay) / L;
  const sx = side[0];
  const sy = -side[1];
  let out = '';
  for (let i = 0; i <= n; i++) {
    const px = ax + ux * i * step;
    const py = ay + uy * i * step;
    out += `<line class="hatch" x1="${f2(px)}" y1="${f2(py)}" x2="${f2(px + (sx - ux) * lenPx * 0.75)}" y2="${f2(py + (sy - uy) * lenPx * 0.75)}"/>`;
  }
  return out;
}

function cgSymbol(x: number, y: number, r = 7): string {
  return (
    `<g><circle cx="${f2(x)}" cy="${f2(y)}" r="${r}" style="fill:var(--surf);stroke:var(--on);stroke-width:1.6"/>` +
    `<path d="M${f2(x)} ${f2(y)}L${f2(x + r)} ${f2(y)}A${r} ${r} 0 0 1 ${f2(x)} ${f2(y + r)}Z" style="fill:var(--on)"/>` +
    `<path d="M${f2(x)} ${f2(y)}L${f2(x - r)} ${f2(y)}A${r} ${r} 0 0 1 ${f2(x)} ${f2(y - r)}Z" style="fill:var(--on)"/></g>`
  );
}

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number): string {
  // sudut dalam derajat dunia (CCW); layar y terbalik
  const p0 = [cx + r * Math.cos(a0 * DEG), cy - r * Math.sin(a0 * DEG)];
  const p1 = [cx + r * Math.cos(a1 * DEG), cy - r * Math.sin(a1 * DEG)];
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const sweep = a1 > a0 ? 0 : 1;
  return `M${f2(p0[0])} ${f2(p0[1])}A${f2(r)} ${f2(r)} 0 ${large} ${sweep} ${f2(p1[0])} ${f2(p1[1])}`;
}

const angOf = (v: number | V2, c: V2): number =>
  typeof v === 'number' ? v : Math.atan2(v[1] - c[1], v[0] - c[0]) / DEG;

/* ---------- jangkauan otomatis ---------- */

function autoRange(items: SceneItem[], pad = 0.6): [number, number, number, number] {
  const xs: number[] = [];
  const ys: number[] = [];
  const addp = (p: V2) => {
    xs.push(p[0]);
    ys.push(p[1]);
  };
  for (const it of items) {
    switch (it.t) {
      case 'rod':
      case 'line':
      case 'spring':
      case 'dim':
        addp(it.a);
        addp(it.b);
        break;
      case 'pivot':
      case 'cg':
      case 'point':
      case 'label':
        addp(it.p);
        break;
      case 'person':
        addp(it.p);
        addp([it.p[0], it.p[1] + it.h]);
        break;
      case 'block':
        addp([it.c[0] - it.w / 2, it.c[1] - it.h / 2]);
        addp([it.c[0] + it.w / 2, it.c[1] + it.h / 2]);
        break;
      case 'disk':
      case 'pulley':
        addp([it.c[0] - it.r, it.c[1] - it.r]);
        addp([it.c[0] + it.r, it.c[1] + it.r]);
        if (it.t === 'pulley' && it.hang) addp(it.hang);
        break;
      case 'rope':
        it.pts.forEach(addp);
        break;
      case 'force':
        addp(it.at);
        addp(add(it.at, it.vec));
        break;
      case 'shape':
        it.pts?.forEach(addp);
        if (it.circle) {
          const [c, r] = it.circle;
          addp([c[0] - r, c[1] - r]);
          addp([c[0] + r, c[1] + r]);
        }
        break;
      case 'incline': {
        const g = inclineGeom(it.a, it.base, it.angle, it.flip);
        addp(g.low);
        addp(g.top);
        addp(g.corner);
        break;
      }
      case 'torque-arc':
        addp([it.c[0] - it.r, it.c[1] - it.r]);
        addp([it.c[0] + it.r, it.c[1] + it.r]);
        break;
      case 'moment-arm':
        addp(it.pivot);
        addp(footOnLine(it.pivot, ...it.line));
        break;
      default:
        break;
    }
  }
  if (!xs.length) return [-1, 1, -1, 1];
  let x0 = Math.min(...xs) - pad;
  let x1 = Math.max(...xs) + pad;
  let y0 = Math.min(...ys) - pad;
  let y1 = Math.max(...ys) + pad;
  // rasio aspek wajar (tidak terlalu pipih)
  const w = x1 - x0;
  const h = y1 - y0;
  if (h < w * 0.35) {
    const m = (w * 0.35 - h) / 2;
    y0 -= m;
    y1 += m;
  }
  if (w < h * 0.6) {
    const m = (h * 0.6 - w) / 2;
    x0 -= m;
    x1 += m;
  }
  return [x0, x1, y0, y1];
}

/* ---------- render ---------- */

function renderItem(c: Ctx, it: SceneItem, fbd: string[], top: string[]): string {
  const P = c.P;
  switch (it.t) {
    case 'rod': {
      const [ax, ay] = P(it.a);
      const [bx, by] = P(it.b);
      const w = it.w ?? 12;
      let s = `<line x1="${f2(ax)}" y1="${f2(ay)}" x2="${f2(bx)}" y2="${f2(by)}" style="stroke:var(--onv);stroke-width:${w + 3}" stroke-linecap="round"/>`;
      s += `<line x1="${f2(ax)}" y1="${f2(ay)}" x2="${f2(bx)}" y2="${f2(by)}" style="stroke:${it.tint ? 'color-mix(in srgb,var(--c) 35%,var(--surf))' : 'var(--s3)'};stroke-width:${w}" stroke-linecap="round"/>`;
      const mid: [number, number] = [(ax + bx) / 2, (ay + by) / 2];
      if (it.mass) top.push(cgSymbol(mid[0], mid[1], 6));
      if (it.label) {
        const n = unit(perp(sub(it.b, it.a)));
        top.push(svgLabel(mid[0] + n[0] * (w + 14), mid[1] - n[1] * (w + 14), it.label));
      }
      return s;
    }
    case 'pivot': {
      const [x, y] = P(it.p);
      const k = it.kind ?? 'engsel';
      let s = '';
      if (k === 'tumpu') {
        s += `<path d="M${f2(x)} ${f2(y + 2)}L${f2(x - 13)} ${f2(y + 24)}L${f2(x + 13)} ${f2(y + 24)}Z" style="fill:var(--s4);stroke:var(--onv);stroke-width:2" stroke-linejoin="round"/>`;
        s += `<line class="surf" x1="${f2(x - 20)}" y1="${f2(y + 24)}" x2="${f2(x + 20)}" y2="${f2(y + 24)}"/>`;
        for (let i = -18; i <= 14; i += 8)
          s += `<line class="hatch" x1="${f2(x + i)}" y1="${f2(y + 25)}" x2="${f2(x + i - 6)}" y2="${f2(y + 32)}"/>`;
      } else if (k === 'poros') {
        s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="6" style="fill:var(--on)"/><circle cx="${f2(x)}" cy="${f2(y)}" r="2.2" style="fill:var(--surf)"/>`;
      } else {
        s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="7.5" style="fill:var(--surf);stroke:var(--on);stroke-width:2.2"/><circle cx="${f2(x)}" cy="${f2(y)}" r="2.6" style="fill:var(--on)"/>`;
      }
      if (it.label) top.push(svgLabel(x - 16, y - 16, it.label));
      top.push(s);
      return '';
    }
    case 'floor':
    case 'ceiling': {
      const x0 = it.x0 ?? c.x0;
      const x1 = it.x1 ?? c.x1;
      const a: V2 = [x0, it.y];
      const b: V2 = [x1, it.y];
      const [ax, ay] = P(a);
      const [bx] = P(b);
      const down = it.t === 'floor';
      const rough = it.t === 'floor' ? it.rough : true;
      let s = `<rect x="${f2(ax)}" y="${f2(down ? ay : ay - 10)}" width="${f2(bx - ax)}" height="10" style="fill:var(--s2)"/>`;
      if (rough) s += hatchAlong(c, a, b, down ? [0, -1] : [0, 1]);
      s += `<line class="surf" x1="${f2(ax)}" y1="${f2(ay)}" x2="${f2(bx)}" y2="${f2(ay)}"/>`;
      if (it.t === 'floor' && it.label) top.push(svgLabel(bx - 40, ay + 22, it.label, 'var(--onv)', 13));
      return s;
    }
    case 'wall': {
      const y0 = it.y0 ?? c.y0;
      const y1 = it.y1 ?? c.y1;
      const a: V2 = [it.x, y0];
      const b: V2 = [it.x, y1];
      const [ax, ay] = P(a);
      const [, by] = P(b);
      const left = (it.side ?? 'left') === 'left';
      let s = `<rect x="${f2(left ? ax - 10 : ax)}" y="${f2(by)}" width="10" height="${f2(ay - by)}" style="fill:var(--s2)"/>`;
      if (it.rough ?? true) s += hatchAlong(c, b, a, left ? [-1, 0] : [1, 0]);
      s += `<line class="surf" x1="${f2(ax)}" y1="${f2(ay)}" x2="${f2(ax)}" y2="${f2(by)}"/>`;
      return s;
    }
    case 'incline': {
      const g = inclineGeom(it.a, it.base, it.angle, it.flip);
      const pts = [g.low, g.top, g.corner].map(P);
      let s = `<path d="M${pts.map((p) => f2(p[0]) + ' ' + f2(p[1])).join('L')}Z" style="fill:var(--s2);stroke:var(--onv);stroke-width:2" stroke-linejoin="round"/>`;
      if (it.rough) s += hatchAlong(c, g.low, g.top, mul(g.normal, -1) as V2, 12, 8);
      if (it.showAngle ?? true) {
        const [lx, ly] = P(g.low);
        const a0 = it.flip ? 180 - it.angle : 0;
        const a1 = it.flip ? 180 : it.angle;
        s += `<path d="${arcPath(lx, ly, 34, a0, a1)}" style="fill:none;stroke:var(--onv);stroke-width:1.6"/>`;
        const am = ((a0 + a1) / 2) * DEG;
        top.push(svgLabel(lx + Math.cos(am) * 50, ly - Math.sin(am) * 50, '\\theta', 'var(--onv)', 14));
      }
      return s;
    }
    case 'pulley': {
      const [x, y] = P(it.c);
      const r = it.r * c.u;
      let s = '';
      if (it.hang) {
        const [hx, hy] = P(it.hang);
        s += `<line x1="${f2(x)}" y1="${f2(y)}" x2="${f2(hx)}" y2="${f2(hy)}" style="stroke:var(--onv);stroke-width:3"/>`;
      }
      if ((it.kind ?? 'pejal') === 'pejal') {
        s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" class="body-c"/>`;
      } else {
        s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r - 3)}" style="fill:none;stroke:var(--c);stroke-width:6"/>`;
        s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" style="fill:none;stroke:var(--onv);stroke-width:1.5"/>`;
      }
      const rot = it.rot ?? 0;
      for (let k = 0; k < 3; k++) {
        const a = rot + (k * 2 * Math.PI) / 3;
        s += `<line x1="${f2(x)}" y1="${f2(y)}" x2="${f2(x + Math.cos(a) * (r - 4))}" y2="${f2(y - Math.sin(a) * (r - 4))}" style="stroke:var(--c);stroke-width:2;opacity:.7"/>`;
      }
      s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="4" style="fill:var(--on)"/>`;
      if (it.label) top.push(svgLabel(x + r + 18, y - r * 0.6, it.label));
      return s;
    }
    case 'rope': {
      const d = it.pts.map((p, i) => (i ? 'L' : 'M') + P(p).map(f2).join(' ')).join('');
      if (it.label && it.pts.length > 1) {
        const m = P([(it.pts[0][0] + it.pts[1][0]) / 2, (it.pts[0][1] + it.pts[1][1]) / 2]);
        top.push(svgLabel(m[0] + 16, m[1], it.label, 'var(--onv)', 13));
      }
      return `<path class="rope" d="${d}"/>`;
    }
    case 'block': {
      const [x, y] = P(it.c);
      const w = it.w * c.u;
      const h = it.h * c.u;
      const rot = it.rot ? ` transform="rotate(${f2(-it.rot)} ${f2(x)} ${f2(y)})"` : '';
      const s = `<rect x="${f2(x - w / 2)}" y="${f2(y - h / 2)}" width="${f2(w)}" height="${f2(h)}" rx="5" class="${it.tint === false ? 'body' : 'body-c'}"${rot}/>`;
      if (it.label) top.push(svgLabel(x, y, it.label, 'var(--on)', 15));
      return s;
    }
    case 'disk': {
      const [x, y] = P(it.c);
      const r = it.r * c.u;
      const k = it.kind ?? 'silinder';
      let s = '';
      if (k === 'cincin' || k === 'bola-berongga') {
        s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r - 3.5)}" style="fill:${k === 'bola-berongga' ? 'color-mix(in srgb,var(--c) 10%,var(--surf))' : 'none'};stroke:var(--c);stroke-width:7"/>`;
      } else {
        s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" class="body-c"/>`;
      }
      if (k === 'bola' || k === 'bola-berongga')
        s += `<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(r * 0.98)}" ry="${f2(r * 0.32)}" style="fill:none;stroke:var(--c);stroke-width:1.2;opacity:.6"/>`;
      const rot = it.rot ?? 0;
      s += `<line x1="${f2(x)}" y1="${f2(y)}" x2="${f2(x + Math.cos(rot) * r * 0.92)}" y2="${f2(y - Math.sin(rot) * r * 0.92)}" style="stroke:var(--on);stroke-width:2.4" stroke-linecap="round"/>`;
      s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="3" style="fill:var(--on)"/>`;
      if (it.label) top.push(svgLabel(x, y - r - 14, it.label));
      return s;
    }
    case 'spring': {
      const n = it.coils ?? 10;
      const wpx = it.width ?? 12;
      const [ax, ay] = P(it.a);
      const [bx, by] = P(it.b);
      const L = Math.hypot(bx - ax, by - ay);
      if (L < 2) return '';
      const ux = (bx - ax) / L;
      const uy = (by - ay) / L;
      const nx = -uy;
      const ny = ux;
      const lead = Math.min(10, L * 0.1);
      const body = L - 2 * lead;
      let d = `M${f2(ax)} ${f2(ay)}L${f2(ax + ux * lead)} ${f2(ay + uy * lead)}`;
      const segs = n * 2;
      for (let i = 1; i < segs; i++) {
        const t = lead + (body * i) / segs;
        const side = i % 2 ? 1 : -1;
        d += `L${f2(ax + ux * t + nx * wpx * side)} ${f2(ay + uy * t + ny * wpx * side)}`;
      }
      d += `L${f2(bx - ux * lead)} ${f2(by - uy * lead)}L${f2(bx)} ${f2(by)}`;
      if (it.label)
        top.push(
          svgLabel((ax + bx) / 2 + nx * (wpx + 18), (ay + by) / 2 + ny * (wpx + 18), it.label, 'var(--onv)', 14),
        );
      return `<path class="spring" d="${d}"/>`;
    }
    case 'force': {
      const k = it.kind ?? 'F';
      const col = FORCE_COLOR[k];
      const [x1, y1] = P(it.at);
      const tip = add(it.at, it.vec);
      const [x2, y2] = P(tip);
      let s = svgArrow(x1, y1, x2, y2, col, k === 'v' || k === 'a' ? 2.6 : 3.2, 12, it.dashed);
      if (it.tail ?? true) s = `<circle cx="${f2(x1)}" cy="${f2(y1)}" r="3.2" style="fill:${col}"/>` + s;
      if (it.label) {
        const u = unit(it.vec);
        s += svgLabel(x2 + u[0] * 16, y2 - u[1] * 16, it.label, col, 15);
      }
      fbd.push(s);
      return '';
    }
    case 'moment-arm': {
      const foot = footOnLine(it.pivot, it.line[0], it.line[1]);
      const [px, py] = P(it.pivot);
      const [fx, fy] = P(foot);
      const [l0x, l0y] = P(it.line[0]);
      const [l1x, l1y] = P(it.line[1]);
      let s = '';
      // perpanjangan garis kerja gaya
      const ext = (q: V2) => {
        const [qx, qy] = P(q);
        return `<line x1="${f2(qx)}" y1="${f2(qy)}" x2="${f2(fx)}" y2="${f2(fy)}" style="stroke:var(--arm);stroke-width:1.2;stroke-dasharray:3 4"/>`;
      };
      s += ext(it.line[0]);
      if (Math.hypot(l1x - fx, l1y - fy) > Math.hypot(l0x - fx, l0y - fy)) s += ext(it.line[1]);
      s += `<line class="arm" x1="${f2(px)}" y1="${f2(py)}" x2="${f2(fx)}" y2="${f2(fy)}"/>`;
      // tanda siku
      const L = Math.hypot(fx - px, fy - py);
      if (L > 14) {
        const ux = (px - fx) / L;
        const uy = (py - fy) / L;
        const vx = -uy;
        const vy = ux;
        const m = 8;
        s += `<path d="M${f2(fx + ux * m)} ${f2(fy + uy * m)}L${f2(fx + ux * m + vx * m)} ${f2(fy + uy * m + vy * m)}L${f2(fx + vx * m)} ${f2(fy + vy * m)}" style="fill:none;stroke:var(--arm);stroke-width:1.4"/>`;
        if (it.label) {
          const nx = -uy;
          const ny = ux;
          s += svgLabel((px + fx) / 2 + nx * 14, (py + fy) / 2 + ny * 14, it.label, 'var(--arm)', 14);
        }
      }
      fbd.push(s);
      return '';
    }
    case 'torque-arc': {
      const [x, y] = P(it.c);
      const r = it.r * c.u;
      const start = it.start ?? 200;
      const sweep = (it.sweep ?? 250) * it.dir;
      const a1 = start + sweep;
      let s = `<path d="${arcPath(x, y, r, start, a1 - 10 * it.dir)}" style="fill:none;stroke:var(--c);stroke-width:2.6" stroke-linecap="round"/>`;
      // kepala panah tangensial di ujung busur
      const e = [x + r * Math.cos(a1 * DEG), y - r * Math.sin(a1 * DEG)];
      const tdir = it.dir > 0 ? [-Math.sin(a1 * DEG), -Math.cos(a1 * DEG)] : [Math.sin(a1 * DEG), Math.cos(a1 * DEG)];
      s += svgArrow(e[0] - tdir[0] * 12, e[1] - tdir[1] * 12, e[0], e[1], 'var(--c)', 2.6, 11);
      if (it.label) {
        const am = (start + sweep / 2) * DEG;
        s += svgLabel(x + Math.cos(am) * (r + 18), y - Math.sin(am) * (r + 18), it.label, 'var(--c)', 15);
      }
      fbd.push(s);
      return '';
    }
    case 'angle': {
      const [x, y] = P(it.c);
      const r = it.r ?? 30;
      let a0 = angOf(it.from, it.c);
      let a1 = angOf(it.to, it.c);
      while (a1 - a0 > 180) a1 -= 360;
      while (a0 - a1 > 180) a1 += 360;
      if (a1 < a0) [a0, a1] = [a1, a0];
      const s = `<path d="${arcPath(x, y, r, a0, a1)}" style="fill:none;stroke:var(--onv);stroke-width:1.6"/>`;
      if (it.label) {
        const am = ((a0 + a1) / 2) * DEG;
        top.push(svgLabel(x + Math.cos(am) * (r + 14), y - Math.sin(am) * (r + 14), it.label, 'var(--onv)', 14));
      }
      return s;
    }
    case 'dim': {
      const [ax, ay] = P(it.a);
      const [bx, by] = P(it.b);
      const L = Math.hypot(bx - ax, by - ay);
      if (L < 2) return '';
      const off = it.off ?? 22;
      const nx = (by - ay) / L;
      const ny = -(bx - ax) / L;
      const o = (x: number, y: number): [number, number] => [x + nx * off, y + ny * off];
      const [a2x, a2y] = o(ax, ay);
      const [b2x, b2y] = o(bx, by);
      let s = `<line class="dim" x1="${f2(ax + nx * 4)}" y1="${f2(ay + ny * 4)}" x2="${f2(a2x + nx * 5)}" y2="${f2(a2y + ny * 5)}"/>`;
      s += `<line class="dim" x1="${f2(bx + nx * 4)}" y1="${f2(by + ny * 4)}" x2="${f2(b2x + nx * 5)}" y2="${f2(b2y + ny * 5)}"/>`;
      s += svgArrow((a2x + b2x) / 2, (a2y + b2y) / 2, a2x, a2y, 'var(--ol)', 1.3, 8);
      s += svgArrow((a2x + b2x) / 2, (a2y + b2y) / 2, b2x, b2y, 'var(--ol)', 1.3, 8);
      if (it.label)
        top.push(svgLabel((a2x + b2x) / 2 + nx * 13, (a2y + b2y) / 2 + ny * 13, it.label, 'var(--onv)', 13.5));
      return s;
    }
    case 'cg': {
      const [x, y] = P(it.p);
      top.push(cgSymbol(x, y));
      if (it.label) top.push(svgLabel(x + 18, y - 14, it.label, 'var(--on)', 14));
      return '';
    }
    case 'shape': {
      let s = '';
      const cls = it.hole ? '' : it.tint === false ? 'body' : 'body-c';
      const style = it.hole ? ' style="fill:var(--surf);stroke:var(--onv);stroke-width:1.8;stroke-dasharray:6 4"' : '';
      if (it.pts) {
        const d = it.pts.map((p, i) => (i ? 'L' : 'M') + P(p).map(f2).join(' ')).join('') + 'Z';
        s += `<path d="${d}" class="${cls}"${style}/>`;
      }
      if (it.circle) {
        const [cc, r] = it.circle;
        const [x, y] = P(cc);
        s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r * c.u)}" class="${cls}"${style}/>`;
      }
      if (it.label) {
        const at = it.circle ? it.circle[0] : it.pts![0];
        const [x, y] = P(at);
        top.push(svgLabel(x + 12, y - 12, it.label, 'var(--onv)', 13));
      }
      return s;
    }
    case 'point': {
      const [x, y] = P(it.p);
      const col = it.color ?? 'var(--on)';
      if (it.label) top.push(svgLabel(x + 12, y - 12, it.label, col, 14));
      return `<circle cx="${f2(x)}" cy="${f2(y)}" r="4.5" style="fill:${col}"/>`;
    }
    case 'line': {
      const [ax, ay] = P(it.a);
      const [bx, by] = P(it.b);
      const da = it.dash ? ' stroke-dasharray="6 5"' : '';
      return `<line x1="${f2(ax)}" y1="${f2(ay)}" x2="${f2(bx)}" y2="${f2(by)}" style="stroke:${it.color ?? 'var(--onv)'};stroke-width:${it.width ?? 2}"${da}/>`;
    }
    case 'label': {
      const [x, y] = P(it.p);
      top.push(svgLabel(x, y, it.tex, it.color ?? 'var(--on)', it.size ?? 15));
      return '';
    }
    case 'person': {
      const [x, y] = P(it.p);
      const h = it.h * c.u;
      const hr = h * 0.11;
      const col = 'var(--on)';
      const neck = y - h * 0.78;
      const hip = y - h * 0.45;
      let s = `<circle cx="${f2(x)}" cy="${f2(y - h + hr)}" r="${f2(hr)}" style="fill:none;stroke:${col};stroke-width:2.4"/>`;
      s += `<path d="M${f2(x)} ${f2(neck)}L${f2(x)} ${f2(hip)}M${f2(x)} ${f2(hip)}L${f2(x - h * 0.12)} ${f2(y)}M${f2(x)} ${f2(hip)}L${f2(x + h * 0.12)} ${f2(y)}M${f2(x - h * 0.16)} ${f2(neck + h * 0.2)}L${f2(x)} ${f2(neck + h * 0.04)}L${f2(x + h * 0.16)} ${f2(neck + h * 0.2)}" style="fill:none;stroke:${col};stroke-width:2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (it.label) top.push(svgLabel(x + h * 0.3, y - h * 0.9, it.label, 'var(--onv)', 13));
      return s;
    }
  }
}

let sceneId = 0;

export function scene(spec: SceneSpec): string {
  const [x0, x1, y0, y1] = spec.r ?? autoRange(spec.items);
  const W = spec.w ?? 480;
  const u = W / (x1 - x0);
  const H = Math.max(80, Math.round((y1 - y0) * u));
  const sx = (x: number) => (x - x0) * u;
  const sy = (y: number) => (y1 - y) * u;
  const c: Ctx = { x0, x1, y0, y1, u, W, H, sx, sy, P: (p) => [sx(p[0]), sy(p[1])] };
  const id = 'sc' + ++sceneId;
  const fbd: string[] = [];
  const top: string[] = [];
  let body = '';
  if (spec.grid) {
    const step = niceStep((x1 - x0) / 10);
    for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step)
      body += `<line class="gridl" x1="${f2(sx(x))}" y1="0" x2="${f2(sx(x))}" y2="${H}"/>`;
    for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step)
      body += `<line class="gridl" x1="0" y1="${f2(sy(y))}" x2="${W}" y2="${f2(sy(y))}"/>`;
  }
  for (const it of spec.items) body += renderItem(c, it, fbd, top);
  const handles = (spec.handles ?? [])
    .map((h) => {
      const [x, y] = c.P(h.p);
      return `<circle class="handle" tabindex="0" role="slider" aria-label="${esc(h.label)}" aria-valuetext="(${h.p.map((v) => v.toFixed(2).replace('.', ',')).join('; ')})" data-h="${esc(h.id)}" cx="${f2(x)}" cy="${f2(y)}" r="13"/>`;
    })
    .join('');
  const aria = esc(spec.aria ?? 'Diagram fisika');
  return (
    `<svg class="scene" id="${id}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}" data-r="${x0},${x1},${y0},${y1}" data-u="${u}">` +
    `<title>${aria}</title>` +
    `<rect width="${W}" height="${H}" style="fill:var(--surf)"/>` +
    `<g class="bodies">${body}</g><g class="tops">${top.join('')}</g><g class="fbd">${fbd.join('')}</g><g class="handles">${handles}</g></svg>`
  );
}

function niceStep(raw: number): number {
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

/** Legenda warna gaya yang muncul di spec. */
export function sceneLegend(spec: SceneSpec): string {
  const kinds = new Set<keyof typeof FORCE_COLOR>();
  for (const it of spec.items) {
    if (it.t === 'force') kinds.add(it.kind ?? 'F');
    if (it.t === 'moment-arm') kinds.add('arm');
    if (it.t === 'torque-arc') kinds.add('tau');
  }
  if (!kinds.size) return '';
  const order: (keyof typeof FORCE_COLOR)[] = ['F', 'w', 'N', 'f', 'T', 'v', 'a', 'arm', 'tau'];
  return `<div class="legend">${order
    .filter((k) => kinds.has(k))
    .map(
      (k) =>
        `<span><i class="${k === 'arm' ? 'dash' : ''}" style="background:${FORCE_COLOR[k]}"></i>${FORCE_NAME[k]}</span>`,
    )
    .join('')}</div>`;
}

/** Konversi posisi pointer → koordinat dunia (memperhitungkan zoom/pan viewBox). */
export function toWorld(svg: SVGSVGElement, clientX: number, clientY: number): V2 {
  const [x0, , , y1] = (svg.dataset.r ?? '0,1,0,1').split(',').map(Number);
  const u = Number(svg.dataset.u ?? 1);
  const ctm = svg.getScreenCTM();
  if (!ctm) return [0, 0];
  const pt = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
  return [x0 + pt.x / u, y1 - pt.y / u];
}

// Re-ekspor util yang sering dipakai konten
export { dir, len, inclineGeom };
