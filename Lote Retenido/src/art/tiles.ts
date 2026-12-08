// Tiles de 16×16 dibujados en código (pixel art original). El mapa del contenido
// usa estos nombres en su "leyenda".
import { azar, ctx2d, lienzo, plantilla, px, tono } from './pixel.ts';
import { PINTORES_LOTE, SOLIDOS_LOTE } from './tiles-lote.ts';

export const T = 16;
const OSC = '#14141C';

const C = {
  cesped: '#79c46a',
  cesped2: '#5fae5a',
  cesped3: '#9bd67f',
  camino: '#e8d6a6',
  camino2: '#d2bd86',
  camino3: '#f3e7c4',
  seto: '#2f8a4a',
  seto2: '#1f6a3a',
  seto3: '#4fae5f',
  pared: '#efe6d2',
  pared2: '#d4c7aa',
  madera: '#8a5a3a',
  madera2: '#5e3a24',
  cristal: '#7fc4e8',
  cristal2: '#4f94c8',
  baldosa: '#cfc8bd',
  baldosa2: '#b5ad9f',
  tronco: '#7a4e30',
  copa: '#3c9a4e',
  copa2: '#2a7a3e',
  copa3: '#64bf68',
  metal: '#5a6470',
  luz: '#ffe48a',
};

type Pintor = (ctx: CanvasRenderingContext2D, x: number, y: number) => void;

function cesped(ctx: CanvasRenderingContext2D, x: number, y: number, semilla = 1): void {
  px(ctx, x, y, C.cesped, T, T);
  const r = azar(semilla);
  for (let i = 0; i < 7; i++) {
    const a = Math.floor(r() * 15), b = Math.floor(r() * 14);
    px(ctx, x + a, y + b, C.cesped2);
    px(ctx, x + a, y + b + 1, C.cesped2);
    if (r() > 0.5) px(ctx, x + Math.floor(r() * 16), y + Math.floor(r() * 16), C.cesped3);
  }
}

function tejado(color: string): Pintor {
  return (ctx, x, y) => {
    px(ctx, x, y, color, T, T);
    for (let f = 0; f < 4; f++) {
      px(ctx, x, y + f * 4 + 3, tono(color, 0.7), T, 1);
      px(ctx, x, y + f * 4, tono(color, 1.25), T, 1);
      const des = f % 2 ? 0 : 4;
      for (let k = des; k < T; k += 8) px(ctx, x + k, y + f * 4, tono(color, 0.7), 1, 3);
    }
  };
}

function pared(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, C.pared, T, T);
  px(ctx, x, y + 15, C.pared2, T, 1);
  px(ctx, x, y + 7, tono(C.pared, 0.95), T, 1);
}

const PINTORES: Record<string, Pintor> = {
  cesped: (ctx, x, y) => cesped(ctx, x, y, 7),
  cesped2: (ctx, x, y) => cesped(ctx, x, y, 99),
  camino: (ctx, x, y) => {
    px(ctx, x, y, C.camino, T, T);
    const r = azar(5);
    for (let i = 0; i < 6; i++) px(ctx, x + Math.floor(r() * 15), y + Math.floor(r() * 15), C.camino2, 2, 1);
    for (let i = 0; i < 4; i++) px(ctx, x + Math.floor(r() * 15), y + Math.floor(r() * 15), C.camino3);
  },
  baldosa: (ctx, x, y) => {
    px(ctx, x, y, C.baldosa, T, T);
    px(ctx, x, y, C.baldosa2, T, 1);
    px(ctx, x, y, C.baldosa2, 1, T);
    px(ctx, x + 8, y, C.baldosa2, 1, T);
    px(ctx, x, y + 8, C.baldosa2, T, 1);
    px(ctx, x + 2, y + 2, tono(C.baldosa, 1.1), 3, 1);
  },
  flores: (ctx, x, y) => {
    cesped(ctx, x, y, 3);
    const colores = ['#f4f1e8', '#ffd84a', '#ef6f8f', '#9b7bff'];
    const r = azar(11);
    for (let i = 0; i < 6; i++) {
      const a = 2 + Math.floor(r() * 12), b = 2 + Math.floor(r() * 12);
      const col = colores[i % colores.length];
      px(ctx, x + a - 1, y + b, col); px(ctx, x + a + 1, y + b, col);
      px(ctx, x + a, y + b - 1, col); px(ctx, x + a, y + b + 1, col);
      px(ctx, x + a, y + b, '#ffb52e');
    }
  },
  seto: (ctx, x, y) => {
    px(ctx, x, y, C.seto2, T, T);
    px(ctx, x + 1, y + 1, C.seto, 14, 12);
    const r = azar(21);
    for (let i = 0; i < 10; i++) px(ctx, x + 2 + Math.floor(r() * 12), y + 2 + Math.floor(r() * 9), C.seto3, 2, 1);
    for (let i = 0; i < 8; i++) px(ctx, x + 1 + Math.floor(r() * 14), y + 4 + Math.floor(r() * 9), C.seto2);
    px(ctx, x, y + 14, OSC, T, 2);
  },
  arbol: (ctx, x, y) => {
    cesped(ctx, x, y, 13);
    px(ctx, x + 3, y + 14, tono(C.cesped2, 0.8), 10, 2); // sombra
    px(ctx, x + 6, y + 10, C.tronco, 4, 5);
    px(ctx, x + 6, y + 10, OSC, 1, 5); px(ctx, x + 9, y + 10, OSC, 1, 5);
    plantilla(ctx, [
      '....oooooooo....',
      '..ooLLLccccco...',
      '.oLLcccccccccco.',
      '.oLcccccccccdco.',
      'oLcccccccccccddo',
      'occcccccccccddo.',
      '.occcccccdcddo..',
      '..oocdddddddo...',
      '....oooooooo....',
      '................',
    ], { o: OSC, L: C.copa3, c: C.copa, d: C.copa2 }, x, y + 1);
  },
  farola: (ctx, x, y) => {
    cesped(ctx, x, y, 17);
    px(ctx, x + 7, y + 4, C.metal, 2, 11);
    px(ctx, x + 6, y + 14, OSC, 4, 2);
    px(ctx, x + 5, y + 1, OSC, 6, 4);
    px(ctx, x + 6, y + 2, C.luz, 4, 2);
  },
  cartel: (ctx, x, y) => {
    cesped(ctx, x, y, 19);
    cartelEncima(ctx, x, y);
  },
  cartel_planta: (ctx, x, y) => {
    hormigon(ctx, x, y, 41);
    cartelEncima(ctx, x, y);
  },
  pared,
  ventana: (ctx, x, y) => {
    pared(ctx, x, y);
    px(ctx, x + 3, y + 3, OSC, 10, 9);
    px(ctx, x + 4, y + 4, C.cristal, 8, 7);
    px(ctx, x + 4, y + 4, C.cristal2, 8, 2);
    px(ctx, x + 7, y + 4, OSC, 2, 7);
    px(ctx, x + 5, y + 7, '#ffffff', 1, 2);
  },
  puerta: (ctx, x, y) => {
    pared(ctx, x, y);
    px(ctx, x + 2, y + 1, OSC, 12, 15);
    px(ctx, x + 3, y + 2, C.madera, 10, 14);
    px(ctx, x + 3, y + 2, C.cristal2, 10, 4);
    px(ctx, x + 8, y + 2, OSC, 1, 14);
    px(ctx, x + 10, y + 9, C.luz, 1, 2);
  },
  tejado_azul: tejado('#4f7fd6'),
  tejado_verde: tejado('#3f9e63'),
  tejado_naranja: tejado('#e08a3a'),
  tejado_morado: tejado('#8a5fc8'),
  tejado_rojo: tejado('#d25454'),
  tejado_gris: tejado('#6e7486'),
  tejado_amarillo: tejado('#e0b83a'),
  agua: (ctx, x, y) => {
    px(ctx, x, y, '#4f94c8', T, T);
    px(ctx, x + 2, y + 4, '#9fd4f0', 4, 1);
    px(ctx, x + 9, y + 10, '#9fd4f0', 4, 1);
  },

  // ---- Interior de almacén ----
  suelo,
  banda: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x, y + 6, '#e8c82e', T, 4);
    for (let k = 0; k < T; k += 8) px(ctx, x + k, y + 6, OSC, 3, 4);
  },
  muro,
  puerta_int: (ctx, x, y) => {
    muro(ctx, x, y);
    px(ctx, x + 2, y + 1, OSC, 12, 15);
    px(ctx, x + 3, y + 2, '#7a8496', 10, 14);
    px(ctx, x + 4, y + 3, C.cristal2, 8, 4);
    px(ctx, x + 11, y + 9, C.luz, 1, 2);
  },
  salida: (ctx, x, y) => {
    muro(ctx, x, y);
    px(ctx, x + 2, y + 1, OSC, 12, 15);
    px(ctx, x + 3, y + 2, '#2e9e5b', 10, 14);
    px(ctx, x + 4, y + 3, '#f4f1e8', 8, 3); // cartel de salida
    px(ctx, x + 5, y + 4, '#2e9e5b', 3, 1);
    px(ctx, x + 9, y + 4, '#2e9e5b', 2, 1);
    px(ctx, x + 3, y + 9, '#1f7a44', 10, 1);
  },
  estanteria: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 1, y, OSC, 14, 16);
    px(ctx, x + 2, y + 1, C.metal, 12, 14);
    const frascos = ['#d94a4a', '#4f8bef', '#e8c82e', '#2e9e5b', '#f4f1e8', '#9b7bff'];
    for (let fila = 0; fila < 3; fila++) {
      const by = y + 1 + fila * 5;
      px(ctx, x + 2, by + 4, '#3a3f52', 12, 1);
      for (let k = 0; k < 4; k++) {
        px(ctx, x + 3 + k * 3, by + 1, frascos[(fila * 4 + k) % frascos.length], 2, 3);
        px(ctx, x + 3 + k * 3, by, '#f4f1e8', 2, 1);
      }
    }
  },
  armario_inf: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 1, y, OSC, 14, 16);
    px(ctx, x + 2, y + 1, '#e8c82e', 12, 14);
    px(ctx, x + 7, y + 1, OSC, 1, 14);
    // rombo con llama
    px(ctx, x + 4, y + 5, '#f4f1e8', 8, 6);
    px(ctx, x + 6, y + 6, '#d94a4a', 4, 4);
    px(ctx, x + 7, y + 5, '#d94a4a', 2, 1);
  },
  armario_cor: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 1, y, OSC, 14, 16);
    px(ctx, x + 2, y + 1, '#dfe4ea', 12, 14);
    px(ctx, x + 7, y + 1, OSC, 1, 14);
    px(ctx, x + 4, y + 5, '#3a3f52', 8, 6);
    px(ctx, x + 5, y + 6, '#f4f1e8', 2, 2);
    px(ctx, x + 9, y + 6, '#f4f1e8', 2, 2);
  },
  caja: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 1, y + 3, OSC, 14, 13);
    px(ctx, x + 2, y + 4, '#c8935a', 12, 11);
    px(ctx, x + 2, y + 4, '#a8733e', 12, 2);
    px(ctx, x + 7, y + 4, '#e8d6a6', 2, 11);
  },
  bidon: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 3, y + 1, OSC, 10, 15);
    px(ctx, x + 4, y + 2, '#3f6fc8', 8, 13);
    px(ctx, x + 4, y + 5, '#2a4f98', 8, 1);
    px(ctx, x + 4, y + 11, '#2a4f98', 8, 1);
    px(ctx, x + 5, y + 2, '#6f9fe8', 1, 13);
  },
  mesa: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x, y + 4, OSC, T, 8);
    px(ctx, x + 1, y + 5, C.madera, 14, 5);
    px(ctx, x + 1, y + 10, C.madera2, 2, 6);
    px(ctx, x + 13, y + 10, C.madera2, 2, 6);
  },
  mesa_comida: (ctx, x, y) => {
    PINTORES.mesa(ctx, x, y);
    px(ctx, x + 4, y + 3, '#e8b46a', 8, 3); // bocadillo
    px(ctx, x + 5, y + 4, '#d94a4a', 6, 1);
    px(ctx, x + 11, y + 1, '#4f8bef', 2, 4); // lata
  },
  extintor: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 5, y + 2, OSC, 6, 14);
    px(ctx, x + 6, y + 3, '#d94a4a', 4, 12);
    px(ctx, x + 6, y + 1, OSC, 4, 2);
    px(ctx, x + 10, y + 3, OSC, 2, 1);
    px(ctx, x + 7, y + 7, '#f4f1e8', 2, 3);
  },
  lavaojos: (ctx, x, y) => {
    muro(ctx, x, y);
    px(ctx, x + 3, y + 2, '#2e9e5b', 10, 6); // señal verde
    px(ctx, x + 7, y + 3, '#f4f1e8', 2, 4);
    px(ctx, x + 5, y + 4, '#f4f1e8', 6, 2);
    px(ctx, x + 4, y + 10, OSC, 8, 4);
    px(ctx, x + 5, y + 11, '#9fd4f0', 6, 2);
  },
  frigorifico: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 2, y, OSC, 12, 16);
    px(ctx, x + 3, y + 1, '#f4f1e8', 10, 14);
    px(ctx, x + 3, y + 6, '#b5ad9f', 10, 1);
    px(ctx, x + 11, y + 3, '#8a8a9a', 1, 2);
    px(ctx, x + 11, y + 8, '#8a8a9a', 1, 3);
  },
  archivo: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 1, y, OSC, 14, 16);
    px(ctx, x + 2, y + 1, '#8a6a4a', 12, 14);
    for (let k = 0; k < 3; k++) {
      px(ctx, x + 3, y + 2 + k * 5, '#a8835e', 10, 4);
      px(ctx, x + 7, y + 3 + k * 5, '#e8d6a6', 2, 1);
    }
  },
  senal: (ctx, x, y) => {
    muro(ctx, x, y);
    px(ctx, x + 3, y + 3, OSC, 10, 9);
    px(ctx, x + 4, y + 4, '#4f8bef', 8, 7);
    px(ctx, x + 6, y + 5, '#f4f1e8', 4, 5);
    px(ctx, x + 9, y + 3, '#2a2f3a', 4, 4); // trozo arrancado
  },
  // --- Sala de Clasificación ---
  balda_roja: (ctx, x, y) => baldaColor(ctx, x, y, '#d94a4a'),
  balda_azul: (ctx, x, y) => baldaColor(ctx, x, y, '#4f8bef'),
  balda_amarilla: (ctx, x, y) => baldaColor(ctx, x, y, '#e8c82e'),
  balda_blanca: (ctx, x, y) => baldaColor(ctx, x, y, '#f4f1e8'),
  balda_verde: (ctx, x, y) => baldaColor(ctx, x, y, '#2e9e5b'),
  campana: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x, y, OSC, T, 16);
    px(ctx, x + 1, y + 1, '#c8ccd4', 14, 4); // extractor
    px(ctx, x + 1, y + 5, '#9fd4f0', 14, 6); // cristal
    px(ctx, x + 2, y + 6, '#d8f0fa', 3, 1);
    px(ctx, x + 1, y + 11, '#8a909a', 14, 4); // mesa
    px(ctx, x + 6, y + 8, '#e8c82e', 2, 3); // matraz dentro
  },
  congelador: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 1, y, OSC, 14, 16);
    px(ctx, x + 2, y + 1, '#dfe8f0', 12, 14);
    px(ctx, x + 3, y + 2, '#1f5fd6', 6, 3); // pantalla de temperatura
    px(ctx, x + 4, y + 3, '#9fd4f0', 4, 1);
    px(ctx, x + 11, y + 6, '#8a8a9a', 1, 6);
    px(ctx, x + 2, y + 15, '#b8c4d0', 12, 1);
  },
  camara: (ctx, x, y) => {
    muro(ctx, x, y);
    px(ctx, x + 2, y + 1, OSC, 12, 15);
    px(ctx, x + 3, y + 2, '#b8c4d0', 10, 14);
    px(ctx, x + 4, y + 4, '#d94a4a', 8, 7); // señal de riesgo biológico
    px(ctx, x + 6, y + 5, '#f4f1e8', 4, 5);
    px(ctx, x + 7, y + 6, '#d94a4a', 2, 3);
    px(ctx, x + 11, y + 12, OSC, 1, 2);
  },
  cinta: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x, y + 4, OSC, T, 10);
    px(ctx, x, y + 5, '#3a3f52', T, 6);
    for (let k = 0; k < 4; k++) px(ctx, x + k * 4 + 1, y + 6, '#5a6470', 2, 4);
    px(ctx, x, y + 11, '#5a6470', T, 2);
    px(ctx, x + 5, y + 2, OSC, 6, 5); // tubo de muestra
    px(ctx, x + 6, y + 3, '#f4f1e8', 4, 3);
    px(ctx, x + 6, y + 2, '#d94a4a', 4, 1);
  },
  // ---- Muelle de carga ----
  suelo_muelle: (ctx, x, y) => {
    px(ctx, x, y, '#a8a49a', T, T);
    px(ctx, x, y, '#97938a', T, 1);
    px(ctx, x, y, '#97938a', 1, T);
    px(ctx, x + 5, y + 9, '#8f8b82', 3, 1);
    px(ctx, x + 11, y + 4, '#b8b4aa', 2, 1);
  },
  franja: (ctx, x, y) => {
    px(ctx, x, y, '#e8c82e', T, T);
    for (let k = -T; k < T; k += 6) for (let i = 0; i < 3; i++) for (let j = 0; j < T; j++) {
      const xx = k + i + j;
      if (xx >= 0 && xx < T) px(ctx, x + xx, y + j, OSC);
    }
  },
  persiana: (ctx, x, y) => {
    muro(ctx, x, y);
    px(ctx, x + 1, y + 1, OSC, 14, 15);
    px(ctx, x + 2, y + 2, '#8a909a', 12, 14);
    for (let f = 0; f < 7; f++) px(ctx, x + 2, y + 3 + f * 2, '#6e7480', 12, 1);
  },
  camion: (ctx, x, y) => {
    px(ctx, x, y, '#a8a49a', T, T);
    px(ctx, x, y, OSC, T, 15);
    px(ctx, x + 1, y + 1, '#f4f1e8', 14, 12);
    px(ctx, x + 1, y + 6, '#1f5fd6', 14, 2);
    px(ctx, x + 1, y + 8, '#146b3a', 14, 1);
    px(ctx, x + 2, y + 13, OSC, 4, 3);
    px(ctx, x + 10, y + 13, OSC, 4, 3);
  },
  valla: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x, y + 2, '#c8a020', T, 1);
    px(ctx, x, y + 13, '#c8a020', T, 1);
    for (let k = 0; k < T; k += 3) px(ctx, x + k, y + 2, '#e8c82e', 1, 12);
    px(ctx, x, y + 7, '#e8c82e', T, 1);
  },
  palet: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 1, y + 12, '#a8733e', 14, 3);
    px(ctx, x + 1, y + 13, '#7a4e30', 14, 1);
    px(ctx, x + 2, y + 2, OSC, 12, 10);
    px(ctx, x + 3, y + 3, '#c8935a', 10, 8);
    px(ctx, x + 3, y + 6, '#e8d6a6', 10, 1);
    px(ctx, x + 5, y + 8, '#d94a4a', 3, 2); // etiqueta
  },
  suelo_bio: (ctx, x, y) => {
    px(ctx, x, y, '#a8c4b4', T, T);
    px(ctx, x, y, '#94b4a2', T, 1);
    px(ctx, x, y, '#94b4a2', 1, T);
  },
  // ---- Oficina de stock, taller de envasado y torre ----
  ordenador: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 1, y + 9, '#8a5a3a', 14, 7); px(ctx, x + 1, y + 9, '#a8733e', 14, 2);
    px(ctx, x + 3, y + 1, OSC, 10, 8); px(ctx, x + 4, y + 2, '#2e9e5b', 8, 5);
    px(ctx, x + 5, y + 3, '#9fe0b0', 4, 1); px(ctx, x + 5, y + 5, '#9fe0b0', 6, 1);
    px(ctx, x + 4, y + 10, '#d8d4c8', 8, 2);
  },
  termohigro: (ctx, x, y) => {
    muro(ctx, x, y);
    px(ctx, x + 3, y + 3, OSC, 10, 10); px(ctx, x + 4, y + 4, '#f4f1e8', 8, 8);
    px(ctx, x + 5, y + 5, '#1f5fd6', 6, 2); px(ctx, x + 5, y + 8, '#2e9e5b', 4, 1); px(ctx, x + 5, y + 10, '#d94a4a', 3, 1);
  },
  tablon: (ctx, x, y) => {
    muro(ctx, x, y);
    px(ctx, x + 1, y + 2, OSC, 14, 12); px(ctx, x + 2, y + 3, '#c8935a', 12, 10);
    px(ctx, x + 3, y + 4, '#e8c82e', 4, 4); px(ctx, x + 9, y + 4, '#1f5fd6', 4, 4); px(ctx, x + 3, y + 9, '#2e9e5b', 4, 3); px(ctx, x + 9, y + 9, '#d94a4a', 4, 3);
  },
  autoclave: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 1, y, OSC, 14, 16); px(ctx, x + 2, y + 1, '#c8ccd4', 12, 14);
    px(ctx, x + 4, y + 3, OSC, 8, 8); px(ctx, x + 5, y + 4, '#8a909a', 6, 6); px(ctx, x + 7, y + 6, '#e8ecf0', 2, 2);
    px(ctx, x + 3, y + 12, '#d94a4a', 2, 2); px(ctx, x + 7, y + 12, '#2e9e5b', 2, 2);
  },
  estufa: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 1, y + 1, OSC, 14, 15); px(ctx, x + 2, y + 2, '#e8e0d0', 12, 13);
    px(ctx, x + 3, y + 4, OSC, 10, 8); px(ctx, x + 4, y + 5, '#e88a2e', 8, 6); px(ctx, x + 4, y + 9, '#d25a2a', 8, 2);
    px(ctx, x + 4, y + 2, '#d94a4a', 3, 1);
  },
  fregadero: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x, y + 5, OSC, T, 11); px(ctx, x + 1, y + 6, '#c8ccd4', 14, 9);
    px(ctx, x + 3, y + 7, '#4f8bef', 10, 4); px(ctx, x + 7, y + 1, OSC, 2, 6); px(ctx, x + 5, y + 1, OSC, 5, 2);
  },
  impresora: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 1, y + 5, OSC, 14, 10); px(ctx, x + 2, y + 6, '#3a3f52', 12, 8);
    px(ctx, x + 4, y + 1, OSC, 8, 5); px(ctx, x + 5, y + 2, '#f4f1e8', 6, 4); px(ctx, x + 6, y + 3, '#d94a4a', 2, 2);
    px(ctx, x + 3, y + 8, '#2e9e5b', 2, 1); px(ctx, x + 4, y + 12, '#f4f1e8', 8, 1);
  },
  taquilla: (ctx, x, y) => {
    suelo(ctx, x, y);
    px(ctx, x + 1, y, OSC, 14, 16); px(ctx, x + 2, y + 1, '#4f8bef', 5, 14); px(ctx, x + 9, y + 1, '#2e9e5b', 5, 14);
    px(ctx, x + 3, y + 3, OSC, 3, 1); px(ctx, x + 10, y + 3, OSC, 3, 1); px(ctx, x + 6, y + 8, '#e8c82e', 1, 2); px(ctx, x + 13, y + 8, '#e8c82e', 1, 2);
  },
  suelo_torre: (ctx, x, y) => {
    px(ctx, x, y, '#d8d2c0', 8, 8); px(ctx, x + 8, y + 8, '#d8d2c0', 8, 8);
    px(ctx, x + 8, y, '#c4bcaa', 8, 8); px(ctx, x, y + 8, '#c4bcaa', 8, 8);
    px(ctx, x, y, '#a8a090', T, 1); px(ctx, x, y, '#a8a090', 1, T);
  },
  alfombra: (ctx, x, y) => {
    px(ctx, x, y, '#1f5fd6', T, T); px(ctx, x + 2, y, '#4f8bef', 1, T); px(ctx, x + 13, y, '#4f8bef', 1, T);
  },
  columna: (ctx, x, y) => {
    px(ctx, x, y, '#b8b0a0', T, T);
    px(ctx, x + 3, y, OSC, 10, 16); px(ctx, x + 4, y, '#efe6d2', 8, 16); px(ctx, x + 5, y, '#ffffff', 2, 16); px(ctx, x + 10, y, '#d4c7aa', 2, 16);
  },
  // ---- Planta química (Cartucho 02) ----
  hormigon: (ctx, x, y) => hormigon(ctx, x, y, 41),
  hormigon2: (ctx, x, y) => {
    hormigon(ctx, x, y, 77);
    px(ctx, x + 2, y + 9, '#6f747c', 5, 1); px(ctx, x + 6, y + 10, '#6f747c', 3, 1);
  },
  rejilla: (ctx, x, y) => {
    px(ctx, x, y, '#3a3f4a', T, T);
    for (let k = 1; k < T; k += 3) px(ctx, x + k, y, '#5d6472', 1, T);
    px(ctx, x, y, '#2a2e36', T, 1); px(ctx, x, y + 15, '#2a2e36', T, 1);
  },
  tuberia_h_roja: (ctx, x, y) => tuberia(ctx, x, y, '#c8463c', true),
  tuberia_v_roja: (ctx, x, y) => tuberia(ctx, x, y, '#c8463c', false),
  tuberia_h_azul: (ctx, x, y) => tuberia(ctx, x, y, '#3c7ad0', true),
  tuberia_v_azul: (ctx, x, y) => tuberia(ctx, x, y, '#3c7ad0', false),
  tuberia_h_amarilla: (ctx, x, y) => tuberia(ctx, x, y, '#d8b42e', true),
  tuberia_v_amarilla: (ctx, x, y) => tuberia(ctx, x, y, '#d8b42e', false),
  tuberia_h_verde: (ctx, x, y) => tuberia(ctx, x, y, '#2e9e5b', true),
  tuberia_v_verde: (ctx, x, y) => tuberia(ctx, x, y, '#2e9e5b', false),
  deposito_planta: (ctx, x, y) => {
    hormigon(ctx, x, y, 41);
    px(ctx, x + 1, y + 1, OSC, 14, 15);
    px(ctx, x + 2, y + 2, '#b8bec8', 12, 13);
    px(ctx, x + 3, y + 2, '#dfe4ea', 3, 13);
    px(ctx, x + 2, y + 6, '#8a909a', 12, 1); px(ctx, x + 2, y + 11, '#8a909a', 12, 1);
    px(ctx, x + 9, y + 4, '#e8c82e', 4, 2);
  },
  chimenea: (ctx, x, y) => {
    hormigon(ctx, x, y, 41);
    px(ctx, x + 4, y, OSC, 8, 16);
    px(ctx, x + 5, y, '#a8463c', 6, 16);
    px(ctx, x + 5, y + 3, '#f4f1e8', 6, 2); px(ctx, x + 5, y + 9, '#f4f1e8', 6, 2);
    px(ctx, x + 6, y, '#c86a5e', 1, 16);
  },
  columna_dest: (ctx, x, y) => {
    hormigon(ctx, x, y, 41);
    px(ctx, x + 3, y, OSC, 10, 16);
    px(ctx, x + 4, y, '#9aa4b2', 8, 16);
    px(ctx, x + 5, y, '#c8d0da', 2, 16);
    for (let k = 2; k < T; k += 4) px(ctx, x + 4, y + k, '#6a7482', 8, 1);
  },
  reactor: (ctx, x, y) => {
    px(ctx, x, y, '#2a2e36', T, T);
    px(ctx, x + 1, y, '#7a8494', 14, T);
    px(ctx, x + 2, y, '#a8b2c0', 3, T);
    px(ctx, x + 1, y + 5, '#e88a2e', 14, 2);
    px(ctx, x + 11, y + 9, '#d94a4a', 3, 3);
  },
  valvula_planta: (ctx, x, y) => {
    hormigon(ctx, x, y, 41);
    px(ctx, x, y + 6, OSC, T, 5); px(ctx, x, y + 7, '#c8463c', T, 3);
    px(ctx, x + 5, y + 2, OSC, 6, 11); px(ctx, x + 6, y + 3, '#d94a4a', 4, 9);
    px(ctx, x + 3, y + 1, OSC, 10, 2); px(ctx, x + 4, y + 1, '#e8c82e', 8, 1);
  },
  luz_alarma: (ctx, x, y) => {
    muroPlanta(ctx, x, y);
    px(ctx, x + 5, y + 3, OSC, 6, 7); px(ctx, x + 6, y + 4, '#ff5a3a', 4, 5); px(ctx, x + 6, y + 4, '#ffb09a', 2, 2);
  },
  muro_planta: (ctx, x, y) => muroPlanta(ctx, x, y),
  ventana_planta: (ctx, x, y) => {
    muroPlanta(ctx, x, y);
    px(ctx, x + 3, y + 3, OSC, 10, 8); px(ctx, x + 4, y + 4, '#7fc4e8', 8, 6); px(ctx, x + 4, y + 4, '#c8ecff', 3, 2);
  },
  puerta_planta: (ctx, x, y) => {
    muroPlanta(ctx, x, y);
    px(ctx, x + 2, y + 2, OSC, 12, 14); px(ctx, x + 3, y + 3, '#8a909a', 10, 13);
    for (let k = 5; k < 16; k += 3) px(ctx, x + 3, y + k, '#6a707a', 10, 1);
  },
  tejado_planta: (ctx, x, y) => {
    px(ctx, x, y, '#5a6272', T, T);
    for (let k = 0; k < T; k += 4) px(ctx, x + k, y, '#47505e', 2, T);
    px(ctx, x, y + 15, OSC, T, 1);
  },
  consola: (ctx, x, y) => {
    hormigon(ctx, x, y, 41);
    px(ctx, x + 1, y + 3, OSC, 14, 12);
    px(ctx, x + 2, y + 4, '#3a4252', 12, 10);
    px(ctx, x + 3, y + 5, '#1f5fd6', 10, 4); px(ctx, x + 4, y + 6, '#4f8bef', 4, 1);
    px(ctx, x + 3, y + 11, '#2e9e5b', 2, 2); px(ctx, x + 7, y + 11, '#e8c82e', 2, 2); px(ctx, x + 11, y + 11, '#d94a4a', 2, 2);
  },
  grua: (ctx, x, y) => {
    px(ctx, x, y, '#4a6a8a', T, T);
    px(ctx, x + 6, y, OSC, 4, 16); px(ctx, x + 7, y, '#e8b02e', 2, 16);
    for (let k = 0; k < T; k += 4) px(ctx, x + 6, y + k, '#14141C', 4, 1);
  },
  contenedor: (ctx, x, y) => {
    hormigon(ctx, x, y, 41);
    px(ctx, x, y + 2, OSC, T, 13); px(ctx, x + 1, y + 3, '#2e7a9e', 14, 11);
    for (let k = 2; k < 15; k += 3) px(ctx, x + k, y + 3, '#245f7a', 1, 11);
  },
  estrado: (ctx, x, y) => {
    px(ctx, x, y, '#b8b0a0', T, T);
    px(ctx, x, y + 2, OSC, T, 14); px(ctx, x + 1, y + 3, '#6a4a30', 14, 12); px(ctx, x + 1, y + 3, '#8a5a3a', 14, 3);
    px(ctx, x + 6, y + 8, '#e8c82e', 4, 3);
  },
  // ---- Laboratorio de inorgánica (Zona 1) ----
  suelo_lab: (ctx, x, y) => sueloLab(ctx, x, y),
  cartel_lab: (ctx, x, y) => {
    sueloLab(ctx, x, y);
    cartelEncima(ctx, x, y);
  },
  // Casillas de la tabla periódica pintada en el suelo (se pueden pisar).
  tp_alcalino: (ctx, x, y) => casillaTabla(ctx, x, y, '#e06a5a', 0),
  tp_transicion: (ctx, x, y) => casillaTabla(ctx, x, y, '#5a8ae0', 1),
  tp_nometal: (ctx, x, y) => casillaTabla(ctx, x, y, '#4fbf7a', 2),
  tp_noble: (ctx, x, y) => casillaTabla(ctx, x, y, '#a07ae0', 3),
  balanza: (ctx, x, y) => {
    sueloLab(ctx, x, y);
    px(ctx, x, y + 6, OSC, T, 10); px(ctx, x + 1, y + 7, '#8a909a', 14, 8); // mesa
    px(ctx, x + 2, y + 1, OSC, 12, 8); px(ctx, x + 3, y + 2, '#d8f0fa', 10, 6); // urna de cristal
    px(ctx, x + 4, y + 3, '#ffffff', 1, 3);
    px(ctx, x + 5, y + 6, OSC, 6, 2); px(ctx, x + 6, y + 6, '#c8ccd4', 4, 1); // platillo
    px(ctx, x + 3, y + 10, '#2a3a2a', 7, 3); px(ctx, x + 4, y + 11, '#7fe07a', 5, 1); // pantalla
  },
  camara_gas: (ctx, x, y) => {
    sueloLab(ctx, x, y);
    px(ctx, x + 1, y + 1, OSC, 14, 15); px(ctx, x + 2, y + 2, '#c8ccd4', 12, 13);
    px(ctx, x + 3, y + 3, OSC, 6, 10); px(ctx, x + 4, y + 4, '#d8f0fa', 4, 8); // cilindro
    px(ctx, x + 4, y + 7, '#9fd4f0', 4, 5); px(ctx, x + 4, y + 6, '#3a3f52', 4, 1); // émbolo
    px(ctx, x + 10, y + 3, OSC, 4, 4); px(ctx, x + 11, y + 4, '#f4f1e8', 2, 2); px(ctx, x + 12, y + 4, '#d94a4a', 1, 1); // manómetro
    px(ctx, x + 10, y + 9, '#d94a4a', 3, 3); // baño térmico
  },
  vitrina_atomo: (ctx, x, y) => {
    sueloLab(ctx, x, y);
    px(ctx, x + 1, y, OSC, 14, 16); px(ctx, x + 2, y + 1, '#d8f0fa', 12, 10); px(ctx, x + 2, y + 11, '#8a5a3a', 12, 4);
    px(ctx, x + 7, y + 5, '#d94a4a', 2, 2); // núcleo
    px(ctx, x + 3, y + 6, '#4f8bef', 10, 1); px(ctx, x + 7, y + 2, '#4f8bef', 1, 8); // órbitas
    px(ctx, x + 12, y + 6, '#1f5fd6', 1, 1); px(ctx, x + 7, y + 2, '#1f5fd6', 1, 1);
  },
  panel_tendencias: (ctx, x, y) => {
    muro(ctx, x, y);
    px(ctx, x + 1, y + 2, OSC, 14, 12);
    const colores = ['#4f8bef', '#7fc4e8', '#e8c82e', '#e88a2e', '#d94a4a'];
    for (let f = 0; f < 3; f++) for (let k = 0; k < 4; k++) px(ctx, x + 2 + k * 3, y + 3 + f * 3, colores[Math.min(4, k + (2 - f))], 3, 3);
    px(ctx, x + 2, y + 12, '#f4f1e8', 12, 1);
  },
  mesa_nombres: (ctx, x, y) => {
    sueloLab(ctx, x, y);
    px(ctx, x, y + 4, OSC, T, 8); px(ctx, x + 1, y + 5, C.madera, 14, 5);
    px(ctx, x + 1, y + 10, C.madera2, 2, 6); px(ctx, x + 13, y + 10, C.madera2, 2, 6);
    for (let k = 0; k < 3; k++) { px(ctx, x + 2 + k * 4, y + 1, OSC, 3, 5); px(ctx, x + 3 + k * 4, y + 2, ['#f4f1e8', '#9fd4f0', '#e8c82e'][k], 1, 3); }
  },
  fragua: (ctx, x, y) => {
    sueloLab(ctx, x, y);
    px(ctx, x + 1, y + 2, OSC, 14, 14); px(ctx, x + 2, y + 3, '#6a5a52', 12, 12);
    px(ctx, x + 4, y + 6, OSC, 8, 6); px(ctx, x + 5, y + 7, '#e88a2e', 6, 4); px(ctx, x + 6, y + 8, '#ffe48a', 4, 2);
    px(ctx, x + 3, y + 3, '#8a7a70', 10, 1);
  },
  // ---- Laboratorio de orgánica (Zona 2) ----
  suelo_org: (ctx, x, y) => sueloOrg(ctx, x, y),
  cartel_org: (ctx, x, y) => {
    sueloOrg(ctx, x, y);
    cartelEncima(ctx, x, y);
  },
  /** Suelo de la arena de mecanismos (se pisa): baldosa con una flecha de reacción. */
  arena: (ctx, x, y) => sueloArena(ctx, x, y, true),
  cartel_arena: (ctx, x, y) => {
    sueloArena(ctx, x, y, false);
    cartelEncima(ctx, x, y);
  },
  pizarra: (ctx, x, y) => {
    muro(ctx, x, y);
    px(ctx, x, y + 2, OSC, T, 12); px(ctx, x + 1, y + 3, '#2e5a3e', 14, 10);
    // Esqueleto en zigzag de una cadena carbonada, dibujado con tiza.
    for (let k = 0; k < 5; k++) px(ctx, x + 2 + k * 2, y + (k % 2 ? 9 : 6), '#f4f1e8', 2, 1);
    px(ctx, x + 6, y + 4, '#f4f1e8', 1, 2); px(ctx, x + 2, y + 11, '#e8c82e', 5, 1);
  },
  modelo_bolas: (ctx, x, y) => {
    sueloOrg(ctx, x, y);
    px(ctx, x + 2, y + 13, OSC, 12, 3); px(ctx, x + 3, y + 13, '#8a909a', 10, 2); // peana
    px(ctx, x + 7, y + 4, '#8a909a', 2, 9); px(ctx, x + 3, y + 5, '#8a909a', 10, 2);
    px(ctx, x + 5, y + 3, OSC, 6, 6); px(ctx, x + 6, y + 4, '#3a3f52', 4, 4); // C
    px(ctx, x + 1, y + 3, OSC, 4, 4); px(ctx, x + 2, y + 4, '#f4f4f4', 2, 2); // H
    px(ctx, x + 11, y + 3, OSC, 4, 4); px(ctx, x + 12, y + 4, '#d94a4a', 2, 2); // O
    px(ctx, x + 6, y, OSC, 4, 4); px(ctx, x + 7, y + 1, '#f4f4f4', 2, 2); // H arriba
  },
  espectrometro: (ctx, x, y) => {
    sueloOrg(ctx, x, y);
    px(ctx, x, y + 3, OSC, T, 12); px(ctx, x + 1, y + 4, '#c8ccd4', 14, 10);
    px(ctx, x + 2, y + 5, '#1a2a2a', 9, 6); // pantalla con un espectro
    px(ctx, x + 2, y + 6, '#7fe07a', 9, 1);
    px(ctx, x + 4, y + 7, '#7fe07a', 1, 3); px(ctx, x + 8, y + 7, '#7fe07a', 1, 2);
    px(ctx, x + 12, y + 5, '#d94a4a', 2, 2); px(ctx, x + 12, y + 8, '#4fbf7a', 2, 2);
  },
  gradilla: (ctx, x, y) => {
    sueloOrg(ctx, x, y);
    px(ctx, x, y + 9, OSC, T, 7); px(ctx, x + 1, y + 10, C.madera, 14, 4);
    const col = ['#d94a4a', '#4f8bef', '#b85ae0', '#e8c82e'];
    for (let k = 0; k < 4; k++) {
      px(ctx, x + 1 + k * 4, y + 1, OSC, 3, 10); px(ctx, x + 2 + k * 4, y + 2, '#d8eef8', 1, 8);
      px(ctx, x + 2 + k * 4, y + 6, col[k], 1, 4);
    }
  },
};

function sueloArena(ctx: CanvasRenderingContext2D, x: number, y: number, flecha: boolean): void {
  px(ctx, x, y, '#3a4a5e', T, T);
  px(ctx, x, y, '#2e3c4e', T, 1); px(ctx, x, y, '#2e3c4e', 1, T);
  if (flecha) { px(ctx, x + 3, y + 7, '#e8c82e', 8, 2); px(ctx, x + 10, y + 5, '#e8c82e', 2, 6); px(ctx, x + 12, y + 6, '#e8c82e', 1, 4); }
}

/** Suelo del laboratorio de orgánica: baldosa verdosa clara. */
function sueloOrg(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#e2ece4', T, T);
  px(ctx, x, y, '#c4d4c8', T, 1);
  px(ctx, x, y, '#c4d4c8', 1, T);
  px(ctx, x + 1, y + 1, '#d4e2d8', 6, 6);
}

function sueloLab(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#e4e8ec', T, T);
  px(ctx, x, y, '#c8ced6', T, 1);
  px(ctx, x, y, '#c8ced6', 1, T);
  px(ctx, x + 8, y + 8, '#d6dce2', 7, 7);
}

/**
 * Casilla de la tabla periódica del suelo: un color por familia, una marquita de «número atómico»
 * y una mancha clara donde iría el símbolo (sin letras: no debe parecer un elemento concreto).
 */
function casillaTabla(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, variante: number): void {
  px(ctx, x, y, OSC, T, T);
  px(ctx, x + 1, y + 1, color, 14, 14);
  px(ctx, x + 1, y + 1, tono(color, 1.25), 14, 1);
  px(ctx, x + 1, y + 14, tono(color, 0.8), 14, 1);
  const s = tono(color, 1.5);
  px(ctx, x + 3, y + 3, s, 2 + (variante % 2), 1); // «número atómico»
  px(ctx, x + 5, y + 6, s, 6, 5); // «símbolo»
  px(ctx, x + 5, y + 12, s, 4 + variante, 1); // «masa»
}

function hormigon(ctx: CanvasRenderingContext2D, x: number, y: number, semilla: number): void {
  px(ctx, x, y, '#8c9198', T, T);
  const r = azar(semilla);
  for (let i = 0; i < 7; i++) px(ctx, x + Math.floor(r() * 15), y + Math.floor(r() * 15), i % 2 ? '#7c8188' : '#a0a5ac');
  px(ctx, x, y, '#80858c', T, 1); px(ctx, x, y, '#80858c', 1, T);
}

/** Tubería por el suelo (se puede pisar). */
function tuberia(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, horizontal: boolean): void {
  hormigon(ctx, x, y, 41);
  if (horizontal) {
    px(ctx, x, y + 5, OSC, T, 6); px(ctx, x, y + 6, color, T, 4); px(ctx, x, y + 6, tono(color, 1.35), T, 1);
    px(ctx, x + 7, y + 5, OSC, 2, 6);
  } else {
    px(ctx, x + 5, y, OSC, 6, T); px(ctx, x + 6, y, color, 4, T); px(ctx, x + 6, y, tono(color, 1.35), 1, T);
    px(ctx, x + 5, y + 7, OSC, 6, 2);
  }
}

function muroPlanta(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#b8bcc4', T, T);
  for (let k = 0; k < T; k += 4) px(ctx, x + k, y, '#a4a8b0', 1, T);
  px(ctx, x, y + 13, '#e8c82e', T, 3);
  for (let k = 0; k < T; k += 4) px(ctx, x + k, y + 13, OSC, 2, 3);
}

/** Estantería con el borde y los botes de un color (código de colores de la UD). */
function baldaColor(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  suelo(ctx, x, y);
  px(ctx, x + 1, y, OSC, 14, 16);
  px(ctx, x + 2, y + 1, color, 12, 14);
  px(ctx, x + 3, y + 2, C.metal, 10, 12);
  for (let fila = 0; fila < 2; fila++) {
    const by = y + 2 + fila * 6;
    px(ctx, x + 3, by + 5, '#3a3f52', 10, 1);
    for (let k = 0; k < 3; k++) {
      px(ctx, x + 4 + k * 3, by + 1, OSC, 2, 4);
      px(ctx, x + 4 + k * 3, by + 2, color, 2, 3);
    }
  }
}

function suelo(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#9aa0aa', T, T);
  px(ctx, x, y, '#8a909a', T, 1);
  px(ctx, x, y, '#8a909a', 1, T);
  const r = azar(31);
  for (let i = 0; i < 5; i++) px(ctx, x + 1 + Math.floor(r() * 14), y + 1 + Math.floor(r() * 14), '#b0b6c0');
}

function muro(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#4a5266', T, T);
  for (let f = 0; f < 4; f++) {
    px(ctx, x, y + f * 4 + 3, '#3a4052', T, 1);
    const des = f % 2 ? 0 : 8;
    px(ctx, x + des, y + f * 4, '#3a4052', 1, 3);
  }
  px(ctx, x, y + 14, OSC, T, 2);
}

/** Tiles que bloquean el paso. */
export const SOLIDOS = new Set([
  'seto', 'arbol', 'farola', 'cartel', 'cartel_planta', 'pared', 'ventana', 'puerta', 'agua',
  'tejado_azul', 'tejado_verde', 'tejado_naranja', 'tejado_morado', 'tejado_rojo', 'tejado_gris', 'tejado_amarillo',
  'muro', 'puerta_int', 'salida', 'estanteria', 'armario_inf', 'armario_cor', 'caja', 'bidon', 'mesa', 'mesa_comida',
  'extintor', 'lavaojos', 'frigorifico', 'archivo', 'senal',
  'balda_roja', 'balda_azul', 'balda_amarilla', 'balda_blanca', 'balda_verde', 'campana', 'congelador', 'camara', 'cinta',
  'persiana', 'camion', 'valla', 'palet',
  'ordenador', 'termohigro', 'tablon', 'autoclave', 'estufa', 'fregadero', 'impresora', 'taquilla', 'columna', 'estrado',
  'deposito_planta', 'chimenea', 'columna_dest', 'reactor', 'valvula_planta', 'luz_alarma', 'muro_planta', 'ventana_planta',
  'puerta_planta', 'tejado_planta', 'consola', 'grua', 'contenedor',
  'cartel_lab', 'balanza', 'camara_gas', 'vitrina_atomo', 'panel_tendencias', 'mesa_nombres', 'fragua',
  'cartel_org', 'cartel_arena', 'pizarra', 'modelo_bolas', 'espectrometro', 'gradilla',
  ...SOLIDOS_LOTE, // tiles propios del Cartucho 03 (Fase E)
]);

// Los tiles propios del Cartucho 03 van al final: así no cambia el índice de los heredados.
Object.assign(PINTORES, PINTORES_LOTE);
export const NOMBRES_TILES = Object.keys(PINTORES);

/** Crea el tileset (una fila de tiles) y devuelve el lienzo. */
export function crearTileset(): HTMLCanvasElement {
  const c = lienzo(NOMBRES_TILES.length * T, T);
  const ctx = ctx2d(c);
  NOMBRES_TILES.forEach((n, i) => PINTORES[n](ctx, i * T, 0));
  return c;
}

/** Cartel de madera sobre cualquier suelo. */
function cartelEncima(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x + 7, y + 9, C.madera2, 2, 6);
  px(ctx, x + 2, y + 2, OSC, 12, 8);
  px(ctx, x + 3, y + 3, C.madera, 10, 6);
  px(ctx, x + 4, y + 4, '#f4f1e8', 8, 1);
  px(ctx, x + 4, y + 6, '#f4f1e8', 6, 1);
}
