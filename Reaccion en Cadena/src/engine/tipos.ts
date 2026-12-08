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
  /** Rótulo del cartucho en la pantalla de arranque ("Cartucho 02"). */
  cartucho?: string;
  examen: { fecha: string; hora: string; numPreguntas: number; duracionMin: number };
  srs: { intervalos: number[]; acortarDesde: string; factorAcortado: number };
  turnoNoche: { nuevasPorDia: number };
  misiones: { vidas: number };
  /** Aciertos seguidos para dominar un concepto de práctica (por defecto 3). */
  practica?: { aciertosSeguidos: number };
  monedas: { porAcierto: number; costePista: number; inicial: number };
  /** Umbrales de color de la Ficha: <rojo = rojo, <naranja = naranja, <amarillo = amarillo, resto verde. */
  umbrales: { rojo: number; naranja: number; amarillo: number };
  /** Cuándo es fiable la nota predicha: respuestas totales y por unidad (por defecto 150 y 20). */
  notaFiable?: { respuestas: number; porUnidad: number };
  /** Preguntas mínimas por apartado (por defecto 4) y por introducción de bloque, el apartado sin punto (por defecto, igual). */
  cobertura?: { apartado: number; introduccion?: number };
  /** Aspectos que puede elegir el jugador al crear su personaje. */
  aspectosJugador: { nombre: string; femenino: boolean; apariencia: Apariencia }[];
  unidades: Unidad[];
  /** Textos de interfaz propios de esta asignatura (título de game over, etc.). */
  textos: Record<string, string>;
  /** Líneas de los créditos (se ven al vencer al jefe). */
  creditos?: string[];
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
  /** concepto | dato | calculo | caso | nomenclatura */
  tipo?: 'concepto' | 'dato' | 'calculo' | 'caso' | 'nomenclatura';
  /** El error típico que reflejan los distractores. */
  error_tipico?: string;
  /** Solo en preguntas de cálculo: la fórmula que se usa (enlaza con «Fórmulas de Oro»). */
  formula?: string;
  /** Solo en preguntas de cálculo: datos y operación para recalcular la respuesta (test y validador). */
  calculo?: CalculoPregunta;
}

export interface CalculoPregunta {
  /** Datos del enunciado con nombre (en las unidades que usa la operación). */
  datos: Record<string, number>;
  /** Operación con esos nombres, p. ej. "m / M * NA". */
  expr: string;
  /** Opcional: valor de cada opción cuando el texto no es un número (null = distractor de otro tipo). */
  valores?: (number | null)[];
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

export interface ParametrosJefe {
  inicio: number;
  maximo: number;
  /** Cuánto baja la temperatura con cada acierto. */
  acierto: number;
  /** Cuánto sube con cada fallo. */
  fallo: number;
  /** Cuántas de las preguntas de la fase son de cálculo (el resto, no). */
  calculos?: number;
  /** Las preguntas de cálculo ofrecen la calculadora del juego (tecla B). */
  calculadora?: boolean;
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
  /** Combate contra el jefe: en vez de matraces hay una barra de temperatura. Cada acierto enfría
   *  y cada fallo calienta; al llegar al máximo, «fuga térmica» y se repite la fase. */
  jefe?: ParametrosJefe;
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
  /** Colocar (mecánica clásica): destinos y objetos. Vacíos si el concepto usa una `mecanica`. */
  destinos: { id: string; texto: string }[];
  objetos: ObjetoPractica[];
  /** Mecánica nueva (Calcular, Construir, Ajustar, Valorar, Trazar diagrama) en lugar de colocar objetos. */
  mecanica?: Mecanica;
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

// ---------------- Mecánicas nuevas (Cartucho 02) ----------------
// Genéricas: no saben nada de química; todo lo concreto viene del contenido.
// Cada mecánica tiene varias rondas; se domina con N rondas SEGUIDAS sin fallos (y todas hechas
// al menos una vez), igual que colocar objetos. Al fallar no se pierde nada: Tubi explica.

/** Calcular: (a) fórmula, (b) cada dato a su hueco, (c) convertir unidades, (d) calculadora, (e) resultado. */
export interface MecCalcular {
  tipo: 'calcular';
  /** Conversiones de unidades que se ofrecen. `expr` usa x como el valor: "x/1000", "x+273.15". */
  conversiones: { de: string; a: string; texto: string; expr: string }[];
  rondas: ProblemaCalculo[];
}

export interface ProblemaCalculo {
  /** Encargo (máx. 3 líneas). */
  enunciado: string;
  /** Fórmulas entre las que elegir (3-4). */
  formulas: string[];
  correcta: number;
  porqueFormula: string;
  /** Huecos de la fórmula correcta: variable de `expr`, cómo se ve, su unidad y qué dato va (índice en `datos`). */
  huecos: { variable: string; texto: string; unidad: string; dato: number }[];
  /** Expresión de la fórmula correcta con las variables de los huecos: "M*V*Mr". */
  expr: string;
  /** Datos del enunciado (puede sobrar alguno). `valor` en la unidad `unidad`. */
  datos: { texto: string; valor: number; unidad: string }[];
  /** Resultados: uno con `ok` y su `valor` (lo comprueba el validador); los demás, errores típicos. */
  resultados: { texto: string; ok?: boolean; valor?: number; porque?: string }[];
}

/** Construir: montar un nombre, una fórmula o una configuración con bloques. */
export interface MecConstruir {
  tipo: 'construir';
  rondas: {
    /** Qué hay que construir: "Nombre de Stock". */
    pide: string;
    /** A partir de qué: "CuO". */
    de: string;
    /** Bloques correctos, en orden. */
    piezas: string[];
    /** Cómo se unen los bloques al mostrarlos ("" o " "). */
    union?: string;
    /** Bloques trampa con la explicación de Tubi. */
    trampas: { pieza: string; porque: string }[];
    /** Explicación si se pone un bloque correcto fuera de su sitio. */
    porqueOrden: string;
  }[];
}

/** Ajustar: ruedas de coeficientes y contador de átomos (o de electrones: elemento "e⁻"). */
export interface MecAjustar {
  tipo: 'ajustar';
  /** Coeficiente máximo de las ruedas. */
  maximo?: number;
  rondas: {
    reactivos: EspecieAjuste[];
    productos: EspecieAjuste[];
    /** Coeficientes mínimos correctos, reactivos y después productos. */
    solucion: number[];
    /** Consejo de Tubi si falla (1-2 líneas). */
    consejo: string;
  }[];
}

export interface EspecieAjuste {
  formula: string;
  atomos: Record<string, number>;
}

/** Valorar: bureta en tiempo real, indicador, menisco y cálculo final. */
export interface MecValorar {
  tipo: 'valorar';
  /** Lo que lleva la bureta y lo que hay en el matraz. */
  valorante: string;
  /** Capacidad de la bureta (mL), volumen de una gota (mL) y caudal rápido (mL/s). */
  bureta: number;
  gota: number;
  rapido: number;
  indicador: { nombre: string; antes: string; despues: string };
  /** Tubi al parar antes del viraje, al pasarse del punto final y al leer mal el menisco. */
  porqueAntes: string;
  porquePasado: string;
  porqueMenisco: string;
  calculo: {
    pregunta: string;
    /** Expresión del resultado; `V` = volumen gastado leído (mL) + las variables de `datos`. */
    expr: string;
    unidad: string;
    decimales: number;
    errores: { expr: string; porque: string }[];
  };
  rondas: {
    /** Lo que hay en el matraz (máx. 2 líneas). */
    muestra: string;
    /** Volumen del punto de equivalencia (mL). */
    veq: number;
    /** Datos para el cálculo: { m: 0.2042, Mr: 204.2 }. */
    datos: Record<string, number>;
  }[];
}

/** Trazar diagrama: un BFD/PFD/P&ID dibujado con símbolos y tareas de señalar o elegir. */
export interface MecTrazar {
  tipo: 'trazar';
  diagrama: DiagramaProceso;
  rondas: TareaDiagrama[];
}

export type SimboloEquipo =
  | 'reactor' | 'reactor_tubular' | 'intercambiador' | 'bomba' | 'compresor' | 'columna' | 'deposito'
  | 'valvula' | 'valvula_control' | 'valvula_seguridad' | 'instrumento' | 'bloque' | 'entrada' | 'salida';

export interface DiagramaProceso {
  /** Título del plano ("P&ID · R-101"). */
  titulo: string;
  /** Equipos: posición en píxeles dentro del plano (240×~100). */
  nodos: { id: string; simbolo: SimboloEquipo; x: number; y: number; codigo: string; /** El código no se ve hasta acertar. */ oculto?: boolean; /** Instrumentos: campo | panel | dcs. */ ubicacion?: 'campo' | 'panel' | 'dcs'; /** Dónde va el código (por defecto, abajo). */ etiqueta?: 'abajo' | 'arriba' | 'izquierda' | 'derecha' }[];
  /** Corrientes de proceso (continuas) o de señal (eléctrica, neumática, bus). */
  corrientes: { id: string; de: string; a: string; tipo?: 'proceso' | 'electrica' | 'neumatica' | 'bus'; codigo?: string }[];
}

export type TareaDiagrama =
  | { tipo: 'senalar'; pregunta: string; que: 'nodo' | 'corriente'; correcta: string; porque: string }
  | { tipo: 'elegir'; pregunta: string; resalta?: string; opciones: string[]; correcta: number; porque: string };

export type Mecanica = MecCalcular | MecConstruir | MecAjustar | MecValorar | MecTrazar;
