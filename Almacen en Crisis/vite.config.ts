import { defineConfig } from 'vite';
import { contenidoActivo } from './src/contenido-activo.ts';
import { pwa } from './scripts/pwa.ts';

export default defineConfig({
  base: './',
  server: { port: 5173 },
  build: { chunkSizeWarningLimit: 2000 },
  plugins: [pwa({ id: contenidoActivo.config.id, titulo: contenidoActivo.config.titulo })],
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
} as never);
