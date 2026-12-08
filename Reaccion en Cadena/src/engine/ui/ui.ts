// Piezas de interfaz reutilizables: texto pixel, cajas con borde Vizka y menús.
import Phaser from 'phaser';
import { FUENTE } from '../../art/fuente.ts';
import { CELDA_ANCHO, INTERLINEA } from '../../art/fuente-datos.ts';
import { normalizar } from '../texto.ts';
import { pulsa, simularPulsacion } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';

export const ANCHO = 240;
export const ALTO = 160;

export const COL = {
  crema: 0xf4f1e8,
  oscuro: 0x14141c,
  azul: 0x1f5fd6,
  azulClaro: 0x4f8bef,
  verde: 0x146b3a,
  verdeClaro: 0x2e9e5b,
  gris: 0x8a8a9a,
  grisOscuro: 0x3a3f52,
  fondo: 0x1b2440,
  noche: 0x0b0f1e,
  rojo: 0xd94a4a,
  naranja: 0xe88a2e,
  amarillo: 0xe8c82e,
  ok: 0x3fae5a,
  oro: 0xffd84a,
};

export const COLOR_DOMINIO: Record<string, number> = {
  rojo: COL.rojo,
  naranja: COL.naranja,
  amarillo: COL.amarillo,
  verde: COL.ok,
  gris: COL.grisOscuro,
};

export { CELDA_ANCHO, INTERLINEA };

/** Texto con la fuente pixel. */
export function txt(
  scene: Phaser.Scene,
  x: number,
  y: number,
  s: string,
  color: number = COL.oscuro,
  escala = 1,
): Phaser.GameObjects.BitmapText {
  const t = scene.add.bitmapText(x, y, FUENTE, normalizar(s), CELDA_ANCHO * escala);
  t.setTint(color);
  return t;
}

/** Ancho en píxeles de un texto de una línea. */
export function anchoTexto(s: string, escala = 1): number {
  return normalizar(s).length * CELDA_ANCHO * escala;
}

/** Caja con borde de dos tonos (azul y verde Vizka). */
export function caja(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  estilo: 'claro' | 'oscuro' = 'claro',
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(COL.oscuro).fillRect(x, y, w, h);
  g.fillStyle(COL.azul).fillRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle(COL.verdeClaro).fillRect(x + 3, y + 3, w - 6, h - 6);
  g.fillStyle(estilo === 'claro' ? COL.crema : COL.fondo).fillRect(x + 4, y + 4, w - 8, h - 8);
  g.fillStyle(COL.azulClaro).fillRect(x + 1, y + 1, w - 2, 1);
  return g;
}

export interface OpcionesMenu {
  color?: number;
  colorSel?: number;
  interlinea?: number;
  alElegir: (i: number) => void;
  alCancelar?: () => void;
  deshabilitadas?: number[];
}

/** Menú vertical con cursor ▶. Se maneja con cruceta + A/B o tocando las opciones. */
export class Menu {
  indice = 0;
  activo = true;
  private textos: Phaser.GameObjects.BitmapText[] = [];
  private cursor: Phaser.GameObjects.BitmapText;
  private zonas: Phaser.GameObjects.Zone[] = [];
  private x: number;
  private y: number;
  private op: OpcionesMenu;
  private n: number;

  constructor(scene: Phaser.Scene, x: number, y: number, opciones: string[], op: OpcionesMenu) {
    this.x = x;
    this.y = y;
    this.op = op;
    this.n = opciones.length;
    const paso = op.interlinea ?? INTERLINEA + 1;
    opciones.forEach((o, i) => {
      const t = txt(scene, x + 8, y + i * paso, o, op.color ?? COL.oscuro);
      this.textos.push(t);
      const z = scene.add
        .zone(x, y + i * paso - 1, Math.max(anchoTexto(o) + 10, 40), paso)
        .setOrigin(0, 0)
        .setInteractive();
      z.on('pointerdown', () => {
        if (!this.activo || this.estaDeshabilitada(i)) return;
        this.indice = i;
        this.refrescar();
        simularPulsacion('a');
      });
      this.zonas.push(z);
    });
    this.cursor = txt(scene, x, y, '▶', op.colorSel ?? COL.azul);
    while (this.estaDeshabilitada(this.indice) && this.indice < this.n - 1) this.indice++;
    this.refrescar();
  }

  private estaDeshabilitada(i: number): boolean {
    return this.op.deshabilitadas?.includes(i) ?? false;
  }

  setDepth(d: number): this {
    [...this.textos, this.cursor].forEach((t) => t.setDepth(d));
    this.zonas.forEach((z) => z.setDepth(d));
    return this;
  }

  setScrollFactor(f: number): this {
    [...this.textos, this.cursor].forEach((t) => t.setScrollFactor(f));
    this.zonas.forEach((z) => z.setScrollFactor(f));
    return this;
  }

  private refrescar(): void {
    const paso = this.op.interlinea ?? INTERLINEA + 1;
    this.cursor.setPosition(this.x, this.y + this.indice * paso);
    this.textos.forEach((t, i) => {
      if (this.estaDeshabilitada(i)) t.setTint(COL.gris);
      else t.setTint(i === this.indice ? (this.op.colorSel ?? COL.azul) : (this.op.color ?? COL.oscuro));
    });
  }

  mover(d: number): void {
    let i = this.indice;
    for (let k = 0; k < this.n; k++) {
      i = (i + d + this.n) % this.n;
      if (!this.estaDeshabilitada(i)) break;
    }
    if (i !== this.indice) sfx.cursor();
    this.indice = i;
    this.refrescar();
  }

  /** Llamar en update(). */
  actualizar(): void {
    if (!this.activo) return;
    if (pulsa('arriba')) this.mover(-1);
    if (pulsa('abajo')) this.mover(1);
    if (pulsa('a')) {
      sfx.aceptar();
      this.op.alElegir(this.indice);
    } else if (pulsa('b') && this.op.alCancelar) {
      sfx.cancelar();
      this.op.alCancelar();
    }
  }

  destruir(): void {
    this.activo = false;
    [...this.textos, this.cursor, ...this.zonas].forEach((o) => o.destroy());
  }
}

/** Botón tocable que equivale a pulsar un botón del mando. */
export function zonaTactil(scene: Phaser.Scene, x: number, y: number, w: number, h: number, boton: 'a' | 'b' | 'izquierda' | 'derecha' | 'arriba' | 'abajo'): Phaser.GameObjects.Zone {
  const z = scene.add.zone(x, y, w, h).setOrigin(0, 0).setInteractive();
  z.on('pointerdown', () => simularPulsacion(boton));
  return z;
}

/** Imagen de Phaser a partir de datos RGBA (para el logo). */
export function texturaDesdeImagen(scene: Phaser.Scene, clave: string, img: { ancho: number; alto: number; datos: Uint8ClampedArray }): void {
  if (scene.textures.exists(clave)) return;
  const c = document.createElement('canvas');
  c.width = img.ancho;
  c.height = img.alto;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  ctx.putImageData(new ImageData(new Uint8ClampedArray(img.datos), img.ancho, img.alto), 0, 0);
  scene.textures.addCanvas(clave, c);
}
