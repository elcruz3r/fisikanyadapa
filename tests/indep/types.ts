/**
 * Rumus independen: dari `params` generator → jawaban benar.
 * number (num/mc), boolean[] (bs), number[] (multi/order: indeks benar), atau null (tidak dicek nilainya).
 */
export type Indep = (p: Record<string, number>) => number | boolean[] | number[] | null;
