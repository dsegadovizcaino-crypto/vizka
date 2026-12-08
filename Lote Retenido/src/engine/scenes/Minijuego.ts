// Minijuegos: más práctica, jugando, antes de las preguntas de la misión. Siguen el bucle
// «aprender haciendo»: un personaje lo hace una vez (VER), juegas tú (PROBAR) y si fallas no
// pierdes nada: el objeto vuelve, hay alarma o humo y Tubi explica la regla en 1-2 líneas.
//  · memoria: cartas boca abajo; empareja cada norma con lo que regula.
//  · ordenar: elige los pasos de un protocolo en su orden.
//  · elegir:  encargos; para cada caso, la opción correcta (tienda, obra, «¿dónde va?»).
//  · clasificar, formula e intruso (Cartucho 03): en `minijuego-modos.ts`.
import Phaser from 'phaser';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { baraja, flagMinijuego, minijuego, MINIJUEGO_LIMITES as L, opcionesCaso } from '../minijuegos.ts';
import { marcarFlag, partida } from '../partida.ts';
import { envolver, normalizar, rellenar } from '../texto.ts';
import { clavePersonaje } from '../texturas.ts';
import { limpiarPulsaciones, pulsa, simularPulsacion } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { ALTO, ANCHO, caja, COL, txt } from '../ui/ui.ts';
import type { Minijuego as MJ, MinijuegoElegir, MinijuegoMemoria, MinijuegoOrdenar } from '../tipos.ts';
import { crearModo, type Anfitrion, type Modo } from './minijuego-modos.ts';

export interface DatosMinijuego {
  /** Minijuegos que se juegan seguidos. */
  ids: string[];
  /** Si viene de una misión, al acabar empiezan sus preguntas. */
  mision?: string;
  volver: string;
}

const MSG_Y = 118;
// Memoria: rejilla de 3 columnas.
const MEM = { cols: 3, w: 74, h: 23, gx: 3, gy: 2, y: 17 };
// Ordenar: filas a todo lo ancho.
const ORD = { x: 4, y: 17, w: ANCHO - 8, h: 14, paso: 16 };
// Elegir: carta a la izquierda y opciones a la derecha (como en la práctica).
const CARTA = { x: 6, y: 18, w: 104, h: 96 };
const FILA = { x: 118, y: 18, w: 118, h: 22, paso: 25 };

type Fase = 'intro' | 'demo' | 'jugar' | 'animando' | 'tubi' | 'explica' | 'fin';

interface Carta {
  par: number;
  lado: 'a' | 'b';
  texto: string;
  estado: 'oculta' | 'vista' | 'hecha';
  cont: Phaser.GameObjects.Container;
}

export class Minijuego extends Phaser.Scene {
  private d!: DatosMinijuego;
  private iJuego = 0;
  private mj!: MJ;
  private fase: Fase = 'intro';
  private demoLista = false;
  private sel = 0;
  private capa: Phaser.GameObjects.GameObject[] = [];
  private mensaje: Phaser.GameObjects.GameObject[] = [];
  private cabecera!: Phaser.GameObjects.BitmapText;
  private marcador!: Phaser.GameObjects.BitmapText;
  private cursor!: Phaser.GameObjects.Graphics;
  // memoria
  private cartas: Carta[] = [];
  private vistas: number[] = [];
  // ordenar
  private colocados: number[] = [];
  private restantes: number[] = [];
  private filasOrd = new Map<number, Phaser.GameObjects.Container>();
  // elegir
  private iCaso = 0;
  private ronda: string[] = [];
  private estrellas = 0;
  private fallado = false;
  private carta!: Phaser.GameObjects.Container;
  private alReintentar?: () => void;
  /** Repaso de una misión y este minijuego ya está superado: B lo salta en vez de salir. */
  private saltable = false;
  /** Tipos nuevos (clasificar, formula, intruso). */
  private modo?: Modo;
  private alExplicar?: () => void;

  constructor() {
    super(ESC.minijuego);
  }

  init(d: DatosMinijuego): void {
    this.d = d;
    this.iJuego = 0;
  }

  create(): void {
    limpiarPulsaciones();
    this.cameras.main.setBackgroundColor(COL.fondo);
    this.add.image(0, 0, 'estanterias').setOrigin(0, 0).setAlpha(0.2);
    this.add.rectangle(0, 0, ANCHO, 13, COL.oscuro).setOrigin(0, 0);
    this.cabecera = txt(this, 4, 2, '', COL.oro);
    this.marcador = txt(this, ANCHO - 4, 2, '', COL.crema).setOrigin(1, 0);
    this.cursor = this.add.graphics().setDepth(15);
    this.carta = this.add.container(0, 0).setDepth(20);
    this.input.on('pointerdown', () => {
      if (this.fase === 'intro' || this.fase === 'tubi' || this.fase === 'explica' || this.fase === 'fin' || (this.fase === 'demo' && this.demoLista)) simularPulsacion('a');
    });
    this.empezar();
  }

  // ---------- Flujo común ----------

  private empezar(): void {
    const mj = minijuego(contenido(), this.d.ids[this.iJuego]);
    if (!mj) return this.siguiente();
    this.mj = mj;
    this.limpiar();
    const n = this.d.ids.length;
    this.cabecera.setText(normalizar(`${n > 1 ? `${this.iJuego + 1}/${n} · ` : ''}${mj.titulo}`));
    this.marcador.setText('');
    this.fase = 'intro';
    this.demoLista = false;
    if (mj.tipo === 'memoria') this.montarMemoria(mj);
    else if (mj.tipo === 'ordenar') this.montarOrdenar(mj);
    else if (mj.tipo === 'elegir') this.montarElegir(mj);
    else {
      this.modo = crearModo(mj, this.anfitrion());
      this.modo.montar();
    }
    this.saltable = !!this.d.mision && !!partida().flags[flagMinijuego(mj.id)];
    this.decir(mj.quien, mj.intro, this.saltable ? 'A ▶  B: saltar' : 'A ▶');
  }

  /** VER: el personaje resuelve el primer paso delante del jugador. */
  private demo(): void {
    this.fase = 'demo';
    this.limpiarMensaje();
    const listo = () => {
      this.fase = 'demo';
      this.demoLista = true;
      this.pista('A: ¡ahora tú!');
    };
    if (this.modo) this.modo.demo(listo);
    else if (this.mj.tipo === 'memoria') this.demoMemoria(listo);
    else if (this.mj.tipo === 'ordenar') this.demoOrdenar(listo);
    else this.demoElegir(listo);
  }

  private jugar(): void {
    this.fase = 'jugar';
    const b = this.saltable ? 'B saltar' : 'B salir';
    const ayuda = this.modo ? this.modo.ayuda.replace('B salir', b) : this.mj.tipo === 'memoria' ? `←→↑↓ mover · A girar · ${b}` : `↑↓ elegir · A aceptar · ${b}`;
    this.pista(ayuda);
    this.refrescarCursor();
  }

  private ganado(): void {
    this.fase = 'animando';
    marcarFlag(flagMinijuego(this.mj.id));
    sfx.fanfarria();
    this.cursor.clear();
    this.time.delayedCall(600, () => {
      this.fase = 'fin';
      const extra = this.mj.tipo === 'elegir' ? ` (★${this.estrellas}/${this.jugables()} a la primera)` : '';
      this.decir(this.mj.quien, this.mj.fin + extra);
    });
  }

  private siguiente(): void {
    this.iJuego++;
    if (this.iJuego < this.d.ids.length) return this.empezar();
    if (this.d.mision) this.scene.start(ESC.pregunta, { mision: this.d.mision, modo: 'historia', volver: this.d.volver });
    else this.scene.start(this.d.volver);
  }

  /** FALLAR SIN CASTIGO: efecto visual, el objeto vuelve y Tubi explica. */
  /** `alVolver`: se ejecuta cuando el jugador vuelve a intentarlo (p. ej. dar la vuelta a las cartas). */
  private fallo(texto: string, tipo: 'alarma' | 'rebote' = 'rebote', alVolver?: () => void): void {
    this.fase = 'animando';
    sfx.fallo();
    if (tipo === 'alarma') {
      const r = this.add.rectangle(0, 0, ANCHO, ALTO, COL.rojo, 0.3).setOrigin(0, 0).setDepth(40);
      this.tweens.add({ targets: r, alpha: 0, duration: 160, yoyo: true, repeat: 2, onComplete: () => r.destroy() });
      sfx.alarma();
    } else this.cameras.main.shake(140, 0.01);
    this.alReintentar = alVolver;
    this.time.delayedCall(650, () => {
      this.fase = 'tubi';
      this.decir(contenido().config.textos.ayudante ?? 'tubi', texto, 'A: otra vez');
    });
  }

  /** Lo que se presta a los modos nuevos (ver `minijuego-modos.ts`). */
  private anfitrion(): Anfitrion {
    return {
      escena: this,
      guardar: (o) => (this.capa.push(o), o),
      marcador: (t) => this.marcador.setText(t),
      enJuego: () => this.fase === 'jugar',
      bloquear: () => {
        this.fase = 'animando';
        this.cursor.clear();
      },
      reanudar: () => this.jugar(),
      refrescar: () => this.refrescarCursor(),
      ganado: () => this.ganado(),
      fallo: (t, tipo, alVolver) => this.fallo(t, tipo, alVolver),
      explicar: (t, despues) => {
        this.fase = 'explica';
        this.alExplicar = despues;
        this.decir(this.mj.quien, t, 'A ▶');
      },
    };
  }

  // ---------- Memoria ----------

  private posCarta(i: number): { x: number; y: number } {
    const total = MEM.cols * MEM.w + (MEM.cols - 1) * MEM.gx;
    const x0 = (ANCHO - total) / 2;
    return { x: x0 + (i % MEM.cols) * (MEM.w + MEM.gx), y: MEM.y + Math.floor(i / MEM.cols) * (MEM.h + MEM.gy) };
  }

  private montarMemoria(mj: MinijuegoMemoria): void {
    this.vistas = [];
    this.sel = 0;
    this.cartas = baraja(mj.parejas).map((c, i) => {
      const { x, y } = this.posCarta(i);
      const cont = this.add.container(x, y);
      this.capa.push(cont);
      const carta: Carta = { ...c, estado: 'oculta', cont };
      const z = this.add.zone(0, 0, MEM.w, MEM.h).setOrigin(0, 0).setInteractive();
      z.on('pointerdown', () => {
        if (this.fase !== 'jugar') return;
        this.sel = i;
        this.refrescarCursor();
        this.voltear(i);
      });
      cont.setData('zona', z);
      this.dibujarCarta(carta);
      return carta;
    });
    this.marcador.setText(`0/${mj.parejas.length}`);
  }

  private dibujarCarta(c: Carta): void {
    const z = c.cont.getData('zona') as Phaser.GameObjects.Zone;
    c.cont.remove(z);
    c.cont.removeAll(true);
    const g = this.add.graphics();
    const { w, h } = MEM;
    g.fillStyle(COL.oscuro).fillRect(0, 0, w, h);
    if (c.estado === 'oculta') {
      g.fillStyle(COL.azul).fillRect(1, 1, w - 2, h - 2);
      g.fillStyle(COL.verdeClaro).fillRect(3, 3, w - 6, h - 6);
      g.fillStyle(COL.azul).fillRect(4, 4, w - 8, h - 8);
      c.cont.add([g, txt(this, w / 2, h / 2 - 4, '?', COL.crema).setOrigin(0.5, 0)]);
    } else {
      const hecha = c.estado === 'hecha';
      g.fillStyle(hecha ? COL.verdeClaro : COL.azulClaro).fillRect(1, 1, w - 2, h - 2);
      g.fillStyle(COL.crema).fillRect(2, 2, w - 4, h - 4);
      const lineas = envolver(c.texto, L.cartaAncho).slice(0, L.cartaLineas);
      const y0 = lineas.length === 1 ? h / 2 - 4 : 3;
      const color = c.lado === 'a' ? COL.azul : COL.oscuro;
      c.cont.add([g, ...lineas.map((l, k) => txt(this, w / 2, y0 + k * 9, l, hecha ? COL.verde : color).setOrigin(0.5, 0))]);
    }
    c.cont.add(z);
  }

  private voltear(i: number, demo = false): void {
    const c = this.cartas[i];
    if (!c || c.estado !== 'oculta' || (!demo && this.fase !== 'jugar')) return;
    sfx.cursor();
    c.estado = 'vista';
    this.tweens.add({
      targets: c.cont, scaleY: 0, duration: 70, yoyo: true,
      onYoyo: () => this.dibujarCarta(c),
    });
    this.vistas.push(i);
    if (this.vistas.length < 2) return;
    const [i1, i2] = this.vistas;
    this.vistas = [];
    const a = this.cartas[i1], b = this.cartas[i2];
    if (a.par === b.par) {
      a.estado = b.estado = 'hecha';
      this.time.delayedCall(200, () => {
        sfx.acierto();
        this.dibujarCarta(a);
        this.dibujarCarta(b);
        const hechas = this.cartas.filter((x) => x.estado === 'hecha').length / 2;
        this.marcador.setText(`${hechas}/${this.cartas.length / 2}`);
        if (!demo && hechas * 2 === this.cartas.length) this.ganado();
      });
      return;
    }
    const mj = this.mj as MinijuegoMemoria;
    const p1 = mj.parejas[a.par], p2 = mj.parejas[b.par];
    this.fase = 'animando';
    this.time.delayedCall(450, () =>
      this.fallo(`${p1.a} = ${p1.b} · ${p2.a} = ${p2.b}`, 'rebote', () => {
        a.estado = b.estado = 'oculta';
        this.dibujarCarta(a);
        this.dibujarCarta(b);
      }),
    );
  }

  private demoMemoria(listo: () => void): void {
    const i1 = this.cartas.findIndex((c) => c.par === 0 && c.lado === 'a');
    const i2 = this.cartas.findIndex((c) => c.par === 0 && c.lado === 'b');
    this.sel = i1;
    this.refrescarCursor();
    this.time.delayedCall(500, () => this.voltear(i1, true));
    this.time.delayedCall(1000, () => {
      this.sel = i2;
      this.refrescarCursor();
    });
    this.time.delayedCall(1300, () => this.voltear(i2, true));
    this.time.delayedCall(1900, listo);
  }

  // ---------- Ordenar ----------

  private montarOrdenar(mj: MinijuegoOrdenar): void {
    this.colocados = [];
    this.restantes = Phaser.Utils.Array.Shuffle(mj.pasos.map((_, i) => i));
    // Que el primero de la lista no sea ya el paso 1 (así hay que buscarlo).
    if (this.restantes[0] === 0 && this.restantes.length > 1) [this.restantes[0], this.restantes[1]] = [this.restantes[1], this.restantes[0]];
    this.filasOrd.clear();
    mj.pasos.forEach((p, i) => {
      const cont = this.add.container(0, 0);
      this.capa.push(cont);
      const z = this.add.zone(0, 0, ORD.w, ORD.h).setOrigin(0, 0).setInteractive();
      z.on('pointerdown', () => {
        if (this.fase !== 'jugar') return;
        const j = this.restantes.indexOf(i);
        if (j < 0) return;
        this.sel = j;
        this.refrescarCursor();
        this.elegirPaso(j);
      });
      cont.setData('zona', z);
      this.filasOrd.set(i, cont);
      this.dibujarPaso(i, false, p.texto);
    });
    this.colocarFilas(false);
    this.sel = 0;
    this.marcador.setText(`0/${mj.pasos.length}`);
  }

  private dibujarPaso(i: number, hecho: boolean, texto: string): void {
    const cont = this.filasOrd.get(i)!;
    const z = cont.getData('zona') as Phaser.GameObjects.Zone;
    cont.remove(z);
    cont.removeAll(true);
    const g = this.add.graphics();
    g.fillStyle(COL.oscuro).fillRect(0, 0, ORD.w, ORD.h);
    g.fillStyle(hecho ? COL.verdeClaro : COL.azul).fillRect(1, 1, ORD.w - 2, ORD.h - 2);
    g.fillStyle(COL.crema).fillRect(18, 1, ORD.w - 19, ORD.h - 2);
    const num = hecho ? String(this.colocados.indexOf(i) + 1) : '·';
    cont.add([g, txt(this, 9, 2, num, COL.crema).setOrigin(0.5, 0), txt(this, 22, 2, envolver(texto, L.pasoAncho)[0], hecho ? COL.verde : COL.oscuro), z]);
  }

  /** Arriba los pasos ya colocados (en orden); debajo, los que quedan. */
  private colocarFilas(animar: boolean): void {
    [...this.colocados, ...this.restantes].forEach((i, k) => {
      const cont = this.filasOrd.get(i)!;
      const y = ORD.y + k * ORD.paso;
      if (animar) this.tweens.add({ targets: cont, x: ORD.x, y, duration: 220, ease: 'Sine.easeOut' });
      else cont.setPosition(ORD.x, y);
    });
  }

  private elegirPaso(j: number, demo = false): void {
    if (!demo && this.fase !== 'jugar') return;
    const mj = this.mj as MinijuegoOrdenar;
    const paso = this.restantes[j];
    const fila = this.filasOrd.get(paso)!;
    if (paso === this.colocados.length) {
      sfx.acierto();
      this.restantes.splice(j, 1);
      this.colocados.push(paso);
      this.dibujarPaso(paso, true, mj.pasos[paso].texto);
      this.colocarFilas(true);
      this.marcador.setText(`${this.colocados.length}/${mj.pasos.length}`);
      this.sel = Math.min(this.sel, Math.max(0, this.restantes.length - 1));
      if (!demo) {
        this.refrescarCursor();
        if (!this.restantes.length) this.ganado();
      }
      return;
    }
    this.cursor.clear();
    const r = this.add.rectangle(fila.x, fila.y, ORD.w, ORD.h, COL.rojo, 0.7).setOrigin(0, 0).setDepth(25);
    this.tweens.add({ targets: r, alpha: 0, duration: 500, onComplete: () => r.destroy() });
    this.tweens.add({ targets: fila, x: fila.x + 4, duration: 50, yoyo: true, repeat: 3 });
    this.fallo(mj.pasos[paso].porque, 'alarma');
  }

  private demoOrdenar(listo: () => void): void {
    const j = this.restantes.indexOf(0);
    this.sel = j;
    this.refrescarCursor();
    this.time.delayedCall(700, () => {
      this.elegirPaso(j, true);
      this.cursor.clear();
    });
    this.time.delayedCall(1300, listo);
  }

  // ---------- Elegir ----------

  private montarElegir(mj: MinijuegoElegir): void {
    this.iCaso = 0;
    this.estrellas = 0;
    this.prepararCaso(mj);
  }

  private prepararCaso(mj: MinijuegoElegir): void {
    this.fallado = false;
    this.ronda = opcionesCaso(mj, this.iCaso);
    this.sel = 0;
    this.marcador.setText(`${this.iCaso + 1}/${mj.casos.length}  ★${this.estrellas}`);
    // Carta del caso
    const caso = mj.casos[this.iCaso];
    this.tweens.killTweensOf(this.carta);
    this.carta.removeAll(true);
    this.carta.setPosition(0, 0).setAlpha(1).setScale(1);
    const g = caja(this, CARTA.x, CARTA.y, CARTA.w, CARTA.h, 'claro');
    const icono = this.add.image(CARTA.x + CARTA.w / 2, CARTA.y + 28, 'iconos', caso.icono).setScale(2);
    const textos = envolver(caso.texto, L.casoAncho)
      .slice(0, L.casoLineas)
      .map((l, k) => txt(this, CARTA.x + CARTA.w / 2, CARTA.y + 52 + k * 11, l, COL.oscuro).setOrigin(0.5, 0));
    this.carta.add([g, icono, ...textos]);
    // Opciones
    this.capa.forEach((o) => o !== this.carta && o.destroy());
    this.capa = [];
    this.ronda.forEach((texto, i) => {
      const y = FILA.y + i * FILA.paso;
      const cont = this.add.container(0, 0);
      this.capa.push(cont);
      const f = this.add.graphics();
      f.fillStyle(COL.oscuro).fillRect(FILA.x, y, FILA.w, FILA.h);
      f.fillStyle(COL.azul).fillRect(FILA.x + 1, y + 1, FILA.w - 2, FILA.h - 2);
      f.fillStyle(COL.azulClaro).fillRect(FILA.x + 1, y + 1, FILA.w - 2, 1);
      f.fillStyle(0x163f8f).fillRect(FILA.x + 1, y + FILA.h - 3, FILA.w - 2, 2);
      const lineas = envolver(texto, L.opcionAncho).slice(0, L.opcionLineas);
      const y0 = y + (lineas.length === 1 ? 6 : 1);
      const z = this.add.zone(FILA.x, y, FILA.w, FILA.h).setOrigin(0, 0).setInteractive();
      z.on('pointerdown', () => {
        if (this.fase !== 'jugar') return;
        this.sel = i;
        this.refrescarCursor();
        this.elegirOpcion(i);
      });
      cont.add([f, ...lineas.map((l, k) => txt(this, FILA.x + 6, y0 + k * 9, l, COL.crema)), z]);
    });
  }

  private posFila(i: number): { x: number; y: number } {
    const cx = CARTA.x + CARTA.w / 2, cy = CARTA.y + CARTA.h / 2;
    return { x: FILA.x + FILA.w / 2 - cx, y: FILA.y + i * FILA.paso + FILA.h / 2 - cy };
  }

  private elegirOpcion(i: number, demo = false): void {
    if (!demo && this.fase !== 'jugar') return;
    const mj = this.mj as MinijuegoElegir;
    const caso = mj.casos[this.iCaso];
    this.fase = 'animando';
    const bien = this.ronda[i] === caso.correcta;
    this.tweens.add({
      targets: this.carta, ...this.posFila(i), duration: demo ? 500 : 220, ease: 'Sine.easeOut',
      onComplete: () => {
        const r = this.add.rectangle(FILA.x, FILA.y + i * FILA.paso, FILA.w, FILA.h, bien ? COL.ok : COL.rojo, 0.7).setOrigin(0, 0).setDepth(25);
        this.tweens.add({ targets: r, alpha: 0, duration: 450, onComplete: () => r.destroy() });
        if (!bien) {
          this.fallado = true;
          this.tweens.add({ targets: this.carta, x: 0, y: 0, duration: 300, delay: 300 });
          return this.fallo(caso.porque, 'rebote');
        }
        sfx.acierto();
        if (!demo && !this.fallado) this.estrellas++;
        this.tweens.add({ targets: this.carta, scale: 0.25, alpha: 0, duration: 260, delay: 80 });
        if (demo) return;
        this.time.delayedCall(550, () => this.siguienteCaso());
      },
    });
  }

  /** Casos que resuelve el jugador (el primero lo hace el personaje en la demostración). */
  private jugables(): number {
    const n = (this.mj as MinijuegoElegir).casos.length;
    return n > 1 ? n - 1 : n;
  }

  private siguienteCaso(): void {
    const mj = this.mj as MinijuegoElegir;
    this.iCaso++;
    if (this.iCaso >= mj.casos.length) {
      this.marcador.setText(`${mj.casos.length}/${mj.casos.length}  ★${this.estrellas}`);
      return this.ganado();
    }
    this.prepararCaso(mj);
    this.jugar();
  }

  private demoElegir(listo: () => void): void {
    const mj = this.mj as MinijuegoElegir;
    const i = this.ronda.indexOf(mj.casos[0].correcta);
    this.sel = i;
    this.refrescarCursor();
    this.time.delayedCall(600, () => this.elegirOpcion(i, true));
    this.time.delayedCall(1500, () => {
      // El caso que ha resuelto el personaje no cuenta: el jugador empieza por el segundo.
      this.iCaso = mj.casos.length > 1 ? 1 : 0;
      this.prepararCaso(mj);
      this.cursor.clear();
      listo();
    });
  }

  // ---------- Dibujo común ----------

  private refrescarCursor(): void {
    this.cursor.clear();
    if (this.fase === 'animando' || this.fase === 'fin' || this.fase === 'tubi') return;
    this.cursor.lineStyle(2, COL.oro);
    if (this.modo) this.modo.cursor(this.cursor);
    else if (this.mj.tipo === 'memoria') {
      const { x, y } = this.posCarta(this.sel);
      this.cursor.strokeRect(x - 1, y - 1, MEM.w + 2, MEM.h + 2);
    } else if (this.mj.tipo === 'ordenar') {
      if (!this.restantes.length) return;
      const k = this.colocados.length + this.sel;
      this.cursor.strokeRect(ORD.x - 1, ORD.y + k * ORD.paso - 1, ORD.w + 2, ORD.h + 2);
    } else {
      this.cursor.strokeRect(FILA.x - 1, FILA.y + this.sel * FILA.paso - 1, FILA.w + 2, FILA.h + 2);
    }
  }

  /** Caja de mensaje abajo con retrato (máx. 2 líneas) y una pista. */
  private decir(quien: string, texto: string, pista = 'A ▶'): void {
    this.limpiarMensaje();
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.mensaje.push(o), o);
    add(caja(this, 2, MSG_Y, ANCHO - 4, ALTO - MSG_Y - 2, 'claro').setDepth(30));
    const marco = add(this.add.graphics().setDepth(30));
    marco.fillStyle(COL.oscuro).fillRect(8, MSG_Y + 6, 30, 25);
    marco.fillStyle(0xcfe3f6).fillRect(9, MSG_Y + 7, 28, 23);
    const clave = clavePersonaje(quien);
    if (this.textures.exists(clave)) {
      const tubo = contenido().personajes[quien]?.apariencia?.plantilla === 'tubo';
      const dy = tubo ? 4 : 0;
      add(this.add.image(7, MSG_Y + 7 - dy * 2, clave, 0).setOrigin(0, 0).setScale(2).setCrop(1, dy, 14, 11).setDepth(31));
    }
    const s = partida();
    envolver(rellenar(texto, s.jugador.nombre, s.jugador.femenino), L.mensajeAncho)
      .slice(0, L.mensajeLineas)
      .forEach((l, k) => add(txt(this, 44, MSG_Y + 7 + k * 10, l, COL.oscuro).setDepth(31)));
    add(txt(this, ANCHO - 10, MSG_Y + 27, pista, COL.gris).setOrigin(1, 0).setDepth(31));
  }

  private pista(texto: string): void {
    this.limpiarMensaje();
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.mensaje.push(o), o);
    add(this.add.rectangle(0, MSG_Y + 4, ANCHO, 18, COL.oscuro, 0.7).setOrigin(0, 0).setDepth(30));
    add(txt(this, ANCHO / 2, MSG_Y + 9, texto, COL.crema).setOrigin(0.5, 0).setDepth(31));
  }

  private limpiarMensaje(): void {
    this.mensaje.forEach((o) => o.destroy());
    this.mensaje = [];
  }

  private limpiar(): void {
    this.limpiarMensaje();
    this.capa.forEach((o) => o.destroy());
    this.capa = [];
    this.carta.removeAll(true);
    this.cursor.clear();
    this.cartas = [];
    this.filasOrd.clear();
    this.modo = undefined;
  }

  // ---------- Controles ----------

  update(): void {
    if (pulsa('b') && this.fase !== 'animando') {
      sfx.cancelar();
      // Saltar minijuego: ya lo superaste antes; se pasa al siguiente (o a las preguntas).
      if (this.saltable) return this.siguiente();
      return void this.scene.start(this.d.volver);
    }
    if (this.fase === 'intro') {
      if (pulsa('a')) {
        sfx.aceptar();
        this.demo();
      }
    } else if (this.fase === 'demo') {
      if (this.demoLista && pulsa('a')) {
        sfx.aceptar();
        this.jugar();
      }
    } else if (this.fase === 'tubi') {
      if (pulsa('a')) {
        sfx.aceptar();
        this.alReintentar?.();
        this.alReintentar = undefined;
        this.jugar();
      }
    } else if (this.fase === 'explica') {
      if (pulsa('a')) {
        sfx.aceptar();
        const f = this.alExplicar;
        this.alExplicar = undefined;
        this.limpiarMensaje();
        f?.();
      }
    } else if (this.fase === 'fin') {
      if (pulsa('a')) {
        sfx.aceptar();
        this.siguiente();
      }
    } else if (this.fase === 'jugar') this.controlesJuego();
  }

  private controlesJuego(): void {
    const mover = (d: number, n: number) => {
      this.sel = (this.sel + d + n) % n;
      sfx.cursor();
      this.refrescarCursor();
    };
    if (this.modo) return this.modo.controles();
    if (this.mj.tipo === 'memoria') {
      const n = this.cartas.length;
      if (pulsa('izquierda')) mover(-1, n);
      if (pulsa('derecha')) mover(1, n);
      if (pulsa('arriba') && this.sel - MEM.cols >= 0) mover(-MEM.cols, n);
      if (pulsa('abajo') && this.sel + MEM.cols < n) mover(MEM.cols, n);
      if (pulsa('a')) this.voltear(this.sel);
      return;
    }
    const n = this.mj.tipo === 'ordenar' ? this.restantes.length : this.ronda.length;
    if (pulsa('arriba')) mover(-1, n);
    if (pulsa('abajo')) mover(1, n);
    if (pulsa('a')) {
      if (this.mj.tipo === 'ordenar') this.elegirPaso(this.sel);
      else this.elegirOpcion(this.sel);
    }
  }
}
