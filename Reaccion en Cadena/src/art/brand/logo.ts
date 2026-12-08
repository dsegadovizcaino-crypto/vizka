// Logo de la marca VIZKA, dibujado a bloques. Sin dependencias del navegador:
// lo usan el juego (pantalla de arranque) y el script `npm run marca` (PNG e iconos).

export const MARCA = {
  azul: '#1F5FD6',
  azulClaro: '#4F8BEF',
  verde: '#146B3A',
  verdeClaro: '#2E9E5B',
  contorno: '#14141C',
  crema: '#F4F1E8',
} as const;

/** Letras de 6×7 bloques, trazo grueso. */
export const LETRAS: Record<string, string[]> = {
  V: ['XX..XX', 'XX..XX', 'XX..XX', 'XX..XX', '.XXXX.', '.XXXX.', '..XX..'],
  I: ['XXXXXX', '..XX..', '..XX..', '..XX..', '..XX..', '..XX..', 'XXXXXX'],
  Z: ['XXXXXX', '....XX', '...XX.', '..XX..', '.XX...', 'XX....', 'XXXXXX'],
  K: ['XX..XX', 'XX.XX.', 'XXXX..', 'XXX...', 'XXXX..', 'XX.XX.', 'XX..XX'],
  A: ['..XX..', '.XXXX.', 'XX..XX', 'XX..XX', 'XXXXXX', 'XX..XX', 'XX..XX'],
};
export const PALABRA = ['V', 'I', 'Z', 'K', 'A'];

export interface Imagen {
  ancho: number;
  alto: number;
  datos: Uint8ClampedArray; // RGBA
}

function rgbDe(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function nueva(ancho: number, alto: number, fondo?: string): Imagen {
  const datos = new Uint8ClampedArray(ancho * alto * 4);
  if (fondo) {
    const [r, g, b] = rgbDe(fondo);
    for (let i = 0; i < ancho * alto; i++) datos.set([r, g, b, 255], i * 4);
  }
  return { ancho, alto, datos };
}

function rect(img: Imagen, x: number, y: number, w: number, h: number, color: string): void {
  const [r, g, b] = rgbDe(color);
  for (let j = Math.max(0, y); j < Math.min(img.alto, y + h); j++)
    for (let i = Math.max(0, x); i < Math.min(img.ancho, x + w); i++) img.datos.set([r, g, b, 255], (j * img.ancho + i) * 4);
}

function colores(letra: string): [string, string] {
  return letra === 'K' ? [MARCA.verde, MARCA.verdeClaro] : [MARCA.azul, MARCA.azulClaro];
}

/** Dibuja una letra en (ox, oy) con bloques de `b` px y contorno de `c` px. */
function dibujarLetra(img: Imagen, letra: string, ox: number, oy: number, b: number, c: number): void {
  const filas = LETRAS[letra];
  const [base, brillo] = colores(letra);
  const lleno = (x: number, y: number) => filas[y]?.[x] === 'X';
  // 1) contorno: cada bloque ampliado c px en negro
  filas.forEach((f, y) => [...f].forEach((ch, x) => {
    if (ch === 'X') rect(img, ox + x * b - c, oy + y * b - c, b + 2 * c, b + 2 * c, MARCA.contorno);
  }));
  // 2) relleno con brillo arriba de cada bloque expuesto
  filas.forEach((f, y) => [...f].forEach((ch, x) => {
    if (ch !== 'X') return;
    rect(img, ox + x * b, oy + y * b, b, b, base);
    if (!lleno(x, y - 1)) rect(img, ox + x * b, oy + y * b, b, Math.max(1, Math.floor(b / 3)), brillo);
  }));
}

/** Logo completo. `b` = tamaño de bloque (1 = tamaño 1×). */
export function logo(b: number, fondo?: string): Imagen {
  const c = Math.max(1, Math.round(b / 4));
  const hueco = b;
  const ancho = PALABRA.length * 6 * b + (PALABRA.length - 1) * hueco + 2 * c + 2 * b;
  const alto = 7 * b + 2 * c + 2 * b;
  const img = nueva(ancho, alto, fondo);
  PALABRA.forEach((l, i) => dibujarLetra(img, l, b + c + i * (6 * b + hueco), b + c, b, c));
  return img;
}

/** Una sola letra (para la animación de arranque). */
export function letra(l: string, b: number): Imagen {
  const c = Math.max(1, Math.round(b / 4));
  const img = nueva(6 * b + 2 * c, 7 * b + 2 * c);
  dibujarLetra(img, l, c, c, b, c);
  return img;
}

/** Icono de la app: K verde pixelada sobre fondo azul, cuadrado de `lado` px. */
export function icono(lado: number): Imagen {
  const img = nueva(lado, lado, MARCA.azul);
  const b = Math.max(1, lado <= 32 ? Math.floor((lado - 2) / 7) : Math.floor((lado * 0.75) / 7));
  const c = Math.max(1, Math.round(b / 4));
  const ox = Math.floor((lado - 6 * b) / 2);
  const oy = Math.floor((lado - 7 * b) / 2);
  dibujarLetra(img, 'K', ox, oy, b, c);
  return img;
}
