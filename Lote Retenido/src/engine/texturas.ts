// Genera todas las texturas del juego al arrancar (no hay imágenes externas).
import Phaser from 'phaser';
import { registrarFuente } from '../art/fuente.ts';
import { crearTileset, NOMBRES_TILES, T } from '../art/tiles.ts';
import { crearIconos, NOMBRES_ICONOS } from '../art/iconos.ts';
import { ALTO_PJ, ANCHO_PJ, crearHojaPersonaje, type Apariencia } from '../art/personajes.ts';
import { ctx2d, lienzo, px } from '../art/pixel.ts';
import { letra, LETRAS, logo } from '../art/brand/logo.ts';
import { contenido } from './contenido.ts';
import { texturaDesdeImagen } from './ui/ui.ts';

export function claveJugador(aspecto: number): string {
  return `pj:jugador${aspecto}`;
}

export function clavePersonaje(id: string): string {
  return `pj:${id}`;
}

function hoja(scene: Phaser.Scene, clave: string, a: Apariencia): void {
  if (scene.textures.exists(clave)) return;
  const tex = scene.textures.addCanvas(clave, crearHojaPersonaje(a));
  if (!tex) return;
  for (let fila = 0; fila < 4; fila++)
    for (let col = 0; col < 3; col++) tex.add(fila * 3 + col, 0, col * ANCHO_PJ, fila * ALTO_PJ, ANCHO_PJ, ALTO_PJ);
}

/** Oscuridad con un círculo de linterna (pixelado, en anillos). */
function linterna(scene: Phaser.Scene): void {
  if (scene.textures.exists('linterna')) return;
  const w = 240, h = 160;
  const c = lienzo(w, h);
  const ctx = ctx2d(c);
  const cx = w / 2, cy = 58;
  for (let y = 0; y < h; y += 2)
    for (let x = 0; x < w; x += 2) {
      const d = Math.hypot((x - cx) * 0.8, y - cy);
      const a = d < 46 ? 0 : d < 62 ? 0.35 : d < 80 ? 0.6 : 0.85;
      if (a > 0) px(ctx, x, y, `rgba(5,8,20,${a})`, 2, 2);
    }
  scene.textures.addCanvas('linterna', c);
}

/** Estanterías del almacén de noche (fondo del Turno de noche). */
function estanterias(scene: Phaser.Scene): void {
  if (scene.textures.exists('estanterias')) return;
  const c = lienzo(240, 160);
  const ctx = ctx2d(c);
  px(ctx, 0, 0, '#121a30', 240, 160);
  px(ctx, 0, 128, '#1a2238', 240, 32);
  const colores = ['#d25454', '#4f7fd6', '#e0b83a', '#f4f1e8', '#3f9e63', '#8a5fc8'];
  for (let e = 0; e < 4; e++) {
    const ox = 8 + e * 58;
    px(ctx, ox, 14, '#3a3226', 50, 114);
    for (let b = 0; b < 4; b++) {
      const by = 36 + b * 26;
      px(ctx, ox, by, '#5e4a32', 50, 3);
      for (let k = 0; k < 6; k++) {
        const col = colores[(e * 7 + b * 3 + k) % colores.length];
        const hh = 8 + ((e + b + k) % 3) * 3;
        px(ctx, ox + 3 + k * 8, by - hh, '#14141C', 6, hh);
        px(ctx, ox + 4 + k * 8, by - hh + 1, col, 4, hh - 1);
      }
    }
  }
  scene.textures.addCanvas('estanterias', c);
}

export function generarTexturas(scene: Phaser.Scene): void {
  registrarFuente(scene);
  if (!scene.textures.exists('tileset')) {
    const ts = scene.textures.addCanvas('tileset', crearTileset());
    NOMBRES_TILES.forEach((n, i) => ts?.add(n, 0, i * T, 0, T, T));
  }
  if (!scene.textures.exists('iconos')) {
    const ic = scene.textures.addCanvas('iconos', crearIconos());
    NOMBRES_ICONOS.forEach((n, i) => ic?.add(n, 0, i * 16, 0, 16, 16));
  }
  const c = contenido();
  c.config.aspectosJugador.forEach((a, i) => hoja(scene, claveJugador(i), a.apariencia));
  for (const [id, p] of Object.entries(c.personajes)) hoja(scene, clavePersonaje(id), p.apariencia);
  for (const l of Object.keys(LETRAS)) texturaDesdeImagen(scene, `logo:${l}`, letra(l, 4));
  texturaDesdeImagen(scene, 'logo:mini', logo(2));
  linterna(scene);
  estanterias(scene);
  if (!scene.textures.exists('pixel')) {
    const p = lienzo(1, 1);
    px(ctx2d(p), 0, 0, '#ffffff');
    scene.textures.addCanvas('pixel', p);
  }
}

export { T };
