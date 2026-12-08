// ÚNICO punto del código que nombra la asignatura. Para hacer el juego de otra asignatura,
// crea content/<otra>/ con los mismos archivos y cambia estas rutas.
import config from '../content/fisicoquimica/config.json';
import preguntas from '../content/fisicoquimica/preguntas.json';
import practicas from '../content/fisicoquimica/practicas.json';
import dialogos from '../content/fisicoquimica/dialogos.json';
import niveles from '../content/fisicoquimica/niveles.json';
import cifras from '../content/fisicoquimica/cifras.json';
import formulas from '../content/fisicoquimica/formulas.json';
import expedientes from '../content/fisicoquimica/expedientes.json';
import minijuegosB1 from '../content/fisicoquimica/minijuegos/banco1.json';
import minijuegosB2 from '../content/fisicoquimica/minijuegos/banco2.json';
import minijuegosB3 from '../content/fisicoquimica/minijuegos/banco3.json';
import minijuegosB4 from '../content/fisicoquimica/minijuegos/banco4.json';
import minijuegosB5 from '../content/fisicoquimica/minijuegos/banco5.json';
import minijuegosB6 from '../content/fisicoquimica/minijuegos/banco6.json';
import labQc from '../content/fisicoquimica/mapas/lab_qc.json';
import salaB1 from '../content/fisicoquimica/mapas/sala_b1.json';
import salaB2 from '../content/fisicoquimica/mapas/sala_b2.json';
import salaB3 from '../content/fisicoquimica/mapas/sala_b3.json';
import salaB4 from '../content/fisicoquimica/mapas/sala_b4.json';
import salaB5 from '../content/fisicoquimica/mapas/sala_b5.json';
import salaB6 from '../content/fisicoquimica/mapas/sala_b6.json';
import salaEnac from '../content/fisicoquimica/mapas/sala_enac.json';
import type { Contenido } from './engine/tipos.ts';

export const contenidoActivo = {
  config,
  preguntas,
  practicas: practicas.conceptos,
  minijuegos: [...minijuegosB1.minijuegos, ...minijuegosB2.minijuegos, ...minijuegosB3.minijuegos, ...minijuegosB4.minijuegos, ...minijuegosB5.minijuegos, ...minijuegosB6.minijuegos],
  cifras: cifras.cifras,
  formulas: formulas.formulas,
  expedientes: expedientes.expedientes,
  personajes: dialogos.personajes,
  dialogos: dialogos.dialogos,
  niveles,
  mapas: { lab_qc: labQc, sala_b1: salaB1, sala_b2: salaB2, sala_b3: salaB3, sala_b4: salaB4, sala_b5: salaB5, sala_b6: salaB6, sala_enac: salaEnac },
  mapaInicial: 'lab_qc',
} as unknown as Contenido;
