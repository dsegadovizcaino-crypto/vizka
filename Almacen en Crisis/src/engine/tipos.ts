// Tipos del contenido de una asignatura. El motor solo conoce estas formas;
// los datos concretos viven en content/<asignatura>/*.json.
import type { Apariencia, Dir } from '../art/personajes.ts';

export type { Apariencia, Dir };

export interface Apartado {
  id: string; // "3.1"
  titulo: string;
}

export interface Unidad {
  num: number;
  nombre: string;
  peso: number; // % del examen
  objetivo?: number; // nº de preguntas objetivo (GDD §4.1)
  apartados: Apartado[];
}

export interface ConfigAsignatura {
  id: string;
  asignatura: string;
  titulo: string;
  presenta: string;
  examen: { fecha: string; hora: string; numPreguntas: number; duracionMin: number };
  srs: { intervalos: number[]; acortarDesde: string; factorAcortado: number };
  turnoNoche: { nuevasPorDia: number };
  misiones: { vidas: number };
  /** Aciertos seguidos para dominar un concepto de práctica (por defecto 3). */
  practica?: { aciertosSeguidos: number };
  monedas: { porAcierto: number; costePista: number; inicial: number };
  /** Umbrales de color de la Ficha: <rojo = rojo, <naranja = naranja, <amarillo = amarillo, resto verde. */
  umbrales: { rojo: number; naranja: number; amarillo: number };
  /** Aspectos que puede elegir el jugador al crear su personaje. */
  aspectosJugador: { nombre: string; femenino: boolean; apariencia: Apariencia }[];
  unidades: Unidad[];
  /** Textos de interfaz propios de esta asignatura (título de game over, etc.). */
  textos: Record<string, string>;
}

export interface Pregunta {
  id: string;
  unidad: number;
  apartado: string;
  tema: string;
  dificultad: 1 | 2 | 3;
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
  trampa?: string;
  origen: string;
  mision?: string;
}

export interface LineaDialogo {
  quien: string; // id de personaje, "jugador" o "narrador"
  texto: string;
}

export interface Dialogo {
  lineas: LineaDialogo[];
  /** Pregunta final con opciones; cada opción puede lanzar una acción. */
  eleccion?: { opciones: { texto: string; accion?: string }[] };
  /** Acción al terminar (si no hay elección). */
  accion?: string;
}

export interface Personaje {
  nombre: string;
  apariencia: Apariencia;
}

export interface NpcMapa {
  id: string;
  personaje: string;
  x: number;
  y: number;
  dir: Dir;
  /** Solo aparece si se cumple esta condición. */
  si?: string;
  /** Se usa el primer diálogo cuya condición se cumpla. */
  dialogos: { si?: string; id: string }[];
}

export interface ObjetoMapa {
  x: number;
  y: number;
  dialogo?: string;
  /** Puertas: lleva a otro mapa (si se cumple "si", o siempre si no hay "si"). */
  destino?: { mapa: string; x: number; y: number; dir: Dir };
  si?: string;
  /** Diálogo distinto cuando se cumple una condición. */
  alternativa?: { si: string; dialogo: string };
  /** Carteles: muestra una "?" encima hasta que se lee. */
  marca?: boolean;
}

export interface Mapa {
  id: string;
  nombre: string;
  tiles: string[];
  leyenda: Record<string, string>;
  inicio: { x: number; y: number; dir: Dir };
  npcs: NpcMapa[];
  carteles: ObjetoMapa[];
  puertas: ObjetoMapa[];
  etiquetas: { x: number; y: number; texto: string }[];
  /** El mapa está a oscuras y se va iluminando al completar estas misiones. */
  oscuridad?: { maximo: number; misiones: string[] };
  /**
   * Inspección contrarreloj: hay que leer todos los carteles cuyo diálogo empieza por `prefijo`
   * en `segundos` (el reloj se para mientras se lee). Solo cuenta cuando se cumple `si`; antes,
   * esos carteles no se ven. Si se acaba el tiempo, vuelven a su sitio y sale `dialogoTiempo`.
   */
  /** Tema de música del motor (ver TEMAS en systems/musica.ts). */
  musica?: string;
  contrarreloj?: { prefijo: string; segundos: number; si: string; dialogoTiempo: string };
}

export interface SeleccionPreguntas {
  unidad?: number;
  /** Varias unidades a la vez (por ejemplo, las fases del jefe final). */
  unidades?: number[];
  apartados?: string[];
  ids?: string[];
  max?: number;
}

export interface Mision {
  id: string;
  nombre: string;
  preguntas: SeleccionPreguntas;
  vidas?: number;
  recompensa?: number;
  /** Si existe, no hay matraces: se supera con este porcentaje de aciertos (0-1). */
  aprobado?: number;
  /** Modo examen (Auditoría final): preguntas de todas las unidades según su peso, cronómetro,
   *  sin pistas, sin matraces y sin explicaciones hasta el final. */
  examen?: boolean;
  /** Marca (flag) que se gana al superarla, por ejemplo un sello. */
  premio?: string;
  /** Conceptos que se practican (ver, probar, fallar sin castigo) ANTES de sus preguntas. */
  practica?: string[];
  /** Minijuegos que se juegan después de la práctica y antes de las preguntas (ids de minijuegos/). */
  minijuegos?: string[];
}

/** Partes comunes de un minijuego: un personaje lo presenta y resuelve el primer paso (VER). */
interface MinijuegoBase {
  id: string;
  titulo: string;
  /** Personaje que lo presenta y hace la demostración. */
  quien: string;
  /** Frase de presentación (máx. 2 líneas). */
  intro: string;
  /** Frase al terminar (máx. 2 líneas). */
  fin: string;
}

/** Cartas de memoria: emparejar cada `a` con su `b` (máx. 6 parejas). */
export interface MinijuegoMemoria extends MinijuegoBase {
  tipo: 'memoria';
  parejas: { a: string; b: string }[];
}

/** Ordenar pasos: se eligen de uno en uno en su orden correcto (máx. 6). */
export interface MinijuegoOrdenar extends MinijuegoBase {
  tipo: 'ordenar';
  pasos: { texto: string; porque: string }[];
}

/** Encargos: para cada caso se elige la opción correcta (tienda, obra, "¿dónde va?"). */
export interface MinijuegoElegir extends MinijuegoBase {
  tipo: 'elegir';
  /** Catálogo común: cada caso muestra la correcta y 3 más de aquí (si el caso no trae las suyas). */
  opciones?: string[];
  casos: { texto: string; icono: string; correcta: string; opciones?: string[]; porque: string }[];
}

export type Minijuego = MinijuegoMemoria | MinijuegoOrdenar | MinijuegoElegir;

/** «Cifras de Oro»: un número clave del temario; se gana acertando sus preguntas 3 veces seguidas. */
export interface Cifra {
  id: string;
  unidad: number;
  /** El número tal cual (máx. 10 caracteres): "50 L". */
  cifra: string;
  /** A qué se refiere (máx. 25 caracteres). */
  texto: string;
  preguntas: string[];
}

/** Estilo visual de los destinos de una práctica (mecánicas del GDD §3.2). */
export type EstiloPractica = 'balda' | 'sello' | 'boton';
/** Consecuencia visual al equivocarse en la práctica (nunca quita vidas). */
export type FalloPractica = 'humo' | 'alarma' | 'rebote';

export interface ObjetoPractica {
  /** Lo que el jugador tiene en la mano (máx. 3 líneas cortas). */
  texto: string;
  icono: string;
  /** id del destino correcto. */
  destino: string;
  /** Lo que explica Tubi si se coloca mal (1-2 líneas). */
  porque: string;
  fallo?: FalloPractica;
}

export interface Concepto {
  id: string;
  unidad: number;
  apartado: string;
  nombre: string;
  estilo: EstiloPractica;
  fallo?: FalloPractica;
  /** VER: un personaje lo hace una vez con el primer objeto, con una frase. */
  demo: { quien: string; texto: string };
  destinos: { id: string; texto: string }[];
  objetos: ObjetoPractica[];
  /** ENTENDER: la ficha del Manual que se desbloquea (máx. 4 líneas). */
  ficha: { titulo: string; lineas: string[] };
  /** DEMOSTRAR: preguntas del banco que este concepto enseña. */
  preguntas: string[];
}

export interface Zona {
  id: string;
  nombre: string;
  unidad: number;
  misiones: string[];
}

export interface Niveles {
  zonas: Zona[];
  misiones: Mision[];
}

export interface Contenido {
  config: ConfigAsignatura;
  preguntas: Pregunta[];
  practicas: Concepto[];
  minijuegos?: Minijuego[];
  cifras?: Cifra[];
  personajes: Record<string, Personaje>;
  dialogos: Record<string, Dialogo>;
  niveles: Niveles;
  mapas: Record<string, Mapa>;
  mapaInicial: string;
}
