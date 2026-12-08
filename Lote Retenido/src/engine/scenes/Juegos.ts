// Lista de minijuegos para volver a jugarlos cuando quieras (se abren al llegar a su misión).
import Phaser from 'phaser';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { flagMinijuego } from '../minijuegos.ts';
import { cumple, partida } from '../partida.ts';
import { limpiarPulsaciones, pulsa } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { ALTO, ANCHO, caja, COL, Menu, txt } from '../ui/ui.ts';
import type { DatosMinijuego } from './Minijuego.ts';

const POR_PAGINA = 9;

export class Juegos extends Phaser.Scene {
  private pagina = 0;
  private menu?: Menu;
  private capa: Phaser.GameObjects.GameObject[] = [];
  private lista: { id: string; texto: string; abierto: boolean }[] = [];

  constructor() {
    super(ESC.juegos);
  }

  create(): void {
    limpiarPulsaciones();
    this.cameras.main.setBackgroundColor(COL.fondo);
    const c = contenido();
    const flags = partida().flags;
    this.lista = [];
    for (const m of c.niveles.misiones) {
      for (const id of m.minijuegos ?? []) {
        const mj = c.minijuegos?.find((x) => x.id === id);
        if (!mj) continue;
        const hecho = !!flags[flagMinijuego(id)];
        // Se abre al superarlo en su misión, o si la misión ya está completada.
        const abierto = hecho || cumple(`mision:${m.id}`);
        this.lista.push({ id, abierto, texto: `${hecho ? '✔' : ' '} ${m.id} ${abierto ? mj.titulo : '??? (se abre en la misión)'}`.slice(0, 34) });
      }
    }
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
    add(txt(this, 10, 9, '▶ Minijuegos', COL.azul));
    add(txt(this, ANCHO - 10, 9, `${this.lista.filter((x) => x.abierto).length}/${this.lista.length}`, COL.gris).setOrigin(1, 0));
    add(this.add.graphics().fillStyle(COL.azulClaro).fillRect(10, 20, ANCHO - 20, 1));
    add(txt(this, 10, ALTO - 15, this.paginas() > 1 ? `B: volver  ← ${this.pagina + 1}/${this.paginas()} →` : 'B: volver', COL.gris));
    if (!this.lista.length) {
      add(txt(this, 10, 30, 'Aún no hay minijuegos.', COL.oscuro));
      this.menu = undefined;
      return;
    }
    const trozo = this.lista.slice(this.pagina * POR_PAGINA, (this.pagina + 1) * POR_PAGINA);
    const cerrados = trozo.map((x, i) => (x.abierto ? -1 : i)).filter((i) => i >= 0);
    if (cerrados.length === trozo.length) {
      // Página sin ninguno abierto: solo la lista, sin cursor.
      trozo.forEach((x, i) => add(txt(this, 18, 26 + i * 12, x.texto, COL.gris)));
      this.menu = undefined;
      return;
    }
    this.menu = new Menu(this, 10, 26, trozo.map((x) => x.texto), {
      interlinea: 12,
      deshabilitadas: cerrados,
      alElegir: (i) => this.scene.start(ESC.minijuego, { ids: [trozo[i].id], volver: ESC.juegos } satisfies DatosMinijuego),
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
