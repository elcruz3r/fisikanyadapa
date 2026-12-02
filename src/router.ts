/**
 * Hash router sederhana: `#/rotasi`, `#/rotasi/soal/rotasi-torsi-03`,
 * `#/dev/kitchen-sink`. Setiap soal punya link sendiri yang bisa dibagikan.
 */

export function parseHash(hash: string): string[] {
  return hash
    .replace(/^#\/?/, '')
    .split('?')[0]
    .split('/')
    .filter(Boolean)
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    });
}

export function href(...parts: string[]): string {
  return '#/' + parts.map(encodeURIComponent).join('/');
}

export function go(...parts: string[]): void {
  const h = href(...parts);
  if (location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = h;
}

export function currentPath(): string[] {
  return parseHash(location.hash);
}
