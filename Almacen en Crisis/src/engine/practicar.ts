// Aprender haciendo: VER → PROBAR → FALLAR SIN CASTIGO → ENTENDER (ficha) → DEMOSTRAR (preguntas).
// Lógica pura (sin Phaser) para la escena Practica, el validador y los tests.
import { barajar } from './contenido.ts';
import type { Concepto, Contenido, Mision } from './tipos.ts';

export const ACIERTOS_SEGUIDOS = 3;

/** Lo que cabe en la pantalla de práctica (y nunca más de 3 líneas seguidas, salvo la ficha: 4). */
export const PRACTICA_LIMITES = {
  objetoAncho: 16,
  objetoLineas: 3,
  destinoAncho: 15,
  destinoLineas: 2,
  mensajeAncho: 31,
  mensajeLineas: 2,
  fichaAncho: 36,
  fichaLineas: 4,
  nombreAncho: 22,
  explicacionLineas: 3,
};

export function aciertosSeguidos(c: Contenido): number {
  return c.config.practica?.aciertosSeguidos ?? ACIERTOS_SEGUIDOS;
}

export function concepto(c: Contenido, id: string): Concepto | undefined {
  return c.practicas.find((x) => x.id === id);
}

/** El concepto que enseña una pregunta (si alguno la enseña). */
export function conceptoDePregunta(c: Contenido, idPregunta: string): Concepto | undefined {
  return c.practicas.find((x) => x.preguntas.includes(idPregunta));
}

/**
 * ¿Se le puede preguntar esto al jugador? Solo si el juego ya se lo ha enseñado:
 * la pregunta pertenece a un concepto de práctica y ese concepto está dominado (tiene su ficha).
 * Una pregunta que ningún concepto enseña solo puede salir en la Auditoría final.
 */
export function ensenada(c: Contenido, idPregunta: string, fichas: string[]): boolean {
  const con = conceptoDePregunta(c, idPregunta);
  return !!con && fichas.includes(con.id);
}

/** Conceptos de la misión que faltan por dominar (o todos, si se repite la práctica). */
export function conceptosPendientes(c: Contenido, m: Mision, fichas: string[], todos = false): string[] {
  return (m.practica ?? []).filter((id) => todos || !fichas.includes(id));
}

/** Preguntas que puede poner una misión con práctica: las de sus conceptos. */
export function preguntasDeConceptos(c: Contenido, ids: string[]): string[] {
  return ids.flatMap((id) => concepto(c, id)?.preguntas ?? []);
}

/**
 * Siguiente objeto a colocar: al azar, sin repetir el anterior (ni el de la demostración la 1ª vez),
 * y primero los que el jugador aún no ha colocado bien (así practica TODOS los datos).
 */
export function siguienteObjeto(
  con: Concepto,
  anterior: number | null,
  rnd: () => number = Math.random,
  hechos: ReadonlySet<number> = new Set(),
): number {
  const n = con.objetos.length;
  const posibles = [...Array(n).keys()].filter((i) => i !== anterior);
  const nuevos = posibles.filter((i) => !hechos.has(i));
  const lista = nuevos.length ? nuevos : posibles;
  return lista[Math.floor(rnd() * lista.length)] ?? 0;
}

/** Destinos que se ven en una ronda: el correcto y hasta 3 más, en orden aleatorio. */
export function destinosRonda(con: Concepto, iObjeto: number, rnd: () => number = Math.random, max = 4): string[] {
  const bueno = con.objetos[iObjeto].destino;
  const otros = barajar(con.destinos.map((d) => d.id).filter((d) => d !== bueno), rnd).slice(0, max - 1);
  return barajar([bueno, ...otros], rnd);
}

/**
 * Lleva la racha de aciertos seguidos de un concepto y qué objetos ya se colocaron bien.
 * El concepto se domina con `objetivo` aciertos SEGUIDOS y todos los objetos hechos al menos una vez.
 */
export class Racha {
  actual = 0;
  readonly objetivo: number;
  readonly total: number;
  readonly hechos = new Set<number>();
  constructor(objetivo: number, total = 0) {
    this.objetivo = objetivo;
    this.total = total;
  }
  /** Devuelve true cuando el concepto queda dominado. */
  anotar(acierto: boolean, iObjeto?: number): boolean {
    this.actual = acierto ? this.actual + 1 : 0;
    if (acierto && iObjeto !== undefined) this.hechos.add(iObjeto);
    return this.actual >= this.objetivo && this.hechos.size >= this.total;
  }
}
