// Orden de una misión: práctica → minijuegos → preguntas. Cada escena llama aquí al terminar
// su parte para saber cuál viene después.
import type Phaser from 'phaser';
import { contenido } from './contenido.ts';
import { ESC } from './escenas.ts';
import { minijuegosPendientes } from './minijuegos.ts';
import { partida } from './partida.ts';

/** Tras la práctica: los minijuegos que falten y después las preguntas de la misión. */
export function irAPreguntas(scene: Phaser.Scene, mision: string, volver: string, repasar = false): void {
  const c = contenido();
  const m = c.niveles.misiones.find((x) => x.id === mision);
  const pendientes = m ? minijuegosPendientes(c, m, partida().flags, repasar) : [];
  if (pendientes.length) scene.scene.start(ESC.minijuego, { ids: pendientes, mision, volver });
  else scene.scene.start(ESC.pregunta, { mision, modo: 'historia', volver });
}
