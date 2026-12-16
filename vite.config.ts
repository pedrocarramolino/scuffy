import { defineConfig, type Plugin } from 'vite';
import { resolve, join, relative } from 'node:path';
import { readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';

/** Lista los archivos de public/ (rutas relativas, con /). */
function publicFiles(dir = resolve(__dirname, 'public')): string[] {
  const out: string[] = [];
  const walk = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) walk(p);
      else out.push(relative(dir, p).split('\\').join('/'));
    }
  };
  walk(dir);
  return out;
}

/**
 * Genera sw.js con todos los archivos del build, para que la app se pueda
 * instalar y funcione sin conexión. Cada build cambia el nombre de la caché.
 */
function serviceWorker(): Plugin {
  return {
    name: 'scuffy-sw',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = [...Object.keys(bundle), ...publicFiles()].filter((f) => !f.endsWith('.map') && f !== 'demo.html' && !f.includes('demo-'));
      const version = createHash('sha1').update(files.sort().join('|')).digest('hex').slice(0, 10);
      const source = `// Generado en el build. No editar.
const CACHE = 'scuffy-${version}';
const FILES = ${JSON.stringify(['./', ...files.map((f) => './' + f)])};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('scuffy-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // primero la red (para tener la última versión); sin conexión, la copia
    e.respondWith(fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put('./', copy));
      return res;
    }).catch(() => caches.match('./', { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  })));
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [serviceWorker()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        demo: resolve(__dirname, 'demo.html'),
      },
    },
  },
  test: { environment: 'node' },
});
