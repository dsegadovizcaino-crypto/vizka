// Pantalla de arranque: genera las texturas, espera un toque (para poder sonar)
// y muestra el logo VIZKA: las letras caen como bloques y la K llega la última con un destello verde.
import Phaser from 'phaser';
import { generarTexturas } from '../texturas.ts';
import { contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { ANCHO, COL, txt } from '../ui/ui.ts';
import { limpiarPulsaciones, pulsa } from '../systems/input.ts';
import { desbloquearAudio, sfx } from '../systems/audio.ts';

export class Arranque extends Phaser.Scene {
  private fase: 'esperando' | 'logo' | 'saliendo' = 'esperando';
  private aviso?: Phaser.GameObjects.BitmapText;

  constructor() {
    super(ESC.arranque);
  }

  create(): void {
    generarTexturas(this);
    this.cameras.main.setBackgroundColor(COL.oscuro);
    this.fase = 'esperando';
    limpiarPulsaciones();
    const msg = 'Pulsa una tecla o toca';
    this.aviso = txt(this, ANCHO / 2, 76, msg, COL.crema).setOrigin(0.5, 0);
    this.tweens.add({ targets: this.aviso, alpha: 0.2, duration: 600, yoyo: true, repeat: -1 });
    this.input.on('pointerdown', () => {
      if (this.fase === 'esperando') this.empezarLogo();
      else if (this.fase === 'logo') this.salir();
    });
  }

  private empezarLogo(): void {
    if (this.fase !== 'esperando') return;
    desbloquearAudio();
    this.fase = 'logo';
    this.aviso?.destroy();
    limpiarPulsaciones();
    // Orden de caída: V, I, Z, A y por último la K.
    const palabra = ['V', 'I', 'Z', 'K', 'A'];
    const anchoLetra = 26, hueco = 4;
    const total = palabra.length * anchoLetra + (palabra.length - 1) * hueco;
    const x0 = (ANCHO - total) / 2;
    const orden = ['V', 'I', 'Z', 'A', 'K'];
    palabra.forEach((l, i) => {
      const img = this.add.image(x0 + i * (anchoLetra + hueco), -40, `logo:${l}`).setOrigin(0, 0);
      const turno = orden.indexOf(l);
      this.tweens.add({
        targets: img,
        y: 52,
        delay: 150 + turno * 230,
        duration: 260,
        ease: 'Bounce.easeOut',
        onComplete: () => {
          if (l !== 'K') {
            sfx.bloque();
            return;
          }
          sfx.logo();
          this.cameras.main.flash(260, 46, 158, 91);
          this.tweens.add({ targets: img, scale: { from: 1.15, to: 1 }, duration: 220 });
          const lema = txt(this, ANCHO / 2, 96, 'juegos retro de aprendizaje', COL.gris).setOrigin(0.5, 0).setAlpha(0);
          this.tweens.add({ targets: lema, alpha: 1, duration: 300 });
          const cartucho = contenido().config.cartucho;
          if (cartucho) {
            const r = txt(this, ANCHO / 2, 112, cartucho, COL.verdeClaro).setOrigin(0.5, 0).setAlpha(0);
            this.tweens.add({ targets: r, alpha: 1, duration: 300, delay: 250 });
          }
          this.time.delayedCall(cartucho ? 1500 : 800, () => this.salir());
        },
      });
    });
  }

  private salir(): void {
    if (this.fase === 'saliendo') return;
    this.fase = 'saliendo';
    this.cameras.main.fadeOut(250, 20, 20, 28);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(ESC.titulo));
  }

  update(): void {
    const algo = pulsa('a') || pulsa('b') || pulsa('arriba') || pulsa('abajo') || pulsa('izquierda') || pulsa('derecha');
    if (!algo) return;
    if (this.fase === 'esperando') this.empezarLogo();
    else if (this.fase === 'logo') this.salir(); // saltar el logo
  }
}
