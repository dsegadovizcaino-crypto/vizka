// Ficha del técnico: % de dominio por unidad y apartado, puntos débiles, nota predicha y racha.
import Phaser from 'phaser';
import { barajar, contenido, tituloApartado } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { partida, preguntaEnsenada } from '../partida.ts';
import { claveJugador } from '../texturas.ts';
import { colorDominio, dominioPorApartado, dominioPorUnidad, notaFiable, notaPredicha, respondidasPorUnidad, puntosDebiles, rachaVigente, claveApartado, type Dominio } from '../systems/stats.ts';
import { reparto } from '../systems/srs.ts';
import { diasEntre, hoy } from '../systems/fechas.ts';
import { limpiarPulsaciones, pulsa } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { ALTO, ANCHO, caja, COL, COLOR_DOMINIO, Menu, txt, zonaTactil } from '../ui/ui.ts';
import { normalizar } from '../texto.ts';

const FILAS_VISIBLES = 10;

function corta(s: string, n: number): string {
  const t = normalizar(s);
  return t.length > n ? t.slice(0, n - 1) + '.' : t;
}

export class Ficha extends Phaser.Scene {
  private volver: string = ESC.mundo;
  private pagina = 0;
  private scroll = 0;
  private capa: Phaser.GameObjects.GameObject[] = [];
  private menu?: Menu;
  private porApartado = new Map<string, Dominio>();
  private porUnidad = new Map<number, Dominio>();

  constructor() {
    super(ESC.ficha);
  }

  init(d: { volver?: string }): void {
    this.volver = d.volver ?? ESC.mundo;
    this.pagina = 0;
    this.scroll = 0;
  }

  create(): void {
    limpiarPulsaciones();
    const c = contenido();
    const s = partida();
    this.porApartado = dominioPorApartado(s.eventos, c.preguntas);
    this.porUnidad = dominioPorUnidad(c.config, this.porApartado);
    this.cameras.main.setBackgroundColor(COL.fondo);
    zonaTactil(this, 0, 0, 40, 14, 'izquierda');
    zonaTactil(this, ANCHO - 40, 0, 40, 14, 'derecha');
    zonaTactil(this, 0, ALTO - 12, 70, 12, 'b');
    this.dibujar();
  }

  private paginas(): string[] {
    const cfg = contenido().config;
    return ['Resumen', ...cfg.unidades.map((u) => `UD${u.num}`), 'Puntos débiles'];
  }

  private limpiar(): void {
    this.capa.forEach((o) => o.destroy());
    this.capa = [];
    this.menu?.destruir();
    this.menu = undefined;
  }

  private barra(x: number, y: number, w: number, d: Dominio | undefined): void {
    const cfg = contenido().config;
    const pct = d?.pct ?? null;
    const g = this.add.graphics();
    g.fillStyle(COL.oscuro).fillRect(x, y, w, 7);
    g.fillStyle(COL.grisOscuro).fillRect(x + 1, y + 1, w - 2, 5);
    if (pct !== null) g.fillStyle(COLOR_DOMINIO[colorDominio(pct, cfg.umbrales)]).fillRect(x + 1, y + 1, Math.round(((w - 2) * pct) / 100), 5);
    this.capa.push(g);
  }

  private pct(d: Dominio | undefined): string {
    return d?.pct === null || d?.pct === undefined ? '--' : `${Math.round(d.pct)}%`;
  }

  private dibujar(): void {
    this.limpiar();
    const cfg = contenido().config;
    const pags = this.paginas();
    const g = this.add.graphics();
    g.fillStyle(COL.oscuro).fillRect(0, 0, ANCHO, 13);
    g.fillStyle(COL.azul).fillRect(0, 13, ANCHO, 1);
    this.capa.push(g);
    this.capa.push(txt(this, 4, 2, '←', COL.oro));
    this.capa.push(txt(this, ANCHO - 10, 2, '→', COL.oro));
    this.capa.push(txt(this, ANCHO / 2, 2, `${cfg.textos.ficha.toUpperCase()} · ${pags[this.pagina]}`, COL.crema).setOrigin(0.5, 0));
    this.capa.push(txt(this, 4, ALTO - 11, 'B: volver', COL.gris));
    this.capa.push(txt(this, ANCHO - 4, ALTO - 11, `${this.pagina + 1}/${pags.length}`, COL.gris).setOrigin(1, 0));
    if (this.pagina === 0) this.resumen();
    else if (this.pagina <= cfg.unidades.length) this.unidad(cfg.unidades[this.pagina - 1].num);
    else this.debiles();
  }

  private resumen(): void {
    const c = contenido();
    const cfg = c.config;
    const s = partida();
    const fecha = hoy();
    this.capa.push(this.add.sprite(ANCHO - 14, 40, claveJugador(s.jugador.aspecto), 0).setOrigin(0.5, 1));
    this.capa.push(txt(this, 6, 18, s.jugador.nombre, COL.oro));
    const fiable = notaFiable(cfg, respondidasPorUnidad(s.eventos, c.preguntas));
    const nota = notaPredicha(cfg, this.porUnidad);
    this.capa.push(txt(this, 6, 30, fiable.ok ? `Nota predicha: ${nota.toFixed(1).replace('.', ',')} / 10` : 'Nota predicha: Faltan datos', COL.crema));
    cfg.unidades.forEach((u, i) => {
      const y = 44 + i * 12;
      const d = this.porUnidad.get(u.num);
      this.capa.push(txt(this, 6, y, `UD${u.num}`, COL.crema));
      this.capa.push(txt(this, 30, y, corta(u.nombre, 18), COL.gris));
      this.barra(142, y + 1, 60, d);
      this.capa.push(txt(this, ANCHO - 6, y, this.pct(d), COL.crema).setOrigin(1, 0));
    });
    const r = rachaVigente(s.racha, fecha);
    const cajas = reparto(s.srs);
    const faltan = diasEntre(fecha, cfg.examen.fecha);
    this.capa.push(txt(this, 6, 106, `Racha: ${r} d (mejor ${s.racha.mejor}) · ¢ ${s.monedas}`, COL.crema));
    this.capa.push(txt(this, 6, 118, `Cajas: ${cajas.map((n, i) => `${i + 1}:${n}`).join(' ')}`, COL.crema));
    const pie = fiable.ok ? 'UD sin jugar = 0' : `Respuestas: ${fiable.respuestas}/${fiable.minimo}`;
    this.capa.push(txt(this, 6, 130, faltan >= 0 ? `Examen en ${faltan} días · ${pie}` : pie, COL.gris));
  }

  private unidad(num: number): void {
    const u = contenido().config.unidades.find((x) => x.num === num)!;
    this.capa.push(txt(this, 6, 17, corta(u.nombre, 26), COL.oro));
    const d = this.porUnidad.get(num);
    this.capa.push(txt(this, ANCHO - 6, 17, this.pct(d), COL.crema).setOrigin(1, 0));
    const max = Math.max(0, u.apartados.length - FILAS_VISIBLES);
    this.scroll = Math.min(this.scroll, max);
    u.apartados.slice(this.scroll, this.scroll + FILAS_VISIBLES).forEach((a, i) => {
      const y = 30 + i * 12;
      const dom = this.porApartado.get(claveApartado(num, a.id));
      const principal = !a.id.includes('.');
      this.capa.push(txt(this, 6, y, a.id, principal ? COL.oro : COL.crema));
      this.capa.push(txt(this, 30, y, corta(a.titulo, 19), principal ? COL.crema : COL.gris));
      this.barra(150, y + 1, 52, dom);
      this.capa.push(txt(this, ANCHO - 6, y, this.pct(dom), COL.crema).setOrigin(1, 0));
    });
    if (this.scroll > 0) this.capa.push(txt(this, ANCHO / 2, 22, '↑', COL.oro));
    if (this.scroll < max) this.capa.push(txt(this, ANCHO / 2, ALTO - 12, '↓', COL.oro));
    if (max > 0) {
      this.capa.push(zonaTactil(this, 0, 28, ANCHO, 50, 'arriba'), zonaTactil(this, 0, 90, ANCHO, 55, 'abajo'));
    }
  }

  private debiles(): void {
    const lista = puntosDebiles(this.porApartado, 5);
    if (!lista.length) {
      this.capa.push(txt(this, 10, 30, 'Aún no hay datos.', COL.crema));
      this.capa.push(txt(this, 10, 44, 'Responde preguntas y aquí verás', COL.gris));
      this.capa.push(txt(this, 10, 56, 'los 5 apartados que peor llevas.', COL.gris));
      return;
    }
    this.capa.push(txt(this, 6, 17, 'Elige uno para entrenarlo:', COL.oro));
    const etiquetas = lista.map(({ clave, dominio }) => {
      const [u, a] = clave.split('|');
      return `UD${u}·${a} ${corta(tituloApartado(Number(u), a), 17)} ${this.pct(dominio)}`;
    });
    this.capa.push(caja(this, 2, 28, ANCHO - 4, lista.length * 14 + 10, 'claro'));
    this.menu = new Menu(this, 8, 34, etiquetas, {
      interlinea: 14,
      alElegir: (i) => this.entrenar(lista[i].clave),
      alCancelar: () => this.scene.start(this.volver),
    });
    lista.forEach((l, i) => {
      const color = COLOR_DOMINIO[colorDominio(l.dominio.pct, contenido().config.umbrales)];
      const g = this.add.graphics().fillStyle(color).fillRect(ANCHO - 10, 35 + i * 14, 4, 7);
      this.capa.push(g);
    });
  }

  private entrenar(clave: string): void {
    const [u, a] = clave.split('|');
    // Solo se entrena lo que ya se ha practicado.
    const ids = barajar(
      contenido().preguntas.filter((p) => p.unidad === Number(u) && p.apartado === a && preguntaEnsenada(p.id)).map((p) => p.id),
    ).slice(0, 10);
    if (!ids.length) {
      sfx.cancelar();
      const aviso = txt(this, ANCHO / 2, ALTO - 26, 'Aún no lo has practicado.', COL.rojo).setOrigin(0.5, 0);
      this.time.delayedCall(1500, () => aviso.destroy());
      return;
    }
    this.scene.start(ESC.pregunta, { ids, modo: 'entrenamiento', titulo: `Entrenamiento UD${u} · ${a}`, volver: ESC.ficha });
  }

  update(): void {
    const n = this.paginas().length;
    if (pulsa('izquierda')) { this.pagina = (this.pagina + n - 1) % n; this.scroll = 0; sfx.cursor(); this.dibujar(); return; }
    if (pulsa('derecha')) { this.pagina = (this.pagina + 1) % n; this.scroll = 0; sfx.cursor(); this.dibujar(); return; }
    if (this.menu) {
      this.menu.actualizar();
      return;
    }
    if (pulsa('arriba') && this.scroll > 0) { this.scroll--; this.dibujar(); }
    if (pulsa('abajo')) { this.scroll++; this.dibujar(); }
    if (pulsa('b') || pulsa('a')) { sfx.cancelar(); this.scene.start(this.volver); }
  }
}
