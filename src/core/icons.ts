/**
 * Ikon Material Symbols Rounded (outline + filled). Hanya ikon yang terdaftar
 * di scripts/gen-icons.mjs yang ikut ter-bundle.
 *
 *   icon('science')                 → outline, berubah filled bila parent aktif
 *   icon('check_circle', { filled: true })
 */
import { ICON_SVG, type IconName } from './icons.gen';
import { spriteSvg } from './sprite';

export type { IconName };

/** Pecah string SVG hasil generator jadi viewBox + isi. */
const parts = (svg: string): [string, string] => [
  /viewBox="([^"]+)"/.exec(svg)?.[1] ?? '0 0 24 24',
  svg.replace(/^\s*<svg[^>]*>/, '').replace(/<\/svg>\s*$/, ''),
];

const cache = new Map<IconName, [[string, string], [string, string]]>();

function inner(name: IconName): string {
  let p = cache.get(name);
  if (!p) {
    const [o, f] = ICON_SVG[name];
    p = [parts(o), parts(f)];
    cache.set(name, p);
  }
  return spriteSvg(`i-${name}`, ...p[0], 'o') + spriteSvg(`i-${name}-f`, ...p[1], 'fi');
}

export interface IconOpts {
  filled?: boolean;
  cls?: string;
  /** Jika diisi, ikon diberi role img + aria-label; jika tidak, ikon dekoratif. */
  label?: string;
  style?: string;
}

export function icon(name: IconName, o: IconOpts = {}): string {
  const cls = ['ms', o.filled ? 'f' : '', o.cls ?? ''].filter(Boolean).join(' ');
  const a11y = o.label ? ` role="img" aria-label="${o.label}"` : ' aria-hidden="true"';
  const st = o.style ? ` style="${o.style}"` : '';
  return `<span class="${cls}"${a11y}${st}>${inner(name)}</span>`;
}

export const ICON_NAMES = Object.keys(ICON_SVG) as IconName[];
