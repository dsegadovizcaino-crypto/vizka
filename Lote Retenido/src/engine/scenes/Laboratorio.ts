// Laboratorio de práctica: repetir cualquier mecánica ya aprendida (con su ficha ganada) cuando quieras.
// No cuenta para nada: ni racha, ni vidas, ni fichas, ni preguntas. Solo entrenar.
import Phaser from 'phaser';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { fichas } from '../partida.ts';
import { limpiarPulsaciones, pulsa } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { ALTO, ANCHO, caja, COL, Menu, txt } from '../ui/ui.ts';
import type { DatosPractica } from './Practica.ts';

const POR_PAGINA = 9;

export class Laboratorio extends Phaser.Scene {
  private pagina = 0;
  private menu?: Menu;
  private capa: Phaser.GameObjects.GameObject[] = [];
  private lista: { id: string; texto: string; abierto: boolean }[] = [];

  constructor() {
    super(ESC.laboratorio);
  }

  create(): void {
    limpiarPulsaciones();
    this.cameras.main.setBackgroundColor(COL.fondo);
    const ganadas = new Set(fichas());
    this.lista = contenido()
      .practicas.filter((k) => k.mecanica)
      .map((k) => {
        const abierto = ganadas.has(k.id);
        return { id: k.id, abierto, texto: `UD${k.unidad}·${k.apartado} ${abierto ? k.nombre : '???'}`.slice(0, 34) };
      });
    this.pagina = Math.min(this.pagina, this.paginas() - 1);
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
    add(caja(this, 2, 2, ANCHO - 4, ALTO - 4, 'claro'));
    add(txt(this, 10, 9, '⚗ Laboratorio de práctica', COL.azul));
    add(txt(this, ANCHO - 10, 9, `${this.lista.filter((x) => x.abierto).length}/${this.lista.length}`, COL.gris).setOrigin(1, 0));
    add(this.add.graphics().fillStyle(COL.azulClaro).fillRect(10, 20, ANCHO - 20, 1));
    add(txt(this, 10, ALTO - 25, 'No cuenta: ni racha ni vidas.', COL.gris));
    add(txt(this, 10, ALTO - 15, this.paginas() > 1 ? `B: volver  ← ${this.pagina + 1}/${this.paginas()} →` : 'B: volver', COL.gris));
    const trozo = this.lista.slice(this.pagina * POR_PAGINA, (this.pagina + 1) * POR_PAGINA);
    if (!trozo.some((x) => x.abierto)) {
      add(txt(this, 10, 28, 'Gana la ficha de una herramienta', COL.oscuro));
      add(txt(this, 10, 38, 'y aquí podrás repetirla.', COL.oscuro));
      this.menu = undefined;
      return;
    }
    this.menu = new Menu(this, 10, 26, trozo.map((x) => x.texto), {
      interlinea: 12,
      deshabilitadas: trozo.map((x, i) => (x.abierto ? -1 : i)).filter((i) => i >= 0),
      alElegir: (i) =>
        this.scene.start(ESC.mecanica, { mision: '', conceptos: [trozo[i].id], volver: ESC.laboratorio, laboratorio: true } satisfies DatosPractica),
      alCancelar: () => this.scene.start(ESC.mundo),
    });
  }

  update(): void {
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
      this.scene.start(ESC.mundo);
    }
  }
}
