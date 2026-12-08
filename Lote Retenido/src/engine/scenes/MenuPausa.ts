// Menú que se abre con B desde el mapa.
import Phaser from 'phaser';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { cumple, guardarYa, partida } from '../partida.ts';
import { irAPreguntas } from '../flujo.ts';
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
    // Con fórmulas o expedientes, las Cifras de Oro pasan a un submenú de «Coleccionables».
    const coleccion = contenido().formulas?.length || contenido().expedientes?.length ? 'Coleccionables' : 'Cifras de Oro';
    const opciones = [cfg.textos.ficha, cfg.textos.manual ?? 'Manual del técnico', coleccion, 'Minijuegos', 'Laboratorio', cfg.textos.turnoNoche, 'Opciones', 'Volver al título', 'Cerrar'];
    // Superado el requisito (por defecto, 5 sellos), el simulacro del examen está siempre a mano.
    const auditoria = cumple(cfg.auditoriaSi ?? 'flag:sello_5');
    if (auditoria) opciones.splice(opciones.length - 2, 0, 'Auditoría final');
    const ancho = 140;
    const x = ANCHO - ancho - 4;
    const y0 = auditoria ? 2 : 6;
    caja(this, x, y0, ancho, opciones.length * 12 + 36, 'claro');
    txt(this, x + 8, y0 + 6, s.jugador.nombre, COL.azul);
    txt(this, x + 8, y0 + 6 + opciones.length * 12 + 14, ok ? 'Partida guardada ✔' : 'No se pudo guardar', ok ? COL.verde : COL.rojo);
    const cerrar = () => {
      this.scene.stop();
      this.scene.resume(ESC.mundo);
    };
    this.menu = new Menu(this, x + 8, y0 + 19, opciones, {
      alElegir: (i) => {
        const o = opciones[i];
        if (o === 'Cerrar') return cerrar();
        this.scene.stop(ESC.mundo);
        if (o === 'Auditoría final') return irAPreguntas(this, 'AUD', ESC.mundo);
        if (i === 0) this.scene.start(ESC.ficha, { volver: ESC.mundo });
        else if (i === 1) this.scene.start(ESC.manual, { volver: ESC.mundo });
        else if (o === 'Coleccionables') this.scene.start(ESC.coleccionables, { volver: ESC.mundo });
        else if (o === 'Cifras de Oro') this.scene.start(ESC.cifras, { volver: ESC.mundo, tipo: 'cifras' });
        else if (o === 'Minijuegos') this.scene.start(ESC.juegos);
        else if (o === 'Laboratorio') this.scene.start(ESC.laboratorio);
        else if (i === 5) this.scene.start(ESC.turnoNoche, { volver: ESC.mundo });
        else if (o === 'Opciones') this.scene.start(ESC.opciones, { volver: ESC.mundo });
        else this.scene.start(ESC.titulo);
      },
      alCancelar: cerrar,
    });
  }

  update(): void {
    this.menu?.actualizar();
  }
}
