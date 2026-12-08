// Turno de noche: repaso diario con lo que toca según Leitner + preguntas nuevas.
import Phaser from 'phaser';
import { musica } from '../systems/musica.ts';
import { barajar, contenido } from '../contenido.ts';
import { ESC } from '../escenas.ts';
import { partida, preguntaEnsenada } from '../partida.ts';
import { sesionTurnoNoche } from '../systems/srs.ts';
import { rachaVigente } from '../systems/stats.ts';
import { hoy } from '../systems/fechas.ts';
import { limpiarPulsaciones } from '../systems/input.ts';
import { ALTO, ANCHO, caja, COL, Menu, txt } from '../ui/ui.ts';

export class TurnoNoche extends Phaser.Scene {
  private menu?: Menu;
  private volver: string = ESC.mundo;

  constructor() {
    super(ESC.turnoNoche);
  }

  init(d: { volver?: string }): void {
    this.volver = d.volver ?? ESC.mundo;
  }

  create(): void {
    musica('noche');
    limpiarPulsaciones();
    const c = contenido();
    const s = partida();
    const fecha = hoy();
    // Solo preguntas de cosas que ya has practicado: nunca algo que el juego no te haya enseñado.
    const ses = sesionTurnoNoche(c.preguntas.map((p) => p.id).filter(preguntaEnsenada), s.srs, fecha, c.config.turnoNoche.nuevasPorDia);
    const total = ses.repaso.length + ses.nuevas.length;
    const racha = rachaVigente(s.racha, fecha);
    const hechoHoy = s.racha.ultimoDia === fecha;

    this.cameras.main.fadeIn(300, 5, 8, 20);
    this.add.image(0, 0, 'estanterias').setOrigin(0, 0);
    const luz = this.add.image(0, 0, 'linterna').setOrigin(0, 0);
    this.tweens.add({ targets: luz, x: { from: -6, to: 6 }, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    txt(this, ANCHO / 2, 8, c.config.textos.turnoNoche.toUpperCase(), COL.oro, 2).setOrigin(0.5, 0).setDropShadow(1, 1, COL.oscuro, 1);
    const [a, m, d] = fecha.split('-');
    caja(this, 20, 34, ANCHO - 40, 78, 'oscuro');
    const lineas = [
      `Noche del ${d}/${m}/${a}`,
      `Repaso que toca hoy: ${ses.repaso.length}`,
      `Preguntas nuevas: ${ses.nuevas.length}`,
      `Racha: ${racha} día${racha === 1 ? '' : 's'} (mejor: ${s.racha.mejor})`,
      hechoHoy ? 'Hoy ya has hecho tu turno. ¡Bien!' : 'Unos 10-15 minutos al día.',
    ];
    lineas.forEach((l, i) => txt(this, 30, 42 + i * 13, l, i === 0 ? COL.oro : COL.crema));

    const opciones = total ? ['Empezar el turno', 'Volver'] : ['Volver'];
    if (!total) txt(this, ANCHO / 2, 116, Object.keys(s.srs).length ? 'Todo al día. ¡Vuelve mañana!' : 'Primero practica en una misión.', COL.verdeClaro).setOrigin(0.5, 0);
    caja(this, 60, ALTO - 34, 120, opciones.length * 12 + 10, 'claro');
    this.menu = new Menu(this, 68, ALTO - 28, opciones, {
      alElegir: (i) => {
        if (opciones[i] === 'Volver') return void this.scene.start(this.volver);
        const ids = [...ses.repaso, ...barajar(ses.nuevas)];
        this.scene.start(ESC.pregunta, { ids, modo: 'noche', titulo: c.config.textos.turnoNoche, volver: this.volver });
      },
      alCancelar: () => this.scene.start(this.volver),
    });
  }

  update(): void {
    this.menu?.actualizar();
  }
}
