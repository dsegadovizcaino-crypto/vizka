// Opciones: música y efectos, y copias de la partida (exportar/importar) y de las respuestas (CSV).
import Phaser from 'phaser';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { partidaParaExportar, usarPartidaImportada } from '../partida.ts';
import { csvEventos, descargar, elegirArchivo, leerPartida } from '../systems/archivo.ts';
import { cambiarOpcion, opciones } from '../systems/opciones.ts';
import { refrescarMusica } from '../systems/musica.ts';
import { hoy } from '../systems/fechas.ts';
import { limpiarPulsaciones } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { ANCHO, caja, COL, Menu, txt } from '../ui/ui.ts';
import type { Partida } from '../systems/save.ts';

export class Opciones extends Phaser.Scene {
  private volver: string = ESC.titulo;
  private menu?: Menu;
  private capa: Phaser.GameObjects.GameObject[] = [];
  private aviso?: Phaser.GameObjects.BitmapText;
  private esperando = false;

  constructor() {
    super(ESC.opciones);
  }

  init(d: { volver?: string }): void {
    this.volver = d.volver ?? ESC.titulo;
    this.esperando = false;
  }

  create(): void {
    limpiarPulsaciones();
    this.cameras.main.setBackgroundColor(COL.fondo);
    txt(this, ANCHO / 2, 8, 'Opciones', COL.crema, 2).setOrigin(0.5, 0);
    this.aviso = txt(this, ANCHO / 2, 146, '', COL.crema).setOrigin(0.5, 0);
    this.principal(0);
  }

  private limpiar(): void {
    this.menu?.destruir();
    this.menu = undefined;
    this.capa.forEach((o) => o.destroy());
    this.capa = [];
  }

  private avisar(texto: string, color: number = COL.crema): void {
    this.aviso?.setText(texto).setTint(color);
  }

  private principal(indice: number): void {
    this.limpiar();
    const op = opciones();
    const hay = !!partidaParaExportar();
    const lista = [
      `Música: ${op.musica ? 'Sí' : 'No'}`,
      `Efectos: ${op.efectos ? 'Sí' : 'No'}`,
      'Exportar partida',
      'Importar partida',
      'Exportar respuestas (CSV)',
      'Volver',
    ];
    this.capa.push(caja(this, 26, 32, 188, lista.length * 12 + 12, 'claro'));
    this.menu = new Menu(this, 34, 38, lista, {
      deshabilitadas: hay ? [] : [2, 4],
      alElegir: (i) => {
        if (this.esperando) return;
        if (i === 0 || i === 1) {
          const k = i === 0 ? 'musica' : 'efectos';
          cambiarOpcion(k, !op[k]);
          if (k === 'musica') refrescarMusica();
          this.principal(i);
        } else if (i === 2) this.exportar();
        else if (i === 3) this.importar();
        else if (i === 4) this.exportarCsv();
        else this.salir();
      },
      alCancelar: () => this.salir(),
    });
    this.menu.indice = indice;
    this.menu.mover(0);
    this.capa.push(txt(this, ANCHO / 2, 32 + lista.length * 12 + 18, 'Pasa la partida del ordenador', COL.gris).setOrigin(0.5, 0));
    this.capa.push(txt(this, ANCHO / 2, 32 + lista.length * 12 + 28, 'al móvil con exportar/importar.', COL.gris).setOrigin(0.5, 0));
  }

  private nombreArchivo(tipo: string, ext: string): string {
    return `vizka-${contenido().config.id}-${tipo}-${hoy()}.${ext}`;
  }

  private exportar(): void {
    const p = partidaParaExportar();
    if (!p) return this.avisar('No hay partida que exportar', COL.rojo);
    const ok = descargar(this.nombreArchivo('partida', 'json'), JSON.stringify(p), 'application/json');
    this.avisar(ok ? 'Partida exportada ✔ (en Descargas)' : 'No se pudo exportar', ok ? COL.ok : COL.rojo);
  }

  private exportarCsv(): void {
    const p = partidaParaExportar();
    if (!p) return this.avisar('No hay partida', COL.rojo);
    const ok = descargar(this.nombreArchivo('respuestas', 'csv'), csvEventos(p.eventos, contenido().preguntas), 'text/csv');
    this.avisar(ok ? `${p.eventos.length} respuestas exportadas ✔` : 'No se pudo exportar', ok ? COL.ok : COL.rojo);
  }

  private importar(): void {
    this.esperando = true;
    this.avisar('Elige el archivo .json');
    void elegirArchivo('.json,application/json').then((texto) => {
      this.esperando = false;
      if (texto === null) return this.avisar('');
      const p = leerPartida(texto);
      if (!p) return this.avisar('Ese archivo no es una partida', COL.rojo);
      if (partidaParaExportar()) this.confirmar(p);
      else this.aplicar(p);
    });
  }

  private confirmar(p: Partida): void {
    this.limpiar();
    this.avisar('');
    this.capa.push(caja(this, 24, 40, 192, 72, 'claro'));
    this.capa.push(txt(this, 32, 47, `Partida de ${p.jugador.nombre.slice(0, 16)}`, COL.azul));
    this.capa.push(txt(this, 32, 59, 'Sustituirá a la de este', COL.oscuro));
    this.capa.push(txt(this, 32, 69, 'aparato. ¿Seguro?', COL.oscuro));
    this.menu = new Menu(this, 40, 84, ['No, dejarlo', 'Sí, importar'], {
      alElegir: (i) => (i === 1 ? this.aplicar(p) : this.principal(3)),
      alCancelar: () => this.principal(3),
    });
  }

  private aplicar(p: Partida): void {
    const ok = usarPartidaImportada(p);
    if (ok) sfx.fanfarria();
    this.principal(3);
    this.avisar(ok ? `Partida de ${p.jugador.nombre.slice(0, 14)} cargada ✔` : 'No se pudo guardar', ok ? COL.ok : COL.rojo);
  }

  private salir(): void {
    if (this.esperando) return;
    this.scene.start(this.volver);
  }

  update(): void {
    this.menu?.actualizar();
  }
}
