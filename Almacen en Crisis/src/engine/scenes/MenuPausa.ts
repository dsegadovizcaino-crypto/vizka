// Menú que se abre con B desde el mapa.
import Phaser from 'phaser';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { guardarYa, partida } from '../partida.ts';
import { limpiarPulsaciones } from '../systems/input.ts';
import { ANCHO, caja, COL, Menu, txt } from '../ui/ui.ts';

export class MenuPausa extends Phaser.Scene {
  private menu?: Menu;

  constructor() {
    super(ESC.menu);
  }

  create(): void {
    limpiarPulsaciones();
    const cfg = contenido().config;
    const s = partida();
    const ok = guardarYa();
    this.add.rectangle(0, 0, ANCHO, 160, COL.oscuro, 0.45).setOrigin(0, 0);
    const opciones = [cfg.textos.ficha, cfg.textos.manual ?? 'Manual del técnico', 'Cifras de Oro', 'Minijuegos', cfg.textos.turnoNoche, 'Opciones', 'Volver al título', 'Cerrar'];
    const ancho = 140;
    const x = ANCHO - ancho - 4;
    caja(this, x, 6, ancho, opciones.length * 12 + 36, 'claro');
    txt(this, x + 8, 12, s.jugador.nombre, COL.azul);
    txt(this, x + 8, 12 + opciones.length * 12 + 14, ok ? 'Partida guardada ✔' : 'No se pudo guardar', ok ? COL.verde : COL.rojo);
    const cerrar = () => {
      this.scene.stop();
      this.scene.resume(ESC.mundo);
    };
    this.menu = new Menu(this, x + 8, 25, opciones, {
      alElegir: (i) => {
        if (i === 7) return cerrar();
        this.scene.stop(ESC.mundo);
        if (i === 0) this.scene.start(ESC.ficha, { volver: ESC.mundo });
        else if (i === 1) this.scene.start(ESC.manual, { volver: ESC.mundo });
        else if (i === 2) this.scene.start(ESC.cifras, { volver: ESC.mundo });
        else if (i === 3) this.scene.start(ESC.juegos);
        else if (i === 4) this.scene.start(ESC.turnoNoche, { volver: ESC.mundo });
        else if (i === 5) this.scene.start(ESC.opciones, { volver: ESC.mundo });
        else this.scene.start(ESC.titulo);
      },
      alCancelar: cerrar,
    });
  }

  update(): void {
    this.menu?.actualizar();
  }
}
