// Fuente pixel original de VIZKA. Celda de 6×10 px (5 de letra + 1 de separación).
// Fila 0: tildes de mayúsculas · filas 1-7: cuerpo de mayúsculas y números ·
// filas 3-7: altura de las minúsculas · filas 8-9: rabitos (g, j, p, q, y).
// Cada glifo se escribe con las filas 1..9 separadas por '/', 'X' = píxel encendido.

export const CELDA_ANCHO = 6;
export const CELDA_ALTO = 10;
export const INTERLINEA = 11;

const BASE: Record<string, string> = {
  A: '.XXX./X...X/X...X/XXXXX/X...X/X...X/X...X',
  B: 'XXXX./X...X/X...X/XXXX./X...X/X...X/XXXX.',
  C: '.XXX./X...X/X..../X..../X..../X...X/.XXX.',
  D: 'XXXX./X...X/X...X/X...X/X...X/X...X/XXXX.',
  E: 'XXXXX/X..../X..../XXXX./X..../X..../XXXXX',
  F: 'XXXXX/X..../X..../XXXX./X..../X..../X....',
  G: '.XXX./X...X/X..../X.XXX/X...X/X...X/.XXXX',
  H: 'X...X/X...X/X...X/XXXXX/X...X/X...X/X...X',
  I: '.XXX./..X../..X../..X../..X../..X../.XXX.',
  J: '..XXX/...X./...X./...X./...X./X..X./.XX..',
  K: 'X...X/X..X./X.X../XX.../X.X../X..X./X...X',
  L: 'X..../X..../X..../X..../X..../X..../XXXXX',
  M: 'X...X/XX.XX/X.X.X/X.X.X/X...X/X...X/X...X',
  N: 'X...X/XX..X/X.X.X/X..XX/X...X/X...X/X...X',
  O: '.XXX./X...X/X...X/X...X/X...X/X...X/.XXX.',
  P: 'XXXX./X...X/X...X/XXXX./X..../X..../X....',
  Q: '.XXX./X...X/X...X/X...X/X.X.X/X..X./.XX.X',
  R: 'XXXX./X...X/X...X/XXXX./X.X../X..X./X...X',
  S: '.XXXX/X..../X..../.XXX./....X/....X/XXXX.',
  T: 'XXXXX/..X../..X../..X../..X../..X../..X..',
  U: 'X...X/X...X/X...X/X...X/X...X/X...X/.XXX.',
  V: 'X...X/X...X/X...X/X...X/X...X/.X.X./..X..',
  W: 'X...X/X...X/X...X/X.X.X/X.X.X/X.X.X/.X.X.',
  X: 'X...X/X...X/.X.X./..X../.X.X./X...X/X...X',
  Y: 'X...X/X...X/.X.X./..X../..X../..X../..X..',
  Z: 'XXXXX/....X/...X./..X../.X.../X..../XXXXX',
  a: '//.XXX./....X/.XXXX/X...X/.XXXX',
  b: 'X..../X..../XXXX./X...X/X...X/X...X/XXXX.',
  c: '//.XXX./X..../X..../X...X/.XXX.',
  d: '....X/....X/.XXXX/X...X/X...X/X...X/.XXXX',
  e: '//.XXX./X...X/XXXXX/X..../.XXX.',
  f: '..XX./.X..X/.X.../XXX../.X.../.X.../.X...',
  g: '//.XXXX/X...X/X...X/X...X/.XXXX/....X/.XXX.',
  h: 'X..../X..../XXXX./X...X/X...X/X...X/X...X',
  i: '..X..//.XX../..X../..X../..X../.XXX.',
  j: '...X.//..XX./...X./...X./...X./...X./X..X./.XX..',
  k: 'X..../X..../X..X./X.X../XX.../X.X../X..X.',
  l: '.XX../..X../..X../..X../..X../..X../.XXX.',
  m: '//XX.X./X.X.X/X.X.X/X.X.X/X...X',
  n: '//XXXX./X...X/X...X/X...X/X...X',
  o: '//.XXX./X...X/X...X/X...X/.XXX.',
  p: '//XXXX./X...X/X...X/X...X/XXXX./X..../X....',
  q: '//.XXXX/X...X/X...X/X...X/.XXXX/....X/....X',
  r: '//X.XX./XX..X/X..../X..../X....',
  s: '//.XXXX/X..../.XXX./....X/XXXX.',
  t: '.X.../.X.../XXXX./.X.../.X.../.X..X/..XX.',
  u: '//X...X/X...X/X...X/X..XX/.XX.X',
  v: '//X...X/X...X/X...X/.X.X./..X..',
  w: '//X...X/X...X/X.X.X/X.X.X/.X.X.',
  x: '//X...X/.X.X./..X../.X.X./X...X',
  y: '//X...X/X...X/X...X/X...X/.XXXX/....X/.XXX.',
  z: '//XXXXX/...X./..X../.X.../XXXXX',
  '0': '.XXX./X...X/X..XX/X.X.X/XX..X/X...X/.XXX.',
  '1': '..X../.XX../..X../..X../..X../..X../.XXX.',
  '2': '.XXX./X...X/....X/...X./..X../.X.../XXXXX',
  '3': 'XXXX./....X/....X/.XXX./....X/....X/XXXX.',
  '4': '...X./..XX./.X.X./X..X./XXXXX/...X./...X.',
  '5': 'XXXXX/X..../XXXX./....X/....X/X...X/.XXX.',
  '6': '.XXX./X..../X..../XXXX./X...X/X...X/.XXX.',
  '7': 'XXXXX/....X/...X./..X../..X../..X../..X..',
  '8': '.XXX./X...X/X...X/.XXX./X...X/X...X/.XXX.',
  '9': '.XXX./X...X/X...X/.XXXX/....X/....X/.XXX.',
  ' ': '',
  '.': '//////..X..',
  ',': '//////..X../.X...',
  ':': '///..X..///..X..',
  ';': '///..X..///..X../.X...',
  '!': '..X../..X../..X../..X../..X..//..X..',
  '¡': '//..X..//..X../..X../..X../..X../..X..',
  '?': '.XXX./X...X/....X/...X./..X..//..X..',
  '¿': '//..X..//..X../.X.../X..../X...X/.XXX.',
  '-': '////.XXX.',
  '+': '//..X../..X../XXXXX/..X../..X..',
  '=': '///XXXXX//XXXXX',
  '/': '....X/....X/...X./..X../.X.../X..../X....',
  '(': '...X./..X../.X.../.X.../.X.../..X../...X.',
  ')': '.X.../..X../...X./...X./...X./..X../.X...',
  '[': '.XXX./.X.../.X.../.X.../.X.../.X.../.XXX.',
  ']': '.XXX./...X./...X./...X./...X./...X./.XXX.',
  '%': 'XX..X/XX..X/...X./..X../.X.../X..XX/X..XX',
  '"': '.X.X./.X.X.',
  "'": '..X../..X..',
  '°': '.XX../X..X./.XX..',
  'º': '.XX../X..X./.XX..',
  'ª': '.XX../X..X./.XXX.',
  '#': '.X.X./XXXXX/.X.X./.X.X./XXXXX/.X.X.',
  '<': '/...X./..X../.X.../..X../...X.',
  '>': '/.X.../..X../...X./..X../.X...',
  '≥': '/.X.../..X../...X./..X../.X.../XXXXX',
  '≤': '/...X./..X../.X.../..X../...X./XXXXX',
  '*': '//X.X.X/.XXX./X.X.X',
  '·': '////..X..',
  '|': '..X../..X../..X../..X../..X../..X../..X..',
  '_': '///////XXXXX',
  '&': '.XX../X..X./.XX../.X.../X.X.X/X..X./.XX.X',
  '€': '..XXX/.X.../XXXX./.X.../XXXX./.X.../..XXX',
  // Iconos propios del juego (caracteres especiales del motor)
  '⚗': '.XXX./..X../..X../.X.X./X...X/XXXXX/.XXX.', // matraz (vidas)
  '¢': '.XXX./X...X/X.X.X/X.X.X/X.X.X/X...X/.XXX.', // moneda (presupuesto)
  '▶': 'X..../XX.../XXX../XXXX./XXX../XX.../X....', // cursor
  '▼': '////XXXXX/.XXX./..X..', // "hay más texto"
  '▲': '////..X../.XXX./XXXXX',
  '~': '///.X..X/X.XX.',
  '^': '..X../.X.X./X...X',
  '★': '..X../..X../XXXXX/.XXX./.X.X./X...X',
  '▤': 'XXXXX/X.X.X/X.X.X/X.X.X/X.X.X/XXXXX', // libro (referencia al temario)
  '←': '//..X../.X.../XXXXX/.X.../..X..',
  '→': '//..X../...X./XXXXX/...X./..X..',
  '↑': '..X../.XXX./X.X.X/..X../..X../..X../..X..',
  '↓': '..X../..X../..X../..X../X.X.X/.XXX./..X..',
  '⚠': '..X../.X.X./.X.X./X.X.X/X...X/XXXXX', // aviso (expedientes contradictorios)
  'Ω': '.XXX./X...X/X...X/X...X/.X.X./.X.X./XX.XX', // ohmio (unidades eléctricas, Cartucho 03)
  '✔': '/....X/...XX/X.XX./XXX../.X...',
  '✘': '/X...X/.X.X./..X../.X.X./X...X',
  '♥': '/.X.X./XXXXX/XXXXX/.XXX./..X..',
  // Símbolos de química (Cartucho 02)
  '⇌': '/...X./XXXXX//XXXXX/.X...',
  'Δ': '//..X../.X.X./.X.X./X...X/XXXXX',
  'µ': '//X...X/X...X/X...X/X..XX/XXX.X/X..../X....',
  'π': '//XXXXX/.X.X./.X.X./.X.X./.X..X',
  'α': '//.XX.X/X..X./X..X./X..X./.XX.X',
  'β': '.XX../X..X./X.X../X..X./X..X./XXX../X..../X....',
  'λ': 'X..../.X.../.X.../..X../.X.X./X...X/X...X',
  'Λ': '..X../.X.X./.X.X./X...X/X...X/X...X/X...X',
  'κ': '//X..X./X.X../XX.../X.X../X..X.',
  'ρ': '//.XXX./X...X/X...X/X...X/XXXX./X..../X....',
  'σ': '//.XXXX/X..X./X...X/X...X/.XXX.',
  'γ': '//X...X/.X.X./.X.X./..X../..X../.X.X./..X..', // gamma (coeficiente de actividad, Cartucho 03)
  'ν': '//X...X/X...X/X..X./X.X../XX...', // nu
  'η': '//X.XX./XX..X/X...X/X...X/X...X/....X/....X', // eta
  'θ': '.XXX./X...X/X...X/XXXXX/X...X/X...X/.XXX.', // theta
  'τ': '//XXXXX/..X../..X../..X.X/...X.', // tau
  'δ': '.XXX./X..../.XX../X..X./X...X/X...X/.XXX.',
  'Å': '..X../.XXX./X...X/XXXXX/X...X/X...X/X...X',
  '≈': '//.X..X/X.XX.//.X..X/X.XX.',
  '≡': '//XXXXX//XXXXX//XXXXX',
  '±': '//..X../..X../XXXXX/..X../..X../XXXXX',
  '×': '//X...X/.X.X./..X../.X.X./X...X',
  '÷': '//..X..//XXXXX//..X..',
  '√': '..XXX/..X../..X../..X../X.X../.XX../..X..',
};

// Subíndices (₀-₉) y superíndices (⁰-⁹, ⁺, ⁻): cifras pequeñas de 3×5.
const MINI: Record<string, string[]> = {
  '0': ['XXX', 'X.X', 'X.X', 'X.X', 'XXX'],
  '1': ['.X.', 'XX.', '.X.', '.X.', 'XXX'],
  '2': ['XXX', '..X', 'XXX', 'X..', 'XXX'],
  '3': ['XXX', '..X', '.XX', '..X', 'XXX'],
  '4': ['..X', '.XX', 'X.X', 'XXX', '..X'],
  '5': ['XXX', 'X..', 'XXX', '..X', 'XXX'],
  '6': ['XXX', 'X..', 'XXX', 'X.X', 'XXX'],
  '7': ['XXX', '..X', '.X.', '.X.', '.X.'],
  '8': ['XXX', 'X.X', 'XXX', 'X.X', 'XXX'],
  '9': ['XXX', 'X.X', 'XXX', '..X', 'XXX'],
  '+': ['...', '.X.', 'XXX', '.X.', '...'],
  '-': ['...', '...', 'XXX', '...', '...'],
  n: ['...', 'XX.', 'X.X', 'X.X', 'X.X'],
};
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
for (let d = 0; d < 10; d++) {
  const filas5 = MINI[String(d)].map((f) => `.${f}.`);
  BASE[SUB[d]] = `////${filas5.join('/')}`;
  BASE[SUP[d]] = filas5.join('/');
}
BASE['⁺'] = MINI['+'].map((f) => `.${f}.`).join('/');
BASE['⁻'] = MINI['-'].map((f) => `.${f}.`).join('/');
// Subíndices de fórmulas generales (CₙH₂ₙ₊₂).
BASE['ₙ'] = `////${MINI.n.map((f) => `.${f}.`).join('/')}`;
BASE['₊'] = `////${MINI['+'].map((f) => `.${f}.`).join('/')}`;

// Tildes y diéresis que se componen sobre la letra base.
const ACENTOS: Record<string, [string, string[]]> = {
  á: ['a', ['...X.', '..X..']],
  é: ['e', ['...X.', '..X..']],
  í: ['i', ['...X.', '..X..']],
  ó: ['o', ['...X.', '..X..']],
  ú: ['u', ['...X.', '..X..']],
  ü: ['u', ['.....', '.X.X.']],
  ñ: ['n', ['.XX.X', 'X.XX.']],
  ç: ['c', []],
};
const ACENTOS_MAY: Record<string, [string, string]> = {
  Á: ['A', '..XX.'],
  É: ['E', '..XX.'],
  Í: ['I', '..XX.'],
  Ó: ['O', '..XX.'],
  Ú: ['U', '..XX.'],
  Ü: ['U', '.X.X.'],
  Ñ: ['N', '.XXXX'],
};

/** Devuelve las 10 filas de 5 píxeles de un glifo. */
function filas(def: string): string[] {
  const partes = def === '' ? [] : def.split('/');
  const out = ['.....'];
  for (let i = 0; i < 9; i++) out.push((partes[i] ?? '').padEnd(5, '.'));
  return out;
}

function construir(): Map<string, string[]> {
  const m = new Map<string, string[]>();
  for (const [ch, def] of Object.entries(BASE)) m.set(ch, filas(def));
  for (const [ch, [base, marca]] of Object.entries(ACENTOS)) {
    const g = [...(m.get(base) as string[])];
    if (marca.length) {
      g[1] = marca[0];
      g[2] = marca[1];
    }
    m.set(ch, g);
  }
  for (const [ch, [base, marca]] of Object.entries(ACENTOS_MAY)) {
    const g = [...(m.get(base) as string[])];
    g[0] = marca;
    m.set(ch, g);
  }
  return m;
}

export const GLIFOS: Map<string, string[]> = construir();
export const CARACTERES: string = [...GLIFOS.keys()].join('');
export const CARACTERES_POR_FILA = 16;
