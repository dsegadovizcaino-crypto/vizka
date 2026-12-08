// Utilidades de texto puras (sin Phaser): normalizar caracteres, partir en líneas, plantillas.
import { GLIFOS } from '../art/fuente-datos.ts';

const SUSTITUTOS: Record<string, string> = {
  '“': '"', '”': '"', '«': '"', '»': '"', '‘': "'", '’': "'", '´': "'", '`': "'",
  '–': '-', '—': '-', '−': '-', '…': '...', '×': 'x', '⇒': '→', '–>': '→',
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  '⁰': '0', '¹': '1', '²': '2', '³': '3', 'À': 'A', 'È': 'E', 'Ò': 'O', 'à': 'a', 'è': 'e', 'ò': 'o',
  'Ç': 'C', '\t': ' ', ' ': ' ', '📖': '▤','✓': '✔', '✗': '✘', '±': '+-',
};

/** Cambia los caracteres que la fuente no tiene por equivalentes que sí tiene. */
export function normalizar(texto: string): string {
  let out = '';
  for (const ch of texto) {
    if (ch === '\n' || GLIFOS.has(ch)) out += ch;
    else if (SUSTITUTOS[ch] !== undefined) out += SUSTITUTOS[ch];
    else {
      const sinTilde = ch.normalize('NFD').replace(/[̀-ͯ]/g, '');
      out += GLIFOS.has(sinTilde) ? sinTilde : '?';
    }
  }
  return out;
}

/** Parte un texto en líneas de como mucho `max` caracteres, respetando palabras y saltos '\n'. */
export function envolver(texto: string, max: number): string[] {
  const lineas: string[] = [];
  for (const parrafo of normalizar(texto).split('\n')) {
    let actual = '';
    for (const palabra of parrafo.split(' ')) {
      let p = palabra;
      while (p.length > max) {
        // palabra más larga que la línea: se corta
        if (actual) {
          lineas.push(actual);
          actual = '';
        }
        lineas.push(p.slice(0, max));
        p = p.slice(max);
      }
      if (!actual) actual = p;
      else if (actual.length + 1 + p.length <= max) actual += ' ' + p;
      else {
        lineas.push(actual);
        actual = p;
      }
    }
    lineas.push(actual);
  }
  return lineas;
}

/**
 * Agrupa líneas en páginas de como mucho `n` líneas, repartiéndolas por igual
 * (7 líneas en páginas de 3 → 3+2+2, no 3+3+1) para que ninguna página se quede
 * con una sola palabra suelta. Si puede, corta la página donde acaba una frase.
 */
export function paginar(lineas: string[], n: number): string[][] {
  if (!lineas.length) return [['']];
  const paginas: string[][] = [];
  let i = 0;
  let quedan = Math.ceil(lineas.length / n);
  while (i < lineas.length) {
    const resto = lineas.length - i;
    if (quedan <= 1) {
      paginas.push(lineas.slice(i));
      break;
    }
    const ideal = Math.ceil(resto / quedan);
    const min = Math.max(1, resto - (quedan - 1) * n, ideal - 1);
    const max = Math.min(n, resto - (quedan - 1));
    let tam = ideal;
    // Preferimos acabar la página en fin de frase si está cerca del tamaño ideal.
    for (const t of [ideal, ideal + 1, ideal - 1]) {
      if (t >= min && t <= max && /[.!?:]$/.test(lineas[i + t - 1] ?? '')) {
        tam = t;
        break;
      }
    }
    paginas.push(lineas.slice(i, i + tam));
    i += tam;
    quedan--;
  }
  return paginas;
}

/**
 * Rellena una plantilla: {nombre} → nombre del jugador, {o/a} → según el género elegido.
 * Cualquier {x/y} elige la primera forma (masculino) o la segunda (femenino).
 */
export function rellenar(texto: string, nombre: string, femenino: boolean): string {
  return texto
    .replace(/\{nombre\}/g, nombre)
    .replace(/\{([^{}/]*)\/([^{}/]*)\}/g, (_m, a: string, b: string) => (femenino ? b : a));
}
