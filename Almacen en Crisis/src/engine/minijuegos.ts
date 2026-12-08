// Lógica pura de los minijuegos y de las «Cifras de Oro» (sin Phaser, se puede probar con tests).
import { barajar } from './contenido.ts';
import type { Cifra, Contenido, Minijuego, MinijuegoElegir, Mision } from './tipos.ts';
import type { Evento } from './systems/stats.ts';

/** Medidas de pantalla de los minijuegos (las comprueba el validador). */
export const MINIJUEGO_LIMITES = {
  cartaAncho: 11,
  cartaLineas: 2,
  maxParejas: 6,
  pasoAncho: 34,
  maxPasos: 6,
  casoAncho: 16,
  casoLineas: 3,
  opcionAncho: 15,
  opcionLineas: 2,
  mensajeAncho: 31,
  mensajeLineas: 2,
  cifraAncho: 10,
  cifraTexto: 25,
};

/** Marca (flag) que indica que el minijuego ya se superó. */
export const flagMinijuego = (id: string) => `mj:${id}`;
/** Marca (flag) de una Cifra de Oro ganada. */
export const flagCifra = (id: string) => `oro:${id}`;

export function minijuego(c: Contenido, id: string): Minijuego | undefined {
  return c.minijuegos?.find((m) => m.id === id);
}

/** Minijuegos de la misión que faltan por superar (todos si se repasa). */
export function minijuegosPendientes(c: Contenido, m: Mision, flags: Record<string, boolean>, repasar = false): string[] {
  return (m.minijuegos ?? []).filter((id) => minijuego(c, id) && (repasar || !flags[flagMinijuego(id)]));
}

/** Cartas de memoria barajadas: cada carta sabe a qué pareja pertenece. */
export function baraja(parejas: { a: string; b: string }[], rnd: () => number = Math.random): { par: number; lado: 'a' | 'b'; texto: string }[] {
  return barajar(
    parejas.flatMap((p, i) => [
      { par: i, lado: 'a' as const, texto: p.a },
      { par: i, lado: 'b' as const, texto: p.b },
    ]),
    rnd,
  );
}

/** Opciones de un caso: las suyas o la correcta + 3 del catálogo; siempre barajadas. */
export function opcionesCaso(mj: MinijuegoElegir, i: number, rnd: () => number = Math.random): string[] {
  const caso = mj.casos[i];
  if (caso.opciones?.length) return barajar(caso.opciones, rnd);
  const otras = barajar((mj.opciones ?? []).filter((o) => o !== caso.correcta), rnd).slice(0, 3);
  return barajar([caso.correcta, ...otras], rnd);
}

/** ¿Las últimas `n` respuestas a las preguntas de la cifra son todas aciertos? */
export function cifraConseguida(cifra: Cifra, eventos: Evento[], n = 3): boolean {
  const suyas = new Set(cifra.preguntas);
  const ultimas = eventos.filter((e) => suyas.has(e.idPregunta)).slice(-n);
  return ultimas.length >= n && ultimas.every((e) => e.acierto);
}

/** Cifras que contienen esta pregunta y se acaban de conseguir (aún no estaban ganadas). */
export function cifrasNuevas(c: Contenido, idPregunta: string, eventos: Evento[], flags: Record<string, boolean>): Cifra[] {
  return (c.cifras ?? []).filter((x) => x.preguntas.includes(idPregunta) && !flags[flagCifra(x.id)] && cifraConseguida(x, eventos));
}
