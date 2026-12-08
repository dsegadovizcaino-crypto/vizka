// Dibuja la fuente pixel en un lienzo y la registra en Phaser como fuente bitmap.
import Phaser from 'phaser';
import { CARACTERES, CARACTERES_POR_FILA, CELDA_ALTO, CELDA_ANCHO, GLIFOS } from './fuente-datos.ts';
import { ctx2d, lienzo, px } from './pixel.ts';

export const FUENTE = 'vizka-pixel';

export function registrarFuente(scene: Phaser.Scene): void {
  if (scene.cache.bitmapFont.exists(FUENTE)) return;
  const chars = CARACTERES;
  const filas = Math.ceil(chars.length / CARACTERES_POR_FILA);
  const c = lienzo(CARACTERES_POR_FILA * CELDA_ANCHO, filas * CELDA_ALTO);
  const ctx = ctx2d(c);
  [...chars].forEach((ch, i) => {
    const g = GLIFOS.get(ch) as string[];
    const ox = (i % CARACTERES_POR_FILA) * CELDA_ANCHO;
    const oy = Math.floor(i / CARACTERES_POR_FILA) * CELDA_ALTO;
    g.forEach((fila, y) => [...fila].forEach((p, x) => p === 'X' && px(ctx, ox + x, oy + y, '#ffffff')));
  });
  scene.textures.addCanvas(FUENTE, c);
  // En Phaser 4, Parse devuelve ya la entrada completa { data, frame, texture }.
  const entrada = Phaser.GameObjects.RetroFont.Parse(scene, {
    image: FUENTE,
    width: CELDA_ANCHO,
    height: CELDA_ALTO,
    chars,
    charsPerRow: CARACTERES_POR_FILA,
    'spacing.x': 0,
    'spacing.y': 0,
    'offset.x': 0,
    'offset.y': 0,
    lineSpacing: 1,
  });
  scene.cache.bitmapFont.add(FUENTE, entrada as unknown as object);
}
