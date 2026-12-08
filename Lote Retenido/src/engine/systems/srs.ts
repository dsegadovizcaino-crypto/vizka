// Repetición espaciada con 5 cajas (sistema Leitner), GDD §4.2.
// Pregunta nueva → caja 1. Acierto → sube una caja. Fallo → vuelve a la caja 1.
import { diasEntre, sumarDias } from './fechas.ts';

export interface EstadoTarjeta {
  caja: number; // 1..5
  proxima: string; // fecha en que toca repasarla
  vistas: number;
  aciertos: number;
  ultima: string; // última vez que se respondió
}

export interface AjustesSrs {
  /** Días de espera para las cajas 1..5 (por defecto 1, 2, 4, 7, 14). */
  intervalos: number[];
  /** Desde esta fecha los intervalos se acortan (semana del examen). */
  acortarDesde?: string;
  factorAcortado?: number;
}

export const CAJAS = 5;

export function intervalo(caja: number, fecha: string, aj: AjustesSrs): number {
  const base = aj.intervalos[Math.min(Math.max(caja, 1), CAJAS) - 1] ?? 1;
  if (aj.acortarDesde && diasEntre(aj.acortarDesde, fecha) >= 0) {
    return Math.max(1, Math.ceil(base * (aj.factorAcortado ?? 0.5)));
  }
  return base;
}

/** Nuevo estado de una pregunta tras responderla. */
export function responder(
  previo: EstadoTarjeta | undefined,
  acierto: boolean,
  fecha: string,
  aj: AjustesSrs,
): EstadoTarjeta {
  const cajaActual = previo?.caja ?? 1;
  const caja = acierto ? Math.min(cajaActual + 1, CAJAS) : 1;
  return {
    caja,
    proxima: sumarDias(fecha, intervalo(caja, fecha, aj)),
    vistas: (previo?.vistas ?? 0) + 1,
    aciertos: (previo?.aciertos ?? 0) + (acierto ? 1 : 0),
    ultima: fecha,
  };
}

/** Preguntas ya vistas a las que les toca repaso hoy (las de caja más baja primero). */
export function pendientes(srs: Record<string, EstadoTarjeta>, fecha: string): string[] {
  return Object.entries(srs)
    .filter(([, e]) => diasEntre(e.proxima, fecha) >= 0)
    .sort(([, a], [, b]) => a.caja - b.caja || a.proxima.localeCompare(b.proxima))
    .map(([id]) => id);
}

/** Las primeras `n` preguntas nunca vistas, en el orden del banco. */
export function nuevas(todas: string[], srs: Record<string, EstadoTarjeta>, n: number): string[] {
  return todas.filter((id) => !srs[id]).slice(0, Math.max(0, n));
}

/** Lista del Turno de noche: lo que toca repasar + `n` nuevas. */
export function sesionTurnoNoche(
  todas: string[],
  srs: Record<string, EstadoTarjeta>,
  fecha: string,
  nNuevas: number,
): { repaso: string[]; nuevas: string[] } {
  const existentes = new Set(todas);
  return {
    repaso: pendientes(srs, fecha).filter((id) => existentes.has(id)),
    nuevas: nuevas(todas, srs, nNuevas),
  };
}

/** Cuántas preguntas hay en cada caja (índice 0 = caja 1). */
export function reparto(srs: Record<string, EstadoTarjeta>): number[] {
  const r = new Array(CAJAS).fill(0);
  for (const e of Object.values(srs)) r[e.caja - 1]++;
  return r;
}
