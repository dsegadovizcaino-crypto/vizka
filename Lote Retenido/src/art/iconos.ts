// Iconos de 16×16 para los objetos de las prácticas (pixel art original, dibujado en código).
// Son genéricos: el contenido elige cuál usa cada objeto por su nombre.
import { ctx2d, lienzo, px } from './pixel.ts';

const O = '#14141C';
type Pintor = (c: CanvasRenderingContext2D) => void;

const ICONOS: Record<string, Pintor> = {
  camion: (c) => {
    px(c, 1, 4, O, 10, 8); px(c, 2, 5, '#4f8bef', 8, 6);
    px(c, 11, 6, O, 4, 6); px(c, 12, 7, '#d94a4a', 2, 4); px(c, 12, 7, '#9fd4f0', 2, 2);
    px(c, 3, 11, O, 3, 3); px(c, 11, 11, O, 3, 3); px(c, 4, 12, '#8a8a9a', 1, 1); px(c, 12, 12, '#8a8a9a', 1, 1);
    px(c, 4, 7, '#e88a2e', 3, 3); // rombo de peligro
  },
  tren: (c) => {
    px(c, 2, 2, O, 12, 11); px(c, 3, 3, '#2e9e5b', 10, 9); px(c, 4, 4, '#9fd4f0', 8, 3);
    px(c, 4, 9, '#f4f1e8', 2, 1); px(c, 10, 9, '#f4f1e8', 2, 1);
    px(c, 1, 14, O, 14, 1); px(c, 4, 13, O, 2, 2); px(c, 10, 13, O, 2, 2);
  },
  barco: (c) => {
    px(c, 7, 1, O, 1, 7); px(c, 8, 2, '#f4f1e8', 4, 4); px(c, 8, 2, O, 1, 4);
    px(c, 1, 8, O, 14, 5); px(c, 2, 9, '#d94a4a', 12, 3); px(c, 3, 12, '#d94a4a', 10, 1);
    px(c, 0, 14, '#4f8bef', 16, 2); px(c, 3, 13, '#9fd4f0', 3, 1); px(c, 10, 13, '#9fd4f0', 3, 1);
  },
  avion: (c) => {
    px(c, 1, 7, O, 14, 3); px(c, 2, 8, '#dfe4ea', 12, 1); px(c, 13, 7, '#4f8bef', 2, 2);
    px(c, 6, 3, O, 3, 10); px(c, 7, 4, '#dfe4ea', 1, 8);
    px(c, 1, 5, O, 2, 5); px(c, 1, 6, '#dfe4ea', 1, 3);
  },
  gas: (c) => {
    px(c, 5, 1, O, 6, 3); px(c, 6, 2, '#8a8a9a', 4, 1);
    px(c, 4, 3, O, 8, 13); px(c, 5, 4, '#4f8bef', 6, 11); px(c, 6, 5, '#9fd4f0', 1, 9);
    px(c, 5, 7, '#f4f1e8', 6, 2);
  },
  deposito: (c) => {
    px(c, 2, 2, O, 12, 12); px(c, 3, 3, '#c8ccd4', 10, 10); px(c, 3, 3, '#e8ecf0', 10, 2);
    px(c, 4, 7, '#3a3f52', 8, 1); px(c, 3, 14, O, 2, 2); px(c, 11, 14, O, 2, 2);
  },
  bidon: (c) => {
    px(c, 3, 1, O, 10, 15); px(c, 4, 2, '#3f6fc8', 8, 13); px(c, 4, 5, '#2a4f98', 8, 1); px(c, 4, 11, '#2a4f98', 8, 1);
    px(c, 5, 2, '#6f9fe8', 1, 13); px(c, 7, 7, '#e88a2e', 3, 3);
  },
  bote: (c) => {
    px(c, 6, 1, O, 4, 3); px(c, 7, 2, '#8a8a9a', 2, 1);
    px(c, 4, 3, O, 8, 13); px(c, 5, 4, '#f4f1e8', 6, 11); px(c, 5, 9, '#e8c82e', 6, 5); px(c, 6, 5, '#d94a4a', 4, 3);
  },
  bio: (c) => {
    px(c, 1, 6, O, 14, 7); px(c, 2, 7, '#dfe8f0', 12, 5); px(c, 1, 5, O, 14, 1);
    px(c, 4, 8, '#d94a4a', 2, 2); px(c, 8, 9, '#2e9e5b', 2, 2); px(c, 10, 7, '#e8c82e', 1, 1); px(c, 6, 10, '#9b7bff', 1, 1);
  },
  libro: (c) => {
    px(c, 2, 2, O, 12, 13); px(c, 3, 3, '#8a5a3a', 10, 11); px(c, 4, 3, '#f4f1e8', 1, 11);
    px(c, 6, 5, '#e8c82e', 5, 1); px(c, 6, 7, '#e8c82e', 5, 1);
  },
  ley: (c) => {
    px(c, 3, 1, O, 10, 14); px(c, 4, 2, '#f4f1e8', 8, 12);
    for (let k = 0; k < 4; k++) px(c, 5, 4 + k * 2, '#8a8a9a', 6, 1);
    px(c, 9, 11, O, 5, 5); px(c, 10, 12, '#d94a4a', 3, 3); // sello
  },
  frio: (c) => {
    px(c, 7, 1, '#4f8bef', 2, 14); px(c, 1, 7, '#4f8bef', 14, 2);
    for (let k = 0; k < 5; k++) { px(c, 3 + k * 2, 3 + k * 2, '#9fd4f0', 2, 2); px(c, 11 - k * 2, 3 + k * 2, '#9fd4f0', 2, 2); }
  },
  llama: (c) => {
    px(c, 6, 2, '#d94a4a', 3, 3); px(c, 4, 5, '#d94a4a', 8, 9); px(c, 5, 4, '#d94a4a', 5, 1);
    px(c, 6, 8, '#e8c82e', 4, 5); px(c, 7, 7, '#e8c82e', 2, 1); px(c, 3, 14, O, 10, 1);
  },
  bombilla: (c) => {
    px(c, 4, 1, O, 8, 9); px(c, 5, 2, '#ffd84a', 6, 7); px(c, 6, 3, '#fff3a8', 2, 2);
    px(c, 5, 10, O, 6, 4); px(c, 6, 11, '#8a8a9a', 4, 2); px(c, 7, 14, O, 2, 1);
  },
  ducha: (c) => {
    px(c, 2, 1, O, 2, 14); px(c, 2, 1, O, 9, 2); px(c, 8, 3, O, 6, 2); px(c, 9, 3, '#2e9e5b', 4, 1);
    for (let k = 0; k < 3; k++) px(c, 9 + k * 2, 6 + (k % 2), '#4f8bef', 1, 3);
    px(c, 9, 11, '#4f8bef', 1, 2); px(c, 12, 11, '#4f8bef', 1, 2); px(c, 1, 15, O, 6, 1);
  },
  lavaojos: (c) => {
    px(c, 2, 8, O, 12, 4); px(c, 3, 9, '#2e9e5b', 10, 2); px(c, 7, 12, O, 2, 4);
    px(c, 4, 5, '#4f8bef', 2, 3); px(c, 10, 5, '#4f8bef', 2, 3); px(c, 4, 3, '#9fd4f0', 2, 2); px(c, 10, 3, '#9fd4f0', 2, 2);
  },
  extintor: (c) => {
    px(c, 5, 3, O, 6, 13); px(c, 6, 4, '#d94a4a', 4, 11); px(c, 6, 1, O, 4, 3); px(c, 10, 2, O, 4, 1); px(c, 13, 3, O, 1, 3);
    px(c, 7, 7, '#f4f1e8', 2, 3);
  },
  calendario: (c) => {
    px(c, 1, 2, O, 14, 13); px(c, 2, 5, '#f4f1e8', 12, 9); px(c, 2, 3, '#d94a4a', 12, 2);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) px(c, 3 + x * 3, 6 + y * 3, '#8a8a9a', 2, 2);
    px(c, 4, 1, O, 1, 3); px(c, 11, 1, O, 1, 3);
  },
  lupa: (c) => {
    px(c, 2, 2, O, 8, 8); px(c, 3, 3, '#9fd4f0', 6, 6); px(c, 4, 4, '#f4f1e8', 2, 2);
    px(c, 9, 9, O, 3, 3); px(c, 11, 11, '#8a5a3a', 3, 3);
  },
  balanza: (c) => {
    px(c, 2, 9, O, 12, 6); px(c, 3, 10, '#dfe4ea', 10, 4); px(c, 4, 11, '#2e9e5b', 5, 2);
    px(c, 4, 6, O, 8, 3); px(c, 5, 7, '#9fd4f0', 6, 1);
  },
  caja: (c) => {
    px(c, 1, 4, O, 14, 11); px(c, 2, 5, '#c8935a', 12, 9); px(c, 2, 5, '#a8733e', 12, 2);
    px(c, 7, 5, '#e8d6a6', 2, 9); px(c, 3, 10, '#f4f1e8', 3, 2);
  },
  barras: (c) => {
    px(c, 1, 3, O, 14, 10); px(c, 2, 4, '#f4f1e8', 12, 8);
    for (const [x, w] of [[3, 1], [5, 2], [8, 1], [10, 1], [12, 1]]) px(c, x, 5, O, w, 5);
    px(c, 3, 10, '#8a8a9a', 10, 1);
  },
  qr: (c) => {
    px(c, 1, 1, O, 14, 14); px(c, 2, 2, '#f4f1e8', 12, 12);
    for (const [x, y] of [[3, 3], [10, 3], [3, 10]]) { px(c, x, y, O, 3, 3); px(c, x + 1, y + 1, '#f4f1e8', 1, 1); }
    for (const [x, y] of [[7, 3], [8, 6], [7, 8], [10, 8], [12, 10], [8, 11], [10, 12], [6, 6]]) px(c, x, y, O, 1, 1);
  },
  rfid: (c) => {
    px(c, 2, 4, O, 12, 9); px(c, 3, 5, '#2e9e5b', 10, 7);
    px(c, 5, 7, '#e8c82e', 4, 3); px(c, 6, 8, '#c8a020', 2, 1);
    px(c, 11, 2, '#4f8bef', 1, 1); px(c, 12, 1, '#4f8bef', 2, 1); px(c, 13, 3, '#4f8bef', 1, 1); px(c, 14, 2, '#4f8bef', 1, 2);
  },
  termometro: (c) => {
    px(c, 6, 1, O, 4, 11); px(c, 7, 2, '#f4f1e8', 2, 9); px(c, 7, 6, '#d94a4a', 2, 5);
    px(c, 5, 11, O, 6, 5); px(c, 6, 12, '#d94a4a', 4, 3);
    for (let k = 0; k < 3; k++) px(c, 10, 3 + k * 2, O, 2, 1);
  },
  senal: (c) => {
    for (let k = 0; k < 7; k++) px(c, 7 - k, 2 + k * 2, O, 2 + k * 2, 2);
    for (let k = 1; k < 6; k++) px(c, 8 - k, 3 + k * 2, '#e8c82e', k * 2, 2);
    px(c, 7, 6, O, 2, 4); px(c, 7, 11, O, 2, 1);
  },
  prohibido: (c) => {
    px(c, 4, 1, '#d94a4a', 8, 2); px(c, 2, 3, '#d94a4a', 2, 2); px(c, 12, 3, '#d94a4a', 2, 2);
    px(c, 1, 5, '#d94a4a', 2, 6); px(c, 13, 5, '#d94a4a', 2, 6); px(c, 2, 11, '#d94a4a', 2, 2); px(c, 12, 11, '#d94a4a', 2, 2); px(c, 4, 13, '#d94a4a', 8, 2);
    px(c, 4, 3, '#f4f1e8', 8, 10); px(c, 3, 5, '#f4f1e8', 10, 6);
    for (let k = 0; k < 8; k++) px(c, 4 + k, 4 + k, '#d94a4a', 2, 1);
  },
  obligacion: (c) => {
    px(c, 4, 1, '#1f5fd6', 8, 14); px(c, 2, 3, '#1f5fd6', 12, 10); px(c, 1, 5, '#1f5fd6', 14, 6);
    px(c, 6, 4, '#f4f1e8', 4, 3); px(c, 5, 8, '#f4f1e8', 6, 4); // figura con EPI
  },
  evacuacion: (c) => {
    px(c, 0, 3, O, 16, 10); px(c, 1, 4, '#2e9e5b', 14, 8);
    px(c, 3, 7, '#f4f1e8', 7, 2); px(c, 9, 5, '#f4f1e8', 1, 6); px(c, 10, 6, '#f4f1e8', 1, 4); px(c, 11, 7, '#f4f1e8', 1, 2);
  },
  rombo: (c) => {
    for (let k = 0; k < 8; k++) { px(c, 7 - k, 0 + k, '#d94a4a', 2 + k * 2, 1); px(c, 7 - k, 15 - k, '#d94a4a', 2 + k * 2, 1); }
    for (let k = 2; k < 8; k++) { px(c, 8 - k + 1, k, '#f4f1e8', (k - 1) * 2, 1); px(c, 8 - k + 1, 15 - k, '#f4f1e8', (k - 1) * 2, 1); }
    px(c, 6, 6, O, 4, 4);
  },
  pc: (c) => {
    px(c, 1, 1, O, 14, 10); px(c, 2, 2, '#2e9e5b', 12, 8); px(c, 3, 3, '#9fe0b0', 5, 1); px(c, 3, 5, '#9fe0b0', 8, 1); px(c, 3, 7, '#9fe0b0', 3, 1);
    px(c, 6, 11, O, 4, 2); px(c, 3, 13, O, 10, 2); px(c, 4, 13, '#c8ccd4', 8, 1);
  },
  candado: (c) => {
    px(c, 4, 1, O, 8, 7); px(c, 6, 3, '#f4f1e8', 4, 5); px(c, 5, 2, '#8a8a9a', 6, 1);
    px(c, 2, 7, O, 12, 9); px(c, 3, 8, '#e8c82e', 10, 7); px(c, 7, 10, O, 2, 3);
  },
  gota: (c) => {
    px(c, 7, 1, O, 2, 2); px(c, 6, 3, O, 4, 2); px(c, 5, 5, O, 6, 2); px(c, 4, 7, O, 8, 6); px(c, 5, 13, O, 6, 2);
    px(c, 7, 3, '#4f8bef', 2, 2); px(c, 6, 5, '#4f8bef', 4, 2); px(c, 5, 7, '#4f8bef', 6, 6); px(c, 6, 13, '#4f8bef', 4, 1);
    px(c, 6, 8, '#9fd4f0', 1, 3);
  },
  guante: (c) => {
    px(c, 3, 3, O, 10, 12); px(c, 4, 4, '#4f8bef', 8, 10);
    for (const x of [3, 6, 9]) { px(c, x + 1, 0, O, 3, 4); px(c, x + 2, 1, '#4f8bef', 1, 3); }
    px(c, 12, 6, O, 3, 5); px(c, 13, 7, '#4f8bef', 1, 3); px(c, 4, 12, '#2a4f98', 8, 2);
  },
  mascarilla: (c) => {
    px(c, 2, 4, O, 12, 9); px(c, 3, 5, '#f4f1e8', 10, 7); px(c, 3, 7, '#c8ccd4', 10, 1); px(c, 3, 9, '#c8ccd4', 10, 1);
    px(c, 0, 6, O, 2, 1); px(c, 14, 6, O, 2, 1); px(c, 0, 10, O, 2, 1); px(c, 14, 10, O, 2, 1);
    px(c, 7, 6, '#4f8bef', 2, 4);
  },
  etiqueta: (c) => {
    px(c, 1, 3, O, 14, 10); px(c, 2, 4, '#f4f1e8', 12, 8);
    px(c, 3, 5, O, 4, 4); px(c, 4, 6, '#d94a4a', 2, 2); px(c, 8, 5, O, 5, 1); px(c, 8, 7, O, 4, 1); px(c, 3, 10, O, 9, 1);
  },
  frasco: (c) => {
    px(c, 5, 1, O, 6, 3); px(c, 6, 2, '#3a3f52', 4, 1);
    px(c, 3, 4, O, 10, 12); px(c, 4, 5, '#d8eef8', 8, 10); px(c, 4, 10, '#9fd4f0', 8, 5); px(c, 5, 6, '#ffffff', 1, 4);
  },
  atomo: (c) => {
    // Órbitas en cruz y en aspa, núcleo rojo y dos electrones.
    px(c, 1, 7, '#4f8bef', 14, 2); px(c, 7, 1, '#4f8bef', 2, 14);
    for (let k = 0; k < 10; k++) { px(c, 3 + k, 3 + k, '#9fd4f0', 1, 1); px(c, 12 - k, 3 + k, '#9fd4f0', 1, 1); }
    px(c, 6, 6, O, 4, 4); px(c, 7, 7, '#d94a4a', 2, 2);
    px(c, 1, 6, O, 2, 4); px(c, 13, 6, O, 2, 4); px(c, 1, 7, '#e8c82e', 1, 2); px(c, 14, 7, '#e8c82e', 1, 2);
  },
  elemento: (c) => {
    // Casilla de la tabla periódica: número arriba y «símbolo» grande.
    px(c, 1, 1, O, 14, 14); px(c, 2, 2, '#f4f1e8', 12, 12); px(c, 2, 2, '#4fbf7a', 12, 3);
    px(c, 3, 3, O, 2, 1); px(c, 5, 7, O, 6, 2); px(c, 5, 7, O, 2, 6); px(c, 5, 11, O, 6, 2);
  },
  molecula: (c) => {
    // Modelo de bolas y varillas: carbono negro en el centro, tres H blancos y un O rojo.
    px(c, 7, 3, '#8a909a', 2, 10); px(c, 3, 7, '#8a909a', 10, 2);
    px(c, 5, 5, O, 6, 6); px(c, 6, 6, '#3a3f52', 4, 4); px(c, 6, 6, '#6a7080', 1, 1);
    for (const [x, y] of [[6, 0], [0, 6], [6, 12]]) { px(c, x, y, O, 4, 4); px(c, x + 1, y + 1, '#f4f4f4', 2, 2); }
    px(c, 12, 6, O, 4, 4); px(c, 13, 7, '#d94a4a', 2, 2);
  },
  tubo: (c) => {
    // Tubo de ensayo con líquido de color.
    px(c, 5, 0, O, 6, 2); px(c, 5, 2, O, 6, 12); px(c, 6, 14, O, 4, 2);
    px(c, 6, 2, '#d8eef8', 4, 12); px(c, 6, 8, '#b85ae0', 4, 6); px(c, 7, 14, '#b85ae0', 2, 1);
    px(c, 7, 3, '#ffffff', 1, 4);
  },
};

export const NOMBRES_ICONOS = Object.keys(ICONOS);

/** Tira horizontal con todos los iconos (un frame por nombre). */
export function crearIconos(): HTMLCanvasElement {
  const c = lienzo(16 * NOMBRES_ICONOS.length, 16);
  const ctx = ctx2d(c);
  NOMBRES_ICONOS.forEach((n, i) => {
    ctx.save();
    ctx.translate(i * 16, 0);
    ICONOS[n](ctx);
    ctx.restore();
  });
  return c;
}
