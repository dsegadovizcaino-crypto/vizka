// Plugin de Vite que convierte el build en una PWA: se puede instalar en el móvil y funciona
// sin conexión. Al hacer `npm run build` escribe en dist/:
//   manifest.webmanifest → nombre, colores e iconos de la app instalada
//   sw.js                → "service worker": guarda todos los archivos del juego la primera vez
//                          y después los sirve desde el móvil aunque no haya internet.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';

interface DatosApp {
  id: string;
  titulo: string;
}

function archivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? archivos(p) : [p];
  });
}

export function swCodigo(cache: string, lista: string[]): string {
  return `// Generado por scripts/pwa.ts: no editar a mano.
const CACHE = ${JSON.stringify(cache)};
const ARCHIVOS = ${JSON.stringify(lista)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  const prefijo = CACHE.slice(0, CACHE.lastIndexOf('-') + 1);
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith(prefijo) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true, ignoreVary: true }).then((r) => r || fetch(e.request).catch(() => caches.match('./index.html'))),
  );
});
`;
}

export function pwa(app: DatosApp): Plugin {
  let cfg: ResolvedConfig;
  return {
    name: 'vizka-pwa',
    apply: 'build',
    configResolved(c) {
      cfg = c;
    },
    transformIndexHtml() {
      return [
        { tag: 'link', attrs: { rel: 'manifest', href: 'manifest.webmanifest' }, injectTo: 'head' },
        { tag: 'meta', attrs: { name: 'mobile-web-app-capable', content: 'yes' }, injectTo: 'head' },
        { tag: 'meta', attrs: { name: 'apple-mobile-web-app-capable', content: 'yes' }, injectTo: 'head' },
        { tag: 'meta', attrs: { name: 'apple-mobile-web-app-title', content: app.titulo }, injectTo: 'head' },
      ];
    },
    closeBundle() {
      const dist = cfg.build.outDir.startsWith('/') || /^[A-Za-z]:/.test(cfg.build.outDir) ? cfg.build.outDir : join(cfg.root, cfg.build.outDir);
      const manifest = {
        name: `${app.titulo} · VIZKA`,
        short_name: app.titulo,
        id: `./?app=${app.id}`,
        start_url: './',
        scope: './',
        display: 'fullscreen',
        orientation: 'any',
        lang: 'es',
        background_color: '#14141C',
        theme_color: '#1F5FD6',
        icons: [
          { src: 'icons/k-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/k-512.png', sizes: '512x512', type: 'image/png' },
        ],
      };
      writeFileSync(join(dist, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));
      const lista = archivos(dist)
        .map((p) => './' + relative(dist, p).split(sep).join('/'))
        .filter((p) => p !== './sw.js')
        .sort();
      // La versión cambia si cambia cualquier archivo: así el móvil descarga la nueva.
      const h = createHash('sha256');
      for (const p of lista) h.update(p).update(readFileSync(join(dist, p)));
      const version = h.digest('hex').slice(0, 10);
      writeFileSync(join(dist, 'sw.js'), swCodigo(`vizka-${app.id}-${version}`, ['./', ...lista]));
    },
  };
}
