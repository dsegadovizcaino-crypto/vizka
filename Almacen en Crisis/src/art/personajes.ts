// Generador de personajes (pixel art original). Cada personaje es una hoja de 16×20 px por
// fotograma: filas = abajo, arriba, izquierda, derecha · columnas = quieto, paso A, paso B.
// El aspecto (piel, pelo, ropa…) lo decide el contenido, no el motor.
import { ctx2d, lienzo, plantilla, tono } from './pixel.ts';

export const ANCHO_PJ = 16;
export const ALTO_PJ = 20;
export const DIRS = ['abajo', 'arriba', 'izquierda', 'derecha'] as const;
export type Dir = (typeof DIRS)[number];

export interface Apariencia {
  plantilla?: 'persona' | 'tubo';
  piel?: string;
  pelo?: string;
  peloLargo?: boolean;
  ropa?: string; // bata, traje…
  pantalon?: string;
  gafas?: boolean; // gafas de seguridad en la frente
  carpeta?: boolean;
  liquido?: string; // para la plantilla "tubo"
}

const CUERPO: Record<'abajo' | 'arriba' | 'izquierda', string[]> = {
  abajo: [
    '................',
    '.....oooooo.....',
    '....ohhhhhho....',
    '...ohhhhhhhho...',
    '...ohGGhhGGho...',
    '...ossssssssO...',
    '...osessssesO...',
    '...ossssssssO...',
    '....ossSSsso....',
    '.....oSsssO.....',
    '...owwwSSwwwo...',
    '..owwwwwwwwwwo..',
    '..owWwwwwwwWwo..',
    '..owWwwwwwwWwo..',
    '..owWwwwwwwWwo..',
    '..oswwwwwwwwso..',
    '...owwwwwwwwo...',
  ],
  arriba: [
    '................',
    '.....oooooo.....',
    '....ohhhhhho....',
    '...ohhhhhhhho...',
    '...oggggggggo...',
    '...ohhhhhhhho...',
    '...ohhhhhhhho...',
    '...oHhhhhhhHo...',
    '....oHhhhhHo....',
    '.....oSSSSo.....',
    '...owwwwwwwwo...',
    '..owwwwwwwwwwo..',
    '..owWwwwwwwWwo..',
    '..owWwwwwwwWwo..',
    '..owWwwwwwwWwo..',
    '..oswwwwwwwwso..',
    '...owwwwwwwwo...',
  ],
  izquierda: [
    '................',
    '......ooooo.....',
    '.....ohhhhho....',
    '....ohhhhhhho...',
    '....oGGghhhho...',
    '....ossshhhho...',
    '...osesshhhho...',
    '....ossssshho...',
    '.....osSsso.....',
    '......oSso......',
    '.....owwwwo.....',
    '....owwwwwwo....',
    '....owwwwwccco..',
    '....owWwwwccco..',
    '....owWswwccco..',
    '....owWwwwwwo...',
    '.....owwwwwo....',
  ],
};

const PIERNAS: Record<'abajo' | 'izquierda', string[][]> = {
  abajo: [
    ['.....opoopo.....', '.....opoopo.....', '....okkookko....'],
    ['.....opoopo.....', '....okkoopo.....', '.........okko...'],
    ['.....opoopo.....', '.....opookko....', '....okko........'],
  ],
  izquierda: [
    ['......opo.......', '......opo.......', '.....okko.......'],
    ['.....opopo......', '....opo.opo.....', '...okko.okko....'],
    ['......opo.......', '.....opoo.......', '....okkko.......'],
  ],
};

const TUBO = [
  '................',
  '................',
  '................',
  '......oooo......',
  '.....okkkko.....',
  '.....oooooo.....',
  '.....oggggo.....',
  '.....ogggBo.....',
  '.....oeggeo.....',
  '....ooggggoo....',
  '...o.ollllo.o...',
  '.....olmmlo.....',
  '.....olllLo.....',
  '.....ollLLo.....',
  '......oLLo......',
  '.......oo.......',
];
const PATAS_TUBO = [
  ['......o..o......', '......o..o......', '.....oo..oo.....', '................'],
  ['......o..o......', '.....o...o......', '....oo...oo.....', '................'],
  ['......o..o......', '......o...o.....', '.....oo...oo....', '................'],
];

/** Solo para los tests: comprobar que las plantillas miden 16×20. */
export const PLANTILLAS = { CUERPO, PIERNAS, TUBO, PATAS_TUBO };

function paleta(a: Apariencia): Record<string, string> {
  const piel = a.piel ?? '#f2c6a0';
  const pelo = a.pelo ?? '#5a3a22';
  const ropa = a.ropa ?? '#f4f4f4';
  return {
    o: '#14141C',
    O: '#14141C',
    h: pelo,
    H: tono(pelo, 0.7),
    s: piel,
    S: tono(piel, 0.82),
    e: '#14141C',
    G: a.gafas === false ? pelo : '#9fe0ff',
    g: a.gafas === false ? pelo : '#4a5560',
    w: ropa,
    W: tono(ropa, 0.8),
    p: a.pantalon ?? '#3a4a6a',
    k: '#2a2a32',
    c: a.carpeta === false ? ropa : '#b07a3a',
    B: '#ffffff',
    l: a.liquido ?? '#4fd17a',
    L: tono(a.liquido ?? '#4fd17a', 0.75),
    m: '#14141C',
  };
}

function conPeloLargo(filas: string[], dir: Dir): string[] {
  const f = filas.map((r) => r.split(''));
  for (let y = 5; y <= 11; y++) {
    if (dir === 'abajo') {
      f[y][2] = 'o'; f[y][3] = 'h'; f[y][12] = 'h'; f[y][13] = 'o';
    } else if (dir === 'arriba') {
      f[y][2] = 'o'; f[y][13] = 'o';
      for (let x = 3; x <= 12; x++) f[y][x] = y >= 10 && (x < 4 || x > 11) ? f[y][x] : 'h';
      f[y][3] = 'h'; f[y][12] = 'h';
    } else {
      f[y][11] = 'h'; f[y][12] = 'h'; f[y][13] = 'o';
    }
  }
  return f.map((r) => r.join(''));
}

/** Crea la hoja de fotogramas de un personaje (4 filas × 3 columnas). */
export function crearHojaPersonaje(a: Apariencia): HTMLCanvasElement {
  const c = lienzo(ANCHO_PJ * 3, ALTO_PJ * 4);
  const ctx = ctx2d(c);
  const pal = paleta(a);
  DIRS.forEach((dir, fila) => {
    for (let paso = 0; paso < 3; paso++) {
      const ox = paso * ANCHO_PJ;
      const oy = fila * ALTO_PJ;
      if (a.plantilla === 'tubo') {
        plantilla(ctx, [...TUBO, ...PATAS_TUBO[paso]], pal, ox, oy);
        continue;
      }
      const base = dir === 'derecha' ? 'izquierda' : dir;
      let cuerpo = CUERPO[base];
      if (a.peloLargo) cuerpo = conPeloLargo(cuerpo, dir === 'derecha' ? 'izquierda' : dir);
      const piernas = PIERNAS[base === 'arriba' ? 'abajo' : base][paso];
      plantilla(ctx, [...cuerpo, ...piernas], pal, ox, oy, dir === 'derecha');
    }
  });
  return c;
}
