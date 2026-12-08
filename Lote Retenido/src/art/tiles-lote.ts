// Tiles propios del Cartucho 03 «Lote Retenido» (Fase E): recepción de Nexo QC, una sala por banco
// y un puesto (mesa con su equipo) por misión. Pixel art original de 16×16 dibujado en código.
import { azar, px, tono } from './pixel.ts';

const T = 16;
const OSC = '#14141C';
type Pintor = (ctx: CanvasRenderingContext2D, x: number, y: number) => void;

/** Color de cada banco (puertas, vitrina de sellos y rótulos). */
export const COLOR_BANCO = ['#4f8bef', '#8a5fc8', '#e08a3a', '#2e9e5b', '#e8c82e', '#d25454'];
const VIDRIO = '#cfeaf6', VIDRIO2 = '#8fc4e0', ACERO = '#8a929e', ACERO2 = '#5a6270', BLANCO = '#f4f1e8';

// ---------- suelos ----------
function terrazo(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#e6d9c2', T, T);
  const r = azar(77);
  for (let i = 0; i < 9; i++) px(ctx, x + Math.floor(r() * 15), y + Math.floor(r() * 15), i % 3 ? '#cbb994' : '#f6efe0');
  px(ctx, x, y + 15, '#d6c7aa', T, 1);
}
function baldosaColor(base: string, junta: string, brillo: string): Pintor {
  return (ctx, x, y) => {
    px(ctx, x, y, base, T, T);
    px(ctx, x, y, junta, T, 1); px(ctx, x, y, junta, 1, T);
    px(ctx, x + 2, y + 2, brillo, 4, 1);
  };
}
function antiestatico(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#c4d2ea', T, T);
  for (let a = 3; a < T; a += 6) for (let b = 3; b < T; b += 6) px(ctx, x + a, y + b, '#a4b6d6');
  px(ctx, x, y, '#b0c0de', T, 1); px(ctx, x, y, '#b0c0de', 1, T);
}
function chapa(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#a2a8b2', T, T);
  for (let a = 0; a < T; a += 4) for (let b = (a / 4) % 2 ? 2 : 0; b < T; b += 4) px(ctx, x + a + 1, y + b + 1, '#c0c6ce', 2, 1);
  px(ctx, x, y, '#8c929c', T, 1); px(ctx, x, y, '#8c929c', 1, T);
}
function resina(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#eadcab', T, T);
  const r = azar(19);
  for (let i = 0; i < 4; i++) px(ctx, x + Math.floor(r() * 13), y + Math.floor(r() * 15), '#f6ecc6', 3, 1);
  px(ctx, x, y + 15, '#d6c690', T, 1);
}
function salaOscura(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#4a4660', T, T);
  px(ctx, x, y, '#3c384e', T, 1); px(ctx, x, y, '#3c384e', 1, T);
  px(ctx, x + 9, y + 9, '#56526e', 5, 5);
}

/** Alfombra azul de la recepción (se pisa): marca el camino a las salas. */
function alfombra(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#3a5a9a', T, T);
  px(ctx, x + 1, y + 1, '#4a6eb4', 14, 14);
  for (let k = 3; k < T; k += 5) px(ctx, x + k, y + 7, '#6a8ed0', 2, 2);
}

/** Fase H: alfombra granate con ribete dorado de la sala de auditoría ENAC (se pisa). */
function alfombraEnac(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#7a2a36', T, T);
  px(ctx, x, y + 1, '#d8b04a', T, 1); px(ctx, x, y + 14, '#d8b04a', T, 1);
  px(ctx, x, y + 3, '#8e3442', T, 10);
  for (let k = 2; k < T; k += 8) { px(ctx, x + k + 2, y + 6, '#b04a58', 2, 4); px(ctx, x + k + 1, y + 7, '#b04a58', 4, 2); }
}

const SUELOS: Record<string, Pintor> = {
  suelo_rec: terrazo,
  alfombra_rec: alfombra,
  alfombra_enac: alfombraEnac,
  suelo_b1: baldosaColor('#dfe5ec', '#c2cad6', '#eef2f6'),
  suelo_b2: antiestatico,
  suelo_b3: chapa,
  suelo_b4: baldosaColor('#cde6df', '#aed0c6', '#e0f2ec'),
  suelo_b5: resina,
  suelo_b6: salaOscura,
};

// ---------- paredes y puertas ----------
function muroRec(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#efe6d2', T, T);
  px(ctx, x, y + 9, '#b08a5a', T, 7); px(ctx, x, y + 9, '#c8a472', T, 1);
  px(ctx, x, y + 15, OSC, T, 1);
}
function puertaBanco(color: string): Pintor {
  return (ctx, x, y) => {
    muroRec(ctx, x, y);
    px(ctx, x + 1, y, OSC, 14, T); px(ctx, x + 2, y + 1, color, 12, 15);
    px(ctx, x + 2, y + 1, tono(color, 1.3), 12, 1);
    px(ctx, x + 4, y + 3, OSC, 8, 5); px(ctx, x + 5, y + 4, VIDRIO, 6, 3); px(ctx, x + 5, y + 4, BLANCO, 2, 1);
    px(ctx, x + 11, y + 9, '#e8c82e', 2, 2); // pomo
    px(ctx, x + 4, y + 12, tono(color, 0.75), 8, 1);
  };
}
const PUERTAS: Record<string, Pintor> = Object.fromEntries(COLOR_BANCO.map((c, i) => [`puerta_b${i + 1}`, puertaBanco(c)]));
// Fase H: puerta azul marino de la sala de auditoría ENAC, con el sello rojo en vez de ventanilla.
PUERTAS.puerta_enac = (ctx, x, y) => {
  puertaBanco('#24407a')(ctx, x, y);
  px(ctx, x + 4, y + 3, OSC, 8, 6); px(ctx, x + 5, y + 4, '#f4f1e8', 6, 4);
  px(ctx, x + 7, y + 5, '#d94a4a', 2, 2); // sello ENAC
};

// ---------- recepción ----------
function sobreTerrazo(f: (ctx: CanvasRenderingContext2D, x: number, y: number) => void): Pintor {
  return (ctx, x, y) => { terrazo(ctx, x, y); f(ctx, x, y); };
}
const RECEPCION: Record<string, Pintor> = {
  // Fase H: certificado de acreditación enmarcado (pared de la sala de auditoría)
  cuadro_enac: (ctx, x, y) => {
    muroRec(ctx, x, y);
    px(ctx, x + 2, y + 1, '#c8a040', 12, 11); px(ctx, x + 3, y + 2, '#f4f1e8', 10, 9);
    px(ctx, x + 4, y + 3, '#24407a', 8, 2); px(ctx, x + 4, y + 6, '#8a909a', 5, 1); px(ctx, x + 4, y + 8, '#8a909a', 4, 1);
    px(ctx, x + 10, y + 7, '#d94a4a', 2, 3); // lacre
  },
  muro_rec: muroRec,
  salida_rec: (ctx, x, y) => {
    px(ctx, x, y, OSC, T, T); px(ctx, x + 1, y, ACERO, 14, T);
    px(ctx, x + 2, y + 1, VIDRIO, 12, 14); px(ctx, x + 3, y + 2, BLANCO, 2, 6); px(ctx, x + 7, y + 1, ACERO, 1, 14);
    px(ctx, x + 5, y + 8, ACERO2, 1, 3); px(ctx, x + 9, y + 8, ACERO2, 1, 3);
  },
  mostrador: sobreTerrazo((ctx, x, y) => {
    px(ctx, x, y + 3, OSC, T, 13); px(ctx, x, y + 4, '#a0703e', T, 3); px(ctx, x, y + 4, '#c08a50', T, 1);
    px(ctx, x, y + 7, '#e8dcc0', T, 8); px(ctx, x + 3, y + 9, '#4f8bef', 10, 2); // franja de la marca Nexo
  }),
  planta: sobreTerrazo((ctx, x, y) => {
    px(ctx, x + 4, y + 10, OSC, 8, 6); px(ctx, x + 5, y + 11, '#b85a3a', 6, 4);
    px(ctx, x + 3, y + 2, OSC, 10, 9); px(ctx, x + 4, y + 3, '#3c9a4e', 8, 7); px(ctx, x + 5, y + 3, '#64bf68', 3, 3);
    px(ctx, x + 9, y + 6, '#2a7a3e', 2, 3);
  }),
  sofa: sobreTerrazo((ctx, x, y) => {
    px(ctx, x, y + 3, OSC, T, 12); px(ctx, x + 1, y + 4, '#3a6ea8', 14, 5); px(ctx, x + 1, y + 9, '#4f8bd0', 14, 4);
    px(ctx, x + 7, y + 9, '#3a6ea8', 1, 4); px(ctx, x + 2, y + 14, OSC, 2, 2); px(ctx, x + 12, y + 14, OSC, 2, 2);
  }),
  camara_retenidos: sobreTerrazo((ctx, x, y) => {
    px(ctx, x, y + 1, OSC, T, 15); px(ctx, x + 1, y + 2, '#6a7280', 14, 13);
    px(ctx, x + 3, y + 8, OSC, 10, 6); px(ctx, x + 4, y + 9, '#c8a472', 8, 4); // caja del lote
    for (let k = 2; k < 15; k += 3) px(ctx, x + k, y + 2, '#b0b6c0', 1, 13); // rejilla
    px(ctx, x + 1, y + 5, '#d94a4a', 14, 2); px(ctx, x + 2, y + 5, BLANCO, 2, 2); px(ctx, x + 8, y + 5, BLANCO, 2, 2); // cinta RETENIDO
  }),
  vitrina_sellos: (ctx, x, y) => {
    muroRec(ctx, x, y);
    px(ctx, x + 1, y + 1, OSC, 14, 12); px(ctx, x + 2, y + 2, '#3a3448', 12, 10);
    COLOR_BANCO.forEach((c, i) => {
      const cx = x + 3 + (i % 3) * 4, cy = y + 3 + Math.floor(i / 3) * 5;
      px(ctx, cx, cy, tono(c, 0.6), 3, 3); px(ctx, cx, cy, c, 2, 2);
    });
  },
  cuadro_iso: (ctx, x, y) => {
    muroRec(ctx, x, y);
    px(ctx, x + 2, y + 1, '#a0703e', 12, 10); px(ctx, x + 3, y + 2, BLANCO, 10, 8);
    px(ctx, x + 4, y + 3, '#4f8bef', 8, 1); px(ctx, x + 4, y + 5, '#8a909a', 6, 1); px(ctx, x + 4, y + 7, '#8a909a', 7, 1);
    px(ctx, x + 10, y + 6, '#d94a4a', 2, 3); // sello
  },
  // Fase F: pizarra del caso (seis notas de colores unidas por un hilo rojo)
  pizarra_caso: (ctx, x, y) => {
    muroRec(ctx, x, y);
    px(ctx, x + 1, y + 1, '#8a5a3a', 14, 12); px(ctx, x + 2, y + 2, '#e8e4d8', 12, 10);
    COLOR_BANCO.forEach((c, i) => px(ctx, x + 3 + (i % 3) * 4, y + 3 + Math.floor(i / 3) * 5, c, 2, 2));
    px(ctx, x + 4, y + 5, '#d94a4a', 9, 1); px(ctx, x + 4, y + 8, '#d94a4a', 9, 1); px(ctx, x + 8, y + 5, '#d94a4a', 1, 4);
  },
  reloj: (ctx, x, y) => {
    muroRec(ctx, x, y);
    px(ctx, x + 4, y + 1, OSC, 8, 8); px(ctx, x + 5, y + 2, BLANCO, 6, 6);
    px(ctx, x + 7, y + 3, OSC, 1, 3); px(ctx, x + 8, y + 5, OSC, 2, 1);
  },
  banco_espera: sobreTerrazo((ctx, x, y) => {
    px(ctx, x, y + 6, OSC, T, 7); px(ctx, x + 1, y + 7, '#8a5a3a', 14, 3); px(ctx, x + 1, y + 7, '#a8744a', 14, 1);
    px(ctx, x + 2, y + 10, OSC, 2, 5); px(ctx, x + 12, y + 10, OSC, 2, 5);
  }),
  papelera: sobreTerrazo((ctx, x, y) => {
    px(ctx, x + 5, y + 7, OSC, 6, 9); px(ctx, x + 6, y + 8, '#6a7280', 4, 7); px(ctx, x + 6, y + 8, '#8a929e', 1, 6);
  }),
  expositor: sobreTerrazo((ctx, x, y) => {
    px(ctx, x + 1, y + 1, OSC, 14, 15); px(ctx, x + 2, y + 2, VIDRIO, 12, 12); px(ctx, x + 2, y + 2, BLANCO, 2, 6);
    px(ctx, x + 4, y + 5, OSC, 3, 6); px(ctx, x + 5, y + 6, '#e0b83a', 1, 4); // frasco de jarabe
    px(ctx, x + 9, y + 6, OSC, 4, 5); px(ctx, x + 10, y + 7, '#4f8bef', 2, 3); // detergente
    px(ctx, x + 2, y + 11, '#a0703e', 12, 2);
  }),
  dispensador: sobreTerrazo((ctx, x, y) => {
    px(ctx, x + 4, y, OSC, 8, 6); px(ctx, x + 5, y + 1, '#7fc4e8', 6, 4); px(ctx, x + 5, y + 1, BLANCO, 1, 3);
    px(ctx, x + 3, y + 6, OSC, 10, 10); px(ctx, x + 4, y + 7, '#e4e8ec', 8, 8); px(ctx, x + 6, y + 9, '#4f8bef', 1, 2); px(ctx, x + 9, y + 9, '#d94a4a', 1, 2);
  }),
  mesa_auditora: sobreTerrazo((ctx, x, y) => {
    px(ctx, x, y + 4, OSC, T, 10); px(ctx, x, y + 5, '#5e3a24', T, 8); px(ctx, x, y + 5, '#8a5a3a', T, 1);
    px(ctx, x + 2, y + 2, OSC, 6, 5); px(ctx, x + 3, y + 3, BLANCO, 4, 3); px(ctx, x + 4, y + 4, '#8a909a', 2, 1); // informe
    px(ctx, x + 10, y + 3, OSC, 4, 4); px(ctx, x + 11, y + 4, '#d94a4a', 2, 2); // sello ENAC
    px(ctx, x + 1, y + 13, OSC, 2, 3); px(ctx, x + 13, y + 13, OSC, 2, 3);
  }),
};

// ---------- puestos: mesa de trabajo con un equipo encima ----------
/** Encimera que llena toda la casilla: así encaja con el suelo de cualquier sala. */
function encimera(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#d6dbe2', T, 12); px(ctx, x, y, '#e8ecf0', T, 1);
  px(ctx, x, y + 11, '#9aa2ae', T, 1); px(ctx, x, y + 12, '#6a7280', T, 4);
  px(ctx, x + 3, y + 13, '#b0b6c0', 3, 1); px(ctx, x + 10, y + 13, '#b0b6c0', 3, 1);
}
function puesto(equipo: (ctx: CanvasRenderingContext2D, x: number, y: number) => void): Pintor {
  return (ctx, x, y) => { encimera(ctx, x, y); equipo(ctx, x, y); };
}
const PUESTOS: Record<string, Pintor> = {
  banco: encimera,
  banco_balanza: puesto((ctx, x, y) => {
    px(ctx, x + 2, y + 1, OSC, 12, 10); px(ctx, x + 3, y + 2, VIDRIO, 10, 5); px(ctx, x + 3, y + 2, BLANCO, 2, 4);
    px(ctx, x + 6, y + 5, ACERO2, 4, 1); px(ctx, x + 3, y + 7, '#e4e8ec', 10, 3); px(ctx, x + 4, y + 8, '#1a2a2a', 5, 1); px(ctx, x + 4, y + 8, '#7fe07a', 3, 1);
  }),
  banco_picnometro: puesto((ctx, x, y) => {
    px(ctx, x + 6, y, OSC, 4, 3); px(ctx, x + 7, y, VIDRIO2, 2, 2);
    px(ctx, x + 4, y + 3, OSC, 8, 8); px(ctx, x + 5, y + 4, VIDRIO, 6, 6); px(ctx, x + 5, y + 6, '#e0b83a', 6, 4); px(ctx, x + 5, y + 4, BLANCO, 1, 2);
  }),
  banco_aerometro: puesto((ctx, x, y) => {
    px(ctx, x + 5, y, OSC, 6, 11); px(ctx, x + 6, y, VIDRIO, 4, 10); px(ctx, x + 6, y + 4, '#9fd0f0', 4, 6);
    px(ctx, x + 7, y + 1, '#d94a4a', 2, 4); px(ctx, x + 7, y + 5, ACERO2, 2, 4); // densímetro flotando
  }),
  banco_balon: puesto((ctx, x, y) => {
    px(ctx, x + 7, y, OSC, 2, 3); px(ctx, x + 6, y, '#d94a4a', 4, 1); // llave
    px(ctx, x + 3, y + 3, OSC, 10, 8); px(ctx, x + 4, y + 4, VIDRIO, 8, 6); px(ctx, x + 5, y + 5, BLANCO, 2, 2);
  }),
  banco_placa: puesto((ctx, x, y) => {
    px(ctx, x + 2, y + 5, OSC, 12, 6); px(ctx, x + 3, y + 6, '#e4e8ec', 10, 4); px(ctx, x + 4, y + 4, '#d94a4a', 8, 2);
    px(ctx, x + 5, y + 2, '#8a5fc8', 6, 2); px(ctx, x + 11, y + 8, '#d94a4a', 2, 1); // muestra entre placas
  }),
  banco_multimetro: puesto((ctx, x, y) => {
    px(ctx, x + 4, y + 1, OSC, 8, 10); px(ctx, x + 5, y + 2, '#e8c82e', 6, 8); px(ctx, x + 6, y + 3, '#1a2a2a', 4, 2); px(ctx, x + 6, y + 3, '#7fe07a', 3, 1);
    px(ctx, x + 7, y + 6, OSC, 2, 2); px(ctx, x + 1, y + 8, '#d94a4a', 3, 1); px(ctx, x + 12, y + 8, OSC, 3, 1);
  }),
  banco_conductimetro: puesto((ctx, x, y) => {
    px(ctx, x + 1, y + 2, OSC, 7, 8); px(ctx, x + 2, y + 3, '#e4e8ec', 5, 6); px(ctx, x + 3, y + 4, '#1a2a2a', 3, 2);
    px(ctx, x + 9, y + 4, OSC, 6, 7); px(ctx, x + 10, y + 5, VIDRIO, 4, 5); px(ctx, x + 10, y + 7, '#9fd0f0', 4, 3);
    px(ctx, x + 11, y, ACERO2, 2, 8); px(ctx, x + 7, y + 3, OSC, 4, 1); // celda y cable
  }),
  banco_iman: puesto((ctx, x, y) => {
    px(ctx, x + 2, y + 3, OSC, 9, 8); px(ctx, x + 3, y + 4, '#d94a4a', 3, 6); px(ctx, x + 8, y + 4, '#4f8bef', 2, 6); px(ctx, x + 3, y + 4, '#d94a4a', 7, 2);
    px(ctx, x + 12, y + 6, ACERO2, 2, 2); px(ctx, x + 13, y + 9, ACERO, 2, 1); px(ctx, x + 11, y + 3, '#b87333', 2, 2); // piezas
  }),
  banco_gouy: puesto((ctx, x, y) => {
    px(ctx, x + 1, y + 4, OSC, 5, 7); px(ctx, x + 2, y + 5, '#b87333', 3, 5); px(ctx, x + 10, y + 4, OSC, 5, 7); px(ctx, x + 11, y + 5, '#b87333', 3, 5);
    px(ctx, x + 7, y, OSC, 2, 9); px(ctx, x + 7, y + 4, VIDRIO2, 2, 5); // tubo colgado entre los polos
  }),
  banco_bano: puesto((ctx, x, y) => {
    px(ctx, x + 1, y + 3, OSC, 14, 8); px(ctx, x + 2, y + 4, '#7fc4e8', 12, 6); px(ctx, x + 2, y + 4, '#a8daf2', 12, 1);
    px(ctx, x + 11, y, ACERO2, 2, 6); px(ctx, x + 4, y + 1, OSC, 3, 7); px(ctx, x + 5, y + 2, BLANCO, 1, 5); px(ctx, x + 5, y + 5, '#d94a4a', 1, 2);
  }),
  banco_sublimador: puesto((ctx, x, y) => {
    px(ctx, x + 6, y, OSC, 4, 6); px(ctx, x + 7, y, '#7fc4e8', 2, 5); // dedo frío
    px(ctx, x + 3, y + 4, OSC, 10, 7); px(ctx, x + 4, y + 5, VIDRIO, 8, 5); px(ctx, x + 7, y + 5, BLANCO, 2, 1); // cristales arriba
    px(ctx, x + 4, y + 9, '#b0a080', 8, 1); px(ctx, x + 14, y + 6, ACERO2, 2, 1); // muestra y salida a vacío
  }),
  banco_crioscopo: puesto((ctx, x, y) => {
    px(ctx, x + 2, y + 5, OSC, 12, 6); px(ctx, x + 3, y + 6, '#cfe8f6', 10, 4); // baño de hielo
    px(ctx, x + 7, y, OSC, 3, 11); px(ctx, x + 8, y, BLANCO, 1, 10); px(ctx, x + 8, y + 6, '#d94a4a', 1, 4); // termómetro Beckmann
    px(ctx, x + 4, y + 7, BLANCO, 2, 1); px(ctx, x + 11, y + 8, BLANCO, 2, 1);
  }),
  banco_osmometro: puesto((ctx, x, y) => {
    px(ctx, x + 2, y + 2, OSC, 12, 9); px(ctx, x + 3, y + 3, '#e4e8ec', 10, 7); px(ctx, x + 4, y + 4, '#1a2a2a', 5, 3); px(ctx, x + 4, y + 5, '#7fe07a', 4, 1);
    px(ctx, x + 10, y + 4, OSC, 3, 5); px(ctx, x + 11, y + 4, '#2e9e5b', 1, 4); // membrana
  }),
  banco_matraces: puesto((ctx, x, y) => {
    const col = ['#d94a4a', '#4f8bef', '#2e9e5b'];
    for (let k = 0; k < 3; k++) {
      const mx = x + 1 + k * 5;
      px(ctx, mx + 1, y, OSC, 2, 5); px(ctx, mx, y + 5, OSC, 4, 6); px(ctx, mx + 1, y + 6, col[k], 2, 4); px(ctx, mx + 1, y + 1, VIDRIO, 1, 4);
    }
  }),
  banco_ostwald: puesto((ctx, x, y) => {
    px(ctx, x + 1, y + 1, OSC, 14, 10); px(ctx, x + 2, y + 2, '#a8daf2', 12, 8);
    px(ctx, x + 5, y, BLANCO, 1, 9); px(ctx, x + 10, y, BLANCO, 1, 9); px(ctx, x + 5, y + 8, BLANCO, 6, 1); // tubo en U
    px(ctx, x + 10, y + 3, '#e0b83a', 1, 3); px(ctx, x + 9, y + 2, OSC, 3, 1); px(ctx, x + 9, y + 6, OSC, 3, 1); // marcas
  }),
  banco_rotacional: puesto((ctx, x, y) => {
    px(ctx, x + 4, y, OSC, 8, 5); px(ctx, x + 5, y + 1, '#4f8bef', 6, 3); px(ctx, x + 6, y + 2, '#1a2a2a', 3, 1);
    px(ctx, x + 7, y + 5, ACERO2, 2, 3); px(ctx, x + 4, y + 7, OSC, 8, 4); px(ctx, x + 5, y + 8, '#e0b83a', 6, 2); px(ctx, x + 6, y + 8, ACERO, 4, 1);
  }),
  banco_tensiometro: puesto((ctx, x, y) => {
    px(ctx, x + 1, y, OSC, 4, 11); px(ctx, x + 2, y + 1, ACERO, 2, 9); px(ctx, x + 2, y, OSC, 10, 2); // brazo
    px(ctx, x + 10, y + 2, ACERO2, 1, 3); px(ctx, x + 8, y + 5, ACERO, 5, 1); // anillo
    px(ctx, x + 6, y + 6, OSC, 9, 5); px(ctx, x + 7, y + 7, '#e8f4a8', 7, 3); // detergente
  }),
  banco_hoppler: puesto((ctx, x, y) => {
    for (let k = 0; k < 9; k++) px(ctx, x + 3 + k, y + 1 + k, OSC, 3, 2);
    for (let k = 0; k < 9; k++) px(ctx, x + 4 + k, y + 1 + k, VIDRIO, 1, 1);
    px(ctx, x + 6, y + 3, '#d94a4a', 2, 2); px(ctx, x + 2, y + 10, ACERO2, 12, 1);
  }),
  banco_refractometro: puesto((ctx, x, y) => {
    px(ctx, x + 2, y + 5, OSC, 12, 6); px(ctx, x + 3, y + 6, '#3a3f52', 10, 4); // cuerpo
    px(ctx, x + 9, y, OSC, 4, 6); px(ctx, x + 10, y + 1, ACERO2, 2, 4); px(ctx, x + 10, y, '#1a2a2a', 2, 1); // ocular
    px(ctx, x + 3, y + 3, OSC, 5, 3); px(ctx, x + 4, y + 4, '#e8c82e', 3, 1); // prismas y luz
  }),
  banco_polarimetro: puesto((ctx, x, y) => {
    px(ctx, x, y + 4, OSC, T, 5); px(ctx, x + 1, y + 5, '#e4e8ec', 14, 3); px(ctx, x + 4, y + 5, VIDRIO, 7, 3); px(ctx, x + 5, y + 6, '#e0b83a', 5, 1);
    px(ctx, x, y + 3, '#e8c82e', 2, 1); px(ctx, x + 13, y + 2, OSC, 3, 7); px(ctx, x + 14, y + 3, ACERO2, 1, 5);
  }),
  banco_turbidimetro: puesto((ctx, x, y) => {
    px(ctx, x + 2, y + 3, OSC, 12, 8); px(ctx, x + 3, y + 4, '#e4e8ec', 10, 6); px(ctx, x + 4, y + 5, '#1a2a2a', 4, 2); px(ctx, x + 4, y + 5, '#7fe07a', 3, 1);
    px(ctx, x + 10, y, OSC, 3, 6); px(ctx, x + 11, y + 1, '#e8e0c8', 1, 4); // cubeta turbia
  }),
  banco_prisma: puesto((ctx, x, y) => {
    px(ctx, x, y + 5, BLANCO, 5, 1); // haz
    for (let k = 0; k < 5; k++) px(ctx, x + 5 + k, y + 9 - k * 2, VIDRIO2, 6 - k, 2);
    px(ctx, x + 5, y + 9, VIDRIO, 6, 1);
    ['#d94a4a', '#e8c82e', '#2e9e5b', '#4f8bef', '#8a5fc8'].forEach((c, k) => px(ctx, x + 11, y + 2 + k * 2, c, 5, 1));
  }),
  banco_ordenador: puesto((ctx, x, y) => {
    px(ctx, x + 2, y, OSC, 12, 9); px(ctx, x + 3, y + 1, '#1a2a2a', 10, 7);
    px(ctx, x + 4, y + 6, '#7fe07a', 2, 1); px(ctx, x + 6, y + 4, '#7fe07a', 2, 2); px(ctx, x + 8, y + 3, '#7fe07a', 2, 1); px(ctx, x + 10, y + 2, '#e8c82e', 2, 1);
    px(ctx, x + 7, y + 9, OSC, 2, 2);
  }),
  banco_manual: puesto((ctx, x, y) => {
    px(ctx, x + 2, y + 1, OSC, 5, 10); px(ctx, x + 3, y + 2, '#4f8bef', 3, 8);
    px(ctx, x + 7, y + 2, OSC, 5, 9); px(ctx, x + 8, y + 3, '#d94a4a', 3, 7);
    px(ctx, x + 11, y + 5, OSC, 4, 6); px(ctx, x + 12, y + 6, '#2e9e5b', 2, 4); px(ctx, x + 3, y + 4, BLANCO, 3, 1);
  }),
  banco_modelo: puesto((ctx, x, y) => {
    px(ctx, x + 7, y + 3, ACERO, 2, 6); px(ctx, x + 3, y + 5, ACERO, 10, 1);
    px(ctx, x + 6, y + 4, OSC, 4, 4); px(ctx, x + 7, y + 5, '#3a3f52', 2, 2);
    px(ctx, x + 2, y + 4, OSC, 3, 3); px(ctx, x + 2, y + 4, '#d94a4a', 2, 2); px(ctx, x + 11, y + 4, OSC, 3, 3); px(ctx, x + 11, y + 4, '#d94a4a', 2, 2);
    px(ctx, x + 7, y + 1, OSC, 2, 2); px(ctx, x + 7, y + 8, OSC, 3, 2); px(ctx, x + 8, y + 8, BLANCO, 1, 1);
  }),
  atril_auditoria: puesto((ctx, x, y) => {
    px(ctx, x + 3, y, OSC, 10, 11); px(ctx, x + 4, y + 1, '#8a5a3a', 8, 9); px(ctx, x + 5, y + 2, BLANCO, 6, 7);
    px(ctx, x + 6, y + 3, '#2e9e5b', 1, 1); px(ctx, x + 6, y + 5, '#2e9e5b', 1, 1); px(ctx, x + 6, y + 7, '#d94a4a', 1, 1);
    px(ctx, x + 8, y + 3, '#8a909a', 2, 1); px(ctx, x + 8, y + 5, '#8a909a', 2, 1); px(ctx, x + 8, y + 7, '#8a909a', 2, 1);
    px(ctx, x + 7, y, '#c8ccd4', 2, 1); // pinza
  }),
  // Fase F: carpeta roja de un lote retenido, con su etiqueta y una hoja asomando
  carpeta_lote: puesto((ctx, x, y) => {
    px(ctx, x + 3, y + 2, OSC, 11, 9); px(ctx, x + 4, y + 3, '#c23a3a', 9, 7); px(ctx, x + 4, y + 3, '#d95a50', 9, 1);
    px(ctx, x + 5, y + 1, BLANCO, 7, 2); px(ctx, x + 6, y + 5, BLANCO, 5, 3); px(ctx, x + 7, y + 6, '#d94a4a', 3, 1);
  }),
};

// ---------- objetos sueltos (cada uno sobre el suelo de su sala) ----------
function cubo(color: string): Pintor {
  return (ctx, x, y) => {
    SUELOS.suelo_b1(ctx, x, y);
    px(ctx, x + 3, y + 3, OSC, 10, 13); px(ctx, x + 4, y + 5, color, 8, 10); px(ctx, x + 3, y + 3, tono(color, 0.7), 10, 2);
    px(ctx, x + 6, y + 8, BLANCO, 4, 3); px(ctx, x + 7, y + 9, color, 2, 1);
  };
}
const SUELTOS: Record<string, Pintor> = {
  cubo_rojo: cubo('#d94a4a'),
  cubo_amarillo: cubo('#e8c82e'),
  cubo_azul: cubo('#4f8bef'),
  ducha: (ctx, x, y) => {
    SUELOS.suelo_b1(ctx, x, y);
    px(ctx, x + 7, y, OSC, 3, 16); px(ctx, x + 8, y, '#2e9e5b', 1, 16);
    px(ctx, x + 3, y + 1, OSC, 10, 3); px(ctx, x + 4, y + 2, '#2e9e5b', 8, 1); px(ctx, x + 5, y + 4, '#7fc4e8', 1, 2); px(ctx, x + 10, y + 4, '#7fc4e8', 1, 2);
    px(ctx, x + 10, y + 8, OSC, 4, 4); px(ctx, x + 11, y + 9, '#2e9e5b', 2, 2); px(ctx, x + 11, y + 9, BLANCO, 1, 1);
  },
  cuadro_electrico: (ctx, x, y) => {
    SUELOS.suelo_b2(ctx, x, y);
    px(ctx, x + 2, y + 1, OSC, 12, 14); px(ctx, x + 3, y + 2, '#c8ccd4', 10, 12);
    px(ctx, x + 6, y + 4, OSC, 4, 4); px(ctx, x + 7, y + 4, '#e8c82e', 2, 3); // rayo
    px(ctx, x + 4, y + 10, '#2e9e5b', 2, 2); px(ctx, x + 10, y + 10, '#d94a4a', 2, 2);
  },
  maqueta_satelite: (ctx, x, y) => {
    SUELOS.suelo_b2(ctx, x, y);
    px(ctx, x + 6, y + 12, OSC, 4, 4); px(ctx, x + 7, y + 8, ACERO2, 2, 5);
    px(ctx, x + 5, y + 3, OSC, 6, 6); px(ctx, x + 6, y + 4, '#e0b83a', 4, 4);
    px(ctx, x, y + 5, OSC, 5, 2); px(ctx, x + 1, y + 5, '#4f8bef', 4, 1); px(ctx, x + 11, y + 5, OSC, 5, 2); px(ctx, x + 11, y + 5, '#4f8bef', 4, 1);
  },
  botella_gas: (ctx, x, y) => {
    SUELOS.suelo_b3(ctx, x, y);
    px(ctx, x + 5, y + 2, OSC, 6, 14); px(ctx, x + 6, y + 3, '#4fae5f', 4, 12); px(ctx, x + 6, y + 3, '#7fd08a', 1, 10);
    px(ctx, x + 7, y, OSC, 2, 3); px(ctx, x + 6, y, ACERO, 4, 1);
  },
  dewar: (ctx, x, y) => {
    SUELOS.suelo_b3(ctx, x, y);
    px(ctx, x + 3, y + 3, OSC, 10, 13); px(ctx, x + 4, y + 4, '#c8ccd4', 8, 11); px(ctx, x + 5, y + 4, BLANCO, 1, 10);
    px(ctx, x + 6, y + 1, OSC, 4, 3); px(ctx, x + 7, y, '#e4f4ff', 2, 2); // vapor de N2
  },
  bomba_vacio: (ctx, x, y) => {
    SUELOS.suelo_b3(ctx, x, y);
    px(ctx, x + 1, y + 6, OSC, 14, 9); px(ctx, x + 2, y + 7, '#d94a4a', 8, 7); px(ctx, x + 10, y + 8, ACERO2, 4, 5);
    px(ctx, x + 3, y + 3, OSC, 4, 4); px(ctx, x + 4, y + 4, BLANCO, 2, 2); px(ctx, x + 4, y + 4, '#d94a4a', 1, 1); // manómetro
    px(ctx, x + 12, y + 2, ACERO2, 2, 6);
  },
  bidon_detergente: (ctx, x, y) => {
    SUELOS.suelo_b5(ctx, x, y);
    px(ctx, x + 3, y + 3, OSC, 10, 13); px(ctx, x + 4, y + 4, '#4f8bef', 8, 11); px(ctx, x + 4, y + 4, '#7aa8f4', 2, 10);
    px(ctx, x + 6, y + 8, BLANCO, 4, 4); px(ctx, x + 7, y + 9, '#e8c82e', 2, 2); // etiqueta con burbuja
    px(ctx, x + 9, y + 1, OSC, 3, 3); px(ctx, x + 10, y + 2, '#e8c82e', 1, 1);
  },
  burbujas: (ctx, x, y) => {
    SUELOS.suelo_b5(ctx, x, y);
    px(ctx, x + 2, y + 8, OSC, 12, 8); px(ctx, x + 3, y + 9, '#e8f4a8', 10, 6); // cubeta
    [[4, 3, 3], [9, 1, 4], [7, 6, 2], [12, 5, 2]].forEach(([a, b, r]) => { px(ctx, x + a, y + b, '#b8d8f0', r, r); px(ctx, x + a, y + b, BLANCO, 1, 1); });
  },
  cortina: (ctx, x, y) => {
    SUELOS.suelo_b6(ctx, x, y);
    px(ctx, x, y, '#2a2638', T, 15); for (let k = 1; k < T; k += 4) px(ctx, x + k, y, '#3c3650', 2, 15);
    px(ctx, x, y, OSC, T, 1);
  },
  lampara_sodio: (ctx, x, y) => {
    SUELOS.suelo_b6(ctx, x, y);
    px(ctx, x + 6, y + 9, OSC, 4, 7); px(ctx, x + 7, y + 9, ACERO2, 2, 6);
    px(ctx, x + 3, y + 1, OSC, 10, 9); px(ctx, x + 4, y + 2, '#f0b030', 8, 7); px(ctx, x + 5, y + 3, '#ffe48a', 4, 3);
  },
};

// ---------- cosas colgadas en la pared oscura de las salas ----------
function muroSala(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#4a5266', T, T);
  for (let f = 0; f < 4; f++) {
    px(ctx, x, y + f * 4 + 3, '#3a4052', T, 1);
    px(ctx, x + (f % 2 ? 0 : 8), y + f * 4, '#3a4052', 1, 3);
  }
  px(ctx, x, y + 14, OSC, T, 2);
}
const DE_PARED: Record<string, Pintor> = {
  estanteria_muro: (ctx, x, y) => {
    muroSala(ctx, x, y);
    px(ctx, x + 1, y + 1, OSC, 14, 13); px(ctx, x + 2, y + 2, '#8a5a3a', 12, 11);
    const col = ['#d94a4a', '#4f8bef', '#e8c82e', '#2e9e5b', BLANCO, '#8a5fc8'];
    for (let k = 0; k < 6; k++) {
      const bx = x + 3 + (k % 3) * 4, by = y + 3 + Math.floor(k / 3) * 5;
      px(ctx, bx, by, OSC, 3, 4); px(ctx, bx, by + 1, col[k], 2, 3);
    }
    px(ctx, x + 2, y + 7, '#5e3a24', 12, 1); px(ctx, x + 2, y + 12, '#5e3a24', 12, 1);
  },
  extintor_muro: (ctx, x, y) => {
    muroSala(ctx, x, y);
    px(ctx, x + 5, y + 3, OSC, 6, 12); px(ctx, x + 6, y + 4, '#d94a4a', 4, 10); px(ctx, x + 6, y + 4, '#f07a6a', 1, 8);
    px(ctx, x + 6, y + 1, OSC, 4, 3); px(ctx, x + 10, y + 2, OSC, 3, 1);
  },
  lavaojos_muro: (ctx, x, y) => {
    muroSala(ctx, x, y);
    px(ctx, x + 3, y + 2, OSC, 10, 7); px(ctx, x + 4, y + 3, '#2e9e5b', 8, 5); px(ctx, x + 6, y + 4, BLANCO, 4, 1); px(ctx, x + 7, y + 3, BLANCO, 2, 3);
    px(ctx, x + 5, y + 10, OSC, 6, 3); px(ctx, x + 6, y + 10, '#e8c82e', 4, 2);
  },
};

// ---------- fachada de Nexo QC (fondo del título) ----------
const FACHADA: Record<string, Pintor> = {
  tejado_lab: (ctx, x, y) => {
    px(ctx, x, y + 8, '#5a6470', T, 8); px(ctx, x, y + 8, '#7a8490', T, 1); px(ctx, x, y + 14, '#3a4052', T, 2);
    px(ctx, x + 10, y + 2, OSC, 4, 7); px(ctx, x + 11, y + 3, ACERO, 2, 5); // ventilación
  },
  ventana_lab: (ctx, x, y) => {
    px(ctx, x, y, '#c8ccd4', T, T); px(ctx, x, y + 15, '#a4a8b0', T, 1);
    px(ctx, x + 2, y + 3, OSC, 12, 9); px(ctx, x + 3, y + 4, '#ffe48a', 10, 7); px(ctx, x + 8, y + 4, OSC, 1, 7);
    px(ctx, x + 3, y + 4, '#fff4c0', 2, 3);
  },
  puerta_cristal: (ctx, x, y) => {
    px(ctx, x, y, '#c8ccd4', T, T);
    px(ctx, x + 2, y + 2, OSC, 12, 14); px(ctx, x + 3, y + 3, VIDRIO2, 10, 13); px(ctx, x + 8, y + 3, OSC, 1, 13);
    px(ctx, x + 2, y, '#4f8bef', 12, 2); // marquesina con el azul de Nexo
  },
  acera: (ctx, x, y) => {
    px(ctx, x, y, '#9aa0aa', T, T); px(ctx, x, y, '#b0b6c0', T, 1);
    px(ctx, x + 7, y, '#8a909a', 1, T); px(ctx, x, y + 8, '#8a909a', T, 1);
  },
};

export const PINTORES_LOTE: Record<string, Pintor> = {
  ...SUELOS, ...PUERTAS, ...RECEPCION, ...PUESTOS, ...SUELTOS, ...DE_PARED, ...FACHADA,
};

/** Los tiles propios que se pisan (el resto bloquea el paso). */
const PISABLES = new Set([...Object.keys(SUELOS), 'acera']);
export const SOLIDOS_LOTE = Object.keys(PINTORES_LOTE).filter((n) => !PISABLES.has(n));
