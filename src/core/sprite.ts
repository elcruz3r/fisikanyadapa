/**
 * Sprite SVG bersama. Path panjang (ikon, bentuk M3) ditulis sekali sebagai <symbol>
 * di dokumen; setiap pemakaian cukup `<svg><use href="#id"/></svg>`. Daftar panjang
 * seperti bank soal (ratusan kartu × beberapa ikon) jadi jauh lebih ringan di-parse.
 *
 * Warna tetap lewat CSS `fill` pada <svg> pembungkus (diwarisi isi <use>);
 * selektor `svg path` tidak menjangkau isi <use>.
 */
const NS = 'http://www.w3.org/2000/svg';
const done = new Set<string>();
let host: SVGSVGElement | null = null;

function ensure(id: string, viewBox: string, body: string): void {
  if (done.has(id) || typeof document === 'undefined' || !document.body) return;
  if (!host || !host.isConnected) {
    host = document.createElementNS(NS, 'svg');
    host.setAttribute('aria-hidden', 'true');
    host.setAttribute('focusable', 'false');
    host.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
    host.id = 'svg-sprite';
    document.body.prepend(host);
  }
  host.insertAdjacentHTML(
    'beforeend',
    `<symbol id="${id}" viewBox="${viewBox}" style="overflow:visible">${body}</symbol>`,
  );
  done.add(id);
}

/** `<svg>` yang memakai simbol `id` (dibuat bila belum ada) dengan viewBox sama. */
export function spriteSvg(id: string, viewBox: string, body: string, cls = ''): string {
  ensure(id, viewBox, body);
  const [x, y, w, h] = viewBox.split(/[\s,]+/);
  return `<svg class="${cls}" viewBox="${viewBox}" aria-hidden="true" focusable="false"><use href="#${id}" x="${x}" y="${y}" width="${w}" height="${h}"/></svg>`;
}
