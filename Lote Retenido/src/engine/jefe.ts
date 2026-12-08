// Lógica pura del combate contra el jefe (barra de temperatura). La escena Pregunta solo la dibuja.
import type { ParametrosJefe } from './tipos.ts';

/** Temperatura tras responder: un acierto enfría, un fallo calienta. Siempre entre 0 y el máximo. */
export function temperaturaTras(t: number, acierto: boolean, j: ParametrosJefe): number {
  return Math.max(0, Math.min(j.maximo, t + (acierto ? -j.acierto : j.fallo)));
}

/** «Fuga térmica»: la barra llega a la zona roja. */
export function fugaTermica(t: number, j: ParametrosJefe): boolean {
  return t >= j.maximo;
}

/** Color de la barra según lo llena que esté. */
export function nivelTemperatura(t: number, j: ParametrosJefe): 'frio' | 'tibio' | 'caliente' {
  const f = t / j.maximo;
  return f < 0.5 ? 'frio' : f < 0.75 ? 'tibio' : 'caliente';
}

/**
 * Elige `total` preguntas con exactamente `calculos` de cálculo (o las que haya, si faltan).
 * `barajar` mezcla las candidatas antes; aquí solo se reparte.
 */
export function elegirConCalculo<T extends { tipo?: string }>(candidatas: T[], total: number, calculos: number): T[] {
  const deCalculo = candidatas.filter((p) => p.tipo === 'calculo');
  const resto = candidatas.filter((p) => p.tipo !== 'calculo');
  const nCalc = Math.min(calculos, deCalculo.length, total);
  const elegidas = [...deCalculo.slice(0, nCalc), ...resto.slice(0, total - nCalc)];
  // Si faltan preguntas normales, se completa con más de cálculo.
  if (elegidas.length < total) elegidas.push(...deCalculo.slice(nCalc, nCalc + total - elegidas.length));
  return elegidas;
}
