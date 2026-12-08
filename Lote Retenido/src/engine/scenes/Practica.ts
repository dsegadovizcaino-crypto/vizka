// Práctica: se aprende HACIENDO, antes de cualquier pregunta.
//  1. VER: un personaje coloca el primer objeto delante del jugador (1 frase).
//  2. PROBAR: el jugador coloca objetos en su destino (↑↓ + A, tocando o arrastrando).
//  3. FALLAR SIN CASTIGO: no se pierden vidas; humo/alarma/rebote, el objeto vuelve y Tubi explica.
//  4. ENTENDER: con N aciertos seguidos se desbloquea la ficha del Manual del técnico.
//  5. DEMOSTRAR: al acabar todos los conceptos, empiezan las preguntas de la misión.
import Phaser from 'phaser';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { aciertosSeguidos, concepto, destinosRonda, PRACTICA_LIMITES, Racha, siguienteObjeto } from '../practicar.ts';
import { marcarFicha, partida } from '../partida.ts';
import { envolver, normalizar, rellenar } from '../texto.ts';
import { clavePersonaje } from '../texturas.ts';
import { limpiarPulsaciones, pulsa, simularPulsacion } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { ALTO, ANCHO, caja, COL, txt } from '../ui/ui.ts';
import type { Concepto, FalloPractica } from '../tipos.ts';
import { irAPreguntas } from '../flujo.ts';

export interface DatosPractica {
  mision: string;
  /** Conceptos a practicar, en orden. */
  conceptos: string[];
  volver: string;
  /** Repaso: después se repiten también los minijuegos de la misión. */
  repasar?: boolean;
  /** Laboratorio de práctica (mecánicas): sin demo, racha, ficha ni preguntas. */
  laboratorio?: boolean;
}

/** Medidas de la pantalla de práctica (las comprueba el validador). */
const PRACTICA = PRACTICA_LIMITES;

const CARTA = { x: 6, y: 18, w: 104, h: 96 };
const FILA = { x: 118, y: 18, w: 118, h: 22, paso: 25 };
const MSG_Y = 118;

type Fase = 'demo' | 'elegir' | 'animando' | 'tubi' | 'ficha' | 'fin';

export class Practica extends Phaser.Scene {
  private d!: DatosPractica;
  private iConcepto = 0;
  private con!: Concepto;
  private racha!: Racha;
  private fase: Fase = 'demo';
  private iObjeto = 0;
  private anterior: number | null = null;
  private ronda: string[] = [];
  private sel = 0;
  private carta!: Phaser.GameObjects.Container;
  private filas: Phaser.GameObjects.Container[] = [];
  private cursor!: Phaser.GameObjects.BitmapText;
  private puntos!: Phaser.GameObjects.Graphics;
  private cabecera!: Phaser.GameObjects.BitmapText;
  private mensaje: Phaser.GameObjects.GameObject[] = [];
  private capaFicha: Phaser.GameObjects.GameObject[] = [];
  /** La demostración ya terminó y se espera a que el jugador pulse A. */
  private demoLista = false;

  constructor() {
    super(ESC.practica);
  }

  init(d: DatosPractica): void {
    this.d = d;
    this.iConcepto = 0;
  }

  create(): void {
    limpiarPulsaciones();
    this.cameras.main.setBackgroundColor(COL.fondo);
    this.add.image(0, 0, 'estanterias').setOrigin(0, 0).setAlpha(0.25);
    this.add.rectangle(0, 0, ANCHO, 13, COL.oscuro).setOrigin(0, 0);
    this.cabecera = txt(this, 4, 2, '', COL.crema);
    this.puntos = this.add.graphics();
    this.cursor = txt(this, FILA.x - 7, 0, '▶', COL.oro).setVisible(false);
    this.carta = this.add.container(0, 0).setDepth(20);
    this.input.on('dragstart', () => this.fase === 'elegir' && sfx.cursor());
    this.input.on('drag', (_p: Phaser.Input.Pointer, o: Phaser.GameObjects.Container, x: number, y: number) => {
      if (this.fase === 'elegir') o.setPosition(x, y);
    });
    this.input.on('dragend', (p: Phaser.Input.Pointer) => {
      if (this.fase !== 'elegir') return;
      const i = this.filaEn(p.x, p.y);
      if (i >= 0) this.elegir(i);
      else this.tweens.add({ targets: this.carta, x: 0, y: 0, duration: 150 });
    });
    this.empezarConcepto();
  }

  // ---------- Flujo ----------

  private empezarConcepto(): void {
    const c = contenido();
    const con = concepto(c, this.d.conceptos[this.iConcepto]);
    if (!con) return this.terminar();
    // Mecánicas nuevas (calcular, construir, ajustar, valorar, trazar): tienen su propia escena.
    if (con.mecanica) return void this.scene.start(ESC.mecanica, { ...this.d, conceptos: this.d.conceptos.slice(this.iConcepto) } satisfies DatosPractica);
    this.con = con;
    this.racha = new Racha(aciertosSeguidos(c), con.objetos.length);
    this.cabecera.setText(normalizar(`${this.iConcepto + 1}/${this.d.conceptos.length} · ${con.nombre}`));
    this.dibujarPuntos();
    // VER: el personaje lo hace una vez con el primer objeto.
    this.fase = 'demo';
    this.demoLista = false;
    this.iObjeto = 0;
    this.anterior = 0;
    this.prepararRonda();
    this.decir(con.demo.quien, con.demo.texto);
    this.time.delayedCall(900, () => {
      const i = this.ronda.indexOf(this.objeto().destino);
      this.moverCursor(i);
      this.tweens.add({
        targets: this.carta, ...this.posFila(i), duration: 500, ease: 'Sine.easeInOut',
        onComplete: () => {
          this.efectoAcierto(i);
          this.time.delayedCall(500, () => {
            this.demoLista = true;
            this.pista('A: ¡ahora tú!');
          });
        },
      });
    });
  }

  private nuevaRonda(): void {
    this.iObjeto = siguienteObjeto(this.con, this.anterior, Math.random, this.racha.hechos);
    this.anterior = this.iObjeto;
    this.prepararRonda();
    this.fase = 'elegir';
    this.pista('↑↓ elegir · A colocar · B salir');
  }

  private prepararRonda(): void {
    this.ronda = destinosRonda(this.con, this.iObjeto);
    this.sel = 0;
    this.dibujarCarta();
    this.dibujarFilas();
    this.moverCursor(0);
  }

  private objeto() {
    return this.con.objetos[this.iObjeto];
  }

  private elegir(i: number): void {
    if (this.fase !== 'elegir') return;
    this.fase = 'animando';
    this.sel = i;
    this.moverCursor(i);
    const bien = this.ronda[i] === this.objeto().destino;
    this.tweens.add({
      targets: this.carta, ...this.posFila(i), duration: 220, ease: 'Sine.easeOut',
      onComplete: () => (bien ? this.acierto(i) : this.fallo(i)),
    });
  }

  private acierto(i: number): void {
    this.efectoAcierto(i);
    const dominado = this.racha.anotar(true, this.iObjeto);
    this.dibujarPuntos();
    this.time.delayedCall(550, () => (dominado ? this.mostrarFicha() : this.nuevaRonda()));
  }

  private fallo(i: number): void {
    this.racha.anotar(false);
    this.dibujarPuntos();
    sfx.fallo();
    this.efectoFallo(i, this.objeto().fallo ?? this.con.fallo ?? 'rebote');
    // El objeto vuelve a su sitio y Tubi explica la regla. Sin perder vidas.
    this.tweens.add({ targets: this.carta, x: 0, y: 0, duration: 300, delay: 450 });
    this.time.delayedCall(700, () => {
      this.fase = 'tubi';
      this.decir(contenido().config.textos.ayudante ?? 'tubi', this.objeto().porque, 'A: probar otra vez');
    });
  }

  private mostrarFicha(): void {
    this.fase = 'ficha';
    marcarFicha(this.con.id);
    sfx.fanfarria();
    const f = this.con.ficha;
    const h = 44 + f.lineas.length * 11;
    const y = (ALTO - h) / 2;
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.capaFicha.push(o), o);
    add(this.add.rectangle(0, 0, ANCHO, ALTO, COL.oscuro, 0.6).setOrigin(0, 0).setDepth(50));
    add(caja(this, 16, y, ANCHO - 32, h, 'claro').setDepth(51));
    add(txt(this, ANCHO / 2, y + 8, '▤ ¡NUEVA FICHA DEL MANUAL!', COL.verdeClaro).setOrigin(0.5, 0).setDepth(52));
    add(txt(this, ANCHO / 2, y + 20, f.titulo, COL.azul).setOrigin(0.5, 0).setDepth(52));
    f.lineas.forEach((l, k) => add(txt(this, 24, y + 33 + k * 11, l, COL.oscuro).setDepth(52)));
    add(txt(this, ANCHO - 24, y + h - 13, 'A ▶', COL.gris).setOrigin(1, 0).setDepth(52));
  }

  private siguienteConcepto(): void {
    this.capaFicha.forEach((o) => o.destroy());
    this.capaFicha = [];
    this.iConcepto++;
    if (this.iConcepto >= this.d.conceptos.length) return this.terminar();
    this.tweens.add({ targets: this.carta, alpha: 1, scale: 1, duration: 1 });
    this.empezarConcepto();
  }

  /** DEMOSTRAR: con todo practicado, los minijuegos y las preguntas de la misión (aquí sí hay matraces). */
  private terminar(): void {
    this.fase = 'fin';
    irAPreguntas(this, this.d.mision, this.d.volver, this.d.repasar);
  }

  // ---------- Dibujo ----------

  private posFila(i: number): { x: number; y: number } {
    // Desplazamiento de la carta (su origen está en 0,0) para quedar sobre la fila i.
    const cx = CARTA.x + CARTA.w / 2, cy = CARTA.y + CARTA.h / 2;
    return { x: FILA.x + FILA.w / 2 - cx, y: FILA.y + i * FILA.paso + FILA.h / 2 - cy };
  }

  private filaEn(x: number, y: number): number {
    for (let i = 0; i < this.ronda.length; i++) {
      const fy = FILA.y + i * FILA.paso;
      if (x >= FILA.x - 30 && x <= FILA.x + FILA.w && y >= fy - 2 && y <= fy + FILA.h + 2) return i;
    }
    return -1;
  }

  private dibujarCarta(): void {
    this.carta.removeAll(true);
    this.carta.setPosition(0, 0).setAlpha(1).setScale(1);
    const o = this.objeto();
    const g = caja(this, CARTA.x, CARTA.y, CARTA.w, CARTA.h, 'claro');
    const icono = this.add.image(CARTA.x + CARTA.w / 2, CARTA.y + 28, 'iconos', o.icono).setScale(2);
    const lineas = envolver(o.texto, PRACTICA.objetoAncho);
    const textos = lineas.map((l, k) => txt(this, CARTA.x + CARTA.w / 2, CARTA.y + 52 + k * 11, l, COL.oscuro).setOrigin(0.5, 0));
    this.carta.add([g, icono, ...textos]);
    // Se puede arrastrar con el ratón o el dedo.
    this.carta.setSize(CARTA.w, CARTA.h);
    this.carta.setInteractive(new Phaser.Geom.Rectangle(CARTA.x, CARTA.y, CARTA.w, CARTA.h), Phaser.Geom.Rectangle.Contains);
    this.input.setDraggable(this.carta);
  }

  private dibujarFilas(): void {
    this.filas.forEach((f) => f.destroy());
    this.filas = this.ronda.map((id, i) => {
      const y = FILA.y + i * FILA.paso;
      const texto = this.con.destinos.find((d) => d.id === id)?.texto ?? id;
      const cont = this.add.container(0, 0);
      const g = this.add.graphics();
      const estilo = this.con.estilo;
      let xTexto = FILA.x + 6;
      let color = COL.crema;
      if (estilo === 'sello') {
        g.fillStyle(COL.oscuro).fillRect(FILA.x, y, FILA.w, FILA.h);
        g.fillStyle(COL.crema).fillRect(FILA.x + 1, y + 1, FILA.w - 2, FILA.h - 2);
        g.fillStyle(COL.rojo).fillCircle(FILA.x + 11, y + FILA.h / 2, 7);
        g.fillStyle(COL.crema).fillCircle(FILA.x + 11, y + FILA.h / 2, 4);
        g.fillStyle(COL.rojo).fillCircle(FILA.x + 11, y + FILA.h / 2, 2);
        xTexto = FILA.x + 21;
        color = COL.oscuro;
      } else if (estilo === 'boton') {
        g.fillStyle(COL.oscuro).fillRect(FILA.x, y, FILA.w, FILA.h);
        g.fillStyle(COL.azul).fillRect(FILA.x + 1, y + 1, FILA.w - 2, FILA.h - 2);
        g.fillStyle(COL.azulClaro).fillRect(FILA.x + 1, y + 1, FILA.w - 2, 1);
        g.fillStyle(0x163f8f).fillRect(FILA.x + 1, y + FILA.h - 3, FILA.w - 2, 2);
      } else {
        // balda: estante metálico con tabla de madera
        g.fillStyle(COL.oscuro).fillRect(FILA.x, y, FILA.w, FILA.h);
        g.fillStyle(0x5a6470).fillRect(FILA.x + 1, y + 1, FILA.w - 2, FILA.h - 2);
        g.fillStyle(0x8a5a3a).fillRect(FILA.x + 1, y + FILA.h - 2, FILA.w - 2, 1);
        g.fillStyle(0x8a5a3a).fillRect(FILA.x + FILA.w - 6, y + 1, 5, FILA.h - 2); // lateral de madera
      }
      const lineas = envolver(texto, PRACTICA.destinoAncho);
      const y0 = y + (lineas.length === 1 ? 6 : 1);
      const ts = lineas.map((l, k) => txt(this, xTexto, y0 + k * 9, l, color));
      cont.add([g, ...ts]);
      const z = this.add.zone(FILA.x, y, FILA.w, FILA.h).setOrigin(0, 0).setInteractive();
      z.on('pointerdown', () => {
        if (this.fase === 'elegir') this.elegir(i);
        else if (this.fase === 'tubi' || this.fase === 'demo') simularPulsacion('a');
      });
      cont.add(z);
      return cont;
    });
  }

  private moverCursor(i: number): void {
    this.sel = i;
    this.cursor.setVisible(true).setPosition(FILA.x - 8, FILA.y + i * FILA.paso + 7);
  }

  private dibujarPuntos(): void {
    const n = this.racha?.objetivo ?? 3;
    this.puntos.clear();
    // Barrita bajo la cabecera: cuántos objetos distintos llevas bien (hay que hacerlos todos).
    const total = this.racha?.total ?? 0;
    if (total) {
      this.puntos.fillStyle(COL.grisOscuro).fillRect(0, 13, ANCHO, 2);
      this.puntos.fillStyle(COL.ok).fillRect(0, 13, Math.round((ANCHO * this.racha.hechos.size) / total), 2);
    }
    for (let k = 0; k < n; k++) {
      const x = ANCHO - 8 - (n - 1 - k) * 9;
      this.puntos.fillStyle(COL.crema).fillCircle(x, 6, 3.5);
      this.puntos.fillStyle(k < (this.racha?.actual ?? 0) ? COL.ok : COL.grisOscuro).fillCircle(x, 6, 2.5);
    }
  }

  /** Caja de mensaje abajo con retrato (1-2 líneas) y, opcional, una pista. */
  private decir(quien: string, texto: string, pista = 'A ▶'): void {
    this.limpiarMensaje();
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.mensaje.push(o), o);
    add(caja(this, 2, MSG_Y, ANCHO - 4, ALTO - MSG_Y - 2, 'claro'));
    const marco = add(this.add.graphics());
    marco.fillStyle(COL.oscuro).fillRect(8, MSG_Y + 6, 30, 25);
    marco.fillStyle(0xcfe3f6).fillRect(9, MSG_Y + 7, 28, 23);
    const clave = clavePersonaje(quien);
    if (this.textures.exists(clave)) {
      // Retrato: la cabeza a doble tamaño (en el tubo de ensayo, la cara está más abajo).
      const tubo = contenido().personajes[quien]?.apariencia?.plantilla === 'tubo';
      const dy = tubo ? 4 : 0;
      add(this.add.image(9 - 2, MSG_Y + 7 - dy * 2, clave, 0).setOrigin(0, 0).setScale(2).setCrop(1, dy, 14, 11 + 0));
    }
    const s = partida();
    envolver(rellenar(texto, s.jugador.nombre, s.jugador.femenino), PRACTICA.mensajeAncho)
      .slice(0, PRACTICA.mensajeLineas)
      .forEach((l, k) => add(txt(this, 44, MSG_Y + 7 + k * 10, l, COL.oscuro)));
    add(txt(this, ANCHO - 10, MSG_Y + 27, pista, COL.gris).setOrigin(1, 0));
  }

  private pista(texto: string): void {
    this.limpiarMensaje();
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.mensaje.push(o), o);
    add(this.add.rectangle(0, MSG_Y + 4, ANCHO, 18, COL.oscuro, 0.7).setOrigin(0, 0));
    add(txt(this, ANCHO / 2, MSG_Y + 9, texto, COL.crema).setOrigin(0.5, 0));
  }

  private limpiarMensaje(): void {
    this.mensaje.forEach((o) => o.destroy());
    this.mensaje = [];
  }

  // ---------- Efectos ----------

  private destello(i: number, color: number): void {
    const r = this.add.rectangle(FILA.x, FILA.y + i * FILA.paso, FILA.w, FILA.h, color, 0.7).setOrigin(0, 0).setDepth(25);
    this.tweens.add({ targets: r, alpha: 0, duration: 450, onComplete: () => r.destroy() });
  }

  private efectoAcierto(i: number): void {
    sfx.acierto();
    this.destello(i, COL.ok);
    this.tweens.add({ targets: this.carta, scale: 0.25, alpha: 0, duration: 260, delay: 80 });
  }

  private efectoFallo(i: number, tipo: FalloPractica): void {
    this.destello(i, COL.rojo);
    const cx = FILA.x + FILA.w / 2, cy = FILA.y + i * FILA.paso + FILA.h / 2;
    if (tipo === 'humo') {
      for (let k = 0; k < 12; k++) {
        const b = this.add.circle(cx + Phaser.Math.Between(-30, 30), cy, Phaser.Math.Between(3, 6), k % 3 ? 0x8a8a9a : 0x5a6470).setDepth(30);
        this.tweens.add({ targets: b, y: cy - Phaser.Math.Between(20, 45), scale: 2.2, alpha: 0, duration: 900, delay: k * 30, onComplete: () => b.destroy() });
      }
      this.cameras.main.shake(180, 0.006);
    } else if (tipo === 'alarma') {
      const r = this.add.rectangle(0, 0, ANCHO, ALTO, COL.rojo, 0.3).setOrigin(0, 0).setDepth(40);
      this.tweens.add({ targets: r, alpha: 0, duration: 160, yoyo: true, repeat: 2, onComplete: () => r.destroy() });
      sfx.alarma();
    } else {
      this.cameras.main.shake(140, 0.01);
    }
  }

  // ---------- Controles ----------

  update(): void {
    if (pulsa('b') && this.fase !== 'animando' && this.fase !== 'fin') {
      sfx.cancelar();
      return void this.scene.start(this.d.volver);
    }
    if (this.fase === 'elegir') {
      const n = this.ronda.length;
      if (pulsa('arriba')) { this.moverCursor((this.sel + n - 1) % n); sfx.cursor(); }
      if (pulsa('abajo')) { this.moverCursor((this.sel + 1) % n); sfx.cursor(); }
      if (pulsa('a')) this.elegir(this.sel);
    } else if (this.fase === 'demo' || this.fase === 'tubi') {
      if (pulsa('a') && (this.fase === 'tubi' || this.demoLista)) {
        sfx.aceptar();
        if (this.fase === 'demo') {
          // Tras ver la demostración, el primer objeto ya no se repite de inmediato.
          this.nuevaRonda();
        } else {
          // Mismo objeto, de vuelta en su sitio: se vuelve a intentar.
          this.fase = 'elegir';
          this.pista('↑↓ elegir · A colocar · B salir');
        }
      }
    } else if (this.fase === 'ficha') {
      if (pulsa('a')) {
        sfx.aceptar();
        this.siguienteConcepto();
      }
    }
  }
}
