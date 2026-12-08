// Manual del técnico: las fichas que has desbloqueado practicando. Solo de consulta.
import Phaser from 'phaser';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { fichas } from '../partida.ts';
import { limpiarPulsaciones, pulsa } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { ALTO, ANCHO, caja, COL, Menu, txt } from '../ui/ui.ts';
import type { Concepto } from '../tipos.ts';

const POR_PAGINA = 8;

export class Manual extends Phaser.Scene {
  private volver: string = ESC.mundo;
  private lista: Concepto[] = [];
  private pagina = 0;
  private menu?: Menu;
  private capa: Phaser.GameObjects.GameObject[] = [];
  private abierta: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super(ESC.manual);
  }

  init(d: { volver?: string }): void {
    this.volver = d.volver ?? ESC.mundo;
    this.pagina = 0;
  }

  create(): void {
    limpiarPulsaciones();
    this.cameras.main.setBackgroundColor(COL.fondo);
    const c = contenido();
    const mias = fichas();
    const orden = (x: Concepto) => {
      const u = c.config.unidades.find((y) => y.num === x.unidad);
      return x.unidad * 1000 + (u?.apartados.findIndex((a) => a.id === x.apartado) ?? 999);
    };
    this.lista = c.practicas.filter((x) => mias.includes(x.id)).sort((a, b) => orden(a) - orden(b));
    this.dibujar();
  }

  private paginas(): number {
    return Math.max(1, Math.ceil(this.lista.length / POR_PAGINA));
  }

  private dibujar(): void {
    this.menu?.destruir();
    this.capa.forEach((o) => o.destroy());
    this.capa = [];
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.capa.push(o), o);
    const textos = contenido().config.textos;
    add(caja(this, 2, 2, ANCHO - 4, ALTO - 4, 'claro'));
    add(txt(this, 10, 9, `▤ ${textos.manual ?? 'Manual del técnico'}`, COL.azul));
    const total = contenido().practicas.length;
    add(txt(this, ANCHO - 10, 9, `${this.lista.length}/${total}`, COL.gris).setOrigin(1, 0));
    add(this.add.graphics().fillStyle(COL.azulClaro).fillRect(10, 20, ANCHO - 20, 1));
    add(txt(this, 10, ALTO - 15, this.paginas() > 1 ? `B: volver   ← ${this.pagina + 1}/${this.paginas()} →` : 'B: volver', COL.gris));
    if (!this.lista.length) {
      add(txt(this, 10, 30, 'Aún no tienes fichas.', COL.oscuro));
      add(txt(this, 10, 41, 'Se ganan practicando en las', COL.oscuro));
      add(txt(this, 10, 52, 'misiones.', COL.oscuro));
      this.menu = undefined;
      return;
    }
    const trozo = this.lista.slice(this.pagina * POR_PAGINA, (this.pagina + 1) * POR_PAGINA);
    this.menu = new Menu(this, 10, 26, trozo.map((x) => `UD${x.unidad}·${x.apartado} ${x.ficha.titulo}`.slice(0, 34)), {
      interlinea: 13,
      alElegir: (i) => this.abrir(trozo[i]),
      alCancelar: () => this.scene.start(this.volver),
    });
  }

  private abrir(x: Concepto): void {
    if (this.menu) this.menu.activo = false;
    const h = 36 + x.ficha.lineas.length * 11;
    const y = (ALTO - h) / 2;
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.abierta.push(o), o);
    add(this.add.rectangle(0, 0, ANCHO, ALTO, COL.oscuro, 0.5).setOrigin(0, 0));
    add(caja(this, 12, y, ANCHO - 24, h, 'claro'));
    add(txt(this, 20, y + 8, x.ficha.titulo, COL.azul));
    add(txt(this, ANCHO - 20, y + 8, `UD${x.unidad}·${x.apartado}`, COL.gris).setOrigin(1, 0));
    x.ficha.lineas.forEach((l, k) => add(txt(this, 20, y + 22 + k * 11, l, COL.oscuro)));
  }

  private cerrar(): void {
    this.abierta.forEach((o) => o.destroy());
    this.abierta = [];
    if (this.menu) this.menu.activo = true;
  }

  update(): void {
    if (this.abierta.length) {
      if (pulsa('a') || pulsa('b')) {
        sfx.cancelar();
        this.cerrar();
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
      this.scene.start(this.volver);
    }
  }
}
