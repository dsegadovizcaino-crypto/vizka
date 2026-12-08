// Minijuegos nuevos (Cartucho 03, Fase G). Cada tipo es un «modo» que la escena Minijuego monta;
// la escena pone lo común (presentación, VER → PROBAR, fallo sin castigo con Tubi, final).
//  · clasificar: la tarjeta de arriba se lleva con ←→ a su cubeta y se suelta con A.
//  · formula:    se rellenan los huecos de una fórmula con fichas (sobran señuelos).
//  · intruso:    de 4 tarjetas, ¿cuál sobra? Al acertar, el personaje explica por qué.
import Phaser from 'phaser';
import { barajar } from '../contenido.ts';
import { fichasFormula, huecoDeFicha, MINIJUEGO_LIMITES as L, trozosPlantilla } from '../minijuegos.ts';
import { envolver } from '../texto.ts';
import { pulsa } from '../systems/input.ts';
import { sfx } from '../systems/audio.ts';
import { anchoTexto, ANCHO, caja, CELDA_ANCHO, COL, txt } from '../ui/ui.ts';
import type { MinijuegoClasificar, MinijuegoFormula, MinijuegoIntruso } from '../tipos.ts';

/** Lo que la escena Minijuego presta a un modo. */
export interface Anfitrion {
  escena: Phaser.Scene;
  /** Guarda un objeto para borrarlo al cambiar de minijuego. */
  guardar<T extends Phaser.GameObjects.GameObject>(o: T): T;
  marcador(texto: string): void;
  enJuego(): boolean;
  /** Mientras dura una animación no se aceptan teclas. */
  bloquear(): void;
  /** Vuelve a jugar (línea de ayuda y cursor). */
  reanudar(): void;
  refrescar(): void;
  ganado(): void;
  fallo(texto: string, tipo?: 'alarma' | 'rebote', alVolver?: () => void): void;
  /** El personaje explica algo; con A sigue. */
  explicar(texto: string, despues: () => void): void;
}

export interface Modo {
  ayuda: string;
  montar(): void;
  /** VER: el personaje resuelve lo primero. Llama a `listo` cuando el jugador puede empezar. */
  demo(listo: () => void): void;
  controles(): void;
  cursor(g: Phaser.GameObjects.Graphics): void;
}

export function crearModo(mj: MinijuegoClasificar | MinijuegoFormula | MinijuegoIntruso, a: Anfitrion): Modo {
  if (mj.tipo === 'clasificar') return new Clasificar(mj, a);
  if (mj.tipo === 'formula') return new Formula(mj, a);
  return new Intruso(mj, a);
}

const BIN = { y: 62, h: 50, gap: 8 };
const TARJ = { y: 20, w: 108, h: 30 };

class Clasificar implements Modo {
  ayuda = '←→ cubeta · A soltar · B salir';
  private orden: number[] = [];
  private i = 0;
  private sel = 0;
  private tarjeta!: Phaser.GameObjects.Container;
  private cuentas: number[] = [];
  private textosCuenta: Phaser.GameObjects.BitmapText[] = [];
  private mj: MinijuegoClasificar;
  private a: Anfitrion;
  constructor(mj: MinijuegoClasificar, a: Anfitrion) {
    this.mj = mj;
    this.a = a;
  }

  private get w(): number { return this.mj.grupos.length === 2 ? 104 : 72; }
  private binX(k: number): number {
    const n = this.mj.grupos.length;
    return (ANCHO - (n * this.w + (n - 1) * BIN.gap)) / 2 + k * (this.w + BIN.gap);
  }
  private tarjetaX(): number { return Phaser.Math.Clamp(this.binX(this.sel) + this.w / 2 - TARJ.w / 2, 2, ANCHO - TARJ.w - 2); }

  montar(): void {
    const e = this.a.escena;
    this.orden = barajar(this.mj.items.map((_, k) => k));
    this.i = 0;
    this.sel = 0;
    this.cuentas = this.mj.grupos.map(() => 0);
    this.textosCuenta = this.mj.grupos.map((g, k) => {
      const x = this.binX(k), w = this.w;
      const f = this.a.guardar(e.add.graphics());
      // cubeta: paredes oscuras, interior con el color de su grupo
      const color = [COL.azulClaro, COL.naranja, COL.verdeClaro][k];
      f.fillStyle(COL.oscuro).fillRect(x, BIN.y, w, BIN.h);
      f.fillStyle(color).fillRect(x + 2, BIN.y, w - 4, BIN.h - 2);
      f.fillStyle(COL.crema).fillRect(x + 4, BIN.y + 12, w - 8, BIN.h - 16);
      f.fillStyle(COL.oscuro).fillRect(x - 2, BIN.y, w + 4, 2);
      this.a.guardar(txt(e, x + w / 2, BIN.y + 3, envolver(g, L.grupoAncho)[0], COL.crema).setOrigin(0.5, 0));
      return this.a.guardar(txt(e, x + w / 2, BIN.y + 30, '0', COL.gris).setOrigin(0.5, 0));
    });
    this.tarjeta = this.a.guardar(e.add.container(0, 0).setDepth(20));
    this.nuevaTarjeta();
  }

  private nuevaTarjeta(): void {
    const e = this.a.escena;
    const item = this.mj.items[this.orden[this.i]];
    this.tarjeta.removeAll(true);
    this.tarjeta.setPosition(this.tarjetaX(), TARJ.y).setAlpha(1).setScale(1);
    const lineas = envolver(item.texto, L.tarjetaAncho).slice(0, L.tarjetaLineas);
    this.tarjeta.add([
      caja(e, 0, 0, TARJ.w, TARJ.h, 'claro'),
      ...lineas.map((l, k) => txt(e, TARJ.w / 2, (lineas.length === 1 ? 11 : 6) + k * 9, l, COL.oscuro).setOrigin(0.5, 0)),
    ]);
    this.a.marcador(`${this.i}/${this.mj.items.length}`);
  }

  private mover(d: number): void {
    const n = this.mj.grupos.length;
    this.sel = Phaser.Math.Clamp(this.sel + d, 0, n - 1);
    sfx.cursor();
    this.a.escena.tweens.add({ targets: this.tarjeta, x: this.tarjetaX(), duration: 90 });
    this.a.refrescar();
  }

  private soltar(demo = false): void {
    if (!demo && !this.a.enJuego()) return;
    const item = this.mj.items[this.orden[this.i]];
    const bien = item.grupo === this.sel;
    this.a.bloquear();
    const e = this.a.escena;
    e.tweens.add({
      targets: this.tarjeta, y: BIN.y + 8, scale: bien ? 0.5 : 0.9, x: this.tarjetaX() + (bien ? TARJ.w / 4 : 0), duration: demo ? 420 : 240, ease: 'Sine.easeIn',
      onComplete: () => {
        if (!bien) {
          e.tweens.add({ targets: this.tarjeta, y: TARJ.y, x: this.tarjetaX(), scale: 1, duration: 260, delay: 200 });
          return this.a.fallo(item.porque, 'rebote');
        }
        sfx.acierto();
        this.cuentas[this.sel]++;
        this.textosCuenta[this.sel].setText(String(this.cuentas[this.sel])).setTint(COL.verde);
        const r = this.a.guardar(e.add.rectangle(this.binX(this.sel), BIN.y, this.w, BIN.h, COL.ok, 0.6).setOrigin(0, 0).setDepth(25));
        e.tweens.add({ targets: r, alpha: 0, duration: 400, onComplete: () => r.destroy() });
        this.tarjeta.setAlpha(0);
        this.i++;
        e.time.delayedCall(350, () => {
          if (this.i >= this.mj.items.length) {
            this.a.marcador(`${this.i}/${this.mj.items.length}`);
            return this.a.ganado();
          }
          this.nuevaTarjeta();
          if (!demo) this.a.reanudar();
        });
      },
    });
  }

  demo(listo: () => void): void {
    const e = this.a.escena;
    const destino = this.mj.items[this.orden[0]].grupo;
    e.time.delayedCall(450, () => { this.sel = destino; e.tweens.add({ targets: this.tarjeta, x: this.tarjetaX(), duration: 250 }); this.a.refrescar(); });
    e.time.delayedCall(1000, () => this.soltar(true));
    e.time.delayedCall(1900, listo);
  }

  controles(): void {
    if (pulsa('izquierda')) this.mover(-1);
    if (pulsa('derecha')) this.mover(1);
    if (pulsa('a')) this.soltar();
  }

  cursor(g: Phaser.GameObjects.Graphics): void {
    g.strokeRect(this.binX(this.sel) - 3, BIN.y - 3, this.w + 6, BIN.h + 4);
  }
}

const FICHA = { y: 84, w: 34, h: 20, gap: 4 };

class Formula implements Modo {
  ayuda = '←→ ficha · A poner · B salir';
  private k = 0;
  private fichas: string[] = [];
  private usadas: boolean[] = [];
  private llenos: boolean[] = [];
  private sel = 0;
  private capaF: Phaser.GameObjects.GameObject[] = [];
  private cajaF?: Phaser.GameObjects.Container;
  private mj: MinijuegoFormula;
  private a: Anfitrion;
  constructor(mj: MinijuegoFormula, a: Anfitrion) {
    this.mj = mj;
    this.a = a;
  }

  private get f() { return this.mj.formulas[this.k]; }
  private fichaX(j: number): number {
    const n = this.fichas.length;
    return (ANCHO - (n * FICHA.w + (n - 1) * FICHA.gap)) / 2 + j * (FICHA.w + FICHA.gap);
  }

  montar(): void {
    this.k = 0;
    this.montarFormula();
  }

  private montarFormula(): void {
    const e = this.a.escena;
    this.capaF.forEach((o) => o.destroy());
    this.capaF = [];
    const g = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.capaF.push(this.a.guardar(o)), o);
    this.fichas = fichasFormula(this.f);
    this.usadas = this.fichas.map(() => false);
    this.llenos = this.f.huecos.map(() => false);
    this.sel = 0;
    g(txt(e, ANCHO / 2, 19, this.f.nombre, COL.oro).setOrigin(0.5, 0));
    g(caja(e, 4, 30, ANCHO - 8, 40, 'claro'));
    this.cajaF = g(e.add.container(0, 0));
    this.dibujarFormula();
    this.fichas.forEach((t, j) => {
      const x = this.fichaX(j);
      const c = g(e.add.container(x, FICHA.y));
      c.setData('ficha', j);
      this.dibujarFicha(c, t, false);
    });
    this.a.marcador(`${this.k + 1}/${this.mj.formulas.length}`);
  }

  private dibujarFicha(c: Phaser.GameObjects.Container, t: string, usada: boolean): void {
    const e = this.a.escena;
    c.removeAll(true);
    const f = e.add.graphics();
    f.fillStyle(COL.oscuro).fillRect(0, 0, FICHA.w, FICHA.h);
    f.fillStyle(usada ? COL.grisOscuro : COL.amarillo).fillRect(1, 1, FICHA.w - 2, FICHA.h - 2);
    f.fillStyle(usada ? COL.grisOscuro : 0xfff2a0).fillRect(1, 1, FICHA.w - 2, 1);
    c.add([f, txt(e, FICHA.w / 2, 6, t, usada ? COL.gris : COL.oscuro).setOrigin(0.5, 0)]);
  }

  private dibujarFormula(): void {
    const e = this.a.escena;
    const c = this.cajaF!;
    c.removeAll(true);
    const trozos = trozosPlantilla(this.f.plantilla);
    const anchoHueco = (i: number, esc: number) => Math.max(anchoTexto(this.f.huecos[i], esc), 2 * CELDA_ANCHO * esc) + 4 * esc;
    const total = (esc: number) => trozos.reduce<number>((s, t) => s + (typeof t === 'number' ? anchoHueco(t, esc) : anchoTexto(t, esc)), 0);
    const esc = total(2) <= ANCHO - 20 ? 2 : 1;
    let x = (ANCHO - total(esc)) / 2;
    const y = esc === 2 ? 42 : 46;
    const alto = 9 * esc;
    for (const t of trozos) {
      if (typeof t !== 'number') {
        c.add(txt(e, x, y, t, COL.oscuro, esc));
        x += anchoTexto(t, esc);
        continue;
      }
      const w = anchoHueco(t, esc);
      if (this.llenos[t]) c.add(txt(e, x + 2 * esc, y, this.f.huecos[t], COL.verde, esc));
      else {
        const r = e.add.graphics();
        r.lineStyle(1, COL.azul);
        for (let dx = 1; dx < w - 2; dx += 4) { r.lineBetween(x + dx, y - 2, x + dx + 2, y - 2); r.lineBetween(x + dx, y + alto, x + dx + 2, y + alto); }
        r.lineBetween(x + 1, y - 2, x + 1, y + alto); r.lineBetween(x + w - 2, y - 2, x + w - 2, y + alto);
        c.add(r);
      }
      x += w;
    }
  }

  private contFicha(j: number): Phaser.GameObjects.Container {
    return this.capaF.find((o) => o instanceof Phaser.GameObjects.Container && o.getData('ficha') === j) as Phaser.GameObjects.Container;
  }

  private poner(j: number, demo = false): void {
    if (!demo && !this.a.enJuego()) return;
    if (this.usadas[j]) return;
    const e = this.a.escena;
    const h = huecoDeFicha(this.f.huecos, this.llenos, this.fichas[j]);
    const c = this.contFicha(j);
    if (h < 0) {
      this.a.bloquear();
      const r = this.a.guardar(e.add.rectangle(c.x, c.y, FICHA.w, FICHA.h, COL.rojo, 0.7).setOrigin(0, 0).setDepth(25));
      e.tweens.add({ targets: r, alpha: 0, duration: 500, onComplete: () => r.destroy() });
      e.tweens.add({ targets: c, x: c.x + 3, duration: 50, yoyo: true, repeat: 3 });
      return this.a.fallo(this.f.porque, 'rebote');
    }
    sfx.acierto();
    this.usadas[j] = true;
    this.llenos[h] = true;
    this.dibujarFicha(c, this.fichas[j], true);
    this.dibujarFormula();
    if (this.llenos.every(Boolean)) {
      this.a.bloquear();
      const r = this.a.guardar(e.add.rectangle(4, 30, ANCHO - 8, 40, COL.ok, 0.5).setOrigin(0, 0).setDepth(25));
      e.tweens.add({ targets: r, alpha: 0, duration: 500, onComplete: () => r.destroy() });
      if (demo) return;
      e.time.delayedCall(700, () => {
        this.k++;
        if (this.k >= this.mj.formulas.length) return this.a.ganado();
        this.montarFormula();
        this.a.reanudar();
      });
      return;
    }
    // el cursor salta a la siguiente ficha libre
    if (!demo) {
      this.saltar(1);
      this.a.refrescar();
    }
  }

  private saltar(d: number): void {
    const n = this.fichas.length;
    for (let p = 1; p <= n; p++) {
      const j = (this.sel + d * p + n * p) % n;
      if (!this.usadas[j]) { this.sel = j; return; }
    }
  }

  demo(listo: () => void): void {
    const e = this.a.escena;
    // el personaje monta la primera fórmula entera; tú haces las demás
    const orden = this.f.huecos.map((h, i) => this.fichas.findIndex((t, j) => t === h && this.f.huecos.slice(0, i).filter((x) => x === h).length === this.fichas.slice(0, j).filter((x) => x === h).length));
    orden.forEach((j, p) => {
      e.time.delayedCall(500 + p * 650, () => { this.sel = j; this.a.refrescar(); });
      e.time.delayedCall(800 + p * 650, () => this.poner(j, true));
    });
    e.time.delayedCall(800 + orden.length * 650 + 500, () => {
      this.k = this.mj.formulas.length > 1 ? 1 : 0;
      this.montarFormula();
      listo();
    });
  }

  controles(): void {
    if (pulsa('izquierda')) { this.saltar(-1); sfx.cursor(); this.a.refrescar(); }
    if (pulsa('derecha')) { this.saltar(1); sfx.cursor(); this.a.refrescar(); }
    if (pulsa('a')) this.poner(this.sel);
  }

  cursor(g: Phaser.GameObjects.Graphics): void {
    if (this.usadas[this.sel]) return;
    g.strokeRect(this.fichaX(this.sel) - 1, FICHA.y - 1, FICHA.w + 2, FICHA.h + 2);
  }
}

const INT = { x: 4, y: 20, w: 114, h: 42, gx: 4, gy: 4 };

class Intruso implements Modo {
  ayuda = '←→↑↓ mover · A: ¡sobra! · B salir';
  private r = 0;
  private items: string[] = [];
  private sel = 0;
  private conts: Phaser.GameObjects.Container[] = [];
  private mj: MinijuegoIntruso;
  private a: Anfitrion;
  constructor(mj: MinijuegoIntruso, a: Anfitrion) {
    this.mj = mj;
    this.a = a;
  }

  private pos(i: number): { x: number; y: number } {
    return { x: INT.x + (i % 2) * (INT.w + INT.gx), y: INT.y + Math.floor(i / 2) * (INT.h + INT.gy) };
  }

  montar(): void {
    this.r = 0;
    this.montarRonda();
  }

  private montarRonda(): void {
    const e = this.a.escena;
    this.conts.forEach((c) => c.destroy());
    const ronda = this.mj.rondas[this.r];
    this.items = barajar(ronda.items);
    this.sel = 0;
    this.conts = this.items.map((t, i) => {
      const { x, y } = this.pos(i);
      const c = this.a.guardar(e.add.container(x, y));
      const lineas = envolver(t, L.intrusoAncho).slice(0, L.intrusoLineas);
      c.add([caja(e, 0, 0, INT.w, INT.h, 'claro'), ...lineas.map((l, k) => txt(e, INT.w / 2, (lineas.length === 1 ? 17 : 12) + k * 10, l, COL.oscuro).setOrigin(0.5, 0))]);
      return c;
    });
    this.a.marcador(`${this.r + 1}/${this.mj.rondas.length}`);
  }

  private elegir(i: number, demo = false): void {
    if (!demo && !this.a.enJuego()) return;
    const e = this.a.escena;
    const ronda = this.mj.rondas[this.r];
    const c = this.conts[i];
    this.a.bloquear();
    if (this.items[i] !== ronda.intruso) {
      const r = this.a.guardar(e.add.rectangle(c.x, c.y, INT.w, INT.h, COL.rojo, 0.6).setOrigin(0, 0).setDepth(25));
      e.tweens.add({ targets: r, alpha: 0, duration: 500, onComplete: () => r.destroy() });
      e.tweens.add({ targets: c, x: c.x + 3, duration: 50, yoyo: true, repeat: 3 });
      return this.a.fallo(ronda.porque, 'rebote');
    }
    sfx.acierto();
    // el intruso sale volando; los otros tres se quedan en verde
    e.tweens.add({ targets: c, y: c.y - 12, alpha: 0, duration: 350, ease: 'Sine.easeIn' });
    this.conts.forEach((o, k) => {
      if (k === i) return;
      const r = this.a.guardar(e.add.rectangle(o.x, o.y, INT.w, INT.h, COL.ok, 0.35).setOrigin(0, 0).setDepth(25));
      e.tweens.add({ targets: r, alpha: 0, duration: 700, delay: 200, onComplete: () => r.destroy() });
    });
    e.time.delayedCall(500, () =>
      this.a.explicar(ronda.porque, () => {
        this.r++;
        if (this.r >= this.mj.rondas.length) return this.a.ganado();
        this.montarRonda();
        this.a.reanudar();
      }),
    );
  }

  demo(_listo: () => void): void {
    const e = this.a.escena;
    const i = this.items.indexOf(this.mj.rondas[0].intruso);
    e.time.delayedCall(500, () => { this.sel = i; this.a.refrescar(); });
    // tras la explicación de la primera ronda se juega directamente
    e.time.delayedCall(1100, () => this.elegir(i, true));
  }

  controles(): void {
    const mover = (d: number) => { this.sel = (this.sel + d + 4) % 4; sfx.cursor(); this.a.refrescar(); };
    if (pulsa('izquierda') || pulsa('derecha')) mover(this.sel % 2 ? -1 : 1);
    if (pulsa('arriba') || pulsa('abajo')) mover(this.sel < 2 ? 2 : -2);
    if (pulsa('a')) this.elegir(this.sel);
  }

  cursor(g: Phaser.GameObjects.Graphics): void {
    const { x, y } = this.pos(this.sel);
    g.strokeRect(x - 1, y - 1, INT.w + 2, INT.h + 2);
  }
}
