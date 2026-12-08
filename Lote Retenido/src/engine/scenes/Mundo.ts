// Mapa caminable: movimiento casilla a casilla, NPC, carteles, puertas y HUD.
import Phaser from 'phaser';
import { musica } from '../systems/musica.ts';
import { contenido } from '../contenido.ts';
import { conceptosPendientes } from '../practicar.ts';
import { irAPreguntas } from '../flujo.ts';
import type { DatosPractica } from './Practica.ts';
import { ESC } from '../escenas.ts';
import { cumple, guardarYa, leerCartel, marcarFlag, partida } from '../partida.ts';
import { clavePersonaje, claveJugador } from '../texturas.ts';
import { limpiarPulsaciones, mantenido, pulsa, type Boton } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { diasEntre, hoy } from '../systems/fechas.ts';
import { NOMBRES_TILES, SOLIDOS, T } from '../../art/tiles.ts';
import { DIRS, type Dir } from '../../art/personajes.ts';
import { COL, txt } from '../ui/ui.ts';
import type { Mapa, NpcMapa } from '../tipos.ts';

const PASO_MS = 170;
const DELTA: Record<Dir, [number, number]> = { abajo: [0, 1], arriba: [0, -1], izquierda: [-1, 0], derecha: [1, 0] };

function frame(dir: Dir, paso: number): number {
  return DIRS.indexOf(dir) * 3 + paso;
}

interface Npc {
  def: NpcMapa;
  sprite: Phaser.GameObjects.Sprite;
  dir: Dir;
}

export class Mundo extends Phaser.Scene {
  private mapa!: Mapa;
  private jugador!: Phaser.GameObjects.Sprite;
  private px = 0;
  private py = 0;
  private dir: Dir = 'abajo';
  private moviendo = false;
  private pasoAlterno = 1;
  private pasosSinGuardar = 0;
  private ocupado = false; // hay diálogo o menú encima
  private npcs: Npc[] = [];
  private hudMonedas?: Phaser.GameObjects.BitmapText;
  private ultimoChoque = 0;
  private marcas = new Map<string, Phaser.GameObjects.BitmapText>();
  private cambiando = false;
  /** Contrarreloj de inspección: ms que quedan y si ya está corriendo. */
  private relojMs = 0;
  private relojCorre = false;
  private hudReloj?: Phaser.GameObjects.BitmapText;

  constructor() {
    super(ESC.mundo);
  }

  create(): void {
    const c = contenido();
    const s = partida();
    this.mapa = c.mapas[s.jugador.mapa] ?? c.mapas[c.mapaInicial];
    this.px = s.jugador.x;
    this.py = s.jugador.y;
    this.dir = s.jugador.dir;
    // Red de seguridad: si el mapa cambió y la partida guardada cae en una pared o fuera, se va al inicio.
    const fila = this.mapa.tiles[this.py];
    if (s.jugador.mapa !== this.mapa.id || !fila || this.px < 0 || this.px >= fila.length || SOLIDOS.has(this.mapa.leyenda[fila[this.px]])) {
      ({ x: this.px, y: this.py, dir: this.dir } = this.mapa.inicio);
    }
    this.moviendo = false;
    this.ocupado = false;
    this.cambiando = false;
    this.npcs = [];
    this.marcas = new Map();
    this.relojCorre = false;
    this.relojMs = (this.mapa.contrarreloj?.segundos ?? 0) * 1000;
    this.hudReloj = undefined;
    musica(this.mapa.musica ?? null);
    limpiarPulsaciones();
    // Una inspección a medias no se guarda: al volver a entrar se empieza de cero.
    const ins = this.inspeccion();
    if (ins?.activa && ins.leidos > 0 && ins.leidos < ins.total) this.reiniciarInspeccion();

    // Tilemap
    const datos = this.mapa.tiles.map((fila) => [...fila].map((ch) => NOMBRES_TILES.indexOf(this.mapa.leyenda[ch])));
    const tm = this.make.tilemap({ data: datos, tileWidth: T, tileHeight: T });
    const ts = tm.addTilesetImage('tileset', 'tileset', T, T, 0, 0);
    if (ts) tm.createLayer(0, ts, 0, 0);
    const anchoPx = tm.widthInPixels, altoPx = tm.heightInPixels;

    // Rótulos de los edificios
    for (const e of this.mapa.etiquetas) {
      txt(this, e.x * T, e.y * T + 3, e.texto, COL.crema).setOrigin(0.5, 0).setDropShadow(1, 1, COL.oscuro, 1).setDepth(1);
    }

    // NPC
    for (const def of this.mapa.npcs) {
      if (!cumple(def.si)) continue;
      const sprite = this.add.sprite(def.x * T + T / 2, def.y * T + T, clavePersonaje(def.personaje), frame(def.dir, 0)).setOrigin(0.5, 1);
      sprite.setDepth(10 + def.y);
      this.npcs.push({ def, sprite, dir: def.dir });
      if (c.personajes[def.personaje]?.apariencia.plantilla === 'tubo') {
        this.tweens.add({ targets: sprite, y: sprite.y - 2, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    }

    // Marcas "?" sobre lo que aún no se ha examinado
    for (const o of this.mapa.carteles) {
      if (!o.marca || !o.dialogo || s.cartelesLeidos.includes(o.dialogo) || this.cartelOculto(o.dialogo)) continue;
      const m = txt(this, o.x * T + T / 2, o.y * T - 9, '?', COL.oro).setOrigin(0.5, 0).setDepth(60).setDropShadow(1, 1, COL.oscuro, 1);
      this.tweens.add({ targets: m, y: m.y - 2, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.marcas.set(o.dialogo, m);
    }

    // Jugador
    this.jugador = this.add.sprite(this.px * T + T / 2, this.py * T + T, claveJugador(s.jugador.aspecto), frame(this.dir, 0)).setOrigin(0.5, 1);
    this.jugador.setDepth(10 + this.py);

    const cam = this.cameras.main;
    cam.setBounds(0, 0, anchoPx, altoPx);
    cam.startFollow(this.jugador, true);
    cam.setRoundPixels(true);
    cam.fadeIn(250, 20, 20, 28);

    this.oscuridad();
    this.hud();

    // Guardar al salir o cambiar de pestaña
    const alOcultar = () => document.visibilityState === 'hidden' && this.guardarPosicion(true);
    document.addEventListener('visibilitychange', alOcultar);
    this.events.once('shutdown', () => document.removeEventListener('visibilitychange', alOcultar));
    const alVolver = () => {
      this.ocupado = false;
      limpiarPulsaciones();
      this.refrescarHud();
    };
    this.events.on('resume', alVolver);
    this.events.once('shutdown', () => this.events.off('resume', alVolver));
  }

  /** Capa oscura que se aclara según las misiones completadas del mapa. */
  private oscuridad(): void {
    const o = this.mapa.oscuridad;
    if (!o) return;
    const hechas = o.misiones.filter((m) => cumple(`mision:${m}`)).length;
    const alfa = o.maximo * (1 - hechas / o.misiones.length);
    if (alfa <= 0) return;
    this.add.rectangle(0, 0, 240, 160, COL.noche, alfa).setOrigin(0, 0).setScrollFactor(0).setDepth(90);
  }

  /** Cambia de mapa (puertas). */
  private irA(destino: { mapa: string; x: number; y: number; dir: Dir }): void {
    if (this.cambiando || !contenido().mapas[destino.mapa]) return;
    this.cambiando = true;
    this.ocupado = true;
    const j = partida().jugador;
    Object.assign(j, destino);
    guardarYa();
    sfx.aceptar();
    this.cameras.main.fadeOut(200, 20, 20, 28);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart());
  }

  private hud(): void {
    const cfg = contenido().config;
    const g = this.add.graphics().setScrollFactor(0).setDepth(100);
    g.fillStyle(COL.oscuro, 0.75).fillRect(0, 0, 240, 11);
    this.hudMonedas = txt(this, 3, 1, '', COL.oro).setScrollFactor(0).setDepth(101);
    const faltan = diasEntre(hoy(), cfg.examen.fecha);
    const examen = faltan >= 0 ? `Examen: ${faltan} d` : 'Examen pasado';
    txt(this, 237, 1, examen, COL.crema).setOrigin(1, 0).setScrollFactor(0).setDepth(101);
    txt(this, 120, 1, 'B: menú', COL.gris).setOrigin(0.5, 0).setScrollFactor(0).setDepth(101);
    this.refrescarHud();
  }

  private refrescarHud(): void {
    this.hudMonedas?.setText(`¢ ${partida().monedas}`);
  }

  private solido(x: number, y: number): boolean {
    const fila = this.mapa.tiles[y];
    if (!fila || x < 0 || x >= fila.length) return true;
    if (SOLIDOS.has(this.mapa.leyenda[fila[x]])) return true;
    return this.npcs.some((n) => n.def.x === x && n.def.y === y);
  }

  private guardarPosicion(forzar = false): void {
    const j = partida().jugador;
    j.x = this.px;
    j.y = this.py;
    j.dir = this.dir;
    j.mapa = this.mapa.id;
    this.pasosSinGuardar++;
    if (forzar || this.pasosSinGuardar >= 8) {
      guardarYa();
      this.pasosSinGuardar = 0;
    }
  }

  private intentarMover(dir: Dir): void {
    this.dir = dir;
    const [dx, dy] = DELTA[dir];
    const nx = this.px + dx, ny = this.py + dy;
    if (this.solido(nx, ny)) {
      this.jugador.setFrame(frame(dir, 0));
      if (this.time.now - this.ultimoChoque > 300) {
        sfx.choque();
        this.ultimoChoque = this.time.now;
      }
      return;
    }
    this.moviendo = true;
    this.pasoAlterno = this.pasoAlterno === 1 ? 2 : 1;
    this.jugador.setFrame(frame(dir, this.pasoAlterno));
    this.px = nx;
    this.py = ny;
    this.jugador.setDepth(10 + ny);
    this.tweens.add({
      targets: this.jugador,
      x: nx * T + T / 2,
      y: ny * T + T,
      duration: PASO_MS,
      onComplete: () => {
        this.moviendo = false;
        this.guardarPosicion();
        if (!this.algunaDireccion()) this.jugador.setFrame(frame(this.dir, 0));
      },
    });
  }

  private algunaDireccion(): Dir | null {
    const orden: [Boton, Dir][] = [['arriba', 'arriba'], ['abajo', 'abajo'], ['izquierda', 'izquierda'], ['derecha', 'derecha']];
    for (const [b, d] of orden) if (mantenido(b)) return d;
    return null;
  }

  private interactuar(): void {
    const [dx, dy] = DELTA[this.dir];
    const tx = this.px + dx, ty = this.py + dy;
    const npc = this.npcs.find((n) => n.def.x === tx && n.def.y === ty);
    if (npc) {
      const opuesto: Record<Dir, Dir> = { abajo: 'arriba', arriba: 'abajo', izquierda: 'derecha', derecha: 'izquierda' };
      npc.dir = opuesto[this.dir];
      npc.sprite.setFrame(frame(npc.dir, 0));
      const d = npc.def.dialogos.find((x) => cumple(x.si));
      if (d) this.abrirDialogo(d.id);
      return;
    }
    const cartel = this.mapa.carteles.find((o) => o.x === tx && o.y === ty);
    if (cartel?.dialogo && !this.cartelOculto(cartel.dialogo)) {
      this.alInspeccionar(cartel.dialogo);
      leerCartel(cartel.dialogo);
      const m = this.marcas.get(cartel.dialogo);
      if (m) {
        m.destroy();
        this.marcas.delete(cartel.dialogo);
      }
      // Como en las puertas: si se cumple la condición de la alternativa, se abre su diálogo.
      const alt = cartel.alternativa && cumple(cartel.alternativa.si) ? cartel.alternativa.dialogo : null;
      this.abrirDialogo(alt ?? cartel.dialogo);
      return;
    }
    const puerta = this.mapa.puertas.find((o) => o.x === tx && o.y === ty);
    if (!puerta) return;
    if (puerta.destino && cumple(puerta.si)) return this.irA(puerta.destino);
    const dlg = puerta.alternativa && cumple(puerta.alternativa.si) ? puerta.alternativa.dialogo : puerta.dialogo;
    if (dlg) this.abrirDialogo(dlg);
  }

  private abrirDialogo(id: string): void {
    this.ocupado = true;
    this.guardarPosicion(true);
    this.scene.launch(ESC.dialogo, { id, alTerminar: (accion?: string) => this.ejecutar(accion) });
    this.scene.pause();
  }

  /** Acciones de los diálogos: "flag:x", "mision:M0", "practica:M0", "dialogo:id", "turno-noche", "ficha", "manual" (separadas por comas). */
  private ejecutar(accion?: string): void {
    if (!accion) return;
    for (const a of accion.split(',').map((x) => x.trim())) {
      const [tipo, valor] = a.split(':');
      if (tipo === 'flag') marcarFlag(valor);
      else if (tipo === 'mision') return this.lanzarMision(valor);
      else if (tipo === 'turno-noche') return void this.scene.start(ESC.turnoNoche, { volver: ESC.mundo });
      else if (tipo === 'ficha') return void this.scene.start(ESC.ficha, { volver: ESC.mundo });
      else if (tipo === 'practica') return this.lanzarMision(valor, true);
      else if (tipo === 'dialogo') return this.abrirDialogo(valor);
      else if (tipo === 'manual') return void this.scene.start(ESC.manual, { volver: ESC.mundo });
      else if (tipo === 'creditos') return void this.scene.start(ESC.creditos, { volver: ESC.mundo });
    }
  }

  /**
   * Lanza una misión. Si tiene práctica, primero se practica lo que falte por dominar (o todo,
   * si "repasar") y después vienen las preguntas. Las pre-auditorías (sin práctica) van directas
   * a las preguntas, y solo preguntan lo que el jugador ya ha practicado.
   */
  private lanzarMision(id: string, repasar = false): void {
    const c = contenido();
    const m = c.niveles.misiones.find((x) => x.id === id);
    if (!m) return;
    if (m.practica?.length) {
      const conceptos = conceptosPendientes(c, m, partida().fichas ?? [], repasar);
      if (conceptos.length) return void this.scene.start(ESC.practica, { mision: m.id, conceptos, volver: ESC.mundo, repasar } satisfies DatosPractica);
    }
    irAPreguntas(this, m.id, ESC.mundo, repasar);
  }

  /** Estado de la inspección contrarreloj del mapa (null si no tiene). */
  private inspeccion(): { activa: boolean; leidos: number; total: number } | null {
    const cr = this.mapa.contrarreloj;
    if (!cr) return null;
    const ids = this.mapa.carteles.map((o) => o.dialogo ?? '').filter((d) => d.startsWith(cr.prefijo));
    const leidos = ids.filter((d) => partida().cartelesLeidos.includes(d)).length;
    return { activa: cumple(cr.si) && leidos < ids.length, leidos, total: ids.length };
  }

  /** Antes de que empiece la inspección, sus carteles no se ven ni se pueden mirar. */
  private cartelOculto(dialogo: string): boolean {
    const cr = this.mapa.contrarreloj;
    return !!cr && dialogo.startsWith(cr.prefijo) && !cumple(cr.si);
  }

  private reiniciarInspeccion(): void {
    const cr = this.mapa.contrarreloj;
    if (!cr) return;
    const s = partida();
    const ids = new Set(this.mapa.carteles.map((o) => o.dialogo).filter((d) => d?.startsWith(cr.prefijo)));
    s.cartelesLeidos = s.cartelesLeidos.filter((c) => !ids.has(c));
    guardarYa();
  }

  /** El primer «?» arranca el reloj; el último lo para. */
  private alInspeccionar(dialogo: string): void {
    const cr = this.mapa.contrarreloj;
    if (!cr || !dialogo.startsWith(cr.prefijo) || partida().cartelesLeidos.includes(dialogo)) return;
    const ins = this.inspeccion();
    if (!ins?.activa) return;
    if (!this.relojCorre) {
      this.relojCorre = true;
      this.relojMs = cr.segundos * 1000;
    }
    if (ins.leidos + 1 >= ins.total) {
      this.relojCorre = false;
      this.hudReloj?.setText('¡Inspección completa!').setTint(COL.verde);
      sfx.fanfarria();
    } else this.pintarReloj(ins.leidos + 1, ins.total);
  }

  private pintarReloj(leidos: number, total: number): void {
    if (!this.hudReloj) {
      this.add.rectangle(120, 11, 112, 10, COL.oscuro, 0.75).setOrigin(0.5, 0).setScrollFactor(0).setDepth(100);
      this.hudReloj = txt(this, 120, 12, '', COL.crema).setOrigin(0.5, 0).setScrollFactor(0).setDepth(101);
    }
    const seg = Math.ceil(this.relojMs / 1000);
    const mmss = `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`;
    this.hudReloj.setText(`Tiempo ${mmss} · ${leidos}/${total}`).setTint(seg <= 20 ? COL.rojo : COL.crema);
  }

  /** Avanza el reloj (no corre mientras hay un diálogo o el menú abierto). */
  private avanzarReloj(delta: number): void {
    if (!this.relojCorre) return;
    const cr = this.mapa.contrarreloj;
    const ins = this.inspeccion();
    if (!cr || !ins) return;
    const antes = Math.ceil(this.relojMs / 1000);
    this.relojMs = Math.max(0, this.relojMs - delta);
    if (Math.ceil(this.relojMs / 1000) !== antes) this.pintarReloj(ins.leidos, ins.total);
    if (this.relojMs > 0) return;
    // Se acabó el tiempo: sin castigo, los «?» vuelven y se prueba otra vez.
    this.relojCorre = false;
    this.reiniciarInspeccion();
    sfx.alarma();
    this.ocupado = true;
    this.guardarPosicion(true);
    this.scene.launch(ESC.dialogo, { id: cr.dialogoTiempo, alTerminar: () => this.scene.restart() });
    this.scene.pause();
  }

  update(_t: number, delta: number): void {
    if (this.ocupado || this.cambiando) return;
    this.avanzarReloj(delta);
    if (this.ocupado) return;
    if (pulsa('b')) {
      this.ocupado = true;
      this.guardarPosicion(true);
      sfx.aceptar();
      this.scene.launch(ESC.menu, { volver: ESC.mundo });
      this.scene.pause();
      return;
    }
    if (this.moviendo) return;
    if (pulsa('a')) {
      this.interactuar();
      return;
    }
    // Si se mantiene una dirección se anda; un toque corto también da un paso.
    const toques: Dir[] = (['arriba', 'abajo', 'izquierda', 'derecha'] as Dir[]).filter((b) => pulsa(b));
    const d = this.algunaDireccion() ?? toques[0];
    if (d) this.intentarMover(d);
  }
}
