/**
 * Bottom bar HP (revisi #4 §3e): dua keadaan yang jelas.
 * - diam   : kapsul 48 px, ikon saja (label tetap di DOM sebagai teks tersembunyi);
 * - interaksi: kapsul 64 px, ikon + label. Masuk seketika saat pointerdown / fokus keyboard,
 *   bertahan selama ditekan/diseret, lalu LINGER ms setelah dilepas sebelum kembali diam.
 * Menggulir tidak mengubah keadaan (bar tidak pernah disembunyikan).
 */
export const BB_REST = 48;
export const BB_OPEN = 64;
export const BB_INSET = 4;
export const LINGER = 1200;

export type BBEvent = 'down' | 'up' | 'focus' | 'blur' | 'tick';
export interface BBState {
  s: 'rest' | 'active' | 'linger';
  /** linger: kembali diam pada waktu ini */
  until: number;
}

export const BB_START: BBState = { s: 'rest', until: 0 };

export function bottomBarState(prev: BBState, ev: BBEvent, t: number): BBState {
  switch (ev) {
    case 'down':
    case 'focus':
      return { s: 'active', until: 0 };
    case 'up':
    case 'blur':
      return prev.s === 'rest' ? prev : { s: 'linger', until: t + LINGER };
    case 'tick':
      return prev.s === 'linger' && t >= prev.until ? BB_START : prev;
  }
}

/** keadaan terlihat melebar (label tampak) */
export const bbOpen = (st: BBState): boolean => st.s !== 'rest';
