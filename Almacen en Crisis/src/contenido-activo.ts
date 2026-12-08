// ÚNICO punto del código que nombra la asignatura. Para hacer el juego de otra asignatura,
// crea content/<otra>/ con los mismos archivos y cambia estas rutas.
import config from '../content/almacenamiento/config.json';
import preguntas from '../content/almacenamiento/preguntas.json';
import practicas from '../content/almacenamiento/practicas.json';
import dialogos from '../content/almacenamiento/dialogos.json';
import niveles from '../content/almacenamiento/niveles.json';
import cifras from '../content/almacenamiento/cifras.json';
import minijuegosZona1 from '../content/almacenamiento/minijuegos/zona1.json';
import patio from '../content/almacenamiento/mapas/patio.json';
import almacen from '../content/almacenamiento/mapas/almacen.json';
import sala from '../content/almacenamiento/mapas/sala.json';
import muelle from '../content/almacenamiento/mapas/muelle.json';
import oficina from '../content/almacenamiento/mapas/oficina.json';
import taller from '../content/almacenamiento/mapas/taller.json';
import torre from '../content/almacenamiento/mapas/torre.json';
import type { Contenido } from './engine/tipos.ts';

export const contenidoActivo = {
  config,
  preguntas,
  practicas: practicas.conceptos,
  minijuegos: [...minijuegosZona1.minijuegos],
  cifras: cifras.cifras,
  personajes: dialogos.personajes,
  dialogos: dialogos.dialogos,
  niveles,
  mapas: { patio, almacen, sala, muelle, oficina, taller, torre },
  mapaInicial: 'patio',
} as unknown as Contenido;
