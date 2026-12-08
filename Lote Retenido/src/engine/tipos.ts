// Tipos del contenido de una asignatura. El motor solo conoce estas formas;
// los datos concretos viven en content/<asignatura>/*.json.
import type { Apariencia, Dir } from '../art/personajes.ts';
import type { Tema } from './systems/musica.ts';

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
  /** Fachada del fondo del título: 3 filas de 15 nombres de tile (si falta, las casas del Cartucho 01). */
  fondoTitulo?: string[][];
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
  /** Condición para que el menú ofrezca la «Auditoría final» (misión AUD). Por defecto, "flag:sello_5". */
  auditoriaSi?: string;
  /** Música propia de la asignatura: temas nuevos o que sustituyen a los del motor por nombre (formato de `Tema`). */
  musica?: Record<string, Tema>;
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
  eleccion?: { opciones: { texto: string; accion?: string; /** Solo se ve si se cumple esta condición. */ si?: string }[] };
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
  /** Sin pistas de Tubi (como en una auditoría). */
  sinPistas?: boolean;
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

/** Clasificar: cada tarjeta se lleva a su cubeta (2 o 3 grupos, de 4 a 8 tarjetas). */
export interface MinijuegoClasificar extends MinijuegoBase {
  tipo: 'clasificar';
  /** Nombre de cada cubeta (máx. 11 letras). */
  grupos: string[];
  /** `grupo` es la posición de su cubeta en `grupos`. */
  items: { texto: string; grupo: number; porque: string }[];
}

/** Monta la fórmula: se rellenan los huecos «_» de la plantilla con fichas (sobran los señuelos). */
export interface MinijuegoFormula extends MinijuegoBase {
  tipo: 'formula';
  formulas: {
    /** Qué se calcula (una línea): «Descenso crioscópico». */
    nombre: string;
    /** La fórmula con «_» en cada hueco: «ΔT = _ · _». */
    plantilla: string;
    /** La ficha de cada hueco, en orden. */
    huecos: string[];
    /** Fichas que no van (1 a 3). */
    senuelos: string[];
    porque: string;
  }[];
}

/** El intruso: de 4 tarjetas, una no pertenece al grupo; `porque` lo explica al acertar y al fallar. */
export interface MinijuegoIntruso extends MinijuegoBase {
  tipo: 'intruso';
  rondas: { items: string[]; intruso: string; porque: string }[];
}

export type Minijuego = MinijuegoMemoria | MinijuegoOrdenar | MinijuegoElegir | MinijuegoClasificar | MinijuegoFormula | MinijuegoIntruso;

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

/** «Fórmulas de Oro»: una fórmula del temario; se gana igual que una cifra (3 aciertos seguidos). */
export interface FormulaOro {
  id: string;
  unidad: number;
  /** La fórmula (máx. 22 caracteres): "ν = C · t". */
  formula: string;
  /** Qué calcula (máx. 13 caracteres). */
  texto: string;
  preguntas: string[];
}

/** «Expediente contradictorio»: el temario dice una cosa y el juego enseña otra (o lo explica). */
export interface Expediente {
  id: string;
  /** Título corto (máx. 26 caracteres). */
  titulo: string;
  /** Lo que dice el temario (máx. 3 líneas de 36). */
  temario: string;
  /** Lo que enseña el juego (máx. 3 líneas de 36). */
  juego: string;
  /** Condición para desbloquearlo (por ejemplo, la misión donde se ve). */
  si?: string;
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
  /** Mecánica nueva (Calcular, Construir, Ajustar, Valorar, Trazar diagrama, Medir) en lugar de colocar objetos. */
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
  formulas?: FormulaOro[];
  expedientes?: Expediente[];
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

/** Medir: escena con varios modos (el campo `modo` los distingue). */
export type MecMedir = MecMedirMeseta | MecMedirCrono | MecMedirAlinear | MecMedirIgualar;

/** Pregunta que sigue a una lectura bien hecha (Medir alinear/igualar). La primera opción es la buena. */
export interface PreguntaLectura {
  /** Máx. 2 líneas de 38. */
  pregunta: string;
  /** 2–4 opciones; la primera es la correcta (se barajan al mostrarlas). */
  opciones: string[];
  /** Tubi, si se elige mal (2 líneas). */
  porque: string;
}

/**
 * Medir (modo «alinear»): un campo circular con un borde claro/oscuro y una franja de color en el borde.
 * Con ↑↓ se quita la franja (compensador) y con ←→ se lleva el borde a la cruz. A lee el valor; después
 * llega una pregunta sobre esa lectura.
 */
export interface MecMedirAlinear {
  tipo: 'medir';
  modo: 'alinear';
  /** Cómo se escribe lo que se lee ("nD") y cifras decimales. */
  magnitud: string;
  decimales: number;
  /** Tubi: pulsar con la franja de color · con el borde fuera de la cruz. */
  porqueFranja: string;
  porqueCruz: string;
  rondas: (PreguntaLectura & {
    situacion: string;
    /** Lo que se lee al alinear bien. */
    valor: number;
    /** Pasos del compensador hasta quitar la franja (entero, ≠ 0, de −5 a 5). */
    franja: number;
    /** Píxeles del borde a la cruz al empezar (de −40 a 40, al menos 8). */
    borde: number;
  })[];
}

/**
 * Medir (modo «igualar»): dos semicampos de luz. Con ←→ se gira el analizador y se pulsa A cuando los dos
 * se ven igual de oscuros (en la penumbra). Igual de brillantes no vale: es el punto falso. La lectura lleva
 * signo; después llega una pregunta sobre ella.
 */
export interface MecMedirIgualar {
  tipo: 'medir';
  modo: 'igualar';
  /** "α", su unidad ("°") y cifras decimales. */
  magnitud: string;
  unidad: string;
  decimales: number;
  /** Tubi: pulsar con los semicampos distintos · igualados pero brillantes. */
  porqueDesigual: string;
  porqueClaro: string;
  rondas: (PreguntaLectura & {
    situacion: string;
    /** Ángulo de igualación (de −85 a 85). */
    valor: number;
    /** Posición del analizador al empezar (de −90 a 90, a 5° o más del valor). */
    inicio: number;
  })[];
}

/**
 * Medir (modo «cronometro»): un nivel baja por un tubo entre dos marcas. Se pulsa A cuando pasa por la marca
 * de arriba (arranca el cronómetro) y A cuando pasa por la de abajo (lo para). El tiempo va acelerado: en
 * pantalla dura `TIEMPO_CRONO` s, pero el cronómetro marca el tiempo real `t`. Después se elige el resultado,
 * que es siempre constante × tiempo.
 */
export interface MecMedirCrono {
  tipo: 'medir';
  modo: 'cronometro';
  /** Unidad y cifras decimales del resultado. */
  unidad: string;
  decimales: number;
  /** Cómo se escribe el resultado ("ν = C·t"), para la pregunta y el acierto. */
  formula: string;
  /** Tubi: pulsar antes de una marca · tarde · y elegir mal el resultado (2 líneas cada una). */
  porqueAntes: string;
  porqueTarde: string;
  porqueResultado: string;
  rondas: {
    /** Qué se está midiendo (máx. 2 líneas). */
    situacion: string;
    /** Nombre corto de la constante ("C") y su valor. */
    nombreConstante: string;
    constante: number;
    /** Unidad de la constante, para mostrarla ("mm²/s²"). */
    unidadConstante: string;
    /** Tiempo real de paso entre marcas, en segundos. */
    t: number;
  }[];
}

/**
 * Medir (modo «meseta»): una curva de temperatura en vivo. Va hacia la temperatura de la meseta (Tm), puede
 * pasarse de largo (subenfriamiento o sobrecalentamiento), rebota a Tm y se queda plana `duracion` segundos.
 * Se pulsa A cuando empieza la meseta y después se lee su temperatura.
 */
export interface MecMedirMeseta {
  tipo: 'medir';
  modo: 'meseta';
  /** Unidad de la lectura ("°C"). */
  unidad: string;
  /** Cifras decimales de la lectura. */
  decimales: number;
  /** Tubi: pulsar antes de la meseta · en el subenfriamiento · tarde · y leer mal la meseta (2 líneas cada una). */
  porqueAntes: string;
  porqueSub: string;
  porqueTarde: string;
  porqueLectura: string;
  rondas: {
    /** Qué se está midiendo (máx. 2 líneas). */
    situacion: string;
    /** Temperatura inicial y de la meseta (Tm). */
    T0: number;
    Tm: number;
    /** Velocidad de cambio fuera de la meseta, en grados por segundo (negativa si enfría). */
    pendiente: number;
    /** Cuánto se pasa de Tm antes de rebotar (0 = sin subenfriamiento). */
    sub: number;
    /** Segundos que dura la meseta. */
    duracion: number;
  }[];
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

export type Mecanica = MecCalcular | MecConstruir | MecAjustar | MecValorar | MecTrazar | MecMedir;
