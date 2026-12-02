/**
 * Daftar navigasi dan pemetaan URL → view. View dimuat malas (code splitting)
 * supaya halaman awal tetap ringan.
 */
import type { IconName } from '../core/icons';
import { TOPICS, topicById, type TopicId } from '../content/topics';
import { loadQuiz, loadSearch, loadTopic } from '../content';

export interface NavItem {
  id: string;
  label: string;
  icon: IconName;
  cls: string;
  path: string[];
  /** Disembunyikan di bottom bar HP. */
  extra?: boolean;
}

export const NAV: NavItem[] = [
  { id: 'beranda', label: 'Beranda', icon: 'home', cls: 't-home', path: [] },
  ...TOPICS.map((t) => ({ id: t.id, label: t.short, icon: t.icon, cls: 't-' + t.key, path: [t.id] })),
  { id: 'kuis', label: 'Kuis', icon: 'quiz', cls: 't-kuis', path: ['kuis'] },
  { id: 'rumus', label: 'Rumus', icon: 'function', cls: 't-rum', path: ['rumus'] },
  { id: 'glosarium', label: 'Glosarium', icon: 'dictionary', cls: 't-glo', path: ['glosarium'], extra: true },
  { id: 'tabel', label: 'Tabel nilai', icon: 'table', cls: 't-tab', path: ['tabel'], extra: true },
  { id: 'progres', label: 'Progres', icon: 'monitoring', cls: 't-home', path: ['progres'], extra: true },
];

export interface ViewModule {
  /** Kembalikan true bila view sudah mengatur posisi scroll sendiri. */
  render(el: HTMLElement, path: string[]): void | boolean | Promise<void | boolean>;
  /** Navigasi di dalam halaman yang sama; kembalikan true bila sudah ditangani. */
  update?(el: HTMLElement, path: string[]): boolean;
}

export interface ViewDef {
  nav: string;
  title: string;
  icon: IconName;
  cls: string;
  load: () => Promise<ViewModule>;
}

const soon = () => import('./soon');

/** Mulai unduh konten materi bersamaan dengan modul halaman (bukan sesudahnya). */
function withTopics<T>(
  ids: readonly TopicId[],
  mod: () => Promise<T>,
  load: (id: TopicId) => Promise<unknown> = loadTopic,
): () => Promise<T> {
  return () => {
    for (const id of ids) load(id).catch(() => {}); // galat ditangani halaman
    return mod();
  };
}
const ALL = TOPICS.filter((t) => t.ready).map((t) => t.id);

/** Halaman global yang sudah dibangun. */
const GLOBAL: Record<string, () => Promise<ViewModule>> = {
  kuis: withTopics(ALL, () => import('./kuis'), loadQuiz),
  rumus: () => import('./rumus'),
  glosarium: () => import('./glosarium'),
  tabel: () => import('./tabel'),
};

export function resolveRoute(path: string[]): ViewDef {
  const [a, b] = path;
  if (!a) return { nav: 'beranda', title: 'Lab Fisika', icon: 'home', cls: 't-home', load: () => import('./home') };
  const topic = topicById(a);
  if (topic)
    return {
      nav: topic.id,
      title: topic.name,
      icon: topic.icon,
      cls: 't-' + topic.key,
      load: topic.ready ? withTopics([topic.id], () => import('./topic')) : soon,
    };
  if (a === 'cari')
    return {
      nav: '',
      title: 'Cari',
      icon: 'search',
      cls: 't-home t-cari',
      load: withTopics(ALL, () => import('./cari'), loadSearch),
    };
  if (a === 'progres')
    return {
      nav: 'progres',
      title: 'Progres',
      icon: 'monitoring',
      cls: 't-home',
      load: withTopics(ALL, () => import('./progres')),
    };
  if (a === 'dev' && b === 'kitchen-sink')
    return {
      nav: '',
      title: 'Kitchen sink',
      icon: 'construction',
      cls: 't-home',
      load: () => import('./dev/kitchen'),
    };
  const n = NAV.find((x) => x.path[0] === a);
  if (n) return { nav: n.id, title: n.label, icon: n.icon, cls: n.cls, load: GLOBAL[n.id] ?? soon };
  return { nav: '', title: 'Halaman tidak ditemukan', icon: 'help', cls: 't-home', load: () => import('./notfound') };
}
