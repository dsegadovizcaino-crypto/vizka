// Pantalla de título: "VIZKA presenta" + título del juego + menú principal.
import Phaser from 'phaser';
import { musica } from '../systems/musica.ts';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { borrarPartida, continuar, hayPartidaGuardada } from '../partida.ts';
import { diasEntre, hoy } from '../systems/fechas.ts';
import { limpiarPulsaciones } from '../systems/input.ts';
import { T } from '../../art/tiles.ts';
import { ALTO, ANCHO, caja, COL, Menu, txt } from '../ui/ui.ts';

export class Titulo extends Phaser.Scene {
  private menu?: Menu;
  private extras: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super(ESC.titulo);
  }

  create(): void {
    const cfg = contenido().config;
    limpiarPulsaciones();
    musica('titulo');
    this.cameras.main.setBackgroundColor(0x1b2a4a);
    this.cameras.main.fadeIn(250, 20, 20, 28);
    this.fondo();

    // "VIZKA presenta"
    const mini = this.add.image(cfg.cartucho ? 44 : ANCHO / 2 - 28, 8, 'logo:mini').setOrigin(0.5, 0);
    txt(this, mini.x + mini.width / 2 + 4, 12, cfg.presenta.replace(/^VIZKA\s*/i, ''), COL.crema);
    if (cfg.cartucho) txt(this, ANCHO - 4, 12, cfg.cartucho, COL.verdeClaro).setOrigin(1, 0);

    // Título a doble tamaño, partido en dos líneas si hace falta
    const palabras = cfg.titulo.split(' ');
    const mitad = Math.ceil(palabras.length / 2);
    const lineas = palabras.length > 2 ? [palabras.slice(0, mitad).join(' '), palabras.slice(mitad).join(' ')] : [cfg.titulo];
    lineas.forEach((l, i) => {
      const sombra = txt(this, ANCHO / 2 + 2, 30 + i * 22 + 2, l, COL.oscuro, 2).setOrigin(0.5, 0);
      const t = txt(this, ANCHO / 2, 30 + i * 22, l, i === 0 ? COL.crema : COL.oro, 2).setOrigin(0.5, 0);
      void sombra;
      void t;
    });

    const faltan = diasEntre(hoy(), cfg.examen.fecha);
    const [a, m, d] = cfg.examen.fecha.split('-');
    const pie = faltan > 0 ? `Examen ${d}/${m}/${a} · faltan ${faltan} días` : faltan === 0 ? '¡Hoy es el examen! Mucha suerte' : `Examen ${d}/${m}/${a}`;
    txt(this, ANCHO / 2, ALTO - 11, pie, COL.crema).setOrigin(0.5, 0).setDepth(5);
    this.menuPrincipal();
  }

  private fondo(): void {
    const g = this.add.graphics();
    for (let i = 0; i < 40; i++) {
      const x = (i * 53) % ANCHO, y = (i * 29) % 70;
      g.fillStyle(i % 3 ? 0x8fa8d8 : COL.crema).fillRect(x, y, 1, 1);
    }
    // silueta del complejo con los propios tiles del mapa
    const fila = (y: number, nombres: string[]) =>
      nombres.forEach((n, i) => this.add.image(i * T, y, 'tileset', n).setOrigin(0, 0));
    // El contenido puede dar su propia fachada (3 filas de nombres de tile, de arriba abajo).
    const propio = contenido().config.fondoTitulo;
    if (propio?.length === 3) {
      propio.forEach((f, k) => fila(ALTO - 48 + k * 16, f));
      this.add.rectangle(0, ALTO - 13, ANCHO, 13, COL.oscuro, 0.75).setOrigin(0, 0).setDepth(4);
      return;
    }
    const tejados = ['tejado_verde', 'tejado_azul', 'tejado_gris', 'tejado_naranja', 'tejado_morado'];
    const techo: string[] = [], pared: string[] = [], suelo: string[] = [];
    for (let i = 0; i < 15; i++) {
      techo.push(tejados[Math.floor(i / 3) % tejados.length]);
      pared.push(i % 3 === 1 ? 'puerta' : 'ventana');
      suelo.push(i % 4 === 0 ? 'farola' : 'camino');
    }
    fila(ALTO - 48, techo);
    fila(ALTO - 32, pared);
    fila(ALTO - 16, suelo);
    this.add.rectangle(0, ALTO - 13, ANCHO, 13, COL.oscuro, 0.75).setOrigin(0, 0).setDepth(4);
  }

  private limpiar(): void {
    this.menu?.destruir();
    this.extras.forEach((o) => o.destroy());
    this.extras = [];
  }

  private menuPrincipal(): void {
    this.limpiar();
    const hay = hayPartidaGuardada();
    const cfg = contenido().config;
    const opciones = hay
      ? ['Continuar', 'Nueva partida', cfg.textos.turnoNoche, cfg.textos.ficha, 'Opciones']
      : ['Nueva partida', 'Opciones'];
    const alto = opciones.length * 12 + 10;
    const y = hay ? 74 : 76;
    this.extras.push(caja(this, 56, y, 128, alto, 'claro'));
    this.menu = new Menu(this, 64, y + 6, opciones, {
      alElegir: (i) => {
        const o = opciones[i];
        if (o === 'Continuar') this.irA(ESC.mundo);
        else if (o === 'Nueva partida') hay ? this.confirmarBorrado() : this.scene.start(ESC.creacion);
        else if (o === cfg.textos.turnoNoche) this.irA(ESC.turnoNoche);
        else if (o === cfg.textos.ficha) this.irA(ESC.ficha);
        else if (o === 'Opciones') this.scene.start(ESC.opciones, { volver: ESC.titulo });
      },
    });
  }

  private irA(escena: string): void {
    if (!continuar()) {
      this.menuPrincipal();
      return;
    }
    this.scene.start(escena, { volver: ESC.titulo });
  }

  private confirmarBorrado(): void {
    this.limpiar();
    this.extras.push(caja(this, 30, 74, 180, 60, 'claro'));
    this.extras.push(txt(this, 40, 81, 'Se borrará la partida', COL.oscuro));
    this.extras.push(txt(this, 40, 92, 'guardada. ¿Seguro?', COL.oscuro));
    this.menu = new Menu(this, 48, 106, ['No, volver', 'Sí, empezar de cero'], {
      alElegir: (i) => {
        if (i === 1) {
          borrarPartida();
          this.scene.start(ESC.creacion);
        } else this.menuPrincipal();
      },
      alCancelar: () => this.menuPrincipal(),
    });
  }

  update(): void {
    this.menu?.actualizar();
  }
}
