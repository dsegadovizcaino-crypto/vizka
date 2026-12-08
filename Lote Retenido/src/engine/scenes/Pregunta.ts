// Escena de pregunta tipo test (4 opciones barajadas). La usan las misiones, el Turno de noche
// y el entrenamiento. Al fallar: zumbido, se pierde un matraz y sale la explicación con su apartado.
import Phaser from 'phaser';
import { musica } from '../systems/musica.ts';
import { barajar, contenido, cumpleFiltro, pregunta as buscarPregunta, repartoPorPeso, seleccionar, tituloApartado } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { completarMision, cumple, gastarMonedas, partida, preguntaEnsenada, registrarRespuesta, terminarTurnoNoche } from '../partida.ts';
import { preguntasDeConceptos } from '../practicar.ts';
import { envolver } from '../texto.ts';
import { limpiarPulsaciones, pulsa, simularPulsacion } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { rachaVigente } from '../systems/stats.ts';
import { hoy } from '../systems/fechas.ts';
import { ALTO, ANCHO, caja, COL, Menu, txt } from '../ui/ui.ts';
import { Calculadora } from '../ui/calculadora.ts';
import { elegirConCalculo, fugaTermica, nivelTemperatura, temperaturaTras } from '../jefe.ts';
import type { OroNuevo } from '../minijuegos.ts';
import type { ParametrosJefe, Pregunta as P } from '../tipos.ts';

export type ModoPregunta = 'historia' | 'noche' | 'entrenamiento';

export interface DatosPregunta {
  mision?: string;
  ids?: string[];
  modo: ModoPregunta;
  titulo?: string;
  volver: string;
}

const LETRAS = ['a)', 'b)', 'c)', 'd)'];

export class Pregunta extends Phaser.Scene {
  private d!: DatosPregunta;
  private cola: string[] = [];
  private i = 0;
  private totalOriginal = 0;
  private yaVistas = new Set<string>();
  private aciertos = 0;
  private vidas: number | null = null;
  private aprobado: number | null = null;
  private titulo = '';
  private fase: 'pregunta' | 'explicacion' | 'fin' = 'pregunta';
  private capa: Phaser.GameObjects.GameObject[] = [];
  private filas: { fondo: Phaser.GameObjects.Rectangle; textos: Phaser.GameObjects.BitmapText[]; letra: Phaser.GameObjects.BitmapText }[] = [];
  private cursor?: Phaser.GameObjects.BitmapText;
  private sel = 0;
  private orden: number[] = [];
  private quitadas = new Set<number>();
  private t0 = 0;
  private menu?: Menu;
  private aviso?: Phaser.GameObjects.BitmapText;
  private hudVidas?: Phaser.GameObjects.BitmapText;
  private hudMonedas?: Phaser.GameObjects.BitmapText;
  /** Modo examen (Auditoría final): cronómetro, sin pistas ni explicaciones hasta el final. */
  private examen = false;
  private limite = 0;
  private hudReloj?: Phaser.GameObjects.BitmapText;
  private fallos: string[] = [];
  /** Combate contra el jefe: barra de temperatura en vez de matraces. */
  private jefe: ParametrosJefe | null = null;
  private temp = 0;
  private hudTemp?: Phaser.GameObjects.Graphics;
  private calc?: Calculadora;
  private porUnidad = new Map<number, { ok: number; total: number }>();

  constructor() {
    super(ESC.pregunta);
  }

  init(d: DatosPregunta): void {
    this.d = d;
    const c = contenido();
    let lista: P[];
    this.jefe = null;
    this.calc = undefined;
    if (d.mision) {
      const m = c.niveles.misiones.find((x) => x.id === d.mision)!;
      this.examen = !!m.examen;
    }
    if (d.mision && this.examen) {
      const m = c.niveles.misiones.find((x) => x.id === d.mision)!;
      // Auditoría final: como el examen real, de todas las unidades según su peso.
      const unidades = c.config.unidades.filter((u) => cumpleFiltro({ unidades: m.preguntas.unidades }, { unidad: u.num } as P));
      const reparto = repartoPorPeso(unidades, m.preguntas.max ?? c.config.examen.numPreguntas);
      lista = barajar(unidades.flatMap((u) => barajar(c.preguntas.filter((p) => p.unidad === u.num)).slice(0, reparto.get(u.num) ?? 0)));
      this.aprobado = m.aprobado ?? null;
      this.vidas = null;
      this.titulo = m.nombre;
    } else if (d.mision) {
      const m = c.niveles.misiones.find((x) => x.id === d.mision)!;
      // Primero las que aún no has visto; después el resto. Siempre en orden aleatorio.
      // Solo lo que el juego ya ha enseñado: en misiones con práctica, las preguntas de sus conceptos.
      const deConceptos = m.practica?.length ? new Set(preguntasDeConceptos(c, m.practica)) : null;
      const candidatas = seleccionar({ ...m.preguntas, max: undefined }, c.preguntas).filter(
        (p) => (!deConceptos || deConceptos.has(p.id)) && preguntaEnsenada(p.id),
      );
      const srs = partida().srs;
      const nuevas = barajar(candidatas.filter((p) => !srs[p.id]));
      const vistas = barajar(candidatas.filter((p) => srs[p.id]));
      const max = m.preguntas.max ?? candidatas.length;
      const elegidas = [...nuevas, ...vistas];
      lista = barajar(m.jefe?.calculos ? elegirConCalculo(barajar(elegidas), max, m.jefe.calculos) : elegidas.slice(0, max));
      this.aprobado = m.aprobado ?? null;
      this.jefe = m.jefe ?? null;
      this.temp = m.jefe?.inicio ?? 0;
      this.vidas = this.aprobado !== null || this.jefe ? null : (m.vidas ?? c.config.misiones.vidas);
      this.titulo = m.nombre;
    } else {
      this.examen = false;
      lista = (d.ids ?? []).map((id) => buscarPregunta(id)).filter((p): p is P => !!p);
      this.vidas = null;
      this.aprobado = null;
      this.titulo = d.titulo ?? '';
    }
    this.cola = lista.map((p) => p.id);
    this.totalOriginal = this.cola.length;
    this.i = 0;
    this.aciertos = 0;
    this.yaVistas = new Set();
    this.fase = 'pregunta';
    this.menu = undefined;
    this.fallos = [];
    this.porUnidad = new Map();
  }

  create(): void {
    limpiarPulsaciones();
    this.cameras.main.fadeIn(200, 20, 20, 28);
    if (!this.cola.length) return this.fin();
    musica(this.examen ? 'solemne' : this.noche() ? 'noche' : this.jefe ? 'jefe' : 'combate');
    if (this.examen) this.limite = this.time.now + contenido().config.examen.duracionMin * 60_000;
    this.mostrar();
  }

  private noche(): boolean {
    return this.d.modo === 'noche';
  }

  private limpiar(): void {
    this.capa.forEach((o) => o.destroy());
    this.capa = [];
    this.filas = [];
    this.menu?.destruir();
    this.menu = undefined;
  }

  private fondo(): void {
    if (this.noche()) {
      this.capa.push(this.add.image(0, 0, 'estanterias').setOrigin(0, 0));
      this.capa.push(this.add.image(0, 0, 'linterna').setOrigin(0, 0));
    } else {
      this.capa.push(this.add.rectangle(0, 0, ANCHO, ALTO, COL.fondo).setOrigin(0, 0));
      const g = this.add.graphics();
      g.fillStyle(0x223058);
      for (let y = 0; y < ALTO; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < ANCHO; x += 8) g.fillRect(x, y, 1, 1);
      this.capa.push(g);
    }
  }

  private cabecera(p: P | null): void {
    const g = this.add.graphics();
    g.fillStyle(COL.oscuro, 0.85).fillRect(0, 0, ANCHO, 11);
    this.capa.push(g);
    if (p) this.capa.push(txt(this, 3, 1, `UD${p.unidad} · ${p.apartado}`, COL.crema));
    const progreso = `${Math.min(this.i + 1, this.cola.length)}/${this.cola.length}`;
    // Con jefe, el contador se aparta para dejar sitio al rótulo de la barra.
    this.capa.push(txt(this, this.jefe ? 80 : 120, 1, progreso, COL.gris).setOrigin(0.5, 0));
    if (this.examen && this.fase !== 'fin') {
      this.hudReloj = txt(this, 237, 1, this.reloj(), COL.oro).setOrigin(1, 0);
      this.capa.push(this.hudReloj);
      return;
    }
    this.hudMonedas = txt(this, 237, 1, `¢${partida().monedas}`, COL.oro).setOrigin(1, 0);
    this.capa.push(this.hudMonedas);
    if (this.jefe) {
      this.capa.push(txt(this, 237 - this.hudMonedas.width - 6 - 50, 1, this.textoJefe('jefeBarra', 'T'), COL.crema).setOrigin(1, 0));
      this.hudTemp = this.add.graphics();
      this.capa.push(this.hudTemp);
      this.pintarTemperatura();
    } else if (this.vidas !== null) {
      this.hudVidas = txt(this, 237 - this.hudMonedas.width - 6, 1, `⚗${this.vidas}`, this.vidas <= 1 ? COL.rojo : COL.crema).setOrigin(1, 0);
      this.capa.push(this.hudVidas);
    }
  }

  /** Barra de temperatura del reactor (jefe): verde, naranja y roja. */
  private pintarTemperatura(): void {
    if (!this.jefe || !this.hudTemp) return;
    const w = 46, h = 6;
    const x = 237 - (this.hudMonedas?.width ?? 20) - 6 - 46;
    const nivel = nivelTemperatura(this.temp, this.jefe);
    const col = nivel === 'frio' ? COL.ok : nivel === 'tibio' ? COL.naranja : COL.rojo;
    this.hudTemp.clear();
    this.hudTemp.fillStyle(COL.oscuro).fillRect(x - 1, 2, w + 2, h + 2);
    this.hudTemp.fillStyle(COL.grisOscuro).fillRect(x, 3, w, h);
    this.hudTemp.fillStyle(col).fillRect(x, 3, Math.round((w * this.temp) / this.jefe.maximo), h);
  }

  private pistaPermitida(): boolean {
    return !this.examen && !this.jefe?.sinPistas && this.quitadas.size === 0;
  }

  /** Textos del combate contra el jefe: los de la asignatura (config.textos) o los del Cartucho 02. */
  private textoJefe(clave: string, porDefecto: string): string {
    return contenido().config.textos[clave] ?? porDefecto;
  }

  private restanteMs(): number {
    return Math.max(0, this.limite - this.time.now);
  }

  private reloj(): string {
    const s = Math.ceil(this.restanteMs() / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  private mostrar(): void {
    this.limpiar();
    this.fase = 'pregunta';
    const p = buscarPregunta(this.cola[this.i])!;
    this.fondo();
    this.cabecera(p);
    this.orden = barajar([0, 1, 2, 3]);
    this.quitadas = new Set();
    this.sel = 0;

    const lineasP = envolver(p.enunciado, 37);
    const hP = lineasP.length * 11 + 9;
    this.capa.push(caja(this, 2, 12, ANCHO - 4, hP, 'claro'));
    lineasP.forEach((l, k) => this.capa.push(txt(this, 8, 17 + k * 11, l, COL.oscuro)));

    let y = 12 + hP + 3;
    if (this.noche()) this.capa.push(this.add.rectangle(0, y - 2, ANCHO, ALTO - y + 2, COL.noche, 0.82).setOrigin(0, 0));
    this.orden.forEach((orig, k) => {
      const lineas = envolver(p.opciones[orig], 35).slice(0, 2);
      const h = lineas.length * 11 + 2;
      const fondo = this.add.rectangle(2, y - 1, ANCHO - 4, h, COL.azul, 0).setOrigin(0, 0);
      const letra = txt(this, 12, y, LETRAS[k], COL.oro);
      const textos = lineas.map((l, j) => txt(this, 28, y + j * 11, l, COL.crema));
      fondo.setInteractive();
      fondo.on('pointerdown', () => {
        if (this.fase !== 'pregunta' || this.quitadas.has(k)) return;
        if (this.sel === k) simularPulsacion('a');
        else {
          this.sel = k;
          sfx.cursor();
          this.pintarSeleccion();
        }
      });
      this.capa.push(fondo, letra, ...textos);
      this.filas.push({ fondo, textos, letra });
      y += h + 2;
    });
    this.cursor = txt(this, 3, 0, '▶', COL.oro);
    this.capa.push(this.cursor);

    if (y < ALTO - 10 && this.examen) {
      this.capa.push(txt(this, ANCHO - 3, ALTO - 10, 'Auditoría: sin pistas', COL.gris).setOrigin(1, 0));
      this.aviso = undefined;
    } else if (y < ALTO - 10 && this.jefe?.calculadora && p.tipo === 'calculo') {
      const c = txt(this, ANCHO - 3, ALTO - 10, 'B: calculadora', COL.gris).setOrigin(1, 0);
      c.setInteractive().on('pointerdown', () => simularPulsacion('b'));
      this.capa.push(c);
      this.aviso = undefined;
    } else if (y < ALTO - 10 && this.jefe?.sinPistas) {
      this.capa.push(txt(this, ANCHO - 3, ALTO - 10, this.textoJefe('jefeSinPistas', 'Sin pistas'), COL.gris).setOrigin(1, 0));
      this.aviso = undefined;
    } else if (y < ALTO - 10) {
      const coste = contenido().config.monedas.costePista;
      const pista = txt(this, ANCHO - 3, ALTO - 10, `B: pista de Tubi (${coste}¢)`, COL.gris).setOrigin(1, 0);
      pista.setInteractive().on('pointerdown', () => simularPulsacion('b'));
      this.capa.push(pista);
      this.aviso = pista;
    } else this.aviso = undefined;
    this.pintarSeleccion();
    this.t0 = this.time.now;
  }

  private pintarSeleccion(): void {
    this.filas.forEach((f, k) => {
      const fuera = this.quitadas.has(k);
      const sel = k === this.sel;
      f.fondo.setFillStyle(COL.azul, sel ? 0.55 : 0);
      f.textos.forEach((t) => t.setTint(fuera ? COL.grisOscuro : sel ? 0xffffff : COL.crema));
      f.letra.setTint(fuera ? COL.grisOscuro : COL.oro);
    });
    const f = this.filas[this.sel];
    this.cursor?.setPosition(3, f.letra.y);
  }

  private mover(d: number): void {
    let k = this.sel;
    for (let n = 0; n < 4; n++) {
      k = (k + d + 4) % 4;
      if (!this.quitadas.has(k)) break;
    }
    if (k !== this.sel) sfx.cursor();
    this.sel = k;
    this.pintarSeleccion();
  }

  /** Jefe, fase de cálculo: B abre la calculadora del juego. Devuelve si la ha abierto. */
  private abrirCalculadora(): boolean {
    const p = buscarPregunta(this.cola[this.i])!;
    if (!this.jefe?.calculadora || p.tipo !== 'calculo') return false;
    sfx.aceptar();
    this.calc = new Calculadora(this, p.enunciado, () => {
      this.calc?.destruir();
      this.calc = undefined;
      limpiarPulsaciones();
    });
    return true;
  }

  private usarPista(): void {
    const cfg = contenido().config;
    if (!this.pistaPermitida()) return;
    if (!gastarMonedas(cfg.monedas.costePista)) {
      sfx.choque();
      this.aviso?.setText('No te queda presupuesto').setTint(COL.rojo);
      return;
    }
    const p = buscarPregunta(this.cola[this.i])!;
    const malas = barajar([0, 1, 2, 3].filter((k) => this.orden[k] !== p.correcta)).slice(0, 2);
    malas.forEach((k) => this.quitadas.add(k));
    if (this.quitadas.has(this.sel)) this.mover(1);
    sfx.aceptar();
    this.hudMonedas?.setText(`¢${partida().monedas}`);
    this.aviso?.setText(cfg.textos.pista ? 'Tubi ha quitado dos opciones' : '').setTint(COL.verdeClaro);
    this.pintarSeleccion();
  }

  /** Aviso de «Cifra/Fórmula de Oro» ganada (3 aciertos seguidos). Si no cabe en una línea, usa dos. */
  private cifraDeOro(x: OroNuevo): void {
    sfx.fanfarria();
    const una = `★ ${x.titulo} ${x.valor}`;
    const lineas = una.length * 6 + 20 <= ANCHO - 8 ? [una] : [`★ ${x.titulo}`, x.valor];
    const w = Math.max(...lineas.map((l) => l.length)) * 6 + 20;
    const h = 7 + lineas.length * 11;
    const cont = this.add.container(ANCHO / 2 - w / 2, -h - 6).setDepth(100);
    const g = this.add.graphics();
    g.fillStyle(COL.oscuro).fillRect(0, 0, w, h);
    g.fillStyle(COL.oro).fillRect(1, 1, w - 2, h - 2);
    g.fillStyle(COL.oscuro).fillRect(2, 2, w - 4, h - 4);
    cont.add([g, ...lineas.map((l, k) => txt(this, w / 2, 4 + k * 11, l, COL.oro).setOrigin(0.5, 0))]);
    this.tweens.add({
      targets: cont, y: 16, duration: 250, ease: 'Back.easeOut', hold: 1600, yoyo: true,
      onComplete: () => cont.destroy(),
    });
  }

  private responder(): void {
    const p = buscarPregunta(this.cola[this.i])!;
    const acierto = this.orden[this.sel] === p.correcta;
    const primera = !this.yaVistas.has(p.id);
    this.yaVistas.add(p.id);
    // Solo la primera respuesta del día mueve la pregunta de caja; las repeticiones cuentan para la Ficha.
    const oro = registrarRespuesta(p, acierto, this.time.now - this.t0, this.d.modo, primera);
    if (primera && acierto) this.aciertos++;
    if (this.examen) {
      // Como en el examen real: sin decir si está bien; se revisa al final.
      const u = this.porUnidad.get(p.unidad) ?? { ok: 0, total: 0 };
      u.total++;
      if (acierto) u.ok++;
      else this.fallos.push(p.id);
      this.porUnidad.set(p.unidad, u);
      sfx.aceptar();
      this.filas[this.sel].fondo.setFillStyle(COL.azul, 0.9);
      this.fase = 'explicacion';
      this.time.delayedCall(250, () => this.siguiente());
      return;
    }
    if (this.jefe) {
      this.temp = temperaturaTras(this.temp, acierto, this.jefe);
      this.pintarTemperatura();
    }
    const kCorrecta = this.orden.indexOf(p.correcta);
    this.filas[kCorrecta].fondo.setFillStyle(COL.ok, 0.85);
    this.filas[kCorrecta].textos.forEach((t) => t.setTint(0xffffff));
    if (acierto) {
      sfx.acierto();
      oro.forEach((x, k) => this.time.delayedCall(k * 1400, () => this.cifraDeOro(x)));
    } else {
      sfx.fallo();
      this.filas[this.sel].fondo.setFillStyle(COL.rojo, 0.85);
      this.cameras.main.shake(180, 0.012);
      if (this.vidas !== null) {
        this.vidas = Math.max(0, this.vidas - 1);
        this.hudVidas?.setText(`⚗${this.vidas}`).setTint(COL.rojo);
        if (this.hudVidas) this.tweens.add({ targets: this.hudVidas, alpha: 0.2, duration: 90, yoyo: true, repeat: 3 });
      }
      if (this.d.modo === 'noche' && primera) this.cola.push(p.id); // repaso el mismo día
    }
    this.hudMonedas?.setText(`¢${partida().monedas}`);
    this.fase = 'explicacion';
    this.time.delayedCall(450, () => this.explicacion(p, acierto, kCorrecta));
  }

  private explicacion(p: P, acierto: boolean, kCorrecta: number): void {
    const lineas = envolver(p.explicacion, 36).slice(0, 6);
    const ref = `▤ UD${p.unidad} · ${p.apartado} ${tituloApartado(p.unidad, p.apartado)}`;
    const refLinea = envolver(ref, 36)[0];
    const h = (lineas.length + 3) * 11 + 10;
    const y = ALTO - h - 1;
    this.capa.push(caja(this, 2, y, ANCHO - 4, h, 'claro'));
    const titulo = acierto ? '¡Correcto!' : `Incorrecto · la buena es la ${LETRAS[kCorrecta]}`;
    this.capa.push(txt(this, 9, y + 6, titulo, acierto ? COL.verde : COL.rojo));
    lineas.forEach((l, k) => this.capa.push(txt(this, 9, y + 18 + k * 11, l, COL.oscuro)));
    this.capa.push(txt(this, 9, y + 18 + lineas.length * 11, refLinea, COL.azul));
    const sigue = txt(this, ANCHO - 9, y + h - 14, 'A ▶', COL.gris).setOrigin(1, 0);
    this.capa.push(sigue);
    this.tweens.add({ targets: sigue, alpha: 0.3, duration: 400, yoyo: true, repeat: -1 });
    this.input.once('pointerdown', () => this.fase === 'explicacion' && simularPulsacion('a'));
  }

  private siguiente(): void {
    if (this.vidas === 0 || (this.jefe && fugaTermica(this.temp, this.jefe))) return this.gameOver();
    this.i++;
    if (this.i >= this.cola.length) return this.fin();
    this.mostrar();
  }

  private gameOver(): void {
    this.limpiar();
    this.fase = 'fin';
    const cfg = contenido().config;
    if (this.d.mision) completarMision(this.d.mision, this.aciertos, false);
    musica(null);
    sfx.alarma();
    this.capa.push(this.add.rectangle(0, 0, ANCHO, ALTO, 0x2a0a0a).setOrigin(0, 0));
    const fuego = this.add.graphics();
    this.capa.push(fuego);
    const llamas = () => {
      fuego.clear();
      for (let x = 0; x < ANCHO; x += 4) {
        const h = 14 + Math.floor(Math.random() * 26);
        fuego.fillStyle(0xd25a2a).fillRect(x, ALTO - h, 4, h);
        fuego.fillStyle(0xf0a030).fillRect(x, ALTO - h * 0.6, 4, h * 0.6);
        fuego.fillStyle(0xffe070).fillRect(x + 1, ALTO - h * 0.25, 2, h * 0.25);
      }
    };
    llamas();
    this.time.addEvent({ delay: 110, loop: true, callback: llamas });
    this.cameras.main.flash(400, 255, 60, 40);
    this.capa.push(txt(this, ANCHO / 2, 22, this.jefe ? this.textoJefe('jefeDerrota', 'FUGA TÉRMICA') : cfg.textos.gameOver, COL.rojo, 2).setOrigin(0.5, 0));
    this.capa.push(txt(this, ANCHO / 2, 46, this.jefe ? this.textoJefe('jefeDerrotaSub', 'El R-101 se ha sobrecalentado.') : cfg.textos.gameOverSub, COL.crema).setOrigin(0.5, 0));
    this.capa.push(txt(this, ANCHO / 2, 60, 'Tus respuestas quedan guardadas.', COL.gris).setOrigin(0.5, 0));
    this.capa.push(caja(this, 60, 76, 120, 34, 'claro'));
    this.menu = new Menu(this, 68, 82, [this.jefe ? 'Repetir la fase' : 'Repetir misión', 'Volver'], {
      alElegir: (k) => {
        if (k === 0) this.scene.restart(this.d);
        else this.scene.start(this.d.volver);
      },
    });
  }

  private fin(): void {
    this.limpiar();
    this.fase = 'fin';
    const lineas: string[] = [];
    let titulo = this.titulo || 'Resultado';
    if (!this.totalOriginal) {
      lineas.push('No hay preguntas para hoy.');
    } else {
      lineas.push(`Aciertos a la primera: ${this.aciertos} de ${this.totalOriginal}`);
    }
    let opciones = ['Continuar'];
    if (this.examen && this.d.mision) {
      const sinResponder = this.totalOriginal - [...this.porUnidad.values()].reduce((s, u) => s + u.total, 0);
      const pct = this.totalOriginal ? this.aciertos / this.totalOriginal : 0;
      const superada = this.aprobado === null || pct >= this.aprobado;
      completarMision(this.d.mision, this.aciertos, superada);
      lineas.push(`Nota: ${Math.round(pct * 100)} %${this.aprobado !== null ? ` (necesitas ${Math.round(this.aprobado * 100)} %)` : ''}`);
      if (sinResponder > 0) lineas.push(`Tiempo agotado: ${sinResponder} sin responder`);
      const partes = [...this.porUnidad.entries()].sort((a, b) => a[0] - b[0]).map(([u, v]) => `UD${u} ${v.ok}/${v.total}`);
      for (let k = 0; k < partes.length; k += 3) lineas.push(partes.slice(k, k + 3).join(' · '));
      titulo = superada ? '¡Auditoría superada!' : 'Auditoría no superada';
      if (superada) musica('victoria');
      else { musica(null); sfx.fallo(); }
      opciones = this.fallos.length ? ['Repasar fallos', superada ? 'Continuar' : 'Volver'] : ['Continuar'];
    } else if (this.d.mision && this.totalOriginal) {
      const def = contenido().niveles.misiones.find((m) => m.id === this.d.mision);
      const yaEstaba = !!partida().misiones[this.d.mision]?.completada;
      const pct = this.aciertos / this.totalOriginal;
      const superada = this.aprobado === null || pct >= this.aprobado;
      const cerrados = (contenido().expedientes ?? []).filter((x) => !cumple(x.si));
      completarMision(this.d.mision, this.aciertos, superada);
      const abiertos = cerrados.filter((x) => cumple(x.si)).map((x) => x.id);
      if (this.aprobado !== null) lineas.push(`Nota: ${Math.round(pct * 100)} % (necesitas ${Math.round(this.aprobado * 100)} %)`);
      if (superada) {
        titulo = this.jefe ? this.textoJefe('jefeVictoria', '¡Reactor estabilizado!') : '¡Misión superada!';
        if (!yaEstaba && def?.recompensa) lineas.push(`Recompensa: +${def.recompensa}¢ de presupuesto`);
        if (this.vidas !== null) lineas.push(`Matraces que te quedan: ${this.vidas}`);
        if (this.jefe) lineas.push(`${this.textoJefe('jefeFinal', 'Temperatura final')}: ${Math.round((100 * this.temp) / this.jefe.maximo)} %`);
        // Expedientes que se abren con esta misión: se avisa (se ven en Coleccionables).
        if (abiertos.length) lineas.push(`⚠ ${abiertos.length > 1 ? 'Expedientes nuevos' : 'Expediente nuevo'}: ${abiertos.join(', ')}`);
        musica('victoria');
      } else {
        titulo = 'No superada';
        lineas.push('Consulta el Manual del técnico y repite.');
        opciones = ['Repetir', 'Volver'];
        musica(null);
        sfx.fallo();
      }
    } else if (this.d.modo === 'noche' && this.totalOriginal) {
      terminarTurnoNoche();
      const r = rachaVigente(partida().racha, hoy());
      lineas.push(`Racha: ${r} día${r === 1 ? '' : 's'} seguido${r === 1 ? '' : 's'}`);
      lineas.push('Mañana tendrás nuevas preguntas.');
      sfx.fanfarria();
    } else if (this.totalOriginal) sfx.acierto();
    this.fondo();
    this.cabecera(null);
    const h = 26 + lineas.length * 12 + 22 + (opciones.length - 1) * 12;
    const y = 26;
    this.capa.push(caja(this, 14, y, ANCHO - 28, h, 'claro'));
    this.capa.push(txt(this, ANCHO / 2, y + 8, titulo, COL.verde).setOrigin(0.5, 0));
    lineas.forEach((l, k) => this.capa.push(txt(this, 24, y + 24 + k * 12, envolver(l, 33)[0], COL.oscuro)));
    this.menu = new Menu(this, 24, y + h - 16 - (opciones.length - 1) * 12, opciones, {
      alElegir: (k) => {
        if (opciones[k] === 'Repetir') this.scene.restart(this.d);
        else if (opciones[k] === 'Repasar fallos')
          this.scene.restart({ ids: this.fallos, modo: 'entrenamiento', titulo: 'Repaso de fallos', volver: this.d.volver } satisfies DatosPregunta);
        else this.scene.start(this.d.volver);
      },
    });
  }

  update(): void {
    if (this.examen && this.fase !== 'fin') {
      this.hudReloj?.setText(this.reloj()).setTint(this.restanteMs() < 5 * 60_000 ? COL.rojo : COL.oro);
      if (this.restanteMs() <= 0) return this.fin();
    }
    if (this.fase === 'fin') {
      this.menu?.actualizar();
      return;
    }
    if (this.calc) return this.calc.actualizar();
    if (this.fase === 'explicacion') {
      if (pulsa('a') || pulsa('b')) {
        sfx.cursor();
        this.siguiente();
      }
      return;
    }
    if (pulsa('arriba')) this.mover(-1);
    if (pulsa('abajo')) this.mover(1);
    if (pulsa('b')) this.abrirCalculadora() || this.usarPista();
    if (pulsa('a')) this.responder();
  }
}
