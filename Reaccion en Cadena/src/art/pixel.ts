// Utilidades de pixel art: lienzos, colores y plantillas de texto ("#..#").
// Todo el arte del juego se dibuja en código a partir de estas funciones.

export function lienzo(ancho: number, alto: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  return c;
}

export function ctx2d(c: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D no disponible');
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

export function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, w = 1, h = 1): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

/** Convierte '#rrggbb' en [r, g, b]. */
export function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function hex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Oscurece (f<1) o aclara (f>1) un color. */
export function tono(color: string, f: number): string {
  const [r, g, b] = rgb(color);
  if (f <= 1) return hex(r * f, g * f, b * f);
  const k = f - 1;
  return hex(r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k);
}

export function numero(color: string): number {
  return parseInt(color.replace('#', ''), 16);
}

/**
 * Dibuja una plantilla de texto: cada carácter es un píxel y la paleta dice su color.
 * '.' o ' ' = transparente.
 */
export function plantilla(
  ctx: CanvasRenderingContext2D,
  filas: string[],
  paleta: Record<string, string>,
  ox = 0,
  oy = 0,
  espejo = false,
): void {
  filas.forEach((fila, y) => {
    for (let x = 0; x < fila.length; x++) {
      const ch = fila[x];
      if (ch === '.' || ch === ' ') continue;
      const color = paleta[ch];
      if (!color) continue;
      const dx = espejo ? fila.length - 1 - x : x;
      px(ctx, ox + dx, oy + y, color);
    }
  });
}

/** Generador pseudoaleatorio con semilla (para que el arte salga siempre igual). */
export function azar(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
