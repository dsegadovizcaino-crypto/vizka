// Mecánicas nuevas del Cartucho 02, como práctica de un concepto (GDD §3.2 y §3.3):
//  · calcular:  fórmula → datos a sus huecos → convertir unidades → calculadora → resultado.
//  · construir: montar un nombre, fórmula o configuración con bloques (hay bloques trampa).
//  · ajustar:   ruedas de coeficientes + contador de átomos que se pone verde al cuadrar.
//  · valorar:   bureta en tiempo real, color del indicador, menisco y cálculo.
//  · trazar:    plano de proceso con símbolos; señalar equipos/corrientes y descifrar códigos.
// Bucle: VER (el personaje hace el primer paso) → PROBAR → FALLAR SIN CASTIGO (Tubi explica) →
// ENTENDER (N rondas seguidas sin fallos = ficha del Manual) → DEMOSTRAR (preguntas de la misión).
// El motor no sabe nada de la asignatura: todo el texto llega en `concepto.mecanica`.
import Phaser from 'phaser';
import { opciones } from '../systems/opciones.ts';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { aciertosSeguidos, concepto, Racha } from '../practicar.ts';
import { marcarFicha, partida } from '../partida.ts';
import { envolver, rellenar } from '../texto.ts';
import { clavePersonaje } from '../texturas.ts';
import { limpiarPulsaciones, pulsa, simularPulsacion, mantenido } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { ALTO, ANCHO, anchoTexto, caja, COL, txt } from '../ui/ui.ts';
import { irAPreguntas } from '../flujo.ts';
import { barajar } from '../contenido.ts';
import {
  bloquesConstruir, colorValoracion, comprobarAjuste, comprobarBloque, contar, conversionNecesaria,
  elementos, evaluar, formatear, lecturasMenisco, opcionesValoracion, pantallaCalculadora,
} from '../mecanicas.ts';
import type {
  Concepto, MecAjustar, MecCalcular, MecConstruir, MecTrazar, MecValorar, DiagramaProceso, SimboloEquipo,
} from '../tipos.ts';
import type { DatosPractica } from './Practica.ts';
import { MECANICA_LIMITES } from '../mecanica-limites.ts';

const MSG_Y = 118;

type Fase = 'intro' | 'demo' | 'jugar' | 'animando' | 'tubi' | 'ronda' | 'ficha';

/** Una fila elegible (opción de una lista): texto y lo que pasa al elegirla. */
interface Opcion { texto: string; ok: boolean; porque?: string }

export class Mecanica extends Phaser.Scene {
  private d!: DatosPractica;
  private con!: Concepto;
  private racha!: Racha;
  private iRonda = 0;
  /** Laboratorio: rondas hechas y si ya se terminó. */
  private labHechas = 0;
  private labFin = false;
  private limpia = true;
  private fallosRonda = 0;
  private fase: Fase = 'intro';
  private demoLista = false;
  private capa: Phaser.GameObjects.GameObject[] = [];
  private mensaje: Phaser.GameObjects.GameObject[] = [];
  private capaFicha: Phaser.GameObjects.GameObject[] = [];
  private cabecera!: Phaser.GameObjects.BitmapText;
  private puntos!: Phaser.GameObjects.Graphics;
  private alVolver?: () => void;
  // Lista de opciones genérica (fórmulas, resultados, lecturas, conversiones…)
  private opciones: Opcion[] = [];
  private selOp = 0;
  private alElegirOp?: (o: Opcion) => void;
  private cursorOp?: Phaser.GameObjects.Graphics;
  private opY = 60;
  private opX = 4;
  private opW = ANCHO - 8;
  // Controles propios de cada mecánica mientras se juega
  private controles?: () => void;
  private tick?: (dt: number) => void;

  constructor() {
    super(ESC.mecanica);
  }

  init(d: DatosPractica): void {
    this.d = d;
  }

  create(): void {
    limpiarPulsaciones();
    this.cameras.main.setBackgroundColor(COL.fondo);
    this.add.rectangle(0, 0, ANCHO, 13, COL.oscuro).setOrigin(0, 0).setDepth(5);
    this.cabecera = txt(this, 4, 2, '', COL.crema).setDepth(6);
    this.puntos = this.add.graphics().setDepth(6);
    this.input.on('pointerdown', () => {
      if (this.fase === 'intro' || this.fase === 'tubi' || this.fase === 'ronda' || this.fase === 'ficha' || (this.fase === 'demo' && this.demoLista)) simularPulsacion('a');
    });
    const c = contenido();
    const con = concepto(c, this.d.conceptos[0]);
    if (!con?.mecanica) return this.siguienteConcepto();
    this.con = con;
    this.racha = new Racha(aciertosSeguidos(c), con.mecanica.rondas.length);
    const n = this.d.conceptos.length;
    this.cabecera.setText(`${this.d.laboratorio ? 'Lab · ' : n > 1 ? `1/${n} · ` : ''}${con.nombre}`.slice(0, 30));
    this.iRonda = 0;
    this.labHechas = 0;
    this.labFin = false;
    this.revelados = new Set();
    this.dibujarPuntos();
    // En el laboratorio ya se sabe hacer: sin demostración.
    this.empezarRonda(!this.d.laboratorio);
  }

  // ---------------- Flujo común ----------------

  private get m() {
    return this.con.mecanica!;
  }

  private empezarRonda(demo = false): void {
    this.limpiar();
    this.limpia = true;
    this.fallosRonda = 0;
    this.fase = demo ? 'demo' : 'jugar';
    this.demoLista = false;
    const m = this.m;
    if (m.tipo === 'calcular') this.calcular(m, demo);
    else if (m.tipo === 'construir') this.construir(m, demo);
    else if (m.tipo === 'ajustar') this.ajustar(m, demo);
    else if (m.tipo === 'valorar') this.valorar(m, demo);
    else this.trazar(m, demo);
    if (demo) this.decir(this.con.demo.quien, this.con.demo.texto, '');
  }

  /** La demostración ha terminado: el jugador sigue desde aquí. */
  private demoHecha(): void {
    this.demoLista = true;
    this.pista('A: ¡ahora tú!');
  }

  private ultimaAyuda = '';

  private jugar(ayuda: string): void {
    this.ultimaAyuda = ayuda;
    this.fase = 'jugar';
    this.pista(ayuda);
  }

  /** Ronda superada (con o sin fallos). */
  private rondaHecha(texto: string): void {
    this.fase = 'animando';
    sfx.acierto();
    this.tick = undefined;
    if (this.d.laboratorio) {
      this.labHechas++;
      this.labFin = this.labHechas >= this.m.rondas.length;
      this.dibujarPuntos();
      this.time.delayedCall(450, () => {
        this.fase = 'ronda';
        this.decir(this.con.demo.quien, this.labFin ? '¡Práctica terminada! Aquí no cuenta nada: solo entrenas.' : texto, 'A ▶');
      });
      return;
    }
    const dominado = this.racha.anotar(this.limpia, this.limpia ? this.iRonda : undefined);
    this.dibujarPuntos();
    this.time.delayedCall(450, () => {
      if (dominado) return this.mostrarFicha();
      this.fase = 'ronda';
      // Con fallos, mensaje fijo y corto: el resultado ya está en pantalla y así nunca se corta.
      this.decir(this.con.demo.quien, this.limpia ? texto : 'Hecha, pero con fallos: esta no cuenta para la racha.', 'A ▶');
    });
  }

  private siguienteRonda(): void {
    const n = this.m.rondas.length;
    // Primero las rondas que aún no se han hecho bien; después, en orden.
    let i = (this.iRonda + 1) % n;
    for (let k = 0; k < n; k++) {
      const j = (this.iRonda + 1 + k) % n;
      if (!this.racha.hechos.has(j)) {
        i = j;
        break;
      }
    }
    this.iRonda = i;
    this.empezarRonda();
  }

  /** FALLAR SIN CASTIGO: efecto, Tubi explica y se vuelve a intentar el mismo paso. */
  private fallo(texto: string, tipo: 'alarma' | 'humo' | 'rebote' = 'rebote', alVolver?: () => void): void {
    this.fase = 'animando';
    this.limpia = false;
    this.fallosRonda++;
    sfx.fallo();
    if (tipo === 'alarma') {
      const r = this.add.rectangle(0, 0, ANCHO, ALTO, COL.rojo, 0.3).setOrigin(0, 0).setDepth(40);
      this.tweens.add({ targets: r, alpha: 0, duration: 160, yoyo: true, repeat: 2, onComplete: () => r.destroy() });
      sfx.alarma();
    } else if (tipo === 'humo') {
      for (let k = 0; k < 6; k++) {
        const h = this.add.circle(60 + k * 22, 90, 6 + (k % 3) * 2, 0xb8b8c8, 0.8).setDepth(40);
        this.tweens.add({ targets: h, y: 30, alpha: 0, scale: 2, duration: 700, delay: k * 60, onComplete: () => h.destroy() });
      }
    } else this.cameras.main.shake(140, 0.01);
    this.alVolver = alVolver;
    this.time.delayedCall(600, () => {
      this.fase = 'tubi';
      this.decir(contenido().config.textos.ayudante ?? 'tubi', texto, 'A: otra vez');
    });
  }

  private mostrarFicha(): void {
    this.fase = 'ficha';
    marcarFicha(this.con.id);
    sfx.fanfarria();
    this.limpiarMensaje();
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
    const resto = this.d.conceptos.slice(1);
    if (resto.length) this.scene.start(ESC.practica, { ...this.d, conceptos: resto } satisfies DatosPractica);
    else irAPreguntas(this, this.d.mision, this.d.volver, this.d.repasar);
  }

  // ---------------- Calcular ----------------

  private calcular(m: MecCalcular, demo: boolean): void {
    const pr = m.rondas[this.iRonda];
    this.cabeceraRonda();
    const lineas = envolver(pr.enunciado, MECANICA_LIMITES.enunciadoAncho).slice(0, 3);
    this.add_(this.add.rectangle(2, 15, ANCHO - 4, 33, COL.crema).setOrigin(0, 0));
    lineas.forEach((l, k) => this.add_(txt(this, 6, 17 + k * 10, l, COL.oscuro)));
    const valores: (number | null)[] = pr.huecos.map(() => null);
    const asignado: (number | null)[] = pr.huecos.map(() => null);
    let linFormula: Phaser.GameObjects.BitmapText | undefined;
    let chips: Phaser.GameObjects.GameObject[] = [];

    const pintarHuecos = () => {
      chips.forEach((o) => o.destroy());
      chips = [];
      let x = 4;
      pr.huecos.forEach((h, i) => {
        const v = valores[i];
        const d = asignado[i] !== null ? pr.datos[asignado[i]!] : null;
        const t = `${h.texto}=${v !== null ? `${pantallaCalculadora(v)} ${h.unidad}` : d ? d.texto : '?'}`;
        const w = anchoTexto(t) + 6;
        const g = this.add.graphics();
        g.fillStyle(v !== null ? COL.verdeClaro : d ? COL.naranja : COL.grisOscuro).fillRect(x, 62, w, 11);
        chips.push(g, txt(this, x + 3, 63, t, COL.crema));
        x += w + 3;
      });
      chips.forEach((o) => this.capa.push(o));
    };

    // (a) fórmula
    const pasoFormula = () => {
      this.lista(pr.formulas.map((f, i) => ({ texto: f, ok: i === pr.correcta, porque: pr.porqueFormula })), 4, 52, ANCHO - 8, (o) => {
        if (!o.ok) return this.fallo(o.porque!, 'humo');
        sfx.acierto();
        this.quitarLista();
        linFormula = this.add_(txt(this, 6, 51, `Fórmula: ${pr.formulas[pr.correcta]}`, COL.oro));
        void linFormula;
        pintarHuecos();
        pasoDatos(0);
      });
      this.jugar('↑↓ elige la fórmula · A aceptar');
    };

    // (b) cada dato a su hueco
    const pasoDatos = (i: number) => {
      if (i >= pr.huecos.length) return pasoConvertir(0);
      const h = pr.huecos[i];
      this.lista(pr.datos.map((d, k) => ({ texto: d.texto, ok: k === h.dato, porque: `En «${h.texto}» va el dato que está en ${h.unidad} (o que se pasa a ${h.unidad}).` })), 4, 76, ANCHO - 8, (o) => {
        if (!o.ok) return this.fallo(o.porque!, 'rebote');
        sfx.acierto();
        asignado[i] = h.dato;
        const d = pr.datos[h.dato];
        if (d.unidad === h.unidad) valores[i] = d.valor;
        this.quitarLista();
        pintarHuecos();
        pasoDatos(i + 1);
      }, 3);
      this.jugar(`¿Qué dato va en «${h.texto}»? ↑↓ y A`);
    };

    // (c) conversiones de unidades
    const pasoConvertir = (i: number) => {
      if (i >= pr.huecos.length) return pasoCalculadora();
      const h = pr.huecos[i];
      const d = pr.datos[h.dato];
      const buena = conversionNecesaria(m.conversiones, d.unidad, h.unidad);
      if (buena === null) return pasoConvertir(i + 1);
      const otras = barajar(m.conversiones.filter((c) => c !== buena)).slice(0, 2);
      const ops: Opcion[] = barajar([...(buena ? [buena] : []), ...otras]).map((c) => ({ texto: c.texto, ok: c === buena, porque: buena ? `De ${d.unidad} a ${h.unidad}: ${buena.texto}.` : '' }));
      ops.push({ texto: 'No hace falta convertir', ok: false, porque: `Ese dato está en ${d.unidad} y el hueco pide ${h.unidad}.` });
      this.lista(ops, 4, 76, ANCHO - 8, (o) => {
        if (!o.ok) return this.fallo(o.porque!, 'humo');
        sfx.acierto();
        valores[i] = evaluar(buena!.expr, { x: d.valor });
        this.quitarLista();
        pintarHuecos();
        pasoConvertir(i + 1);
      }, 3);
      this.jugar(`Pasa ${d.texto} a ${h.unidad}: ↑↓ y A`);
    };

    // (d) calculadora (opcional: OK pasa al resultado)
    const pasoCalculadora = () => {
      linFormula?.setVisible(false);
      chips.forEach((o) => (o as unknown as Phaser.GameObjects.Components.Visible).setVisible(false));
      const vars: Record<string, string> = {};
      pr.huecos.forEach((h, i) => (vars[h.variable] = pantallaCalculadora(valores[i] ?? 0)));
      const sust = pr.expr.replace(/[A-Za-z_]\w*/g, (v) => vars[v] ?? v).replace(/\*/g, '×').replace(/\//g, '÷');
      // Modo examen sin calculadora: se calcula a mano con los datos ya colocados.
      if (opciones().sinCalculadora) return pasoResultado(`A mano: ${sust}`);
      this.calculadora(sust, () => pasoResultado());
    };

    // (e) resultado
    const pasoResultado = (ayuda = '¿Cuál es el resultado? ↑↓ y A') => {
      this.quitarCalculadora();
      linFormula?.setVisible(true);
      pintarHuecos();
      this.lista(barajar(pr.resultados.map((r) => ({ texto: r.texto, ok: !!r.ok, porque: r.porque }))), 4, 76, ANCHO - 8, (o) => {
        if (!o.ok) return this.fallo(o.porque ?? 'Repasa el cálculo paso a paso.', 'alarma');
        this.quitarLista();
        this.rondaHecha(`¡Exacto! ${o.texto}.`);
      }, 3);
      this.jugar(ayuda.length > 38 ? '¿Cuál es el resultado? ↑↓ y A' : ayuda);
    };

    if (!demo) return pasoFormula();
    // VER: el personaje elige la fórmula.
    pasoFormula();
    this.fase = 'demo';
    this.pista('');
    this.time.delayedCall(900, () => {
      this.selOp = this.opciones.findIndex((o) => o.ok);
      this.refrescarCursorOp();
      this.time.delayedCall(600, () => {
        const cb = this.alElegirOp!;
        cb(this.opciones[this.selOp]);
        this.fase = 'demo';
        this.demoHecha();
      });
    });
  }

  // Calculadora retro: rejilla de teclas manejable con la cruceta o tocando.
  private calc: Phaser.GameObjects.GameObject[] = [];
  private calculadora(expresion: string, alOk: () => void): void {
    const TECLAS = [
      ['7', '8', '9', '÷', 'C'],
      ['4', '5', '6', '×', '←'],
      ['1', '2', '3', '−', '('],
      ['0', ',', 'E', '+', ')'],
      ['log', 'ln', '^', '=', 'OK'],
    ];
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.calc.push(o), o);
    const X = 118, Y = 51, W = 24, H = 18;
    add(txt(this, 4, 53, 'Calcula:', COL.gris));
    envolver(expresion, 18).slice(0, 3).forEach((l, k) => add(txt(this, 4, 64 + k * 10, l, COL.crema)));
    add(this.add.rectangle(4, 100, 110, 16, 0x9fc89a).setOrigin(0, 0));
    let entrada = '';
    const pantalla = add(txt(this, 111, 103, '0', COL.oscuro).setOrigin(1, 0));
    const g = add(this.add.graphics());
    let fx = 0, fy = 0;
    const pintar = () => {
      g.clear();
      TECLAS.forEach((fila, j) => fila.forEach((_t, i) => {
        const sel = i === fx && j === fy;
        g.fillStyle(COL.oscuro).fillRect(X + i * W, Y + j * H, W - 1, H - 1);
        g.fillStyle(sel ? COL.oro : i === 4 && j === 4 ? COL.verde : i >= 3 ? COL.azul : COL.grisOscuro).fillRect(X + i * W + 1, Y + j * H + 1, W - 3, H - 3);
      }));
    };
    TECLAS.forEach((fila, j) => fila.forEach((t, i) => {
      add(txt(this, X + i * W + W / 2 - 1, Y + j * H + 4, t, COL.crema).setOrigin(0.5, 0).setDepth(2));
      const z = add(this.add.zone(X + i * W, Y + j * H, W - 1, H - 1).setOrigin(0, 0).setInteractive());
      z.on('pointerdown', () => {
        if (this.fase !== 'jugar') return;
        fx = i;
        fy = j;
        pintar();
        pulsar();
      });
    }));
    const pulsar = () => {
      const t = TECLAS[fy][fx];
      sfx.cursor();
      if (t === 'OK') return alOk();
      if (t === 'C') entrada = '';
      else if (t === '←') entrada = entrada.slice(0, -1);
      else if (t === '=') {
        try {
          entrada = pantallaCalculadora(evaluar(entrada));
        } catch {
          entrada = 'Error';
        }
      } else {
        if (entrada === 'Error') entrada = '';
        entrada += t === 'log' || t === 'ln' ? `${t}(` : t;
      }
      pantalla.setText((entrada || '0').slice(-17));
    };
    pintar();
    this.controles = () => {
      if (pulsa('izquierda')) { fx = (fx + 4) % 5; sfx.cursor(); pintar(); }
      if (pulsa('derecha')) { fx = (fx + 1) % 5; sfx.cursor(); pintar(); }
      if (pulsa('arriba')) { fy = (fy + 4) % 5; sfx.cursor(); pintar(); }
      if (pulsa('abajo')) { fy = (fy + 1) % 5; sfx.cursor(); pintar(); }
      if (pulsa('a')) pulsar();
    };
    this.jugar('Calcula y pulsa OK · B salir');
  }

  private quitarCalculadora(): void {
    this.calc.forEach((o) => o.destroy());
    this.calc = [];
    this.controles = undefined;
  }

  // ---------------- Construir ----------------

  private construir(m: MecConstruir, demo: boolean): void {
    const r = m.rondas[this.iRonda];
    this.cabeceraRonda();
    this.add_(txt(this, ANCHO / 2, 17, `${r.pide}:`, COL.gris).setOrigin(0.5, 0));
    // Fórmulas largas (cadenas orgánicas): si a tamaño doble no caben, van a tamaño normal.
    const grande = anchoTexto(r.de) * 2 <= ANCHO - 8;
    this.add_(txt(this, ANCHO / 2, grande ? 27 : 32, r.de, COL.oro, grande ? 2 : 1).setOrigin(0.5, 0));
    this.add_(caja(this, 4, 48, ANCHO - 8, 18, 'claro'));
    const linea = this.add_(txt(this, 10, 53, '', COL.azul));
    const bloques = bloquesConstruir(r.piezas, r.trampas);
    const usados = new Set<number>();
    let colocadas = 0;
    let sel = 0;
    const union = r.union ?? ' ';
    // Disposición en filas
    const pos: { x: number; y: number; w: number }[] = [];
    let x = 6, y = 72;
    for (const b of bloques) {
      const w = anchoTexto(b) + 8;
      if (x + w > ANCHO - 4) { x = 6; y += MECANICA_LIMITES.pasoBloque; }
      pos.push({ x, y, w });
      x += w + 4;
    }
    const g = this.add_(this.add.graphics());
    const textos = bloques.map((b, i) => this.add_(txt(this, pos[i].x + 4, pos[i].y + 2, b, COL.crema)));
    const pintar = () => {
      g.clear();
      bloques.forEach((_b, i) => {
        const p = pos[i];
        const usado = usados.has(i);
        g.fillStyle(i === sel && this.fase !== 'animando' ? COL.oro : COL.oscuro).fillRect(p.x - 1, p.y - 1, p.w + 2, 13);
        g.fillStyle(usado ? COL.grisOscuro : COL.azul).fillRect(p.x, p.y, p.w, 11);
        textos[i].setTint(usado ? COL.gris : COL.crema);
      });
      const hechas = r.piezas.slice(0, colocadas).join(union);
      linea.setText(`${hechas}${colocadas < r.piezas.length ? '_' : ''}`);
    };
    const poner = (i: number) => {
      if (usados.has(i)) return;
      const res = comprobarBloque(r.piezas, colocadas, bloques[i]);
      if (res === 'trampa') return this.fallo(r.trampas.find((t) => t.pieza === bloques[i])!.porque, 'humo', pintar);
      if (res === 'orden') return this.fallo(r.porqueOrden, 'rebote', pintar);
      sfx.acierto();
      usados.add(i);
      colocadas++;
      pintar();
      if (colocadas === r.piezas.length) this.rondaHecha(`¡Bien montado! ${r.piezas.join(union)}.`);
    };
    bloques.forEach((_b, i) => {
      const z = this.add_(this.add.zone(pos[i].x, pos[i].y, pos[i].w, 11).setOrigin(0, 0).setInteractive());
      z.on('pointerdown', () => {
        if (this.fase !== 'jugar') return;
        sel = i;
        pintar();
        poner(i);
      });
    });
    const mover = (d: number) => {
      sel = (sel + d + bloques.length) % bloques.length;
      sfx.cursor();
      pintar();
    };
    this.controles = () => {
      if (pulsa('izquierda') || pulsa('arriba')) mover(-1);
      if (pulsa('derecha') || pulsa('abajo')) mover(1);
      if (pulsa('a')) poner(sel);
    };
    pintar();
    const ayuda = '←→ elegir bloque · A poner';
    this.ultimaAyuda = ayuda;
    if (!demo) return this.jugar(ayuda);
    this.time.delayedCall(900, () => {
      sel = bloques.indexOf(r.piezas[0]);
      pintar();
      this.time.delayedCall(500, () => {
        usados.add(sel);
        colocadas = 1;
        sfx.acierto();
        pintar();
        this.demoHecha();
      });
    });
  }

  // ---------------- Ajustar ----------------

  private ajustar(m: MecAjustar, demo: boolean): void {
    const r = m.rondas[this.iRonda];
    const max = m.maximo ?? 9;
    this.cabeceraRonda();
    const especies = [...r.reactivos, ...r.productos];
    const coefs = especies.map(() => 1);
    let sel = 0;
    const elems = elementos(r.reactivos, r.productos);
    // Disposición de la ecuación centrada
    const piezas: { texto: string; especie?: number }[] = [];
    especies.forEach((e, i) => {
      if (i > 0) piezas.push({ texto: i === r.reactivos.length ? ' → ' : ' + ' });
      piezas.push({ texto: e.formula, especie: i });
    });
    const anchoCoef = 8;
    const total = piezas.reduce((s, p) => s + anchoTexto(p.texto) + (p.especie !== undefined ? anchoCoef : 0), 0);
    let x = Math.max(2, (ANCHO - total) / 2);
    const Y = 34;
    const xCoef: number[] = [];
    for (const p of piezas) {
      if (p.especie !== undefined) {
        xCoef[p.especie] = x;
        x += anchoCoef;
      }
      this.add_(txt(this, x, Y, p.texto, COL.crema));
      x += anchoTexto(p.texto);
    }
    const coefTxt = especies.map((_e, i) => this.add_(txt(this, xCoef[i], Y, '1', COL.oro)));
    const g = this.add_(this.add.graphics());
    const tabla = this.add_(this.add.container(0, 0));
    const pintar = () => {
      g.clear();
      coefTxt.forEach((t, i) => t.setText(String(coefs[i])));
      if (this.fase !== 'animando') {
        g.fillStyle(COL.oro);
        const cx = xCoef[sel] + 2;
        g.fillTriangle(cx - 2, Y - 3, cx + 4, Y - 3, cx + 1, Y - 7);
        g.fillTriangle(cx - 2, Y + 11, cx + 4, Y + 11, cx + 1, Y + 15);
      }
      tabla.removeAll(true);
      const izq = contar(r.reactivos, coefs.slice(0, r.reactivos.length));
      const der = contar(r.productos, coefs.slice(r.reactivos.length));
      tabla.add(txt(this, 60, 56, 'Átomos  Reac. Prod.', COL.gris));
      elems.forEach((el, k) => {
        const ok = (izq[el] ?? 0) === (der[el] ?? 0);
        const y = 67 + k * 10;
        const fondo = this.add.rectangle(58, y - 1, 124, 10, ok ? COL.ok : COL.rojo, 0.35).setOrigin(0, 0);
        tabla.add([fondo, txt(this, 64, y, el, COL.crema), txt(this, 118, y, String(izq[el] ?? 0), COL.crema).setOrigin(1, 0), txt(this, 154, y, String(der[el] ?? 0), COL.crema).setOrigin(1, 0)]);
      });
    };
    const comprobar = () => {
      const res = comprobarAjuste(r.reactivos, r.productos, coefs);
      if (res.ok) return this.rondaHecha('¡Ajustada! Mismos átomos a cada lado.');
      if (this.fallosRonda >= 1) return this.fallo(r.consejo, 'humo', pintar);
      if (res.motivo === 'simplificar') return this.fallo(`Cuadra, pero todo se puede dividir entre ${res.factor}: usa los enteros más pequeños.`, 'rebote', pintar);
      this.fallo(`El ${res.elemento} no cuadra: ${res.izq} a la izquierda y ${res.der} a la derecha.`, 'humo', pintar);
    };
    const cambiar = (d: number) => {
      coefs[sel] = Math.min(max, Math.max(1, coefs[sel] + d));
      sfx.cursor();
      pintar();
    };
    especies.forEach((_e, i) => {
      const arriba = this.add_(this.add.zone(xCoef[i] - 3, Y - 10, 14, 10).setOrigin(0, 0).setInteractive());
      const abajo = this.add_(this.add.zone(xCoef[i] - 3, Y + 10, 14, 10).setOrigin(0, 0).setInteractive());
      arriba.on('pointerdown', () => this.fase === 'jugar' && ((sel = i), cambiar(1)));
      abajo.on('pointerdown', () => this.fase === 'jugar' && ((sel = i), cambiar(-1)));
    });
    const boton = this.add_(this.add.zone(170, 112, 66, 18).setOrigin(0, 0).setInteractive());
    this.add_(caja(this, 170, 112, 66, 18, 'oscuro'));
    this.add_(txt(this, 203, 117, 'Comprobar', COL.crema).setOrigin(0.5, 0));
    boton.on('pointerdown', () => this.fase === 'jugar' && comprobar());
    this.controles = () => {
      if (pulsa('izquierda')) { sel = (sel + especies.length - 1) % especies.length; sfx.cursor(); pintar(); }
      if (pulsa('derecha')) { sel = (sel + 1) % especies.length; sfx.cursor(); pintar(); }
      if (pulsa('arriba')) cambiar(1);
      if (pulsa('abajo')) cambiar(-1);
      if (pulsa('a')) comprobar();
    };
    pintar();
    const ayuda = '←→ especie · ↑↓ coeficiente · A comprobar';
    this.ultimaAyuda = ayuda;
    if (!demo) return this.jugar(ayuda);
    // VER: el personaje sube el primer coeficiente que no es 1.
    const k = r.solucion.findIndex((c) => c > 1);
    this.time.delayedCall(900, () => {
      sel = Math.max(0, k);
      pintar();
      const pasos = k >= 0 ? r.solucion[k] - 1 : 0;
      for (let p = 0; p < pasos; p++) this.time.delayedCall(350 * (p + 1), () => cambiar(1));
      this.time.delayedCall(350 * (pasos + 1) + 200, () => this.demoHecha());
    });
  }

  // ---------------- Valorar ----------------

  private valorar(m: MecValorar, demo: boolean): void {
    const r = m.rondas[this.iRonda];
    this.cabeceraRonda();
    const BX = 34, BY = 18, BH = 64, BW = 8;
    const escala = BH / m.bureta;
    const color = (hex: string) => parseInt(hex.replace('#', ''), 16);
    let v = 0;
    let llave = 0; // 0 cerrada · 1 gota a gota · 2 rápida
    let acumGota = 0;
    let destello = 0;
    let parado = false;
    const g = this.add_(this.add.graphics());
    // Textos del panel
    this.add_(txt(this, 70, 17, envolver(r.muestra, 27)[0], COL.crema));
    const l2 = envolver(r.muestra, 27)[1];
    if (l2) this.add_(txt(this, 70, 27, l2, COL.crema));
    this.add_(txt(this, 70, 41, `Bureta: ${m.valorante}`.slice(0, 28), COL.gris));
    this.add_(txt(this, 70, 51, `Indicador: ${m.indicador.nombre}`.slice(0, 28), COL.gris));
    const tLlave = this.add_(txt(this, 70, 67, '', COL.oro));
    const tVol = this.add_(txt(this, 70, 79, '', COL.crema));
    const NOMBRES = ['cerrada', 'gota a gota', 'rápida'];
    const pintar = () => {
      g.clear();
      // Soporte
      g.fillStyle(0x6a6f80).fillRect(BX - 14, BY - 4, 2, 100);
      g.fillStyle(0x6a6f80).fillRect(BX - 14, BY + 20, 14, 2);
      // Bureta: tubo, líquido (de la marca de lectura hacia abajo) y escala
      g.fillStyle(COL.oscuro).fillRect(BX - 1, BY - 1, BW + 2, BH + 2);
      g.fillStyle(0xdfeef8).fillRect(BX, BY, BW, BH);
      const yLiq = BY + Math.min(BH, v * escala);
      g.fillStyle(0xbcd8ff).fillRect(BX, yLiq, BW, BY + BH - yLiq);
      for (let k = 0; k <= m.bureta; k += 5) g.fillStyle(COL.oscuro).fillRect(BX, BY + k * escala, 3, 1);
      // Llave y punta
      g.fillStyle(COL.oscuro).fillRect(BX + 2, BY + BH + 1, 4, 6);
      g.fillStyle(llave ? COL.verdeClaro : COL.rojo).fillRect(BX - 3, BY + BH + 2, 14, 3);
      // Matraz Erlenmeyer: el color del indicador según el volumen añadido
      const estado = colorValoracion(v, r.veq, m.gota);
      const ini = color(m.indicador.antes), fin = color(m.indicador.despues);
      const c = estado === 'viraje' ? fin : estado === 'pasado' ? mezcla(fin, COL.oscuro, 0.35) : mezcla(ini, fin, destello);
      const fx = BX + 4, fy = BY + BH + 10;
      g.fillStyle(COL.oscuro).fillTriangle(fx - 16, fy + 20, fx + 16, fy + 20, fx, fy - 2);
      g.fillStyle(0xdfeef8).fillTriangle(fx - 14, fy + 19, fx + 14, fy + 19, fx, fy);
      g.fillStyle(c).fillTriangle(fx - 13, fy + 18, fx + 13, fy + 18, fx, fy + 6);
      g.fillStyle(COL.oscuro).fillRect(fx - 3, fy - 4, 6, 3);
      tLlave.setText(`Llave: ${NOMBRES[llave]}`);
      tVol.setText(`Gastado: ${formatear(v, 2)} mL`);
    };
    const gota = () => {
      v = Math.round((v + m.gota) * 1000) / 1000;
      const d = this.add.circle(BX + 4, BY + BH + 8, 1.5, 0xbcd8ff).setDepth(3);
      this.capa.push(d);
      this.tweens.add({ targets: d, y: BY + BH + 18, duration: 160, onComplete: () => d.destroy() });
      if (colorValoracion(v, r.veq, m.gota) === 'cerca') destello = 1;
      sfx.cursor();
    };
    const pasado = () => {
      parado = true;
      llave = 0;
      pintar();
      this.fallo(m.porquePasado, 'alarma', () => this.empezarRondaMismo());
    };
    this.tick = (dt) => {
      if (parado || (this.fase !== 'jugar' && this.fase !== 'demo')) return;
      if (llave === 2) {
        const antes = v;
        v = Math.min(m.bureta, v + m.rapido * dt);
        if (colorValoracion(v, r.veq, m.gota) === 'cerca' && Math.floor(antes * 10) !== Math.floor(v * 10)) destello = 1;
      } else if (llave === 1) {
        acumGota += dt;
        if (acumGota >= 0.3) {
          acumGota = 0;
          gota();
        }
      }
      if (destello > 0) destello = Math.max(0, destello - dt * 1.6);
      pintar();
      if (colorValoracion(v, r.veq, m.gota) === 'pasado' && this.fase === 'jugar') pasado();
    };
    const parar = () => {
      llave = 0;
      pintar();
      const estado = colorValoracion(v, r.veq, m.gota);
      if (estado === 'pasado') return pasado();
      if (estado !== 'viraje') return this.fallo(m.porqueAntes, 'rebote', pintar);
      parado = true;
      sfx.acierto();
      this.time.delayedCall(400, () => menisco());
    };
    // Lectura del menisco con zoom
    const menisco = () => {
 const vLeido = Math.round(v * 100) / 100;
      this.limpiar();
      this.cabeceraRonda();
      const z = this.add_(this.add.container(0, 0).setDepth(20));
      const zg = this.add.graphics();
      z.add(zg);
      const X = 8, Y = 16, W = 70, H = 96;
      const px = H / 0.6; // 0,6 mL a lo alto
      const yDe = (vol: number) => Y + H / 2 + (vol - vLeido) * px;
      zg.fillStyle(COL.oscuro).fillRect(X - 1, Y - 1, W + 2, H + 2);
      zg.fillStyle(0xdfeef8).fillRect(X, Y, W, H);
      // líquido por debajo del menisco (curva cóncava: bordes más arriba)
      for (let i = 0; i < W; i++) {
        const t = (i - W / 2) / (W / 2);
        const yTop = yDe(vLeido - 0.08 * t * t);
        zg.fillStyle(0xbcd8ff).fillRect(X + i, yTop, 1, Y + H - yTop);
        zg.fillStyle(0x4f7fd6).fillRect(X + i, yTop, 1, 1);
      }
      // escala: rayas cada 0,05 mL; números cada 0,1
      const v0 = Math.ceil((vLeido - 0.3) * 20) / 20;
      for (let k = 0; k < 13; k++) {
        const vol = Math.round((v0 + k * 0.05) * 100) / 100;
        const y = yDe(vol);
        if (y < Y || y > Y + H) continue;
        const larga = Math.round(vol * 100) % 10 === 0;
        zg.fillStyle(COL.oscuro).fillRect(X + W - (larga ? 22 : 12), Math.round(y), larga ? 22 : 12, 1);
        if (larga) z.add(txt(this, X + W + 3, Math.round(y) - 4, formatear(vol, 1), COL.crema));
      }
      const ops = lecturasMenisco(vLeido).map((o) => ({ texto: o.texto, ok: o.ok, porque: m.porqueMenisco }));
      this.lista(ops, 112, 40, 120, (o) => {
        if (!o.ok) return this.fallo(o.porque!, 'rebote');
        sfx.acierto();
        this.quitarLista();
        z.destroy();
        calculo(vLeido);
      });
      this.add_(txt(this, 112, 18, 'Lee el volumen', COL.oro));
      this.add_(txt(this, 112, 28, '(ojo a su altura)', COL.gris));
      this.jugar('↑↓ elige la lectura · A aceptar');
    };
    const calculo = (vLeido: number) => {
      this.limpiar();
      this.cabeceraRonda();
      envolver(m.calculo.pregunta, 38).slice(0, 2).forEach((l, k) => this.add_(txt(this, 6, 18 + k * 10, l, COL.crema)));
      const dat = Object.entries(r.datos).map(([k, x]) => `${k}=${pantallaCalculadora(x)}`).join(' · ');
      this.add_(txt(this, 6, 40, `${dat} · V=${formatear(vLeido, 2)} mL`.slice(0, 38), COL.gris));
      this.lista(opcionesValoracion(m, r.datos, vLeido).map((o) => ({ ...o, porque: o.porque })), 4, 56, ANCHO - 8, (o) => {
        if (!o.ok) return this.fallo(o.porque ?? '', 'humo');
        this.quitarLista();
        this.rondaHecha(`¡Eso es! ${o.texto}.`);
      });
      this.jugar('↑↓ elige el resultado · A aceptar');
    };
    this.controles = () => {
      if (pulsa('arriba') && llave < 2) { llave++; sfx.cursor(); pintar(); }
      if (pulsa('abajo') && llave > 0) { llave--; sfx.cursor(); pintar(); }
      if (pulsa('a')) parar();
    };
    // Botones táctiles: abrir, cerrar y parar
    const boton = (x: number, texto: string, f: () => void) => {
      this.add_(caja(this, x, 112, 57, 18, 'oscuro'));
      this.add_(txt(this, x + 28, 117, texto, COL.crema).setOrigin(0.5, 0));
      this.add_(this.add.zone(x, 112, 57, 18).setOrigin(0, 0).setInteractive()).on('pointerdown', () => this.fase === 'jugar' && !parado && f());
    };
    boton(62, '↑ abrir', () => { if (llave < 2) llave++; pintar(); });
    boton(121, '↓ cerrar', () => { if (llave > 0) llave--; pintar(); });
    boton(180, '¡Viraje!', parar);
    pintar();
    const ayuda = '↑ abrir · ↓ cerrar · A: ¡viraje!';
    this.ultimaAyuda = ayuda;
    if (!demo) return this.jugar(ayuda);
    // VER: el personaje abre la llave rápida un momento y la cierra.
    this.time.delayedCall(900, () => { llave = 2; pintar(); });
    this.time.delayedCall(900 + Math.min(2500, (r.veq * 0.4 / m.rapido) * 1000), () => {
      llave = 0;
      pintar();
      this.demoHecha();
    });
  }

  /** Repite la ronda actual desde el principio (p. ej. al pasarse en la valoración). */
  private empezarRondaMismo(): void {
    this.empezarRonda();
    this.limpia = false;
  }

  // ---------------- Trazar diagrama ----------------

  private trazar(m: MecTrazar, demo: boolean): void {
    const t = m.rondas[this.iRonda];
    this.cabeceraRonda();
    const revelados = this.revelados;
    const dib = this.add_(this.add.graphics());
    const etiquetas = this.add_(this.add.container(0, 0));
    const elementos = t.tipo === 'senalar' ? (t.que === 'nodo' ? m.diagrama.nodos.map((n) => n.id) : m.diagrama.corrientes.map((c) => c.id)) : [];
    let sel = 0;
    const pintar = () => {
      dib.clear();
      etiquetas.removeAll(true);
      dibujarDiagrama(this, dib, etiquetas, m.diagrama, {
        revelados,
        resalta: t.tipo === 'elegir' ? t.resalta : undefined,
        seleccion: t.tipo === 'senalar' && this.fase !== 'animando' ? elementos[sel] : undefined,
      });
    };
    // Pregunta (2 líneas) en la parte baja del plano
    const lineas = envolver(t.pregunta, 38).slice(0, 2);
    this.add_(this.add.rectangle(0, 95, ANCHO, 22, COL.oscuro, 0.8).setOrigin(0, 0));
    lineas.forEach((l, k) => this.add_(txt(this, 4, 96 + k * 10, l, COL.oro)));
    const acertar = () => {
      if (t.tipo === 'senalar') revelados.add(t.correcta);
      if (t.tipo === 'elegir' && t.resalta) revelados.add(t.resalta);
      pintar();
      this.rondaHecha('¡Correcto!');
    };
    if (t.tipo === 'senalar') {
      const elegir = (i: number) => {
        if (elementos[i] === t.correcta) return acertar();
        this.fallo(t.porque, 'rebote', pintar);
      };
      this.controles = () => {
        if (pulsa('izquierda') || pulsa('arriba')) { sel = (sel + elementos.length - 1) % elementos.length; sfx.cursor(); pintar(); }
        if (pulsa('derecha') || pulsa('abajo')) { sel = (sel + 1) % elementos.length; sfx.cursor(); pintar(); }
        if (pulsa('a')) elegir(sel);
      };
      // Toques: el elemento más cercano al dedo
      const z = this.add_(this.add.zone(0, 14, ANCHO, 80).setOrigin(0, 0).setInteractive());
      z.on('pointerdown', (p: Phaser.Input.Pointer) => {
        if (this.fase !== 'jugar') return;
        let mejor = 0, dist = Infinity;
        elementos.forEach((id, i) => {
          const c = centroElemento(m.diagrama, id);
          const dd = Math.hypot(c.x - p.x, c.y - p.y);
          if (dd < dist) { dist = dd; mejor = i; }
        });
        sel = mejor;
        pintar();
        elegir(sel);
      });
      pintar();
      const ayuda = '←→ mover · A señalar';
      this.ultimaAyuda = ayuda;
      if (!demo) return this.jugar(ayuda);
      this.time.delayedCall(900, () => {
        sel = elementos.indexOf(t.correcta);
        pintar();
        this.time.delayedCall(700, () => {
          revelados.add(t.correcta);
          sfx.acierto();
          pintar();
          // La ronda que resuelve el personaje no cuenta: el jugador empieza por la siguiente.
          this.time.delayedCall(500, () => {
            this.demoLista = true;
            this.pista('A: ¡ahora tú!');
            this.trasDemo = () => this.siguienteRonda();
          });
        });
      });
      return;
    }
    pintar();
    const nodoResaltado = m.diagrama.nodos.find((n) => n.id === t.resalta);
    const xLista = nodoResaltado && nodoResaltado.x > ANCHO / 2 ? 4 : 112;
    this.lista(t.opciones.map((o, i) => ({ texto: o, ok: i === t.correcta, porque: t.porque })), xLista, 18, 124, (o) => {
      if (!o.ok) return this.fallo(o.porque!, 'rebote');
      this.quitarLista();
      acertar();
    }, 4, true);
    this.jugar('↑↓ elegir · A aceptar');
    if (!demo) return;
    // VER: el personaje elige la buena; el jugador empieza por la ronda siguiente.
    this.fase = 'demo';
    this.time.delayedCall(900, () => {
      this.selOp = t.correcta;
      this.refrescarCursorOp();
      this.time.delayedCall(700, () => {
        sfx.acierto();
        this.quitarLista();
        if (t.resalta) revelados.add(t.resalta);
        pintar();
        this.demoLista = true;
        this.pista('A: ¡ahora tú!');
        this.trasDemo = () => this.siguienteRonda();
      });
    });
  }

  private revelados = new Set<string>();
  private trasDemo?: () => void;

  // ---------------- Piezas de interfaz ----------------

  private add_<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.capa.push(o);
    return o;
  }

  private cabeceraRonda(): void {
    const n = this.m.rondas.length;
    // A la izquierda de los puntos (3 de racha, o uno por ronda en el laboratorio).
    const puntos = this.d.laboratorio ? n : this.racha.objetivo;
    this.add_(txt(this, ANCHO - 8 - puntos * 9, 2, `${this.iRonda + 1}/${n}`, COL.gris).setDepth(6).setOrigin(1, 0));
  }

  /** Lista de opciones (↑↓ + A o tocando). */
  private lista(ops: Opcion[], x: number, y: number, w: number, alElegir: (o: Opcion) => void, maxLineas = 4, compacta = false): void {
    this.quitarLista();
    this.opciones = ops.slice(0, maxLineas === 3 ? 4 : 4);
    this.selOp = 0;
    this.opX = x;
    this.opY = y;
    this.opW = w;
    this.alElegirOp = alElegir;
    const paso = compacta ? 12 : 11;
    const chars = Math.floor((w - 12) / 6);
    this.opciones.forEach((o, i) => {
      const yy = y + i * paso;
      this.listaObjs.push(this.add.rectangle(x, yy, w, paso - 1, COL.azul, 0.85).setOrigin(0, 0));
      this.listaObjs.push(txt(this, x + 9, yy + 1, o.texto.length > chars ? o.texto.slice(0, chars - 1) + '…' : o.texto, COL.crema));
      const z = this.add.zone(x, yy, w, paso - 1).setOrigin(0, 0).setInteractive();
      z.on('pointerdown', () => {
        if (this.fase !== 'jugar' || !this.opciones.length) return;
        this.selOp = i;
        this.refrescarCursorOp();
        alElegir(this.opciones[i]);
      });
      this.listaObjs.push(z);
    });
    this.cursorOp = this.add.graphics().setDepth(4);
    this.listaObjs.push(this.cursorOp);
    this.listaPaso = paso;
    this.refrescarCursorOp();
    this.controles = () => {
      if (!this.opciones.length) return;
      if (pulsa('arriba')) { this.selOp = (this.selOp + this.opciones.length - 1) % this.opciones.length; sfx.cursor(); this.refrescarCursorOp(); }
      if (pulsa('abajo')) { this.selOp = (this.selOp + 1) % this.opciones.length; sfx.cursor(); this.refrescarCursorOp(); }
      if (pulsa('a')) this.alElegirOp?.(this.opciones[this.selOp]);
    };
  }

  private listaObjs: Phaser.GameObjects.GameObject[] = [];
  private listaPaso = 11;

  private refrescarCursorOp(): void {
    if (!this.cursorOp) return;
    this.cursorOp.clear();
    this.cursorOp.lineStyle(1, COL.oro).strokeRect(this.opX - 1, this.opY + this.selOp * this.listaPaso - 1, this.opW + 2, this.listaPaso + 1);
    this.cursorOp.fillStyle(COL.oro).fillTriangle(this.opX + 2, this.opY + this.selOp * this.listaPaso + 2, this.opX + 2, this.opY + this.selOp * this.listaPaso + 8, this.opX + 6, this.opY + this.selOp * this.listaPaso + 5);
  }

  private quitarLista(): void {
    this.listaObjs.forEach((o) => o.destroy());
    this.listaObjs = [];
    this.opciones = [];
    this.cursorOp = undefined;
    this.controles = undefined;
  }

  private dibujarPuntos(): void {
    const g = this.puntos;
    g.clear();
    // Normal: racha de rondas limpias. Laboratorio: rondas hechas.
    const n = this.d.laboratorio ? this.m.rondas.length : this.racha.objetivo;
    const llenos = this.d.laboratorio ? this.labHechas : this.racha.actual;
    for (let i = 0; i < n; i++) {
      const x = ANCHO - 8 - (n - 1 - i) * 9;
      g.fillStyle(COL.oscuro).fillCircle(x, 6, 4);
      g.fillStyle(i < llenos ? COL.oro : COL.grisOscuro).fillCircle(x, 6, 3);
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
    envolver(rellenar(texto, s.jugador.nombre, s.jugador.femenino), MECANICA_LIMITES.mensajeAncho)
      .slice(0, MECANICA_LIMITES.mensajeLineas)
      .forEach((l, k) => add(txt(this, 44, MSG_Y + 7 + k * 10, l, COL.oscuro).setDepth(31)));
    if (pista) add(txt(this, ANCHO - 10, MSG_Y + 27, pista, COL.gris).setOrigin(1, 0).setDepth(31));
  }

  private pista(texto: string): void {
    if (this.fase === 'demo' && !this.demoLista && !texto) return;
    this.limpiarMensaje();
    if (!texto) return;
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.mensaje.push(o), o);
    add(this.add.rectangle(0, ALTO - 17, ANCHO, 17, COL.oscuro, 0.8).setOrigin(0, 0).setDepth(30));
    add(txt(this, ANCHO / 2, ALTO - 13, texto, COL.crema).setOrigin(0.5, 0).setDepth(31));
  }

  private limpiarMensaje(): void {
    this.mensaje.forEach((o) => o.destroy());
    this.mensaje = [];
  }

  private limpiar(): void {
    this.limpiarMensaje();
    this.quitarLista();
    this.quitarCalculadora();
    this.capa.forEach((o) => o.destroy());
    this.capa = [];
    this.controles = undefined;
    this.tick = undefined;
    this.trasDemo = undefined;
  }

  // ---------------- Controles ----------------

  update(_t: number, delta: number): void {
    this.tick?.(delta / 1000);
    if (pulsa('b') && this.fase !== 'animando' && this.fase !== 'ficha') {
      sfx.cancelar();
      return void this.scene.start(this.d.volver);
    }
    if (this.fase === 'demo') {
      if (this.demoLista && pulsa('a')) {
        sfx.aceptar();
        if (this.trasDemo) {
          const f = this.trasDemo;
          this.trasDemo = undefined;
          return f();
        }
        this.fase = 'jugar';
        this.pista(this.ayudaActual());
      }
      return;
    }
    if (this.fase === 'tubi') {
      if (pulsa('a')) {
        sfx.aceptar();
        const f = this.alVolver;
        this.alVolver = undefined;
        this.fase = 'jugar';
        this.pista(this.ayudaActual());
        f?.();
      }
      return;
    }
    if (this.fase === 'ronda') {
      if (pulsa('a')) {
        sfx.aceptar();
        if (this.labFin) return void this.scene.start(this.d.volver);
        this.siguienteRonda();
      }
      return;
    }
    if (this.fase === 'ficha') {
      if (pulsa('a')) {
        sfx.aceptar();
        this.capaFicha.forEach((o) => o.destroy());
        this.capaFicha = [];
        this.siguienteConcepto();
      }
      return;
    }
    if (this.fase === 'jugar') this.controles?.();
    void mantenido;
  }

  private ayudaActual(): string {
    return this.ultimaAyuda;
  }
}

// ---------------- Dibujo de diagramas de proceso (genérico) ----------------

interface OpcDibujo { revelados: Set<string>; resalta?: string; seleccion?: string }

/** Punto de un extremo de corriente: id de un equipo o coordenadas "x,y" (corriente suelta). */
function punto(d: DiagramaProceso, ref: string): { x: number; y: number } | null {
  const n = d.nodos.find((x) => x.id === ref);
  if (n) return { x: n.x, y: n.y };
  const m = /^(\d+),(\d+)$/.exec(ref);
  return m ? { x: Number(m[1]), y: Number(m[2]) } : null;
}

function centroElemento(d: DiagramaProceso, id: string): { x: number; y: number } {
  const n = d.nodos.find((x) => x.id === id);
  if (n) return { x: n.x, y: n.y };
  const c = d.corrientes.find((x) => x.id === id);
  if (c) {
    const a = punto(d, c.de), b = punto(d, c.a);
    if (a && b) return { x: (a.x + b.x) / 2, y: a.y };
  }
  return { x: -999, y: -999 };
}

function lineaDiscontinua(g: Phaser.GameObjects.Graphics, x1: number, y1: number, x2: number, y2: number, on: number, off: number): void {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const dx = (x2 - x1) / len, dy = (y2 - y1) / len;
  for (let s = 0; s < len; s += on + off) {
    const e = Math.min(len, s + on);
    g.lineBetween(x1 + dx * s, y1 + dy * s, x1 + dx * e, y1 + dy * e);
  }
}

/** Radio aproximado del símbolo (para que las corrientes empiecen en su borde). */
const RADIO: Record<SimboloEquipo, number> = {
  reactor: 10, reactor_tubular: 14, intercambiador: 8, bomba: 7, compresor: 10, columna: 7, deposito: 10,
  valvula: 6, valvula_control: 6, valvula_seguridad: 6, instrumento: 11, bloque: 18, entrada: 2, salida: 2,
};

export function dibujarDiagrama(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, etiquetas: Phaser.GameObjects.Container, d: DiagramaProceso, o: OpcDibujo): void {
  // Corrientes: en L (horizontal y luego vertical) con flecha al final.
  for (const c of d.corrientes) {
    const a = punto(d, c.de), b = punto(d, c.a);
    if (!a || !b) continue;
    const ra = RADIO[d.nodos.find((n) => n.id === c.de)?.simbolo ?? 'entrada'];
    const rb = RADIO[d.nodos.find((n) => n.id === c.a)?.simbolo ?? 'salida'];
    const sel = o.seleccion === c.id;
    const color = sel ? COL.oro : c.tipo && c.tipo !== 'proceso' ? COL.azulClaro : COL.crema;
    g.lineStyle(sel ? 2 : 1, color);
    const tramos: [number, number, number, number][] = [];
    if (a.y === b.y) tramos.push([a.x + Math.sign(b.x - a.x) * ra, a.y, b.x - Math.sign(b.x - a.x) * rb, b.y]);
    else if (a.x === b.x) tramos.push([a.x, a.y + Math.sign(b.y - a.y) * ra, b.x, b.y - Math.sign(b.y - a.y) * rb]);
    else {
      tramos.push([a.x + Math.sign(b.x - a.x) * ra, a.y, b.x, a.y]);
      tramos.push([b.x, a.y, b.x, b.y - Math.sign(b.y - a.y) * rb]);
    }
    for (const [x1, y1, x2, y2] of tramos) {
      if (c.tipo === 'neumatica') lineaDiscontinua(g, x1, y1, x2, y2, 4, 3);
      else if (c.tipo === 'bus') lineaDiscontinua(g, x1, y1, x2, y2, 1, 2);
      else g.lineBetween(x1, y1, x2, y2);
    }
    const [x1, y1, x2, y2] = tramos[tramos.length - 1];
    const dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1);
    if (!c.tipo || c.tipo === 'proceso') {
      g.fillStyle(color);
      if (dx) g.fillTriangle(x2, y2, x2 - dx * 4, y2 - 3, x2 - dx * 4, y2 + 3);
      else g.fillTriangle(x2, y2, x2 - 3, y2 - dy * 4, x2 + 3, y2 - dy * 4);
    }
    if (c.codigo) {
      const m = centroElemento(d, c.id);
      etiquetas.add(txt(scene, m.x, m.y - 9, c.codigo, sel ? COL.oro : COL.gris).setOrigin(0.5, 0));
    }
  }
  // Equipos
  for (const n of d.nodos) {
    const sel = o.seleccion === n.id;
    const res = o.resalta === n.id;
    simbolo(g, n.simbolo, n.x, n.y, sel ? COL.oro : res ? COL.naranja : COL.crema, n.ubicacion);
    if (sel || res) {
      const r = RADIO[n.simbolo] + 3;
      g.lineStyle(1, sel ? COL.oro : COL.naranja).strokeRect(n.x - r, n.y - r, r * 2, r * 2);
    }
    const ver = !n.oculto || o.revelados.has(n.id);
    if (n.simbolo === 'instrumento') {
      const [letras, num] = n.codigo.split('-');
      etiquetas.add(txt(scene, n.x, n.y - 9, ver ? letras : '?', COL.crema).setOrigin(0.5, 0));
      etiquetas.add(txt(scene, n.x, n.y + 1, ver ? (num ?? '') : '', COL.crema).setOrigin(0.5, 0));
    } else if (n.simbolo === 'bloque') {
      etiquetas.add(txt(scene, n.x, n.y - 4, ver ? n.codigo : '???', COL.oscuro).setOrigin(0.5, 0));
    } else if (n.simbolo !== 'entrada' && n.simbolo !== 'salida') {
      const r = RADIO[n.simbolo];
      const lado = n.etiqueta ?? 'abajo';
      const [ex, ey, ox] = lado === 'arriba' ? [n.x, n.y - r - 14, 0.5] : lado === 'derecha' ? [n.x + r + 3, n.y + 2, 0] : lado === 'izquierda' ? [n.x - r - 3, n.y + 2, 1] : [n.x, n.y + r + 2, 0.5];
      etiquetas.add(txt(scene, ex, ey, ver ? n.codigo : '???', ver ? COL.crema : COL.gris).setOrigin(ox, 0));
    } else if (n.codigo) {
      etiquetas.add(txt(scene, n.x + (n.simbolo === 'entrada' ? -2 : 2), n.y - 4, n.codigo, COL.gris).setOrigin(n.simbolo === 'entrada' ? 1 : 0, 0));
    }
  }
}

/** Símbolos de equipos (originales, dibujados con líneas). */
function simbolo(g: Phaser.GameObjects.Graphics, s: SimboloEquipo, x: number, y: number, c: number, ubicacion?: string): void {
  g.lineStyle(1, c);
  g.fillStyle(COL.fondo);
  switch (s) {
    case 'reactor': // cilindro vertical con agitador
      g.fillRect(x - 7, y - 10, 14, 20).strokeRect(x - 7, y - 10, 14, 20);
      g.lineBetween(x, y - 14, x, y + 4);
      g.lineBetween(x - 4, y + 4, x + 4, y + 4);
      g.lineBetween(x - 4, y + 1, x + 4, y + 7);
      break;
    case 'reactor_tubular': // cilindro horizontal alargado
      g.fillRect(x - 14, y - 4, 28, 8).strokeRect(x - 14, y - 4, 28, 8);
      break;
    case 'intercambiador': // círculo con dos líneas que lo atraviesan
      g.fillCircle(x, y, 8).strokeCircle(x, y, 8);
      g.lineBetween(x - 8, y - 3, x + 8, y - 3);
      g.lineBetween(x - 4, y + 7, x + 4, y - 7);
      break;
    case 'bomba': // círculo con triángulo (sentido del flujo)
      g.fillCircle(x, y, 7).strokeCircle(x, y, 7);
      g.strokeTriangle(x - 3, y - 4, x - 3, y + 4, x + 5, y);
      break;
    case 'compresor': // parecido a la bomba, más grande
      g.fillCircle(x, y, 10).strokeCircle(x, y, 10);
      g.lineBetween(x - 7, y - 7, x + 7, y - 3);
      g.lineBetween(x - 7, y + 7, x + 7, y + 3);
      break;
    case 'columna': // cilindro alto con platos
      g.fillRect(x - 6, y - 16, 12, 32).strokeRect(x - 6, y - 16, 12, 32);
      for (let k = -11; k <= 11; k += 5) g.lineBetween(x - 6, y + k, x + 6, y + k);
      break;
    case 'deposito':
      g.fillRect(x - 10, y - 7, 20, 16).strokeRect(x - 10, y - 7, 20, 16);
      g.lineBetween(x - 8, y - 9, x + 8, y - 9);
      break;
    case 'valvula': // dos triángulos enfrentados por el vértice
    case 'valvula_control':
    case 'valvula_seguridad':
      g.strokeTriangle(x - 6, y - 4, x - 6, y + 4, x, y);
      g.strokeTriangle(x + 6, y - 4, x + 6, y + 4, x, y);
      if (s === 'valvula_control') {
        g.lineBetween(x, y, x, y - 7);
        g.strokeRect(x - 4, y - 11, 8, 4);
      }
      if (s === 'valvula_seguridad') {
        g.lineBetween(x, y, x, y - 10);
        g.lineBetween(x - 3, y - 7, x, y - 10);
        g.lineBetween(x + 3, y - 7, x, y - 10);
      }
      break;
    case 'instrumento': // círculo; la línea interior indica dónde está montado
      g.fillCircle(x, y, 11).strokeCircle(x, y, 11);
      if (ubicacion === 'campo') g.lineBetween(x - 11, y, x + 11, y);
      else if (ubicacion === 'dcs') lineaDiscontinua(g, x - 11, y, x + 11, y, 2, 2);
      break;
    case 'bloque':
      g.fillStyle(c).fillRect(x - 18, y - 6, 36, 13);
      break;
    default:
      break;
  }
}

/** Mezcla dos colores (t = 0 → a, t = 1 → b). */
function mezcla(a: number, b: number, t: number): number {
  const k = Math.max(0, Math.min(1, t));
  const ch = (sh: number) => Math.round(((a >> sh) & 255) * (1 - k) + ((b >> sh) & 255) * k);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
