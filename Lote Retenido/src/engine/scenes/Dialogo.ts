// Caja de diálogo (encima de otra escena): texto letra a letra, retrato del que habla
// y, al final, una elección opcional que lanza una acción.
import Phaser from 'phaser';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { cumple, partida } from '../partida.ts';
import { clavePersonaje } from '../texturas.ts';
import { envolver, paginar, rellenar } from '../texto.ts';
import { limpiarPulsaciones, pulsa, simularPulsacion } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { ANCHO, ALTO, anchoTexto, caja, COL, Menu, txt } from '../ui/ui.ts';
import type { Dialogo as DefDialogo } from '../tipos.ts';

interface Pagina {
  quien: string;
  lineas: string[];
}

const LINEAS_POR_PAGINA = 3;
const MS_POR_LETRA = 22;

export class Dialogo extends Phaser.Scene {
  private def!: DefDialogo;
  private alTerminar?: (accion?: string) => void;
  private paginas: Pagina[] = [];
  private pag = 0;
  private mostradas = 0;
  private acumulado = 0;
  private textos: Phaser.GameObjects.BitmapText[] = [];
  private capa: Phaser.GameObjects.GameObject[] = [];
  private flecha?: Phaser.GameObjects.BitmapText;
  private menu?: Menu;
  private ops: { texto: string; accion?: string }[] = [];
  private cerrando = false;

  constructor() {
    super(ESC.dialogo);
  }

  init(data: { id: string; alTerminar?: (accion?: string) => void }): void {
    const c = contenido();
    this.def = c.dialogos[data.id] ?? { lineas: [{ quien: 'narrador', texto: `(Falta el diálogo "${data.id}")` }] };
    this.alTerminar = data.alTerminar;
    this.ops = (this.def.eleccion?.opciones ?? []).filter((o) => cumple(o.si));
    const s = partida();
    this.paginas = [];
    for (const l of this.def.lineas) {
      const ancho = this.tieneRetrato(l.quien) ? 31 : 37;
      const texto = rellenar(l.texto, s.jugador.nombre, s.jugador.femenino);
      for (const p of paginar(envolver(texto, ancho), LINEAS_POR_PAGINA)) this.paginas.push({ quien: l.quien, lineas: p });
    }
    this.pag = 0;
    this.cerrando = false;
    this.menu = undefined;
  }

  private tieneRetrato(quien: string): boolean {
    return quien !== 'narrador';
  }

  create(): void {
    limpiarPulsaciones();
    this.input.on('pointerdown', () => !this.menu && simularPulsacion('a'));
    this.mostrarPagina();
  }

  private limpiar(): void {
    [...this.capa, ...this.textos].forEach((o) => o.destroy());
    this.capa = [];
    this.textos = [];
    if (this.flecha) {
      this.tweens.killTweensOf(this.flecha);
      this.flecha.destroy();
    }
    this.flecha = undefined;
  }

  private mostrarPagina(): void {
    this.limpiar();
    const p = this.paginas[this.pag];
    const y = ALTO - 52;
    this.capa.push(caja(this, 2, y, ANCHO - 4, 50, 'claro'));
    let xTexto = 10;
    if (this.tieneRetrato(p.quien)) {
      const s = partida();
      const clave = p.quien === 'jugador' ? `pj:jugador${s.jugador.aspecto}` : clavePersonaje(p.quien);
      const nombre = p.quien === 'jugador' ? s.jugador.nombre : (contenido().personajes[p.quien]?.nombre ?? p.quien);
      // retrato: la cabeza del sprite a doble tamaño
      const marco = this.add.graphics();
      marco.fillStyle(COL.oscuro).fillRect(7, y + 7, 36, 28);
      marco.fillStyle(0xcfe3f6).fillRect(8, y + 8, 34, 26);
      this.capa.push(marco);
      if (this.textures.exists(clave)) {
        const img = this.add.image(9, y + 9, clave, 0).setOrigin(0, 0).setScale(2).setCrop(0, 0, 16, 12);
        this.capa.push(img);
      }
      // etiqueta con el nombre
      const w = anchoTexto(nombre) + 10;
      this.capa.push(caja(this, 6, y - 13, Math.max(w, 30), 16, 'oscuro'));
      this.capa.push(txt(this, 11, y - 9, nombre, COL.oro));
      xTexto = 48;
    }
    p.lineas.forEach((_, i) => this.textos.push(txt(this, xTexto, y + 8 + i * 12, '', COL.oscuro)));
    this.mostradas = 0;
    this.acumulado = 0;
  }

  private totalLetras(): number {
    return this.paginas[this.pag].lineas.reduce((s, l) => s + l.length, 0);
  }

  private pintarLetras(): void {
    let resto = this.mostradas;
    this.paginas[this.pag].lineas.forEach((l, i) => {
      const n = Math.max(0, Math.min(l.length, resto));
      this.textos[i].setText(l.slice(0, n));
      resto -= l.length;
    });
  }

  private paginaCompleta(): boolean {
    return this.mostradas >= this.totalLetras();
  }

  private terminarPagina(): void {
    this.mostradas = this.totalLetras();
    this.pintarLetras();
    if (!this.flecha) {
      const ultima = this.pag === this.paginas.length - 1;
      if (ultima && this.ops.length) return this.mostrarEleccion();
      this.flecha = txt(this, ANCHO - 14, ALTO - 13, '▼', COL.azul);
      this.tweens.add({ targets: this.flecha, y: ALTO - 11, duration: 300, yoyo: true, repeat: -1 });
    }
  }

  private mostrarEleccion(): void {
    if (this.menu) return;
    const ops = this.ops;
    const ancho = Math.max(...ops.map((o) => anchoTexto(o.texto))) + 22;
    const alto = ops.length * 12 + 10;
    const x = ANCHO - ancho - 4;
    const y = ALTO - 54 - alto;
    this.capa.push(caja(this, x, y, ancho, alto, 'claro'));
    this.menu = new Menu(this, x + 6, y + 6, ops.map((o) => o.texto), {
      alElegir: (i) => this.cerrar(ops[i].accion),
    });
  }

  private cerrar(accion?: string): void {
    if (this.cerrando) return;
    this.cerrando = true;
    this.menu?.destruir();
    const volver = this.alTerminar;
    this.scene.stop();
    this.scene.resume(ESC.mundo);
    volver?.(accion);
  }

  update(_t: number, dt: number): void {
    if (this.cerrando) return;
    if (this.menu) {
      this.menu.actualizar();
      return;
    }
    if (!this.paginaCompleta()) {
      this.acumulado += dt;
      const antes = this.mostradas;
      while (this.acumulado >= MS_POR_LETRA && !this.paginaCompleta()) {
        this.acumulado -= MS_POR_LETRA;
        this.mostradas++;
      }
      if (this.mostradas !== antes) {
        if (this.mostradas % 3 === 0) sfx.letra();
        this.pintarLetras();
      }
      if (this.paginaCompleta()) this.terminarPagina();
      if (pulsa('a') || pulsa('b')) this.terminarPagina();
      return;
    }
    if (pulsa('a') || pulsa('b')) {
      sfx.cursor();
      if (this.pag < this.paginas.length - 1) {
        this.pag++;
        this.mostrarPagina();
      } else this.cerrar(this.def.accion);
    }
  }
}
