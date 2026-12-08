// Creación del personaje: elegir aspecto y escribir el nombre
// (con la rejilla de letras, con el teclado del ordenador o tocando las letras).
import Phaser from 'phaser';
import { musica } from '../systems/musica.ts';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { nuevaPartida } from '../partida.ts';
import { claveJugador } from '../texturas.ts';
import { escucharTexto, limpiarPulsaciones, pulsa } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { GLIFOS } from '../../art/fuente-datos.ts';
import { ANCHO, caja, COL, txt } from '../ui/ui.ts';

const REJILLA = ['ABCDEFGHIJ', 'KLMNÑOPQRS', 'TUVWXYZÁÉÍ', 'abcdefghij', 'klmnñopqrs', 'tuvwxyzáéí', 'óúü -.'];
const ACCIONES = ['BORRAR', 'FIN'];
const MAX = 10;

export class Creacion extends Phaser.Scene {
  private paso: 'aspecto' | 'nombre' = 'aspecto';
  private aspecto = 0;
  private nombre = '';
  private cx = 0;
  private cy = 0;
  private capa: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super(ESC.creacion);
  }

  create(): void {
    musica('titulo');
    limpiarPulsaciones();
    this.paso = 'aspecto';
    this.nombre = '';
    this.cameras.main.setBackgroundColor(COL.fondo);
    this.dibujar();
    escucharTexto((e) => this.tecla(e));
    this.events.once('shutdown', () => escucharTexto(null));
  }

  private tecla(e: KeyboardEvent): boolean {
    if (this.paso !== 'nombre') return false;
    if (e.key === 'Backspace') {
      this.borrar();
      return true;
    }
    if (e.key === 'Enter') {
      this.terminar();
      return true;
    }
    if (e.key.length === 1 && GLIFOS.has(e.key) && /[\p{L} .-]/u.test(e.key)) {
      this.escribir(e.key);
      return true;
    }
    return false;
  }

  private limpiar(): void {
    this.capa.forEach((o) => o.destroy());
    this.capa = [];
  }

  private dibujar(): void {
    this.limpiar();
    const cfg = contenido().config;
    if (this.paso === 'aspecto') {
      this.capa.push(txt(this, ANCHO / 2, 10, 'Elige tu técnico o técnica', COL.crema).setOrigin(0.5, 0));
      const n = cfg.aspectosJugador.length;
      const sep = 52;
      const x0 = ANCHO / 2 - ((n - 1) * sep) / 2;
      this.time.removeAllEvents();
      cfg.aspectosJugador.forEach((a, i) => {
        const x = x0 + i * sep;
        const sel = i === this.aspecto;
        this.capa.push(caja(this, x - 22, 40, 44, 62, sel ? 'claro' : 'oscuro'));
        const s = this.add.sprite(x, 92, claveJugador(i), 0).setOrigin(0.5, 1).setScale(2);
        this.capa.push(s);
        if (sel) this.time.addEvent({ delay: 250, loop: true, callback: () => s.active && s.setFrame(String(s.frame.name) === '1' ? 2 : 1) });
        const z = this.add.zone(x - 22, 40, 44, 62).setOrigin(0, 0).setInteractive();
        z.on('pointerdown', () => {
          if (this.aspecto === i) this.elegirAspecto();
          else {
            this.aspecto = i;
            sfx.cursor();
            this.dibujar();
          }
        });
        this.capa.push(z);
        this.capa.push(txt(this, x, 106, a.nombre, sel ? COL.oro : COL.gris).setOrigin(0.5, 0));
      });
      this.capa.push(txt(this, ANCHO / 2, 132, '← → para elegir · A para aceptar', COL.crema).setOrigin(0.5, 0));
      return;
    }
    // Paso del nombre
    this.capa.push(txt(this, 8, 6, '¿Cómo te llamas?', COL.crema));
    this.capa.push(caja(this, 104, 2, 132, 18, 'claro'));
    const visible = this.nombre + (this.nombre.length < MAX ? '_' : '');
    this.capa.push(txt(this, 110, 6, visible, COL.oscuro));
    const x0 = 34, y0 = 26, dx = 18, dy = 13;
    REJILLA.forEach((fila, y) => [...fila].forEach((ch, x) => {
      const sel = this.cy === y && this.cx === x;
      const t = txt(this, x0 + x * dx, y0 + y * dy, ch === ' ' ? '·' : ch, sel ? COL.oro : COL.crema);
      this.capa.push(t);
      const z = this.add.zone(x0 + x * dx - 5, y0 + y * dy - 2, dx, dy).setOrigin(0, 0).setInteractive();
      z.on('pointerdown', () => { this.cx = x; this.cy = y; this.escribir(ch); });
      this.capa.push(z);
      if (sel) this.capa.push(txt(this, x0 + x * dx - 7, y0 + y * dy, '▶', COL.oro));
    }));
    const yA = y0 + REJILLA.length * dy + 4;
    ACCIONES.forEach((a, i) => {
      const sel = this.cy === REJILLA.length && this.cx === i;
      const x = 60 + i * 80;
      this.capa.push(txt(this, x, yA, a, sel ? COL.oro : COL.crema));
      if (sel) this.capa.push(txt(this, x - 8, yA, '▶', COL.oro));
      const z = this.add.zone(x - 8, yA - 2, 60, 13).setOrigin(0, 0).setInteractive();
      z.on('pointerdown', () => (i === 0 ? this.borrar() : this.terminar()));
      this.capa.push(z);
    });
    this.capa.push(txt(this, ANCHO / 2, 150, 'También puedes escribir con el teclado', COL.gris).setOrigin(0.5, 0));
  }

  private elegirAspecto(): void {
    sfx.aceptar();
    this.paso = 'nombre';
    this.cx = 0;
    this.cy = 0;
    this.time.removeAllEvents();
    this.dibujar();
  }

  private escribir(ch: string): void {
    if (this.nombre.length >= MAX) {
      sfx.choque();
      return;
    }
    if (ch === ' ' && (!this.nombre || this.nombre.endsWith(' '))) return;
    this.nombre += ch;
    sfx.cursor();
    this.dibujar();
  }

  private borrar(): void {
    this.nombre = this.nombre.slice(0, -1);
    sfx.cancelar();
    this.dibujar();
  }

  private terminar(): void {
    const cfg = contenido().config;
    const a = cfg.aspectosJugador[this.aspecto];
    const nombre = this.nombre.trim() || a.nombre;
    sfx.fanfarria();
    nuevaPartida(nombre, this.aspecto, a.femenino);
    this.cameras.main.fadeOut(300, 20, 20, 28);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(ESC.mundo, { nueva: true }));
  }

  update(): void {
    const n = contenido().config.aspectosJugador.length;
    if (this.paso === 'aspecto') {
      if (pulsa('izquierda')) { this.aspecto = (this.aspecto + n - 1) % n; sfx.cursor(); this.dibujar(); }
      if (pulsa('derecha')) { this.aspecto = (this.aspecto + 1) % n; sfx.cursor(); this.dibujar(); }
      if (pulsa('a')) this.elegirAspecto();
      if (pulsa('b')) { sfx.cancelar(); this.scene.start(ESC.titulo); }
      return;
    }
    const filas = REJILLA.length + 1;
    const anchoFila = (y: number) => (y === REJILLA.length ? ACCIONES.length : REJILLA[y].length);
    let mov = false;
    if (pulsa('arriba')) { this.cy = (this.cy + filas - 1) % filas; mov = true; }
    if (pulsa('abajo')) { this.cy = (this.cy + 1) % filas; mov = true; }
    if (pulsa('izquierda')) { this.cx = (this.cx + anchoFila(this.cy) - 1) % anchoFila(this.cy); mov = true; }
    if (pulsa('derecha')) { this.cx = (this.cx + 1) % anchoFila(this.cy); mov = true; }
    if (mov) {
      this.cx = Math.min(this.cx, anchoFila(this.cy) - 1);
      sfx.cursor();
      this.dibujar();
    }
    if (pulsa('a')) {
      if (this.cy === REJILLA.length) (this.cx === 0 ? this.borrar() : this.terminar());
      else this.escribir(REJILLA[this.cy][this.cx]);
    }
    if (pulsa('b')) this.borrar();
  }
}
