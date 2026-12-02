/**
 * Ikon Material Symbols Rounded (outline + filled). Hanya ikon yang terdaftar
 * di scripts/gen-icons.mjs yang ikut ter-bundle.
 *
 *   icon('science')                 → outline, berubah filled bila parent aktif
 *   icon('check_circle', { filled: true })
 */
import { ICON_SVG, type IconName } from './icons.gen';

export type { IconName };

const prep = (svg: string, cls: string) =>
  svg.replace(/<svg[^>]*?(viewBox="[^"]+")[^>]*>/, `<svg class="${cls}" $1 aria-hidden="true" focusable="false">`);

const cache = new Map<IconName, string>();

function inner(name: IconName): string {
  let s = cache.get(name);
  if (!s) {
    const [o, f] = ICON_SVG[name];
    s = prep(o, 'o') + prep(f, 'fi');
    cache.set(name, s);
  }
  return s;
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
