/**
 * Pemeriksa grid top bar HP (revisi #4 §1): setiap kontrol di dalam padding samping, tinggi
 * tepat sebesar kontrol, dan bar tidak menutupi konten pertama pada scrollY = 0.
 * Fungsi murni (kotak palsu di test, kotak asli di QA peramban).
 */
export interface Box {
  name: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export function gridIssues(
  ctls: Box[],
  vw: number,
  barBottom: number,
  firstContentTop: number,
  pad = 16,
  ctl = 44,
  tol = 0.5,
): string[] {
  const out: string[] = [];
  for (const b of ctls) {
    if (b.left < pad - tol) out.push(`${b.name}: keluar padding kiri (${b.left})`);
    if (b.right > vw - pad + tol) out.push(`${b.name}: keluar padding kanan (${b.right})`);
    if (Math.abs(b.bottom - b.top - ctl) > tol) out.push(`${b.name}: tinggi ${b.bottom - b.top} ≠ ${ctl}`);
  }
  if (firstContentTop < barBottom - tol) out.push(`konten tertutup bar (${firstContentTop} < ${barBottom})`);
  return out;
}
