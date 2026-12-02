/**
 * Titik masuk Motion yang dimuat malas (motion.ts → loadMotion). Hanya `animate` yang
 * diekspor ulang supaya chunk-nya tetap kecil (impor namespace `motion` utuh tidak
 * bisa di-tree-shake).
 */
export { animate } from 'motion';
