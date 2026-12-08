// ÚNICO punto del código que nombra la asignatura. Para hacer el juego de otra asignatura,
// crea content/<otra>/ con los mismos archivos y cambia estas rutas.
import config from '../content/quimica/config.json';
import preguntas from '../content/quimica/preguntas.json';
import practicas from '../content/quimica/practicas.json';
import dialogos from '../content/quimica/dialogos.json';
import niveles from '../content/quimica/niveles.json';
import cifras from '../content/quimica/cifras.json';
import minijuegosZ1 from '../content/quimica/minijuegos/zona1.json';
import minijuegosZ2 from '../content/quimica/minijuegos/zona2.json';
import minijuegosZ3 from '../content/quimica/minijuegos/zona3.json';
import minijuegosZ4 from '../content/quimica/minijuegos/zona4.json';
import minijuegosZ5 from '../content/quimica/minijuegos/zona5.json';
import explanada from '../content/quimica/mapas/explanada.json';
import labInorganica from '../content/quimica/mapas/lab_inorganica.json';
import labOrganica from '../content/quimica/mapas/lab_organica.json';
import labDisoluciones from '../content/quimica/mapas/lab_disoluciones.json';
import labReacciones from '../content/quimica/mapas/lab_reacciones.json';
import labControl from '../content/quimica/mapas/lab_control.json';
import torreReactor from '../content/quimica/mapas/torre_reactor.json';
import type { Contenido } from './engine/tipos.ts';

export const contenidoActivo = {
  config,
  preguntas,
  practicas: practicas.conceptos,
  minijuegos: [...minijuegosZ1.minijuegos, ...minijuegosZ2.minijuegos, ...minijuegosZ3.minijuegos, ...minijuegosZ4.minijuegos, ...minijuegosZ5.minijuegos],
  cifras: cifras.cifras,
  personajes: dialogos.personajes,
  dialogos: dialogos.dialogos,
  niveles,
  mapas: { explanada, lab_inorganica: labInorganica, lab_organica: labOrganica, lab_disoluciones: labDisoluciones, lab_reacciones: labReacciones, lab_control: labControl, torre_reactor: torreReactor },
  mapaInicial: 'explanada',
} as unknown as Contenido;
