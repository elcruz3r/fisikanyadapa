/**
 * Bentuk ekspresif ala M3 (cookie, clover, flower, sunny, burst, …) dari
 * kurva polar r(t) = R0 + A·cos(n(t + rot)).
 */

export function shapePath(n: number, amp: number, size = 100, rot = 0, smooth = 1): string {
  const c = size / 2;
  const R0 = (size / 2) * (1 - amp);
  const A = (size / 2) * amp;
  const N = 240;
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * Math.PI * 2;
    const k = Math.cos(n * (t + rot));
    const r = R0 + A * (smooth === 1 ? k : Math.sign(k) * Math.pow(Math.abs(k), smooth));
    pts.push((c + r * Math.cos(t)).toFixed(2) + ' ' + (c + r * Math.sin(t)).toFixed(2));
  }
  return 'M' + pts.join('L') + 'Z';
}

export const SHAPES = {
  cookie9: shapePath(9, 0.07),
  cookie12: shapePath(12, 0.05),
  clover4: shapePath(4, 0.16, 100, 0, 0.6),
  flower8: shapePath(8, 0.1),
  sunny: shapePath(16, 0.035),
  burst: shapePath(10, 0.12, 100, 0, 0.5),
  soft6: shapePath(6, 0.06),
  clover8: shapePath(8, 0.14, 100, 0, 0.55),
  pent: shapePath(5, 0.09),
  gear: shapePath(14, 0.08, 100, 0, 0.35),
} as const;

export type ShapeName = keyof typeof SHAPES;

export const BADGE_SHAPES: ShapeName[] = ['cookie9', 'flower8', 'clover4', 'soft6', 'sunny', 'pent'];

export function shapeSVG(name: ShapeName, cls = ''): string {
  return `<svg viewBox="0 0 100 100" class="${cls}" aria-hidden="true" focusable="false"><path d="${SHAPES[name]}"/></svg>`;
}
