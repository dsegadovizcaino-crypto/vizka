// Calculadora retro que se abre encima de una pregunta (jefe, fase de cálculo).
// Rejilla de teclas manejable con la cruceta o tocando. B o OK la cierran.
import Phaser from 'phaser';
import { evaluar, pantallaCalculadora } from '../mecanicas.ts';
import { envolver } from '../texto.ts';
import { pulsa } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { ALTO, ANCHO, COL, txt } from './ui.ts';

/** Teclas de las dos calculadoras (pregunta y práctica). Las trigonométricas trabajan en grados. */
export const TECLAS = [
  ['7', '8', '9', '÷', 'C'],
  ['4', '5', '6', '×', '←'],
  ['1', '2', '3', '−', '('],
  ['0', ',', 'E', '+', ')'],
  ['log', 'ln', '^', '=', 'OK'],
  ['sen', 'asen', 'cos', 'tan', 'atan'],
];
/** Teclas que escriben una función: abren paréntesis al pulsarlas. */
export const FUNCION_CALC = new Set(['log', 'ln', 'sen', 'asen', 'cos', 'tan', 'atan']);
/** Posición y tamaño de la rejilla (6 filas de 15 px: cabe entre y = 51 y y = 141). */
export const REJILLA = { X: 118, Y: 51, W: 24, H: 15 } as const;

export class Calculadora {
  private objetos: Phaser.GameObjects.GameObject[] = [];
  private entrada = '';
  private fx = 0;
  private fy = 0;
  private g: Phaser.GameObjects.Graphics;
  private pantalla: Phaser.GameObjects.BitmapText;

  private alSalir: () => void;

  constructor(escena: Phaser.Scene, enunciado: string, alSalir: () => void) {
    this.alSalir = alSalir;
    const { X, Y, W, H } = REJILLA;
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => {
      (o as unknown as Phaser.GameObjects.Components.Depth).setDepth(60);
      this.objetos.push(o);
      return o;
    };
    // El fondo bloquea los toques sobre las opciones de la pregunta.
    add(escena.add.rectangle(0, 12, ANCHO, ALTO - 12, COL.fondo).setOrigin(0, 0).setInteractive());
    add(txt(escena, 4, 15, 'Calculadora', COL.oro));
    envolver(enunciado, 18).slice(0, 4).forEach((l, k) => add(txt(escena, 4, 28 + k * 10, l, COL.crema)));
    add(txt(escena, 4, 130, 'B: volver a la pregunta', COL.gris));
    add(escena.add.rectangle(4, 100, 110, 16, 0x9fc89a).setOrigin(0, 0));
    this.pantalla = add(txt(escena, 111, 103, '0', COL.oscuro).setOrigin(1, 0));
    this.g = add(escena.add.graphics());
    TECLAS.forEach((fila, j) => fila.forEach((t, i) => {
      add(txt(escena, X + i * W + W / 2 - 1, Y + j * H + 3, t, COL.crema).setOrigin(0.5, 0));
      const z = add(escena.add.zone(X + i * W, Y + j * H, W - 1, H - 1).setOrigin(0, 0).setInteractive());
      z.on('pointerdown', () => {
        this.fx = i;
        this.fy = j;
        this.pintar();
        this.pulsar();
      });
    }));
    this.pintar();
  }

  private pintar(): void {
    const { X, Y, W, H } = REJILLA;
    this.g.clear();
    TECLAS.forEach((fila, j) => fila.forEach((t, i) => {
      const sel = i === this.fx && j === this.fy;
      this.g.fillStyle(COL.oscuro).fillRect(X + i * W, Y + j * H, W - 1, H - 1);
      this.g.fillStyle(sel ? COL.oro : t === 'OK' ? COL.verde : i >= 3 || j === 5 ? COL.azul : COL.grisOscuro).fillRect(X + i * W + 1, Y + j * H + 1, W - 3, H - 3);
    }));
  }

  private pulsar(): void {
    const t = TECLAS[this.fy][this.fx];
    sfx.cursor();
    if (t === 'OK') return this.alSalir();
    if (t === 'C') this.entrada = '';
    else if (t === '←') this.entrada = this.entrada.slice(0, -1);
    else if (t === '=') {
      try {
        this.entrada = pantallaCalculadora(evaluar(this.entrada));
      } catch {
        this.entrada = 'Error';
      }
    } else {
      if (this.entrada === 'Error') this.entrada = '';
      this.entrada += FUNCION_CALC.has(t) ? `${t}(` : t;
    }
    this.pantalla.setText((this.entrada || '0').slice(-17));
  }

  /** Se llama en cada update mientras la calculadora está abierta. */
  actualizar(): void {
    if (pulsa('b')) return this.alSalir();
    if (pulsa('izquierda')) { this.fx = (this.fx + 4) % 5; sfx.cursor(); this.pintar(); }
    if (pulsa('derecha')) { this.fx = (this.fx + 1) % 5; sfx.cursor(); this.pintar(); }
    if (pulsa('arriba')) { this.fy = (this.fy + TECLAS.length - 1) % TECLAS.length; sfx.cursor(); this.pintar(); }
    if (pulsa('abajo')) { this.fy = (this.fy + 1) % TECLAS.length; sfx.cursor(); this.pintar(); }
    if (pulsa('a')) this.pulsar();
  }

  destruir(): void {
    this.objetos.forEach((o) => o.destroy());
    this.objetos = [];
  }
}
