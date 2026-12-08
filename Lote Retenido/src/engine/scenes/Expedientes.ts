// «Expedientes contradictorios»: donde el temario se contradice o se equivoca. Cada uno se abre al
// llegar a la misión donde se ve; en su ficha se puede marcar «preguntado al profesor».
import Phaser from 'phaser';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { cumple, marcarFlag, partida } from '../partida.ts';
import { envolver } from '../texto.ts';
import { limpiarPulsaciones, pulsa } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { ALTO, ANCHO, caja, COL, Menu, txt } from '../ui/ui.ts';
import type { Expediente } from '../tipos.ts';
import { MINIJUEGO_LIMITES } from '../minijuegos.ts';

const POR_PAGINA = 9;
const EXPEDIENTE_ANCHO = MINIJUEGO_LIMITES.expedienteAncho;

export const flagExpedienteOk = (id: string) => `exp-ok:${id}`;

let ultimoVolver: string = ESC.mundo;

export class Expedientes extends Phaser.Scene {
  private pagina = 0;
  private menu?: Menu;
  private capa: Phaser.GameObjects.GameObject[] = [];
  private detalle: Expediente | null = null;

  constructor() {
    super(ESC.expedientes);
  }

  init(d: { volver?: string }): void {
    if (d.volver) ultimoVolver = d.volver;
    this.detalle = null;
  }

  create(): void {
    limpiarPulsaciones();
    this.cameras.main.setBackgroundColor(COL.fondo);
    this.dibujar();
  }

  private lista(): Expediente[] {
    return contenido().expedientes ?? [];
  }

  private paginas(): number {
    return Math.max(1, Math.ceil(this.lista().length / POR_PAGINA));
  }

  private limpiar(): void {
    this.menu?.destruir();
    this.menu = undefined;
    this.capa.forEach((o) => o.destroy());
    this.capa = [];
  }

  private dibujar(): void {
    this.limpiar();
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.capa.push(o), o);
    const todos = this.lista();
    add(caja(this, 2, 2, ANCHO - 4, ALTO - 4, 'claro'));
    add(txt(this, 10, 9, '⚠ Expedientes', COL.naranja));
    add(txt(this, ANCHO - 10, 9, `${todos.filter((x) => cumple(x.si)).length}/${todos.length}`, COL.gris).setOrigin(1, 0));
    add(this.add.graphics().fillStyle(COL.azulClaro).fillRect(10, 20, ANCHO - 20, 1));
    const n = this.paginas();
    add(txt(this, 10, ALTO - 15, n > 1 ? `A: abrir · B: volver  ← ${this.pagina + 1}/${n} →` : 'A: abrir · B: volver', COL.gris));
    const trozo = todos.slice(this.pagina * POR_PAGINA, (this.pagina + 1) * POR_PAGINA);
    const flags = partida().flags;
    const textos = trozo.map((x) => (cumple(x.si) ? `${x.id} ${x.titulo}${flags[flagExpedienteOk(x.id)] ? ' ✔' : ''}` : `${x.id} ??? (aún no visto)`));
    const cerrados = trozo.map((x, i) => (cumple(x.si) ? -1 : i)).filter((i) => i >= 0);
    if (!trozo.length || cerrados.length === trozo.length) {
      textos.forEach((t, i) => add(txt(this, 18, 26 + i * 12, t, COL.gris)));
      return;
    }
    this.menu = new Menu(this, 10, 26, textos, {
      interlinea: 12,
      deshabilitadas: cerrados,
      alElegir: (i) => {
        this.detalle = trozo[i];
        sfx.aceptar();
        this.dibujarDetalle();
      },
      alCancelar: () => this.scene.start(ultimoVolver),
    });
  }

  private dibujarDetalle(): void {
    const x = this.detalle;
    if (!x) return;
    this.limpiar();
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.capa.push(o), o);
    add(caja(this, 2, 2, ANCHO - 4, ALTO - 4, 'claro'));
    add(txt(this, 10, 9, `⚠ ${x.id} · ${x.titulo}`, COL.naranja));
    add(this.add.graphics().fillStyle(COL.azulClaro).fillRect(10, 20, ANCHO - 20, 1));
    add(txt(this, 10, 25, 'El temario dice:', COL.rojo));
    envolver(x.temario, EXPEDIENTE_ANCHO).slice(0, 3).forEach((l, k) => add(txt(this, 14, 36 + k * 11, l, COL.oscuro)));
    add(txt(this, 10, 72, 'El juego enseña:', COL.verde));
    envolver(x.juego, EXPEDIENTE_ANCHO).slice(0, 3).forEach((l, k) => add(txt(this, 14, 83 + k * 11, l, COL.oscuro)));
    const ok = !!partida().flags[flagExpedienteOk(x.id)];
    add(txt(this, 10, 120, ok ? '✔ Preguntado al profesor' : 'Pendiente: preguntar al profesor', ok ? COL.verde : COL.gris));
    add(txt(this, 10, ALTO - 15, `A: ${ok ? 'desmarcar' : 'marcar preguntado'} · B: volver`, COL.gris));
  }

  update(): void {
    if (this.detalle) {
      if (pulsa('a')) {
        const f = flagExpedienteOk(this.detalle.id);
        marcarFlag(f, !partida().flags[f]);
        sfx.aceptar();
        this.dibujarDetalle();
      } else if (pulsa('b')) {
        sfx.cancelar();
        this.detalle = null;
        this.dibujar();
      }
      return;
    }
    const n = this.paginas();
    const izq = pulsa('izquierda');
    const der = pulsa('derecha');
    if (n > 1 && (izq || der)) {
      this.pagina = (this.pagina + (der ? 1 : n - 1)) % n;
      sfx.cursor();
      this.dibujar();
      return;
    }
    if (this.menu) this.menu.actualizar();
    else if (pulsa('b') || pulsa('a')) {
      sfx.cancelar();
      this.scene.start(ultimoVolver);
    }
  }
}
