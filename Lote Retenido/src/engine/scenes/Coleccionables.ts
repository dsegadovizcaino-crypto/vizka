// Submenú de coleccionables: Cifras de Oro, Fórmulas de Oro y Expedientes (solo los que tenga la asignatura).
import Phaser from 'phaser';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { cumple, partida } from '../partida.ts';
import { limpiarPulsaciones } from '../systems/input.ts';
import { ALTO, ANCHO, caja, COL, Menu, txt } from '../ui/ui.ts';
import { cuentaOro } from './Cifras.ts';
import { flagExpedienteOk } from './Expedientes.ts';

// Se recuerda al volver de una de sus pantallas (vuelven sin datos).
let ultimoVolver: string = ESC.mundo;

export class Coleccionables extends Phaser.Scene {
  private menu?: Menu;

  constructor() {
    super(ESC.coleccionables);
  }

  init(d: { volver?: string }): void {
    if (d.volver) ultimoVolver = d.volver;
  }

  create(): void {
    limpiarPulsaciones();
    this.cameras.main.setBackgroundColor(COL.fondo);
    const c = contenido();
    const filas: { texto: string; ir: () => void }[] = [];
    const cuenta = (a: number, b: number) => `${a}/${b}`.padStart(6);
    if (c.cifras?.length) {
      const [a, b] = cuentaOro('cifras');
      filas.push({ texto: `★ Cifras de Oro    ${cuenta(a, b)}`, ir: () => this.scene.start(ESC.cifras, { tipo: 'cifras', volver: ESC.coleccionables }) });
    }
    if (c.formulas?.length) {
      const [a, b] = cuentaOro('formulas');
      filas.push({ texto: `★ Fórmulas de Oro  ${cuenta(a, b)}`, ir: () => this.scene.start(ESC.cifras, { tipo: 'formulas', volver: ESC.coleccionables }) });
    }
    if (c.expedientes?.length) {
      const vistos = c.expedientes.filter((x) => cumple(x.si)).length;
      const ok = c.expedientes.filter((x) => partida().flags[flagExpedienteOk(x.id)]).length;
      filas.push({ texto: `⚠ Expedientes      ${cuenta(vistos, c.expedientes.length)}`, ir: () => this.scene.start(ESC.expedientes, { volver: ESC.coleccionables }) });
      if (ok) filas[filas.length - 1].texto += ` ✔${ok}`;
    }
    filas.push({ texto: 'Volver', ir: () => this.scene.start(ultimoVolver) });
    const h = filas.length * 14 + 46;
    const y = Math.round((ALTO - h) / 2);
    caja(this, 20, y, ANCHO - 40, h, 'claro');
    txt(this, 30, y + 8, 'Coleccionables', COL.azul);
    this.add.graphics().fillStyle(COL.azulClaro).fillRect(30, y + 19, ANCHO - 60, 1);
    this.menu = new Menu(this, 26, y + 26, filas.map((f) => f.texto), {
      interlinea: 14,
      alElegir: (i) => filas[i].ir(),
      alCancelar: () => this.scene.start(ultimoVolver),
    });
    txt(this, ANCHO / 2, y + h - 16, 'Oro: 3 aciertos seguidos', COL.gris).setOrigin(0.5, 0);
  }

  update(): void {
    this.menu?.actualizar();
  }
}
