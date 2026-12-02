/// <reference types="vitest/config" />
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/** File di public/ yang ikut disimpan untuk offline. */
const PUBLIC_PRECACHE = ['/manifest.webmanifest', '/favicon.svg', '/icon-192.png'];

/**
 * Tulis dist/sw.js dari scripts/sw.js dengan daftar precache: semua JS/CSS hasil build,
 * HTML, dan font latin (Roboto Flex, Roboto Mono, KaTeX). Font subset lain disimpan saat dipakai.
 */
function serviceWorker(): Plugin {
  return {
    name: 'lf-service-worker',
    apply: 'build',
    writeBundle(options, bundle) {
      const files = Object.keys(bundle)
        .filter(
          (f) =>
            /\.(js|css)$/.test(f) ||
            /(roboto-flex-latin-wdth|roboto-mono-latin-\d+)-normal-[\w-]+\.woff2$/.test(f) ||
            /KaTeX_(Main|Math|AMS|Size\d)-[\w-]+\.woff2$/.test(f),
        )
        .filter((f) => !/kitchen/.test(f))
        .sort()
        .map((f) => '/' + f);
      const html = bundle['index.html'];
      const version = createHash('sha256')
        .update(files.join('\n'))
        .update(html && html.type === 'asset' ? html.source : '')
        .digest('hex')
        .slice(0, 12);
      const src = readFileSync('scripts/sw.js', 'utf8')
        .replace('__PRECACHE__', () => JSON.stringify(['/', ...PUBLIC_PRECACHE, ...files]))
        .replace('__VERSION__', () => JSON.stringify(version));
      writeFileSync(join(options.dir ?? 'dist', 'sw.js'), src);
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [serviceWorker()],
  build: {
    target: 'es2022',
    outDir: 'dist',
    sourcemap: false,
    cssCodeSplit: true,
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
