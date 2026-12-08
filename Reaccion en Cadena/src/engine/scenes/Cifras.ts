// «Cifras de Oro»: los números clave del temario. Cada uno es una moneda que se gana acertando
// sus preguntas 3 veces seguidas (en cualquier modo). Desde aquí se pueden repasar.
import Phaser from 'phaser';
import { barajar, contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { flagCifra } from '../minijuegos.ts';
import { partida, preguntaEnsenada } from '../partida.ts';
import { limpiarPulsaciones, pulsa, simularPulsacion } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { ALTO, ANCHO, caja, COL, txt } from '../ui/ui.ts';
import type { Cifra } from '../tipos.ts';
import type { DatosPregunta } from './Pregunta.ts';

const POR_PAGINA = 9;
const REPASO_MAX = 10;

interface Pagina {
  unidad: number;
  cifras: Cifra[];
  n: number;
  de: number;
}

export class Cifras extends Phaser.Scene {
  private volver: string = ESC.mundo;
  private paginas: Pagina[] = [];
  private pagina = 0;
  private capa: Phaser.GameObjects.GameObject[] = [];
  private aviso?: Phaser.GameObjects.BitmapText;

  constructor() {
    super(ESC.cifras);
  }

  init(d: { volver?: string; pagina?: number }): void {
    this.volver = d.volver ?? ESC.mundo;
    this.pagina = d.pagina ?? 0;
  }

  create(): void {
    limpiarPulsaciones();
    this.cameras.main.setBackgroundColor(COL.fondo);
    const todas = contenido().cifras ?? [];
    this.paginas = [];
    for (const u of [...new Set(todas.map((x) => x.unidad))].sort((a, b) => a - b)) {
      const suyas = todas.filter((x) => x.unidad === u);
      const de = Math.ceil(suyas.length / POR_PAGINA);
      for (let k = 0; k < de; k++) this.paginas.push({ unidad: u, cifras: suyas.slice(k * POR_PAGINA, (k + 1) * POR_PAGINA), n: k + 1, de });
    }
    this.pagina = Math.min(this.pagina, Math.max(0, this.paginas.length - 1));
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.y > ALTO - 22) simularPulsacion(p.x < 60 ? 'izquierda' : p.x > ANCHO - 60 ? 'derecha' : 'a');
    });
    this.dibujar();
  }

  private ganada(x: Cifra): boolean {
    return !!partida().flags[flagCifra(x.id)];
  }

  private dibujar(): void {
    this.capa.forEach((o) => o.destroy());
    this.capa = [];
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.capa.push(o), o);
    const todas = contenido().cifras ?? [];
    add(caja(this, 2, 2, ANCHO - 4, ALTO - 4, 'claro'));
    add(txt(this, 10, 9, '★ Cifras de Oro', COL.naranja));
    add(txt(this, ANCHO - 10, 9, `${todas.filter((x) => this.ganada(x)).length}/${todas.length}`, COL.gris).setOrigin(1, 0));
    add(this.add.graphics().fillStyle(COL.azulClaro).fillRect(10, 20, ANCHO - 20, 1));
    const pag = this.paginas[this.pagina];
    if (!pag) {
      add(txt(this, 10, 30, 'Esta asignatura no tiene cifras.', COL.oscuro));
      return;
    }
    add(txt(this, ANCHO / 2, 24, `UD${pag.unidad}${pag.de > 1 ? ` · ${pag.n}/${pag.de}` : ''}`, COL.azul).setOrigin(0.5, 0));
    const g = add(this.add.graphics());
    pag.cifras.forEach((x, k) => {
      const y = 36 + k * 11;
      const oro = this.ganada(x);
      g.fillStyle(COL.oscuro).fillCircle(11, y + 4, 4);
      g.fillStyle(oro ? COL.oro : COL.grisOscuro).fillCircle(11, y + 4, 3);
      if (oro) g.fillStyle(COL.crema).fillRect(10, y + 2, 1, 2);
      add(txt(this, 18, y, oro ? x.cifra : '¿?', oro ? COL.naranja : COL.gris));
      add(txt(this, 80, y, x.texto, COL.oscuro));
    });
    this.aviso = add(txt(this, ANCHO / 2, ALTO - 27, '', COL.rojo).setOrigin(0.5, 0));
    add(txt(this, ANCHO / 2, ALTO - 15, `← → · A: repasar UD${pag.unidad} · B: volver`, COL.gris).setOrigin(0.5, 0));
  }

  /** Repaso: preguntas de las cifras de la unidad (antes las que faltan), solo lo ya practicado. */
  private repasar(): void {
    const pag = this.paginas[this.pagina];
    if (!pag) return;
    const deUnidad = (contenido().cifras ?? []).filter((x) => x.unidad === pag.unidad);
    const faltan = deUnidad.filter((x) => !this.ganada(x));
    const elegir = (cs: Cifra[]) => barajar(cs.flatMap((x) => x.preguntas).filter((id) => preguntaEnsenada(id)));
    let ids = elegir(faltan);
    if (ids.length < REPASO_MAX) ids = [...ids, ...elegir(deUnidad.filter((x) => this.ganada(x)))];
    ids = [...new Set(ids)].slice(0, REPASO_MAX);
    if (!ids.length) {
      sfx.fallo();
      this.aviso?.setText(`Antes practica las misiones de la UD${pag.unidad}`);
      return;
    }
    sfx.aceptar();
    this.scene.start(ESC.pregunta, { ids, modo: 'entrenamiento', titulo: `Cifras de Oro · UD${pag.unidad}`, volver: ESC.cifras } satisfies DatosPregunta);
  }

  update(): void {
    const n = this.paginas.length;
    if (n > 1 && (pulsa('izquierda') || pulsa('arriba'))) {
      this.pagina = (this.pagina + n - 1) % n;
      sfx.cursor();
      this.dibujar();
    } else if (n > 1 && (pulsa('derecha') || pulsa('abajo'))) {
      this.pagina = (this.pagina + 1) % n;
      sfx.cursor();
      this.dibujar();
    } else if (pulsa('a')) this.repasar();
    else if (pulsa('b')) {
      sfx.cancelar();
      this.scene.start(this.volver);
    }
  }
}
