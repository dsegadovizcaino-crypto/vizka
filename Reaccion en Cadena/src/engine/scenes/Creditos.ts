// Créditos: se ven al vencer al jefe. El texto sale de config.creditos (o de uno por defecto).
import Phaser from 'phaser';
import { musica } from '../systems/musica.ts';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { partida } from '../partida.ts';
import { limpiarPulsaciones, pulsa } from '../systems/input.ts';
import { ALTO, ANCHO, COL, txt } from '../ui/ui.ts';

export function lineasCreditos(titulo: string, nombre: string, creditos?: string[]): string[] {
  const base = creditos?.length ? creditos : ['La planta vuelve a funcionar.', 'Gracias por tu trabajo.'];
  return [titulo.toUpperCase(), '', ...base.map((l) => l.replace('{nombre}', nombre)), '', `Técnico: ${nombre}`, '', 'FIN'];
}

export class Creditos extends Phaser.Scene {
  private volver: string = ESC.mundo;
  private fin = false;

  constructor() {
    super(ESC.creditos);
  }

  init(d: { volver?: string }): void {
    this.volver = d.volver ?? ESC.mundo;
    this.fin = false;
  }

  create(): void {
    musica('victoria');
    limpiarPulsaciones();
    const c = contenido();
    this.add.rectangle(0, 0, ANCHO, ALTO, COL.oscuro).setOrigin(0, 0);
    const lineas = lineasCreditos(c.config.titulo, partida().jugador.nombre, c.config.creditos);
    const cont = this.add.container(0, ALTO);
    lineas.forEach((l, k) => cont.add(txt(this, ANCHO / 2, k * 14, l, k === 0 || l === 'FIN' ? COL.oro : COL.crema, k === 0 ? 2 : 1).setOrigin(0.5, 0)));
    const total = lineas.length * 14 + ALTO;
    this.tweens.add({ targets: cont, y: -lineas.length * 14, duration: total * 45, onComplete: () => (this.fin = true) });
    txt(this, ANCHO - 3, ALTO - 10, 'A: salir', COL.gris).setOrigin(1, 0).setDepth(5);
  }

  update(): void {
    if (this.fin || pulsa('a') || pulsa('b')) this.scene.start(this.volver);
  }
}
